import { COURT, NET, PHYSICS, QTE } from '../config.js';
import {
  computeInitialVelocity,
  createAttackTrajectory,
  createServeTrajectory,
  createTossTrajectory,
  createTrajectory,
  evaluateBlockCollision,
  getAttackAvailability,
  sampleTrajectory,
} from './Trajectory.js';

export const MATCH_STATES = Object.freeze({
  SERVE_WAIT: 'SERVE_WAIT',
  SERVE_TOSS: 'SERVE_TOSS',
  RALLY: 'RALLY',
  POINT_SCORED: 'POINT_SCORED',
  SET_END: 'SET_END',
  MATCH_END: 'MATCH_END',
});

export const MATCH_RULES = Object.freeze({
  POINTS_TO_WIN_SET: 15,
  DEUCE_START: 14,
  MAX_SET_POINTS: 17,
  SETS_TO_WIN_MATCH: 2,
  SERVE_ROTATION_COUNT: 1,
  SERVE_MODE: 'alternate_1',
  MAX_TOUCHES: 3,
  POINT_DISPLAY_TIME: 1.85,
  SET_END_DISPLAY_TIME: 2.35,
  SERVE_TOSS_FLIGHT_TIME: 1.24,
});

const REASON_PRESENTATION = Object.freeze({
  ROLLING_SPIKE: { title: 'ROLLING SPIKE!', color: '#fde047' },
  SCISSORS_SPIKE: { title: 'SCISSORS SPIKE!', color: '#38bdf8' },
  FEINT_ATTACK: { title: 'FEINT DROP!', color: '#34d399' },
  BLAST_THROUGH: { title: 'BLAST THROUGH!', color: '#fb7185' },
  SHUTOUT_BLOCK: { title: 'SHUTOUT BLOCK!', color: '#f97316' },
  SERVICE_ACE: { title: 'SERVICE ACE!', color: '#facc15' },
  OUT: { title: 'OUT!', color: '#f87171' },
  NET_FAULT: { title: 'NET FAULT!', color: '#f87171' },
  FOUR_TOUCH: { title: '4 TOUCHES!', color: '#fb923c' },
  SERVE_FAULT: { title: 'SERVE FAULT!', color: '#f87171' },
  POINT: { title: 'POINT!', color: '#38bdf8' },
});

// 超次元アタック：スロー予備動作・インパクト同期・高さ一致判定の調整用
const ATTACK_TIMING = Object.freeze({
  // インパクトまでの発生時間（ボールは止まらないため、短いシザースほどクイック速攻に強い）
  SCISSORS_IMPACT_TIME: 0.12,        // シザース：最速発生（クイックトス向き）
  SCISSORS_FOLLOW_TIME: 0.56,        // 蹴り抜き後の見応え・着地尺
  SCISSORS_IMPACT_RATIO: 0.48,       // モーション内のインパクト地点

  ROLLING_IMPACT_TIME: 0.29,          // ローリング：少しタメが必要だが高威力（ロブトス向き）
  ROLLING_FOLLOW_TIME: 0.68,
  ROLLING_IMPACT_RATIO: 0.52,

  // 高さ一致判定を引き締め（旧：0.42 / 0.88 / 1.45）
  PERFECT_HEIGHT_DIFF: 0.33,         // ジャスト判定 (m)
  GOOD_HEIGHT_DIFF: 0.66,            // グッド判定 (m)
  WHIFF_HEIGHT_DIFF: 1.1,           // これ以上ズレたら空振り (m)
});

const BLOCK_HIT_OFFSET_X = 0.2;

function normalize4Stats(rawStats) {
  const pow = rawStats?.POW ?? 65;
  const jmp = rawStats?.JMP ?? 65;
  const spd = rawStats?.SPD ?? 65;
  const flx = rawStats?.FLX ?? rawStats?.TEC ?? rawStats?.SRV ?? 65;
  return { POW: pow, JMP: jmp, SPD: spd, FLX: flx };
}

function getFlxWindowScale(stats) {
  const flx = Math.max(30, Math.min(99, stats?.FLX ?? QTE.FLX_BASE_STAT));
  const scale = 1.0 + ((flx - QTE.FLX_BASE_STAT) / 34) * 0.36;
  return Math.max(QTE.MIN_WINDOW_SCALE, Math.min(QTE.MAX_WINDOW_SCALE, scale));
}

export class MatchEngine {
  constructor(options = {}) {
    this.onEvent = options.onEvent || null;
    this.initialServingTeam = options.initialServingTeam || 'player';
    // オンライン同期ロール: 'local' (オフライン) | 'host' (権威サーバー役) | 'guest' (同期クライアント役)
    this.networkRole = options.networkRole || 'local';

    this.rules = {
      pointsToWin: MATCH_RULES.POINTS_TO_WIN_SET,
      deuceStart: MATCH_RULES.DEUCE_START,
      maxSetPoints: MATCH_RULES.MAX_SET_POINTS,
      setsToWin: MATCH_RULES.SETS_TO_WIN_MATCH,
    };

    this.state = MATCH_STATES.SERVE_WAIT;
    this.stateTimer = 0;

    this.currentSet = 1;
    this.setStartingServer = this.initialServingTeam;
    this.servingTeam = this.initialServingTeam;
    this.scores = { player: 0, opponent: 0 };
    this.sets = { player: 0, opponent: 0 };
    this.setHistory = [];
    this.matchWinner = null;

    this.stats = {
      player: { points: 0, rolling: 0, scissors: 0, tap: 0, block: 0, ace: 0 },
      opponent: { points: 0, rolling: 0, scissors: 0, tap: 0, block: 0, ace: 0 },
    };

    this.rallyId = 0;
    this._scoredRallyId = -1;
    this.rallyTouchTeam = null;
    this.touchCount = 0;
    this.lastTouchTeam = null;
    this.lastShotTag = 'POINT';
    this.isServeBallInFlight = false;

    this.trajId = 0;
    this.trajectory = null;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.tossTarget = null;
    this.lastBlockResult = null;
    this.lastPointInfo = null;

    this.serveTossTarget = null;
    this.queuedServeKick = null;
    this.pendingServe = null;

    // 3タッチ目 2段階アタック管理（ジャンプ滞空 → 空中シザース/ローリング）
    this.pendingJump = null;
    this.pendingAttack = null;

    this.commandLog = [];

    this._enterServeWait(true);
  }

  static opposite(team) {
    return team === 'player' ? 'opponent' : 'player';
  }

  /**
   * オンライン同期ロールを切替
   * @param {'local' | 'host' | 'guest'} role
   */
  setNetworkRole(role) {
    if (role === 'host' || role === 'guest' || role === 'local') {
      this.networkRole = role;
    } else {
      this.networkRole = 'local';
    }
  }

  get isGuestSynced() {
    return this.networkRole === 'guest';
  }

  get isGuestSynced() {
    return this.networkRole === 'guest';
  }

  get isOnline() {
    return this.networkRole !== 'local';
  }

  _setTrajectory(traj) {
    this.trajectory = traj || null;
    this.trajId += 1;
    this.elapsed = 0;
  }

  getServeFormation(team) {
    const sign = team === 'player' ? 1 : -1;
    const isServing = this.servingTeam === team;

    if (isServing) {
      const qcX = COURT.HALF_WIDTH - 0.42;
      const qcZ = 0.48;
      return {
        tekong: { x: 0, z: sign * COURT.SERVICE_CIRCLE_Z },
        killer: { x: sign * qcX, z: sign * qcZ },
        feeder: { x: -sign * qcX, z: sign * qcZ },
      };
    }

    return {
      tekong: { x: 0, z: sign * 4.75 },
      killer: { x: sign * 1.55, z: sign * 3.3 },
      feeder: { x: -sign * 1.55, z: sign * 4 },
    };
  }

  getServesRemaining() {
    return 1;
  }

  isDeuce() {
    return (
      this.scores.player >= this.rules.deuceStart &&
      this.scores.opponent >= this.rules.deuceStart
    );
  }

  getBallSample() {
    if (!this.trajectory) return null;
    return sampleTrajectory(this.trajectory, this.elapsed);
  }

  getSnapshot() {
    const ball = this.getBallSample();
    return {
      state: this.state,
      stateTimer: this.stateTimer,
      currentSet: this.currentSet,
      setStartingServer: this.setStartingServer,
      rules: { ...this.rules },
      scores: { ...this.scores },
      sets: { ...this.sets },
      setHistory: this.setHistory.map((s) => ({ ...s })),
      servingTeam: this.servingTeam,
      servesRemaining: this.getServesRemaining(),
      isDeuce: this.isDeuce(),
      matchWinner: this.matchWinner,
      rallyId: this.rallyId,
      rallyTouchTeam: this.rallyTouchTeam,
      trajId: this.trajId,
      elapsed: this.elapsed,
      netEvaluated: this.netEvaluated,
      touchCount: this.touchCount,
      lastTouchTeam: this.lastTouchTeam,
      lastShotTag: this.lastShotTag,
      isServeBallInFlight: this.isServeBallInFlight,
      trajectory: this.trajectory,
      ball,
      tossTarget: this.tossTarget ? { ...this.tossTarget } : null,
      pendingJump: this.pendingJump ? { ...this.pendingJump } : null,
      pendingAttack: this.pendingAttack ? { ...this.pendingAttack } : null,
      pendingServe: this.pendingServe ? { ...this.pendingServe } : null,
      lastBlockResult: this.lastBlockResult,
      lastPointInfo: this.lastPointInfo,
      stats: {
        player: { ...this.stats.player },
        opponent: { ...this.stats.opponent },
      },
    };
  }

  /**
   * オンライン同期用：Host -> Guest へ送るスナップショットをシリアライズ用にエクスポート
   * @param {{ includeTrajectory?: boolean }} [options={}]
   */
  exportNetSnapshot({ includeTrajectory = true } = {}) {
    return {
      state: this.state,
      stateTimer: Number(this.stateTimer.toFixed(3)),
      currentSet: this.currentSet,
      setStartingServer: this.setStartingServer,
      rules: { ...this.rules },
      scores: { ...this.scores },
      sets: { ...this.sets },
      setHistory: this.setHistory.map((s) => ({ ...s })),
      servingTeam: this.servingTeam,
      matchWinner: this.matchWinner,
      rallyId: this.rallyId,
      rallyTouchTeam: this.rallyTouchTeam,
      touchCount: this.touchCount,
      lastTouchTeam: this.lastTouchTeam,
      lastShotTag: this.lastShotTag,
      isServeBallInFlight: this.isServeBallInFlight,
      trajId: this.trajId,
      elapsed: Number(this.elapsed.toFixed(4)),
      netEvaluated: this.netEvaluated,
      trajectory: includeTrajectory ? this.trajectory : undefined,
      tossTarget: this.tossTarget ? { ...this.tossTarget } : null,
      pendingJump: this.pendingJump ? { ...this.pendingJump } : null,
      pendingAttack: this.pendingAttack ? { ...this.pendingAttack } : null,
      pendingServe: this.pendingServe ? { ...this.pendingServe } : null,
      lastPointInfo: this.lastPointInfo ? { ...this.lastPointInfo } : null,
      stats: {
        player: { ...this.stats.player },
        opponent: { ...this.stats.opponent },
      },
    };
  }

  /**
   * オンライン同期用：Guest 側で Host からのスナップショットを反映
   * @param {object} netSnap
   * @param {{ snapElapsed?: boolean }} [options={}]
   */
  applyNetSnapshot(netSnap, { snapElapsed = false } = {}) {
    if (!netSnap) return;

    const prevTrajId = this.trajId;
    const prevRallyId = this.rallyId;

    if (netSnap.state) this.state = netSnap.state;
    if (typeof netSnap.stateTimer === 'number') this.stateTimer = netSnap.stateTimer;
    if (typeof netSnap.currentSet === 'number') this.currentSet = netSnap.currentSet;
    if (netSnap.setStartingServer) this.setStartingServer = netSnap.setStartingServer;
    if (netSnap.rules) this.rules = { ...this.rules, ...netSnap.rules };
    if (netSnap.scores) this.scores = { ...netSnap.scores };
    if (netSnap.sets) this.sets = { ...netSnap.sets };
    if (Array.isArray(netSnap.setHistory)) {
      this.setHistory = netSnap.setHistory.map((s) => ({ ...s }));
    }
    if (netSnap.servingTeam) this.servingTeam = netSnap.servingTeam;
    if ('matchWinner' in netSnap) this.matchWinner = netSnap.matchWinner;
    if (typeof netSnap.rallyId === 'number') this.rallyId = netSnap.rallyId;
    if ('rallyTouchTeam' in netSnap) this.rallyTouchTeam = netSnap.rallyTouchTeam;
    if (typeof netSnap.touchCount === 'number') this.touchCount = netSnap.touchCount;
    if ('lastTouchTeam' in netSnap) this.lastTouchTeam = netSnap.lastTouchTeam;
    if (netSnap.lastShotTag) this.lastShotTag = netSnap.lastShotTag;
    if (typeof netSnap.isServeBallInFlight === 'boolean') {
      this.isServeBallInFlight = netSnap.isServeBallInFlight;
    }
    if (typeof netSnap.netEvaluated === 'boolean') {
      this.netEvaluated = netSnap.netEvaluated;
    }

    if (typeof netSnap.trajId === 'number') {
      this.trajId = netSnap.trajId;
    }
    if (netSnap.trajectory !== undefined) {
      this.trajectory = netSnap.trajectory;
    }

    if (typeof netSnap.elapsed === 'number') {
      const sameFlight =
        !snapElapsed &&
        prevTrajId === this.trajId &&
        prevRallyId === this.rallyId &&
        this.trajectory;
      const drift = Math.abs(this.elapsed - netSnap.elapsed);
      if (sameFlight && drift < 0.05) {
        // 小さなジッターは滑らかに吸収してボールのガタつきを抑える
        this.elapsed = this.elapsed * 0.7 + netSnap.elapsed * 0.3;
      } else {
        this.elapsed = netSnap.elapsed;
      }
    }

    if ('tossTarget' in netSnap) {
      this.tossTarget = netSnap.tossTarget ? { ...netSnap.tossTarget } : null;
    }
    if ('pendingJump' in netSnap) {
      this.pendingJump = netSnap.pendingJump ? { ...netSnap.pendingJump } : null;
    }
    if ('pendingAttack' in netSnap) {
      this.pendingAttack = netSnap.pendingAttack ? { ...netSnap.pendingAttack } : null;
    }
    if ('pendingServe' in netSnap) {
      this.pendingServe = netSnap.pendingServe ? { ...netSnap.pendingServe } : null;
    }
    if ('lastPointInfo' in netSnap) {
      this.lastPointInfo = netSnap.lastPointInfo ? { ...netSnap.lastPointInfo } : null;
    }
    if (netSnap.stats?.player && netSnap.stats?.opponent) {
      this.stats = {
        player: { ...netSnap.stats.player },
        opponent: { ...netSnap.stats.opponent },
      };
    }
  }

  /**
   * オンライン同期用：Guest 側で Host の信頼イベントを受信し、内部状態同期とローカル演出イベント発火を行う
   * @param {object} ev
   */
  applyRemoteEvent(ev) {
    if (!ev || !ev.type) return;

    if (ev.snapshot) {
      this.applyNetSnapshot(ev.snapshot, { snapElapsed: true });
    } else {
      // snapshot を持たない軽量イベントに対する最低限のローカル状態反映
      if (ev.type === 'SERVE_TOSS_LAUNCHED' && ev.trajectory) {
        this.state = MATCH_STATES.SERVE_TOSS;
        this.stateTimer = 0;
        this._setTrajectory(ev.trajectory);
        this.netEvaluated = false;
      } else if (ev.type === 'NET_HIT' && ev.netType === 'net_cord' && ev.trajectory) {
        this._setTrajectory(ev.trajectory);
        this.netEvaluated = true;
      } else if (ev.type === 'ATTACK_JUMP_ENDED' || ev.type === 'ATTACK_WHIFFED') {
        this.pendingJump = null;
      }
    }

    this._emit({
      ...ev,
      isRemote: true,
      snapshot: this.getSnapshot(),
    });
  }

  dispatchAction(command, actors = null) {
    if (!command || !command.type) return false;

    // Guest 同期モード時はローカルで試合ロジックを直接進めない（Host 権威へ集約）
    if (this.networkRole === 'guest') {
      if (command.type === 'SWITCH_ROLE') {
        this._emit({
          type: 'ROLE_SWITCHED',
          team: command.team || 'opponent',
          role: command.role || null,
        });
        return true;
      }
      return false;
    }

    this.commandLog.push({
      rallyId: this.rallyId,
      state: this.state,
      t: Number(this.elapsed.toFixed(3)),
      type: command.type,
      team: command.team || null,
    });
    if (this.commandLog.length > 200) {
      this.commandLog.shift();
    }

    switch (command.type) {
      case 'START_MATCH':
      case 'REMATCH':
        this._resetMatch(
          command.initialServingTeam || this.initialServingTeam,
          command.rules || null
        );
        return true;

      case 'REQUEST_SERVE_TOSS':
        return this._handleRequestServeToss(command, actors);

      case 'SERVE_KICK':
        return this._handleServeKick(command, actors);

      case 'RECEIVE':
        return this._handleReceive(command, actors);

      case 'TOSS':
        return this._handleToss(command, actors);

      case 'ATTACK_JUMP':
        return this._handleAttackJump(command, actors);

      case 'ATTACK':
        return this._handleAttack(command, actors);

      case 'BLOCK_JUMP':
        return this._handleBlockJump(command);

      case 'SWITCH_ROLE':
        this._emit({
          type: 'ROLE_SWITCHED',
          team: command.team || 'player',
          role: command.role || null,
        });
        return true;

      default:
        return false;
    }
  }

  update(dt, actors) {
    if (dt <= 0) return;

    // Guest 同期モード：ローカルで勝敗・衝突・状態遷移を判定せず、描画用の弾道経過時間のみ補間する
    if (this.networkRole === 'guest') {
      if (this.state === MATCH_STATES.SERVE_TOSS || this.state === MATCH_STATES.RALLY) {
        if (this.trajectory) {
          const maxFlight = Math.max(0, this.trajectory.flightTime || 0);
          this.elapsed = Math.min(this.elapsed + dt, maxFlight);
        }
        if (this.pendingJump) {
          this.pendingJump.elapsed = Math.min(
            this.pendingJump.elapsed + dt,
            this.pendingJump.duration
          );
        }
      } else if (
        this.state === MATCH_STATES.POINT_SCORED ||
        this.state === MATCH_STATES.SET_END
      ) {
        this.stateTimer = Math.max(0, this.stateTimer - dt);
      } else {
        this.stateTimer += dt;
      }
      return;
    }

    if (this.state === MATCH_STATES.POINT_SCORED) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this._advanceAfterPoint();
      }
      return;
    }

    if (this.state === MATCH_STATES.SET_END) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this._startNextSet();
      }
      return;
    }

    if (this.state === MATCH_STATES.MATCH_END || this.state === MATCH_STATES.SERVE_WAIT) {
      this.stateTimer += dt;
      return;
    }

    // サーブトス滞空中
    if (this.state === MATCH_STATES.SERVE_TOSS) {
      if (!this.trajectory) return;
      this.elapsed += dt;
      const sample = sampleTrajectory(this.trajectory, this.elapsed);

      if (this.pendingServe) {
        this.pendingServe.timer -= dt;
        if (this.pendingServe.timer <= 0 || sample.landed) {
          const pending = this.pendingServe;
          this.pendingServe = null;
          this._executeServeKickNow(pending, sample, actors);
        }
        return;
      }

      if (this.queuedServeKick && this.elapsed >= 0.3 && sample.vy <= 1.8 && sample.y <= 2.5) {
        const queued = this.queuedServeKick;
        this.queuedServeKick = null;
        this._beginServeSwing(queued, sample, actors);
        return;
      }

      if (sample.landed) {
        const winner = MatchEngine.opposite(this.servingTeam);
        this._awardPoint(winner, 'SERVE_FAULT', {
          x: sample.x,
          y: 0,
          z: sample.z,
          inBounds: false,
        });
      }
      return;
    }

    // ラリー中
    if (this.state === MATCH_STATES.RALLY) {
      if (!this.trajectory) return;
      this.elapsed += dt; // ボールは止めず常に等速で進める
      const sample = sampleTrajectory(this.trajectory, this.elapsed);

      // ジャンプ滞空タイマー更新（3タッチ目2段階アタック用）
      if (this.pendingJump) {
        this.pendingJump.elapsed += dt;
        if (this.pendingJump.elapsed >= this.pendingJump.duration) {
          const ended = this.pendingJump;
          this.pendingJump = null;
          this._emit({
            type: 'ATTACK_JUMP_ENDED',
            team: ended.team,
            role: ended.role,
          });
        }
      }

      // アタック予備動作完了（蹴り足が当たる瞬間）→ 打点発射
      if (this.pendingAttack) {
        this.pendingAttack.timer -= dt;
        if (this.pendingAttack.timer <= 0 || sample.landed || sample.y <= 0.65) {
          const pending = this.pendingAttack;
          this.pendingAttack = null;
          this._launchPendingAttack(pending, sample, actors);
          return;
        }
        return;
      }

      // ネット通過＆ブロック衝突判定
      const net = this.trajectory.netCheck;
      if (!this.netEvaluated && net.crossesNet && net.tNet !== null && this.elapsed >= net.tNet) {
        this.netEvaluated = true;

        if (net.hitNet) {
          if (net.type === 'net_fault') {
            const faultTeam = this.lastTouchTeam || this.servingTeam;
            const faultSideSign = faultTeam === 'player' ? 1 : -1;
            const impactPos = {
              x: net.xAtNet,
              y: Math.max(0.4, net.yAtNet),
              z: faultSideSign * 0.12,
            };
            this._emit({
              type: 'NET_HIT',
              netType: 'net_fault',
              position: impactPos,
              faultTeam,
            });
            this._awardPoint(MatchEngine.opposite(faultTeam), 'NET_FAULT', {
              x: impactPos.x,
              y: impactPos.y,
              z: impactPos.z,
              inBounds: false,
            });
            return;
          }

          if (net.type === 'net_cord') {
            const defenderSideSign = this.trajectory.velocity.vz < 0 ? -1 : 1;
            const cordOrigin = {
              x: net.xAtNet,
              y: NET.HEIGHT + PHYSICS.BALL_RADIUS + 0.05,
              z: defenderSideSign * 0.14,
            };
            const cordTarget = {
              x: Math.max(-2.7, Math.min(2.7, net.xAtNet * 0.9)),
              y: 0,
              z: defenderSideSign * 1.45,
            };
            this._setTrajectory(
              createTrajectory(cordOrigin, cordTarget, 0.92, {
                shotType: 'NET_CORD',
              })
            );
            this.netEvaluated = true;
            this._emit({
              type: 'NET_HIT',
              netType: 'net_cord',
              position: cordOrigin,
              trajectory: this.trajectory,
              snapshot: this.getSnapshot(),
            });
            return;
          }
        }

        const defendingTeam = this.trajectory.velocity.vz < 0 ? 'opponent' : 'player';
        const attackingTeam = MatchEngine.opposite(defendingTeam);
        const blocker = this._pickActiveBlocker(defendingTeam, net.xAtNet, actors);
        const attackerStats = normalize4Stats(
          actors?.[attackingTeam]?.killer?.stats || {
            POW: this.trajectory.power || 70,
            JMP: 70,
            SPD: 65,
            FLX: 65,
          }
        );

        if (blocker) {
          const blockerForEval = {
            ...blocker,
            x: this._getBlockJudgeX(blocker, defendingTeam),
            stats: normalize4Stats(blocker.stats),
          };
          const blockResult = evaluateBlockCollision(this.trajectory, blockerForEval, attackerStats);
          this.lastBlockResult = blockResult;

          if (blockResult.collided && blockResult.reboundTrajectory) {
            const impactPos = {
              x: net.xAtNet,
              y: Math.max(NET.HEIGHT + 0.08, net.yAtNet),
              z: 0,
            };
            this._setTrajectory(blockResult.reboundTrajectory);
            this.netEvaluated = true;
            this.isServeBallInFlight = false;
            this.pendingJump = null;

            if (blockResult.outcome === 'stuff_block') {
              this.lastTouchTeam = defendingTeam;
              this.rallyTouchTeam = attackingTeam;
              this.touchCount = 0;
              this.lastShotTag = 'SHUTOUT_BLOCK';
            } else if (blockResult.outcome === 'one_touch') {
              this.lastTouchTeam = defendingTeam;
              this.rallyTouchTeam = defendingTeam;
              this.touchCount = 1;
              this.lastShotTag = 'POINT';
            } else if (blockResult.outcome === 'blast_through') {
              this.lastTouchTeam = defendingTeam;
              this.rallyTouchTeam = defendingTeam;
              this.touchCount = 1;
              this.lastShotTag = 'BLAST_THROUGH';
            } else {
              const landsOnDefendingSide =
                (defendingTeam === 'player' && this.trajectory.target.z > 0) ||
                (defendingTeam === 'opponent' && this.trajectory.target.z < 0);
              this.lastTouchTeam = defendingTeam;
              this.rallyTouchTeam = landsOnDefendingSide ? defendingTeam : attackingTeam;
              this.touchCount = landsOnDefendingSide ? 1 : 0;
              this.lastShotTag = 'POINT';
            }

            this._emit({
              type: 'BLOCK_COLLISION',
              outcome: blockResult.outcome,
              blockingTeam: defendingTeam,
              attackingTeam,
              touchCount: this.touchCount,
              position: impactPos,
              result: blockResult,
              trajectory: this.trajectory,
              snapshot: this.getSnapshot(),
            });
            return;
          } else {
            this._emit({
              type: 'NET_CLEARED',
              attackingTeam,
              defendingTeam,
              attackType: this.trajectory.attackType,
              blockResult,
            });
          }
        }
      }

      if (sample.landed) {
        this._resolveFloorLanding(sample);
      }
    }
  }

  /* ========================================================================
   * コマンドハンドラ群
   * ======================================================================== */

  _resetMatch(startingServer, customRules = null) {
    const pointsToWin = customRules?.pointsToWin ?? MATCH_RULES.POINTS_TO_WIN_SET;
    this.rules = {
      pointsToWin,
      deuceStart: customRules?.deuceStart ?? Math.max(1, pointsToWin - 1),
      maxSetPoints: customRules?.maxSetPoints ?? pointsToWin + 2,
      setsToWin: customRules?.setsToWin ?? MATCH_RULES.SETS_TO_WIN_MATCH,
    };

    this.currentSet = 1;
    this.setStartingServer = startingServer;
    this.servingTeam = startingServer;
    this.scores = { player: 0, opponent: 0 };
    this.sets = { player: 0, opponent: 0 };
    this.setHistory = [];
    this.matchWinner = null;
    this.stats = {
      player: { points: 0, rolling: 0, scissors: 0, tap: 0, block: 0, ace: 0 },
      opponent: { points: 0, rolling: 0, scissors: 0, tap: 0, block: 0, ace: 0 },
    };
    this.lastPointInfo = null;
    this.lastBlockResult = null;
    this._emit({ type: 'MATCH_STARTED', snapshot: this.getSnapshot() });
    this._enterServeWait(true);
  }

  _enterServeWait(isFreshRally = true) {
    if (isFreshRally) {
      this.rallyId += 1;
    }
    this.state = MATCH_STATES.SERVE_WAIT;
    this.stateTimer = 0;
    this._setTrajectory(null);
    this.netEvaluated = false;
    this.tossTarget = null;
    this.pendingJump = null;
    this.pendingAttack = null;
    this.queuedServeKick = null;
    this.pendingServe = null;
    this.rallyTouchTeam = this.servingTeam;
    this.touchCount = 0;
    this.lastTouchTeam = this.servingTeam;
    this.lastShotTag = 'SERVICE_ACE';
    this.isServeBallInFlight = false;

    this._emit({
      type: 'SERVE_WAIT_ENTERED',
      servingTeam: this.servingTeam,
      servesRemaining: this.getServesRemaining(),
      formation: {
        player: this.getServeFormation('player'),
        opponent: this.getServeFormation('opponent'),
      },
      snapshot: this.getSnapshot(),
    });
  }

  _handleRequestServeToss(command, actors) {
    if (this.state !== MATCH_STATES.SERVE_WAIT) return false;
    if (command.team && command.team !== this.servingTeam) return false;

    const team = this.servingTeam;
    const sign = team === 'player' ? 1 : -1;
    const formation = this.getServeFormation(team);

    const throwerPos = actors?.[team]?.killer || formation.killer;
    const tekongPos = actors?.[team]?.tekong || formation.tekong;

    const origin = {
      x: throwerPos.x,
      y: 1.18,
      z: throwerPos.z,
    };

    const hitPoint = {
      x: tekongPos.x + (team === 'player' ? 0.14 : -0.14),
      y: 1.55,
      z: tekongPos.z - sign * 0.28,
    };

    const G = PHYSICS.GRAVITY;
    const refT = 0.88;
    const vRef = computeInitialVelocity(origin, hitPoint, refT, G);
    const disc = vRef.vy * vRef.vy + 2 * G * Math.max(origin.y, 0.1);
    const floorFlightTime = (vRef.vy + Math.sqrt(disc)) / G;
    const floorTarget = {
      x: origin.x + vRef.vx * floorFlightTime,
      y: 0,
      z: origin.z + vRef.vz * floorFlightTime,
    };

    this._setTrajectory(
      createTrajectory(origin, floorTarget, floorFlightTime, {
        shotType: 'SERVE_TOSS',
      })
    );
    this.netEvaluated = false;
    this.serveTossTarget = hitPoint;
    this.queuedServeKick = null;
    this.state = MATCH_STATES.SERVE_TOSS;
    this.stateTimer = 0;

    this._emit({
      type: 'SERVE_TOSS_LAUNCHED',
      team,
      throwerRole: 'killer',
      origin,
      hitPoint,
      trajectory: this.trajectory,
      snapshot: this.getSnapshot(),
    });
    return true;
  }

  _handleServeKick(command, actors) {
    if (this.state !== MATCH_STATES.SERVE_TOSS || !this.trajectory) return false;
    if (command.team && command.team !== this.servingTeam) return false;
    if (this.pendingServe) return false;

    const sample = sampleTrajectory(this.trajectory, this.elapsed);
    const payload = {
      team: this.servingTeam,
      aimX: command.aimX ?? 0,
      powerRatio: command.powerRatio ?? 0.85,
      isFeint: Boolean(command.isFeint),
      fromSwipe: Boolean(command.fromSwipe),
    };

    if (this.elapsed < 0.3 || (sample.vy > 1.8 && sample.y > 2.45)) {
      this.queuedServeKick = payload;
      this._emit({
        type: 'SERVE_KICK_QUEUED',
        team: this.servingTeam,
      });
      return true;
    }

    this._beginServeSwing(payload, sample, actors);
    return true;
  }

  _beginServeSwing(payload, sample, actors) {
    const tekongStats = normalize4Stats(actors?.[payload.team]?.tekong?.stats);
    const flxScale = getFlxWindowScale(tekongStats);

    // 理想打点（高さ 1.75m 付近・下降中）との誤差を FLX 許容幅で評価
    const idealY = 1.75;
    const distY = Math.abs((sample?.y ?? idealY) - idealY);
    const perfectBand = 0.24 * flxScale;
    const goodBand = 0.54 * flxScale;

    let timingGrade = 'NORMAL';
    let timingQuality = 0.68;
    if (distY <= perfectBand) {
      timingGrade = 'PERFECT';
      timingQuality = 1.0;
    } else if (distY <= goodBand) {
      timingGrade = 'GOOD';
      timingQuality = 0.86;
    }

    const impactDelay = payload.fromSwipe ? 0.18 : 0.22;
    this.pendingServe = {
      ...payload,
      timingGrade,
      timingQuality,
      timer: impactDelay,
    };

    this._emit({
      type: 'SERVE_SWING_STARTED',
      team: payload.team,
      timingGrade,
      impactDelay,
    });
  }

  _executeServeKickNow(command, sample, actors) {
    const team = this.servingTeam;
    const targetTeam = MatchEngine.opposite(team);
    const tekongStats = normalize4Stats(
      actors?.[team]?.tekong?.stats || { POW: 68, JMP: 64, SPD: 62, FLX: 68 }
    );

    const aimX = Math.max(-1, Math.min(1, command.aimX ?? 0));
    const timingQuality = command.timingQuality ?? 0.82;
    const timingGrade = command.timingGrade || 'GOOD';
    // フェイント時は 0〜1 のまま渡す（通常サーブのみ下限 0.45）
    const powerRatio = command.isFeint
      ? Math.max(0, Math.min(1, command.powerRatio ?? 0.5))
      : Math.max(0.45, Math.min(1, command.powerRatio ?? timingQuality));

    const origin = {
      x: sample.x,
      y: Math.max(1.55, Math.min(sample.y, 2.35)),
      z: sample.z,
    };

    const traj = createServeTrajectory(origin, {
      aimX,
      powerRatio,
      timingQuality,
      targetSide: targetTeam,
      serverStats: tekongStats,
      isFeint: Boolean(command.isFeint),
      isOnline: this.isOnline, // ★追加
    });

    this.state = MATCH_STATES.RALLY;
    this.stateTimer = 0;
    this._setTrajectory(traj);
    this.netEvaluated = false;
    this.lastTouchTeam = team;
    this.rallyTouchTeam = targetTeam;
    this.touchCount = 0;
    this.lastShotTag = 'SERVICE_ACE';
    this.isServeBallInFlight = true;
    this.tossTarget = null;
    this.pendingJump = null;
    this.pendingAttack = null;

    this._emit({
      type: 'SERVE_KICKED',
      team,
      origin,
      trajectory: traj,
      timingQuality,
      timingGrade,
      snapshot: this.getSnapshot(),
    });
    return true;
  }

  /**
   * 1タッチ目レシーブ（画面タップ式サーブレシーブの精度反映対応）
   */
  _handleReceive(command, actors) {
    if (this.state !== MATCH_STATES.RALLY || !this.trajectory || this.pendingAttack) return false;

    const team = command.team;
    if (!team) return false;

    const nextTouchCount = this.rallyTouchTeam === team ? this.touchCount + 1 : 1;
    if (nextTouchCount > MATCH_RULES.MAX_TOUCHES) {
      const sample = sampleTrajectory(this.trajectory, this.elapsed);
      this._awardPoint(MatchEngine.opposite(team), 'FOUR_TOUCH', {
        x: sample.x,
        y: sample.y,
        z: sample.z,
        inBounds: true,
      });
      return true;
    }

    const sample = sampleTrajectory(this.trajectory, this.elapsed);
    const sign = team === 'player' ? 1 : -1;
    const feederPos = actors?.[team]?.feeder || { x: -sign * 1.15, z: sign * 2.15 };
    const receiverRole = command.role || 'tekong';
    const timingQuality = Math.max(0.45, Math.min(1.0, command.timingQuality ?? 0.85));
    const timingGrade = command.timingGrade || 'GOOD';

    // タイミング品質が低いほどトサーへの返球が少し乱れる
    const scatter = (1 - timingQuality) * 0.85;
    const jitterX = (Math.random() * 2 - 1) * scatter;
    const jitterZ = (Math.random() * 2 - 1) * scatter * 0.6;

    const baseTarget =
      receiverRole === 'feeder'
        ? {
            x: Math.max(-1.6, Math.min(1.6, feederPos.x * 0.55 - sign * 0.3)),
            z: sign * Math.max(1.65, Math.min(2.65, Math.abs(feederPos.z) - 0.25)),
          }
        : {
            x: Math.max(-1.75, Math.min(1.75, feederPos.x * 0.45 - sign * 0.6)),
            z: sign * 2.15,
          };

    const receiveTarget = {
      x: Math.max(-2.35, Math.min(2.35, baseTarget.x + jitterX)),
      y: 0,
      z: sign * Math.max(1.4, Math.min(3.5, Math.abs(baseTarget.z) + jitterZ)),
    };

    const origin = {
      x: sample.x,
      y: Math.max(0.66, sample.y),
      z: sample.z,
    };

    const flightTime = 1.24 + (1 - timingQuality) * 0.24;
    const traj = createTrajectory(origin, receiveTarget, flightTime, { shotType: 'RECEIVE' });
    const wasServeReceive = this.isServeBallInFlight;

    this._setTrajectory(traj);
    this.netEvaluated = false;
    this.lastTouchTeam = team;
    this.rallyTouchTeam = team;
    this.touchCount = nextTouchCount;
    this.isServeBallInFlight = false;
    this.tossTarget = null;
    this.pendingJump = null;
    this.lastShotTag = 'POINT';

    this._emit({
      type: 'BALL_RECEIVED',
      team,
      role: receiverRole,
      touchCount: this.touchCount,
      wasServeReceive,
      timingQuality,
      timingGrade,
      origin,
      trajectory: traj,
      snapshot: this.getSnapshot(),
    });
    return true;
  }

  _handleToss(command, actors) {
    if (this.state !== MATCH_STATES.RALLY || !this.trajectory || this.pendingAttack) return false;

    const team = command.team;
    if (!team) return false;

    const nextTouchCount = this.rallyTouchTeam === team ? this.touchCount + 1 : 1;
    if (nextTouchCount > MATCH_RULES.MAX_TOUCHES) {
      const sample = sampleTrajectory(this.trajectory, this.elapsed);
      this._awardPoint(MatchEngine.opposite(team), 'FOUR_TOUCH', {
        x: sample.x,
        y: sample.y,
        z: sample.z,
        inBounds: true,
      });
      return true;
    }

    const sample = sampleTrajectory(this.trajectory, this.elapsed);
    const sign = team === 'player' ? 1 : -1;
    const tossData = command.tossData || {
      flightTime: 1.46,
      peakY: 3.9,
      heightRatio: 0.88,
      targetX: 0,
      targetZ: sign * 0.92,
      typeLabel: 'HIGH LOB',
      courseLabel: 'CENTER',
    };

    // ボールが足元（0.32m〜0.88m）から蹴り上がるように補正
    const origin = {
      x: sample.x,
      y: Math.max(0.32, Math.min(sample.y, 0.88)),
      z: sample.z,
    };

    const feederRole = command.role || 'feeder';
    const feederStats = normalize4Stats(actors?.[team]?.[feederRole]?.stats);
    const { trajectory: traj, attackSpot } = createTossTrajectory(
      origin,
      tossData,
      feederStats,
      sign
    );

    this._setTrajectory(traj);
    this.netEvaluated = false;
    this.lastTouchTeam = team;
    this.rallyTouchTeam = team;
    this.touchCount = nextTouchCount;
    this.isServeBallInFlight = false;
    this.tossTarget = attackSpot;
    this.pendingJump = null;
    this.lastShotTag = 'POINT';

    this._emit({
      type: 'BALL_TOSSED',
      team,
      role: feederRole,
      touchCount: this.touchCount,
      origin,
      attackSpot: { ...this.tossTarget },
      tossData,
      trajectory: traj,
      snapshot: this.getSnapshot(),
    });
    return true;
  }

  /**
   * 3タッチ目・第1段階：アタック用ジャンプ開始
   * 滞空時間中に「シザース」または「ローリング」を押すことで空中アタックへ移行する
   */
  _handleAttackJump(command, actors) {
    if (this.state !== MATCH_STATES.RALLY || !this.trajectory || this.pendingAttack) return false;
    const team = command.team;
    if (!team || this.rallyTouchTeam !== team || this.touchCount !== 2) return false;
    if (this.pendingJump && this.pendingJump.team === team) return false;

    const role = command.role || 'killer';
    const stats = normalize4Stats(actors?.[team]?.[role]?.stats);
    const jmpNorm = Math.max(0.3, Math.min(1.0, stats.JMP / 100));
    const duration = 0.64 + (jmpNorm - 0.5) * 0.22; // JMP が高いほど滞空猶予が長い

    this.pendingJump = {
      team,
      role,
      elapsed: 0,
      duration,
      peakY: 2.25 + jmpNorm * 0.85,
    };

    this._emit({
      type: 'ATTACK_JUMPED',
      team,
      role,
      duration,
      snapshot: this.getSnapshot(),
    });
    return true;
  }

  _computeJumpReachHeight(jumpState, stats) {
    if (!jumpState) return 1.35;
    const progress = Math.max(0, Math.min(1, jumpState.elapsed / Math.max(jumpState.duration, 0.1)));
    const arc = Math.pow(Math.sin(progress * Math.PI), 0.78);
    const baseElev = arc * 0.92;
    const jmp = Math.max(30, Math.min(100, stats?.JMP ?? 65));
    const liftBonus = Math.max(-0.08, Math.min(0.36, ((jmp - 58) / 42) * 0.34));
    const liftRatio = Math.max(0, Math.min(1.25, baseElev / 0.85));
    const totalElev = Math.max(0, baseElev + liftBonus * liftRatio);
    return Math.min(4.5, 1.35 + totalElev * 2.06);
  }

  /**
   * 3タッチ目・アタック発動（SCISSORS / ROLLING）
   * - キャラのジャンプ到達高さとボールの高さの差で判定（ズレすぎると空振り）
   * - ボールは止めず、インパクトまでの短い発生時間で発射同期
   */
  _handleAttack(command, actors) {
    if (this.state !== MATCH_STATES.RALLY || !this.trajectory || this.pendingAttack) return false;

    const team = command.team;
    const attackType = command.attackType === 'rolling' ? 'rolling' : 'scissors';
    if (!team) return false;

    const isAirborne = Boolean(this.pendingJump && this.pendingJump.team === team);
    if (command.requireJump && !isAirborne) {
      return false;
    }

    const nextTouchCount = this.rallyTouchTeam === team ? this.touchCount + 1 : 1;
    if (nextTouchCount > MATCH_RULES.MAX_TOUCHES) {
      const sample = sampleTrajectory(this.trajectory, this.elapsed);
      this._awardPoint(MatchEngine.opposite(team), 'FOUR_TOUCH', {
        x: sample.x,
        y: sample.y,
        z: sample.z,
        inBounds: true,
      });
      return true;
    }

    const sample = sampleTrajectory(this.trajectory, this.elapsed);
    const attackerRole = command.role || 'killer';
    const attackerStats = normalize4Stats(actors?.[team]?.[attackerRole]?.stats);
    const avail = getAttackAvailability(sample.y, attackerStats);
    if (!avail[attackType] && !command.force) {
      return false;
    }

    const impactTime =
      attackType === 'rolling'
        ? ATTACK_TIMING.ROLLING_IMPACT_TIME
        : ATTACK_TIMING.SCISSORS_IMPACT_TIME;
    const followTime =
      attackType === 'rolling'
        ? ATTACK_TIMING.ROLLING_FOLLOW_TIME
        : ATTACK_TIMING.SCISSORS_FOLLOW_TIME;
    const impactRatio =
      attackType === 'rolling'
        ? ATTACK_TIMING.ROLLING_IMPACT_RATIO
        : ATTACK_TIMING.SCISSORS_IMPACT_RATIO;

    // キャラの到達高さとボールの現在高さを比較して打点・精度を判定
    let timingQuality = 0.85;
    let timingGrade = 'GOOD';
    let effectiveStrikeY = sample.y;

    if (isAirborne) {
      const flxScale = getFlxWindowScale(attackerStats);
      const actorReachY =
        actors?.[team]?.[attackerRole]?.strikeHeight ??
        this._computeJumpReachHeight(this.pendingJump, attackerStats);

      const heightDiff = Math.abs(sample.y - actorReachY);
      const whiffLimit = ATTACK_TIMING.WHIFF_HEIGHT_DIFF * flxScale;

      // 高さが合っていない場合は空振り（ボールはそのまま落ちる）
      if (!command.force && heightDiff > whiffLimit) {
        this.pendingJump = null;
        this._emit({
          type: 'ATTACK_WHIFFED',
          team,
          role: attackerRole,
          attackType,
          fromJump: true,
          impactDuration: impactTime,
          followDuration: followTime * 0.75,
          impactRatio,
          ballY: sample.y,
          reachY: actorReachY,
          reason: sample.y > actorReachY ? 'TOO_LOW' : 'TOO_HIGH',
        });
        return false;
      }

      if (heightDiff <= ATTACK_TIMING.PERFECT_HEIGHT_DIFF * flxScale) {
        timingQuality = 1.0;
        timingGrade = 'PERFECT';
      } else if (heightDiff <= ATTACK_TIMING.GOOD_HEIGHT_DIFF * flxScale) {
        timingQuality = 0.86;
        timingGrade = 'GOOD';
      } else {
        timingQuality = 0.66;
        timingGrade = 'NORMAL';
      }

      // キャラの到達高さが上限になる（最大4.5mまで）
      effectiveStrikeY = Math.max(1.25, Math.min(4.5, sample.y, actorReachY + 0.18));
      this.pendingJump = null;
    }

    const impactDelay = command.immediate ? 0 : impactTime;

    this.pendingAttack = {
      team,
      role: attackerRole,
      attackType,
      aimX: Math.max(-1, Math.min(1, command.aimX ?? 0)),
      aimZ: Math.max(-1, Math.min(1, command.aimZ ?? 0)),
      timer: impactDelay,
      lockedHeight: effectiveStrikeY,
      touchCount: nextTouchCount,
      timingQuality,
      timingGrade,
      fromJump: isAirborne,
      intentionalOutBias: command.intentionalOutBias || 0,
    };

    this._emit({
      type: 'ATTACK_STARTED',
      team,
      role: this.pendingAttack.role,
      attackType,
      fromJump: isAirborne,
      timingGrade,
      ballPos: { x: sample.x, y: sample.y, z: sample.z },
      impactDelay,
      impactDuration: impactTime,
      followDuration: followTime,
      impactRatio,
    });

    if (impactDelay <= 0) {
      const pending = this.pendingAttack;
      this.pendingAttack = null;
      this._launchPendingAttack(pending, sample, actors);
    }

    return true;
  }

  _launchPendingAttack(pending, sample, actors) {
    const team = pending.team;
    const targetSide = MatchEngine.opposite(team);
    const sideSign = team === 'player' ? 1 : -1;
    const attackerRole = pending.role || 'killer';
    const killerStats = normalize4Stats(
      actors?.[team]?.[attackerRole]?.stats || { POW: 72, JMP: 72, SPD: 65, FLX: 65 }
    );

    // 実際に動いているボールの高さと、ジャンプ到達上限の低い方を打点にする（最大4.5m）
    const strikeY = Math.max(1.25, Math.min(4.5, sample.y, pending.lockedHeight));
    const origin = {
      x: sample.x,
      y: strikeY,
      z: sideSign * Math.max(0.46, Math.abs(sample.z)),
    };

    let traj = createAttackTrajectory(pending.attackType, origin, {
      aimX: pending.aimX,
      aimZ: pending.aimZ ?? 0,
      timingQuality: pending.timingQuality ?? 0.85,
      targetSide,
      attackerStats: killerStats,
      isOnline: this.isOnline, // ★追加
    });

    if (pending.intentionalOutBias !== 0) {
      const targetSign = targetSide === 'opponent' ? -1 : 1;
      const outTarget = {
        x: Math.max(-3.55, Math.min(3.55, traj.target.x + pending.intentionalOutBias)),
        y: 0,
        z: targetSign * (COURT.HALF_LENGTH + 0.35),
      };
      traj = createTrajectory(origin, outTarget, traj.flightTime, {
        shotType: traj.shotType,
        attackType: pending.attackType,
        power: killerStats.POW,
      });
    }

    this._setTrajectory(traj);
    this.netEvaluated = false;
    this.lastTouchTeam = team;
    this.rallyTouchTeam = targetSide;
    this.touchCount = 0;
    this.isServeBallInFlight = false;
    this.tossTarget = null;
    this.pendingJump = null;

    const isFeintAttack = traj.shotType === 'FEINT_ATTACK';
    this.lastShotTag = isFeintAttack
      ? 'FEINT_ATTACK'
      : pending.attackType === 'rolling'
        ? 'ROLLING_SPIKE'
        : 'SCISSORS_SPIKE';

    this._emit({
      type: 'ATTACK_LAUNCHED',
      team,
      role: attackerRole,
      attackType: pending.attackType,
      isFeint: isFeintAttack,
      timingGrade: pending.timingGrade,
      timingQuality: pending.timingQuality,
      origin,
      trajectory: traj,
      snapshot: this.getSnapshot(),
    });
  }

  _handleBlockJump(command) {
    if (this.state !== MATCH_STATES.RALLY) return false;
    this._emit({
      type: 'BLOCK_JUMPED',
      team: command.team || 'player',
      role: command.role || 'killer',
    });
    return true;
  }

  /**
   * ブロック判定用の X 座標を返す（キャラの移動・見た目座標は変更しない）
   * 空中ブロック中（isJumping === true）のみ横方向へオフセットする
   */
  _getBlockJudgeX(actor, defendingTeam) {
    if (!actor?.isJumping) return actor.x;
    const sideSign = defendingTeam === 'player' ? -1 : 1;
    return actor.x + sideSign * BLOCK_HIT_OFFSET_X;
  }

  _pickActiveBlocker(defendingTeam, xAtNet, actors) {
    const teamActors = actors?.[defendingTeam];
    if (!teamActors) return null;

    let best = null;
    let bestScore = Infinity;

    for (const role of ['killer', 'feeder', 'tekong']) {
      const a = teamActors[role];
      if (!a) continue;
      if (Math.abs(a.z) >= PHYSICS.BLOCK_ZONE_Z) continue;
      const judgeX = this._getBlockJudgeX(a, defendingTeam);
      const dx = Math.abs(judgeX - xAtNet);
      const jumpBonus = a.isJumping ? -0.45 : 0;
      const score = dx + jumpBonus;
      if (score < bestScore) {
        bestScore = score;
        best = a;
      }
    }
    return best;
  }

  _resolveFloorLanding(sample) {
    const traj = this.trajectory;
    const bounds = traj.bounds;
    const landedSide = sample.z >= 0 ? 'player' : 'opponent';
    const lastTouch = this.lastTouchTeam || this.servingTeam;

    let winner;
    let reason;

    if (!bounds.inBounds) {
      winner = MatchEngine.opposite(lastTouch);
      reason = 'OUT';
    } else if (landedSide === lastTouch) {
      winner = MatchEngine.opposite(landedSide);
      if (this.lastShotTag === 'SHUTOUT_BLOCK') {
        reason = 'SHUTOUT_BLOCK';
      } else if (this.lastShotTag === 'BLAST_THROUGH') {
        reason = 'BLAST_THROUGH';
      } else if (this.touchCount >= MATCH_RULES.MAX_TOUCHES) {
        reason = 'FOUR_TOUCH';
      } else {
        reason = 'POINT';
      }
    } else {
      winner = lastTouch;
      if (this.isServeBallInFlight) {
        reason = 'SERVICE_ACE';
      } else {
        reason = this.lastShotTag || 'POINT';
      }
    }

    this._awardPoint(winner, reason, {
      x: sample.x,
      y: 0,
      z: sample.z,
      inBounds: bounds.inBounds,
      vx: sample.vx,
      vy: sample.vy,
      vz: sample.vz,
    });
  }

  _awardPoint(winner, reason, landingInfo) {
    if (this._scoredRallyId === this.rallyId) return;
    if (this.state !== MATCH_STATES.RALLY && this.state !== MATCH_STATES.SERVE_TOSS) return;

    this._scoredRallyId = this.rallyId;
    this.scores[winner] += 1;
    this.stats[winner].points += 1;

    if (reason === 'ROLLING_SPIKE' || reason === 'BLAST_THROUGH') {
      this.stats[winner].rolling += 1;
    } else if (reason === 'SCISSORS_SPIKE') {
      this.stats[winner].scissors += 1;
    } else if (reason === 'FEINT_ATTACK') {
      this.stats[winner].tap += 1;
    } else if (reason === 'SHUTOUT_BLOCK') {
      this.stats[winner].block += 1;
    } else if (reason === 'SERVICE_ACE') {
      this.stats[winner].ace += 1;
    }

    const prevServer = this.servingTeam;
    this._updateServingTeamAfterPoint(winner);
    const serveChanged = prevServer !== this.servingTeam;

    const wScore = this.scores[winner];
    const lScore = this.scores[MatchEngine.opposite(winner)];
    const isDeuceSet = lScore >= this.rules.deuceStart;
    const wonSet = isDeuceSet
      ? wScore >= this.rules.maxSetPoints
      : wScore >= this.rules.pointsToWin;

    const presentation = REASON_PRESENTATION[reason] || REASON_PRESENTATION.POINT;

    this.lastPointInfo = {
      rallyId: this.rallyId,
      winner,
      reason,
      title: presentation.title,
      color: presentation.color,
      scores: { ...this.scores },
      wonSet,
      serveChanged,
      nextServingTeam: this.servingTeam,
      landing: landingInfo,
    };

    this.state = MATCH_STATES.POINT_SCORED;
    this.stateTimer = MATCH_RULES.POINT_DISPLAY_TIME;
    this.pendingJump = null;
    this.pendingAttack = null;
    this.queuedServeKick = null;
    this.pendingServe = null;

    this._emit({
      type: 'POINT_SCORED',
      ...this.lastPointInfo,
      snapshot: this.getSnapshot(),
    });
  }

  _updateServingTeamAfterPoint() {
    this.servingTeam = MatchEngine.opposite(this.servingTeam);
  }

  _advanceAfterPoint() {
    if (this.lastPointInfo && this.lastPointInfo.wonSet) {
      const winner = this.lastPointInfo.winner;
      this.sets[winner] += 1;
      this.setHistory.push({
        set: this.currentSet,
        player: this.scores.player,
        opponent: this.scores.opponent,
        winner,
      });

      if (this.sets[winner] >= this.rules.setsToWin) {
        this.matchWinner = winner;
        this.state = MATCH_STATES.MATCH_END;
        this.stateTimer = 0;
        this._emit({
          type: 'MATCH_ENDED',
          winner,
          snapshot: this.getSnapshot(),
        });
        return;
      }

      this.state = MATCH_STATES.SET_END;
      this.stateTimer = MATCH_RULES.SET_END_DISPLAY_TIME;
      this._emit({
        type: 'SET_ENDED',
        setNumber: this.currentSet,
        winner,
        scores: { ...this.scores },
        sets: { ...this.sets },
        snapshot: this.getSnapshot(),
      });
      return;
    }

    this._enterServeWait(true);
  }

  _startNextSet() {
    this.currentSet += 1;
    this.scores = { player: 0, opponent: 0 };
    this.setStartingServer = MatchEngine.opposite(this.setStartingServer);
    this.servingTeam = this.setStartingServer;
    this.lastPointInfo = null;
    this._enterServeWait(true);
  }

  _emit(event) {
    if (this.onEvent) {
      this.onEvent(event);
    }
  }
}
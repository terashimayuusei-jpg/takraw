import { COURT, NET, PHYSICS } from '../config.js';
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

/**
 * 試合進行ステートマシンの全状態
 */
export const MATCH_STATES = Object.freeze({
  SERVE_WAIT: 'SERVE_WAIT',
  SERVE_TOSS: 'SERVE_TOSS',
  RALLY: 'RALLY',
  POINT_SCORED: 'POINT_SCORED',
  SERVE_MODE: 'rotation_3',
  SET_END: 'SET_END',
  MATCH_END: 'MATCH_END',
});

/**
 * セパタクロー公式ルール準拠の試合定数（15点先取・デュース最大17点・2セット先取・3本交代）
 */
export const MATCH_RULES = Object.freeze({
  POINTS_TO_WIN_SET: 15,
  DEUCE_START: 14,
  MAX_SET_POINTS: 17,
  SETS_TO_WIN_MATCH: 2,
  SERVE_ROTATION_COUNT: 3,
  SERVE_MODE: 'rotation_3',
  MAX_TOUCHES: 3,
  POINT_DISPLAY_TIME: 1.85,
  SET_END_DISPLAY_TIME: 2.35,
  SERVE_TOSS_FLIGHT_TIME: 1.24,
});

/**
 * 得点理由ごとの大型カットイン定義
 */
const REASON_PRESENTATION = Object.freeze({
  ROLLING_SPIKE: { title: 'ROLLING SPIKE!', color: '#fde047' },
  SCISSORS_SPIKE: { title: 'SCISSORS SPIKE!', color: '#38bdf8' },
  TAP_SHOT: { title: 'TAP SHOT!', color: '#34d399' },
  BLAST_THROUGH: { title: 'BLAST THROUGH!', color: '#fb7185' },
  SHUTOUT_BLOCK: { title: 'SHUTOUT BLOCK!', color: '#f97316' },
  SERVICE_ACE: { title: 'SERVICE ACE!', color: '#facc15' },
  OUT: { title: 'OUT!', color: '#f87171' },
  NET_FAULT: { title: 'NET FAULT!', color: '#f87171' },
  FOUR_TOUCH: { title: '4 TOUCHES!', color: '#fb923c' },
  SERVE_FAULT: { title: 'SERVE FAULT!', color: '#f87171' },
  POINT: { title: 'POINT!', color: '#38bdf8' },
});

/**
 * 通信非依存・3対3セパタクロー正規試合進行エンジン
 * - Three.js / DOM に一切依存せず、全行動を dispatchAction(command) で決定的に処理する
 * - Phase 4 オンライン対戦時のコマンド同期（Input / Action Replication）へそのまま移行可能
 */
export class MatchEngine {
  /**
   * @param {Object} [options]
   * @param {(event: Object) => void} [options.onEvent]
   * @param {'player' | 'opponent'} [options.initialServingTeam='player']
   */
  constructor(options = {}) {
    this.onEvent = options.onEvent || null;
    this.initialServingTeam = options.initialServingTeam || 'player';

    this.state = MATCH_STATES.SERVE_WAIT;
    this.stateTimer = 0;

    // スコア・セット・サーブ権管理
    this.currentSet = 1;
    this.setStartingServer = this.initialServingTeam;
    this.servingTeam = this.initialServingTeam;
    this.scores = { player: 0, opponent: 0 };
    this.sets = { player: 0, opponent: 0 };
    this.setHistory = [];
    this.matchWinner = null;

    // 試合スタッツ（リザルト画面用）
    this.stats = {
      player: { points: 0, rolling: 0, scissors: 0, tap: 0, block: 0, ace: 0 },
      opponent: { points: 0, rolling: 0, scissors: 0, tap: 0, block: 0, ace: 0 },
    };

    // ラリー状態＆二重得点ガード
    this.rallyId = 0;
    this._scoredRallyId = -1;
    this.rallyTouchTeam = null; // 現在ボールを操作しているチーム ('player' | 'opponent')
    this.touchCount = 0; // 現在チームのタッチ数 (0..3)
    this.lastTouchTeam = null; // 最後にボールへ触れたチーム（アウト・ネットフォルト帰属判定）
    this.lastShotTag = 'POINT'; // 直前の攻撃・サーブ種別
    this.isServeBallInFlight = false; // サーブ着弾時の SERVICE ACE 判定用

    // ボール軌道＆ネット/ブロック判定フラグ
    this.trajectory = null;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.tossTarget = null;
    this.lastBlockResult = null;
    this.lastPointInfo = null;

    // サーブトス＆キック同期状態
    this.serveTossTarget = null;
    this.queuedServeKick = null; // { team, aimX, powerRatio }
    this.pendingServe = null; // { team, aimX, powerRatio, timer }

    // 3タッチ目アタック予備動作（モーション打点同期用）
    this.pendingAttack = null; // { team, role, attackType, aimX, timer, lockedHeight }

    // コマンドログ（将来のオンラインリプレイ／同期デバッグ用）
    this.commandLog = [];

    this._enterServeWait(true);
  }

  /**
   * 相手チーム名を返すユーティリティ
   * @param {'player' | 'opponent'} team
   * @returns {'player' | 'opponent'}
   */
  static opposite(team) {
    return team === 'player' ? 'opponent' : 'player';
  }

  /**
   * サーブ待機時の正規フォーメーション座標を返す
   * - tekong: サーブサークル中央 (x=0, z=±4.25m)
   * - feeder: クォーターサークル付近（サーブトス役）
   * - killer: 反対側クォーターサークル付近
   *
   * @param {'player' | 'opponent'} team
   */
  getServeFormation(team) {
    const sign = team === 'player' ? 1 : -1;
    const isServing = this.servingTeam === team;

    if (isServing) {
      return {
        tekong: { x: 0, z: sign * COURT.SERVICE_CIRCLE_Z },
        feeder: { x: sign * 1.95, z: sign * 0.85 },
        killer: { x: -sign * 1.95, z: sign * 0.85 },
      };
    }

    // レシーブ側陣形（後方中央＋左右バランス）
    return {
      tekong: { x: 0, z: sign * 4.75 },
      feeder: { x: sign * 1.55, z: sign * 2.55 },
      killer: { x: -sign * 1.55, z: sign * 2.55 },
    };
  }

  /**
   * 現在のサーブ権における残りサーブ本数（通常3本交代 / デュース1本交代）を算出
   */
  getServesRemaining() {
    if (this.isDeuce()) return 1;
    const total = this.scores.player + this.scores.opponent;
    const used = total % MATCH_RULES.SERVE_ROTATION_COUNT;
    return MATCH_RULES.SERVE_ROTATION_COUNT - used;
  }

  /**
   * 現在デュース中（14-14以降）かどうか
   */
  isDeuce() {
    return (
      this.scores.player >= MATCH_RULES.DEUCE_START &&
      this.scores.opponent >= MATCH_RULES.DEUCE_START
    );
  }

  /**
   * 現在のボール座標・速度スナップショットを評価
   */
  getBallSample() {
    if (!this.trajectory) return null;
    return sampleTrajectory(this.trajectory, this.elapsed);
  }

  /**
   * 現在の試合状態の読み取り専用スナップショットを取得（HUD・AI・レンダラー向け）
   */
  getSnapshot() {
    const ball = this.getBallSample();
    return {
      state: this.state,
      stateTimer: this.stateTimer,
      currentSet: this.currentSet,
      scores: { ...this.scores },
      sets: { ...this.sets },
      setHistory: this.setHistory.map((s) => ({ ...s })),
      servingTeam: this.servingTeam,
      servesRemaining: this.getServesRemaining(),
      isDeuce: this.isDeuce(),
      matchWinner: this.matchWinner,
      rallyId: this.rallyId,
      rallyTouchTeam: this.rallyTouchTeam,
      elapsed: this.elapsed,
      touchCount: this.touchCount,
      lastTouchTeam: this.lastTouchTeam,
      trajectory: this.trajectory,
      ball,
      tossTarget: this.tossTarget ? { ...this.tossTarget } : null,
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
   * すべてのプレイヤー／CPU行動の唯一の入り口（オンライン同期コマンド契約）
   *
   * @param {{
   *   type: 'START_MATCH' | 'REMATCH' | 'REQUEST_SERVE_TOSS' | 'SERVE_KICK' | 'RECEIVE' | 'TOSS' | 'ATTACK' | 'BLOCK_JUMP' | 'SWITCH_ROLE',
   *   team?: 'player' | 'opponent',
   *   [key: string]: any
   * }} command
   * @param {Object} [actors] - 両チーム6人の現在座標＆ステータススナップショット
   * @returns {boolean} コマンドが受理されたか
   */
  dispatchAction(command, actors = null) {
    if (!command || !command.type) return false;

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
        this._resetMatch(command.initialServingTeam || this.initialServingTeam);
        return true;

      case 'REQUEST_SERVE_TOSS':
        return this._handleRequestServeToss(command, actors);

      case 'SERVE_KICK':
        return this._handleServeKick(command, actors);

      case 'RECEIVE':
        return this._handleReceive(command, actors);

      case 'TOSS':
        return this._handleToss(command, actors);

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

  /**
   * 毎フレームの試合ステート＆軌道・ネット・ブロック・着弾判定更新
   *
   * @param {number} dt
   * @param {Object} actors - { player: { tekong, feeder, killer }, opponent: { tekong, feeder, killer } }
   */
  update(dt, actors) {
    if (dt <= 0) return;

    // 1. 得点後・セット終了後のインターバル遷移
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

    // 2. サーブトス滞空中（フィーダー -> サークル内テコン）
    if (this.state === MATCH_STATES.SERVE_TOSS) {
      if (!this.trajectory) return;
      this.elapsed += dt;
      const sample = sampleTrajectory(this.trajectory, this.elapsed);

      // 振り上げ→打ち下ろしのインパクト瞬間でサーブ発射
      if (this.pendingServe) {
        this.pendingServe.timer -= dt;
        if (this.pendingServe.timer <= 0 || sample.landed) {
          const pending = this.pendingServe;
          this.pendingServe = null;
          this._executeServeKickNow(pending, sample, actors);
        }
        return;
      }

      // 早押し予約がある場合、ちょうど頭上打点付近になるタイミングで開始
      if (this.queuedServeKick && this.elapsed >= 0.32 && sample.vy <= 1.6 && sample.y <= 2.45) {
        const queued = this.queuedServeKick;
        this.queuedServeKick = null;
        this._beginServeSwing(queued);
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

    // 3. ラリー中（ボール飛行・予備動作打点同期・ネット/ブロック判定・床着弾判定）
    if (this.state === MATCH_STATES.RALLY) {
      if (!this.trajectory) return;
      this.elapsed += dt;
      const sample = sampleTrajectory(this.trajectory, this.elapsed);

      // 3-A. アタック予備動作カウントダウン完了 → 正確な打点タイミングで発射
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

      // 3-B. Z=0（ネット平面）通過瞬間のネット接触＆ブロック衝突判定
      const net = this.trajectory.netCheck;
      if (!this.netEvaluated && net.crossesNet && net.tNet !== null && this.elapsed >= net.tNet) {
        this.netEvaluated = true;

        // ネット接触チェック
        if (net.hitNet) {
          if (net.type === 'net_fault') {
            // ネットに突き刺さった → 打った側の即失点（二重得点ガード発動）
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
            // ネット上端かすめ（ネットイン）：速度を落として相手手前へポトリと落とす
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
            this.trajectory = createTrajectory(cordOrigin, cordTarget, 0.92, {
              shotType: 'NET_CORD',
            });
            this.elapsed = 0;
            this.netEvaluated = true;
            this._emit({
              type: 'NET_HIT',
              netType: 'net_cord',
              position: cordOrigin,
              trajectory: this.trajectory,
            });
            return;
          }
        }

        // ネットを通過 → 守備側ネット際ブロッカーとの空間衝突判定
        const defendingTeam = this.trajectory.velocity.vz < 0 ? 'opponent' : 'player';
        const attackingTeam = MatchEngine.opposite(defendingTeam);
        const blocker = this._pickActiveBlocker(defendingTeam, net.xAtNet, actors);
        const attackerStats = actors?.[attackingTeam]?.killer?.stats || {
          POW: this.trajectory.power || 70,
          JMP: 70,
          TEC: 60,
        };

        if (blocker) {
          const blockResult = evaluateBlockCollision(this.trajectory, blocker, attackerStats);
          this.lastBlockResult = blockResult;

          if (blockResult.collided && blockResult.reboundTrajectory) {
            const impactPos = {
              x: net.xAtNet,
              y: Math.max(NET.HEIGHT + 0.08, net.yAtNet),
              z: 0,
            };
            this.trajectory = blockResult.reboundTrajectory;
            this.elapsed = 0;
            this.netEvaluated = true;
            this.isServeBallInFlight = false;

            if (blockResult.outcome === 'stuff_block') {
              // 完全ブロック：攻撃側コートへ跳ね返る（最後に触ったのはブロッカー側）
              this.lastTouchTeam = defendingTeam;
              this.rallyTouchTeam = attackingTeam;
              this.touchCount = 0;
              this.lastShotTag = 'SHUTOUT_BLOCK';
            } else if (blockResult.outcome === 'one_touch') {
              // ワンタッチ：ブロック接触は3タッチに数えない（守備側0タッチから開始）
              this.lastTouchTeam = defendingTeam;
              this.rallyTouchTeam = defendingTeam;
              this.touchCount = 0;
              this.lastShotTag = 'POINT';
            } else if (blockResult.outcome === 'blast_through') {
              // 弾き飛ばし：守備側へ吹き飛ぶ（イン着弾時は攻撃側得点）
              this.lastTouchTeam = attackingTeam;
              this.rallyTouchTeam = defendingTeam;
              this.touchCount = 0;
              this.lastShotTag = 'BLAST_THROUGH';
            }

            this._emit({
              type: 'BLOCK_COLLISION',
              outcome: blockResult.outcome,
              blockingTeam: defendingTeam,
              attackingTeam,
              position: impactPos,
              result: blockResult,
              trajectory: this.trajectory,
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

      // 3-C. 床着弾（ワンバウンド）判定 → イン/アウト＆得点確定
      if (sample.landed) {
        this._resolveFloorLanding(sample);
      }
    }
  }

  /* ========================================================================
   * コマンドハンドラ群
   * ======================================================================== */

  _resetMatch(startingServer) {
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
    this.trajectory = null;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.tossTarget = null;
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

  /**
   * サーブ開始：フィーダーがサーブサークル内のテコンへ山なりトスを投げる
   */
  _handleRequestServeToss(command, actors) {
    if (this.state !== MATCH_STATES.SERVE_WAIT) return false;
    if (command.team && command.team !== this.servingTeam) return false;

    const team = this.servingTeam;
    const sign = team === 'player' ? 1 : -1;
    const formation = this.getServeFormation(team);

    const feederPos = actors?.[team]?.feeder || formation.feeder;
    const tekongPos = actors?.[team]?.tekong || formation.tekong;

    const origin = {
      x: feederPos.x,
      y: 1.18,
      z: feederPos.z,
    };

    // テコンの蹴りやすい前方打点を通って床に落ちるトス軌道を構築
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

    this.trajectory = createTrajectory(origin, floorTarget, floorFlightTime, {
      shotType: 'SERVE_TOSS',
    });
    this.elapsed = 0;
    this.netEvaluated = false;
    this.serveTossTarget = hitPoint;
    this.queuedServeKick = null;
    this.state = MATCH_STATES.SERVE_TOSS;
    this.stateTimer = 0;

    this._emit({
      type: 'SERVE_TOSS_LAUNCHED',
      team,
      origin,
      hitPoint,
      trajectory: this.trajectory,
    });
    return true;
  }

  /**
   * サーブサークル内のテコンによるホースサーブ蹴り出し
   */
  _handleServeKick(command) {
    if (this.state !== MATCH_STATES.SERVE_TOSS || !this.trajectory) return false;
    if (command.team && command.team !== this.servingTeam) return false;
    if (this.pendingServe) return false;

    const sample = sampleTrajectory(this.trajectory, this.elapsed);
    const payload = {
      team: this.servingTeam,
      aimX: command.aimX ?? 0,
      powerRatio: command.powerRatio ?? 0.85,
    };

    if (this.elapsed < 0.32 || (sample.vy > 1.6 && sample.y > 2.35)) {
      this.queuedServeKick = payload;
      this._emit({
        type: 'SERVE_KICK_QUEUED',
        team: this.servingTeam,
      });
      return true;
    }

    this._beginServeSwing(payload);
    return true;
  }

  _beginServeSwing(payload) {
    this.pendingServe = {
      ...payload,
      timer: 0.24,
    };
    this._emit({
      type: 'SERVE_SWING_STARTED',
      team: payload.team,
      impactDelay: 0.24,
    });
  }

  _executeServeKickNow(command, sample, actors) {
    const team = this.servingTeam;
    const targetTeam = MatchEngine.opposite(team);
    const tekongStats = actors?.[team]?.tekong?.stats || { SRV: 68, POW: 65 };

    const aimX = Math.max(-1, Math.min(1, command.aimX ?? 0));
    // 打点（1.55m〜2.15m）に近いほどタイミング評価が高く鋭いサーブになる
    const idealDist = Math.abs(sample.y - 1.82);
    const timingQuality = Math.max(0.45, Math.min(1, 1 - idealDist * 0.55));
    const powerRatio = Math.max(0.45, Math.min(1, command.powerRatio ?? timingQuality));

    const origin = {
      x: sample.x,
      y: Math.max(1.55, Math.min(sample.y, 2.35)),
      z: sample.z,
    };

    // SRV（球速＆カーブ・ドライブ変化量）＋ POW を反映したホースサーブ軌道を生成
    const traj = createServeTrajectory(origin, {
      aimX,
      powerRatio,
      targetSide: targetTeam,
      serverStats: tekongStats,
    });

    this.state = MATCH_STATES.RALLY;
    this.stateTimer = 0;
    this.trajectory = traj;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.lastTouchTeam = team;
    this.rallyTouchTeam = targetTeam;
    this.touchCount = 0;
    this.lastShotTag = 'SERVICE_ACE';
    this.isServeBallInFlight = true;
    this.tossTarget = null;
    this.pendingAttack = null;

    this._emit({
      type: 'SERVE_KICKED',
      team,
      origin,
      trajectory: traj,
      timingQuality,
      snapshot: this.getSnapshot(),
    });
    return true;
  }

  /**
   * 1タッチ目レシーブ（自陣フィーダー方向へ上げる）
   */
  _handleReceive(command, actors) {
    if (this.state !== MATCH_STATES.RALLY || !this.trajectory || this.pendingAttack) return false;

    const team = command.team;
    if (!team) return false;

    // 同一チームの4タッチ目反則チェック（厳密な3タッチ上限）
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
    const feederPos = actors?.[team]?.feeder || { x: sign * 1.1, z: sign * 2.15 };
    const receiverRole = command.role || 'tekong';

    const receiveTarget =
      receiverRole === 'feeder'
        ? {
            x: Math.max(-1.6, Math.min(1.6, feederPos.x * 0.55 + sign * 0.3)),
            y: 0,
            z: sign * Math.max(1.65, Math.min(2.65, Math.abs(feederPos.z) - 0.25)),
          }
        : {
            x: Math.max(-1.75, Math.min(1.75, feederPos.x * 0.45 + sign * 0.6)),
            y: 0,
            z: sign * 2.15,
          };

    const origin = {
      x: sample.x,
      y: Math.max(0.66, sample.y),
      z: sample.z,
    };

    const traj = createTrajectory(origin, receiveTarget, 1.3, { shotType: 'RECEIVE' });

    this.trajectory = traj;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.lastTouchTeam = team;
    this.rallyTouchTeam = team;
    this.touchCount = nextTouchCount;
    this.isServeBallInFlight = false;
    this.tossTarget = null;
    this.lastShotTag = 'POINT';

    this._emit({
      type: 'BALL_RECEIVED',
      team,
      role: receiverRole,
      touchCount: this.touchCount,
      origin,
      trajectory: traj,
      snapshot: this.getSnapshot(),
    });
    return true;
  }

  /**
   * 2タッチ目スワイプトス（フィーダー -> キラー打点）
   */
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

    const origin = {
      x: sample.x,
      y: Math.max(0.92, Math.min(sample.y, 1.48)),
      z: sample.z,
    };

    // TEC（トス精度）を反映した2タッチ目トス軌道を生成
    const feederRole = command.role || 'feeder';
    const feederStats = actors?.[team]?.[feederRole]?.stats || null;
    const { trajectory: traj, attackSpot } = createTossTrajectory(
      origin,
      tossData,
      feederStats,
      sign
    );

    this.trajectory = traj;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.lastTouchTeam = team;
    this.rallyTouchTeam = team;
    this.touchCount = nextTouchCount;
    this.isServeBallInFlight = false;
    this.tossTarget = attackSpot;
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
   * 3タッチ目アタック（TAP / SCISSORS / ROLLING）
   * 予備動作カウントダウンを経て正確な打点位相で発射する
   */
  _handleAttack(command, actors) {
    if (this.state !== MATCH_STATES.RALLY || !this.trajectory || this.pendingAttack) return false;

    const team = command.team;
    const attackType = command.attackType;
    if (!team || !attackType) return false;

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
    const attackerStats = actors?.[team]?.[attackerRole]?.stats || null;
    const avail = getAttackAvailability(sample.y, attackerStats);
    if (!avail[attackType] && !command.force) {
      return false;
    }

    // ネット背向け踏み切り〜空中インパクト位相（AthleteModelAdapter の打点ピーク）と完全同期
    const impactDelayMap = {
      tap: 0.13,
      scissors: 0.38,
      rolling: 0.41,
    };
    const impactDelay = command.immediate ? 0 : (impactDelayMap[attackType] ?? 0.16);

    this.pendingAttack = {
      team,
      role: attackerRole,
      attackType,
      aimX: Math.max(-1, Math.min(1, command.aimX ?? 0)),
      timer: impactDelay,
      lockedHeight: sample.y,
      touchCount: nextTouchCount,
      intentionalOutBias: command.intentionalOutBias || 0,
    };

    this._emit({
      type: 'ATTACK_STARTED',
      team,
      role: this.pendingAttack.role,
      attackType,
      ballPos: { x: sample.x, y: sample.y, z: sample.z },
      impactDelay,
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
    const killerStats = actors?.[team]?.[attackerRole]?.stats || { POW: 72, JMP: 72, TEC: 64 };

    const strikeY = Math.max(1.22, sample.y, pending.lockedHeight * 0.94);
    const origin = {
      x: sample.x,
      y: strikeY,
      z: sideSign * Math.max(0.46, Math.abs(sample.z)),
    };

    let traj = createAttackTrajectory(pending.attackType, origin, {
      aimX: pending.aimX,
      targetSide,
      attackerStats: killerStats,
    });

    // CPUのミス表現（ごく稀にライン際へ少しオーバーする）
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

    this.trajectory = traj;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.lastTouchTeam = team;
    this.rallyTouchTeam = targetSide;
    this.touchCount = 0;
    this.isServeBallInFlight = false;
    this.tossTarget = null;

    if (pending.attackType === 'rolling') {
      this.lastShotTag = 'ROLLING_SPIKE';
    } else if (pending.attackType === 'scissors') {
      this.lastShotTag = 'SCISSORS_SPIKE';
    } else {
      this.lastShotTag = 'TAP_SHOT';
    }

    this._emit({
      type: 'ATTACK_LAUNCHED',
      team,
      role: attackerRole,
      attackType: pending.attackType,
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

  /* ========================================================================
   * ネット際ブロッカー選出＆着弾イン/アウト・得点・セット遷移処理
   * ======================================================================== */

  _pickActiveBlocker(defendingTeam, xAtNet, actors) {
    const teamActors = actors?.[defendingTeam];
    if (!teamActors) return null;

    let best = null;
    let bestScore = Infinity;

    for (const role of ['killer', 'feeder', 'tekong']) {
      const a = teamActors[role];
      if (!a) continue;
      if (Math.abs(a.z) >= PHYSICS.BLOCK_ZONE_Z) continue;
      const dx = Math.abs(a.x - xAtNet);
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
    // Trajectory の返却形式に依存せず、着弾座標Z（+Z=player, -Z=opponent）から確実に判定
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
    } else if (reason === 'TAP_SHOT') {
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
    const wonSet =
      wScore >= MATCH_RULES.POINTS_TO_WIN_SET &&
      (wScore - lScore >= 2 || wScore >= MATCH_RULES.MAX_SET_POINTS);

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
    this.pendingAttack = null;
    this.queuedServeKick = null;
    this.pendingServe = null;

    this._emit({
      type: 'POINT_SCORED',
      ...this.lastPointInfo,
      snapshot: this.getSnapshot(),
    });
  }

  _updateServingTeamAfterPoint(winner) {
    if (MATCH_RULES.SERVE_MODE === 'winner') {
      this.servingTeam = winner;
      return;
    }

    const p = this.scores.player;
    const o = this.scores.opponent;
    const total = p + o;

    if (p >= MATCH_RULES.DEUCE_START && o >= MATCH_RULES.DEUCE_START) {
      const deucePoints = total - MATCH_RULES.DEUCE_START * 2;
      const baseAtDeuce =
        Math.floor((MATCH_RULES.DEUCE_START * 2) / MATCH_RULES.SERVE_ROTATION_COUNT) % 2 === 0
          ? this.setStartingServer
          : MatchEngine.opposite(this.setStartingServer);
      this.servingTeam =
        deucePoints % 2 === 0 ? baseAtDeuce : MatchEngine.opposite(baseAtDeuce);
      return;
    }

    const blockIndex = Math.floor(total / MATCH_RULES.SERVE_ROTATION_COUNT);
    this.servingTeam =
      blockIndex % 2 === 0 ? this.setStartingServer : MatchEngine.opposite(this.setStartingServer);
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

      if (this.sets[winner] >= MATCH_RULES.SETS_TO_WIN_MATCH) {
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
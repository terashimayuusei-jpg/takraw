import * as THREE from 'three';
import { ANIM_STATES, COURT, PHYSICS } from '../config.js';
import { MATCH_STATES } from '../core/MatchEngine.js';
import { getAttackAvailability } from '../core/Trajectory.js';

/**
 * 難易度・チーム個性ごとに差し替え可能な外部AI設定プリセット
 * （Step 9以降のツアー進行・相手国ごとの戦術カラーにそのまま流用可能）
 */
export const AI_PRESETS = Object.freeze({
  rookie: {
    name: 'ROOKIE',
    reactionDelay: 0.34,
    moveSpeedScale: 0.72,
    receiveReach: 1.38,
    receiveMissRate: 0.24,
    highTossPreference: 0.45,
    openSpaceAwareness: 0.35,
    attackWeights: { rolling: 0.3, scissors: 0.42, tap: 0.28 },
    attackErrorRate: 0.14,
    blockReadSkill: 0.35,
    blockReactionDelay: 0.36,
    blockJumpTimingSkill: 0.42,
    servePowerRange: [0.55, 0.78],
    serveAimSkill: 0.3,
    serveWaitDelay: 1.05,
  },
  standard: {
    name: 'STANDARD',
    reactionDelay: 0.2,
    moveSpeedScale: 0.85,
    receiveReach: 1.58,
    receiveMissRate: 0.11,
    highTossPreference: 0.58,
    openSpaceAwareness: 0.68,
    attackWeights: { rolling: 0.46, scissors: 0.34, tap: 0.2 },
    attackErrorRate: 0.06,
    blockReadSkill: 0.68,
    blockReactionDelay: 0.22,
    blockJumpTimingSkill: 0.68,
    servePowerRange: [0.7, 0.92],
    serveAimSkill: 0.65,
    serveWaitDelay: 0.85,
  },
  ace: {
    name: 'ACE (THAILAND PRO)',
    reactionDelay: 0.11,
    moveSpeedScale: 0.96,
    receiveReach: 1.72,
    receiveMissRate: 0.04,
    highTossPreference: 0.66,
    openSpaceAwareness: 0.9,
    attackWeights: { rolling: 0.56, scissors: 0.28, tap: 0.16 },
    attackErrorRate: 0.025,
    blockReadSkill: 0.88,
    blockReactionDelay: 0.12,
    blockJumpTimingSkill: 0.86,
    servePowerRange: [0.82, 1.0],
    serveAimSkill: 0.88,
    serveWaitDelay: 0.72,
  },
});

export const DEFAULT_AI_PROFILE = AI_PRESETS.standard;

/**
 * 3対3セパタクロー対戦CPU思考AI（通信非依存・dispatchAction経由で全行動を発行）
 *
 * - 攻撃構築: 1st着弾予測レシーブ → 2nd「低い速攻 vs 高いローリング」＆「左右空きスペース」トス判断 → 3rd技3種選択
 * - 守備連携: プレイヤーのトス高さ(apex.y)とX座標を読み、ネット際ブロッカー寄せ＋後衛ブロック＆ディグ分担
 * - すべての判断傾向・反応遅延・ミス率を外部オブジェクト aiProfile で制御可能
 */
export class CpuBrain {
  /**
   * @param {Object} options
   * @param {'opponent' | 'player'} [options.teamSide='opponent']
   * @param {{ tekong: import('./Athlete.js').Athlete, feeder: import('./Athlete.js').Athlete, killer: import('./Athlete.js').Athlete }} options.athletes
   * @param {import('../core/MatchEngine.js').MatchEngine} options.matchEngine
   * @param {Partial<typeof DEFAULT_AI_PROFILE>} [options.aiProfile]
   */
  constructor({ teamSide = 'opponent', athletes, matchEngine, aiProfile = {} }) {
    this.teamSide = teamSide;
    this.enemySide = teamSide === 'opponent' ? 'player' : 'opponent';
    this.sideSign = teamSide === 'opponent' ? -1 : 1; // opponent = -Z, player = +Z
    this.athletes = athletes;
    this.matchEngine = matchEngine;
    this.profile = { ...DEFAULT_AI_PROFILE, ...aiProfile };

    this._patrolTime = 0;
    this._resetShotMemory();
  }

  /**
   * 試合中でも外部からAIプロファイルを差し替え可能
   * @param {Partial<typeof DEFAULT_AI_PROFILE>} nextProfile
   */
  setProfile(nextProfile) {
    this.profile = { ...DEFAULT_AI_PROFILE, ...nextProfile };
  }

  _resetShotMemory() {
    this._reactionTimer = 0;
    this._blockReactionTimer = 0;
    this._blockJumpUsed = false;
    this._blockTargetX = 0;
    this._blockAnticipatedHeight = 0;
    this._serveTossRequested = false;
    this._serveKickSent = false;

    // 現飛来球に対するレシーブ計画（ミス判定を1球につき1回だけ決定し不自然なブレを防ぐ）
    this._evaluatedTrajRef = null;
    this._receiveRole = 'tekong';
    this._receiveWillMiss = false;
    this._receiveMissOffset = { x: 0, z: 0 };

    // 2ndトス＆3rdアタックの一貫した連携プラン
    this._tossPlan = null;
    this._attackPlan = null;
  }

  /**
   * MatchEngine のドメインイベントを購読し、人間らしい反応遅延＆ブロック読みを駆動する
   * @param {Object} ev
   */
  onMatchEvent(ev) {
    if (!ev || !ev.type) return;

    switch (ev.type) {
      case 'SERVE_WAIT_ENTERED':
      case 'POINT_SCORED':
      case 'MATCH_STARTED':
        this._resetShotMemory();
        break;

      case 'SERVE_TOSS_LAUNCHED':
        if (ev.team === this.teamSide) {
          this._serveKickSent = false;
        }
        break;

      case 'SERVE_KICKED':
        this._reactionTimer = this.profile.reactionDelay * THREE.MathUtils.randFloat(0.75, 1.15);
        this._evaluatedTrajRef = null;
        this._tossPlan = null;
        this._attackPlan = null;
        break;

      case 'BALL_RECEIVED':
        this._reactionTimer = this.profile.reactionDelay * 0.65;
        this._evaluatedTrajRef = null;
        if (ev.team === this.teamSide) {
          this._tossPlan = null;
        }
        break;

      case 'BALL_TOSSED':
        this._evaluatedTrajRef = null;
        if (ev.team === this.enemySide) {
          // プレイヤーのトス高さ・X座標を観測してブロック移動計画を予約
          this._blockJumpUsed = false;
          this._blockReactionTimer =
            this.profile.blockReactionDelay * THREE.MathUtils.randFloat(0.8, 1.25);
          this._blockAnticipatedHeight = ev.trajectory?.apex?.y ?? 2.6;

          const trueSpotX = ev.attackSpot?.x ?? ev.trajectory?.target?.x ?? 0;
          const readErr = (1 - this.profile.blockReadSkill) * THREE.MathUtils.randFloat(-0.95, 0.95);
          this._blockTargetX = THREE.MathUtils.clamp(trueSpotX + readErr, -2.55, 2.55);
        } else {
          // 自陣トス完了 → アタックプランをリセットして3タッチ目判断へ
          this._attackPlan = null;
        }
        break;

      case 'ATTACK_STARTED':
        // プレイヤーがアタック動作に入った瞬間のネット際ブロック反応
        if (ev.team === this.enemySide && !this._blockJumpUsed) {
          this._tryReactiveBlockJump(ev.attackType, ev.ballPos);
        }
        break;

      case 'ATTACK_LAUNCHED':
      case 'BLOCK_COLLISION':
      case 'NET_HIT':
        this._reactionTimer = this.profile.reactionDelay * THREE.MathUtils.randFloat(0.8, 1.2);
        this._evaluatedTrajRef = null;
        this._tossPlan = null;
        this._attackPlan = null;
        break;

      default:
        break;
    }
  }

  /**
   * 毎フレーム更新：3人全員の移動制御と MatchEngine へのアクション発行
   *
   * @param {number} dt
   * @param {ReturnType<import('../core/MatchEngine.js').MatchEngine['getSnapshot']>} snap
   * @param {Object} actorsSnapshot - buildActorsSnapshot() の結果
   */
  update(dt, snap, actorsSnapshot) {
    if (!snap || dt <= 0) return;

    this._patrolTime += dt;
    if (this._reactionTimer > 0) this._reactionTimer = Math.max(0, this._reactionTimer - dt);
    if (this._blockReactionTimer > 0) {
      this._blockReactionTimer = Math.max(0, this._blockReactionTimer - dt);
    }

    const ballPos = snap.ball;
    const lookTarget = ballPos
      ? { x: ballPos.x, z: ballPos.z }
      : { x: 0, z: -this.sideSign * 3.0 };

    // 1. サーブ待機フェーズ
    if (snap.state === MATCH_STATES.SERVE_WAIT) {
      if (snap.servingTeam === this.teamSide && !this._serveTossRequested) {
        if (snap.stateTimer >= this.profile.serveWaitDelay) {
          this._serveTossRequested = true;
          this.matchEngine.dispatchAction(
            { type: 'REQUEST_SERVE_TOSS', team: this.teamSide },
            actorsSnapshot
          );
        }
      }
      this._holdCurrentPositions(dt, lookTarget);
      return;
    }

    // 2. サーブトス滞空フェーズ
    if (snap.state === MATCH_STATES.SERVE_TOSS) {
      if (
        snap.servingTeam === this.teamSide &&
        !this._serveKickSent &&
        !snap.pendingServe &&
        snap.ball &&
        snap.elapsed >= 0.45
      ) {
        this._serveKickSent = true;
        const servePlan = this._decideServePlan(actorsSnapshot);
        this.matchEngine.dispatchAction(
          {
            type: 'SERVE_KICK',
            team: this.teamSide,
            aimX: servePlan.aimX,
            powerRatio: servePlan.powerRatio,
          },
          actorsSnapshot
        );
      }
      this._holdCurrentPositions(dt, lookTarget);
      return;
    }

    // 3. ポイント確定・セット終了・試合終了中は余韻で静止
    if (snap.state !== MATCH_STATES.RALLY || !snap.trajectory || !snap.ball) {
      this._holdCurrentPositions(dt, lookTarget);
      return;
    }

    // 4. ラリー中の3人連携ターゲット決定
    const spd = this.profile.moveSpeedScale;
    const targets = {
      tekong: { x: 0, z: this.sideSign * 4.65, speed: 0.72 * spd },
      feeder: { x: this.sideSign * 1.4, z: this.sideSign * 2.35, speed: 0.76 * spd },
      killer: {
        x: Math.sin(this._patrolTime * 1.15) * 0.65,
        z: this.sideSign * 0.76,
        speed: 0.72 * spd,
      },
    };

    if (snap.rallyTouchTeam === this.enemySide) {
      this._updateDefenseTactics(dt, snap, actorsSnapshot, targets);
    } else if (snap.rallyTouchTeam === this.teamSide) {
      this._updateOffenseTactics(dt, snap, actorsSnapshot, targets);
    }

    // 5. アタック予備動作中はキラーを打点へ滑らかにホーミング
    if (snap.pendingAttack && snap.pendingAttack.team === this.teamSide) {
      const attacker = this.athletes[snap.pendingAttack.role || 'killer'];
      if (attacker) {
        const homing = 1 - Math.exp(-10 * dt);
        attacker.position.x = THREE.MathUtils.lerp(attacker.position.x, snap.ball.x, homing);
        attacker.position.z = THREE.MathUtils.lerp(
          attacker.position.z,
          this.sideSign * Math.max(0.58, Math.abs(snap.ball.z) + 0.16),
          homing
        );
        attacker.yaw = this.teamSide === 'opponent' ? 0 : Math.PI;
      }
    }

    // 6. 3人全員の移動を反映
    for (const role of ['tekong', 'feeder', 'killer']) {
      const t = targets[role];
      this.athletes[role].updateTowardsTarget(t.x, t.z, dt, t.speed, lookTarget);
    }
  }

  /* ========================================================================
   * サーブ思考（相手レシーバーの空きスペース狙い）
   * ======================================================================== */

  _decideServePlan(actorsSnapshot) {
    const enemyActors = actorsSnapshot?.[this.enemySide];
    const openX = this._findBestOpenLaneX(enemyActors, 'deep');
    const skill = this.profile.serveAimSkill;
    const noise = (1 - skill) * THREE.MathUtils.randFloat(-0.65, 0.65);
    const aimX = THREE.MathUtils.clamp((openX / 2.45) * skill + noise, -0.92, 0.92);
    const [pMin, pMax] = this.profile.servePowerRange;
    const powerRatio = THREE.MathUtils.randFloat(pMin, pMax);
    return { aimX, powerRatio };
  }

  /* ========================================================================
   * 守備AI（プレイヤーのトス高さ＆X座標読みブロック ＋ 後衛ブロック＆ディグ連携）
   * ======================================================================== */

  _updateDefenseTactics(dt, snap, actorsSnapshot, targets) {
    const spd = this.profile.moveSpeedScale;
    const enemyActors = actorsSnapshot?.[this.enemySide];
    const enemyKillerX = enemyActors?.killer?.x ?? 0;

    if (snap.touchCount === 0 || snap.touchCount === 1) {
      // 相手1st/2nd構築中：ネット際ブロッカーは相手キラーの助走位置を軽くマーク
      targets.killer = {
        x: THREE.MathUtils.clamp(enemyKillerX * 0.55, -1.75, 1.75),
        z: this.sideSign * 0.74,
        speed: 0.72 * spd,
      };
      targets.feeder = {
        x: this.sideSign * 1.35,
        z: this.sideSign * 2.55,
        speed: 0.72 * spd,
      };
      targets.tekong = {
        x: -THREE.MathUtils.clamp(enemyKillerX * 0.25, -0.85, 0.85),
        z: this.sideSign * 4.85,
        speed: 0.72 * spd,
      };
      return;
    }

    // 相手3タッチ目（トス滞空中）：トス高さとX座標を読んでネット際ブロック＋後衛カバー
    if (snap.touchCount === 2) {
      const sample = snap.ball;
      const isHighToss = this._blockAnticipatedHeight >= 2.65;

      // 1. ブロッカー（killer）：反応遅延経過後にネット際へ寄る
      if (this._blockReactionTimer <= 0) {
        targets.killer = {
          x: this._blockTargetX,
          z: this.sideSign * 0.64,
          speed: (isHighToss ? 0.94 : 0.82) * spd,
        };
      } else {
        targets.killer = {
          x: this.athletes.killer.position.x,
          z: this.sideSign * 0.74,
          speed: 0.4 * spd,
        };
      }

      // 2. 後衛ブロック＆ディグ連携：
      //    - ブロッカーがストレート側を塞ぐ前提で、テコンはクロス深めへシフト
      //    - フィーダーは低いトスならタップ（ネット際落とし）警戒で前詰め、高いトスなら中盤強打カバー
      const crossSign = this._blockTargetX >= 0 ? -1 : 1;
      targets.tekong = {
        x: THREE.MathUtils.clamp(crossSign * 1.15, -1.9, 1.9),
        z: this.sideSign * (isHighToss ? 5.15 : 4.55),
        speed: 0.84 * spd,
      };
      targets.feeder = {
        x: THREE.MathUtils.clamp(this._blockTargetX * 0.45 + crossSign * 0.35, -1.9, 1.9),
        z: this.sideSign * (isHighToss ? 2.85 : 2.1),
        speed: 0.84 * spd,
      };

      // 3. 予測ジャンプ（プレイヤーが高打点ローリングを構えている際、落下頂点付近で先読みブロック）
      if (
        !this._blockJumpUsed &&
        !snap.pendingAttack &&
        this._blockReactionTimer <= 0 &&
        sample.vy < 0 &&
        sample.y <= 3.1 &&
        sample.y >= 2.35
      ) {
        const killer = this.athletes.killer;
        const distX = Math.abs(killer.position.x - sample.x);
        const inZone = Math.abs(killer.position.z) < PHYSICS.BLOCK_ZONE_Z;
        if (inZone && distX <= 0.58 && Math.random() < this.profile.blockJumpTimingSkill * dt * 4.5) {
          this._blockJumpUsed = true;
          this.matchEngine.dispatchAction(
            { type: 'BLOCK_JUMP', team: this.teamSide, role: 'killer' },
            actorsSnapshot
          );
        }
      }
    }
  }

  /**
   * プレイヤーがアタック動作に入った瞬間のリアクションブロック判定
   */
  _tryReactiveBlockJump(attackType, ballPos) {
    if (!ballPos) return;
    const killer = this.athletes.killer;
    if (Math.abs(killer.position.z) >= PHYSICS.BLOCK_ZONE_Z) return;

    // 技ごとの読みやすさ補正（ローリングはタメが長く合わせやすい、タップ・速攻は外されやすい）
    const typeReadFactor =
      attackType === 'rolling' ? 1.12 : attackType === 'scissors' ? 0.92 : 0.78;
    const maxReactDist =
      (attackType === 'rolling' ? 1.42 : attackType === 'scissors' ? 1.15 : 1.05) *
      (0.65 + 0.45 * this.profile.blockReadSkill);

    if (Math.abs(killer.position.x - ballPos.x) > maxReactDist) return;

    const chance = Math.min(0.95, this.profile.blockJumpTimingSkill * typeReadFactor);
    if (Math.random() <= chance) {
      this._blockJumpUsed = true;
      this.matchEngine.dispatchAction(
        { type: 'BLOCK_JUMP', team: this.teamSide, role: 'killer' },
        null
      );
    }
  }

  /* ========================================================================
   * 攻撃構築AI（1stレシーブ → 2nd戦術トス判断 → 3rdアタック3種選択）
   * ======================================================================== */

  _updateOffenseTactics(dt, snap, actorsSnapshot, targets) {
    const spd = this.profile.moveSpeedScale;
    const sample = snap.ball;
    const traj = snap.trajectory;
    const trajTarget = traj.target;

    // ----- 0タッチ目：1stレシーブ（着弾予測座標へ移動＆3人分担） -----
    if (snap.touchCount === 0) {
      if (this._evaluatedTrajRef !== traj) {
        this._prepareReceivePlan(traj);
      }

      const clampedX = THREE.MathUtils.clamp(trajTarget.x, -2.95, 2.95);
      const clampedZ =
        this.sideSign * THREE.MathUtils.clamp(Math.abs(trajTarget.z), 0.62, COURT.HALF_LENGTH - 0.2);

      // 反応遅延が終わるまでは旧位置寄りで初動が遅れる
      if (this._reactionTimer <= 0) {
        const destX = THREE.MathUtils.clamp(
          clampedX + (this._receiveWillMiss ? this._receiveMissOffset.x : 0),
          -3.05,
          3.05
        );
        const destZ =
          this.sideSign *
          THREE.MathUtils.clamp(
            Math.abs(clampedZ + (this._receiveWillMiss ? this._receiveMissOffset.z : 0)),
            0.55,
            COURT.HALF_LENGTH - 0.15
          );
        targets[this._receiveRole] = {
          x: destX,
          z: destZ,
          speed: (this._receiveWillMiss ? 0.66 : 0.96) * spd,
        };
      } else {
        const cur = this.athletes[this._receiveRole].position;
        targets[this._receiveRole] = { x: cur.x, z: cur.z, speed: 0.35 * spd };
      }

      // レシーブ担当以外の2人は次の2ndトス・3rd助走へ先回りポジショニング
      if (this._receiveRole !== 'feeder') {
        targets.feeder = {
          x: THREE.MathUtils.clamp(clampedX * 0.25 + this.sideSign * 0.75, -1.75, 1.75),
          z: this.sideSign * 2.15,
          speed: 0.84 * spd,
        };
      }
      if (this._receiveRole !== 'killer') {
        targets.killer = {
          x: THREE.MathUtils.clamp(-clampedX * 0.35, -1.65, 1.65),
          z: this.sideSign * 1.45,
          speed: 0.82 * spd,
        };
      }

      // ボールが自陣側で落下してきたらレシーブ発動
      const inOwnCourt = sample.z * this.sideSign > 0.12;
      if (!this._receiveWillMiss && inOwnCourt && sample.vy < 0 && sample.y <= 1.16) {
        const actor = this.athletes[this._receiveRole];
        const distBall = Math.hypot(actor.position.x - sample.x, actor.position.z - sample.z);
        const distSpot = Math.hypot(actor.position.x - trajTarget.x, actor.position.z - trajTarget.z);
        if (Math.min(distBall, distSpot) <= this.profile.receiveReach) {
          this.matchEngine.dispatchAction(
            { type: 'RECEIVE', team: this.teamSide, role: this._receiveRole },
            actorsSnapshot
          );
        }
      }
      return;
    }

    // ----- 1タッチ目：2ndトス（「低い速攻 vs 高いローリング」＆「左右空きスペース」判断） -----
    if (snap.touchCount === 1) {
      if (!this._tossPlan) {
        this._tossPlan = this._decideTossPlan(actorsSnapshot, trajTarget);
      }

      const setterRole = this._tossPlan.setterRole;
      const attackerRole = this._tossPlan.attackerRole;

      // セッターがレシーブ球の落下点へ移動
      targets[setterRole] = {
        x: THREE.MathUtils.clamp(trajTarget.x, -2.55, 2.55),
        z: this.sideSign * THREE.MathUtils.clamp(Math.abs(trajTarget.z), 0.9, 4.8),
        speed: 0.96 * spd,
      };

      // アタッカーは決定済みトス目標Xへ向けて事前助走（連携感の演出）
      targets[attackerRole] = {
        x: THREE.MathUtils.clamp(this._tossPlan.tossData.targetX, -2.2, 2.2),
        z: this.sideSign * 1.55,
        speed: 0.9 * spd,
      };

      const setter = this.athletes[setterRole];
      const dist = Math.hypot(setter.position.x - sample.x, setter.position.z - sample.z);
      if (sample.vy < 0 && sample.y <= 1.34 && dist <= 1.82) {
        this.matchEngine.dispatchAction(
          {
            type: 'TOSS',
            team: this.teamSide,
            role: setterRole,
            tossData: this._tossPlan.tossData,
          },
          actorsSnapshot
        );
      }
      return;
    }

    // ----- 2タッチ目：3rdアタック（TAP / SCISSORS / ROLLING 選択＆空きコース射抜き） -----
    if (snap.touchCount === 2 && !snap.pendingAttack) {
      const attackerRole = this._tossPlan?.attackerRole || 'killer';
      const spot = snap.tossTarget || { x: trajTarget.x, z: this.sideSign * 0.98 };

      targets[attackerRole] = {
        x: THREE.MathUtils.clamp(spot.x, -2.45, 2.45),
        z: this.sideSign * THREE.MathUtils.clamp(Math.abs(spot.z) + 0.16, 0.65, 2.3),
        speed: 0.98 * spd,
      };
      // 他2人はブロック跳ね返り（フォロー）に備えて中央寄りで待機
      for (const r of ['tekong', 'feeder', 'killer']) {
        if (r === attackerRole) continue;
        targets[r] = {
          x: r === 'tekong' ? 0 : -Math.sign(spot.x || 1) * 1.15,
          z: this.sideSign * (r === 'tekong' ? 4.35 : 2.55),
          speed: 0.78 * spd,
        };
      }

      if (!this._attackPlan) {
        this._attackPlan = this._decideAttackPlan(actorsSnapshot, spot);
      }

      const attacker = this.athletes[attackerRole];
      const dist = Math.hypot(attacker.position.x - sample.x, attacker.position.z - sample.z);
      const avail = getAttackAvailability(sample.y);

      if (dist <= 2.2 && sample.vy <= 0.85) {
        const chosen = this._pickExecutableAttackType(this._attackPlan.preferredType, avail, sample.y);
        if (chosen) {
          this.matchEngine.dispatchAction(
            {
              type: 'ATTACK',
              team: this.teamSide,
              role: attackerRole,
              attackType: chosen,
              aimX: this._attackPlan.aimX,
              intentionalOutBias: this._attackPlan.intentionalOutBias,
            },
            actorsSnapshot
          );
          this._attackPlan = null;
        }
      }
    }
  }

  /**
   * 飛来球に対して「誰がレシーブ担当するか」と「強打ミス有無」を1球ごとに決定
   */
  _prepareReceivePlan(traj) {
    this._evaluatedTrajRef = traj;
    const t = traj.target;

    // 3人の中で「距離＋ポジション適性」が一番良い選手を選出
    let bestRole = 'tekong';
    let bestCost = Infinity;
    for (const role of ['tekong', 'feeder', 'killer']) {
      const a = this.athletes[role];
      const dist = Math.hypot(a.position.x - t.x, a.position.z - t.z);
      // 役割ごとのわずかな優先度（後方はテコン、中盤はフィーダー、ネット際はキラー）
      const depth = Math.abs(t.z);
      let roleBias = 0;
      if (role === 'tekong' && depth >= 3.2) roleBias = -0.45;
      if (role === 'feeder' && depth >= 1.7 && depth < 3.6) roleBias = -0.35;
      if (role === 'killer' && depth < 1.9) roleBias = -0.35;

      const cost = dist + roleBias;
      if (cost < bestCost) {
        bestCost = cost;
        bestRole = role;
      }
    }

    this._receiveRole = bestRole;

    // 強打・短滞空・シャットアウトブロックほどレシーブ難度が上がる
    const isHardShot =
      traj.shotType === 'ROLLING' ||
      traj.shotType === 'BLAST_THROUGH' ||
      traj.shotType === 'STUFF_BLOCK' ||
      traj.flightTime < 0.72;
    const effectiveMissRate = this.profile.receiveMissRate * (isHardShot ? 1.65 : 0.7);
    this._receiveWillMiss = Math.random() < effectiveMissRate;

    if (this._receiveWillMiss) {
      // わずかに届かない位置へ追いかけさせることで「飛びついたが届かない」自然な演出に
      const angle = THREE.MathUtils.randFloat(0, Math.PI * 2);
      this._receiveMissOffset = {
        x: Math.cos(angle) * 1.15,
        z: Math.sin(angle) * 0.95,
      };
    } else {
      this._receiveMissOffset = { x: 0, z: 0 };
    }
  }

  /**
   * 2ndトス判断：「低い速攻トス vs 高いローリングトス」＋「左右の空きスペース狙い」
   */
  _decideTossPlan(actorsSnapshot, receiveTarget) {
    const enemyActors = actorsSnapshot?.[this.enemySide];

    // セッターは基本 feeder。ボールが極端に遠い場合は最寄り味方がトスをカバー
    let setterRole = 'feeder';
    const feederDist = Math.hypot(
      this.athletes.feeder.position.x - receiveTarget.x,
      this.athletes.feeder.position.z - receiveTarget.z
    );
    if (feederDist > 2.8) {
      const tekongDist = Math.hypot(
        this.athletes.tekong.position.x - receiveTarget.x,
        this.athletes.tekong.position.z - receiveTarget.z
      );
      if (tekongDist + 0.6 < feederDist) setterRole = 'tekong';
    }
    const attackerRole = setterRole === 'killer' ? 'feeder' : 'killer';

    // 1. プレイヤーのネット際ブロッカー位置を検出して「逆サイド空きスペース」を算出
    let enemyNetBlockerX = null;
    if (enemyActors) {
      let closestNetZ = Infinity;
      for (const role of ['killer', 'feeder', 'tekong']) {
        const ea = enemyActors[role];
        if (!ea) continue;
        const absZ = Math.abs(ea.z);
        if (absZ < 2.2 && absZ < closestNetZ) {
          closestNetZ = absZ;
          enemyNetBlockerX = ea.x;
        }
      }
    }

    let targetX;
    if (enemyNetBlockerX !== null && Math.random() < this.profile.openSpaceAwareness) {
      // ブロッカーがいる側と逆サイドの広いスペースへトスを振る！
      const openSign = enemyNetBlockerX >= 0 ? -1 : 1;
      targetX = openSign * THREE.MathUtils.randFloat(1.05, 1.95);
    } else {
      targetX = THREE.MathUtils.randFloat(-1.65, 1.65);
    }

    // 2. 「高いローリングトス vs 低い速攻トス」の判断
    //    - 相手ブロッカーが近くにいて読みが強いほど、速攻トスを混ぜてブロックを振り切る
    let highProb = this.profile.highTossPreference;
    if (enemyNetBlockerX !== null && Math.abs(enemyNetBlockerX - targetX) < 1.0) {
      highProb -= 0.24 * this.profile.openSpaceAwareness;
    } else {
      highProb += 0.14 * this.profile.openSpaceAwareness;
    }
    const chooseHighLob = Math.random() < THREE.MathUtils.clamp(highProb, 0.18, 0.88);

    const tossData = chooseHighLob
      ? {
          flightTime: THREE.MathUtils.randFloat(1.42, 1.56),
          peakY: THREE.MathUtils.randFloat(3.75, 4.18),
          heightRatio: THREE.MathUtils.randFloat(0.84, 0.94),
          targetX,
          targetZ: this.sideSign * 0.94,
          typeLabel: 'CPU HIGH LOB',
          courseLabel: targetX < -0.5 ? 'LEFT' : targetX > 0.5 ? 'RIGHT' : 'CENTER',
        }
      : {
          flightTime: THREE.MathUtils.randFloat(0.94, 1.08),
          peakY: THREE.MathUtils.randFloat(2.15, 2.55),
          heightRatio: THREE.MathUtils.randFloat(0.24, 0.42),
          targetX,
          targetZ: this.sideSign * 0.88,
          typeLabel: 'CPU QUICK TOSS',
          courseLabel: targetX < -0.5 ? 'LEFT' : targetX > 0.5 ? 'RIGHT' : 'CENTER',
        };

    return {
      setterRole,
      attackerRole,
      chooseHighLob,
      tossData,
    };
  }

  /**
   * 3rdアタック判断：技3種（ROLLING / SCISSORS / TAP）と空き狙いコースを決定
   */
  _decideAttackPlan(actorsSnapshot, spot) {
    const enemyActors = actorsSnapshot?.[this.enemySide];
    const isHighLob = this._tossPlan ? this._tossPlan.chooseHighLob : true;

    // プレイヤーブロッカーが正面に張り付いているかチェック
    let blockerInFront = false;
    if (enemyActors) {
      for (const role of ['killer', 'feeder', 'tekong']) {
        const ea = enemyActors[role];
        if (!ea) continue;
        if (Math.abs(ea.z) < PHYSICS.BLOCK_ZONE_Z + 0.35 && Math.abs(ea.x - spot.x) < 0.82) {
          blockerInFront = true;
          break;
        }
      }
    }

    // 技の重み付け（aiProfile.attackWeights ＋ トス高さ＆ブロッカー状況補正）
    const w = { ...this.profile.attackWeights };
    if (!isHighLob) {
      w.rolling = 0;
      w.scissors *= 1.45;
      w.tap *= 1.3;
    }
    if (blockerInFront && Math.random() < this.profile.openSpaceAwareness) {
      // ブロックの壁が正面なら、フェイントタップやクロスシザースの比率を上げる
      w.tap *= 1.9;
      w.scissors *= 1.25;
    }

    const total = w.rolling + w.scissors + w.tap || 1;
    const r = Math.random() * total;
    let preferredType = 'scissors';
    if (r < w.rolling) preferredType = 'rolling';
    else if (r < w.rolling + w.scissors) preferredType = 'scissors';
    else preferredType = 'tap';

    // 空きコース（プレイヤー後衛から一番遠いXレーン）を算出
    const openLaneX = this._findBestOpenLaneX(enemyActors, preferredType === 'tap' ? 'front' : 'deep');
    const awareness = this.profile.openSpaceAwareness;
    const randomAim = THREE.MathUtils.randFloat(-0.85, 0.85);
    const aimX = THREE.MathUtils.clamp(
      THREE.MathUtils.lerp(randomAim, openLaneX / 2.65, awareness),
      -0.94,
      0.94
    );

    const intentionalOutBias =
      Math.random() < this.profile.attackErrorRate
        ? (Math.random() < 0.5 ? 0.82 : -0.82)
        : 0;

    return {
      preferredType,
      aimX,
      intentionalOutBias,
    };
  }

  /**
   * 現在のボール高さで実際に発動可能な技へフォールバック判定
   */
  _pickExecutableAttackType(preferredType, avail, ballY) {
    if (preferredType === 'rolling') {
      if (avail.rolling && ballY >= 2.62) return 'rolling';
      if (avail.scissors && ballY <= 2.45) return 'scissors';
      if (avail.tap && ballY <= 1.75) return 'tap';
      return null;
    }

    if (preferredType === 'scissors') {
      if (avail.scissors && ballY <= 2.95 && ballY >= 1.75) return 'scissors';
      if (avail.tap && ballY <= 1.7) return 'tap';
      return null;
    }

    // tap 狙いは 1.55m〜2.35m の落としやすい高さで発動
    if (avail.tap && ballY <= 2.35) return 'tap';
    if (avail.scissors && ballY <= 2.1) return 'scissors';
    return null;
  }

  /**
   * 敵コート（プレイヤー側）を左右5レーンに分割し、最も相手選手から遠い空きスペースXを返す
   */
  _findBestOpenLaneX(enemyActors, depthZone = 'deep') {
    const candidates = [-2.35, -1.25, 0, 1.25, 2.35];
    if (!enemyActors) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }

    const enemySign = this.enemySide === 'player' ? 1 : -1;
    const targetZ = enemySign * (depthZone === 'front' ? 2.1 : 4.55);

    let bestX = 0;
    let bestMinDist = -Infinity;

    for (const cx of candidates) {
      let nearest = Infinity;
      for (const role of ['tekong', 'feeder', 'killer']) {
        const ea = enemyActors[role];
        if (!ea) continue;
        const d = Math.hypot(ea.x - cx, (ea.z - targetZ) * 0.75);
        if (d < nearest) nearest = d;
      }
      if (nearest > bestMinDist) {
        bestMinDist = nearest;
        bestX = cx;
      }
    }

    return bestX;
  }

  _holdCurrentPositions(dt, lookTarget) {
    for (const role of ['tekong', 'feeder', 'killer']) {
      const a = this.athletes[role];
      a.updateTowardsTarget(a.position.x, a.position.z, dt, 0.4, lookTarget);
    }
  }
}
import * as THREE from 'three';
import { COURT, PHYSICS } from '../config.js';
import { MATCH_STATES } from '../core/MatchEngine.js';
import { getAttackAvailability } from '../core/Trajectory.js';

/**
 * 難易度・チーム個性ごとに差し替え可能な外部AI設定プリセット（TAP廃止・2種アタック構成）
 */
export const AI_PRESETS = Object.freeze({
  rookie: {
    name: 'ROOKIE',
    reactionDelay: 0.34,
    moveSpeedScale: 0.72,
    receiveReach: 1.38,
    receiveMissRate: 0.24,
    highTossPreference: 0.9,
    openSpaceAwareness: 0.35,
    attackWeights: { rolling: 0.38, scissors: 0.62 },
    attackErrorRate: 0.14,
    blockReadSkill: 0.35,
    blockReactionDelay: 0.36,
    blockJumpTimingSkill: 0.42,
    servePowerRange: [0.55, 0.78],
    serveAimSkill: 0.3,
    serveWaitDelay: 1.05,
    feintServeRate: 0.18, // 0.0〜1.0（0.18 = 18%の確率でフェイントサーブ）
    feintAttackRate: 0.1,
    attackOpenSpaceRate: 0,
  },
  standard: {
    name: 'STANDARD',
    reactionDelay: 0.2,
    moveSpeedScale: 0.85,
    receiveReach: 1.58,
    receiveMissRate: 0.11,
    highTossPreference: 0.9,
    openSpaceAwareness: 0.68,
    attackWeights: { rolling: 0.54, scissors: 0.46 },
    attackErrorRate: 0.06,
    blockReadSkill: 0.68,
    blockReactionDelay: 0.22,
    blockJumpTimingSkill: 0.68,
    servePowerRange: [0.7, 0.92],
    serveAimSkill: 0.65,
    serveWaitDelay: 0.85,
    feintServeRate: 0.22, // ← 追加
    feintAttackRate: 0.16,
    attackOpenSpaceRate: 0,
  },
  ace: {
    name: 'ACE (THAILAND PRO)',
    reactionDelay: 0.11,
    moveSpeedScale: 0.96,
    receiveReach: 1.72,
    receiveMissRate: 0.04,
    highTossPreference: 0.7,
    openSpaceAwareness: 0.9,
    attackWeights: { rolling: 0.64, scissors: 0.36 },
    attackErrorRate: 0.025,
    blockReadSkill: 0.88,
    blockReactionDelay: 0.12,
    blockJumpTimingSkill: 0.86,
    servePowerRange: [0.82, 1.0],
    serveAimSkill: 0.88,
    serveWaitDelay: 0.72,
    feintServeRate: 0.28, // ← 追加
    feintAttackRate: 0.22,
    attackOpenSpaceRate: 0,
  },
});

export const DEFAULT_AI_PROFILE = AI_PRESETS.standard;

const CPU_BLOCK_JUDGE_OFFSET_X = 0.55; // MatchEngine の BLOCK_HIT_OFFSET_X と合わせる
const CPU_ATTACK_RECOVERY_TIME = 0.85; // CPUアタック後の着地硬直（秒）

function normalizeAttackWeights(rawWeights) {
  const rolling = Math.max(0, Number(rawWeights?.rolling ?? 0.52));
  // 旧 stages.json に tap が残っていてもシザース側へ自然に吸収
  const legacyTap = Math.max(0, Number(rawWeights?.tap ?? 0));
  const scissors = Math.max(0, Number(rawWeights?.scissors ?? 0.48)) + legacyTap;
  const sum = rolling + scissors || 1;
  return {
    rolling: rolling / sum,
    scissors: scissors / sum,
  };
}

/**
 * 現在の位置・上昇速度から、下降して targetY に到達するまでの残り秒数を返す
 */
function calcTimeToDescendingY(ballY, ballVy, targetY, gravity) {
  const g = Math.max(1, gravity);
  if (ballVy <= 0 && ballY <= targetY) return 0;
  const disc = ballVy * ballVy - 2 * g * (targetY - ballY);
  if (disc <= 0) return Math.max(0, ballVy / g);
  return Math.max(0, (ballVy + Math.sqrt(disc)) / g);
}

/**
 * 3対3セパタクロー対戦CPU思考AI（通信非依存・dispatchAction経由で全行動を発行）
 *
 * - 攻撃構築: 1st着弾予測レシーブ → 2nd「低い速攻 vs 高いローリング」＆「左右空きスペース」トス判断
 *           → 3rd 2段階ジャンプ（ATTACK_JUMP）→ 空中 SCISSORS / ROLLING 選択
 * - 守備連携: プレイヤーのトス高さ(apex.y)とX座標・ジャンプモーションを読み、ネット際ブロッカー寄せ＋後衛カバー
 * - ブロック1タッチ消費: ワンタッチ後の自陣2ndトスへ即座に移行
 */
export class CpuBrain {
  constructor({ teamSide = 'opponent', athletes, matchEngine, aiProfile = {} }) {
    this.teamSide = teamSide;
    this.enemySide = teamSide === 'opponent' ? 'player' : 'opponent';
    this.sideSign = teamSide === 'opponent' ? -1 : 1; // opponent = -Z, player = +Z
    this.athletes = athletes;
    this.matchEngine = matchEngine;
    this.profile = this._mergeProfile(aiProfile);

    this._patrolTime = 0;
    this._resetShotMemory();
  }

  _mergeProfile(nextProfile) {
    const merged = { ...DEFAULT_AI_PROFILE, ...(nextProfile || {}) };
    merged.attackWeights = normalizeAttackWeights(merged.attackWeights);
    return merged;
  }

  setProfile(nextProfile) {
    this.profile = this._mergeProfile(nextProfile);
  }

  _resetShotMemory() {
    this._reactionTimer = 0;
    this._blockReactionTimer = 0;
    this._blockJumpUsed = false;
    this._blockTargetX = 0;
    this._blockAnticipatedHeight = 0;
    this._serveTossRequested = false;
    this._serveKickSent = false;

    this._evaluatedTrajRef = null;
    this._receiveRole = 'tekong';
    this._receiveWillMiss = false;
    this._receiveMissOffset = { x: 0, z: 0 };

    this._tossPlan = null;
    this._attackPlan = null;
    this._jumpInitiated = false;
    this._attackRecoveryTimer = 0;   // ← 追加
    this._attackRecoveryRole = null; // ← 追加
  }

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
        this._jumpInitiated = false;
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
        this._jumpInitiated = false;
        if (ev.team === this.enemySide) {
          this._blockJumpUsed = false;
          this._blockReactionTimer =
            this.profile.blockReactionDelay * THREE.MathUtils.randFloat(0.55, 0.9);
          this._blockAnticipatedHeight = ev.trajectory?.apex?.y ?? 2.6;

          // 上げた足の判定位置がアタッカー正面に合うよう、ブロッカーの目標Xをオフセット
          const judgeOffset = this.teamSide === 'opponent' ? CPU_BLOCK_JUDGE_OFFSET_X : -CPU_BLOCK_JUDGE_OFFSET_X;
          const trueSpotX = (ev.attackSpot?.x ?? ev.trajectory?.target?.x ?? 0) - judgeOffset;
          const readErr = (1 - this.profile.blockReadSkill) * THREE.MathUtils.randFloat(-0.65, 0.65);
          this._blockTargetX = THREE.MathUtils.clamp(trueSpotX + readErr, -2.55, 2.55);
        } else {
          this._attackPlan = null;
        }
        break;

      case 'ATTACK_JUMPED':
        // 2重抽選を廃止し、プレイヤーのジャンプに合わせてしっかりブロックへ跳ぶ
        if (ev.team === this.enemySide && !this._blockJumpUsed) {
          const sample = this.matchEngine.getBallSample();
          if (sample) {
            this._tryReactiveBlockJump(
              sample.y >= 2.5 ? 'rolling' : 'scissors',
              sample,
              true
            );
          }
        }
        break;

      case 'ATTACK_STARTED':
        if (ev.team === this.enemySide && !this._blockJumpUsed) {
          this._tryReactiveBlockJump(ev.attackType, ev.ballPos);
        }
        break;

      case 'BLOCK_COLLISION':
        // 自陣ワンタッチ後は素早く反応、相手ブロックで跳ね返された側は一瞬反応が遅れる
        this._reactionTimer =
          this.profile.reactionDelay * (ev.blockingTeam === this.teamSide ? 0.45 : 1.35);
        this._evaluatedTrajRef = null;
        this._tossPlan = null;
        this._attackPlan = null;
        this._jumpInitiated = false;
        break;
      case 'ATTACK_WHIFFED':
        if (ev.team === this.teamSide) {
          this._attackRecoveryTimer = CPU_ATTACK_RECOVERY_TIME * 0.75;
          this._attackRecoveryRole = ev.role || 'killer';
        }
        break;

      case 'ATTACK_LAUNCHED':
      case 'NET_HIT':
        if (ev.type === 'ATTACK_LAUNCHED' && ev.team === this.teamSide) {
          this._attackRecoveryTimer = CPU_ATTACK_RECOVERY_TIME;
          this._attackRecoveryRole = ev.role || 'killer';
        }
        this._reactionTimer = this.profile.reactionDelay * THREE.MathUtils.randFloat(0.8, 1.2);
        this._evaluatedTrajRef = null;
        this._tossPlan = null;
        this._attackPlan = null;
        this._jumpInitiated = false;
        break;
    }
  }

  update(dt, snap, actorsSnapshot) {
    if (!snap || dt <= 0) return;

    this._patrolTime += dt;
    if (this._reactionTimer > 0) this._reactionTimer = Math.max(0, this._reactionTimer - dt);
    if (this._blockReactionTimer > 0) {
      this._blockReactionTimer = Math.max(0, this._blockReactionTimer - dt);
    }
    if (this._attackRecoveryTimer > 0) {
      this._attackRecoveryTimer = Math.max(0, this._attackRecoveryTimer - dt);
      if (this._attackRecoveryTimer <= 0) this._attackRecoveryRole = null;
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
            isFeint: servePlan.isFeint, // ← この1行を追加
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
      feeder: { x: -this.sideSign * 1.4, z: this.sideSign * 2.35, speed: 0.76 * spd },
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

    // 5. ジャンプ滞空・アタック予備動作中は空中移動させず、その場に固定する
    const isAttackLocked =
      (snap.pendingAttack && snap.pendingAttack.team === this.teamSide) ||
      (snap.pendingJump && snap.pendingJump.team === this.teamSide);
    if (isAttackLocked) {
      const role = snap.pendingAttack?.role || snap.pendingJump?.role || 'killer';
      const attacker = this.athletes[role];
      if (attacker) {
        targets[role] = {
          x: attacker.position.x,
          z: attacker.position.z,
          speed: 0,
        };
        attacker.yaw = this.teamSide === 'opponent' ? 0 : Math.PI;
      }
    }
    if (this._attackRecoveryTimer > 0 && this._attackRecoveryRole) {
      const locked = this.athletes[this._attackRecoveryRole];
      if (locked) {
        targets[this._attackRecoveryRole] = {
          x: locked.position.x,
          z: locked.position.z,
          speed: 0,
        };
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
    const skill = this.profile.serveAimSkill;

    // フェイントサーブ判定
    const feintRate = this.profile.feintServeRate ?? 0.15;
    const isFeint = Math.random() < feintRate;

    // 左・中央・右の3コースから選択（前回と同じコースが連続しにくいようにする）
    const lanes = [-0.82, 0.0, 0.82];
    const candidates = lanes.filter((l) => l !== this._lastServeLane);
    let baseLane = candidates[Math.floor(Math.random() * candidates.length)];

    // 高難易度ほど、一定確率で空きスペース狙いを混ぜる（フェイント時は前衛の空きを狙う）
    if (Math.random() < skill * (isFeint ? 0.65 : 0.45)) {
      const openX = this._findBestOpenLaneX(enemyActors, isFeint ? 'front' : 'deep');
      baseLane = THREE.MathUtils.clamp(openX / 2.5, -0.88, 0.88);
    }

    this._lastServeLane = baseLane;
    const jitter = THREE.MathUtils.randFloat(-0.22, 0.22) * (1.15 - skill * 0.6);
    const aimX = THREE.MathUtils.clamp(baseLane + jitter, -0.92, 0.92);

    let powerRatio;
    if (isFeint) {
      // 強いCPUほどネット際ギリギリ（0.55〜0.82）を狙う。低難易度やミス率次第で引きすぎ自滅も発生
      const minDrop = 0.22 + skill * 0.3;
      const maxDrop = 0.68 + skill * 0.15;
      const isOverPullMiss = Math.random() < (this.profile.attackErrorRate ?? 0.06) * 1.2;
      powerRatio = isOverPullMiss
        ? THREE.MathUtils.randFloat(0.88, 0.97)
        : THREE.MathUtils.randFloat(minDrop, maxDrop);
    } else {
      const [pMin, pMax] = this.profile.servePowerRange;
      powerRatio = THREE.MathUtils.randFloat(pMin, pMax);
    }

    return { aimX, powerRatio, isFeint };
  }

  /* ========================================================================
   * 守備AI（プレイヤーのトス高さ＆X座標読みブロック ＋ 後衛カバー連携）
   * ======================================================================== */

  _updateDefenseTactics(dt, snap, actorsSnapshot, targets) {
    const spd = this.profile.moveSpeedScale;
    const enemyActors = actorsSnapshot?.[this.enemySide];
    const enemyKillerX = enemyActors?.killer?.x ?? 0;

    if (snap.touchCount === 0 || snap.touchCount === 1) {
      targets.killer = {
        x: THREE.MathUtils.clamp(enemyKillerX * 0.55, -1.75, 1.75),
        z: this.sideSign * 0.74,
        speed: 0.72 * spd,
      };
      targets.feeder = {
        x: -this.sideSign * 1.35,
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

    if (snap.touchCount === 2) {
      const sample = snap.ball;
      const isHighToss = this._blockAnticipatedHeight >= 2.65;

      if (this._blockReactionTimer <= 0) {
        targets.killer = {
          x: this._blockTargetX,
          z: this.sideSign * 0.64,
          speed: (isHighToss ? 0.94 : 0.84) * spd,
        };
      } else {
        targets.killer = {
          x: this.athletes.killer.position.x,
          z: this.sideSign * 0.74,
          speed: 0.4 * spd,
        };
      }

      const crossSign = this._blockTargetX >= 0 ? -1 : 1;
      targets.tekong = {
        x: THREE.MathUtils.clamp(crossSign * 1.15, -1.9, 1.9),
        z: this.sideSign * (isHighToss ? 5.15 : 4.6),
        speed: 0.84 * spd,
      };
      targets.feeder = {
        x: THREE.MathUtils.clamp(this._blockTargetX * 0.45 + crossSign * 0.35, -1.9, 1.9),
        z: this.sideSign * (isHighToss ? 2.9 : 2.3),
        speed: 0.84 * spd,
      };

      // _updateDefenseTactics() 内の if (snap.touchCount === 2) 末尾を差し替え
      if (
        !this._blockJumpUsed &&
        !snap.pendingAttack &&
        this._blockReactionTimer <= 0 &&
        !(this._attackRecoveryTimer > 0 && this._attackRecoveryRole === 'killer') &&
        sample.vy < 0 &&
        sample.y <= 3.45 &&
        sample.y >= 1.85
      ) {
        const killer = this.athletes.killer;
        const judgeOffset = this.teamSide === 'opponent' ? CPU_BLOCK_JUDGE_OFFSET_X : -CPU_BLOCK_JUDGE_OFFSET_X;
        const distX = Math.abs(killer.position.x + judgeOffset - sample.x);
        const inZone = Math.abs(killer.position.z) < PHYSICS.BLOCK_ZONE_Z;
        if (inZone && distX <= 0.95 && Math.random() < this.profile.blockJumpTimingSkill * dt * 8.5) {
          this._blockJumpUsed = true;
          this.matchEngine.dispatchAction(
            { type: 'BLOCK_JUMP', team: this.teamSide, role: 'killer' },
            actorsSnapshot
          );
        }
      }
    }
  }

  _tryReactiveBlockJump(attackType, ballPos, isJumpRead = false) {
    if (!ballPos) return;
    if (this._attackRecoveryTimer > 0 && this._attackRecoveryRole === 'killer') return;
    const killer = this.athletes.killer;
    if (Math.abs(killer.position.z) >= PHYSICS.BLOCK_ZONE_Z) return;

    const judgeOffset = this.teamSide === 'opponent' ? CPU_BLOCK_JUDGE_OFFSET_X : -CPU_BLOCK_JUDGE_OFFSET_X;
    const typeReadFactor = attackType === 'rolling' ? 1.15 : 0.98;
    const maxReactDist =
      (attackType === 'rolling' ? 1.85 : 1.65) *
      (0.7 + 0.4 * this.profile.blockReadSkill);

    if (Math.abs(killer.position.x + judgeOffset - ballPos.x) > maxReactDist) return;

    const baseChance = isJumpRead ? 0.25 : 0.2;
    const chance = Math.min(0.95, baseChance + this.profile.blockJumpTimingSkill * typeReadFactor * 0.85);
    if (Math.random() <= chance) {
      this._blockJumpUsed = true;
      this.matchEngine.dispatchAction(
        { type: 'BLOCK_JUMP', team: this.teamSide, role: 'killer' },
        null
      );
    }
  }

  /* ========================================================================
   * 攻撃構築AI（1stレシーブ → 2nd戦術トス判断 → 3rdジャンプ＆2種アタック）
   * ======================================================================== */

  _updateOffenseTactics(dt, snap, actorsSnapshot, targets) {
    const spd = this.profile.moveSpeedScale;
    const sample = snap.ball;
    const traj = snap.trajectory;
    const trajTarget = traj.target;

    // ----- 0タッチ目：1stレシーブ -----
    if (snap.touchCount === 0) {
      if (this._evaluatedTrajRef !== traj) {
        this._prepareReceivePlan(traj);
      }

      const clampedX = THREE.MathUtils.clamp(trajTarget.x, -2.95, 2.95);
      const clampedZ =
        this.sideSign * THREE.MathUtils.clamp(Math.abs(trajTarget.z), 0.62, COURT.HALF_LENGTH - 0.2);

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

      if (this._receiveRole !== 'feeder') {
        targets.feeder = {
          x: THREE.MathUtils.clamp(clampedX * 0.25 - this.sideSign * 0.75, -1.75, 1.75),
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

      const inOwnCourt = sample.z * this.sideSign > 0.12;
      if (!this._receiveWillMiss && inOwnCourt && sample.vy < 0 && sample.y <= 1.16) {
        const actor = this.athletes[this._receiveRole];
        const distBall = Math.hypot(actor.position.x - sample.x, actor.position.z - sample.z);
        const distSpot = Math.hypot(actor.position.x - trajTarget.x, actor.position.z - trajTarget.z);
        const effReach = this.profile.receiveReach + actor.getReceiveReachBonus();
        if (Math.min(distBall, distSpot) <= effReach) {
          this.matchEngine.dispatchAction(
            { type: 'RECEIVE', team: this.teamSide, role: this._receiveRole },
            actorsSnapshot
          );
        }
      }
      return;
    }

    // ----- 1タッチ目：2ndトス（ブロック1タッチ後の連携にも対応） -----
    if (snap.touchCount === 1) {
      if (!this._tossPlan) {
        this._tossPlan = this._decideTossPlan(actorsSnapshot, trajTarget);
      }

      const setterRole = this._tossPlan.setterRole;
      const attackerRole = this._tossPlan.attackerRole;

      targets[setterRole] = {
        x: THREE.MathUtils.clamp(trajTarget.x, -2.55, 2.55),
        z: this.sideSign * THREE.MathUtils.clamp(Math.abs(trajTarget.z), 0.9, 4.8),
        speed: 0.98 * spd,
      };

      targets[attackerRole] = {
        x: THREE.MathUtils.clamp(this._tossPlan.tossData.targetX, -2.2, 2.2),
        z: this.sideSign * 1.55,
        speed: 0.9 * spd,
      };

      const setter = this.athletes[setterRole];
      const dist = Math.hypot(setter.position.x - sample.x, setter.position.z - sample.z);
      if (sample.vy < 0 && sample.y <= 1.38 && dist <= 1.9 + setter.getReceiveReachBonus()) {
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

    // ----- 2タッチ目：3rdアタック（ジャンプ → 空中 SCISSORS / ROLLING の2段階発動） -----
    if (snap.touchCount === 2 && !snap.pendingAttack) {
      const attackerRole = this._tossPlan?.attackerRole || 'killer';
      const spot = snap.tossTarget || { x: trajTarget.x, z: this.sideSign * 0.98 };

      targets[attackerRole] = {
        x: THREE.MathUtils.clamp(spot.x, -2.45, 2.45),
        z: this.sideSign * THREE.MathUtils.clamp(Math.abs(spot.z) + 0.16, 0.65, 2.3),
        speed: 0.98 * spd,
      };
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
      const avail = getAttackAvailability(sample.y, attacker.stats);
      const isAirborne = Boolean(snap.pendingJump && snap.pendingJump.team === this.teamSide);

      const isHighLob = this._tossPlan ? this._tossPlan.chooseHighLob : true;
      const reachY = actorsSnapshot?.[this.teamSide]?.[attackerRole]?.strikeHeight ?? 2.8;
      const g = Math.max(1, PHYSICS.GRAVITY);
      const ballApexY =
        sample.vy > 0 ? sample.y + (sample.vy * sample.vy) / (2 * g) : sample.y;
      const isRollingPlan = this._attackPlan.preferredType === 'rolling';
      const desiredHitY = isRollingPlan
        ? THREE.MathUtils.clamp(reachY, 2.6, 3.05)
        : THREE.MathUtils.clamp(reachY, 2.35, 2.75);
      const targetHitY = Math.min(ballApexY, desiredHitY);
      const timeToHitY = calcTimeToDescendingY(sample.y, sample.vy, targetHitY, g);

      // Step 1: 高いトスは打点到達までの残り時間から逆算、低いトスは従来判定を維持
      const jumpLeadTime = 0.48;
      const shouldJump = isHighLob
        ? dist <= 2.45 && timeToHitY <= jumpLeadTime && sample.y >= 1.75
        : dist <= 2.45 && sample.vy <= 3.2 && sample.y >= 1.55 && sample.y <= 4.35;

      if (!isAirborne && !this._jumpInitiated && shouldJump) {
        this._jumpInitiated = true;
        this.matchEngine.dispatchAction(
          { type: 'ATTACK_JUMP', team: this.teamSide, role: attackerRole },
          actorsSnapshot
        );
        return;
      }

      // Step 2: 高いトスは残り秒数同期、低いトスは従来判定を維持
      const jumpDuration = snap.pendingJump?.duration || 0.68;
      const jumpElapsed = snap.pendingJump?.elapsed || 0;
      const strikeLeadTime = isRollingPlan ? 0.28 : 0.2;

      let readyToStrikeInAir = false;
      if (isAirborne) {
        if (isHighLob) {
          const syncedByTime =
            jumpElapsed >= jumpDuration * 0.14 &&
            timeToHitY <= strikeLeadTime &&
            sample.y >= 1.65;
          const fallbackAirStrike =
            jumpElapsed >= jumpDuration * 0.58 &&
            (timeToHitY <= strikeLeadTime + 0.12 || sample.y <= targetHitY + 0.15);
          readyToStrikeInAir = syncedByTime || fallbackAirStrike;
        } else {
          const heightGap = Math.abs(sample.y - reachY);
          const syncedLowStrike =
            jumpElapsed >= jumpDuration * 0.24 &&
            sample.vy <= 1.8 &&
            heightGap <= 0.85;
          const fallbackLowStrike =
            jumpElapsed >= jumpDuration * 0.54 &&
            sample.vy <= 1.8;
          readyToStrikeInAir = syncedLowStrike || fallbackLowStrike;
        }
      }

      const emergencyStrike = !isAirborne && sample.vy < 0 && sample.y <= 2.15;

      if (dist <= 2.35 && (readyToStrikeInAir || emergencyStrike)) {
        const chosen = this._pickExecutableAttackType(
          this._attackPlan.preferredType,
          avail,
          sample.y
        );
        if (chosen) {
          this.matchEngine.dispatchAction(
            {
              type: 'ATTACK',
              team: this.teamSide,
              role: attackerRole,
              attackType: chosen,
              aimX: this._attackPlan.aimX,
              aimZ: this._attackPlan.aimZ ?? 0,
              intentionalOutBias: this._attackPlan.intentionalOutBias,
            },
            actorsSnapshot
          );
          this._attackPlan = null;
        }
      }
    }
  }

  _prepareReceivePlan(traj) {
    this._evaluatedTrajRef = traj;
    const t = traj.target;

    let bestRole = 'tekong';
    let bestCost = Infinity;
    for (const role of ['tekong', 'feeder', 'killer']) {
      const a = this.athletes[role];
      const dist = Math.hypot(a.position.x - t.x, a.position.z - t.z);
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

    const isHardShot =
      traj.shotType === 'ROLLING' ||
      traj.shotType === 'BLAST_THROUGH' ||
      traj.shotType === 'STUFF_BLOCK' ||
      traj.flightTime < 0.72;
    let effectiveMissRate;
    if (traj.shotType === 'STUFF_BLOCK') {
      // ブロック跳ね返り専用：前半(missRate高)は決まりやすく、後半(missRate低)は8割近く拾う
      effectiveMissRate = THREE.MathUtils.clamp(
        0.12 + this.profile.receiveMissRate * 2.6,
        0.16,
        0.76
      );
    } else {
      const isHardShot =
        traj.shotType === 'ROLLING' ||
        traj.shotType === 'BLAST_THROUGH' ||
        traj.flightTime < 0.72;
      effectiveMissRate = this.profile.receiveMissRate * (isHardShot ? 1.65 : 0.7);
    }
    this._receiveWillMiss = Math.random() < effectiveMissRate;

    if (this._receiveWillMiss) {
      const angle = THREE.MathUtils.randFloat(0, Math.PI * 2);
      this._receiveMissOffset = {
        x: Math.cos(angle) * 1.15,
        z: Math.sin(angle) * 0.95,
      };
    } else {
      this._receiveMissOffset = { x: 0, z: 0 };
    }
  }

  _decideTossPlan(actorsSnapshot, receiveTarget) {
    const enemyActors = actorsSnapshot?.[this.enemySide];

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
      const openSign = enemyNetBlockerX >= 0 ? -1 : 1;
      targetX = openSign * THREE.MathUtils.randFloat(1.05, 1.95);
    } else {
      targetX = THREE.MathUtils.randFloat(-1.65, 1.65);
    }

    const highProb = THREE.MathUtils.clamp(this.profile.highTossPreference ?? 0.9, 0.1, 0.95);
    const chooseHighLob = Math.random() < highProb;

    const g = Math.max(1, PHYSICS.GRAVITY);
    const highPeakY = THREE.MathUtils.randFloat(3.15, 3.45);
    const estTossStartY = 1.15;
    const highFlightTime = THREE.MathUtils.clamp(
      Math.sqrt((2 * Math.max(0.2, highPeakY - estTossStartY)) / g) +
        Math.sqrt((2 * highPeakY) / g),
      1.08,
      1.58
    );

    const tossData = chooseHighLob
      ? {
          flightTime: highFlightTime,
          peakY: highPeakY,
          heightRatio: THREE.MathUtils.randFloat(0.66, 0.76),
          targetX,
          targetZ: this.sideSign * 0.94,
          typeLabel: 'CPU HIGH LOB',
          courseLabel: targetX < -0.5 ? 'LEFT' : targetX > 0.5 ? 'RIGHT' : 'CENTER',
        }
      : {
          flightTime: THREE.MathUtils.randFloat(0.96, 1.12),
          peakY: THREE.MathUtils.randFloat(2.25, 2.65),
          heightRatio: THREE.MathUtils.randFloat(0.28, 0.46),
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
   * 3rdアタック判断：ROLLING / SCISSORS の2種と空き狙いコースを決定
   */
  _decideAttackPlan(actorsSnapshot, spot) {
    const enemyActors = actorsSnapshot?.[this.enemySide];
    const isHighLob = this._tossPlan ? this._tossPlan.chooseHighLob : true;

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

    const w = { ...this.profile.attackWeights };
    if (!isHighLob) {
      w.rolling = 0;
      w.scissors = 1;
    } else if (blockerInFront && Math.random() < this.profile.openSpaceAwareness) {
      // 正面にブロックの壁があるときはクロス打ち分けのシザース比率を少し上げる
      w.scissors *= 1.35;
    }

    const total = w.rolling + w.scissors || 1;
    const preferredType = Math.random() * total < w.rolling ? 'rolling' : 'scissors';

    // フェイントアタック抽選（正面にブロックがあるときは少し確率を上げる）
    const baseFeintRate = this.profile.feintAttackRate ?? 0.14;
    const effectiveFeintRate = Math.min(0.45, baseFeintRate * (blockerInFront ? 1.35 : 1.0));
    const isFeintAttack = Math.random() < effectiveFeintRate;
    const aimZ = isFeintAttack ? THREE.MathUtils.randFloat(-0.92, -0.42) : 0;

    // 全ステージ共通：左・中央・右の3レーンへ均等に散らし、トサー方向への偏りを軽減
    const lanes = [-0.74, 0.0, 0.74];
    const laneCandidates = lanes.filter((l) => l !== this._lastAttackLane);
    let baseAimX = laneCandidates[Math.floor(Math.random() * laneCandidates.length)];

    // タイ代表・宇宙ステージのみ：少しだけレシーバーがいない方向を選ぶ
    const openSpaceRate = this.profile.attackOpenSpaceRate ?? 0;
    if (openSpaceRate > 0 && Math.random() < openSpaceRate) {
      const openLaneX = this._findBestOpenLaneX(enemyActors, isFeintAttack ? 'front' : 'deep');
      baseAimX = THREE.MathUtils.clamp(openLaneX / 2.65, -0.82, 0.82);
    }

    this._lastAttackLane = lanes.reduce((closest, l) =>
      Math.abs(l - baseAimX) < Math.abs(closest - baseAimX) ? l : closest
    );

    const aimLimit = isFeintAttack ? 0.78 : 0.9;
    const aimX = THREE.MathUtils.clamp(
      baseAimX + THREE.MathUtils.randFloat(-0.18, 0.18),
      -aimLimit,
      aimLimit
    );

    const intentionalOutBias =
      !isFeintAttack && Math.random() < this.profile.attackErrorRate
        ? (Math.random() < 0.5 ? 0.82 : -0.82)
        : 0;

    return {
      preferredType,
      aimX,
      aimZ,
      intentionalOutBias,
    };
  }

  _pickExecutableAttackType(preferredType, avail, ballY) {
    if (preferredType === 'rolling') {
      if (avail.rolling && ballY >= 2.55) return 'rolling';
      if (avail.scissors && ballY <= 2.6) return 'scissors';
      return null;
    }

    if (avail.scissors && ballY <= 3.15 && ballY >= 1.5) return 'scissors';
    if (avail.rolling && ballY >= 2.65) return 'rolling';
    return null;
  }

  _findBestOpenLaneX(enemyActors, depthZone = 'deep') {
    const candidates = [-2.35, -1.25, 0, 1.25, 2.35];
    if (!enemyActors) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }

    const enemySign = this.enemySide === 'player' ? 1 : -1;
    const targetZ = enemySign * (depthZone === 'front' ? 2.1 : 4.55);

    let bestX = 0;
    let bestScore = -Infinity;

    for (const cx of candidates) {
      let nearest = Infinity;
      for (const role of ['tekong', 'feeder', 'killer']) {
        const ea = enemyActors[role];
        if (!ea) continue;
        const d = Math.hypot(ea.x - cx, (ea.z - targetZ) * 0.75);
        if (d < nearest) nearest = d;
      }
      // 僅差のときに左端(-2.35)ばかり選ばれないよう微小ノイズで分散
      const score = nearest + THREE.MathUtils.randFloat(-0.12, 0.12);
      if (score > bestScore) {
        bestScore = score;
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
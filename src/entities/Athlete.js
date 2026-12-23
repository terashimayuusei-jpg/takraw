import * as THREE from 'three';
import { ANIM_STATES, COURT, QTE } from '../config.js';
import { AthleteModelAdapter } from './AthleteModelAdapter.js';

const DEFAULT_STATS = Object.freeze({
  POW: 65,
  JMP: 65,
  SPD: 65,
  FLX: 65,
});

function parseColorValue(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim();
    if (cleaned.startsWith('#')) {
      const parsed = parseInt(cleaned.slice(1), 16);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return fallback;
}

function normalizeStats(raw = {}, base = DEFAULT_STATS) {
  const flxFallback =
    raw.FLX ??
    (raw.TEC != null && raw.SRV != null
      ? Math.round((raw.TEC + raw.SRV) / 2)
      : raw.TEC ?? raw.SRV ?? base.FLX ?? 65);
  return {
    POW: THREE.MathUtils.clamp(Number(raw.POW ?? base.POW ?? 65) || 65, 1, 99),
    JMP: THREE.MathUtils.clamp(Number(raw.JMP ?? base.JMP ?? 65) || 65, 1, 99),
    SPD: THREE.MathUtils.clamp(Number(raw.SPD ?? base.SPD ?? 65) || 65, 1, 99),
    FLX: THREE.MathUtils.clamp(Number(flxFallback) || 65, 1, 99),
  };
}

function normalizeLegSupporter(val) {
  if (typeof val !== 'string') return 'none';
  const v = val.trim().toLowerCase();
  return v === 'full' || v === 'knee' ? v : 'none';
}

function normalizeAppearance(raw = {}) {
  const rawHeight = raw.heightCm != null && raw.heightCm !== '' ? Number(raw.heightCm) : NaN;
  const rawBuild = raw.build != null && raw.build !== '' ? Number(raw.build) : NaN;

  return {
    characterType:
      typeof raw.characterType === 'string' && raw.characterType.trim()
        ? raw.characterType.trim().toLowerCase()
        : 'standard',
    hairStyle:
      typeof raw.hairStyle === 'string' && raw.hairStyle.trim()
        ? raw.hairStyle.trim().toLowerCase()
        : 'default',
    facePreset:
      typeof raw.facePreset === 'string' && raw.facePreset.trim()
        ? raw.facePreset.trim().toLowerCase()
        : null,
    shirtless: Boolean(raw.shirtless),
    barefoot: Boolean(raw.barefoot),
    chestLogo:
      typeof raw.chestLogo === 'string' && raw.chestLogo.trim() ? raw.chestLogo.trim() : null,
    capLogo: typeof raw.capLogo === 'string' && raw.capLogo.trim() ? raw.capLogo.trim() : null,
    backNumber:
      raw.backNumber != null && String(raw.backNumber).trim()
        ? String(raw.backNumber).trim()
        : null,
    accentColor: parseColorValue(raw.accentColor, 0x38bdf8),
    secondaryColor: parseColorValue(raw.secondaryColor, 0xfacc15),
    jerseyColor: parseColorValue(raw.jerseyColor, 0x1d4ed8),
    jerseyTrimColor: parseColorValue(raw.jerseyTrimColor, 0xf8fafc),
    shortsColor: parseColorValue(raw.shortsColor, 0x0f172a),
    skinColor: parseColorValue(raw.skinColor, 0xd8a27c),
    hairColor: parseColorValue(raw.hairColor, 0x1e1b18),
    sockColor: parseColorValue(raw.sockColor, 0xf1f5f9),
    shoeColor: parseColorValue(raw.shoeColor, 0xf8fafc),
    shoeAccentColor: parseColorValue(raw.shoeAccentColor, 0xef4444),
    sunglasses: Boolean(raw.sunglasses),
    footJet: Boolean(raw.footJet),
    heightCm: THREE.MathUtils.clamp(Number.isFinite(rawHeight) ? rawHeight : 173, 130, 215),
    build: THREE.MathUtils.clamp(Number.isFinite(rawBuild) ? rawBuild : 1.0, 0.75, 1.55),
    legSupporter: normalizeLegSupporter(raw.legSupporter),
    supporterColor: parseColorValue(raw.supporterColor, 0x111827),
    backName:
      typeof raw.backName === 'string' && raw.backName.trim()
        ? raw.backName.trim()
        : null,
    backNameColor: raw.backNameColor != null ? parseColorValue(raw.backNameColor, null) : null,
    faceImage:
      typeof raw.faceImage === 'string' && raw.faceImage.trim()
        ? raw.faceImage.trim()
        : null,
    faceScale: Number.isFinite(raw.faceScale) ? raw.faceScale : 1.0,
    faceOffsetY: Number.isFinite(raw.faceOffsetY) ? raw.faceOffsetY : 0.0,
    faceZoom: Number.isFinite(raw.faceZoom) ? raw.faceZoom : 1.0,
    faceFeather: raw.faceFeather !== false,
    hideNoseWithFace: Boolean(raw.hideNoseWithFace),
  };
}

/**
 * セパタクロー選手エンティティ（3人×2チームで共通使用）
 *
 * 4ステータス反映マッピング:
 * - POW: 球速・サーブ威力・ブロック突破力
 * - JMP: 跳躍時の追加空中リフト（アタックジャンプ含む）とブロック最高到達点
 * - SPD: 最大移動速度・初動加速度・ブロック寄り速度
 * - FLX: Reflex（QTEタイミング許容幅・レシーブ安定性・トス精度）
 */
export class Athlete {
  constructor(config) {
    this.id = config.id || 'athlete';
    this.name = config.name || this.id.toUpperCase();
    this.role = config.role || 'tekong';
    this.teamSide = config.teamSide || 'player';
    this.homePosition = new THREE.Vector3(
      config.homePosition?.x ?? 0,
      0,
      config.homePosition?.z ?? (this.teamSide === 'player' ? 3.5 : -3.5)
    );

    this.stats = normalizeStats(config.stats || {}, DEFAULT_STATS);
    this.appearance = normalizeAppearance(config.appearance);

    this.root = new THREE.Group();
    this.root.name = `Athlete_${this.id}`;

    this.model = new AthleteModelAdapter(this.appearance);
    this.root.add(this.model.root);

    this.position = this.homePosition.clone();
    this.velocity = new THREE.Vector3();
    this.yaw = this.teamSide === 'player' ? Math.PI : 0;

    this.animCycle = Math.random();
    this.action = null;
    this._customJumpElev = 0;
    this.serveReceiveCrouch = false;

    this._syncTransform();
  }

  applyCharacterData(data) {
    if (!data) return;
    if (data.id) this.id = data.id;
    if (data.name) this.name = data.name;
    if (data.stats) {
      this.setStats(data.stats);
    }
    if (data.appearance || data.signatureEffect) {
      const app = data.appearance || {};
      this.setAppearance({
        characterType: 'standard',
        hairStyle: 'default',
        facePreset: null,
        shirtless: false,
        barefoot: false,
        chestLogo: null,
        capLogo: null,
        backNumber: null,
        faceImage: null,
        ...app,
        heightCm: app.heightCm ?? 173,
        build: app.build ?? 1.0,
        legSupporter: app.legSupporter ?? 'none',
        supporterColor: app.supporterColor ?? 0x111827,
        backName: app.backName ?? null,
        backNameColor: app.backNameColor ?? null,
        sunglasses: Boolean(data.signatureEffect?.sunglasses),
        footJet: Boolean(data.signatureEffect?.footJet),
      });
    }
  }

  setStats(nextStats) {
    this.stats = normalizeStats(nextStats || {}, this.stats);
  }

  setAppearance(nextAppearance) {
    this.appearance = normalizeAppearance({ ...this.appearance, ...(nextAppearance || {}) });
    if (this.model) {
      if (this.model.root) {
        this.root.remove(this.model.root);
      }
      this.model.dispose?.();
    }
    this.model = new AthleteModelAdapter(this.appearance);
    this.root.add(this.model.root);
    this._syncTransform();
  }

  /* ========================================================================
   * 4ステータス → 試合中体感パラメータ変換ゲッター群
   * ======================================================================== */

  getMoveSpeed() {
    const spd = THREE.MathUtils.clamp(this.stats.SPD || 65, 30, 100);
    return 2.75 + (spd / 100) * 3.2;
  }

  getAccelerationRate() {
    const spd = THREE.MathUtils.clamp(this.stats.SPD || 65, 30, 100);
    return 7.5 + (spd / 100) * 9.5;
  }

  getJumpLiftBonus() {
    const jmp = THREE.MathUtils.clamp(this.stats.JMP || 65, 30, 100);
    return THREE.MathUtils.clamp(((jmp - 58) / 42) * 0.34, -0.08, 0.36);
  }

  getBlockPeakHeight() {
    const jmpNorm = THREE.MathUtils.clamp((this.stats.JMP || 65) / 100, 0.3, 1);
    return 2.22 + jmpNorm * 0.98;
  }

  /**
   * FLX（Reflex）→ QTE タイミング許容幅の倍率
   * FLX 50 ≒ 0.85x / FLX 65 ≒ 1.00x / FLX 95 ≒ 1.35x
   */
  getQteWindowScale() {
    const flx = THREE.MathUtils.clamp(this.stats.FLX || QTE.FLX_BASE_STAT, 30, 99);
    const scale = 1.0 + ((flx - QTE.FLX_BASE_STAT) / 34) * 0.36;
    return THREE.MathUtils.clamp(scale, QTE.MIN_WINDOW_SCALE, QTE.MAX_WINDOW_SCALE);
  }

  /**
   * FLX → レシーブ有効リーチ補正 (m)
   */
  getReceiveReachBonus() {
    const flx = THREE.MathUtils.clamp(this.stats.FLX || 65, 30, 100);
    return THREE.MathUtils.clamp(((flx - 60) / 40) * 0.28, -0.14, 0.3);
  }

  /**
   * FLX → トスのブレ半径 (m)
   */
  getTossScatterRadius() {
    const flx = THREE.MathUtils.clamp(this.stats.FLX || 65, 30, 100);
    return THREE.MathUtils.clamp((1 - flx / 100) * 0.6, 0.03, 0.44);
  }

  /**
   * ブロック跳躍〜左足1本着地＆復帰までの一連の硬直中か（移動・速攻ジャンプ不可）
   */
  isBlockBusy() {
    return Boolean(this.action && this.action.state === ANIM_STATES.BLOCK);
  }

  /**
   * ブロックの空中判定が有効な区間か（p: 0.08〜0.51 の間のみブロック成立）
   */
  isBlockAirborne() {
    if (!this.action || this.action.state !== ANIM_STATES.BLOCK) return false;
    const p = this.action.elapsed / Math.max(this.action.duration, 0.01);
    return p >= 0.08 && p <= 0.51;
  }

  isAirborne() {
    if (!this.action) return false;
    if (this.action.state === ANIM_STATES.BLOCK) {
      return this.isBlockAirborne();
    }
    return (
      this.action.state === ANIM_STATES.JUMP ||
      this.action.state === ANIM_STATES.SCISSORS ||
      this.action.state === ANIM_STATES.ROLLING
    );
  }

  getTotalJumpElevation() {
    if (this.action?.state === ANIM_STATES.BLOCK && !this.isBlockAirborne()) {
      return 0;
    }
    const modelElev = this.model ? this.model.getJumpElevation() : 0;
    const baseElev = Math.max(modelElev, this._customJumpElev);
    const liftRatio = THREE.MathUtils.clamp(baseElev / 0.85, 0, 1.25);
    return Math.max(0, baseElev + this.getJumpLiftBonus() * liftRatio);
  }

  /**
   * 現在のジャンプ高度におけるアタック蹴り足の到達高さ (m)
   */
  getAttackStrikeHeight() {
    const elev = this.getTotalJumpElevation();
    // 地上基準 1.35m + 跳躍高度に連動して最大 4.5m まで届くスケール
    return Math.min(4.5, 1.35 + elev * 2.06);
  }

  /* ========================================================================
   * 配置・アクション起動・移動更新
   * ======================================================================== */

  setPosition(x, z) {
    this.position.set(x, 0, z);
    this.velocity.set(0, 0, 0);
    this.action = null;
    this._customJumpElev = 0;
    this._syncTransform();
  }

  triggerAction(state, duration = 0.55, moveX = 0, moveZ = 0, options = {}) {
    const isAirAttack =
      Boolean(options.fromJump) &&
      (state === ANIM_STATES.SCISSORS || state === ANIM_STATES.ROLLING);

    const rawBaseElev = Math.max(this.model ? this.model.getJumpElevation() : 0, this._customJumpElev);
    const carryElev = isAirAttack ? Math.max(0.35, rawBaseElev) : 0;
    const isScissors = state === ANIM_STATES.SCISSORS;
    const impactDuration = options.impactDuration ?? null;
    const rawFollowDuration = options.followDuration ?? null;
    const followDuration =
      rawFollowDuration != null
        ? isScissors
          ? rawFollowDuration * 1.38
          : rawFollowDuration
        : null;
    const totalDuration =
      impactDuration != null && followDuration != null
        ? impactDuration + followDuration
        : Math.max(0.12, duration);
    this.action = {
      state,
      duration: Math.max(0.12, totalDuration),
      elapsed: 0,
      moveX,
      moveZ,
      fromJump: isAirAttack,
      startElev: carryElev,
      startProgress: isAirAttack ? THREE.MathUtils.clamp(options.startProgress ?? 0.24, 0, 0.5) : 0,
      impactProgress: THREE.MathUtils.clamp(options.impactProgress ?? 0.5, 0.2, 0.85),
      impactDuration,
      followDuration,
    };

    if (state === ANIM_STATES.JUMP) {
      // JUMP 開始時はそのまま
    } else if (isAirAttack) {
      this._customJumpElev = carryElev;
    } else {
      this._customJumpElev = 0;
    }
  }

  updateByPlayerInput(moveVec, dt, lookTarget = null) {
    this.update(dt, moveVec, lookTarget);
  }

  update(dt, moveVec, lookTarget = null) {
    if (dt <= 0) return;

    const maxSpeed = this.getMoveSpeed();
    const accel = this.getAccelerationRate();

    const ix = moveVec?.x ?? 0;
    const iz = moveVec?.z ?? 0;
    const len = Math.hypot(ix, iz);
    const normX = len > 1 ? ix / len : ix;
    const normZ = len > 1 ? iz / len : iz;

    if (this.action) {
      this._stepAction(dt);
    } else {
      this._customJumpElev = 0;
      const targetVx = normX * maxSpeed;
      const targetVz = normZ * maxSpeed;
      const alpha = 1 - Math.exp(-accel * dt);
      this.velocity.x += (targetVx - this.velocity.x) * alpha;
      this.velocity.z += (targetVz - this.velocity.z) * alpha;

      this.position.x += this.velocity.x * dt;
      this.position.z += this.velocity.z * dt;
      this._clampToCourt();

      this._updateLocomotionAnimAndYaw(dt, lookTarget, maxSpeed);
    }
    this.model?.updateEffects?.(dt);
    this._syncTransform();
    this._syncTransform();
  }

  updateTowardsTarget(targetX, targetZ, dt, speedScale = 1, lookTarget = null) {
    if (dt <= 0) return;

    const maxSpeed = this.getMoveSpeed() * THREE.MathUtils.clamp(speedScale, 0.15, 1.35);
    const accel = this.getAccelerationRate();

    if (this.action) {
      this._stepAction(dt);
    } else {
      this._customJumpElev = 0;
      const dx = targetX - this.position.x;
      const dz = targetZ - this.position.z;
      const dist = Math.hypot(dx, dz);

      let targetVx = 0;
      let targetVz = 0;
      if (dist > 0.06) {
        const desiredSpeed = Math.min(maxSpeed, dist * 6.5);
        targetVx = (dx / dist) * desiredSpeed;
        targetVz = (dz / dist) * desiredSpeed;
      }

      const alpha = 1 - Math.exp(-accel * dt);
      this.velocity.x += (targetVx - this.velocity.x) * alpha;
      this.velocity.z += (targetVz - this.velocity.z) * alpha;

      this.position.x += this.velocity.x * dt;
      this.position.z += this.velocity.z * dt;
      this._clampToCourt();

      this._updateLocomotionAnimAndYaw(dt, lookTarget, Math.max(maxSpeed, 3.5));
    }
    this.model?.updateEffects?.(dt);
    this._syncTransform();
  }

  _stepAction(dt) {
    const act = this.action;
    act.elapsed += dt;
    const progress = THREE.MathUtils.clamp(act.elapsed / act.duration, 0, 1);

    if (Math.abs(act.moveX) > 1e-3 || Math.abs(act.moveZ) > 1e-3) {
      this.position.x += act.moveX * dt;
      this.position.z += act.moveZ * dt;
      this._clampToCourt();
    }

    this.velocity.multiplyScalar(Math.exp(-8 * dt));

    if (act.state === ANIM_STATES.JUMP && ANIM_STATES.JUMP != null) {
      // アタック用ジャンプ：頂点でわずかに滞留するカーブ
      const arc = Math.pow(Math.sin(progress * Math.PI), 0.78);
      this._customJumpElev = arc * 0.92;
      const hasJumpPose =
        typeof this.model?.hasAnimation === 'function'
          ? this.model.hasAnimation(ANIM_STATES.JUMP)
          : false;
      if (hasJumpPose) {
        this.model.setAnimation(ANIM_STATES.JUMP, progress);
      } else {
        const poseP = 0.08 + Math.sin(progress * Math.PI) * 0.24;
        this.model.setAnimation(ANIM_STATES.SCISSORS, poseP);
      }
    } else if (act.fromJump) {
      let animP;
      if (act.impactDuration != null && act.followDuration != null) {
        if (act.elapsed <= act.impactDuration) {
          // インパクト前：素早く蹴り足まで振り抜く（ボールは止まらない）
          const t = THREE.MathUtils.clamp(act.elapsed / Math.max(act.impactDuration, 0.01), 0, 1);
          animP = act.startProgress + (act.impactProgress - act.startProgress) * t;
          this._customJumpElev = act.startElev + Math.sin(t * Math.PI * 0.5) * 0.1;
        } else {
          // インパクト後：回転の余韻を見せながら滑らかに着地
          const fallT = THREE.MathUtils.clamp(
            (act.elapsed - act.impactDuration) / Math.max(act.followDuration, 0.01),
            0,
            1
          );
          animP = act.impactProgress + (1 - act.impactProgress) * fallT;
          this._customJumpElev = act.startElev * Math.pow(1 - fallT, 1.35);
        }
      } else {
        const imp = act.impactProgress;
        if (progress <= imp) {
          const t = progress / Math.max(imp, 0.01);
          this._customJumpElev = act.startElev + Math.sin(t * Math.PI * 0.85) * 0.12;
        } else {
          const fallT = (progress - imp) / Math.max(1 - imp, 0.01);
          this._customJumpElev = act.startElev * Math.pow(1 - fallT, 1.45);
        }
        animP = act.startProgress + (1 - act.startProgress) * progress;
      }

      this.model.setAnimation(act.state, animP);
    } else {
      // サーブ・トス・レシーブ・ブロック・地上アタックなど通常アクション
      this._customJumpElev = 0;
      this.model.setAnimation(act.state, progress);
    }

    if (act.elapsed >= act.duration) {
      this.action = null;
      this._customJumpElev = 0;
    }
  }

  _updateLocomotionAnimAndYaw(dt, lookTarget, refMaxSpeed) {
    const speed = Math.hypot(this.velocity.x, this.velocity.z);
    const isMoving = speed > 0.25;

    if (isMoving) {
      const strideFreq = 1.45 + (speed / Math.max(refMaxSpeed, 3.5)) * 1.15;
      this.animCycle = (this.animCycle + dt * strideFreq) % 1;
      this.model.setAnimation(ANIM_STATES.RUN, this.animCycle);
    } else {
      this.animCycle = (this.animCycle + dt * 0.45) % 1;
      const idleState = this.serveReceiveCrouch ? 'SERVE_RECEIVE_CROUCH' : ANIM_STATES.IDLE;
      this.model.setAnimation(idleState, this.animCycle);
    }

    let desiredYaw = this.teamSide === 'player' ? Math.PI : 0;
    if (speed > 1.4) {
      desiredYaw = Math.atan2(this.velocity.x, this.velocity.z);
    } else if (lookTarget) {
      const lx = lookTarget.x - this.position.x;
      const lz = lookTarget.z - this.position.z;
      if (lx * lx + lz * lz > 0.04) {
        desiredYaw = Math.atan2(lx, lz);
      }
    }

    const diff = Athlete._shortestAngleDiff(this.yaw, desiredYaw);
    const turnRate = 10 + (this.stats.SPD / 100) * 6;
    this.yaw += diff * (1 - Math.exp(-turnRate * dt));
  }

  _clampToCourt() {
    const maxX = COURT.HALF_WIDTH + 0.65;
    const minZ = 0.44;
    const maxZ = COURT.HALF_LENGTH + 0.65;

    this.position.x = THREE.MathUtils.clamp(this.position.x, -maxX, maxX);
    if (this.teamSide === 'player') {
      this.position.z = THREE.MathUtils.clamp(this.position.z, minZ, maxZ);
    } else {
      this.position.z = THREE.MathUtils.clamp(this.position.z, -maxZ, -minZ);
    }
  }

  _syncTransform() {
    const modelElev = this.model ? this.model.getJumpElevation() : 0;
    const usesCustomElev =
      this.action && (this.action.state === ANIM_STATES.JUMP || this.action.fromJump);

    let extraY = 0;
    if (usesCustomElev) {
      const liftRatio = THREE.MathUtils.clamp(this._customJumpElev / 0.8, 0, 1.25);
      const targetElev = Math.max(0, this._customJumpElev + this.getJumpLiftBonus() * liftRatio);
      // モデル側の独自上下動を差し引いて、完全に _customJumpElev ベースで空中維持する
      extraY = targetElev - modelElev;
    } else if (this.action?.state === ANIM_STATES.BLOCK && !this.isBlockAirborne()) {
      extraY = 0; // 左足1本着地・復帰中は床にぴったり接地
    } else {
      const liftRatio = THREE.MathUtils.clamp(modelElev / 0.8, 0, 1.25);
      extraY = Math.max(0, this.getJumpLiftBonus() * liftRatio);
    }

    this.root.position.set(this.position.x, this.position.y + extraY, this.position.z);
    this.root.rotation.set(0, this.yaw, 0);
  }

  static _shortestAngleDiff(from, to) {
    let diff = (to - from + Math.PI) % (Math.PI * 2);
    if (diff < 0) diff += Math.PI * 2;
    return diff - Math.PI;
  }
}
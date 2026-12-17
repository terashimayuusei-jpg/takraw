import * as THREE from 'three';
import { ANIM_STATES, COURT } from '../config.js';
import { AthleteModelAdapter } from './AthleteModelAdapter.js';

const DEFAULT_STATS = Object.freeze({
  POW: 65,
  JMP: 65,
  SPD: 65,
  TEC: 65,
  SRV: 65,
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

function normalizeAppearance(raw = {}) {
  return {
    jerseyColor: parseColorValue(raw.jerseyColor, 0x1d4ed8),
    jerseyTrimColor: parseColorValue(raw.jerseyTrimColor, 0xf8fafc),
    shortsColor: parseColorValue(raw.shortsColor, 0x0f172a),
    skinColor: parseColorValue(raw.skinColor, 0xd8a27c),
    hairColor: parseColorValue(raw.hairColor, 0x1e1b18),
    sockColor: parseColorValue(raw.sockColor, 0xf1f5f9),
    shoeColor: parseColorValue(raw.shoeColor, 0xf8fafc),
    shoeAccentColor: parseColorValue(raw.shoeAccentColor, 0xef4444),
  };
}

/**
 * セパタクロー選手エンティティ（3人×2チームで共通使用）
 *
 * ステータス反映マッピング:
 * - SPD: 最大移動速度・初動加速度・ネット際ブロック寄り速度
 * - JMP: 跳躍時の追加空中リフト（見た目＆最高打点）とブロック最高到達点
 * - TEC: レシーブ有効リーチ補正＆トス精度（散らばり軽減）
 * - POW: Trajectory 側の球速＆ブロック突破力へ連携
 * - SRV: Trajectory 側のサーブ球速＆変化量へ連携
 */
export class Athlete {
  /**
   * @param {Object} config
   * @param {string} config.id
   * @param {string} [config.name]
   * @param {'tekong' | 'feeder' | 'killer'} config.role
   * @param {'player' | 'opponent'} config.teamSide
   * @param {{ x: number, z: number }} config.homePosition
   * @param {Partial<typeof DEFAULT_STATS>} [config.stats]
   * @param {Object} [config.appearance]
   */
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

    this.stats = { ...DEFAULT_STATS, ...(config.stats || {}) };
    this.appearance = normalizeAppearance(config.appearance);

    this.root = new THREE.Group();
    this.root.name = `Athlete_${this.id}`;

    this.model = new AthleteModelAdapter(this.appearance);
    this.root.add(this.model.root);

    this.position = this.homePosition.clone();
    this.velocity = new THREE.Vector3();
    this.yaw = this.teamSide === 'player' ? Math.PI : 0;

    this.animCycle = Math.random();
    this.action = null; // { state, duration, elapsed, moveX, moveZ }

    this._syncTransform();
  }

  /**
   * 試合開始前・ステージ切替時に選手ステータスと外見を一括更新
   * @param {{ id?: string, name?: string, stats?: Object, appearance?: Object }} data
   */
  applyCharacterData(data) {
    if (!data) return;
    if (data.id) this.id = data.id;
    if (data.name) this.name = data.name;
    if (data.stats) {
      this.setStats(data.stats);
    }
    if (data.appearance) {
      this.setAppearance(data.appearance);
    }
  }

  setStats(nextStats) {
    this.stats = { ...DEFAULT_STATS, ...this.stats, ...(nextStats || {}) };
  }

  setAppearance(nextAppearance) {
    this.appearance = normalizeAppearance({ ...this.appearance, ...(nextAppearance || {}) });
    if (this.model && this.model.root) {
      this.root.remove(this.model.root);
    }
    this.model = new AthleteModelAdapter(this.appearance);
    this.root.add(this.model.root);
    this._syncTransform();
  }

  /* ========================================================================
   * 5ステータス → 試合中体感パラメータ変換ゲッター群
   * ======================================================================== */

  /**
   * SPD → 移動・ブロック寄り最大速度 (m/s)
   * SPD 50 ≒ 4.35 m/s / SPD 75 ≒ 5.15 m/s / SPD 95 ≒ 5.80 m/s
   */
  getMoveSpeed() {
    const spd = THREE.MathUtils.clamp(this.stats.SPD || 65, 30, 100);
    return 2.75 + (spd / 100) * 3.2;
  }

  /**
   * SPD → 切り返し・初動レスポンス係数（高いほどブロック寄せや急反転が鋭い）
   */
  getAccelerationRate() {
    const spd = THREE.MathUtils.clamp(this.stats.SPD || 65, 30, 100);
    return 7.5 + (spd / 100) * 9.5;
  }

  /**
   * JMP → ジャンプモーション時の追加空中リフト上限 (m)
   * JMP 50 ≒ -0.06m / JMP 70 ≒ +0.08m / JMP 95 ≒ +0.34m
   * → 韓国(JMP 93)やタイ(JMP 93)が物理的にも視覚的にも頭一つ高く跳ぶ！
   */
  getJumpLiftBonus() {
    const jmp = THREE.MathUtils.clamp(this.stats.JMP || 65, 30, 100);
    return THREE.MathUtils.clamp(((jmp - 58) / 42) * 0.34, -0.08, 0.36);
  }

  /**
   * JMP → ネット際ブロック到達高さの基準ピーク (m)
   */
  getBlockPeakHeight() {
    const jmpNorm = THREE.MathUtils.clamp((this.stats.JMP || 65) / 100, 0.3, 1);
    return 2.22 + jmpNorm * 0.98;
  }

  /**
   * TEC → レシーブ有効リーチ補正 (m)
   * TEC 50 ≒ -0.10m / TEC 75 ≒ +0.12m / TEC 95 ≒ +0.30m
   */
  getReceiveReachBonus() {
    const tec = THREE.MathUtils.clamp(this.stats.TEC || 65, 30, 100);
    return THREE.MathUtils.clamp(((tec - 60) / 40) * 0.3, -0.14, 0.32);
  }

  /**
   * TEC → トスのブレ半径 (m)（高いほど狙った打点へピタリと上がる）
   */
  getTossScatterRadius() {
    const tec = THREE.MathUtils.clamp(this.stats.TEC || 65, 30, 100);
    return THREE.MathUtils.clamp((1 - tec / 100) * 0.62, 0.03, 0.44);
  }

  /**
   * 現在の実効ジャンプ上昇量（モデル骨盤上昇＋JMP追加リフトの合算）
   */
  getTotalJumpElevation() {
    const baseElev = this.model ? this.model.getJumpElevation() : 0;
    const liftRatio = THREE.MathUtils.clamp(baseElev / 0.85, 0, 1.25);
    const extraLift = Math.max(0, baseElev + this.getJumpLiftBonus() * liftRatio);
    return extraLift;
  }

  /* ========================================================================
   * 配置・アクション起動・移動更新
   * ======================================================================== */

  setPosition(x, z) {
    this.position.set(x, 0, z);
    this.velocity.set(0, 0, 0);
    this.action = null;
    this._syncTransform();
  }

  triggerAction(state, duration = 0.55, moveX = 0, moveZ = 0) {
    this.action = {
      state,
      duration: Math.max(0.12, duration),
      elapsed: 0,
      moveX,
      moveZ,
    };
  }
  /**
   * TeamController から呼ばれる操作キャラ向け更新ラッパー（引数順: moveVec, dt, lookTarget）
   */
  updateByPlayerInput(moveVec, dt, lookTarget = null) {
    this.update(dt, moveVec, lookTarget);
  }

  /**
   * 操作キャラ向け更新（スティック入力ベクトルで移動）
   * @param {number} dt
   * @param {{ x: number, z: number, magnitude?: number }} moveVec
   * @param {{ x: number, z: number } | null} [lookTarget]
   */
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

    this._syncTransform();
  }

  /**
   * AI（味方2名＆相手CPU3名）向け更新：目標座標へ SPD 準拠の速度で移動
   * @param {number} targetX
   * @param {number} targetZ
   * @param {number} dt
   * @param {number} [speedScale=1]
   * @param {{ x: number, z: number } | null} [lookTarget]
   */
  updateTowardsTarget(targetX, targetZ, dt, speedScale = 1, lookTarget = null) {
    if (dt <= 0) return;

    const maxSpeed = this.getMoveSpeed() * THREE.MathUtils.clamp(speedScale, 0.15, 1.35);
    const accel = this.getAccelerationRate();

    if (this.action) {
      this._stepAction(dt);
    } else {
      const dx = targetX - this.position.x;
      const dz = targetZ - this.position.z;
      const dist = Math.hypot(dx, dz);

      let targetVx = 0;
      let targetVz = 0;
      if (dist > 0.06) {
        // 目標直前でオーバーシュートせず滑らかに減速停止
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

    this._syncTransform();
  }

  _stepAction(dt) {
    const act = this.action;
    act.elapsed += dt;
    const progress = THREE.MathUtils.clamp(act.elapsed / act.duration, 0, 1);

    // アクション中の慣性移動（ごくわずか）
    if (Math.abs(act.moveX) > 1e-3 || Math.abs(act.moveZ) > 1e-3) {
      this.position.x += act.moveX * dt;
      this.position.z += act.moveZ * dt;
      this._clampToCourt();
    }

    this.velocity.multiplyScalar(Math.exp(-8 * dt));
    this.model.setAnimation(act.state, progress);

    if (act.elapsed >= act.duration) {
      this.action = null;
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
      this.model.setAnimation(ANIM_STATES.IDLE, this.animCycle);
    }

    // 移動中もなるべくボール方向へ半身を意識しつつ、高速ダッシュ時は進行方向へ自然に向く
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
    // JMP ステータスに応じた空中リフトを視覚高さへ滑らかに反映
    const baseElev = this.model ? this.model.getJumpElevation() : 0;
    const liftRatio = THREE.MathUtils.clamp(baseElev / 0.8, 0, 1.25);
    const extraY = Math.max(0, this.getJumpLiftBonus() * liftRatio);

    this.root.position.set(this.position.x, this.position.y + extraY, this.position.z);
    this.root.rotation.set(0, this.yaw, 0);
  }

  static _shortestAngleDiff(from, to) {
    let diff = (to - from + Math.PI) % (Math.PI * 2);
    if (diff < 0) diff += Math.PI * 2;
    return diff - Math.PI;
  }
}
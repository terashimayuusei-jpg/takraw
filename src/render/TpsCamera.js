import * as THREE from 'three';
import { CAMERA, COURT } from '../config.js';

/**
 * 動的TPSカメラコントローラー
 * - 通常時 ('follow'): 操作キャラの斜め後方・上空を滑らかにLerp追従
 * - 攻撃時 ('attack'): 2タッチ目のトス直後、キラーの背後から「ネットと相手側コート全体」が
 *   一目で把握できるダイナミックな攻撃アングルへ滑らかに回り込む
 * - オンライン対応: sideSign (+1: player/+Z側, -1: opponent/-Z側) で視点を180度対称反転
 */
export class TpsCamera {
  /**
   * @param {THREE.PerspectiveCamera} camera
   */
  constructor(camera) {
    this.camera = camera;

    this.baseOffsetY = 2.35; // 元: CAMERA.TPS_OFFSET_Y (3.2m)
    this.baseOffsetZ = 3.65; // 元: CAMERA.TPS_OFFSET_Z (5.2m)
    this.diagonalShoulderX = 0.4; // 元: 0.52
    // 追従ダンピング
    this.posSmoothX = 6.2;
    this.posSmoothY = 6.0;
    this.posSmoothZ = 7.4;
    this.lookSmooth = 8.5;

    // 視点の陣営向き（+1: Host/オフライン=+Z側から-Zを見る / -1: Guest=-Z側から+Zを見る）
    this.sideSign = 1;

    // カメラモード管理
    this.mode = 'follow'; // 'follow' | 'attack'
    this._attackFocus = {
      tossTargetX: 0,
      tossTargetZ: 0.85,
      ballY: 2.0,
    };

    // 内部ワークベクトル（毎フレームのGC防止）
    this._currentPos = new THREE.Vector3(
      0.5,
      this.baseOffsetY,
      COURT.SERVICE_CIRCLE_Z + this.baseOffsetZ
    );
    this._currentLook = new THREE.Vector3(0, 1.15, 0);
    this._desiredPos = new THREE.Vector3();
    this._desiredLook = new THREE.Vector3();
    this._shakeOffset = new THREE.Vector3();

    this._initialized = false;

    // シェイク状態
    this._shakeTimeLeft = 0;
    this._shakeDuration = 0;
    this._shakeIntensity = 0;
  }

  /**
   * 陣営（'player' | 'opponent'）からカメラ向きを設定
   * @param {'player' | 'opponent'} teamSide
   */
  setSide(teamSide) {
    this.setSideSign(teamSide === 'opponent' ? -1 : 1);
  }

  /**
   * 視点の向きを設定（+1: +Z側 / -1: -Z側）
   * @param {number} sign
   */
  setSideSign(sign) {
    const nextSign = sign < 0 ? -1 : 1;
    if (this.sideSign !== nextSign) {
      this.sideSign = nextSign;
      this._initialized = false;
    }
  }

  /**
   * カメラモード切替
   * @param {'follow' | 'attack'} mode
   * @param {{ tossTargetX?: number, tossTargetZ?: number, ballY?: number } | null} [focusData=null]
   */
  setMode(mode, focusData = null) {
    this.mode = mode;
    if (focusData) {
      if (typeof focusData.tossTargetX === 'number') {
        this._attackFocus.tossTargetX = focusData.tossTargetX;
      }
      if (typeof focusData.tossTargetZ === 'number') {
        this._attackFocus.tossTargetZ = focusData.tossTargetZ;
      }
      if (typeof focusData.ballY === 'number') {
        this._attackFocus.ballY = focusData.ballY;
      }
    }
  }

  /**
   * 攻撃モード中のボール高さなど動的フォーカスを更新
   * @param {{ x: number, y: number, z: number }} ballPos
   */
  updateAttackBallHint(ballPos) {
    if (!ballPos) return;
    this._attackFocus.ballY = ballPos.y;
  }

  /**
   * 初期フレームで即座にターゲット後方へスナップ
   * @param {THREE.Vector3} targetPos
   */
  snapTo(targetPos) {
    this._computeFollowTargets(targetPos, null);
    this._currentPos.copy(this._desiredPos);
    this._currentLook.copy(this._desiredLook);
    this.camera.position.copy(this._currentPos);
    this.camera.lookAt(this._currentLook);
    this._initialized = true;
  }

  /**
   * スパイク決着時の短いカメラシェイク
   * @param {number} [intensity=0.14]
   * @param {number} [duration=0.18]
   */
  triggerShake(intensity = 0.14, duration = 0.18) {
    this._shakeIntensity = intensity;
    this._shakeDuration = duration;
    this._shakeTimeLeft = duration;
  }

  /**
   * 毎フレームの追従更新
   * @param {THREE.Vector3} targetPos - 操作選手のワールド座標
   * @param {number} dt
   * @param {THREE.Vector3 | null} [targetVelocity=null]
   */
  update(targetPos, dt, targetVelocity = null) {
    if (!this._initialized) {
      this.snapTo(targetPos);
      return;
    }

    if (this.mode === 'attack') {
      this._computeAttackTargets(targetPos, targetVelocity);
    } else {
      this._computeFollowTargets(targetPos, targetVelocity);
    }

    // 攻撃アングルへの回り込みはややゆったり・滑らかに補間して視界の酔いを防ぐ
    const isAttack = this.mode === 'attack';
    const rateScale = isAttack ? 0.78 : 1.0;

    const alphaX = 1 - Math.exp(-this.posSmoothX * rateScale * dt);
    const alphaY = 1 - Math.exp(-this.posSmoothY * rateScale * dt);
    const approachingCam = targetVelocity && targetVelocity.z * this.sideSign > 0.3;
    const zRate = (approachingCam ? this.posSmoothZ * 1.45 : this.posSmoothZ) * rateScale;
    const alphaZ = 1 - Math.exp(-zRate * dt);
    const alphaLook = 1 - Math.exp(-this.lookSmooth * (isAttack ? 0.85 : 1.0) * dt);

    this._currentPos.x += (this._desiredPos.x - this._currentPos.x) * alphaX;
    this._currentPos.y += (this._desiredPos.y - this._currentPos.y) * alphaY;
    this._currentPos.z += (this._desiredPos.z - this._currentPos.z) * alphaZ;
    this._currentLook.lerp(this._desiredLook, alphaLook);

    this._shakeOffset.set(0, 0, 0);
    if (this._shakeTimeLeft > 0) {
      this._shakeTimeLeft = Math.max(0, this._shakeTimeLeft - dt);
      const decay = this._shakeDuration > 0 ? this._shakeTimeLeft / this._shakeDuration : 0;
      const amp = this._shakeIntensity * decay;
      this._shakeOffset.set(
        (Math.random() - 0.5) * 2 * amp,
        (Math.random() - 0.5) * 2 * amp,
        0
      );
    }

    this.camera.position.copy(this._currentPos).add(this._shakeOffset);
    this.camera.lookAt(this._currentLook);
  }

  /**
   * 通常TPS追従ターゲット算出（sideSign基準のローカル座標で計算しワールドへ戻す）
   */
  _computeFollowTargets(targetPos, targetVelocity) {
    const s = this.sideSign;
    const px = targetPos.x * s;
    const pz = targetPos.z * s;
    const vx = (targetVelocity ? targetVelocity.x : 0) * s;
    const vz = (targetVelocity ? targetVelocity.z : 0) * s;

    const dynamicShoulder =
      Math.abs(px) < 0.8
        ? this.diagonalShoulderX
        : THREE.MathUtils.lerp(
            this.diagonalShoulderX,
            -Math.sign(px) * 0.65,
            Math.min((Math.abs(px) - 0.8) / 2.2, 1)
          );

    const rawCamX = px * 0.72 + dynamicShoulder + vx * 0.1;
    const camX = THREE.MathUtils.clamp(rawCamX, -3.15, 3.15) * s;

    const netProximity = 1 - THREE.MathUtils.clamp(pz / COURT.HALF_LENGTH, 0, 1);
    const camY = this.baseOffsetY - netProximity * 0.28;
    const rawCamZ = pz + this.baseOffsetZ + Math.max(0, vz) * 0.14;
    const camZ = THREE.MathUtils.clamp(rawCamZ, 5.2, 12.6) * s;

    this._desiredPos.set(camX, camY, camZ);

    const lookX = THREE.MathUtils.clamp(px * 0.48 + vx * 0.12, -1.8, 1.8) * s;
    const lookY = 1.18 + netProximity * 0.14;
    const lookZ = THREE.MathUtils.clamp(pz - 4.0, -2.4, 2.2) * s;

    this._desiredLook.set(lookX, lookY, lookZ);
  }

  /**
   * 2タッチ目トス直後の攻撃アングル算出
   * キラーの斜め背後へ回り込み、キラー・トス球・ネット・相手側コート全体を一望する
   */
  _computeAttackTargets(killerPos, killerVel) {
    const s = this.sideSign;
    const kx = killerPos.x * s;
    const kz = killerPos.z * s;
    const tx = this._attackFocus.tossTargetX * s;
    const vx = (killerVel ? killerVel.x : 0) * s;

    // トス位置が左ならカメラもやや左後方へ、右なら右後方へ回り込んで
    // キラー越しに「ネット際＋相手コート奥」を斜めに貫く視線を作る
    const sideBias = Math.abs(tx) > 0.25 ? Math.sign(tx) * 0.58 : -0.48;
    const blendedX = THREE.MathUtils.lerp(kx, tx, 0.35);
    const camX = THREE.MathUtils.clamp(blendedX * 0.82 + sideBias + vx * 0.08, -3.35, 3.35) * s;

    // 通常の3.2mより少し下げつつ、相手コート奥まで見渡せる絶妙な仰俯角
    const ballLift = THREE.MathUtils.clamp((this._attackFocus.ballY - 2.0) * 0.12, 0, 0.38);
    const camY = 2.75 + ballLift;

    // キラーがネットへ寄っても背面がしっかり映る距離を確保
    const camZ = THREE.MathUtils.clamp(Math.max(kz + 4.35, 5.15), 5.15, 9.8) * s;

    this._desiredPos.set(camX, camY, camZ);

    // 注視点：ネット越しに相手コート中央〜奥とトス球の両方がフレームに収まる位置
    const lookX = THREE.MathUtils.clamp(tx * 0.48 + kx * 0.15, -1.5, 1.5) * s;
    const lookY = 1.48 + THREE.MathUtils.clamp((this._attackFocus.ballY - 1.8) * 0.18, 0, 0.55);
    const lookZ = -2.35 * s;

    this._desiredLook.set(lookX, lookY, lookZ);
  }
}
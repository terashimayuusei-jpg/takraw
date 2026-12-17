import * as THREE from 'three';
import { COURT } from '../config.js';
import { Athlete } from './Athlete.js';

/**
 * チーム3人（tekong, feeder, killer）の管理・自動操作切替・陣形AI・足元マーカー
 *
 * SPEC 5-1 準拠:
 *  - tekong : サーバー / 中央後方
 *  - feeder : トサー / 右前寄り
 *  - killer : アタッカー / 左前寄り
 *  - 攻撃時操作権: 1タッチ目(着弾点最寄り) -> 2タッチ目(feeder) -> 3タッチ目(killer)
 */
export class TeamController {
  /**
   * @param {THREE.Scene} scene
   * @param {'player' | 'opponent'} [teamSide='player']
   */
  constructor(scene, teamSide = 'player') {
    this.scene = scene;
    this.teamSide = teamSide;
    this.sign = teamSide === 'player' ? 1 : -1;

    this.athletes = {};
    this.athleteList = [];
    this.activeRole = 'tekong';

    // 操作切替の視覚フィードバック用タイマー
    this._switchPulseTimer = 0;
    this._markerElapsed = 0;

    this._buildTeam();
    this._buildActiveMarker();
    this._syncActiveMarker(0);
  }

  _buildTeam() {
    const isPlayer = this.teamSide === 'player';
    const baseJersey = isPlayer ? 0x1d4ed8 : 0xb91c1c;
    const baseShorts = isPlayer ? 0x0f172a : 0x18181b;
    const s = this.sign;

    // 役割ごとにシューズアクセント・肌/髪の色味を微調整してTPS視点で即座に見分けられるようにする
    const roster = [
      {
        id: `${this.teamSide}_tekong`,
        role: 'tekong',
        homePosition: { x: 0.0, z: s * COURT.SERVICE_CIRCLE_Z }, // 中央後方 (0, +4.25)
        stats: { POW: 60, JMP: 52, SPD: 54, TEC: 58, SRV: 68 },
        appearance: {
          jerseyColor: baseJersey,
          jerseyTrimColor: 0xf8fafc,
          shortsColor: baseShorts,
          skinColor: 0xd69f78,
          hairColor: 0x1c1917,
          shoeColor: 0xf8fafc,
          shoeAccentColor: 0xef4444, // 赤アクセント
        },
      },
      {
        id: `${this.teamSide}_feeder`,
        role: 'feeder',
        homePosition: { x: s * 1.45, z: s * 2.25 }, // 右前寄り (+1.45, +2.25)
        stats: { POW: 48, JMP: 50, SPD: 60, TEC: 72, SRV: 45 },
        appearance: {
          jerseyColor: baseJersey,
          jerseyTrimColor: 0xfef08a, // 襟・帯に淡いゴールドでトサーを識別
          shortsColor: baseShorts,
          skinColor: 0xdca983,
          hairColor: 0x26201b,
          shoeColor: 0xf8fafc,
          shoeAccentColor: 0xf59e0b, // アンバーアクセント
        },
      },
      {
        id: `${this.teamSide}_killer`,
        role: 'killer',
        homePosition: { x: -s * 1.65, z: s * 2.45 }, // 左前寄り (-1.65, +2.45)
        stats: { POW: 72, JMP: 74, SPD: 62, TEC: 54, SRV: 48 },
        appearance: {
          jerseyColor: baseJersey,
          jerseyTrimColor: 0x38bdf8, // 襟・帯にシアンでキラーを識別
          shortsColor: baseShorts,
          skinColor: 0xcf956d,
          hairColor: 0x171412,
          shoeColor: 0xf8fafc,
          shoeAccentColor: 0x06b6d4, // シアンアクセント
        },
      },
    ];

    for (const cfg of roster) {
      const athlete = new Athlete({ ...cfg, teamSide: this.teamSide });
      this.athletes[cfg.role] = athlete;
      this.athleteList.push(athlete);
      this.scene.add(athlete.root);
    }
  }

  /**
   * 操作中キャラの足元マーカー（光るリング＋回転ノッチ＋ソフトグロウ）
   */
  _buildActiveMarker() {
    this.markerGroup = new THREE.Group();
    this.markerGroup.name = `ActiveMarker_${this.teamSide}`;
    this.markerGroup.position.y = 0.024;

    // 外周メインリング
    const ringGeo = new THREE.RingGeometry(0.42, 0.49, 40);
    this.markerRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.markerRing = new THREE.Mesh(ringGeo, this.markerRingMat);
    this.markerRing.rotation.x = -Math.PI / 2;
    this.markerGroup.add(this.markerRing);

    // 内側ソフト塗りつぶし
    const fillGeo = new THREE.CircleGeometry(0.42, 32);
    this.markerFillMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const fillMesh = new THREE.Mesh(fillGeo, this.markerFillMat);
    fillMesh.rotation.x = -Math.PI / 2;
    fillMesh.position.y = -0.002;
    this.markerGroup.add(fillMesh);

    // 回転する4方向インジケーター（視認性と躍動感を高める）
    this.notchGroup = new THREE.Group();
    const notchGeo = new THREE.PlaneGeometry(0.08, 0.16);
    this.notchMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const notch = new THREE.Mesh(notchGeo, this.notchMat);
      notch.rotation.x = -Math.PI / 2;
      notch.rotation.z = -angle;
      notch.position.set(Math.sin(angle) * 0.56, 0.002, Math.cos(angle) * 0.56);
      this.notchGroup.add(notch);
    }
    this.markerGroup.add(this.notchGroup);

    // 切替時の拡大パルスリング
    const pulseGeo = new THREE.RingGeometry(0.46, 0.52, 40);
    this.switchPulseMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.switchPulseMesh = new THREE.Mesh(pulseGeo, this.switchPulseMat);
    this.switchPulseMesh.rotation.x = -Math.PI / 2;
    this.switchPulseMesh.position.y = 0.004;
    this.markerGroup.add(this.switchPulseMesh);

    this.scene.add(this.markerGroup);
  }

  /**
   * @returns {Athlete}
   */
  getActiveAthlete() {
    return this.athletes[this.activeRole];
  }

  /**
   * @param {'tekong' | 'feeder' | 'killer'} role
   * @returns {Athlete}
   */
  getAthlete(role) {
    return this.athletes[role];
  }

  /**
   * 操作キャラを明示切替し、役割別アクセントカラーと切替パルスを反映
   * @param {'tekong' | 'feeder' | 'killer'} role
   */
  setActiveRole(role) {
    if (!this.athletes[role]) return;
    const changed = this.activeRole !== role;
    this.activeRole = role;

    const roleColors = {
      tekong: 0x38bdf8, // クールシアン（守備/レシーブ基点）
      feeder: 0xfbbf24, // アンバーゴールド（トサー）
      killer: 0xf43f5e, // クリムゾンローズ（アタッカー）
    };
    const hex = roleColors[role] || 0x38bdf8;
    this.markerRingMat.color.setHex(hex);
    this.markerFillMat.color.setHex(hex);

    if (changed) {
      this._switchPulseTimer = 0.36;
    }
  }

  /**
   * 指定座標 (x, z) に最も近い選手を返す
   * @param {number} x
   * @param {number} z
   * @returns {Athlete}
   */
  findNearestAthlete(x, z) {
    let best = this.athleteList[0];
    let bestDistSq = Infinity;

    for (const athlete of this.athleteList) {
      const dx = athlete.position.x - x;
      const dz = athlete.position.z - z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = athlete;
      }
    }
    return best;
  }

  /**
   * 攻撃タッチ数に応じた操作権の自動切替（SPEC 5-1）
   * - touchCount === 0 (1タッチ目待機): 着弾点に最も近い選手
   * - touchCount === 1 (2タッチ目トス): feeder
   * - touchCount === 2 (3タッチ目アタック): killer
   *
   * @param {number} touchCount
   * @param {{ x: number, z: number } | null} [ballTarget=null]
   * @returns {Athlete}
   */
  autoSelectForTouch(touchCount, ballTarget = null) {
    if (touchCount === 0 && ballTarget) {
      const nearest = this.findNearestAthlete(ballTarget.x, ballTarget.z);
      this.setActiveRole(nearest.role);
      return nearest;
    }
    if (touchCount === 1) {
      this.setActiveRole('feeder');
      return this.athletes.feeder;
    }
    if (touchCount >= 2) {
      this.setActiveRole('killer');
      return this.athletes.killer;
    }
    return this.getActiveAthlete();
  }

  /**
   * 全3人の移動・陣形AI・マーカーを一括更新
   *
   * @param {number} dt
   * @param {{ x: number, z: number, magnitude: number }} playerMoveVec
   * @param {Object} context
   * @param {'incoming' | 'to_feeder' | 'to_killer' | 'returned' | 'idle'} context.phase
   * @param {number} context.touchCount
   * @param {{ x: number, y: number, z: number } | null} context.ballPos
   * @param {{ x: number, z: number } | null} context.ballTarget
   * @param {{ x: number, z: number } | null} context.tossTarget
   */
  update(dt, playerMoveVec, context) {
    const active = this.getActiveAthlete();
    const lookPoint = context.ballPos
      ? { x: context.ballPos.x, z: context.ballPos.z }
      : { x: 0, z: 0 };

    // 1. 操作中キャラはプレイヤー入力で移動
    active.updateByPlayerInput(playerMoveVec, dt, lookPoint);

    // 2. 非操作の2人はボール座標とタッチ数に応じた定位置陣形AIで自律移動
    for (const athlete of this.athleteList) {
      if (athlete === active) continue;

      const aiGoal = this._computeFormationTarget(athlete, context);
      // 味方同士が近すぎないよう軽い反発オフセットを加味
      this._applyTeammateSeparation(athlete, aiGoal);

      const speedScale = context.phase === 'to_feeder' && athlete.role === 'killer' ? 0.9 : 0.8;
      athlete.updateTowardsTarget(aiGoal.x, aiGoal.z, dt, speedScale, lookPoint);
    }

    // 3. 足元マーカーを操作キャラへ追従
    this._syncActiveMarker(dt);
  }

  /**
   * 役割とタッチ数に応じた陣形AI目標座標を算出
   * @param {Athlete} athlete
   * @param {Object} context
   * @returns {{ x: number, z: number }}
   */
  _computeFormationTarget(athlete, context) {
    const s = this.sign;
    const bx = context.ballTarget ? context.ballTarget.x : context.ballPos ? context.ballPos.x : 0;
    const bz = context.ballTarget ? context.ballTarget.z : context.ballPos ? context.ballPos.z : s * 2.5;
    const role = athlete.role;

    // 1タッチ目飛来中：カバーと次のトス／攻撃準備へシフト
    if (context.phase === 'incoming') {
      if (role === 'feeder') {
        // レシーブを受けやすい右前〜中央寄りのトス待機位置
        return {
          x: THREE.MathUtils.clamp(s * 1.25 + bx * 0.18, -2.1, 2.2),
          z: s * 2.15,
        };
      }
      if (role === 'killer') {
        // 相手球が左前でない限り左前助走待機位置をキープ
        return {
          x: -s * 1.72,
          z: s * 2.55,
        };
      }
      // tekong：後方中央で奥ボールのカバー
      return {
        x: THREE.MathUtils.clamp(bx * 0.35, -1.5, 1.5),
        z: s * THREE.MathUtils.clamp(4.45 + (bz * s - 3.5) * 0.15, 3.85, 5.25),
      };
    }

    // 2タッチ目（レシーブが feeder へ上昇中・操作権は feeder）：
    // killer はネット際へ飛び込みやすい攻撃助走位置へ、tekong は後方カバーへ
    if (context.phase === 'to_feeder') {
      if (role === 'killer') {
        return {
          x: -s * 1.45,
          z: s * 2.25,
        };
      }
      if (role === 'tekong') {
        return {
          x: THREE.MathUtils.clamp(-bx * 0.25, -1.1, 1.1),
          z: s * 4.55,
        };
      }
      return { x: athlete.homePosition.x, z: athlete.homePosition.z };
    }

    // 3タッチ目（トスがネット際へ上昇中・操作権は killer）：
    // feeder と tekong はキラーの助走走路と着弾空間を空けつつブロック跳ね返りフォローへ
    if (context.phase === 'to_killer') {
      const tx = context.tossTarget ? context.tossTarget.x : 0;
      if (role === 'feeder') {
        // トス先と逆サイドの少し後方へ退避してブロックカバー
        const coverSide = tx >= 0 ? -1.45 : 1.55;
        return {
          x: coverSide,
          z: s * 3.15,
        };
      }
      if (role === 'tekong') {
        return {
          x: THREE.MathUtils.clamp(tx * 0.35, -1.6, 1.6),
          z: s * 4.95,
        };
      }
      return { x: athlete.homePosition.x, z: athlete.homePosition.z };
    }

    // 返球後・待機中：基本フォーメーションへ帰還
    return {
      x: athlete.homePosition.x,
      z: athlete.homePosition.z,
    };
  }

  _applyTeammateSeparation(athlete, goal) {
    const minDist = 1.05;
    for (const other of this.athleteList) {
      if (other === athlete) continue;
      const dx = goal.x - other.position.x;
      const dz = goal.z - other.position.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.001 && d < minDist) {
        const push = (minDist - d) * 0.75;
        goal.x += (dx / d) * push;
        goal.z += (dz / d) * push;
      }
    }
  }

  _syncActiveMarker(dt) {
    this._markerElapsed += dt;
    const active = this.getActiveAthlete();

    this.markerGroup.position.set(active.position.x, 0.024, active.position.z);
    this.notchGroup.rotation.y = this._markerElapsed * 1.9;

    // 緩やかな呼吸パルス
    const breathe = 1.0 + Math.sin(this._markerElapsed * 5.0) * 0.035;
    this.markerRing.scale.set(breathe, breathe, 1);

    // 操作切替時の強調リング
    if (this._switchPulseTimer > 0) {
      this._switchPulseTimer = Math.max(0, this._switchPulseTimer - dt);
      const p = 1 - this._switchPulseTimer / 0.36;
      const scale = 1.0 + p * 1.15;
      this.switchPulseMesh.visible = true;
      this.switchPulseMesh.scale.set(scale, scale, 1);
      this.switchPulseMat.opacity = (1 - p) * 0.85;
    } else {
      this.switchPulseMesh.visible = false;
    }
  }
}
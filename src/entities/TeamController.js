import * as THREE from 'three';
import { COURT } from '../config.js';
import { Athlete } from './Athlete.js';

/**
 * チーム3人（tekong, feeder, killer）の管理・自動操作切替・陣形AI・足元マーカー
 *
 * 配置基準（自陣からネットを向いた視点）:
 *  - tekong : サーバー / 中央後方 (0, +4.25)
 *  - feeder : トサー / 左前寄り (-1.45, +2.25)
 *  - killer : アタッカー / 右前寄り (+1.65, +2.45)
 */
export class TeamController {
  constructor(scene, teamSide = 'player') {
    this.scene = scene;
    this.teamSide = teamSide;
    this.sign = teamSide === 'player' ? 1 : -1;

    this.athletes = {};
    this.athleteList = [];
    this.activeRole = 'tekong';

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

    const roster = [
      {
        id: `${this.teamSide}_tekong`,
        role: 'tekong',
        homePosition: { x: 0.0, z: s * COURT.SERVICE_CIRCLE_Z }, // 中央後方
        stats: { POW: 64, JMP: 56, SPD: 58, FLX: 66 },
        appearance: {
          jerseyColor: baseJersey,
          jerseyTrimColor: 0xf8fafc,
          shortsColor: baseShorts,
          skinColor: 0xd69f78,
          hairColor: 0x1c1917,
          shoeColor: 0xf8fafc,
          shoeAccentColor: 0xef4444,
        },
      },
      {
        id: `${this.teamSide}_feeder`,
        role: 'feeder',
        homePosition: { x: -s * 1.45, z: s * 2.25 }, // 左前寄り（トサー）
        stats: { POW: 52, JMP: 54, SPD: 64, FLX: 74 },
        appearance: {
          jerseyColor: baseJersey,
          jerseyTrimColor: 0xfef08a,
          shortsColor: baseShorts,
          skinColor: 0xdca983,
          hairColor: 0x26201b,
          shoeColor: 0xf8fafc,
          shoeAccentColor: 0xf59e0b,
        },
      },
      {
        id: `${this.teamSide}_killer`,
        role: 'killer',
        homePosition: { x: s * 1.65, z: s * 2.45 }, // 右前寄り（アタッカー）
        stats: { POW: 74, JMP: 76, SPD: 64, FLX: 62 },
        appearance: {
          jerseyColor: baseJersey,
          jerseyTrimColor: 0x38bdf8,
          shortsColor: baseShorts,
          skinColor: 0xcf956d,
          hairColor: 0x171412,
          shoeColor: 0xf8fafc,
          shoeAccentColor: 0x06b6d4,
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

  _buildActiveMarker() {
    this.markerGroup = new THREE.Group();
    this.markerGroup.name = `ActiveMarker_${this.teamSide}`;
    this.markerGroup.position.y = 0.024;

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

  getActiveAthlete() {
    return this.athletes[this.activeRole];
  }

  getAthlete(role) {
    return this.athletes[role];
  }

  setActiveRole(role) {
    if (!this.athletes[role]) return;
    const changed = this.activeRole !== role;
    this.activeRole = role;

    const roleColors = {
      tekong: 0x38bdf8,
      feeder: 0xfbbf24,
      killer: 0xf43f5e,
    };
    const hex = roleColors[role] || 0x38bdf8;
    this.markerRingMat.color.setHex(hex);
    this.markerFillMat.color.setHex(hex);

    if (changed) {
      this._switchPulseTimer = 0.36;
    }
  }

  findNearestAthlete(x, z, options = {}) {
    let best = this.athleteList[0];
    let bestDistSq = Infinity;
    const useServeLaneWeight = Boolean(options.isServeReceive && !options.isFeintServe);

    for (const athlete of this.athleteList) {
      const dx = athlete.position.x - x;
      const dz = athlete.position.z - z;
      const dSq = useServeLaneWeight ? dx * dx * 4.0 + dz * dz * 0.2 : dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = athlete;
      }
    }
    return best;
  }

  autoSelectForTouch(touchCount, ballTarget = null, options = {}) {
    if (touchCount === 0 && ballTarget) {
      const nearest = this.findNearestAthlete(ballTarget.x, ballTarget.z, options);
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

  update(dt, playerMoveVec, context) {
    const active = this.getActiveAthlete();
    const lookPoint = context.ballPos
      ? { x: context.ballPos.x, z: context.ballPos.z }
      : { x: 0, z: 0 };

    active.updateByPlayerInput(playerMoveVec, dt, lookPoint);

    for (const athlete of this.athleteList) {
      if (athlete === active) continue;

      // 速球サーブ飛来中は、レシーブが上がるまで非操作キャラを移動・押し出しともに停止してその場待機
      if (context.holdNonActive) {
        athlete.updateTowardsTarget(
          athlete.position.x,
          athlete.position.z,
          dt,
          0.2,
          lookPoint
        );
        continue;
      }

      const aiGoal = this._computeFormationTarget(athlete, context);
      this._applyTeammateSeparation(athlete, aiGoal);

      const speedScale = context.phase === 'to_feeder' && athlete.role === 'killer' ? 0.9 : 0.8;
      athlete.updateTowardsTarget(aiGoal.x, aiGoal.z, dt, speedScale, lookPoint);
    }

    this._syncActiveMarker(dt);
  }

  /**
   * 役割とタッチ数に応じた陣形AI目標座標（右アタッカー・左トサー準拠）
   */
  _computeFormationTarget(athlete, context) {
    const s = this.sign;
    const bx = context.ballTarget ? context.ballTarget.x : context.ballPos ? context.ballPos.x : 0;
    const bz = context.ballTarget ? context.ballTarget.z : context.ballPos ? context.ballPos.z : s * 2.5;
    const role = athlete.role;

    // サーブ待機・トス中は白いクォーターサークル等のサーブ陣形を維持
    if (context.phase === 'serve_hold' && context.serveFormation?.[role]) {
      return {
        x: context.serveFormation[role].x,
        z: context.serveFormation[role].z,
      };
    }

    if (context.phase === 'attack_flight') {
      if (role === 'tekong') {
        // アタックレシーブ待機時はコート右後ろに配置
        return {
          x: s * 1.45,
          z: s * 4.75,
        };
      }
      if (role === 'feeder') {
        // トサーは前進せず定位置へ戻る
        return {
          x: athlete.homePosition.x,
          z: athlete.homePosition.z,
        };
      }
      return {
        x: athlete.homePosition.x,
        z: athlete.homePosition.z,
      };
    }

    if (context.phase === 'incoming') {
      if (role === 'feeder') {
        // アタックレシーブ時に前進させず定位置を維持
        return {
          x: athlete.homePosition.x,
          z: athlete.homePosition.z,
        };
      }
      if (role === 'killer') {
        // 右前助走待機位置をキープ
        return {
          x: s * 1.72,
          z: s * 2.55,
        };
      }
      // サーバーはコート右後ろ基準でカバー
      return {
        x: s * THREE.MathUtils.clamp(1.45 + (bx * s - 1.45) * 0.25, 0.55, 2.35),
        z: s * THREE.MathUtils.clamp(4.75 + (bz * s - 4.0) * 0.12, 4.15, 5.45),
      };
    }

    if (context.phase === 'to_feeder') {
      if (role === 'killer') {
        // 右前ネット際へ飛び込みやすい攻撃助走位置
        return {
          x: s * 1.45,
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

    if (context.phase === 'to_killer') {
      const tx = context.tossTarget ? context.tossTarget.x : 0;
      if (role === 'feeder') {
        const coverSide = tx >= 0 ? -1.55 : 1.45;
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
        const pushZ = (dz / d) * push;
        // トサーは味方との重なり回避でネット方向へ押し出されないようにする
        if (athlete.role !== 'feeder' || pushZ * this.sign >= 0) {
          goal.z += pushZ;
        }
      }
    }
  }

  _syncActiveMarker(dt) {
    this._markerElapsed += dt;
    const active = this.getActiveAthlete();

    this.markerGroup.position.set(active.position.x, 0.024, active.position.z);
    this.notchGroup.rotation.y = this._markerElapsed * 1.9;

    const breathe = 1.0 + Math.sin(this._markerElapsed * 5.0) * 0.035;
    this.markerRing.scale.set(breathe, breathe, 1);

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
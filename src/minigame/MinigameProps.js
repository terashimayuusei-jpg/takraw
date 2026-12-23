import * as THREE from 'three';
import { COURT, NET, PHYSICS } from '../config.js';
import { STRIKEOUT_CELLS, getStrikeoutCellRect } from './minigameConfig.js';

export class MinigameProps {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'MinigamePropsRoot';
    this.scene.add(this.root);

    this.activeType = null;
    this._time = 0;

    // ① ストラックアウト用
    this.strikeoutGroup = null;
    this.tossMachine = null;
    this.tossMachinePos = new THREE.Vector3(0, 0, 3.65); // ネットから遠ざけた設置位置
    this.tossHead = null;
    this.tossBarrelPivot = null;
    this.tossMuzzle = null;
    this.tossLampMat = null;
    this.tossTube = null;
    this.tossRollers = [];
    this.tossFeedBalls = [];
    this.tossFeedAnim = 0;
    this.tossCurrentYaw = 0;
    this.tossTargetYaw = 0;
    this.tossCurrentPitch = 0.48;
    this.tossTargetPitch = 0.48;
    this.tossWarning = false;
    this.tossRecoil = 0;
    this.gridPanels = new Map();
    this.activeTargetId = null;
    this.feverTimer = 0;

    // 豪華クリア演出＆バウンド球プール
    this.shockRings = [];
    this.tileBursts = [];
    this.bounceBalls = [];

    // 審判台＆審判（吹き出しアンカー）
    this.refereeGroup = null;
    this.refereeHeadAnchor = null;
    this.refereeRightArm = null;
    this.refereeCallAnim = 0;
    this.refereeHasSkill = false;

    // ② 連続サーブレシーブ用
    this.racketGroup = null;
    this.racketPivot = null;
    this.racketFrameMat = null;
    this.racketStringMat = null;
    this.racketHeatLevel = 0; // 0:常温, 1:橙熱, 2:赤熱, 3:白熱
    this.racketSwing = { active: false, elapsed: 0, duration: 0.45, isFeint: false };
    this.heatSparks = [];
    this.ballFireParticles = [];
    this.serverLadder = null;
    this.serverPlatformHeight = 0;
    this.serverPlatformTargetHeight = 0;
    this.serverTossBall = null;
    this.serverTossAnim = { active: false, elapsed: 0, duration: 0.55, startPos: new THREE.Vector3(), peakOffset: 1.05 };

    // ③ ターゲット・トス用
    this.tossRailGroup = null;
    this.dummyMeshes = [];
  }

  clear() {
    this._disposeChildren(this.root);
    this.activeType = null;
    this.strikeoutGroup = null;
    this.tossMachine = null;
    this.tossHead = null;
    this.tossBarrelPivot = null;
    this.tossMuzzle = null;
    this.tossLampMat = null;
    this.tossTube = null;
    this.tossRollers = [];
    this.tossFeedBalls = [];
    this.tossFeedAnim = 0;
    this.tossCurrentYaw = 0;
    this.tossTargetYaw = 0;
    this.tossCurrentPitch = 0.48;
    this.tossTargetPitch = 0.48;
    this.tossWarning = false;
    this.gridPanels.clear();
    this.activeTargetId = null;
    this.feverTimer = 0;
    this.shockRings = [];
    this.tileBursts = [];
    this.bounceBalls = [];
    this.refereeGroup = null;
    this.refereeHeadAnchor = null;
    this.refereeRightArm = null;
    this.refereeCallAnim = 0;
    this.refereeHasSkill = false;

    this.racketGroup = null;
    this.racketPivot = null;
    this.racketFrameMat = null;
    this.racketStringMat = null;
    this.heatSparks = [];
    this.ballFireParticles = [];
    this.serverPlatform = null;
    this.serverPlatformTop = null;
    this.serverPlatformHeight = 0;
    this.serverPlatformTargetHeight = 0;
    this.serverTossBall = null;
    this.serverTossAnim.active = false;

    this.tossRailGroup = null;
    this.dummyMeshes = [];
  }

  _disposeChildren(group) {
    const disposedGeos = new Set();
    const disposedMats = new Set();
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          });
        }
      });
    }
  }
  /* ========================================================================
   * ① アタック・ストラックアウト用ギミック（自動トスマシーン + 3×2パネル）
   * ======================================================================== */

  setupAttackStrikeout() {
    this.clear();
    this.activeType = 'attack_strikeout';
    this.strikeoutGroup = new THREE.Group();

    // --- 1. 黒基調・リアル自動トスマシーン (x: 0, z: 3.65) ---
    const machine = new THREE.Group();
    machine.position.copy(this.tossMachinePos);

    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x0d1015,
      roughness: 0.44,
      metalness: 0.62,
    });
    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x1b212b,
      roughness: 0.32,
      metalness: 0.82,
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x060709,
      roughness: 0.88,
      metalness: 0.08,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x525d6d,
      roughness: 0.28,
      metalness: 0.88,
    });
    const accentCyanMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });

    // ベースプレート＆キャスター4輪
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.62), blackMat);
    chassis.position.y = 0.09;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    machine.add(chassis);

    const wheelGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.036, 12);
    for (const wx of [-0.27, 0.27]) {
      for (const wz of [-0.24, 0.24]) {
        const wheel = new THREE.Mesh(wheelGeo, rubberMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.052, wz);
        wheel.castShadow = true;
        machine.add(wheel);

        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 10), steelMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(wx, 0.052, wz);
        machine.add(hub);
      }
    }

    // 支柱タワー＆斜め補強ステー
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.62, 16), gunmetalMat);
    column.position.y = 0.42;
    column.castShadow = true;
    machine.add(column);

    for (const sx of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.05), blackMat);
      strut.position.set(sx * 0.18, 0.34, 0.06);
      strut.rotation.z = sx * 0.34;
      strut.castShadow = true;
      machine.add(strut);
    }

    // 背面制御パネルボックス
    const ctrlBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), blackMat);
    ctrlBox.position.set(0, 0.42, 0.18);
    machine.add(ctrlBox);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.09),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
    );
    screen.position.set(0, 0.44, 0.242);
    machine.add(screen);

    // 予告LEDカラーリング（支柱上部）
    this.tossLampMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 10, 24), this.tossLampMat);
    ledRing.rotation.x = Math.PI / 2;
    ledRing.position.y = 0.74;
    machine.add(ledRing);

    // --- 旋回ヘッド（Y軸ヨー） ---
    const head = new THREE.Group();
    head.position.set(0, 0.80, 0);
    machine.add(head);
    this.tossHead = head;

    const yokeBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.32), blackMat);
    yokeBase.castShadow = true;
    head.add(yokeBase);

    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.18), gunmetalMat);
      arm.position.set(sx * 0.21, 0.15, 0);
      arm.castShadow = true;
      head.add(arm);
    }

    // --- 俯仰バレルユニット（X軸ピッチ：正で上向き・ローカル-Z前方） ---
    const barrelPivot = new THREE.Group();
    barrelPivot.position.set(0, 0.24, 0);
    head.add(barrelPivot);
    this.tossBarrelPivot = barrelPivot;

    const tubeGroup = new THREE.Group();
    barrelPivot.add(tubeGroup);
    this.tossTube = tubeGroup;

    // 筐体シュラウド
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.42), blackMat);
    housing.position.set(0, 0, -0.04);
    housing.castShadow = true;
    tubeGroup.add(housing);

    // 冷却フィン／スリット
    for (let i = 0; i < 4; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.28), gunmetalMat);
      fin.position.set(0, -0.075 + i * 0.05, -0.03);
      tubeGroup.add(fin);
    }

    // 2輪フライホイール（実際の球出しマシン構造）
    this.tossRollers = [];
    const rollerGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.055, 16);
    for (const ry of [-0.095, 0.095]) {
      const roller = new THREE.Mesh(rollerGeo, rubberMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(0, ry, -0.22);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.06, 12), accentCyanMat);
      roller.add(rim);
      tubeGroup.add(roller);
      this.tossRollers.push(roller);
    }

    // 発射ノズル筒（-Z向き）
    const nozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.135, 0.30, 18, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x101319,
        roughness: 0.35,
        metalness: 0.85,
        side: THREE.DoubleSide,
      })
    );
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(0, 0, -0.34);
    nozzle.castShadow = true;
    tubeGroup.add(nozzle);

    // 銃口LEDトリム
    const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.01, 8, 22), this.tossLampMat);
    muzzleRing.position.set(0, 0, -0.49);
    tubeGroup.add(muzzleRing);

    // ボール生成ワールド座標マーカー
    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 0, -0.50);
    tubeGroup.add(muzzle);
    this.tossMuzzle = muzzle;

    // 装填口ホッパー（上部漏斗）
    const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.095, 0.14, 14, 1, true), gunmetalMat);
    hopper.position.set(0, 0.18, 0.06);
    tubeGroup.add(hopper);

    // --- 後方ボール装填レーン（本体ベースに固定、傾斜ツインレール＋球5個） ---
    const laneBackZ = 1.24;
    const laneFrontZ = 0.22;
    const laneBackY = 1.28;
    const laneFrontY = 0.96;
    const laneDx = laneBackZ - laneFrontZ;
    const laneDy = laneBackY - laneFrontY;
    const laneLen = Math.hypot(laneDx, laneDy);
    const lanePitch = Math.atan2(laneDy, laneDx);

    const railGroup = new THREE.Group();
    railGroup.position.set(0, (laneBackY + laneFrontY) * 0.5, (laneBackZ + laneFrontZ) * 0.5);
    railGroup.rotation.x = lanePitch;
    machine.add(railGroup);

    const railGeo = new THREE.BoxGeometry(0.024, 0.026, laneLen + 0.08);
    for (const rx of [-0.072, 0.072]) {
      const lowerRail = new THREE.Mesh(railGeo, steelMat);
      lowerRail.position.set(rx, -0.055, 0);
      lowerRail.castShadow = true;
      railGroup.add(lowerRail);

      const guardRail = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, laneLen + 0.08), blackMat);
      guardRail.position.set(rx * 1.32, 0.035, 0);
      railGroup.add(guardRail);
    }

    // レーン横クロスバー＆終端ストッパー
    for (let i = -2; i <= 2; i++) {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.026), blackMat);
      cross.position.set(0, -0.068, i * (laneLen * 0.22));
      railGroup.add(cross);
    }
    const endCap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.03), gunmetalMat);
    endCap.position.set(0, 0, laneLen * 0.5 + 0.04);
    railGroup.add(endCap);

    // レーンを支える黒スチール脚
    for (const sx of [-0.095, 0.095]) {
      const rearLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, laneBackY - 0.04, 10), blackMat);
      rearLeg.position.set(sx, (laneBackY - 0.04) * 0.5, laneBackZ - 0.06);
      rearLeg.castShadow = true;
      machine.add(rearLeg);

      const midLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 1.06, 10), blackMat);
      midLeg.position.set(sx, 0.53, 0.72);
      midLeg.castShadow = true;
      machine.add(midLeg);
    }

    // レーン上に装填されたセパタクロー球（5個）
    this.tossFeedBalls = [];
    const ballGeo = new THREE.SphereGeometry(0.072, 14, 12);
    const rattanMat = new THREE.MeshStandardMaterial({
      color: 0xd4a455,
      roughness: 0.62,
      metalness: 0.06,
    });
    const weaveMat = new THREE.MeshBasicMaterial({
      color: 0x5c3a14,
      wireframe: true,
      transparent: true,
      opacity: 0.38,
    });
    const ballCount = 5;
    for (let i = 0; i < ballCount; i++) {
      const bWrap = new THREE.Group();
      const core = new THREE.Mesh(ballGeo, rattanMat);
      core.castShadow = true;
      const weave = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 8), weaveMat);
      bWrap.add(core, weave);
      railGroup.add(bWrap);

      const baseZ = -laneLen * 0.42 + i * ((laneLen * 0.84) / (ballCount - 1));
      bWrap.position.set(0, 0.028, baseZ);
      this.tossFeedBalls.push({ mesh: bWrap, baseZ, index: i, count: ballCount });
    }

    this.tossMachine = machine;
    this.strikeoutGroup.add(machine);

    // --- 2. 相手コート 3×2 カラフル発光タイル（厚み＋ネオン枠＋光の柱） ---
    const pad = 0.08;
    for (const cell of STRIKEOUT_CELLS) {
      const rect = getStrikeoutCellRect(cell);
      const w = rect.width - pad * 2;
      const d = rect.depth - pad * 2;

      const panelGroup = new THREE.Group();
      panelGroup.position.set(rect.centerX, 0.04, rect.centerZ);

      const fillMat = new THREE.MeshStandardMaterial({
        color: cell.color,
        emissive: cell.color,
        emissiveIntensity: 0.16,
        transparent: true,
        opacity: 0.28,
        roughness: 0.28,
        metalness: 0.18,
      });
      const plane = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), fillMat);
      plane.receiveShadow = true;
      panelGroup.add(plane);

      // WebGLで1pxにならない太いネオン枠（4辺メッシュ）
      const frameMat = new THREE.MeshStandardMaterial({
        color: cell.color,
        emissive: cell.color,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.72,
        roughness: 0.22,
      });
      const thick = 0.075;
      const hFrame = new THREE.BoxGeometry(w + thick, 0.075, thick);
      const vFrame = new THREE.BoxGeometry(thick, 0.075, d + thick);
      for (const sz of [-1, 1]) {
        const bar = new THREE.Mesh(hFrame, frameMat);
        bar.position.set(0, 0.01, sz * (d * 0.5));
        panelGroup.add(bar);
      }
      for (const sx of [-1, 1]) {
        const bar = new THREE.Mesh(vFrame, frameMat);
        bar.position.set(sx * (w * 0.5), 0.01, 0);
        panelGroup.add(bar);
      }

      // クリア時に空へ伸びる垂直ライトピラー
      const pillarMat = new THREE.MeshBasicMaterial({
        color: cell.color,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(Math.min(w, d) * 0.36, Math.min(w, d) * 0.44, 1.0, 20, 1, true),
        pillarMat
      );
      pillar.position.y = 0.5;
      pillar.visible = false;
      panelGroup.add(pillar);

      this.strikeoutGroup.add(panelGroup);
      this.gridPanels.set(cell.id, {
        cell,
        rect,
        group: panelGroup,
        plane,
        fillMat,
        borderMat: frameMat,
        pillar,
        pillarMat,
        pillarAnim: 0,
        pillarHeight: 3.5,
        hitAnim: 0,
        hitPeakY: 0.75,
        hitSpin: 0,
        rippleAnim: 0,
        rippleStrength: 0,
      });
    }

    // --- 3. 衝撃波リングプール（12個） ---
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 28), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      this.strikeoutGroup.add(mesh);
      this.shockRings.push({ mesh, mat, active: false, age: 0, life: 0.55, delay: 0, maxScale: 4.0 });
    }

    // --- 4. クリア時の紙吹雪／スパーク粒子プール（120個） ---
    const burstGeo = new THREE.BoxGeometry(0.11, 0.045, 0.11);
    for (let i = 0; i < 120; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(burstGeo, mat);
      mesh.visible = false;
      this.strikeoutGroup.add(mesh);
      this.tileBursts.push({
        mesh,
        mat,
        active: false,
        age: 0,
        life: 0.9,
        vel: new THREE.Vector3(),
        spin: new THREE.Vector3(),
      });
    }

    // --- 5. バウンド継続用ボールプール（6個） ---
    const bounceGeo = new THREE.SphereGeometry(PHYSICS.BALL_RADIUS, 16, 14);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe6b85c,
        emissive: 0x3b2300,
        emissiveIntensity: 0.25,
        roughness: 0.48,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(bounceGeo, mat);
      mesh.castShadow = true;
      const netOverlay = new THREE.Mesh(
        new THREE.SphereGeometry(PHYSICS.BALL_RADIUS * 1.03, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0x5b3612, wireframe: true, transparent: true, opacity: 0.45 })
      );
      mesh.add(netOverlay);
      mesh.visible = false;
      this.strikeoutGroup.add(mesh);
      this.bounceBalls.push({
        mesh,
        mat,
        active: false,
        age: 0,
        maxAge: 2.8,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        onFloorBounce: null,
      });
    }

    // --- 6. コート横の審判台＆審判（吹き出し発生源） ---
    this._buildRefereeStand();

    this.root.add(this.strikeoutGroup);
  }

  _buildRefereeStand() {
    const group = new THREE.Group();
    group.position.set(-(COURT.HALF_WIDTH + 0.85), 0, 0.0);
    group.rotation.y = Math.PI / 2; // コート中央(+X)向き

    const standMat = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.48, metalness: 0.72 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.8 });

    // 4本脚＆ステージ天板
    for (const lx of [-0.36, 0.36]) {
      for (const lz of [-0.32, 0.32]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.05, 8), standMat);
        leg.position.set(lx, 0.525, lz);
        leg.castShadow = true;
        group.add(leg);
      }
    }
    const platform = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.76), standMat);
    platform.position.y = 1.05;
    platform.castShadow = true;
    platform.receiveShadow = true;
    group.add(platform);

    // 前方手すり
    for (const rx of [-0.4, 0.4]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.92, 8), railMat);
      post.position.set(rx, 1.51, 0.34);
      group.add(post);
    }
    const frontBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.82, 8), railMat);
    frontBar.rotation.z = Math.PI / 2;
    frontBar.position.set(0, 1.95, 0.34);
    group.add(frontBar);

    // 審判本体
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca57c, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });

    for (const lx of [-0.1, 0.1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.78, 10), pantsMat);
      leg.position.set(lx, 1.47, 0);
      leg.castShadow = true;
      group.add(leg);
    }
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.2), shirtMat);
    torso.position.y = 2.08;
    torso.castShadow = true;
    group.add(torso);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.22), collarMat);
    collar.position.y = 2.34;
    group.add(collar);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), skinMat);
    head.position.y = 2.52;
    head.castShadow = true;
    group.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.142, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 2.54, -0.01);
    group.add(hair);

    // 左腕（下げ）
    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.48, 8), shirtMat);
    leftArm.position.set(-0.24, 2.06, 0);
    leftArm.rotation.z = 0.12;
    group.add(leftArm);

    // 右腕（技指定コール時に挙上）
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.22, 2.28, 0);
    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.48, 8), shirtMat);
    rightArm.position.set(0.02, -0.22, 0);
    rightArmPivot.add(rightArm);
    group.add(rightArmPivot);
    this.refereeRightArm = rightArmPivot;

    // 吹き出しワールドアンカー（頭上）
    const anchor = new THREE.Object3D();
    anchor.position.set(0, 2.86, 0);
    group.add(anchor);
    this.refereeHeadAnchor = anchor;

    this.refereeGroup = group;
    this.strikeoutGroup.add(group);
  }

  getRefereeHeadPosition() {
    if (!this.refereeHeadAnchor) return null;
    this.root.updateMatrixWorld(true);
    const out = new THREE.Vector3();
    this.refereeHeadAnchor.getWorldPosition(out);
    return { x: out.x, y: out.y, z: out.z };
  }

  setRefereeCall(skill) {
    this.refereeHasSkill = skill === 'scissors' || skill === 'rolling';
    if (this.refereeHasSkill) {
      this.refereeCallAnim = 1.0;
    }
  }

  setTossMachineAim(targetX = 0, targetZ = 1.0, heightRatio = 0.7) {
    const dx = targetX - this.tossMachinePos.x;
    const dz = targetZ - this.tossMachinePos.z;
    // バレルローカル前方は -Z なので Y軸回転角は atan2(-dx, -dz)
    this.tossTargetYaw = THREE.MathUtils.clamp(Math.atan2(-dx, -dz), -0.82, 0.82);
    this.tossTargetPitch = THREE.MathUtils.clamp(0.40 + heightRatio * 0.46, 0.34, 0.92);
  }

  getTossMuzzlePosition() {
    if (!this.tossMuzzle) {
      return { x: this.tossMachinePos.x, y: 1.12, z: this.tossMachinePos.z - 0.50 };
    }
    this.root.updateMatrixWorld(true);
    const out = new THREE.Vector3();
    this.tossMuzzle.getWorldPosition(out);
    return { x: out.x, y: out.y, z: out.z };
  }

  setTossMachineWarning(isWarning) {
    this.tossWarning = Boolean(isWarning);
    if (!this.tossLampMat) return;
    if (isWarning) {
      this.tossLampMat.color.setHex(0xef4444);
      this.tossLampMat.emissive.setHex(0xff2222);
      this.tossLampMat.emissiveIntensity = 3.0;
    } else {
      this.tossLampMat.color.setHex(0x22c55e);
      this.tossLampMat.emissive.setHex(0x16a34a);
      this.tossLampMat.emissiveIntensity = 0.9;
    }
  }

  triggerTossMachineFire() {
    // 発射時は向きをスナップせず、反動とボール装填送りのみ発動
    this.tossRecoil = 1.0;
    this.tossFeedAnim = 1.0;
    this.setTossMachineWarning(false);
  }

  setActiveStrikeoutTarget(cellId) {
    this.activeTargetId = cellId;
    for (const [id, item] of this.gridPanels.entries()) {
      const isTarget = id === cellId;
      item.fillMat.opacity = isTarget ? 0.56 : 0.14;
      item.fillMat.emissiveIntensity = isTarget ? 1.2 : 0.08;
      item.borderMat.opacity = isTarget ? 1.0 : 0.35;
      item.borderMat.emissiveIntensity = isTarget ? 1.6 : 0.25;
      if (!isTarget && item.hitAnim <= 0) {
        item.group.position.y = 0.04;
        item.group.rotation.set(0, 0, 0);
        item.group.scale.set(1, 1, 1);
      }
    }
  }

  triggerPanelHit(cellId, scoreAfterHit = 1) {
    const item = this.gridPanels.get(cellId);
    if (!item) return;

    // 回数を重ねるごとに4段階で豪華に
    const tier = scoreAfterHit >= 20 ? 4 : scoreAfterHit >= 10 ? 3 : scoreAfterHit >= 5 ? 2 : 1;
    const hitPeakY = [0.68, 0.92, 1.22, 1.52][tier - 1];
    const hitSpin = [0, 0.3, 1.0, 2.0][tier - 1];
    const ringCount = tier;
    const burstCount = [16, 28, 42, 60][tier - 1];
    const pillarHeight = [0, 3.4, 5.8, 8.2][tier - 1];
    const ripplePower = [0, 0.22, 0.42, 0.65][tier - 1];

    item.hitAnim = 1.0;
    item.hitPeakY = hitPeakY;
    item.hitSpin = hitSpin;

    if (pillarHeight > 0) {
      item.pillarAnim = 1.0;
      item.pillarHeight = pillarHeight;
      item.pillar.visible = true;
      item.pillarMat.color.setHex(tier >= 4 ? 0xfef08a : item.cell.color);
    }

    if (tier >= 4) {
      this.feverTimer = 1.4;
    }

    // 周囲タイルへの波紋ウェーブ
    if (ripplePower > 0) {
      for (const [id, other] of this.gridPanels.entries()) {
        if (id === cellId) continue;
        const dist = Math.hypot(other.rect.centerX - item.rect.centerX, other.rect.centerZ - item.rect.centerZ);
        other.rippleAnim = 1.0;
        other.rippleStrength = ripplePower * Math.max(0.35, 1 - dist * 0.14);
      }
    }

    // 衝撃波リング
    const cx = item.rect.centerX;
    const cz = item.rect.centerZ;
    let spawnedRings = 0;
    for (const r of this.shockRings) {
      if (r.active) continue;
      r.active = true;
      r.age = 0;
      r.delay = spawnedRings * 0.085;
      r.life = 0.48 + spawnedRings * 0.1;
      r.maxScale = 2.6 + spawnedRings * 1.15 + tier * 0.55;
      r.mesh.position.set(cx, 0.09 + spawnedRings * 0.02, cz);
      r.mesh.scale.setScalar(0.3);
      r.mat.color.setHex(spawnedRings % 2 === 1 || tier >= 4 ? 0xfef08a : item.cell.color);
      r.mesh.visible = true;
      spawnedRings++;
      if (spawnedRings >= ringCount) break;
    }

    // 粒子バースト
    const palette = [item.cell.color, 0xffffff, 0xfef08a, 0x38bdf8, 0xf43f5e, 0xc6f91f];
    let spawnedBurst = 0;
    for (const p of this.tileBursts) {
      if (p.active) continue;
      const angle = Math.random() * Math.PI * 2;
      const spd = (1.6 + Math.random() * 3.8) * (0.85 + tier * 0.18);
      p.active = true;
      p.age = 0;
      p.life = 0.65 + Math.random() * 0.45;
      p.mesh.position.set(
        cx + (Math.random() - 0.5) * item.rect.width * 0.6,
        0.18,
        cz + (Math.random() - 0.5) * item.rect.depth * 0.6
      );
      p.vel.set(Math.cos(angle) * spd, (4.2 + Math.random() * 4.5) * (0.85 + tier * 0.16), Math.sin(angle) * spd);
      p.spin.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
      p.mat.color.setHex(tier >= 3 ? palette[Math.floor(Math.random() * palette.length)] : item.cell.color);
      p.mesh.scale.setScalar(0.8 + tier * 0.22);
      p.mesh.visible = true;
      spawnedBurst++;
      if (spawnedBurst >= burstCount) break;
    }
  }

  spawnBounceBall(pos, vel, { onFloorBounce = null } = {}) {
    const slot = this.bounceBalls.find((b) => !b.active) || this.bounceBalls[0];
    if (!slot) return;
    slot.active = true;
    slot.age = 0;
    slot.pos.set(pos.x, Math.max(PHYSICS.BALL_RADIUS, pos.y), pos.z);
    slot.vel.set(vel.x, vel.y, vel.z);
    slot.mat.opacity = 1.0;
    slot.onFloorBounce = onFloorBounce;
    slot.mesh.position.copy(slot.pos);
    slot.mesh.visible = true;
  }

  /* ========================================================================
   * ② 連続サーブレシーブ用ギミック（3Dテニスラケット＆ヒート発光演出）
   * ======================================================================== */

  setupServeReceive() {
    this.clear();
    this.activeType = 'serve_receive';

    
    // --- 1. サーバー用・アルミ製Aフレーム脚立（10球目クリア後から床下より出現） ---
    this.serverLadder = this._buildServerLadder();
    this.serverPlatformHeight = 0;
    this.serverPlatformTargetHeight = 0;
    this.root.add(this.serverLadder.group);

    // --- 2. 3Dテニスラケット ---
    this.racketGroup = new THREE.Group();
    this.racketPivot = new THREE.Group();
    this.racketGroup.add(this.racketPivot);

    const gripMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 });
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.28, 10), gripMat);
    grip.position.y = 0.14;
    this.racketPivot.add(grip);

    this.racketFrameMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.3,
      metalness: 0.5,
    });
    const shaftL = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.22, 8), this.racketFrameMat);
    shaftL.position.set(-0.045, 0.36, 0);
    shaftL.rotation.z = 0.32;
    const shaftR = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.22, 8), this.racketFrameMat);
    shaftR.position.set(0.045, 0.36, 0);
    shaftR.rotation.z = -0.32;
    this.racketPivot.add(shaftL, shaftR);

    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 10, 24), this.racketFrameMat);
    hoop.position.y = 0.64;
    hoop.scale.set(0.84, 1.15, 0.7);
    this.racketPivot.add(hoop);

    this.racketStringMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x000000,
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      wireframe: true,
    });
    const strings = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14), this.racketStringMat);
    strings.position.y = 0.64;
    strings.scale.set(0.84, 1.15, 1);
    this.racketPivot.add(strings);

    // ラケット用の炎パーティクルプール（26個）
    const flameGeo = new THREE.DodecahedronGeometry(0.055, 0);
    for (let i = 0; i < 26; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xff6b00,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(flameGeo, mat);
      mesh.visible = false;
      this.racketPivot.add(mesh);
      const life = 0.28 + Math.random() * 0.28;
      this.heatSparks.push({
        mesh,
        mat,
        age: Math.random() * life,
        life,
        vel: new THREE.Vector3(),
      });
    }

    this.racketGroup.position.set(-0.38, 1.25, -COURT.SERVICE_CIRCLE_Z + 0.15);
    this.root.add(this.racketGroup);

    // --- 3. 左手で宙に放るトス用ボール ---
    const tossBallGroup = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(PHYSICS.BALL_RADIUS, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xe6b85c, roughness: 0.55 })
    );
    const weave = new THREE.Mesh(
      new THREE.SphereGeometry(PHYSICS.BALL_RADIUS * 1.03, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x5c3a14, wireframe: true, transparent: true, opacity: 0.45 })
    );
    tossBallGroup.add(core, weave);
    tossBallGroup.visible = false;
    this.root.add(tossBallGroup);
    this.serverTossBall = tossBallGroup;

    // --- 4. 飛来ボール用の炎パーティクルプール（30個） ---
    for (let i = 0; i < 30; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xff5500,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(flameGeo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      const life = 0.22 + Math.random() * 0.22;
      this.ballFireParticles.push({
        mesh,
        mat,
        active: false,
        age: life,
        life,
        vel: new THREE.Vector3(),
      });
    }

    this.setRacketHeat(0);
  }

  _buildServerLadder() {
    const group = new THREE.Group();
    group.position.set(0, 0, -COURT.SERVICE_CIRCLE_Z);
    group.visible = false;

    const alumMat = new THREE.MeshStandardMaterial({
      color: 0xdbe2ea,
      roughness: 0.34,
      metalness: 0.78,
    });
    const alumDarkMat = new THREE.MeshStandardMaterial({
      color: 0x8b97a8,
      roughness: 0.42,
      metalness: 0.72,
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.9,
      metalness: 0.06,
    });
    const cautionMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.45,
      metalness: 0.1,
    });
    const accentRedMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.4,
      metalness: 0.18,
    });

    const topHalfX = 0.25;
    const legHalfZ = 0.19;
    const spreadRatio = 0.28;

    // 1) 天板（アルミ枠＋黒ゴム滑り止めリブ＋サイドヒンジ＋注意ステッカー）
    const topDeck = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.042, 0.44), alumMat);
    plate.position.y = -0.021;
    plate.castShadow = true;
    plate.receiveShadow = true;
    topDeck.add(plate);

    // 滑り止めゴムライン5本
    const gripGeo = new THREE.BoxGeometry(0.48, 0.008, 0.034);
    for (let i = -2; i <= 2; i++) {
      const strip = new THREE.Mesh(gripGeo, rubberMat);
      strip.position.set(0, 0.002, i * 0.072);
      strip.receiveShadow = true;
      topDeck.add(strip);
    }

    // 前後のヒンジ金具＆赤い安全ラベル
    for (const sz of [-1, 1]) {
      const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.048, 0.028), alumDarkMat);
      hinge.position.set(0, -0.036, sz * (legHalfZ + 0.022));
      topDeck.add(hinge);
    }
    const label = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.006), accentRedMat);
    label.position.set(0.14, -0.021, 0.222);
    topDeck.add(label);
    const labelSub = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.024, 0.006), cautionMat);
    labelSub.position.set(-0.15, -0.021, 0.222);
    topDeck.add(labelSub);

    group.add(topDeck);

    // 2) アルミ角パイプ脚4本＋下端ゴムキャップ4個
    const legs = [];
    const feet = [];
    const legGeo = new THREE.BoxGeometry(0.034, 1.0, 0.042);
    const footGeo = new THREE.BoxGeometry(0.052, 0.034, 0.058);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(legGeo, alumMat);
        leg.castShadow = true;
        leg.receiveShadow = true;
        group.add(leg);
        legs.push({ mesh: leg, sx, sz });

        const foot = new THREE.Mesh(footGeo, rubberMat);
        foot.castShadow = true;
        group.add(foot);
        feet.push({ mesh: foot, sx, sz });
      }
    }

    // 3) 左右両側の踏み桟（高さに応じて下から順に露出する3段ステップ）
    const steps = [];
    const stepOffsets = [0.22, 0.44, 0.66];
    const stepGeo = new THREE.BoxGeometry(0.068, 0.022, legHalfZ * 2 + 0.04);
    const stepGripGeo = new THREE.BoxGeometry(0.036, 0.006, legHalfZ * 2);
    for (const sx of [-1, 1]) {
      for (const offsetY of stepOffsets) {
        const stepGroup = new THREE.Group();
        const bar = new THREE.Mesh(stepGeo, alumMat);
        bar.castShadow = true;
        bar.receiveShadow = true;
        const grip = new THREE.Mesh(stepGripGeo, rubberMat);
        grip.position.y = 0.012;
        stepGroup.add(bar, grip);
        stepGroup.visible = false;
        group.add(stepGroup);
        steps.push({ group: stepGroup, sx, offsetY });
      }
    }

    // 4) 前後の開き止め金具（スプレッダー）
    const braces = [];
    const braceGeo = new THREE.BoxGeometry(1.0, 0.022, 0.014);
    const rivetGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.022, 10);
    for (const sz of [-1, 1]) {
      const braceGroup = new THREE.Group();
      const bar = new THREE.Mesh(braceGeo, alumDarkMat);
      bar.castShadow = true;
      const rivet = new THREE.Mesh(rivetGeo, rubberMat);
      rivet.rotation.x = Math.PI / 2;
      braceGroup.add(bar, rivet);
      braceGroup.visible = false;
      group.add(braceGroup);
      braces.push({ group: braceGroup, bar, sz });
    }

    return {
      group,
      topDeck,
      legs,
      feet,
      steps,
      braces,
      topHalfX,
      legHalfZ,
      spreadRatio,
    };
  }

  _updateServerLadder(height) {
    const ld = this.serverLadder;
    if (!ld) return;

    const visible = height > 0.015;
    ld.group.visible = visible;
    if (!visible) return;

    ld.topDeck.position.y = height;

    const topY = Math.max(0.02, height - 0.028);
    const bottomY = 0.016;
    const dy = Math.max(0.01, topY - bottomY);

    // 4本脚をハの字に接地させる（パイプ太さを歪ませず長さ・角度だけ更新）
    for (const item of ld.legs) {
      const topX = item.sx * ld.topHalfX;
      const bottomX = item.sx * (ld.topHalfX + height * ld.spreadRatio);
      const dx = bottomX - topX;
      const len = Math.hypot(dx, dy);

      item.mesh.position.set(
        (topX + bottomX) * 0.5,
        (topY + bottomY) * 0.5,
        item.sz * ld.legHalfZ
      );
      item.mesh.scale.y = len;
      item.mesh.rotation.z = Math.atan2(dx, dy);
    }

    // 黒ゴム足キャップを床面へ固定
    for (const f of ld.feet) {
      const bottomX = f.sx * (ld.topHalfX + height * ld.spreadRatio);
      f.mesh.position.set(bottomX, 0.017, f.sz * ld.legHalfZ);
    }

    // 踏み桟（床から 0.06m 以上出ている段だけ表示）
    for (const st of ld.steps) {
      const stepY = height - st.offsetY;
      if (stepY < 0.06) {
        st.group.visible = false;
        continue;
      }
      st.group.visible = true;
      const stepX = st.sx * (ld.topHalfX + (height - stepY) * ld.spreadRatio);
      st.group.position.set(stepX, stepY, 0);
    }

    // 開き止め金具（高さ 0.26m 以上で展開）
    const showBrace = height >= 0.26;
    const braceY = height * 0.46;
    const spanX = 2 * (ld.topHalfX + (height - braceY) * ld.spreadRatio) - 0.02;
    for (const br of ld.braces) {
      br.group.visible = showBrace;
      if (!showBrace) continue;
      br.group.position.set(0, braceY, br.sz * (ld.legHalfZ + 0.024));
      br.bar.scale.x = Math.max(0.1, spanX);
    }
  }

  setServerPlatformTargetHeight(height) {
    this.serverPlatformTargetHeight = THREE.MathUtils.clamp(height, 0, 0.95);
  }

  getServerPlatformHeight() {
    return this.serverPlatformHeight;
  }

  triggerServerToss(serverPos, duration = 0.52) {
    if (!this.serverTossBall || !serverPos) return;
    // サーバー(+Z向き)の左手位置（+X側）から真上へ放る
    this.serverTossAnim = {
      active: true,
      elapsed: 0,
      duration,
      startPos: new THREE.Vector3(serverPos.x + 0.28, serverPos.y + 1.15, serverPos.z + 0.34),
      peakOffset: 1.05,
    };
    this.serverTossBall.position.copy(this.serverTossAnim.startPos);
    this.serverTossBall.visible = true;
  }

  hideServerTossBall() {
    this.serverTossAnim.active = false;
    if (this.serverTossBall) this.serverTossBall.visible = false;
  }

  setRacketHeat(level) {
    this.racketHeatLevel = level;
    if (!this.racketFrameMat || !this.racketStringMat) return;

    const presets = [
      { frame: 0x38bdf8, emissive: 0x000000, ei: 0.0, strEmissive: 0x000000, strEi: 0.0 }, // 0: 常温
      { frame: 0xf97316, emissive: 0xea580c, ei: 1.1, strEmissive: 0xfb923c, strEi: 0.6 },  // 1: 橙熱（炎小）
      { frame: 0xef4444, emissive: 0xdc2626, ei: 2.2, strEmissive: 0xf87171, strEi: 1.3 },  // 2: 赤熱（炎中）
      { frame: 0xfef9c3, emissive: 0xfef08a, ei: 3.4, strEmissive: 0xffffff, strEi: 2.2 },  // 3: 白熱（炎大）
    ];
    const p = presets[Math.max(0, Math.min(3, level))];
    this.racketFrameMat.color.setHex(p.frame);
    this.racketFrameMat.emissive.setHex(p.emissive);
    this.racketFrameMat.emissiveIntensity = p.ei;
    this.racketStringMat.emissive.setHex(p.strEmissive);
    this.racketStringMat.emissiveIntensity = p.strEi;
  }

  triggerRacketSwing({ isFeint = false, duration = 0.45 } = {}) {
    this.racketSwing = { active: true, elapsed: 0, duration, isFeint };
  }

  syncRacketToServer(serverPos) {
    if (!this.racketGroup || !serverPos) return;
    // 相手サーバー（+Z向き）の右手位置（-X側）に追従
    this.racketGroup.position.set(serverPos.x - 0.36, serverPos.y + 1.24, serverPos.z + 0.22);
  }

  updateBallFire(dt, ballPos, heatLevel) {
    const emit = Boolean(ballPos) && heatLevel >= 1;
    let spawnedThisFrame = 0;
    const maxSpawn = heatLevel >= 3 ? 4 : heatLevel >= 2 ? 3 : 1;

    for (const p of this.ballFireParticles) {
      if (!p.active) {
        if (emit && spawnedThisFrame < maxSpawn) {
          p.active = true;
          p.age = 0;
          p.life = 0.18 + Math.random() * 0.22;
          p.mesh.position.set(
            ballPos.x + (Math.random() - 0.5) * 0.14,
            ballPos.y + (Math.random() - 0.5) * 0.14,
            ballPos.z + (Math.random() - 0.5) * 0.14
          );
          p.vel.set(
            (Math.random() - 0.5) * 0.9,
            0.8 + Math.random() * 1.4,
            (Math.random() - 0.5) * 0.9
          );
          const colorPool =
            heatLevel >= 3
              ? [0xffffff, 0xfef08a, 0xf97316]
              : heatLevel >= 2
                ? [0xfef08a, 0xf97316, 0xef4444]
                : [0xfb923c, 0xf97316];
          p.mat.color.setHex(colorPool[Math.floor(Math.random() * colorPool.length)]);
          p.mesh.visible = true;
          spawnedThisFrame++;
        }
        continue;
      }

      p.age += dt;
      const t = p.age / p.life;
      if (t >= 1) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.mesh.position.addScaledVector(p.vel, dt);
      const scale = (1 - t * 0.75) * (0.7 + heatLevel * 0.35);
      p.mesh.scale.setScalar(scale);
      p.mat.opacity = (1 - t) * 0.92;
    }
  }

  /* ========================================================================
   * ③ ターゲット・トス用ギミック（スライド用レーン＆木製ブロック人形）
   * ======================================================================== */

  setupTargetToss() {
    this.clear();
    this.activeType = 'target_toss';
    this.tossRailGroup = new THREE.Group();

    const railWidth = COURT.HALF_WIDTH * 2 - 0.1;
    const railZ = -0.55;

    // 金属スライドレーン本体
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.72,
    });
    const grooveMat = new THREE.MeshStandardMaterial({
      color: 0x38d9a9,
      emissive: 0x10b981,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });

    const railBase = new THREE.Mesh(new THREE.BoxGeometry(railWidth, 0.08, 0.34), railMat);
    railBase.position.set(0, 0.04, railZ);
    railBase.receiveShadow = true;
    this.tossRailGroup.add(railBase);

    const railSlot = new THREE.Mesh(new THREE.BoxGeometry(railWidth - 0.2, 0.09, 0.08), grooveMat);
    railSlot.position.set(0, 0.045, railZ);
    this.tossRailGroup.add(railSlot);

    // 両端ストッパー
    const stopMat = new THREE.MeshStandardMaterial({ color: 0xe8b931, roughness: 0.4 });
    for (const sx of [-1, 1]) {
      const stop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.38), stopMat);
      stop.position.set(sx * (railWidth * 0.5), 0.1, railZ);
      this.tossRailGroup.add(stop);
    }

    // ブロック人形（最大3体プール）
    for (let i = 0; i < 3; i++) {
      const dummy = this._createBlockDummyMesh();
      dummy.group.visible = false;
      this.tossRailGroup.add(dummy.group);
      this.dummyMeshes.push(dummy);
    }

    this.root.add(this.tossRailGroup);
  }

  _createBlockDummyMesh() {
    const group = new THREE.Group();
    const blackBodyMat = new THREE.MeshStandardMaterial({
      color: 0x111318,
      roughness: 0.46,
      metalness: 0.24,
    });
    const jointMat = new THREE.MeshStandardMaterial({
      color: 0x07090d,
      roughness: 0.38,
      metalness: 0.52,
    });
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e26,
      emissive: 0xef4444,
      emissiveIntensity: 0.0,
      roughness: 0.38,
      metalness: 0.3,
    });
    const cartMat = new THREE.MeshStandardMaterial({
      color: 0x090b10,
      roughness: 0.35,
      metalness: 0.65,
    });

    // スライド台車
    const cart = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.42), cartMat);
    cart.position.y = 0.12;
    cart.castShadow = true;
    group.add(cart);

    // 支柱＆人形本体（後ろに倒れた状態から立ち上がるピボット）
    const bodyGroup = new THREE.Group();
    bodyGroup.position.y = 0.19;
    bodyGroup.rotation.x = -Math.PI * 0.5;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.85, 10), jointMat);
    pole.position.y = 0.42;
    bodyGroup.add(pole);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.24), blackBodyMat);
    torso.position.y = 1.12;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // 胸プレート（通常は黒、ブロック成功時に赤くフラッシュ）
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.26), padMat);
    chestPlate.position.y = 1.16;
    bodyGroup.add(chestPlate);

    // 頭部
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), blackBodyMat);
    head.position.y = 1.66;
    head.castShadow = true;
    bodyGroup.add(head);

    // 両腕（ブロック用のバンザイ壁）
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.68, 10), blackBodyMat);
      arm.position.set(sx * 0.29, 1.72, 0);
      arm.rotation.z = sx * -0.1;
      arm.castShadow = true;
      bodyGroup.add(arm);
    }

    // 上部ブロックシールド（黒系半透明）
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
    });
    const shield = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.92), shieldMat);
    shield.position.set(0, NET.HEIGHT + 0.42, 0.16);
    bodyGroup.add(shield);

    group.add(bodyGroup);
    return {
      group,
      bodyGroup,
      padMat,
      flashTimer: 0,
      isActive: false,
      standProgress: 0,
      targetBodyY: 0.19,
    };
  }

  syncBlockDummies(dummies) {
    for (let i = 0; i < this.dummyMeshes.length; i++) {
      const dm = this.dummyMeshes[i];
      const data = dummies[i];
      if (!data) {
        dm.isActive = false;
        continue;
      }
      if (!dm.isActive) {
        // 新規増員時は後ろに倒れた状態から立ち上げる
        dm.isActive = true;
        dm.standProgress = 0;
        dm.group.visible = true;
      }
      dm.group.position.set(data.x, 0, data.z);
      dm.targetBodyY = 0.19 + (data.jumpElevation || 0) * 0.45;
    }
  }

  triggerDummyBlockFlash(index) {
    const dm = this.dummyMeshes[index];
    if (dm) dm.flashTimer = 0.45;
  }

  /* ========================================================================
   * 毎フレーム視覚アニメーション更新
   * ======================================================================== */

  update(dt) {
    this._time += dt;

    // ① ストラックアウト演出
    if (this.activeType === 'attack_strikeout') {
      // 次の発射方向へシームレスに旋回＆仰角追従
      const aimT = 1 - Math.exp(-10.5 * dt);
      this.tossCurrentYaw = THREE.MathUtils.lerp(this.tossCurrentYaw, this.tossTargetYaw, aimT);
      this.tossCurrentPitch = THREE.MathUtils.lerp(this.tossCurrentPitch, this.tossTargetPitch, aimT);
      if (this.tossHead) this.tossHead.rotation.y = this.tossCurrentYaw;
      if (this.tossBarrelPivot) this.tossBarrelPivot.rotation.x = this.tossCurrentPitch;

      // 反動（バレルが後ろ +Z へ一瞬下がって戻る）
      if (this.tossRecoil > 0 && this.tossTube) {
        this.tossRecoil = Math.max(0, this.tossRecoil - dt * 5.2);
        this.tossTube.position.z = Math.sin(this.tossRecoil * Math.PI) * 0.11;
      }

      // フライホイール常時回転（予告中は高速）
      const rollerSpeed = this.tossWarning ? 34 : 15;
      for (let i = 0; i < this.tossRollers.length; i++) {
        const dir = i === 0 ? 1 : -1;
        this.tossRollers[i].rotation.x += dir * rollerSpeed * dt;
      }

      // 後方レーンのボール送り装填アニメーション
      if (this.tossFeedAnim > 0) {
        this.tossFeedAnim = Math.max(0, this.tossFeedAnim - dt * 3.8);
      }
      const spacing = 0.21;
      for (const fb of this.tossFeedBalls) {
        const progress = 1 - this.tossFeedAnim; // 0 → 1 で1玉分前進
        fb.mesh.position.z = fb.baseZ + this.tossFeedAnim * spacing;
        fb.mesh.rotation.x = -this._time * 0.4 - this.tossFeedAnim * 3.5;
        if (fb.index === fb.count - 1) {
          fb.mesh.scale.setScalar(Math.max(0.05, progress));
        } else {
          fb.mesh.scale.setScalar(1);
        }
      }

      // 審判の腕アクション（技指定時に挙上）
      if (this.refereeRightArm) {
        if (this.refereeCallAnim > 0) {
          this.refereeCallAnim = Math.max(0, this.refereeCallAnim - dt * 2.5);
        }
        const targetArmZ = this.refereeHasSkill
          ? 2.45 + Math.sin(this._time * 10) * 0.12
          : -0.1;
        this.refereeRightArm.rotation.z = THREE.MathUtils.lerp(
          this.refereeRightArm.rotation.z,
          targetArmZ,
          1 - Math.exp(-10 * dt)
        );
      }

      // FEVER虹色フラッシュ残り時間
      if (this.feverTimer > 0) {
        this.feverTimer = Math.max(0, this.feverTimer - dt);
      }

      // 床タイルのバウンド・回転・ライトピラー・波紋
      for (const [id, item] of this.gridPanels.entries()) {
        if (this.feverTimer > 0) {
          const hue = (this._time * 1.8 + item.rect.centerX * 0.15 + item.rect.centerZ * 0.12) % 1;
          item.fillMat.emissive.setHSL(hue, 1.0, 0.55);
        } else {
          item.fillMat.emissive.setHex(item.cell.color);
        }

        if (item.hitAnim > 0) {
          item.hitAnim = Math.max(0, item.hitAnim - dt * 2.1);
          const p = 1 - item.hitAnim;
          const glow = item.hitAnim;
          // 跳ねてから床に着地してもう1回小さくバウンドするイージング
          const primaryBounce = p < 0.72 ? Math.sin((p / 0.72) * Math.PI) : 0;
          const secondaryBounce = p >= 0.72 ? Math.sin(((p - 0.72) / 0.28) * Math.PI) * 0.28 : 0;
          const yOff = (primaryBounce + secondaryBounce) * item.hitPeakY;

          item.group.position.y = 0.04 + yOff;
          item.group.scale.setScalar(1 + primaryBounce * 0.24);
          if (item.hitSpin > 0) {
            item.group.rotation.x = p * Math.PI * 2 * (item.hitSpin >= 1.5 ? 1 : 0);
            item.group.rotation.z = Math.sin(p * Math.PI * 2) * (item.hitSpin >= 0.8 ? 0.26 : 0.14);
          } else {
            item.group.rotation.set(0, 0, 0);
          }
          // アニメ終了に合わせて通常の非ターゲット色へフェードアウト
          item.fillMat.emissiveIntensity = THREE.MathUtils.lerp(0.08, 1.6 + primaryBounce * 2.4, glow);
          item.fillMat.opacity = THREE.MathUtils.lerp(0.14, 0.82, glow);
          item.borderMat.emissiveIntensity = THREE.MathUtils.lerp(0.25, 2.6, glow);
          item.borderMat.opacity = THREE.MathUtils.lerp(0.35, 1.0, glow);
        } else if (item.rippleAnim > 0) {
          item.rippleAnim = Math.max(0, item.rippleAnim - dt * 2.6);
          const rp = Math.sin(item.rippleAnim * Math.PI);
          item.group.position.y = 0.04 + rp * item.rippleStrength;
          item.group.rotation.set(0, 0, 0);
          item.fillMat.emissiveIntensity = (id === this.activeTargetId ? 1.2 : 0.08) + rp * 1.1;
        } else if (id === this.activeTargetId) {
          const pulse = 0.5 + 0.5 * Math.sin(this._time * 8.5);
          item.group.position.y = 0.04 + pulse * 0.08;
          item.group.rotation.set(0, 0, 0);
          item.group.scale.setScalar(1 + pulse * 0.04);
          item.fillMat.emissiveIntensity = 0.9 + pulse * 1.2;
          item.fillMat.opacity = 0.42 + pulse * 0.34;
          item.borderMat.emissiveIntensity = 1.6;
          item.borderMat.opacity = 1.0;
        } else {
          item.group.position.y = THREE.MathUtils.lerp(item.group.position.y, 0.04, 1 - Math.exp(-10 * dt));
          item.group.rotation.set(0, 0, 0);
          item.group.scale.setScalar(1);
          item.fillMat.emissiveIntensity = 0.08;
          item.fillMat.opacity = 0.14;
          item.borderMat.emissiveIntensity = 0.25;
          item.borderMat.opacity = 0.35;
        }

        if (item.pillarAnim > 0) {
          item.pillarAnim = Math.max(0, item.pillarAnim - dt * 1.9);
          const alpha = item.pillarAnim;
          const h = item.pillarHeight * (0.4 + (1 - alpha) * 0.6);
          item.pillar.scale.set(0.85 + (1 - alpha) * 0.55, h, 0.85 + (1 - alpha) * 0.55);
          item.pillar.position.y = h * 0.5;
          item.pillarMat.opacity = alpha * 0.58;
          if (item.pillarAnim <= 0) item.pillar.visible = false;
        }
      }

      // 衝撃波リング更新
      for (const r of this.shockRings) {
        if (!r.active) continue;
        if (r.delay > 0) {
          r.delay -= dt;
          continue;
        }
        r.age += dt;
        const t = r.age / r.life;
        if (t >= 1) {
          r.active = false;
          r.mesh.visible = false;
          continue;
        }
        const ease = 1 - Math.pow(1 - t, 3);
        r.mesh.scale.setScalar(0.35 + ease * r.maxScale);
        r.mat.opacity = (1 - t) * 0.9;
      }

      // 粒子バースト更新
      for (const p of this.tileBursts) {
        if (!p.active) continue;
        p.age += dt;
        const t = p.age / p.life;
        if (t >= 1) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        p.vel.y -= 11.5 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        if (p.mesh.position.y < 0.05) {
          p.mesh.position.y = 0.05;
          p.vel.y = Math.abs(p.vel.y) * 0.45;
          p.vel.x *= 0.82;
          p.vel.z *= 0.82;
        }
        p.mesh.rotation.x += p.spin.x * dt;
        p.mesh.rotation.y += p.spin.y * dt;
        p.mesh.rotation.z += p.spin.z * dt;
        p.mat.opacity = 1 - t * t;
      }

      // バウンド継続ボール更新（コート上で止めずに弾んで抜けていく）
      for (const b of this.bounceBalls) {
        if (!b.active) continue;
        b.age += dt;
        b.vel.y -= PHYSICS.GRAVITY * dt;
        b.pos.addScaledVector(b.vel, dt);

        if (b.pos.y <= PHYSICS.BALL_RADIUS) {
          b.pos.y = PHYSICS.BALL_RADIUS;
          if (Math.abs(b.vel.y) > 0.55) {
            const impactSpd = Math.abs(b.vel.y);
            b.vel.y = impactSpd * 0.62;
            b.vel.x *= 0.86;
            b.vel.z *= 0.86;
            b.onFloorBounce?.(Math.min(1.0, 0.28 + impactSpd * 0.075));
          } else {
            b.vel.y = 0;
          }
        }

        b.mesh.position.copy(b.pos);
        b.mesh.rotation.x += b.vel.z * dt * 5.0;
        b.mesh.rotation.z -= b.vel.x * dt * 5.0;

        if (b.age > b.maxAge - 0.55) {
          b.mat.opacity = Math.max(0, (b.maxAge - b.age) / 0.55);
        }
        if (b.age >= b.maxAge || Math.abs(b.pos.z) > 14 || Math.abs(b.pos.x) > 11) {
          b.active = false;
          b.mesh.visible = false;
          b.onFloorBounce = null;
        }
      }
    }

    // ② ラケットスイング＆ヒート火花
    // ② 昇降台・左手トス球・ラケットスイング・炎パーティクル
    if (this.activeType === 'serve_receive' && this.racketPivot) {
      // 1) 台のシームレスな昇降
      this.serverPlatformHeight = THREE.MathUtils.lerp(
        this.serverPlatformHeight,
        this.serverPlatformTargetHeight,
        1 - Math.exp(-3.2 * dt)
      );
      this._updateServerLadder(this.serverPlatformHeight);

      // 2) 左手トス球の放物線アニメーション
      if (this.serverTossAnim.active && this.serverTossBall) {
        this.serverTossAnim.elapsed += dt;
        const p = Math.min(1, this.serverTossAnim.elapsed / this.serverTossAnim.duration);
        const arcY = Math.sin(p * Math.PI) * this.serverTossAnim.peakOffset;
        this.serverTossBall.position.set(
          this.serverTossAnim.startPos.x - p * 0.24, // 打点中央寄りへ寄る
          this.serverTossAnim.startPos.y + arcY,
          this.serverTossAnim.startPos.z
        );
        this.serverTossBall.rotation.x += dt * 8;
        if (p >= 1) {
          this.serverTossAnim.active = false;
          this.serverTossBall.visible = false;
        }
      }

      // 3) ラケットスイング（大きく担ぎ上げ→振り下ろし→フォロースルー）
      if (this.racketSwing.active) {
        this.racketSwing.elapsed += dt;
        const t = Math.min(1, this.racketSwing.elapsed / this.racketSwing.duration);
        if (this.racketSwing.isFeint) {
          // フェイント：振りかぶるフリをして直前で寸止め
          const rx = t < 0.55 ? -1.45 * (t / 0.55) : -1.45 + 1.55 * ((t - 0.55) / 0.45);
          this.racketPivot.rotation.set(rx, 0, -0.22);
        } else {
          // 通常サーブ：頭上へ大きく振りかぶり→一気に振り抜く
          const rx = t < 0.42 ? -1.85 * (t / 0.42) : -1.85 + 3.55 * ((t - 0.42) / 0.58);
          this.racketPivot.rotation.set(rx, 0, -0.14);
        }
        if (t >= 1) {
          this.racketSwing.active = false;
        }
      } else {
        // 待機姿勢（トス中は少し構える）
        const restX = this.serverTossAnim.active ? -0.95 : -0.35;
        this.racketPivot.rotation.x = THREE.MathUtils.lerp(this.racketPivot.rotation.x, restX, Math.min(1, dt * 8));
        this.racketPivot.rotation.z = THREE.MathUtils.lerp(this.racketPivot.rotation.z, -0.2, Math.min(1, dt * 8));
      }

      // 4) ラケットからの炎パーティクル（熱量1以上で発生、段階的に激しく）
      const showFlame = this.racketHeatLevel >= 1;
      for (const sp of this.heatSparks) {
        if (!showFlame) {
          sp.mesh.visible = false;
          continue;
        }
        sp.mesh.visible = true;
        sp.age += dt;
        if (sp.age >= sp.life) {
          sp.age = 0;
          sp.mesh.position.set(
            (Math.random() - 0.5) * 0.28,
            0.52 + (Math.random() - 0.5) * 0.28,
            (Math.random() - 0.5) * 0.14
          );
          sp.vel.set(
            (Math.random() - 0.5) * 0.55,
            0.9 + Math.random() * (0.9 + this.racketHeatLevel * 0.6),
            (Math.random() - 0.5) * 0.55
          );
          const colorPool =
            this.racketHeatLevel >= 3
              ? [0xffffff, 0xfef08a, 0xf97316]
              : this.racketHeatLevel >= 2
                ? [0xfef08a, 0xf97316, 0xef4444]
                : [0xfb923c, 0xf97316];
          sp.mat.color.setHex(colorPool[Math.floor(Math.random() * colorPool.length)]);
        }
        const t = sp.age / sp.life;
        sp.mesh.position.addScaledVector(sp.vel, dt);
        sp.mesh.scale.setScalar((1 - t * 0.65) * (0.65 + this.racketHeatLevel * 0.35));
        sp.mat.opacity = (1 - t) * (0.55 + this.racketHeatLevel * 0.14);
      }
    }

    // ③ ブロック人形のパネル立ち上がり・倒れ込み＆ヒットフラッシュ
    if (this.activeType === 'target_toss') {
      for (const dm of this.dummyMeshes) {
        if (dm.flashTimer > 0) {
          dm.flashTimer = Math.max(0, dm.flashTimer - dt);
          dm.padMat.emissiveIntensity = (dm.flashTimer / 0.45) * 2.6;
        } else {
          dm.padMat.emissiveIntensity = 0;
        }

        const targetStand = dm.isActive ? 1 : 0;
        if (dm.standProgress !== targetStand) {
          const standSpeed = dm.isActive ? 3.8 : 4.6;
          if (dm.standProgress < targetStand) {
            dm.standProgress = Math.min(1, dm.standProgress + dt * standSpeed);
          } else {
            dm.standProgress = Math.max(0, dm.standProgress - dt * standSpeed);
          }
        }

        if (!dm.isActive && dm.standProgress <= 0.001) {
          dm.group.visible = false;
        } else {
          dm.group.visible = true;
          const eased = 1 - Math.pow(1 - dm.standProgress, 3);
          // 後ろ(-Z)へ倒れた状態(-90°)から直立(0°)へ立ち上がる
          dm.bodyGroup.rotation.x = -(1 - eased) * (Math.PI * 0.5);
          dm.bodyGroup.position.y = THREE.MathUtils.lerp(0.19, dm.targetBodyY, eased);
        }
      }
    }
  }
}
import * as THREE from 'three';

const UP_VEC = new THREE.Vector3(0, 1, 0);

/**
 * 解放キャラクター固有の演出マネージャー
 * - 金オーラ追従（YUTA）
 * - 氷結＆アタック時氷粉砕（DIMAS）
 * - 金インパクト（DAIKI / TAKASHI）
 * - 1秒だけ足元に咲く花（PATTAWEE）
 * - 緑色の神龍3Dドラゴン軌道（SYAHIR / AZLAN）
 * - 女の子の黄色い声援シンセ（YON SU）
 * - 火花バースト＆ボールのロケット（PORNCHAI）
 */
export class SignatureVfx {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.isMuted = options.isMuted || (() => false);
    this._time = 0;

    // 共通ジオメトリ（使い回しで軽量化）
    this._sphereGeo = new THREE.SphereGeometry(1, 10, 10);
    this._ringGeo = new THREE.RingGeometry(0.75, 1.0, 28);
    this._coneGeo = new THREE.ConeGeometry(1, 1, 8);
    this._iceShardGeo = new THREE.OctahedronGeometry(1, 0);
    this._petalGeo = new THREE.SphereGeometry(1, 8, 6);
    this._petalGeo.scale(1.0, 0.25, 0.55);

    this._particles = [];
    this._flowers = [];
    this._audioCtx = null;

    this._buildGoldBallAura();
    this._buildIceBallRig();
    this._buildDragonRig();
    this._buildRocketRig();
  }

  /* ========================================================================
   * 構築：YUTA 金ボールオーラ
   * ======================================================================== */
  _buildGoldBallAura() {
    this.goldBallActive = false;
    this.goldBallGroup = new THREE.Group();
    this.goldBallGroup.visible = false;

    this._goldCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const core = new THREE.Mesh(this._sphereGeo, this._goldCoreMat);
    core.scale.setScalar(0.18);
    this.goldBallGroup.add(core);

    this._goldOuterMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._goldOuterMesh = new THREE.Mesh(this._sphereGeo, this._goldOuterMat);
    this._goldOuterMesh.scale.setScalar(0.28);
    this.goldBallGroup.add(this._goldOuterMesh);

    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._goldHaloRing = new THREE.Mesh(this._ringGeo, haloMat);
    this._goldHaloRing.scale.setScalar(0.26);
    this.goldBallGroup.add(this._goldHaloRing);

    this._goldLight = new THREE.PointLight(0xfacc15, 2.6, 5.5, 1.5);
    this.goldBallGroup.add(this._goldLight);

    this.scene.add(this.goldBallGroup);
  }

  /* ========================================================================
   * 構築：DIMAS 氷結ボール（トス後に凍り付き、アタックで砕ける）
   * ======================================================================== */
  _buildIceBallRig() {
    this.iceBallActive = false;
    this.iceBallGroup = new THREE.Group();
    this.iceBallGroup.visible = false;

    // 多面体の氷塊シェル
    const shellMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.15,
      flatShading: true,
      transparent: true,
      opacity: 0.78,
    });
    this._iceShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.195, 0), shellMat);
    this.iceBallGroup.add(this._iceShell);

    // 表面にエッジの白い霜ラインを重ねて氷らしさを強調
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xf0f9ff,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });
    this._iceWire = new THREE.Mesh(new THREE.IcosahedronGeometry(0.205, 0), wireMat);
    this.iceBallGroup.add(this._iceWire);

    // 四方に突き出す氷の結晶トゲ8本
    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.48,
      roughness: 0.08,
      flatShading: true,
      transparent: true,
      opacity: 0.86,
    });
    const spikeDirs = [
      [1, 0.4, 0.3],
      [-1, 0.5, -0.2],
      [0.2, 1, -0.4],
      [-0.3, -1, 0.3],
      [0.4, -0.3, 1],
      [-0.5, 0.2, -1],
      [0.8, -0.6, -0.6],
      [-0.7, -0.5, 0.7],
    ];
    for (const d of spikeDirs) {
      const dir = new THREE.Vector3(d[0], d[1], d[2]).normalize();
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.22, 5), spikeMat);
      spike.position.copy(dir).multiplyScalar(0.18);
      spike.quaternion.setFromUnitVectors(UP_VEC, dir);
      this.iceBallGroup.add(spike);
    }

    // 冷気オーラ＆ポイントライト
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._iceAuraMesh = new THREE.Mesh(this._sphereGeo, auraMat);
    this._iceAuraMesh.scale.setScalar(0.32);
    this.iceBallGroup.add(this._iceAuraMesh);

    this._iceLight = new THREE.PointLight(0x38bdf8, 2.4, 5.2, 1.5);
    this.iceBallGroup.add(this._iceLight);

    this.scene.add(this.iceBallGroup);
  }

  /* ========================================================================
   * 構築：SYAHIR / AZLAN 緑色の神龍（シェンロン）風3Dドラゴン
   * ======================================================================== */
  _buildDragonRig() {
    this.dragonActive = false;
    this._dragonHistory = [];
    this._dragonSparkTimer = 0;

    this.dragonGroup = new THREE.Group();
    this.dragonGroup.visible = false;

    const scaleMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      emissive: 0x052e16,
      emissiveIntensity: 0.55,
      roughness: 0.38,
      metalness: 0.15,
    });
    const scaleBrightMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x14532d,
      emissiveIntensity: 0.45,
      roughness: 0.32,
      metalness: 0.18,
    });
    const bellyMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0x713f12,
      emissiveIntensity: 0.35,
      roughness: 0.45,
    });
    const hornMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0x451a03,
      emissiveIntensity: 0.3,
      roughness: 0.4,
    });
    const maneMat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      emissive: 0x15803d,
      emissiveIntensity: 0.5,
      roughness: 0.4,
    });
    const ridgeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });
    const fangMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const whiskerMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

    // ----------------------------------------------------------------------
    // 1. 頭部（+Z を前方として造形）
    // ----------------------------------------------------------------------
    this.dragonHead = new THREE.Group();

    // 頭蓋（後頭部）
    const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.34), scaleMat);
    cranium.position.set(0, 0.04, -0.02);
    this.dragonHead.add(cranium);

    // 長い鼻筋（上顎）
    const upperSnout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.42), scaleBrightMat);
    upperSnout.position.set(0, 0.04, 0.31);
    this.dragonHead.add(upperSnout);

    // 鼻先の膨らみ＆鼻孔
    const noseTip = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.13, 0.13), scaleMat);
    noseTip.position.set(0, 0.055, 0.5);
    this.dragonHead.add(noseTip);

    // 口を開けた下顎
    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.36), bellyMat);
    lowerJaw.position.set(0, -0.1, 0.27);
    lowerJaw.rotation.x = 0.22;
    this.dragonHead.add(lowerJaw);

    // 上下の牙＆赤い瞳＆凛々しい眉間＆鹿の角（左右対称）
    this._dragonWhiskers = [];
    for (const side of [-1, 1]) {
      // 牙
      const fangU = new THREE.Mesh(this._coneGeo, fangMat);
      fangU.scale.set(0.024, 0.085, 0.024);
      fangU.rotation.x = Math.PI;
      fangU.position.set(side * 0.085, -0.055, 0.44);
      this.dragonHead.add(fangU);

      const fangL = new THREE.Mesh(this._coneGeo, fangMat);
      fangL.scale.set(0.02, 0.065, 0.02);
      fangL.position.set(side * 0.07, -0.05, 0.38);
      this.dragonHead.add(fangL);

      // 鋭い眉と光る赤い目
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 0.18), scaleBrightMat);
      brow.position.set(side * 0.15, 0.135, 0.12);
      brow.rotation.z = -side * 0.28;
      this.dragonHead.add(brow);

      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.11), eyeMat);
      eye.position.set(side * 0.155, 0.085, 0.13);
      this.dragonHead.add(eye);

      // 鹿のように枝分かれした龍の角
      const antlerMain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.036, 0.56, 7), hornMat);
      antlerMain.position.set(side * 0.14, 0.28, -0.18);
      antlerMain.rotation.x = -0.82;
      antlerMain.rotation.z = -side * 0.34;
      this.dragonHead.add(antlerMain);

      const antlerFork1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 0.24, 6), hornMat);
      antlerFork1.position.set(side * 0.22, 0.34, -0.15);
      antlerFork1.rotation.x = -0.3;
      antlerFork1.rotation.z = -side * 0.62;
      this.dragonHead.add(antlerFork1);

      const antlerFork2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.02, 0.22, 6), hornMat);
      antlerFork2.position.set(side * 0.18, 0.44, -0.32);
      antlerFork2.rotation.x = -1.1;
      antlerFork2.rotation.z = -side * 0.15;
      this.dragonHead.add(antlerFork2);

      // 神龍の長い髭（3節で波打つ）
      const whiskerRoot = new THREE.Group();
      whiskerRoot.position.set(side * 0.14, 0.02, 0.46);
      const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.36, 6), whiskerMat);
      w1.rotation.z = side * 1.15;
      w1.rotation.y = side * 0.55;
      w1.position.set(side * 0.14, -0.04, -0.1);
      whiskerRoot.add(w1);

      const w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.012, 0.44, 6), whiskerMat);
      w2.rotation.x = Math.PI * 0.52;
      w2.rotation.z = side * 0.28;
      w2.position.set(side * 0.3, -0.1, -0.34);
      whiskerRoot.add(w2);

      this.dragonHead.add(whiskerRoot);
      this._dragonWhiskers.push({ group: whiskerRoot, side });
    }

    // 首周りのたてがみ（トゲ状リング）
    for (let m = 0; m < 10; m++) {
      const ang = (m / 10) * Math.PI * 2;
      const tuft = new THREE.Mesh(this._coneGeo, m % 2 === 0 ? maneMat : scaleBrightMat);
      tuft.scale.set(0.065, 0.28, 0.065);
      tuft.position.set(Math.cos(ang) * 0.17, Math.sin(ang) * 0.15 + 0.03, -0.15);
      tuft.rotation.z = ang - Math.PI / 2;
      tuft.rotation.x = -0.55;
      this.dragonHead.add(tuft);
    }

    this.dragonGroup.add(this.dragonHead);

    // ----------------------------------------------------------------------
    // 2. 継ぎ目のない長い蛇胴体（22節・蛇腹＋背びれ＋4本脚＋尾の房）
    // ----------------------------------------------------------------------
    this._dragonSegments = [];
    const segCount = 22;

    for (let i = 0; i < segCount; i++) {
      const seg = new THREE.Group();
      const t = i / (segCount - 1);
      const radius = 0.175 * (1 - t * 0.72);
      const segLen = 0.25;

      // 鱗のある緑の筒胴体（+Z〜-Z 方向へ伸ばして前後の節を完全に繋ぐ）
      const bodyGeo = new THREE.CylinderGeometry(radius * 0.96, radius * 1.04, segLen, 10);
      bodyGeo.rotateX(Math.PI / 2);
      const bodyMesh = new THREE.Mesh(bodyGeo, i % 2 === 0 ? scaleMat : scaleBrightMat);
      seg.add(bodyMesh);

      // 神龍の黄色い蛇腹（腹板）
      const bellyGeo = new THREE.BoxGeometry(radius * 1.38, radius * 0.52, segLen * 0.92);
      const bellyMesh = new THREE.Mesh(bellyGeo, bellyMat);
      bellyMesh.position.set(0, -radius * 0.74, 0);
      seg.add(bellyMesh);

      // 背骨に沿う金＆緑の鋭い背びれ
      if (i < segCount - 1) {
        const fin = new THREE.Mesh(this._coneGeo, i % 2 === 0 ? ridgeMat : scaleBrightMat);
        fin.scale.set(radius * 0.34, radius * 1.35, radius * 0.72);
        fin.position.set(0, radius * 1.12, 0);
        fin.rotation.x = -0.45;
        seg.add(fin);
      }

      // 前脚（3節）と後ろ脚（12節）＋金色の鉤爪
      if (i === 3 || i === 12) {
        for (const side of [-1, 1]) {
          const limb = new THREE.Group();
          limb.position.set(side * radius * 0.95, -radius * 0.35, 0);

          const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.28, 7), scaleMat);
          arm.position.set(side * 0.08, -0.09, -0.06);
          arm.rotation.z = side * 0.65;
          arm.rotation.x = 0.45;
          limb.add(arm);

          // 3本の鋭い爪
          for (let c = -1; c <= 1; c++) {
            const claw = new THREE.Mesh(this._coneGeo, fangMat);
            claw.scale.set(0.018, 0.1, 0.018);
            claw.position.set(side * 0.18 + c * 0.025, -0.19, -0.02 + Math.abs(c) * -0.02);
            claw.rotation.x = 0.9;
            limb.add(claw);
          }
          seg.add(limb);
        }
      }

      // 尻尾先端の房（たてがみ状の炎／毛束）
      if (i === segCount - 1) {
        for (let f = 0; f < 5; f++) {
          const tailTuft = new THREE.Mesh(this._coneGeo, f % 2 === 0 ? ridgeMat : scaleBrightMat);
          tailTuft.scale.set(0.055, 0.34, 0.055);
          tailTuft.rotation.x = -Math.PI * 0.5 + (f - 2) * 0.16;
          tailTuft.rotation.z = (f % 2 === 0 ? 1 : -1) * 0.2;
          tailTuft.position.set(0, 0, -0.2);
          seg.add(tailTuft);
        }
      }

      this.dragonGroup.add(seg);
      this._dragonSegments.push(seg);
    }

    this.scene.add(this.dragonGroup);
  }

  /* ========================================================================
   * 構築：PORNCHAI ボールのロケット
   * ======================================================================== */
  /* ========================================================================
   * 構築：PORNCHAI 豪華版ロケットボール（多層炎・マッハコーン・5連バーニア）
   * ======================================================================== */
  _buildRocketRig() {
    this.rocketActive = false;
    this._rocketSmokeTimer = 0;

    // +Y を進行方向（先端）として構築
    this.rocketGroup = new THREE.Group();
    this.rocketGroup.visible = false;

    const hullMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.22,
      metalness: 0.65,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.32,
      metalness: 0.82,
    });
    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.35,
      roughness: 0.28,
      metalness: 0.45,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x854d0e,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.88,
    });
    const coreGlowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
    });

    // メイン胴体（少し太く重厚に）
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.56, 16), hullMat);
    body.position.y = -0.26;
    this.rocketGroup.add(body);

    // 胴体の黒×金アクセントバンド
    const upperBand = new THREE.Mesh(new THREE.CylinderGeometry(0.153, 0.158, 0.07, 16), darkMetalMat);
    upperBand.position.y = -0.06;
    this.rocketGroup.add(upperBand);

    const goldRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.015, 8, 20), goldMat);
    goldRing1.rotation.x = Math.PI / 2;
    goldRing1.position.y = -0.14;
    this.rocketGroup.add(goldRing1);

    const goldRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.174, 0.016, 8, 20), goldMat);
    goldRing2.rotation.x = Math.PI / 2;
    goldRing2.position.y = -0.44;
    this.rocketGroup.add(goldRing2);

    // 側面エネルギーコア窓（4方向）
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const win = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), coreGlowMat);
      win.scale.set(1.0, 1.35, 0.45);
      win.position.set(Math.sin(ang) * 0.152, -0.22, Math.cos(ang) * 0.152);
      win.rotation.y = ang;
      this.rocketGroup.add(win);
    }

    // 鋭角ノーズコーン＋金色先端チップ
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.148, 0.34, 16), crimsonMat);
    nose.position.y = 0.19;
    this.rocketGroup.add(nose);

    const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.12, 12), goldMat);
    noseTip.position.y = 0.38;
    this.rocketGroup.add(noseTip);

    // 4枚の大型後退尾翼＋翼端の小型ブースターポッド
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + Math.PI / 4;
      const finHolder = new THREE.Group();
      finHolder.rotation.y = ang;

      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.3, 0.24), crimsonMat);
      fin.position.set(0, -0.44, 0.22);
      fin.rotation.x = 0.34;
      finHolder.add(fin);

      const finTrim = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.3, 0.032), goldMat);
      finTrim.position.set(0, -0.44, 0.33);
      finTrim.rotation.x = 0.34;
      finHolder.add(finTrim);

      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.22, 10), darkMetalMat);
      pod.position.set(0, -0.47, 0.34);
      finHolder.add(pod);

      this.rocketGroup.add(finHolder);
    }

    // 大型メインノズル＋周囲4基のサブバーニア
    const mainNozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.155, 0.15, 16),
      darkMetalMat
    );
    mainNozzle.position.y = -0.59;
    this.rocketGroup.add(mainNozzle);

    const nozzleGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.135, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    nozzleGlow.rotation.x = Math.PI / 2;
    nozzleGlow.position.y = -0.662;
    this.rocketGroup.add(nozzleGlow);

    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const sub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.052, 0.11, 10), darkMetalMat);
      sub.position.set(Math.sin(ang) * 0.165, -0.56, Math.cos(ang) * 0.165);
      this.rocketGroup.add(sub);
    }

    // 音速突破のマッハコーン（半透明ショックウェーブ）
    const machMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._rocketMachCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 0.72, 22, 1, true),
      machMat
    );
    this._rocketMachCone.position.y = -0.1;
    this.rocketGroup.add(this._rocketMachCone);

    const machRingMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._rocketMachRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.45, 24), machRingMat);
    this._rocketMachRing.rotation.x = Math.PI / 2;
    this._rocketMachRing.position.y = -0.44;
    this.rocketGroup.add(this._rocketMachRing);

    // 極太3重噴射炎ピボット（ノズル直下 y = -0.65 を基点に伸縮）
    this._rocketFlamePivot = new THREE.Group();
    this._rocketFlamePivot.position.y = -0.65;

    const wideFlameMat = new THREE.MeshBasicMaterial({
      color: 0xea580c,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._rocketFlameWide = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.38, 14), wideFlameMat);
    this._rocketFlameWide.rotation.x = Math.PI;
    this._rocketFlameWide.position.y = -0.69;
    this._rocketFlamePivot.add(this._rocketFlameWide);

    const outerFlameMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._rocketFlameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.21, 1.12, 12), outerFlameMat);
    this._rocketFlameOuter.rotation.x = Math.PI;
    this._rocketFlameOuter.position.y = -0.56;
    this._rocketFlamePivot.add(this._rocketFlameOuter);

    const innerFlameMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._rocketFlameInner = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.72, 10), innerFlameMat);
    this._rocketFlameInner.rotation.x = Math.PI;
    this._rocketFlameInner.position.y = -0.36;
    this._rocketFlamePivot.add(this._rocketFlameInner);

    // ショックダイヤモンド（噴射軸に沿って輝く3連マッハディスク）
    this._rocketDiamonds = [];
    const diamondMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (let d = 0; d < 3; d++) {
      const dm = new THREE.Mesh(new THREE.OctahedronGeometry(0.085 - d * 0.016, 0), diamondMat);
      dm.scale.set(1.0, 1.55, 1.0);
      dm.position.y = -0.22 - d * 0.25;
      this._rocketFlamePivot.add(dm);
      this._rocketDiamonds.push(dm);
    }

    this.rocketGroup.add(this._rocketFlamePivot);

    // ロケット周囲を照らすダイナミックライト
    this._rocketLight = new THREE.PointLight(0xf97316, 4.2, 7.5, 1.4);
    this._rocketLight.position.y = -0.8;
    this.rocketGroup.add(this._rocketLight);

    this.scene.add(this.rocketGroup);
  }

  /* ========================================================================
   * 外部トリガーAPI
   * ======================================================================== */

  setBallGlowGold(active) {
    this.goldBallActive = Boolean(active);
    if (!this.goldBallActive) {
      this.goldBallGroup.visible = false;
    }
  }

  setBallFrozen(active) {
    this.iceBallActive = Boolean(active);
    if (!this.iceBallActive) {
      this.iceBallGroup.visible = false;
    }
  }

  /**
   * DIMAS：凍ったボールをアタックした瞬間に氷がはじけて割れる演出
   */
  shatterIce(origin) {
    this.setBallFrozen(false);
    const pos = { x: origin.x, y: origin.y, z: origin.z };

    // 氷結クラックの瞬間衝撃リング
    for (let i = 0; i < 2; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xf0f9ff : 0x38bdf8,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this._ringGeo, mat);
      mesh.position.set(pos.x, pos.y, pos.z);
      if (i === 0) mesh.rotation.x = Math.PI / 2;
      this.scene.add(mesh);

      this._particles.push({
        mesh,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.34 + i * 0.08,
        gravity: 0,
        startScale: 0.22,
        endScale: 1.75 + i * 0.35,
      });
    }

    // 鋭い氷の破片36個が回転しながら放射状に飛散
    for (let i = 0; i < 36; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2.8 + Math.random() * 6.4;
      const shardMat = new THREE.MeshStandardMaterial({
        color: i % 3 === 0 ? 0xffffff : i % 2 === 0 ? 0xbae6fd : 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.55,
        roughness: 0.1,
        flatShading: true,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(this._iceShardGeo, shardMat);
      mesh.position.set(pos.x, pos.y, pos.z);
      mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      const baseSize = 0.055 + Math.random() * 0.075;
      mesh.scale.set(baseSize * 0.65, baseSize * 1.45, baseSize * 0.5);
      this.scene.add(mesh);

      this._particles.push({
        mesh,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed + 1.4,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        rx: (Math.random() - 0.5) * 18,
        ry: (Math.random() - 0.5) * 18,
        rz: (Math.random() - 0.5) * 18,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        gravity: 11.5,
        startScale: baseSize,
        endScale: baseSize * 0.12,
        preserveAspect: true,
      });
    }

    // 冷気ミストを数個ふわっと残す
    for (let i = 0; i < 12; i++) {
      const ang = Math.random() * Math.PI * 2;
      this._spawnParticle({
        x: pos.x + (Math.random() - 0.5) * 0.25,
        y: pos.y + (Math.random() - 0.5) * 0.25,
        z: pos.z + (Math.random() - 0.5) * 0.25,
        vx: Math.cos(ang) * (0.8 + Math.random() * 1.5),
        vy: 0.4 + Math.random() * 1.0,
        vz: Math.sin(ang) * (0.8 + Math.random() * 1.5),
        color: 0xe0f2fe,
        startScale: 0.12,
        endScale: 0.34,
        maxLife: 0.46,
        gravity: -0.5,
        additive: true,
      });
    }

    this._playIceShatterSfx();
  }

  _playIceShatterSfx() {
    if (this.isMuted()) return;
    const ctx = this._ensureAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.value = 0.42;
    master.connect(ctx.destination);

    // 高域ノイズの「パリンッ！」
    const len = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.045));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2600;
    noise.connect(hp);
    hp.connect(master);
    noise.start(now);

    // 氷片が散る高音キラッ（5音）
    const freqs = [2450, 3180, 3920, 4680, 5400];
    for (let i = 0; i < freqs.length; i++) {
      const t0 = now + i * 0.018;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freqs[i] * (0.94 + Math.random() * 0.12), t0);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.18, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    }
  }

  startDragon() {
    this.dragonActive = true;
    this._dragonHistory = [];
    this._dragonSparkTimer = 0;
    this.dragonGroup.visible = true;
  }

  stopDragon() {
    this.dragonActive = false;
    this._dragonHistory = [];
    this.dragonGroup.visible = false;
  }

  startRocket() {
    this.rocketActive = true;
    this._rocketSmokeTimer = 0;
    this.rocketGroup.visible = true;
  }

  stopRocket() {
    this.rocketActive = false;
    this.rocketGroup.visible = false;
  }

  clearAllFlightEffects() {
    this.setBallGlowGold(false);
    this.setBallFrozen(false);
    this.stopDragon();
    this.stopRocket();
  }

  /**
   * DAIKI / TAKASHI：インパクト時の黄金バースト
   */
  spawnGoldImpact(origin) {
    const pos = { x: origin.x, y: origin.y, z: origin.z };

    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xfef08a : 0xfacc15,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this._ringGeo, mat);
      mesh.position.set(pos.x, pos.y, pos.z);
      if (i === 0) mesh.rotation.x = Math.PI / 2;
      if (i === 2) mesh.rotation.y = Math.PI / 2;
      this.scene.add(mesh);

      this._particles.push({
        mesh,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.42 + i * 0.06,
        gravity: 0,
        startScale: 0.25,
        endScale: 1.85 + i * 0.35,
      });
    }

    for (let i = 0; i < 32; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2.4 + Math.random() * 5.2;
      this._spawnParticle({
        x: pos.x,
        y: pos.y,
        z: pos.z,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed + 1.0,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        color: i % 3 === 0 ? 0xffffff : i % 2 === 0 ? 0xfef08a : 0xf59e0b,
        startScale: 0.06 + Math.random() * 0.06,
        endScale: 0.005,
        maxLife: 0.42 + Math.random() * 0.32,
        gravity: 4.5,
        additive: true,
      });
    }
  }

  /**
   * PORNCHAI：インパクト時の火花バースト
   */
  spawnSparkImpact(origin) {
    const pos = { x: origin.x, y: origin.y, z: origin.z };

    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flash = new THREE.Mesh(this._sphereGeo, flashMat);
    flash.position.set(pos.x, pos.y, pos.z);
    this.scene.add(flash);
    this._particles.push({
      mesh: flash,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.14,
      gravity: 0,
      startScale: 0.25,
      endScale: 0.95,
    });

    for (let i = 0; i < 42; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 4.2 + Math.random() * 8.5;
      const col = i % 4 === 0 ? 0xffffff : i % 2 === 0 ? 0xfde047 : 0xf97316;
      this._spawnParticle({
        x: pos.x,
        y: pos.y,
        z: pos.z,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed + 1.4,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        color: col,
        startScale: 0.045 + Math.random() * 0.04,
        endScale: 0.005,
        maxLife: 0.28 + Math.random() * 0.28,
        gravity: 13.5,
        additive: true,
      });
    }
  }

  /**
   * PATTAWEE：足元に1秒間花が咲く演出
   */
  /**
   * PATTAWEE用の立体花びら・葉ジオメトリ＆共有マテリアルを初回のみ構築
   */
  _ensureFlowerAssets() {
    if (this._flowerAssets) return this._flowerAssets;

    // 立体カーブ花びら（付け根が細く先端が丸く、わずかに反り返ったリアル形状）
    const petalGeo = new THREE.PlaneGeometry(0.145, 0.26, 6, 8);
    const pPos = petalGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const x = pPos.getX(i);
      const y = pPos.getY(i);
      const v = THREE.MathUtils.clamp((y + 0.13) / 0.26, 0, 1); // ★ 0〜1 にクランプ
      const u = x / 0.0725;        // -1 .. 1
      const widthProfile = Math.sin(Math.pow(v, 0.72) * Math.PI * 0.96);
      const shapedX = x * (0.2 + widthProfile * 1.12);
      // 椀状のくぼみ＋先端の優雅な反り返り
      const cupZ = -Math.sin(v * Math.PI) * 0.032 + (1 - u * u) * 0.018 * Math.sin(v * Math.PI);
      const tipCurlZ = Math.pow(Math.max(0, v - 0.58) / 0.42, 2) * 0.055;
      pPos.setXYZ(i, shapedX, v * 0.26, cupZ + tipCurlZ);
    }
    petalGeo.computeVertexNormals();

    // 立体的な葉っぱ（先端が尖り、中央脈で軽くV字に折れてアーチを描く）
    const leafGeo = new THREE.PlaneGeometry(0.2, 0.46, 4, 8);
    const lPos = leafGeo.attributes.position;
    for (let i = 0; i < lPos.count; i++) {
      const x = lPos.getX(i);
      const y = lPos.getY(i);
      const v = THREE.MathUtils.clamp((y + 0.23) / 0.46, 0, 1); // ★ 0〜1 にクランプ（NaN解消）
      const u = Math.abs(x) / 0.1;
      const profile = Math.sin(Math.pow(v, 0.75) * Math.PI);
      const shapedX = x * (0.14 + profile * 1.05);
      const archZ = -Math.sin(v * Math.PI) * 0.065 + u * 0.025;
      lPos.setXYZ(i, shapedX, v * 0.46, archZ);
    }
    leafGeo.computeVertexNormals();

    const makePetalMat = (color, emissive, intensity = 0.28) =>
      new THREE.MeshStandardMaterial({
        color,
        emissive,
        emissiveIntensity: intensity,
        roughness: 0.42,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });

    // トロピカル・ロータス〜ローズ系の4色パレット（外弁→中弁→内弁のグラデーション）
    const palettes = [
      {
        outer: makePetalMat(0xdb2777, 0x831843, 0.3),
        mid: makePetalMat(0xf472b6, 0x9d174d, 0.28),
        inner: makePetalMat(0xfce7f3, 0xf472b6, 0.25),
      },
      {
        outer: makePetalMat(0xe11d48, 0x881337, 0.3),
        mid: makePetalMat(0xfb7185, 0x9f1239, 0.28),
        inner: makePetalMat(0xffe4e6, 0xfb7185, 0.25),
      },
      {
        outer: makePetalMat(0xf59e0b, 0x92400e, 0.32),
        mid: makePetalMat(0xfde047, 0xca8a04, 0.28),
        inner: makePetalMat(0xfefce8, 0xfacc15, 0.25),
      },
      {
        outer: makePetalMat(0xc026d3, 0x701a75, 0.3),
        mid: makePetalMat(0xe879f9, 0x86198f, 0.28),
        inner: makePetalMat(0xfaf5ff, 0xd946ef, 0.25),
      },
    ];

    this._flowerAssets = {
      petalGeo,
      leafGeo,
      stemGeo: new THREE.CylinderGeometry(0.016, 0.024, 1, 7),
      stamenGeo: new THREE.CylinderGeometry(0.005, 0.007, 0.11, 5),
      palettes,
      leafMat: new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        emissive: 0x052e16,
        emissiveIntensity: 0.35,
        roughness: 0.48,
        side: THREE.DoubleSide,
      }),
      stemMat: new THREE.MeshStandardMaterial({
        color: 0x15803d,
        roughness: 0.6,
      }),
      centerMat: new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      }),
      antherMat: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
      glowRingMat: new THREE.MeshBasicMaterial({
        color: 0xf9a8d4,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    };
    return this._flowerAssets;
  }

  /**
   * PATTAWEE：足元に1秒間、立体的な大輪の花々が開花する豪華演出
   */
  spawnFlowersAt(x, z, duration = 1.0) {
    const assets = this._ensureFlowerAssets();
    const group = new THREE.Group();
    group.position.set(x, 0.03, z);

    // 足元をふわっと照らすピンク〜金の地面ハロー
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.18, 1.08, 32), assets.glowRingMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.01;
    group.add(halo);

    // 放射状に広がるみずみずしい緑の葉（9枚）
    for (let l = 0; l < 9; l++) {
      const ang = (l / 9) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const leaf = new THREE.Mesh(assets.leafGeo, assets.leafMat);
      const dist = 0.32 + Math.random() * 0.35;
      leaf.position.set(Math.cos(ang) * dist, 0.03, Math.sin(ang) * dist);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      leaf.rotation.x = Math.PI * 0.44 - Math.random() * 0.12;
      const ls = 0.95 + Math.random() * 0.55;
      leaf.scale.set(ls, ls, ls);
      group.add(leaf);
    }

    // 立体大輪フラワー8輪（内側3輪が大きく背高、外側5輪が囲む豪華ブーケ構成）
    const bloomSpecs = [
      { r: 0.28, ang: 0.2, h: 0.26, scale: 1.28, pal: 0 },
      { r: 0.36, ang: 2.3, h: 0.22, scale: 1.15, pal: 1 },
      { r: 0.34, ang: 4.4, h: 0.24, scale: 1.18, pal: 2 },
      { r: 0.68, ang: 0.7, h: 0.16, scale: 1.08, pal: 3 },
      { r: 0.74, ang: 1.9, h: 0.14, scale: 1.02, pal: 0 },
      { r: 0.78, ang: 3.1, h: 0.17, scale: 1.1, pal: 1 },
      { r: 0.72, ang: 4.3, h: 0.15, scale: 1.0, pal: 2 },
      { r: 0.76, ang: 5.5, h: 0.16, scale: 1.06, pal: 3 },
    ];

    const petalRefs = [];

    for (const sp of bloomSpecs) {
      const fx = Math.cos(sp.ang) * sp.r;
      const fz = Math.sin(sp.ang) * sp.r;
      const pal = assets.palettes[sp.pal % assets.palettes.length];

      // 茎
      const stem = new THREE.Mesh(assets.stemGeo, assets.stemMat);
      stem.scale.set(1, sp.h, 1);
      stem.position.set(fx, sp.h * 0.5, fz);
      group.add(stem);

      // 花頭（外向きにわずかに傾けて立体感を出す）
      const head = new THREE.Group();
      head.position.set(fx, sp.h, fz);
      head.scale.setScalar(sp.scale);
      head.rotation.order = 'YXZ';
      head.rotation.y = Math.atan2(fx, fz);
      head.rotation.x = 0.22;

      // 3層の花びら（外弁7枚 → 中弁6枚 → 内弁5枚）
      const layers = [
        { count: 7, mat: pal.outer, scale: 1.08, closedTilt: 0.35, openTilt: 1.24, y: 0.0, offset: 0 },
        { count: 6, mat: pal.mid, scale: 0.88, closedTilt: 0.25, openTilt: 0.9, y: 0.018, offset: 0.32 },
        { count: 5, mat: pal.inner, scale: 0.66, closedTilt: 0.14, openTilt: 0.54, y: 0.032, offset: 0.65 },
      ];

      for (const layer of layers) {
        for (let p = 0; p < layer.count; p++) {
          const pAng = (p / layer.count) * Math.PI * 2 + layer.offset;
          const pivot = new THREE.Group();
          pivot.position.y = layer.y;
          pivot.rotation.y = pAng;

          const petal = new THREE.Mesh(assets.petalGeo, layer.mat);
          petal.scale.setScalar(layer.scale);
          petal.rotation.x = layer.closedTilt;
          pivot.add(petal);
          head.add(pivot);

          petalRefs.push({
            mesh: petal,
            closedTilt: layer.closedTilt,
            openTilt: layer.openTilt,
          });
        }
      }

      // リアルな花芯（花托＋雄しべ7本＋花粉粒）
      const center = new THREE.Mesh(this._sphereGeo, assets.centerMat);
      center.scale.set(0.055, 0.038, 0.055);
      center.position.y = 0.032;
      head.add(center);

      for (let st = 0; st < 7; st++) {
        const sAng = (st / 7) * Math.PI * 2;
        const stamen = new THREE.Mesh(assets.stamenGeo, assets.antherMat);
        stamen.position.set(Math.cos(sAng) * 0.032, 0.072, Math.sin(sAng) * 0.032);
        stamen.rotation.z = -Math.cos(sAng) * 0.28;
        stamen.rotation.x = Math.sin(sAng) * 0.28;
        head.add(stamen);

        const pollen = new THREE.Mesh(this._sphereGeo, assets.antherMat);
        pollen.scale.setScalar(0.013);
        pollen.position.set(Math.cos(sAng) * 0.048, 0.125, Math.sin(sAng) * 0.048);
        head.add(pollen);
      }

      group.add(head);
    }

    group.scale.setScalar(0.01);
    this.scene.add(group);

    this._flowers.push({
      group,
      petalRefs,
      life: 0,
      duration,
    });

    // 立体花びらがくるくる舞い上がる花吹雪（24枚）＋淡い光の粒
    const petalColors = [0xf472b6, 0xfb7185, 0xfde047, 0xfce7f3, 0xe879f9];
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 0.2 + Math.random() * 0.65;
      const pMat = new THREE.MeshStandardMaterial({
        color: petalColors[i % petalColors.length],
        emissive: petalColors[i % petalColors.length],
        emissiveIntensity: 0.25,
        roughness: 0.4,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(assets.petalGeo, pMat);
      mesh.position.set(x + Math.cos(ang) * dist, 0.18 + Math.random() * 0.28, z + Math.sin(ang) * dist);
      mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      const sz = 0.45 + Math.random() * 0.45;
      mesh.scale.setScalar(sz);
      this.scene.add(mesh);

      this._particles.push({
        mesh,
        vx: Math.cos(ang) * (0.55 + Math.random() * 1.15),
        vy: 1.35 + Math.random() * 1.45,
        vz: Math.sin(ang) * (0.55 + Math.random() * 1.15),
        rx: (Math.random() - 0.5) * 9,
        ry: (Math.random() - 0.5) * 9,
        rz: (Math.random() - 0.5) * 9,
        life: 0,
        maxLife: 0.78 + Math.random() * 0.35,
        gravity: 1.85,
        startScale: sz,
        endScale: sz * 0.35,
      });
    }
  }

  _ensureAudioCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this._audioCtx) {
      this._audioCtx = new AudioCtx();
    }
    if (this._audioCtx.state === 'suspended') {
      this._audioCtx.resume().catch(() => {});
    }
    return this._audioCtx;
  }

  /**
   * YON SU：アタックインパクト時の女の子の黄色い声援（大音量・抜け強化版）
   */
  playGirlCheer() {
    if (this.isMuted()) return;
    const ctx = this._ensureAudioCtx();
    if (!ctx) return;

    // 音割れを防ぎつつ音圧を大幅に上げるコンプレッサー＋マスターゲイン
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 6;
    comp.attack.value = 0.004;
    comp.release.value = 0.18;

    const master = ctx.createGain();
    master.gain.value = 1.15;
    comp.connect(master);
    master.connect(ctx.destination);

    // 12人の黄色い声援（インパクト直後から時間差で「キャーーッ！」と響かせる）
    const voiceCount = 12;
    const noiseLen = Math.floor(ctx.sampleRate * 1.4);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const noiseData = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }

    for (let i = 0; i < voiceCount; i++) {
      const startAt = ctx.currentTime + 0.04 + Math.random() * 0.26;
      const dur = 0.85 + Math.random() * 0.55;
      const endAt = startAt + dur;
      const baseFreq = 640 + Math.random() * 310;

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq * 0.84, startAt);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, startAt + 0.09);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.04, startAt + dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, endAt);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 6.5 + Math.random() * 2.5;
      lfoGain.gain.value = 18 + Math.random() * 14;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      // Q値をやや緩め(4.2〜5.5)にして声の通りと音量を大幅アップ
      const formants = [
        { f: 1080 + Math.random() * 190, q: 4.2, g: 0.95 },
        { f: 2450 + Math.random() * 380, q: 4.8, g: 1.25 },
        { f: 3450 + Math.random() * 420, q: 5.2, g: 0.85 },
      ];

      const voiceOut = ctx.createGain();
      voiceOut.gain.setValueAtTime(0.0001, startAt);
      voiceOut.gain.linearRampToValueAtTime(0.42, startAt + 0.05);
      voiceOut.gain.exponentialRampToValueAtTime(0.32, startAt + dur * 0.62);
      voiceOut.gain.exponentialRampToValueAtTime(0.0001, endAt);

      for (const fm of formants) {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(fm.f, startAt);
        bp.Q.value = fm.q;
        const fg = ctx.createGain();
        fg.gain.value = fm.g;
        osc.connect(bp);
        bp.connect(fg);
        fg.connect(voiceOut);
      }

      // 「キャッ！」の息アタック＋歓声の高域空気感
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const nbp = ctx.createBiquadFilter();
      nbp.type = 'bandpass';
      nbp.frequency.value = 2900 + Math.random() * 900;
      nbp.Q.value = 2.0;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, startAt);
      ng.gain.linearRampToValueAtTime(0.28, startAt + 0.035);
      ng.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.45);
      noise.connect(nbp);
      nbp.connect(ng);
      ng.connect(voiceOut);

      if (ctx.createStereoPanner) {
        const pan = ctx.createStereoPanner();
        pan.pan.value = (Math.random() * 2 - 1) * 0.7;
        voiceOut.connect(pan);
        pan.connect(comp);
      } else {
        voiceOut.connect(comp);
      }

      osc.start(startAt);
      lfo.start(startAt);
      noise.start(startAt);
      osc.stop(endAt + 0.05);
      lfo.stop(endAt + 0.05);
      noise.stop(startAt + 0.48);
    }
  }

  /* ========================================================================
   * 毎フレーム更新
   * ======================================================================== */

  update(dt, ballPos = null, ballVel = null) {
    if (dt <= 0) return;
    this._time += dt;

    // 1. YUTA 金ボールオーラ
    if (this.goldBallActive && ballPos) {
      this.goldBallGroup.visible = true;
      this.goldBallGroup.position.set(ballPos.x, ballPos.y, ballPos.z);
      const pulse = 1.0 + Math.sin(this._time * 24) * 0.16;
      this._goldOuterMesh.scale.setScalar(0.28 * pulse);
      this._goldHaloRing.rotation.x = this._time * 4.5;
      this._goldHaloRing.rotation.y = this._time * 3.1;

      if (Math.random() < dt * 22) {
        this._spawnParticle({
          x: ballPos.x + (Math.random() - 0.5) * 0.22,
          y: ballPos.y + (Math.random() - 0.5) * 0.22,
          z: ballPos.z + (Math.random() - 0.5) * 0.22,
          vx: (Math.random() - 0.5) * 0.7,
          vy: 0.4 + Math.random() * 0.6,
          vz: (Math.random() - 0.5) * 0.7,
          color: 0xfef08a,
          startScale: 0.045,
          endScale: 0.004,
          maxLife: 0.34,
          gravity: -0.2,
          additive: true,
        });
      }
    } else {
      this.goldBallGroup.visible = false;
    }

    // 1.5. DIMAS 氷結ボール
    if (this.iceBallActive && ballPos) {
      this.iceBallGroup.visible = true;
      this.iceBallGroup.position.set(ballPos.x, ballPos.y, ballPos.z);
      this.iceBallGroup.rotation.y += dt * 2.2;
      this.iceBallGroup.rotation.x += dt * 1.4;
      const pulse = 1.0 + Math.sin(this._time * 16) * 0.1;
      this._iceAuraMesh.scale.setScalar(0.32 * pulse);

      if (Math.random() < dt * 24) {
        this._spawnParticle({
          x: ballPos.x + (Math.random() - 0.5) * 0.28,
          y: ballPos.y + (Math.random() - 0.5) * 0.28,
          z: ballPos.z + (Math.random() - 0.5) * 0.28,
          vx: (Math.random() - 0.5) * 0.5,
          vy: -0.35 - Math.random() * 0.5,
          vz: (Math.random() - 0.5) * 0.5,
          color: Math.random() < 0.5 ? 0xe0f2fe : 0x7dd3fc,
          startScale: 0.045,
          endScale: 0.006,
          maxLife: 0.42,
          gravity: 0.4,
          additive: true,
        });
      }
    } else {
      this.iceBallGroup.visible = false;
    }

    // 2. SYAHIR / AZLAN 緑の神龍ドラゴン軌道
    if (this.dragonActive && ballPos && ballVel) {
      const dir = new THREE.Vector3(ballVel.vx, ballVel.vy, ballVel.vz);
      const speed = dir.length();
      if (speed > 0.05) {
        dir.divideScalar(speed);
      } else {
        dir.set(0, 0, -1);
      }

      this.dragonGroup.visible = true;
      this.dragonHead.position.set(ballPos.x, ballPos.y, ballPos.z);
      this.dragonHead.lookAt(ballPos.x + dir.x, ballPos.y + dir.y, ballPos.z + dir.z);

      // 髭を風になびかせる
      for (const w of this._dragonWhiskers) {
        w.group.rotation.y = Math.sin(this._time * 18 + w.side) * 0.22;
        w.group.rotation.z = Math.cos(this._time * 14) * 0.12;
      }

      // 軌跡履歴を細かい間隔で記録
      const head = this._dragonHistory[0];
      if (!head || Math.hypot(ballPos.x - head.x, ballPos.y - head.y, ballPos.z - head.z) >= 0.085) {
        this._dragonHistory.unshift({ x: ballPos.x, y: ballPos.y, z: ballPos.z });
        if (this._dragonHistory.length > 36) {
          this._dragonHistory.pop();
        }
      }

      // 各胴体節をうねらせながら、1つ前の節の方へ滑らかに向けて連結
      let prevX = ballPos.x;
      let prevY = ballPos.y;
      let prevZ = ballPos.z;

      for (let i = 0; i < this._dragonSegments.length; i++) {
        const seg = this._dragonSegments[i];
        const histIdx = Math.min(this._dragonHistory.length - 1, Math.floor((i + 1) * 1.25));
        const pt = this._dragonHistory[histIdx];
        const amp = 0.055 + i * 0.008;
        const waveX = Math.sin(this._time * 22 - i * 0.52) * amp;
        const waveY = Math.cos(this._time * 17 - i * 0.42) * (amp * 0.55);

        let sx;
        let sy;
        let sz;
        if (pt && this._dragonHistory.length > i + 1) {
          sx = pt.x + waveX;
          sy = pt.y + waveY;
          sz = pt.z;
        } else {
          const back = (i + 1) * 0.16;
          sx = ballPos.x - dir.x * back + waveX;
          sy = ballPos.y - dir.y * back + waveY;
          sz = ballPos.z - dir.z * back;
        }

        seg.position.set(sx, sy, sz);
        seg.lookAt(prevX, prevY, prevZ);

        prevX = sx;
        prevY = sy;
        prevZ = sz;
      }

      // 神龍の緑・金オーラの粒子
      this._dragonSparkTimer -= dt;
      if (this._dragonSparkTimer <= 0) {
        this._dragonSparkTimer = 0.03;
        this._spawnParticle({
          x: ballPos.x + (Math.random() - 0.5) * 0.3,
          y: ballPos.y + (Math.random() - 0.5) * 0.3,
          z: ballPos.z + (Math.random() - 0.5) * 0.3,
          vx: -dir.x * 1.2 + (Math.random() - 0.5) * 1.1,
          vy: (Math.random() - 0.25) * 1.1,
          vz: -dir.z * 1.2 + (Math.random() - 0.5) * 1.1,
          color: Math.random() < 0.55 ? 0x4ade80 : 0xfef08a,
          startScale: 0.055,
          endScale: 0.005,
          maxLife: 0.32,
          gravity: 0.6,
          additive: true,
        });
      }
    } else if (this.dragonActive) {
      this.dragonGroup.visible = false;
    }

    // 3. PORNCHAI ボールのロケット（極太プラズマ炎＋マッハコーン＋濃密排煙＆火花）
    if (this.rocketActive && ballPos && ballVel) {
      const dir = new THREE.Vector3(ballVel.vx, ballVel.vy, ballVel.vz);
      const speed = dir.length();
      if (speed > 0.05) {
        dir.divideScalar(speed);
      } else {
        dir.set(0, 0, -1);
      }

      this.rocketGroup.visible = true;
      this.rocketGroup.position.set(
        ballPos.x - dir.x * 0.18,
        ballPos.y - dir.y * 0.18,
        ballPos.z - dir.z * 0.18
      );
      this.rocketGroup.quaternion.setFromUnitVectors(UP_VEC, dir);

      // 極太噴射炎をダイナミックに脈動
      const lenPulse = 0.92 + Math.sin(this._time * 55) * 0.16 + Math.random() * 0.32;
      const widthPulse = 0.95 + Math.cos(this._time * 42) * 0.12;
      this._rocketFlamePivot.scale.set(widthPulse, lenPulse, widthPulse);
      this._rocketFlameInner.scale.set(1, 0.85 + Math.random() * 0.45, 1);

      // ショックダイヤモンド脈動＆マッハコーン揺らぎ
      for (let d = 0; d < this._rocketDiamonds.length; d++) {
        const ds = 0.85 + Math.sin(this._time * 65 - d * 1.4) * 0.28;
        this._rocketDiamonds[d].scale.set(ds, ds * 1.55, ds);
      }
      const machPulse = 0.94 + Math.sin(this._time * 38) * 0.08;
      this._rocketMachCone.scale.set(machPulse, 1, machPulse);
      this._rocketMachRing.scale.setScalar(machPulse);
      this._rocketLight.intensity = 3.8 + Math.random() * 1.6;

      // 濃密な推進炎・白煙・火花の3種パーティクルを噴射
      this._rocketSmokeTimer -= dt;
      if (this._rocketSmokeTimer <= 0) {
        this._rocketSmokeTimer = 0.015;
        const nozzleX = ballPos.x - dir.x * 0.86;
        const nozzleY = ballPos.y - dir.y * 0.86;
        const nozzleZ = ballPos.z - dir.z * 0.86;

        // 大きく広がる白煙雲
        this._spawnParticle({
          x: nozzleX + (Math.random() - 0.5) * 0.16,
          y: nozzleY + (Math.random() - 0.5) * 0.16,
          z: nozzleZ + (Math.random() - 0.5) * 0.16,
          vx: -dir.x * 2.2 + (Math.random() - 0.5) * 1.3,
          vy: (Math.random() - 0.15) * 1.1,
          vz: -dir.z * 2.2 + (Math.random() - 0.5) * 1.3,
          color: 0xe2e8f0,
          startScale: 0.18,
          endScale: 0.48,
          maxLife: 0.48,
          gravity: -0.9,
          additive: false,
        });

        // 高輝度の噴射火球＋火花
        this._spawnParticle({
          x: nozzleX + (Math.random() - 0.5) * 0.12,
          y: nozzleY + (Math.random() - 0.5) * 0.12,
          z: nozzleZ + (Math.random() - 0.5) * 0.12,
          vx: -dir.x * 4.5 + (Math.random() - 0.5) * 2.2,
          vy: (Math.random() - 0.3) * 1.8,
          vz: -dir.z * 4.5 + (Math.random() - 0.5) * 2.2,
          color: Math.random() < 0.45 ? 0xfef08a : 0xf97316,
          startScale: 0.12,
          endScale: 0.01,
          maxLife: 0.28,
          gravity: 2.2,
          additive: true,
        });
      }
    } else if (this.rocketActive) {
      this.rocketGroup.visible = false;
    }

    // 4. PATTAWEE 1秒フラワー更新（花びらがふわっと開く開花アニメーション付き）
    for (let i = this._flowers.length - 1; i >= 0; i--) {
      const f = this._flowers[i];
      f.life += dt;
      const p = f.life / f.duration;
      if (p >= 1) {
        this.scene.remove(f.group);
        this._flowers.splice(i, 1);
        continue;
      }

      // 全体スケール：パッと伸びて少し弾み、最後にすっと引く
      let s;
      if (p < 0.2) {
        const t = p / 0.2;
        s = (1 - Math.pow(1 - t, 3)) * 1.12;
      } else if (p < 0.32) {
        const t = (p - 0.2) / 0.12;
        s = 1.12 - t * 0.12;
      } else if (p < 0.8) {
        s = 1.0 + Math.sin(p * Math.PI * 5) * 0.03;
      } else {
        const t = (p - 0.8) / 0.2;
        s = Math.max(0.001, 1.0 - t * t);
      }
      f.group.scale.setScalar(s);
      f.group.rotation.y += dt * 0.42;

      // 蕾→満開へ花びらを開くモーション
      if (f.petalRefs) {
        const openEase = Math.min(1, p / 0.34);
        const eased = 1 - Math.pow(1 - openEase, 3);
        for (let k = 0; k < f.petalRefs.length; k++) {
          const ref = f.petalRefs[k];
          ref.mesh.rotation.x = THREE.MathUtils.lerp(ref.closedTilt, ref.openTilt, eased);
        }
      }
    }

    // 5. パーティクル（氷破片の回転も含む）更新
    for (let i = this._particles.length - 1; i >= 0; i--) {
      const pt = this._particles[i];
      pt.life += dt;
      const p = pt.life / pt.maxLife;
      if (p >= 1) {
        this.scene.remove(pt.mesh);
        if (pt.mesh.material) pt.mesh.material.dispose();
        this._particles.splice(i, 1);
        continue;
      }

      pt.vy -= pt.gravity * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;

      if (pt.rx) pt.mesh.rotation.x += pt.rx * dt;
      if (pt.ry) pt.mesh.rotation.y += pt.ry * dt;
      if (pt.rz) pt.mesh.rotation.z += pt.rz * dt;

      const s = Math.max(0.001, THREE.MathUtils.lerp(pt.startScale, pt.endScale, p));
      if (pt.preserveAspect) {
        pt.mesh.scale.set(s * 0.65, s * 1.45, s * 0.5);
      } else {
        pt.mesh.scale.setScalar(s);
      }

      if (pt.mesh.material) {
        pt.mesh.material.opacity = Math.max(0, 1 - p);
      }
    }
  }

  _spawnParticle({
    x,
    y,
    z,
    vx,
    vy,
    vz,
    color,
    startScale,
    endScale,
    maxLife,
    gravity,
    additive,
  }) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.95,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this._sphereGeo, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(startScale);
    this.scene.add(mesh);

    this._particles.push({
      mesh,
      vx,
      vy,
      vz,
      life: 0,
      maxLife,
      gravity,
      startScale,
      endScale,
    });
  }
}
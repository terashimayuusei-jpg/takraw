import * as THREE from 'three';
import { COURT, NET } from '../config.js';

/**
 * ステージごとのコート・会場建築・ライティング・観客を構築・切替するビルダー
 * - stage_1_local     : 狭い市民体育館（観客 数人）
 * - stage_2_japan     : 日本の学校体育館（観客 0人）
 * - stage_3_indonesia : 立体的な古代石造遺跡のふもと（観光客）
 * - stage_4_korea     : リアルな狭い夜の商店街・屋台・ネオン（商店街の人だかり）
 * - stage_5_malaysia  : クアラルンプール超高層ビル屋内パノラマコート（夜景一望）
 * - stage_6_thailand  : Terminal 21 キングスカップ世界選手権特設会場（超満員）
 * - stage_7_alien     : 宇宙に浮かぶクリスタル小惑星（UFO・地球・宇宙人ギャラリー）
 */
export class CourtBuilder {
  /**
   * @param {THREE.Scene} scene
   * @param {THREE.WebGLRenderer} renderer
   */
  constructor(scene, renderer) {
    this.scene = scene;
    this.maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.root = new THREE.Group();
    this.root.name = 'VenueRoot';

    this.stageGroup = new THREE.Group();
    this.stageGroup.name = 'DynamicStageEnvironment';
    this.root.add(this.stageGroup);

    this.currentStageKey = null;
    this._woodTextures = null;
    this._cachedTextures = new Set();

    // 観客・アニメーション状態
    this._crowdSystem = null;
    this._crowdTime = 0;
    this._cheerTimer = 0;
    this._cheerStrength = 0;
    this._isEndlessMode = false;
    this._endlessWins = 0;
    this._animItems = [];
    this._animItems = [];
    this._tmpV1 = new THREE.Vector3();
    this._tmpV2 = new THREE.Vector3();
    this._tmpDir = new THREE.Vector3();
    this._zAxis = new THREE.Vector3(0, 0, 1);
  }

  build(initialStageId = 'stage_1_local') {
    if (!this.netGroup) {
      this._buildNetAndPosts();
    }
    if (!this.root.parent) {
      this.scene.add(this.root);
    }
    this.setStage(initialStageId);
    return this.root;
  }

  /**
   * ステージIDに応じてコート・会場・空・観客を切り替え
   * @param {string|number} stageId
   */
  setStage(stageId) {
    const key = this._resolveStageKey(stageId);
    if (this.currentStageKey === key && this.stageGroup.children.length > 0) {
      return;
    }
    this.currentStageKey = key;
    this._clearStageGroup();

    switch (key) {
      case 'stage_2_japan':
        this._buildStageJapanGym();
        break;
      case 'stage_3_indonesia':
        this._buildStageIndonesiaRuins();
        break;
      case 'stage_4_korea':
        this._buildStageKoreaStreet();
        break;
      case 'stage_5_malaysia':
        this._buildStageMalaysiaIndoorTower();
        break;
      case 'stage_6_thailand':
        this._buildStageThailandTerminal21();
        break;
      case 'stage_7_alien':
        this._buildStageSpacePlanet();
        break;
      case 'minigame_gym':
        this._buildStageMinigameGym();
        break;
      case 'stage_1_local':
      default:
        this._buildStageLocal();
        break;
    }
  }

  /**
   * 得点時などに観客を盛り上げる
   * @param {number} strength
   */
  triggerCrowdCheer(strength = 1.0) {
    this._cheerTimer = Math.max(this._cheerTimer, 1.8);
    this._cheerStrength = Math.max(this._cheerStrength, Math.min(1.6, strength));
  }

  /**
   * エンドレスモードの勝数に応じて観客人数とテンションを更新する
   * @param {number} wins 連勝数（0〜）
   * @param {boolean} active エンドレスモード中なら true（通常モードへ戻す時は false）
   */
  setEndlessProgress(wins = 0, active = true) {
    this._isEndlessMode = Boolean(active);
    this._endlessWins = Math.max(0, Math.floor(Number(wins) || 0));
    this._applyCrowdVisibility();
  }

  _applyCrowdVisibility() {
    const sys = this._crowdSystem;
    if (!sys || !sys.people) return;

    const total = sys.people.length;
    let visibleCount = total;

    if (this._isEndlessMode) {
      // 0勝で約18%（最低10人）からスタートし、7勝で100%超満員になるカーブ
      const ratio = Math.min(1, 0.18 + this._endlessWins * 0.12);
      visibleCount = Math.max(Math.min(10, total), Math.round(total * ratio));
    }

    sys.visibleCount = visibleCount;

    if (sys.mode === 'alien_octopus') {
      sys.mantleInst.count = visibleCount;
      sys.collarInst.count = visibleCount;
      sys.mouthInst.count = visibleCount;
      sys.eyeLInst.count = visibleCount;
      sys.eyeRInst.count = visibleCount;
      sys.pupilLInst.count = visibleCount;
      sys.pupilRInst.count = visibleCount;
      sys.tentacleInst.count = visibleCount * 6;
      return;
    }

    sys.bodyInst.count = visibleCount;
    sys.legInst.count = visibleCount;
    sys.headInst.count = visibleCount;
    sys.armLInst.count = visibleCount;
    sys.armRInst.count = visibleCount;

    if (sys.hatInst) {
      let c = 0;
      while (c < sys.hatIndices.length && sys.hatIndices[c] < visibleCount) c++;
      sys.hatInst.count = c;
    }
    if (sys.stickInst) {
      let c = 0;
      while (c < sys.stickIndices.length && sys.stickIndices[c] < visibleCount) c++;
      sys.stickInst.count = c;
    }
  }

  /**
   * 毎フレーム更新（観客・炎・ライトビーム・惑星・UFOアニメーション）
   * @param {number} dt
   */
  update(dt) {
    if (!dt || dt <= 0) return;
    this._crowdTime += dt;

    if (this._cheerTimer > 0) {
      this._cheerTimer = Math.max(0, this._cheerTimer - dt);
      if (this._cheerTimer === 0) {
        this._cheerStrength = 0;
      }
    }

    if (this._crowdSystem) {
      this._updateCrowdMatrices();
    }

    for (const item of this._animItems) {
      if (item.type === 'orbit') {
        item.angle += item.speed * dt;
        item.obj.position.set(
          Math.cos(item.angle) * item.radius,
          item.baseY + Math.sin(this._crowdTime * 1.4 + item.phase) * item.bobAmp,
          Math.sin(item.angle) * item.radius + item.centerZ
        );
        item.obj.rotation.y += dt * 1.1;
      } else if (item.type === 'float') {
        item.obj.position.y =
          item.baseY + Math.sin(this._crowdTime * item.speed + item.phase) * item.amp;
        item.obj.rotation.y += item.rotSpeed * dt;
      } else if (item.type === 'rotate') {
        item.obj.rotation.y += item.speed * dt;
      } else if (item.type === 'flicker') {
        const wave =
          Math.sin(this._crowdTime * 13.0 + item.phase) * 0.14 +
          Math.sin(this._crowdTime * 27.0 + item.phase * 1.7) * 0.08;
        if (item.light) {
          item.light.intensity = item.baseIntensity * (1 + wave);
        }
        if (item.obj) {
          const s = 1 + wave * 0.8;
          item.obj.scale.set(1 + wave * 0.35, s, 1 + wave * 0.35);
        }
      } else if (item.type === 'workout_bench') {
        const lift = 0.5 - 0.5 * Math.cos(this._crowdTime * item.speed + item.phase);
        const barY = 0.78 + lift * 0.44;
        item.barbell.position.y = barY;
        const elbowY = 0.48 + lift * 0.36;
        const elbowXOff = 0.44 - lift * 0.08;
        for (const side of [-1, 1]) {
          const shoulder = this._tmpV1.set(side * 0.23, 0.58, -0.2);
          const elbow = this._tmpV2.set(side * elbowXOff, elbowY, -0.2);
          this._orientLimbLocal(side < 0 ? item.uArmL : item.uArmR, shoulder, elbow);
          const hand = this._tmpV1.set(side * 0.36, barY, -0.2);
          this._orientLimbLocal(side < 0 ? item.fArmL : item.fArmR, elbow, hand);
        }
      } else if (item.type === 'workout_curl') {
        const isPress = item.variant === 'press';
        for (const side of [-1, 1]) {
          const phaseOffset = !isPress && side > 0 ? Math.PI : 0;
          const lift = 0.5 - 0.5 * Math.cos(this._crowdTime * item.speed + item.phase + phaseOffset);
          const shoulder = this._tmpV1.set(side * 0.24, 1.38, 0.0);
          let elbow;
          let handX;
          let handY;
          let handZ;
          if (isPress) {
            elbow = this._tmpV2.set(side * (0.38 - lift * 0.07), 1.24 + lift * 0.36, 0.04);
            handX = side * (0.4 - lift * 0.1);
            handY = 1.54 + lift * 0.4;
            handZ = 0.07;
          } else {
            elbow = this._tmpV2.set(side * 0.26, 1.04, 0.03 + lift * 0.04);
            const ang = -0.25 + lift * 2.15;
            handX = side * 0.26;
            handY = 1.04 - Math.cos(ang) * 0.31;
            handZ = 0.05 + Math.sin(ang) * 0.31;
          }
          this._orientLimbLocal(side < 0 ? item.uArmL : item.uArmR, shoulder, elbow);
          const hand = this._tmpV1.set(handX, handY, handZ);
          this._orientLimbLocal(side < 0 ? item.fArmL : item.fArmR, elbow, hand);
          const db = side < 0 ? item.dbL : item.dbR;
          db.position.set(handX, handY, handZ);
          db.rotation.z = isPress ? 0 : side * 0.1;
        }
      } else if (item.type === 'workout_squat') {
        const depth = 0.5 - 0.5 * Math.cos(this._crowdTime * item.speed + item.phase);
        const hipY = 0.9 - depth * 0.34;
        const hipZ = -depth * 0.14;
        const shY = hipY + 0.52 - depth * 0.05;
        const shZ = hipZ + depth * 0.16;

        item.torso.position.set(0, (hipY + shY) * 0.5, (hipZ + shZ) * 0.5);
        item.torso.rotation.x = depth * 0.32;
        item.head.position.set(0, shY + 0.18, shZ + 0.04);
        item.barbell.position.set(0, shY + 0.04, shZ - 0.08);

        for (const side of [-1, 1]) {
          const hip = this._tmpV1.set(side * 0.13, hipY, hipZ);
          const knee = this._tmpV2.set(side * 0.16, 0.47 - depth * 0.04, 0.04 + depth * 0.22);
          this._orientLimbLocal(side < 0 ? item.thighL : item.thighR, hip, knee);
          const ankle = this._tmpV1.set(side * 0.15, 0.06, 0.0);
          this._orientLimbLocal(side < 0 ? item.shinL : item.shinR, knee, ankle);

          const shoulder = this._tmpV1.set(side * 0.22, shY - 0.02, shZ);
          const elbow = this._tmpV2.set(side * 0.42, shY - 0.16, shZ - 0.14);
          this._orientLimbLocal(side < 0 ? item.uArmL : item.uArmR, shoulder, elbow);
          const grip = this._tmpV1.set(side * 0.46, shY + 0.04, shZ - 0.08);
          this._orientLimbLocal(side < 0 ? item.fArmL : item.fArmR, elbow, grip);
        }
      } else if (item.type === 'sweep') {
        item.obj.rotation.z = item.baseRotZ + Math.sin(this._crowdTime * item.speed + item.phase) * item.amp;
      }
      
    }
  }

  _resolveStageKey(stageId) {
    const key = String(stageId || 'stage_1_local').toLowerCase();
    if (key.includes('minigame') || key.includes('gym')) return 'minigame_gym';
    if (key.includes('japan') || key === '2') return 'stage_2_japan';
    if (key.includes('indonesia') || key === '3') return 'stage_3_indonesia';
    if (key.includes('korea') || key === '4') return 'stage_4_korea';
    if (key.includes('malaysia') || key === '5') return 'stage_5_malaysia';
    if (key.includes('thailand') || key === '6') return 'stage_6_thailand';
    if (key.includes('alien') || key.includes('space') || key === '7') return 'stage_7_alien';
    return 'stage_1_local';
  }

  _clearStageGroup() {
    this._crowdSystem = null;
    this._animItems = [];

    this.stageGroup.traverse((obj) => {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          for (const mapKey of ['map', 'roughnessMap', 'bumpMap', 'emissiveMap', 'alphaMap']) {
            if (m[mapKey] && !this._cachedTextures.has(m[mapKey])) {
              m[mapKey].dispose();
            }
          }
          m.dispose();
        }
      }
    });
    this.stageGroup.clear();
  }

  /* ==========================================================================
   * 共通ユーティリティ・ネット・コートライン・観客InstancedMesh
   * ========================================================================== */

  _makeSeededRand(seedInit) {
    let s = seedInit % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  _getWoodFloorTextures() {
    if (this._woodTextures) return this._woodTextures;

    const size = 1024;
    const colorCanvas = document.createElement('canvas');
    const roughCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');

    colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
    colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

    const cCtx = colorCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    cCtx.fillStyle = '#5e3c1e';
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgb(215, 215, 215)';
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(40, 40, 40)';
    bCtx.fillRect(0, 0, size, size);

    const rand = this._makeSeededRand(4219);
    const cols = 16;
    const plankW = size / cols;
    const rowsPerCol = 4;
    const plankH = size / rowsPerCol;
    const gap = 1.5;

    for (let col = 0; col < cols; col++) {
      const x = col * plankW;
      const yOffset = Math.floor(rand() * plankH);

      for (let row = -1; row <= rowsPerCol; row++) {
        const y = row * plankH + yOffset;
        const h = plankH;
        const hue = 31 + (rand() - 0.5) * 5;
        const sat = 46 + (rand() - 0.5) * 14;
        const light = 50 + (rand() - 0.5) * 11;

        cCtx.save();
        cCtx.beginPath();
        cCtx.rect(x + gap * 0.5, y + gap * 0.5, plankW - gap, h - gap);
        cCtx.clip();

        const grad = cCtx.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0, `hsl(${hue}, ${sat}%, ${light + 2.5}%)`);
        grad.addColorStop(0.5, `hsl(${hue}, ${sat}%, ${light}%)`);
        grad.addColorStop(1, `hsl(${hue}, ${sat}%, ${light - 2.5}%)`);
        cCtx.fillStyle = grad;
        cCtx.fillRect(x, y, plankW, h);

        const grainCount = 14 + Math.floor(rand() * 10);
        for (let g = 0; g < grainCount; g++) {
          const gx = x + rand() * plankW;
          const alpha = 0.04 + rand() * 0.07;
          cCtx.strokeStyle =
            rand() > 0.4
              ? `rgba(88, 48, 16, ${alpha})`
              : `rgba(255, 224, 175, ${alpha * 0.8})`;
          cCtx.lineWidth = 0.7 + rand() * 1.6;
          cCtx.beginPath();
          cCtx.moveTo(gx, y);
          cCtx.bezierCurveTo(
            gx + (rand() - 0.5) * 5,
            y + h * 0.33,
            gx + (rand() - 0.5) * 5,
            y + h * 0.66,
            gx + (rand() - 0.5) * 3,
            y + h
          );
          cCtx.stroke();
        }
        cCtx.restore();

        const roughVal = Math.floor(66 + rand() * 28);
        rCtx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
        rCtx.fillRect(x + gap * 0.5, y + gap * 0.5, plankW - gap, h - gap);

        const bumpVal = Math.floor(205 + rand() * 20);
        bCtx.fillStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
        bCtx.fillRect(x + gap * 0.6, y + gap * 0.6, plankW - gap * 1.2, h - gap * 1.2);
      }
    }

    const configure = (canvas, isColor) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = this.maxAnisotropy;
      if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
      this._cachedTextures.add(tex);
      return tex;
    };

    this._woodTextures = {
      map: configure(colorCanvas, true),
      roughnessMap: configure(roughCanvas, false),
      bumpMap: configure(bumpCanvas, false),
    };
    return this._woodTextures;
  }

  _buildCourtLines(options = {}) {
    const linesGroup = new THREE.Group();
    linesGroup.name = 'CourtLines';

    const lineY = 0.007;
    const lw = COURT.LINE_WIDTH;
    const hw = COURT.HALF_WIDTH;
    const hl = COURT.HALF_LENGTH;

    const lineMat = new THREE.MeshStandardMaterial({
      color: options.color ?? 0xf4f6f8,
      emissive: options.emissive ?? 0x000000,
      emissiveIntensity: options.emissiveIntensity ?? 0,
      roughness: 0.34,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const addRectLine = (width, length, x, z) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, length), lineMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, lineY, z);
      mesh.receiveShadow = true;
      linesGroup.add(mesh);
    };

    addRectLine(lw, COURT.LENGTH, -hw + lw * 0.5, 0);
    addRectLine(lw, COURT.LENGTH, hw - lw * 0.5, 0);
    addRectLine(COURT.WIDTH, lw, 0, -hl + lw * 0.5);
    addRectLine(COURT.WIDTH, lw, 0, hl - lw * 0.5);
    addRectLine(COURT.WIDTH, COURT.CENTER_LINE_WIDTH, 0, 0);

    const scGeo = new THREE.RingGeometry(
      COURT.SERVICE_CIRCLE_RADIUS,
      COURT.SERVICE_CIRCLE_RADIUS + lw,
      48
    );
    for (const zSign of [1, -1]) {
      const circle = new THREE.Mesh(scGeo, lineMat);
      circle.rotation.x = -Math.PI / 2;
      circle.position.set(0, lineY, zSign * COURT.SERVICE_CIRCLE_Z);
      circle.receiveShadow = true;
      linesGroup.add(circle);
    }

    const qrInner = COURT.QUARTER_CIRCLE_RADIUS;
    const qrOuter = qrInner + lw;
    const quarters = [
      { x: -hw, thetaStart: 0 },
      { x: hw, thetaStart: Math.PI * 0.5 },
      { x: hw, thetaStart: Math.PI },
      { x: -hw, thetaStart: Math.PI * 1.5 },
    ];
    for (const q of quarters) {
      const qGeo = new THREE.RingGeometry(qrInner, qrOuter, 32, 1, q.thetaStart, Math.PI * 0.5);
      const mesh = new THREE.Mesh(qGeo, lineMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(q.x, lineY, 0);
      mesh.receiveShadow = true;
      linesGroup.add(mesh);
    }

    this.stageGroup.add(linesGroup);
  }

  _createNetTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const cells = 4;
    const step = size / cells;

    ctx.strokeStyle = 'rgba(34, 28, 26, 0.96)';
    ctx.lineWidth = 5.5;
    for (let i = 0; i <= cells; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(135, 118, 108, 0.55)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i <= cells; i++) {
      const p = i * step - 0.8;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(22, 18, 16, 0.98)';
    for (let ix = 0; ix <= cells; ix++) {
      for (let iy = 0; iy <= cells; iy++) {
        ctx.beginPath();
        ctx.arc(ix * step, iy * step, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    tex.repeat.set(22, 2.5);
    this._cachedTextures.add(tex);
    return tex;
  }

  _buildNetAndPosts() {
    const netGroup = new THREE.Group();
    netGroup.name = 'NetAssembly';

    const netCenterY = NET.BOTTOM_Y + NET.BAND_HEIGHT * 0.5;
    const postX = COURT.HALF_WIDTH + NET.POST_OFFSET;

    const netTex = this._createNetTexture();
    const netMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(COURT.WIDTH, NET.BAND_HEIGHT),
      new THREE.MeshStandardMaterial({
        map: netTex,
        transparent: true,
        alphaTest: 0.3,
        side: THREE.DoubleSide,
        roughness: 0.85,
        metalness: 0.0,
      })
    );
    netMesh.position.set(0, netCenterY, 0);
    netMesh.castShadow = true;
    netGroup.add(netMesh);

    const tapeMat = new THREE.MeshStandardMaterial({
      color: 0xf5f7fa,
      roughness: 0.58,
      metalness: 0.02,
    });

    const topTape = new THREE.Mesh(
      new THREE.BoxGeometry(COURT.WIDTH + 0.04, NET.TOP_TAPE_HEIGHT, 0.014),
      tapeMat
    );
    topTape.position.set(0, NET.HEIGHT - NET.TOP_TAPE_HEIGHT * 0.5, 0);
    topTape.castShadow = true;
    netGroup.add(topTape);

    const botTape = new THREE.Mesh(
      new THREE.BoxGeometry(COURT.WIDTH + 0.04, NET.BOTTOM_TAPE_HEIGHT, 0.012),
      tapeMat
    );
    botTape.position.set(0, NET.BOTTOM_Y + NET.BOTTOM_TAPE_HEIGHT * 0.5, 0);
    botTape.castShadow = true;
    netGroup.add(botTape);

    const sideTapeGeo = new THREE.BoxGeometry(NET.SIDE_TAPE_WIDTH, NET.BAND_HEIGHT, 0.014);
    for (const sign of [-1, 1]) {
      const sideTape = new THREE.Mesh(sideTapeGeo, tapeMat);
      sideTape.position.set(sign * COURT.HALF_WIDTH, netCenterY, 0);
      sideTape.castShadow = true;
      netGroup.add(sideTape);
    }

    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xb8c0cc,
      roughness: 0.35,
      metalness: 0.8,
    });
    const wireGeo = new THREE.CylinderGeometry(0.004, 0.004, postX * 2, 8);
    wireGeo.rotateZ(Math.PI / 2);

    const topWire = new THREE.Mesh(wireGeo, wireMat);
    topWire.position.set(0, NET.HEIGHT - 0.015, 0);
    const botWire = new THREE.Mesh(wireGeo, wireMat);
    botWire.position.set(0, NET.BOTTOM_Y + 0.015, 0);
    netGroup.add(topWire, botWire);

    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xd0d7e2,
      roughness: 0.28,
      metalness: 0.82,
    });
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x16243b,
      roughness: 0.62,
      metalness: 0.05,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x2a313d,
      roughness: 0.42,
      metalness: 0.72,
    });

    const postGeo = new THREE.CylinderGeometry(
      NET.POST_RADIUS,
      NET.POST_RADIUS,
      NET.POST_HEIGHT,
      16
    );
    const capGeo = new THREE.CylinderGeometry(
      NET.POST_RADIUS * 1.15,
      NET.POST_RADIUS * 1.15,
      0.03,
      16
    );
    const baseGeo = new THREE.CylinderGeometry(0.095, 0.11, 0.03, 16);
    const padGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.92, 16);

    for (const sign of [-1, 1]) {
      const px = sign * postX;
      const post = new THREE.Mesh(postGeo, steelMat);
      post.position.set(px, NET.POST_HEIGHT * 0.5, 0);
      post.castShadow = true;
      post.receiveShadow = true;
      netGroup.add(post);

      const cap = new THREE.Mesh(capGeo, darkMetalMat);
      cap.position.set(px, NET.POST_HEIGHT + 0.01, 0);
      netGroup.add(cap);

      const base = new THREE.Mesh(baseGeo, darkMetalMat);
      base.position.set(px, 0.015, 0);
      base.receiveShadow = true;
      netGroup.add(base);

      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(px, 0.5, 0);
      pad.castShadow = true;
      netGroup.add(pad);
    }

    const winch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.1), darkMetalMat);
    winch.position.set(postX + 0.06, 1.12, 0);
    netGroup.add(winch);

    this.netGroup = netGroup;
    this.root.add(netGroup);
  }

  _createTextSignTexture(lines, {
    width = 512,
    height = 256,
    bg = '#0f172a',
    bg2 = null,
    border = '#facc15',
    textColor = '#ffffff',
    subColor = '#fde047',
    glow = false,
    vertical = false,
  } = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (bg2) {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, bg);
      grad.addColorStop(1, bg2);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = bg;
    }
    ctx.fillRect(0, 0, width, height);

    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = Math.max(6, Math.round(Math.min(width, height) * 0.05));
      ctx.strokeRect(10, 10, width - 20, height - 20);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (vertical) {
      const chars = lines[0].split('');
      const step = (height - 40) / Math.max(1, chars.length);
      const fontSize = Math.min(width * 0.62, step * 0.82);
      ctx.font = `900 ${Math.round(fontSize)}px "Malgun Gothic", "Hiragino Sans", sans-serif`;
      ctx.fillStyle = textColor;
      if (glow) {
        ctx.shadowColor = border || textColor;
        ctx.shadowBlur = 18;
      }
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, width * 0.5, 20 + (idx + 0.5) * step);
      });
    } else {
      const count = lines.length;
      lines.forEach((line, i) => {
        const y = ((i + 0.5) / count) * height;
        const fontSize = Math.round((height / count) * (i === 0 ? 0.52 : 0.36));
        ctx.font = `900 ${fontSize}px "Arial Narrow", "Malgun Gothic", "Hiragino Sans", sans-serif`;
        ctx.fillStyle = i === 0 ? textColor : subColor;
        if (glow) {
          ctx.shadowColor = border || textColor;
          ctx.shadowBlur = 16;
        }
        ctx.fillText(line, width * 0.5, y);
        ctx.shadowBlur = 0;
      });
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    return tex;
  }

  /**
   * 立体ディテール強化版・InstancedMesh観客ビルダー（胴体・頭・両腕・脚・帽子・応援グッズ）
   */
  /**
   * 立体ディテール強化版・InstancedMesh観客ビルダー
   * - 通常観客：胴体・脚・頭・両腕・帽子・応援スティック
   * - 宇宙人（isAlien: true）：大きなタコ頭・ギョロ目・タコ口・うねる6本の触手
   */
  _addSpectators(people, { isAlien = false } = {}) {
    if (!people || people.length === 0) return;

    // 元の配列を壊さないようコピーし、勝数が増えたときに「前列＋会場全体に自然に広がる」順番へ整列
    const randOrder = this._makeSeededRand(999);
    const ordered = people.slice();

    // 人数が少ないステージ（地方大会など）でもエンドレスで増えるよう、外周立ち見プールを補強
    if (this._isEndlessMode && !isAlien && ordered.length < 120) {
      const extraShirts = [0xfacc15, 0xef4444, 0x3b82f6, 0x10b981, 0xf8fafc, 0xf97316, 0xa855f7];
      const extraSkins = [0xe2b896, 0xd6a17c, 0xc68960];
      const extraSticks = [0xfacc15, 0x38bdf8, 0xf43f5e, 0x4ade80];
      for (let i = 0; i < 110; i++) {
        const side = i % 3; // 0:左, 1:右, 2:奥
        let x, z, rotY;
        if (side === 0) {
          x = -8.4 - Math.floor(i / 30) * 0.72;
          z = -7.8 + ((i * 1.37) % 15.6);
          rotY = Math.PI * 0.5;
        } else if (side === 1) {
          x = 8.4 + Math.floor(i / 30) * 0.72;
          z = -7.8 + ((i * 1.37) % 15.6);
          rotY = -Math.PI * 0.5;
        } else {
          x = -6.8 + ((i * 1.43) % 13.6);
          z = -11.2 - Math.floor(i / 36) * 0.72;
          rotY = 0;
        }
        ordered.push({
          x,
          y: 0,
          z,
          rotY,
          seated: false,
          shirtColor: extraShirts[Math.floor(randOrder() * extraShirts.length)],
          skinColor: extraSkins[Math.floor(randOrder() * extraSkins.length)],
          hatColor: randOrder() > 0.85 ? 0xfacc15 : null,
          stickColor: randOrder() > 0.65 ? extraSticks[Math.floor(randOrder() * extraSticks.length)] : null,
          phase: randOrder() * Math.PI * 2,
        });
      }
    }

    // コート中心に近い人ほど早く現れつつ、適度にバラけるようにスコア順ソート
    ordered.sort((a, b) => {
      const distA = Math.hypot(a.x, a.z * 0.6) + randOrder() * 9.0;
      const distB = Math.hypot(b.x, b.z * 0.6) + randOrder() * 9.0;
      return distA - distB;
    });
    people = ordered;

    const n = people.length;
    const c = new THREE.Color();

    if (isAlien) {
      const skinMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.34,
        metalness: 0.12,
      });
      const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
      const mouthMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });

      // タコのぷっくり大きな頭（マントル）・首元・突き出た丸い口
      const mantleGeo = new THREE.SphereGeometry(0.25, 12, 10);
      const collarGeo = new THREE.SphereGeometry(0.16, 10, 8);
      const mouthGeo = new THREE.TorusGeometry(0.048, 0.02, 7, 12);
      const eyeGeo = new THREE.SphereGeometry(0.068, 8, 6);
      const pupilGeo = new THREE.SphereGeometry(0.036, 6, 6);

      // 6本の触手（原点を付け根にし、-Y方向へ先細りで伸びる）
      const tentacleGeo = new THREE.ConeGeometry(0.056, 0.58, 7);
      tentacleGeo.rotateX(Math.PI);
      tentacleGeo.translate(0, -0.27, 0);

      const mantleInst = new THREE.InstancedMesh(mantleGeo, skinMat, n);
      const collarInst = new THREE.InstancedMesh(collarGeo, skinMat, n);
      const mouthInst = new THREE.InstancedMesh(mouthGeo, mouthMat, n);
      const eyeLInst = new THREE.InstancedMesh(eyeGeo, eyeWhiteMat, n);
      const eyeRInst = new THREE.InstancedMesh(eyeGeo, eyeWhiteMat, n);
      const pupilLInst = new THREE.InstancedMesh(pupilGeo, pupilMat, n);
      const pupilRInst = new THREE.InstancedMesh(pupilGeo, pupilMat, n);
      const tentacleInst = new THREE.InstancedMesh(tentacleGeo, skinMat, n * 6);

      for (let i = 0; i < n; i++) {
        const p = people[i];
        const baseHex = p.skinColor ?? 0xe11d74;
        mantleInst.setColorAt(i, c.setHex(baseHex));
        collarInst.setColorAt(i, c.setHex(baseHex));
        // 口はやや濃い同系色
        mouthInst.setColorAt(i, c.setHex(baseHex).multiplyScalar(0.68));
        for (let k = 0; k < 6; k++) {
          tentacleInst.setColorAt(i * 6 + k, c.setHex(baseHex));
        }
      }
      mantleInst.instanceColor.needsUpdate = true;
      collarInst.instanceColor.needsUpdate = true;
      mouthInst.instanceColor.needsUpdate = true;
      tentacleInst.instanceColor.needsUpdate = true;

      this.stageGroup.add(
        mantleInst,
        collarInst,
        mouthInst,
        eyeLInst,
        eyeRInst,
        pupilLInst,
        pupilRInst,
        tentacleInst
      );

      const dummy = new THREE.Object3D();
      dummy.rotation.order = 'YXZ';

      this._crowdSystem = {
        mode: 'alien_octopus',
        people,
        mantleInst,
        collarInst,
        mouthInst,
        eyeLInst,
        eyeRInst,
        pupilLInst,
        pupilRInst,
        tentacleInst,
        dummy,
      };
      this._applyCrowdVisibility();
      this._updateCrowdMatrices();
      this._updateCrowdMatrices();
      return;
    }

    // ===== 通常観客 =====
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.7,
      metalness: 0.04,
    });

    const bodyGeo = new THREE.BoxGeometry(0.38, 0.52, 0.23);
    const legGeo = new THREE.BoxGeometry(0.32, 0.48, 0.2);
    const headGeo = new THREE.SphereGeometry(0.135, 10, 8);
    const armGeo = new THREE.BoxGeometry(0.11, 0.38, 0.11);

    const bodyInst = new THREE.InstancedMesh(bodyGeo, mat, n);
    const legInst = new THREE.InstancedMesh(legGeo, mat, n);
    const headInst = new THREE.InstancedMesh(headGeo, mat, n);
    const armLInst = new THREE.InstancedMesh(armGeo, mat, n);
    const armRInst = new THREE.InstancedMesh(armGeo, mat, n);

    const hatIndices = [];
    const stickIndices = [];
    for (let i = 0; i < n; i++) {
      if (people[i].hatColor != null) hatIndices.push(i);
      if (people[i].stickColor != null) stickIndices.push(i);
    }

    let hatInst = null;
    if (hatIndices.length > 0) {
      const hatGeo = new THREE.CylinderGeometry(0.15, 0.22, 0.08, 10);
      hatInst = new THREE.InstancedMesh(hatGeo, mat, hatIndices.length);
    }

    let stickInst = null;
    if (stickIndices.length > 0) {
      const stickGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6);
      const stickMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      stickInst = new THREE.InstancedMesh(stickGeo, stickMat, stickIndices.length);
    }

    const defaultPants = [0x1e293b, 0x334155, 0x172554, 0x3f3f46, 0x27272a];
    for (let i = 0; i < n; i++) {
      const p = people[i];
      bodyInst.setColorAt(i, c.setHex(p.shirtColor));
      legInst.setColorAt(i, c.setHex(p.pantsColor ?? defaultPants[i % defaultPants.length]));
      headInst.setColorAt(i, c.setHex(p.skinColor));
      armLInst.setColorAt(i, c.setHex(p.shirtColor));
      armRInst.setColorAt(i, c.setHex(p.shirtColor));
    }
    bodyInst.instanceColor.needsUpdate = true;
    legInst.instanceColor.needsUpdate = true;
    headInst.instanceColor.needsUpdate = true;
    armLInst.instanceColor.needsUpdate = true;
    armRInst.instanceColor.needsUpdate = true;

    if (hatInst) {
      hatIndices.forEach((pIdx, hIdx) => {
        hatInst.setColorAt(hIdx, c.setHex(people[pIdx].hatColor));
      });
      hatInst.instanceColor.needsUpdate = true;
    }
    if (stickInst) {
      stickIndices.forEach((pIdx, sIdx) => {
        stickInst.setColorAt(sIdx, c.setHex(people[pIdx].stickColor));
      });
      stickInst.instanceColor.needsUpdate = true;
    }

    this.stageGroup.add(bodyInst, legInst, headInst, armLInst, armRInst);
    if (hatInst) this.stageGroup.add(hatInst);
    if (stickInst) this.stageGroup.add(stickInst);

    this._crowdSystem = {
      mode: 'human',
      people,
      bodyInst,
      legInst,
      headInst,
      armLInst,
      armRInst,
      hatInst,
      hatIndices,
      stickInst,
      stickIndices,
      dummy: new THREE.Object3D(),
    };
    this._applyCrowdVisibility();
    this._updateCrowdMatrices();
    this._updateCrowdMatrices();
  }

  _updateCrowdMatrices() {
    const sys = this._crowdSystem;
    if (!sys) return;

    const t = this._crowdTime;
    // エンドレスモードで連勝するほど、ラリー中のベース熱狂度も上昇する
    const endlessHype = this._isEndlessMode
      ? Math.min(0.68, Math.max(0, (this._endlessWins - 2) * 0.13))
      : 0;
    const rawCheer =
      this._cheerTimer > 0 ? Math.min(1, this._cheerTimer / 0.5) * this._cheerStrength : 0;
    const cheerFactor = Math.max(rawCheer, endlessHype);

    // ===== タコ型宇宙人のアニメーション =====
    if (sys.mode === 'alien_octopus') {
      const {
        people,
        mantleInst,
        collarInst,
        mouthInst,
        eyeLInst,
        eyeRInst,
        pupilLInst,
        pupilRInst,
        tentacleInst,
        dummy,
      } = sys;

      for (let i = 0; i < people.length; i++) {
        const p = people[i];
        const floatBob = Math.sin(t * 2.6 + p.phase) * 0.08;
        const cheerHop =
          cheerFactor > 0 ? Math.abs(Math.sin(t * 10.0 + p.phase * 1.5)) * 0.32 * cheerFactor : 0;
        const baseY = p.y + 0.56 + floatBob + cheerHop;
        const headY = baseY + 0.34;
        const squish = 1 + Math.sin(t * 3.8 + p.phase) * 0.05;

        const fwdX = Math.sin(p.rotY);
        const fwdZ = Math.cos(p.rotY);
        const rightX = Math.cos(p.rotY);
        const rightZ = -Math.sin(p.rotY);

        // ぷっくり大きなタコ頭（少し縦長のドーム）
        dummy.position.set(p.x, headY, p.z);
        dummy.rotation.set(Math.sin(t * 2.1 + p.phase) * 0.06, p.rotY, Math.cos(t * 1.9 + p.phase) * 0.06);
        dummy.scale.set(1.06 / squish, 1.32 * squish, 1.06 / squish);
        dummy.updateMatrix();
        mantleInst.setMatrixAt(i, dummy.matrix);

        // 首元の丸い胴体
        dummy.position.set(p.x, baseY + 0.04, p.z);
        dummy.rotation.set(0, p.rotY, 0);
        dummy.scale.set(1.05, 0.9, 1.05);
        dummy.updateMatrix();
        collarInst.setMatrixAt(i, dummy.matrix);

        // 突き出たタコ口（コート側を向く）
        dummy.position.set(p.x + fwdX * 0.21, baseY + 0.1, p.z + fwdZ * 0.21);
        dummy.rotation.set(0, p.rotY, 0);
        const mouthPop = cheerFactor > 0 ? 1.25 : 1.0;
        dummy.scale.set(mouthPop, mouthPop, 1.3);
        dummy.updateMatrix();
        mouthInst.setMatrixAt(i, dummy.matrix);

        // ギョロ目（左右の白目＋黒瞳）
        const eyeY = baseY + 0.25;
        for (const side of [-1, 1]) {
          const ex = p.x + fwdX * 0.19 + rightX * (side * 0.105);
          const ez = p.z + fwdZ * 0.19 + rightZ * (side * 0.105);

          dummy.position.set(ex, eyeY, ez);
          dummy.rotation.set(0, p.rotY, 0);
          dummy.scale.set(1, 1.12, 0.85);
          dummy.updateMatrix();
          if (side < 0) eyeLInst.setMatrixAt(i, dummy.matrix);
          else eyeRInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(ex + fwdX * 0.045, eyeY, ez + fwdZ * 0.045);
          dummy.scale.set(1, 1.05, 0.9);
          dummy.updateMatrix();
          if (side < 0) pupilLInst.setMatrixAt(i, dummy.matrix);
          else pupilRInst.setMatrixAt(i, dummy.matrix);
        }

        // 放射状にクネクネうねる6本の触手
        for (let k = 0; k < 6; k++) {
          const relAngle = (k / 6) * Math.PI * 2 + 0.52;
          const worldAngle = p.rotY + relAngle;
          const isFrontArm = k === 0 || k === 5;

          const outX = Math.sin(worldAngle) * 0.14;
          const outZ = Math.cos(worldAngle) * 0.14;
          const wave = Math.sin(t * (cheerFactor > 0 ? 12.0 : 4.2) + p.phase + k * 1.15);

          // 歓声時は前の触手を大きく振り上げ、他の触手も元気に波打つ
          const outTilt = isFrontArm && cheerFactor > 0
            ? 2.15 + wave * 0.42
            : (isFrontArm ? 0.95 : 0.65) + wave * 0.26;
          const swayZ = Math.cos(t * 3.6 + p.phase + k * 1.3) * 0.22;

          dummy.position.set(p.x + outX, baseY + 0.02, p.z + outZ);
          dummy.rotation.set(-outTilt, worldAngle, swayZ);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          tentacleInst.setMatrixAt(i * 6 + k, dummy.matrix);
        }
      }

      mantleInst.instanceMatrix.needsUpdate = true;
      collarInst.instanceMatrix.needsUpdate = true;
      mouthInst.instanceMatrix.needsUpdate = true;
      eyeLInst.instanceMatrix.needsUpdate = true;
      eyeRInst.instanceMatrix.needsUpdate = true;
      pupilLInst.instanceMatrix.needsUpdate = true;
      pupilRInst.instanceMatrix.needsUpdate = true;
      tentacleInst.instanceMatrix.needsUpdate = true;
      return;
    }

    // ===== 通常観客のアニメーション =====
    const {
      people,
      bodyInst,
      legInst,
      headInst,
      armLInst,
      armRInst,
      hatInst,
      hatIndices,
      stickInst,
      stickIndices,
      dummy,
    } = sys;

    for (let i = 0; i < people.length; i++) {
      const p = people[i];
      const baseH = p.seated ? 0.54 : 0.88;
      const idleBob = Math.sin(t * 2.4 + p.phase) * 0.025;
      const cheerHop =
        cheerFactor > 0 ? Math.abs(Math.sin(t * 10.5 + p.phase * 1.7)) * 0.26 * cheerFactor : 0;
      const yBase = p.y + baseH + idleBob + cheerHop;

      dummy.position.set(p.x, yBase, p.z);
      dummy.rotation.set(0, p.rotY, Math.sin(t * 2.0 + p.phase) * 0.04);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bodyInst.setMatrixAt(i, dummy.matrix);

      const sinY = Math.sin(p.rotY);
      const cosY = Math.cos(p.rotY);
      const fwdX = sinY * (p.seated ? 0.1 : 0);
      const fwdZ = cosY * (p.seated ? 0.1 : 0);
      dummy.position.set(p.x + fwdX, p.y + (p.seated ? 0.24 : 0.36) + cheerHop * 0.5, p.z + fwdZ);
      dummy.rotation.set(p.seated ? -0.35 : 0, p.rotY, 0);
      dummy.scale.set(1, p.seated ? 0.72 : 1.35, 1);
      dummy.updateMatrix();
      legInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, yBase + 0.41, p.z);
      dummy.rotation.set(0, p.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      headInst.setMatrixAt(i, dummy.matrix);

      const sideX = cosY * 0.24;
      const sideZ = -sinY * 0.24;
      const excited = cheerFactor > 0 || p.stickColor != null;
      const armWave =
        cheerFactor > 0
          ? 2.45 + Math.sin(t * 13.0 + p.phase) * 0.38
          : p.stickColor != null
            ? 2.15 + Math.sin(t * 5.2 + p.phase) * 0.35
            : 0.18 + Math.sin(t * 2.6 + p.phase) * 0.08;
      const armYOffset = excited ? 0.21 : -0.02;

      dummy.position.set(p.x - sideX, yBase + armYOffset, p.z - sideZ);
      dummy.rotation.set(0, p.rotY, armWave);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      armLInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x + sideX, yBase + armYOffset, p.z + sideZ);
      dummy.rotation.set(0, p.rotY, -armWave);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      armRInst.setMatrixAt(i, dummy.matrix);
    }

    if (hatInst) {
      for (let hIdx = 0; hIdx < hatIndices.length; hIdx++) {
        const p = people[hatIndices[hIdx]];
        const baseH = p.seated ? 0.54 : 0.88;
        const idleBob = Math.sin(t * 2.4 + p.phase) * 0.025;
        const cheerHop =
          cheerFactor > 0 ? Math.abs(Math.sin(t * 10.5 + p.phase * 1.7)) * 0.26 * cheerFactor : 0;
        dummy.position.set(p.x, p.y + baseH + idleBob + cheerHop + 0.52, p.z);
        dummy.rotation.set(0, p.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        hatInst.setMatrixAt(hIdx, dummy.matrix);
      }
      hatInst.instanceMatrix.needsUpdate = true;
    }

    if (stickInst) {
      for (let sIdx = 0; sIdx < stickIndices.length; sIdx++) {
        const p = people[stickIndices[sIdx]];
        const baseH = p.seated ? 0.54 : 0.88;
        const idleBob = Math.sin(t * 2.4 + p.phase) * 0.025;
        const cheerHop =
          cheerFactor > 0 ? Math.abs(Math.sin(t * 10.5 + p.phase * 1.7)) * 0.26 * cheerFactor : 0;
        const cosY = Math.cos(p.rotY);
        const sinY = Math.sin(p.rotY);
        const wave = Math.sin(t * (cheerFactor > 0 ? 13 : 5.2) + p.phase) * 0.45;
        dummy.position.set(
          p.x + cosY * 0.3,
          p.y + baseH + idleBob + cheerHop + 0.52,
          p.z - sinY * 0.3
        );
        dummy.rotation.set(0, p.rotY, wave);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        stickInst.setMatrixAt(sIdx, dummy.matrix);
      }
      stickInst.instanceMatrix.needsUpdate = true;
    }

    bodyInst.instanceMatrix.needsUpdate = true;
    legInst.instanceMatrix.needsUpdate = true;
    headInst.instanceMatrix.needsUpdate = true;
    armLInst.instanceMatrix.needsUpdate = true;
    armRInst.instanceMatrix.needsUpdate = true;
  }

  /* ==========================================================================
   * STAGE 1：地方大会（狭い市民体育館・観客数人）
   * ========================================================================== */
  /* ==========================================================================
   * STAGE 1：地方大会（市民体育館アリーナ・大会本部＆仕切りフェンス・観客少なめ）
   * ========================================================================== */
  _buildStageLocal() {
    this.scene.background = new THREE.Color(0x283344);
    this.scene.fog = new THREE.Fog(0x283344, 24, 62);

    // 市民体育館の明るい天井照明
    this.stageGroup.add(new THREE.HemisphereLight(0xf1f5f9, 0x9b7a53, 0.72));

    const hallW = 24.0;
    const hallL = 32.0;
    const hallH = 10.2;

    const { map, roughnessMap, bumpMap } = this._getWoodFloorTextures();
    map.repeat.set(hallW / 2.6, hallL / 2.6);
    roughnessMap.repeat.set(hallW / 2.6, hallL / 2.6);
    bumpMap.repeat.set(hallW / 2.6, hallL / 2.6);

    const woodFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW, hallL),
      new THREE.MeshStandardMaterial({
        map,
        roughnessMap,
        bumpMap,
        bumpScale: 0.008,
        roughness: 0.86,
        metalness: 0.04,
      })
    );
    woodFloor.rotation.x = -Math.PI / 2;
    woodFloor.receiveShadow = true;
    this.stageGroup.add(woodFloor);

    // 複数コートが入る市民体育館らしい隣コートの補助白線
    const subLineMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.24,
    });
    for (const cx of [-9.4, 9.4]) {
      const subSide = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 13.4), subLineMat);
      subSide.rotation.x = -Math.PI / 2;
      subSide.position.set(cx, 0.002, 0);
      this.stageGroup.add(subSide);
    }

    this._buildCourtLines();

    // 市民大会らしい「青いコート間仕切りフェンス」（左右＆奥に並べて大会会場感を演出）
    const fenceClothMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.78 });
    const fencePipeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.7 });
    for (const xSign of [-1, 1]) {
      for (let z = -7.6; z <= 7.6; z += 2.6) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 2.3), fenceClothMat);
        panel.position.set(xSign * 6.4, 0.44, z);
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 2.4), fencePipeMat);
        topBar.position.set(xSign * 6.4, 0.84, z);
        this.stageGroup.add(panel, topBar);
      }
    }
    for (let x = -5.2; x <= 5.2; x += 2.6) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.76, 0.06), fenceClothMat);
      panel.position.set(x, 0.44, -9.8);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.08), fencePipeMat);
      topBar.position.set(x, 0.84, -9.8);
      this.stageGroup.add(panel, topBar);
    }

    // ネット横の簡易得点めくり板＆大会本部席（白いテーブルクロス掛け長机＋トーナメント表）
    const tableClothMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
    const tableDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    for (const tz of [-1.2, 1.2]) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.74, 2.0), tableClothMat);
      desk.position.set(7.6, 0.37, tz);
      this.stageGroup.add(desk);
    }
    // 得点めくり板（赤青）
    const flipBoard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.56), tableDarkMat);
    flipBoard.position.set(7.4, 0.9, 0);
    this.stageGroup.add(flipBoard);

    // 審判用の簡易パイプ椅子（ネット左）
    const localRef = this._createOfficialFigure({
      shirtColor: 0x0f766e,
      pantsColor: 0x1e293b,
      seated: true,
    });
    localRef.position.set(-4.3, 0.48, 0);
    localRef.rotation.y = Math.PI * 0.5;
    const chairLeg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.48, 0.45), tableDarkMat);
    chairLeg.position.set(-4.3, 0.24, 0);
    this.stageGroup.add(chairLeg, localRef);

    // 壁際のトーナメント組み合わせ表ホワイトボード
    const bracketTex = this._createTournamentBracketTexture();
    const wbBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.5, 0.08),
      new THREE.MeshBasicMaterial({ map: bracketTex })
    );
    wbBoard.position.set(-8.6, 1.65, -10.8);
    wbBoard.rotation.y = 0.28;
    const wbLegL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.8, 0.06), fencePipeMat);
    wbLegL.position.set(-9.5, 0.9, -11.0);
    const wbLegR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.8, 0.06), fencePipeMat);
    wbLegR.position.set(-7.7, 0.9, -10.6);
    this.stageGroup.add(wbBoard, wbLegL, wbLegR);

    // 体育館の明るい壁＋木製腰壁＋2階観覧ギャラリー手すり
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xcbd2dc, roughness: 0.88 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x8b623c, roughness: 0.76 });
    const addWall = (w, h, x, y, z, ry, m = wallMat) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      mesh.position.set(x, y, z);
      mesh.rotation.y = ry;
      this.stageGroup.add(mesh);
    };

    addWall(hallW, hallH, 0, hallH * 0.5, -hallL * 0.5, 0);
    addWall(hallW, hallH, 0, hallH * 0.5, hallL * 0.5, Math.PI);
    addWall(hallL, hallH, -hallW * 0.5, hallH * 0.5, 0, Math.PI * 0.5);
    addWall(hallL, hallH, hallW * 0.5, hallH * 0.5, 0, -Math.PI * 0.5);

    const wH = 2.4;
    addWall(hallW, wH, 0, wH * 0.5, -hallL * 0.5 + 0.02, 0, wainscotMat);
    addWall(hallW, wH, 0, wH * 0.5, hallL * 0.5 - 0.02, Math.PI, wainscotMat);
    addWall(hallL, wH, -hallW * 0.5 + 0.02, wH * 0.5, 0, Math.PI * 0.5, wainscotMat);
    addWall(hallL, wH, hallW * 0.5 - 0.02, wH * 0.5, 0, -Math.PI * 0.5, wainscotMat);

    // 2階ギャラリー床＋白手すり（左右＆奥）
    const galMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });
    for (const xSign of [-1, 1]) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, hallL - 1), galMat);
      deck.position.set(xSign * (hallW * 0.5 - 1.1), 4.6, 0);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, hallL - 1), railMat);
      rail.position.set(xSign * (hallW * 0.5 - 2.15), 5.2, 0);
      this.stageGroup.add(deck, rail);
    }
    const backDeck = new THREE.Mesh(new THREE.BoxGeometry(hallW - 1, 0.3, 2.2), galMat);
    backDeck.position.set(0, 4.6, -hallL * 0.5 + 1.1);
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(hallW - 4.2, 0.95, 0.08), railMat);
    backRail.position.set(0, 5.2, -hallL * 0.5 + 2.15);
    this.stageGroup.add(backDeck, backRail);

    // 高い体育館天井＋鉄骨トラス梁＋アリーナ水銀灯
    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW, hallL),
      new THREE.MeshBasicMaterial({ color: 0x64748b })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = hallH;
    this.stageGroup.add(ceil);

    const beamMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let z = -12; z <= 12; z += 4.8) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(hallW - 0.4, 0.34, 0.2), beamMat);
      beam.position.set(0, hallH - 0.5, z);
      this.stageGroup.add(beam);

      for (const lx of [-6.5, 0, 6.5]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.55), lampMat);
        lamp.position.set(lx, hallH - 0.72, z);
        this.stageGroup.add(lamp);
      }
    }

    // 奥の2階手すり＆壁に掛けた大会横断幕＋電光得点板
    const bannerTex = this._createTextSignTexture(['第12回 川口市民セパタクロー大会', 'KAWAGUCHI OPEN CHAMPIONSHIP'], {
      width: 1024,
      height: 220,
      bg: '#f8fafc',
      border: '#0f766e',
      textColor: '#0f172a',
      subColor: '#0f766e',
    });
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 1.75),
      new THREE.MeshBasicMaterial({ map: bannerTex })
    );
    banner.position.set(0, 5.25, -hallL * 0.5 + 2.24);
    this.stageGroup.add(banner);

    const scoreWallTex = this._createTextSignTexture(['COURT A   LOCAL OPEN', 'HOME  00  -  00  GUEST'], {
      width: 512,
      height: 192,
      bg: '#0f172a',
      border: '#64748b',
      textColor: '#38bdf8',
      subColor: '#facc15',
    });
    const scoreWall = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 1.6, 0.16),
      new THREE.MeshBasicMaterial({ map: scoreWallTex })
    );
    scoreWall.position.set(0, 7.6, -hallL * 0.5 + 0.12);
    this.stageGroup.add(scoreWall);

    // 選手ベンチ＆パイプ椅子席
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x7c5334, roughness: 0.72 });
    for (const xSign of [-1, 1]) {
      for (const bz of [-4.6, 4.6]) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 3.4), benchMat);
        bench.position.set(xSign * 7.6, 0.22, bz);
        this.stageGroup.add(bench);
      }
    }

    // 観客は地方大会らしく控えめに十数人（1Fベンチ＆本部スタッフ＋2Fギャラリーにポツポツ）
    const rand = this._makeSeededRand(101);
    const shirts = [0x334155, 0x0f766e, 0x475569, 0x991b1b, 0x1d4ed8, 0x64748b, 0xe2e8f0];
    const skins = [0xe2b896, 0xd9a680, 0xcf9b76];
    const localCoords = [
      // 1F左右ベンチ・本部スタッフ
      { x: -7.6, y: 0, z: -5.4, ry: Math.PI * 0.5, seated: true },
      { x: -7.6, y: 0, z: -3.8, ry: Math.PI * 0.5, seated: true },
      { x: -7.6, y: 0, z: 4.1, ry: Math.PI * 0.5, seated: true },
      { x: -7.6, y: 0, z: 5.5, ry: Math.PI * 0.5, seated: true },
      { x: 8.35, y: 0, z: -1.1, ry: -Math.PI * 0.5, seated: true },
      { x: 8.35, y: 0, z: 1.1, ry: -Math.PI * 0.5, seated: true },
      { x: 7.6, y: 0, z: -4.8, ry: -Math.PI * 0.5, seated: true },
      { x: 7.6, y: 0, z: 4.5, ry: -Math.PI * 0.5, seated: true },
      // 2Fギャラリーからポツポツ見ている人
      { x: -10.3, y: 4.75, z: -3.5, ry: Math.PI * 0.5, seated: false },
      { x: -10.3, y: 4.75, z: 2.2, ry: Math.PI * 0.5, seated: false },
      { x: 10.3, y: 4.75, z: -2.0, ry: -Math.PI * 0.5, seated: false },
      { x: 10.3, y: 4.75, z: 4.0, ry: -Math.PI * 0.5, seated: false },
      { x: -3.4, y: 4.75, z: -14.3, ry: 0, seated: false },
      { x: 2.8, y: 4.75, z: -14.3, ry: 0, seated: false },
    ];
    const people = localCoords.map((c) => ({
      x: c.x,
      y: c.y,
      z: c.z,
      rotY: c.ry,
      seated: c.seated,
      shirtColor: shirts[Math.floor(rand() * shirts.length)],
      skinColor: skins[Math.floor(rand() * skins.length)],
      hatColor: null,
      phase: rand() * Math.PI * 2,
    }));
    this._addSpectators(people);
  }

  _createTournamentBracketTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 312);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LOCAL CUP トーナメント表', 256, 38);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    // 左右からのトーナメント線
    for (let i = 0; i < 4; i++) {
      const y = 85 + i * 56;
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(125, y);
      ctx.moveTo(472, y);
      ctx.lineTo(387, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(125, 85); ctx.lineTo(125, 141);
    ctx.moveTo(125, 197); ctx.lineTo(125, 253);
    ctx.moveTo(125, 113); ctx.lineTo(205, 113);
    ctx.moveTo(125, 225); ctx.lineTo(205, 225);
    ctx.moveTo(205, 113); ctx.lineTo(205, 225);
    ctx.moveTo(205, 169); ctx.lineTo(307, 169);

    ctx.moveTo(387, 85); ctx.lineTo(387, 141);
    ctx.moveTo(387, 197); ctx.lineTo(387, 253);
    ctx.moveTo(387, 113); ctx.lineTo(307, 113);
    ctx.moveTo(387, 225); ctx.lineTo(307, 225);
    ctx.moveTo(307, 113); ctx.lineTo(307, 225);
    ctx.stroke();

    // 勝ち上がり赤線
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(40, 85); ctx.lineTo(125, 85); ctx.lineTo(125, 113); ctx.lineTo(205, 113);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * 審判員・線審・スタッフ用の個別立体キャラクター生成
   */
  _createOfficialFigure({ shirtColor = 0x1e3a8a, pantsColor = 0x111827, skinColor = 0xd6a17c, seated = true, flagColor = null } = {}) {
    const g = new THREE.Group();
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.62 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.85 });

    const yBase = seated ? 0.32 : 0.88;

    // 胴体＋襟
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.5, 0.22), shirtMat);
    torso.position.y = yBase;
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.08, 10),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
    );
    collar.position.y = yBase + 0.26;

    // 頭＋髪
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), skinMat);
    head.position.y = yBase + 0.42;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.142, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hairMat
    );
    hair.position.y = yBase + 0.44;

    // 脚（着席時は太ももを前に出し、すねを下ろす）
    if (seated) {
      for (const sx of [-0.1, 0.1]) {
        const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.34), pantsMat);
        thigh.position.set(sx, yBase - 0.24, 0.12);
        const shin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.38, 0.11), pantsMat);
        shin.position.set(sx, yBase - 0.42, 0.26);
        g.add(thigh, shin);
      }
    } else {
      for (const sx of [-0.1, 0.1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 0.13), pantsMat);
        leg.position.set(sx, 0.39, 0);
        g.add(leg);
      }
    }

    // 両腕（前へ自然に構える）
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.1), shirtMat);
    armL.position.set(-0.24, yBase + 0.02, 0.08);
    armL.rotation.x = -0.45;
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.1), shirtMat);
    armR.position.set(0.24, yBase + 0.02, 0.08);
    armR.rotation.x = flagColor ? -1.05 : -0.45;
    g.add(torso, collar, head, hair, armL, armR);

    // 線審用のフラッグ
    if (flagColor) {
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.48, 6),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6 })
      );
      stick.position.set(0.24, yBase + 0.16, 0.34);
      stick.rotation.x = 0.5;
      const cloth = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24, 0.18),
        new THREE.MeshBasicMaterial({ color: flagColor, side: THREE.DoubleSide })
      );
      cloth.position.set(0.24, yBase + 0.24, 0.48);
      cloth.rotation.y = Math.PI * 0.5;
      g.add(stick, cloth);
    }

    return g;
  }

  /* ==========================================================================
   * STAGE 2：VS日本（日本の学校体育館・観客0人）
   * ========================================================================== */
  _buildStageJapanGym() {
    this.scene.background = new THREE.Color(0xc7d2de);
    this.scene.fog = new THREE.Fog(0xd4dde6, 26, 62);

    const hallW = 22.0;
    const hallL = 30.0;
    const hallH = 10.2;

    this.stageGroup.add(new THREE.HemisphereLight(0xf8fafc, 0xc89d6c, 0.55));

    const { map, roughnessMap, bumpMap } = this._getWoodFloorTextures();
    map.repeat.set(hallW / 2.5, hallL / 2.5);
    roughnessMap.repeat.set(hallW / 2.5, hallL / 2.5);
    bumpMap.repeat.set(hallW / 2.5, hallL / 2.5);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW, hallL),
      new THREE.MeshStandardMaterial({
        map,
        roughnessMap,
        bumpMap,
        bumpScale: 0.007,
        color: 0xf4dec0,
        roughness: 0.8,
        metalness: 0.03,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.stageGroup.add(floor);

    const subLineMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.25,
    });
    for (const sx of [-5.2, 5.2]) {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 19.0), subLineMat);
      l.rotation.x = -Math.PI / 2;
      l.position.set(sx, 0.002, 0);
      this.stageGroup.add(l);
    }

    this._buildCourtLines();

    const upperWallMat = new THREE.MeshStandardMaterial({ color: 0xd9d5ca, roughness: 0.9 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x9b6f45, roughness: 0.72 });
    const addWall = (w, h, x, y, z, ry, m = upperWallMat) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      mesh.position.set(x, y, z);
      mesh.rotation.y = ry;
      this.stageGroup.add(mesh);
    };

    addWall(hallW, hallH, 0, hallH * 0.5, -hallL * 0.5, 0);
    addWall(hallW, hallH, 0, hallH * 0.5, hallL * 0.5, Math.PI);
    addWall(hallL, hallH, -hallW * 0.5, hallH * 0.5, 0, Math.PI * 0.5);
    addWall(hallL, hallH, hallW * 0.5, hallH * 0.5, 0, -Math.PI * 0.5);

    const wH = 2.6;
    addWall(hallW, wH, 0, wH * 0.5, -hallL * 0.5 + 0.02, 0, wainscotMat);
    addWall(hallW, wH, 0, wH * 0.5, hallL * 0.5 - 0.02, Math.PI, wainscotMat);
    addWall(hallL, wH, -hallW * 0.5 + 0.02, wH * 0.5, 0, Math.PI * 0.5, wainscotMat);
    addWall(hallL, wH, hallW * 0.5 - 0.02, wH * 0.5, 0, -Math.PI * 0.5, wainscotMat);

    const winMat = new THREE.MeshBasicMaterial({ color: 0xeaf6ff });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6 });
    for (const xSign of [-1, 1]) {
      for (let wz = -11; wz <= 11; wz += 4.4) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 3.2), frameMat);
        frame.position.set(xSign * (hallW * 0.5 - 0.06), 6.2, wz);
        this.stageGroup.add(frame);

        const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.0), winMat);
        glass.position.set(xSign * (hallW * 0.5 - 0.14), 6.2, wz);
        glass.rotation.y = xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        this.stageGroup.add(glass);
      }
    }

    const stageDeck = new THREE.Mesh(
      new THREE.BoxGeometry(13.0, 1.0, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x805734, roughness: 0.7 })
    );
    stageDeck.position.set(0, 0.5, -hallL * 0.5 + 1.6);
    this.stageGroup.add(stageDeck);

    const curtainMat = new THREE.MeshStandardMaterial({ color: 0x5c1824, roughness: 0.85 });
    const backCurtain = new THREE.Mesh(new THREE.BoxGeometry(12.2, 4.6, 0.2), curtainMat);
    backCurtain.position.set(0, 3.3, -hallL * 0.5 + 0.35);
    this.stageGroup.add(backCurtain);

    for (const cx of [-5.4, 5.4]) {
      const sideCurtain = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.8, 0.55), curtainMat);
      sideCurtain.position.set(cx, 3.4, -hallL * 0.5 + 2.9);
      this.stageGroup.add(sideCurtain);
    }

    const topCurtain = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.85, 0.55), curtainMat);
    topCurtain.position.set(0, 5.65, -hallL * 0.5 + 2.9);
    this.stageGroup.add(topCurtain);

    const clockFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.08, 24),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(0, 7.6, -hallL * 0.5 + 0.08);
    this.stageGroup.add(clockFace);

    const boardMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4, metalness: 0.5 });
    for (const xSign of [-1, 1]) {
      for (const gz of [-4.5, 4.5]) {
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 1.8), boardMat);
        board.position.set(xSign * (hallW * 0.5 - 0.85), 3.6, gz);
        this.stageGroup.add(board);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.1), frameMat);
        arm.position.set(xSign * (hallW * 0.5 - 0.42), 3.6, gz);
        this.stageGroup.add(arm);

        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 20), rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(xSign * (hallW * 0.5 - 1.15), 3.25, gz);
        this.stageGroup.add(rim);
      }
    }

    const matBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.85 });
    const gymMatStack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 2.6), matBlue);
    gymMatStack.position.set(-hallW * 0.5 + 1.1, 0.225, -8.8);
    this.stageGroup.add(gymMatStack);

    const vaultMat = new THREE.MeshStandardMaterial({ color: 0xc29258, roughness: 0.72 });
    for (let tier = 0; tier < 5; tier++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.95 - tier * 0.08, 0.2, 1.25 - tier * 0.04),
        tier === 4 ? new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 }) : vaultMat
      );
      box.position.set(hallW * 0.5 - 1.2, 0.1 + tier * 0.2, -9.2);
      this.stageGroup.add(box);
    }

    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW, hallL),
      new THREE.MeshBasicMaterial({ color: 0xcbd5e1 })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = hallH;
    this.stageGroup.add(ceil);

    const trussMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });
    for (let z = -12; z <= 12; z += 4) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(hallW - 0.4, 0.32, 0.18), trussMat);
      beam.position.set(0, hallH - 0.5, z);
      this.stageGroup.add(beam);
    }
  }

  /* ==========================================================================
   * STAGE 3：VSインドネシア（立体的な古代石造遺跡のふもと・かがり火・観光客）
   * ========================================================================== */
  _buildStageIndonesiaRuins() {
    this.scene.background = new THREE.Color(0x69bdf0);
    this.scene.fog = new THREE.FogExp2(0x9fd6f2, 0.011);

    // 熱帯の太陽光＋草木の照り返し
    this.stageGroup.add(new THREE.HemisphereLight(0xe0f2fe, 0x5c7c3e, 0.78));
    const warmSun = new THREE.DirectionalLight(0xfff1d6, 0.65);
    warmSun.position.set(18, 28, 12);
    this.stageGroup.add(warmSun);

    // 太陽と柔らかな南国の雲
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc })
    );
    sunDisc.position.set(28, 34, -58);
    this.stageGroup.add(sunDisc);

    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 });
    for (const [cx, cy, cz, sc] of [[-26, 26, -54, 1.4], [6, 30, -62, 1.6], [34, 24, -48, 1.2], [-42, 22, -30, 1.1]]) {
      const cg = new THREE.Group();
      cg.position.set(cx, cy, cz);
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry((2.4 + (i % 2)) * sc, 10, 8), cloudMat);
        puff.position.set((i - 1.5) * 2.5 * sc, (i % 2) * 0.7 * sc, 0);
        puff.scale.set(1.4, 0.75, 0.9);
        cg.add(puff);
      }
      this.stageGroup.add(cg);
    }

    // 広大な熱帯の草原（濃淡テクスチャ）
    const grassTex = this._createTropicalGrassTexture();
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.96 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = -0.04;
    grass.receiveShadow = true;
    this.stageGroup.add(grass);

    // 古代石造プラットフォーム（縁が段差＆石ブロック縁取りになった重厚な特設コート）
    const { map: stoneMap, bumpMap: stoneBump } = this._createCarvedStoneTextures(true);
    const courtW = 11.4;
    const courtL = 18.8;
    stoneMap.repeat.set(courtW / 2.2, courtL / 2.2);
    stoneBump.repeat.set(courtW / 2.2, courtL / 2.2);

    const courtPlinth = new THREE.Mesh(
      new THREE.BoxGeometry(courtW + 0.9, 0.24, courtL + 0.9),
      new THREE.MeshStandardMaterial({ color: 0x6b6254, roughness: 0.95 })
    );
    courtPlinth.position.set(0, -0.13, 0);
    courtPlinth.receiveShadow = true;
    this.stageGroup.add(courtPlinth);

    const stoneCourt = new THREE.Mesh(
      new THREE.PlaneGeometry(courtW, courtL),
      new THREE.MeshStandardMaterial({
        map: stoneMap,
        bumpMap: stoneBump,
        bumpScale: 0.035,
        roughness: 0.88,
        metalness: 0.03,
      })
    );
    stoneCourt.rotation.x = -Math.PI / 2;
    stoneCourt.receiveShadow = true;
    this.stageGroup.add(stoneCourt);

    this._buildCourtLines({ color: 0xfffef5 });

    // ===== 立体的な古代石造寺院（ボロブドゥール×プランバナン複合遺跡） =====
    const { map: ruinMap, bumpMap: ruinBump } = this._createCarvedStoneTextures(false);
    ruinMap.repeat.set(4, 2);
    ruinBump.repeat.set(4, 2);

    const ruinMat = new THREE.MeshStandardMaterial({
      map: ruinMap,
      bumpMap: ruinBump,
      bumpScale: 0.08,
      color: 0x7b756b,
      roughness: 0.94,
    });
    const ruinDarkMat = new THREE.MeshStandardMaterial({
      map: ruinMap,
      bumpMap: ruinBump,
      bumpScale: 0.09,
      color: 0x57524a,
      roughness: 0.96,
    });
    const ruinTrimMat = new THREE.MeshStandardMaterial({
      color: 0x8e8679,
      roughness: 0.9,
    });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x3f6232, roughness: 0.95 });

    const temple = new THREE.Group();
    temple.position.set(0, 0, -25);

    // 5段の立体ピラミッド基壇＋彫刻付きコーニス＋四隅の飾り小塔（ラトナ）
    const tiers = [
      { w: 32, h: 2.3, d: 21 },
      { w: 26, h: 2.2, d: 17 },
      { w: 20, h: 2.1, d: 13.5 },
      { w: 14.5, h: 2.0, d: 10 },
      { w: 9.8, h: 1.8, d: 7.4 },
    ];
    let curY = 0;
    tiers.forEach((t, idx) => {
      // メイン基壇
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(t.w, t.h, t.d),
        idx % 2 === 0 ? ruinMat : ruinDarkMat
      );
      block.position.y = curY + t.h * 0.5;
      block.castShadow = true;
      block.receiveShadow = true;
      temple.add(block);

      // 張り出しコーニス（段ごとの立体的な陰影）
      const cornice = new THREE.Mesh(
        new THREE.BoxGeometry(t.w + 0.7, 0.34, t.d + 0.7),
        ruinTrimMat
      );
      cornice.position.y = curY + t.h - 0.14;
      temple.add(cornice);

      // 手すり欄干（正面側・左右側に凹凸の壁面を並べる）
      const parapetCount = Math.max(3, Math.floor(t.w / 3.4));
      for (let p = 0; p < parapetCount; p++) {
        const px = -t.w * 0.44 + (p / (parapetCount - 1)) * (t.w * 0.88);
        if (Math.abs(px) < 2.8) continue; // 中央階段を開ける
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.55), ruinDarkMat);
        merlon.position.set(px, curY + t.h + 0.35, t.d * 0.5 - 0.25);
        temple.add(merlon);
      }

      // 各段の正面左右に鐘型小ストゥーパを配置
      if (idx >= 1 && idx <= 3) {
        for (const sx of [-t.w * 0.42, t.w * 0.42]) {
          const stupa = this._createStupaMesh(0.75 + idx * 0.08, ruinMat, ruinDarkMat);
          stupa.position.set(sx, curY + t.h, t.d * 0.44);
          temple.add(stupa);
        }
      }

      curY += t.h;
    });

    // 頂上テラス：円形基壇＋大ストゥーパ＋取り巻く小ストゥーパ群（ボロブドゥール頂上再現）
    const topDrum = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 1.3, 18), ruinTrimMat);
    topDrum.position.y = curY + 0.65;
    temple.add(topDrum);

    const grandStupa = this._createStupaMesh(2.55, ruinMat, ruinDarkMat);
    grandStupa.position.y = curY + 1.3;
    temple.add(grandStupa);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const small = this._createStupaMesh(0.68, ruinMat, ruinDarkMat);
      small.position.set(Math.cos(a) * 3.8, curY + 0.1, Math.sin(a) * 3.0);
      temple.add(small);
    }

    // プランバナン風の鋭く段々になった左右の大尖塔（チャンディ）
    for (const sx of [-11.5, 11.5]) {
      const tower = this._createPrambananTower(ruinMat, ruinDarkMat, ruinTrimMat);
      tower.position.set(sx, 2.3, 2.2);
      temple.add(tower);
    }

    // 中央の堂々とした石階段＋両脇の石造手すり＋マカラ彫像風エンドブロック
    for (let s = 0; s < 16; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.52, 0.95), ruinTrimMat);
      step.position.set(0, 0.26 + s * 0.52, 12.2 - s * 0.58);
      temple.add(step);
    }
    for (const xSign of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.4, 9.6), ruinDarkMat);
      rail.position.set(xSign * 2.45, 4.4, 7.6);
      rail.rotation.x = 0.72;
      temple.add(rail);

      // 階段入口の守護石像台座
      const guardBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.3), ruinMat);
      guardBase.position.set(xSign * 2.8, 0.55, 12.8);
      const guardBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.25, 8), ruinDarkMat);
      guardBody.position.set(xSign * 2.8, 1.7, 12.8);
      const guardHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), ruinDarkMat);
      guardHead.position.set(xSign * 2.8, 2.55, 12.8);
      temple.add(guardBase, guardBody, guardHead);
    }

    // 中央階段の途中に建つ立体的な「割れ門（チャンドラ・ベンタル）」
    for (const xSign of [-1, 1]) {
      for (let g = 0; g < 6; g++) {
        const gw = 1.65 - g * 0.2;
        const gateBlock = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.72, 1.3 - g * 0.12), ruinMat);
        gateBlock.position.set(xSign * (1.85 + g * 0.1), 4.6 + g * 0.7, 6.2);
        temple.add(gateBlock);
      }
    }
    this.stageGroup.add(temple);

    // コート入口＆周囲の石門・崩れた遺跡柱・苔岩・揺らめくかがり火（松明）
    const brazierSpots = [
      [-6.8, -10.5], [6.8, -10.5], [-7.8, 0], [7.8, 0], [-6.8, 9.8], [6.8, 9.8],
    ];
    brazierSpots.forEach(([bx, bz], idx) => {
      this._addStoneBrazier(bx, bz, ruinMat, ruinDarkMat, idx);
    });

    // 左右に崩れた古代石壁・アーチ・転がる石ブロック
    for (const xSign of [-1, 1]) {
      for (const pz of [-12, -5.5, 2.5, 9.5]) {
        const h = 2.6 + Math.abs(Math.sin(pz * xSign)) * 2.6;
        const colBase = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.55, 1.35), ruinTrimMat);
        colBase.position.set(xSign * 10.6, 0.275, pz);
        const colShaft = new THREE.Mesh(new THREE.BoxGeometry(0.95, h, 0.95), ruinMat);
        colShaft.position.set(xSign * 10.6, 0.55 + h * 0.5, pz);
        const colCap = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.35, 1.25), ruinDarkMat);
        colCap.position.set(xSign * 10.6, 0.55 + h + 0.17, pz);
        this.stageGroup.add(colBase, colShaft, colCap);

        // 柱の根元に苔＆転がる石塊
        const fallen = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.7), ruinDarkMat);
        fallen.position.set(xSign * 9.5, 0.25, pz + 1.2);
        fallen.rotation.set(0.15, pz * 0.4, 0.1);
        this.stageGroup.add(fallen);
      }
    }

    // 立体ヤシの木＆熱帯の低木・シダ
    const palmSpots = [
      [-11.5, -15, 8.2], [-15.5, -8, 9.0], [-14.2, 2, 7.6], [-11.8, 12.5, 8.4],
      [11.5, -15, 8.6], [15.5, -7, 8.8], [14.2, 3, 7.8], [11.8, 12.5, 8.1],
      [-19, -20, 9.5], [19, -20, 9.2], [-21, -2, 8.8], [21, -2, 8.5],
    ];
    for (const [tx, tz, th] of palmSpots) {
      this._addDetailedPalmTree(tx, tz, th);
    }

    // 遠景のジャングル連山（2重レイヤーで奥行き）
    const hillBackMat = new THREE.MeshStandardMaterial({ color: 0x355939, roughness: 0.98 });
    for (let i = -4; i <= 4; i++) {
      const hill = new THREE.Mesh(
        new THREE.ConeGeometry(22, 16 + (Math.abs(i) % 3) * 6, 8),
        i % 2 === 0 ? mossMat : hillBackMat
      );
      hill.position.set(i * 19, 6, -54 - (Math.abs(i) % 2) * 10);
      this.stageGroup.add(hill);
    }

    // 観光客（約58人：リゾートシャツ・麦わら帽子・カメラを持つ雰囲気）
    const rand = this._makeSeededRand(303);
    const touristShirts = [0xf43f5e, 0x38bdf8, 0xfacc15, 0x34d399, 0xfb923c, 0xa78bfa, 0xffffff, 0x14b8a6];
    const skins = [0xf1c29b, 0xd9a680, 0xb87a52, 0x8d5524];
    const hats = [0xe6c78b, 0xfef08a, 0x38bdf8, 0xf8fafc, null, null];
    const people = [];

    for (const xSign of [-1, 1]) {
      for (const rowOff of [6.7, 7.6]) {
        for (let z = -7.8; z <= 7.8; z += 1.25) {
          if (rowOff > 7.0 && rand() > 0.55) continue;
          people.push({
            x: xSign * (rowOff + (rand() - 0.5) * 0.25),
            y: 0,
            z: z + (rand() - 0.5) * 0.3,
            rotY: xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
            seated: false,
            shirtColor: touristShirts[Math.floor(rand() * touristShirts.length)],
            skinColor: skins[Math.floor(rand() * skins.length)],
            hatColor: hats[Math.floor(rand() * hats.length)],
            phase: rand() * Math.PI * 2,
          });
        }
      }
    }
    for (let x = -5.5; x <= 5.5; x += 1.05) {
      people.push({
        x: x + (rand() - 0.5) * 0.25,
        y: 0,
        z: -11.0 - rand() * 0.7,
        rotY: 0,
        seated: false,
        shirtColor: touristShirts[Math.floor(rand() * touristShirts.length)],
        skinColor: skins[Math.floor(rand() * skins.length)],
        hatColor: hats[Math.floor(rand() * hats.length)],
        phase: rand() * Math.PI * 2,
      });
    }
    this._addSpectators(people);
  }

  _createStupaMesh(scale, matMain, matDark) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95 * scale, 1.1 * scale, 0.55 * scale, 12), matDark);
    base.position.y = 0.275 * scale;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.88 * scale, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), matMain);
    bell.position.y = 0.55 * scale;
    const harmika = new THREE.Mesh(new THREE.BoxGeometry(0.55 * scale, 0.35 * scale, 0.55 * scale), matDark);
    harmika.position.y = 1.48 * scale;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.24 * scale, 1.15 * scale, 8), matMain);
    spire.position.y = 2.15 * scale;
    g.add(base, bell, harmika, spire);
    return g;
  }

  _createPrambananTower(matMain, matDark, matTrim) {
    const g = new THREE.Group();
    let y = 0;
    const steps = [
      { w: 4.8, h: 2.2 },
      { w: 4.1, h: 2.0 },
      { w: 3.3, h: 1.9 },
      { w: 2.5, h: 1.8 },
      { w: 1.8, h: 1.6 },
      { w: 1.1, h: 1.4 },
    ];
    steps.forEach((st, idx) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(st.w, st.h, st.w), idx % 2 === 0 ? matMain : matDark);
      box.position.y = y + st.h * 0.5;
      g.add(box);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(st.w + 0.35, 0.22, st.w + 0.35), matTrim);
      lip.position.y = y + st.h - 0.1;
      g.add(lip);

      // 各段の四隅に小尖塔
      if (idx < 4) {
        const off = st.w * 0.44;
        for (const cx of [-off, off]) {
          for (const cz of [-off, off]) {
            const pin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 6), matDark);
            pin.position.set(cx, y + st.h + 0.32, cz);
            g.add(pin);
          }
        }
      }
      y += st.h;
    });
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.8, 8), matTrim);
    tip.position.y = y + 0.9;
    g.add(tip);
    return g;
  }

  _addStoneBrazier(x, z, stoneMat, darkMat, idx) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.25, 0.85), stoneMat);
    ped.position.y = 0.625;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.34, 0.38, 8), darkMat);
    bowl.position.y = 1.44;
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.68, 7),
      new THREE.MeshBasicMaterial({ color: 0xff8c24 })
    );
    flame.position.y = 1.9;
    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.42, 6),
      new THREE.MeshBasicMaterial({ color: 0xfff08a })
    );
    innerFlame.position.y = 1.82;
    g.add(ped, bowl, flame, innerFlame);

    let light = null;
    if (idx < 4) {
      light = new THREE.PointLight(0xff8c32, 3.2, 11, 1.8);
      light.position.set(0, 2.25, 0);
      g.add(light);
    }

    this.stageGroup.add(g);
    this._animItems.push({
      type: 'flicker',
      obj: flame,
      light,
      baseIntensity: 3.2,
      phase: idx * 1.37,
    });
  }

  _addDetailedPalmTree(x, z, height = 8) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.94 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x2e7d32,
      roughness: 0.76,
      side: THREE.DoubleSide,
    });
    const darkLeafMat = new THREE.MeshStandardMaterial({
      color: 0x1e5c24,
      roughness: 0.82,
      side: THREE.DoubleSide,
    });

    // 曲線を描く多段のヤシ幹
    const segs = 6;
    const leanDir = x > 0 ? -1 : 1;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < segs; i++) {
      const segH = height / segs;
      const rBot = 0.28 - i * 0.025;
      const rTop = 0.25 - i * 0.024;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.08, 7), trunkMat);
      const tilt = leanDir * (0.04 + i * 0.026);
      seg.position.set(cx + Math.sin(tilt) * segH * 0.5, cy + segH * 0.5, 0);
      seg.rotation.z = -tilt;
      g.add(seg);
      cx += Math.sin(tilt) * segH;
      cy += Math.cos(tilt) * segH;
    }

    // 2層の優雅に垂れるヤシの葉（10枚）＋ヤシの実
    const coconutMat = new THREE.MeshStandardMaterial({ color: 0x4d3319, roughness: 0.8 });
    for (let c = 0; c < 3; c++) {
      const a = (c / 3) * Math.PI * 2;
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), coconutMat);
      nut.position.set(cx + Math.cos(a) * 0.22, cy - 0.15, Math.sin(a) * 0.22);
      g.add(nut);
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const upper = i % 2 === 0;
      const frond = new THREE.Group();
      frond.position.set(cx, cy + (upper ? 0.15 : -0.05), 0);
      frond.rotation.y = a;

      const inner = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 1.75), upper ? leafMat : darkLeafMat);
      inner.position.set(0, 0.12, 0.9);
      inner.rotation.x = upper ? -0.15 : 0.12;
      const outer = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 1.55), upper ? leafMat : darkLeafMat);
      outer.position.set(0, -0.22, 2.35);
      outer.rotation.x = 0.52;
      frond.add(inner, outer);
      g.add(frond);
    }

    // 根元の熱帯シダ低木
    for (let f = 0; f < 5; f++) {
      const a = (f / 5) * Math.PI * 2;
      const bush = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.9, 6), darkLeafMat);
      bush.position.set(Math.cos(a) * 0.65, 0.4, Math.sin(a) * 0.65);
      g.add(bush);
    }
    this.stageGroup.add(g);
  }

  _createTropicalGrassTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#436432';
    ctx.fillRect(0, 0, size, size);
    const rand = this._makeSeededRand(334);
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(84,122,52,0.35)' : 'rgba(38,60,26,0.35)';
      ctx.fillRect(rand() * size, rand() * size, 4 + rand() * 14, 4 + rand() * 14);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(18, 18);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _createCarvedStoneTextures(isSandstoneCourt) {
    const size = 512;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = size;
    cCanvas.height = bCanvas.height = size;
    const cCtx = cCanvas.getContext('2d');
    const bCtx = bCanvas.getContext('2d');

    cCtx.fillStyle = isSandstoneCourt ? '#6b5e4b' : '#3d3a35';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(28, 28, 28)';
    bCtx.fillRect(0, 0, size, size);

    const rand = this._makeSeededRand(isSandstoneCourt ? 887 : 919);
    const rows = 8;
    const cols = 6;
    const w = size / cols;
    const h = size / rows;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (w * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * w + offset + 3;
        const by = r * h + 3;
        const bw = w - 6;
        const bh = h - 6;

        const base = isSandstoneCourt ? 156 : 112;
        const v = base + Math.floor((rand() - 0.5) * 28);
        cCtx.fillStyle = isSandstoneCourt
          ? `rgb(${v + 24}, ${v + 12}, ${v - 10})`
          : `rgb(${v + 4}, ${v}, ${v - 6})`;
        cCtx.fillRect(bx, by, bw, bh);

        const bv = 170 + Math.floor(rand() * 65);
        bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
        bCtx.fillRect(bx, by, bw, bh);

        // レリーフ彫り枠（遺跡壁用）
        if (!isSandstoneCourt && rand() > 0.35) {
          cCtx.strokeStyle = 'rgba(30, 28, 24, 0.45)';
          cCtx.lineWidth = 3;
          cCtx.strokeRect(bx + 7, by + 7, bw - 14, bh - 14);
          bCtx.strokeStyle = 'rgb(90, 90, 90)';
          bCtx.lineWidth = 3;
          bCtx.strokeRect(bx + 7, by + 7, bw - 14, bh - 14);
        }

        // 苔のしみ
        if (rand() > 0.68) {
          cCtx.fillStyle = 'rgba(65, 96, 46, 0.32)';
          cCtx.fillRect(bx, by + bh - 10, bw * (0.4 + rand() * 0.5), 10);
        }
      }
    }

    const map = new THREE.CanvasTexture(cCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = this.maxAnisotropy;

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.anisotropy = this.maxAnisotropy;

    return { map, bumpMap };
  }

  /* ==========================================================================
   * STAGE 4：VS韓国（リアルな狭い夜の商店街・屋台・ネオン看板・雑踏）
   * ========================================================================== */
  _buildStageKoreaStreet() {
    this.scene.background = new THREE.Color(0x0b1021);
    this.scene.fog = new THREE.FogExp2(0x101830, 0.018);

    this.stageGroup.add(new THREE.HemisphereLight(0x60a5fa, 0x291c3a, 0.35));

    // 少し濡れてネオンが鈍く反射するリアルな商店街アスファルト
    const { map: roadMap, roughnessMap: roadRough } = this._createWetAsphaltTextures();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(10.6, 48.0),
      new THREE.MeshStandardMaterial({
        map: roadMap,
        roughnessMap: roadRough,
        roughness: 0.72,
        metalness: 0.14,
      })
    );
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    this.stageGroup.add(road);

    // 歩道の縁石・排水溝・点字ブロック付きタイル歩道
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const grateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.65 });
    const tileTex = this._createSidewalkTileTexture();
    const sidewalkMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.78 });
    const tactileMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.75 });

    for (const xSign of [-1, 1]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 48.0), sidewalkMat);
      sw.position.set(xSign * 6.95, 0.09, 0);
      sw.receiveShadow = true;
      this.stageGroup.add(sw);

      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 48.0), curbMat);
      curb.position.set(xSign * 5.28, 0.1, 0);
      this.stageGroup.add(curb);

      // 黄色い点字ブロック帯
      const tactile = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 44.0), tactileMat);
      tactile.rotation.x = -Math.PI / 2;
      tactile.position.set(xSign * 5.65, 0.186, 0);
      this.stageGroup.add(tactile);

      // 排水グレーチング
      for (let gz = -14; gz <= 14; gz += 4.8) {
        const grate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.9), grateMat);
        grate.position.set(xSign * 4.98, 0.01, gz);
        this.stageGroup.add(grate);
      }
    }

    // 路面に描かれた少し擦れた白線コート
    this._buildCourtLines({ color: 0xfef9c3 });

    // ネオン反射用のカラー点光源（通り沿いに配置）
    const neonLights = [
      { pos: [-5.8, 4.2, -9], color: 0xff3b6b, intensity: 6.5 },
      { pos: [5.8, 4.2, -6], color: 0x38bdf8, intensity: 6.5 },
      { pos: [-5.8, 4.2, 2], color: 0xfbbf24, intensity: 5.5 },
      { pos: [5.8, 4.2, 7], color: 0xa855f7, intensity: 5.5 },
      { pos: [0, 6.2, -15.5], color: 0xf43f5e, intensity: 8.0 },
    ];
    for (const nl of neonLights) {
      const pl = new THREE.PointLight(nl.color, nl.intensity, 18, 1.6);
      pl.position.set(...nl.pos);
      this.stageGroup.add(pl);
    }

    // 商店街のリアルな多層店舗ビル群（レンガ・タイル外壁、1F店舗・ガラス戸・暖色店内・屋台・室外機・縦横ネオン）
    const shopSpecs = [
      { hLines: ['서울 야시장', 'SEOUL MARKET'], vText: '야시장맛집', bg: '#b91c1c', border: '#fef08a', awning: 0xdc2626 },
      { hLines: ['황금 치킨', 'CHICKEN & BEER'], vText: '생맥주치킨', bg: '#1e3a8a', border: '#38bdf8', awning: 0x1d4ed8 },
      { hLines: ['원조 떡볶이', 'TTEOKBOKKI'], vText: '분식천국', bg: '#c2410c', border: '#fde047', awning: 0xea580c },
      { hLines: ['세팍타크로', 'TAKRAW CLUB'], vText: '타크로클럽', bg: '#0f172a', border: '#22d3ee', awning: 0x0e7490 },
      { hLines: ['24시 카페', 'COFFEE HOUSE'], vText: '커피전문점', bg: '#581c87', border: '#f472b6', awning: 0x7c3aed },
      { hLines: ['할매 국수', 'NOODLE HOUSE'], vText: '손칼국수', bg: '#065f46', border: '#bef264', awning: 0x15803d },
    ];
    const facadeTex = this._createShopFacadeTexture();
    const acMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6, metalness: 0.2 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 });
    const interiorMat = new THREE.MeshBasicMaterial({ color: 0xffe4b5 });
    const rand = this._makeSeededRand(404);

    let sIdx = 0;
    for (const xSign of [-1, 1]) {
      for (let z = -15.6; z <= 13.5; z += 4.8) {
        const spec = shopSpecs[sIdx % shopSpecs.length];
        const bH = 8.4 + (sIdx % 3) * 2.1;
        const wallX = xSign * 10.6;
        const frontX = xSign * 8.1;

        // 建物本体（タイル外壁）
        const building = new THREE.Mesh(
          new THREE.BoxGeometry(5.0, bH, 4.65),
          new THREE.MeshStandardMaterial({
            map: facadeTex,
            color: sIdx % 2 === 0 ? 0x64748b : 0x78716c,
            roughness: 0.85,
          })
        );
        building.position.set(wallX, bH * 0.5, z);
        this.stageGroup.add(building);

        // 1階店舗の奥行きあるガラス前面（枠＋光る店内＋棚シルエット）
        const shopFront = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 4.2), frameMat);
        shopFront.position.set(frontX, 1.5, z);
        this.stageGroup.add(shopFront);

        const glassWin = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.3), interiorMat);
        glassWin.position.set(frontX - xSign * 0.09, 1.5, z);
        glassWin.rotation.y = xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        this.stageGroup.add(glassWin);

        // ガラスの格子サッシ
        for (const gzOff of [-1.2, 0, 1.2]) {
          const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.35, 0.06), frameMat);
          mullion.position.set(frontX - xSign * 0.11, 1.5, z + gzOff);
          this.stageGroup.add(mullion);
        }

        // 1F大型横長看板（庇のすぐ上）
        const hTex = this._createTextSignTexture(spec.hLines, {
          bg: spec.bg,
          border: spec.border,
          glow: true,
        });
        const hSign = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 1.05, 4.35),
          new THREE.MeshBasicMaterial({ map: hTex })
        );
        hSign.position.set(frontX - xSign * 0.14, 3.35, z);
        this.stageGroup.add(hSign);

        // 傾斜オーニング（ストライプ風の庇）
        const awning = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.16, 4.2),
          new THREE.MeshStandardMaterial({ color: spec.awning, roughness: 0.72 })
        );
        awning.position.set(frontX - xSign * 0.52, 2.72, z);
        awning.rotation.z = xSign * 0.28;
        this.stageGroup.add(awning);

        // 2階・3階の窓（一部点灯）＋エアコン室外機
        for (let fl = 0; fl < 2; fl++) {
          const fy = 5.1 + fl * 2.6;
          if (fy > bH - 0.8) continue;
          const lit = (sIdx + fl) % 3 !== 0;
          const winMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(2.6, 1.45),
            new THREE.MeshBasicMaterial({ color: lit ? 0xfef3c7 : 0x1e293b })
          );
          winMesh.position.set(frontX - xSign * 0.06, fy, z);
          winMesh.rotation.y = xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
          this.stageGroup.add(winMesh);

          // 室外機
          const ac = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.58, 0.78), acMat);
          ac.position.set(frontX - xSign * 0.25, fy - 0.5, z + 1.65);
          this.stageGroup.add(ac);
        }

        // 通りへ突き出す縦型ネオン看板（ブラケット付き）
        const vTex = this._createTextSignTexture([spec.vText], {
          width: 192,
          height: 512,
          bg: spec.bg,
          border: spec.border,
          textColor: '#ffffff',
          glow: true,
          vertical: true,
        });
        const vSign = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, 2.65, 0.18),
          new THREE.MeshBasicMaterial({ map: vTex })
        );
        vSign.position.set(frontX - xSign * 0.85, 5.5 + (sIdx % 2) * 1.1, z - 1.5);
        this.stageGroup.add(vSign);

        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.08), frameMat);
        bracket.position.set(frontX - xSign * 0.3, 6.2 + (sIdx % 2) * 1.1, z - 1.5);
        this.stageGroup.add(bracket);

        // 一部の店の前に韓国屋台（ポジャンマチャ風）やビールケースを配置
        if (sIdx % 2 === 0 && Math.abs(z) < 11) {
          this._addKoreanStreetStall(xSign * 7.25, z + 0.3, xSign);
        }

        sIdx++;
      }
    }

    // 商店街のコンクリート電柱＋複雑な電線束＋街路灯
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
    const lanternColors = [0xfef08a, 0xfb7185, 0x38bdf8, 0xfb923c, 0x4ade80];

    for (let z = -12; z <= 10; z += 5.5) {
      for (const xSign of [-1, 1]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 7.6, 8), poleMat);
        pole.position.set(xSign * 5.85, 3.8, z);
        this.stageGroup.add(pole);
      }

      // 横断する電線と吊り下げ提灯列
      for (const wy of [6.9, 7.25]) {
        const wire = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.025, 0.025), wireMat);
        wire.position.set(0, wy, z);
        this.stageGroup.add(wire);
      }
      for (let lx = -4.8; lx <= 4.8; lx += 1.6) {
        const sag = Math.cos((lx / 5.5) * Math.PI * 0.5) * 0.32;
        const lantern = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.3, 8),
          new THREE.MeshBasicMaterial({
            color: lanternColors[Math.abs(Math.round(lx * 2 + z)) % lanternColors.length],
          })
        );
        lantern.position.set(lx, 6.62 - sag, z);
        this.stageGroup.add(lantern);
      }
    }

    // 奥の商店街大型アーチゲート（鉄骨柱＋ネオンゲートサイン）
    for (const gx of [-6.0, 6.0]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 7.8, 0.55), frameMat);
      col.position.set(gx, 3.9, -16.8);
      this.stageGroup.add(col);
    }
    const archTex = this._createTextSignTexture(['전통 시장 먹자골목', 'SEOUL NIGHT MARKET STREET'], {
      width: 1024,
      height: 256,
      bg: '#1e1b4b',
      bg2: '#311042',
      border: '#f43f5e',
      textColor: '#fef08a',
      subColor: '#38bdf8',
      glow: true,
    });
    const archSign = new THREE.Mesh(
      new THREE.BoxGeometry(12.8, 2.2, 0.42),
      new THREE.MeshBasicMaterial({ map: archTex })
    );
    archSign.position.set(0, 6.8, -16.8);
    this.stageGroup.add(archSign);

    // 観客：商店街の人だかり（約96人：左右歩道2列＋奥側立ち見＋2階窓）
    const shirts = [0x1e293b, 0xf8fafc, 0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xec4899, 0x6366f1, 0x475569];
    const skins = [0xebc7a8, 0xe2b896, 0xd8ad89];
    const people = [];

    for (const xSign of [-1, 1]) {
      for (const rowOff of [5.55, 6.45]) {
        for (let z = -10.5; z <= 10.2; z += 1.0) {
          if (rowOff > 6.0 && rand() > 0.72) continue;
          people.push({
            x: xSign * (rowOff + (rand() - 0.5) * 0.16),
            y: 0.18,
            z: z + (rand() - 0.5) * 0.22,
            rotY: xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
            seated: false,
            shirtColor: shirts[Math.floor(rand() * shirts.length)],
            skinColor: skins[Math.floor(rand() * skins.length)],
            hatColor: rand() > 0.7 ? 0x18181b : null,
            phase: rand() * Math.PI * 2,
          });
        }
      }
    }
    for (let x = -4.2; x <= 4.2; x += 1.05) {
      people.push({
        x: x + (rand() - 0.5) * 0.2,
        y: 0,
        z: -12.2 - rand() * 0.6,
        rotY: 0,
        seated: false,
        shirtColor: shirts[Math.floor(rand() * shirts.length)],
        skinColor: skins[Math.floor(rand() * skins.length)],
        hatColor: null,
        phase: rand() * Math.PI * 2,
      });
    }
    this._addSpectators(people);
  }

  _addKoreanStreetStall(x, z, xSign) {
    const g = new THREE.Group();
    g.position.set(x, 0.18, z);

    const counterMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.65 });
    const tentMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.8 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.7 });
    const stoolMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.7 });

    const counter = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 1.85), counterMat);
    counter.position.y = 0.45;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.15, 2.05), tentMat);
    roof.position.y = 2.05;
    const warmBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffedd5 })
    );
    warmBulb.position.set(-xSign * 0.2, 1.85, 0);

    // プラスチック丸椅子＆ビールケース
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.45, 8), stoolMat);
    stool.position.set(-xSign * 0.6, 0.225, -0.55);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.48), crateMat);
    crate.position.set(0, 0.16, 1.2);

    g.add(counter, roof, warmBulb, stool, crate);
    this.stageGroup.add(g);
  }

  _createWetAsphaltTextures() {
    const size = 512;
    const cCanvas = document.createElement('canvas');
    const rCanvas = document.createElement('canvas');
    cCanvas.width = rCanvas.width = size;
    cCanvas.height = rCanvas.height = size;
    const cCtx = cCanvas.getContext('2d');
    const rCtx = rCanvas.getContext('2d');

    cCtx.fillStyle = '#202530';
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgb(195, 195, 195)';
    rCtx.fillRect(0, 0, size, size);

    const rand = this._makeSeededRand(441);
    for (let i = 0; i < 3500; i++) {
      const g = 24 + Math.floor(rand() * 28);
      cCtx.fillStyle = `rgb(${g}, ${g + 3}, ${g + 9})`;
      cCtx.fillRect(rand() * size, rand() * size, 3, 3);
    }
    // 濡れた水たまり（ラフネスを低くしてネオンが艶やかに映る）
    for (let p = 0; p < 18; p++) {
      const px = rand() * size;
      const py = rand() * size;
      const rx = 25 + rand() * 75;
      const ry = 20 + rand() * 60;
      const grad = rCtx.createRadialGradient(px, py, 4, px, py, rx);
      grad.addColorStop(0, 'rgba(38, 38, 38, 0.92)');
      grad.addColorStop(1, 'rgba(195, 195, 195, 0)');
      rCtx.fillStyle = grad;
      rCtx.beginPath();
      rCtx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      rCtx.fill();
    }

    const map = new THREE.CanvasTexture(cCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3, 12);
    map.colorSpace = THREE.SRGBColorSpace;

    const roughnessMap = new THREE.CanvasTexture(rCanvas);
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(3, 12);

    return { map, roughnessMap };
  }

  _createSidewalkTileTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#3f4754';
    ctx.fillRect(0, 0, size, size);
    const step = 32;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        ctx.fillStyle = (x / step + y / step) % 2 === 0 ? '#525c6b' : '#4a5361';
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 24);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _createShopFacadeTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 16) {
      for (let x = 0; x < size; x += 32) {
        const off = ((y / 16) % 2) * 16;
        ctx.fillStyle = (x + y) % 48 === 0 ? '#475569' : '#3e4c5e';
        ctx.fillRect(x + off - 16 + 1, y + 1, 30, 14);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ==========================================================================
   * STAGE 5：VSマレーシア（超高層ビル屋内パノラマコート・夜景一望）
   * ========================================================================== */
  _buildStageMalaysiaIndoorTower() {
    // 窓の外に広がるクアラルンプールの都会の夜景空
    this.scene.background = new THREE.Color(0x0b152c);
    this.scene.fog = new THREE.Fog(0x102042, 34, 115);

    // 洗練された高級ビル屋内のライティング
    this.stageGroup.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.55));
    const indoorGlowA = new THREE.PointLight(0xfff4e0, 4.5, 36, 1.3);
    indoorGlowA.position.set(0, 10.5, -5);
    const indoorGlowB = new THREE.PointLight(0x93c5fd, 3.8, 34, 1.3);
    indoorGlowB.position.set(0, 10.5, 7);
    this.stageGroup.add(indoorGlowA, indoorGlowB);

    const hallW = 24.0;
    const hallL = 34.0;
    const hallH = 12.6;

    // ビル屋内の磨かれた石材ロビーフロア（テクスチャ付き）
    const marbleTex = this._createMarbleFloorTexture();
    const lobbyFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW, hallL),
      new THREE.MeshStandardMaterial({
        map: marbleTex,
        roughness: 0.24,
        metalness: 0.16,
      })
    );
    lobbyFloor.rotation.x = -Math.PI / 2;
    lobbyFloor.position.y = -0.015;
    lobbyFloor.receiveShadow = true;
    this.stageGroup.add(lobbyFloor);

    // 屋内特設コートマット（モダンなネイビー外周＋ロイヤルブルーインコート＋ゴールド縁取り）
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.65 });
    const borderFrame = new THREE.Mesh(new THREE.PlaneGeometry(13.8, 21.6), trimMat);
    borderFrame.rotation.x = -Math.PI / 2;
    borderFrame.position.y = -0.008;
    this.stageGroup.add(borderFrame);

    const runoff = new THREE.Mesh(
      new THREE.PlaneGeometry(13.4, 21.2),
      new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.52 })
    );
    runoff.rotation.x = -Math.PI / 2;
    runoff.position.y = -0.004;
    runoff.receiveShadow = true;
    this.stageGroup.add(runoff);

    const inCourt = new THREE.Mesh(
      new THREE.PlaneGeometry(COURT.WIDTH, COURT.LENGTH),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.44 })
    );
    inCourt.rotation.x = -Math.PI / 2;
    inCourt.position.y = 0;
    inCourt.receiveShadow = true;
    this.stageGroup.add(inCourt);

    this._buildCourtLines({ color: 0xffffff });

    // ===== 屋内超高層ビル建築（全面ガラスカーテンウォール・構造柱・木製天井ルーバー・2F回廊） =====
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.78 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.18 });
    const woodLouverMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.55 });
    const glassWallMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.14,
      roughness: 0.08,
      metalness: 0.25,
      side: THREE.DoubleSide,
    });

    // 奥・左右の床から天井までのパノラマガラス壁＋アルミマリオン（格子フレーム）
    const addGlassWall = (length, x, z, rotY) => {
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(length, hallH), glassWallMat);
      glass.position.set(x, hallH * 0.5, z);
      glass.rotation.y = rotY;
      this.stageGroup.add(glass);

      // 水平のアルミ梁
      for (const my of [0.15, 3.6, 7.2, 10.8, hallH - 0.15]) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(length, 0.18, 0.22), steelMat);
        beam.position.set(x, my, z);
        beam.rotation.y = rotY;
        this.stageGroup.add(beam);
      }

      // 垂直のマリオン柱
      const cols = Math.round(length / 3.4);
      for (let i = 0; i <= cols; i++) {
        const offset = -length * 0.5 + (i / cols) * length;
        const isMainPillar = i === 0 || i === cols || i % 3 === 0;
        const pSize = isMainPillar ? 0.52 : 0.16;
        const col = new THREE.Mesh(
          new THREE.BoxGeometry(pSize, hallH, pSize),
          isMainPillar ? concreteMat : steelMat
        );
        const cx = x + Math.cos(rotY) * offset;
        const cz = z - Math.sin(rotY) * offset;
        col.position.set(cx, hallH * 0.5, cz);
        this.stageGroup.add(col);
      }
    };

    // 奥壁(-Z)と左右壁(±X)を全面ガラス張りにして都会夜景を見せる
    addGlassWall(hallW, 0, -hallL * 0.5, 0);
    addGlassWall(hallL, -hallW * 0.5, 0, Math.PI * 0.5);
    addGlassWall(hallL, hallW * 0.5, 0, -Math.PI * 0.5);

    // 室内2階メザニン（左右の吹き抜け観戦バルコニー＋ガラス手すり＋間接照明）
    const deckMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42 });
    const railGlassMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.28,
      roughness: 0.1,
    });
    const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });

    for (const xSign of [-1, 1]) {
      const mezDeck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.42, hallL - 2), deckMat);
      mezDeck.position.set(xSign * (hallW * 0.5 - 1.5), 5.6, 0);
      this.stageGroup.add(mezDeck);

      const mezLed = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, hallL - 2), ledStripMat);
      mezLed.position.set(xSign * (hallW * 0.5 - 2.9), 5.42, 0);
      this.stageGroup.add(mezLed);

      const mezGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, hallL - 2), railGlassMat);
      mezGlass.position.set(xSign * (hallW * 0.5 - 2.86), 6.32, 0);
      this.stageGroup.add(mezGlass);

      const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, hallL - 2), trimMat);
      handrail.position.set(xSign * (hallW * 0.5 - 2.86), 6.86, 0);
      this.stageGroup.add(handrail);
    }

    // モダンな高層ビル天井（ダークスラブ＋木製ルーバー梁＋リニアLED照明）
    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW + 0.5, hallL + 0.5),
      new THREE.MeshBasicMaterial({ color: 0x0f172a })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = hallH;
    this.stageGroup.add(ceil);

    const linearLightMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    for (let z = -14; z <= 14; z += 2.2) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(hallW - 0.8, 0.34, 0.24), woodLouverMat);
      louver.position.set(0, hallH - 0.24, z);
      this.stageGroup.add(louver);
    }
    for (const lx of [-5.2, 0, 5.2]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 22.0), linearLightMat);
      strip.position.set(lx, hallH - 0.44, 0);
      this.stageGroup.add(strip);
    }

    // 室内奥上部の洗練された大会デジタルサイン
    const klSignTex = this._createTextSignTexture(['KUALA LUMPUR SKY ARENA', 'MALAYSIA MASTERS'], {
      width: 1024,
      height: 192,
      bg: '#0f172a',
      border: '#d4af37',
      textColor: '#fef08a',
      subColor: '#e0f2fe',
      glow: true,
    });
    const klSign = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 1.55, 0.22),
      new THREE.MeshBasicMaterial({ map: klSignTex })
    );
    klSign.position.set(0, 10.6, -hallL * 0.5 + 0.5);
    this.stageGroup.add(klSign);

    // ===== ガラスの向こう側：クアラルンプール高層夜景パノラマ =====
    const winTex = this._createSkyscraperWindowTexture();
    const bldgMatA = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissiveMap: winTex,
      emissive: 0xfef08a,
      emissiveIntensity: 0.95,
      roughness: 0.35,
      metalness: 0.65,
    });
    const bldgMatB = new THREE.MeshStandardMaterial({
      color: 0x172554,
      emissiveMap: winTex,
      emissive: 0x7dd3fc,
      emissiveIntensity: 0.85,
      roughness: 0.3,
      metalness: 0.7,
    });

    // 高層階から見下ろす感じが出るようビルの底をマイナスYまで伸ばす
    const skyPositions = [
      [-30, -40, 10, 56, 10], [-18, -46, 9, 48, 9], [18, -46, 9, 52, 9], [30, -38, 10, 58, 10],
      [-34, -20, 9, 46, 10], [-36, -2, 10, 44, 10], [-34, 14, 9, 42, 9],
      [34, -20, 9, 50, 10], [36, -2, 10, 46, 10], [34, 14, 9, 40, 9],
      [-48, -32, 12, 62, 12], [48, -32, 12, 64, 12],
    ];
    skyPositions.forEach(([x, z, w, h, d], idx) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), idx % 2 === 0 ? bldgMatA : bldgMatB);
      b.position.set(x, h * 0.5 - 22, z);
      this.stageGroup.add(b);
    });

    // ペトロナスツインタワー（正面ガラスの向こうに聳え立つ）
    const twinMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      emissiveMap: winTex,
      emissive: 0xbae6fd,
      emissiveIntensity: 1.05,
      roughness: 0.22,
      metalness: 0.88,
    });
    const twinGroup = new THREE.Group();
    twinGroup.position.set(0, -16, -54);
    for (const tx of [-5.2, 5.2]) {
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.8, 32, 8), twinMat);
      lower.position.set(tx, 16, 0);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 16, 8), twinMat);
      upper.position.set(tx, 40, 0);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 8.5, 8), twinMat);
      spire.position.set(tx, 52.2, 0);
      twinGroup.add(lower, upper, spire);
    }
    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(9.8, 1.35, 1.4),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
    );
    bridge.position.set(0, 26.5, 0);
    twinGroup.add(bridge);
    this.stageGroup.add(twinGroup);

    // 屋内観戦スタンド（洗練された黒＆木目2段＋2階吹き抜け回廊に都会の観衆 約140人）
    const standMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
    const rand = this._makeSeededRand(505);
    const shirts = [0xfacc15, 0x111827, 0x38bdf8, 0xf8fafc, 0xef4444, 0x0f172a, 0x94a3b8];
    const skins = [0xc68960, 0xb87a52, 0xd9a680, 0x9c6644];
    const people = [];

    for (const xSign of [-1, 1]) {
      for (let t = 0; t < 2; t++) {
        const xPos = xSign * (8.4 + t * 0.95);
        const yTop = 0.55 + t * 0.52;
        const riser = new THREE.Mesh(new THREE.BoxGeometry(0.92, yTop, 19.5), standMat);
        riser.position.set(xPos, yTop * 0.5, 0);
        this.stageGroup.add(riser);

        for (let z = -8.8; z <= 8.8; z += 1.05) {
          people.push({
            x: xPos,
            y: yTop,
            z: z + (rand() - 0.5) * 0.18,
            rotY: xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
            seated: true,
            shirtColor: shirts[Math.floor(rand() * shirts.length)],
            skinColor: skins[Math.floor(rand() * skins.length)],
            hatColor: null,
            phase: rand() * Math.PI * 2,
          });
        }
      }

      // 2階吹き抜けギャラリーの立ち見観衆
      for (let z = -11.5; z <= 11.5; z += 1.25) {
        people.push({
          x: xSign * (hallW * 0.5 - 2.35),
          y: 5.82,
          z,
          rotY: xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
          seated: false,
          shirtColor: shirts[Math.floor(rand() * shirts.length)],
          skinColor: skins[Math.floor(rand() * skins.length)],
          hatColor: null,
          phase: rand() * Math.PI * 2,
        });
      }
    }

    // 奥窓際にも1列観衆（夜景を遮らないよう低め）
    for (let x = -6.2; x <= 6.2; x += 1.15) {
      people.push({
        x,
        y: 0,
        z: -13.2,
        rotY: 0,
        seated: true,
        shirtColor: shirts[Math.floor(rand() * shirts.length)],
        skinColor: skins[Math.floor(rand() * skins.length)],
        hatColor: null,
        phase: rand() * Math.PI * 2,
      });
    }

    this._addSpectators(people);
  }

  _createMarbleFloorTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1d2432';
    ctx.fillRect(0, 0, size, size);

    const step = 128;
    const rand = this._makeSeededRand(555);
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const s = 34 + Math.floor(rand() * 14);
        ctx.fillStyle = `rgb(${s}, ${s + 6}, ${s + 16})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.08)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + rand() * step, y);
        ctx.lineTo(x + rand() * step, y + step);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 8);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _createSkyscraperWindowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 256, 512);

    const rand = this._makeSeededRand(991);
    for (let y = 10; y < 500; y += 16) {
      for (let x = 10; x < 246; x += 18) {
        if (rand() > 0.35) {
          const b = 155 + Math.floor(rand() * 100);
          ctx.fillStyle = `rgb(${b}, ${b}, ${b})`;
          ctx.fillRect(x, y, 11, 8);
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 4);
    return tex;
  }

  /* ==========================================================================
   * STAGE 6：VSタイ（TERMINAL 21 キングスカップ世界選手権特設会場・画像準拠）
   * ========================================================================== */
  /* ==========================================================================
   * STAGE 6：VSタイ（TERMINAL 21 キングスカップ特設会場・白壁＆朱色コート＆主審）
   * ========================================================================== */
  _buildStageThailandTerminal21() {
    // 明るく清潔なショッピングモール内大型イベントホール（白〜ライトグレー基調）
    this.scene.background = new THREE.Color(0xe6ecf4);
    this.scene.fog = new THREE.Fog(0xe6ecf4, 42, 108);

    // 明るい白色アリーナ照明
    this.stageGroup.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.95));
    const hallSpotA = new THREE.PointLight(0xffffff, 4.2, 42, 1.2);
    hallSpotA.position.set(0, 12.2, -4);
    const hallSpotB = new THREE.PointLight(0xfffaf0, 3.6, 38, 1.2);
    hallSpotB.position.set(0, 12.2, 7);
    this.stageGroup.add(hallSpotA, hallSpotB);

    const hallW = 38.0;
    const hallL = 46.0;
    const hallH = 14.8;

    // 明るい商業イベントホールのタイル・カーペット床（ライトグレー）
    const floorTex = this._createTerminalHallFloorTexture();
    const hallFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW, hallL),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        color: 0xd6dce5,
        roughness: 0.78,
        metalness: 0.04,
      })
    );
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.y = -0.014;
    hallFloor.receiveShadow = true;
    this.stageGroup.add(hallFloor);

    // キングスカップ公式PVCマット：
    // 外周ランオフ＝鮮やかなディープグリーン、インコート＝写真に寄せた鮮やかな朱色（バーミリオン）
    const greenRunoff = new THREE.Mesh(
      new THREE.PlaneGeometry(13.8, 21.8),
      new THREE.MeshStandardMaterial({ color: 0x168049, roughness: 0.56 })
    );
    greenRunoff.rotation.x = -Math.PI / 2;
    greenRunoff.position.y = -0.005;
    greenRunoff.receiveShadow = true;
    this.stageGroup.add(greenRunoff);

    const vermilionCourt = new THREE.Mesh(
      new THREE.PlaneGeometry(COURT.WIDTH, COURT.LENGTH),
      new THREE.MeshStandardMaterial({ color: 0xd94528, roughness: 0.5 })
    );
    vermilionCourt.rotation.x = -Math.PI / 2;
    vermilionCourt.position.y = 0;
    vermilionCourt.receiveShadow = true;
    this.stageGroup.add(vermilionCourt);

    this._buildCourtLines({ color: 0xffffff });

    // ===== コートを囲むスポンサーAボード（白基調＋赤・青・緑の大会パネル） =====
    const sponsorTex = this._createKingsCupSponsorStripTexture();
    const sponsorMat = new THREE.MeshBasicMaterial({ map: sponsorTex });
    const boardBackMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ec, roughness: 0.7 });

    for (const xSign of [-1, 1]) {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.9, 21.2),
        [sponsorMat, sponsorMat, boardBackMat, boardBackMat, boardBackMat, boardBackMat]
      );
      board.position.set(xSign * 7.65, 0.45, 0);
      this.stageGroup.add(board);
    }
    const endBoard = new THREE.Mesh(
      new THREE.BoxGeometry(15.2, 0.9, 0.18),
      [boardBackMat, boardBackMat, boardBackMat, boardBackMat, sponsorMat, sponsorMat]
    );
    endBoard.position.set(0, 0.45, -11.4);
    this.stageGroup.add(endBoard);

    // ===== ネット左の主審台＋主審（審判員）、副審、四隅の線審、大会オフィシャル卓 =====
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.65 });
    const refBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 });
    const refChair = new THREE.Group();
    refChair.position.set(-4.25, 0, 0);

    // 主審台の脚・はしご・手すり・シート
    for (const lx of [-0.28, 0.28]) {
      for (const lz of [-0.28, 0.28]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.56, 8), metalMat);
        leg.position.set(lx, 0.78, lz);
        refChair.add(leg);
      }
    }
    for (const sy of [0.42, 0.84, 1.24]) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.06), metalMat);
      rung.position.set(0, sy, -0.28);
      refChair.add(rung);
    }
    const refPlatform = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.68), metalMat);
    refPlatform.position.y = 1.56;
    const refSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.54), refBlueMat);
    refSeat.position.y = 1.65;
    const refBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.54), refBlueMat);
    refBack.position.set(-0.26, 1.92, 0);
    // 手すり
    for (const rz of [-0.29, 0.29]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.04), metalMat);
      rail.position.set(0, 2.02, rz);
      refChair.add(rail);
    }
    // 主審台の正面スカート（白＋青の大会ロゴ風）
    const refSkirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 1.38, 0.64),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 })
    );
    refSkirt.position.set(0.3, 0.72, 0);
    refChair.add(refPlatform, refSeat, refBack, refSkirt);

    // 主審（ネット左の主審台に座ってコート中央を見ている）
    const mainRef = this._createOfficialFigure({
      shirtColor: 0x1e3a8a,
      pantsColor: 0x0f172a,
      skinColor: 0xcf9772,
      seated: true,
    });
    mainRef.position.set(0.02, 1.72, 0);
    mainRef.rotation.y = Math.PI * 0.5;
    refChair.add(mainRef);
    this.stageGroup.add(refChair);

    // ネット右側の副審（立位）
    const assistRef = this._createOfficialFigure({
      shirtColor: 0x1e3a8a,
      pantsColor: 0x0f172a,
      skinColor: 0xc68e68,
      seated: false,
    });
    assistRef.position.set(4.35, 0, 0);
    assistRef.rotation.y = -Math.PI * 0.5;
    this.stageGroup.add(assistRef);

    // コート四隅の線審（赤い旗を持って着席）
    const lineJudgeSpots = [
      { x: -5.4, z: -7.6, ry: 0.45 },
      { x: 5.4, z: -7.6, ry: -0.45 },
      { x: -5.4, z: 7.6, ry: Math.PI - 0.45 },
      { x: 5.4, z: 7.6, ry: -Math.PI + 0.45 },
    ];
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    for (const lj of lineJudgeSpots) {
      const stool = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.42), chairMat);
      stool.position.set(lj.x, 0.225, lj.z);
      const judge = this._createOfficialFigure({
        shirtColor: 0xf8fafc,
        pantsColor: 0x1e293b,
        skinColor: 0xd19a75,
        seated: true,
        flagColor: 0xef4444,
      });
      judge.position.set(lj.x, 0.46, lj.z);
      judge.rotation.y = lj.ry;
      this.stageGroup.add(stool, judge);
    }

    // 奥側オフィシャルテーブル＋大会スタッフ2名
    const officialTable = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.76, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.7 })
    );
    officialTable.position.set(0, 0.38, -9.85);
    this.stageGroup.add(officialTable);
    for (const ox of [-0.9, 0.9]) {
      const staff = this._createOfficialFigure({
        shirtColor: 0xf8fafc,
        pantsColor: 0x0f172a,
        seated: true,
      });
      staff.position.set(ox, 0.46, -10.45);
      this.stageGroup.add(staff);
    }

    // ===== 白いホール外壁・白い構造柱・白い天井＋シルバーアルミトラス（写真準拠） =====
    const whiteWallMat = new THREE.MeshStandardMaterial({ color: 0xf3f5f8, roughness: 0.85 });
    const whitePillarMat = new THREE.MeshStandardMaterial({ color: 0xe4e9f0, roughness: 0.72 });
    const accentTrimMat = new THREE.MeshStandardMaterial({ color: 0xd1d9e6, roughness: 0.65 });

    const addWall = (w, h, x, y, z, ry) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), whiteWallMat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      this.stageGroup.add(m);
    };
    addWall(hallW, hallH, 0, hallH * 0.5, -hallL * 0.5, 0);
    addWall(hallW, hallH, 0, hallH * 0.5, hallL * 0.5, Math.PI);
    addWall(hallL, hallH, -hallW * 0.5, hallH * 0.5, 0, Math.PI * 0.5);
    addWall(hallL, hallH, hallW * 0.5, hallH * 0.5, 0, -Math.PI * 0.5);

    // 左右と奥の白い建築構造柱＆水平モールディング（白壁にリアルな立体陰影を出す）
    for (const xSign of [-1, 1]) {
      for (let z = -18; z <= 18; z += 6.0) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.9, hallH, 0.9), whitePillarMat);
        pil.position.set(xSign * (hallW * 0.5 - 0.35), hallH * 0.5, z);
        this.stageGroup.add(pil);
      }
      // 白い水平モール帯＋上部ガラス風回廊アクセント
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.65, hallL), accentTrimMat);
      band.position.set(xSign * (hallW * 0.5 - 0.15), 8.8, 0);
      this.stageGroup.add(band);
    }

    // 左右の白壁上部に掲げた大型「TERMINAL 21 / KING'S CUP」バナー
    const wallBannerTex = this._createTextSignTexture(
      ['TERMINAL 21   ★   KING\'S CUP SEPAKTAKRAW WORLD CHAMPIONSHIP'],
      {
        width: 1024,
        height: 192,
        bg: '#1e3a8a',
        border: '#dc2626',
        textColor: '#ffffff',
      }
    );
    const wallBannerMat = new THREE.MeshBasicMaterial({ map: wallBannerTex });
    for (const xSign of [-1, 1]) {
      const wb = new THREE.Mesh(new THREE.PlaneGeometry(24.0, 2.5), wallBannerMat);
      wb.position.set(xSign * (hallW * 0.5 - 0.85), 10.6, 0);
      wb.rotation.y = xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      this.stageGroup.add(wb);
    }

    // 正面奥の巨大ステージバックドロップ＆3面LEDビジョン（白壁ホールに映える公式青・白・金・赤デザイン）
    const backdropTex = this._createKingsCupBackdropTexture();
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(26.0, 10.2),
      new THREE.MeshBasicMaterial({ map: backdropTex })
    );
    backdrop.position.set(0, 6.4, -hallL * 0.5 + 0.55);
    this.stageGroup.add(backdrop);

    const ledCenterTex = this._createTextSignTexture(
      ['37th KING\'S CUP', 'SEPAKTAKRAW WORLD CHAMPIONSHIP', 'TERMINAL 21  ★  TERMINAL HALL'],
      {
        width: 1024,
        height: 512,
        bg: '#0d2666',
        bg2: '#1d4ed8',
        border: '#facc15',
        textColor: '#fde047',
        subColor: '#ffffff',
        glow: true,
      }
    );
    const ledFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 });
    const centerLedFrame = new THREE.Mesh(new THREE.BoxGeometry(10.8, 5.0, 0.32), ledFrameMat);
    centerLedFrame.position.set(0, 7.8, -hallL * 0.5 + 0.82);
    const centerLed = new THREE.Mesh(
      new THREE.PlaneGeometry(10.3, 4.55),
      new THREE.MeshBasicMaterial({ map: ledCenterTex })
    );
    centerLed.position.set(0, 7.8, -hallL * 0.5 + 1.0);
    this.stageGroup.add(centerLedFrame, centerLed);

    const sideLedTex = this._createTextSignTexture(
      ['TERMINAL 21', 'KING\'S CUP', 'THAILAND'],
      {
        width: 512,
        height: 512,
        bg: '#ffffff',
        bg2: '#e0f2fe',
        border: '#dc2626',
        textColor: '#1e3a8a',
        subColor: '#dc2626',
      }
    );
    const sideLedMat = new THREE.MeshBasicMaterial({ map: sideLedTex });
    for (const xSign of [-1, 1]) {
      const sFrame = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.3, 0.28), ledFrameMat);
      sFrame.position.set(xSign * 9.0, 7.4, -hallL * 0.5 + 1.05);
      sFrame.rotation.y = -xSign * 0.12;
      const sLed = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 3.9), sideLedMat);
      sLed.position.set(xSign * 9.0 - xSign * 0.03, 7.4, -hallL * 0.5 + 1.22);
      sLed.rotation.y = -xSign * 0.12;
      this.stageGroup.add(sFrame, sLed);
    }

    // ステージ両脇のタイ国旗ポール
    const thaiFlagTex = this._createThaiFlagTexture();
    const flagPoleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.25 });
    for (const fx of [-13.2, -11.9, 11.9, 13.2]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 5.4, 8), flagPoleMat);
      pole.position.set(fx, 2.7, -hallL * 0.5 + 2.4);
      const flag = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 0.92),
        new THREE.MeshBasicMaterial({ map: thaiFlagTex, side: THREE.DoubleSide })
      );
      flag.position.set(fx + (fx < 0 ? 0.72 : -0.72), 4.85, -hallL * 0.5 + 2.4);
      this.stageGroup.add(pole, flag);
    }

    // 白い天井＋明るいシルバーアルミトラス＋白色LED天井パネル＋万国旗ガーランド
    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW, hallL),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = hallH;
    this.stageGroup.add(ceil);

    const trussMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.72 });
    const fixtureGlowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const rigY = hallH - 1.3;

    for (let z = -15; z <= 15; z += 5.0) {
      const crossTruss = new THREE.Mesh(new THREE.BoxGeometry(32.0, 0.38, 0.38), trussMat);
      crossTruss.position.set(0, rigY, z);
      this.stageGroup.add(crossTruss);

      for (let lx = -10.5; lx <= 10.5; lx += 3.5) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.55), fixtureGlowMat);
        lamp.position.set(lx, rigY - 0.24, z);
        this.stageGroup.add(lamp);
      }
    }
    for (const tx of [-12, -5.5, 5.5, 12]) {
      const longTruss = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 34.0), trussMat);
      longTruss.position.set(tx, rigY + 0.32, 0);
      this.stageGroup.add(longTruss);
    }

    // 天井トラスから並ぶ参加国フラッグ風のカラフルな小旗列
    const flagColors = [0xdc2626, 0x1d4ed8, 0xfacc15, 0x16a34a, 0xffffff, 0xea580c];
    for (const fz of [-10, 0, 10]) {
      for (let i = 0; i < 14; i++) {
        const fx = -13 + i * 2.0;
        const smallFlag = new THREE.Mesh(
          new THREE.PlaneGeometry(0.95, 0.65),
          new THREE.MeshBasicMaterial({
            color: flagColors[i % flagColors.length],
            side: THREE.DoubleSide,
          })
        );
        smallFlag.position.set(fx, rigY - 0.85, fz);
        this.stageGroup.add(smallFlag);
      }
    }

    // ===== 超満員の8段ひな壇観客席（明るい白グレー骨組＋赤青シート＋約420人） =====
    const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
    const skirtMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.78 });
    const seatRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 });
    const seatBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.65 });
    const rand = this._makeSeededRand(606);

    const shirts = [
      0xfacc15, 0xfacc15, 0x1d4ed8, 0x1d4ed8, 0x1e3a8a, 0xdc2626, 0xf8fafc, 0x0f172a, 0x38bdf8, 0xf97316,
    ];
    const skins = [0xc68960, 0xd69f78, 0xb87a52, 0xe2b896];
    const sticks = [0xfacc15, 0x38bdf8, 0xf43f5e, 0xffffff];
    const people = [];

    for (const xSign of [-1, 1]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 25.0), skirtMat);
      skirt.position.set(xSign * 8.45, 0.425, 0);
      this.stageGroup.add(skirt);

      for (let t = 0; t < 8; t++) {
        const xPos = xSign * (9.0 + t * 0.92);
        const yTop = 0.78 + t * 0.56;
        const riser = new THREE.Mesh(new THREE.BoxGeometry(0.94, yTop, 25.0), standMat);
        riser.position.set(xPos, yTop * 0.5, 0);
        this.stageGroup.add(riser);

        const seatStrip = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.08, 24.8),
          t % 2 === 0 ? seatBlueMat : seatRedMat
        );
        seatStrip.position.set(xPos, yTop + 0.04, 0);
        this.stageGroup.add(seatStrip);

        for (let z = -11.4; z <= 11.4; z += 0.94) {
          if (Math.abs(z) < 0.55) continue;
          people.push({
            x: xPos,
            y: yTop,
            z: z + (rand() - 0.5) * 0.14,
            rotY: xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
            seated: true,
            shirtColor: shirts[Math.floor(rand() * shirts.length)],
            skinColor: skins[Math.floor(rand() * skins.length)],
            hatColor: rand() > 0.86 ? 0xfacc15 : null,
            stickColor: rand() > 0.84 ? sticks[Math.floor(rand() * sticks.length)] : null,
            phase: rand() * Math.PI * 2,
          });
        }
      }
    }

    // 奥側ひな壇 4段
    for (let t = 0; t < 4; t++) {
      const zPos = -13.2 - t * 0.92;
      const yTop = 0.68 + t * 0.48;
      const riser = new THREE.Mesh(new THREE.BoxGeometry(16.6, yTop, 0.94), standMat);
      riser.position.set(0, yTop * 0.5, zPos);
      this.stageGroup.add(riser);

      for (let x = -7.6; x <= 7.6; x += 0.96) {
        people.push({
          x: x + (rand() - 0.5) * 0.14,
          y: yTop,
          z: zPos,
          rotY: 0,
          seated: true,
          shirtColor: shirts[Math.floor(rand() * shirts.length)],
          skinColor: skins[Math.floor(rand() * skins.length)],
          hatColor: rand() > 0.86 ? 0x1d4ed8 : null,
          stickColor: rand() > 0.85 ? sticks[Math.floor(rand() * sticks.length)] : null,
          phase: rand() * Math.PI * 2,
        });
      }
    }

    this._addSpectators(people);
  }

  _createTerminalHallFloorTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, size, size);
    const step = 64;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        ctx.fillStyle = (x / step + y / step) % 2 === 0 ? '#dce3ec' : '#d2dae5';
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 12);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _createKingsCupSponsorStripTexture() {
    const w = 1024;
    const h = 128;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const panels = [
      { bg: '#ffffff', fg: '#dc2626', text: 'TERMINAL 21' },
      { bg: '#1e3a8a', fg: '#facc15', text: "KING'S CUP" },
      { bg: '#dc2626', fg: '#ffffff', text: 'MARATHON' },
      { bg: '#ffffff', fg: '#15803d', text: 'ISTAF WORLD' },
      { bg: '#facc15', fg: '#0f172a', text: 'THAILAND' },
      { bg: '#0284c7', fg: '#ffffff', text: 'SEPAKTAKRAW' },
    ];
    const pw = w / panels.length;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    panels.forEach((p, idx) => {
      const px = idx * pw;
      ctx.fillStyle = p.bg;
      ctx.fillRect(px + 2, 4, pw - 4, h - 8);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 2, 4, pw - 4, h - 8);
      ctx.fillStyle = p.fg;
      ctx.font = '900 26px "Arial Narrow", sans-serif';
      ctx.fillText(p.text, px + pw * 0.5, h * 0.52);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    return tex;
  }

  _createKingsCupBackdropTexture() {
    const w = 1024;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0c235c');
    grad.addColorStop(0.5, '#1d4ed8');
    grad.addColorStop(1, '#0f2866');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 金・白・赤の公式大会リボンライン
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 10;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 65 - 30, h);
      ctx.lineTo(i * 65 + 170, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(w - i * 65 + 30, h);
      ctx.lineTo(w - i * 65 - 170, 0);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, h - 88, w, 88);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, h - 94, w, 6);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = '900 32px "Arial Narrow", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TERMINAL 21   •   KING\'S CUP SEPAKTAKRAW   •   THAILAND', w * 0.5, h - 42);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    return tex;
  }

  _createThaiFlagTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 180;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 180, 120);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 20, 180, 80);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 40, 180, 40);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ==========================================================================
   * STAGE 7：VS宇宙（狭いクリスタル小惑星・地球＆星雲・UFOトラクタービーム）
   * ========================================================================== */
  _buildStageSpacePlanet() {
    this.scene.background = new THREE.Color(0x030510);
    this.scene.fog = null;

    this.stageGroup.add(new THREE.HemisphereLight(0x818cf8, 0x312e81, 0.52));
    const cosmicRimA = new THREE.PointLight(0x22d3ee, 5.0, 32, 1.4);
    cosmicRimA.position.set(-9, 6, -8);
    const cosmicRimB = new THREE.PointLight(0xc084fc, 4.5, 32, 1.4);
    cosmicRimB.position.set(9, 5, 8);
    this.stageGroup.add(cosmicRimA, cosmicRimB);

    // 凹凸バンプ付きの小惑星コートサーフェス
    const { map: craterMap, bumpMap: craterBump } = this._createPlanetSurfaceTextures();
    const rockMat = new THREE.MeshStandardMaterial({
      map: craterMap,
      bumpMap: craterBump,
      bumpScale: 0.06,
      roughness: 0.88,
      metalness: 0.14,
    });

    const topGeo = new THREE.CylinderGeometry(1, 0.84, 1.5, 18);
    topGeo.scale(5.45, 1.0, 9.05);
    const planetTop = new THREE.Mesh(topGeo, rockMat);
    planetTop.position.set(0, -0.76, 0);
    planetTop.receiveShadow = true;
    this.stageGroup.add(planetTop);

    // 小惑星の下部ゴツゴツ岩盤
    const underGeo = new THREE.ConeGeometry(1, 6.2, 12);
    underGeo.rotateX(Math.PI);
    underGeo.scale(4.65, 1.0, 7.65);
    const planetUnder = new THREE.Mesh(
      underGeo,
      new THREE.MeshStandardMaterial({ color: 0x1a1638, roughness: 0.95 })
    );
    planetUnder.position.set(0, -4.5, 0);
    this.stageGroup.add(planetUnder);

    // 惑星の縁から突き出る発光クリスタル＆岩塊
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.3,
    });
    const crystalPurpleMat = new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0xa855f7,
      emissiveIntensity: 0.8,
      roughness: 0.2,
      metalness: 0.3,
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const ex = Math.cos(a) * 5.25;
      const ez = Math.sin(a) * 8.65;
      const rockChunk = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.55 + (i % 3) * 0.2, 0),
        new THREE.MeshStandardMaterial({ color: 0x2a244f, roughness: 0.92 })
      );
      rockChunk.position.set(ex, -0.25, ez);
      this.stageGroup.add(rockChunk);

      if (i % 2 === 0) {
        const crys = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.45, 0),
          i % 4 === 0 ? crystalMat : crystalPurpleMat
        );
        crys.scale.set(0.55, 2.2, 0.55);
        crys.position.set(ex * 0.96, 0.38, ez * 0.96);
        crys.rotation.set((i % 3) * 0.15, a, 0.22);
        this.stageGroup.add(crys);
      }
    }

    // 発光ホログラム・コートライン
    this._buildCourtLines({
      color: 0xa5f3fc,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.0,
    });

    // 小惑星外周のホログラムエネルギー境界リング
    const holoPts = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      holoPts.push(new THREE.Vector3(Math.cos(a) * 5.1, 0.42, Math.sin(a) * 8.5));
    }
    const holoLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(holoPts),
      new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72 })
    );
    this.stageGroup.add(holoLine);

    // 満天の星空（1600星）＋背景星雲シート
    const rand = this._makeSeededRand(707);
    const starCount = 1600;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xbae6fd),
      new THREE.Color(0xfef08a),
      new THREE.Color(0xf5d0fe),
      new THREE.Color(0x67e8f9),
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 46 + rand() * 82;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const col = palette[Math.floor(rand() * palette.length)];
      starCol[i * 3] = col.r;
      starCol[i * 3 + 1] = col.g;
      starCol[i * 3 + 2] = col.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    this.stageGroup.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ size: 0.48, vertexColors: true, transparent: true, opacity: 0.96 })
      )
    );

    // 淡く輝く紫とシアンの星雲クラウド（奥の空に配置）
    const nebulaTex = this._createNebulaTexture();
    const nebulaPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 62),
      new THREE.MeshBasicMaterial({
        map: nebulaTex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    nebulaPlane.position.set(0, 18, -78);
    this.stageGroup.add(nebulaPlane);

    // 大陸と雲が描かれた自転する青い地球＋大気ハロー
    const earthTex = this._createEarthTexture();
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(7.8, 28, 22),
      new THREE.MeshStandardMaterial({
        map: earthTex,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.35,
        roughness: 0.58,
      })
    );
    earth.position.set(-22, 13, -52);
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(8.25, 24, 18),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.16,
        side: THREE.BackSide,
      })
    );
    earth.add(atmo);
    this.stageGroup.add(earth);
    this._animItems.push({ type: 'rotate', obj: earth, speed: 0.08 });

    // リング付き巨大惑星（縞模様付き土星風）
    const ringedGroup = new THREE.Group();
    ringedGroup.position.set(25, 17, -56);
    const saturn = new THREE.Mesh(
      new THREE.SphereGeometry(5.8, 24, 18),
      new THREE.MeshStandardMaterial({
        color: 0xe0a15c,
        emissive: 0x7c2d12,
        emissiveIntensity: 0.28,
        roughness: 0.72,
      })
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(7.6, 12.2, 44),
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      })
    );
    ring.rotation.x = Math.PI * 0.38;
    ring.rotation.y = 0.35;
    ringedGroup.add(saturn, ring);
    this.stageGroup.add(ringedGroup);

    // 周囲に漂う浮遊小惑星群
    const asteroidMat = new THREE.MeshStandardMaterial({ color: 0x3b3561, roughness: 0.92 });
    const floatRocks = [
      [-12, 1.5, -9, 1.2], [13, 2.2, -10, 1.4], [-14, 0.5, 4, 1.1],
      [14, 1.0, 5, 1.3], [0, -1.5, -18, 2.0], [-10, 4.5, -18, 1.6], [11, 5.0, -16, 1.5],
    ];
    floatRocks.forEach(([x, y, z, s], idx) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), asteroidMat);
      rock.position.set(x, y, z);
      this.stageGroup.add(rock);
      this._animItems.push({
        type: 'float',
        obj: rock,
        baseY: y,
        amp: 0.45,
        speed: 0.9 + (idx % 3) * 0.25,
        rotSpeed: 0.25,
        phase: idx * 1.1,
      });
    });

    // トラクタービーム付き旋回UFO（2機）
    for (let u = 0; u < 2; u++) {
      const ufo = new THREE.Group();
      const saucer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1.75, 0.42, 18),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.18 })
      );
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      );
      dome.position.y = 0.16;
      const glow = new THREE.Mesh(
        new THREE.TorusGeometry(1.42, 0.09, 8, 24),
        new THREE.MeshBasicMaterial({ color: u === 0 ? 0xf472b6 : 0x4ade80 })
      );
      glow.rotation.x = Math.PI / 2;

      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(1.8, 5.5, 16, 1, true),
        new THREE.MeshBasicMaterial({
          color: u === 0 ? 0x22d3ee : 0x4ade80,
          transparent: true,
          opacity: 0.15,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      beam.position.y = -2.9;
      ufo.add(saucer, dome, glow, beam);
      this.stageGroup.add(ufo);

      this._animItems.push({
        type: 'orbit',
        obj: ufo,
        radius: 14 + u * 5,
        centerZ: -4,
        baseY: 6.8 + u * 2.2,
        bobAmp: 0.65,
        speed: u === 0 ? 0.34 : -0.25,
        angle: u * Math.PI,
        phase: u * 2.1,
      });
    }

    // タコ型宇宙人ギャラリー（32体：発光ホバーリング付き足場から触手を揺らして観戦）
    const octopusColors = [
      0xe11d74, // タコマゼンタ
      0xef4444, // タコレッド
      0xf97316, // コーラルオレンジ
      0xa855f7, // 宇宙パープル
      0xec4899, // ピンクタコ
      0x14b8a6, // エイリアンミント
    ];
    const alienPodMat = new THREE.MeshStandardMaterial({
      color: 0x312e81,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.4,
      metalness: 0.65,
      roughness: 0.28,
    });
    const podRingMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const people = [];

    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      const rx = 6.9 + (i % 2) * 1.15;
      const rz = 10.6 + (i % 2) * 1.25;
      const px = Math.cos(angle) * rx;
      const pz = Math.sin(angle) * rz;
      const py = 0.4 + (i % 3) * 0.55;

      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.24, 0.22, 10), alienPodMat);
      pod.position.set(px, py - 0.11, pz);
      const podRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 6, 16), podRingMat);
      podRing.rotation.x = Math.PI / 2;
      podRing.position.set(px, py - 0.08, pz);
      this.stageGroup.add(pod, podRing);

      people.push({
        x: px,
        y: py,
        z: pz,
        rotY: Math.atan2(-px, -pz),
        seated: false,
        skinColor: octopusColors[Math.floor(rand() * octopusColors.length)],
        phase: rand() * Math.PI * 2,
      });
    }

    this._addSpectators(people, { isAlien: true });
  }

  _createPlanetSurfaceTextures() {
    const size = 512;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = size;
    cCanvas.height = bCanvas.height = size;
    const cCtx = cCanvas.getContext('2d');
    const bCtx = bCanvas.getContext('2d');

    cCtx.fillStyle = '#241f42';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(140, 140, 140)';
    bCtx.fillRect(0, 0, size, size);

    const rand = this._makeSeededRand(777);
    for (let i = 0; i < 80; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 8 + rand() * 34;
      cCtx.fillStyle = 'rgba(12, 9, 28, 0.6)';
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      cCtx.strokeStyle = 'rgba(129, 140, 248, 0.28)';
      cCtx.lineWidth = 2.5;
      cCtx.stroke();

      bCtx.fillStyle = 'rgb(60, 60, 60)';
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.strokeStyle = 'rgb(225, 225, 225)';
      bCtx.lineWidth = 3;
      bCtx.stroke();
    }

    const map = new THREE.CanvasTexture(cCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 3);
    map.colorSpace = THREE.SRGBColorSpace;

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(2, 3);

    return { map, bumpMap };
  }

  _createEarthTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 512, 256);

    // 大陸シルエット
    ctx.fillStyle = '#15803d';
    const rand = this._makeSeededRand(789);
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.ellipse(rand() * 512, 35 + rand() * 185, 18 + rand() * 48, 12 + rand() * 26, rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // 渦巻く白い雲
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    for (let i = 0; i < 36; i++) {
      ctx.beginPath();
      ctx.ellipse(rand() * 512, rand() * 256, 20 + rand() * 55, 5 + rand() * 12, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _createNebulaTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);

    const drawGlow = (x, y, r, c0) => {
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, c0);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
    };
    drawGlow(160, 120, 150, 'rgba(139, 92, 246, 0.55)');
    drawGlow(330, 110, 160, 'rgba(6, 182, 212, 0.5)');
    drawGlow(250, 150, 130, 'rgba(236, 72, 153, 0.38)');

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  /* ==========================================================================
   * MINIGAME DEDICATED STAGE：コンクリート打ちっぱなし・トレーニングジム
   * ========================================================================== */
  _buildStageMinigameGym() {
    this.scene.background = new THREE.Color(0x1f242c);
    this.scene.fog = new THREE.Fog(0x1f242c, 26, 62);

    // インダストリアルジムらしいクリアな室内光＋程よい陰影
    this.stageGroup.add(new THREE.HemisphereLight(0xeef2f7, 0x3b4048, 0.78));
    const gymLightA = new THREE.PointLight(0xfff7ed, 4.2, 34, 1.3);
    gymLightA.position.set(-5.5, 8.8, -6.5);
    const gymLightB = new THREE.PointLight(0xe0f2fe, 4.0, 34, 1.3);
    gymLightB.position.set(5.5, 8.8, -4.0);
    const gymLightC = new THREE.PointLight(0xfef3c7, 3.2, 32, 1.4);
    gymLightC.position.set(0, 8.8, 6.5);
    this.stageGroup.add(gymLightA, gymLightB, gymLightC);

    const hallW = 24.0;
    const hallL = 32.0;
    const hallH = 10.4;

    // 1. 全面ラバーマット床（ジム用の細かいチップ入り黒ラバー）
    const rubberTex = this._createGymRubberFloorTexture();
    rubberTex.repeat.set(hallW / 2.4, hallL / 2.4);
    const rubberFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW, hallL),
      new THREE.MeshStandardMaterial({
        map: rubberTex,
        roughness: 0.84,
        metalness: 0.06,
      })
    );
    rubberFloor.rotation.x = -Math.PI / 2;
    rubberFloor.position.y = -0.012;
    rubberFloor.receiveShadow = true;
    this.stageGroup.add(rubberFloor);

    // トレーニングコートエリア（視認性を確保したスレートグレーのスポーツラバー＋黄色枠）
    const trimFrame = new THREE.Mesh(
      new THREE.PlaneGeometry(11.6, 19.6),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.65 })
    );
    trimFrame.rotation.x = -Math.PI / 2;
    trimFrame.position.y = -0.008;
    this.stageGroup.add(trimFrame);

    const runoff = new THREE.Mesh(
      new THREE.PlaneGeometry(11.3, 19.3),
      new THREE.MeshStandardMaterial({ color: 0x2a303a, roughness: 0.74 })
    );
    runoff.rotation.x = -Math.PI / 2;
    runoff.position.y = -0.004;
    runoff.receiveShadow = true;
    this.stageGroup.add(runoff);

    const inCourt = new THREE.Mesh(
      new THREE.PlaneGeometry(COURT.WIDTH, COURT.LENGTH),
      new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.68 })
    );
    inCourt.rotation.x = -Math.PI / 2;
    inCourt.position.y = 0;
    inCourt.receiveShadow = true;
    this.stageGroup.add(inCourt);

    this._buildCourtLines({ color: 0xf8fafc });

    // 2. コンクリート打ちっぱなし外壁＆構造柱（コンパネ目地＋Pコン穴バンプ付き）
    const { map: concMap, bumpMap: concBump } = this._createExposedConcreteTextures();
    const makeConcMat = (rx, ry) => {
      const m = concMap.clone();
      const b = concBump.clone();
      m.needsUpdate = true;
      b.needsUpdate = true;
      m.repeat.set(rx, ry);
      b.repeat.set(rx, ry);
      return new THREE.MeshStandardMaterial({
        map: m,
        bumpMap: b,
        bumpScale: 0.032,
        roughness: 0.9,
        metalness: 0.04,
      });
    };

    const frontBackMat = makeConcMat(5, 2.2);
    const sideWallMat = makeConcMat(6.5, 2.2);
    const addWall = (w, h, x, y, z, ry, mat) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      wall.position.set(x, y, z);
      wall.rotation.y = ry;
      wall.receiveShadow = true;
      this.stageGroup.add(wall);
    };
    addWall(hallW, hallH, 0, hallH * 0.5, -hallL * 0.5, 0, frontBackMat);
    addWall(hallW, hallH, 0, hallH * 0.5, hallL * 0.5, Math.PI, frontBackMat);
    addWall(hallL, hallH, -hallW * 0.5, hallH * 0.5, 0, Math.PI * 0.5, sideWallMat);
    addWall(hallL, hallH, hallW * 0.5, hallH * 0.5, 0, -Math.PI * 0.5, sideWallMat);

    // 打ちっぱなしコンクリート柱＋黒い幅木
    const pillarMat = makeConcMat(0.6, 2.2);
    const baseboardMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
    for (const xSign of [-1, 1]) {
      for (let z = -12; z <= 12; z += 6) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.75, hallH, 0.75), pillarMat);
        pil.position.set(xSign * (hallW * 0.5 - 0.32), hallH * 0.5, z);
        this.stageGroup.add(pil);
      }
      const bb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, hallL), baseboardMat);
      bb.position.set(xSign * (hallW * 0.5 - 0.04), 0.12, 0);
      this.stageGroup.add(bb);
    }
    const backBb = new THREE.Mesh(new THREE.BoxGeometry(hallW, 0.24, 0.08), baseboardMat);
    backBb.position.set(0, 0.12, -hallL * 0.5 + 0.04);
    this.stageGroup.add(backBb);

    // 3. 露出天井・鉄骨H鋼梁・銀色の空調ダクト・吊り下げインダストリアルLED
    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(hallW, hallL),
      new THREE.MeshBasicMaterial({ color: 0x222730 })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = hallH;
    this.stageGroup.add(ceil);

    const ironMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.5, metalness: 0.72 });
    const ductMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.36, metalness: 0.78 });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const cordMat = new THREE.MeshBasicMaterial({ color: 0x111827 });

    // 空調スパイラルダクト（左右2本）
    for (const dx of [-7.8, 7.8]) {
      const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, hallL - 1.2, 14), ductMat);
      duct.rotation.x = Math.PI / 2;
      duct.position.set(dx, hallH - 0.95, 0);
      this.stageGroup.add(duct);
    }

    for (let z = -12.5; z <= 12.5; z += 5.0) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(hallW - 0.4, 0.38, 0.24), ironMat);
      beam.position.set(0, hallH - 0.45, z);
      this.stageGroup.add(beam);

      for (const lx of [-5.8, 0, 5.8]) {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), cordMat);
        cord.position.set(lx, hallH - 1.05, z);
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 0.26, 12), ironMat);
        shade.position.set(lx, hallH - 1.55, z);
        const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 12), ledMat);
        bulb.position.set(lx, hallH - 1.67, z);
        this.stageGroup.add(cord, shade, bulb);
      }
    }

    // 4. 奥壁のステンシルロゴ・大型デジタルタイマー・壁掛け大型ジムミラー
    const logoTex = this._createTextSignTexture(
      ['IRON CONCRETE GYM', 'TAKRAW TRAINING LAB'],
      {
        width: 1024,
        height: 220,
        bg: '#181c22',
        border: '#eab308',
        textColor: '#f8fafc',
        subColor: '#eab308',
      }
    );
    const logoBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 1.7),
      new THREE.MeshBasicMaterial({ map: logoTex })
    );
    logoBoard.position.set(0, 6.2, -hallL * 0.5 + 0.06);
    this.stageGroup.add(logoBoard);

    const timerTex = this._createTextSignTexture(['WORKOUT TIMER   00:60'], {
      width: 512,
      height: 112,
      bg: '#090d14',
      border: '#334155',
      textColor: '#ef4444',
      glow: true,
    });
    const wallTimer = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.68, 0.14),
      new THREE.MeshBasicMaterial({ map: timerTex })
    );
    wallTimer.position.set(0, 4.45, -hallL * 0.5 + 0.12);
    this.stageGroup.add(wallTimer);

    // 大型ジムミラー（奥中央・左右のダンベルラック背後）
    const mirrorTex = this._createGymMirrorTexture();
    const mirrorMat = new THREE.MeshStandardMaterial({
      map: mirrorTex,
      roughness: 0.08,
      metalness: 0.85,
    });
    const addGymMirror = (w, h, x, y, z, ry) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.06), ironMat);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mirrorMat);
      glass.position.z = 0.036;
      g.add(frame, glass);
      this.stageGroup.add(g);
    };
    addGymMirror(6.8, 2.5, 0, 1.85, -hallL * 0.5 + 0.05, 0);
    addGymMirror(7.6, 2.5, hallW * 0.5 - 0.06, 1.85, -4.5, -Math.PI * 0.5);
    addGymMirror(6.4, 2.5, -hallW * 0.5 + 0.06, 1.85, -4.8, Math.PI * 0.5);

    // 5. ジム器具配置（パワーラック・ダンベルラック・プレートツリー・床置きバーベル・プライオボックス・サンドバッグ）
    const steelFrameMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.45, metalness: 0.72 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.92 });
    const benchPadMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.62 });

    // 奥左右＋右サイドにパワーラック
    this._addPowerRack(-7.2, -13.5, 0, steelFrameMat, chromeMat, true);
    this._addPowerRack(7.2, -13.5, 0, steelFrameMat, chromeMat, false); // スクワット用
    this._addPowerRack(9.8, 2.2, -Math.PI * 0.5, steelFrameMat, chromeMat, false); // スクワット用

    // ダンベルラック（奥中央ミラー前・右壁ミラー前・左壁ミラー前）
    this._addDumbbellRack(0, -14.8, 0, steelFrameMat, chromeMat);
    this._addDumbbellRack(10.8, -4.5, -Math.PI * 0.5, steelFrameMat, chromeMat);
    this._addDumbbellRack(-10.8, -4.8, Math.PI * 0.5, steelFrameMat, chromeMat);

    // プレートツリー＆床置きデッドリフト用バーベル
    this._addPlateTree(-9.8, -12.6, steelFrameMat);
    this._addPlateTree(9.8, -12.6, steelFrameMat);
    this._addPlateTree(-10.4, 5.8, steelFrameMat);

    const deadliftBarL = this._createBarbell(2.2, [0xdc2626, 0x2563eb], chromeMat);
    deadliftBarL.position.set(-8.6, 0.225, -8.6);
    deadliftBarL.rotation.y = Math.PI * 0.5;
    this.stageGroup.add(deadliftBarL);

    const deadliftBarR = this._createBarbell(2.2, [0x2563eb, 0xeab308], chromeMat);
    deadliftBarR.position.set(8.6, 0.225, -9.2);
    deadliftBarR.rotation.y = Math.PI * 0.5;
    this.stageGroup.add(deadliftBarR);

    // プライオボックス（ジャンプトレ用木箱）＆ケトルベル＆吊り下げサンドバッグ
    const plyoWoodMat = new THREE.MeshStandardMaterial({ color: 0xb0834d, roughness: 0.78 });
    const plyoSpecs = [
      [-9.6, 8.2, 0.75, 0.62, 0.62],
      [-8.5, 8.6, 0.58, 0.48, 0.52],
      [9.4, 8.4, 0.72, 0.6, 0.6],
    ];
    for (const [px, pz, w, h, d] of plyoSpecs) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plyoWoodMat);
      box.position.set(px, h * 0.5, pz);
      box.castShadow = true;
      box.receiveShadow = true;
      this.stageGroup.add(box);
    }

    // 天井から吊り下げた黒いサンドバッグ（左奥・右奥）
    const bagMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72 });
    const bagTrimMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 });
    for (const [bx, bz] of [[-10.2, -9.8], [10.2, 6.2]]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, hallH - 2.35, 6), chromeMat);
      chain.position.set(bx, 2.35 + (hallH - 2.35) * 0.5, bz);
      const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.45, 14), bagMat);
      bag.position.set(bx, 1.65, bz);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.22, 14), bagTrimMat);
      stripe.position.set(bx, 2.05, bz);
      this.stageGroup.add(chain, bag, stripe);
    }

    // 観客用フラットベンチ（コート左右脇）
    const benchPositions = [
      { x: -7.5, z: -1.0, ry: Math.PI * 0.5 },
      { x: -7.5, z: 3.4, ry: Math.PI * 0.5 },
      { x: 7.5, z: -1.6, ry: -Math.PI * 0.5 },
      { x: 7.5, z: 4.8, ry: -Math.PI * 0.5 },
    ];
    for (const bp of benchPositions) {
      const bench = new THREE.Group();
      bench.position.set(bp.x, 0, bp.z);
      bench.rotation.y = bp.ry;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.46), benchPadMat);
      pad.position.y = 0.44;
      for (const lx of [-0.78, 0.78]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.4), steelFrameMat);
        leg.position.set(lx, 0.21, 0);
        bench.add(leg);
      }
      bench.add(pad);
      this.stageGroup.add(bench);
    }

    // 6. 筋トレしているトレーニー（計7人：ベンチプレス×2・スクワット×2・ダンベル×3）
    this._addBenchPressWithLifter({
      x: -9.5,
      z: 1.4,
      rotY: Math.PI * 0.5,
      shirtColor: 0xef4444,
      pantsColor: 0x111827,
      skinColor: 0xd9a680,
      phase: 0.2,
      speed: 2.3,
      frameMat: steelFrameMat,
      padMat: benchPadMat,
      chromeMat,
    });
    this._addBenchPressWithLifter({
      x: -9.5,
      z: -1.6,
      rotY: Math.PI * 0.5,
      shirtColor: 0x0ea5e9,
      pantsColor: 0x1e293b,
      skinColor: 0xc68960,
      phase: 1.9,
      speed: 2.0,
      frameMat: steelFrameMat,
      padMat: benchPadMat,
      chromeMat,
    });

    // パワーラック前でバーベルスクワット×2
    this._addSquatLifter({
      x: 7.2,
      z: -12.6,
      rotY: 0,
      shirtColor: 0xfacc15,
      pantsColor: 0x18181b,
      skinColor: 0xd19a75,
      phase: 0.6,
      speed: 1.85,
      chromeMat,
    });
    this._addSquatLifter({
      x: 8.9,
      z: 2.2,
      rotY: -Math.PI * 0.5,
      shirtColor: 0x10b981,
      pantsColor: 0x0f172a,
      skinColor: 0xe2b896,
      phase: 2.4,
      speed: 2.05,
      chromeMat,
    });

    // ダンベルラック＆鏡の前でダンベルカール／ショルダープレス×3
    this._addDumbbellLifter({
      x: -1.4,
      z: -13.4,
      rotY: Math.PI,
      variant: 'curl',
      shirtColor: 0x3b82f6,
      pantsColor: 0x1e293b,
      skinColor: 0xd8ad89,
      phase: 0.0,
      speed: 2.8,
      chromeMat,
    });
    this._addDumbbellLifter({
      x: 1.7,
      z: -13.4,
      rotY: Math.PI,
      variant: 'press',
      shirtColor: 0xf97316,
      pantsColor: 0x18181b,
      skinColor: 0xb87a52,
      phase: 1.2,
      speed: 2.2,
      chromeMat,
    });
    this._addDumbbellLifter({
      x: 9.4,
      z: -4.6,
      rotY: Math.PI * 0.5,
      variant: 'curl',
      shirtColor: 0xe2e8f0,
      pantsColor: 0x1e293b,
      skinColor: 0xe2b896,
      phase: 2.6,
      speed: 2.6,
      chromeMat,
    });

    // 7. コートを見守るジム仲間・観客（控えめに16人：ベンチ着席＋立ち見）
    const rand = this._makeSeededRand(808);
    const gymWearColors = [0x111827, 0x334155, 0x1d4ed8, 0xdc2626, 0x0f766e, 0xe2e8f0, 0x475569, 0xca8a04];
    const skins = [0xe2b896, 0xd9a680, 0xc68960, 0xb87a52];
    const crowdSpecs = [
      // 左ベンチ着席＆立ち見
      { x: -7.5, y: 0, z: -1.55, ry: Math.PI * 0.5, seated: true },
      { x: -7.5, y: 0, z: -0.45, ry: Math.PI * 0.5, seated: true },
      { x: -7.5, y: 0, z: 2.9, ry: Math.PI * 0.5, seated: true },
      { x: -7.5, y: 0, z: 3.9, ry: Math.PI * 0.5, seated: true },
      { x: -7.1, y: 0, z: -5.4, ry: Math.PI * 0.5, seated: false },
      { x: -7.1, y: 0, z: 6.1, ry: Math.PI * 0.5, seated: false },
      // 右ベンチ着席＆立ち見
      { x: 7.5, y: 0, z: -2.1, ry: -Math.PI * 0.5, seated: true },
      { x: 7.5, y: 0, z: -1.0, ry: -Math.PI * 0.5, seated: true },
      { x: 7.5, y: 0, z: 4.3, ry: -Math.PI * 0.5, seated: true },
      { x: 7.5, y: 0, z: 5.3, ry: -Math.PI * 0.5, seated: true },
      { x: 7.1, y: 0, z: -6.2, ry: -Math.PI * 0.5, seated: false },
      { x: 7.1, y: 0, z: 1.0, ry: -Math.PI * 0.5, seated: false },
      // 奥側立ち見（数名）
      { x: -4.2, y: 0, z: -11.4, ry: 0, seated: false },
      { x: -2.8, y: 0, z: -11.6, ry: 0, seated: false },
      { x: 2.6, y: 0, z: -11.6, ry: 0, seated: false },
      { x: 4.3, y: 0, z: -11.3, ry: 0, seated: false },
    ];
    const people = crowdSpecs.map((c) => ({
      x: c.x,
      y: c.y,
      z: c.z,
      rotY: c.ry,
      seated: c.seated,
      shirtColor: gymWearColors[Math.floor(rand() * gymWearColors.length)],
      skinColor: skins[Math.floor(rand() * skins.length)],
      hatColor: rand() > 0.78 ? 0x18181b : null,
      phase: rand() * Math.PI * 2,
    }));
    this._addSpectators(people);
  }

  _orientLimbLocal(mesh, pA, pB) {
    this._tmpDir.subVectors(pB, pA);
    const len = this._tmpDir.length();
    if (len < 1e-4) return;
    mesh.position.copy(pA).addScaledVector(this._tmpDir, 0.5);
    mesh.scale.set(1, 1, len);
    this._tmpDir.divideScalar(len);
    mesh.quaternion.setFromUnitVectors(this._zAxis, this._tmpDir);
  }

  _createBarbell(barLength = 2.15, plateColors = [0xdc2626, 0x2563eb], chromeMat) {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, barLength, 10),
      chromeMat
    );
    shaft.rotation.z = Math.PI / 2;
    g.add(shaft);

    const sleeveGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.34, 10);
    sleeveGeo.rotateZ(Math.PI / 2);
    for (const sign of [-1, 1]) {
      const sleeve = new THREE.Mesh(sleeveGeo, chromeMat);
      sleeve.position.x = sign * (barLength * 0.5 - 0.17);
      g.add(sleeve);

      plateColors.forEach((col, idx) => {
        const radius = 0.22 - idx * 0.022;
        const plate = new THREE.Mesh(
          new THREE.CylinderGeometry(radius, radius, 0.045, 16),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.65, metalness: 0.12 })
        );
        plate.rotation.z = Math.PI / 2;
        plate.position.x = sign * (barLength * 0.5 - 0.27 + idx * 0.06);
        g.add(plate);
      });
    }
    return g;
  }

  _addPowerRack(x, z, rotY, frameMat, chromeMat, withStoredBarbell = true) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const w = 1.24;
    const d = 1.2;
    const h = 2.35;
    for (const px of [-w * 0.5, w * 0.5]) {
      for (const pz of [-d * 0.5, d * 0.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, h, 0.075), frameMat);
        post.position.set(px, h * 0.5, pz);
        post.castShadow = true;
        g.add(post);
      }
      // 上部・下部・セーフティバー（奥行き方向）
      const topSide = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, d), frameMat);
      topSide.position.set(px, h - 0.04, 0);
      const botSide = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, d + 0.12), frameMat);
      botSide.position.set(px, 0.04, 0);
      const safety = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, d), chromeMat);
      safety.position.set(px, 0.85, 0);
      g.add(topSide, botSide, safety);
    }

    // 上部クロスバー＋懸垂バー
    const backCross = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), frameMat);
    backCross.position.set(0, h - 0.05, -d * 0.5);
    const botBack = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), frameMat);
    botBack.position.set(0, 0.04, -d * 0.5);
    const pullupBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, w, 10), chromeMat);
    pullupBar.rotation.z = Math.PI / 2;
    pullupBar.position.set(0, h - 0.05, d * 0.5);
    g.add(backCross, botBack, pullupBar);

    if (withStoredBarbell) {
      const bar = this._createBarbell(2.15, [0xdc2626, 0x2563eb, 0x18181b], chromeMat);
      bar.position.set(0, 1.38, d * 0.5 - 0.06);
      g.add(bar);
    }

    this.stageGroup.add(g);
  }

  _addDumbbellRack(x, z, rotY, frameMat, chromeMat) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const rackW = 4.2;
    for (const lx of [-rackW * 0.45, 0, rackW * 0.45]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.88, 0.58), frameMat);
      leg.position.set(lx, 0.44, 0);
      g.add(leg);
    }
    const dbMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65, metalness: 0.25 });
    const shelves = [
      { y: 0.42, z: 0.14, rBase: 0.078 },
      { y: 0.84, z: -0.06, rBase: 0.062 },
    ];
    for (const sh of shelves) {
      const tray = new THREE.Mesh(new THREE.BoxGeometry(rackW, 0.05, 0.34), frameMat);
      tray.position.set(0, sh.y, sh.z);
      tray.rotation.x = 0.16;
      g.add(tray);

      const count = 10;
      for (let i = 0; i < count; i++) {
        const dx = -rackW * 0.44 + (i / (count - 1)) * (rackW * 0.88);
        const r = sh.rBase + (i / count) * 0.025;
        const db = new THREE.Group();
        db.position.set(dx, sh.y + r + 0.02, sh.z);

        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 8), chromeMat);
        handle.rotation.x = Math.PI / 2;
        const w1 = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.055, 8), dbMat);
        w1.rotation.x = Math.PI / 2;
        w1.position.z = -0.1;
        const w2 = w1.clone();
        w2.position.z = 0.1;
        db.add(handle, w1, w2);
        g.add(db);
      }
    }
    this.stageGroup.add(g);
  }

  _addPlateTree(x, z, frameMat) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.75), frameMat);
    base.position.y = 0.03;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.18, 0.09), frameMat);
    post.position.y = 0.6;
    g.add(base, post);

    const tiers = [
      { y: 0.36, r: 0.22, color: 0xdc2626 },
      { y: 0.78, r: 0.19, color: 0x2563eb },
      { y: 1.06, r: 0.15, color: 0xeab308 },
    ];
    for (const t of tiers) {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 8), frameMat);
      peg.rotation.z = Math.PI / 2;
      peg.position.y = t.y;
      g.add(peg);

      const pMat = new THREE.MeshStandardMaterial({ color: t.color, roughness: 0.65 });
      for (const side of [-1, 1]) {
        for (let k = 0; k < 2; k++) {
          const plate = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, 0.045, 16), pMat);
          plate.rotation.z = Math.PI / 2;
          plate.position.set(side * (0.14 + k * 0.06), t.y, 0);
          g.add(plate);
        }
      }
    }
    this.stageGroup.add(g);
  }

  _addBenchPressWithLifter({ x, z, rotY, shirtColor, pantsColor, skinColor, phase, speed, frameMat, padMat, chromeMat }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    // ベンチ本体＋バーベルラック支柱
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 1.32), padMat);
    pad.position.set(0, 0.44, 0.05);
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.08), frameMat);
    legF.position.set(0, 0.2, 0.56);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.08), frameMat);
    legB.position.set(0, 0.04, -0.45);
    g.add(pad, legF, legB);

    for (const sx of [-0.54, 0.54]) {
      const upright = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.18, 0.07), frameMat);
      upright.position.set(sx, 0.59, -0.45);
      g.add(upright);
    }

    // 仰向けのトレーニー
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.68 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.62 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.85 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.54), shirtMat);
    torso.position.set(0, 0.58, -0.02);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), skinMat);
    head.position.set(0, 0.58, -0.43);
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.136, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hairMat
    );
    hair.rotation.x = -Math.PI * 0.5;
    hair.position.set(0, 0.58, -0.45);
    g.add(torso, head, hair);

    for (const sx of [-0.11, 0.11]) {
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.42), pantsMat);
      thigh.position.set(sx, 0.54, 0.44);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.11), skinMat);
      shin.position.set(sx, 0.24, 0.65);
      g.add(thigh, shin);
    }

    const limbGeo = new THREE.BoxGeometry(0.092, 0.092, 1);
    const uArmL = new THREE.Mesh(limbGeo, skinMat);
    const uArmR = new THREE.Mesh(limbGeo, skinMat);
    const fArmL = new THREE.Mesh(limbGeo, skinMat);
    const fArmR = new THREE.Mesh(limbGeo, skinMat);
    const barbell = this._createBarbell(2.05, [0xdc2626, 0x2563eb], chromeMat);
    barbell.position.set(0, 0.95, -0.2);

    g.add(uArmL, uArmR, fArmL, fArmR, barbell);
    this.stageGroup.add(g);

    this._animItems.push({
      type: 'workout_bench',
      barbell,
      uArmL,
      uArmR,
      fArmL,
      fArmR,
      phase,
      speed,
    });
  }

  _addDumbbellLifter({ x, z, rotY, variant = 'curl', shirtColor, pantsColor, skinColor, phase, speed, chromeMat }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.68 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.62 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.85 });
    const dbMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.22), shirtMat);
    torso.position.y = 1.18;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), skinMat);
    head.position.y = 1.62;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.142, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hairMat
    );
    hair.position.y = 1.64;
    g.add(torso, head, hair);

    for (const sx of [-0.11, 0.11]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.9, 0.14), pantsMat);
      leg.position.set(sx, 0.45, 0);
      g.add(leg);
    }

    const limbGeo = new THREE.BoxGeometry(0.09, 0.09, 1);
    const uArmL = new THREE.Mesh(limbGeo, skinMat);
    const uArmR = new THREE.Mesh(limbGeo, skinMat);
    const fArmL = new THREE.Mesh(limbGeo, skinMat);
    const fArmR = new THREE.Mesh(limbGeo, skinMat);

    const makeHandDb = () => {
      const db = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8), chromeMat);
      handle.rotation.z = Math.PI / 2;
      const wL = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.055, 8), dbMat);
      wL.rotation.z = Math.PI / 2;
      wL.position.x = -0.11;
      const wR = wL.clone();
      wR.position.x = 0.11;
      db.add(handle, wL, wR);
      return db;
    };
    const dbL = makeHandDb();
    const dbR = makeHandDb();

    g.add(uArmL, uArmR, fArmL, fArmR, dbL, dbR);
    this.stageGroup.add(g);

    this._animItems.push({
      type: 'workout_curl',
      variant,
      uArmL,
      uArmR,
      fArmL,
      fArmR,
      dbL,
      dbR,
      phase,
      speed,
    });
  }

  _addSquatLifter({ x, z, rotY, shirtColor, pantsColor, skinColor, phase, speed, chromeMat }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.68 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.62 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.22), shirtMat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), skinMat);

    const legGeo = new THREE.BoxGeometry(0.13, 0.13, 1);
    const armGeo = new THREE.BoxGeometry(0.09, 0.09, 1);
    const thighL = new THREE.Mesh(legGeo, pantsMat);
    const thighR = new THREE.Mesh(legGeo, pantsMat);
    const shinL = new THREE.Mesh(legGeo, skinMat);
    const shinR = new THREE.Mesh(legGeo, skinMat);
    const uArmL = new THREE.Mesh(armGeo, skinMat);
    const uArmR = new THREE.Mesh(armGeo, skinMat);
    const fArmL = new THREE.Mesh(armGeo, skinMat);
    const fArmR = new THREE.Mesh(armGeo, skinMat);

    const barbell = this._createBarbell(2.1, [0x2563eb, 0xeab308], chromeMat);
    g.add(torso, head, thighL, thighR, shinL, shinR, uArmL, uArmR, fArmL, fArmR, barbell);
    this.stageGroup.add(g);

    this._animItems.push({
      type: 'workout_squat',
      torso,
      head,
      thighL,
      thighR,
      shinL,
      shinR,
      uArmL,
      uArmR,
      fArmL,
      fArmR,
      barbell,
      phase,
      speed,
    });
  }

  _createExposedConcreteTextures() {
    const size = 512;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = size;
    cCanvas.height = bCanvas.height = size;
    const cCtx = cCanvas.getContext('2d');
    const bCtx = bCanvas.getContext('2d');

    cCtx.fillStyle = '#828890';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(165, 165, 165)';
    bCtx.fillRect(0, 0, size, size);

    const rand = this._makeSeededRand(818);
    // コンクリート特有の淡い色ムラと微細な気泡
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 10 + rand() * 44;
      const v = 112 + Math.floor((rand() - 0.5) * 34);
      cCtx.fillStyle = `rgba(${v}, ${v + 3}, ${v + 6}, 0.16)`;
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();
    }
    for (let i = 0; i < 2400; i++) {
      const g = 90 + Math.floor(rand() * 70);
      cCtx.fillStyle = `rgba(${g}, ${g}, ${g}, 0.18)`;
      cCtx.fillRect(rand() * size, rand() * size, 2, 2);
    }

    // 打ちっぱなし型枠の目地ライン（横2×縦4パネル）＋Pコン穴（セパレーター穴）
    const cols = 2;
    const rows = 4;
    const pw = size / cols;
    const ph = size / rows;

    cCtx.strokeStyle = 'rgba(42, 46, 54, 0.55)';
    cCtx.lineWidth = 3;
    bCtx.strokeStyle = 'rgb(50, 50, 50)';
    bCtx.lineWidth = 4;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = c * pw;
        const py = r * ph;
        cCtx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
        bCtx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);

        // パネル内のPコン丸穴（3列×2段）
        for (const hx of [0.16, 0.5, 0.84]) {
          for (const hy of [0.28, 0.72]) {
            const cx = px + pw * hx;
            const cy = py + ph * hy;
            cCtx.fillStyle = 'rgba(40, 44, 52, 0.72)';
            cCtx.beginPath();
            cCtx.arc(cx, cy, 4.5, 0, Math.PI * 2);
            cCtx.fill();
            cCtx.fillStyle = 'rgba(195, 202, 210, 0.35)';
            cCtx.beginPath();
            cCtx.arc(cx + 1.2, cy + 1.2, 2.2, 0, Math.PI * 2);
            cCtx.fill();

            bCtx.fillStyle = 'rgb(30, 30, 30)';
            bCtx.beginPath();
            bCtx.arc(cx, cy, 5, 0, Math.PI * 2);
            bCtx.fill();
          }
        }
      }
    }

    const map = new THREE.CanvasTexture(cCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = this.maxAnisotropy;

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.anisotropy = this.maxAnisotropy;

    return { map, bumpMap };
  }

  _createGymRubberFloorTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1b1e24';
    ctx.fillRect(0, 0, size, size);

    // タイル目地
    ctx.strokeStyle = '#111418';
    ctx.lineWidth = 3;
    const step = 128;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        ctx.strokeRect(x, y, step, step);
      }
    }

    // ジム用ラバーマットの白いEPDMゴムチップ点描
    const rand = this._makeSeededRand(828);
    for (let i = 0; i < 4200; i++) {
      const pick = rand();
      ctx.fillStyle =
        pick > 0.88 ? 'rgba(203,213,225,0.42)' : pick > 0.5 ? 'rgba(100,116,139,0.34)' : 'rgba(56,189,248,0.22)';
      ctx.fillRect(rand() * size, rand() * size, 2.5, 2.5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    return tex;
  }

  _createGymMirrorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#64748b');
    grad.addColorStop(0.35, '#94a3b8');
    grad.addColorStop(0.55, '#cbd5e1');
    grad.addColorStop(1, '#475569');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // 斜めのガラスハイライト反射帯
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (const sx of [60, 140, 310, 390]) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 42, 0);
      ctx.lineTo(sx - 55, 256);
      ctx.lineTo(sx - 97, 256);
      ctx.closePath();
      ctx.fill();
    }

    // ミラーの縦継ぎ目
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
    ctx.lineWidth = 3;
    for (let x = 128; x < 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}
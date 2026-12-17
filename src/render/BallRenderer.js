import * as THREE from 'three';
import { PHYSICS } from '../config.js';

/**
 * セパタクローボール描画・回転演出・速度連動半透明トレイル・収縮着弾予測リング
 * - Canvasプロシージャル生成のラタン／合成樹脂編み目PBRテクスチャ
 * - 60fps維持のため毎フレームのメモリ確保を行わず、事前確保バッファを直接更新
 */
export class BallRenderer {
  /**
   * @param {THREE.Scene} scene
   * @param {THREE.WebGLRenderer} renderer
   */
  constructor(scene, renderer) {
    this.scene = scene;
    this.maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    this.root = new THREE.Group();
    this.root.name = 'BallVisualRoot';
    this.scene.add(this.root);

    // ワークベクトル（GCゼロ）
    this._spinAxis = new THREE.Vector3();
    this._spinQuat = new THREE.Quaternion();
    this._tmpDir = new THREE.Vector3();
    this._tmpRight = new THREE.Vector3();
    this._up = new THREE.Vector3(0, 1, 0);
    this._ringColor = new THREE.Color();

    // 状態キャッシュ
    this._ballRadius = PHYSICS.BALL_RADIUS;
    this._trailMaxPoints = 22;
    this._trailPoints = [];
    this._trailSpeeds = [];

    this._buildBallMesh();
    this._buildDropShadow();
    this._buildTrailRibbon();
    this._buildLandingRing();

    this.hideLandingRing();
  }

  /**
   * Canvasでセパタクロー球特有の合成ラタン編み目（3色ストランド＋12五角形穴の立体感）を生成
   */
  _createRattanBallTextures() {
    const size = 512;
    const colorCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    colorCanvas.width = bumpCanvas.width = size;
    colorCanvas.height = bumpCanvas.height = size;

    const cCtx = colorCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    // 下地（球内部の暗い空洞色）
    cCtx.fillStyle = '#3b2410';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(20, 20, 20)';
    bCtx.fillRect(0, 0, size, size);

    // 3方向の交差ストランド（公式大会球のクリームイエロー＋赤/ネイビーアクセント帯）
    const drawStrandBand = (ctx, x0, y0, x1, y1, width, color, isBump) => {
      ctx.save();
      ctx.lineCap = 'butt';

      if (isBump) {
        ctx.strokeStyle = 'rgb(225, 225, 225)';
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();

        // ストランド内の細い繊維溝
        ctx.strokeStyle = 'rgb(160, 160, 160)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      } else {
        // 縁の暗めシャドウ
        ctx.strokeStyle = '#6d4418';
        ctx.lineWidth = width + 4;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();

        // ストランド本体
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();

        // 樹脂ストランドの中央ハイライトと細い溝
        ctx.strokeStyle = 'rgba(255, 250, 232, 0.45)';
        ctx.lineWidth = width * 0.28;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    };

    const palette = ['#f0c665', '#e4b14b', '#f2cf78', '#c8342d', '#f0c665', '#e4b14b'];

    // 斜め右上がり・右下がりの編み目グリッド（タイリング整合）
    const step = 64;
    let idx = 0;
    for (let offset = -size; offset <= size * 2; offset += step) {
      const colA = palette[idx % palette.length];
      const colB = palette[(idx + 2) % palette.length];
      idx++;

      drawStrandBand(cCtx, offset, 0, offset + size, size, 24, colA, false);
      drawStrandBand(bCtx, offset, 0, offset + size, size, 24, '', true);

      drawStrandBand(cCtx, offset, size, offset + size, 0, 24, colB, false);
      drawStrandBand(bCtx, offset, size, offset + size, 0, 24, '', true);
    }

    // 水平補強編み帯（赤道〜緯度方向のラタン帯）
    for (let y = 32; y < size; y += 64) {
      const isAccent = y === 224 || y === 288;
      const col = isAccent ? '#1f4e99' : '#e8bb58';
      drawStrandBand(cCtx, 0, y, size, y, 16, col, false);
      drawStrandBand(bCtx, 0, y, size, y, 16, '', true);
    }

    // 編み目の隙間（セパタクロー球特有のダークホール）を規則配置して視認性を強調
    for (let gx = 32; gx < size; gx += 64) {
      for (let gy = 0; gy <= size; gy += 64) {
        const drawHole = (cx, cy) => {
          // 穴の奥の影
          cCtx.fillStyle = '#241407';
          cCtx.beginPath();
          cCtx.arc(cx, cy, 10.5, 0, Math.PI * 2);
          cCtx.fill();

          // 穴の縁のわずかな明るいエッジ
          cCtx.strokeStyle = 'rgba(255, 226, 155, 0.35)';
          cCtx.lineWidth = 1.6;
          cCtx.stroke();

          bCtx.fillStyle = 'rgb(12, 12, 12)';
          bCtx.beginPath();
          bCtx.arc(cx, cy, 11.5, 0, Math.PI * 2);
          bCtx.fill();
        };
        drawHole(gx, gy);
        drawHole((gx + 32) % size, gy + 32);
      }
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = this.maxAnisotropy;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.anisotropy = this.maxAnisotropy;

    return { map, bumpMap };
  }

  _buildBallMesh() {
    const { map, bumpMap } = this._createRattanBallTextures();
    const geo = new THREE.SphereGeometry(this._ballRadius, 24, 20);
    const mat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.012,
      roughness: 0.42, // 合成樹脂ラタン球特有のやや艶のある質感
      metalness: 0.06,
      emissive: new THREE.Color(0x3a2608),
      emissiveIntensity: 0.16, // 暗い体育館背景でもボールをくっきり追える微弱リフト
    });

    this.ballMesh = new THREE.Mesh(geo, mat);
    this.ballMesh.castShadow = true;
    this.ballMesh.receiveShadow = false;
    this.ballMesh.name = 'SepakTakrawBall';
    this.root.add(this.ballMesh);
  }

  /**
   * ボール直下に落ちるソフトコンタクトシャドウ（高さの距離感を瞬時に把握できる補助影）
   */
  _buildDropShadow() {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.06,
      size * 0.5,
      size * 0.5,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(6, 10, 18, 0.55)');
    grad.addColorStop(0.55, 'rgba(6, 10, 18, 0.22)');
    grad.addColorStop(1, 'rgba(6, 10, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    });
    const geo = new THREE.PlaneGeometry(0.42, 0.42);
    this.dropShadow = new THREE.Mesh(geo, mat);
    this.dropShadow.rotation.x = -Math.PI / 2;
    this.dropShadow.position.y = 0.012;
    this.root.add(this.dropShadow);
  }

  /**
   * 速度に応じた半透明リボン型トレイル軌跡（頂点カラー＋事前確保Float32ArrayでGCゼロ）
   */
  _buildTrailRibbon() {
    const maxPts = this._trailMaxPoints;
    const vertexCount = maxPts * 2;
    const positions = new Float32Array(vertexCount * 3);
    const colors = new Float32Array(vertexCount * 4);
    const indices = [];

    for (let i = 0; i < maxPts - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 4));
    geo.setIndex(indices);
    geo.setDrawRange(0, 0);

    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    this.trailMesh = new THREE.Mesh(geo, mat);
    this.trailMesh.frustumCulled = false;
    this.trailMesh.name = 'BallTrailRibbon';
    this.root.add(this.trailMesh);
  }

  /**
   * 着弾予定床座標 (x1, 0.02, z1) に表示する収縮着弾予測リング
   * - 外周ガイドリング（固定サイズ）
   * - 残り時間に合わせて収縮・色変化するメインタイミングリング
   * - 中央ターゲットコア＋床面ソフトグロウ
   */
  _buildLandingRing() {
    this.landingGroup = new THREE.Group();
    this.landingGroup.name = 'LandingPredictionRing';
    this.landingGroup.position.set(0, 0.02, 0);

    // 1. 外周固定ガイド（着弾エリアの目安）
    const outerGeo = new THREE.RingGeometry(0.46, 0.50, 48);
    this.outerRingMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.outerRingMesh = new THREE.Mesh(outerGeo, this.outerRingMat);
    this.outerRingMesh.rotation.x = -Math.PI / 2;
    this.landingGroup.add(this.outerRingMesh);

    // 2. 収縮するメインタイミングリング（残り時間 1 -> 0 でスケール 1.0 -> 0.18 へ収縮）
    const shrinkGeo = new THREE.RingGeometry(0.41, 0.49, 48);
    this.shrinkRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.shrinkRingMesh = new THREE.Mesh(shrinkGeo, this.shrinkRingMat);
    this.shrinkRingMesh.rotation.x = -Math.PI / 2;
    this.shrinkRingMesh.position.y = 0.002;
    this.landingGroup.add(this.shrinkRingMesh);

    // 3. 中央の着弾ピンポイントディスク
    const coreGeo = new THREE.CircleGeometry(0.09, 24);
    this.coreDiscMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    this.coreDiscMesh = new THREE.Mesh(coreGeo, this.coreDiscMat);
    this.coreDiscMesh.rotation.x = -Math.PI / 2;
    this.coreDiscMesh.position.y = 0.001;
    this.landingGroup.add(this.coreDiscMesh);

    // 4. 着弾瞬間のリップル演出リング
    const pulseGeo = new THREE.RingGeometry(0.14, 0.20, 36);
    this.pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.pulseRingMesh = new THREE.Mesh(pulseGeo, this.pulseRingMat);
    this.pulseRingMesh.rotation.x = -Math.PI / 2;
    this.pulseRingMesh.position.y = 0.004;
    this.landingGroup.add(this.pulseRingMesh);

    this._pulseTimer = 0;
    this._pulseDuration = 0.38;

    this.root.add(this.landingGroup);
  }

  /**
   * ボール位置・回転・ドロップシャドウ・トレイルを更新
   *
   * @param {{ x: number, y: number, z: number }} position
   * @param {{ vx: number, vy: number, vz: number }} velocity
   * @param {number} dt
   * @param {THREE.Camera} camera - リボンを常にカメラ正面へビルボード展開するため
   */
  updateBall(position, velocity, dt, camera) {
    const safeY = Math.max(this._ballRadius, position.y);
    this.ballMesh.position.set(position.x, safeY, position.z);
    this.ballMesh.visible = true;

    // 進行方向と速度に応じたリアルな回転演出（トップスピン／進行軸直交回転）
    const speed = Math.hypot(velocity.vx, velocity.vy, velocity.vz);
    if (speed > 0.15) {
      // 水平進行方向に直交する軸回りに回転させ、球速に比例した角速度を与える
      this._spinAxis.set(velocity.vz, 0.25 * velocity.vx, -velocity.vx);
      if (this._spinAxis.lengthSq() > 1e-5) {
        this._spinAxis.normalize();
        const angularSpeed = 4.0 + speed * 2.1; // ラジアン/秒
        this._spinQuat.setFromAxisAngle(this._spinAxis, angularSpeed * dt);
        this.ballMesh.quaternion.premultiply(this._spinQuat);
      }
    }

    // ボール直下の補助シャドウ（高いほど広がって薄くなる）
    const heightAboveFloor = Math.max(0, safeY - this._ballRadius);
    const shadowScale = 0.85 + Math.min(heightAboveFloor * 0.35, 1.8);
    const shadowAlpha = THREE.MathUtils.clamp(0.9 - heightAboveFloor * 0.16, 0.18, 0.9);
    this.dropShadow.visible = true;
    this.dropShadow.position.set(position.x, 0.012, position.z);
    this.dropShadow.scale.set(shadowScale, shadowScale, 1);
    this.dropShadow.material.opacity = shadowAlpha;

    // トレイル更新
    this._pushTrailPoint(this.ballMesh.position, speed);
    this._rebuildTrailGeometry(camera);

    // 着弾リップル減衰更新
    this._updateImpactPulse(dt);
  }

  /**
   * トレイル履歴をクリア（新ショット発射時・ワープ時）
   */
  clearTrail() {
    this._trailPoints.length = 0;
    this._trailSpeeds.length = 0;
    this.trailMesh.geometry.setDrawRange(0, 0);
  }

  _pushTrailPoint(pos, speed) {
    // 移動距離が小さすぎるフレームは間引いてリボンを滑らかに保つ
    if (this._trailPoints.length > 0) {
      const last = this._trailPoints[this._trailPoints.length - 1];
      if (last.distanceToSquared(pos) < 0.0018) {
        return;
      }
    }

    if (this._trailPoints.length >= this._trailMaxPoints) {
      const recycled = this._trailPoints.shift();
      recycled.copy(pos);
      this._trailPoints.push(recycled);
      this._trailSpeeds.shift();
      this._trailSpeeds.push(speed);
    } else {
      this._trailPoints.push(pos.clone());
      this._trailSpeeds.push(speed);
    }
  }

  _rebuildTrailGeometry(camera) {
    const count = this._trailPoints.length;
    if (count < 2) {
      this.trailMesh.geometry.setDrawRange(0, 0);
      return;
    }

    const posAttr = this.trailMesh.geometry.getAttribute('position');
    const colAttr = this.trailMesh.geometry.getAttribute('color');
    const posArr = posAttr.array;
    const colArr = colAttr.array;

    const latestSpeed = this._trailSpeeds[count - 1];
    // 速度 3.5m/s 以下は淡く短く、10m/s 以上の強打では鮮やかなゴールド〜オレンジトレイルへ
    const speedFactor = THREE.MathUtils.clamp((latestSpeed - 2.5) / 11.5, 0.15, 1.0);
    const maxHalfWidth = this._ballRadius * (0.48 + speedFactor * 0.55);

    // 速度に応じたトレイル色（緩球＝明るい白金、高速球＝熱量のあるゴールドオレンジ）
    const rHead = THREE.MathUtils.lerp(0.95, 1.0, speedFactor);
    const gHead = THREE.MathUtils.lerp(0.95, 0.68, speedFactor);
    const bHead = THREE.MathUtils.lerp(0.88, 0.22, speedFactor);

    for (let i = 0; i < count; i++) {
      const p = this._trailPoints[i];
      const frac = i / (count - 1); // 0 = 尾端, 1 = ボール直後

      // 接線ベクトルを算出
      if (i < count - 1) {
        this._tmpDir.subVectors(this._trailPoints[i + 1], p);
      } else {
        this._tmpDir.subVectors(p, this._trailPoints[i - 1]);
      }

      if (this._tmpDir.lengthSq() < 1e-6) {
        this._tmpDir.set(0, 0, 1);
      } else {
        this._tmpDir.normalize();
      }

      // カメラ視線と接線の外積で常にカメラ側を向くリボン幅ベクトルを計算
      if (camera) {
        this._tmpRight.subVectors(camera.position, p).cross(this._tmpDir);
      } else {
        this._tmpRight.crossVectors(this._up, this._tmpDir);
      }

      if (this._tmpRight.lengthSq() < 1e-6) {
        this._tmpRight.set(1, 0, 0);
      } else {
        this._tmpRight.normalize();
      }

      // 尾端に向かって細く・透明にテーパー
      const width = maxHalfWidth * Math.pow(frac, 1.35);
      const alpha = Math.pow(frac, 2.0) * (0.2 + 0.52 * speedFactor);

      const vIdx = i * 2;
      const pOffset = vIdx * 3;
      const cOffset = vIdx * 4;

      posArr[pOffset] = p.x + this._tmpRight.x * width;
      posArr[pOffset + 1] = p.y + this._tmpRight.y * width;
      posArr[pOffset + 2] = p.z + this._tmpRight.z * width;

      posArr[pOffset + 3] = p.x - this._tmpRight.x * width;
      posArr[pOffset + 4] = p.y - this._tmpRight.y * width;
      posArr[pOffset + 5] = p.z - this._tmpRight.z * width;

      // 左右両頂点へ同じカラー＆アルファ
      colArr[cOffset] = rHead;
      colArr[cOffset + 1] = gHead;
      colArr[cOffset + 2] = bHead;
      colArr[cOffset + 3] = alpha;

      colArr[cOffset + 4] = rHead;
      colArr[cOffset + 5] = gHead;
      colArr[cOffset + 6] = bHead;
      colArr[cOffset + 7] = alpha;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    this.trailMesh.geometry.setDrawRange(0, (count - 1) * 6);
  }

  /**
   * 着弾予測リングを更新（床座標 (x1, 0.02, z1) で残り時間に合わせて収縮＆色変化）
   *
   * @param {number} targetX
   * @param {number} targetZ
   * @param {number} remainingTime - 残り滞空時間 (秒)
   * @param {number} totalFlightTime - 総滞空時間 (秒)
   * @param {boolean} [inBounds=true] - コート内着弾かアウトか
   */
  updateLandingRing(targetX, targetZ, remainingTime, totalFlightTime, inBounds = true) {
    this.landingGroup.visible = true;
    this.landingGroup.position.set(targetX, 0.02, targetZ);

    const ratio = THREE.MathUtils.clamp(remainingTime / Math.max(totalFlightTime, 0.05), 0, 1);

    // 収縮アニメーション: 残り100%で外周(1.0) → 着弾直前(0%)で中央コア(0.18)へピッタリ収束
    const shrinkScale = 0.18 + ratio * 0.82;
    this.shrinkRingMesh.scale.set(shrinkScale, shrinkScale, 1);

    // 残り時間に応じた直感的な色変化
    if (!inBounds) {
      // アウト球は視認しやすいグレー〜淡いバイオレット系で区別
      this._ringColor.setHex(0x94a3b8).lerp(new THREE.Color(0xc084fc), 1 - ratio);
      this.outerRingMat.color.setHex(0x64748b);
      this.outerRingMat.opacity = 0.24;
    } else if (ratio > 0.5) {
      // 余裕あり: クールシアン (#38bdf8) -> アンバーゴールド (#fbbf24)
      const t = (1 - ratio) / 0.5;
      this._ringColor.setHex(0x38bdf8).lerp(new THREE.Color(0xfbbf24), t);
      this.outerRingMat.color.setHex(0xe2e8f0);
      this.outerRingMat.opacity = 0.34;
    } else {
      // 着弾直前: アンバーゴールド (#fbbf24) -> クリティカルレッド (#ef4444)
      const t = (0.5 - ratio) / 0.5;
      this._ringColor.setHex(0xfbbf24).lerp(new THREE.Color(0xef4444), t);
      this.outerRingMat.color.copy(this._ringColor);
      this.outerRingMat.opacity = 0.35 + t * 0.35;
    }

    this.shrinkRingMat.color.copy(this._ringColor);
    this.shrinkRingMat.opacity = 0.65 + (1 - ratio) * 0.35;

    this.coreDiscMat.color.copy(this._ringColor);
    const coreScale = 0.85 + (1 - ratio) * 0.45;
    this.coreDiscMesh.scale.set(coreScale, coreScale, 1);
    this.coreDiscMat.opacity = 0.38 + (1 - ratio) * 0.48;
  }

  /**
   * 着弾した瞬間に床面へ広がるリップル演出をトリガー
   * @param {number} x
   * @param {number} z
   * @param {boolean} [inBounds=true]
   */
  triggerLandingImpact(x, z, inBounds = true) {
    this.landingGroup.visible = true;
    this.landingGroup.position.set(x, 0.02, z);
    this.pulseRingMat.color.setHex(inBounds ? 0xfef08a : 0xc084fc);
    this._pulseTimer = this._pulseDuration;

    // 収縮リングは着弾完了のため非表示にし、リップルのみ見せる
    this.shrinkRingMesh.visible = false;
    this.outerRingMesh.visible = false;
    this.coreDiscMesh.visible = false;
    this.pulseRingMesh.visible = true;
  }

  showLandingRingParts() {
    this.shrinkRingMesh.visible = true;
    this.outerRingMesh.visible = true;
    this.coreDiscMesh.visible = true;
  }

  hideLandingRing() {
    this.landingGroup.visible = false;
    this._pulseTimer = 0;
  }

  _updateImpactPulse(dt) {
    if (this._pulseTimer <= 0) {
      this.pulseRingMesh.visible = false;
      return;
    }

    this._pulseTimer = Math.max(0, this._pulseTimer - dt);
    const p = 1 - this._pulseTimer / this._pulseDuration; // 0 -> 1
    const scale = 0.9 + p * 3.2;
    this.pulseRingMesh.visible = true;
    this.pulseRingMesh.scale.set(scale, scale, 1);
    this.pulseRingMat.opacity = (1 - p) * 0.78;

    if (this._pulseTimer === 0 && !this.shrinkRingMesh.visible) {
      this.landingGroup.visible = false;
    }
  }
}
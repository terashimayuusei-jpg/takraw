import * as THREE from 'three';
import { COURT, NET } from '../config.js';

/**
 * 屋内体育館およびセパタクロー公式規格コートを構築するビルダー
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
    this.root.name = 'GymnasiumAndCourt';
  }

  build() {
    this._buildFloor();
    this._buildCourtLines();
    this._buildNetAndPosts();
    this._buildGymnasiumArchitecture();
    this._buildSpectatorStands();
    this._buildCeilingAndFixtures();

    this.scene.add(this.root);
    return this.root;
  }

  /**
   * Canvasで木目調フローリングのPBRテクスチャセット（Albedo / Roughness / Bump）をプロシージャル生成
   */
  _createWoodFloorTextures() {
    const size = 1024;
    const colorCanvas = document.createElement('canvas');
    const roughCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');

    colorCanvas.width = roughCanvas.width = bumpCanvas.width = size;
    colorCanvas.height = roughCanvas.height = bumpCanvas.height = size;

    const cCtx = colorCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    // 下地（板の目地色）
    cCtx.fillStyle = '#5e3c1e';
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgb(215, 215, 215)'; // 目地はマット
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(40, 40, 40)'; // 目地は凹み
    bCtx.fillRect(0, 0, size, size);

    // 決定的乱数（毎起動で同じ美しい木目になるようシード固定）
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const cols = 16; // 横16列の細長いメープル材フローリング
    const plankW = size / cols;
    const rowsPerCol = 4;
    const plankH = size / rowsPerCol;
    const gap = 1.5;

    for (let col = 0; col < cols; col++) {
      const x = col * plankW;
      // 列ごとに縦の継ぎ目をずらして自然な千鳥張りに
      const yOffset = Math.floor(rand() * plankH);

      for (let row = -1; row <= rowsPerCol; row++) {
        const y = row * plankH + yOffset;
        const h = plankH;

        // メープル材の温かみのある色ムラ
        const hue = 31 + (rand() - 0.5) * 5;
        const sat = 46 + (rand() - 0.5) * 14;
        const light = 50 + (rand() - 0.5) * 11;

        cCtx.save();
        cCtx.beginPath();
        cCtx.rect(x + gap * 0.5, y + gap * 0.5, plankW - gap, h - gap);
        cCtx.clip();

        // 板のベースグラデーション
        const grad = cCtx.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0, `hsl(${hue}, ${sat}%, ${light + 2.5}%)`);
        grad.addColorStop(0.5, `hsl(${hue}, ${sat}%, ${light}%)`);
        grad.addColorStop(1, `hsl(${hue}, ${sat}%, ${light - 2.5}%)`);
        cCtx.fillStyle = grad;
        cCtx.fillRect(x, y, plankW, h);

        // 細かい木目繊維（縦筋）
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

        // Roughness（ウレタン塗装の光沢：板ごとに微妙な艶差を与える）
        const roughVal = Math.floor(66 + rand() * 28); // 約 0.26〜0.37
        rCtx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
        rCtx.fillRect(x + gap * 0.5, y + gap * 0.5, plankW - gap, h - gap);

        // 板表面の微細な拭きムラ・光沢筋
        rCtx.fillStyle = `rgba(255, 255, 255, ${0.03 + rand() * 0.04})`;
        rCtx.fillRect(x + gap, y + gap, (plankW - gap * 2) * (0.3 + rand() * 0.5), h - gap * 2);

        // Bump（板面は平坦に近く、目地のみ沈む）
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
      if (isColor) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      return tex;
    };

    const map = configure(colorCanvas, true);
    const roughnessMap = configure(roughCanvas, false);
    const bumpMap = configure(bumpCanvas, false);

    return { map, roughnessMap, bumpMap };
  }

  /**
   * 体育館フローリング（木目PBR）と外周アリーナ床の構築
   */
  _buildFloor() {
    const floorWidth = COURT.WIDTH + COURT.RUNOFF_X * 2; // 13.3m
    const floorLength = COURT.LENGTH + COURT.RUNOFF_Z * 2; // 21.0m

    const { map, roughnessMap, bumpMap } = this._createWoodFloorTextures();
    // 1タイル約 2.6m × 2.6m のリアルな板幅になるようリピート設定
    const repeatX = floorWidth / 2.6;
    const repeatZ = floorLength / 2.6;
    [map, roughnessMap, bumpMap].forEach((tex) => {
      tex.repeat.set(repeatX, repeatZ);
    });

    const woodGeo = new THREE.PlaneGeometry(floorWidth, floorLength);
    const woodMat = new THREE.MeshStandardMaterial({
      map,
      roughnessMap,
      bumpMap,
      bumpScale: 0.008,
      roughness: 0.92, // roughnessMap の値を掛け合わせるベース
      metalness: 0.04,
    });

    const woodFloor = new THREE.Mesh(woodGeo, woodMat);
    woodFloor.rotation.x = -Math.PI / 2;
    woodFloor.position.y = 0;
    woodFloor.receiveShadow = true;
    woodFloor.name = 'WoodCourtFloor';
    this.root.add(woodFloor);

    // 木目エリア外側の暗めなアリーナ床（コートを視覚的に引き立てる）
    const surroundGeo = new THREE.PlaneGeometry(36, 44);
    const surroundMat = new THREE.MeshStandardMaterial({
      color: 0x161c26,
      roughness: 0.85,
      metalness: 0.05,
    });
    const surroundFloor = new THREE.Mesh(surroundGeo, surroundMat);
    surroundFloor.rotation.x = -Math.PI / 2;
    surroundFloor.position.y = -0.006;
    surroundFloor.receiveShadow = true;
    this.root.add(surroundFloor);

    // 木目コート外周のダークな見切り枠（エッジディテール）
    const borderMat = new THREE.MeshStandardMaterial({
      color: 0x222936,
      roughness: 0.65,
      metalness: 0.1,
    });
    const borderThick = 0.14;
    const borderH = 0.012;
    const topBotGeo = new THREE.BoxGeometry(floorWidth + borderThick * 2, borderH, borderThick);
    const leftRightGeo = new THREE.BoxGeometry(borderThick, borderH, floorLength);

    const bNorth = new THREE.Mesh(topBotGeo, borderMat);
    bNorth.position.set(0, borderH * 0.5 - 0.006, -floorLength * 0.5 - borderThick * 0.5);
    const bSouth = bNorth.clone();
    bSouth.position.z = floorLength * 0.5 + borderThick * 0.5;

    const bWest = new THREE.Mesh(leftRightGeo, borderMat);
    bWest.position.set(-floorWidth * 0.5 - borderThick * 0.5, borderH * 0.5 - 0.006, 0);
    const bEast = bWest.clone();
    bEast.position.x = floorWidth * 0.5 + borderThick * 0.5;

    this.root.add(bNorth, bSouth, bWest, bEast);
  }

  /**
   * 公式規格通りの白線・センターライン・サーブサークル・クォーターサークル
   */
  _buildCourtLines() {
    const linesGroup = new THREE.Group();
    linesGroup.name = 'CourtLines';

    const lineY = 0.004;
    const lw = COURT.LINE_WIDTH;
    const hw = COURT.HALF_WIDTH;
    const hl = COURT.HALF_LENGTH;

    const lineMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6f8,
      roughness: 0.36, // 体育館塗装ライン特有のほのかな光沢
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const addRectLine = (width, length, x, z) => {
      const geo = new THREE.PlaneGeometry(width, length);
      const mesh = new THREE.Mesh(geo, lineMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, lineY, z);
      mesh.receiveShadow = true;
      linesGroup.add(mesh);
    };

    // 左右サイドライン（外縁が ±3.05m に厳密一致）
    addRectLine(lw, COURT.LENGTH, -hw + lw * 0.5, 0);
    addRectLine(lw, COURT.LENGTH, hw - lw * 0.5, 0);

    // 前後ベースライン（外縁が ±6.70m に厳密一致）
    addRectLine(COURT.WIDTH, lw, 0, -hl + lw * 0.5);
    addRectLine(COURT.WIDTH, lw, 0, hl - lw * 0.5);

    // センターライン（Z = 0）
    addRectLine(COURT.WIDTH, COURT.CENTER_LINE_WIDTH, 0, 0);

    // サーブサークル：自陣 (0, 0, +4.25) / 相手陣 (0, 0, -4.25)、内半径 0.30m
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

    // クォーターサークル（ネット際左右のコーナー、内半径 0.90m）
    // RingGeometry を X軸 -90度回転すると (x, y, 0) -> (x, 0, -y) に写像されるため各象限を厳密指定
    const qrInner = COURT.QUARTER_CIRCLE_RADIUS;
    const qrOuter = qrInner + lw;
    const quarters = [
      { x: -hw, thetaStart: 0 }, // 左・相手陣 (+X, -Z)
      { x: hw, thetaStart: Math.PI * 0.5 }, // 右・相手陣 (-X, -Z)
      { x: hw, thetaStart: Math.PI }, // 右・自陣 (-X, +Z)
      { x: -hw, thetaStart: Math.PI * 1.5 }, // 左・自陣 (+X, +Z)
    ];

    for (const q of quarters) {
      const qGeo = new THREE.RingGeometry(qrInner, qrOuter, 32, 1, q.thetaStart, Math.PI * 0.5);
      const mesh = new THREE.Mesh(qGeo, lineMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(q.x, lineY, 0);
      mesh.receiveShadow = true;
      linesGroup.add(mesh);
    }

    this.root.add(linesGroup);
  }

  /**
   * 編み目テクスチャ付きネット・白帯・ワイヤー・金属支柱を構築
   */
  _createNetTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, size, size);

    const cells = 4; // 1タイル 4x4 マス
    const step = size / cells;

    // 編み紐本体（暗いブラウン〜チャコール系の公式セパタクローネット色）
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

    // 紐の立体感を出す細いハイライト芯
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

    // 結び目のドット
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
    // 約 6.1m × 0.70m のネットに約 7cm 角のリアルな網目になるようリピート
    tex.repeat.set(22, 2.5);
    return tex;
  }

  _buildNetAndPosts() {
    const netGroup = new THREE.Group();
    netGroup.name = 'NetAssembly';

    const netCenterY = NET.BOTTOM_Y + NET.BAND_HEIGHT * 0.5; // 1.17m
    const postX = COURT.HALF_WIDTH + NET.POST_OFFSET; // 3.35m

    // 1. ネット網本体
    const netTex = this._createNetTexture();
    const netGeo = new THREE.PlaneGeometry(COURT.WIDTH, NET.BAND_HEIGHT);
    const netMat = new THREE.MeshStandardMaterial({
      map: netTex,
      transparent: true,
      alphaTest: 0.3,
      side: THREE.DoubleSide,
      roughness: 0.85,
      metalness: 0.0,
    });
    const netMesh = new THREE.Mesh(netGeo, netMat);
    netMesh.position.set(0, netCenterY, 0);
    netMesh.castShadow = true;
    netGroup.add(netMesh);

    // 2. 上端・下端・左右の白テープ（キャンバス地）
    const tapeMat = new THREE.MeshStandardMaterial({
      color: 0xf5f7fa,
      roughness: 0.58,
      metalness: 0.02,
    });

    const topTapeGeo = new THREE.BoxGeometry(COURT.WIDTH + 0.04, NET.TOP_TAPE_HEIGHT, 0.014);
    const topTape = new THREE.Mesh(topTapeGeo, tapeMat);
    topTape.position.set(0, NET.HEIGHT - NET.TOP_TAPE_HEIGHT * 0.5, 0);
    topTape.castShadow = true;
    netGroup.add(topTape);

    const botTapeGeo = new THREE.BoxGeometry(COURT.WIDTH + 0.04, NET.BOTTOM_TAPE_HEIGHT, 0.012);
    const botTape = new THREE.Mesh(botTapeGeo, tapeMat);
    botTape.position.set(0, NET.BOTTOM_Y + NET.BOTTOM_TAPE_HEIGHT * 0.5, 0);
    botTape.castShadow = true;
    netGroup.add(botTape);

    // サイドライン真上に位置する縦の白帯
    const sideTapeGeo = new THREE.BoxGeometry(NET.SIDE_TAPE_WIDTH, NET.BAND_HEIGHT, 0.014);
    for (const sign of [-1, 1]) {
      const sideTape = new THREE.Mesh(sideTapeGeo, tapeMat);
      sideTape.position.set(sign * COURT.HALF_WIDTH, netCenterY, 0);
      sideTape.castShadow = true;
      netGroup.add(sideTape);
    }

    // 3. 支柱へ伸びる上下スチールワイヤー
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xb8c0cc,
      roughness: 0.35,
      metalness: 0.8,
    });
    const wireSpan = postX * 2;
    const wireGeo = new THREE.CylinderGeometry(0.004, 0.004, wireSpan, 8);
    wireGeo.rotateZ(Math.PI / 2);

    const topWire = new THREE.Mesh(wireGeo, wireMat);
    topWire.position.set(0, NET.HEIGHT - 0.015, 0);
    const botWire = new THREE.Mesh(wireGeo, wireMat);
    botWire.position.set(0, NET.BOTTOM_Y + 0.015, 0);
    netGroup.add(topWire, botWire);

    // 4. 金属支柱（左右 X = ±3.35m）＋ 保護パッド ＋ 床ソケット ＋ ウインチ金具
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
    const capGeo = new THREE.CylinderGeometry(NET.POST_RADIUS * 1.15, NET.POST_RADIUS * 1.15, 0.03, 16);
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

      // 下部の安全保護クッション
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(px, 0.5, 0);
      pad.castShadow = true;
      netGroup.add(pad);
    }

    // 右支柱のネット巻き上げウインチディテール
    const winchGeo = new THREE.BoxGeometry(0.08, 0.12, 0.1);
    const winch = new THREE.Mesh(winchGeo, darkMetalMat);
    winch.position.set(postX + 0.06, 1.12, 0);
    netGroup.add(winch);

    this.root.add(netGroup);
  }

  /**
   * 暗めの体育館壁面・腰壁・構造柱（奥行き感と視認性の両立）
   */
  _buildGymnasiumArchitecture() {
    const gymGroup = new THREE.Group();
    gymGroup.name = 'GymnasiumWalls';

    const hallW = 30.0;
    const hallL = 38.0;
    const hallH = 11.2;

    const upperWallMat = new THREE.MeshStandardMaterial({
      color: 0x161d29,
      roughness: 0.9,
      metalness: 0.04,
    });
    const wainscotMat = new THREE.MeshStandardMaterial({
      color: 0x2c221b, // 暗めウォルナット調の木製腰壁
      roughness: 0.72,
      metalness: 0.04,
    });
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x1f2735,
      roughness: 0.65,
      metalness: 0.28,
    });

    // 4面の外壁（内側向き）
    const addWall = (w, h, x, y, z, rotY) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), upperWallMat);
      wall.position.set(x, y, z);
      wall.rotation.y = rotY;
      gymGroup.add(wall);
    };

    addWall(hallW, hallH, 0, hallH * 0.5, -hallL * 0.5, 0); // 奥（相手陣後方）
    addWall(hallW, hallH, 0, hallH * 0.5, hallL * 0.5, Math.PI); // 手前（自陣後方）
    addWall(hallL, hallH, -hallW * 0.5, hallH * 0.5, 0, Math.PI * 0.5); // 左壁
    addWall(hallL, hallH, hallW * 0.5, hallH * 0.5, 0, -Math.PI * 0.5); // 右壁

    // 下部の木製腰壁（高さ 2.2m）
    const wainscotH = 2.2;
    const addWainscot = (w, x, z, rotY) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, wainscotH), wainscotMat);
      m.position.set(x, wainscotH * 0.5, z);
      m.rotation.y = rotY;
      gymGroup.add(m);
    };
    addWainscot(hallW, 0, -hallL * 0.5 + 0.02, 0);
    addWainscot(hallW, 0, hallL * 0.5 - 0.02, Math.PI);
    addWainscot(hallL, -hallW * 0.5 + 0.02, 0, Math.PI * 0.5);
    addWainscot(hallL, hallW * 0.5 - 0.02, 0, -Math.PI * 0.5);

    // 壁沿いの鉄骨構造柱（等間隔に並べてパース感を強調）
    const pillarGeo = new THREE.BoxGeometry(0.45, hallH, 0.45);
    for (let z = -15; z <= 15; z += 6) {
      for (const xSign of [-1, 1]) {
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.set(xSign * (hallW * 0.5 - 0.25), hallH * 0.5, z);
        gymGroup.add(pillar);
      }
    }
    for (let x = -10; x <= 10; x += 5) {
      for (const zSign of [-1, 1]) {
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.set(x, hallH * 0.5, zSign * (hallL * 0.5 - 0.25));
        gymGroup.add(pillar);
      }
    }

    // 奥壁のシンプルなスコアボード枠シルエット（大会会場らしい雰囲気演出）
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 2.0, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0e131c, roughness: 0.5, metalness: 0.35 })
    );
    boardFrame.position.set(0, 6.2, -hallL * 0.5 + 0.12);
    gymGroup.add(boardFrame);

    const boardTrim = new THREE.Mesh(
      new THREE.BoxGeometry(5.32, 0.08, 0.2),
      new THREE.MeshStandardMaterial({
        color: 0x2a3b55,
        emissive: 0x10223c,
        emissiveIntensity: 0.7,
        roughness: 0.4,
      })
    );
    boardTrim.position.set(0, 7.22, -hallL * 0.5 + 0.12);
    gymGroup.add(boardTrim);

    this.root.add(gymGroup);
  }

  /**
   * 暗めな階段状観客席シルエット（左右＋奥側・InstancedMeshで超軽量描画）
   */
  _buildSpectatorStands() {
    const standsGroup = new THREE.Group();
    standsGroup.name = 'SpectatorStands';

    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x151b26,
      roughness: 0.88,
      metalness: 0.05,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x3b475c,
      roughness: 0.4,
      metalness: 0.65,
    });
    const seatMat = new THREE.MeshStandardMaterial({
      color: 0x1e2c44, // 暗めネイビーのスタジアムシート
      roughness: 0.58,
      metalness: 0.08,
    });

    const tiers = 5;
    const stepH = 0.58;
    const stepD = 0.88;
    const baseY = 1.1;

    // 座席インスタンスの配置行列を事前収集
    const seatMatrices = [];
    const dummy = new THREE.Object3D();

    // 左右サイドスタンド（X = ±9.6m から外側へ階段状に上昇）
    const sideSpan = 22.0;
    for (const xSign of [-1, 1]) {
      // 最前列の腰壁（立ち上がり）
      const frontWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, baseY + 0.35, sideSpan),
        concreteMat
      );
      frontWall.position.set(xSign * 9.5, (baseY + 0.35) * 0.5, 0);
      standsGroup.add(frontWall);

      // 安全手すり
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.05, sideSpan),
        railMat
      );
      rail.position.set(xSign * 9.45, baseY + 0.72, 0);
      standsGroup.add(rail);

      for (let t = 0; t < tiers; t++) {
        const xPos = xSign * (10.0 + t * stepD);
        const yTop = baseY + (t + 1) * stepH;

        const riser = new THREE.Mesh(
          new THREE.BoxGeometry(stepD + 0.04, yTop, sideSpan),
          concreteMat
        );
        riser.position.set(xPos, yTop * 0.5, 0);
        standsGroup.add(riser);

        // 座席シルエットを等間隔に配置
        for (let z = -sideSpan * 0.45; z <= sideSpan * 0.45; z += 0.72) {
          dummy.position.set(xPos - xSign * 0.12, yTop + 0.2, z);
          dummy.rotation.set(0, xSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5, 0);
          dummy.updateMatrix();
          seatMatrices.push(dummy.matrix.clone());
        }
      }
    }

    // 奥側エンドスタンド（Z = -13.2m から後方へ上昇）
    const endSpan = 17.0;
    const endFrontWall = new THREE.Mesh(
      new THREE.BoxGeometry(endSpan, baseY + 0.35, 0.22),
      concreteMat
    );
    endFrontWall.position.set(0, (baseY + 0.35) * 0.5, -13.1);
    standsGroup.add(endFrontWall);

    const endRail = new THREE.Mesh(new THREE.BoxGeometry(endSpan, 0.05, 0.05), railMat);
    endRail.position.set(0, baseY + 0.72, -13.05);
    standsGroup.add(endRail);

    for (let t = 0; t < 4; t++) {
      const zPos = -13.6 - t * stepD;
      const yTop = baseY + (t + 1) * stepH;

      const riser = new THREE.Mesh(
        new THREE.BoxGeometry(endSpan, yTop, stepD + 0.04),
        concreteMat
      );
      riser.position.set(0, yTop * 0.5, zPos);
      standsGroup.add(riser);

      for (let x = -endSpan * 0.45; x <= endSpan * 0.45; x += 0.72) {
        dummy.position.set(x, yTop + 0.2, zPos + 0.12);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        seatMatrices.push(dummy.matrix.clone());
      }
    }

    // 全座席を1ドローコールの InstancedMesh で描画
    const seatGeo = new THREE.BoxGeometry(0.46, 0.38, 0.36);
    const seatInstances = new THREE.InstancedMesh(seatGeo, seatMat, seatMatrices.length);
    seatMatrices.forEach((mat, i) => seatInstances.setMatrixAt(i, mat));
    seatInstances.instanceMatrix.needsUpdate = true;
    standsGroup.add(seatInstances);

    this.root.add(standsGroup);
  }

  /**
   * 体育館の天井トラス梁と発光LED照明器具
   */
  _buildCeilingAndFixtures() {
    const ceilGroup = new THREE.Group();
    ceilGroup.name = 'CeilingAndLights';

    const ceilingY = 11.1;
    const beamMat = new THREE.MeshStandardMaterial({
      color: 0x121822,
      roughness: 0.7,
      metalness: 0.45,
    });
    const housingMat = new THREE.MeshStandardMaterial({
      color: 0x202733,
      roughness: 0.5,
      metalness: 0.5,
    });
    const emissiveMat = new THREE.MeshBasicMaterial({
      color: 0xfff8ea,
    });

    // 暗めの天井面
    const ceilPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 38),
      new THREE.MeshBasicMaterial({ color: 0x0a0e16 })
    );
    ceilPlane.rotation.x = Math.PI / 2;
    ceilPlane.position.y = ceilingY;
    ceilGroup.add(ceilPlane);

    // 横断鉄骨梁（トラスイメージ）
    const mainBeamGeo = new THREE.BoxGeometry(29.6, 0.36, 0.22);
    for (let z = -15; z <= 15; z += 5) {
      const beam = new THREE.Mesh(mainBeamGeo, beamMat);
      beam.position.set(0, ceilingY - 0.55, z);
      ceilGroup.add(beam);
    }

    // 縦断の繋ぎ梁
    const subBeamGeo = new THREE.BoxGeometry(0.18, 0.22, 36);
    for (const x of [-8.5, 0, 8.5]) {
      const sub = new THREE.Mesh(subBeamGeo, beamMat);
      sub.position.set(x, ceilingY - 0.35, 0);
      ceilGroup.add(sub);
    }

    // コート上空の体育館LEDライト器具（2列 × 4基）
    const housingGeo = new THREE.BoxGeometry(1.4, 0.12, 0.72);
    const panelGeo = new THREE.PlaneGeometry(1.26, 0.58);

    const lightX = [-3.6, 3.6];
    const lightZ = [-7.5, -2.5, 2.5, 7.5];

    for (const lx of lightX) {
      for (const lz of lightZ) {
        const housing = new THREE.Mesh(housingGeo, housingMat);
        housing.position.set(lx, ceilingY - 0.85, lz);
        ceilGroup.add(housing);

        const panel = new THREE.Mesh(panelGeo, emissiveMat);
        panel.rotation.x = Math.PI / 2;
        panel.position.set(lx, ceilingY - 0.915, lz);
        ceilGroup.add(panel);
      }
    }

    this.root.add(ceilGroup);
  }
}
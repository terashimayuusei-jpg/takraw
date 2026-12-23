import * as THREE from 'three';
import { ANIM_STATES } from '../config.js';

const _faceTextureCache = new Map();

const _backNameTextureCache = new Map();

function _isLightColor(colorHex) {
  const c = new THREE.Color(colorHex);
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 0.42;
}

function getBackNameTexture(text, jerseyColorHex, overrideColor = null) {
  const cleanText = String(text || '').trim();
  const useDarkFill =
    overrideColor != null ? !_isLightColor(overrideColor) : _isLightColor(jerseyColorHex);
  const fill =
    overrideColor != null
      ? `#${new THREE.Color(overrideColor).getHexString()}`
      : useDarkFill
        ? '#0f172a'
        : '#f8fafc';
  const stroke = useDarkFill ? 'rgba(255,255,255,0.45)' : 'rgba(15,23,42,0.58)';

  const cacheKey = `${cleanText}|${fill}|${stroke}`;
  if (_backNameTextureCache.has(cacheKey)) {
    return _backNameTextureCache.get(cacheKey);
  }

  const width = 640;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  let fontSize = 86;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const maxTextWidth = width - 48;
  while (fontSize > 34) {
    ctx.font = `900 ${fontSize}px "Arial Black", "Segoe UI", "Helvetica Neue", sans-serif`;
    if (ctx.measureText(cleanText).width <= maxTextWidth) break;
    fontSize -= 2;
  }

  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(4, Math.round(fontSize * 0.1));
  ctx.strokeStyle = stroke;
  ctx.strokeText(cleanText, width * 0.5, height * 0.52);

  ctx.fillStyle = fill;
  ctx.fillText(cleanText, width * 0.5, height * 0.52);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  _backNameTextureCache.set(cacheKey, texture);
  return texture;
}

const _proceduralTexCache = new Map();

function getProceduralFaceTexture(preset, skinColorHex, hairColorHex, accentColorHex) {
  const key = `face|${preset}|${skinColorHex}|${hairColorHex}|${accentColorHex}`;
  if (_proceduralTexCache.has(key)) return _proceduralTexCache.get(key);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const hairCss = `#${new THREE.Color(hairColorHex).getHexString()}`;
  const accentCss = `#${new THREE.Color(accentColorHex).getHexString()}`;
  const isCute = preset === 'girl' || preset === 'idol' || preset === 'child' || preset === 'angel';
  const isDevil = preset === 'devil';
  const isSumo = preset === 'sumo';
  const isProf = preset === 'professor';

  // チーク
  if (isCute) {
    ctx.fillStyle = preset === 'idol' ? 'rgba(244, 114, 182, 0.34)' : 'rgba(251, 146, 156, 0.28)';
    for (const sx of [0.24, 0.76]) {
      ctx.beginPath();
      ctx.ellipse(size * sx, size * 0.62, 22, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 眉毛
  ctx.lineCap = 'round';
  ctx.strokeStyle = isProf ? '#e2e8f0' : isDevil ? '#18181b' : hairCss;
  ctx.lineWidth = isSumo ? 13 : isProf ? 11 : isCute ? 6 : 9;
  for (const dir of [-1, 1]) {
    const cx = size * (0.5 + dir * 0.21);
    ctx.beginPath();
    if (isDevil || isSumo || preset === 'warrior') {
      ctx.moveTo(cx - dir * 24, size * 0.36);
      ctx.lineTo(cx + dir * 22, size * 0.31);
    } else if (isCute) {
      ctx.moveTo(cx - dir * 20, size * 0.34);
      ctx.quadraticCurveTo(cx, size * 0.3, cx + dir * 22, size * 0.34);
    } else {
      ctx.moveTo(cx - dir * 22, size * 0.35);
      ctx.lineTo(cx + dir * 22, size * 0.33);
    }
    ctx.stroke();
  }

  // 目
  for (const dir of [-1, 1]) {
    const ex = size * (0.5 + dir * 0.2);
    const ey = size * (preset === 'child' ? 0.5 : 0.48);

    if (isCute) {
      // 白目＋大きな黒目＋ハイライト
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 21, preset === 'child' ? 23 : 19, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = preset === 'angel' ? '#38bdf8' : preset === 'idol' ? '#7c3aed' : '#1e1b18';
      ctx.beginPath();
      ctx.ellipse(ex, ey + 1, 14, preset === 'child' ? 17 : 15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(ex, ey + 2, 7.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 5, ey - 5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 5, ey + 5, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // まつげライン
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ex, ey + 2, 21, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else if (isDevil) {
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 20, 12, dir * -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(ex, ey, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 凛々しい目（大谷・相撲・博士・ケンタウロス）
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 19, isSumo ? 10 : 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(ex, ey, isSumo ? 7.5 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 3, ey - 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ex - 20, ey - 6);
      ctx.lineTo(ex + 20, ey - 6);
      ctx.stroke();
    }
  }

  // 口
  ctx.lineCap = 'round';
  if (isCute) {
    ctx.strokeStyle = preset === 'idol' ? '#e11d48' : '#b45349';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.72, 14, Math.PI * 0.16, Math.PI * 0.84);
    ctx.stroke();
  } else if (isDevil) {
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(size * 0.36, size * 0.76);
    ctx.quadraticCurveTo(size * 0.5, size * 0.84, size * 0.66, size * 0.72);
    ctx.stroke();
  } else if (preset === 'ohtani') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.72, 18, Math.PI * 0.1, Math.PI * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (!isProf) {
    ctx.strokeStyle = '#5c3422';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(size * 0.39, size * 0.76);
    ctx.lineTo(size * 0.61, size * 0.76);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _proceduralTexCache.set(key, tex);
  return tex;
}

function getBaseballChestTexture(logoText = 'Dodgers', numberText = '17', blueHex = '#005a9c', redHex = '#ef3e42') {
  const key = `bb_chest|${logoText}|${numberText}|${blueHex}|${redHex}`;
  if (_proceduralTexCache.has(key)) return _proceduralTexCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);

  // 前開きボタンライン
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 256);
  ctx.stroke();

  // 筆記体風チームロゴ
  ctx.save();
  ctx.translate(256, 108);
  ctx.rotate(-0.14);
  ctx.font = 'italic 900 94px "Georgia", "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = blueHex;
  ctx.fillText(logoText, 0, 0);
  // 下線スウォッシュ
  ctx.strokeStyle = blueHex;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-130, 38);
  ctx.quadraticCurveTo(0, 22, 136, 40);
  ctx.stroke();
  ctx.restore();

  // 左下（着用者から見て右下）に赤い胸番号「17」
  if (numberText) {
    ctx.font = '900 64px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = redHex;
    ctx.fillText(numberText, 162, 198);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _proceduralTexCache.set(key, tex);
  return tex;
}

function getCapLogoTexture(text = 'LA') {
  const key = `cap_logo|${text}`;
  if (_proceduralTexCache.has(key)) return _proceduralTexCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 132px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 136);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _proceduralTexCache.set(key, tex);
  return tex;
}
/**
 * 顔画像を読み込み、正方形クロップ＋自然な輪郭フェザーを適用した
 * CanvasTexture と、鼻の色合わせ用サンプルカラーをキャッシュして返す
 */
function loadFaceTexture(url, { feather = true, zoom = 1.0 } = {}) {
  const safeZoom = THREE.MathUtils.clamp(Number(zoom) || 1.0, 0.5, 2.5);
  const cacheKey = `${url}|f:${feather ? 1 : 0}|z:${safeZoom.toFixed(2)}`;
  if (_faceTextureCache.has(cacheKey)) {
    return _faceTextureCache.get(cacheKey);
  }

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 512;
      const pad = 2; // ClampToEdge 時の端ピクセル滲み防止
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, size, size);

      // アスペクト比を保ちつつ中央を正方形にクロップ
      const minSide = Math.min(img.width, img.height);
      const cropSize = minSide / safeZoom;
      const sx = (img.width - cropSize) * 0.5;
      const sy = (img.height - cropSize) * 0.5;
      ctx.drawImage(img, sx, sy, cropSize, cropSize, pad, pad, size - pad * 2, size - pad * 2);

      // 鼻エリア（中央やや下）の肌色をサンプリング（立体鼻の馴染ませ用）
      let noseColor = null;
      try {
        const sampleX = Math.floor(size * 0.45);
        const sampleY = Math.floor(size * 0.5);
        const sampleW = Math.floor(size * 0.1);
        const sampleH = Math.floor(size * 0.1);
        const data = ctx.getImageData(sampleX, sampleY, sampleW, sampleH).data;
        let r = 0;
        let g = 0;
        let b = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue;
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }
        if (count > 0) {
          noseColor = new THREE.Color(r / count / 255, g / count / 255, b / count / 255);
        }
      } catch {
        // クロスオリジン制限等で読めない場合は元の skinColor を使用
      }

      // 額・頬・あごの輪郭に沿って肌へ自然に溶け込むフェザーマスク
      if (feather) {
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = size;
        maskCanvas.height = size;
        const mctx = maskCanvas.getContext('2d');

        mctx.filter = 'blur(18px)';
        mctx.fillStyle = '#ffffff';
        mctx.beginPath();
        mctx.moveTo(size * 0.5, size * 0.06);
        mctx.bezierCurveTo(size * 0.82, size * 0.06, size * 0.9, size * 0.28, size * 0.87, size * 0.56);
        mctx.bezierCurveTo(size * 0.84, size * 0.8, size * 0.68, size * 0.95, size * 0.5, size * 0.95);
        mctx.bezierCurveTo(size * 0.32, size * 0.95, size * 0.16, size * 0.8, size * 0.13, size * 0.56);
        mctx.bezierCurveTo(size * 0.1, size * 0.28, size * 0.18, size * 0.06, size * 0.5, size * 0.06);
        mctx.closePath();
        mctx.fill();

        ctx.save();
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(maskCanvas, 0, 0);
        ctx.restore();
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.needsUpdate = true;
      resolve({ texture, noseColor });
    };
    img.onerror = (err) => {
      _faceTextureCache.delete(cacheKey);
      reject(err);
    };
    img.src = url;
  });

  _faceTextureCache.set(cacheKey, promise);
  return promise;
}
/**
 * 7.5頭身のややリアルな人体プロキシ＋GLB差し替え互換アダプター
 *
 * - ローカル前方: +Z（glTF / Mixamo 標準に一致）
 * - 身長: 約 1.76m（股関節ベース高さ 0.91m）
 * - 必須アニメーション全9ステートを実装:
 *   Idle / Run / Receive / Toss / Tap / Scissors / Rolling / Block / Serve
 */
export class AthleteModelAdapter {
  constructor(options = {}) {
    this.options = {
      jerseyColor: 0x1d4ed8,
      jerseyTrimColor: 0xf8fafc,
      shortsColor: 0x0f172a,
      skinColor: 0xd8a27c,
      hairColor: 0x1e1b18,
      sockColor: 0xf1f5f9,
      shoeColor: 0xf8fafc,
      shoeAccentColor: 0xef4444,
      sunglasses: false,
      footJet: false,
      heightCm: 173,
      build: 1.0,
      legSupporter: 'none',
      supporterColor: 0x111827,
      backName: null,
      backNameColor: null,
      faceImage: null,
      faceScale: 1.0,
      faceOffsetY: 0.0,
      faceZoom: 1.0,
      faceFeather: true,
      hideNoseWithFace: false,
      ...options,
    };

    const heightCm = THREE.MathUtils.clamp(Number(this.options.heightCm) || 173, 130, 215);
    this._heightScale = heightCm / 173;
    this._buildScale = THREE.MathUtils.clamp(Number(this.options.build) || 1.0, 0.75, 1.55);
    this._hipHalfW = 0.102 * (1 + (this._buildScale - 1) * 0.65);

    this._extraParts = {};
    this._extraTime = 0;
    this._disposed = false;

    this.root = new THREE.Group();
    this.root.name = 'AthleteModelRoot';

    this._glbModel = null;
    this._mixer = null;
    this._actions = new Map();
    this._currentGlbAction = null;

    this.baseHipHeight = 0.91;
    this.currentState = ANIM_STATES.IDLE;
    this._lastUpdateMs = performance.now();
    this._blendInitialized = false;

    this.bones = {};

    this._proxyRoot = new THREE.Group();
    this._proxyRoot.name = 'ProceduralAthleteProxy';
    this._proxyRoot.scale.setScalar(this._heightScale);
    this.root.add(this._proxyRoot);

    this._jetRigs = [];
    this._jetTime = 0;

    this._buildProxyRig();
    this._applyPoseImmediate(this._computePose(ANIM_STATES.IDLE, 0));
  }

  getJumpElevation() {
    if (!this.bones.hips) return 0;
    return Math.max(0, this.bones.hips.position.y - this.baseHipHeight);
  }

  updateEffects(dt) {
    if (dt > 0) {
      this._updateAmbientExtras(dt);
    }
    if (!this._jetRigs || this._jetRigs.length === 0 || dt <= 0) return;
    // （以下、既存のジェット更新処理そのまま）

    this._jetTime += dt;
    const isBoost =
      this.currentState === ANIM_STATES.SCISSORS ||
      this.currentState === ANIM_STATES.ROLLING ||
      (ANIM_STATES.JUMP != null && this.currentState === ANIM_STATES.JUMP) ||
      this.currentState === ANIM_STATES.BLOCK ||
      this.getJumpElevation() > 0.08;
    const isRun = this.currentState === ANIM_STATES.RUN;

    const baseLen = isBoost ? 1.85 : isRun ? 1.32 : 0.96;
    const baseWidth = isBoost ? 1.38 : isRun ? 1.14 : 1.0;
    const baseOpacity = isBoost ? 0.98 : isRun ? 0.9 : 0.78;

    for (let i = 0; i < this._jetRigs.length; i++) {
      const rig = this._jetRigs[i];
      const wave = Math.sin(this._jetTime * 52 + i * 1.9) * 0.16;
      const jitter = (Math.random() - 0.5) * 0.16;
      const lenScale = Math.max(0.55, baseLen + wave + jitter);
      const widthScale = baseWidth + wave * 0.32;

      // メイン極太3重炎
      rig.flamePivot.scale.set(widthScale, lenScale, widthScale);
      rig.wideMat.opacity = THREE.MathUtils.clamp(baseOpacity * 0.56 + wave * 0.25, 0.25, 0.82);
      rig.outerMat.opacity = THREE.MathUtils.clamp(baseOpacity * 0.92 + wave * 0.25, 0.45, 1);
      rig.innerMat.opacity = THREE.MathUtils.clamp(baseOpacity + 0.08 + jitter * 0.2, 0.65, 1);

      // かかと後部のツイン・サイドバーニア炎（走行中・空中で鋭く噴射）
      const sideLen = (isBoost ? 1.65 : isRun ? 1.28 : 0.72) + wave * 0.9 + jitter * 0.6;
      const sideW = isBoost ? 1.24 : isRun ? 1.08 : 0.88;
      for (let s = 0; s < rig.sideFlames.length; s++) {
        rig.sideFlames[s].scale.set(sideW, Math.max(0.35, sideLen), sideW);
      }

      // ショックダイヤモンドの脈動
      for (let d = 0; d < rig.diamonds.length; d++) {
        const ds = (isBoost ? 1.15 : 0.92) + Math.sin(this._jetTime * 64 - d * 1.3 + i) * 0.25;
        rig.diamonds[d].scale.set(ds, ds * 1.45, ds);
      }

      // 地面2重ハローの脈動
      const washPulse = (isBoost ? 1.42 : isRun ? 1.18 : 1.0) + wave * 0.42;
      rig.washDisc.scale.set(washPulse, washPulse * 1.55, 1);
      rig.washMat.opacity = THREE.MathUtils.clamp((isBoost ? 0.78 : 0.62) + wave * 0.35, 0.32, 0.95);
      rig.washInnerDisc.scale.set(washPulse * 0.9, washPulse * 1.35, 1);

      // 3連衝撃リングの下方フロー
      for (let r = 0; r < rig.rings.length; r++) {
        const phase =
          (this._jetTime * (isBoost ? 4.8 : 3.2) + r / rig.rings.length + i * 0.25) % 1;
        const ring = rig.rings[r];
        ring.mesh.position.y = -0.095 - phase * (isBoost ? 0.62 : 0.38);
        const rs = 0.85 + phase * (isBoost ? 1.65 : 1.15);
        ring.mesh.scale.set(rs, rs, 1);
        ring.mat.opacity = (1 - phase) * (isBoost ? 0.9 : 0.65);
      }
    }
  }

  attachGLB(gltf) {
    if (this._glbModel) {
      this.root.remove(this._glbModel);
    }

    this._proxyRoot.visible = false;
    this._glbModel = gltf.scene;
    this._glbModel.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    this.root.add(this._glbModel);

    this._mixer = new THREE.AnimationMixer(this._glbModel);
    this._actions.clear();
    if (Array.isArray(gltf.animations)) {
      for (const clip of gltf.animations) {
        this._actions.set(clip.name, this._mixer.clipAction(clip));
      }
    }
    this._currentGlbAction = null;
  }

  setAnimation(state, progress = 0) {
    const now = performance.now();
    const dt = Math.min(Math.max((now - this._lastUpdateMs) * 0.001, 0.001), 0.05);
    this._lastUpdateMs = now;

    const isLoopState =
      state === ANIM_STATES.IDLE ||
      state === ANIM_STATES.RUN ||
      state === 'SERVE_RECEIVE_CROUCH';
    const normalizedProgress = isLoopState
      ? ((progress % 1) + 1) % 1
      : THREE.MathUtils.clamp(progress, 0, 1);

    const stateChanged = state !== this.currentState;
    this.currentState = state;

    if (this._mixer && this._actions.size > 0) {
      this._updateGLBAnimation(state, normalizedProgress);
      return;
    }

    if (stateChanged && this.bones.hips) {
      this.bones.hips.rotation.x = AthleteModelAdapter._wrapAngle(this.bones.hips.rotation.x);
      this.bones.hips.rotation.y = AthleteModelAdapter._wrapAngle(this.bones.hips.rotation.y);
      this.bones.hips.rotation.z = AthleteModelAdapter._wrapAngle(this.bones.hips.rotation.z);
    }

    const targetPose = this._computePose(state, normalizedProgress);
    if (!this._blendInitialized) {
      this._applyPoseImmediate(targetPose);
      this._blendInitialized = true;
      this._updateCharacterExtras(state, normalizedProgress, dt);
      return;
    }

    const isAcrobaticAction = !isLoopState;
    const blendRate = isAcrobaticAction ? 38 : 18;
    const alpha = 1 - Math.exp(-blendRate * dt);
    const directHipsSpin =
      state === ANIM_STATES.ROLLING ||
      state === ANIM_STATES.SCISSORS ||
      state === ANIM_STATES.SERVE ||
      state === ANIM_STATES.BLOCK;

    this._lerpPose(targetPose, alpha, directHipsSpin);
    this._updateCharacterExtras(state, normalizedProgress, dt);
  }

  _updateGLBAnimation(state, progress) {
    const nextAction = this._actions.get(state) || this._actions.get(ANIM_STATES.IDLE);
    if (!nextAction) return;

    if (this._currentGlbAction !== nextAction) {
      if (this._currentGlbAction) {
        this._currentGlbAction.fadeOut(0.1);
      }
      nextAction.reset().fadeIn(0.1).play();
      this._currentGlbAction = nextAction;
    }

    const duration = nextAction.getClip().duration || 1;
    nextAction.time = progress * duration;
    this._mixer.update(0);
  }

  _buildProxyRig() {
    const o = this.options;
    if (o.characterType === 'robot_heavy' || o.characterType === 'robot_cyber') {
      this._buildRobotProxyRig();
      return;
    }
    const b = this._buildScale;
    const torsoBuild = b;
    const limbBuild = 1 + (b - 1) * 0.8;
    const neckBuild = 1 + (b - 1) * 0.75;
    const collarScale = 1 + (b - 1) * 0.65;
    const handScaleXZ = 1 + (b - 1) * 0.45;
    const shoeScaleX = 1 + (b - 1) * 0.35;
    const shoulderOffsetX = 0.215 * (1 + (b - 1) * 0.88);
    const hipOffsetX = this._hipHalfW;
    const legSupporter =
      o.legSupporter === 'full' || o.legSupporter === 'knee' ? o.legSupporter : 'none';

    const mats = {
      jersey: new THREE.MeshStandardMaterial({
        color: o.jerseyColor,
        roughness: 0.68,
        metalness: 0.04,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: o.jerseyTrimColor,
        roughness: 0.55,
        metalness: 0.04,
      }),
      shorts: new THREE.MeshStandardMaterial({
        color: o.shortsColor,
        roughness: 0.72,
        metalness: 0.04,
      }),
      skin: new THREE.MeshStandardMaterial({
        color: o.skinColor,
        roughness: 0.62,
        metalness: 0.02,
      }),
      hair: new THREE.MeshStandardMaterial({
        color: o.hairColor,
        roughness: 0.78,
        metalness: 0.05,
      }),
      sock: new THREE.MeshStandardMaterial({
        color: o.sockColor,
        roughness: 0.8,
        metalness: 0.02,
      }),
      shoe: new THREE.MeshStandardMaterial({
        color: o.shoeColor,
        roughness: 0.45,
        metalness: 0.06,
      }),
      shoeAccent: new THREE.MeshStandardMaterial({
        color: o.shoeAccentColor,
        roughness: 0.42,
        metalness: 0.08,
      }),
      sole: new THREE.MeshStandardMaterial({
        color: 0x9c6628,
        roughness: 0.75,
        metalness: 0.02,
      }),
      supporterFull: new THREE.MeshStandardMaterial({
        color: o.supporterColor,
        roughness: 0.76,
        metalness: 0.05,
      }),
      supporterKnee: new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.82,
        metalness: 0.02,
      }),
    };

    const isSumo = o.characterType === 'sumo' || o.shirtless;
    const isCentaur = o.characterType === 'centaur';
    const isBaseball = o.characterType === 'ohtani';

    if (isSumo) {
      mats.jersey = mats.skin;
      mats.trim = mats.skin;
    }
    if (o.barefoot || isSumo) {
      mats.sock = mats.skin;
      mats.shoe = mats.skin;
      mats.shoeAccent = mats.skin;
      mats.sole = mats.skin;
    }
    if (isBaseball) {
      // 野球の長い白パンツ＋青ストッキング風
      mats.skinLeg = mats.shorts;
    }

    const makeMesh = (geo, mat, pos = [0, 0, 0], scale = [1, 1, 1]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(pos[0], pos[1], pos[2]);
      m.scale.set(scale[0], scale[1], scale[2]);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    // 1. 骨盤（Hips）
    const hips = new THREE.Group();
    hips.name = 'Hips';
    hips.rotation.order = 'YXZ';
    hips.position.set(0, this.baseHipHeight, 0);
    this._proxyRoot.add(hips);

    hips.add(
      makeMesh(
        new THREE.CylinderGeometry(0.145, 0.155, 0.16, 16),
        mats.shorts,
        [0, 0.02, 0],
        [1.08 * torsoBuild, 1.0, 0.74 * torsoBuild]
      )
    );
    hips.add(
      makeMesh(
        new THREE.CylinderGeometry(0.142, 0.146, 0.032, 16),
        mats.trim,
        [0, 0.095, 0],
        [1.08 * torsoBuild, 1.0, 0.74 * torsoBuild]
      )
    );

    // 2. 腰〜胴体（Spine -> Chest）
    const spine = new THREE.Group();
    spine.name = 'Spine';
    spine.position.set(0, 0.09, 0);
    hips.add(spine);

    spine.add(
      makeMesh(
        new THREE.CylinderGeometry(0.15, 0.135, 0.21, 16),
        mats.jersey,
        [0, 0.11, 0],
        [1.06 * torsoBuild, 1.0, 0.72 * torsoBuild]
      )
    );

    const chest = new THREE.Group();
    chest.name = 'Chest';
    chest.position.set(0, 0.21, 0);
    spine.add(chest);

    chest.add(
      makeMesh(
        new THREE.CylinderGeometry(0.185, 0.148, 0.26, 16),
        mats.jersey,
        [0, 0.13, 0],
        [1.1 * torsoBuild, 1.0, 0.68 * torsoBuild]
      )
    );
    chest.add(
      makeMesh(
        new THREE.CylinderGeometry(0.183, 0.172, 0.045, 16),
        mats.trim,
        [0, 0.19, 0],
        [1.11 * torsoBuild, 1.0, 0.7 * torsoBuild]
      )
    );
    chest.add(
      makeMesh(
        new THREE.BoxGeometry(0.13, 0.14, 0.015),
        mats.trim,
        [0, 0.14, -0.118 * torsoBuild],
        [torsoBuild, 1.0, 1.0]
      )
    );
    chest.add(
      makeMesh(
        new THREE.SphereGeometry(0.175, 16, 12),
        mats.jersey,
        [0, 0.24, 0],
        [1.14 * torsoBuild, 0.36, 0.68 * torsoBuild]
      )
    );

    const collar = makeMesh(
      new THREE.TorusGeometry(0.068, 0.014, 8, 16),
      mats.trim,
      [0, 0.265, 0.01],
      [collarScale, collarScale, 1.0]
    );
    collar.rotation.x = Math.PI * 0.5 + 0.15;
    chest.add(collar);

    // ユニフォーム背面ネーム（背中上部 y: 0.214..0.258 に湾曲配置・反転なし）
    if (o.backName) {
      const nameTex = getBackNameTexture(o.backName, o.jerseyColor, o.backNameColor);
      const nameMat = new THREE.MeshStandardMaterial({
        map: nameTex,
        transparent: true,
        alphaTest: 0.02,
        depthWrite: false,
        roughness: 0.65,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const nameGeo = new THREE.CylinderGeometry(
        0.187,
        0.18,
        0.044,
        24,
        1,
        true,
        Math.PI - 0.56,
        1.12
      );
      const namePlate = new THREE.Mesh(nameGeo, nameMat);
      namePlate.name = 'JerseyBackName';
      namePlate.position.set(0, 0.236, 0);
      namePlate.scale.set(1.11 * torsoBuild, 1.0, 0.7 * torsoBuild);
      namePlate.renderOrder = 1;
      namePlate.castShadow = false;
      namePlate.receiveShadow = true;
      chest.add(namePlate);
    }

    // 3. 首・頭（Neck -> Head）
    const neck = new THREE.Group();
    neck.name = 'Neck';
    neck.position.set(0, 0.26, 0.008);
    chest.add(neck);

    neck.add(
      makeMesh(
        new THREE.CylinderGeometry(0.048, 0.056, 0.095, 12),
        mats.skin,
        [0, 0.042, 0],
        [neckBuild, 1.0, neckBuild]
      )
    );

    const head = new THREE.Group();
    head.name = 'Head';
    head.position.set(0, 0.085, 0.005);
    neck.add(head);

    this._buildHead(head, mats, o, makeMesh);

    // 4. 左右の腕
    const buildArm = (sideSign, suffix) => {
      const shoulder = new THREE.Group();
      shoulder.name = `Shoulder${suffix}`;
      shoulder.position.set(sideSign * shoulderOffsetX, 0.215, 0);
      chest.add(shoulder);

      shoulder.add(
        makeMesh(
          new THREE.SphereGeometry(0.062, 12, 10),
          mats.jersey,
          [0, 0, 0],
          [0.92 * limbBuild, 1.0, 0.95 * limbBuild]
        )
      );
      shoulder.add(
        makeMesh(
          new THREE.CylinderGeometry(0.056, 0.049, 0.13, 12),
          mats.jersey,
          [0, -0.065, 0],
          [limbBuild, 1.0, limbBuild]
        )
      );
      shoulder.add(
        makeMesh(
          new THREE.CylinderGeometry(0.05, 0.049, 0.018, 12),
          mats.trim,
          [0, -0.125, 0],
          [limbBuild, 1.0, limbBuild]
        )
      );
      shoulder.add(
        makeMesh(
          new THREE.CylinderGeometry(0.044, 0.038, 0.18, 12),
          mats.skin,
          [0, -0.2, 0],
          [limbBuild, 1.0, limbBuild]
        )
      );

      const elbow = new THREE.Group();
      elbow.name = `Elbow${suffix}`;
      elbow.position.set(0, -0.29, 0);
      shoulder.add(elbow);

      elbow.add(
        makeMesh(
          new THREE.SphereGeometry(0.037, 10, 10),
          mats.skin,
          [0, 0, 0],
          [limbBuild, 1.0, limbBuild]
        )
      );
      elbow.add(
        makeMesh(
          new THREE.CylinderGeometry(0.038, 0.028, 0.255, 12),
          mats.skin,
          [0, -0.13, 0],
          [limbBuild, 1.0, limbBuild]
        )
      );
      elbow.add(
        makeMesh(
          new THREE.SphereGeometry(0.034, 10, 10),
          mats.skin,
          [0, -0.285, 0.008],
          [0.72 * handScaleXZ, 1.35, 0.95 * handScaleXZ]
        )
      );

      return { shoulder, elbow };
    };

    const armL = buildArm(1, 'L');
    const armR = buildArm(-1, 'R');

    // 5. 左右の脚
    const buildLeg = (sideSign, suffix) => {
      const hip = new THREE.Group();
      hip.name = `Hip${suffix}`;
      hip.position.set(sideSign * hipOffsetX, 0, 0);
      hips.add(hip);

      hip.add(
        makeMesh(
          new THREE.CylinderGeometry(0.088, 0.076, 0.2, 14),
          mats.shorts,
          [0, -0.095, 0],
          [0.98 * limbBuild, 1.0, 1.02 * limbBuild]
        )
      );
      hip.add(
        makeMesh(
          new THREE.CylinderGeometry(0.068, 0.052, 0.25, 14),
          mats.skin,
          [0, -0.295, 0],
          [limbBuild, 1.0, limbBuild]
        )
      );

      // 大腿部側サポーター（フル／膝ともに太ももへ追従させて屈曲時の破綻を防止）
      if (legSupporter === 'full') {
        const thighSleeve = makeMesh(
          new THREE.CylinderGeometry(0.0715, 0.0555, 0.246, 14),
          mats.supporterFull,
          [0, -0.297, 0],
          [limbBuild, 1.0, limbBuild]
        );
        thighSleeve.name = `SupporterThigh${suffix}`;
        hip.add(thighSleeve);
      } else if (legSupporter === 'knee') {
        const kneePadUpper = makeMesh(
          new THREE.CylinderGeometry(0.0605, 0.058, 0.066, 16),
          mats.supporterKnee,
          [0, -0.39, 0],
          [limbBuild, 1.0, limbBuild]
        );
        kneePadUpper.name = `KneePadUpper${suffix}`;
        hip.add(kneePadUpper);
      }

      const knee = new THREE.Group();
      knee.name = `Knee${suffix}`;
      knee.position.set(0, -0.42, 0);
      hip.add(knee);

      knee.add(
        makeMesh(
          new THREE.SphereGeometry(0.051, 12, 10),
          mats.skin,
          [0, 0, 0],
          [limbBuild, 1.0, limbBuild]
        )
      );
      knee.add(
        makeMesh(
          new THREE.CylinderGeometry(0.054, 0.047, 0.21, 14),
          mats.skin,
          [0, -0.105, -0.005],
          [limbBuild, 1.0, limbBuild]
        )
      );
      knee.add(
        makeMesh(
          new THREE.CylinderGeometry(0.047, 0.036, 0.2, 12),
          mats.sock,
          [0, -0.305, 0],
          [limbBuild, 1.0, limbBuild]
        )
      );

      // 膝〜ふくらはぎ側サポーター（靴下上端へ接続）
      if (legSupporter === 'full') {
        const kneeWrap = makeMesh(
          new THREE.SphereGeometry(0.0555, 14, 12),
          mats.supporterFull,
          [0, 0, 0],
          [limbBuild, 1.0, limbBuild]
        );
        kneeWrap.name = `SupporterKneeWrap${suffix}`;
        knee.add(kneeWrap);

        const calfSleeve = makeMesh(
          new THREE.CylinderGeometry(0.0575, 0.0505, 0.214, 14),
          mats.supporterFull,
          [0, -0.105, -0.005],
          [limbBuild, 1.0, limbBuild]
        );
        calfSleeve.name = `SupporterCalf${suffix}`;
        knee.add(calfSleeve);

        const sockConnectCuff = makeMesh(
          new THREE.CylinderGeometry(0.0518, 0.0505, 0.018, 14),
          mats.supporterFull,
          [0, -0.206, -0.004],
          [limbBuild, 1.0, limbBuild]
        );
        sockConnectCuff.name = `SupporterCuff${suffix}`;
        knee.add(sockConnectCuff);
      } else if (legSupporter === 'knee') {
        const kneePadCore = makeMesh(
          new THREE.SphereGeometry(0.058, 14, 12),
          mats.supporterKnee,
          [0, 0, 0.001],
          [limbBuild, 0.96, limbBuild * 1.05]
        );
        kneePadCore.name = `KneePadCore${suffix}`;
        knee.add(kneePadCore);

        const kneePadLower = makeMesh(
          new THREE.CylinderGeometry(0.059, 0.057, 0.07, 16),
          mats.supporterKnee,
          [0, -0.028, -0.002],
          [limbBuild, 1.0, limbBuild]
        );
        kneePadLower.name = `KneePadLower${suffix}`;
        knee.add(kneePadLower);

        const kneePadFront = makeMesh(
          new THREE.SphereGeometry(0.038, 12, 10),
          mats.supporterKnee,
          [0, 0.002, 0.042],
          [0.92 * limbBuild, 1.15, 0.56 * limbBuild]
        );
        kneePadFront.name = `KneePadFront${suffix}`;
        knee.add(kneePadFront);
      }

      const ankle = new THREE.Group();
      ankle.name = `Ankle${suffix}`;
      ankle.position.set(0, -0.405, 0);
      knee.add(ankle);

      ankle.add(
        makeMesh(
          new THREE.BoxGeometry(0.094, 0.062, 0.245),
          mats.shoe,
          [0, -0.036, 0.058],
          [shoeScaleX, 1.0, 1.0]
        )
      );
      ankle.add(
        makeMesh(
          new THREE.SphereGeometry(0.047, 12, 10),
          mats.shoe,
          [0, -0.042, 0.175],
          [1.0 * shoeScaleX, 0.62, 1.05]
        )
      );
      ankle.add(
        makeMesh(
          new THREE.BoxGeometry(0.098, 0.022, 0.12),
          mats.shoeAccent,
          [0, -0.036, 0.045],
          [shoeScaleX, 1.0, 1.0]
        )
      );
      ankle.add(
        makeMesh(
          new THREE.BoxGeometry(0.098, 0.018, 0.265),
          mats.sole,
          [0, -0.076, 0.062],
          [shoeScaleX, 1.0, 1.0]
        )
      );
      if (o.footJet) {
        const jetRig = this._buildFootJet();
        ankle.add(jetRig.group);
        this._jetRigs.push(jetRig);
      }

      return { hip, knee, ankle };
    };

    const legL = buildLeg(1, 'L');
    const legR = buildLeg(-1, 'R');

    this.bones = {
      hips,
      spine,
      chest,
      neck,
      head,
      shoulderL: armL.shoulder,
      elbowL: armL.elbow,
      shoulderR: armR.shoulder,
      elbowR: armR.elbow,
      hipL: legL.hip,
      kneeL: legL.knee,
      ankleL: legL.ankle,
      hipR: legR.hip,
      kneeR: legR.knee,
      ankleR: legR.ankle,
    };
    // 背面ゼッケン番号（大谷翔平の「17」など）
    if (o.backNumber) {
      const numTex = getBackNameTexture(
        o.backNumber,
        o.jerseyColor,
        o.backNameColor ?? o.jerseyTrimColor
      );
      const numMat = new THREE.MeshStandardMaterial({
        map: numTex,
        transparent: true,
        alphaTest: 0.02,
        depthWrite: false,
        roughness: 0.65,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const numPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.186, 0.168, 0.125, 24, 1, true, Math.PI - 0.42, 0.84),
        numMat
      );
      numPlate.position.set(0, 0.145, 0);
      numPlate.scale.set(1.11 * torsoBuild, 1.0, 0.7 * torsoBuild);
      numPlate.renderOrder = 1;
      chest.add(numPlate);
    }

    // キャラタイプ別の専用造形・装備・ケンタウロス馬体を追加
    this._attachCharacterFeatures(mats, makeMesh, {
      torsoBuild,
      limbBuild,
      shoulderOffsetX,
    });
  }

  /**
   * 頭部全体の統一サーフェス関数（1枚の滑らかな頭蓋＋頬〜あごの自然な絞り＋平らな前面）
   * theta: 0(頭頂) 〜 π(あご下), phi: 0(正面+Z) 〜 2π
   */
  /**
   * 球体を使わないシンプルな角丸ヘッド＋耳＋鼻＋一体型ヘア＋平面顔パッチを構築
   */
  _buildHead(head, mats, o, makeMesh) {
    const headSpec = {
      width: 0.162,
      height: 0.202,
      depth: 0.168,
      radius: 0.026,
      centerY: 0.104,
      chinTaperX: 0.2,
      napeTaperZ: 0.16,
      segments: 16,
    };
    const faceFrontZ = headSpec.depth * 0.5; // +0.084（前面の完全フラット面）

    // 1. 頭部本体（角丸ボックス＋あごの穏やかな絞り・完全フラット前面）
    const headGeo = this._createRoundedHeadGeometry(headSpec);
    const headMesh = makeMesh(headGeo, mats.skin);
    headMesh.name = 'SimpleHead';
    head.add(headMesh);

    // 2. 左右の耳
    for (const sideSign of [1, -1]) {
      const ear = makeMesh(
        new THREE.SphereGeometry(0.02, 12, 10),
        mats.skin,
        [sideSign * 0.082, 0.098, -0.006],
        [0.42, 1.15, 0.72]
      );
      ear.rotation.y = -sideSign * 0.16;
      ear.name = sideSign > 0 ? 'EarL' : 'EarR';
      head.add(ear);
    }

    // 3. シンプルな立体鼻（フラット前面へわずかに埋め込んで隙間ゼロ）
    const noseMat = mats.skin.clone();
    const nose = new THREE.Group();
    nose.name = 'Nose';
    nose.position.set(0, 0.094, faceFrontZ - 0.002);

    const noseBridge = makeMesh(
      new THREE.CylinderGeometry(0.0055, 0.01, 0.038, 10),
      noseMat,
      [0, 0.006, 0.005],
      [0.85, 1.0, 1.32]
    );
    noseBridge.rotation.x = -0.34;
    nose.add(noseBridge);

    const noseTip = makeMesh(
      new THREE.SphereGeometry(0.0094, 12, 10),
      noseMat,
      [0, -0.009, 0.0132],
      [1.06, 0.86, 1.15]
    );
    nose.add(noseTip);
    head.add(nose);

    // 4. サングラス
    if (o.sunglasses) {
      head.add(this._buildSunglasses());
    }

    // 5. キャラ別ヘアスタイル（ロング・ポニーテール・大銀杏・博士白髪・子供ボブ・ワイルド長髪）
    this._buildCharacterHair(head, headSpec, mats, o, makeMesh);

    // 6. 顔パッチ（実画像優先、無ければ facePreset からプロシージャル顔を生成）
    if (o.faceImage) {
      head.add(this._buildFacePatch(o, { nose, noseMat }, faceFrontZ));
    } else if (o.facePreset) {
      head.add(this._buildProceduralFacePatch(o, faceFrontZ));
    }
  }

  /**
   * 前面が完全に平らで、角とあごだけが滑らかに丸いシンプルな頭部ジオメトリ
   */
  _createRoundedHeadGeometry({
    width = 0.162,
    height = 0.202,
    depth = 0.168,
    radius = 0.026,
    centerY = 0.104,
    chinTaperX = 0.2,
    napeTaperZ = 0.16,
    segments = 16,
  } = {}) {
    const geo = new THREE.BoxGeometry(width, height, depth, segments, segments, segments);
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;

    const hx = width * 0.5;
    const hy = height * 0.5;
    const hz = depth * 0.5;
    const r = Math.min(radius, hx * 0.9, hy * 0.9, hz * 0.9);
    const ix = hx - r;
    const iy = hy - r;
    const iz = hz - r;

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);

      // 角丸ボックスへの射影（前面中央は完全な平面 z = +hz）
      const cx = THREE.MathUtils.clamp(vx, -ix, ix);
      const cy = THREE.MathUtils.clamp(vy, -iy, iy);
      const cz = THREE.MathUtils.clamp(vz, -iz, iz);

      const dx = vx - cx;
      const dy = vy - cy;
      const dz = vz - cz;
      const dLen = Math.hypot(dx, dy, dz);

      const nx = dLen > 1e-6 ? dx / dLen : norm.getX(i);
      const ny = dLen > 1e-6 ? dy / dLen : norm.getY(i);
      const nz = dLen > 1e-6 ? dz / dLen : norm.getZ(i);

      const rx = cx + nx * r;
      const ry = cy + ny * r;
      const rz = cz + nz * r;

      // 下半分だけ穏やかにあご・後頭部下側を絞る（前面 z > 0 は平面のまま維持）
      let fx = 1.0;
      let dfx = 0.0;
      let fz = 1.0;
      let dfz = 0.0;

      if (ry < 0) {
        const t = THREE.MathUtils.clamp(-ry / hy, 0, 1);
        const s = t * t * (3 - 2 * t);
        const dsdy = -(6 * t * (1 - t)) / hy;

        fx = 1.0 - chinTaperX * s;
        dfx = -chinTaperX * dsdy;

        if (rz < 0) {
          fz = 1.0 - napeTaperZ * s;
          dfz = -napeTaperZ * dsdy;
        }
      }

      // 変形に対する厳密な解析法線（Box面の継ぎ目シームを完全に消す）
      const tnx = nx / fx;
      const tny = ny - (nx * rx * dfx) / fx - (nz * rz * dfz) / fz;
      const tnz = nz / fz;
      const nLen = Math.max(Math.hypot(tnx, tny, tnz), 1e-6);

      pos.setXYZ(i, rx * fx, ry + centerY, rz * fz);
      norm.setXYZ(i, tnx / nLen, tny / nLen, tnz / nLen);
    }

    pos.needsUpdate = true;
    norm.needsUpdate = true;
    geo.computeBoundingSphere();
    return geo;
  }

  /**
   * 2D多角形の角を滑らかに丸めた Shape を生成する共通ヘルパー
   */
  _createRoundedPolygonShape(points, cornerR = 0.012) {
    const shape = new THREE.Shape();
    const len = points.length;
    for (let i = 0; i < len; i++) {
      const prev = points[(i - 1 + len) % len];
      const curr = points[i];
      const next = points[(i + 1) % len];

      const vPrev = new THREE.Vector2().subVectors(prev, curr);
      const vNext = new THREE.Vector2().subVectors(next, curr);
      const r = Math.min(cornerR, vPrev.length() * 0.38, vNext.length() * 0.38);

      const before = curr.clone().addScaledVector(vPrev.normalize(), r);
      const after = curr.clone().addScaledVector(vNext.normalize(), r);

      if (i === 0) {
        shape.moveTo(before.x, before.y);
      } else {
        shape.lineTo(before.x, before.y);
      }
      shape.quadraticCurveTo(curr.x, curr.y, after.x, after.y);
    }
    shape.closePath();
    return shape;
  }

  /**
   * 横顔の完全凸シルエットを滑らかベベルで押し出した一体型ヘア
   */
  _createSimpleHairGeometry(headSpec, hasFaceImage) {
    const bevelSize = 0.02;
    const bevelThickness = 0.026;
    const hairTotalWidth = headSpec.width + 0.012; // 頭幅より左右 6mm だけ厚く包む
    const extrudeDepth = hairTotalWidth - bevelThickness * 2;

    const frontY = hasFaceImage ? 0.194 : 0.188;
    const templeY = hasFaceImage ? 0.168 : 0.162;

    // 2D座標 (shapeX = 前後Z, shapeY = 上下Y) の完全凸5角形（ベベル破綻ゼロ）
    const profilePts = [
      new THREE.Vector2(0.066, frontY),   // 額の上前
      new THREE.Vector2(-0.072, frontY),  // 頭頂〜後頭部の上
      new THREE.Vector2(-0.068, 0.08),    // 襟足の後端
      new THREE.Vector2(-0.042, 0.086),   // 耳の後ろ下
      new THREE.Vector2(0.046, templeY),  // こめかみ上
    ];

    const shape = this._createRoundedPolygonShape(profilePts, 0.014);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: extrudeDepth,
      bevelEnabled: true,
      bevelSize,
      bevelThickness,
      bevelSegments: 6,
      curveSegments: 10,
    });

    // ローカルZ中心を原点に合わせ、shapeX(+方向) をワールド前方(+Z)へ回転
    geo.translate(0, 0, -extrudeDepth * 0.5);
    geo.rotateY(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * 頭部のフラット前面にぴったり収まる完全平面の顔画像パッチ
   */
  _buildFacePatch(o, parts = {}, faceFrontZ = 0.084) {
    const scale = THREE.MathUtils.clamp(Number(o.faceScale) || 1.0, 0.5, 1.6);
    const offsetY = Number(o.faceOffsetY) || 0.0;

    // 頭部のフラット領域の内側に収まるシンプルな角丸台形（完全平面）
    const topY = 0.17;
    const bottomY = 0.03;
    const patchPts = [
      new THREE.Vector2(-0.054, topY),
      new THREE.Vector2(-0.044, bottomY),
      new THREE.Vector2(0.044, bottomY),
      new THREE.Vector2(0.054, topY),
    ];
    const patchShape = this._createRoundedPolygonShape(patchPts, 0.014);
    const geo = new THREE.ShapeGeometry(patchShape, 8);

    // 1:1 のアスペクト比を保った平面 UV マッピング（歪みゼロ）
    const faceHeight = topY - bottomY;
    const centerY = (topY + bottomY) * 0.5;
    const posAttr = geo.attributes.position;
    const uvAttr = geo.attributes.uv;

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const u = 0.5 + vx / (faceHeight * scale);
      const v = 0.5 + (vy - centerY) / (faceHeight * scale) + offsetY;
      uvAttr.setXY(i, u, v);
    }
    uvAttr.needsUpdate = true;

    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.68,
      metalness: 0.0,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.01,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'FaceImagePatch';
    mesh.position.set(0, 0, faceFrontZ + 0.0012);
    mesh.renderOrder = 1;
    mesh.visible = false;
    mesh.castShadow = false;
    mesh.receiveShadow = true;

    loadFaceTexture(o.faceImage, {
      feather: o.faceFeather,
      zoom: o.faceZoom,
    })
      .then(({ texture, noseColor }) => {
        if (this._disposed) return;
        mat.map = texture;
        mat.needsUpdate = true;
        mesh.visible = true;

        if (parts.nose) {
          parts.nose.visible = !o.hideNoseWithFace;
          if (noseColor && parts.noseMat) {
            parts.noseMat.color.setHex(o.skinColor).lerp(noseColor, 0.78);
            parts.noseMat.needsUpdate = true;
          }
        }
      })
      .catch((err) => {
        console.warn(`Failed to load face image: ${o.faceImage}`, err);
      });

    return mesh;
  }

  dispose() {
    this._disposed = true;
    this.root.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.geometry?.dispose?.();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        // texture は _faceTextureCache で共有しているため破棄しない
        m?.dispose?.();
      }
    });
  }

  _buildSunglasses() {
    const group = new THREE.Group();
    group.name = 'SignatureSunglasses';

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.18,
      metalness: 0.78,
    });
    const rimAccentMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.25,
      roughness: 0.15,
      metalness: 0.9,
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x020617,
      roughness: 0.05,
      metalness: 0.95,
      emissive: 0x0284c7,
      emissiveIntensity: 0.42,
    });
    const glintMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.85,
    });

    // 中央ブリッジ
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.018), frameMat);
    bridge.position.set(0, 0.122, 0.114);
    group.add(bridge);

    // 顔幅より少しはみ出す存在感のあるブローバー＋シルバー縁取り
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.194, 0.016, 0.02), frameMat);
    brow.position.set(0, 0.145, 0.112);
    group.add(brow);

    const browTrim = new THREE.Mesh(new THREE.BoxGeometry(0.198, 0.006, 0.022), rimAccentMat);
    browTrim.position.set(0, 0.153, 0.113);
    group.add(browTrim);

    for (const sideSign of [1, -1]) {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(sideSign * 0.052, 0.116, 0.106);
      eyeGroup.rotation.y = sideSign * 0.26;

      // 大型フレーム＆レンズ（旧サイズ比 約1.8倍）
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.06, 0.016), frameMat);
      eyeGroup.add(frame);

      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.048, 0.012), lensMat);
      lens.position.z = 0.005;
      eyeGroup.add(lens);

      // 遠目でも光って見える斜め2本ハイライト
      const glintMain = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.042, 0.003), glintMat);
      glintMain.position.set(-0.016, 0.002, 0.012);
      glintMain.rotation.z = -0.38;
      glintMain.renderOrder = 2;
      eyeGroup.add(glintMain);

      const glintSub = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.036, 0.003), glintMat);
      glintSub.position.set(0.002, -0.002, 0.012);
      glintSub.rotation.z = -0.38;
      glintSub.renderOrder = 2;
      eyeGroup.add(glintSub);

      group.add(eyeGroup);

      // 後ろ・横からもくっきり見える太めのテンプル（ツル）＋シルバーライン
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.018, 0.132), frameMat);
      temple.position.set(sideSign * 0.095, 0.122, 0.042);
      temple.rotation.y = -sideSign * 0.14;
      group.add(temple);

      const templeStripe = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.006, 0.095), rimAccentMat);
      templeStripe.position.set(sideSign * 0.096, 0.123, 0.052);
      templeStripe.rotation.y = -sideSign * 0.14;
      group.add(templeStripe);
    }

    return group;
  }

  _buildFootJet() {
    const group = new THREE.Group();
    group.name = 'SignatureFootJet';

    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.25,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x854d0e,
      emissiveIntensity: 0.42,
      metalness: 0.9,
      roughness: 0.2,
    });
    const ventGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    // ----------------------------------------------------------------------
    // 1. アンクル装着ジェットパック外装（後ろ姿から常に見える黒×金ブースター）
    // ----------------------------------------------------------------------
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.056, 0.078), armorMat);
    collar.position.set(0, -0.022, -0.048);
    group.add(collar);

    const goldStripe = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.014, 0.082), goldTrimMat);
    goldStripe.position.set(0, -0.012, -0.048);
    group.add(goldStripe);

    // 左右ツインの斜め後方サブバーニア（ラン・ジャンプ時に後ろ斜め下へ噴射）
    const sideFlames = [];
    const sideOuterMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sideInnerMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (const side of [-1, 1]) {
      const pod = new THREE.Group();
      pod.position.set(side * 0.056, -0.028, -0.072);
      pod.rotation.x = 0.58; // 斜め後方下向き
      pod.rotation.z = side * 0.14;

      const thrusterBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.032, 0.078, 10),
        armorMat
      );
      pod.add(thrusterBody);

      const thrusterRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.03, 0.005, 6, 12),
        goldTrimMat
      );
      thrusterRing.rotation.x = Math.PI / 2;
      thrusterRing.position.y = -0.035;
      pod.add(thrusterRing);

      // サイドバーニア噴射炎ピボット
      const sFlamePivot = new THREE.Group();
      sFlamePivot.position.y = -0.038;

      const sOuter = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.28, 10), sideOuterMat);
      sOuter.rotation.x = Math.PI;
      sOuter.position.y = -0.14;
      sFlamePivot.add(sOuter);

      const sInner = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.17, 8), sideInnerMat);
      sInner.rotation.x = Math.PI;
      sInner.position.y = -0.085;
      sFlamePivot.add(sInner);

      pod.add(sFlamePivot);
      group.add(pod);
      sideFlames.push(sFlamePivot);
    }

    // ----------------------------------------------------------------------
    // 2. 靴底の大型メインバーニア（極太3重炎＋ショックダイヤモンド＋3連リング）
    // ----------------------------------------------------------------------
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 0.026, 14), armorMat);
    nozzle.position.set(0, -0.084, 0.046);
    group.add(nozzle);

    const nozzleTrim = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.007, 6, 16), goldTrimMat);
    nozzleTrim.rotation.x = Math.PI / 2;
    nozzleTrim.position.set(0, -0.094, 0.046);
    group.add(nozzleTrim);

    const coreDisc = new THREE.Mesh(new THREE.CircleGeometry(0.046, 14), ventGlowMat);
    coreDisc.rotation.x = Math.PI / 2;
    coreDisc.position.set(0, -0.097, 0.046);
    group.add(coreDisc);

    // 地上でも強烈に映える2重発光ハロー（外オレンジ＋内ゴールド白）
    const washMat = new THREE.MeshBasicMaterial({
      color: 0xea580c,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const washDisc = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), washMat);
    washDisc.rotation.x = -Math.PI / 2;
    washDisc.position.set(0, -0.074, 0.052);
    washDisc.scale.set(1.0, 1.55, 1);
    group.add(washDisc);

    const washInnerMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const washInnerDisc = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), washInnerMat);
    washInnerDisc.rotation.x = -Math.PI / 2;
    washInnerDisc.position.set(0, -0.071, 0.052);
    group.add(washInnerDisc);

    // 極太3重噴射炎ピボット（靴底 y = -0.09 を起点に伸縮）
    const flamePivot = new THREE.Group();
    flamePivot.position.set(0, -0.09, 0.046);

    const wideMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0.54,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wideFlame = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.56, 12), wideMat);
    wideFlame.rotation.x = Math.PI;
    wideFlame.position.y = -0.28;
    flamePivot.add(wideFlame);

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.44, 12), outerMat);
    outerFlame.rotation.x = Math.PI;
    outerFlame.position.y = -0.22;
    flamePivot.add(outerFlame);

    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 10), innerMat);
    innerFlame.rotation.x = Math.PI;
    innerFlame.position.y = -0.14;
    flamePivot.add(innerFlame);

    // 噴射軸のショックダイヤモンド2個
    const diamonds = [];
    const diamondMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (let d = 0; d < 2; d++) {
      const dm = new THREE.Mesh(new THREE.OctahedronGeometry(0.036 - d * 0.008, 0), diamondMat);
      dm.position.y = -0.11 - d * 0.13;
      flamePivot.add(dm);
      diamonds.push(dm);
    }

    group.add(flamePivot);

    // 下方へ流れる太めの衝撃リング3枚
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xfde047 : 0xf97316,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.048, 0.078, 18), mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(0, -0.096, 0.046);
      group.add(mesh);
      rings.push({ mesh, mat });
    }

    return {
      group,
      flamePivot,
      sideFlames,
      diamonds,
      washDisc,
      washMat,
      washInnerDisc,
      wideMat,
      outerMat,
      innerMat,
      rings,
    };
  }

  _computePose(state, progress) {
    switch (state) {
      case ANIM_STATES.RUN:
        return this._computeRunPose(progress * Math.PI * 2);
      case ANIM_STATES.RECEIVE:
        return this._computeReceivePose(progress);
      case ANIM_STATES.TOSS:
        return this._computeTossPose(progress);
      case ANIM_STATES.SERVE_THROW:
        return this._computeServeThrowPose(progress);
      case ANIM_STATES.TAP:
        return this._computeTapPose(progress);
      case ANIM_STATES.SCISSORS:
        return this._computeScissorsPose(progress);
      case ANIM_STATES.ROLLING:
        return this._computeRollingPose(progress);
      case ANIM_STATES.BLOCK:
        return this._computeBlockPose(progress);
      case ANIM_STATES.SERVE:
        return this._computeServePose(progress);
      case 'SERVE_RECEIVE_CROUCH':
        return this._computeServeReceiveCrouchPose(progress * Math.PI * 2);
      case ANIM_STATES.IDLE:
      default:
        return this._computeIdlePose(progress * Math.PI * 2);
    }
  }

  _computeIdlePose(t) {
    const breath = Math.sin(t);
    const sway = Math.sin(t * 0.5);

    const kneeFlex = 0.26 + breath * 0.025;
    const hipFlex = -kneeFlex * 0.52;
    const ankleComp = -kneeFlex * 0.48;

    return {
      hipsPos: [sway * 0.008, 0.892 - breath * 0.008, 0],
      hipsRot: [0, sway * 0.03, 0],
      spineRot: [0.11 + breath * 0.015, 0, 0],
      chestRot: [0.02 + breath * 0.02, -sway * 0.03, 0],
      neckRot: [-0.08, 0, 0],
      headRot: [-0.03, 0, 0],

      shoulderL: [-0.18 + breath * 0.025, 0.08, 0.16 + breath * 0.02],
      elbowL: [-0.62 - breath * 0.03, 0, 0],
      shoulderR: [-0.18 + breath * 0.025, -0.08, -0.16 - breath * 0.02],
      elbowR: [-0.62 - breath * 0.03, 0, 0],

      hipL: [hipFlex, 0.06, 0.05],
      kneeL: [kneeFlex, 0, 0],
      ankleL: [ankleComp, 0, -0.04],

      hipR: [hipFlex, -0.06, -0.05],
      kneeR: [kneeFlex, 0, 0],
      ankleR: [ankleComp, 0, 0.04],
    };
  }

  _computeServeReceiveCrouchPose(t) {
    const breath = Math.sin(t);
    const sway = Math.sin(t * 0.5);

    const hipsPitch = 0.16;
    const hipX = -1.36;
    const hipY = 0.25; // つま先・膝の外向き角度（大きいほどガニ股になる）
    const hipZ = 0.57; // 足の開き幅（hipY に合わせてすねが内股にならないよう外へ開く）
    const kneeX = 1.34;
    const ankleX = -0.21; // 靴底を床と水平に保つ

    return {
      // 腰を深く落とし、わずかに後ろへ引いて四股バランスを取る
      hipsPos: [sway * 0.006, 0.655 - breath * 0.01, -0.14],
      hipsRot: [hipsPitch, sway * 0.02, 0],
      // 上体を前傾させ、顔は正面（相手サーバー）へ真っすぐ向ける
      spineRot: [0.46 + breath * 0.018, 0, 0],
      chestRot: [0.18 + breath * 0.015, -sway * 0.02, 0],
      neckRot: [-0.42 - breath * 0.012, 0, 0],
      headRot: [-0.36, 0, 0],

      // 開いた両膝の上へ両手を添え、肘を軽く外へ張る
      shoulderL: [-0.74 + breath * 0.015, -0.08, 0.36],
      elbowL: [-0.36 - breath * 0.02, 0, -0.24],
      shoulderR: [-0.74 + breath * 0.015, 0.08, -0.36],
      elbowR: [-0.36 - breath * 0.02, 0, 0.24],

      // 両脚を外向きに開いた低い四股スタンス
      hipL: [hipX, hipY, hipZ],
      kneeL: [kneeX, 0, 0],
      ankleL: [ankleX, 0, 0],

      hipR: [hipX, -hipY, -hipZ],
      kneeR: [kneeX, 0, 0],
      ankleR: [ankleX, 0, 0],
    };
  }

  _computeRunPose(t) {
    const pL = t;
    const pR = t + Math.PI;

    const legAngles = (p) => {
      const s = Math.sin(p);
      const hipX = -0.7 * s - 0.12;
      const swingFold = Math.max(0, Math.cos(p - 0.18));
      const kneeX = 0.22 + 0.42 * (0.5 + 0.5 * Math.cos(p - 0.25)) + 0.72 * swingFold * swingFold;
      const ankleX = -0.28 * s - 0.1 * Math.cos(p);
      return { hipX, kneeX, ankleX };
    };

    const L = legAngles(pL);
    const R = legAngles(pR);
    const armSwingL = Math.sin(pR);
    const armSwingR = Math.sin(pL);
    const bounce = Math.cos(2 * t);
    const strideSin = Math.sin(t);

    return {
      hipsPos: [strideSin * 0.022, 0.865 - 0.052 * bounce, 0],
      hipsRot: [0, -0.14 * strideSin, 0.055 * strideSin],
      spineRot: [0.22 + 0.028 * bounce, 0, -0.03 * strideSin],
      chestRot: [0.04, 0.26 * strideSin, -0.025 * strideSin],
      neckRot: [-0.15, -0.08 * strideSin, 0],
      headRot: [-0.06, -0.06 * strideSin, 0],

      shoulderL: [-0.76 * armSwingL + 0.08, -0.14 * Math.max(0, armSwingL), 0.14 - 0.04 * armSwingL],
      elbowL: [-1.42 - 0.26 * armSwingL, 0, 0],
      shoulderR: [-0.76 * armSwingR + 0.08, 0.14 * Math.max(0, armSwingR), -0.14 + 0.04 * armSwingR],
      elbowR: [-1.42 - 0.26 * armSwingR, 0, 0],

      hipL: [L.hipX, 0.02, 0.025],
      kneeL: [L.kneeX, 0, 0],
      ankleL: [L.ankleX, 0, 0],

      hipR: [R.hipX, -0.02, -0.025],
      kneeR: [R.kneeX, 0, 0],
      ankleR: [R.ankleX, 0, 0],
    };
  }

  // レシーブ：従来のトスモーションをそのまま適用
  _computeReceivePose(p) {
    const dip = AthleteModelAdapter._bell(p, 0.0, 0.16, 0.34);
    const scoop = AthleteModelAdapter._bell(p, 0.14, 0.4, 0.94);
    const follow = AthleteModelAdapter._bell(p, 0.34, 0.56, 0.95);

    return {
      hipsPos: [0.04 * scoop, 0.87 - 0.11 * dip + 0.13 * scoop, 0.04 * scoop],
      hipsRot: [-0.12 * scoop, -0.18 * scoop, -0.1 * scoop],
      spineRot: [0.14 - 0.26 * scoop, 0.1 * scoop, -0.08 * scoop],
      chestRot: [-0.04 - 0.14 * scoop, 0.12 * scoop, -0.06 * scoop],
      neckRot: [-0.16 - 0.24 * scoop - 0.12 * follow, 0, 0],
      headRot: [-0.1 - 0.24 * scoop - 0.14 * follow, 0, 0],

      shoulderL: [-0.3 - 0.36 * scoop, 0.16, 0.24 + 0.55 * scoop],
      elbowL: [-0.75 - 0.25 * scoop, 0, 0],
      shoulderR: [-0.28 + 0.22 * scoop, -0.14, -0.24 - 0.52 * scoop],
      elbowR: [-0.72 - 0.22 * scoop, 0, 0],

      hipL: [-0.28 - 0.35 * dip + 0.18 * scoop, 0.08, 0.06],
      kneeL: [0.42 + 0.52 * dip - 0.3 * scoop, 0, 0],
      ankleL: [-0.18 - 0.18 * dip + 0.24 * scoop, 0, -0.04],

      hipR: [0.16 * dip - 1.48 * scoop, -0.56 * scoop, -0.24 * scoop],
      kneeR: [0.35 + 0.55 * dip + 0.36 * scoop, 0, 0],
      ankleR: [-0.1 + 0.42 * scoop, 0.12 * scoop, -0.26 * scoop],
    };
  }

  // トス：脚の側面（インサイド）を上に向けて、自分の正面（お腹〜胸あたり）まで掬い上げる
  _computeTossPose(p) {
    const dip = AthleteModelAdapter._bell(p, 0.0, 0.16, 0.34);
    const lift = AthleteModelAdapter._bell(p, 0.14, 0.44, 0.92);
    const hold = AthleteModelAdapter._bell(p, 0.34, 0.56, 0.96);

    return {
      // 軸足で軽く伸び上がりつつ、骨盤を少し後ろへ傾けて脚を高く上げやすくする
      hipsPos: [0.06 * lift, 0.87 - 0.09 * dip + 0.09 * lift, 0.02 * lift],
      hipsRot: [-0.14 * lift, -0.18 * lift, -0.14 * lift],
      spineRot: [0.14 * dip - 0.16 * lift, 0.12 * lift, -0.1 * lift],
      chestRot: [0.05 * dip - 0.1 * lift, 0.14 * lift, -0.06 * lift],
      neckRot: [-0.08 - 0.24 * lift - 0.1 * hold, -0.06 * lift, 0],
      headRot: [-0.06 - 0.22 * lift - 0.12 * hold, -0.05 * lift, 0],

      // 両腕は外へ広げて片足立ちのバランスを取る
      shoulderL: [-0.2 - 0.22 * lift, 0.14, 0.24 + 0.68 * lift],
      elbowL: [-0.55 - 0.2 * lift, 0, 0],
      shoulderR: [-0.2 + 0.18 * lift, -0.14, -0.24 - 0.58 * lift],
      elbowR: [-0.52 - 0.18 * lift, 0, 0],

      // 左軸足
      hipL: [-0.26 - 0.28 * dip + 0.16 * lift, 0.08, 0.06],
      kneeL: [0.38 + 0.44 * dip - 0.26 * lift, 0, 0],
      ankleL: [-0.14 - 0.14 * dip + 0.18 * lift, 0, -0.04],

      // 右脚：高く引き上げ(-1.64)＋強く外旋(-1.32)＋膝を深く畳む(+1.32)ことで、
      // インサイドの面が上を向いたまま自分の正面（お腹〜胸あたり）まで来る
      hipR: [-0.14 * dip - 1.64 * lift, -1.32 * lift, -0.18 * lift],
      kneeR: [0.3 + 0.32 * dip + 1.32 * lift, 0, 0],
      ankleR: [-0.08 + 0.06 * lift, 0.28 * lift, -0.58 * lift],
    };
  }

  // サーブトス（投げ）：少し前かがみ＋やや上目線から、腕を振り上げながら上体を起こす
  _computeServeThrowPose(p) {
    const crouch = AthleteModelAdapter._bell(p, 0.0, 0.22, 0.48);
    const swing = AthleteModelAdapter._bell(p, 0.2, 0.52, 0.96);

    return {
      hipsPos: [0, 0.89 - 0.1 * crouch + 0.05 * swing, 0.04 * swing],
      hipsRot: [0.08 * crouch - 0.06 * swing, -0.08 * swing, 0],
      // 前かがみ(crouch) → 振り上げに合わせて上体を起こす(swing)
      spineRot: [0.38 * crouch - 0.14 * swing, 0.08 * swing, 0],
      chestRot: [0.22 * crouch - 0.1 * swing, 0.1 * swing, 0],
      // 前かがみの段階からやや上を見る（テコン・打点方向を見る）
      neckRot: [-0.28 * crouch - 0.22 * swing, 0, 0],
      headRot: [-0.24 * crouch - 0.18 * swing, 0, 0],

      // 左腕：軽く添えてバランス
      shoulderL: [0.16 * crouch - 0.58 * swing, 0.1, 0.18 + 0.16 * swing],
      elbowL: [-0.52 - 0.22 * swing, 0, 0],
      // 右腕（投げ手）：下から前方斜め上へ大きく振り上げる
      shoulderR: [0.34 * crouch - 1.68 * swing, -0.08, -0.14 - 0.1 * swing],
      elbowR: [-0.45 * crouch - 0.28 * swing, 0, 0],

      // 両脚：軽く膝を曲げて溜め → 振り上げと同時に伸びる
      hipL: [-0.24 - 0.34 * crouch + 0.16 * swing, 0.06, 0.05],
      kneeL: [0.34 + 0.48 * crouch - 0.26 * swing, 0, 0],
      ankleL: [-0.14 - 0.16 * crouch + 0.12 * swing, 0, -0.04],

      hipR: [-0.24 - 0.34 * crouch + 0.14 * swing, -0.06, -0.05],
      kneeR: [0.34 + 0.48 * crouch - 0.24 * swing, 0, 0],
      ankleR: [-0.14 - 0.16 * crouch + 0.12 * swing, 0, 0.04],
    };
  }

  _computeTapPose(p) {
    const crouch = AthleteModelAdapter._bell(p, 0.0, 0.08, 0.2);
    const jumpArc = Math.sin(THREE.MathUtils.clamp((p - 0.08) / 0.68, 0, 1) * Math.PI);
    const push = AthleteModelAdapter._bell(p, 0.12, 0.32, 0.72);
    const land = AthleteModelAdapter._bell(p, 0.72, 0.84, 1.0);

    return {
      hipsPos: [0.03 * push, 0.88 - 0.12 * crouch + 0.52 * jumpArc - 0.08 * land, 0.12 * push],
      hipsRot: [-0.28 * push, -0.22 * push, -0.12 * push],
      spineRot: [0.18 * crouch - 0.26 * push + 0.12 * land, 0.12 * push, -0.08 * push],
      chestRot: [0.06 - 0.18 * push, 0.16 * push, -0.06 * push],
      neckRot: [0.12 * push, -0.1 * push, 0],
      headRot: [0.08 * push, -0.06 * push, 0],

      shoulderL: [-0.35 - 0.85 * jumpArc, 0.14, 0.24 + 0.55 * push],
      elbowL: [-0.85 - 0.25 * jumpArc, 0, 0],
      shoulderR: [-0.35 + 0.55 * push, -0.14, -0.24 - 0.62 * push],
      elbowR: [-0.7 - 0.2 * jumpArc, 0, 0],

      hipL: [-0.32 * crouch - 0.42 * jumpArc - 0.25 * land, 0.06, 0.06],
      kneeL: [0.55 * crouch + 1.15 * jumpArc + 0.48 * land, 0, 0],
      ankleL: [0.35 * jumpArc - 0.22 * land, 0, 0],

      hipR: [-0.25 * crouch - 1.92 * push - 0.22 * land, -0.18 * push, -0.14 * push],
      kneeR: [0.42 * crouch + 0.12 * push + 0.42 * land, 0, 0],
      ankleR: [0.68 * push - 0.18 * land, 0, -0.1 * push],
    };
  }

  /* ------------------------------------------------------------------------
   * Scissors（ネット背向け踏み切り → 背中右向き寝かせ蹴り →
   *           右半身下＆背中手前向きで落下 → 頭が右向きの両手両足倒れ込み着地）
   * ------------------------------------------------------------------------ */
  _computeScissorsPose(p) {
    const crouch = AthleteModelAdapter._bell(p, 0.0, 0.08, 0.16);
    const airPhase = THREE.MathUtils.clamp((p - 0.11) / 0.66, 0, 1);
    const jumpArc = Math.sin(airPhase * Math.PI);

    const leadLift = AthleteModelAdapter._bell(p, 0.12, 0.24, 0.37);
    const strike = AthleteModelAdapter._bell(p, 0.26, 0.38, 0.52);
    // インパクトの瞬間に右脚を外旋させ、足の裏をこちら（カメラ側）へ向ける
    const impactTurnOut = AthleteModelAdapter._bell(p, 0.29, 0.38, 0.52);
    const recline = AthleteModelAdapter._bell(p, 0.13, 0.37, 0.56);
    const fallBrace = AthleteModelAdapter._bell(p, 0.46, 0.72, 0.92);
    const groundCollapse = AthleteModelAdapter._bell(p, 0.68, 0.83, 0.99);

    let hipsYaw = 0;
    let hipsPitch = 0;
    let hipsRoll = 0;

    if (p < 0.14) {
      // ネットに背中を向けて踏み込む
      const t = p / 0.14;
      const e = t * t * (3 - 2 * t);
      hipsYaw = Math.PI * e;
      hipsPitch = 0.12 * e;
    } else if (p < 0.42) {
      // 背中が右側を向く仰向け寝かせ蹴り（頭は右側）
      const t = (p - 0.14) / 0.28;
      const e = t * t * (3 - 2 * t);
      hipsYaw = THREE.MathUtils.lerp(Math.PI, Math.PI * 0.5, e);
      hipsPitch = THREE.MathUtils.lerp(0.12, -1.36, e);
      hipsRoll = 0;
    } else if (p < 0.62) {
      // 打撃後の落下前半（区間を広げてゆっくり反転：右半身下・背中手前向き）
      const t = (p - 0.42) / 0.2;
      const e = t * t * (3 - 2 * t);
      hipsYaw = THREE.MathUtils.lerp(Math.PI * 0.5, 0, e);
      hipsPitch = THREE.MathUtils.lerp(-1.36, 0, e);
      hipsRoll = THREE.MathUtils.lerp(0, Math.PI * 0.5, e);
    } else if (p < 0.82) {
      // 打撃後の落下後半〜着地（ゆっくり両手両足接地へ）
      const t = (p - 0.62) / 0.2;
      const e = t * t * (3 - 2 * t);
      hipsYaw = THREE.MathUtils.lerp(0, -1.22, e);
      hipsPitch = THREE.MathUtils.lerp(0, 1.24, e);
      hipsRoll = THREE.MathUtils.lerp(Math.PI * 0.5, 0.34, e);
    } else if (p < 0.9) {
      // 倒れ込みホールド（頭＝右側）
      hipsYaw = -1.22;
      hipsPitch = 1.24;
      hipsRoll = 0.34;
    } else {
      // 床を押して起き上がり
      const t = (p - 0.9) / 0.1;
      const e = t * t * (3 - 2 * t);
      hipsYaw = THREE.MathUtils.lerp(-1.22, 0, e);
      hipsPitch = THREE.MathUtils.lerp(1.24, 0, e);
      hipsRoll = THREE.MathUtils.lerp(0.34, 0, e);
    }

    const hipsY = 0.89 - 0.2 * crouch + 1.12 * jumpArc - 0.45 * groundCollapse;
    const braceHands = Math.max(fallBrace, groundCollapse);

    return {
      hipsPos: [
        -0.14 * groundCollapse,
        Math.max(0.42, hipsY),
        0.08 * recline,
      ],
      hipsRot: [hipsPitch, hipsYaw, hipsRoll],
      spineRot: [
        0.26 * crouch + 0.24 * recline + 0.2 * groundCollapse,
        0.22 * strike,
        -0.14 * braceHands,
      ],
      chestRot: [
        0.18 * recline + 0.14 * groundCollapse,
        0.32 * strike - 0.18 * leadLift,
        -0.1 * braceHands,
      ],
      neckRot: [0.28 * recline - 0.34 * braceHands, -0.16 * strike, 0],
      headRot: [0.2 * recline - 0.26 * braceHands, -0.1 * strike, 0],

      shoulderL: [
        -0.72 * leadLift + 0.45 * strike - 1.48 * braceHands,
        0.16,
        0.4 + 0.68 * recline - 0.2 * braceHands,
      ],
      elbowL: [-0.6 - 0.26 * strike - 0.24 * groundCollapse, 0, 0],
      shoulderR: [
        -0.62 * leadLift + 0.55 * strike - 1.56 * braceHands,
        -0.16,
        -0.4 - 0.68 * recline + 0.18 * braceHands,
      ],
      elbowR: [-0.58 - 0.24 * leadLift - 0.34 * groundCollapse, 0, 0],

      hipL: [
        -0.36 * crouch - 1.54 * leadLift + 0.52 * strike - 1.16 * braceHands,
        0.08,
        0.16 * recline + 0.22 * braceHands,
      ],
      kneeL: [
        0.72 * crouch + 0.32 * leadLift + 0.46 * strike + 1.38 * braceHands,
        0,
        0,
      ],
      ankleL: [0.3 * recline + 0.24 * braceHands, 0, 0],

      // 右蹴り足：インパクトの瞬間に大きく外旋（hipR.y ≒ -1.30）して足の裏をこちら側へ向ける
      hipR: [
        -0.32 * crouch + 0.28 * leadLift - 1.72 * strike - 1.28 * braceHands,
        -0.18 * strike - 1.12 * impactTurnOut,
        -0.16 * strike - 0.26 * braceHands,
      ],
      kneeR: [
        0.64 * crouch + 0.9 * leadLift + 0.06 * strike + 1.48 * braceHands,
        0,
        0,
      ],
      ankleR: [
        0.54 * strike + 0.56 * impactTurnOut + 0.24 * braceHands,
        0,
        -0.14 * strike,
      ],
    };
  }

  /* ------------------------------------------------------------------------
   * Rolling（ネット背向け踏み切り → お腹ネット向き＆横90°縦足蹴り →
   *          頭が左側を向いたままくるっとお腹下向きになり、右足と両手で倒れ込み着地）
   * ------------------------------------------------------------------------ */
  _computeRollingPose(p) {
    const crouch = AthleteModelAdapter._bell(p, 0.0, 0.08, 0.15);
    const airPhase = THREE.MathUtils.clamp((p - 0.11) / 0.55, 0, 1);
    const jumpArc = Math.sin(airPhase * Math.PI);

    const cock = AthleteModelAdapter._bell(p, 0.13, 0.25, 0.36);
    const sideStrike = AthleteModelAdapter._bell(p, 0.24, 0.4, 0.54);
    const proneRoll = AthleteModelAdapter._bell(p, 0.46, 0.68, 0.88);
    const groundCollapse = AthleteModelAdapter._bell(p, 0.61, 0.76, 0.98);

    // 1. 体の向き（Y軸）：
    //    ネット背向け(+π) → 自陣側を通って一回転しお腹ネット向き(+2π)
    //    → 頭が左側のままうつ伏せ着地(+2.5π) → 起き上がり(+2π)
    let hipsYaw = 0;
    let hipsPitch = 0;
    let hipsRoll = 0;

    if (p < 0.14) {
      // ネットへ背中を向けて踏み込む
      const t = p / 0.14;
      const e = t * t * (3 - 2 * t);
      hipsYaw = Math.PI * e;
      hipsPitch = 0.1 * e;
    } else if (p < 0.42) {
      // +π → +1.5π（右足が自陣コート側を通過）→ +2π（お腹ネット向き・横90°縦足蹴り）
      const t = (p - 0.14) / 0.28;
      const e = t * t * (3 - 2 * t);
      hipsYaw = THREE.MathUtils.lerp(Math.PI, Math.PI * 2, e);
      hipsPitch = -0.1 * cock - 0.06 * sideStrike;
      hipsRoll = -Math.PI * 0.52 * e;
    } else if (p < 0.66) {
      // 頭は左側(+X)を向いたまま、横90°からくるっとお腹真下（うつ伏せ）へロール
      const t = (p - 0.42) / 0.24;
      const e = t * t * (3 - 2 * t);
      hipsYaw = THREE.MathUtils.lerp(Math.PI * 2, Math.PI * 2.5, e);
      hipsPitch = THREE.MathUtils.lerp(-0.06, 1.38, e);
      hipsRoll = THREE.MathUtils.lerp(-Math.PI * 0.52, 0, e);
    } else if (p < 0.86) {
      // 頭＝左側のまま、右足と両手で倒れ込み着地ホールド
      hipsYaw = Math.PI * 2.5;
      hipsPitch = 1.38;
      hipsRoll = 0;
    } else {
      // 起き上がってネット正面へ戻す
      const t = (p - 0.86) / 0.14;
      const e = t * t * (3 - 2 * t);
      hipsYaw = THREE.MathUtils.lerp(Math.PI * 2.5, Math.PI * 2, e);
      hipsPitch = THREE.MathUtils.lerp(1.38, 0, e);
      hipsRoll = 0;
    }

    const hipsY = 0.89 - 0.21 * crouch + 1.11 * jumpArc - 0.44 * groundCollapse;
    const landHold = Math.max(proneRoll, groundCollapse);

    return {
      hipsPos: [
        0.08 * sideStrike + 0.14 * groundCollapse,
        Math.max(0.43, hipsY),
        0.08 * sideStrike,
      ],
      hipsRot: [hipsPitch, hipsYaw, hipsRoll],
      spineRot: [
        0.28 * crouch + 0.18 * cock - 0.14 * sideStrike + 0.18 * groundCollapse,
        -0.16 * sideStrike,
        0.22 * sideStrike,
      ],
      chestRot: [
        0.14 * cock - 0.12 * sideStrike + 0.12 * groundCollapse,
        -0.18 * sideStrike,
        0.16 * sideStrike,
      ],
      neckRot: [-0.14 * sideStrike - 0.42 * landHold, 0, 0.18 * sideStrike],
      headRot: [-0.1 * sideStrike - 0.34 * landHold, 0, 0.12 * sideStrike],

      shoulderL: [
        -0.55 * cock - 1.52 * landHold,
        0.16,
        0.35 + 0.92 * sideStrike - 0.2 * landHold,
      ],
      elbowL: [-0.55 - 0.35 * cock - 0.28 * groundCollapse, 0, 0],
      shoulderR: [
        -0.45 * cock - 1.52 * landHold,
        -0.16,
        -0.35 - 0.92 * sideStrike + 0.2 * landHold,
      ],
      elbowR: [-0.55 - 0.35 * cock - 0.28 * groundCollapse, 0, 0],

      // 左脚：空中は畳み、着地時は後ろへ流して「右足＋両手」3点着地にする
      hipL: [
        -0.42 * crouch - 0.95 * cock - 0.38 * sideStrike + 0.28 * landHold,
        0.08,
        0.18 * sideStrike + 0.12 * landHold,
      ],
      kneeL: [
        0.82 * crouch + 1.25 * cock + 0.96 * sideStrike + 0.42 * landHold,
        0,
        0,
      ],
      ankleL: [0.35 * sideStrike + 0.32 * landHold, 0, 0],

      // 右脚：横90°で縦に真上へ突き上げ蹴り → 着地時は右足を胸下へ引き込んで接地
      hipR: [
        -0.38 * crouch + 0.34 * cock - 0.42 * sideStrike - 1.38 * landHold,
        0.14 * sideStrike,
        -0.18 * cock - 1.52 * sideStrike - 0.14 * landHold,
      ],
      kneeR: [
        0.78 * crouch + 1.08 * cock + 0.05 * sideStrike + 1.52 * landHold,
        0,
        0,
      ],
      ankleR: [0.58 * sideStrike + 0.26 * landHold, 0, -0.18 * sideStrike],
    };
  }

  /* ------------------------------------------------------------------------
   * Serve（体を左へ90°倒し、左足は地面へ固定したまま、右脚を横開脚で高く振り上げ
   *        右足の甲を相手コート(+Z)へ向けて振り抜くホースサーブ）
   * - 0.00..0.30: 左足接地のまま体を左へ90°倒し、右脚を真上へ横開脚で引き上げ（溜め）
   * - 0.30..0.52: 右足の甲を相手コートへ向けたまま前方へシャープに振り抜く（p ≒ 0.35 打点）
   * - 0.52..1.00: 体を起こして自然な構えへ戻す
   * ------------------------------------------------------------------------ */
  _computeServePose(p) {
    // 体幹を左90°へ倒すカーブ（打点〜振り抜き中しっかりキープ）
    let tiltFactor = 0;
    if (p < 0.28) {
      const t = p / 0.28;
      tiltFactor = t * t * (3 - 2 * t);
    } else if (p < 0.58) {
      tiltFactor = 1;
    } else {
      const t = (p - 0.58) / 0.42;
      tiltFactor = 1 - t * t * (3 - 2 * t);
    }

    // 骨盤は -1.40 rad (-80°)、背骨でさらに -0.17 rad (-10°) 倒して上体ちょうど左90°
    const leanZ = 1.4 * tiltFactor;
    const hipsRoll = -leanZ;

    // 右脚の横開脚角度（hipR.z: -1.74 で真上180°横開脚）と前方スイング（hipR.y: 後ろ溜め→相手コート振り抜き）
    let rightSplitZ = 0;
    let rightSwingY = 0;
    let rightKneeX = 0.22 * (1 - tiltFactor);

    if (p < 0.28) {
      const t = p / 0.28;
      const e = t * t * (3 - 2 * t);
      rightSplitZ = -1.74 * e;
      rightSwingY = -0.38 * e; // 相手コートと逆側へ軽く溜める
      rightKneeX = 0.22 * (1 - e) + 0.32 * Math.sin(t * Math.PI);
    } else if (p < 0.52) {
      const t = (p - 0.28) / 0.24;
      const snap = 1 - Math.pow(1 - t, 2.2);
      // 横開脚を保ったまま右足の甲で相手コート方向(+Z)へ一気に振り抜く
      rightSplitZ = THREE.MathUtils.lerp(-1.74, -1.28, snap);
      rightSwingY = THREE.MathUtils.lerp(-0.38, 0.56, snap);
      rightKneeX = 0.05;
    } else {
      const t = THREE.MathUtils.clamp((p - 0.52) / 0.48, 0, 1);
      const e = t * t * (3 - 2 * t);
      rightSplitZ = THREE.MathUtils.lerp(-1.28, 0, e);
      rightSwingY = THREE.MathUtils.lerp(0.56, 0, e);
      rightKneeX = THREE.MathUtils.lerp(0.05, 0.22, e);
    }

    // 左軸足裏を床 y = 0 の一点へ完全固定するための腰座標補正
    const hipHalfW = this._hipHalfW;
    const leftKneeBend = 0.08 * tiltFactor;
    const hipsPosX = hipHalfW * (1 - Math.cos(leanZ));
    const hipsPosY = 0.902 + hipHalfW * Math.sin(leanZ) - 0.015 * leftKneeBend;

    return {
      hipsPos: [hipsPosX, hipsPosY, 0.03 * tiltFactor],
      hipsRot: [0, 0, hipsRoll],
      // 上体をさらに -0.17 rad 傾けて完全な左90°水平フォームに
      spineRot: [0.06 * tiltFactor, 0, -0.17 * tiltFactor],
      chestRot: [0.04 * tiltFactor, 0, -0.08 * tiltFactor],
      // 顔はボールと相手コートを正面で見据える
      neckRot: [-0.05 * tiltFactor, 0, 0.42 * tiltFactor],
      headRot: [-0.04 * tiltFactor, 0, 0.32 * tiltFactor],

      // 左腕：下（床方向）へ伸ばして左90°傾きのカウンターバランス
      shoulderL: [-0.22 * tiltFactor, 0, 0.24 + 0.42 * tiltFactor],
      elbowL: [-0.35 - 0.25 * tiltFactor, 0, 0],
      // 右腕：上・外へ広げて横開脚のバランスを取る
      shoulderR: [-0.35 * tiltFactor, 0, -0.24 - 1.15 * tiltFactor],
      elbowR: [-0.45 - 0.2 * tiltFactor, 0, 0],

      // 左軸足：骨盤の左傾き(+leanZ)を完全に打ち消して真下へ垂直接地！
      hipL: [-leftKneeBend * 0.5, 0, leanZ],
      kneeL: [leftKneeBend, 0, 0],
      ankleL: [-leftKneeBend * 0.5, 0, 0],

      // 右蹴り足：横開脚(-1.74)＋つま先を伸ばして(ankleR.x = +0.86)足の甲を相手コート正面(+Z)へ向ける！
      hipR: [0, rightSwingY, rightSplitZ],
      kneeR: [rightKneeX, 0, 0],
      ankleR: [0.86 * tiltFactor, 0, 0],
    };
  }

  /* ------------------------------------------------------------------------
   * Block（背面〜半身ハイブロック・空中は両足の裏が下向き →
   *        左足1本で着地した直後に右足を下ろし、低い体勢で立て直す硬直）
   * - 0.00..0.11: 踏み切りしゃがみ＆背面ターン
   * - 0.11..0.51: 空中ハイブロック（右脚高挙上・両足の靴底が下向き）
   * - 0.51..0.70: 左足1本で接地し、衝撃を吸収しながら右脚を床へ下ろす
   * - 0.70..0.90: 両足着地後の低いリカバリー姿勢（速攻封じ硬直）
   * - 0.90..1.00: 正面の構えへ起き上がり
   * ------------------------------------------------------------------------ */
  /* ------------------------------------------------------------------------
   * Block（背面〜半身ハイブロック・空中は両足の裏が下向き →
   *        左足1本で着地した直後に右足を下ろし、低い体勢で立て直す硬直）
   * - 0.00..0.11: 踏み切りしゃがみ＆背面ターン
   * - 0.11..0.51: 空中ハイブロック（右脚高挙上・両足の靴底が下向き）
   * - 0.51..0.70: 左足1本で接地し、衝撃を吸収しながら右脚を床へ下ろす
   * - 0.70..0.90: 両足着地後の低いリカバリー姿勢（速攻封じ硬直）
   * - 0.90..1.00: 正面の構えへ起き上がり
   * ------------------------------------------------------------------------ */
  _computeBlockPose(p) {
    const smooth = (t) => {
      const c = THREE.MathUtils.clamp(t, 0, 1);
      return c * c * (3 - 2 * c);
    };

    const crouch = AthleteModelAdapter._bell(p, 0.0, 0.06, 0.13);
    const airPhase = THREE.MathUtils.clamp((p - 0.11) / 0.4, 0, 1);
    const jumpArc = Math.sin(airPhase * Math.PI);

    // ブロック姿勢（上体左傾き＋右脚高挙上）：
    // 左足着地（p = 0.51）の瞬間までキープし、着地直後（p = 0.52..0.70）で右脚を下ろす
    let rightLegHold = 0;
    if (p < 0.18) {
      rightLegHold = smooth((p - 0.05) / 0.13);
    } else if (p < 0.52) {
      rightLegHold = 1;
    } else if (p < 0.7) {
      rightLegHold = 1 - smooth((p - 0.52) / 0.18);
    }

    // 背面ターン：着地後に右足が降りるタイミング（p = 0.66..0.92）で正面へ戻す
    const targetYaw = Math.PI * 0.88;
    // 背面ターン進行度（0..1）
    let turnRatio = 0;
    if (p < 0.14) {
      turnRatio = smooth(p / 0.14);
    } else if (p < 0.66) {
      turnRatio = 1;
    } else if (p < 0.92) {
      turnRatio = 1 - smooth((p - 0.66) / 0.26);
    }
    const turnYaw = Math.PI * 0.88 * turnRatio;

    // 左脚の着地進行度（p = 0.43..0.51 で真下へ伸ばして左足1本接地）
    const landExtend =
      p < 0.88 ? smooth((p - 0.43) / 0.08) : 1 - smooth((p - 0.88) / 0.12);

    // 着地後の衝撃吸収＆低いリカバリーしゃがみ（硬直中の体勢立て直し）
    let recoverCrouch = 0;
    if (p >= 0.5 && p < 0.64) {
      recoverCrouch = smooth((p - 0.5) / 0.14);
    } else if (p >= 0.64 && p < 0.82) {
      recoverCrouch = 1;
    } else if (p >= 0.82) {
      recoverCrouch = 1 - smooth((p - 0.82) / 0.18);
    }

    // 右脚が降り切って両足接地している度合い（p = 0.56..0.72 で立ち上がり、p = 0.88..1.00 で復帰）
    const rightLanded =
      p < 0.88 ? smooth((p - 0.56) / 0.16) : 1 - smooth((p - 0.88) / 0.12);

    // 骨盤の左傾き（右脚が降りるのに合わせて水平へ戻す）
    const leanZ = 0.62 * rightLegHold;
    const hipsPitch = 0.1 * rightLegHold + 0.08 * recoverCrouch;

    // 左脚：空中は折り畳みつつ靴底を下向きに保ち、着地時は真下へ伸ばして衝撃吸収
    const airLeftHipX = -0.52 * rightLegHold;
    const airLeftHipZ = leanZ; // 骨盤の左傾きを打ち消して左足の裏を真下へ
    const airLeftKneeX = 1.05 * rightLegHold;
    const airLeftAnkleX = -0.62 * rightLegHold;

    const groundKneeBend = 0.36 + 0.54 * recoverCrouch;
    const landLeftHipX = -hipsPitch - groundKneeBend * 0.52;
    const landLeftHipZ = leanZ;
    const landLeftKneeX = groundKneeBend;
    const landLeftAnkleX = -groundKneeBend * 0.48;

    const hipLX =
      -0.36 * crouch + THREE.MathUtils.lerp(airLeftHipX, landLeftHipX, landExtend);
    const hipLZ = THREE.MathUtils.lerp(airLeftHipZ, landLeftHipZ, landExtend);
    const kneeLX =
      0.72 * crouch + THREE.MathUtils.lerp(airLeftKneeX, landLeftKneeX, landExtend);
    const ankleLX = THREE.MathUtils.lerp(airLeftAnkleX, landLeftAnkleX, landExtend);

    // 右脚：空中は高く突き上げて靴底を真下向きに固定 → 着地直後から床へ下ろして両足リカバリーへ
    const landRightHipX = (-hipsPitch - groundKneeBend * 0.52) * rightLanded;
    const landRightKneeX = groundKneeBend * rightLanded;
    const landRightAnkleX = -groundKneeBend * 0.48 * rightLanded;

    // 床 y = 0 にぴったり接地する腰高さ＆横オフセット
    const hipHalfW = 0.102;
    const kneeDrop = 0.825 * (1 - Math.cos(groundKneeBend * 0.5));
    const groundHipY = 0.895 + hipHalfW * Math.sin(leanZ) - kneeDrop;
    const baseHipY = THREE.MathUtils.lerp(0.89, groundHipY, landExtend);
    const hipsY = baseHipY - 0.18 * crouch + 0.88 * jumpArc;
    const hipsX = hipHalfW * (1 - Math.cos(leanZ)) * landExtend;

    const pose = {
      
      hipsPos: [hipsX, hipsY, 0],
      hipsRot: [hipsPitch, turnYaw, -leanZ],

      spineRot: [
        0.22 * crouch + 0.12 * rightLegHold + 0.3 * recoverCrouch,
        0.12 * rightLegHold,
        -0.14 * rightLegHold,
      ],
      chestRot: [
        0.08 * rightLegHold + 0.12 * recoverCrouch,
        0.14 * rightLegHold,
        -0.08 * rightLegHold,
      ],
      neckRot: [-0.08 * rightLegHold - 0.2 * recoverCrouch, -0.2 * rightLegHold, 0.28 * rightLegHold],
      headRot: [-0.06 * rightLegHold - 0.14 * recoverCrouch, -0.2 * rightLegHold, 0.22 * rightLegHold],

      // 両腕：空中はネットタッチ回避、着地リカバリー中は左右に軽く広げてバランスを取る
      shoulderL: [
        -0.22 * crouch - 0.36 * rightLegHold - 0.32 * recoverCrouch,
        0.16 * rightLegHold,
        0.2 + 0.24 * rightLegHold + 0.38 * recoverCrouch,
      ],
      elbowL: [-0.55 - 0.35 * rightLegHold - 0.2 * recoverCrouch, 0, 0],
      shoulderR: [
        -0.22 * crouch - 0.42 * rightLegHold - 0.32 * recoverCrouch,
        -0.2 * rightLegHold,
        -0.2 - 0.18 * rightLegHold - 0.38 * recoverCrouch,
      ],
      elbowR: [-0.55 - 0.72 * rightLegHold - 0.2 * recoverCrouch, 0, 0],

      // 左脚
      hipL: [hipLX, 0.08 * rightLegHold * (1 - landExtend), hipLZ],
      kneeL: [kneeLX, 0, 0],
      ankleL: [ankleLX, 0, 0],

      // 右脚：空中は外旋(-1.48)＋高挙上(-1.58)＋足首調整(+1.48)で靴底が下を向く
      // 右脚：胴をいじらず hipR[1] = 0.58 固定のまま、脛をネットと水平・平行＆靴底を下へ固定
      hipR: [
        -0.34 * crouch * (1 - rightLegHold) - 2.03 * rightLegHold + landRightHipX,
        0.58 * rightLegHold,
        -1.25 * rightLegHold,
      ],
      kneeR: [
        0.68 * crouch * (1 - rightLegHold) + 1.24 * rightLegHold + landRightKneeX,
        0,
        0,
      ],
      ankleR: [landRightAnkleX, 0, 0],
    };
    const worldYaw =
      this.root.rotation.y + (this.root.parent ? this.root.parent.rotation.y : 0);
    const isOpponentSide = Math.cos(worldYaw) > 0; // yaw ≒ 0（相手側）を自動判定

    if (isOpponentSide) {
      const mirrored = AthleteModelAdapter._mirrorPose(pose);
      // 自陣(yaw=PI + 0.88PI = -0.12PI)の左右鏡像になるよう、相手側(yaw=0)は +0.12PI へ滑らかに向ける
      mirrored.hipsRot[1] = Math.PI * 0.12 * turnRatio;
      return mirrored;
    }

    return pose;
  }

  static _mirrorPose(pose) {
    const mRot = (r) => [r[0], -r[1], -r[2]];
    return {
      hipsPos: [-pose.hipsPos[0], pose.hipsPos[1], pose.hipsPos[2]],
      hipsRot: mRot(pose.hipsRot),
      spineRot: mRot(pose.spineRot),
      chestRot: mRot(pose.chestRot),
      neckRot: mRot(pose.neckRot),
      headRot: mRot(pose.headRot),

      shoulderL: mRot(pose.shoulderR),
      elbowL: mRot(pose.elbowR),
      shoulderR: mRot(pose.shoulderL),
      elbowR: mRot(pose.elbowL),

      hipL: mRot(pose.hipR),
      kneeL: mRot(pose.kneeR),
      ankleL: mRot(pose.ankleR),

      hipR: mRot(pose.hipL),
      kneeR: mRot(pose.kneeL),
      ankleR: mRot(pose.ankleL),
    };
  }

  static _bell(p, start, peak, end) {
    if (p <= start || p >= end) return 0;
    if (p <= peak) {
      const t = (p - start) / Math.max(peak - start, 1e-4);
      return t * t * (3 - 2 * t);
    }
    const t = (end - p) / Math.max(end - peak, 1e-4);
    return t * t * (3 - 2 * t);
  }

  static _wrapAngle(rad) {
    let a = (rad + Math.PI) % (Math.PI * 2);
    if (a < 0) a += Math.PI * 2;
    return a - Math.PI;
  }

  _applyPoseImmediate(pose) {
    const b = this.bones;
    b.hips.position.set(pose.hipsPos[0], pose.hipsPos[1], pose.hipsPos[2]);
    b.hips.rotation.set(pose.hipsRot[0], pose.hipsRot[1], pose.hipsRot[2]);
    b.spine.rotation.set(pose.spineRot[0], pose.spineRot[1], pose.spineRot[2]);
    b.chest.rotation.set(pose.chestRot[0], pose.chestRot[1], pose.chestRot[2]);
    b.neck.rotation.set(pose.neckRot[0], pose.neckRot[1], pose.neckRot[2]);
    b.head.rotation.set(pose.headRot[0], pose.headRot[1], pose.headRot[2]);

    b.shoulderL.rotation.set(pose.shoulderL[0], pose.shoulderL[1], pose.shoulderL[2]);
    b.elbowL.rotation.set(pose.elbowL[0], pose.elbowL[1], pose.elbowL[2]);
    b.shoulderR.rotation.set(pose.shoulderR[0], pose.shoulderR[1], pose.shoulderR[2]);
    b.elbowR.rotation.set(pose.elbowR[0], pose.elbowR[1], pose.elbowR[2]);

    b.hipL.rotation.set(pose.hipL[0], pose.hipL[1], pose.hipL[2]);
    b.kneeL.rotation.set(pose.kneeL[0], pose.kneeL[1], pose.kneeL[2]);
    b.ankleL.rotation.set(pose.ankleL[0], pose.ankleL[1], pose.ankleL[2]);

    b.hipR.rotation.set(pose.hipR[0], pose.hipR[1], pose.hipR[2]);
    b.kneeR.rotation.set(pose.kneeR[0], pose.kneeR[1], pose.kneeR[2]);
    b.ankleR.rotation.set(pose.ankleR[0], pose.ankleR[1], pose.ankleR[2]);
  }

  _lerpPose(pose, alpha, directHipsSpin = false) {
    const b = this.bones;
    const lerpVec3 = (obj, arr) => {
      obj.x += (arr[0] - obj.x) * alpha;
      obj.y += (arr[1] - obj.y) * alpha;
      obj.z += (arr[2] - obj.z) * alpha;
    };

    lerpVec3(b.hips.position, pose.hipsPos);
    if (directHipsSpin) {
      b.hips.rotation.set(pose.hipsRot[0], pose.hipsRot[1], pose.hipsRot[2]);
    } else {
      lerpVec3(b.hips.rotation, pose.hipsRot);
    }

    lerpVec3(b.spine.rotation, pose.spineRot);
    lerpVec3(b.chest.rotation, pose.chestRot);
    lerpVec3(b.neck.rotation, pose.neckRot);
    lerpVec3(b.head.rotation, pose.headRot);

    lerpVec3(b.shoulderL.rotation, pose.shoulderL);
    lerpVec3(b.elbowL.rotation, pose.elbowL);
    lerpVec3(b.shoulderR.rotation, pose.shoulderR);
    lerpVec3(b.elbowR.rotation, pose.elbowR);

    lerpVec3(b.hipL.rotation, pose.hipL);
    lerpVec3(b.kneeL.rotation, pose.kneeL);
    lerpVec3(b.ankleL.rotation, pose.ankleL);

    lerpVec3(b.hipR.rotation, pose.hipR);
    lerpVec3(b.kneeR.rotation, pose.kneeR);
    lerpVec3(b.ankleR.rotation, pose.ankleR);
  }
  /* ==========================================================================
   * 13体専用3D造形＆既存アニメーション連動システム
   * ========================================================================== */

  _buildProceduralFacePatch(o, faceFrontZ = 0.084) {
    const tex = getProceduralFaceTexture(
      o.facePreset,
      o.skinColor,
      o.hairColor,
      o.accentColor
    );
    const geo = new THREE.PlaneGeometry(0.122, 0.132);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.02,
      depthWrite: false,
      roughness: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'ProceduralFacePatch';
    mesh.position.set(0, 0.098, faceFrontZ + 0.0016);
    mesh.renderOrder = 1;
    return mesh;
  }

  _buildCharacterHair(head, headSpec, mats, o, makeMesh) {
    const style = o.hairStyle || 'default';
    if (style === 'none') return;

    if (style === 'default' || style === 'short') {
      const hairGeo = this._createSimpleHairGeometry(headSpec, Boolean(o.faceImage));
      head.add(makeMesh(hairGeo, mats.hair));
      return;
    }

    // ベース頭頂ヘア（ポニーテール・ロング・ボブ・ワイルド共通の美しいベース）
    if (style === 'ponytail' || style === 'long' || style === 'bob' || style === 'wild') {
      const baseGeo = this._createSimpleHairGeometry(headSpec, true);
      head.add(makeMesh(baseGeo, mats.hair));

      // 前髪（サイドバング＋前髪カーブ）
      const bangs = makeMesh(
        new THREE.BoxGeometry(0.146, 0.044, 0.03),
        mats.hair,
        [0, 0.184, 0.078]
      );
      bangs.rotation.x = 0.14;
      head.add(bangs);

      for (const side of [1, -1]) {
        const sideLock = makeMesh(
          new THREE.CylinderGeometry(0.014, 0.009, style === 'bob' ? 0.12 : 0.16, 8),
          mats.hair,
          [side * 0.081, style === 'bob' ? 0.115 : 0.095, 0.052]
        );
        head.add(sideLock);
      }
    }

    if (style === 'ponytail') {
      // シュシュ（ヘアゴム）
      const tieMat = new THREE.MeshStandardMaterial({
        color: o.accentColor ?? o.jerseyColor,
        roughness: 0.45,
      });
      const tie = makeMesh(
        new THREE.TorusGeometry(0.028, 0.011, 10, 16),
        tieMat,
        [0, 0.175, -0.098]
      );
      tie.rotation.x = 0.55;
      head.add(tie);

      // 揺れるポニーテール束（ピボット制御）
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.175, -0.102);
      head.add(tailPivot);

      const upper = makeMesh(
        new THREE.ConeGeometry(0.044, 0.15, 12),
        mats.hair,
        [0, -0.055, -0.048]
      );
      upper.rotation.x = -0.68;
      tailPivot.add(upper);

      const lower = makeMesh(
        new THREE.ConeGeometry(0.042, 0.24, 12),
        mats.hair,
        [0, -0.19, -0.082]
      );
      lower.rotation.x = Math.PI - 0.12;
      tailPivot.add(lower);

      this._extraParts.hairPivot = tailPivot;
      return;
    }

    if (style === 'long') {
      // 背中へさらさら流れるロングヘア（ピボット制御）
      const longPivot = new THREE.Group();
      longPivot.position.set(0, 0.13, -0.072);
      head.add(longPivot);

      const mainSheet = makeMesh(
        new THREE.CylinderGeometry(0.086, 0.098, 0.34, 14),
        mats.hair,
        [0, -0.155, -0.02],
        [1.06, 1.0, 0.42]
      );
      longPivot.add(mainSheet);

      const tipSheet = makeMesh(
        new THREE.CylinderGeometry(0.096, 0.055, 0.14, 14),
        mats.hair,
        [0, -0.37, -0.025],
        [1.02, 1.0, 0.36]
      );
      longPivot.add(tipSheet);

      this._extraParts.hairPivot = longPivot;
      return;
    }

    if (style === 'bob') {
      // 小学生のおかっぱボブ（後ろ丸み）
      const backBob = makeMesh(
        new THREE.CylinderGeometry(0.088, 0.096, 0.14, 14),
        mats.hair,
        [0, 0.085, -0.032],
        [1.06, 1.0, 0.72]
      );
      head.add(backBob);
      return;
    }

    if (style === 'wild') {
      // ケンタウロス・悪魔用のワイルドな逆立ち＆後ろ流し長髪
      const wildPivot = new THREE.Group();
      wildPivot.position.set(0, 0.13, -0.075);
      head.add(wildPivot);
      for (let i = -2; i <= 2; i++) {
        const spike = makeMesh(
          new THREE.ConeGeometry(0.032, 0.24, 8),
          mats.hair,
          [i * 0.034, -0.08 - Math.abs(i) * 0.015, -0.035]
        );
        spike.rotation.x = Math.PI - 0.35;
        spike.rotation.z = -i * 0.16;
        wildPivot.add(spike);
      }
      this._extraParts.hairPivot = wildPivot;
      return;
    }

    if (style === 'sumo') {
      // 相撲取り：艶やかな大銀杏（おおいちょう）ちょんまげ
      const sumoHairMat = new THREE.MeshStandardMaterial({
        color: 0x0b0b0d,
        roughness: 0.28,
        metalness: 0.12,
      });
      const baseGeo = this._createSimpleHairGeometry(headSpec, true);
      head.add(makeMesh(baseGeo, sumoHairMat));

      // 両サイドの鬢（びん）
      for (const side of [1, -1]) {
        head.add(
          makeMesh(
            new THREE.SphereGeometry(0.044, 12, 10),
            sumoHairMat,
            [side * 0.078, 0.135, -0.015],
            [0.55, 1.15, 1.25]
          )
        );
      }
      // 元結（白紐）＋頭頂へ折り返す大銀杏
      const tieMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
      const tie = makeMesh(new THREE.CylinderGeometry(0.019, 0.019, 0.022, 12), tieMat, [0, 0.222, -0.02]);
      head.add(tie);
      const topknot = makeMesh(
        new THREE.ConeGeometry(0.046, 0.11, 12),
        sumoHairMat,
        [0, 0.242, 0.032],
        [1.15, 0.65, 1.15]
      );
      topknot.rotation.x = -Math.PI * 0.46;
      head.add(topknot);
      return;
    }

    if (style === 'professor') {
      // 博士：頭頂は薄め、両サイド＆後ろがボサボサに広がる白髪＋立派な白ヒゲ
      const whiteHairMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
      for (const side of [1, -1]) {
        for (let k = 0; k < 3; k++) {
          head.add(
            makeMesh(
              new THREE.SphereGeometry(0.042 - k * 0.004, 10, 10),
              whiteHairMat,
              [side * (0.095 + k * 0.008), 0.155 - k * 0.034, -0.01 - k * 0.018],
              [1.05, 0.85, 0.9]
            )
          );
        }
      }
      for (let i = -2; i <= 2; i++) {
        head.add(
          makeMesh(
            new THREE.SphereGeometry(0.044, 10, 10),
            whiteHairMat,
            [i * 0.038, 0.135 - Math.abs(i) * 0.01, -0.09],
            [1.0, 0.9, 0.85]
          )
        );
      }
      // 白い口ひげ
      for (const side of [1, -1]) {
        const stache = makeMesh(
          new THREE.ConeGeometry(0.019, 0.068, 10),
          whiteHairMat,
          [side * 0.028, 0.062, 0.092]
        );
        stache.rotation.z = side * (Math.PI * 0.54);
        stache.rotation.y = -side * 0.18;
        head.add(stache);
      }
    }
  }

  _attachCharacterFeatures(mats, makeMesh, { torsoBuild, limbBuild }) {
    const o = this.options;
    const { hips, spine, chest, head, hipL, kneeL, ankleL, hipR, kneeR, ankleR } = this.bones;

    switch (o.characterType) {
      case 'schoolgirl': {
        // 小学生らしく少し頭を大きく（6頭身バランス）
        head.scale.setScalar(1.18);

        // 黄色い通学帽（丸キャップ＋つば＋ボタン）
        const hatMat = new THREE.MeshStandardMaterial({
          color: o.secondaryColor ?? 0xfacc15,
          roughness: 0.62,
        });
        const hatDome = makeMesh(
          new THREE.SphereGeometry(0.104, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
          hatMat,
          [0, 0.158, 0.004],
          [1.02, 0.92, 1.06]
        );
        head.add(hatDome);
        const hatBrim = makeMesh(
          new THREE.CylinderGeometry(0.092, 0.096, 0.012, 16, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
          hatMat,
          [0, 0.156, 0.048],
          [1.0, 1.0, 1.25]
        );
        hatBrim.rotation.x = 0.12;
        head.add(hatBrim);
        head.add(makeMesh(new THREE.SphereGeometry(0.012, 8, 8), hatMat, [0, 0.252, 0.004]));

        // 赤いランドセル（背中に装着＋肩ベルト）
        const randoMat = new THREE.MeshStandardMaterial({
          color: o.accentColor ?? 0xdc2626,
          roughness: 0.36,
          metalness: 0.08,
        });
        const metalMat = new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          roughness: 0.25,
          metalness: 0.85,
        });
        const rando = new THREE.Group();
        rando.name = 'Randoseru';
        rando.position.set(0, 0.11, -0.175 * torsoBuild);
        rando.add(makeMesh(new THREE.BoxGeometry(0.24, 0.3, 0.145), randoMat, [0, 0, 0]));
        // かぶせ蓋（上部丸み＋正面パネル）
        rando.add(makeMesh(new THREE.BoxGeometry(0.246, 0.29, 0.025), randoMat, [0, -0.008, -0.072]));
        rando.add(
          makeMesh(
            new THREE.CylinderGeometry(0.074, 0.074, 0.244, 12),
            randoMat,
            [0, 0.142, 0],
            [1, 1, 1]
          )
        );
        rando.children[rando.children.length - 1].rotation.z = Math.PI * 0.5;
        // 留め具金具
        rando.add(makeMesh(new THREE.BoxGeometry(0.036, 0.032, 0.018), metalMat, [0, -0.11, -0.084]));
        // 肩ベルト（胸の左右を通る）
        for (const side of [1, -1]) {
          const strap = makeMesh(
            new THREE.BoxGeometry(0.034, 0.24, 0.19),
            randoMat,
            [side * 0.115 * torsoBuild, 0.04, 0.125]
          );
          rando.add(strap);
        }
        chest.add(rando);

        // 紺のプリーツスカート（短パンの上に重ねる）
        const skirt = makeMesh(
          new THREE.CylinderGeometry(0.148, 0.215, 0.2, 16, 1, true),
          mats.shorts,
          [0, -0.04, 0],
          [1.06 * torsoBuild, 1.0, 0.86 * torsoBuild]
        );
        skirt.material = mats.shorts.clone();
        skirt.material.side = THREE.DoubleSide;
        hips.add(skirt);
        break;
      }

      case 'kpop_idol': {
        // プリーツミニスカート（キラキラ縁取り付き）
        const skirtMat = mats.shorts.clone();
        skirtMat.side = THREE.DoubleSide;
        hips.add(
          makeMesh(
            new THREE.CylinderGeometry(0.145, 0.225, 0.21, 18, 1, true),
            skirtMat,
            [0, -0.045, 0],
            [1.06 * torsoBuild, 1.0, 0.84 * torsoBuild]
          )
        );
        hips.add(
          makeMesh(
            new THREE.TorusGeometry(0.215, 0.008, 8, 24),
            mats.trim,
            [0, -0.142, 0],
            [1.04 * torsoBuild, 0.84 * torsoBuild, 1.0]
          )
        );
        hips.children[hips.children.length - 1].rotation.x = Math.PI * 0.5;

        // ステージ用インカムマイク（ヘッドセット）
        const micMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.7, roughness: 0.3 });
        const earPiece = makeMesh(new THREE.SphereGeometry(0.018, 8, 8), micMat, [-0.086, 0.095, -0.005]);
        head.add(earPiece);
        const micArm = makeMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 6), micMat, [-0.068, 0.072, 0.045]);
        micArm.rotation.x = 1.25;
        micArm.rotation.z = -0.35;
        head.add(micArm);
        head.add(makeMesh(new THREE.SphereGeometry(0.009, 8, 8), micMat, [-0.04, 0.056, 0.088]));

        // 肩のアイドル風キラキラリボン/バッジ
        const gemMat = new THREE.MeshStandardMaterial({
          color: o.secondaryColor ?? 0xfacc15,
          emissive: o.accentColor ?? 0xc084fc,
          emissiveIntensity: 0.5,
          metalness: 0.85,
          roughness: 0.15,
        });
        chest.add(makeMesh(new THREE.OctahedronGeometry(0.028), gemMat, [0, 0.205, 0.132 * torsoBuild]));
        break;
      }

      case 'sumo': {
        // 立派な力士の腹（上半身裸の丸みを強調）
        spine.add(
          makeMesh(
            new THREE.SphereGeometry(0.185, 16, 14),
            mats.skin,
            [0, 0.08, 0.065],
            [1.12 * torsoBuild, 0.96, 0.85 * torsoBuild]
          )
        );
        // 濃紺×金糸の廻し（まわし）
        const mawashiMat = new THREE.MeshStandardMaterial({
          color: o.secondaryColor ?? 0x1e3a8a,
          roughness: 0.65,
        });
        const sagariMat = new THREE.MeshStandardMaterial({
          color: o.accentColor ?? 0xfacc15,
          roughness: 0.45,
          metalness: 0.25,
        });
        const belt = makeMesh(
          new THREE.TorusGeometry(0.165, 0.052, 12, 24),
          mawashiMat,
          [0, 0.04, 0.015],
          [1.12 * torsoBuild, 0.86 * torsoBuild, 1.0]
        );
        belt.rotation.x = Math.PI * 0.5;
        hips.add(belt);
        // 前下がり（化粧まわし風の房飾り 7本）
        for (let i = -3; i <= 3; i++) {
          const fringe = makeMesh(
            new THREE.CylinderGeometry(0.01, 0.007, 0.21, 6),
            i % 2 === 0 ? sagariMat : mawashiMat,
            [i * 0.032, -0.075, 0.175 * torsoBuild]
          );
          fringe.rotation.x = -0.14;
          hips.add(fringe);
        }
        break;
      }

      case 'professor': {
        // 丸メガネ（銀フレーム＋薄水色レンズ）
        const frameMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
        const lensMat = new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.35,
          roughness: 0.1,
          metalness: 0.2,
        });
        for (const side of [1, -1]) {
          const rim = makeMesh(new THREE.TorusGeometry(0.028, 0.004, 8, 18), frameMat, [side * 0.036, 0.106, 0.095]);
          head.add(rim);
          head.add(makeMesh(new THREE.CircleGeometry(0.025, 16), lensMat, [side * 0.036, 0.106, 0.095]));
        }
        head.add(makeMesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), frameMat, [0, 0.106, 0.095]));

        // 赤い蝶ネクタイ
        const tieMat = new THREE.MeshStandardMaterial({ color: o.accentColor ?? 0xef4444, roughness: 0.5 });
        for (const side of [1, -1]) {
          const wing = makeMesh(new THREE.ConeGeometry(0.02, 0.042, 6), tieMat, [side * 0.022, 0.235, 0.12 * torsoBuild]);
          wing.rotation.z = side * Math.PI * 0.5;
          chest.add(wing);
        }
        chest.add(makeMesh(new THREE.SphereGeometry(0.012, 8, 8), tieMat, [0, 0.235, 0.125 * torsoBuild]));

        // 白衣の裾（腰から下へオープンコート状に広がる）＋胸ポケット
        const coatMat = new THREE.MeshStandardMaterial({
          color: 0xf8fafc,
          roughness: 0.72,
          side: THREE.DoubleSide,
        });
        hips.add(
          makeMesh(
            new THREE.CylinderGeometry(0.165, 0.21, 0.36, 16, 1, true, Math.PI * 0.18, Math.PI * 1.64),
            coatMat,
            [0, -0.11, -0.01],
            [1.08 * torsoBuild, 1.0, 0.82 * torsoBuild]
          )
        );
        // 胸ポケットのペン
        chest.add(makeMesh(new THREE.CylinderGeometry(0.005, 0.005, 0.055, 6), tieMat, [0.08, 0.175, 0.122 * torsoBuild]));
        break;
      }

      case 'ohtani': {
        // LA ドジャース ベースボールキャップ
        const capBlueMat = new THREE.MeshStandardMaterial({
          color: o.accentColor ?? 0x005a9c,
          roughness: 0.58,
        });
        head.add(
          makeMesh(
            new THREE.SphereGeometry(0.098, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
            capBlueMat,
            [0, 0.156, 0.002],
            [1.02, 0.9, 1.06]
          )
        );
        const capBrim = makeMesh(
          new THREE.CylinderGeometry(0.09, 0.092, 0.01, 16, 1, false, -Math.PI * 0.44, Math.PI * 0.88),
          capBlueMat,
          [0, 0.158, 0.052],
          [1.0, 1.0, 1.32]
        );
        capBrim.rotation.x = 0.06;
        head.add(capBrim);
        // 正面の「LA」マーク
        const laMat = new THREE.MeshStandardMaterial({
          map: getCapLogoTexture(o.capLogo || 'LA'),
          transparent: true,
          alphaTest: 0.05,
          depthWrite: false,
          roughness: 0.5,
        });
        const laBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.062), laMat);
        laBadge.position.set(0, 0.194, 0.098);
        laBadge.rotation.x = -0.22;
        head.add(laBadge);

        // 胸の「Dodgers」筆記体ロゴ＋赤い胸番号「17」
        const chestTex = getBaseballChestTexture(
          o.chestLogo || 'Dodgers',
          o.backNumber || '17',
          '#005a9c',
          '#ef3e42'
        );
        const chestMat = new THREE.MeshStandardMaterial({
          map: chestTex,
          transparent: true,
          alphaTest: 0.02,
          depthWrite: false,
          roughness: 0.65,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        });
        const chestLogoPlate = new THREE.Mesh(
          new THREE.CylinderGeometry(0.188, 0.156, 0.21, 24, 1, true, -0.62, 1.24),
          chestMat
        );
        chestLogoPlate.position.set(0, 0.135, 0);
        chestLogoPlate.scale.set(1.11 * torsoBuild, 1.0, 0.7 * torsoBuild);
        chestLogoPlate.renderOrder = 1;
        chest.add(chestLogoPlate);

        // ドジャースブルーの野球ベルト＆長ズボン（太もも下〜すね上まで白パンツカバー）
        const belt = makeMesh(
          new THREE.CylinderGeometry(0.152, 0.154, 0.036, 16),
          capBlueMat,
          [0, 0.088, 0],
          [1.09 * torsoBuild, 1.0, 0.76 * torsoBuild]
        );
        hips.add(belt);
        const whitePantMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
        for (const [h, k] of [
          [hipL, kneeL],
          [hipR, kneeR],
        ]) {
          h.add(
            makeMesh(
              new THREE.CylinderGeometry(0.078, 0.062, 0.25, 14),
              whitePantMat,
              [0, -0.295, 0],
              [limbBuild, 1.0, limbBuild]
            )
          );
          k.add(
            makeMesh(
              new THREE.CylinderGeometry(0.06, 0.052, 0.22, 14),
              whitePantMat,
              [0, -0.105, -0.005],
              [limbBuild, 1.0, limbBuild]
            )
          );
        }
        break;
      }

      case 'angel': {
        // 頭上に浮遊する金の光輪（ヘイロー）
        const haloMat = new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfacc15,
          emissiveIntensity: 1.1,
          metalness: 0.7,
          roughness: 0.15,
        });
        const halo = makeMesh(new THREE.TorusGeometry(0.095, 0.011, 10, 28), haloMat, [0, 0.29, -0.01]);
        halo.rotation.x = Math.PI * 0.5;
        head.add(halo);
        this._extraParts.halo = halo;

        // 純白の大きな天使の翼（左右独立ピボット）
        this._buildWings(chest, 'angel', torsoBuild, makeMesh);
        break;
      }

      case 'devil': {
        // 頭から湾曲して伸びる悪魔の角×2
        const hornMat = new THREE.MeshStandardMaterial({
          color: 0x27272a,
          emissive: 0x7f1d1d,
          emissiveIntensity: 0.4,
          roughness: 0.3,
          metalness: 0.45,
        });
        for (const side of [1, -1]) {
          const hornBase = makeMesh(
            new THREE.ConeGeometry(0.024, 0.12, 10),
            hornMat,
            [side * 0.068, 0.225, 0.022]
          );
          hornBase.rotation.z = -side * 0.48;
          hornBase.rotation.x = 0.2;
          head.add(hornBase);

          const hornTip = makeMesh(
            new THREE.ConeGeometry(0.016, 0.11, 10),
            hornMat,
            [side * 0.112, 0.305, 0.01]
          );
          hornTip.rotation.z = -side * 0.18;
          hornTip.rotation.x = -0.25;
          head.add(hornTip);
        }

        // コウモリ型の悪魔の翼
        this._buildWings(chest, 'devil', torsoBuild, makeMesh);

        // 先端スペード型の悪魔の尻尾
        const tailPivot = new THREE.Group();
        tailPivot.position.set(0, 0.02, -0.12 * torsoBuild);
        hips.add(tailPivot);
        const tailMat = new THREE.MeshStandardMaterial({
          color: 0x991b1b,
          roughness: 0.45,
          metalness: 0.2,
        });
        for (let i = 0; i < 5; i++) {
          const seg = makeMesh(
            new THREE.CylinderGeometry(0.012 - i * 0.001, 0.013 - i * 0.001, 0.11, 8),
            tailMat,
            [0, -0.02 - i * 0.025 + Math.sin(i * 0.9) * 0.04, -0.055 - i * 0.095]
          );
          seg.rotation.x = Math.PI * 0.5 + 0.25 - i * 0.12;
          tailPivot.add(seg);
        }
        const spade = makeMesh(
          new THREE.ConeGeometry(0.042, 0.095, 4),
          tailMat,
          [0, 0.02, -0.54],
          [1.0, 1.0, 0.35]
        );
        spade.rotation.x = -Math.PI * 0.55;
        tailPivot.add(spade);
        this._extraParts.devilTail = tailPivot;
        break;
      }

      case 'centaur': {
        this._buildCentaurBody(mats, makeMesh, { torsoBuild, limbBuild });
        break;
      }

      default:
        break;
    }
  }

  _buildWings(chest, kind, torsoBuild, makeMesh) {
    const isAngel = kind === 'angel';
    const wingL = new THREE.Group();
    const wingR = new THREE.Group();
    wingL.position.set(0.06, 0.17, -0.13 * torsoBuild);
    wingR.position.set(-0.06, 0.17, -0.13 * torsoBuild);
    chest.add(wingL, wingR);

    if (isAngel) {
      const featherMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfef9c3,
        emissiveIntensity: 0.22,
        roughness: 0.45,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        metalness: 0.8,
        roughness: 0.2,
      });

      for (const [side, pivot] of [
        [1, wingL],
        [-1, wingR],
      ]) {
        // 翼の付け根〜主翼バー
        const arm = makeMesh(
          new THREE.BoxGeometry(0.56, 0.055, 0.036),
          featherMat,
          [side * 0.28, 0.14, -0.06]
        );
        arm.rotation.z = side * 0.34;
        arm.rotation.y = -side * 0.26;
        pivot.add(arm);
        pivot.add(makeMesh(new THREE.SphereGeometry(0.04, 10, 8), goldMat, [side * 0.04, 0.05, -0.02]));

        // 7枚の重なる羽根レイヤー
        for (let i = 0; i < 7; i++) {
          const len = 0.28 + i * 0.065;
          const feather = makeMesh(
            new THREE.ConeGeometry(0.052, len, 6),
            featherMat,
            [side * (0.12 + i * 0.075), 0.08 + i * 0.022 - len * 0.35, -0.07 - i * 0.018],
            [1.0, 1.0, 0.24]
          );
          feather.rotation.z = Math.PI + side * (0.28 - i * 0.045);
          feather.rotation.y = -side * 0.24;
          pivot.add(feather);
        }
      }
    } else {
      // コウモリ型の悪魔の翼
      const boneMat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 0.35,
        metalness: 0.4,
      });
      const membraneMat = new THREE.MeshStandardMaterial({
        color: 0x991b1b,
        emissive: 0x450a0a,
        emissiveIntensity: 0.35,
        roughness: 0.55,
        side: THREE.DoubleSide,
      });

      for (const [side, pivot] of [
        [1, wingL],
        [-1, wingR],
      ]) {
        // 翼の上部エッジ骨
        const upperBone = makeMesh(
          new THREE.CylinderGeometry(0.015, 0.012, 0.58, 8),
          boneMat,
          [side * 0.27, 0.18, -0.08]
        );
        upperBone.rotation.z = side * -1.1;
        upperBone.rotation.y = -side * 0.28;
        pivot.add(upperBone);

        // 先端の鉤爪
        const claw = makeMesh(
          new THREE.ConeGeometry(0.016, 0.08, 6),
          boneMat,
          [side * 0.54, 0.31, -0.15]
        );
        claw.rotation.z = -side * 0.6;
        pivot.add(claw);

        // 翼膜パネル×2（鋭角シルエット）
        const shape = new THREE.Shape();
        shape.moveTo(0, 0.04);
        shape.lineTo(0.54, 0.28);
        shape.lineTo(0.42, -0.18);
        shape.quadraticCurveTo(0.32, -0.06, 0.22, -0.22);
        shape.quadraticCurveTo(0.12, -0.1, 0, -0.24);
        shape.closePath();

        const memGeo = new THREE.ShapeGeometry(shape);
        const mem = new THREE.Mesh(memGeo, membraneMat);
        mem.scale.x = side;
        mem.position.set(0, 0, -0.03);
        mem.rotation.y = -side * 0.28;
        mem.castShadow = true;
        pivot.add(mem);
      }
    }

    this._extraParts.wingL = wingL;
    this._extraParts.wingR = wingR;
    this._extraParts.wingKind = kind;
  }

  /**
   * ケンタウロス専用：既存15ボーンへ完全接続する馬体＋後ろ脚2本＋馬脚前足＋尻尾
   */
  _buildCentaurBody(mats, makeMesh, { torsoBuild, limbBuild }) {
    const o = this.options;
    const { hips, spine, chest, head, hipL, kneeL, ankleL, hipR, kneeR, ankleR } = this.bones;

    const horseMat = new THREE.MeshStandardMaterial({
      color: o.secondaryColor ?? 0x7c3f1d,
      roughness: 0.72,
      metalness: 0.04,
    });
    const horseDarkMat = new THREE.MeshStandardMaterial({
      color: 0x3b1d0c,
      roughness: 0.82,
    });
    const hoofMat = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.32,
      metalness: 0.25,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: o.accentColor ?? 0xeab308,
      metalness: 0.82,
      roughness: 0.22,
    });

    // 1) 人間の上半身を馬の前肩の上へ自然に配置（z = +0.16）
    spine.position.set(0, 0.14, 0.16);
    // 古代戦士の金の額冠
    const crown = makeMesh(new THREE.TorusGeometry(0.088, 0.009, 8, 20), goldMat, [0, 0.166, 0.002]);
    crown.rotation.x = Math.PI * 0.5;
    head.add(crown);
    // 斜め掛けの金の肩ベルト
    const sash = makeMesh(
      new THREE.BoxGeometry(0.055, 0.34, 0.27),
      goldMat,
      [0, 0.13, 0],
      [1, 1, torsoBuild * 0.92]
    );
    sash.rotation.z = 0.62;
    chest.add(sash);

    // 2) 既存の前脚（hipL/R, kneeL/R, ankleL/R）のメッシュを馬の前脚＋蹄へ差し替え！
    for (const [h, k, a] of [
      [hipL, kneeL, ankleL],
      [hipR, kneeR, ankleR],
    ]) {
      while (h.children.length > 0) {
        const ch = h.children[0];
        if (ch === k) break;
        h.remove(ch);
      }
      for (const ch of [...h.children]) if (ch !== k) h.remove(ch);
      for (const ch of [...k.children]) if (ch !== a) k.remove(ch);
      for (const ch of [...a.children]) a.remove(ch);

      // 前脚：太もも（馬の前腕）
      h.add(makeMesh(new THREE.CylinderGeometry(0.082, 0.058, 0.42, 12), horseMat, [0, -0.21, 0], [limbBuild, 1, limbBuild]));
      // 前脚：膝〜管（すね）
      k.add(makeMesh(new THREE.SphereGeometry(0.054, 10, 10), horseMat, [0, 0, 0]));
      k.add(makeMesh(new THREE.CylinderGeometry(0.048, 0.04, 0.39, 10), horseMat, [0, -0.195, 0]));
      // 足首の白いソックス模様＋黒光りする蹄（ひづめ）
      k.add(makeMesh(new THREE.CylinderGeometry(0.043, 0.046, 0.08, 10), mats.sock, [0, -0.36, 0]));
      a.add(makeMesh(new THREE.CylinderGeometry(0.044, 0.058, 0.095, 12), hoofMat, [0, -0.045, 0.012]));
    }

    // 3) 馬の胴体（hipsの子として後方 -Z へ伸びる）
    const centaurBody = new THREE.Group();
    centaurBody.name = 'CentaurHorseBody';
    hips.add(centaurBody);

    // 前胸（人間腰の直下〜前脚の付け根）
    centaurBody.add(
      makeMesh(new THREE.SphereGeometry(0.22, 16, 14), horseMat, [0, 0.05, 0.1], [0.92, 0.96, 1.12])
    );
    // 馬の胴（水平円柱）
    const barrel = makeMesh(
      new THREE.CylinderGeometry(0.205, 0.215, 0.66, 16),
      horseMat,
      [0, 0.04, -0.22],
      [0.92, 1.0, 0.96]
    );
    barrel.rotation.x = Math.PI * 0.5;
    centaurBody.add(barrel);
    // 馬の臀部（後躯）
    centaurBody.add(
      makeMesh(new THREE.SphereGeometry(0.22, 16, 14), horseMat, [0, 0.05, -0.54], [0.94, 0.96, 1.08])
    );
    // 背中の金縁鞍布（馬衣）
    const saddleCloth = makeMesh(
      new THREE.CylinderGeometry(0.214, 0.218, 0.34, 16, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
      mats.jersey,
      [0, 0.055, -0.24],
      [0.94, 1.0, 0.98]
    );
    saddleCloth.rotation.x = Math.PI * 0.5;
    centaurBody.add(saddleCloth);
    const saddleTrim = makeMesh(
      new THREE.TorusGeometry(0.215, 0.012, 8, 20),
      goldMat,
      [0, 0.055, -0.24],
      [0.94, 0.98, 1.0]
    );
    centaurBody.add(saddleTrim);

    // 4) 馬の後ろ脚2本（左右独立3関節：床 y = 0 にピッタリ接地）
    const buildBackLeg = (side) => {
      const bHip = new THREE.Group();
      bHip.position.set(side * 0.135, 0.0, -0.56);
      centaurBody.add(bHip);

      // 後腿（力強い馬の腿）
      bHip.add(makeMesh(new THREE.CylinderGeometry(0.095, 0.06, 0.4, 12), horseMat, [0, -0.2, 0]));

      const bKnee = new THREE.Group();
      bKnee.position.set(0, -0.4, 0);
      bHip.add(bKnee);
      bKnee.add(makeMesh(new THREE.SphereGeometry(0.056, 10, 10), horseMat, [0, 0, 0]));
      bKnee.add(makeMesh(new THREE.CylinderGeometry(0.05, 0.04, 0.41, 10), horseMat, [0, -0.205, 0]));
      bKnee.add(makeMesh(new THREE.CylinderGeometry(0.043, 0.046, 0.08, 10), mats.sock, [0, -0.37, 0]));

      const bAnkle = new THREE.Group();
      bAnkle.position.set(0, -0.42, 0);
      bKnee.add(bAnkle);
      bAnkle.add(makeMesh(new THREE.CylinderGeometry(0.044, 0.058, 0.095, 12), hoofMat, [0, -0.045, 0.012]));

      return { hip: bHip, knee: bKnee, ankle: bAnkle };
    };

    const backL = buildBackLeg(1);
    const backR = buildBackLeg(-1);

    // 5) フサフサの馬の尻尾
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.14, -0.74);
    centaurBody.add(tailPivot);
    const tailUpper = makeMesh(new THREE.ConeGeometry(0.052, 0.24, 10), horseDarkMat, [0, -0.06, -0.08]);
    tailUpper.rotation.x = -0.82;
    tailPivot.add(tailUpper);
    const tailLower = makeMesh(new THREE.ConeGeometry(0.062, 0.42, 10), horseDarkMat, [0, -0.32, -0.15]);
    tailLower.rotation.x = Math.PI - 0.15;
    tailPivot.add(tailLower);

    this._extraParts.centaur = {
      body: centaurBody,
      backL,
      backR,
      tail: tailPivot,
    };
  }

  /**
   * ロボット2体専用リグ（既存15ボーン構造に完全一致するメカモデル）
   */
  _buildRobotProxyRig() {
    const o = this.options;
    const isHeavy = o.characterType === 'robot_heavy';
    const b = this._buildScale;

    const armorMat = new THREE.MeshStandardMaterial({
      color: o.jerseyColor,
      roughness: isHeavy ? 0.34 : 0.2,
      metalness: isHeavy ? 0.78 : 0.62,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: o.shortsColor,
      roughness: 0.42,
      metalness: 0.85,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: o.jerseyTrimColor,
      roughness: 0.3,
      metalness: 0.65,
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: o.accentColor,
      emissive: o.accentColor,
      emissiveIntensity: 1.35,
      roughness: 0.15,
      metalness: 0.2,
    });

    const makeMesh = (geo, mat, pos = [0, 0, 0], scale = [1, 1, 1]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(pos[0], pos[1], pos[2]);
      m.scale.set(scale[0], scale[1], scale[2]);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    const hips = new THREE.Group();
    hips.name = 'Hips';
    hips.rotation.order = 'YXZ';
    hips.position.set(0, this.baseHipHeight, 0);
    this._proxyRoot.add(hips);
    hips.add(makeMesh(new THREE.BoxGeometry(0.32 * b, 0.16, 0.21 * b), frameMat, [0, 0.02, 0]));
    hips.add(makeMesh(new THREE.BoxGeometry(0.34 * b, 0.04, 0.23 * b), trimMat, [0, 0.08, 0]));

    const spine = new THREE.Group();
    spine.name = 'Spine';
    spine.position.set(0, 0.09, 0);
    hips.add(spine);
    spine.add(makeMesh(new THREE.CylinderGeometry(0.11 * b, 0.1 * b, 0.22, 8), frameMat, [0, 0.11, 0]));

    const chest = new THREE.Group();
    chest.name = 'Chest';
    chest.position.set(0, 0.21, 0);
    spine.add(chest);
    chest.add(
      makeMesh(
        new THREE.BoxGeometry(isHeavy ? 0.44 * b : 0.36 * b, 0.28, isHeavy ? 0.26 * b : 0.21 * b),
        armorMat,
        [0, 0.14, 0]
      )
    );
    // 胸部エネルギーコア（脈動アニメーション対象）
    const core = makeMesh(
      isHeavy ? new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16) : new THREE.OctahedronGeometry(0.052),
      glowMat,
      [0, 0.15, (isHeavy ? 0.135 : 0.11) * b]
    );
    if (isHeavy) core.rotation.x = Math.PI * 0.5;
    chest.add(core);
    this._extraParts.robotCore = core;

    // 背中バックパック / ツインスタビライザー
    if (isHeavy) {
      chest.add(makeMesh(new THREE.BoxGeometry(0.28, 0.24, 0.14), frameMat, [0, 0.14, -0.17 * b]));
      for (const side of [1, -1]) {
        chest.add(makeMesh(new THREE.CylinderGeometry(0.036, 0.048, 0.09, 10), trimMat, [side * 0.08, 0.02, -0.2]));
      }
    } else {
      for (const side of [1, -1]) {
        const fin = makeMesh(new THREE.BoxGeometry(0.04, 0.28, 0.12), armorMat, [side * 0.12, 0.18, -0.15]);
        fin.rotation.z = -side * 0.32;
        fin.rotation.x = -0.25;
        chest.add(fin);
      }
    }

    const neck = new THREE.Group();
    neck.name = 'Neck';
    neck.position.set(0, 0.26, 0.008);
    chest.add(neck);
    neck.add(makeMesh(new THREE.CylinderGeometry(0.045, 0.055, 0.09, 8), frameMat, [0, 0.04, 0]));

    const head = new THREE.Group();
    head.name = 'Head';
    head.position.set(0, 0.085, 0.005);
    neck.add(head);

    if (isHeavy) {
      head.add(makeMesh(new THREE.BoxGeometry(0.185, 0.195, 0.185), armorMat, [0, 0.1, 0]));
      // 横一文字発光バイザー
      head.add(makeMesh(new THREE.BoxGeometry(0.155, 0.046, 0.026), glowMat, [0, 0.115, 0.088]));
      // 側面ポッド＆アンテナ
      for (const side of [1, -1]) {
        head.add(makeMesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10), trimMat, [side * 0.1, 0.1, 0]));
        head.children[head.children.length - 1].rotation.z = Math.PI * 0.5;
      }
      head.add(makeMesh(new THREE.CylinderGeometry(0.006, 0.009, 0.11, 6), trimMat, [0.06, 0.24, -0.02]));
    } else {
      head.add(makeMesh(new THREE.OctahedronGeometry(0.112, 1), armorMat, [0, 0.105, 0], [0.88, 1.08, 0.96]));
      // V字サイバーバイザー
      head.add(makeMesh(new THREE.BoxGeometry(0.142, 0.038, 0.026), glowMat, [0, 0.11, 0.086]));
      for (const side of [1, -1]) {
        const earFin = makeMesh(new THREE.ConeGeometry(0.018, 0.12, 6), trimMat, [side * 0.095, 0.16, -0.02]);
        earFin.rotation.z = -side * 0.35;
        earFin.rotation.x = -0.35;
        head.add(earFin);
      }
    }

    // メカ腕
    const buildMechArm = (sideSign, suffix) => {
      const shoulder = new THREE.Group();
      shoulder.name = `Shoulder${suffix}`;
      shoulder.position.set(sideSign * (isHeavy ? 0.255 : 0.215) * b, 0.215, 0);
      chest.add(shoulder);
      shoulder.add(
        makeMesh(
          isHeavy ? new THREE.BoxGeometry(0.13, 0.13, 0.13) : new THREE.SphereGeometry(0.068, 10, 10),
          trimMat,
          [0, 0.01, 0]
        )
      );
      shoulder.add(makeMesh(new THREE.BoxGeometry(0.088, 0.25, 0.088), armorMat, [0, -0.15, 0]));

      const elbow = new THREE.Group();
      elbow.name = `Elbow${suffix}`;
      elbow.position.set(0, -0.29, 0);
      shoulder.add(elbow);
      elbow.add(makeMesh(new THREE.SphereGeometry(0.044, 10, 10), frameMat, [0, 0, 0]));
      elbow.add(makeMesh(new THREE.BoxGeometry(0.082, 0.24, 0.082), armorMat, [0, -0.13, 0]));
      elbow.add(makeMesh(new THREE.BoxGeometry(0.066, 0.085, 0.075), frameMat, [0, -0.275, 0.008]));
      return { shoulder, elbow };
    };

    // メカ脚
    const buildMechLeg = (sideSign, suffix) => {
      const hip = new THREE.Group();
      hip.name = `Hip${suffix}`;
      hip.position.set(sideSign * this._hipHalfW, 0, 0);
      hips.add(hip);
      hip.add(makeMesh(new THREE.SphereGeometry(0.068, 10, 10), frameMat, [0, -0.02, 0]));
      hip.add(makeMesh(new THREE.BoxGeometry(0.115 * b, 0.36, 0.115 * b), armorMat, [0, -0.22, 0]));

      const knee = new THREE.Group();
      knee.name = `Knee${suffix}`;
      knee.position.set(0, -0.42, 0);
      hip.add(knee);
      knee.add(makeMesh(new THREE.SphereGeometry(0.055, 10, 10), frameMat, [0, 0, 0]));
      knee.add(makeMesh(new THREE.BoxGeometry(0.098 * b, 0.36, 0.105 * b), armorMat, [0, -0.2, 0]));
      knee.add(makeMesh(new THREE.BoxGeometry(0.105 * b, 0.028, 0.11 * b), glowMat, [0, -0.18, 0]));

      const ankle = new THREE.Group();
      ankle.name = `Ankle${suffix}`;
      ankle.position.set(0, -0.405, 0);
      knee.add(ankle);
      ankle.add(makeMesh(new THREE.BoxGeometry(0.11 * b, 0.08, 0.27), frameMat, [0, -0.044, 0.06]));
      ankle.add(makeMesh(new THREE.BoxGeometry(0.115 * b, 0.024, 0.15), trimMat, [0, -0.044, 0.05]));
      return { hip, knee, ankle };
    };

    const armL = buildMechArm(1, 'L');
    const armR = buildMechArm(-1, 'R');
    const legL = buildMechLeg(1, 'L');
    const legR = buildMechLeg(-1, 'R');

    this.bones = {
      hips,
      spine,
      chest,
      neck,
      head,
      shoulderL: armL.shoulder,
      elbowL: armL.elbow,
      shoulderR: armR.shoulder,
      elbowR: armR.elbow,
      hipL: legL.hip,
      kneeL: legL.knee,
      ankleL: legL.ankle,
      hipR: legR.hip,
      kneeR: legR.knee,
      ankleR: legR.ankle,
    };
  }

  /**
   * 既存モーション更新の直後に呼ばれる：ケンタウロス4脚連動・翼羽ばたき・髪/尻尾揺れ
   */
  _updateCharacterExtras(state, progress, dt) {
    this._extraTime += dt;
    const t = this._extraTime;
    const isAir =
      state === ANIM_STATES.SCISSORS ||
      state === ANIM_STATES.ROLLING ||
      state === ANIM_STATES.BLOCK ||
      (ANIM_STATES.JUMP != null && state === ANIM_STATES.JUMP);
    const isRun = state === ANIM_STATES.RUN;
    const isCrouch = state === 'SERVE_RECEIVE_CROUCH';

    // 1. ポニーテール・ロングヘアの揺れ
    if (this._extraParts.hairPivot) {
      const swing = isAir ? 0.65 : isRun ? 0.32 + Math.sin(progress * Math.PI * 4) * 0.12 : 0.06 + Math.sin(t * 2.6) * 0.04;
      this._extraParts.hairPivot.rotation.x = swing;
      this._extraParts.hairPivot.rotation.z = isRun ? Math.sin(progress * Math.PI * 2) * 0.14 : Math.sin(t * 1.8) * 0.03;
    }

    // 2. 天使・悪魔の翼の羽ばたき
    if (this._extraParts.wingL && this._extraParts.wingR) {
      const flapFreq = isAir ? 14 : isRun ? 8 : 2.6;
      const flapAmp = isAir ? 0.58 : isRun ? 0.25 : 0.11;
      const baseOpen = isAir ? 0.12 : 0.32;
      const angle = baseOpen + Math.sin(t * flapFreq) * flapAmp;
      this._extraParts.wingL.rotation.y = -angle;
      this._extraParts.wingR.rotation.y = angle;
    }

    // 3. 悪魔の尻尾うねり
    if (this._extraParts.devilTail) {
      this._extraParts.devilTail.rotation.y = Math.sin(t * (isAir ? 10 : 3.8)) * 0.32;
      this._extraParts.devilTail.rotation.x = isAir ? -0.35 : Math.sin(t * 2.4) * 0.1;
    }

    // 4. ケンタウロスの後ろ脚2本＋尻尾を既存モーションと完全同期！
    if (this._extraParts.centaur) {
      const { backL, backR, tail } = this._extraParts.centaur;
      const fHipL = this.bones.hipL.rotation.x;
      const fHipR = this.bones.hipR.rotation.x;

      if (isRun) {
        // ギャロップ／トロット連動：前脚と逆位相で後ろ脚が力強く蹴り出す
        backL.hip.rotation.x = -fHipL * 0.85 - 0.12;
        backR.hip.rotation.x = -fHipR * 0.85 - 0.12;
        backL.knee.rotation.x = Math.max(0, fHipL) * 0.95 + 0.18;
        backR.knee.rotation.x = Math.max(0, fHipR) * 0.95 + 0.18;
        tail.rotation.x = 0.28 + Math.sin(progress * Math.PI * 4) * 0.15;
        tail.rotation.y = Math.sin(progress * Math.PI * 2) * 0.22;
      } else if (isAir) {
        // 空中アタック・ブロック：後ろ脚を力強く折りたたみ／蹴り伸ばす
        const kickOut = Math.sin(progress * Math.PI);
        backL.hip.rotation.x = 0.52 + kickOut * 0.35;
        backR.hip.rotation.x = 0.35 + kickOut * 0.45;
        backL.knee.rotation.x = 0.72 * (1 - kickOut * 0.35);
        backR.knee.rotation.x = 0.82 * (1 - kickOut * 0.35);
        tail.rotation.x = 0.55;
        tail.rotation.y = Math.sin(t * 9) * 0.25;
      } else if (isCrouch) {
        // サーブレシーブ待機：四脚で低く身構える
        backL.hip.rotation.x = -0.38;
        backR.hip.rotation.x = -0.38;
        backL.knee.rotation.x = 0.68;
        backR.knee.rotation.x = 0.68;
        tail.rotation.x = 0.12;
        tail.rotation.y = Math.sin(t * 4) * 0.12;
      } else if (
        state === ANIM_STATES.SERVE ||
        state === ANIM_STATES.RECEIVE ||
        state === ANIM_STATES.TOSS
      ) {
        // 蹴りモーション中：後ろ脚2本で地面をしっかり踏ん張る（立ち上がりホースキック！）
        const hipsPitch = this.bones.hips.rotation.x;
        backL.hip.rotation.x = THREE.MathUtils.clamp(-hipsPitch * 0.75 - 0.18, -0.7, 0.55);
        backR.hip.rotation.x = THREE.MathUtils.clamp(-hipsPitch * 0.75 - 0.12, -0.7, 0.55);
        backL.knee.rotation.x = 0.34;
        backR.knee.rotation.x = 0.28;
        tail.rotation.x = 0.35;
        tail.rotation.y = Math.sin(t * 7) * 0.2;
      } else {
        // アイドル：四脚で悠然と立ち、尻尾が揺れる
        const breath = Math.sin(t * 2.4) * 0.03;
        backL.hip.rotation.x = -0.06 + breath;
        backR.hip.rotation.x = -0.06 - breath;
        backL.knee.rotation.x = 0.12;
        backR.knee.rotation.x = 0.12;
        tail.rotation.x = 0.05 + Math.sin(t * 2.0) * 0.06;
        tail.rotation.y = Math.sin(t * 1.9) * 0.18;
      }
    }
  }

  _updateAmbientExtras(dt) {
    this._extraTime += dt;
    if (this._extraParts.halo) {
      this._extraParts.halo.position.y = 0.29 + Math.sin(this._extraTime * 3.2) * 0.015;
      this._extraParts.halo.rotation.z += dt * 1.4;
    }
    if (this._extraParts.robotCore) {
      const s = 1 + Math.sin(this._extraTime * 5.2) * 0.12;
      this._extraParts.robotCore.scale.setScalar(s);
    }
  }
}
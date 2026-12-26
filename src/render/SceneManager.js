import * as THREE from 'three';
import { RENDER } from '../config.js';

export class SceneManager {
  /**
   * @param {HTMLElement} container
   */
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(RENDER.BG_COLOR);
    this.scene.fog = new THREE.Fog(RENDER.FOG_COLOR, RENDER.FOG_NEAR, RENDER.FOG_FAR);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(
      RENDER.FOV,
      width / Math.max(height, 1),
      RENDER.NEAR,
      RENDER.FAR
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, RENDER.MAX_DPR));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);

    this._envRT = null;
    this._setupEnvironment();
    this._setupLights();

    // ヒットストップ・カメラシェイク・打撃VFXの状態管理
    this._hitstopTimer = 0;
    this._shakeTimer = 0;
    this._shakeDuration = 0;
    this._shakeIntensity = 0;
    this._shakeOffset = new THREE.Vector3();

    this._effects = [];
    this._vfxRingGeo = new THREE.RingGeometry(0.14, 0.25, 24);
    this._vfxFlashGeo = new THREE.SphereGeometry(0.15, 12, 10);
    this._vfxSparkGeo = new THREE.BoxGeometry(0.032, 0.032, 0.22);

    this._onResize = this.handleResize.bind(this);
    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('orientationchange', this._onResize, { passive: true });
  }

  /**
   * 体育館の天井灯がフローリングや金属支柱に自然反射する軽量プロシージャル環境マップを生成
   * 起動時に1回だけ焼き込むため、ランタイム負荷はほぼゼロ
   */
  _setupEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0c111b);

    // 体育館の暗めな周囲壁と温かみのある床反射を表現するボックス
    const hallGeo = new THREE.BoxGeometry(30, 14, 38);
    const hallMat = new THREE.MeshBasicMaterial({
      color: 0x18202e,
      side: THREE.BackSide,
    });
    const hallMesh = new THREE.Mesh(hallGeo, hallMat);
    hallMesh.position.y = 7;
    envScene.add(hallMesh);

    // 床の暖色バウンス反射板
    const floorBounceGeo = new THREE.PlaneGeometry(24, 32);
    const floorBounceMat = new THREE.MeshBasicMaterial({ color: 0x5c3f24 });
    const floorBounce = new THREE.Mesh(floorBounceGeo, floorBounceMat);
    floorBounce.rotation.x = -Math.PI / 2;
    floorBounce.position.y = 0.05;
    envScene.add(floorBounce);

    // 天井の高輝度LEDライト帯（フローリングのスペキュラハイライト源）
    const stripGeo = new THREE.PlaneGeometry(2.4, 1.0);
    const stripMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(3.6, 3.45, 3.15),
    });

    const xCols = [-4.2, 4.2];
    const zRows = [-8.5, -3.0, 3.0, 8.5];
    for (const x of xCols) {
      for (const z of zRows) {
        const panel = new THREE.Mesh(stripGeo, stripMat);
        panel.rotation.x = Math.PI / 2;
        panel.position.set(x, 12.2, z);
        envScene.add(panel);
      }
    }

    this._envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this._envRT.texture;
    this.scene.environmentIntensity = 0.65;

    // 一時リソース解放
    hallGeo.dispose();
    hallMat.dispose();
    floorBounceGeo.dispose();
    floorBounceMat.dispose();
    stripGeo.dispose();
    stripMat.dispose();
    pmrem.dispose();
  }

  /**
   * PBR屋内体育館ライティング
   * - HemisphereLight（天井の昼白色＋床の木目バウンス）
   * - 影付き主 DirectionalLight（1024x1024・コート領域へタイトにフィット）
   * - 天井スポット感を生むコート専用 SpotLight × 2（影なし・60fps維持）
   * - 奥行きと立体感を出す寒色リムライト
   */
  _setupLights() {
    // 1. 空間全体の環境光（上：屋内照明の寒色白、下：フローリングの暖色照り返し）
    const hemiLight = new THREE.HemisphereLight(0xdce8ff, 0x4b3522, 0.72);
    hemiLight.position.set(0, 14, 0);
    this.scene.add(hemiLight);

    // 2. メイン天井照明（影生成を担当）
    const dirLight = new THREE.DirectionalLight(0xfff6e8, 1.75);
    dirLight.position.set(4.5, 14.0, 5.5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(RENDER.SHADOW_MAP_SIZE, RENDER.SHADOW_MAP_SIZE);

    // 1024x1024の影解像度を最大限に活かすため、コートと支柱周辺にフラスタムを最適化
    dirLight.shadow.camera.near = 2.0;
    dirLight.shadow.camera.far = 32.0;
    dirLight.shadow.camera.left = -8.5;
    dirLight.shadow.camera.right = 8.5;
    dirLight.shadow.camera.top = 10.5;
    dirLight.shadow.camera.bottom = -10.5;
    dirLight.shadow.bias = -0.0004;
    dirLight.shadow.normalBias = 0.025;
    dirLight.shadow.radius = 2.2;
    this.scene.add(dirLight);

    // 3. 天井スポットライト（自陣・相手陣の中央をくっきり浮かび上がらせ、外周を暗めに落とす）
    const createCourtSpot = (targetZ) => {
      const spot = new THREE.SpotLight(0xfff9f0, 55, 24, Math.PI * 0.34, 0.72, 1.45);
      spot.position.set(0, 10.2, targetZ);
      spot.target.position.set(0, 0, targetZ);
      spot.castShadow = false;
      this.scene.add(spot);
      this.scene.add(spot.target);
      return spot;
    };

    this.playerHalfSpot = createCourtSpot(3.4);
    this.opponentHalfSpot = createCourtSpot(-3.4);

    // 4. ネット・選手シルエットを際立たせる弱めのバックリムライト
    const rimLight = new THREE.DirectionalLight(0x8fb4e8, 0.42);
    rimLight.position.set(-6.0, 7.5, -10.0);
    this.scene.add(rimLight);

    this.lights = {
      hemiLight,
      dirLight,
      rimLight,
      playerHalfSpot: this.playerHalfSpot,
      opponentHalfSpot: this.opponentHalfSpot,
    };
  }

  /**
   * ヒットストップ（強打・ブロック瞬間のタメ演出）を予約
   * @param {number} duration 秒
   */
  triggerHitstop(duration = 0.05) {
    if (!Number.isFinite(duration) || duration <= 0) return;
    this._hitstopTimer = Math.max(this._hitstopTimer, duration);
  }

  /**
   * カメラシェイク演出を予約
   * @param {number} intensity 揺れ幅 (m)
   * @param {number} duration 秒
   */
  triggerCameraShake(intensity = 0.1, duration = 0.15) {
    if (!Number.isFinite(intensity) || intensity <= 0 || !Number.isFinite(duration) || duration <= 0) {
      return;
    }
    if (intensity >= this._shakeIntensity || this._shakeTimer <= 0.02) {
      this._shakeIntensity = intensity;
      this._shakeDuration = duration;
      this._shakeTimer = duration;
    }
  }

  /**
   * サーブ・アタック・ブロック時の衝撃波＆スパークVFXを生成
   * @param {{ x: number, y: number, z: number }} origin
   * @param {Object} [options]
   * @param {number} [options.intensity=1.0]
   * @param {number} [options.color=0xfef08a]
   * @param {number} [options.secondaryColor=0xf97316]
   * @param {THREE.Vector3 | { x: number, y: number, z: number } | null} [options.direction=null]
   */
  spawnImpactEffect(origin, options = {}) {
    if (!origin) return;

    const intensity = THREE.MathUtils.clamp(options.intensity ?? 1.0, 0.35, 2.2);
    const primaryColor = options.color ?? 0xfef08a;
    const secondaryColor = options.secondaryColor ?? 0xf97316;
    const duration = 0.24 + intensity * 0.14;

    const group = new THREE.Group();
    group.position.set(origin.x || 0, origin.y || 0, origin.z || 0);

    // 1. 衝撃波リング
    const ringMat = new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(this._vfxRingGeo, ringMat);
    const dirVec = options.direction
      ? new THREE.Vector3(options.direction.x, options.direction.y, options.direction.z)
      : null;

    if (dirVec && dirVec.lengthSq() > 1e-4) {
      dirVec.normalize();
      ring.lookAt(dirVec);
    } else {
      ring.lookAt(
        this.camera.position.x - group.position.x,
        this.camera.position.y - group.position.y,
        this.camera.position.z - group.position.z
      );
    }
    group.add(ring);

    // 2. 中心フラッシュ球
    const flashMat = new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flash = new THREE.Mesh(this._vfxFlashGeo, flashMat);
    flash.scale.setScalar(0.55 * intensity);
    group.add(flash);

    // 3. 飛散スパーク群
    const sparkCount = Math.round(6 + intensity * 6);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: secondaryColor,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const sparks = [];
    for (let i = 0; i < sparkCount; i++) {
      const spark = new THREE.Mesh(this._vfxSparkGeo, sparkMat);
      const vel = new THREE.Vector3(
        THREE.MathUtils.randFloatSpread(2),
        THREE.MathUtils.randFloatSpread(2),
        THREE.MathUtils.randFloatSpread(2)
      ).normalize();

      if (dirVec) {
        vel.addScaledVector(dirVec, THREE.MathUtils.randFloat(0.25, 0.95)).normalize();
      }
      const speed = (2.4 + Math.random() * 3.8) * Math.sqrt(intensity);
      vel.multiplyScalar(speed);

      spark.lookAt(vel);
      spark.scale.set(0.85, 0.85, 0.7 + intensity * 0.45);
      group.add(spark);
      sparks.push({ mesh: spark, vel });
    }

    this.scene.add(group);
    this._effects.push({
      group,
      ring,
      ringMat,
      flash,
      flashMat,
      sparks,
      sparkMat,
      age: 0,
      duration,
      intensity,
    });
  }

  /**
   * 毎フレーム先頭で呼び出し、ヒットストップ・シェイク・VFXを更新してシミュレーション用 dt を返す
   * @param {number} rawDt
   * @returns {{ simDt: number, rawDt: number, isHitstop: boolean }}
   */
  stepFrame(rawDt) {
    const dt = Math.max(0, Number.isFinite(rawDt) ? rawDt : 0);

    // VFX とカメラシェイクはヒットストップ中も滑らかに進行させる
    this._updateEffects(dt);
    this._updateShake(dt);

    if (this._hitstopTimer > 0) {
      this._hitstopTimer = Math.max(0, this._hitstopTimer - dt);
      return { simDt: 0, rawDt: dt, isHitstop: true };
    }

    return { simDt: dt, rawDt: dt, isHitstop: false };
  }

  _updateShake(dt) {
    if (this._shakeTimer > 0 && this._shakeDuration > 0) {
      this._shakeTimer = Math.max(0, this._shakeTimer - dt);
      const decay = this._shakeTimer / this._shakeDuration;
      const mag = this._shakeIntensity * decay * decay;
      this._shakeOffset.set(
        THREE.MathUtils.randFloatSpread(2) * mag,
        THREE.MathUtils.randFloatSpread(2) * mag,
        THREE.MathUtils.randFloatSpread(1.2) * mag
      );
      if (this._shakeTimer === 0) {
        this._shakeIntensity = 0;
        this._shakeOffset.set(0, 0, 0);
      }
    } else {
      this._shakeOffset.set(0, 0, 0);
    }
  }

  _updateEffects(dt) {
    for (let i = this._effects.length - 1; i >= 0; i--) {
      const fx = this._effects[i];
      fx.age += dt;
      const t = THREE.MathUtils.clamp(fx.age / fx.duration, 0, 1);

      // リング拡大＆フェード
      const ringScale = 0.6 + t * (2.6 + fx.intensity * 1.4);
      fx.ring.scale.setScalar(ringScale);
      fx.ringMat.opacity = (1 - t) * (1 - t) * 0.9;

      // フラッシュ急速減衰
      const flashT = THREE.MathUtils.clamp(t * 2.4, 0, 1);
      fx.flash.scale.setScalar((0.55 + flashT * 1.1) * fx.intensity);
      fx.flashMat.opacity = (1 - flashT) * 0.92;

      // スパーク拡散＆減速
      const drag = Math.exp(-5.5 * dt);
      for (const s of fx.sparks) {
        s.mesh.position.addScaledVector(s.vel, dt);
        s.vel.multiplyScalar(drag);
        s.vel.y -= 4.2 * dt;
      }
      fx.sparkMat.opacity = (1 - t) * 0.95;

      if (fx.age >= fx.duration) {
        this.scene.remove(fx.group);
        fx.ringMat.dispose();
        fx.flashMat.dispose();
        fx.sparkMat.dispose();
        this._effects.splice(i, 1);
      }
    }
  }

  handleResize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (width <= 0 || height <= 0) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, RENDER.MAX_DPR));
    this.renderer.setSize(width, height);
  }

  render() {
    // ▼ 一時的な原因特定用（確認後に削除）
    if (!this._nanChecked) {
      this.scene.traverse((obj) => {
        const geo = obj.geometry;
        if (!geo || geo.type !== 'PlaneGeometry') return;
        const arr = geo.attributes.position?.array;
        if (!arr) return;
        for (let i = 0; i < arr.length; i++) {
          if (Number.isNaN(arr[i])) {
            this._nanChecked = true;
            console.error('NaN PlaneGeometry FOUND:', {
              name: obj.name,
              parentName: obj.parent?.name,
              params: geo.parameters,
              position: obj.position,
              color: obj.material?.color?.getHexString?.(),
              obj,
              parent: obj.parent,
            });
            break;
          }
        }
      });
    }
    const hasShake = this._shakeOffset.lengthSq() > 1e-8;
    if (hasShake) {
      this.camera.position.add(this._shakeOffset);
      this.renderer.render(this.scene, this.camera);
      this.camera.position.sub(this._shakeOffset);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('orientationchange', this._onResize);
    for (const fx of this._effects) {
      this.scene.remove(fx.group);
      fx.ringMat.dispose();
      fx.flashMat.dispose();
      fx.sparkMat.dispose();
    }
    this._effects = [];
    this._vfxRingGeo.dispose();
    this._vfxFlashGeo.dispose();
    this._vfxSparkGeo.dispose();
    if (this._envRT) {
      this._envRT.dispose();
    }
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
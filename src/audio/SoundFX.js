/**
 * Web Audio API プロシージャル音響合成エンジン（外部音源ファイル不要）
 *
 * - スマホブラウザ（iOS Safari / Android Chrome）の AudioContext 自動再生制限を初回操作で確実に解除
 * - 軽量プロシージャル体育館リバーブ + マスターコンプレッサー内蔵
 * - セパタクロー特有の乾いた中空打球音「パコーン！」、ローリング風切り＆重低音、
 *   ブロック衝突音、審判ホイッスル、体育館歓声、スポーツ中継UIタップ音をすべてリアルタイム合成
 */

const AUDIO_STORAGE_KEY = 'sepak_takraw_3d_audio_v1';

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.reverbNode = null;
    this.reverbSend = null;
    this.noiseBuffer = null;

    this.unlocked = false;
    this.muted = this._loadMutedState();
    this.masterVolume = 0.85;

    this._uiListenersAttached = false;
    this._lastUiTapTime = 0;

    this._bindUnlockListeners();
  }

  /* ========================================================================
   * AudioContext 初期化 & モバイル自動再生制限解除
   * ======================================================================== */

  _loadMutedState() {
    try {
      const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed?.muted);
    } catch {
      return false;
    }
  }

  _saveMutedState() {
    try {
      window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({ muted: this.muted }));
    } catch {
      // ignore storage errors
    }
  }

  _bindUnlockListeners() {
    const unlockHandler = () => {
      this.unlock();
      if (this.unlocked && this.ctx && this.ctx.state === 'running') {
        window.removeEventListener('pointerdown', unlockHandler, true);
        window.removeEventListener('touchstart', unlockHandler, true);
        window.removeEventListener('mousedown', unlockHandler, true);
        window.removeEventListener('keydown', unlockHandler, true);
        window.removeEventListener('click', unlockHandler, true);
      }
    };

    window.addEventListener('pointerdown', unlockHandler, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockHandler, { capture: true, passive: true });
    window.addEventListener('mousedown', unlockHandler, { capture: true, passive: true });
    window.addEventListener('keydown', unlockHandler, { capture: true, passive: true });
    window.addEventListener('click', unlockHandler, { capture: true, passive: true });

    // スマホでバックグラウンドから復帰した際に suspended に戻るのを防ぐ
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    });
  }

  /**
   * ユーザー操作イベント内から呼び出して AudioContext を起動・解除する
   */
  unlock() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx({ latencyHint: 'interactive' });
        this._buildMasterBus();
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      // iOS Safari / WebKit 対策: 1サンプルの無音バッファを同期再生して出力ルートを確実に開く
      if (!this.unlocked) {
        const silentBuf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(this.ctx.destination);
        src.start(0);
        src.onended = () => src.disconnect();
        this.unlocked = true;
      }

      return true;
    } catch {
      return false;
    }
  }

  _ensureReady() {
    if (this.muted) return false;
    if (!this.ctx) {
      // 未生成の場合は生成を試みる（ユーザー操作直後ならそのまま鳴る）
      this.unlock();
    }
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx.state === 'running';
  }

  _buildMasterBus() {
    const ctx = this.ctx;

    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -10;
    this.compressor.knee.value = 14;
    this.compressor.ratio.value = 6;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.16;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;

    // 体育館の軽い残響（約0.52秒の指数減衰ステレオIR）
    this.reverbNode = ctx.createConvolver();
    this.reverbNode.buffer = this._createGymImpulseResponse(0.52, 3.2);

    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.24;

    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 3400;

    this.reverbSend.connect(this.reverbNode);
    this.reverbNode.connect(reverbFilter);
    reverbFilter.connect(this.compressor);

    this.compressor.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // 使い回し用の2秒ホワイトノイズバッファ
    this.noiseBuffer = this._createNoiseBuffer(2.0);
  }

  _createNoiseBuffer(seconds) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _createGymImpulseResponse(durationSec, decayPower) {
    const ctx = this.ctx;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // 初期反射（体育館の壁・天井）＋拡散テイル
        const env = Math.pow(1 - t, decayPower);
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
      // 体育館フローリング＆壁の初期反射スパイクを軽く付与
      const early1 = Math.floor(ctx.sampleRate * (0.014 + ch * 0.003));
      const early2 = Math.floor(ctx.sampleRate * (0.031 + ch * 0.004));
      if (early1 < length) data[early1] += 0.42;
      if (early2 < length) data[early2] += 0.28;
    }
    return impulse;
  }

  _connectOutput(node, reverbAmount = 0.25) {
    node.connect(this.compressor);
    if (reverbAmount > 0 && this.reverbSend) {
      const wet = this.ctx.createGain();
      wet.gain.value = reverbAmount;
      node.connect(wet);
      wet.connect(this.reverbSend);
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this._saveMutedState();
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, now, 0.015);
    }
    return this.muted;
  }

  toggleMute() {
    const next = this.setMuted(!this.muted);
    if (!next) {
      this.unlock();
      this.playUiTap('confirm');
    }
    return next;
  }

  isMuted() {
    return this.muted;
  }

  setMasterVolume(vol) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.02);
    }
  }

  /* ========================================================================
   * 1. セパタクロー特有の乾いた打球音「パコーン！」
   * ======================================================================== */

  /**
   * @param {'receive' | 'toss' | 'serve' | 'tap' | 'scissors' | 'rolling'} [type='serve']
   * @param {number} [intensity=1.0]
   */
  playBallHit(type = 'serve', intensity = 1.0) {
    if (!this._ensureReady()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const power = Math.max(0.35, Math.min(1.4, intensity));

    // 種別ごとの音色チューニング（中空籐球の共鳴周波数と乾いたアタック）
    const presets = {
      receive:  { bodyF: 430, overF: 940,  snapF: 2300, snapQ: 2.2, thumpF: 155, bodyLen: 0.075, gain: 0.56, rev: 0.24 },
      toss:     { bodyF: 520, overF: 1120, snapF: 2650, snapQ: 2.4, thumpF: 170, bodyLen: 0.070, gain: 0.48, rev: 0.22 },
      tap:      { bodyF: 590, overF: 1280, snapF: 3100, snapQ: 2.0, thumpF: 185, bodyLen: 0.085, gain: 0.72, rev: 0.28 },
      serve:    { bodyF: 545, overF: 1210, snapF: 3350, snapQ: 1.8, thumpF: 205, bodyLen: 0.115, gain: 0.94, rev: 0.42 },
      scissors: { bodyF: 575, overF: 1320, snapF: 3600, snapQ: 1.7, thumpF: 220, bodyLen: 0.120, gain: 0.98, rev: 0.46 },
      rolling:  { bodyF: 600, overF: 1380, snapF: 3850, snapQ: 1.5, thumpF: 240, bodyLen: 0.135, gain: 1.05, rev: 0.52 },
    };
    const p = presets[type] || presets.serve;

    const bus = ctx.createGain();
    bus.gain.value = p.gain * power;
    this._connectOutput(bus, p.rev);

    // 微妙なピッチランダムで連続打球時の機械感を消す
    const jitter = 0.96 + Math.random() * 0.08;

    // Layer A: 中空ボールの胴鳴り（"コーン" の核：2モード共鳴）
    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(p.bodyF * 1.38 * jitter, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(p.bodyF * 0.86 * jitter, now + p.bodyLen);

    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'bandpass';
    bodyFilter.frequency.setValueAtTime(p.bodyF * 1.15 * jitter, now);
    bodyFilter.Q.value = 3.2;

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.9, now + 0.003);
    bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + p.bodyLen);

    bodyOsc.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(bus);
    bodyOsc.start(now);
    bodyOsc.stop(now + p.bodyLen + 0.02);

    // Layer B: プラスチック籐の硬質倍音リング（乾いた響き）
    const overOsc = ctx.createOscillator();
    overOsc.type = 'sine';
    overOsc.frequency.setValueAtTime(p.overF * 1.14 * jitter, now);
    overOsc.frequency.exponentialRampToValueAtTime(p.overF * 0.92 * jitter, now + p.bodyLen * 0.85);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(0.42, now + 0.002);
    overGain.gain.exponentialRampToValueAtTime(0.0008, now + p.bodyLen * 0.85);

    overOsc.connect(overGain);
    overGain.connect(bus);
    overOsc.start(now);
    overOsc.stop(now + p.bodyLen);

    // Layer C: シューズと硬質球が弾ける瞬間アタック（"パッ！"）
    const snapSrc = ctx.createBufferSource();
    snapSrc.buffer = this.noiseBuffer;

    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(p.snapF * jitter, now);
    snapFilter.Q.value = p.snapQ;

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.0001, now);
    snapGain.gain.linearRampToValueAtTime(1.15, now + 0.0018);
    snapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);

    snapSrc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(bus);
    snapSrc.start(now, Math.random() * 0.8, 0.04);

    // Layer D: 蹴り込みの低中域パンチ
    const thumpOsc = ctx.createOscillator();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(p.thumpF * jitter, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(58, now + 0.065);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, now);
    thumpGain.gain.linearRampToValueAtTime(0.65, now + 0.003);
    thumpGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(bus);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.08);
  }

  /* ========================================================================
   * 2. ローリング時の風切り音＋重低音インパクト
   * ======================================================================== */

  /**
   * 空中回転（ローリング予備動作）の鋭い風切り音
   */
  playRollingWindup() {
    if (!this._ensureReady()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.34;

    const bus = ctx.createGain();
    bus.gain.value = 0.72;
    this._connectOutput(bus, 0.28);

    // 風切りノイズ（バンドパス高速スイープ）
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.6;
    bp.frequency.setValueAtTime(280, now);
    bp.frequency.exponentialRampToValueAtTime(2150, now + dur * 0.62);
    bp.frequency.exponentialRampToValueAtTime(620, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.88, now + dur * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(bus);
    noise.start(now, Math.random() * 0.5, dur + 0.05);

    // 回転のうねり（低域の空気圧スウェル）
    const spinOsc = ctx.createOscillator();
    spinOsc.type = 'sine';
    spinOsc.frequency.setValueAtTime(95, now);
    spinOsc.frequency.exponentialRampToValueAtTime(210, now + dur * 0.75);

    const spinGain = ctx.createGain();
    spinGain.gain.setValueAtTime(0.0001, now);
    spinGain.gain.linearRampToValueAtTime(0.28, now + dur * 0.5);
    spinGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    spinOsc.connect(spinGain);
    spinGain.connect(bus);
    spinOsc.start(now);
    spinOsc.stop(now + dur + 0.02);
  }

  /**
   * ローリングスパイク炸裂音（乾いた強打音「パコーン！」＋重低音サブベース＋高速風切り）
   */
  playRollingImpact() {
    if (!this._ensureReady()) return;
    // 1. 最高強度の乾いた打球音
    this.playBallHit('rolling', 1.15);

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const bus = ctx.createGain();
    bus.gain.value = 0.92;
    this._connectOutput(bus, 0.42);

    // 2. 重低音サブベース・ドロップ（ヒットストップと噛み合う迫力）
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(142, now);
    subOsc.frequency.exponentialRampToValueAtTime(34, now + 0.34);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(1.0, now + 0.006);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);

    subOsc.connect(subGain);
    subGain.connect(bus);
    subOsc.start(now);
    subOsc.stop(now + 0.4);

    // 3. 迫力ある低中域倍音パンチ（スマホスピーカーでも重低音を感じさせる）
    const punchOsc = ctx.createOscillator();
    punchOsc.type = 'triangle';
    punchOsc.frequency.setValueAtTime(240, now);
    punchOsc.frequency.exponentialRampToValueAtTime(68, now + 0.16);

    const punchFilter = ctx.createBiquadFilter();
    punchFilter.type = 'lowpass';
    punchFilter.frequency.value = 420;

    const punchGain = ctx.createGain();
    punchGain.gain.setValueAtTime(0.0001, now);
    punchGain.gain.linearRampToValueAtTime(0.52, now + 0.004);
    punchGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);

    punchOsc.connect(punchFilter);
    punchFilter.connect(punchGain);
    punchGain.connect(bus);
    punchOsc.start(now);
    punchOsc.stop(now + 0.21);

    // 4. 強打直後の鋭い空気裂き（シューッ！）
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = this.noiseBuffer;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.Q.value = 1.4;
    airFilter.frequency.setValueAtTime(2600, now);
    airFilter.frequency.exponentialRampToValueAtTime(520, now + 0.24);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, now);
    airGain.gain.linearRampToValueAtTime(0.46, now + 0.012);
    airGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.25);

    airSrc.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(bus);
    airSrc.start(now, Math.random() * 0.7, 0.28);
  }

  /**
   * 汎用スイング／風切り音（サーブ・シザース・タップ用）
   */
  playWhoosh(intensity = 0.65) {
    if (!this._ensureReady()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.16 + intensity * 0.1;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.0;
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(1650 + intensity * 700, now + dur * 0.55);
    bp.frequency.exponentialRampToValueAtTime(480, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.32 * intensity, now + dur * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    noise.connect(bp);
    bp.connect(gain);
    this._connectOutput(gain, 0.16);
    noise.start(now, Math.random() * 0.8, dur + 0.04);
  }

  /**
   * ブロック・ジャンプ踏み切り音（体育館シューズの軽いキュッ＆踏み切り）
   */
  playJump(intensity = 0.7) {
    if (!this._ensureReady()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 体育館フローリングのシューズ踏み切りキュッ音
    const squeak = ctx.createOscillator();
    squeak.type = 'sine';
    squeak.frequency.setValueAtTime(2150, now);
    squeak.frequency.exponentialRampToValueAtTime(2750, now + 0.045);

    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.0001, now);
    sGain.gain.linearRampToValueAtTime(0.075 * intensity, now + 0.008);
    sGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);

    squeak.connect(sGain);
    this._connectOutput(sGain, 0.25);
    squeak.start(now);
    squeak.stop(now + 0.065);

    // 軽い踏み込み低音
    const step = ctx.createOscillator();
    step.type = 'sine';
    step.frequency.setValueAtTime(110, now);
    step.frequency.exponentialRampToValueAtTime(52, now + 0.07);

    const stGain = ctx.createGain();
    stGain.gain.setValueAtTime(0.0001, now);
    stGain.gain.linearRampToValueAtTime(0.24 * intensity, now + 0.005);
    stGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.08);

    step.connect(stGain);
    this._connectOutput(stGain, 0.2);
    step.start(now);
    step.stop(now + 0.09);
  }

  /* ========================================================================
   * 3. ブロック衝突音・ネット接触音・床バウンド音
   * ======================================================================== */

  /**
   * @param {'stuff_block' | 'one_touch' | 'blast_through'} outcome
   */
  playBlockCollision(outcome = 'stuff_block') {
    if (!this._ensureReady()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const bus = ctx.createGain();
    bus.gain.value = outcome === 'one_touch' ? 0.65 : 1.0;
    this._connectOutput(bus, 0.45);

    if (outcome === 'one_touch') {
      // かすめた軽い弾き音
      this.playBallHit('tap', 0.65);
      const ping = ctx.createOscillator();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(980, now);
      ping.frequency.exponentialRampToValueAtTime(640, now + 0.09);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.1);

      ping.connect(g);
      g.connect(bus);
      ping.start(now);
      ping.stop(now + 0.11);
      return;
    }

    // stuff_block / blast_through: 背面ブロック壁に激突する重いドスン＋硬質反射
    const heavyThud = ctx.createOscillator();
    heavyThud.type = 'sine';
    heavyThud.frequency.setValueAtTime(outcome === 'blast_through' ? 165 : 130, now);
    heavyThud.frequency.exponentialRampToValueAtTime(36, now + 0.26);

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.0001, now);
    thudGain.gain.linearRampToValueAtTime(0.95, now + 0.004);
    thudGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);

    heavyThud.connect(thudGain);
    thudGain.connect(bus);
    heavyThud.start(now);
    heavyThud.stop(now + 0.3);

    // 衝突ノイズ（靴底・身体への直撃感）
    const slap = ctx.createBufferSource();
    slap.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(outcome === 'blast_through' ? 2400 : 1450, now);
    bp.Q.value = 1.2;

    const slapGain = ctx.createGain();
    slapGain.gain.setValueAtTime(0.0001, now);
    slapGain.gain.linearRampToValueAtTime(0.9, now + 0.003);
    slapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);

    slap.connect(bp);
    bp.connect(slapGain);
    slapGain.connect(bus);
    slap.start(now, Math.random() * 0.5, 0.12);

    // 2重跳ね返りの中空ボール音（18ms遅れでブロック反発感を演出）
    const rebound = ctx.createOscillator();
    rebound.type = 'triangle';
    rebound.frequency.setValueAtTime(outcome === 'blast_through' ? 760 : 520, now + 0.016);
    rebound.frequency.exponentialRampToValueAtTime(320, now + 0.14);

    const rebGain = ctx.createGain();
    rebGain.gain.setValueAtTime(0.0001, now + 0.016);
    rebGain.gain.linearRampToValueAtTime(0.62, now + 0.02);
    rebGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.15);

    rebound.connect(rebGain);
    rebGain.connect(bus);
    rebound.start(now + 0.016);
    rebound.stop(now + 0.17);
  }

  /**
   * ネット衝突・ネットイン音
   * @param {'net_fault' | 'net_cord'} netType
   */
  playNetHit(netType = 'net_fault') {
    if (!this._ensureReady()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const isCord = netType === 'net_cord';
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isCord ? 420 : 195, now);
    osc.frequency.exponentialRampToValueAtTime(isCord ? 240 : 88, now + 0.18);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(isCord ? 0.52 : 0.62, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.2);

    osc.connect(g);
    this._connectOutput(g, 0.3);
    osc.start(now);
    osc.stop(now + 0.22);

    // 網の揺れノイズ
    const mesh = ctx.createBufferSource();
    mesh.buffer = this.noiseBuffer;

    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = isCord ? 1900 : 820;
    f.Q.value = 1.6;

    const mg = ctx.createGain();
    mg.gain.setValueAtTime(0.0001, now);
    mg.gain.linearRampToValueAtTime(0.45, now + 0.006);
    mg.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);

    mesh.connect(f);
    f.connect(mg);
    this._connectOutput(mg, 0.25);
    mesh.start(now, Math.random() * 0.5, 0.19);
  }

  /**
   * 木床体育館のバウンド音（「コンッ」）
   */
  playFloorBounce(intensity = 0.8) {
    if (!this._ensureReady()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const p = Math.max(0.15, Math.min(1.0, intensity));

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480 * (0.95 + Math.random() * 0.1), now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.055);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.45 * p, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);

    osc.connect(gain);
    this._connectOutput(gain, 0.35);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /* ========================================================================
   * 4. 審判ホイッスル（エンドウ豆トリル変調つき）
   * ======================================================================== */

  /**
   * @param {'point' | 'serve_ready' | 'set_end' | 'match_end'} [pattern='point']
   */
  playWhistle(pattern = 'point') {
    if (!this._ensureReady()) return;
    const now = this.ctx.currentTime;

    if (pattern === 'serve_ready') {
      this._scheduleWhistleBlast(now, 0.13, 3020, 0.36);
      return;
    }
    if (pattern === 'point') {
      this._scheduleWhistleBlast(now + 0.05, 0.34, 2960, 0.46);
      return;
    }
    if (pattern === 'set_end') {
      this._scheduleWhistleBlast(now + 0.04, 0.16, 2980, 0.46);
      this._scheduleWhistleBlast(now + 0.28, 0.48, 3040, 0.5);
      return;
    }
    if (pattern === 'match_end') {
      this._scheduleWhistleBlast(now + 0.04, 0.14, 2960, 0.48);
      this._scheduleWhistleBlast(now + 0.24, 0.14, 2980, 0.48);
      this._scheduleWhistleBlast(now + 0.46, 0.68, 3060, 0.52);
    }
  }

  _scheduleWhistleBlast(startTime, duration, baseFreq, volume) {
    const ctx = this.ctx;
    const endTime = startTime + duration;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, startTime);
    bus.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    bus.gain.setValueAtTime(volume * 0.94, Math.max(startTime + 0.025, endTime - 0.045));
    bus.gain.exponentialRampToValueAtTime(0.0008, endTime + 0.03);
    this._connectOutput(bus, 0.5);

    // 主トーン + 近接倍音（審判ホイッスル特有の鋭い唸り）
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq * 0.96, startTime);
    osc1.frequency.linearRampToValueAtTime(baseFreq, startTime + 0.03);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq * 1.035, startTime);

    // ホイッスル内のコルク豆による 36Hz FM トリル
    const trillLfo = ctx.createOscillator();
    trillLfo.type = 'sine';
    trillLfo.frequency.value = 36;

    const trillDepth = ctx.createGain();
    trillDepth.gain.value = 78;
    trillLfo.connect(trillDepth);
    trillDepth.connect(osc1.frequency);
    trillDepth.connect(osc2.frequency);

    // AM（音量揺れ）も軽くかける
    const amGain = ctx.createGain();
    amGain.gain.value = 0.85;
    const amDepth = ctx.createGain();
    amDepth.gain.value = 0.16;
    trillLfo.connect(amDepth);
    amDepth.connect(amGain.gain);

    // 息の吹き込みノイズ
    const breath = ctx.createBufferSource();
    breath.buffer = this.noiseBuffer;
    const breathFilter = ctx.createBiquadFilter();
    breathFilter.type = 'bandpass';
    breathFilter.frequency.value = baseFreq * 1.1;
    breathFilter.Q.value = 5.0;
    const breathGain = ctx.createGain();
    breathGain.gain.value = 0.22;

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.35;

    osc1.connect(amGain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(amGain);
    breath.connect(breathFilter);
    breathFilter.connect(breathGain);
    breathGain.connect(amGain);
    amGain.connect(bus);

    osc1.start(startTime);
    osc2.start(startTime);
    trillLfo.start(startTime);
    breath.start(startTime, Math.random() * 0.6, duration + 0.04);

    osc1.stop(endTime + 0.04);
    osc2.stop(endTime + 0.04);
    trillLfo.stop(endTime + 0.04);
  }

  /* ========================================================================
   * 5. 得点時の体育館歓声（多帯域フォルマント＋拍手粒子）
   * ======================================================================== */

  /**
   * @param {number} [intensity=0.85] 0.5〜1.3
   * @param {boolean} [isPositive=true] 自陣得点か相手得点か
   */
  playCrowdCheer(intensity = 0.85, isPositive = true) {
    if (!this._ensureReady()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.08;
    const p = Math.max(0.4, Math.min(1.3, intensity));
    const dur = isPositive ? 1.15 + p * 0.45 : 0.72;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime((isPositive ? 0.52 : 0.3) * p, now + 0.16);
    bus.gain.setValueAtTime((isPositive ? 0.46 : 0.24) * p, now + dur * 0.5);
    bus.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    this._connectOutput(bus, 0.58);

    // 観客の声帯フォルマント帯域（ワァーッ！ / オォー…）
    const formants = isPositive
      ? [
          { fStart: 420,  fEnd: 560,  q: 2.2, g: 0.42 },
          { fStart: 880,  fEnd: 1180, q: 2.8, g: 0.48 },
          { fStart: 1650, fEnd: 2150, q: 3.0, g: 0.34 },
          { fStart: 2700, fEnd: 3100, q: 2.5, g: 0.2 },
        ]
      : [
          { fStart: 360,  fEnd: 290,  q: 2.4, g: 0.48 },
          { fStart: 760,  fEnd: 610,  q: 3.0, g: 0.42 },
          { fStart: 1350, fEnd: 1050, q: 2.8, g: 0.22 },
        ];

    for (const fm of formants) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = fm.q;
      bp.frequency.setValueAtTime(fm.fStart, now);
      bp.frequency.exponentialRampToValueAtTime(fm.fEnd, now + dur * 0.65);

      const fg = ctx.createGain();
      fg.gain.value = fm.g;

      src.connect(bp);
      bp.connect(fg);
      fg.connect(bus);
      src.start(now, Math.random() * 1.2);
      src.stop(now + dur + 0.06);
    }

    // 自陣得点時はパラパラと広がる体育館の拍手粒子を追加
    if (isPositive) {
      const clapCount = Math.round(7 + p * 6);
      for (let i = 0; i < clapCount; i++) {
        const t = now + 0.06 + Math.random() * (dur * 0.72);
        const clapSrc = ctx.createBufferSource();
        clapSrc.buffer = this.noiseBuffer;

        const cFilter = ctx.createBiquadFilter();
        cFilter.type = 'bandpass';
        cFilter.frequency.value = 1350 + Math.random() * 1200;
        cFilter.Q.value = 2.4;

        const cGain = ctx.createGain();
        cGain.gain.setValueAtTime(0.0001, t);
        cGain.gain.linearRampToValueAtTime(0.18 * p, t + 0.004);
        cGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.042);

        clapSrc.connect(cFilter);
        cFilter.connect(cGain);
        cGain.connect(bus);
        clapSrc.start(t, Math.random() * 1.0, 0.055);
      }
    }
  }

  /* ========================================================================
   * 6. UIタップ音（スポーツ中継風のソリッドなタクタイル音）
   * ======================================================================== */

  /**
   * @param {'tap' | 'confirm' | 'upgrade' | 'cancel' | 'switch' | 'error'} [kind='tap']
   */
  playUiTap(kind = 'tap') {
    if (!this._ensureReady()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (kind === 'error') {
      this._playToneBlip(now, 190, 140, 0.065, 0.24, 'triangle');
      this._playToneBlip(now + 0.075, 165, 120, 0.075, 0.22, 'triangle');
      return;
    }

    if (kind === 'cancel') {
      this._playToneBlip(now, 540, 340, 0.055, 0.2, 'triangle');
      return;
    }

    if (kind === 'switch') {
      this._playToneBlip(now, 640, 960, 0.05, 0.22, 'sine');
      return;
    }

    if (kind === 'confirm') {
      this._playToneBlip(now, 720, 920, 0.045, 0.22, 'triangle');
      this._playToneBlip(now + 0.048, 1080, 1280, 0.085, 0.24, 'sine');
      return;
    }

    if (kind === 'upgrade') {
      this._playToneBlip(now, 660, 660, 0.06, 0.22, 'triangle');
      this._playToneBlip(now + 0.055, 880, 880, 0.07, 0.24, 'triangle');
      this._playToneBlip(now + 0.115, 1320, 1340, 0.13, 0.26, 'sine');
      return;
    }

    // 標準タップ: ソリッドな短クリック
    this._playToneBlip(now, 880, 560, 0.036, 0.2, 'triangle');
  }

  _playToneBlip(startTime, freqStart, freqEnd, duration, volume, type = 'triangle') {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + duration);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(g);
    this._connectOutput(g, 0.06);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.015);
  }

  /**
   * メニュー・モーダル・ボタン全般のクリックを自動検知してUIタップ音を鳴らす
   */
  attachGlobalUiListeners() {
    if (this._uiListenersAttached) return;
    this._uiListenersAttached = true;

    document.addEventListener(
      'pointerdown',
      (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        const btn = target.closest('button');
        if (!btn) return;

        // AudioContext 未解除ならこの操作で即解除
        this.unlock();

        const nowMs = performance.now();
        if (nowMs - this._lastUiTapTime < 45) return;
        this._lastUiTapTime = nowMs;

        if (btn.disabled || btn.classList.contains('is-locked')) {
          this.playUiTap('error');
          return;
        }

        const action = btn.dataset.action || '';
        if (action === 'apply-upgrade') {
          this.playUiTap('upgrade');
        } else if (action === 'start-match' || action === 'next-stage' || action === 'rematch') {
          this.playUiTap('confirm');
        } else if (action === 'back' || action === 'cancel' || action === 'clear-preview') {
          this.playUiTap('cancel');
        } else if (btn.id !== 'st-audio-toggle-btn') {
          this.playUiTap('tap');
        }
      },
      { capture: true, passive: true }
    );
  }
}
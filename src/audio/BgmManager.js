/**
 * ステージ別BGMマネージャー
 * - デフォルトでは Web Audio API によるプロシージャルBGM（外部ファイル不要）を再生
 * - CUSTOM_TRACK_URLS に mp3/ogg パスを設定すると、そのステージだけ実音声ファイル再生に切替可能
 * - ブラウザの自動再生制限に対応（最初のクリック／キー入力で自動解禁）
 */
export class BgmManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.delayFeedback = null;
    this.delayWet = null;
    this.noiseBuffer = null;

    this.volume = 0.28;
    this.muted = false;
    this.currentTrackKey = null;
    this.desiredTrackKey = 'menu';

    // スケジューラ状態
    this._timerId = null;
    this._stepIndex = 0;
    this._nextStepTime = 0;
    this._isUnlocked = false;
    this._duckMultiplier = 1.0;
    this.endlessWins = 0; // エンドレスモードの連勝数（0 = 通常）

    // 外部MP3差し替え用（使いたいステージだけパスを入れると自動で使用されます）
    // 例: stage_6_thailand: './assets/bgm/thailand.mp3'
    this.customTrackUrls = {
      // menu: './assets/bgm/menu.mp3',
      // stage_1_local: './assets/bgm/local.mp3',
      // stage_2_japan: './assets/bgm/japan.mp3',
      // stage_3_indonesia: './assets/bgm/indonesia.mp3',
      // stage_4_korea: './assets/bgm/korea.mp3',
      // stage_5_malaysia: './assets/bgm/malaysia.mp3',
      // stage_6_thailand: './assets/bgm/thailand.mp3',
      // stage_7_alien: './assets/bgm/space.mp3',
    };
    this._htmlAudio = null;

    this._tracks = this._defineTracks();
    this._bindUnlockEvents();
  }

  /**
   * 再生するトラックを指定（'menu' または各ステージID）
   * @param {string} stageOrKey
   */
  play(stageOrKey) {
    const key = this._resolveTrackKey(stageOrKey);
    this.desiredTrackKey = key;

    if (!this._isUnlocked) {
      return;
    }
    if (this.currentTrackKey === key && (this._timerId || this._htmlAudio)) {
      return;
    }

    this._startTrack(key);
  }

  stop() {
    this.currentTrackKey = null;
    if (this._timerId) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
    if (this._htmlAudio) {
      this._htmlAudio.pause();
      this._htmlAudio.currentTime = 0;
      this._htmlAudio = null;
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val) || 0));
    this._applyGain();
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    this._applyGain();
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  /**
   * 得点歓声・試合終了時などにBGMを一瞬だけ少し下げて効果音を引き立てる
   */
  duck(ratio = 0.45, durationSec = 1.4) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const base = this.volume;
    const target = Math.max(0.0001, base * ratio);

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + 0.08);
    this.masterGain.gain.linearRampToValueAtTime(base, now + durationSec);
  }

  /**
   * エンドレスモードの勝数に応じてBGMの激しさ（BPM・手数・音圧・転調）を動的に変化させる
   * 通常モードに戻すときは setEndlessWins(0) を呼ぶ
   */
  setEndlessWins(wins = 0) {
    this.endlessWins = Math.max(0, Math.floor(Number(wins) || 0));

    // 外部MP3再生中もわずかにテンポアップさせる
    if (this._htmlAudio) {
      this._htmlAudio.playbackRate = 1 + Math.min(0.18, this.endlessWins * 0.022);
    }

    // ディレイを現在のBPMへ滑らかに追従
    if (this.ctx && this.delayNode && this.currentTrackKey) {
      const track = this._tracks[this.currentTrackKey] || this._tracks.menu;
      const stepDur = this._getEffectiveStepDur(track);
      this.delayNode.delayTime.setTargetAtTime(Math.min(0.95, stepDur * 3), this.ctx.currentTime, 0.08);
    }
  }

  _getEffectiveStepDur(track) {
    // 1勝ごとに +3 BPM（最大 +24 BPM）
    const bpmBoost = Math.min(24, this.endlessWins * 3);
    return 60 / (track.bpm + bpmBoost) / 4;
  }

  

  /* ==========================================================================
   * AudioContext 初期化・自動再生ロック解除
   * ========================================================================== */

  _bindUnlockEvents() {
    const unlock = () => {
      if (this._isUnlocked) return;
      this._initAudioContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this._isUnlocked = true;
      if (this.desiredTrackKey) {
        this._startTrack(this.desiredTrackKey);
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  _initAudioContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    // マスターバス（軽いコンプレッサー＋マスターボリューム）
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.01;
    comp.release.value = 0.18;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.volume;

    comp.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    this._busInput = comp;

    // 空間感用のステレオ風ディレイバス
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.25;
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = 0.24;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2400;
    this.delayWet = this.ctx.createGain();
    this.delayWet.gain.value = 0.18;

    this.delayNode.connect(delayFilter);
    delayFilter.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    delayFilter.connect(this.delayWet);
    this.delayWet.connect(this._busInput);

    // ドラム用ホワイトノイズバッファ
    const sampleRate = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sampleRate * 0.5, sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  _applyGain() {
    const vol = this.muted ? 0 : this.volume;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.04);
    }
    if (this._htmlAudio) {
      this._htmlAudio.volume = vol;
      this._htmlAudio.muted = this.muted;
    }
  }

  _resolveTrackKey(input) {
    const k = String(input || 'menu').toLowerCase();
    if (k === 'menu' || k === 'title') return 'menu';
    if (k.includes('japan') || k === '2') return 'stage_2_japan';
    if (k.includes('indonesia') || k === '3') return 'stage_3_indonesia';
    if (k.includes('korea') || k === '4') return 'stage_4_korea';
    if (k.includes('malaysia') || k === '5') return 'stage_5_malaysia';
    if (k.includes('thailand') || k === '6') return 'stage_6_thailand';
    if (k.includes('alien') || k.includes('space') || k === '7') return 'stage_7_alien';
    if (k.includes('local') || k === '1') return 'stage_1_local';
    return 'menu';
  }

  _startTrack(key) {
    this.stop();
    this.currentTrackKey = key;

    // 外部MP3ファイルが指定されていればそちらを再生
    const customUrl = this.customTrackUrls[key];
    if (customUrl) {
      const audio = new Audio(customUrl);
      audio.loop = true;
      audio.volume = this.muted ? 0 : this.volume;
      audio.muted = this.muted;
      audio.play().catch(() => {
        // 読込失敗時は自動でシンセBGMへフォールバック
        this._startSynthTrack(key);
      });
      this._htmlAudio = audio;
      return;
    }

    this._startSynthTrack(key);
  }

  _startSynthTrack(key) {
    this._initAudioContext();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const track = this._tracks[key] || this._tracks.menu;
    const initStepDur = this._getEffectiveStepDur(track);

    this.delayNode.delayTime.setValueAtTime(Math.min(0.95, initStepDur * 3), this.ctx.currentTime);
    this.delayWet.gain.setValueAtTime(track.delayWet ?? 0.18, this.ctx.currentTime);

    const now = this.ctx.currentTime;
    const targetVol = this.muted ? 0 : this.volume;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(targetVol, now + 0.35);

    this._stepIndex = 0;
    this._nextStepTime = now + 0.06;

    this._timerId = setInterval(() => {
      if (!this.ctx || this.currentTrackKey !== key) return;
      const lookahead = 0.14;
      while (this._nextStepTime < this.ctx.currentTime + lookahead) {
        const stepDur = this._getEffectiveStepDur(track);
        this._scheduleStep(track, this._stepIndex, this._nextStepTime, stepDur);
        this._nextStepTime += stepDur;
        this._stepIndex = (this._stepIndex + 1) % 64;
      }
    }, 25);
  }

  /* ==========================================================================
   * ステップ再生＆シンセ楽器群
   * ========================================================================== */

  _midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  _scheduleStep(track, step64, time, stepDur) {
    const bar = Math.floor(step64 / 16);
    const s16 = step64 % 16;
    const chord = track.chords[bar % track.chords.length];
    const wins = this.endlessWins;

    // 7勝以上で半音転調（+1）、10勝以上で全音転調（+2）してクライマックス演出
    const transpose = wins >= 10 ? 2 : wins >= 7 ? 1 : 0;
    const drive = Math.min(1, wins / 6); // 0.0 〜 1.0 の激しさ係数

    // 1. ドラム（勝数が増えるほどビートが細かく攻撃的に）
    let kickVel = track.kick[s16] || 0;
    if (wins >= 2 && (s16 === 6 || s16 === 14)) kickVel = Math.max(kickVel, 0.72);
    if (wins >= 5 && s16 % 4 === 0) kickVel = Math.max(kickVel, 0.92); // 4つ打ち強調
    if (kickVel > 0) {
      this._playKick(time, kickVel * (1 + drive * 0.2), wins >= 4 ? 'synth' : track.drumStyle);
    }

    let snareVel = track.snare[s16] || 0;
    if (wins >= 3 && s16 === 15 && bar === 3) snareVel = Math.max(snareVel, 0.85); // 小節末フィル
    if (wins >= 6 && s16 === 14 && bar === 3) snareVel = Math.max(snareVel, 0.7);
    if (snareVel > 0) {
      this._playSnare(time, snareVel * (1 + drive * 0.18), track.drumStyle);
    }

    let hatVel = track.hat[s16] || 0;
    if (wins >= 1 && hatVel === 0 && s16 % 2 === 1) hatVel = 0.36 + drive * 0.25; // 16分刻み解禁
    if (hatVel > 0) {
      const isOpen = s16 % 4 === 2 || (wins >= 4 && s16 === 14);
      this._playHat(time, hatVel, isOpen);
    }

    if (track.perc && track.perc[s16]) {
      this._playPerc(time, track.perc[s16] + transpose, track.drumStyle);
    } else if (wins >= 4 && (s16 === 3 || s16 === 11)) {
      // 4勝以上で疾走パーカッション追加
      this._playPerc(time, chord.root + 19 + transpose, 'tribal');
    }

    // 2. ベース（2勝以上で8分/16分オクターブドライブ化）
    let bassStep = track.bassPattern[s16];
    if ((bassStep === null || bassStep === undefined) && wins >= 2 && s16 % 2 === 1) {
      bassStep = wins >= 4 ? 12 : 0; // オクターブ上のランニングベース補完
    }
    if (bassStep !== null && bassStep !== undefined) {
      const midi = chord.root + bassStep + transpose;
      const bassStyle = wins >= 3 ? 'synth' : track.bassStyle;
      this._playBass(time, this._midiToFreq(midi), stepDur * (wins >= 3 ? 1.15 : 1.45), bassStyle);
    }

    // 3. コード（3勝以上でブラス寄りの力強いバッキングに変化）
    let chordVel = track.chordHits[s16] || 0;
    if (wins >= 4 && s16 === 12 && chordVel === 0) chordVel = 0.55;
    if (chordVel > 0) {
      const shiftedNotes = chord.notes.map((n) => n + transpose);
      const chordStyle = wins >= 3 ? 'brass' : track.chordStyle;
      const dur = stepDur * (track.chordDurSteps ?? 4.5);
      this._playChord(time, shiftedNotes, dur, chordStyle, chordVel * (1 + drive * 0.15));
    }

    // 4. リードメロディ（5勝以上でオクターブ上のユニゾンリードを重ねる）
    const leadOffset = track.lead64[step64];
    if (leadOffset !== null && leadOffset !== undefined) {
      const midi = track.leadBaseMidi + leadOffset + transpose;
      const dur = stepDur * (track.leadDurSteps ?? 1.8);
      const leadStyle = wins >= 5 && track.leadStyle === 'pluck' ? 'brass' : track.leadStyle;
      this._playLead(time, this._midiToFreq(midi), dur, leadStyle);

      if (wins >= 5) {
        this._playLead(time, this._midiToFreq(midi + 12), dur * 0.85, wins >= 7 ? 'cosmic' : 'brass');
      }
    }

    // 5. アルペジオ（3勝以上で高音域＆高密度に）
    let arpIdx = track.arp ? track.arp[s16] : null;
    if ((arpIdx === null || arpIdx === undefined) && wins >= 3 && s16 % 2 === 0) {
      arpIdx = (s16 / 2) % 4;
    }
    if (arpIdx !== null && arpIdx !== undefined) {
      const baseNote = chord.notes[arpIdx % chord.notes.length];
      const octaveUp = (arpIdx >= chord.notes.length ? 12 : 0) + (wins >= 6 ? 12 : 0);
      this._playArp(
        time,
        this._midiToFreq(baseNote + octaveUp + transpose),
        stepDur * 0.85,
        wins >= 4 ? 'cosmic' : track.arpStyle
      );
    }
  }

  _playKick(time, vel = 0.8, style = 'pop') {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';

    const startHz = style === 'tribal' ? 112 : style === 'synth' ? 155 : 138;
    const endHz = style === 'tribal' ? 52 : 42;
    const decay = style === 'tribal' ? 0.22 : 0.16;

    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(endHz, time + decay);

    gain.gain.setValueAtTime(0.42 * vel, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + decay + 0.04);

    osc.connect(gain);
    gain.connect(this._busInput);
    osc.start(time);
    osc.stop(time + decay + 0.05);
  }

  _playSnare(time, vel = 0.7, style = 'pop') {
    // ノイズ成分
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = style === 'funk' ? 2100 : style === 'synth' ? 1800 : 1500;
    filter.Q.value = 0.9;

    const gain = this.ctx.createGain();
    const dur = style === 'synth' ? 0.17 : 0.13;
    gain.gain.setValueAtTime(0.24 * vel, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this._busInput);
    src.start(time);
    src.stop(time + dur + 0.02);

    // 胴鳴りトーン
    const body = this.ctx.createOscillator();
    const bodyGain = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, time);
    body.frequency.exponentialRampToValueAtTime(105, time + 0.07);
    bodyGain.gain.setValueAtTime(0.14 * vel, time);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);
    body.connect(bodyGain);
    bodyGain.connect(this._busInput);
    body.start(time);
    body.stop(time + 0.09);
  }

  _playHat(time, vel = 0.4, isOpen = false) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;

    const gain = this.ctx.createGain();
    const dur = isOpen ? 0.09 : 0.038;
    gain.gain.setValueAtTime(0.09 * vel, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this._busInput);
    src.start(time);
    src.stop(time + dur + 0.01);
  }

  _playPerc(time, midi, style = 'tribal') {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = style === 'tribal' ? 'triangle' : 'sine';
    const freq = this._midiToFreq(midi);
    osc.frequency.setValueAtTime(freq * 1.15, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.06);

    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);

    osc.connect(gain);
    gain.connect(this._busInput);
    osc.start(time);
    osc.stop(time + 0.18);
  }

  _playBass(time, freq, dur, style = 'warm') {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = style === 'synth' || style === 'rock' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    const cutoff = style === 'synth' ? 920 : style === 'rock' ? 760 : 520;
    filter.frequency.setValueAtTime(cutoff * 1.4, time);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 0.55, time + dur);
    filter.Q.value = style === 'synth' ? 3.2 : 1.0;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.24, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this._busInput);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  _playChord(time, midiNotes, dur, style = 'epiano', vel = 0.7) {
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = style === 'brass' ? 2200 : style === 'pad' ? 1400 : 1800;

    const gain = this.ctx.createGain();
    const peak = (0.11 / Math.max(1, midiNotes.length * 0.45)) * vel;
    const attack = style === 'pad' ? 0.08 : 0.015;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    filter.connect(gain);
    gain.connect(this._busInput);
    gain.connect(this.delayNode);

    for (const m of midiNotes) {
      const osc = this.ctx.createOscillator();
      osc.type = style === 'brass' ? 'sawtooth' : style === 'pad' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(this._midiToFreq(m), time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.03);
    }
  }

  _playLead(time, freq, dur, style = 'pluck') {
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';

    if (style === 'gamelan') {
      // FM金属打楽器（ガムラン・サロン／ボナン風）
      const carrier = this.ctx.createOscillator();
      const mod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(freq, time);
      mod.type = 'sine';
      mod.frequency.setValueAtTime(freq * 2.41, time); // 非整数倍で金属的な響き
      modGain.gain.setValueAtTime(freq * 1.15, time);
      modGain.gain.exponentialRampToValueAtTime(1.0, time + dur * 0.85);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.16, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.5);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(gain);
      gain.connect(this._busInput);
      gain.connect(this.delayNode);

      carrier.start(time);
      mod.start(time);
      carrier.stop(time + dur * 1.55);
      mod.stop(time + dur * 1.55);
      return;
    }

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();

    if (style === 'brass') {
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc2.detune.value = 7;
      filter.frequency.setValueAtTime(650, time);
      filter.frequency.linearRampToValueAtTime(2800, time + 0.06);
      filter.frequency.exponentialRampToValueAtTime(1200, time + dur);
    } else if (style === 'cosmic') {
      osc1.type = 'square';
      osc2.type = 'sawtooth';
      osc2.detune.value = 11;
      filter.frequency.setValueAtTime(3200, time);
      filter.frequency.exponentialRampToValueAtTime(850, time + dur);
      filter.Q.value = 2.8;
    } else if (style === 'funk') {
      osc1.type = 'triangle';
      osc2.type = 'square';
      osc2.detune.value = 4;
      filter.frequency.setValueAtTime(2400, time);
      filter.frequency.exponentialRampToValueAtTime(900, time + dur);
    } else {
      osc1.type = 'triangle';
      osc2.type = 'sawtooth';
      osc2.detune.value = 5;
      filter.frequency.setValueAtTime(2600, time);
      filter.frequency.exponentialRampToValueAtTime(1100, time + dur);
    }

    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq, time);

    const peak = style === 'brass' ? 0.13 : style === 'cosmic' ? 0.11 : 0.12;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this._busInput);
    gain.connect(this.delayNode);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.03);
    osc2.stop(time + dur + 0.03);
  }

  _playArp(time, freq, dur, style = 'soft') {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = style === 'cosmic' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.value = style === 'cosmic' ? 2400 : 1900;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.075, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this._busInput);
    gain.connect(this.delayNode);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  /* ==========================================================================
   * 全8曲の作曲データ（メニュー＋7ステージ）
   * ========================================================================== */

  _defineTracks() {
    const _ = null;

    return {
      // ===== MENU：爽やかなスポーツゲーム・タイトルグルーヴ =====
      menu: {
        bpm: 116,
        drumStyle: 'pop',
        bassStyle: 'warm',
        chordStyle: 'epiano',
        leadStyle: 'pluck',
        arpStyle: 'soft',
        delayWet: 0.22,
        chordDurSteps: 5,
        leadDurSteps: 2.2,
        leadBaseMidi: 69, // A4
        chords: [
          { root: 41, notes: [60, 64, 69] }, // Fmaj7
          { root: 43, notes: [59, 62, 67] }, // G
          { root: 40, notes: [59, 64, 67] }, // Em7
          { root: 45, notes: [60, 64, 69] }, // Am7
        ],
        kick:        [1, 0, 0, 0,  0, 0, 0.7, 0,  1, 0, 0, 0,  0, 0, 0.6, 0],
        snare:       [0, 0, 0, 0,  0.7, 0, 0, 0,  0, 0, 0, 0,  0.7, 0, 0, 0],
        hat:         [0.4, 0, 0.5, 0,  0.4, 0, 0.6, 0,  0.4, 0, 0.5, 0,  0.4, 0, 0.6, 0.3],
        bassPattern: [0, _, _, 0,  _, _, 7, _,  0, _, _, 12, _, _, 7, _],
        chordHits:   [0.8, 0, 0, 0,  0, 0, 0.5, 0,  0, 0, 0.6, 0,  0, 0, 0, 0],
        arp:         [0, _, 1, _,  2, _, 1, _,  0, _, 2, _,  3, _, 2, _],
        lead64: [
          0, _, _, 3,  _, _, 7, _,  5, _, 3, _,  0, _, _, _,
          2, _, _, 5,  _, _, 7, _,  10, _, 7, _, 5, _, _, _,
          3, _, _, 7,  _, _, 10, _, 7, _, 5, _,  3, _, 2, _,
          0, _, 3, _,  5, _, 7, _,  _, _, 5, _,  3, _, _, _,
        ],
      },

      // ===== STAGE 1：地方大会（明るく元気な市民大会ポップロック） =====
      stage_1_local: {
        bpm: 126,
        drumStyle: 'pop',
        bassStyle: 'warm',
        chordStyle: 'epiano',
        leadStyle: 'pluck',
        arpStyle: 'soft',
        delayWet: 0.16,
        chordDurSteps: 3.5,
        leadDurSteps: 1.9,
        leadBaseMidi: 60, // C4
        chords: [
          { root: 36, notes: [60, 64, 67] }, // C
          { root: 43, notes: [59, 62, 67] }, // G
          { root: 45, notes: [60, 64, 69] }, // Am
          { root: 41, notes: [60, 65, 69] }, // F
        ],
        kick:        [1, 0, 0, 0,  0, 0, 1, 0,  1, 0, 0, 0,  0, 0, 0.7, 0],
        snare:       [0, 0, 0, 0,  0.85, 0, 0, 0,  0, 0, 0, 0,  0.85, 0, 0, 0.35],
        hat:         [0.5, 0.3, 0.6, 0.3,  0.5, 0.3, 0.7, 0.3,  0.5, 0.3, 0.6, 0.3,  0.5, 0.3, 0.7, 0.4],
        bassPattern: [0, _, 0, _,  7, _, 0, _,  12, _, 7, _,  5, _, 7, _],
        chordHits:   [0.8, 0, 0, 0.5,  0, 0, 0.6, 0,  0.8, 0, 0, 0.5,  0, 0, 0.5, 0],
        arp:         [_, _, 0, 1,  _, _, 2, 1,  _, _, 0, 2,  _, _, 3, 2],
        lead64: [
          12, _, 14, _, 16, _, 12, _, 19, _, _, 16, 14, _, 12, _,
          14, _, 16, _, 19, _, 14, _, 16, _, _, 14, 12, _, 11, _,
          12, _, 16, _, 19, _, 21, _, 19, _, 16, _, 14, _, 12, _,
          17, _, 16, _, 14, _, 12, _, 14, _, _, 16, 14, _, _, _,
        ],
      },

      // ===== STAGE 2：VS日本（疾走感のある学校体育館・部活青春ロック） =====
      stage_2_japan: {
        bpm: 134,
        drumStyle: 'pop',
        bassStyle: 'rock',
        chordStyle: 'brass',
        leadStyle: 'pluck',
        arpStyle: 'soft',
        delayWet: 0.14,
        chordDurSteps: 3,
        leadDurSteps: 1.7,
        leadBaseMidi: 62, // D4
        chords: [
          { root: 38, notes: [62, 66, 69] }, // D
          { root: 45, notes: [61, 64, 69] }, // A
          { root: 47, notes: [62, 66, 71] }, // Bm
          { root: 43, notes: [62, 67, 71] }, // G
        ],
        kick:        [1, 0, 0, 0.7,  0, 0, 1, 0,  1, 0, 1, 0,  0, 0, 0.8, 0],
        snare:       [0, 0, 0, 0,  0.95, 0, 0, 0,  0, 0, 0, 0,  0.95, 0, 0, 0.45],
        hat:         [0.6, 0.4, 0.7, 0.4,  0.6, 0.4, 0.8, 0.4,  0.6, 0.4, 0.7, 0.4,  0.6, 0.4, 0.8, 0.5],
        bassPattern: [0, _, 0, _,  0, _, 7, _,  0, _, 0, _,  12, _, 7, _],
        chordHits:   [0.7, 0, 0.5, 0,  0, 0, 0.6, 0,  0.7, 0, 0, 0.5,  0, 0, 0.6, 0],
        arp:         [0, 1, 2, 1,  0, 1, 2, 3,  0, 1, 2, 1,  3, 2, 1, 0],
        lead64: [
          12, _, 14, 16, _, 14, 12, _, 19, _, 16, _, 14, _, _, _,
          16, _, 19, 21, _, 19, 16, _, 14, _, 12, _, 11, _, _, _,
          12, _, 14, 16, _, 19, 21, _, 24, _, 21, _, 19, _, 16, _,
          19, _, 16, _, 14, _, 16, _, 14, _, 12, _, 11, _, 9, _,
        ],
      },

      // ===== STAGE 3：VSインドネシア（ガムラン風金属ベル＋神秘的トライバルビート） =====
      stage_3_indonesia: {
        bpm: 114,
        drumStyle: 'tribal',
        bassStyle: 'warm',
        chordStyle: 'pad',
        leadStyle: 'gamelan',
        arpStyle: 'soft',
        delayWet: 0.28,
        chordDurSteps: 8,
        leadDurSteps: 1.6,
        leadBaseMidi: 62, // D4 ペロッグ風 (0, 1, 3, 7, 8, 12, 13, 15, 19)
        chords: [
          { root: 38, notes: [62, 65, 69] }, // Dm
          { root: 39, notes: [63, 69, 70] }, // Eb(Pelog)
          { root: 45, notes: [62, 69, 74] }, // Asus
          { root: 38, notes: [62, 69, 75] }, // Dm(b9)
        ],
        kick:        [1, 0, 0, 0.6,  0, 0, 1, 0,  0.8, 0, 0, 0.6,  0, 0.7, 0, 0],
        snare:       [0, 0, 0, 0,  0, 0, 0, 0,  0, 0, 0, 0,  0.65, 0, 0, 0],
        hat:         [0.3, 0, 0.5, 0.3,  0.4, 0, 0.5, 0,  0.3, 0.4, 0.5, 0,  0.4, 0, 0.5, 0.3],
        perc:        [0, 0, 50, 0,  57, 0, 0, 50,  0, 55, 0, 0,  50, 0, 57, 55],
        bassPattern: [0, _, _, _,  _, _, 7, _,  0, _, _, _,  _, _, 5, _],
        chordHits:   [0.75, 0, 0, 0,  0, 0, 0, 0,  0.6, 0, 0, 0,  0, 0, 0, 0],
        arp:         [0, _, 2, _,  1, _, 2, _,  3, _, 2, _,  1, _, 0, _],
        lead64: [
          12, _, 13, _, 15, _, 19, _, 15, _, 13, _, 12, _, 8, _,
          7,  _, 8,  _, 12, _, 15, _, 13, _, 12, _, 8,  _, 7, _,
          12, 13, 15, _, 19, _, 20, _, 19, _, 15, _, 13, _, 12, _,
          15, _, 13, _, 12, _, 8,  _, 7,  _, 8,  _, 12, _, _, _,
        ],
      },

      // ===== STAGE 4：VS韓国（夜の商店街・スタイリッシュKストリートファンク） =====
      stage_4_korea: {
        bpm: 108,
        drumStyle: 'funk',
        bassStyle: 'synth',
        chordStyle: 'epiano',
        leadStyle: 'funk',
        arpStyle: 'soft',
        delayWet: 0.24,
        chordDurSteps: 3.5,
        leadDurSteps: 1.5,
        leadBaseMidi: 60, // C minor pentatonic / Dorian
        chords: [
          { root: 36, notes: [60, 63, 67, 70] }, // Cm7
          { root: 41, notes: [60, 65, 68, 72] }, // Fm7
          { root: 44, notes: [63, 67, 68, 72] }, // Abmaj7
          { root: 43, notes: [62, 65, 67, 71] }, // G7
        ],
        kick:        [1, 0, 0, 0.7,  0, 0, 0, 0.8,  0, 0, 1, 0,  0, 0, 0.6, 0],
        snare:       [0, 0, 0, 0,  0.95, 0, 0, 0,  0, 0.35, 0, 0,  0.95, 0, 0, 0.4],
        hat:         [0.5, 0.3, 0.7, 0.3,  0.5, 0.3, 0.8, 0.4,  0.5, 0.3, 0.7, 0.3,  0.5, 0.4, 0.8, 0.4],
        bassPattern: [0, _, _, 0,  _, _, 10, _,  12, _, 7, _,  _, 10, 7, _],
        chordHits:   [0.85, 0, 0, 0.6,  0, 0, 0.7, 0,  0, 0, 0.75, 0,  0, 0, 0.5, 0],
        arp:         [_, _, 3, _,  _, _, 2, _,  _, _, 1, _,  _, 3, _, 2],
        lead64: [
          12, _, 15, _, _, 17, 15, _, 19, _, 17, 15, 12, _, _, _,
          15, _, 17, _, _, 19, 22, _, 19, _, 17, _, 15, _, _, _,
          24, _, 22, _, 19, _, 17, _, 15, _, 17, 19, 15, _, 12, _,
          14, _, 15, _, 17, _, 19, _, _, 17, 15, _, 14, _, _, _,
        ],
      },

      // ===== STAGE 5：VSマレーシア（超高層ビル夜景・アーバンハウス／シティポップ） =====
      stage_5_malaysia: {
        bpm: 122,
        drumStyle: 'synth',
        bassStyle: 'synth',
        chordStyle: 'epiano',
        leadStyle: 'pluck',
        arpStyle: 'soft',
        delayWet: 0.26,
        chordDurSteps: 4.5,
        leadDurSteps: 2.0,
        leadBaseMidi: 64, // E4
        chords: [
          { root: 40, notes: [63, 67, 71, 74] }, // Em9
          { root: 45, notes: [64, 67, 71, 72] }, // Am9
          { root: 38, notes: [62, 66, 69, 72] }, // D9
          { root: 43, notes: [62, 66, 67, 71] }, // Gmaj7
        ],
        kick:        [1, 0, 0, 0,  1, 0, 0, 0,  1, 0, 0, 0,  1, 0, 0, 0.45],
        snare:       [0, 0, 0, 0,  0.85, 0, 0, 0,  0, 0, 0, 0,  0.85, 0, 0, 0],
        hat:         [0.3, 0.2, 0.85, 0.3,  0.3, 0.2, 0.85, 0.3,  0.3, 0.2, 0.85, 0.3,  0.3, 0.2, 0.85, 0.45],
        bassPattern: [0, _, 12, _,  0, _, 12, 10,  7, _, 12, _,  0, _, 10, 7],
        chordHits:   [0.85, 0, 0, 0.7,  0, 0, 0.75, 0,  0, 0, 0.7, 0,  0, 0.5, 0, 0],
        arp:         [0, _, 1, 2,  3, _, 2, 1,  0, _, 2, 3,  4, _, 3, 2],
        lead64: [
          12, _, _, 15, _, _, 19, _, 17, _, 15, _, 14, _, 12, _,
          15, _, _, 19, _, _, 22, _, 19, _, 17, _, 15, _, _, _,
          14, _, 15, _, 17, _, 19, _, 22, _, 19, _, 17, _, 15, _,
          14, _, _, 12, _, _, 10, _, 12, _, 14, _, 15, _, _, _,
        ],
      },

      // ===== STAGE 6：VSタイ（Terminal 21 キングスカップ決勝・熱狂スタジアムアンセム） =====
      stage_6_thailand: {
        bpm: 138,
        drumStyle: 'pop',
        bassStyle: 'rock',
        chordStyle: 'brass',
        leadStyle: 'brass',
        arpStyle: 'soft',
        delayWet: 0.2,
        chordDurSteps: 4,
        leadDurSteps: 2.1,
        leadBaseMidi: 62, // D minor → F → C → A7 英雄的進行
        chords: [
          { root: 38, notes: [62, 65, 69] }, // Dm
          { root: 46, notes: [62, 65, 70] }, // Bb
          { root: 48, notes: [64, 67, 72] }, // C
          { root: 45, notes: [61, 64, 69] }, // A
        ],
        kick:        [1, 0, 0, 0.8,  0, 0, 1, 0,  1, 0, 0.7, 0,  0, 0.8, 1, 0],
        snare:       [0, 0, 0, 0,  1.0, 0, 0, 0.35,  0, 0, 0, 0,  1.0, 0, 0.4, 0.5],
        hat:         [0.6, 0.4, 0.8, 0.4,  0.6, 0.4, 0.8, 0.4,  0.6, 0.4, 0.8, 0.4,  0.6, 0.5, 0.9, 0.6],
        perc:        [0, 0, 57, 0,  0, 0, 0, 55,  0, 0, 57, 0,  0, 0, 55, 57],
        bassPattern: [0, 0, 12, 0,  0, 0, 7, 0,  0, 0, 12, 0,  10, 0, 7, 0],
        chordHits:   [0.95, 0, 0, 0.6,  0, 0, 0.75, 0,  0.9, 0, 0, 0.6,  0, 0, 0.75, 0],
        arp:         [0, 2, 1, 2,  0, 2, 3, 2,  0, 2, 1, 2,  3, 2, 1, 2],
        lead64: [
          12, _, _, 15, _, 17, 19, _, 24, _, _, 22, 19, _, 17, _,
          15, _, 17, _, 19, _, 15, _, 14, _, _, 15, 17, _, _, _,
          19, _, _, 22, _, 24, 26, _, 24, _, 22, _, 19, _, 17, _,
          21, _, _, 19, _, 17, 16, _, 19, _, 17, _, 16, _, 13, _,
        ],
      },

      // ===== STAGE 7：VS宇宙（ラスボス・コズミックシンセウェーブ＆高速アルペジオ） =====
      stage_7_alien: {
        bpm: 146,
        drumStyle: 'synth',
        bassStyle: 'synth',
        chordStyle: 'pad',
        leadStyle: 'cosmic',
        arpStyle: 'cosmic',
        delayWet: 0.34,
        chordDurSteps: 6,
        leadDurSteps: 1.6,
        leadBaseMidi: 60, // C Phrygian / Harmonic minor 宇宙ボス感
        chords: [
          { root: 36, notes: [60, 63, 67] }, // Cm
          { root: 37, notes: [61, 65, 68] }, // Db
          { root: 44, notes: [63, 68, 72] }, // Ab
          { root: 43, notes: [62, 67, 71] }, // G
        ],
        kick:        [1, 0, 0, 0,  1, 0, 0, 0.6,  1, 0, 0, 0,  1, 0, 0.7, 0],
        snare:       [0, 0, 0, 0,  0.95, 0, 0, 0,  0, 0, 0, 0,  0.95, 0, 0, 0.5],
        hat:         [0.5, 0.4, 0.85, 0.4,  0.5, 0.4, 0.85, 0.4,  0.5, 0.4, 0.85, 0.4,  0.5, 0.4, 0.9, 0.6],
        bassPattern: [0, 12, 0, 12,  0, 12, 7, 12,  0, 12, 0, 12,  10, 12, 7, 12],
        chordHits:   [0.85, 0, 0, 0,  0, 0, 0, 0,  0.75, 0, 0, 0,  0, 0, 0, 0],
        arp:         [0, 1, 2, 3,  2, 1, 0, 2,  1, 2, 3, 4,  3, 2, 1, 0],
        lead64: [
          12, _, 13, _, 15, _, 19, _, 20, _, 19, _, 15, _, 13, _,
          13, _, 17, _, 20, _, 25, _, 24, _, 20, _, 17, _, 13, _,
          20, _, 24, _, 27, _, 24, _, 20, _, 19, _, 15, _, 12, _,
          19, _, 23, _, 26, _, 23, _, 24, _, 23, _, 19, _, 14, _,
        ],
      },
    };
  }
}
/**
 * 超軽量 MP3専用 BGMマネージャー（完全シャットアウトON/OFF・省電力仕様）
 * - Web Audio API / AudioContext / タイマーループを一切使用せず、端末のハードウェアデコードのみで再生
 * - OFF時は pause + src解放(load) でデコーダーと音声回路を完全シャットアウト
 * - バックグラウンド遷移（visibilitychange）時は自動で一時停止
 */

const BGM_STORAGE_KEY = 'sepak_takraw_3d_bgm_v1';

export class BgmManager {
  constructor() {
    this.volume = 0.32;
    this.muted = this._loadMutedState();
    this.currentTrackKey = null;
    this.desiredTrackKey = 'menu';

    this._isUnlocked = false;
    this._htmlAudio = null;
    this._duckTimerId = null;
    this._duckRatio = 1.0;
    this.endlessWins = 0;

    // 書き出したMP3ファイルの配置先（環境に合わせてパスを調整）
    this.trackUrls = {
      menu: './assets/bgm/menu.mp3',
      stage_1_local: './assets/bgm/local.mp3',
      stage_2_japan: './assets/bgm/japan.mp3',
      stage_3_indonesia: './assets/bgm/indonesia.mp3',
      stage_4_korea: './assets/bgm/korea.mp3',
      stage_5_malaysia: './assets/bgm/malaysia.mp3',
      stage_6_thailand: './assets/bgm/thailand.mp3',
      stage_7_alien: './assets/bgm/space.mp3',
    };

    this._bindUnlockEvents();
    this._bindVisibilityEvents();
  }

  _loadMutedState() {
    try {
      const raw = window.localStorage.getItem(BGM_STORAGE_KEY);
      if (!raw) return false;
      return Boolean(JSON.parse(raw)?.muted);
    } catch {
      return false;
    }
  }

  _saveMutedState() {
    try {
      window.localStorage.setItem(BGM_STORAGE_KEY, JSON.stringify({ muted: this.muted }));
    } catch {
      // ignore storage errors
    }
  }

  /**
   * 再生するトラックを指定（OFF中はキーだけ記憶し、ロード・再生を一切行わない）
   */
  play(stageOrKey) {
    const key = this._resolveTrackKey(stageOrKey);
    this.desiredTrackKey = key;

    if (this.muted || !this._isUnlocked || document.hidden) {
      return;
    }
    if (this.currentTrackKey === key && this._htmlAudio && !this._htmlAudio.paused) {
      return;
    }

    this._startTrack(key);
  }

  /**
   * 再生停止＋デコーダー・メモリを完全解放（シャットアウト）
   */
  stop() {
    this._clearDuckTimer();
    this.currentTrackKey = null;

    if (this._htmlAudio) {
      try {
        this._htmlAudio.pause();
        this._htmlAudio.removeAttribute('src');
        this._htmlAudio.load();
      } catch {
        // ignore
      }
      this._htmlAudio = null;
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val) || 0));
    this._applyVolume();
  }

  isMuted() {
    return this.muted;
  }
  
  /**
   * ON/OFF切替：OFF時は音量0ではなく音声デコーダーごと完全シャットアウト
   */
  setMuted(flag) {
    const nextMuted = Boolean(flag);
    if (this.muted === nextMuted) return this.muted;

    this.muted = nextMuted;
    this._saveMutedState();

    if (this.muted) {
      // 完全シャットアウト
      this.stop();
    } else {
      // ON復帰（この操作自体がユーザー操作なので即アンロック扱い）
      this._isUnlocked = true;
      if (this.desiredTrackKey && !document.hidden) {
        this._startTrack(this.desiredTrackKey);
      }
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  /**
   * 得点歓声・試合終了時などにBGMを一瞬だけ下げる
   */
  duck(ratio = 0.45, durationSec = 1.4) {
    if (this.muted || !this._htmlAudio) return;
    this._clearDuckTimer();
    this._duckRatio = Math.max(0.05, Math.min(1, Number(ratio) || 0.45));
    this._applyVolume();

    this._duckTimerId = setTimeout(() => {
      this._duckTimerId = null;
      this._duckRatio = 1.0;
      this._applyVolume();
    }, Math.max(100, durationSec * 1000));
  }

  /**
   * エンドレス連勝数に応じて再生速度をわずかに上昇（MP3ハードウェア再生のまま軽量動作）
   */
  setEndlessWins(wins = 0) {
    this.endlessWins = Math.max(0, Math.floor(Number(wins) || 0));
    if (this._htmlAudio) {
      this._htmlAudio.playbackRate = this._getPlaybackRate();
    }
  }

  _getPlaybackRate() {
    return 1 + Math.min(0.18, this.endlessWins * 0.022);
  }

  _clearDuckTimer() {
    if (this._duckTimerId) {
      clearTimeout(this._duckTimerId);
      this._duckTimerId = null;
    }
    this._duckRatio = 1.0;
  }

  _applyVolume() {
    if (!this._htmlAudio) return;
    this._htmlAudio.volume = this.muted ? 0 : Math.max(0, Math.min(1, this.volume * this._duckRatio));
  }

  _bindUnlockEvents() {
    const unlock = () => {
      if (this._isUnlocked) return;
      this._isUnlocked = true;

      if (!this.muted && this.desiredTrackKey && !document.hidden) {
        this._startTrack(this.desiredTrackKey);
      }

      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
    };

    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });
    window.addEventListener('touchstart', unlock, { capture: true, passive: true });
  }

  _bindVisibilityEvents() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        // バックグラウンド時は即停止してバッテリー消費を遮断
        if (this._htmlAudio && !this._htmlAudio.paused) {
          this._htmlAudio.pause();
        }
      } else if (!this.muted && this._isUnlocked && this.desiredTrackKey) {
        if (this._htmlAudio && this.currentTrackKey === this.desiredTrackKey) {
          this._htmlAudio.play().catch(() => {});
        } else {
          this._startTrack(this.desiredTrackKey);
        }
      }
    });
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
    if (this.muted) return;

    const url = this.trackUrls[key] || this.trackUrls.menu;
    if (!url) return;

    this.currentTrackKey = key;
    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop = true;
    audio.src = url;
    audio.volume = Math.max(0, Math.min(1, this.volume * this._duckRatio));
    audio.playbackRate = this._getPlaybackRate();

    this._htmlAudio = audio;
    audio.play().catch(() => {
      // 自動再生制限に引っかかった場合は次回タップで再試行できるようロック状態に戻す
      this._isUnlocked = false;
      this._bindUnlockEvents();
    });
  }
}
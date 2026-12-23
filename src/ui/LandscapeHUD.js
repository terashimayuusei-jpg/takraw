import { ATTACKS } from '../config.js';
import { getAttackAvailability } from '../core/Trajectory.js';

/**
 * スマホ横持ち専用アクション＆試合HUD（PCキーボード完全対応）
 * - 上部中央: コンパクトスコアボード（セット・スコア・デュース・1本交代サーブ権・タッチ数インジケータ）
 * - 中央: 得点時の大型カットイン（ROLLING SPIKE! / SHUTOUT BLOCK! / SERVICE ACE! / OUT! 等）
 * - 右下:
 *   - attack      : 高さゲージ ＋ 横3連ボタン [シザース] [ジャンプ] [ローリング]（ジャンプ→空中発動の2段階）
 *   - defense     : 横3連ボタン [RECEIVE] [BLOCK] [切替]
 *   - receive_tap : 画面タップ式サーブレシーブ案内
 *   - serve       : トス要求ボタン / 上スワイプサーブ案内（PCフォールバックボタン付き）
 *   - toss        : 右半面上スワイプトス案内
 */
export class LandscapeHUD {
  /**
   * @param {Object} [callbacks]
   * @param {(type: 'scissors' | 'rolling') => void} [callbacks.onAttack]
   * @param {() => void} [callbacks.onJump]
   * @param {() => void} [callbacks.onReceive]
   * @param {() => void} [callbacks.onBlock]
   * @param {() => void} [callbacks.onSwitchRole]
   * @param {() => void} [callbacks.onServeAction]
   * @param {() => void} [callbacks.onRematch]
   */
  constructor(callbacks = {}) {
    this.callbacks = {
      onAttack: callbacks.onAttack || null,
      onJump: callbacks.onJump || null,
      onReceive: callbacks.onReceive || null,
      onBlock: callbacks.onBlock || null,
      onSwitchRole: callbacks.onSwitchRole || null,
      onServeAction: callbacks.onServeAction || null,
      onRematch: callbacks.onRematch || null,
    };

    this.mode = 'idle'; // 'attack' | 'defense' | 'receive_tap' | 'toss' | 'serve' | 'idle'
    this.availability = { tap: false, scissors: false, rolling: false, ballHeight: 0 };
    this.inAttackReach = false;
    this.isAirborne = false;
    this.inBlockZone = false;
    this._serveCanTrigger = false;

    this._calloutTimeout = null;
    this._cutinTimeout = null;

    this._injectStyles();
    this._buildDOM();
    this._bindKeyboard();
    this.setMode('idle');
  }

  _injectStyles() {
    if (document.getElementById('landscape-hud-styles')) return;

    const style = document.createElement('style');
    style.id = 'landscape-hud-styles';
    style.textContent = `
      #landscape-hud {
        position: fixed;
        inset: 0;
        z-index: 40;
        pointer-events: none;
        user-select: none;
        -webkit-user-select: none;
        touch-action: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Noto Sans JP", sans-serif;
        --btn-size: clamp(78px, 14.5vmin, 124px);
        --btn-jump-size: clamp(84px, 15.8vmin, 134px);
        --btn-serve-size: clamp(96px, 17.5vmin, 148px);
        --btn-serve-compact: clamp(72px, 13.5vmin, 114px);
        --dock-gap: clamp(10px, 1.8vmin, 16px);
      }

      /* 左上ロール＆フェーズ表示 */
      .hud-top-left {
        position: absolute;
        top: max(10px, env(safe-area-inset-top));
        left: max(14px, env(safe-area-inset-left));
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .hud-pill {
        padding: 5px 11px;
        border-radius: 999px;
        background: rgba(11, 15, 23, 0.78);
        border: 1px solid rgba(148, 163, 184, 0.3);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        color: #f8fafc;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.04em;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .hud-role-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #38bdf8;
        box-shadow: 0 0 8px currentColor;
      }

      /* ===== 画面上部中央：コンパクト・スコアボード ===== */
      .hud-scoreboard {
        position: absolute;
        top: max(8px, env(safe-area-inset-top));
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }

      .hud-score-main {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 5px 14px;
        border-radius: 14px;
        background: rgba(9, 13, 21, 0.86);
        border: 1px solid rgba(148, 163, 184, 0.32);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.42);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
      }

      .hud-team-col {
        display: flex;
        align-items: center;
        gap: 7px;
      }

      .hud-team-tag {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.06em;
        padding: 2px 6px;
        border-radius: 6px;
      }

      .hud-team-tag.player {
        background: rgba(56, 189, 248, 0.22);
        color: #7dd3fc;
        border: 1px solid rgba(56, 189, 248, 0.45);
      }

      .hud-team-tag.opponent {
        background: rgba(239, 68, 68, 0.22);
        color: #fca5a5;
        border: 1px solid rgba(239, 68, 68, 0.45);
      }

      .hud-set-dots {
        display: flex;
        gap: 3px;
      }

      .hud-set-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        border: 1.5px solid rgba(148, 163, 184, 0.5);
        background: transparent;
      }

      .hud-set-dot.won-player {
        background: #38bdf8;
        border-color: #bae6fd;
        box-shadow: 0 0 6px #38bdf8;
      }

      .hud-set-dot.won-opponent {
        background: #ef4444;
        border-color: #fecaca;
        box-shadow: 0 0 6px #ef4444;
      }

      .hud-score-num {
        font-size: 22px;
        font-weight: 900;
        min-width: 28px;
        text-align: center;
        line-height: 1;
        color: #ffffff;
        font-variant-numeric: tabular-nums;
      }

      .hud-score-center {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 54px;
      }

      .hud-set-label {
        font-size: 9px;
        font-weight: 800;
        color: #94a3b8;
        letter-spacing: 0.08em;
      }

      .hud-deuce-badge {
        display: none;
        margin-top: 1px;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(244, 63, 94, 0.28);
        border: 1px solid #fb7185;
        color: #ffe4e6;
        font-size: 8px;
        font-weight: 900;
        letter-spacing: 0.08em;
      }

      .hud-deuce-badge.is-active {
        display: inline-block;
      }

      .hud-serve-icon {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #fef08a, #d97706);
        border: 1.5px solid #fffbeb;
        box-shadow: 0 0 9px rgba(250, 204, 21, 0.85);
        opacity: 0;
        transform: scale(0.5);
        transition: opacity 160ms ease, transform 160ms ease;
      }

      .hud-serve-icon.is-serving {
        opacity: 1;
        transform: scale(1);
      }

      .hud-score-sub {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 3px 11px;
        border-radius: 999px;
        background: rgba(11, 15, 23, 0.74);
        border: 1px solid rgba(148, 163, 184, 0.22);
        font-size: 10px;
        font-weight: 700;
        color: #cbd5e1;
      }

      .hud-sub-group {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .hud-pip {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: rgba(148, 163, 184, 0.26);
        transition: background 120ms ease, box-shadow 120ms ease;
      }

      .hud-pip.serve-on {
        background: #facc15;
        box-shadow: 0 0 6px rgba(250, 204, 21, 0.8);
      }

      .hud-pip.touch-player {
        background: #38bdf8;
        box-shadow: 0 0 6px #38bdf8;
      }

      .hud-pip.touch-opponent {
        background: #f87171;
        box-shadow: 0 0 6px #f87171;
      }

      .hud-pip.touch-danger {
        background: #facc15;
        box-shadow: 0 0 8px #facc15;
      }

      /* ===== 得点時・セット決着時の大型カットイン ===== */
      .hud-cutin {
        position: absolute;
        left: 0;
        right: 0;
        top: 34%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 16px 24px;
        background: linear-gradient(
          90deg,
          rgba(9, 13, 21, 0) 0%,
          rgba(9, 13, 21, 0.92) 18%,
          rgba(9, 13, 21, 0.92) 82%,
          rgba(9, 13, 21, 0) 100%
        );
        border-top: 2px solid #fde047;
        border-bottom: 2px solid #fde047;
        opacity: 0;
        transform: skewX(-10deg) translateX(-48px) scale(0.9);
        transition: opacity 180ms ease-out, transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
      }

      .hud-cutin.is-visible {
        opacity: 1;
        transform: skewX(-10deg) translateX(0) scale(1);
      }

      .hud-cutin-title {
        font-size: clamp(28px, 5vw, 44px);
        font-weight: 950;
        font-style: italic;
        letter-spacing: 0.08em;
        line-height: 1.05;
        color: #fde047;
        text-shadow: 0 4px 18px rgba(0, 0, 0, 0.78), 0 0 22px rgba(253, 224, 71, 0.45);
      }

      .hud-cutin-sub {
        margin-top: 4px;
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: #f8fafc;
        transform: skewX(10deg);
      }

      /* 中央上部の小型コールアウト */
      .hud-callout {
        position: absolute;
        top: 17%;
        left: 50%;
        transform: translate(-50%, -10px) scale(0.92);
        padding: 8px 18px;
        border-radius: 12px;
        background: rgba(9, 13, 21, 0.86);
        border: 1.5px solid #38bdf8;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
        text-align: center;
        opacity: 0;
        transition: opacity 140ms ease-out, transform 170ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      .hud-callout.is-visible {
        opacity: 1;
        transform: translate(-50%, 0) scale(1);
      }

      .hud-callout-title {
        font-size: 16px;
        font-weight: 900;
        letter-spacing: 0.05em;
        color: #ffffff;
      }

      .hud-callout-sub {
        margin-top: 2px;
        font-size: 10px;
        font-weight: 600;
        color: #cbd5e1;
      }

      /* ===== 右下アクションドック ===== */
      .hud-action-dock {
        position: absolute;
        right: max(clamp(16px, 3vmin, 32px), env(safe-area-inset-right));
        bottom: max(clamp(16px, 3vmin, 32px), env(safe-area-inset-bottom));
        display: flex;
        align-items: flex-end;
        gap: var(--dock-gap);
      }

      .hud-cluster {
        display: none;
        align-items: flex-end;
        gap: var(--dock-gap);
      }

      .hud-cluster.is-active {
        display: flex;
      }

      /* アタックストラックアウト用：右下のゲージ関連をすべて非表示 */
      .hud-cluster.is-gauges-hidden .hud-height-meter,
      .hud-cluster.is-gauges-hidden .hud-air-status {
        display: none;
      }

      /* ボール高さインジケーター（2.5m ROLLING解禁ライン） */
      .hud-height-meter {
        width: clamp(42px, 7.6vmin, 62px);
        height: clamp(118px, 21.5vmin, 182px);
        padding: clamp(5px, 1vmin, 9px) clamp(4px, 0.8vmin, 7px);
        border-radius: clamp(12px, 2vmin, 16px);
        background: rgba(11, 15, 23, 0.8);
        border: 1px solid rgba(148, 163, 184, 0.28);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }

      .hud-height-track {
        position: relative;
        width: clamp(11px, 2vmin, 16px);
        flex: 1;
        min-height: 60px;
        border-radius: 999px;
        background: rgba(30, 41, 59, 0.9);
        overflow: hidden;
        border: 1px solid rgba(148, 163, 184, 0.25);
      }

      .hud-height-fill {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 0%;
        background: linear-gradient(to top, #38bdf8 0%, #fbbf24 55%, #f43f5e 100%);
        transition: height 40ms linear;
      }

      .hud-height-threshold {
        position: absolute;
        left: -2px;
        right: -2px;
        bottom: 59.5%;
        height: 2px;
        background: #fb7185;
        box-shadow: 0 0 6px #f43f5e;
      }

      .hud-height-val {
        font-size: clamp(10px, 1.8vmin, 14px);
        font-weight: 800;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        color: #e2e8f0;
      }

      .hud-height-tag {
        font-size: clamp(8px, 1.45vmin, 12px);
        font-weight: 700;
        color: #fb7185;
      }

      /* 横3連ボタンコンテナ（アタック・守備共通） */
      .hud-attack-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: clamp(7px, 1.3vmin, 12px);
      }

      .hud-air-status {
        width: 100%;
        padding: clamp(4px, 0.8vmin, 7px) clamp(10px, 1.8vmin, 16px);
        border-radius: 999px;
        background: rgba(11, 15, 23, 0.82);
        border: 1px solid rgba(148, 163, 184, 0.3);
        display: flex;
        align-items: center;
        gap: clamp(8px, 1.4vmin, 12px);
        font-size: clamp(10px, 1.8vmin, 14px);
        font-weight: 800;
        color: #cbd5e1;
      }

      .hud-air-status.is-airborne {
        border-color: #fde047;
        color: #fef08a;
        box-shadow: 0 0 12px rgba(250, 204, 21, 0.35);
      }

      .hud-air-track {
        position: relative;
        flex: 1;
        height: clamp(6px, 1.1vmin, 10px);
        border-radius: 999px;
        background: rgba(30, 41, 59, 0.9);
        overflow: hidden;
      }

      .hud-air-sweet {
        position: absolute;
        left: 32%;
        width: 36%;
        top: 0;
        bottom: 0;
        background: rgba(250, 204, 21, 0.35);
      }

      .hud-air-fill {
        position: relative;
        width: 0%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #38bdf8, #fde047, #f43f5e);
        transition: width 30ms linear;
      }

      .hud-btn-row {
        display: flex;
        flex-direction: row;
        align-items: flex-end;
        gap: var(--dock-gap);
      }

      .hud-btn {
        pointer-events: auto;
        position: relative;
        width: var(--btn-size);
        height: var(--btn-size);
        border-radius: 50%;
        border: 2px solid rgba(148, 163, 184, 0.28);
        background: rgba(15, 23, 42, 0.72);
        color: rgba(226, 232, 240, 0.45);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: clamp(1px, 0.3vmin, 3px);
        cursor: pointer;
        touch-action: none;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        transition: transform 90ms ease, box-shadow 130ms ease, border-color 130ms ease,
          background 130ms ease, opacity 130ms ease, color 130ms ease;
        opacity: 0.42;
        filter: saturate(0.35);
      }

      .hud-btn:active {
        transform: scale(0.92);
      }

      .hud-btn.btn-jump {
        width: var(--btn-jump-size);
        height: var(--btn-jump-size);
        margin-bottom: clamp(6px, 1.1vmin, 12px);
      }

      .hud-btn-key {
        font-size: clamp(9px, 1.6vmin, 13px);
        font-weight: 700;
        opacity: 0.76;
      }

      .hud-btn-name {
        font-size: clamp(13px, 2.3vmin, 19px);
        font-weight: 900;
        letter-spacing: 0.02em;
        line-height: 1.1;
      }

      .hud-btn-sub {
        font-size: clamp(9px, 1.6vmin, 13px);
        font-weight: 700;
        opacity: 0.88;
      }

      .hud-btn.is-ready {
        opacity: 1;
        filter: saturate(1.15);
        color: #ffffff;
      }

      .hud-btn.btn-jump.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(16, 185, 129, 0.95), rgba(4, 120, 87, 0.9));
        border-color: #6ee7b7;
        box-shadow: 0 0 22px rgba(16, 185, 129, 0.72), inset 0 0 12px rgba(255, 255, 255, 0.28);
      }

      .hud-btn.btn-jump.is-airborne {
        opacity: 0.92;
        filter: saturate(1.1);
        color: #fef08a;
        background: radial-gradient(circle at 35% 30%, rgba(234, 179, 8, 0.45), rgba(113, 63, 18, 0.65));
        border-color: #fde047;
        box-shadow: 0 0 16px rgba(250, 204, 21, 0.45);
      }

      .hud-btn.btn-scissors.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(14, 165, 233, 0.96), rgba(29, 78, 216, 0.9));
        border-color: #7dd3fc;
        box-shadow: 0 0 24px rgba(56, 189, 248, 0.78), inset 0 0 12px rgba(255, 255, 255, 0.28);
        animation: atk-pulse 0.7s ease-in-out infinite;
      }

      .hud-btn.btn-rolling.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(244, 63, 94, 0.96), rgba(180, 83, 9, 0.92));
        border-color: #fde047;
        box-shadow: 0 0 26px rgba(244, 63, 94, 0.88), 0 0 12px rgba(253, 224, 71, 0.7),
          inset 0 0 14px rgba(255, 255, 255, 0.3);
        animation: atk-pulse 0.65s ease-in-out infinite;
      }

      @keyframes atk-pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.06); }
      }

      .hud-btn.btn-receive.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(56, 189, 248, 0.9), rgba(3, 105, 161, 0.86));
        border-color: #bae6fd;
        box-shadow: 0 0 18px rgba(56, 189, 248, 0.55);
      }

      .hud-btn.btn-block.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(249, 115, 22, 0.92), rgba(154, 52, 18, 0.88));
        border-color: #fed7aa;
        box-shadow: 0 0 20px rgba(249, 115, 22, 0.65);
      }

      .hud-btn.btn-switch.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(99, 102, 241, 0.88), rgba(49, 46, 129, 0.88));
        border-color: #c7d2fe;
        box-shadow: 0 0 16px rgba(99, 102, 241, 0.5);
      }

      /* サーブクラスター */
      .hud-serve-box {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: clamp(8px, 1.5vmin, 14px);
      }

      .hud-serve-guide {
        padding: clamp(7px, 1.3vmin, 11px) clamp(13px, 2.2vmin, 20px);
        border-radius: 12px;
        background: rgba(11, 15, 23, 0.82);
        border: 1.5px solid rgba(250, 204, 21, 0.55);
        color: #fef08a;
        font-size: clamp(11px, 2vmin, 15px);
        font-weight: 800;
        text-align: right;
        line-height: 1.4;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
      }

      .hud-serve-btn {
        pointer-events: auto;
        width: var(--btn-serve-size);
        height: var(--btn-serve-size);
        border-radius: 50%;
        border: 2.5px solid #fde047;
        background: radial-gradient(circle at 35% 30%, rgba(250, 204, 21, 0.95), rgba(180, 83, 9, 0.92));
        color: #ffffff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: clamp(2px, 0.4vmin, 4px);
        cursor: pointer;
        touch-action: none;
        box-shadow: 0 0 24px rgba(250, 204, 21, 0.68), inset 0 0 14px rgba(255, 255, 255, 0.3);
        transition: transform 90ms ease, opacity 130ms ease;
      }

      .hud-serve-btn .hud-btn-name {
        font-size: clamp(12px, 2.1vmin, 18px);
      }

      .hud-serve-btn:active {
        transform: scale(0.92);
      }

      .hud-serve-btn.is-disabled {
        opacity: 0.38;
        filter: saturate(0.3);
        box-shadow: none;
      }

      .hud-serve-btn.is-compact {
        width: var(--btn-serve-compact);
        height: var(--btn-serve-compact);
        opacity: 0.85;
      }

      /* 画面タップ式サーブレシーブプロンプト */
      .hud-receive-tap-hint {
        display: none;
        padding: clamp(12px, 2.2vmin, 18px) clamp(18px, 3.2vmin, 28px);
        border-radius: 14px;
        background: rgba(14, 165, 233, 0.22);
        border: 2px solid rgba(56, 189, 248, 0.88);
        color: #e0f2fe;
        font-size: clamp(13px, 2.4vmin, 19px);
        font-weight: 900;
        text-align: center;
        line-height: 1.4;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        box-shadow: 0 0 24px rgba(56, 189, 248, 0.45);
        animation: atk-pulse 0.85s ease-in-out infinite;
      }

      .hud-receive-tap-hint.is-active {
        display: block;
      }

      .hud-receive-tap-hint span {
        display: block;
        font-size: clamp(10px, 1.8vmin, 14px);
        font-weight: 700;
        color: #bae6fd;
        margin-top: 2px;
      }

      /* トスモード時プロンプト */
      .hud-toss-hint {
        display: none;
        padding: clamp(11px, 2vmin, 16px) clamp(16px, 2.8vmin, 24px);
        border-radius: 14px;
        background: rgba(245, 158, 11, 0.2);
        border: 1.5px solid rgba(251, 191, 36, 0.78);
        color: #fef3c7;
        font-size: clamp(12px, 2.2vmin, 17px);
        font-weight: 800;
        text-align: center;
        line-height: 1.45;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.35);
      }

      .hud-toss-hint.is-active {
        display: block;
      }

      .hud-toss-hint span {
        display: block;
        font-size: clamp(10px, 1.8vmin, 14px);
        font-weight: 600;
        color: #fde68a;
        margin-top: 2px;
      }

      /* ===== 試合終了リザルトオーバーレイ ===== */
      .hud-result-overlay {
        position: absolute;
        inset: 0;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(6, 10, 18, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        pointer-events: auto;
      }

      .hud-result-overlay.is-visible {
        display: flex;
      }

      .hud-result-card {
        width: min(440px, 90vw);
        padding: 20px 24px;
        border-radius: 18px;
        background: linear-gradient(160deg, rgba(15, 23, 42, 0.96), rgba(9, 13, 21, 0.98));
        border: 1.5px solid rgba(148, 163, 184, 0.38);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
        color: #f8fafc;
        text-align: center;
      }

      .hud-result-banner {
        font-size: 30px;
        font-weight: 950;
        font-style: italic;
        letter-spacing: 0.08em;
      }

      .hud-result-sets {
        margin-top: 6px;
        font-size: 22px;
        font-weight: 900;
        letter-spacing: 0.08em;
        color: #e2e8f0;
      }

      .hud-result-history {
        margin-top: 10px;
        display: flex;
        justify-content: center;
        gap: 8px;
        flex-wrap: wrap;
      }

      .hud-result-set-chip {
        padding: 4px 10px;
        border-radius: 8px;
        background: rgba(30, 41, 59, 0.85);
        border: 1px solid rgba(148, 163, 184, 0.25);
        font-size: 11px;
        font-weight: 700;
        color: #cbd5e1;
      }

      .hud-result-stats {
        margin-top: 14px;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }

      .hud-stat-cell {
        padding: 8px 6px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.2);
      }

      .hud-stat-label {
        font-size: 9px;
        font-weight: 700;
        color: #94a3b8;
        letter-spacing: 0.05em;
      }

      .hud-stat-val {
        margin-top: 3px;
        font-size: 16px;
        font-weight: 900;
        color: #f8fafc;
      }

      .hud-rematch-btn {
        margin-top: 16px;
        width: 100%;
        padding: 12px 16px;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #0ea5e9, #2563eb);
        color: #ffffff;
        font-size: 14px;
        font-weight: 900;
        letter-spacing: 0.08em;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(37, 99, 235, 0.45);
      }

      .hud-rematch-btn:active {
        transform: scale(0.97);
      }
    `;
    document.head.appendChild(style);
  }

  _buildDOM() {
    this.root = document.createElement('div');
    this.root.id = 'landscape-hud';

    // 1. 左上フェーズ＆操作ロールピル
    this.topLeft = document.createElement('div');
    this.topLeft.className = 'hud-top-left';
    this.phasePill = document.createElement('div');
    this.phasePill.className = 'hud-pill';
    this.roleDot = document.createElement('span');
    this.roleDot.className = 'hud-role-dot';
    this.phaseText = document.createElement('span');
    this.phaseText.textContent = 'READY';
    this.phasePill.append(this.roleDot, this.phaseText);
    this.topLeft.appendChild(this.phasePill);
    this.root.appendChild(this.topLeft);

    // 2. 上部中央：コンパクトスコアボード
    this.scoreboard = document.createElement('div');
    this.scoreboard.className = 'hud-scoreboard';

    const scoreMain = document.createElement('div');
    scoreMain.className = 'hud-score-main';

    const playerCol = document.createElement('div');
    playerCol.className = 'hud-team-col';
    this.playerServeIcon = document.createElement('span');
    this.playerServeIcon.className = 'hud-serve-icon';
    const playerTag = document.createElement('span');
    playerTag.className = 'hud-team-tag player';
    playerTag.textContent = 'YOU';
    this.playerSetDots = [this._makeEl('span', 'hud-set-dot'), this._makeEl('span', 'hud-set-dot')];
    const playerSetsWrap = this._makeEl('div', 'hud-set-dots');
    playerSetsWrap.append(...this.playerSetDots);
    this.playerScoreEl = this._makeEl('span', 'hud-score-num', '0');
    playerCol.append(this.playerServeIcon, playerTag, playerSetsWrap, this.playerScoreEl);

    const centerCol = document.createElement('div');
    centerCol.className = 'hud-score-center';
    this.setLabelEl = this._makeEl('span', 'hud-set-label', 'SET 1');
    this.deuceBadgeEl = this._makeEl('span', 'hud-deuce-badge', 'DEUCE');
    centerCol.append(this.setLabelEl, this.deuceBadgeEl);

    const oppCol = document.createElement('div');
    oppCol.className = 'hud-team-col';
    this.oppScoreEl = this._makeEl('span', 'hud-score-num', '0');
    this.oppSetDots = [this._makeEl('span', 'hud-set-dot'), this._makeEl('span', 'hud-set-dot')];
    const oppSetsWrap = this._makeEl('div', 'hud-set-dots');
    oppSetsWrap.append(...this.oppSetDots);
    const oppTag = document.createElement('span');
    oppTag.className = 'hud-team-tag opponent';
    oppTag.textContent = 'CPU';
    this.oppServeIcon = document.createElement('span');
    this.oppServeIcon.className = 'hud-serve-icon';
    oppCol.append(this.oppScoreEl, oppSetsWrap, oppTag, this.oppServeIcon);

    scoreMain.append(playerCol, centerCol, oppCol);

    // 下段：サーブ権（1本交代）＋タッチ数インジケータ
    const scoreSub = this._makeEl('div', 'hud-score-sub');

    const serveGroup = this._makeEl('div', 'hud-sub-group');
    this.serveLabelEl = this._makeEl('span', '', 'YOU SRV');
    this.servePip = this._makeEl('span', 'hud-pip serve-on');
    serveGroup.append(this.servePip, this.serveLabelEl);

    const divider = this._makeEl('span', '', '|');
    divider.style.opacity = '0.35';

    const touchGroup = this._makeEl('div', 'hud-sub-group');
    this.touchLabelEl = this._makeEl('span', '', 'TOUCH 0/3');
    this.touchPips = [
      this._makeEl('span', 'hud-pip'),
      this._makeEl('span', 'hud-pip'),
      this._makeEl('span', 'hud-pip'),
    ];
    touchGroup.append(this.touchLabelEl, ...this.touchPips);

    scoreSub.append(serveGroup, divider, touchGroup);
    this.scoreboard.append(scoreMain, scoreSub);
    this.root.appendChild(this.scoreboard);

    // 3. 得点時の大型カットイン
    this.cutinEl = this._makeEl('div', 'hud-cutin');
    this.cutinTitle = this._makeEl('div', 'hud-cutin-title');
    this.cutinSub = this._makeEl('div', 'hud-cutin-sub');
    this.cutinEl.append(this.cutinTitle, this.cutinSub);
    this.root.appendChild(this.cutinEl);

    // 4. 通常コールアウト
    this.calloutEl = this._makeEl('div', 'hud-callout');
    this.calloutTitle = this._makeEl('div', 'hud-callout-title');
    this.calloutSub = this._makeEl('div', 'hud-callout-sub');
    this.calloutEl.append(this.calloutTitle, this.calloutSub);
    this.root.appendChild(this.calloutEl);

    // 5. 右下アクションドック
    this.actionDock = this._makeEl('div', 'hud-action-dock');

    // --- 攻撃クラスター（高さゲージ ＋ 横3連：[シザース] [ジャンプ] [ローリング]） ---
    this.attackCluster = this._makeEl('div', 'hud-cluster');

    const heightMeter = this._makeEl('div', 'hud-height-meter');
    const heightTag = this._makeEl('div', 'hud-height-tag', '2.5m+');
    const heightTrack = this._makeEl('div', 'hud-height-track');
    this.heightFill = this._makeEl('div', 'hud-height-fill');
    const thresholdLine = this._makeEl('div', 'hud-height-threshold');
    heightTrack.append(this.heightFill, thresholdLine);
    this.heightVal = this._makeEl('div', 'hud-height-val', '0.0m');
    heightMeter.append(heightTag, heightTrack, this.heightVal);

    const attackCol = this._makeEl('div', 'hud-attack-col');

    this.airStatusEl = this._makeEl('div', 'hud-air-status');
    this.airStatusLabel = this._makeEl('span', '', '1st ジャンプ');
    const airTrack = this._makeEl('div', 'hud-air-track');
    const airSweet = this._makeEl('div', 'hud-air-sweet');
    this.airFill = this._makeEl('div', 'hud-air-fill');
    airTrack.append(airSweet, this.airFill);
    this.airStatusEl.append(this.airStatusLabel, airTrack);

    const attackRow = this._makeEl('div', 'hud-btn-row');
    this.btnScissors = this._createButton({
      className: 'hud-btn btn-scissors',
      keyHint: 'J',
      label: 'シザース',
      sub: '跳んで発動',
      onPress: () => this._triggerAttack('scissors'),
    });
    this.btnJump = this._createButton({
      className: 'hud-btn btn-jump is-ready',
      keyHint: 'K / SPC',
      label: 'ジャンプ',
      sub: '1st 跳躍',
      onPress: () => this._triggerJump(),
    });
    this.btnRolling = this._createButton({
      className: 'hud-btn btn-rolling',
      keyHint: 'L',
      label: 'ローリング',
      sub: '2.5m+跳躍',
      onPress: () => this._triggerAttack('rolling'),
    });
    attackRow.append(this.btnScissors, this.btnJump, this.btnRolling);
    attackCol.append(this.airStatusEl, attackRow);
    this.attackCluster.append(heightMeter, attackCol);

    // --- 守備クラスター（横3連：[RECEIVE] [BLOCK] [切替]） ---
    this.defenseCluster = this._makeEl('div', 'hud-cluster');
    const defenseRow = this._makeEl('div', 'hud-btn-row');
    this.btnReceive = this._createButton({
      className: 'hud-btn btn-receive is-ready',
      keyHint: 'J',
      label: 'RECEIVE',
      sub: 'レシーブ',
      onPress: () => this.callbacks.onReceive && this.callbacks.onReceive(),
    });
    this.btnBlock = this._createButton({
      className: 'hud-btn btn-block is-ready',
      keyHint: 'K',
      label: 'BLOCK',
      sub: 'ネット際',
      onPress: () => this.callbacks.onBlock && this.callbacks.onBlock(),
    });
    this.btnSwitch = this._createButton({
      className: 'hud-btn btn-switch is-ready',
      keyHint: 'SPACE',
      label: '切替',
      sub: '前衛⇔後衛',
      onPress: () => this.callbacks.onSwitchRole && this.callbacks.onSwitchRole(),
    });
    defenseRow.append(this.btnReceive, this.btnBlock, this.btnSwitch);
    this.defenseCluster.appendChild(defenseRow);

    // --- サーブクラスター ---
    this.serveCluster = this._makeEl('div', 'hud-cluster');
    const serveBox = this._makeEl('div', 'hud-serve-box');
    this.serveGuideEl = this._makeEl('div', 'hud-serve-guide', 'タップまたはボタンでトス要求');
    this.btnServe = document.createElement('button');
    this.btnServe.type = 'button';
    this.btnServe.className = 'hud-serve-btn';
    this.btnServeKey = this._makeEl('span', 'hud-btn-key', '[SPACE / J]');
    this.btnServeLabel = this._makeEl('span', 'hud-btn-name', 'SERVE TOSS');
    this.btnServeSub = this._makeEl('span', 'hud-btn-sub', 'トス要求');
    this.btnServe.append(this.btnServeKey, this.btnServeLabel, this.btnServeSub);
    this.btnServe.addEventListener(
      'pointerdown',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        this._triggerServeAction();
      },
      { passive: false }
    );
    serveBox.append(this.serveGuideEl, this.btnServe);
    this.serveCluster.appendChild(serveBox);

    // --- 画面タップ式サーブレシーブプロンプト ---
    this.receiveTapHintEl = this._makeEl('div', 'hud-receive-tap-hint');
    this.receiveTapHintEl.innerHTML =
      'TAP TO RECEIVE!<span>タイミングよく画面タップでレシーブ（PC: SPACE / J）</span>';

    // --- トス待機ヒント ---
    this.tossHintEl = this._makeEl('div', 'hud-toss-hint');
    this.tossHintEl.innerHTML =
      '▲ 右半面を上スワイプでトス<span>小/速=クイック ・ 大/長=高ロブ(2.5m+ローリング) ・ 左右=コース</span>';

    this.actionDock.append(
      this.attackCluster,
      this.defenseCluster,
      this.serveCluster,
      this.receiveTapHintEl,
      this.tossHintEl
    );
    this.root.appendChild(this.actionDock);

    // 6. 試合終了リザルトモーダル
    this.resultOverlay = this._makeEl('div', 'hud-result-overlay');
    const card = this._makeEl('div', 'hud-result-card');
    this.resultBannerEl = this._makeEl('div', 'hud-result-banner', 'VICTORY!');
    this.resultSetsEl = this._makeEl('div', 'hud-result-sets', '2 - 0');
    this.resultHistoryEl = this._makeEl('div', 'hud-result-history');
    this.resultStatsEl = this._makeEl('div', 'hud-result-stats');

    this.rematchBtn = document.createElement('button');
    this.rematchBtn.type = 'button';
    this.rematchBtn.className = 'hud-rematch-btn';
    this.rematchBtn.textContent = 'PLAY AGAIN (再戦)';
    this.rematchBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.hideMatchResult();
      if (this.callbacks.onRematch) this.callbacks.onRematch();
    });

    card.append(
      this.resultBannerEl,
      this.resultSetsEl,
      this.resultHistoryEl,
      this.resultStatsEl,
      this.rematchBtn
    );
    this.resultOverlay.appendChild(card);
    this.root.appendChild(this.resultOverlay);

    document.body.appendChild(this.root);
  }

  _makeEl(tag, className = '', text = '') {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  _createButton({ className, keyHint, label, sub, onPress }) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.append(
      this._makeEl('span', 'hud-btn-key', `[${keyHint}]`),
      this._makeEl('span', 'hud-btn-name', label),
      this._makeEl('span', 'hud-btn-sub', sub)
    );
    btn.addEventListener(
      'pointerdown',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        onPress();
      },
      { passive: false }
    );
    return btn;
  }

  _triggerJump() {
    if (this.mode !== 'attack' || this.isAirborne) return;
    if (this.callbacks.onJump) {
      this.callbacks.onJump();
    }
  }

  _triggerAttack(type) {
    if (this.mode !== 'attack') return;
    if (!this.isAirborne) return;
    if (!this.availability[type]) return;
    if (this.callbacks.onAttack) {
      this.callbacks.onAttack(type);
    }
  }

  _triggerServeAction() {
    if (this.mode !== 'serve' || !this._serveCanTrigger) return;
    if (this.callbacks.onServeAction) {
      this.callbacks.onServeAction();
    }
  }

  _bindKeyboard() {
    this._onKeyDown = (e) => {
      if (e.repeat) return;

      if (this.mode === 'serve') {
        if (e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyK') {
          e.preventDefault();
          this._triggerServeAction();
        }
        return;
      }

      if (this.mode === 'receive_tap') {
        if (e.code === 'Space' || e.code === 'KeyJ') {
          e.preventDefault();
          if (this.callbacks.onReceive) this.callbacks.onReceive();
        }
        return;
      }

      if (this.mode === 'attack') {
        if (e.code === 'KeyJ') {
          e.preventDefault();
          this._triggerAttack('scissors');
        } else if (e.code === 'KeyK' || e.code === 'Space') {
          e.preventDefault();
          this._triggerJump();
        } else if (e.code === 'KeyL') {
          e.preventDefault();
          this._triggerAttack('rolling');
        }
        return;
      }

      if (this.mode === 'defense') {
        if (e.code === 'KeyJ') {
          e.preventDefault();
          if (this.callbacks.onReceive) this.callbacks.onReceive();
        } else if (e.code === 'KeyK') {
          e.preventDefault();
          if (this.callbacks.onBlock) this.callbacks.onBlock();
        } else if (e.code === 'Space') {
          e.preventDefault();
          if (this.callbacks.onSwitchRole) this.callbacks.onSwitchRole();
        }
      }
    };

    window.addEventListener('keydown', this._onKeyDown);
  }

  /**
   * HUDモード切替 ('attack' | 'defense' | 'receive_tap' | 'toss' | 'serve' | 'idle')
   */
  setMode(mode) {
    this.mode = mode;
    this.attackCluster.classList.toggle('is-active', mode === 'attack');
    this.defenseCluster.classList.toggle('is-active', mode === 'defense');
    this.serveCluster.classList.toggle('is-active', mode === 'serve');
    this.receiveTapHintEl.classList.toggle('is-active', mode === 'receive_tap');
    this.tossHintEl.classList.toggle('is-active', mode === 'toss');
  }

  /**
   * 左上のフェーズ＆操作ロール表示を更新
   */
  setStatus(label, role) {
    const colors = {
      tekong: '#38bdf8',
      feeder: '#fbbf24',
      killer: '#f43f5e',
    };
    const color = colors[role] || '#38bdf8';
    this.roleDot.style.background = color;
    this.roleDot.style.color = color;
    this.phaseText.textContent = `${label}  |  ${role.toUpperCase()}`;
  }

  /**
   * スコアボード・1本交代サーブ権アイコン・タッチ数インジケータを更新
   */
  updateScoreboard(snap) {
    if (!snap) return;

    this.playerScoreEl.textContent = String(snap.scores.player);
    this.oppScoreEl.textContent = String(snap.scores.opponent);
    this.setLabelEl.textContent = `SET ${snap.currentSet}`;
    this.deuceBadgeEl.classList.toggle('is-active', Boolean(snap.isDeuce));

    this.playerSetDots.forEach((dot, idx) => {
      dot.className = idx < snap.sets.player ? 'hud-set-dot won-player' : 'hud-set-dot';
    });
    this.oppSetDots.forEach((dot, idx) => {
      dot.className = idx < snap.sets.opponent ? 'hud-set-dot won-opponent' : 'hud-set-dot';
    });

    const isPlayerServing = snap.servingTeam === 'player';
    this.playerServeIcon.classList.toggle('is-serving', isPlayerServing);
    this.oppServeIcon.classList.toggle('is-serving', !isPlayerServing);
    this.serveLabelEl.textContent = isPlayerServing ? 'YOU SRV' : 'CPU SRV';
    this.servePip.className = 'hud-pip serve-on';

    const activeTeam = snap.rallyTouchTeam;
    const count = snap.touchCount || 0;
    this.touchLabelEl.textContent =
      activeTeam === 'player'
        ? `YOU ${count}/3`
        : activeTeam === 'opponent'
          ? `CPU ${count}/3`
          : 'TOUCH 0/3';

    this.touchPips.forEach((pip, idx) => {
      if (idx >= count) {
        pip.className = 'hud-pip';
      } else if (count >= 3) {
        pip.className = 'hud-pip touch-danger';
      } else {
        pip.className =
          activeTeam === 'player' ? 'hud-pip touch-player' : 'hud-pip touch-opponent';
      }
    });
  }

  /**
   * サーブ用HUDの状態更新（上スワイプサーブ対応）
   */
  updateServeState({ phase, isPlayerServing }) {
    this._serveCanTrigger = Boolean(isPlayerServing);
    this.btnServe.classList.toggle('is-disabled', !isPlayerServing);
    this.btnServe.classList.toggle('is-compact', Boolean(isPlayerServing && phase !== 'wait'));

    if (!isPlayerServing) {
      this.btnServe.style.display = 'none';
      this.serveGuideEl.innerHTML = 'CPU SERVE<br>飛来したら画面タップでレシーブ！';
      return;
    }

    this.btnServe.style.display = 'flex';
    if (phase === 'wait') {
      this.btnServeLabel.textContent = 'SERVE TOSS';
      this.btnServeSub.textContent = 'トス要求';
      this.serveGuideEl.innerHTML = '画面タップ or ボタンで右前衛からトス！';
    } else {
      this.btnServeLabel.textContent = 'KICK';
      this.btnServeSub.textContent = 'PC補助';
      this.serveGuideEl.innerHTML =
        '▲ 画面を上スワイプでホースサーブ！<br>左右=コース ・ 速さ/距離=威力';
    }
  }

  /**
   * 攻撃3タッチ目：ジャンプ→空中アタック（シザース / ローリング）2段階状態を更新
   * @param {number} ballHeight
   * @param {boolean} [inReach=true]
   * @param {{ isAirborne?: boolean, jumpProgress?: number, attackerStats?: Object | null }} [options]
   */
  updateAttackState(ballHeight, inReach = true, options = {}) {
    const isAirborne = Boolean(options.isAirborne);
    const jumpProgress = Math.max(0, Math.min(1, options.jumpProgress ?? 0));
    const avail = getAttackAvailability(ballHeight, options.attackerStats || null);

    this.inAttackReach = inReach;
    this.isAirborne = isAirborne;
    this.availability = {
      ballHeight: avail.ballHeight,
      tap: false,
      scissors: isAirborne && inReach && avail.scissors,
      rolling: isAirborne && inReach && avail.rolling,
    };

    // ジャンプボタン
    this.btnJump.classList.toggle('is-ready', !isAirborne);
    this.btnJump.classList.toggle('is-airborne', isAirborne);
    const jumpSub = this.btnJump.querySelector('.hud-btn-sub');
    if (jumpSub) {
      jumpSub.textContent = isAirborne ? '滞空中！' : inReach ? '今だ跳べ！' : '1st 跳躍';
    }

    // シザース＆ローリング（ジャンプ中かつ高さ＆リーチ成立時のみ発光）
    this.btnScissors.classList.toggle('is-ready', this.availability.scissors);
    this.btnRolling.classList.toggle('is-ready', this.availability.rolling);

    const sciSub = this.btnScissors.querySelector('.hud-btn-sub');
    if (sciSub) {
      sciSub.textContent = this.availability.scissors
        ? '発動OK!'
        : isAirborne
          ? '打点待ち'
          : '跳んで発動';
    }
    const rolSub = this.btnRolling.querySelector('.hud-btn-sub');
    if (rolSub) {
      rolSub.textContent = this.availability.rolling
        ? '発動OK!'
        : isAirborne
          ? '2.5m+待ち'
          : '2.5m+跳躍';
    }

    // 空中滞空ゲージ更新
    this.airStatusEl.classList.toggle('is-airborne', isAirborne);
    this.airStatusLabel.textContent = isAirborne ? 'AIRBORNE → 技選択!' : '1st ジャンプ → 技';
    this.airFill.style.width = isAirborne ? `${Math.round(jumpProgress * 100)}%` : '0%';

    // 高さゲージ更新
    const clampedH = Math.max(0, Math.min(4.2, avail.ballHeight));
    this.heightFill.style.height = `${((clampedH / 4.2) * 100).toFixed(1)}%`;
    this.heightVal.textContent = `${avail.ballHeight.toFixed(1)}m`;
    this.heightVal.style.color =
      avail.ballHeight >= ATTACKS.ROLLING.minHeight ? '#fde047' : '#e2e8f0';
  }

  /**
   * 守備時：ネット際距離・現在ロールに応じてボタン表示を更新
   */
  updateDefenseState(inBlockZone, activeRole) {
    this.inBlockZone = inBlockZone;
    this.btnReceive.classList.add('is-ready');
    this.btnBlock.classList.toggle('is-ready', inBlockZone);
    this.btnSwitch.classList.add('is-ready');

    const switchSub = this.btnSwitch.querySelector('.hud-btn-sub');
    if (switchSub) {
      switchSub.textContent = activeRole === 'killer' ? '→ 後方守備' : '→ ネット際';
    }
  }

  showCutIn(title, subtitle = '', accentColor = '#fde047', durationMs = 1550) {
    this.cutinTitle.textContent = title;
    this.cutinSub.textContent = subtitle;
    this.cutinTitle.style.color = accentColor;
    this.cutinEl.style.borderTopColor = accentColor;
    this.cutinEl.style.borderBottomColor = accentColor;
    this.cutinEl.classList.add('is-visible');

    if (this._cutinTimeout) {
      clearTimeout(this._cutinTimeout);
    }
    this._cutinTimeout = setTimeout(() => {
      this.cutinEl.classList.remove('is-visible');
    }, durationMs);
  }

  showCallout(title, subtitle = '', accentColor = '#38bdf8', durationMs = 1150) {
    this.calloutTitle.textContent = title;
    this.calloutSub.textContent = subtitle;
    this.calloutEl.style.borderColor = accentColor;
    this.calloutTitle.style.color = accentColor;
    this.calloutEl.classList.add('is-visible');

    if (this._calloutTimeout) {
      clearTimeout(this._calloutTimeout);
    }
    this._calloutTimeout = setTimeout(() => {
      this.calloutEl.classList.remove('is-visible');
    }, durationMs);
  }

  showMatchResult(snap) {
    const isWin = snap.matchWinner === 'player';
    this.resultBannerEl.textContent = isWin ? 'VICTORY!' : 'DEFEAT';
    this.resultBannerEl.style.color = isWin ? '#fde047' : '#f87171';
    this.resultSetsEl.textContent = `YOU  ${snap.sets.player}  -  ${snap.sets.opponent}  CPU`;

    this.resultHistoryEl.innerHTML = '';
    for (const s of snap.setHistory) {
      const chip = this._makeEl(
        'span',
        'hud-result-set-chip',
        `SET ${s.set}: ${s.player} - ${s.opponent}`
      );
      this.resultHistoryEl.appendChild(chip);
    }

    const pStats = snap.stats.player;
    const oStats = snap.stats.opponent;
    const statItems = [
      { label: 'ROLLING', val: pStats.rolling },
      { label: 'SCISSORS', val: pStats.scissors },
      { label: 'SHUTOUT BLOCK', val: pStats.block },
      { label: 'SERVICE ACE', val: pStats.ace },
      { label: 'YOU PTS', val: pStats.points },
      { label: 'CPU PTS', val: oStats.points },
    ];

    this.resultStatsEl.innerHTML = '';
    for (const item of statItems) {
      const cell = this._makeEl('div', 'hud-stat-cell');
      cell.append(
        this._makeEl('div', 'hud-stat-label', item.label),
        this._makeEl('div', 'hud-stat-val', String(item.val))
      );
      this.resultStatsEl.appendChild(cell);
    }

    this.resultOverlay.classList.add('is-visible');
  }

  hideMatchResult() {
    this.resultOverlay.classList.remove('is-visible');
  }

  setScoreboardVisible(visible) {
    if (this.scoreboard) {
      this.scoreboard.style.display = visible ? 'flex' : 'none';
    }
  }

  setAttackGaugesVisible(visible) {
    if (this.attackCluster) {
      this.attackCluster.classList.toggle('is-gauges-hidden', !visible);
    }
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    if (this._calloutTimeout) clearTimeout(this._calloutTimeout);
    if (this._cutinTimeout) clearTimeout(this._cutinTimeout);
    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
  }
}
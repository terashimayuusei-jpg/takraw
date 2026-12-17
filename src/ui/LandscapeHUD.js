import { ATTACKS } from '../config.js';
import { getAttackAvailability } from '../core/Trajectory.js';

/**
 * スマホ横持ち専用アクション＆試合HUD（PCキーボード完全対応）
 * - 上部中央: コンパクトスコアボード（セット・スコア・デュース・サーブ権アイコン＆残数・タッチ数インジケータ）
 * - 中央: 得点時の大型カットイン（ROLLING SPIKE! / SHUTOUT BLOCK! / SERVICE ACE! / OUT! 等）
 * - 右下: 攻撃（TAP/SCISSORS/ROLLING＋高さゲージ）・守備（RECEIVE/BLOCK/切替）・サーブ（TOSS/KICK＋タイミングバー）・トスヒントの自動切替
 * - 試合終了時: 勝敗・各セットスコア・スタッツ・再戦ボタン付きリザルトモーダル
 */
export class LandscapeHUD {
  /**
   * @param {Object} [callbacks]
   * @param {(type: 'tap' | 'scissors' | 'rolling') => void} [callbacks.onAttack]
   * @param {() => void} [callbacks.onReceive]
   * @param {() => void} [callbacks.onBlock]
   * @param {() => void} [callbacks.onSwitchRole]
   * @param {() => void} [callbacks.onServeAction]
   * @param {() => void} [callbacks.onRematch]
   */
  constructor(callbacks = {}) {
    this.callbacks = {
      onAttack: callbacks.onAttack || null,
      onReceive: callbacks.onReceive || null,
      onBlock: callbacks.onBlock || null,
      onSwitchRole: callbacks.onSwitchRole || null,
      onServeAction: callbacks.onServeAction || null,
      onRematch: callbacks.onRematch || null,
    };

    this.mode = 'idle'; // 'attack' | 'defense' | 'toss' | 'serve' | 'idle'
    this.availability = { tap: false, scissors: false, rolling: false, ballHeight: 0 };
    this.inAttackReach = false;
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

      /* サーブ権アイコン */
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

      /* スコアボード下段：サーブ残数＋タッチ数インジケータ */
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

      /* 中央上部の小型コールアウト（通常通知用） */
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
        right: max(18px, env(safe-area-inset-right));
        bottom: max(18px, env(safe-area-inset-bottom));
        display: flex;
        align-items: flex-end;
        gap: 12px;
      }

      .hud-cluster {
        display: none;
        align-items: flex-end;
        gap: 10px;
      }

      .hud-cluster.is-active {
        display: flex;
      }

      /* ボール高さインジケーター（2.5m ROLLING解禁ライン） */
      .hud-height-meter {
        width: 44px;
        height: 128px;
        padding: 6px 5px;
        border-radius: 12px;
        background: rgba(11, 15, 23, 0.78);
        border: 1px solid rgba(148, 163, 184, 0.28);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
      }

      .hud-height-track {
        position: relative;
        width: 12px;
        height: 86px;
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
        font-size: 10px;
        font-weight: 800;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        color: #e2e8f0;
      }

      .hud-height-tag {
        font-size: 8px;
        font-weight: 700;
        color: #fb7185;
      }

      .hud-btn-grid {
        position: relative;
        width: 222px;
        height: 148px;
      }

      .hud-btn {
        pointer-events: auto;
        position: absolute;
        width: 78px;
        height: 78px;
        border-radius: 50%;
        border: 2px solid rgba(148, 163, 184, 0.28);
        background: rgba(15, 23, 42, 0.72);
        color: rgba(226, 232, 240, 0.45);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1px;
        cursor: pointer;
        touch-action: none;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        transition: transform 90ms ease, box-shadow 130ms ease, border-color 130ms ease,
          background 130ms ease, opacity 130ms ease, color 130ms ease;
        opacity: 0.44;
        filter: saturate(0.35);
      }

      .hud-btn:active {
        transform: scale(0.92);
      }

      .hud-btn-key {
        font-size: 9px;
        font-weight: 700;
        opacity: 0.72;
      }

      .hud-btn-name {
        font-size: 12px;
        font-weight: 900;
        letter-spacing: 0.03em;
        line-height: 1.1;
      }

      .hud-btn-sub {
        font-size: 9px;
        font-weight: 600;
        opacity: 0.85;
      }

      .hud-btn-pos-left { left: 0; bottom: 6px; }
      .hud-btn-pos-center { left: 72px; bottom: 62px; }
      .hud-btn-pos-right { right: 0; bottom: 12px; }

      .hud-btn.is-ready {
        opacity: 1;
        filter: saturate(1.15);
        color: #ffffff;
      }

      .hud-btn.btn-tap.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(16, 185, 129, 0.92), rgba(6, 95, 70, 0.86));
        border-color: #6ee7b7;
        box-shadow: 0 0 20px rgba(16, 185, 129, 0.65), inset 0 0 12px rgba(255, 255, 255, 0.25);
      }

      .hud-btn.btn-scissors.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(14, 165, 233, 0.95), rgba(29, 78, 216, 0.88));
        border-color: #7dd3fc;
        box-shadow: 0 0 22px rgba(56, 189, 248, 0.72), inset 0 0 12px rgba(255, 255, 255, 0.25);
      }

      .hud-btn.btn-rolling.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(244, 63, 94, 0.96), rgba(180, 83, 9, 0.92));
        border-color: #fde047;
        box-shadow: 0 0 26px rgba(244, 63, 94, 0.85), 0 0 12px rgba(253, 224, 71, 0.65),
          inset 0 0 14px rgba(255, 255, 255, 0.3);
        animation: rolling-pulse 0.85s ease-in-out infinite;
      }

      @keyframes rolling-pulse {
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
        align-items: center;
        gap: 8px;
      }

      .hud-serve-btn {
        pointer-events: auto;
        width: 102px;
        height: 102px;
        border-radius: 50%;
        border: 2.5px solid #fde047;
        background: radial-gradient(circle at 35% 30%, rgba(250, 204, 21, 0.95), rgba(180, 83, 9, 0.92));
        color: #ffffff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        cursor: pointer;
        touch-action: none;
        box-shadow: 0 0 26px rgba(250, 204, 21, 0.72), inset 0 0 14px rgba(255, 255, 255, 0.3);
        transition: transform 90ms ease, opacity 130ms ease;
      }

      .hud-serve-btn:active {
        transform: scale(0.92);
      }

      .hud-serve-btn.is-disabled {
        opacity: 0.42;
        filter: saturate(0.35);
        box-shadow: none;
      }

      .hud-serve-guide {
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(11, 15, 23, 0.78);
        border: 1px solid rgba(250, 204, 21, 0.45);
        color: #fef08a;
        font-size: 10px;
        font-weight: 700;
      }

      /* トスモード時プロンプト */
      .hud-toss-hint {
        display: none;
        padding: 11px 16px;
        border-radius: 14px;
        background: rgba(245, 158, 11, 0.2);
        border: 1.5px solid rgba(251, 191, 36, 0.78);
        color: #fef3c7;
        font-size: 12px;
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
        font-size: 10px;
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

    // 2. 上部中央：コンパクトスコアボード＋サーブ権＋タッチ数インジケータ
    this.scoreboard = document.createElement('div');
    this.scoreboard.className = 'hud-scoreboard';

    const scoreMain = document.createElement('div');
    scoreMain.className = 'hud-score-main';

    // 自陣側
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

    // 中央セット＆デュース表示
    const centerCol = document.createElement('div');
    centerCol.className = 'hud-score-center';
    this.setLabelEl = this._makeEl('span', 'hud-set-label', 'SET 1');
    this.deuceBadgeEl = this._makeEl('span', 'hud-deuce-badge', 'DEUCE');
    centerCol.append(this.setLabelEl, this.deuceBadgeEl);

    // 相手側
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

    // 下段：サーブ残数＋タッチ数インジケータ
    const scoreSub = this._makeEl('div', 'hud-score-sub');

    const serveGroup = this._makeEl('div', 'hud-sub-group');
    this.serveLabelEl = this._makeEl('span', '', 'SRV');
    this.servePips = [
      this._makeEl('span', 'hud-pip'),
      this._makeEl('span', 'hud-pip'),
      this._makeEl('span', 'hud-pip'),
    ];
    serveGroup.append(this.serveLabelEl, ...this.servePips);

    const divider = this._makeEl('span', '', '|');
    divider.style.opacity = '0.35';

    const touchGroup = this._makeEl('div', 'hud-sub-group');
    this.touchLabelEl = this._makeEl('span', '', 'TOUCH');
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

    // --- 攻撃クラスター ---
    this.attackCluster = this._makeEl('div', 'hud-cluster');

    const heightMeter = this._makeEl('div', 'hud-height-meter');
    const heightTag = this._makeEl('div', 'hud-height-tag', '2.5m+');
    const heightTrack = this._makeEl('div', 'hud-height-track');
    this.heightFill = this._makeEl('div', 'hud-height-fill');
    const thresholdLine = this._makeEl('div', 'hud-height-threshold');
    heightTrack.append(this.heightFill, thresholdLine);
    this.heightVal = this._makeEl('div', 'hud-height-val', '0.0m');
    heightMeter.append(heightTag, heightTrack, this.heightVal);

    const attackGrid = this._makeEl('div', 'hud-btn-grid');
    this.btnTap = this._createButton({
      className: 'hud-btn btn-tap hud-btn-pos-left',
      keyHint: 'J',
      label: 'TAP',
      sub: '1.2-2.8m',
      onPress: () => this._triggerAttack('tap'),
    });
    this.btnScissors = this._createButton({
      className: 'hud-btn btn-scissors hud-btn-pos-center',
      keyHint: 'K',
      label: 'SCISSORS',
      sub: '1.6-3.2m',
      onPress: () => this._triggerAttack('scissors'),
    });
    this.btnRolling = this._createButton({
      className: 'hud-btn btn-rolling hud-btn-pos-right',
      keyHint: 'L',
      label: 'ROLLING',
      sub: '2.5m+限定',
      onPress: () => this._triggerAttack('rolling'),
    });
    attackGrid.append(this.btnTap, this.btnScissors, this.btnRolling);
    this.attackCluster.append(heightMeter, attackGrid);

    // --- 守備クラスター ---
    this.defenseCluster = this._makeEl('div', 'hud-cluster');
    const defenseGrid = this._makeEl('div', 'hud-btn-grid');
    this.btnReceive = this._createButton({
      className: 'hud-btn btn-receive hud-btn-pos-left is-ready',
      keyHint: 'J',
      label: 'RECEIVE',
      sub: 'レシーブ',
      onPress: () => this.callbacks.onReceive && this.callbacks.onReceive(),
    });
    this.btnBlock = this._createButton({
      className: 'hud-btn btn-block hud-btn-pos-center is-ready',
      keyHint: 'K',
      label: 'BLOCK',
      sub: 'ネット際',
      onPress: () => this.callbacks.onBlock && this.callbacks.onBlock(),
    });
    this.btnSwitch = this._createButton({
      className: 'hud-btn btn-switch hud-btn-pos-right is-ready',
      keyHint: 'SPACE',
      label: '切替',
      sub: '前衛⇔後衛',
      onPress: () => this.callbacks.onSwitchRole && this.callbacks.onSwitchRole(),
    });
    defenseGrid.append(this.btnReceive, this.btnBlock, this.btnSwitch);
    this.defenseCluster.appendChild(defenseGrid);

    // --- サーブクラスター ---
    this.serveCluster = this._makeEl('div', 'hud-cluster');
    const serveBox = this._makeEl('div', 'hud-serve-box');
    this.serveGuideEl = this._makeEl('div', 'hud-serve-guide', '左スティックでコース狙い');
    this.btnServe = document.createElement('button');
    this.btnServe.type = 'button';
    this.btnServe.className = 'hud-serve-btn';
    this.btnServeKey = this._makeEl('span', 'hud-btn-key', '[SPACE / J]');
    this.btnServeLabel = this._makeEl('span', 'hud-btn-name', 'SERVE TOSS');
    this.btnServeLabel.style.fontSize = '13px';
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

    // --- トス待機ヒント ---
    this.tossHintEl = this._makeEl('div', 'hud-toss-hint');
    this.tossHintEl.innerHTML =
      '▲ 右半面を上スワイプでトス<span>小/速=クイック(シザース向き) ・ 大/長=高ロブ(2.5m+ローリング解禁) ・ 左右=振り分け</span>';

    this.actionDock.append(
      this.attackCluster,
      this.defenseCluster,
      this.serveCluster,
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

  _triggerAttack(type) {
    if (this.mode !== 'attack') return;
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

      if (this.mode === 'attack') {
        if (e.code === 'KeyJ') {
          e.preventDefault();
          this._triggerAttack('tap');
        } else if (e.code === 'KeyK') {
          e.preventDefault();
          this._triggerAttack('scissors');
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
   * HUDモード切替 ('attack' | 'defense' | 'toss' | 'serve' | 'idle')
   */
  setMode(mode) {
    this.mode = mode;
    this.attackCluster.classList.toggle('is-active', mode === 'attack');
    this.defenseCluster.classList.toggle('is-active', mode === 'defense');
    this.serveCluster.classList.toggle('is-active', mode === 'serve');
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
   * スコアボード・サーブ権アイコン・タッチ数インジケータを更新
   * @param {ReturnType<import('../core/MatchEngine.js').MatchEngine['getSnapshot']>} snap
   */
  updateScoreboard(snap) {
    if (!snap) return;

    this.playerScoreEl.textContent = String(snap.scores.player);
    this.oppScoreEl.textContent = String(snap.scores.opponent);
    this.setLabelEl.textContent = `SET ${snap.currentSet}`;
    this.deuceBadgeEl.classList.toggle('is-active', Boolean(snap.isDeuce));

    // セット獲得ドット
    this.playerSetDots.forEach((dot, idx) => {
      dot.className = idx < snap.sets.player ? 'hud-set-dot won-player' : 'hud-set-dot';
    });
    this.oppSetDots.forEach((dot, idx) => {
      dot.className = idx < snap.sets.opponent ? 'hud-set-dot won-opponent' : 'hud-set-dot';
    });

    // サーブ権アイコン＆残りサーブ数
    this.playerServeIcon.classList.toggle('is-serving', snap.servingTeam === 'player');
    this.oppServeIcon.classList.toggle('is-serving', snap.servingTeam === 'opponent');
    this.serveLabelEl.textContent = snap.servingTeam === 'player' ? 'YOU SRV' : 'CPU SRV';
    this.servePips.forEach((pip, idx) => {
      pip.className = idx < snap.servesRemaining ? 'hud-pip serve-on' : 'hud-pip';
    });

    // タッチ数インジケータ (0..3)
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
   * サーブ用HUDボタンの状態更新
   */
  updateServeState({ phase, isPlayerServing }) {
    this._serveCanTrigger = Boolean(isPlayerServing);
    this.btnServe.classList.toggle('is-disabled', !isPlayerServing);

    if (!isPlayerServing) {
      this.btnServeLabel.textContent = 'CPU SERVE';
      this.btnServeSub.textContent = 'レシーブ構え';
      this.serveGuideEl.textContent = '相手サーブに備えて位置取り';
      return;
    }

    if (phase === 'wait') {
      this.btnServeLabel.textContent = 'SERVE TOSS';
      this.btnServeSub.textContent = 'フィーダー投入';
      this.serveGuideEl.textContent = '押してフィーダーからトスを呼ぶ';
    } else {
      this.btnServeLabel.textContent = 'KICK!';
      this.btnServeSub.textContent = 'ホースサーブ';
      this.serveGuideEl.textContent = '左入力でコース指定 → タイミングよく蹴る！';
    }
  }

  /**
   * 攻撃3タッチ目：ボール高さに応じて発動可能な技ボタンのみ発光（ROLLINGは 2.5m+ 限定）
   */
  updateAttackState(ballHeight, inReach = true) {
    this.inAttackReach = inReach;
    const avail = getAttackAvailability(ballHeight);
    this.availability = {
      ballHeight: avail.ballHeight,
      tap: inReach && avail.tap,
      scissors: inReach && avail.scissors,
      rolling: inReach && avail.rolling,
    };

    this.btnTap.classList.toggle('is-ready', this.availability.tap);
    this.btnScissors.classList.toggle('is-ready', this.availability.scissors);
    this.btnRolling.classList.toggle('is-ready', this.availability.rolling);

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

  /**
   * 得点時・セット獲得時の大型カットイン表示
   */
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

  /**
   * ラリー中の小型コールアウト表示
   */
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

  /**
   * 試合終了リザルトモーダルを表示
   */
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
    const statItems = [
      { label: 'ROLLING', val: pStats.rolling },
      { label: 'SHUTOUT BLOCK', val: pStats.block },
      { label: 'SERVICE ACE', val: pStats.ace },
      { label: 'SCISSORS', val: pStats.scissors },
      { label: 'TAP SHOT', val: pStats.tap },
      { label: 'TOTAL PTS', val: pStats.points },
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

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    if (this._calloutTimeout) clearTimeout(this._calloutTimeout);
    if (this._cutinTimeout) clearTimeout(this._cutinTimeout);
    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
  }
}
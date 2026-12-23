import * as THREE from 'three';
import { ANIM_STATES, COURT, NET, PHYSICS, QTE } from '../config.js';
import {
  createAttackTrajectory,
  createServeTrajectory,
  createTossTrajectory,
  createTrajectory,
  evaluateBlockCollision,
  getAttackAvailability,
  sampleTrajectory,
} from '../core/Trajectory.js';
import {
  MINIGAME_IDS,
  MINIGAME_MAX_LIVES,
  STRIKEOUT_CELLS,
  getMinigameDef,
  getStrikeoutCellRect,
} from './minigameConfig.js';

function getFlxWindowScale(stats) {
  const base = QTE?.FLX_BASE_STAT ?? 65;
  const minScale = QTE?.MIN_WINDOW_SCALE ?? 0.72;
  const maxScale = QTE?.MAX_WINDOW_SCALE ?? 1.42;
  const flx = Math.max(30, Math.min(99, stats?.FLX ?? base));
  return Math.max(minScale, Math.min(maxScale, 1.0 + ((flx - base) / 34) * 0.36));
}

export class MinigameEngine {
  /**
   * @param {Object} deps
   */
  constructor({
    props,
    playerTeam,
    opponentTeam,
    ballRenderer,
    sceneManager,
    inputAdapter,
    hud,
    soundFX,
    projectWorldToScreen,
    onComplete,
  }) {
    this.props = props;
    this.playerTeam = playerTeam;
    this.opponentTeam = opponentTeam;
    this.ballRenderer = ballRenderer;
    this.sceneManager = sceneManager;
    this.inputAdapter = inputAdapter;
    this.hud = hud;
    this.soundFX = soundFX;
    this.projectWorldToScreen = projectWorldToScreen;
    this.onComplete = onComplete;

    this.active = false;
    this.minigameId = null;
    this.bestScore = 0;
    this.score = 0;
    this.lives = MINIGAME_MAX_LIVES;
    this.phase = 'idle'; // 'playing' | 'gameover'
    this.gameoverDelay = 0;

    this.trajectory = null;
    this.elapsed = 0;
    this.netEvaluated = false;

    // ミニゲーム個別ステート
    this._strikeout = null;
    this._serveRec = null;
    this._targetToss = null;

    // 簡易ビープ用 AudioContext（SoundFXにビープが無い場合のフォールバック）
    this._beepCtx = null;

    this._mountOverlayHUD();
  }

  /* ========================================================================
   * ミニゲーム専用ミニHUD（ライフ3・スコア・目標/技指定・熱量ゲージ）
   * ======================================================================== */

  _mountOverlayHUD() {
    if (document.getElementById('st-mg-hud')) {
      this.hudRoot = document.getElementById('st-mg-hud');
      return;
    }

    const style = document.createElement('style');
    style.id = 'st-mg-hud-styles';
    style.textContent = `
      #st-mg-hud {
        position: fixed;
        top: max(8px, env(safe-area-inset-top));
        left: 50%;
        transform: translateX(-50%);
        z-index: 2350;
        display: none;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        pointer-events: none;
        user-select: none;
        font-family: 'Barlow Condensed', 'Noto Sans JP', sans-serif;
      }
      #st-mg-hud.is-visible { display: flex; }
      .mg-top-bar {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 6px 16px;
        border-radius: 12px;
        background: rgba(9, 13, 21, 0.88);
        border: 1px solid rgba(232, 185, 49, 0.45);
        box-shadow: 0 6px 20px rgba(0,0,0,0.45);
        color: #f8fafc;
      }
      .mg-lives {
        display: flex;
        gap: 5px;
        font-size: 18px;
        line-height: 1;
      }
      .mg-heart { color: #ff4d4f; text-shadow: 0 0 8px rgba(255,77,79,0.75); }
      .mg-heart.is-lost { color: rgba(148,163,184,0.28); text-shadow: none; }
      .mg-score-box {
        display: flex;
        align-items: baseline;
        gap: 6px;
      }
      .mg-score-box span { font-size: 11px; letter-spacing: 0.12em; color: #94a3b8; font-weight: 800; }
      .mg-score-box strong { font-size: 26px; font-weight: 900; color: #c6f91f; line-height: 1; }
      .mg-best { font-size: 12px; color: #e8b931; font-weight: 800; letter-spacing: 0.08em; }
      .mg-prompt-pill {
        padding: 5px 14px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.9);
        border: 1.5px solid #38bdf8;
        color: #f8fafc;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.06em;
        box-shadow: 0 4px 14px rgba(0,0,0,0.4);
      }

      /* アタックストラックアウト用：BGM/SFXの下（画面右上）へ移動 */
      #st-mg-hud.is-strikeout {
        top: calc(max(10px, env(safe-area-inset-top)) + 38px);
        left: auto;
        right: max(12px, env(safe-area-inset-right));
        transform: none;
        align-items: flex-end;
      }
      #st-mg-hud.is-strikeout .mg-top-bar {
        padding: 6px 12px;
        gap: 10px;
      }
      #st-mg-hud.is-strikeout .mg-prompt-pill {
        display: block;
        padding: 4px 12px;
        font-size: 13px;
      }
      /* 連続サーブレシーブ・ターゲットトス用：下部ボックスを完全に消す */
      #st-mg-hud.is-serve-rec .mg-prompt-pill,
      #st-mg-hud.is-target-toss .mg-prompt-pill {
        display: none;
      }

      /* 開始前 3・2・1 カウントダウン */
      @keyframes stCountdownPop {
        0%   { opacity: 0; transform: translate(-50%, -50%) scale(1.9); }
        18%  { opacity: 1; transform: translate(-50%, -50%) scale(0.95); }
        32%  { opacity: 1; transform: translate(-50%, -50%) scale(1.0); }
        88%  { opacity: 1; transform: translate(-50%, -50%) scale(1.0); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(0.75); }
      }
      #st-mg-countdown {
        position: fixed;
        top: 44%;
        left: 50%;
        z-index: 3500;
        display: none;
        pointer-events: none;
        user-select: none;
        font-family: 'Barlow Condensed', 'Arial Narrow', sans-serif;
        font-size: clamp(96px, 20vmin, 180px);
        font-weight: 900;
        font-style: italic;
        line-height: 1;
        color: #c6f91f;
        text-shadow: 0 8px 28px rgba(0,0,0,0.8), 0 0 24px rgba(198,249,31,0.65);
        transform: translate(-50%, -50%);
      }
      #st-mg-countdown.is-popping {
        display: block;
        animation: stCountdownPop 0.92s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      /* 審判からの技指定吹き出し */
      @keyframes stRefBubblePop {
        0%   { opacity: 0; transform: translate(-50%, -95%) scale(0.5); }
        55%  { opacity: 1; transform: translate(-50%, -105%) scale(1.1); }
        100% { opacity: 1; transform: translate(-50%, -100%) scale(1); }
      }
      #st-mg-ref-bubble {
        position: fixed;
        z-index: 2600;
        display: none;
        pointer-events: none;
        user-select: none;
        transform: translate(-50%, -100%);
      }
      #st-mg-ref-bubble.is-visible {
        display: block;
        animation: stRefBubblePop 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      #st-mg-ref-bubble .mg-ref-body {
        position: relative;
        padding: 6px 14px;
        border-radius: 14px;
        background: #ffffff;
        border: 2.5px solid #0f172a;
        box-shadow: 0 5px 16px rgba(0,0,0,0.45);
        font-family: 'Barlow Condensed', 'Noto Sans JP', sans-serif;
        font-size: 16px;
        font-weight: 900;
        letter-spacing: 0.04em;
        white-space: nowrap;
      }
      #st-mg-ref-bubble .mg-ref-body::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: -9px;
        transform: translateX(-50%);
        border-left: 7px solid transparent;
        border-right: 7px solid transparent;
        border-top: 9px solid #ffffff;
        filter: drop-shadow(0 2px 0 #0f172a);
      }
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'st-mg-hud';
    root.innerHTML = `
      <div class="mg-top-bar">
        <div class="mg-lives" data-mg-lives></div>
        <div class="mg-score-box">
          <span data-mg-unit>SCORE</span>
          <strong data-mg-score>0</strong>
        </div>
        <div class="mg-best" data-mg-best>BEST 0</div>
      </div>
      <div class="mg-prompt-pill" data-mg-prompt>READY</div>
    `;
    document.body.appendChild(root);

    const countdownEl = document.createElement('div');
    countdownEl.id = 'st-mg-countdown';
    document.body.appendChild(countdownEl);

    const refBubbleEl = document.createElement('div');
    refBubbleEl.id = 'st-mg-ref-bubble';
    refBubbleEl.innerHTML = '<div class="mg-ref-body" data-ref-text></div>';
    document.body.appendChild(refBubbleEl);

    this.hudRoot = root;
    this.hudLivesEl = root.querySelector('[data-mg-lives]');
    this.hudUnitEl = root.querySelector('[data-mg-unit]');
    this.hudScoreEl = root.querySelector('[data-mg-score]');
    this.hudBestEl = root.querySelector('[data-mg-best]');
    this.hudPromptEl = root.querySelector('[data-mg-prompt]');
    this.countdownEl = countdownEl;
    this.refBubbleEl = refBubbleEl;
    this.refBubbleTextEl = refBubbleEl.querySelector('[data-ref-text]');
  }

  _updateOverlayHUD(promptText = null, promptColor = '#38bdf8') {
    if (!this.hudRoot) return;
    this.hudLivesEl.innerHTML = Array.from({ length: MINIGAME_MAX_LIVES }, (_, i) =>
      `<span class="mg-heart ${i < this.lives ? '' : 'is-lost'}">♥</span>`
    ).join('');
    this.hudScoreEl.textContent = String(this.score);
    this.hudBestEl.textContent = `BEST ${Math.max(this.bestScore, this.score)}`;
    if (promptText !== null) {
      this.hudPromptEl.textContent = promptText;
      this.hudPromptEl.style.borderColor = promptColor;
      this.hudPromptEl.style.color = promptColor;
    }
  }

  _playBeep(freq = 880, duration = 0.09) {
    if (this.soundFX?.isMuted?.()) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this._beepCtx) this._beepCtx = new Ctx();
      if (this._beepCtx.state === 'suspended') this._beepCtx.resume();
      const osc = this._beepCtx.createOscillator();
      const gain = this._beepCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, this._beepCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this._beepCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this._beepCtx.destination);
      osc.start();
      osc.stop(this._beepCtx.currentTime + duration);
    } catch {
      // ignore audio context errors
    }
  }

  _setBallVisible(visible) {
    const br = this.ballRenderer;
    if (!br) return;
    if (typeof br.setVisible === 'function') {
      br.setVisible(visible);
      return;
    }

    const skipPattern = /(scene|camera|renderer|ring|landing|trail|line|beacon|marker)/i;
    let toggled = false;
    for (const [key, val] of Object.entries(br)) {
      if (!val || typeof val !== 'object') continue;
      if (!val.isObject3D || val.isScene || val.isCamera) continue;
      if (skipPattern.test(key)) continue;
      val.visible = visible;
      toggled = true;
    }

    if (!visible && !toggled && typeof br.updateBall === 'function') {
      br.updateBall({ x: 0, y: -50, z: 0 }, { vx: 0, vy: 0, vz: 0 }, 0, this.sceneManager.camera);
    }
  }

  /* ========================================================================
   * 開始・停止・共通ライフ／スコア管理
   * ======================================================================== */

  start(minigameId, { bestScore = 0 } = {}) {
    const def = getMinigameDef(minigameId);
    this.active = true;
    this.minigameId = def.id;
    this.bestScore = bestScore;
    this.score = 0;
    this.lives = MINIGAME_MAX_LIVES;
    this.phase = 'playing';
    this.gameoverDelay = 0;
    this.trajectory = null;
    this.elapsed = 0;
    this.netEvaluated = false;

    this.hud.setScoreboardVisible?.(false);
    this.hud.hideMatchResult();
    this.ballRenderer.clearTrail?.();
    this.ballRenderer.hideLandingRing?.();
    this._setBallVisible(false);
    const isStrikeout = def.id === MINIGAME_IDS.ATTACK_STRIKEOUT;
    const isServeRec = def.id === MINIGAME_IDS.SERVE_RECEIVE;
    const isTargetToss = def.id === MINIGAME_IDS.TARGET_TOSS;
    const useCompactCornerHud = isStrikeout || isServeRec || isTargetToss;

    this.hudUnitEl.textContent = def.unitLabel;
    this.hudRoot.classList.toggle('is-strikeout', useCompactCornerHud);
    this.hudRoot.classList.toggle('is-serve-rec', isServeRec);
    this.hudRoot.classList.toggle('is-target-toss', isTargetToss);
    if (useCompactCornerHud) {
      const audioBar = document.getElementById('st-audio-toggle-bar');
      if (audioBar) {
        const rect = audioBar.getBoundingClientRect();
        this.hudRoot.style.top = `${Math.round(rect.bottom + 6)}px`;
      } else {
        this.hudRoot.style.top = '';
      }
    } else {
      this.hudRoot.style.top = '';
    }
    this.hudRoot.classList.add('is-visible');
    this.refBubbleEl?.classList.remove('is-visible');
    if (this.refBubbleEl) this.refBubbleEl.style.display = 'none';
    this.inputAdapter.setTossPromptVisible(false);

    if (isStrikeout) {
      this._initAttackStrikeout();
    } else if (isServeRec) {
      this.hud.setAttackGaugesVisible?.(false);
      this._initServeReceive();
    } else if (isTargetToss) {
      this.hud.setAttackGaugesVisible?.(false);
      this._initTargetToss();
    }

    this._updateOverlayHUD();
    if (!useCompactCornerHud) {
      this.hud.showCallout(def.name, def.nameJa, def.accentColor, 1500);
    }
  }

  stop() {
    this.active = false;
    this.phase = 'idle';
    this.trajectory = null;
    this.props.clear();
    this.hudRoot?.classList.remove('is-visible', 'is-strikeout', 'is-serve-rec', 'is-target-toss');
    if (this.hudRoot) this.hudRoot.style.top = '';
    this.countdownEl?.classList.remove('is-popping');
    this.refBubbleEl?.classList.remove('is-visible');
    if (this.refBubbleEl) this.refBubbleEl.style.display = 'none';
    this.hud.setAttackGaugesVisible?.(true);
    this.hud.setScoreboardVisible?.(true);
    this.hud.setMode('idle');
    this.inputAdapter.setGestureMode('idle');
    this.ballRenderer.clearTrail?.();
    this.ballRenderer.hideLandingRing?.();
    this._setBallVisible(true);
    for (const role of ['tekong', 'feeder', 'killer']) {
      const p = this.playerTeam.getAthlete(role);
      if (p) p.serveReceiveCrouch = false;
      const o = this.opponentTeam[role];
      if (o) {
        o.serveReceiveCrouch = false;
        o.position.y = 0;
        if (o.root) o.root.position.y = 0;
      }
    }
    this._restoreAllAthletesVisibility();
    this._restoreAllAthletesVisibility();
  }

  _restoreAllAthletesVisibility() {
    for (const role of ['tekong', 'feeder', 'killer']) {
      const p = this.playerTeam.getAthlete(role);
      if (p?.root) p.root.visible = true;
      const o = this.opponentTeam[role];
      if (o?.root) o.root.visible = true;
    }
  }

  _placeAthlete(athlete, x, z, yaw = Math.PI) {
    if (!athlete) return;
    if (typeof athlete.setPosition === 'function') {
      athlete.setPosition(x, z);
    } else {
      athlete.position.set(x, 0, z);
    }
    athlete.yaw = yaw;
    athlete._syncTransform?.();
  }

  _syncAthleteVisual(athlete, dt, moveX, moveZ, lookAtPos, speedScale = 1.0) {
    if (!athlete) return;
    const targetX = athlete.position.x + moveX * 0.5;
    const targetZ = athlete.position.z + moveZ * 0.5;
    if (typeof athlete.updateTowardsTarget === 'function') {
      athlete.updateTowardsTarget(targetX, targetZ, dt, speedScale, lookAtPos);
    } else {
      athlete._syncTransform?.();
    }
  }

  _addScore(points = 1, callout = null) {
    this.score += points;
    this._updateOverlayHUD();
    if (callout) {
      this.hud.showCallout(callout.title, callout.sub || '', callout.color || '#c6f91f', 850);
    }
  }

  _loseLife(reasonTitle, reasonSub = '') {
    if (this.phase !== 'playing') return;
    this.lives = Math.max(0, this.lives - 1);
    this._updateOverlayHUD();
    this.sceneManager.triggerCameraShake(0.14, 0.18);
    this.hud.showCallout(reasonTitle, reasonSub || `残りライフ: ${this.lives}`, '#ff4d4f', 950);

    if (this.lives <= 0) {
      this.phase = 'gameover';
      this.gameoverDelay = 1.15;
      this.hud.showCutIn('FINISH!', `FINAL SCORE: ${this.score}`, '#e8b931', 1200);
    }
  }

  /* ========================================================================
   * ① アタック・ストラックアウト
   * ======================================================================== */

  _initAttackStrikeout() {
    this.props.setupAttackStrikeout();
    this._restoreAllAthletesVisibility();

    // 自陣は killer のみ表示・操作固定、相手は全員非表示
    this.playerTeam.getAthlete('tekong').root.visible = false;
    this.playerTeam.getAthlete('feeder').root.visible = false;
    Object.values(this.opponentTeam).forEach((o) => (o.root.visible = false));

    const killer = this.playerTeam.getAthlete('killer');
    killer.root.visible = true;
    // yaw = 0 は +Z 向き（ネットに背中を向ける）
    this._placeAthlete(killer, 0.6, 1.55, 0);
    this.playerTeam.setActiveRole('killer');

    this.hud.setMode('attack');
    this.hud.setAttackGaugesVisible?.(false);
    this.hud.setStatus('STRIKEOUT', 'killer');
    this.inputAdapter.setGestureMode('idle');

    this._strikeout = {
      subState: 'countdown', // 'countdown' | 'cooldown' | 'warning' | 'toss_air' | 'attack_air'
      countdownTimer: 3.0,
      lastCountdownInt: 4,
      timer: 0.25,
      targetCell: null,
      requiredSkill: null, // null | 'scissors' | 'rolling'
      pendingJump: null,
      pendingAttack: null,
      nextToss: null,
      prevTossX: 0,
      tossTarget: { x: 0, z: 0.95 },
      usedSkill: null,
      usedFeint: false,
      lastAimX: 0,
      lastAimZ: 0,
      lastAimHoldTimer: 0,
    };

    this._pickNextStrikeoutTarget();
    this._planNextAutoToss();
  }

  _getStrikeoutDifficulty() {
    const s = this.score;
    const maxSpread = Math.max(2.2, COURT.HALF_WIDTH - 0.42);
    if (s <= 4) {
      return {
        spreadX: 1.05,
        maxDeltaX: 2.0,
        interval: 0.82,
        flightScale: 0.96,
        skillRate: 0,
        lobMin: 0.62,
        lobMax: 0.80,
      };
    }
    if (s <= 11) {
      return {
        spreadX: 1.85,
        maxDeltaX: 2.8,
        interval: 0.58,
        flightScale: 0.93,
        skillRate: 0.3,
        lobMin: 0.58,
        lobMax: 0.82,
      };
    }
    if (s <= 19) {
      return {
        spreadX: Math.min(maxSpread, 2.35),
        maxDeltaX: 3.3,
        interval: 0.42,
        flightScale: 0.90,
        skillRate: 0.65,
        lobMin: 0.56,
        lobMax: 0.84,
      };
    }
    const extra = s - 20;
    return {
      spreadX: maxSpread,
      maxDeltaX: 3.7,
      interval: Math.max(0.28, 0.40 - extra * 0.012),
      flightScale: Math.max(0.86, 0.89 - extra * 0.003),
      skillRate: Math.min(1.0, 0.88 + extra * 0.01),
      lobMin: 0.54,
      lobMax: 0.84,
    };
  }

  _pickNextStrikeoutTarget() {
    const st = this._strikeout;
    const diff = this._getStrikeoutDifficulty();
    const prevId = st.targetCell?.id;

    let pool = STRIKEOUT_CELLS.filter((c) => c.id !== prevId);
    if (this.score >= 3 && st.targetCell) {
      const oppRow = st.targetCell.row === 'front' ? 'back' : 'front';
      if (Math.random() < 0.72) {
        pool = pool.filter((c) => c.row === oppRow);
      }
    }

    const picked = pool[Math.floor(Math.random() * pool.length)] || STRIKEOUT_CELLS[0];
    st.targetCell = picked;

    if (Math.random() < diff.skillRate) {
      st.requiredSkill = Math.random() < 0.5 ? 'scissors' : 'rolling';
    } else {
      st.requiredSkill = null;
    }

    this.props.setActiveStrikeoutTarget(picked.id);
    this.props.setRefereeCall(st.requiredSkill);
    const hexColor =
      typeof picked.color === 'number'
        ? `#${picked.color.toString(16).padStart(6, '0')}`
        : picked.color || '#38bdf8';
    this._updateOverlayHUD(`NEXT ▶ ${picked.label}`, hexColor);
    this.updateWorldOverlays();
  }

  _planNextAutoToss() {
    const st = this._strikeout;
    const diff = this._getStrikeoutDifficulty();

    // 左右にしっかり振りつつ、到達不能な端から端への飛び方は制限
    let targetX = (Math.random() * 2 - 1) * diff.spreadX;
    if (this.score >= 2 && Math.sign(targetX) === Math.sign(st.prevTossX) && Math.abs(st.prevTossX) > 0.4) {
      if (Math.random() < 0.75) targetX = -targetX;
    }
    targetX = THREE.MathUtils.clamp(
      targetX,
      st.prevTossX - diff.maxDeltaX,
      st.prevTossX + diff.maxDeltaX
    );
    targetX = THREE.MathUtils.clamp(targetX, -diff.spreadX, diff.spreadX);
    st.prevTossX = targetX;

    const targetZ = 0.85 + Math.random() * 0.35;
    const minRatio = st.requiredSkill === 'rolling' ? 0.74 : diff.lobMin;
    const heightRatio = minRatio + Math.random() * Math.max(0.05, diff.lobMax - minRatio);
    const flightTime = (0.94 + heightRatio * 0.44) * diff.flightScale;

    st.nextToss = { targetX, targetZ, heightRatio, flightTime };
    // 次の発射方向へ今から滑らかに旋回開始
    this.props.setTossMachineAim(targetX, targetZ, heightRatio);
  }

  _launchAutoToss() {
    const st = this._strikeout;
    if (!st.nextToss) this._planNextAutoToss();
    const { targetX, targetZ, heightRatio, flightTime } = st.nextToss;
    st.nextToss = null;

    // 機械の銃口ワールド座標から発射
    const origin = this.props.getTossMuzzlePosition();
    const { trajectory: baseTrajectory, attackSpot } = createTossTrajectory(
      origin,
      { targetX, targetZ, heightRatio, flightTime, typeLabel: 'AUTO TOSS' },
      { FLX: 95 },
      1
    );

    // 現在の頂点高度から厳密に +0.5m 上げるための滞空時間を算出して再生成
    const TOSS_APEX_BOOST_Y = 0.5;
    const baseSample0 = sampleTrajectory(baseTrajectory, 0);
    const y0 = baseSample0.y ?? origin.y;
    const yTarget = baseTrajectory.target?.y ?? 0;
    const baseT = Math.max(0.2, baseTrajectory.flightTime || flightTime);
    const gEff = Math.max(
      PHYSICS.GRAVITY * 0.5,
      (2 * (y0 - yTarget + (baseSample0.vy || 0) * baseT)) / (baseT * baseT)
    );
    const currentApexY =
      baseTrajectory.apex?.y ??
      y0 + (Math.max(0, baseSample0.vy || 0) ** 2) / (2 * gEff);
    const targetApexY = Math.max(y0 + 0.2, currentApexY + TOSS_APEX_BOOST_Y);
    const boostedFlightTime =
      Math.sqrt((2 * Math.max(0.05, targetApexY - y0)) / gEff) +
      Math.sqrt((2 * Math.max(0.05, targetApexY - yTarget)) / gEff);

    const trajectory = createTrajectory(
      origin,
      {
        x: baseTrajectory.target?.x ?? targetX,
        y: yTarget,
        z: baseTrajectory.target?.z ?? targetZ,
      },
      boostedFlightTime,
      {
        shotType: baseTrajectory.shotType || 'TOSS',
        extraGravity: Math.max(0, gEff - PHYSICS.GRAVITY),
      }
    );

    this._setBallVisible(true);
    this.trajectory = trajectory;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.ballRenderer.clearTrail?.();
    st.tossTarget = attackSpot;
    st.pendingJump = null;
    st.pendingAttack = null;
    st.subState = 'toss_air';

    this.props.triggerTossMachineFire();
    this.soundFX?.playBallHit?.('toss', 0.65);
    this._playBeep(1180, 0.07);
  }

  _lerpYaw(athlete, targetYaw, dt, rate = 9.5) {
    if (!athlete) return;
    let diff = targetYaw - athlete.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    athlete.yaw += diff * (1 - Math.exp(-rate * dt));
    athlete._syncTransform?.();
  }

  _showCountdownNumber(num) {
    if (!this.countdownEl) return;
    this.countdownEl.textContent = String(num);
    this.countdownEl.classList.remove('is-popping');
    void this.countdownEl.offsetWidth;
    this.countdownEl.classList.add('is-popping');
    this._playBeep(num === 1 ? 880 : 660, 0.12);
  }

  updateWorldOverlays() {
    if (!this.refBubbleEl) return;
    const st = this._strikeout;
    if (
      !this.active ||
      this.minigameId !== MINIGAME_IDS.ATTACK_STRIKEOUT ||
      !st ||
      !st.requiredSkill
    ) {
      this.refBubbleEl.classList.remove('is-visible');
      this.refBubbleEl.style.display = 'none';
      return;
    }
    const headPos = this.props.getRefereeHeadPosition();
    if (!headPos) {
      this.refBubbleEl.classList.remove('is-visible');
      this.refBubbleEl.style.display = 'none';
      return;
    }
    const screen = this.projectWorldToScreen(headPos.x, headPos.y, headPos.z);
    if (!screen.inFront) {
      this.refBubbleEl.style.display = 'none';
      return;
    }
    const isRolling = st.requiredSkill === 'rolling';
    this.refBubbleTextEl.textContent = isRolling ? 'ローリング！' : 'シザース！';
    this.refBubbleTextEl.style.color = isRolling ? '#e11d48' : '#0284c7';
    this.refBubbleEl.style.display = 'block';
    this.refBubbleEl.style.left = `${screen.x}px`;
    this.refBubbleEl.style.top = `${screen.y}px`;
    this.refBubbleEl.classList.add('is-visible');
  }

  _enterStrikeoutCooldown() {
    const st = this._strikeout;
    st.subState = 'cooldown';
    st.timer = this._getStrikeoutDifficulty().interval;
    this._planNextAutoToss();
  }

  _updateAttackStrikeout(dt) {
    const st = this._strikeout;
    const killer = this.playerTeam.getAthlete('killer');

    // 開始前カウントダウン（3 → 2 → 1）
    if (st.subState === 'countdown') {
      st.countdownTimer -= dt;
      const curInt = Math.ceil(Math.max(0, st.countdownTimer));
      if (curInt >= 1 && curInt < st.lastCountdownInt) {
        st.lastCountdownInt = curInt;
        this._showCountdownNumber(curInt);
      }
      killer.updateTowardsTarget(
        killer.position.x,
        killer.position.z,
        dt,
        0.5,
        { x: killer.position.x, z: killer.position.z + 3.0 }
      );
      this._lerpYaw(killer, 0, dt, 10);
      this.playerTeam._syncActiveMarker?.(dt);
      this.updateWorldOverlays();

      if (st.countdownTimer <= 0) {
        this.countdownEl?.classList.remove('is-popping');
        this._playBeep(1180, 0.18);
        st.subState = 'warning';
        st.timer = 0.25;
        this.props.setTossMachineWarning(true);
      }
      this.hud.updateAttackState(0, false, { isAirborne: false, attackerStats: killer.stats });
      return;
    }

    // 左スティック移動＆打ち分け方向保持（ジャンプ直後0.10秒は移動の惰性を拾わない）
    const moveVec = this.inputAdapter.getMoveVector();
    if (st.pendingJump && st.pendingJump.elapsed >= 0.10 && moveVec.magnitude > 0.14) {
      st.lastAimX = moveVec.x;
      st.lastAimZ = moveVec.z;
      st.lastAimHoldTimer = 0.30;
    } else if (st.lastAimHoldTimer > 0) {
      st.lastAimHoldTimer = Math.max(0, st.lastAimHoldTimer - dt);
      if (st.lastAimHoldTimer <= 0) {
        st.lastAimX = 0;
        st.lastAimZ = 0;
      }
    }

    // updateTowardsTarget で本編同等の機敏な移動＋向きを更新
    if (!st.pendingAttack && !st.pendingJump && moveVec.magnitude > 0.05) {
      const targetX = THREE.MathUtils.clamp(
        killer.position.x + moveVec.x * 2.2,
        -COURT.HALF_WIDTH + 0.35,
        COURT.HALF_WIDTH - 0.35
      );
      const targetZ = THREE.MathUtils.clamp(
        killer.position.z + moveVec.z * 2.2,
        0.45,
        COURT.HALF_LENGTH - 0.5
      );
      const lookAhead = {
        x: killer.position.x + moveVec.x * 2.8,
        z: killer.position.z + moveVec.z * 2.8,
      };
      const walkSpeedScale = 0.95 + ((killer.stats?.SPD ?? 68) / 100) * 0.30;
      killer.updateTowardsTarget(targetX, targetZ, dt, walkSpeedScale, lookAhead);
      killer.position.x = THREE.MathUtils.clamp(
        killer.position.x,
        -COURT.HALF_WIDTH + 0.35,
        COURT.HALF_WIDTH - 0.35
      );
      killer.position.z = THREE.MathUtils.clamp(
        killer.position.z,
        0.45,
        COURT.HALF_LENGTH - 0.5
      );
      killer._syncTransform?.();
    } else if (!st.pendingAttack && !st.pendingJump) {
      // スティック未操作時はネットに背中を向けて待機（yaw = 0）
      killer.updateTowardsTarget(
        killer.position.x,
        killer.position.z,
        dt,
        0.4,
        { x: killer.position.x, z: killer.position.z + 3.0 }
      );
      this._lerpYaw(killer, 0, dt, 9.0);
    } else {
      // ジャンプ・アタック動作中もモーション・ジャンプ高度を更新しつつネット側へ合わせる
      killer.updateTowardsTarget(
        killer.position.x,
        killer.position.z,
        dt,
        0.4,
        { x: killer.position.x, z: killer.position.z - 3.0 }
      );
      this._lerpYaw(killer, Math.PI, dt, 18.0);
    }
    this.playerTeam._syncActiveMarker?.(dt);
    this.updateWorldOverlays();

    // 待機 → 予告（間隔が短くても必ず予告が光るよう比例調整）→ トス発射
    if (st.subState === 'cooldown') {
      st.timer -= dt;
      const warnLead = Math.min(0.32, this._getStrikeoutDifficulty().interval * 0.7);
      if (st.timer <= warnLead) {
        st.subState = 'warning';
        this.props.setTossMachineWarning(true);
        this._playBeep(660, 0.06);
      }
      this.hud.updateAttackState(0, false, { isAirborne: false, attackerStats: killer.stats });
      return;
    }

    if (st.subState === 'warning') {
      st.timer -= dt;
      if (st.timer <= 0) {
        this._launchAutoToss();
      }
      this.hud.updateAttackState(0, false, { isAirborne: false, attackerStats: killer.stats });
      return;
    }

    if (!this.trajectory) return;
    this.elapsed += dt;
    const sample = sampleTrajectory(this.trajectory, this.elapsed);

    // トス滞空中：ジャンプ・アタック入力待ち
    if (st.subState === 'toss_air') {
      if (st.pendingJump) {
        st.pendingJump.elapsed += dt;
        if (st.pendingJump.elapsed >= st.pendingJump.duration) {
          st.pendingJump = null;
        }
      }

      if (st.pendingAttack) {
        // インパクト直前までスティックの狙い修正を反映＆ボールへ軽くホーミング
        if (moveVec.magnitude > 0.14) {
          st.pendingAttack.aimX = THREE.MathUtils.clamp(moveVec.x, -1, 1);
          st.pendingAttack.aimZ = THREE.MathUtils.clamp(-moveVec.z, -1, 1);
        }
        const homing = 1 - Math.exp(-5.5 * dt);
        killer.position.x = THREE.MathUtils.lerp(killer.position.x, sample.x, homing);
        killer.position.z = THREE.MathUtils.lerp(
          killer.position.z,
          Math.max(0.55, sample.z + 0.14),
          homing
        );
        killer._syncTransform?.();

        st.pendingAttack.timer -= dt;
        if (st.pendingAttack.timer <= 0 || sample.landed || sample.y <= 0.65) {
          const pa = st.pendingAttack;
          st.pendingAttack = null;
          this._launchStrikeoutAttack(pa, sample, killer);
          return;
        }
      }

      const dist = Math.hypot(killer.position.x - sample.x, killer.position.z - sample.z);
      const jumpProgress = st.pendingJump ? st.pendingJump.elapsed / st.pendingJump.duration : 0;
      this.hud.updateAttackState(sample.y, dist <= 1.85, {
        isAirborne: Boolean(st.pendingJump),
        jumpProgress,
        attackerStats: killer.stats,
      });

      if (sample.landed) {
        this.props.spawnBounceBall(
          { x: sample.x, y: PHYSICS.BALL_RADIUS, z: sample.z },
          { x: (sample.vx || 0) * 0.65, y: Math.max(2.6, Math.abs(sample.vy || 4) * 0.5), z: (sample.vz || 0) * 0.65 },
          { onFloorBounce: (v) => this.soundFX?.playFloorBounce?.(v) }
        );
        this._setBallVisible(false);
        this.ballRenderer.clearTrail?.();
        this.ballRenderer.hideLandingRing?.();
        this.trajectory = null;
        this._enterStrikeoutCooldown();
        this._loseLife('MISSED TOSS!', 'トスを打ち逃した！');
      }
      return;
    }

    // アタック飛翔中：ネット判定＆着弾マス判定
    if (st.subState === 'attack_air') {
      this.hud.updateAttackState(0, false, { isAirborne: false, attackerStats: killer.stats });
      const net = this.trajectory.netCheck;
      if (!this.netEvaluated && net.crossesNet && net.tNet !== null && this.elapsed >= net.tNet) {
        this.netEvaluated = true;
        if (net.hitNet && net.type === 'net_fault') {
          this.soundFX?.playNetHit?.('net_fault');
          this.props.spawnBounceBall(
            { x: sample.x, y: Math.max(0.5, sample.y), z: sample.z },
            { x: (sample.vx || 0) * 0.45, y: 2.8, z: -(sample.vz || -3) * 0.45 },
            { onFloorBounce: (v) => this.soundFX?.playFloorBounce?.(v) }
          );
          this._setBallVisible(false);
          this.ballRenderer.clearTrail?.();
          this.ballRenderer.hideLandingRing?.();
          this.trajectory = null;
          this._enterStrikeoutCooldown();
          this._loseLife('NET FAULT!', 'ネットに引っかかった！');
          return;
        }
      }

      if (sample.landed) {
        this._judgeStrikeoutLanding(sample);
      }
    }
  }

  _launchStrikeoutAttack(pa, sample, killer) {
    const st = this._strikeout;
    const strikeY = THREE.MathUtils.clamp(sample.y, 1.55, 4.25);
    const origin = { x: sample.x, y: strikeY, z: Math.max(0.48, Math.abs(sample.z)) };

    // 6マスの実座標範囲から、スティック方向(aimX, aimZ)に素直に対応する着弾点を算出
    let allMinX = Infinity;
    let allMaxX = -Infinity;
    let allMinZ = Infinity;
    let frontMinZ = Infinity;
    let frontZSum = 0;
    let frontCount = 0;
    let backZSum = 0;
    let backCount = 0;
    for (const cell of STRIKEOUT_CELLS) {
      const r = getStrikeoutCellRect(cell);
      allMinX = Math.min(allMinX, r.minX);
      allMaxX = Math.max(allMaxX, r.maxX);
      allMinZ = Math.min(allMinZ, r.minZ);
      const cz = (r.minZ + r.maxZ) * 0.5;
      if (cell.row === 'front') {
        frontMinZ = Math.min(frontMinZ, r.minZ);
        frontZSum += cz;
        frontCount += 1;
      } else {
        backZSum += cz;
        backCount += 1;
      }
    }
    const frontCenterZ = frontCount > 0 ? frontZSum / frontCount : -COURT.HALF_LENGTH * 0.30;
    const backCenterZ = backCount > 0 ? backZSum / backCount : -COURT.HALF_LENGTH * 0.74;
    const midZ = (frontCenterZ + backCenterZ) * 0.5;
    const frontBoundaryZ = Number.isFinite(frontMinZ) ? frontMinZ : midZ;

    // 1) 奥行き方向：上（またはニュートラル）で奥側、下入力で手前フェイント
    const rawZ = THREE.MathUtils.clamp(pa.aimZ, -1, 1);
    let targetZ;
    if (rawZ >= 0) {
      const t = Math.min(1, rawZ / 0.55);
      targetZ = THREE.MathUtils.lerp(midZ - 0.35, backCenterZ - 0.15, t);
    } else {
      const t = Math.min(1, -rawZ / 0.65);
      targetZ = THREE.MathUtils.lerp(midZ - 0.10, frontCenterZ + 0.10, t);
    }
    targetZ = THREE.MathUtils.clamp(targetZ, allMinZ + 0.42, -1.35);

    const isRolling = pa.attackType === 'rolling';
    // 手前マス領域に落ちるショットはフェイント扱いとしてふんわり山なり軌道にする
    const isDrop = targetZ >= frontBoundaryZ || rawZ < -0.22;

    // 2) 横方向：自身の打点(origin.x, origin.z)を起点にスティック傾きで打ち出し角度を決定
    const deadX = 0.10;
    const rawX = THREE.MathUtils.clamp(pa.aimX, -1, 1);
    const normX =
      Math.abs(rawX) <= deadX
        ? 0
        : (Math.abs(rawX) - deadX) / (1 - deadX);
    const effX = Math.sign(rawX) * Math.pow(normX, 1.35);
    const maxAngleRad = THREE.MathUtils.degToRad(isDrop ? 42 : 30);
    const shotAngle = effX * maxAngleRad;
    const dz = Math.max(1.5, origin.z - targetZ);
    const targetX = THREE.MathUtils.clamp(
      origin.x + Math.tan(shotAngle) * dz,
      -(COURT.HALF_WIDTH + 1.4),
      COURT.HALF_WIDTH + 1.4
    );
    const horizDist = Math.hypot(targetX - origin.x, targetZ - origin.z);
    const powNorm = Math.max(0.4, Math.min(1.0, (killer.stats?.POW ?? 70) / 100));
    const baseSpeed = (isRolling ? 14.0 : 11.8) + (powNorm - 0.65) * 2.2;
    let flightTime;
    if (isDrop) {
      const g = PHYSICS.GRAVITY;
      const feintApexY = Math.max(origin.y + 0.42, NET.HEIGHT + 0.90);
      const riseT = Math.sqrt((2 * Math.max(0.05, feintApexY - origin.y)) / g);
      const fallT = Math.sqrt((2 * feintApexY) / g);
      flightTime = THREE.MathUtils.clamp(riseT + fallT, 0.88, 1.18);
    } else {
      flightTime = THREE.MathUtils.clamp(horizDist / baseSpeed, 0.38, 0.78);
    }
    const extraGravity = isDrop ? 0 : isRolling ? 2.4 : 1.8;
    const shotType = isDrop ? 'FEINT_ATTACK' : isRolling ? 'ROLLING' : 'SCISSORS';

    let traj = createTrajectory(origin, { x: targetX, y: 0, z: targetZ }, flightTime, {
      shotType,
      extraGravity,
      curveAccelX: 0,
    });
    // 手前フェイントや十分な打点のショットがネットに当たる場合は滞空時間を少し伸ばして越えさせる
    for (let retry = 0; retry < 4; retry += 1) {
      if (!isDrop && origin.y < NET.HEIGHT + 0.05) break;
      if (!(traj.netCheck?.hitNet && traj.netCheck.type === 'net_fault')) break;
      flightTime += 0.09;
      traj = createTrajectory(origin, { x: targetX, y: 0, z: targetZ }, flightTime, {
        shotType,
        extraGravity,
        curveAccelX: 0,
      });
    }

    this.trajectory = traj;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.ballRenderer.clearTrail?.();
    st.usedSkill = pa.attackType;
    st.usedFeint = isDrop;
    st.subState = 'attack_air';

    this.sceneManager.spawnImpactEffect(origin, {
      intensity: isDrop ? 0.55 : isRolling ? 1.4 : 1.0,
      color: isDrop ? 0x6ee7b7 : isRolling ? 0xfef08a : 0x7dd3fc,
    });
    if (!isDrop) {
      this.sceneManager.triggerHitstop(0.045);
    }
    if (isDrop) {
      this.soundFX?.playBallHit?.('toss', 0.72);
    } else if (isRolling) {
      this.soundFX?.playRollingImpact?.();
    } else {
      this.soundFX?.playBallHit?.('scissors', 1.0);
    }
  }

  _judgeStrikeoutLanding(sample) {
    const st = this._strikeout;
    const target = st.targetCell;
    const rect = getStrikeoutCellRect(target);
    const tol = 0.24;
    const backLineGrace = target.row === 'back' ? 0.18 : 0;

    const inBounds =
      Boolean(this.trajectory?.bounds?.inBounds) ||
      (target.row === 'back' &&
        Math.abs(sample.x) <= COURT.HALF_WIDTH + 0.08 &&
        sample.z < 0 &&
        sample.z >= -COURT.HALF_LENGTH - backLineGrace);
    const inCell =
      inBounds &&
      sample.x >= rect.minX - tol &&
      sample.x <= rect.maxX + tol &&
      sample.z >= rect.minZ - tol - backLineGrace &&
      sample.z <= rect.maxZ + tol;
    const skillOk = !st.requiredSkill || st.usedSkill === st.requiredSkill;

   // ボールはコート上で止めず、着地時の速度を引き継いでバウンドさせる（フェイントは控えめに）
    const impactVy = Math.abs(sample.vy || 7.0);
    this.props.spawnBounceBall(
      { x: sample.x, y: PHYSICS.BALL_RADIUS, z: sample.z },
      {
        x: (sample.vx || 0) * (st.usedFeint ? 0.52 : 0.74),
        y: st.usedFeint ? Math.max(2.0, impactVy * 0.36) : Math.max(3.8, impactVy * 0.56),
        z: (sample.vz || 0) * (st.usedFeint ? 0.52 : 0.74),
      },
      { onFloorBounce: (v) => this.soundFX?.playFloorBounce?.(v) }
    );
    this.soundFX?.playFloorBounce?.(Math.min(1.0, 0.4 + impactVy * 0.06));
    this._setBallVisible(false);
    this.ballRenderer.clearTrail?.();
    this.ballRenderer.hideLandingRing?.();
    this.trajectory = null;

    if (inCell && skillOk) {
      const nextScore = this.score + 1;
      const tier = nextScore >= 20 ? 4 : nextScore >= 10 ? 3 : nextScore >= 5 ? 2 : 1;

      // 次タイルの視認を妨げないよう演出強度と揺れをコンパクトに調整
      this.props.triggerPanelHit(target.id, Math.min(nextScore, 4));
      this.sceneManager.spawnImpactEffect(
        { x: sample.x, y: 0.15, z: sample.z },
        {
          intensity: 0.65 + tier * 0.12,
          color: tier >= 4 ? 0xfef08a : target.color,
          secondaryColor: 0xffffff,
        }
      );
      if (tier >= 2) {
        this.sceneManager.triggerCameraShake(0.04 + tier * 0.015, 0.08);
      }
      // スコアに応じて音が上がる爽快チャイム
      const scale = [523, 587, 659, 784, 880, 1046, 1175, 1318];
      this._playBeep(scale[nextScore % scale.length], 0.13);

      this._addScore(1, null);
      this._pickNextStrikeoutTarget();
      this._enterStrikeoutCooldown();
    } else {
      this._enterStrikeoutCooldown();
      if (!inBounds) {
        this._loseLife('OUT!', 'コート外へアウト！');
      } else if (!skillOk) {
        this._loseLife(
          'WRONG SKILL!',
          `指定技（${st.requiredSkill === 'rolling' ? 'ローリング' : 'シザース'}）と不一致！`
        );
      } else {
        this._loseLife('MISS PANEL!', `${target.label} を狙え！`);
      }
    }
  }
  /* ========================================================================
   * ② 連続サーブレシーブ（ラケット球出し＆ヒート加速）
   * ======================================================================== */

  _initServeReceive() {
    this.props.setupServeReceive();
    this._restoreAllAthletesVisibility();

    // 本編のサーブレシーブ隊形と同じホームポジション
    const homeFormation = {
      tekong: { x: 0, z: 4.75 },
      killer: { x: 1.55, z: 3.3 },
      feeder: { x: -1.55, z: 4.0 },
    };
    for (const role of ['tekong', 'feeder', 'killer']) {
      const ath = this.playerTeam.getAthlete(role);
      this._placeAthlete(ath, homeFormation[role].x, homeFormation[role].z, Math.PI);
      ath.serveReceiveCrouch = role === 'killer';
    }
    this.playerTeam.setActiveRole('tekong');

    // 相手はサーバー位置の tekong 1体のみ表示（ラケット装備）
    const oppServer = this.opponentTeam.tekong;
    oppServer.root.visible = true;
    this._placeAthlete(oppServer, 0, -COURT.SERVICE_CIRCLE_Z, 0);
    this.opponentTeam.feeder.root.visible = false;
    this.opponentTeam.killer.root.visible = false;

    // 画面の余計なボックスをすべて消す（入力は receive_tap のまま維持）
    this.hud.setMode('idle');
    this.inputAdapter.setGestureMode('receive_tap');

    this._serveRec = {
      subState: 'countdown', // 'countdown' | 'wait' | 'toss' | 'windup' | 'ball_air' | 'recover'
      countdownTimer: 3.0,
      lastCountdownInt: 4,
      timer: 0.45,
      pendingShot: null,
      heatLevel: 0,
      homeFormation,
    };
  }

  _getServeReceiveDifficulty() {
    const s = this.score;
    // 0球目 = ステージ1(LOCAL CUP), 30球目 = ステージ6(VS THAILAND) への進捗率
    const p = Math.min(1, s / 30);
    // 31球目以降は EX(宇宙からの刺客) 相当までさらに微増
    const overP = Math.min(1, Math.max(0, (s - 30) / 15));

    // 本編の tekong ステータス（ステージ1: POW44/FLX44 → タイ: POW92/FLX93 → EX: POW97/FLX96）
    const pow = Math.round(44 + p * (92 - 44) + overP * (97 - 92));
    const flx = Math.round(44 + p * (93 - 44) + overP * (96 - 93));

    // 本編の servePowerRange（ステージ1: 0.45〜0.58 → タイ: 0.88〜1.00）
    const powerMin = 0.45 + p * (0.88 - 0.45) + overP * 0.04;
    const powerMax = Math.min(1.0, 0.58 + p * (1.0 - 0.58));

    // タイミング品質（アウトにならない安全域 0.86〜0.98）
    const timingQuality = 0.86 + p * 0.10 + overP * 0.02;

    // ヒート段階（30球目付近で白熱MAXになるよう配分）
    const heat = s <= 7 ? 0 : s <= 16 ? 1 : s <= 24 ? 2 : 3;

    // 10球目が終わった後（score >= 10 の11球目以降）から徐々に出現し、30球目で最大0.78m（3段脚立）
    const platformHeight =
      s < 10 ? 0 : Math.min(0.78, 0.14 + ((s - 10) / 20) * (0.78 - 0.14));

    // 序盤（0〜2球目）は本編1ステ同様フェイントなし、その後徐々に混ぜる
    const feintRate = s < 3 ? 0 : Math.min(0.32, 0.12 + p * 0.18);

    // コース幅（ステージ1の緩いコースからタイのサイド際まで広げる）
    const width = 0.58 + p * 0.34;

    // 球間の待機時間（ステージ1のゆったり間隔 → タイのテンポへ）
    const wait = Math.max(0.38, 0.85 - p * 0.40 - overP * 0.07);

    return {
      heat,
      serverStats: { POW: pow, FLX: flx },
      powerRange: [powerMin, powerMax],
      timingQuality,
      feintRate,
      width,
      wait,
      platformHeight,
    };
  }

  _updateServeReceive(dt) {
    const sr = this._serveRec;
    const oppServer = this.opponentTeam.tekong;

    // サーバーのY位置を台の高さに同期
    const platH = this.props.getServerPlatformHeight();
    oppServer.position.y = platH;
    this._syncAthleteVisual(oppServer, dt, 0, 0, { x: 0, z: 3.0 }, 0.3);
    if (oppServer.root) oppServer.root.position.y = platH;
    this.props.syncRacketToServer({
      x: oppServer.position.x,
      y: platH,
      z: oppServer.position.z,
    });

    // 開始前カウントダウン（3 → 2 → 1）
    if (sr.subState === 'countdown') {
      sr.countdownTimer -= dt;
      const curInt = Math.ceil(Math.max(0, sr.countdownTimer));
      if (curInt >= 1 && curInt < sr.lastCountdownInt) {
        sr.lastCountdownInt = curInt;
        this._showCountdownNumber(curInt);
      }
      for (const role of ['tekong', 'feeder', 'killer']) {
        const ath = this.playerTeam.getAthlete(role);
        const home = sr.homeFormation[role];
        ath.updateTowardsTarget(home.x, home.z, dt, 1.0, { x: oppServer.position.x, z: oppServer.position.z });
      }
      this.playerTeam._syncActiveMarker?.(dt);

      if (sr.countdownTimer <= 0) {
        this.countdownEl?.classList.remove('is-popping');
        this._playBeep(1180, 0.18);
        sr.subState = 'wait';
        sr.timer = 0.35;
      }
      return;
    }

    // --- 移動＆ホームポジション自動帰還（本編と同じキャラ速度を使用） ---
    const isBallIncoming = sr.subState === 'ball_air' && Boolean(this.trajectory);
    const rawMove = this.inputAdapter.getMoveVector();
    const moveVec = isBallIncoming ? rawMove : { x: 0, z: 0, magnitude: 0 };

    // ボール飛来中かつ操作キャラのみスティック移動（本編の playerTeam.update と同等の速度）
    if (isBallIncoming && moveVec.magnitude > 0.05) {
      const active = this.playerTeam.getActiveAthlete();
      const targetX = THREE.MathUtils.clamp(
        active.position.x + moveVec.x * 2.2,
        -COURT.HALF_WIDTH + 0.3,
        COURT.HALF_WIDTH - 0.3
      );
      const targetZ = THREE.MathUtils.clamp(
        active.position.z + moveVec.z * 2.2,
        0.55,
        COURT.HALF_LENGTH - 0.35
      );
      active.updateTowardsTarget(targetX, targetZ, dt, 1.0, {
        x: oppServer.position.x,
        z: oppServer.position.z,
      });
    }

    // 非操作キャラ（またはレシーブ後・待機中・トス中の全キャラ）は自動でホームポジションへ走って戻る
    for (const role of ['tekong', 'feeder', 'killer']) {
      if (isBallIncoming && role === this.playerTeam.activeRole && moveVec.magnitude > 0.05) {
        continue;
      }
      const ath = this.playerTeam.getAthlete(role);
      const home = sr.homeFormation[role];
      // 飛来中の操作キャラでスティックを離している間だけ現在地維持、それ以外は元の位置へ戻る
      if (isBallIncoming && role === this.playerTeam.activeRole) {
        ath.updateTowardsTarget(ath.position.x, ath.position.z, dt, 1.0, {
          x: oppServer.position.x,
          z: oppServer.position.z,
        });
      } else {
        ath.updateTowardsTarget(home.x, home.z, dt, 1.0, {
          x: oppServer.position.x,
          z: oppServer.position.z,
        });
      }
    }
    this.playerTeam._syncActiveMarker?.(dt);

    // アタッカーはレシーブ成功直後(recover)以外、本編と同じ低いサーブレシーブ待機姿勢を維持
    const killer = this.playerTeam.getAthlete('killer');
    if (killer) {
      killer.serveReceiveCrouch = sr.subState !== 'recover';
    }

    // ボール飛来中以外は毎回サーバー(tekong)後ろの視点へ戻す
    if (sr.subState !== 'ball_air' && this.playerTeam.activeRole !== 'tekong') {
      this.playerTeam.setActiveRole('tekong');
    }

    // 1) 待機 → 難易度・台の高さ・ラケット熱量更新 → 左手トス開始
    if (sr.subState === 'wait') {
      this.props.updateBallFire(dt, null, 0);
      sr.timer -= dt;
      if (sr.timer <= 0) {
        const diff = this._getServeReceiveDifficulty();
        sr.heatLevel = diff.heat;
        this.props.setRacketHeat(diff.heat);
        this.props.setServerPlatformTargetHeight(diff.platformHeight);

        const isFeint = Math.random() < diff.feintRate;
        const [pMin, pMax] = diff.powerRange;
        sr.pendingShot = {
          isFeint,
          aimX: (Math.random() * 2 - 1) * diff.width,
          powerRatio: pMin + Math.random() * Math.max(0, pMax - pMin),
          timingQuality: diff.timingQuality,
          serverStats: diff.serverStats,
        };

        // まず左手でボールを宙に放るモーション
        sr.subState = 'toss';
        sr.timer = 0.36;
        oppServer.triggerAction?.(ANIM_STATES.SERVE_THROW, 0.42, 0, 0);
        this.props.triggerServerToss(
          { x: oppServer.position.x, y: platH, z: oppServer.position.z },
          0.56
        );
        this.soundFX?.playBallHit?.('toss', 0.45);
      }
      return;
    }

    // 2) トス上昇 → ラケット振りかぶり開始
    if (sr.subState === 'toss') {
      sr.timer -= dt;
      if (sr.timer <= 0) {
        sr.subState = 'windup';
        sr.timer = sr.pendingShot.isFeint ? 0.24 : 0.20;
        oppServer.triggerAction?.(ANIM_STATES.TOSS, 0.42, 0, 0);
        this.props.triggerRacketSwing({
          isFeint: sr.pendingShot.isFeint,
          duration: sr.pendingShot.isFeint ? 0.46 : 0.38,
        });
        this.soundFX?.playWhoosh?.(0.55);
      }
      return;
    }

    // 3) ラケット振り下ろし → インパクト発射
    if (sr.subState === 'windup') {
      sr.timer -= dt;
      if (sr.timer <= 0) {
        this.props.hideServerTossBall();
        this._fireRacketServe(sr.pendingShot);
      }
      return;
    }

    if (!this.trajectory) {
      this.props.updateBallFire(dt, null, 0);
      return;
    }

    this.elapsed += dt;
    const sample = sampleTrajectory(this.trajectory, this.elapsed);

    // 飛来中のボールから炎を出す
    this.props.updateBallFire(dt, sr.subState === 'ball_air' ? sample : null, sr.heatLevel);

    if (sr.subState === 'ball_air') {
      if (sample.landed) {
        this.trajectory = null;
        this.props.updateBallFire(dt, null, 0);
        sr.subState = 'wait';
        sr.timer = this._getServeReceiveDifficulty().wait;
        this.playerTeam.setActiveRole('tekong');
        this._loseLife('ACE ALLOWED!', 'レシーブが間に合わなかった！');
      }
      return;
    }

    if (sr.subState === 'recover') {
      sr.timer -= dt;
      if (sr.timer <= 0 || sample.landed) {
        this.trajectory = null;
        sr.subState = 'wait';
        sr.timer = this._getServeReceiveDifficulty().wait;
        this.playerTeam.setActiveRole('tekong');
      }
    }
  }

  _fireRacketServe(shot) {
    const sr = this._serveRec;
    const platH = this.props.getServerPlatformHeight();
    // 台の高さ分だけ高い打点から打ち下ろす
    const origin = { x: 0, y: 1.85 + platH, z: -COURT.SERVICE_CIRCLE_Z + 0.25 };

    const traj = createServeTrajectory(origin, {
      aimX: shot.aimX,
      powerRatio: shot.isFeint ? 0.45 + Math.random() * 0.28 : shot.powerRatio,
      timingQuality: shot.timingQuality,
      targetSide: 'player',
      serverStats: shot.serverStats,
      isFeint: shot.isFeint,
    });

    this.trajectory = traj;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.ballRenderer.clearTrail?.();
    sr.subState = 'ball_air';

    // 落下点に最も近い自陣選手へ自動切替（本編の autoSelectForTouch と同じ仕様）
    this.playerTeam.autoSelectForTouch(0, traj.target, {
      isServeReceive: true,
      isFeintServe: shot.isFeint,
    });

    this.sceneManager.spawnImpactEffect(origin, {
      intensity: 0.75 + sr.heatLevel * 0.35,
      color: sr.heatLevel >= 3 ? 0xffffff : sr.heatLevel >= 2 ? 0xf97316 : 0xfef08a,
    });
    this.soundFX?.playBallHit?.('serve', 0.8 + sr.heatLevel * 0.08);
  }

  /* ========================================================================
   * ③ ターゲット・トスチャレンジ（スライドブロック人形回避）
   * ======================================================================== */

  _initTargetToss() {
    this.props.setupTargetToss();
    this._restoreAllAthletesVisibility();

    // 自陣：feeder 操作固定、killer はボール投げ＆自動アタックAI、tekong と相手全員は非表示
    const feeder = this.playerTeam.getAthlete('feeder');
    const killer = this.playerTeam.getAthlete('killer');
    feeder.root.visible = true;
    killer.root.visible = true;
    this._placeAthlete(feeder, -0.6, 2.45, Math.PI);
    this._placeAthlete(killer, 1.15, 1.45, 0);
    this.playerTeam.getAthlete('tekong').root.visible = false;
    Object.values(this.opponentTeam).forEach((o) => (o.root.visible = false));

    this.playerTeam.setActiveRole('feeder');
    // 他のミニゲームと同様に余計なボックスを出さない
    this.hud.setMode('idle');
    this.inputAdapter.setGestureMode('toss');

    this._targetToss = {
      subState: 'wait', // 'wait' | 'throw_windup' | 'feed_air' | 'toss_air' | 'attack_air'
      timer: 0.45,
      pendingToss: null,
      attackSpot: { x: 0.8, z: 0.95 },
      usedQuickToss: false,
      killerJumped: false,
      dummies: [],
    };

    this._configureNextDummyWave();
  }

  _pickRandomDummyPositions(count, limitX, minGap = 1.02) {
    const positions = [];
    for (let i = 0; i < count; i++) {
      let picked = (Math.random() * 2 - 1) * limitX;
      for (let attempt = 0; attempt < 30; attempt++) {
        const cand = (Math.random() * 2 - 1) * limitX;
        if (positions.every((p) => Math.abs(p - cand) >= minGap)) {
          picked = cand;
          break;
        }
      }
      positions.push(picked);
    }
    positions.sort((a, b) => a - b);

    // 念のため最小間隔を保証しつつレーン内へ収める
    for (let i = 1; i < positions.length; i++) {
      if (positions[i] - positions[i - 1] < minGap) {
        positions[i] = Math.min(limitX, positions[i - 1] + minGap);
      }
    }
    for (let i = positions.length - 2; i >= 0; i--) {
      if (positions[i + 1] - positions[i] < minGap) {
        positions[i] = Math.max(-limitX, positions[i + 1] - minGap);
      }
    }
    return positions;
  }

  _configureNextDummyWave() {
    const tt = this._targetToss;
    const s = this.score;
    const railZ = -0.55;
    const limitX = COURT.HALF_WIDTH - 0.55;

    // 6段階進行（スコアしきい値はここで微調整可能）
    // 1体静止 → 2体静止 → 1体動く → 2体動く → 3体静止 → 3体動く
    let wave;
    if (s <= 2) {
      wave = { count: 1, moving: false, minSpd: 0, maxSpd: 0 };
    } else if (s <= 5) {
      wave = { count: 2, moving: false, minSpd: 0, maxSpd: 0 };
    } else if (s <= 8) {
      wave = { count: 1, moving: true, minSpd: 1.5, maxSpd: 2.5 };
    } else if (s <= 12) {
      wave = { count: 2, moving: true, minSpd: 1.25, maxSpd: 2.85 };
    } else if (s <= 16) {
      wave = { count: 3, moving: false, minSpd: 0, maxSpd: 0 };
    } else {
      const boost = Math.min(1.1, (s - 17) * 0.06);
      wave = { count: 3, moving: true, minSpd: 1.15 + boost * 0.4, maxSpd: 2.95 + boost };
    }

    const targets = this._pickRandomDummyPositions(wave.count, limitX, wave.count >= 3 ? 1.05 : 1.15);
    // 既存人形を左から順に並べて引き継ぐことで、レーン上で交差せずシームレスに移動させる
    const prevSorted = [...(tt.dummies || [])].sort((a, b) => a.x - b.x);
    const nextDummies = [];

    for (let i = 0; i < wave.count; i++) {
      const existing = prevSorted[i];
      const targetX = targets[i];
      const spd = wave.moving
        ? wave.minSpd + Math.random() * Math.max(0.2, wave.maxSpd - wave.minSpd)
        : 0;
      const dir = Math.random() < 0.5 ? 1 : -1;

      nextDummies.push({
        // 既存人形は現在位置を引き継いでシームレス移動、増えた人形は目標位置で後ろから立ち上がる
        x: existing ? existing.x : targetX,
        targetX,
        z: railZ,
        speed: spd,
        minSpd: wave.minSpd,
        maxSpd: wave.maxSpd,
        dir,
        isJumping: true,
        jumpElevation: 0.68,
        stats: { POW: 94, JMP: 94, SPD: 70, FLX: 72 },
      });
    }

    // 複数体が動く場合、同じ速度に偏りすぎないよう最低速度差をつける
    if (wave.moving && nextDummies.length >= 2) {
      for (let i = 1; i < nextDummies.length; i++) {
        if (Math.abs(nextDummies[i].speed - nextDummies[i - 1].speed) < 0.35) {
          const alt =
            nextDummies[i - 1].speed > (wave.minSpd + wave.maxSpd) * 0.5
              ? wave.minSpd + Math.random() * 0.45
              : wave.maxSpd - Math.random() * 0.45;
          nextDummies[i].speed = THREE.MathUtils.clamp(alt, wave.minSpd, wave.maxSpd);
        }
      }
    }

    tt.dummies = nextDummies;
    this.props.syncBlockDummies(tt.dummies);
  }

  _updateDummies(dt) {
    const tt = this._targetToss;
    const limitX = COURT.HALF_WIDTH - 0.52;
    const rerollSpeed = (d) => {
      if (d.maxSpd > d.minSpd) {
        d.speed = d.minSpd + Math.random() * (d.maxSpd - d.minSpd);
      }
    };

    for (const d of tt.dummies) {
      if (d.speed <= 0) {
        // 静止ウェーブ：新しい目標位置までシームレスにスライド移動
        const diff = d.targetX - d.x;
        if (Math.abs(diff) > 0.005) {
          const slideSpeed = Math.max(2.4, Math.abs(diff) * 6.5);
          d.x += Math.sign(diff) * Math.min(Math.abs(diff), slideSpeed * dt);
        } else {
          d.x = d.targetX;
        }
        continue;
      }

      // 移動ウェーブ：個体ごとのランダム速度で往復し、端で跳ね返るたびに速度を微変化
      d.x += d.dir * d.speed * dt;
      if (d.x > limitX) {
        d.x = limitX;
        d.dir = -1;
        rerollSpeed(d);
      } else if (d.x < -limitX) {
        d.x = -limitX;
        d.dir = 1;
        rerollSpeed(d);
      }
    }

    // 2〜3体同士のめり込み防止（全ペア対応：判定幅0.80mに対して最近接時のすき間0.06m＝ボール1個分以下）
    const minGap = 0.86;
    for (let i = 0; i < tt.dummies.length; i++) {
      for (let j = i + 1; j < tt.dummies.length; j++) {
        const a = tt.dummies[i];
        const b = tt.dummies[j];
        if (a.speed <= 0 && b.speed <= 0) continue;
        const gap = b.x - a.x;
        if (Math.abs(gap) < minGap) {
          const push = (minGap - Math.abs(gap)) * 0.5;
          const sign = gap >= 0 ? 1 : -1;
          a.x = THREE.MathUtils.clamp(a.x - sign * push, -limitX, limitX);
          b.x = THREE.MathUtils.clamp(b.x + sign * push, -limitX, limitX);
          a.dir = -sign;
          b.dir = sign;
          if (a.speed > 0) rerollSpeed(a);
          if (b.speed > 0) rerollSpeed(b);
        }
      }
    }

    this.props.syncBlockDummies(tt.dummies);
  }

  _spawnFeedBallForToss() {
    const tt = this._targetToss;
    const feeder = this.playerTeam.getAthlete('feeder');
    const killer = this.playerTeam.getAthlete('killer');

    // スコアが上がるほど左右への散らばりを拡大（18点以上で最大幅）
    const levelRatio = Math.min(1, this.score / 18);
    const maxCourtX = COURT.HALF_WIDTH - 0.55;
    const spreadHalf = THREE.MathUtils.lerp(0.55, maxCourtX, levelRatio);
    // 低レベル時はトサー付近基準、高レベル時はコート全体基準で左右へ振る
    const anchorX = THREE.MathUtils.lerp(feeder.position.x, 0, levelRatio * 0.85);

    let targetX = anchorX + (Math.random() * 2 - 1) * spreadHalf;
    // 中盤以降は現在位置の真上ばかりにならないよう左右へしっかり散らす
    if (levelRatio > 0.15 && Math.abs(targetX - feeder.position.x) < 0.75 * levelRatio) {
      const pushDir =
        feeder.position.x > 0.45
          ? -1
          : feeder.position.x < -0.45
            ? 1
            : Math.random() < 0.5
              ? 1
              : -1;
      targetX = feeder.position.x + pushDir * (0.75 + Math.random() * 1.25) * levelRatio;
    }
    targetX = THREE.MathUtils.clamp(targetX, -maxCourtX, maxCourtX);

    const targetZ = THREE.MathUtils.clamp(
      feeder.position.z + (Math.random() - 0.5) * THREE.MathUtils.lerp(0.28, 0.85, levelRatio),
      1.85,
      3.35
    );

    const origin = {
      x: killer.position.x,
      y: 1.25,
      z: killer.position.z + 0.14,
    };
    const target = { x: targetX, y: 0, z: targetZ };

    // 左右に大きく振られたときも走って追いつけるよう滞空時間を距離に応じて微増
    const moveDist = Math.hypot(targetX - feeder.position.x, targetZ - feeder.position.z);
    const flightDuration = 1.06 + Math.min(0.42, moveDist * 0.12);

    this.trajectory = createTrajectory(origin, target, flightDuration, { shotType: 'RECEIVE' });
    this.elapsed = 0;
    this.netEvaluated = false;
    this.ballRenderer.clearTrail?.();
    this.soundFX?.playBallHit?.('toss', 0.5);
    tt.pendingToss = null;
    tt.killerJumped = false;
    tt.subState = 'feed_air';
  }

  _updateTargetToss(dt) {
    const tt = this._targetToss;
    const feeder = this.playerTeam.getAthlete('feeder');
    const killer = this.playerTeam.getAthlete('killer');

    this._updateDummies(dt);

    // トサーは左スティックで位置微調整可能
    const moveVec = this.inputAdapter.getMoveVector();
    let movedX = 0;
    let movedZ = 0;
    if (moveVec.magnitude > 0.05) {
      const nextX = THREE.MathUtils.clamp(
        feeder.position.x + moveVec.x * 4.5 * dt,
        -COURT.HALF_WIDTH + 0.4,
        COURT.HALF_WIDTH - 0.4
      );
      const nextZ = THREE.MathUtils.clamp(
        feeder.position.z + moveVec.z * 4.5 * dt,
        1.2,
        4.2
      );
      movedX = nextX - feeder.position.x;
      movedZ = nextZ - feeder.position.z;
      feeder.position.set(nextX, 0, nextZ);
    }
    this._syncAthleteVisual(feeder, dt, movedX * 4, movedZ * 4, { x: killer.position.x, z: killer.position.z }, 0.9);
    this.playerTeam._syncActiveMarker?.(dt);

    // 待機：アタッカーはトサー側を向いて投げ位置へ整え、サーブ投げモーションへ
    if (tt.subState === 'wait') {
      const readyX = THREE.MathUtils.clamp(killer.position.x, -1.75, 1.75);
      const readyZ = 1.42;
      const dx = readyX - killer.position.x;
      const dz = readyZ - killer.position.z;
      const dist = Math.hypot(dx, dz);
      let vx = 0;
      let vz = 0;
      if (dist > 0.06) {
        const step = Math.min(dist, 4.8 * dt);
        vx = (dx / dist) * step;
        vz = (dz / dist) * step;
        killer.position.x += vx;
        killer.position.z += vz;
      }
      this._syncAthleteVisual(
        killer,
        dt,
        vx * 10,
        vz * 10,
        { x: feeder.position.x, z: feeder.position.z },
        0.85
      );

      if (this.trajectory) {
        this.elapsed += dt;
        const rebound = sampleTrajectory(this.trajectory, this.elapsed);
        if (rebound.landed) this.trajectory = null;
      }
      tt.timer -= dt;
      if (tt.timer <= 0) {
        tt.subState = 'throw_windup';
        tt.timer = 0.22;
        killer.triggerAction?.(ANIM_STATES.SERVE_THROW, 0.46, 0, 0);
        this.soundFX?.playWhoosh?.(0.32);
      }
      return;
    }

    // アタッカーのサーブ投げモーション中 → リリース瞬間にボール発射
    if (tt.subState === 'throw_windup') {
      this._syncAthleteVisual(killer, dt, 0, 0, { x: feeder.position.x, z: feeder.position.z }, 0.6);
      tt.timer -= dt;
      if (tt.timer <= 0) {
        this._spawnFeedBallForToss();
      }
      return;
    }

    if (tt.subState !== 'toss_air') {
      this._syncAthleteVisual(killer, dt, 0, 0, { x: killer.position.x, z: -2.0 }, 0.6);
    }

    if (!this.trajectory) return;
    this.elapsed += dt;
    const sample = sampleTrajectory(this.trajectory, this.elapsed);

    // 1タッチ目球出し滞空中：プレイヤーのスワイプトス成立待ち
    if (tt.subState === 'feed_air') {
      if (tt.pendingToss) {
        const dist = Math.hypot(feeder.position.x - sample.x, feeder.position.z - sample.z);
        if (sample.remainingTime <= 0.48 && sample.y <= 2.0 && dist <= 1.9) {
          this._executeTargetToss(tt.pendingToss, sample, feeder);
          return;
        }
      }

      if (sample.landed) {
        this.trajectory = null;
        tt.subState = 'wait';
        tt.timer = 0.75;
        this._loseLife('DROPPED!', 'トスを上げられなかった！');
      }
      return;
    }

    // トス滞空中：AIアタッカーが落下点へ高速移動＆空中吸い付きで確実にスパイク
    if (tt.subState === 'toss_air') {
      const dx = tt.attackSpot.x - killer.position.x;
      const dz = tt.attackSpot.z - killer.position.z;
      const dist = Math.hypot(dx, dz);
      const distToBall = Math.hypot(sample.x - killer.position.x, sample.z - killer.position.z);

      if (tt.killerJumped) {
        // ジャンプ中はボール座標へ空中で吸い付く
        const magnet = 1 - Math.exp(-12.5 * dt);
        killer.position.x = THREE.MathUtils.lerp(killer.position.x, sample.x, magnet);
        killer.position.z = THREE.MathUtils.lerp(
          killer.position.z,
          Math.max(0.55, sample.z + 0.12),
          magnet
        );
        this._syncAthleteVisual(killer, dt, 0, 0, { x: sample.x, z: -2.0 }, 0.9);
      } else if (dist > 0.06) {
        // 低いクイックトスでも追いつけるよう残り時間に応じてダッシュ加速
        const requiredSpd = dist / Math.max(0.16, sample.remainingTime - 0.12);
        const dashSpd = THREE.MathUtils.clamp(Math.max(8.5, requiredSpd), 8.5, 15.0);
        const step = Math.min(dist, dashSpd * dt);
        const vx = (dx / dist) * step;
        const vz = (dz / dist) * step;
        killer.position.x += vx;
        killer.position.z += vz;
        this._syncAthleteVisual(killer, dt, vx * 12, vz * 12, { x: tt.attackSpot.x, z: -2.0 }, 1.25);
      } else {
        this._syncAthleteVisual(killer, dt, 0, 0, { x: tt.attackSpot.x, z: -2.0 }, 0.8);
      }

      if (
        !tt.killerJumped &&
        (sample.remainingTime <= 0.52 || (tt.usedQuickToss && sample.vy <= 1.2))
      ) {
        tt.killerJumped = true;
        killer.triggerAction?.(ANIM_STATES.SCISSORS, 0.72, 0, 0);
      }

      // ボールがブロック帯の高さまで落ちてきてからミートし、打点が高くなりすぎないようにする
      const reach = Math.min(dist, distToBall);
      const canNormalHit = sample.vy <= 0.5 && sample.y <= 2.15 && sample.y >= 0.85 && reach <= 2.4;
      const canEmergencyHit = sample.remainingTime <= 0.24 && sample.y >= 0.4 && reach <= 3.5;

      if (canNormalHit || canEmergencyHit) {
        // インパクト瞬間にボール位置へスナップ吸い付き
        killer.position.x = sample.x;
        killer.position.z = Math.max(0.55, sample.z + 0.12);
        killer._syncTransform?.();
        if (!tt.killerJumped) {
          tt.killerJumped = true;
          killer.triggerAction?.(ANIM_STATES.SCISSORS, 0.72, 0, 0);
        }

        const atkType = !tt.usedQuickToss && sample.y >= 1.9 ? 'rolling' : 'scissors';
        const aimX = THREE.MathUtils.clamp(sample.x / COURT.HALF_WIDTH, -0.92, 0.92);
        const strikeZ = Math.max(0.55, sample.z);
        // ブロック人形の上を抜けない打点帯（ネット上端+0.14m〜+0.48m）へ抑制
        let strikeY = THREE.MathUtils.clamp(sample.y, NET.HEIGHT + 0.14, NET.HEIGHT + 0.48);
        let atkTraj = createAttackTrajectory(
          atkType,
          { x: sample.x, y: strikeY, z: strikeZ },
          { aimX, aimZ: 0.2, timingQuality: 0.92, targetSide: 'opponent', attackerStats: killer.stats }
        );
        for (let retry = 0; retry < 3; retry++) {
          if (!(atkTraj.netCheck?.hitNet && atkTraj.netCheck.type === 'net_fault')) break;
          strikeY += 0.12;
          atkTraj = createAttackTrajectory(
            atkType,
            { x: sample.x, y: strikeY, z: strikeZ },
            { aimX, aimZ: 0.2, timingQuality: 0.92, targetSide: 'opponent', attackerStats: killer.stats }
          );
        }

        this.trajectory = atkTraj;
        this.elapsed = 0;
        this.netEvaluated = false;
        this.ballRenderer.clearTrail?.();
        tt.subState = 'attack_air';
        this.sceneManager.spawnImpactEffect(
          { x: sample.x, y: strikeY, z: strikeZ },
          {
            intensity: 1.15,
            color: atkType === 'rolling' ? 0xfef08a : 0x38bdf8,
          }
        );
        if (atkType === 'rolling') {
          this.soundFX?.playRollingImpact?.();
        } else {
          this.soundFX?.playBallHit?.('scissors', 0.95);
        }
        return;
      }

      if (sample.landed) {
        this.trajectory = null;
        tt.subState = 'wait';
        tt.timer = 0.75;
        this._loseLife('BAD TOSS!', 'アタッカーが打てなかった！');
      }
      return;
    }

    // アタック飛翔中：レーン上の全ブロック人形と衝突判定
    if (tt.subState === 'attack_air') {
      const net = this.trajectory.netCheck;
      if (!this.netEvaluated && net.crossesNet && net.tNet !== null && this.elapsed >= net.tNet) {
        this.netEvaluated = true;

        if (net.hitNet && net.type === 'net_fault') {
          this.trajectory = null;
          tt.subState = 'wait';
          tt.timer = 0.75;
          this._loseLife('NET FAULT!', 'ネットにかかった！');
          return;
        }

        // 全ブロック人形に対して衝突判定（端抜け防止＆最近接時すき間0.06m以下）
        const DUMMY_BLOCK_HALF_WIDTH = 0.40;
        const DUMMY_BLOCK_MAX_HEIGHT = NET.HEIGHT + 1.05;

        for (let i = 0; i < tt.dummies.length; i++) {
          const dummy = tt.dummies[i];
          const res = evaluateBlockCollision(this.trajectory, dummy, killer.stats);
          const hitByDummyWidth =
            Math.abs(net.xAtNet - dummy.x) <= DUMMY_BLOCK_HALF_WIDTH &&
            net.yAtNet <= DUMMY_BLOCK_MAX_HEIGHT;

          if ((res.collided && res.outcome === 'stuff_block') || hitByDummyWidth) {
            this.props.triggerDummyBlockFlash(i);
            const hitY = Math.max(NET.HEIGHT, net.yAtNet);
            this.sceneManager.spawnImpactEffect(
              { x: net.xAtNet, y: hitY, z: 0 },
              { intensity: 1.4, color: 0xf97316, secondaryColor: 0xef4444 }
            );
            this.soundFX?.playBlockCollision?.('stuff_block');
            this.sceneManager.triggerHitstop(0.06);

            const reboundTraj =
              res.reboundTrajectory ||
              createTrajectory(
                { x: net.xAtNet, y: hitY, z: 0.06 },
                {
                  x: THREE.MathUtils.clamp(
                    net.xAtNet + (Math.random() - 0.5) * 0.85,
                    -COURT.HALF_WIDTH + 0.4,
                    COURT.HALF_WIDTH - 0.4
                  ),
                  y: 0,
                  z: 1.25 + Math.random() * 1.0,
                },
                0.7,
                { shotType: 'RECEIVE' }
              );

            this.trajectory = reboundTraj;
            this.elapsed = 0;
            this.ballRenderer.clearTrail?.();
            tt.subState = 'wait';
            tt.timer = 0.85;
            this._loseLife('STUFF BLOCKED!', 'ブロック人形に捕まった！');
            return;
          }
        }
      }

      if (sample.landed) {
        const ok = this.trajectory.bounds?.inBounds && sample.z < 0;
        this.trajectory = null;
        tt.subState = 'wait';
        tt.timer = 0.48;

        if (ok) {
          // 「回避成功」などのコールアウトボックスを出さずにスコア加算＆即シームレス移動へ
          this._addScore(1, null);
          this._playBeep(880 + (this.score % 6) * 80, 0.11);
          this._configureNextDummyWave();
        } else {
          this._loseLife('OUT!', 'コート外へ着弾！');
        }
      }
    }
  }

  _executeTargetToss(tossData, sample, feeder) {
    const tt = this._targetToss;
    const origin = { x: sample.x, y: Math.max(0.35, Math.min(sample.y, 0.9)), z: sample.z };
    const { trajectory, attackSpot } = createTossTrajectory(origin, tossData, feeder.stats, 1);

    this.trajectory = trajectory;
    this.elapsed = 0;
    this.netEvaluated = false;
    this.ballRenderer.clearTrail?.();
    tt.attackSpot = attackSpot;
    tt.usedQuickToss = (tossData.heightRatio ?? 0.5) < 0.36;
    tt.pendingToss = null;
    tt.subState = 'toss_air';
    feeder.triggerAction?.(ANIM_STATES.TOSS, 0.56, 0, 0);
    this.soundFX?.playBallHit?.('toss', 0.72);
  }

  /* ========================================================================
   * 外部入力ハンドラ（main.js からルーティング）
   * ======================================================================== */

  handleJump() {
    if (!this.active || this.phase !== 'playing' || this.minigameId !== MINIGAME_IDS.ATTACK_STRIKEOUT) {
      return;
    }
    const st = this._strikeout;
    if (st.subState !== 'toss_air' || st.pendingJump || st.pendingAttack) return;

    const killer = this.playerTeam.getAthlete('killer');
    const jmpNorm = Math.max(0.3, Math.min(1.0, (killer.stats?.JMP ?? 70) / 100));
    const duration = 0.64 + (jmpNorm - 0.5) * 0.22;
    st.lastAimX = 0;
    st.lastAimZ = 0;
    st.lastAimHoldTimer = 0;
    st.pendingJump = { elapsed: 0, duration };
    killer.triggerAction?.(ANIM_STATES.JUMP || ANIM_STATES.BLOCK, duration, 0, 0);
    this.soundFX?.playJump?.(0.88);
  }

  handleAttack(attackType) {
    if (!this.active || this.phase !== 'playing' || this.minigameId !== MINIGAME_IDS.ATTACK_STRIKEOUT) {
      return;
    }
    const st = this._strikeout;
    if (st.subState !== 'toss_air' || !st.pendingJump || st.pendingAttack || !this.trajectory) {
      if (!st.pendingJump) {
        this.hud.showCallout('JUMP FIRST!', 'まず中央の「ジャンプ」で跳躍！', '#34d399', 650);
      }
      return;
    }

    const killer = this.playerTeam.getAthlete('killer');
    const delay = attackType === 'rolling' ? 0.22 : 0.12;
    const sample = sampleTrajectory(this.trajectory, this.elapsed);
    const futureSample = sampleTrajectory(this.trajectory, this.elapsed + delay);

    const distNow = Math.hypot(killer.position.x - sample.x, killer.position.z - sample.z);
    const distFuture = Math.hypot(
      killer.position.x - futureSample.x,
      killer.position.z - futureSample.z
    );
    const distSpot = st.tossTarget
      ? Math.hypot(killer.position.x - st.tossTarget.x, killer.position.z - st.tossTarget.z)
      : distNow;
    if (Math.min(distNow, distFuture, distSpot) > 2.25) return;

    // 現在高さ・インパクト予測高さの両方で広い許容範囲を判定
    const availNow = getAttackAvailability(sample.y, killer.stats);
    const availFuture = getAttackAvailability(futureSample.y, killer.stats);
    const minY = attackType === 'rolling' ? 1.35 : 1.05;
    const maxY = attackType === 'rolling' ? 4.75 : 4.55;
    const heightOk =
      availNow[attackType] ||
      availFuture[attackType] ||
      (sample.y >= minY && sample.y <= maxY) ||
      (futureSample.y >= minY && futureSample.y <= maxY);

    if (!heightOk) {
      this.hud.showCallout(
        attackType === 'rolling' ? 'TOO LOW!' : 'OUT OF RANGE!',
        attackType === 'rolling' ? 'もう少し高い球でローリング！' : '打点の高さを合わせろ！',
        '#fbbf24',
        550
      );
      return;
    }

    const flxScale = getFlxWindowScale(killer.stats);
    const reachY =
      typeof killer.getAttackStrikeHeight === 'function'
        ? killer.getAttackStrikeHeight()
        : 2.65;
    // 上昇途中の早押しでもジャンプ頂点付近の到達見込み打点を含めて評価
    const jumpRatio = st.pendingJump.elapsed / Math.max(st.pendingJump.duration, 0.01);
    const projectedReachY = jumpRatio < 0.65 ? Math.max(reachY, 2.75) : reachY;
    const heightDiff = Math.min(
      Math.abs(sample.y - reachY),
      Math.abs(futureSample.y - reachY),
      Math.abs(sample.y - projectedReachY),
      Math.abs(futureSample.y - projectedReachY)
    );

    if (heightDiff > Math.max(1.70, 1.85 * flxScale)) {
      st.pendingJump = null;
      this.trajectory = null;
      this._setBallVisible(false);
      this.ballRenderer.clearTrail?.();
      this.ballRenderer.hideLandingRing?.();
      this._enterStrikeoutCooldown();
      this._loseLife('WHIFFED!', '高さタイミングがズレて空振り！');
      return;
    }

    const moveVec = this.inputAdapter.getMoveVector();
    const aimX = moveVec.magnitude > 0.14 ? moveVec.x : st.lastAimX;
    const aimZ = -(moveVec.magnitude > 0.14 ? moveVec.z : st.lastAimZ);

    st.pendingJump = null;
    st.pendingAttack = {
      attackType,
      aimX: THREE.MathUtils.clamp(aimX, -1, 1),
      aimZ: THREE.MathUtils.clamp(aimZ, -1, 1),
      timer: delay,
      lockedHeight: Math.min(4.5, Math.max(reachY, projectedReachY) + 0.45),
      timingQuality: heightDiff <= 0.45 * flxScale ? 1.0 : 0.88,
    };

    killer.triggerAction?.(
      attackType === 'rolling' ? ANIM_STATES.ROLLING : ANIM_STATES.SCISSORS,
      0.92,
      0,
      0
    );
  }

  handleReceiveTap(tapData = null) {
    if (!this.active || this.phase !== 'playing' || this.minigameId !== MINIGAME_IDS.SERVE_RECEIVE) {
      return;
    }
    const sr = this._serveRec;
    if (sr.subState !== 'ball_air' || !this.trajectory) return;

    const receiver = this.playerTeam.getActiveAthlete();
    const sample = sampleTrajectory(this.trajectory, this.elapsed);
    const flxScale = getFlxWindowScale(receiver.stats);

    // 1) 画面タップ座標とボール位置の一致チェック（本編 SERVE_TAP_CFG と同一）
    if (tapData && Number.isFinite(tapData.clientX) && Number.isFinite(tapData.clientY)) {
      const rect = this.sceneManager.renderer.domElement.getBoundingClientRect();
      const shortSide = Math.min(rect.width, rect.height);
      const allowedPx = Math.max(76, shortSide * 0.20) * (0.85 + 0.15 * flxScale);
      const ballScreen = this.projectWorldToScreen(sample.x, sample.y, sample.z);
      const tapDist = Math.hypot(tapData.clientX - ballScreen.x, tapData.clientY - ballScreen.y);
      if (!ballScreen.inFront || tapDist > allowedPx) {
        receiver.triggerAction?.(ANIM_STATES.RECEIVE, 0.46, 0, 0);
        this.soundFX?.playWhoosh?.(0.32);
        this.hud.showCallout('MISS TAP!', 'ボールの位置を狙ってタップ！', '#f87171', 550);
        return;
      }
    }

    // 2) タイミング判定（本編 SERVE_TAP_CFG.IMMEDIATE_WINDOW = 0.34 と同一）
    const immediateWin = 0.34 * flxScale;
    if (sample.z < 0.15 || sample.remainingTime > immediateWin) {
      receiver.triggerAction?.(ANIM_STATES.RECEIVE, 0.48, 0, 0);
      this.soundFX?.playWhoosh?.(0.35);
      this.hud.showCallout('EARLY!', '引きつけてボールをタップ！', '#fbbf24', 550);
      return;
    }

    // 3) 距離チェック（本編 REACH.SERVE_RECEIVE_TAP = 1.55 と同一）
    const distBall = Math.hypot(receiver.position.x - sample.x, receiver.position.z - sample.z);
    const distTarget = Math.hypot(
      receiver.position.x - this.trajectory.target.x,
      receiver.position.z - this.trajectory.target.z
    );
    const reachLimit = 1.55 + (receiver.getReceiveReachBonus?.() || 0);
    if (Math.min(distBall, distTarget) > reachLimit) {
      receiver.triggerAction?.(ANIM_STATES.RECEIVE, 0.45, 0, 0);
      this.hud.showCallout('TOO FAR!', '落下点へ近づけ！', '#f87171', 600);
      return;
    }

    // レシーブ成立 → 綺麗に上空へポップして即次球準備
    receiver.triggerAction?.(ANIM_STATES.RECEIVE, 0.45, 0, 0);
    const origin = { x: sample.x, y: Math.max(0.7, sample.y), z: sample.z };
    this.trajectory = createTrajectory(origin, { x: 0, y: 0, z: 2.1 }, 1.15, { shotType: 'RECEIVE' });
    this.elapsed = 0;
    this.ballRenderer.clearTrail?.();
    sr.subState = 'recover';
    sr.timer = 0.32;

    this.sceneManager.spawnImpactEffect(origin, { intensity: 0.9, color: 0x38bdf8 });
    this.soundFX?.playBallHit?.('receive', 0.8);
    this._addScore(1, { title: 'NICE RECEIVE! +1', color: '#38bdf8' });
  }

  handleTossSwipe(tossData) {
    if (!this.active || this.phase !== 'playing' || this.minigameId !== MINIGAME_IDS.TARGET_TOSS) {
      return;
    }
    const tt = this._targetToss;
    if (tt.subState !== 'feed_air' || !this.trajectory) return;

    tt.pendingToss = tossData;
    const feeder = this.playerTeam.getAthlete('feeder');
    const sample = sampleTrajectory(this.trajectory, this.elapsed);
    const dist = Math.hypot(feeder.position.x - sample.x, feeder.position.z - sample.z);
    if (sample.remainingTime <= 0.48 && sample.y <= 2.0 && dist <= 1.9) {
      this._executeTargetToss(tossData, sample, feeder);
    }
  }

  /* ========================================================================
   * メイン更新ループ（main.js の appMode === 'minigame' から毎フレーム呼出）
   * ======================================================================== */

  update(dt) {
    if (!this.active) return;

    this.props.update(dt);

    if (this.phase === 'gameover') {
      this.gameoverDelay -= dt;
      if (this.gameoverDelay <= 0) {
        const finishedId = this.minigameId;
        const finalScore = this.score;
        this.stop();
        if (this.onComplete) {
          this.onComplete({ minigameId: finishedId, score: finalScore });
        }
      }
      return;
    }

    if (this.minigameId === MINIGAME_IDS.ATTACK_STRIKEOUT) {
      this._updateAttackStrikeout(dt);
    } else if (this.minigameId === MINIGAME_IDS.SERVE_RECEIVE) {
      this._updateServeReceive(dt);
    } else if (this.minigameId === MINIGAME_IDS.TARGET_TOSS) {
      this._updateTargetToss(dt);
    }

    // ボール描画＆着弾リング同期
    if (this.trajectory) {
      const sample = sampleTrajectory(this.trajectory, this.elapsed);
      this._setBallVisible(true);
      if (typeof this.ballRenderer.updateBall === 'function') {
        this.ballRenderer.updateBall(
          { x: sample.x, y: sample.y, z: sample.z },
          { vx: sample.vx, vy: sample.vy, vz: sample.vz },
          dt,
          this.sceneManager.camera
        );
      } else if (this.ballRenderer.mesh) {
        this.ballRenderer.mesh.position.set(sample.x, sample.y, sample.z);
      }

      if (!sample.landed && this.trajectory.target && typeof this.ballRenderer.updateLandingRing === 'function') {
        this.ballRenderer.showLandingRingParts?.();
        this.ballRenderer.updateLandingRing(
          this.trajectory.target.x,
          this.trajectory.target.z,
          sample.remainingTime,
          this.trajectory.flightTime,
          this.trajectory.bounds?.inBounds ?? true
        );
      } else {
        this.ballRenderer.hideLandingRing?.();
      }
    } else {
      this.ballRenderer.hideLandingRing?.();
      this._setBallVisible(false);
    }
  }

  /**
   * ストラックアウト時は6マスが見渡せるやや高めの俯瞰カメラ座標を返す
   */
  getCustomCameraPose() {
    if (!this.active) return null;
    if (this.minigameId === MINIGAME_IDS.ATTACK_STRIKEOUT) {
      const killer = this.playerTeam.getAthlete('killer');
      return {
        position: new THREE.Vector3(killer.position.x * 0.42, 4.45, 7.6),
        lookAt: new THREE.Vector3(0, 0.7, -2.5),
      };
    }
    if (this.minigameId === MINIGAME_IDS.TARGET_TOSS) {
      return {
        position: new THREE.Vector3(0, 1.45, 6.4),
        lookAt: new THREE.Vector3(0, 2.15, -0.55),
      };
    }
    return null; // 連続サーブレシーブは既存の tpsCamera をそのまま使用
  }
}
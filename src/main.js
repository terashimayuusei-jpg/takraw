import * as THREE from 'three';
import { ANIM_STATES, CAMERA, COURT, PHYSICS, QTE } from './config.js';
import { SceneManager } from './render/SceneManager.js';
import { CourtBuilder } from './render/CourtBuilder.js';
import { TpsCamera } from './render/TpsCamera.js';
import { BallRenderer } from './render/BallRenderer.js';
import { InputAdapter } from './core/InputAdapter.js';
import { Athlete } from './entities/Athlete.js';
import { TeamController } from './entities/TeamController.js';
import { AI_PRESETS, CpuBrain } from './entities/CpuBrain.js';
import { LandscapeHUD } from './ui/LandscapeHUD.js';
import { MenuFlow } from './ui/MenuFlow.js';
import { SoundFX } from './audio/SoundFX.js';
import { MATCH_STATES, MatchEngine } from './core/MatchEngine.js';
import { SignatureVfx } from './render/SignatureVfx.js'; // ← 追加
import { BgmManager } from './audio/BgmManager.js';
import { MinigameProps } from './minigame/MinigameProps.js';
import { MinigameEngine } from './minigame/MinigameEngine.js';
// スマホ横持ち時の長押しメニュー・ピンチズームを抑止
window.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

const container = document.getElementById('app');

// モーション尺の全体倍率（0.5倍速にしたい場合は 2.0、標準は 1.0）
const ANIM_DURATION_SCALE = 1.0;

// 0. Web Audio API 音響合成システム＆超軽量BGM初期化
const soundFX = new SoundFX();
soundFX.attachGlobalUiListeners();
window.soundFX = soundFX;

const bgmManager = new BgmManager();
window.bgmManager = bgmManager;

function mountAudioToggleButtons() {
  if (document.getElementById('st-audio-toggle-bar')) return;

  const bar = document.createElement('div');
  bar.id = 'st-audio-toggle-bar';
  Object.assign(bar.style, {
    position: 'fixed',
    top: 'max(10px, env(safe-area-inset-top))',
    right: 'max(12px, env(safe-area-inset-right))',
    zIndex: '3600',
    display: 'flex',
    gap: '6px',
  });

  const makeToggleBtn = (id, title) => {
    const btn = document.createElement('button');
    btn.id = id;
    btn.type = 'button';
    btn.title = title;
    Object.assign(btn.style, {
      padding: '6px 11px',
      background: 'rgba(9, 11, 14, 0.82)',
      border: '1px solid rgba(244, 243, 238, 0.28)',
      borderLeft: '3px solid #E8B931',
      color: '#F4F3EE',
      fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif",
      fontSize: '12px',
      fontWeight: '800',
      letterSpacing: '0.12em',
      cursor: 'pointer',
      userSelect: 'none',
      WebkitUserSelect: 'none',
    });
    return btn;
  };

  // BGM ON/OFF（完全シャットアウト切替）
  const bgmBtn = makeToggleBtn('st-bgm-toggle-btn', 'BGM ON / OFF（OFFで完全停止・省電力）');
  const syncBgmLabel = () => {
    const muted = bgmManager.isMuted();
    bgmBtn.textContent = muted ? 'BGM OFF' : 'BGM ON';
    bgmBtn.style.borderLeftColor = muted ? '#939AA8' : '#38BDF8';
    bgmBtn.style.color = muted ? '#939AA8' : '#F4F3EE';
  };
  syncBgmLabel();
  bgmBtn.addEventListener('click', () => {
    bgmManager.toggleMute();
    syncBgmLabel();
  });

  // SFX ON/OFF
  const sfxBtn = makeToggleBtn('st-audio-toggle-btn', '効果音 ON / OFF');
  const syncSfxLabel = () => {
    const muted = soundFX.isMuted();
    sfxBtn.textContent = muted ? 'SFX OFF' : 'SFX ON';
    sfxBtn.style.borderLeftColor = muted ? '#939AA8' : '#C6F91F';
    sfxBtn.style.color = muted ? '#939AA8' : '#F4F3EE';
  };
  syncSfxLabel();
  sfxBtn.addEventListener('click', () => {
    soundFX.toggleMute();
    syncSfxLabel();
  });

  // 全画面表示 ON/OFF（Fullscreen API 対応ブラウザのみ表示）
  const rootEl = document.documentElement;
  const canFullscreen = Boolean(
    (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) &&
      (rootEl.requestFullscreen || rootEl.webkitRequestFullscreen)
  );

  if (canFullscreen) {
    const fsBtn = makeToggleBtn('st-fullscreen-toggle-btn', '全画面表示の切り替え');
    const isFullscreen = () =>
      Boolean(document.fullscreenElement || document.webkitFullscreenElement);

    const syncFsLabel = () => {
      const active = isFullscreen();
      fsBtn.textContent = active ? 'EXIT' : '全画面表示';
      fsBtn.style.borderLeftColor = active ? '#E8B931' : '#939AA8';
      fsBtn.style.color = active ? '#E8B931' : '#F4F3EE';
    };

    syncFsLabel();

    fsBtn.addEventListener('click', () => {
      try {
        if (isFullscreen()) {
          const exit = document.exitFullscreen || document.webkitExitFullscreen;
          Promise.resolve(exit?.call(document)).catch(() => {});
        } else {
          const enter = rootEl.requestFullscreen || rootEl.webkitRequestFullscreen;
          Promise.resolve(enter?.call(rootEl)).catch(() => {});
        }
      } catch {
        // ignore fullscreen errors
      }
    });

    document.addEventListener('fullscreenchange', syncFsLabel);
    document.addEventListener('webkitfullscreenchange', syncFsLabel);

    bar.appendChild(fsBtn);
  }

  bar.appendChild(bgmBtn);
  bar.appendChild(sfxBtn);
  document.body.appendChild(bar);
}

mountAudioToggleButtons();

// 1. シーン・体育館コート・TPSカメラ・ボール描画・入力初期化
const sceneManager = new SceneManager(container);
const courtBuilder = new CourtBuilder(sceneManager.scene, sceneManager.renderer);
courtBuilder.build();

const inputAdapter = new InputAdapter(container);
inputAdapter.setTossPromptVisible(false);
inputAdapter.setGestureMode('idle');

const tpsCamera = new TpsCamera(sceneManager.camera);
const ballRenderer = new BallRenderer(sceneManager.scene, sceneManager.renderer);
const signatureVfx = new SignatureVfx(sceneManager.scene, {
  isMuted: () => soundFX.isMuted(),
}); // ← 追加

bgmManager.play('menu');

// 2. 自陣3人チーム（tekong, feeder, killer）を構築
const playerTeam = new TeamController(sceneManager.scene, 'player');
tpsCamera.snapTo(playerTeam.getActiveAthlete().position);

// 3. 相手3人チーム（tekong, feeder, killer）を構築
const defaultOpponentAppearance = {
  jerseyColor: 0xb91c1c,
  jerseyTrimColor: 0xfef08a,
  shortsColor: 0x18181b,
  skinColor: 0xd69f78,
  hairColor: 0x18181b,
  shoeColor: 0xf8fafc,
  shoeAccentColor: 0xfacc15,
};

const opponentTeam = {
  tekong: new Athlete({
    id: 'opp_tekong',
    role: 'tekong',
    teamSide: 'opponent',
    homePosition: { x: 0, z: -COURT.SERVICE_CIRCLE_Z },
    stats: { POW: 62, JMP: 60, SPD: 58, FLX: 64 },
    appearance: defaultOpponentAppearance,
  }),
  feeder: new Athlete({
    id: 'opp_feeder',
    role: 'feeder',
    teamSide: 'opponent',
    homePosition: { x: 1.45, z: -2.25 }, // 相手視点の左前（トサー）
    stats: { POW: 56, JMP: 56, SPD: 62, FLX: 70 },
    appearance: defaultOpponentAppearance,
  }),
  killer: new Athlete({
    id: 'opp_killer',
    role: 'killer',
    teamSide: 'opponent',
    homePosition: { x: -1.65, z: -2.45 }, // 相手視点の右前（アタッカー）
    stats: { POW: 68, JMP: 72, SPD: 60, FLX: 62 },
    appearance: defaultOpponentAppearance,
  }),
};

Object.values(opponentTeam).forEach((athlete) => sceneManager.scene.add(athlete.root));

// 4. 演出・リーチ定数およびローカル視覚・進行状態
const REACH = Object.freeze({
  RECEIVE: 1.00,            // 旧 1.95（アタックレシーブ半径）
  SERVE_RECEIVE_TAP: 1.55,  // 旧 2.85（サーブレシーブ半径）
  TOSS: 1.0,
  ATTACK: 1.75,
});

// サーブレシーブ（ボール位置タップ）の肌感調整用定数
const SERVE_TAP_CFG = Object.freeze({
  HIT_RADIUS_RATIO: 0.20,      // 画面短辺に対する命中半径の比率（スマホ390pxで約78px / iPad768pxで約154px）
  PERFECT_RADIUS_RATIO: 0.095, // 画面短辺に対するPERFECT半径の比率
  MIN_HIT_RADIUS_PX: 76,       // 小画面での最低保証px
  MIN_PERFECT_RADIUS_PX: 36,   // 小画面でのPERFECT最低保証px
  IMMEDIATE_WINDOW: 0.34,      // 着弾まで残り何秒以内からタップ受付するか（秒）
  MIN_BALL_Z: 0.15,            // ネットを越えて自陣に入ってから有効にする Z 座標
  AUTO_CHASE_SPEED: 0.92,      // サーブ飛来中、切り替わったキャラが着弾点へ自動で寄る速度倍率
});

const _projVec = new THREE.Vector3();

function projectWorldToScreen(x, y, z) {
  _projVec.set(x, y, z).project(sceneManager.camera);
  const rect = sceneManager.renderer.domElement.getBoundingClientRect();
  return {
    x: rect.left + (_projVec.x * 0.5 + 0.5) * rect.width,
    y: rect.top + (-_projVec.y * 0.5 + 0.5) * rect.height,
    inFront: _projVec.z >= -1 && _projVec.z <= 1,
  };
}

// ▼ ここから追加（projectWorldToScreen のすぐ下）
let _miniGradeEl = null;
let _miniGradeTimer = null;
let _exclaimBubbleEl = null;
const _exclaimState = { athlete: null, timer: 0 };

function _ensureMiniOverlays() {
  if (!document.getElementById('st-mini-overlay-styles')) {
    const style = document.createElement('style');
    style.id = 'st-mini-overlay-styles';
    style.textContent = `
      @keyframes stMiniGradePop {
        0%   { opacity: 0; transform: translate(-50%, 6px) scale(0.85); }
        18%  { opacity: 1; transform: translate(-50%, 0) scale(1.06); }
        75%  { opacity: 1; transform: translate(-50%, -6px) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -12px) scale(0.96); }
      }
      @keyframes stBubblePop {
        0%   { transform: scale(0.4); opacity: 0; }
        45%  { transform: scale(1.16); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      #st-mini-grade {
        position: fixed;
        top: 22%;
        left: 50%;
        z-index: 2600;
        pointer-events: none;
        display: none;
        font-family: 'Barlow Condensed', 'Arial Narrow', sans-serif;
        font-size: 18px;
        font-weight: 900;
        font-style: italic;
        letter-spacing: 0.12em;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 0.85), 0 0 2px rgba(0, 0, 0, 0.95);
        white-space: nowrap;
      }
      #st-mini-grade.is-active {
        display: block;
        animation: stMiniGradePop 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      #st-exclaim-bubble {
        position: fixed;
        z-index: 2600;
        pointer-events: none;
        display: none;
        transform: translate(-50%, -100%);
      }
      #st-exclaim-bubble .st-bubble-body {
        position: relative;
        min-width: 28px;
        height: 28px;
        padding: 0 7px;
        border-radius: 14px;
        background: #ffffff;
        border: 2px solid #0f172a;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.45);
        color: #ef4444;
        font-family: 'Barlow Condensed', 'Arial Narrow', sans-serif;
        font-size: 20px;
        font-weight: 900;
        line-height: 24px;
        text-align: center;
        animation: stBubblePop 0.2s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      #st-exclaim-bubble .st-bubble-body::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: -7px;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-top: 7px solid #ffffff;
        filter: drop-shadow(0 1px 0 #0f172a);
      }
    `;
    document.head.appendChild(style);
  }

  if (!_miniGradeEl) {
    _miniGradeEl = document.createElement('div');
    _miniGradeEl.id = 'st-mini-grade';
    document.body.appendChild(_miniGradeEl);
  }

  if (!_exclaimBubbleEl) {
    _exclaimBubbleEl = document.createElement('div');
    _exclaimBubbleEl.id = 'st-exclaim-bubble';
    _exclaimBubbleEl.innerHTML = '<div class="st-bubble-body">!</div>';
    document.body.appendChild(_exclaimBubbleEl);
  }
}

function showMiniGrade(text, color = '#fde047') {
  _ensureMiniOverlays();
  _miniGradeEl.textContent = text;
  _miniGradeEl.style.color = color;
  _miniGradeEl.classList.remove('is-active');
  void _miniGradeEl.offsetWidth;
  _miniGradeEl.classList.add('is-active');

  if (_miniGradeTimer) clearTimeout(_miniGradeTimer);
  _miniGradeTimer = setTimeout(() => {
    if (_miniGradeEl) _miniGradeEl.classList.remove('is-active');
  }, 700);
}

function showExclamationBubble(athlete, duration = 0.9) {
  if (!athlete) return;
  _ensureMiniOverlays();
  _exclaimState.athlete = athlete;
  _exclaimState.timer = duration;
  _exclaimBubbleEl.innerHTML = '<div class="st-bubble-body">!</div>';
  _exclaimBubbleEl.style.display = 'block';
  updateExclamationBubble(0);
}

function updateExclamationBubble(dt) {
  if (!_exclaimBubbleEl || !_exclaimState.athlete || _exclaimState.timer <= 0) {
    if (_exclaimBubbleEl) _exclaimBubbleEl.style.display = 'none';
    return;
  }

  _exclaimState.timer -= dt;
  if (_exclaimState.timer <= 0) {
    _exclaimState.athlete = null;
    _exclaimBubbleEl.style.display = 'none';
    return;
  }

  const a = _exclaimState.athlete;
  const jumpY = typeof a.getTotalJumpElevation === 'function' ? a.getTotalJumpElevation() : 0;
  sceneManager.camera.updateMatrixWorld();
  const screen = projectWorldToScreen(a.position.x, Math.max(a.position.y || 0, jumpY) + 2.05, a.position.z);

  if (!screen.inFront) {
    _exclaimBubbleEl.style.display = 'none';
    return;
  }

  _exclaimBubbleEl.style.display = 'block';
  _exclaimBubbleEl.style.left = `${screen.x}px`;
  _exclaimBubbleEl.style.top = `${screen.y}px`;
}

function clearMiniOverlays() {
  if (_miniGradeTimer) {
    clearTimeout(_miniGradeTimer);
    _miniGradeTimer = null;
  }
  if (_miniGradeEl) _miniGradeEl.classList.remove('is-active');
  _exclaimState.athlete = null;
  _exclaimState.timer = 0;
  if (_exclaimBubbleEl) _exclaimBubbleEl.style.display = 'none';
}
// ▲ ここまで追加

// 手動レシーブのタイミング許容幅（秒）
const RECEIVE_TIMING = Object.freeze({
  ATTACK_IMMEDIATE: 0.28,   // ボタンを押して即レシーブ成立する残り時間
  ATTACK_QUEUE: 0.44,       // 早押しを先行予約として許容する残り時間
  ATTACK_QUEUE_TTL: 0.2,    // 先行予約の有効時間
  SERVE_IMMEDIATE: 0.28,    // 旧 0.44
  SERVE_QUEUE: 0.44,        // 旧 0.72
  SERVE_QUEUE_TTL: 0.2,     // 旧 0.42
});

const ATTACK_VFX = Object.freeze({
  scissors: {
    animState: ANIM_STATES.SCISSORS,
    duration: 1.04 * ANIM_DURATION_SCALE,
    vfx: { intensity: 1.08, color: 0x7dd3fc, secondaryColor: 0x38bdf8 },
    hitstop: 0.06,
    shake: { intensity: 0.13, duration: 0.16 },
  },
  rolling: {
    animState: ANIM_STATES.ROLLING,
    duration: 1.08 * ANIM_DURATION_SCALE,
    vfx: { intensity: 1.55, color: 0xfef08a, secondaryColor: 0xf43f5e },
    hitstop: CAMERA.HITSTOP_DURATION,
    shake: { intensity: 0.22, duration: 0.22 },
  },
});

const localState = {
  appMode: 'menu', // 'menu' | 'match' | 'minigame'
  activeStage: null,
  endlessWins: 0,
  menuCameraAngle: 0,
  lastScoringAttackType: null,

  pendingPlayerToss: null,
  queuedAttackReceive: null, // { timer, role, timingQuality, timingGrade }
  queuedServeReceive: null, // { timer, role, timingQuality, timingGrade }
  lastAimInput: { x: 0, z: 0, holdTimer: 0 }, // ※項目4のアタック打ち分け用
  attackRecoveryTimer: 0,
  attackRecoveryRole: null,
  killerServeCrouchBroken: false,
  oppKillerServeCrouchBroken: false,
  playerEffects: { tekong: null, feeder: null, killer: null },
  // 得点着弾後の視覚バウンド演出
  bounceActive: false,
  bouncePos: new THREE.Vector3(),
  bounceVel: new THREE.Vector3(),
  
  
};

// アタック着地後の行動硬直時間（秒）※モーション速度は変えない
const ATTACK_RECOVERY = Object.freeze({
  LAUNCHED: 0.85,
  WHIFFED: 0.65,
});

function getFlxWindowScale(stats) {
  const base = QTE?.FLX_BASE_STAT ?? 65;
  const minScale = QTE?.MIN_WINDOW_SCALE ?? 0.72;
  const maxScale = QTE?.MAX_WINDOW_SCALE ?? 1.42;
  const flx = Math.max(30, Math.min(99, stats?.FLX ?? stats?.TEC ?? base));
  const scale = 1.0 + ((flx - base) / 34) * 0.36;
  return Math.max(minScale, Math.min(maxScale, scale));
}

// 5. 両チーム6人の現在位置＆ジャンプ状態スナップショットを生成（MatchEngine & CpuBrain へ供給）
function buildActorsSnapshot() {
  const extract = (athlete) => ({
    x: athlete.position.x,
    y: athlete.position.y,
    z: athlete.position.z,
    isJumping: Boolean(athlete.isBlockAirborne()),
    jumpElevation: athlete.getTotalJumpElevation(),
    strikeHeight:
      typeof athlete.getAttackStrikeHeight === 'function'
        ? athlete.getAttackStrikeHeight()
        : Math.min(4.5, 1.35 + athlete.getTotalJumpElevation() * 2.06),
    stats: athlete.stats,
  });
  
  return {
    player: {
      tekong: extract(playerTeam.getAthlete('tekong')),
      feeder: extract(playerTeam.getAthlete('feeder')),
      killer: extract(playerTeam.getAthlete('killer')),
    },
    opponent: {
      tekong: extract(opponentTeam.tekong),
      feeder: extract(opponentTeam.feeder),
      killer: extract(opponentTeam.killer),
    },
  };
}

/**
 * 編成データ（強化後ステータス＆外見）を自陣3選手へ反映
 */
function applyPlayerLineupToCourt(lineupCharacters) {
  if (!lineupCharacters) return;
  for (const role of ['tekong', 'feeder', 'killer']) {
    const data = lineupCharacters[role];
    const athlete = playerTeam.getAthlete(role);
    localState.playerEffects[role] = data?.signatureEffect || null; // ← 追加
    if (data && athlete) {
      athlete.applyCharacterData({
        id: data.id,
        name: data.name,
        stats: data.stats,
        appearance: data.appearance,
        signatureEffect: data.signatureEffect || null, // ← 追加
      });
    }
  }
}

/**
 * 選択ステージの相手ユニフォーム・3選手ステータス・AIプロファイルを適用
 */
/**
 * 選択ステージの相手ユニフォーム・3選手ステータス・AIプロファイル・コート＆BGMを適用
 */
function applyStageToOpponent(stage, { playStageBgm = false } = {}) {
  if (!stage) return;
  localState.activeStage = stage;

  const isEndless = Boolean(stage.isSurvival);
  const wins = isEndless
    ? (stage.survivalWins ?? stage.winStreak ?? stage.wins ?? localState.endlessWins)
    : 0;

  // setStage より先にエンドレス状態を渡すことで、観客数・立ち見プールが正しく構築される
  courtBuilder.setEndlessProgress(wins, isEndless);
  courtBuilder.setStage(stage.id);
  bgmManager.setEndlessWins(isEndless ? wins : 0);

  if (playStageBgm) {
    bgmManager.play(stage.id);
  }

  for (const role of ['tekong', 'feeder', 'killer']) {
    const opp = opponentTeam[role];
    const rosterEntry = stage.roster?.[role];
    if (!opp) continue;
    opp.applyCharacterData({
      id: `${stage.id}_${role}`,
      name: rosterEntry?.name || role.toUpperCase(),
      stats: rosterEntry?.stats,
      appearance: stage.uniform || defaultOpponentAppearance,
    });
  }

  if (cpuBrain && stage.aiProfile) {
    cpuBrain.setProfile(stage.aiProfile);
  }
}

/**
 * メニューからの試合開始処理
 */
function startTourMatch({ stage, lineupCharacters }) {
  soundFX.unlock();

  const isEndless = Boolean(stage?.isSurvival);
  if (!isEndless) {
    localState.endlessWins = 0;
  }
  const currentWins = isEndless
    ? (stage.survivalWins ?? stage.winStreak ?? stage.wins ?? localState.endlessWins)
    : 0;

  applyPlayerLineupToCourt(lineupCharacters);
  applyStageToOpponent(stage, { playStageBgm: true });

  localState.appMode = 'match';
  localState.bounceActive = false;
  localState.pendingPlayerToss = null;
  localState.manualReceiveBoost = 0;
  localState.queuedServeReceive = null;
  localState.queuedAttackReceive = null;
  localState.lastScoringAttackType = null;
  localState.attackRecoveryTimer = 0;
  localState.attackRecoveryRole = null;
  localState.killerServeCrouchBroken = false;
  localState.oppKillerServeCrouchBroken = false;

  hud.hideMatchResult();
  const rules = stage.isSurvival
    ? { pointsToWin: stage.pointsToWin ?? 7, setsToWin: stage.setsToWin ?? 1 }
    : null;

  matchEngine.dispatchAction(
    { type: 'START_MATCH', initialServingTeam: 'player', rules },
    buildActorsSnapshot()
  );
  tpsCamera.snapTo(playerTeam.getActiveAthlete().position);

  // エンドレスで連勝継続中なら入場時に歓声演出
  if (isEndless && currentWins > 0) {
    courtBuilder.triggerCrowdCheer(1.0 + Math.min(0.6, currentWins * 0.1));
  }

  const titleLabel = isEndless
    ? `ENDLESS  ${currentWins} WIN${currentWins === 1 ? '' : 'S'}`
    : `STAGE ${stage.stageNumber}`;
  hud.showCallout(
    titleLabel,
    `${stage.nameJa}  (${stage.styleTag})`,
    isEndless ? '#facc15' : '#38bdf8',
    1600
  );
}

// 6. 横画面アクション＆試合HUD初期化（横3連アタック：[シザース][ジャンプ][ローリング]）
const hud = new LandscapeHUD({
  onServeAction: () => handlePlayerServeButton(),
  onJump: () => handlePlayerJumpButton(),
  onAttack: (attackType) => handlePlayerAttackButton(attackType),
  onReceive: () => handlePlayerReceiveButton(),
  onBlock: () => handlePlayerBlockButton(),
  onSwitchRole: () => handlePlayerSwitchButton(),
  onRematch: () => {
    if (localState.activeStage && menuFlow) {
      startTourMatch({
        stage: localState.activeStage,
        lineupCharacters: menuFlow.getActiveLineupCharacters(),
      });
    } else {
      matchEngine.dispatchAction(
        { type: 'REMATCH', initialServingTeam: 'player' },
        buildActorsSnapshot()
      );
    }
  },
});

// 6.5 ミニゲーム3種エンジン＆3Dギミック初期化
const minigameProps = new MinigameProps(sceneManager.scene);
const minigameEngine = new MinigameEngine({
  props: minigameProps,
  playerTeam,
  opponentTeam,
  ballRenderer,
  sceneManager,
  inputAdapter,
  hud,
  soundFX,
  projectWorldToScreen,
  onComplete: ({ minigameId, score }) => {
    localState.appMode = 'menu';
    if (menuFlow) {
      menuFlow.recordAndShowMinigameResult({ minigameId, score });
    }
  },
});

function startMinigame({ minigameId, bestScore, lineupCharacters }) {
  soundFX.unlock();
  applyPlayerLineupToCourt(lineupCharacters);
  courtBuilder.setEndlessProgress(0, false);
  courtBuilder.setStage('minigame_gym');

  localState.bounceActive = false;
  clearMiniOverlays();
  signatureVfx.clearAllFlightEffects();
  ballRenderer.clearTrail();
  ballRenderer.hideLandingRing();
  hud.hideMatchResult();

  localState.appMode = 'minigame';
  minigameEngine.start(minigameId, { bestScore });
}

// 7. 試合進行エンジン（MatchEngine）＆ 本格対戦CPU思考AI（CpuBrain）初期化
let cpuBrain = null;
let menuFlow = null;

const matchEngine = new MatchEngine({
  initialServingTeam: 'player',
  onEvent: (event) => handleMatchEvent(event),
});

cpuBrain = new CpuBrain({
  teamSide: 'opponent',
  athletes: opponentTeam,
  matchEngine,
  aiProfile: AI_PRESETS.standard,
});

// デバッグ・検証用にブラウザコンソールからAI難易度を即時切替可能
window.setCpuProfile = (presetOrObj) => {
  const profile =
    typeof presetOrObj === 'string' ? AI_PRESETS[presetOrObj] || AI_PRESETS.standard : presetOrObj;
  cpuBrain.setProfile(profile);
  hud.showCallout('CPU AI', `PROFILE: ${cpuBrain.profile.name}`, '#facc15', 1100);
};

/* ==========================================================================
 * 入力イベント接続（上スワイプサーブ・画面タップレシーブ・トススワイプ・2段階アタック）
 * ========================================================================== */

/**
 * サーブ待機中の画面タップ → トス要求
 */
inputAdapter.onServeTap = () => {
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (snap.servingTeam !== 'player') return;
  if (snap.state === MATCH_STATES.SERVE_WAIT) {
    matchEngine.dispatchAction(
      { type: 'REQUEST_SERVE_TOSS', team: 'player' },
      buildActorsSnapshot()
    );
  }
};

/**
 * サーブ用・上スワイプ → 方向＆威力付きでホースサーブ発射
 */
inputAdapter.onServeSwipe = (serveData) => {
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (snap.servingTeam !== 'player') return;

  if (snap.state === MATCH_STATES.SERVE_WAIT) {
    // 待機中の上スワイプはそのままトス要求へ繋ぐ
    matchEngine.dispatchAction(
      { type: 'REQUEST_SERVE_TOSS', team: 'player' },
      buildActorsSnapshot()
    );
    return;
  }

  if (snap.state === MATCH_STATES.SERVE_TOSS) {
    matchEngine.dispatchAction(
      {
        type: 'SERVE_KICK',
        team: 'player',
        aimX: serveData.aimX,
        powerRatio: serveData.powerRatio,
        isFeint: Boolean(serveData.isFeint), // ← ここを追加
        fromSwipe: true,
      },
      buildActorsSnapshot()
    );
  }
};

/**
 * 相手サーブ飛来中の画面タップ式レシーブ
 */
inputAdapter.onReceiveTap = (tapData) => {
  if (localState.appMode === 'minigame') {
    minigameEngine.handleReceiveTap(tapData);
    return;
  }
  handlePlayerServeReceiveTap(tapData);
};

/**
 * 2タッチ目スワイプトス入力 → dispatchAction 経由で MatchEngine へ送信
 */
inputAdapter.onTossSwipe = (tossData) => {
  if (localState.appMode === 'minigame') {
    minigameEngine.handleTossSwipe(tossData);
    return;
  }
  if (localState.appMode !== 'match') return;

  const snap = matchEngine.getSnapshot();
  if (
    snap.state !== MATCH_STATES.RALLY ||
    snap.rallyTouchTeam !== 'player' ||
    snap.touchCount !== 1
  ) {
    return;
  }

  localState.pendingPlayerToss = tossData;
  if (snap.ball) {
    const feeder = playerTeam.getAthlete('feeder');
    const dist = Math.hypot(feeder.position.x - snap.ball.x, feeder.position.z - snap.ball.z);
    // 旧: if (snap.ball.remainingTime <= 0.36 && snap.ball.y <= 2.35 && dist <= REACH.TOSS)
    if (snap.ball.remainingTime <= 0.36 && snap.ball.y <= 1.5 && dist <= REACH.TOSS) {
      matchEngine.dispatchAction(
        { type: 'TOSS', team: 'player', role: 'feeder', tossData },
        buildActorsSnapshot()
      );
      localState.pendingPlayerToss = null;
    }
  }
};

function handlePlayerServeButton() {
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (snap.servingTeam !== 'player') return;

  if (snap.state === MATCH_STATES.SERVE_WAIT) {
    matchEngine.dispatchAction(
      { type: 'REQUEST_SERVE_TOSS', team: 'player' },
      buildActorsSnapshot()
    );
  } else if (snap.state === MATCH_STATES.SERVE_TOSS) {
    // PC/ボタン補助用フォールバック
    const moveVec = inputAdapter.getMoveVector();
    matchEngine.dispatchAction(
      { type: 'SERVE_KICK', team: 'player', aimX: moveVec.x, powerRatio: 0.84, fromSwipe: false },
      buildActorsSnapshot()
    );
  }
}

/**
 * 画面タップ式サーブレシーブの判定（FLX で許容ウィンドウを補正）
 */
function handlePlayerServeReceiveTap(tapData = null) {
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (
    snap.state !== MATCH_STATES.RALLY ||
    snap.rallyTouchTeam !== 'player' ||
    snap.touchCount !== 0 ||
    !snap.isServeBallInFlight ||
    !snap.ball ||
    !snap.trajectory
  ) {
    return;
  }

  // SERVE_KICKED で自動切替されたアクティブ選手を使用
  const receiver = playerTeam.getActiveAthlete();
  const sample = snap.ball;
  const flxScale = getFlxWindowScale(receiver.stats);

  // 1) 画面上のボール位置をタップできたか判定（PCキーボード操作で tapData が無い場合はスキップ）
  let posAccuracy = 1.0;
  if (tapData && Number.isFinite(tapData.clientX) && Number.isFinite(tapData.clientY)) {
    const rect = sceneManager.renderer.domElement.getBoundingClientRect();
    const shortSide = Math.min(rect.width, rect.height);
    const baseHitRadiusPx = Math.max(
      SERVE_TAP_CFG.MIN_HIT_RADIUS_PX,
      shortSide * SERVE_TAP_CFG.HIT_RADIUS_RATIO
    );
    const perfectRadiusPx = Math.max(
      SERVE_TAP_CFG.MIN_PERFECT_RADIUS_PX,
      shortSide * SERVE_TAP_CFG.PERFECT_RADIUS_RATIO
    );

    const ballScreen = projectWorldToScreen(sample.x, sample.y, sample.z);
    const tapDistPx = Math.hypot(tapData.clientX - ballScreen.x, tapData.clientY - ballScreen.y);
    const allowedRadiusPx = baseHitRadiusPx * (0.85 + 0.15 * flxScale);

    if (!ballScreen.inFront || tapDistPx > allowedRadiusPx) {
      receiver.triggerAction(ANIM_STATES.RECEIVE, 0.46 * ANIM_DURATION_SCALE, 0, 0);
      soundFX.playWhoosh(0.32);
      hud.showCallout('MISS TAP!', 'ボールの位置を狙ってタップ！', '#f87171', 650);
      return;
    }

    // ボール中心に近いほど高評価 (0.65 〜 1.0)
    posAccuracy =
      tapDistPx <= perfectRadiusPx
        ? 1.0
        : THREE.MathUtils.clamp(1.0 - (tapDistPx / allowedRadiusPx) * 0.35, 0.65, 1.0);
  }

  // 2) タイミング判定（自陣に入ってから着弾直前のウィンドウ内か）
  const rem = sample.remainingTime;
  const immediateWindow = SERVE_TAP_CFG.IMMEDIATE_WINDOW * flxScale;

  if (sample.z < SERVE_TAP_CFG.MIN_BALL_Z || rem > immediateWindow) {
    receiver.triggerAction(ANIM_STATES.RECEIVE, 0.48 * ANIM_DURATION_SCALE, 0, 0);
    soundFX.playWhoosh(0.35);
    hud.showCallout('EARLY!', '引きつけてボールをタップ！', '#fbbf24', 650);
    return;
  }

  // 3) キャラが着弾点／ボールに届いているかチェック
  const distBall = Math.hypot(receiver.position.x - sample.x, receiver.position.z - sample.z);
  const distTarget = Math.hypot(
    receiver.position.x - snap.trajectory.target.x,
    receiver.position.z - snap.trajectory.target.z
  );
  const reachLimit = REACH.SERVE_RECEIVE_TAP + receiver.getReceiveReachBonus();

  if (Math.min(distBall, distTarget) > reachLimit) {
    receiver.triggerAction(ANIM_STATES.RECEIVE, 0.54 * ANIM_DURATION_SCALE, 0, 0);
    soundFX.playWhoosh(0.42);
    hud.showCallout('TOO FAR!', 'コースに届かず！', '#f87171', 750);
    return;
  }

  // 4) タイミング精度 × タップ位置精度でレシーブ品質を決定
  const timeDiff = Math.abs(rem - 0.12);
  let timeScore = 0.65;
  if (timeDiff <= 0.08 * flxScale) {
    timeScore = 1.0;
  } else if (timeDiff <= 0.18 * flxScale) {
    timeScore = 0.85;
  }

  const timingQuality = THREE.MathUtils.clamp(timeScore * 0.65 + posAccuracy * 0.35, 0.55, 1.0);
  const timingGrade =
    timingQuality >= 0.92 ? 'PERFECT' : timingQuality >= 0.78 ? 'GOOD' : 'NORMAL';

  localState.queuedServeReceive = null;
  matchEngine.dispatchAction(
    {
      type: 'RECEIVE',
      team: 'player',
      role: receiver.role,
      timingQuality,
      timingGrade,
    },
    buildActorsSnapshot()
  );
}

/**
 * 3タッチ目・第1段階：アタック用ジャンプ開始
 */
function handlePlayerJumpButton() {
  if (localState.appMode === 'minigame') {
    minigameEngine.handleJump();
    return;
  }
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (
    snap.state !== MATCH_STATES.RALLY ||
    snap.rallyTouchTeam !== 'player' ||
    snap.touchCount !== 2 ||
    snap.pendingAttack ||
    snap.pendingJump ||
    !snap.ball
  ) {
    return;
  }

  matchEngine.dispatchAction(
    { type: 'ATTACK_JUMP', team: 'player', role: 'killer' },
    buildActorsSnapshot()
  );
}

/**
 * 3タッチ目・第2段階：ジャンプ滞空中のシザース / ローリング発動
 */
function handlePlayerAttackButton(attackType) {
  if (localState.appMode === 'minigame') {
    minigameEngine.handleAttack(attackType);
    return;
  }
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (
    snap.state !== MATCH_STATES.RALLY ||
    snap.rallyTouchTeam !== 'player' ||
    snap.touchCount !== 2 ||
    snap.pendingAttack ||
    !snap.ball
  ) {
    return;
  }

  // ジャンプ中でなければ発動不可（2段階アタック仕様）
  if (!snap.pendingJump || snap.pendingJump.team !== 'player') {
    hud.showCallout('JUMP FIRST!', 'まず中央の「ジャンプ」で跳躍！', '#34d399', 750);
    return;
  }

  const killer = playerTeam.getAthlete('killer');
  const distToBall = Math.hypot(killer.position.x - snap.ball.x, killer.position.z - snap.ball.z);
  const distToSpot = snap.tossTarget
    ? Math.hypot(killer.position.x - snap.tossTarget.x, killer.position.z - snap.tossTarget.z)
    : distToBall;

  if (Math.min(distToBall, distToSpot) > REACH.ATTACK) return;

  const moveVec = inputAdapter.getMoveVector();
  const useHeld = moveVec.magnitude <= 0.15 && localState.lastAimInput.holdTimer > 0;
  const aimX = useHeld ? localState.lastAimInput.x : moveVec.x;
  // W/上入力(z < 0) = 相手コート奥へ(+1)、S/下入力(z > 0) = ネット際手前へ(-1)
  const aimZ = -(useHeld ? localState.lastAimInput.z : moveVec.z);

  matchEngine.dispatchAction(
    {
      type: 'ATTACK',
      team: 'player',
      role: 'killer',
      attackType,
      aimX,
      aimZ,
      requireJump: true,
    },
    buildActorsSnapshot()
  );
}

function handlePlayerReceiveButton() {
  if (localState.appMode === 'minigame') {
    minigameEngine.handleReceiveTap();
    return;
  }
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (snap.state !== MATCH_STATES.RALLY || !snap.ball || !snap.trajectory) return;

  // 相手サーブ飛来中はサーブレシーブ処理へ委譲
  if (snap.rallyTouchTeam === 'player' && snap.touchCount === 0 && snap.isServeBallInFlight) {
    handlePlayerServeReceiveTap();
    return;
  }

  const active = playerTeam.getActiveAthlete();
  if (localState.attackRecoveryTimer > 0 && active.role === localState.attackRecoveryRole) {
  return;
}

  // 自陣1タッチ目以外は空振りモーションのみ
  if (snap.rallyTouchTeam !== 'player' || snap.touchCount !== 0) {
    active.triggerAction(ANIM_STATES.RECEIVE, 0.54 * ANIM_DURATION_SCALE, 0, 0);
    soundFX.playWhoosh(0.42);
    return;
  }

  const sample = snap.ball;
  const distBall = Math.hypot(active.position.x - sample.x, active.position.z - sample.z);
  const distTarget = Math.hypot(
    active.position.x - snap.trajectory.target.x,
    active.position.z - snap.trajectory.target.z
  );
  const effReach = REACH.RECEIVE + active.getReceiveReachBonus();

  // 1) 場所が合っていない場合は失敗
  if (Math.min(distBall, distTarget) > effReach) {
    active.triggerAction(ANIM_STATES.RECEIVE, 0.54 * ANIM_DURATION_SCALE, 0, 0);
    soundFX.playWhoosh(0.4);
    hud.showCallout('OUT OF REACH!', '落下点に入ってレシーブ！', '#f87171', 700);
    return;
  }

  // 2) タイミング判定
  const flxScale = getFlxWindowScale(active.stats);
  const rem = sample.remainingTime;
  const immediateWindow = RECEIVE_TIMING.ATTACK_IMMEDIATE * flxScale;
  const queueWindow = RECEIVE_TIMING.ATTACK_QUEUE * flxScale;

  if ((rem <= immediateWindow || (sample.vy < 0 && sample.y <= 1.35)) && sample.z > 0.05) {
    const diff = Math.abs(rem - 0.12);
    let timingGrade = 'NORMAL';
    let timingQuality = 0.65;
    if (diff <= 0.07 * flxScale) {
      timingGrade = 'PERFECT';
      timingQuality = 1.0;
    } else if (diff <= 0.16 * flxScale) {
      timingGrade = 'GOOD';
      timingQuality = 0.85;
    }

    localState.queuedAttackReceive = null;
    matchEngine.dispatchAction(
      { type: 'RECEIVE', team: 'player', role: active.role, timingQuality, timingGrade },
      buildActorsSnapshot()
    );
    return;
  }

  if (rem <= queueWindow) {
    localState.queuedAttackReceive = {
      timer: RECEIVE_TIMING.ATTACK_QUEUE_TTL,
      role: active.role,
      timingQuality: 0.72,
      timingGrade: 'GOOD',
    };
    active.triggerAction(ANIM_STATES.RECEIVE, 0.52 * ANIM_DURATION_SCALE, 0, 0);
    soundFX.playWhoosh(0.45);
    return;
  }

  active.triggerAction(ANIM_STATES.RECEIVE, 0.5 * ANIM_DURATION_SCALE, 0, 0);
  soundFX.playWhoosh(0.35);
  hud.showCallout('EARLY!', '引きつけてボタンを押せ！', '#fbbf24', 650);
}

function handlePlayerBlockButton() {
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (snap.state !== MATCH_STATES.RALLY) return;

  const active = playerTeam.getActiveAthlete();
  if (localState.attackRecoveryTimer > 0 && active.role === localState.attackRecoveryRole) {
  return;
}
  if (active.isBlockBusy()) return;
  if (Math.abs(active.position.z) >= PHYSICS.BLOCK_ZONE_Z) {
    soundFX.playUiTap('error');
    hud.showCallout('ネットから遠い');
    return;
  }
  
  matchEngine.dispatchAction(
    { type: 'BLOCK_JUMP', team: 'player', role: active.role },
    buildActorsSnapshot()
  );
}

function handlePlayerSwitchButton() {
  if (localState.appMode !== 'match') return;
  const nextRole = playerTeam.activeRole === 'killer' ? 'tekong' : 'killer';
  matchEngine.dispatchAction(
    { type: 'SWITCH_ROLE', team: 'player', role: nextRole },
    buildActorsSnapshot()
  );
}

/**
 * MatchEngine からのドメインイベントを受け取り、CpuBrain・モーション・VFX・SoundFX・カメラ・HUD・MenuFlowを駆動する
 */
function handleMatchEvent(ev) {
  if (cpuBrain) {
    cpuBrain.onMatchEvent(ev);
  }

  const isLiveMatch = localState.appMode === 'match';

  switch (ev.type) {
    case 'MATCH_STARTED': 
    signatureVfx.clearAllFlightEffects();
    {
      hud.hideMatchResult();
      hud.updateScoreboard(ev.snapshot);
      if (isLiveMatch) {
        soundFX.playWhistle('serve_ready');
      }
      break;
    }

    case 'SERVE_WAIT_ENTERED': 
    signatureVfx.clearAllFlightEffects();
    clearMiniOverlays();
    {
      localState.bounceActive = false;
      localState.pendingPlayerToss = null;
      localState.manualReceiveBoost = 0;
      localState.queuedServeReceive = null;
      localState.queuedAttackReceive = null;
      localState.lastScoringAttackType = null;
      localState.attackRecoveryTimer = 0;
      localState.attackRecoveryRole = null;
      localState.killerServeCrouchBroken = false;    // ← 追加
      localState.oppKillerServeCrouchBroken = false; // ← 追加

      // 両チーム6人を正規サーブフォーメーションへ配置
      for (const role of ['tekong', 'feeder', 'killer']) {
        const pPos = ev.formation.player[role];
        const oPos = ev.formation.opponent[role];
        const pAth = playerTeam.getAthlete(role);
        pAth.setPosition(pPos.x, pPos.z);
        pAth.yaw = Math.PI;
        opponentTeam[role].setPosition(oPos.x, oPos.z);
        opponentTeam[role].yaw = 0;
      }

      playerTeam.setActiveRole('tekong');
      tpsCamera.setMode('follow');
      ballRenderer.clearTrail();
      ballRenderer.hideLandingRing();

      const isPlayerServing = ev.servingTeam === 'player';
      inputAdapter.setGestureMode(isPlayerServing ? 'serve' : 'idle');
      hud.updateScoreboard(ev.snapshot);
      hud.setMode('serve');
      hud.updateServeState({ phase: 'wait', isPlayerServing });
      hud.setStatus(isPlayerServing ? 'YOUR SERVE' : 'CPU SERVE', 'tekong');
      break;
    }

    case 'SERVE_TOSS_LAUNCHED': {
      const throwerRole = ev.throwerRole || 'killer';
      const thrower =
        ev.team === 'player' ? playerTeam.getAthlete(throwerRole) : opponentTeam[throwerRole];
      const tekong =
        ev.team === 'player' ? playerTeam.getAthlete('tekong') : opponentTeam.tekong;
      if (thrower) {
        if (tekong) {
          thrower.yaw = Math.atan2(
            tekong.position.x - thrower.position.x,
            tekong.position.z - thrower.position.z
          );
          thrower._syncTransform();
        }
        thrower.triggerAction(ANIM_STATES.SERVE_THROW, 0.56 * ANIM_DURATION_SCALE, 0, 0);
      }
      if (isLiveMatch) {
        soundFX.playBallHit('toss', 0.68);
      }
      // ...以下そのまま

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();

      if (ev.team === 'player') {
        inputAdapter.setGestureMode('serve');
        hud.setMode('serve');
        hud.updateServeState({ phase: 'toss', isPlayerServing: true });
        hud.setStatus('SWIPE UP TO SERVE!', 'tekong');
      }
      break;
    }

    case 'SERVE_SWING_STARTED': {
      const tekong = ev.team === 'player' ? playerTeam.getAthlete('tekong') : opponentTeam.tekong;
      tekong.yaw = ev.team === 'player' ? Math.PI : 0;
      tekong.triggerAction(ANIM_STATES.SERVE, 0.86 * ANIM_DURATION_SCALE, 0, 0);
      if (isLiveMatch) {
        soundFX.playWhoosh(0.65);
      }
      break;
    }

    case 'SERVE_KICKED': {
      signatureVfx.clearAllFlightEffects(); // ← 追加
      localState.lastScoringAttackType = 'serve';
      localState.queuedServeReceive = null;
      if (isLiveMatch) {
        soundFX.playBallHit('serve', 1.0);
      }

      // ▼ キャラ固有サーブ演出（DAIKI金インパクト / SYAHIRドラゴン / 将来のサーブ系）
      const srvFx = ev.team === 'player' ? localState.playerEffects.tekong : null;
      if (srvFx?.goldImpact) signatureVfx.spawnGoldImpact(ev.origin);
      if (srvFx?.sparkImpact) signatureVfx.spawnSparkImpact(ev.origin);
      if (srvFx?.dragonTrail) {
        signatureVfx.startDragon(srvFx.dragonColor, srvFx.dragonAccent);
      }
      if (srvFx?.ballRocket) signatureVfx.startRocket();

      const dir = new THREE.Vector3(
        ev.trajectory.velocity.vx,
        ev.trajectory.velocity.vy,
        ev.trajectory.velocity.vz
      ).normalize();
      sceneManager.spawnImpactEffect(ev.origin, {
        intensity: ev.timingGrade === 'PERFECT' ? 1.25 : 0.98,
        color: srvFx?.goldImpact ? 0xfacc15 : 0xfde047,
        secondaryColor: srvFx?.goldImpact ? 0xfef08a : 0xf97316,
        direction: dir,
      });
      sceneManager.triggerCameraShake(ev.timingGrade === 'PERFECT' ? 0.13 : 0.09, 0.15);

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();
      hud.updateScoreboard(ev.snapshot);

      if (ev.team === 'opponent') {
        // 相手サーブ飛来 → 画面タップ式サーブレシーブモードへ切替
        const assigned = playerTeam.autoSelectForTouch(0, ev.trajectory.target, {
          isServeReceive: true,
          isFeintServe: ev.trajectory?.shotType === 'FEINT_SERVE',
        });
        inputAdapter.setGestureMode('receive_tap');
        hud.setMode('receive_tap');
        hud.setStatus('TAP RECEIVE!', assigned.role);
      } else {
        inputAdapter.setGestureMode('idle');
        hud.setMode('defense');
        hud.setStatus('DEFENSE', playerTeam.activeRole);
        if (ev.timingGrade === 'PERFECT') {
          showMiniGrade('PERFECT', '#fde047');
        }
      }
      break;
    }

    case 'BALL_RECEIVED': {
      signatureVfx.clearAllFlightEffects(); // ← 追加（ドラゴン/ロケット終了
      localState.lastScoringAttackType = null;
      localState.queuedServeReceive = null;
      const receiver =
        ev.team === 'player' ? playerTeam.getAthlete(ev.role) : opponentTeam[ev.role];
      if (receiver) {
        receiver.triggerAction(ANIM_STATES.RECEIVE, 0.54 * ANIM_DURATION_SCALE, 0, 0);
      }
      if (ev.team === 'player' && localState.playerEffects[ev.role]?.flowerOnAction && receiver) {
        signatureVfx.spawnFlowersAt(receiver.position.x, receiver.position.z, 1.0);
      }
      if (isLiveMatch) {
        soundFX.playBallHit('receive', 0.78);
      }

      sceneManager.spawnImpactEffect(ev.origin, {
        intensity: ev.timingGrade === 'PERFECT' ? 0.68 : 0.45,
        color: 0xbae6fd,
        secondaryColor: 0x38bdf8,
      });

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();
      hud.updateScoreboard(ev.snapshot);

      if (ev.team === 'player') {
        localState.pendingPlayerToss = null;
        playerTeam.autoSelectForTouch(1, ev.trajectory.target);
        inputAdapter.setGestureMode('toss');
        hud.setMode('toss');
        hud.setStatus('2nd SWIPE TOSS', 'feeder');

        if (ev.wasServeReceive) {
          if (ev.timingGrade === 'PERFECT') {
            showMiniGrade('PERFECT', '#fde047');
          } else if (ev.timingGrade === 'GOOD') {
            showMiniGrade('GOOD', '#38bdf8');
          } else {
            showMiniGrade('NICE', '#cbd5e1');
          }
        }
      }
      break;
    }

    case 'BALL_TOSSED': {
      signatureVfx.clearAllFlightEffects(); // ← 追加
      const feeder =
        ev.team === 'player' ? playerTeam.getAthlete(ev.role) : opponentTeam[ev.role];
      if (feeder) {
        feeder.triggerAction(ANIM_STATES.TOSS, 0.58 * ANIM_DURATION_SCALE, 0, 0);
      }
      if (ev.team === 'player') {
        const tossFx = localState.playerEffects[ev.role || 'feeder'];
        if (tossFx?.tossBallGold) signatureVfx.setBallGlowGold(true);
        if (tossFx?.tossBallFreeze) signatureVfx.setBallFrozen(true);
        if (tossFx?.flowerOnAction && feeder) {
          signatureVfx.spawnFlowersAt(feeder.position.x, feeder.position.z, 1.0);
        }
      }
      if (isLiveMatch) {
        soundFX.playBallHit('toss', 0.72);
      }

      sceneManager.spawnImpactEffect(ev.origin, {
        intensity: 0.42,
        color: 0xfef08a,
        secondaryColor: 0xf59e0b,
      });

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();
      hud.updateScoreboard(ev.snapshot);

      if (ev.team === 'player') {
        playerTeam.autoSelectForTouch(2, ev.trajectory.target);
        tpsCamera.setMode('attack', {
          tossTargetX: ev.attackSpot.x,
          tossTargetZ: ev.attackSpot.z,
          ballY: ev.trajectory.apex.y,
        });
        inputAdapter.setGestureMode('idle');
        hud.setMode('attack');
        hud.setStatus('3rd JUMP → ATTACK', 'killer');
      } else {
        inputAdapter.setGestureMode('idle');
        hud.setMode('defense');
        hud.setStatus('BLOCK / DIG', playerTeam.activeRole);
      }
      break;
    }

    case 'ATTACK_JUMPED': {
      const killer =
        ev.team === 'player' ? playerTeam.getAthlete(ev.role) : opponentTeam[ev.role];
      if (killer) {
        killer.yaw = ev.team === 'player' ? Math.PI : 0;
        killer.triggerAction(
          ANIM_STATES.JUMP || ANIM_STATES.BLOCK,
          ev.duration * ANIM_DURATION_SCALE,
          0,
          0
        );
      }
      if (isLiveMatch) {
        soundFX.playJump(0.92);
      }
      if (ev.team === 'player') {
        hud.setStatus('AIRBORNE! 技を選択', 'killer');
      }
      break;
    }

    case 'ATTACK_JUMP_ENDED': {
      if (ev.team === 'player') {
        hud.setStatus('3rd JUMP → ATTACK', 'killer');
      }
      break;
    }

    case 'ATTACK_STARTED': {
      const role = ev.role || 'killer';
      const attacker =
        ev.team === 'player' ? playerTeam.getAthlete(role) : opponentTeam[role];
      if (attacker) {
        attacker.yaw = ev.team === 'player' ? Math.PI : 0;
        const animState =
          ev.attackType === 'rolling' ? ANIM_STATES.ROLLING : ANIM_STATES.SCISSORS;
        attacker.triggerAction(
          animState,
          (ev.animDuration ?? 0.9) * ANIM_DURATION_SCALE,
          0,
          0,
          {
            fromJump: ev.fromJump,
            startProgress: ev.attackType === 'rolling' ? 0.18 : 0.22,
            impactProgress: ev.impactRatio ?? 0.5,
          }
        );
      }
      if (isLiveMatch) {
        soundFX.playWhoosh(ev.attackType === 'rolling' ? 0.85 : 0.65);
      }
      break;
    }

    case 'ATTACK_WHIFFED': {
      const role = ev.role || 'killer';
      const attacker =
        ev.team === 'player' ? playerTeam.getAthlete(role) : opponentTeam[role];
      if (attacker) {
        attacker.yaw = ev.team === 'player' ? Math.PI : 0;
        const animState =
          ev.attackType === 'rolling' ? ANIM_STATES.ROLLING : ANIM_STATES.SCISSORS;
        attacker.triggerAction(
          animState,
          (ev.animDuration ?? 0.65) * ANIM_DURATION_SCALE,
          0,
          0,
          {
            fromJump: ev.fromJump,
            startProgress: 0.22,
            impactProgress: ev.impactRatio ?? 0.5,
          }
        );
      }
      if (isLiveMatch) {
        soundFX.playWhoosh(0.35);
      }
      if (ev.team === 'player') {
        const msg =
          ev.reason === 'TOO_LOW'
            ? 'ボールが高すぎる！遅めに飛べ！'
            : '跳びすぎた！早めに打て！';
        hud.showCallout('WHIFF!', msg, '#f87171', 750);
        localState.attackRecoveryTimer = ATTACK_RECOVERY.WHIFFED;
        localState.attackRecoveryRole = ev.role || 'killer';
      }
      break;
    }

    case 'ATTACK_LAUNCHED': {
      if (signatureVfx.iceBallActive) {
        signatureVfx.shatterIce(ev.origin);
      }
      // アタックが飛ぶ瞬間にYUTAの金ボールを終了し、アタッカー自身の演出へ切替
      signatureVfx.clearAllFlightEffects(); // ← 追加
      localState.lastScoringAttackType = ev.attackType;
      const spec = ATTACK_VFX[ev.attackType] || ATTACK_VFX.scissors;
      const dir = new THREE.Vector3(
        ev.trajectory.velocity.vx,
        ev.trajectory.velocity.vy,
        ev.trajectory.velocity.vz
      ).normalize();

      const atkFx = ev.team === 'player' ? localState.playerEffects[ev.role || 'killer'] : null;
      if (atkFx?.goldImpact) signatureVfx.spawnGoldImpact(ev.origin);
      if (atkFx?.sparkImpact) signatureVfx.spawnSparkImpact(ev.origin);
      if (atkFx?.dragonTrail) {
        signatureVfx.startDragon(atkFx.dragonColor, atkFx.dragonAccent);
      }
      if (atkFx?.ballRocket) signatureVfx.startRocket();
      if (atkFx?.girlCheer && isLiveMatch) signatureVfx.playGirlCheer();

      if (isLiveMatch) {
        if (ev.attackType === 'rolling') {
          soundFX.playRollingImpact();
        } else {
          soundFX.playBallHit('scissors', 1.05);
        }
      }

      sceneManager.spawnImpactEffect(ev.origin, {
        ...spec.vfx,
        color: atkFx?.goldImpact ? 0xfacc15 : atkFx?.sparkImpact ? 0xffffff : spec.vfx.color,
        secondaryColor: atkFx?.goldImpact
          ? 0xfef08a
          : atkFx?.sparkImpact
            ? 0xf97316
            : spec.vfx.secondaryColor,
        intensity: ev.timingGrade === 'PERFECT' ? spec.vfx.intensity * 1.18 : spec.vfx.intensity,
        direction: dir,
      });
      sceneManager.triggerHitstop(spec.hitstop);
      sceneManager.triggerCameraShake(spec.shake.intensity, spec.shake.duration);

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();
      hud.updateScoreboard(ev.snapshot);

      if (ev.team === 'player') {
        inputAdapter.setGestureMode('idle');
        hud.setMode('defense');
        localState.attackRecoveryTimer = ATTACK_RECOVERY.LAUNCHED;
        localState.attackRecoveryRole = ev.role || 'killer';
        hud.setStatus(`ATTACK: ${ev.attackType.toUpperCase()}`, 'killer');
        if (ev.timingGrade === 'PERFECT') {
          showMiniGrade(
            'SMASHED',
            ev.attackType === 'rolling' ? '#fd4747' : '#000000'
          );
        }
      } else {
        const assigned = playerTeam.autoSelectForTouch(0, ev.trajectory.target);
        tpsCamera.setMode('follow');
        inputAdapter.setGestureMode('idle');
        hud.setMode('defense');
        hud.setStatus('DEFEND SPIKE!', assigned.role);
      }
      break;
    }

    case 'BLOCK_JUMPED': {
      const actor =
        ev.team === 'player' ? playerTeam.getAthlete(ev.role) : opponentTeam[ev.role];
      if (actor) {
        actor.yaw = ev.team === 'player' ? Math.PI : 0;
        actor.triggerAction(ANIM_STATES.BLOCK, 0.80 * ANIM_DURATION_SCALE, 0, 0);
      }
      if (isLiveMatch) {
        soundFX.playJump(0.82);
      }
      break;
    }

    case 'ROLE_SWITCHED': {
      if (ev.team === 'player' && ev.role) {
        playerTeam.setActiveRole(ev.role);
        if (isLiveMatch) {
          soundFX.playUiTap('switch');
        }
      }
      break;
    }

    case 'NET_HIT': {
      if (ev.netType === 'net_fault') {
        signatureVfx.clearAllFlightEffects();
      }
      if (isLiveMatch) {
        soundFX.playNetHit(ev.netType);
      }
      sceneManager.spawnImpactEffect(ev.position, {
        intensity: ev.netType === 'net_fault' ? 0.85 : 0.5,
        color: 0xfca5a5,
        secondaryColor: 0xef4444,
      });
      if (ev.netType === 'net_cord') {
        ballRenderer.clearTrail();
        ballRenderer.showLandingRingParts();
        const target = ev.trajectory?.target;
        if (target && target.z > 0) {
          const assigned = playerTeam.autoSelectForTouch(0, target);
          tpsCamera.setMode('follow');
          inputAdapter.setGestureMode('idle');
          hud.setMode('defense');
          hud.setStatus('NET CORD!', assigned.role);
        }
      }
      break;
    }

    case 'BLOCK_COLLISION': {
      signatureVfx.clearAllFlightEffects();
      localState.lastScoringAttackType = ev.outcome;
      if (isLiveMatch) {
        soundFX.playBlockCollision(ev.outcome);
      }

      const reboundDir = new THREE.Vector3(
        ev.trajectory.velocity.vx,
        ev.trajectory.velocity.vy,
        ev.trajectory.velocity.vz
      ).normalize();

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();

      if (ev.outcome === 'stuff_block') {
        sceneManager.spawnImpactEffect(ev.position, {
          intensity: 1.65,
          color: 0xfca5a5,
          secondaryColor: 0xef4444,
          direction: reboundDir,
        });
        sceneManager.triggerHitstop(CAMERA.HITSTOP_DURATION);
        sceneManager.triggerCameraShake(0.25, 0.24);
        tpsCamera.setMode('follow');
        inputAdapter.setGestureMode('idle');
        hud.setMode('defense');
      } else if (ev.outcome === 'one_touch') {
        sceneManager.spawnImpactEffect(ev.position, {
          intensity: 0.92,
          color: 0xfef08a,
          secondaryColor: 0xf59e0b,
          direction: reboundDir,
        });
        sceneManager.triggerHitstop(0.045);
        sceneManager.triggerCameraShake(0.11, 0.14);
        const targetKiller =
          ev.blockingTeam === 'player'
            ? playerTeam.getAthlete('killer')
            : opponentTeam.killer;
        showExclamationBubble(targetKiller, 0.9);
      } else if (ev.outcome === 'blast_through') {
        sceneManager.spawnImpactEffect(ev.position, {
          intensity: 1.6,
          color: 0xfde047,
          secondaryColor: 0xf43f5e,
          direction: reboundDir,
        });
        sceneManager.triggerHitstop(CAMERA.HITSTOP_DURATION);
        sceneManager.triggerCameraShake(0.23, 0.22);
      }

      const snapAfterBlock = ev.snapshot || matchEngine.getSnapshot();
      hud.updateScoreboard(snapAfterBlock);

      // ボールが自陣側へ落ちるブロック跳ね返りをすべて拾う
      const target = ev.trajectory?.target;
      const isPlayerSideRebound =
        snapAfterBlock?.rallyTouchTeam === 'player' ||
        (target && target.z > 0) ||
        ((ev.outcome === 'one_touch' || ev.outcome === 'blast_through') &&
          ev.blockingTeam === 'player');

      if (isPlayerSideRebound) {
        localState.pendingPlayerToss = null;
        if (snapAfterBlock?.touchCount === 1) {
          // 1タッチ消費済み → 確実にトサー(feeder)へ切替
          playerTeam.setActiveRole('feeder');
          tpsCamera.setMode('follow');
          inputAdapter.setGestureMode('toss');
          hud.setMode('toss');
          hud.setStatus('BLOCK 1st → 2nd TOSS', 'feeder');
        } else {
          // 1タッチ目レシーブ扱い → 落下点に最も近い選手（トサー付近なら feeder）へ切替
          const assigned = target
            ? playerTeam.autoSelectForTouch(0, target)
            : playerTeam.autoSelectForTouch(1);
          tpsCamera.setMode('follow');
          inputAdapter.setGestureMode('idle');
          hud.setMode('defense');
          hud.setStatus('BLOCK REBOUND!', assigned.role);
        }
      }
      break;
    }

    case 'POINT_SCORED': {
      signatureVfx.clearAllFlightEffects(); // ← 追加（各caseの先頭に1行）
      clearMiniOverlays();
      localState.queuedServeReceive = null;
      localState.queuedAttackReceive = null;
      localState.attackRecoveryTimer = 0;
      localState.attackRecoveryRole = null;
      localState.killerServeCrouchBroken = false;    // ← 追加
      localState.oppKillerServeCrouchBroken = false; // ← 追加
      inputAdapter.setGestureMode('idle');
      hud.updateScoreboard(ev.snapshot);
      hud.setMode('idle');
      tpsCamera.setMode('follow');

      if (ev.landing) {
        startVisualBounce(ev.landing);
      }

      if (isLiveMatch) {
        soundFX.playWhistle('point');
        const isBigPlay =
          localState.lastScoringAttackType === 'rolling' ||
          localState.lastScoringAttackType === 'stuff_block' ||
          localState.lastScoringAttackType === 'blast_through';
        const cheerLevel = isBigPlay ? 1.1 : 0.8;
        soundFX.playCrowdCheer(cheerLevel, ev.winner === 'player');
        courtBuilder.triggerCrowdCheer(isBigPlay ? 1.35 : 0.9); // ← 追加
      }

      const sideText = ev.winner === 'player' ? 'YOU POINT!' : 'CPU POINT';
      const subText = `${sideText}   ${ev.scores.player} - ${ev.scores.opponent}`;
      hud.showCutIn(ev.title, subText, ev.color, 1650);
      break;
    }

    case 'SET_ENDED': {
      signatureVfx.clearAllFlightEffects(); // ← 追加（各caseの先頭に1行）
      bgmManager.duck(0.45, 1.8);
      hud.updateScoreboard(ev.snapshot);
      if (isLiveMatch) {
        soundFX.playWhistle('set_end');
        soundFX.playCrowdCheer(1.15, ev.winner === 'player');
        courtBuilder.triggerCrowdCheer(1.4); // ← 追加
      }
      const winnerLabel = ev.winner === 'player' ? 'YOU WIN SET!' : 'CPU TAKES SET';
      hud.showCutIn(
        `SET ${ev.setNumber} CLEAR`,
        `${winnerLabel}  (${ev.scores.player} - ${ev.scores.opponent})`,
        ev.winner === 'player' ? '#38bdf8' : '#f87171',
        2150
      );
      break;
    }

    case 'MATCH_ENDED': {
      signatureVfx.clearAllFlightEffects();
      bgmManager.duck(0.3, 3.0);
      clearMiniOverlays();
      inputAdapter.setGestureMode('idle');
      hud.updateScoreboard(ev.snapshot);
      hud.setMode('idle');
      hud.hideMatchResult();
      localState.appMode = 'menu';

      // エンドレスモードの勝敗に応じて連勝数を更新
      if (localState.activeStage?.isSurvival) {
        if (ev.snapshot.matchWinner === 'player') {
          localState.endlessWins += 1;
        } else {
          localState.endlessWins = 0;
        }
      } else {
        localState.endlessWins = 0;
      }

      soundFX.playWhistle('match_end');
      soundFX.playCrowdCheer(1.28, ev.snapshot.matchWinner === 'player');
      courtBuilder.triggerCrowdCheer(1.6); // ← 追加

      if (menuFlow && localState.activeStage) {
        menuFlow.recordAndShowMatchResult({
          stage: localState.activeStage,
          snapshot: ev.snapshot,
        });
      } else {
        hud.showMatchResult(ev.snapshot);
      }
      break;
    }

    default:
      break;
  }
}

/* ==========================================================================
 * 視覚バウンド演出（着弾・床バウンド音つき）
 * ========================================================================== */

function startVisualBounce(landing) {
  ballRenderer.triggerLandingImpact(landing.x, landing.z, Boolean(landing.inBounds));
  if (localState.appMode === 'match') {
    const impactSpeed = Math.hypot(landing.vx || 0, landing.vy || 3.5, landing.vz || 0);
    soundFX.playFloorBounce(Math.min(1.0, 0.35 + impactSpeed * 0.045));
  }

  localState.bounceActive = true;
  localState.bouncePos.set(landing.x, Math.max(PHYSICS.BALL_RADIUS, landing.y || 0), landing.z);
  localState.bounceVel.set(
    (landing.vx || 0) * 0.45,
    Math.max(1.8, Math.abs(landing.vy || 3.5) * 0.42),
    (landing.vz || 0) * 0.45
  );
}

function updateVisualBounce(dt) {
  if (!localState.bounceActive) return;

  localState.bounceVel.y -= PHYSICS.GRAVITY * dt;
  localState.bouncePos.x += localState.bounceVel.x * dt;
  localState.bouncePos.y += localState.bounceVel.y * dt;
  localState.bouncePos.z += localState.bounceVel.z * dt;

  if (localState.bouncePos.y <= PHYSICS.BALL_RADIUS) {
    localState.bouncePos.y = PHYSICS.BALL_RADIUS;
    if (Math.abs(localState.bounceVel.y) > 0.75) {
      if (localState.appMode === 'match') {
        soundFX.playFloorBounce(Math.min(0.65, Math.abs(localState.bounceVel.y) * 0.14));
      }
      localState.bounceVel.y = -localState.bounceVel.y * 0.44;
      localState.bounceVel.x *= 0.72;
      localState.bounceVel.z *= 0.72;
    } else {
      localState.bounceVel.y = 0;
      localState.bounceVel.x *= Math.exp(-3.5 * dt);
      localState.bounceVel.z *= Math.exp(-3.5 * dt);
    }
  }

  ballRenderer.updateBall(
    localState.bouncePos,
    {
      vx: localState.bounceVel.x,
      vy: localState.bounceVel.y,
      vz: localState.bounceVel.z,
    },
    dt,
    sceneManager.camera
  );
}

function syncEndlessAtmosphere(isEndless, wins = 0) {
  courtBuilder.setEndlessProgress(wins, isEndless);
  bgmManager.setEndlessWins(isEndless ? wins : 0);

  // 勝利して観客が増えた瞬間に大歓声を鳴らす
  if (isEndless && wins > 0) {
    courtBuilder.triggerCrowdCheer(1.0 + Math.min(0.6, wins * 0.1));
  }
}
/* ==========================================================================
 * 自陣プレイヤーの接触判定・先行入力消化・HUD更新
 * ========================================================================== */

function updatePlayerGameplay(dt, snap, actorsSnapshot) {
  if (localState.manualReceiveBoost > 0) {
    localState.manualReceiveBoost = Math.max(0, localState.manualReceiveBoost - dt);
  }

  if (snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) {
    hud.updateServeState({
      phase: snap.state === MATCH_STATES.SERVE_WAIT ? 'wait' : 'toss',
      isPlayerServing: snap.servingTeam === 'player',
    });
    return;
  }

  if (snap.state !== MATCH_STATES.RALLY || !snap.ball || !snap.trajectory) return;

  const sample = snap.ball;

  // 1. 相手陣から自陣へ向かう球（サーブ飛来＝タップ式 / ラリー中＝通常守備）
  if (snap.rallyTouchTeam === 'player' && snap.touchCount === 0) {
    if (snap.isServeBallInFlight) {
      // 画面タップ式サーブレシーブ：先行予約があれば下降圏に入った瞬間に消化
      if (localState.queuedServeReceive) {
        localState.queuedServeReceive.timer -= dt;
        if (sample.remainingTime <= 0.28 && sample.z > 0.1) {
          const q = localState.queuedServeReceive;
          localState.queuedServeReceive = null;
          matchEngine.dispatchAction(
            {
              type: 'RECEIVE',
              team: 'player',
              role: q.role,
              timingQuality: q.timingQuality,
              timingGrade: q.timingGrade,
            },
            actorsSnapshot
          );
          return;
        }
        if (localState.queuedServeReceive.timer <= 0) {
          localState.queuedServeReceive = null;
        }
      }
      // サーブは自動レシーブしない（タップ必須）
      return;
    }

    const active = playerTeam.getActiveAthlete();
    hud.updateDefenseState(Math.abs(active.position.z) < PHYSICS.BLOCK_ZONE_Z, active.role);

    // 早押し予約がある場合のみ、距離が合っていれば下降圏で消化（自動レシーブは一切しない）
    if (localState.queuedAttackReceive) {
      localState.queuedAttackReceive.timer -= dt;
      const effReach = REACH.RECEIVE + active.getReceiveReachBonus();
      const distBall = Math.hypot(active.position.x - sample.x, active.position.z - sample.z);
      const distTarget = Math.hypot(
        active.position.x - snap.trajectory.target.x,
        active.position.z - snap.trajectory.target.z
      );

      if (
        sample.z > 0.1 &&
        sample.vy < 0 &&
        sample.y <= 1.25 &&
        Math.min(distBall, distTarget) <= effReach
      ) {
        const q = localState.queuedAttackReceive;
        localState.queuedAttackReceive = null;
        matchEngine.dispatchAction(
          {
            type: 'RECEIVE',
            team: 'player',
            role: q.role,
            timingQuality: q.timingQuality,
            timingGrade: q.timingGrade,
          },
          actorsSnapshot
        );
        return;
      }

      if (localState.queuedAttackReceive.timer <= 0) {
        localState.queuedAttackReceive = null;
      }
    }
    return;
  }

  // 2. 自陣2タッチ目（feederへレシーブ球飛来中：手動スワイプ必須・自動トスなし）
  if (snap.rallyTouchTeam === 'player' && snap.touchCount === 1) {
    if (!localState.pendingPlayerToss) return; // スワイプ未入力ならトスしない

    const feeder = playerTeam.getAthlete('feeder');
    const dist = Math.hypot(feeder.position.x - sample.x, feeder.position.z - sample.z);
    if (sample.vy < 0 && sample.y <= 0.82 && dist <= REACH.TOSS) {
      const tossData = localState.pendingPlayerToss;
      localState.pendingPlayerToss = null;
      matchEngine.dispatchAction(
        { type: 'TOSS', team: 'player', role: 'feeder', tossData },
        actorsSnapshot
      );
    }
    return;
  }

  // 3. 自陣3タッチ目（トス滞空中：横3連 [シザース][ジャンプ][ローリング] HUD更新＆空中ホーミング）
  // updatePlayerGameplay() 内「3. 自陣3タッチ目」の先頭に追加
  const rawAim = inputAdapter.getMoveVector();
  if (rawAim.magnitude > 0.15) {
  localState.lastAimInput.x = rawAim.x;
  localState.lastAimInput.z = rawAim.z;
  localState.lastAimInput.holdTimer = 0.45; // 指を離しても0.45秒は狙いを維持
  } else if (localState.lastAimInput.holdTimer > 0) {
  localState.lastAimInput.holdTimer = Math.max(0, localState.lastAimInput.holdTimer - dt);
  }
  if (snap.rallyTouchTeam === 'player' && snap.touchCount === 2) {
    tpsCamera.updateAttackBallHint(sample);

    const killer = playerTeam.getAthlete('killer');
    const distBall = Math.hypot(killer.position.x - sample.x, killer.position.z - sample.z);
    const distSpot = snap.tossTarget
      ? Math.hypot(killer.position.x - snap.tossTarget.x, killer.position.z - snap.tossTarget.z)
      : distBall;
    const inReach = Math.min(distBall, distSpot) <= REACH.ATTACK && !killer.isBlockBusy();

    const isAirborne = Boolean(snap.pendingJump && snap.pendingJump.team === 'player');
    const jumpProgress = isAirborne
      ? snap.pendingJump.elapsed / Math.max(snap.pendingJump.duration, 0.01)
      : 0;

    hud.updateAttackState(sample.y, inReach && !snap.pendingAttack, {
      isAirborne,
      jumpProgress,
      attackerStats: killer.stats,
    });

    // 変更前：if ((snap.pendingAttack && snap.pendingAttack.team === 'player') || isAirborne) { ... }
    if (snap.pendingAttack && snap.pendingAttack.team === 'player') {
      const homing = 1 - Math.exp(-5.0 * dt);
      killer.position.x = THREE.MathUtils.lerp(killer.position.x, sample.x, homing);
      killer.position.z = THREE.MathUtils.lerp(
        killer.position.z,
        Math.max(0.58, sample.z + 0.16),
        homing
      );
      killer.yaw = Math.PI;
    }
  }
}

/* ==========================================================================
 * メニュー背景の3Dライブステージ演出
 * ========================================================================== */

function updateMenuBackground(dt) {
  localState.menuCameraAngle += dt * 0.14;
  const r = 8.4;
  const angle = 0.55 + Math.sin(localState.menuCameraAngle) * 0.42;
  sceneManager.camera.position.set(
    Math.sin(angle) * r,
    3.45,
    Math.cos(angle) * r + 1.6
  );
  sceneManager.camera.lookAt(-1.6, 1.35, 1.4);

  const zeroMove = { x: 0, z: 0, magnitude: 0 };
  playerTeam.update(dt, zeroMove, {
    phase: 'idle',
    touchCount: 0,
    ballPos: { x: 0, y: 1.5, z: 0 },
    ballTarget: null,
    tossTarget: null,
  });

  for (const role of ['tekong', 'feeder', 'killer']) {
    const opp = opponentTeam[role];
    opp.updateTowardsTarget(opp.position.x, opp.position.z, dt, 0.3, { x: 0, z: 2.5 });
  }
}

/* ==========================================================================
 * データ読込（characters.json / stages.json）＆ MenuFlow 起動
 * ========================================================================== */


async function initGameDataAndMenus() {
  const [charsRes, stagesRes] = await Promise.all([
    fetch(new URL('./data/characters.json', import.meta.url)),
    fetch(new URL('./data/stages.json', import.meta.url)),
  ]);
  const charsJson = await charsRes.json();
  const stagesJson = await stagesRes.json();

  menuFlow = new MenuFlow({
    characters: charsJson.characters || [],
    stages: stagesJson.stages || [],
    getMatchSnapshot: () => matchEngine.getSnapshot(),
    onStartMatch: (payload) => startTourMatch(payload),
    onStartMinigame: (payload) => startMinigame(payload),
    isMinigameActive: () => localState.appMode === 'minigame',
    onLineupChanged: (lineupCharacters) => applyPlayerLineupToCourt(lineupCharacters),
    onReturnToMenu: () => {
      if (minigameEngine.active) minigameEngine.stop();
      localState.appMode = 'menu';
      localState.endlessWins = 0;
      syncEndlessAtmosphere(false, 0);
      const selectedStage = menuFlow?.getStageByIndex(menuFlow.selectedStageIndex);
      if (selectedStage) courtBuilder.setStage(selectedStage.id);
      inputAdapter.setGestureMode('idle');
      hud.setMode('idle');
      hud.hideMatchResult();
      ballRenderer.clearTrail();
      ballRenderer.hideLandingRing();
      signatureVfx.clearAllFlightEffects();
      clearMiniOverlays();
    },
  });

  applyPlayerLineupToCourt(menuFlow.getActiveLineupCharacters());
  const firstStage = menuFlow.getStageByIndex(menuFlow.selectedStageIndex);
  if (firstStage) applyStageToOpponent(firstStage);

  hud.setMode('idle');
}

initGameDataAndMenus().catch((err) => {
  console.error('Failed to load game data:', err);
  localState.appMode = 'match';
});

/* ==========================================================================
 * メインループ
 * ========================================================================== */

const clock = new THREE.Clock();

let _lastBgmMode = null;

function animate() {
  requestAnimationFrame(animate);

  const rawDt = Math.min(clock.getDelta(), 0.05);
  const { simDt } = sceneManager.stepFrame(rawDt);
  courtBuilder.update(rawDt);

  if (localState.appMode !== _lastBgmMode) {
    _lastBgmMode = localState.appMode;
    if (localState.appMode === 'match' && localState.activeStage) {
      const isEndless = Boolean(localState.activeStage.isSurvival);
      bgmManager.setEndlessWins(isEndless ? localState.endlessWins : 0);
      bgmManager.play(localState.activeStage.id);
    } else if (localState.appMode === 'minigame') {
      bgmManager.setEndlessWins(0);
      bgmManager.play('stage_1_local');
    } else if (localState.appMode !== 'match') {
      bgmManager.setEndlessWins(0);
      bgmManager.play('menu');
    }
  }

  if (localState.appMode === 'minigame') {
    if (simDt > 0) {
      minigameEngine.update(simDt);
      const pose = minigameEngine.getCustomCameraPose();
      if (pose) {
        const t = 1 - Math.exp(-8 * simDt);
        sceneManager.camera.position.lerp(pose.position, t);
        sceneManager.camera.lookAt(pose.lookAt);
      } else {
        const activeAth = playerTeam.getActiveAthlete();
        tpsCamera.update(activeAth.position, simDt, activeAth.velocity);
      }
      sceneManager.camera.updateMatrixWorld();
      minigameEngine.updateWorldOverlays?.();
      updateExclamationBubble(simDt);
    }
    sceneManager.render();
    return;
  }

  if (localState.appMode !== 'match') {
    updateMenuBackground(rawDt);
    sceneManager.render();
    return;
  }

  if (simDt > 0) {

    if (localState.attackRecoveryTimer > 0) {
      localState.attackRecoveryTimer = Math.max(0, localState.attackRecoveryTimer - simDt);
      if (localState.attackRecoveryTimer <= 0) {
        localState.attackRecoveryRole = null;
      }
    }

    const actorsSnapshot = buildActorsSnapshot();

    // 1. 試合エンジン更新
    matchEngine.update(simDt, actorsSnapshot);
    
    const snap = matchEngine.getSnapshot();

    // 2. ボール描画＆着弾リング更新
    
    let activeBallPos = null;
    if (
      (snap.state === MATCH_STATES.RALLY || snap.state === MATCH_STATES.SERVE_TOSS) &&
      snap.ball &&
      snap.trajectory
    ) {
      activeBallPos = snap.ball;
      ballRenderer.updateBall(
        { x: snap.ball.x, y: snap.ball.y, z: snap.ball.z },
        { vx: snap.ball.vx, vy: snap.ball.vy, vz: snap.ball.vz },
        simDt,
        sceneManager.camera
      );
      if (!snap.ball.landed) {
        ballRenderer.updateLandingRing(
          snap.trajectory.target.x,
          snap.trajectory.target.z,
          snap.ball.remainingTime,
          snap.trajectory.flightTime,
          snap.trajectory.bounds.inBounds
        );
      }
    } else if (snap.state === MATCH_STATES.SERVE_WAIT) {
      const thrower =
        snap.servingTeam === 'player' ? playerTeam.getAthlete('killer') : opponentTeam.killer;
      activeBallPos = { x: thrower.position.x, y: 1.05, z: thrower.position.z };
      ballRenderer.updateBall(activeBallPos, { vx: 0, vy: 0, vz: 0 }, simDt, sceneManager.camera);
    } else if (localState.bounceActive) {
      updateVisualBounce(simDt);
      activeBallPos = localState.bouncePos;
    }

    const sigBallPos =
      (snap.state === MATCH_STATES.RALLY || snap.state === MATCH_STATES.SERVE_TOSS) && snap.ball
        ? activeBallPos
        : null;
    const sigBallVel =
      sigBallPos && snap.ball
        ? { vx: snap.ball.vx, vy: snap.ball.vy, vz: snap.ball.vz }
        : null;
    signatureVfx.update(simDt, sigBallPos, sigBallVel);

    // 3. プレイヤー側タッチ判定・HUD更新
    updatePlayerGameplay(simDt, snap, actorsSnapshot);

    // 4. 自陣3人の移動＆陣形AI更新
    const isServeLocked =
      (snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) &&
      snap.servingTeam === 'player';
    const isAttackRecoveryLocked =
      localState.attackRecoveryTimer > 0 &&
      playerTeam.activeRole === localState.attackRecoveryRole;
    const isAttackLocked = Boolean(
      (snap.pendingAttack && snap.pendingAttack.team === 'player') ||
        (snap.pendingJump && snap.pendingJump.team === 'player') ||
        isAttackRecoveryLocked
    );
    const moveVec =
      isServeLocked || isAttackLocked
        ? { x: 0, z: 0, magnitude: 0 }
        : inputAdapter.getMoveVector();

    const isServePhase =
      snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS;

    let teamPhase = isServePhase ? 'serve_hold' : 'idle';
    let holdNonActive = false;

    if (snap.state === MATCH_STATES.RALLY) {
      if (snap.rallyTouchTeam === 'player') {
        const isIncomingFastServe =
          snap.touchCount === 0 &&
          snap.isServeBallInFlight &&
          snap.trajectory?.shotType !== 'FEINT_SERVE';

        if (isIncomingFastServe) {
          teamPhase = 'incoming';
          holdNonActive = true; // 速球サーブ飛来中はレシーブが上がるまで非操作キャラを動かさない
        } else {
          teamPhase =
            snap.touchCount === 0 ? 'incoming' : snap.touchCount === 1 ? 'to_feeder' : 'to_killer';
        }
      } else {
        teamPhase = 'attack_flight';
      }
    }

    // ▼ ここから追加（playerTeam.update のすぐ上）
    const isPlayerServeReceivePhase =
      ((snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) &&
        snap.servingTeam === 'opponent') ||
      (snap.state === MATCH_STATES.RALLY &&
        snap.isServeBallInFlight &&
        snap.rallyTouchTeam === 'player' &&
        snap.touchCount === 0);

    if (isPlayerServeReceivePhase) {
      if (playerTeam.activeRole === 'killer' && moveVec.magnitude > 0.08) {
        localState.killerServeCrouchBroken = true;
      }
    } else {
      localState.killerServeCrouchBroken = false;
    }

    const playerKiller = playerTeam.getAthlete('killer');
    if (playerKiller) {
      playerKiller.serveReceiveCrouch =
        isPlayerServeReceivePhase && !localState.killerServeCrouchBroken;
    }

    playerTeam.update(simDt, moveVec, {
      phase: teamPhase,
      holdNonActive, // ← 追加
      touchCount: snap.rallyTouchTeam === 'player' ? snap.touchCount : 0,
      ballPos: activeBallPos,
      ballTarget: snap.trajectory ? snap.trajectory.target : null,
      tossTarget: snap.tossTarget,
      serveFormation: isServePhase ? matchEngine.getServeFormation('player') : null,
    });

    // 5. 相手3人チーム本格CPU思考AI更新

    // ▼ ここから追加（cpuBrain.update のすぐ上）
    const isOppServeReceivePhase =
      ((snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) &&
        snap.servingTeam === 'player') ||
      (snap.state === MATCH_STATES.RALLY &&
        snap.isServeBallInFlight &&
        snap.rallyTouchTeam === 'opponent' &&
        snap.touchCount === 0);

    if (isOppServeReceivePhase) {
      if (
        snap.state === MATCH_STATES.RALLY &&
        Math.hypot(opponentTeam.killer.velocity.x, opponentTeam.killer.velocity.z) > 0.25
      ) {
        localState.oppKillerServeCrouchBroken = true;
      }
    } else {
      localState.oppKillerServeCrouchBroken = false;
    }

    opponentTeam.killer.serveReceiveCrouch =
      isOppServeReceivePhase && !localState.oppKillerServeCrouchBroken;
    // ▲ ここまで追加
    cpuBrain.update(simDt, snap, actorsSnapshot);
    if (snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) {
      const thrower =
        snap.servingTeam === 'player' ? playerTeam.getAthlete('killer') : opponentTeam.killer;
      const tekong =
        snap.servingTeam === 'player' ? playerTeam.getAthlete('tekong') : opponentTeam.tekong;

      if (thrower && tekong) {
        thrower.yaw = Math.atan2(
          tekong.position.x - thrower.position.x,
          tekong.position.z - thrower.position.z
        );
        thrower._syncTransform();
      }
    }

    // 6. 動的TPSカメラ追従
    const activeAthlete = playerTeam.getActiveAthlete();
    tpsCamera.update(activeAthlete.position, simDt, activeAthlete.velocity);
    updateExclamationBubble(simDt);
  }

  sceneManager.render();
}

animate();

// ===== デバッグ用：全コート即切替バー（本番時は false に変更） =====
const DEBUG_COURT_SWITCHER = false;

if (DEBUG_COURT_SWITCHER) {
  const debugStages = [
    { id: 'stage_1_local', label: '1.地方' },
    { id: 'stage_2_japan', label: '2.日本' },
    { id: 'stage_3_indonesia', label: '3.インドネシア' },
    { id: 'stage_4_korea', label: '4.韓国' },
    { id: 'stage_5_malaysia', label: '5.マレーシア' },
    { id: 'stage_6_thailand', label: '6.タイ' },
    { id: 'stage_7_alien', label: '7.宇宙' },
  ];

  const bar = document.createElement('div');
  Object.assign(bar.style, {
    position: 'fixed',
    right: '12px',
    bottom: '12px',
    zIndex: '99999',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
    padding: '6px',
    background: 'rgba(15, 23, 42, 0.85)',
    border: '1px solid rgba(250, 204, 21, 0.5)',
    borderRadius: '8px',
    fontFamily: 'sans-serif',
  });

  for (const st of debugStages) {
    const btn = document.createElement('button');
    btn.textContent = st.label;
    Object.assign(btn.style, {
      padding: '4px 8px',
      fontSize: '12px',
      color: '#f8fafc',
      background: '#1e293b',
      border: '1px solid #475569',
      borderRadius: '4px',
      cursor: 'pointer',
    });
    btn.addEventListener('click', () => {
      courtBuilder.setStage(st.id);
    });
    // 既存デバッグバーのボタン内：
    btn.addEventListener('click', () => {
      courtBuilder.setStage(st.id);
      bgmManager.play(st.id);
    });
    bar.appendChild(btn);
  }

  // 観客の歓声テストボタン
  const cheerBtn = document.createElement('button');
  cheerBtn.textContent = '歓声テスト';
  Object.assign(cheerBtn.style, {
    padding: '4px 8px',
    fontSize: '12px',
    color: '#0f172a',
    background: '#facc15',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  });
  cheerBtn.addEventListener('click', () => {
    courtBuilder.triggerCrowdCheer(1.4);
  });
  bar.appendChild(cheerBtn);

  document.body.appendChild(bar);
}
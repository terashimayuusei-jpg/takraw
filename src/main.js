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
import { P2PClient } from './core/P2PClient.js';
import { SignatureVfx } from './render/SignatureVfx.js';
import { BgmManager } from './audio/BgmManager.js';
import { MinigameProps } from './minigame/MinigameProps.js';
import { MinigameEngine } from './minigame/MinigameEngine.js';

// スマホ横持ち時の長押しメニュー・ピンチズームを抑止
window.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

const container = document.getElementById('app');

// モーション尺の全体倍率（0.5倍速にしたい場合は 2.0、標準は 1.0）
const ANIM_DURATION_SCALE = 1.0;

// オンライン対戦・通信設定定数
const GAME_API_BASE_URL = 'https://atwuyxoisoctbyvwmpua.supabase.co/functions/v1/game-api';
const ONLINE_DEFAULT_STAGE_ID = 'stage_2_japan';
const ACTORS_SYNC_INTERVAL = 1 / 20;      // 20Hz（state チャネル）
const GUEST_MOVE_SEND_INTERVAL = 1 / 20;  // 20Hz（変化時は最大 30Hz で即時送信）
const GUEST_MOVE_FAST_INTERVAL = 1 / 30;
const CLOCK_SYNC_ATTEMPTS = 4;
const CLOCK_SYNC_INTERVAL_MS = 160;
const MAX_LATENCY_COMPENSATION_SEC = 0.26;
// MatchEngine の ATTACK.aimZ が「奥(+1) / 手前(-1)」相対値のため通常 false。
// ワールドZ符号として扱う実装に変えた場合のみ true に変更する。
const GUEST_FLIP_ATTACK_AIM_Z = false;

// フラット統一ルール時の役割別ステータス
const FLAT_RULE_STATS = Object.freeze({
  tekong: Object.freeze({ POW: 70, JMP: 66, SPD: 68, FLX: 72 }),
  feeder: Object.freeze({ POW: 62, JMP: 64, SPD: 72, FLX: 78 }),
  killer: Object.freeze({ POW: 78, JMP: 80, SPD: 70, FLX: 68 }),
});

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
});

bgmManager.play('menu');

// 2. 自陣3人チーム（tekong, feeder, killer）を構築
const playerTeam = new TeamController(sceneManager.scene, 'player');
tpsCamera.snapTo(playerTeam.getActiveAthlete().position);

// 3. 相手3人チーム（tekong, feeder, killer）を構築し、オンライン用に TeamController でもラップ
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

const opponentTeamController = new TeamController(sceneManager.scene, 'opponent', {
  athletes: opponentTeam,
  showMarker: false,
});

// 4. 演出・リーチ定数およびローカル視覚・進行状態
const REACH = Object.freeze({
  RECEIVE: 1.00,
  SERVE_RECEIVE_TAP: 1.55,
  TOSS: 1.0,
  ATTACK: 1.75,
});

// サーブレシーブ（ボール位置タップ）の肌感調整用定数
const SERVE_TAP_CFG = Object.freeze({
  HIT_RADIUS_RATIO: 0.20,
  PERFECT_RADIUS_RATIO: 0.095,
  MIN_HIT_RADIUS_PX: 76,
  MIN_PERFECT_RADIUS_PX: 36,
  IMMEDIATE_WINDOW: 0.34,
  MIN_BALL_Z: 0.15,
  AUTO_CHASE_SPEED: 0.92,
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
  const screen = projectWorldToScreen(
    a.position.x,
    Math.max(a.position.y || 0, jumpY) + 2.05,
    a.position.z
  );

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

// 手動レシーブのタイミング許容幅（秒）
const RECEIVE_TIMING = Object.freeze({
  ATTACK_IMMEDIATE: 0.28,
  ATTACK_QUEUE: 0.44,
  ATTACK_QUEUE_TTL: 0.2,
  SERVE_IMMEDIATE: 0.28,
  SERVE_QUEUE: 0.44,
  SERVE_QUEUE_TTL: 0.2,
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
  lastAimInput: { x: 0, z: 0, holdTimer: 0 },
  attackRecoveryTimer: 0,
  attackRecoveryRole: null,
  killerServeCrouchBroken: false,
  oppKillerServeCrouchBroken: false,
  playerEffects: { tekong: null, feeder: null, killer: null },
  opponentEffects: { tekong: null, feeder: null, killer: null },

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

/* ==========================================================================
 * オンライン対戦状態・Guest ローカル補間シミュレーション状態
 * ========================================================================== */

const onlineState = {
  active: false,         // 現在オンライン試合中か
  role: null,            // 'host' | 'guest' | null
  roomCode: null,
  ruleMode: 'training',  // 'training' | 'flat'
  stageId: ONLINE_DEFAULT_STAGE_ID,
  localProfile: null,
  peerProfile: null,
  peerHelloReceived: false,
  matchCount: 0,
  rallyId: 0,
  flightId: 0,

  // クロックオフセット（Guest: estimatedHostNow = Date.now() + clockOffsetMs）
  clockOffsetMs: 0,
  bestClockRttMs: Infinity,
  clockSynced: false,
  _clockTimerIds: [],
  _startDelayTimer: null,

  // 20Hz 送信タイマー
  actorsSyncAccum: 0,
  guestMoveSendAccum: 0,
  lastSentGuestMove: { x: 0, z: 0, magnitude: 0, activeRole: 'tekong', crouchBroken: false },

  // Host 側が受け取った Guest の最新入力・トス予約
  remoteMoveVec: { x: 0, z: 0, magnitude: 0 },
  remoteCrouchBroken: false,
  pendingGuestToss: null, // { rallyId, tossData, role, timer }

  // Guest 側が受け取った最新 actors_sync
  latestActorsSync: null,
  snapActorsNextFrame: false,

  // 再戦合意管理
  rematchRequestedByLocal: false,
  rematchRequestedByPeer: false,
  listeners: new Set(),
};

function createEmptyGuestSim() {
  return {
    state: MATCH_STATES.SERVE_WAIT,
    servingTeam: 'player',
    rallyTouchTeam: 'player',
    touchCount: 0,
    isServeBallInFlight: false,
    scores: { player: 0, opponent: 0 },
    sets: { player: 0, opponent: 0 },
    setNumber: 1,
    matchWinner: null,
    tossTarget: null,
    formation: null,
    pendingJump: null,       // { team, role, elapsed, duration }
    pendingAttack: null,     // { team, role, attackType }
    optimisticJumpTimer: 0,  // Guest のジャンプ→即アタック連打を弾かないための猶予
    rallyId: 0,
    flightId: 0,
    trajectory: null,
    ballFlight: null,        // { flightId, origin, velocity, gravity, flightTime, elapsed, ball }
    ball: null,
    lastSnapshot: null,
  };
}

let guestSim = createEmptyGuestSim();

function isOnlineMatch() {
  return localState.appMode === 'match' && onlineState.active;
}

function isOnlineHost() {
  return isOnlineMatch() && onlineState.role === 'host';
}

function isOnlineGuest() {
  return isOnlineMatch() && onlineState.role === 'guest';
}

function getLocalTeamSide() {
  return isOnlineGuest() ? 'opponent' : 'player';
}

function getRemoteTeamSide() {
  return isOnlineGuest() ? 'player' : 'opponent';
}

function getLocalTeamSign() {
  return isOnlineGuest() ? -1 : 1;
}

function getLocalTeamController() {
  return isOnlineGuest() ? opponentTeamController : playerTeam;
}

function getRemoteTeamController() {
  return isOnlineGuest() ? playerTeam : opponentTeamController;
}

function getAthleteByTeamRole(team, role) {
  return team === 'player' ? playerTeam.getAthlete(role) : opponentTeam[role];
}

function getTeamEffects(team) {
  return team === 'player' ? localState.playerEffects : localState.opponentEffects;
}

function getPeerDisplayName() {
  return onlineState.peerProfile?.playerName || (onlineState.role === 'host' ? 'GUEST' : 'HOST');
}

function getCurrentMatchSnapshot() {
  return isOnlineGuest() ? buildGuestSnapshot() : matchEngine.getSnapshot();
}

/**
 * LandscapeHUD.js を無変更のまま Guest 側表示のみ player <-> opponent 入替する
 */
function flipTeamId(team) {
  if (team === 'player') return 'opponent';
  if (team === 'opponent') return 'player';
  return team;
}

function adaptSnapshotForLocalHud(snap) {
  if (!snap || !isOnlineGuest()) return snap;
  return {
    ...snap,
    scores: snap.scores
      ? { player: snap.scores.opponent ?? 0, opponent: snap.scores.player ?? 0 }
      : snap.scores,
    sets: snap.sets
      ? { player: snap.sets.opponent ?? 0, opponent: snap.sets.player ?? 0 }
      : snap.sets,
    servingTeam: flipTeamId(snap.servingTeam),
    rallyTouchTeam: flipTeamId(snap.rallyTouchTeam),
    matchWinner: flipTeamId(snap.matchWinner),
    winner: flipTeamId(snap.winner),
    pointWinner: flipTeamId(snap.pointWinner),
  };
}

function updateHudScoreboard(snap) {
  if (!snap) return;
  hud.updateScoreboard(adaptSnapshotForLocalHud(snap));
}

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
 * 編成データ（外見・カスタムユニフォーム・固有エフェクト・ステータス）をシリアライズ可能に抽出
 */
function serializeLineupCharacters(lineupCharacters) {
  const out = {};
  if (!lineupCharacters) return out;
  for (const role of ['tekong', 'feeder', 'killer']) {
    const data = lineupCharacters[role];
    if (!data) continue;
    out[role] = {
      id: data.id || role,
      name: data.name || role.toUpperCase(),
      stats: data.stats ? { ...data.stats } : null,
      appearance: data.appearance ? { ...data.appearance } : null,
      signatureEffect: data.signatureEffect ? { ...data.signatureEffect } : null,
    };
  }
  return out;
}

/**
 * 指定陣営（'player' | 'opponent'）へ編成データを反映（フラット統一ルールにも対応）
 */
function applyLineupToTeam(teamSide, lineupCharacters, { ruleMode = 'training' } = {}) {
  if (!lineupCharacters) return;
  const targetEffects = teamSide === 'player' ? localState.playerEffects : localState.opponentEffects;

  for (const role of ['tekong', 'feeder', 'killer']) {
    const data = lineupCharacters[role];
    const athlete = getAthleteByTeamRole(teamSide, role);
    targetEffects[role] = data?.signatureEffect ? { ...data.signatureEffect } : null;

    if (data && athlete) {
      const stats =
        ruleMode === 'flat'
          ? { ...FLAT_RULE_STATS[role] }
          : data.stats
            ? { ...data.stats }
            : athlete.stats;

      athlete.applyCharacterData({
        id: data.id,
        name: data.name,
        stats,
        appearance: data.appearance || (teamSide === 'opponent' ? defaultOpponentAppearance : undefined),
        signatureEffect: data.signatureEffect || null,
      });
    }
  }
}

/**
 * 編成データ（強化後ステータス＆外見）を自陣3選手へ反映（既存互換）
 */
function applyPlayerLineupToCourt(lineupCharacters) {
  applyLineupToTeam('player', lineupCharacters, { ruleMode: 'training' });
}

/**
 * 選択ステージの相手ユニフォーム・3選手ステータス・AIプロファイル・コート＆BGMを適用
 */
function applyStageToOpponent(stage, { playStageBgm = false } = {}) {
  if (!stage) return;
  localState.activeStage = stage;
  localState.opponentEffects = { tekong: null, feeder: null, killer: null };

  const isEndless = Boolean(stage.isSurvival);
  const wins = isEndless
    ? (stage.survivalWins ?? stage.winStreak ?? stage.wins ?? localState.endlessWins)
    : 0;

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
      signatureEffect: null,
    });
  }

  if (cpuBrain && stage.aiProfile) {
    cpuBrain.setProfile(stage.aiProfile);
  }
}

function resetLocalMatchTransientState() {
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
  localState.lastAimInput = { x: 0, z: 0, holdTimer: 0 };
  clearMiniOverlays();
  signatureVfx.clearAllFlightEffects();
  ballRenderer.clearTrail();
  ballRenderer.hideLandingRing();
}

/**
 * メニューからのオフライン試合開始処理（ツアー / エンドレス）
 */
function startTourMatch({ stage, lineupCharacters }) {
  soundFX.unlock();

  // オフライン戦へ切り替えるためオンライン状態は無効化
  onlineState.active = false;
  matchEngine.setNetworkRole('local'); // ★追加
  onlineState.pendingGuestToss = null;
  tpsCamera.setSide('player');
  playerTeam.setMarkerVisible(true);
  opponentTeamController.setMarkerVisible(false);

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
  resetLocalMatchTransientState();

  hud.hideMatchResult();
  const rules = stage.isSurvival
    ? { pointsToWin: stage.pointsToWin ?? 7, setsToWin: stage.setsToWin ?? 1 }
    : null;

  matchEngine.dispatchAction(
    { type: 'START_MATCH', initialServingTeam: 'player', rules },
    buildActorsSnapshot()
  );
  tpsCamera.snapTo(playerTeam.getActiveAthlete().position);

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
    if (onlineState.role && p2pClient.isConnected) {
      onlineController.requestRematch();
      return;
    }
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
  onlineState.active = false;
  matchEngine.setNetworkRole('local'); // ★追加
  tpsCamera.setSide('player');
  playerTeam.setMarkerVisible(true);
  opponentTeamController.setMarkerVisible(false);

  applyPlayerLineupToCourt(lineupCharacters);
  courtBuilder.setEndlessProgress(0, false);
  courtBuilder.setStage('minigame_gym');

  resetLocalMatchTransientState();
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
 * 7.5 P2P オンライン通信・時刻同期・イベント配送・Guest 補間シミュレーション
 * ========================================================================== */

const p2pClient = new P2PClient({
  apiBaseUrl: GAME_API_BASE_URL,
  getAuthToken: () => menuFlow?.getAuthToken?.() || null,
});

function clearClockSyncTimers() {
  for (const id of onlineState._clockTimerIds) {
    clearTimeout(id);
  }
  onlineState._clockTimerIds.length = 0;
  if (onlineState._startDelayTimer) {
    clearTimeout(onlineState._startDelayTimer);
    onlineState._startDelayTimer = null;
  }
}

function getEstimatedHostNow() {
  return Date.now() + onlineState.clockOffsetMs;
}

function computeEventLatencySec(hostSentAt) {
  if (!Number.isFinite(hostSentAt)) return 0;
  let deltaMs = 0;
  if (onlineState.clockSynced) {
    deltaMs = getEstimatedHostNow() - hostSentAt;
  } else if (typeof p2pClient.rttMs === 'number') {
    deltaMs = p2pClient.rttMs * 0.5;
  }
  return THREE.MathUtils.clamp(deltaMs / 1000, 0, MAX_LATENCY_COMPENSATION_SEC);
}

function startClockSyncProbe() {
  clearClockSyncTimers();
  onlineState.clockOffsetMs = 0;
  onlineState.bestClockRttMs = Infinity;
  onlineState.clockSynced = false;

  if (p2pClient.role !== 'guest') return;

  for (let i = 0; i < CLOCK_SYNC_ATTEMPTS; i++) {
    const id = setTimeout(() => {
      if (!p2pClient.isConnected || p2pClient.role !== 'guest') return;
      p2pClient.sendReliable('clock_ping', { t0: Date.now(), seq: i + 1 });
    }, i * CLOCK_SYNC_INTERVAL_MS);
    onlineState._clockTimerIds.push(id);
  }
}

function getOnlineUiState() {
  return {
    status: p2pClient.status,
    role: p2pClient.role || onlineState.role,
    roomCode: p2pClient.roomCode || onlineState.roomCode,
    ruleMode: onlineState.ruleMode,
    rttMs: p2pClient.rttMs,
    connected: p2pClient.isConnected,
    inMatch: isOnlineMatch(),
    peerProfile: onlineState.peerProfile,
    peerName: onlineState.peerProfile?.playerName || null,
    rematchRequestedByLocal: onlineState.rematchRequestedByLocal,
    rematchRequestedByPeer: onlineState.rematchRequestedByPeer,
  };
}

function notifyOnlineStateChange(extra = {}) {
  const state = { ...getOnlineUiState(), ...extra };
  for (const listener of onlineState.listeners) {
    try {
      listener(state);
    } catch (err) {
      console.error('[Online] listener error:', err);
    }
  }
  if (typeof menuFlow?.onOnlineStateChanged === 'function') {
    try {
      menuFlow.onOnlineStateChanged(state);
    } catch (err) {
      console.error('[Online] menuFlow.onOnlineStateChanged error:', err);
    }
  }
}

function buildLocalOnlineProfile(overrides = {}) {
  const menuProfile =
    typeof menuFlow?.getPlayerProfileForOnline === 'function'
      ? menuFlow.getPlayerProfileForOnline()
      : null;
  const lineupChars =
    overrides.lineupCharacters ||
    menuProfile?.lineupCharacters ||
    menuFlow?.getActiveLineupCharacters?.() ||
    null;

  return {
    playerName: String(
      overrides.playerName || menuProfile?.playerName || (onlineState.role === 'host' ? 'HOST' : 'GUEST')
    )
      .trim()
      .slice(0, 16),
    equippedTitleId: overrides.equippedTitleId ?? menuProfile?.equippedTitleId ?? null,
    stageId: overrides.stageId || onlineState.stageId || ONLINE_DEFAULT_STAGE_ID,
    lineup: serializeLineupCharacters(lineupChars),
  };
}

/**
 * オンライン試合の開始準備（Host / Guest 共通）
 */
function enterOnlineMatchArena({
  role,
  ruleMode,
  stageId,
  hostProfile,
  guestProfile,
  initialServingTeam,
}) {
  soundFX.unlock();
  if (minigameEngine.active) minigameEngine.stop();

  onlineState.active = true;
  onlineState.role = role;
  matchEngine.setNetworkRole(role); // ★追加（'host' または 'guest'）
  onlineState.ruleMode = ruleMode === 'flat' ? 'flat' : 'training';
  onlineState.stageId = stageId || ONLINE_DEFAULT_STAGE_ID;
  onlineState.rematchRequestedByLocal = false;
  onlineState.rematchRequestedByPeer = false;
  onlineState.remoteMoveVec = { x: 0, z: 0, magnitude: 0 };
  onlineState.remoteCrouchBroken = false;
  onlineState.pendingGuestToss = null;
  onlineState.actorsSyncAccum = 0;
  onlineState.guestMoveSendAccum = 0;
  onlineState.latestActorsSync = null;
  onlineState.snapActorsNextFrame = true;
  onlineState.rallyId = 0;
  onlineState.flightId = 0;

  guestSim = createEmptyGuestSim();
  localState.activeStage = null;
  localState.endlessWins = 0;

  // コート・BGM 適用
  courtBuilder.setEndlessProgress(0, false);
  courtBuilder.setStage(onlineState.stageId);
  bgmManager.setEndlessWins(0);
  bgmManager.play(onlineState.stageId);

  // 両チームの編成・外見・カスタムユニフォーム・固有エフェクト・ルール適用
  applyLineupToTeam('player', hostProfile?.lineup, { ruleMode: onlineState.ruleMode });
  applyLineupToTeam('opponent', guestProfile?.lineup, { ruleMode: onlineState.ruleMode });

  // 視点・足元マーカーを陣営に合わせて切替
  const localSide = role === 'guest' ? 'opponent' : 'player';
  tpsCamera.setSide(localSide);
  playerTeam.setMarkerVisible(localSide === 'player');
  opponentTeamController.setMarkerVisible(localSide === 'opponent');

  localState.appMode = 'match';
  resetLocalMatchTransientState();
  hud.hideMatchResult();

  if (typeof menuFlow?.hideAllMenusForOnlineMatch === 'function') {
    menuFlow.hideAllMenusForOnlineMatch();
  }

  // Host 側のみ MatchEngine を起動し、イベント経由で Guest へ同期
  if (role === 'host') {
    const startActionType = onlineState.matchCount > 0 ? 'REMATCH' : 'START_MATCH';
    onlineState.matchCount += 1;
    matchEngine.dispatchAction(
      { type: startActionType, initialServingTeam: initialServingTeam || 'player' },
      buildActorsSnapshot()
    );
  } else {
    onlineState.matchCount += 1;
  }

  tpsCamera.snapTo(getLocalTeamController().getActiveAthlete().position);

  const ruleText = onlineState.ruleMode === 'flat' ? 'FLAT RULES' : 'TRAINING RULES';
  hud.showCallout(
    `ONLINE VS ${getPeerDisplayName()}`,
    `${ruleText}  /  ${role === 'host' ? 'HOST (+Z)' : 'GUEST (-Z)'}`,
    '#38bdf8',
    1700
  );
  notifyOnlineStateChange();
}

/**
 * Host 側：相手 hello 受信後にオンライン試合開始を宣言＆実行
 */
function startOnlineMatchAsHost(initialServingTeam = 'player') {
  if (!p2pClient.isConnected || p2pClient.role !== 'host') return;
  if (!onlineState.peerHelloReceived) return;

  const hostProfile = onlineState.localProfile || buildLocalOnlineProfile();
  const guestProfile = onlineState.peerProfile || {};
  const initPayload = {
    ruleMode: onlineState.ruleMode,
    stageId: onlineState.stageId || ONLINE_DEFAULT_STAGE_ID,
    hostProfile,
    guestProfile,
    initialServingTeam,
    hostSentAt: Date.now(),
  };

  p2pClient.sendReliable('online_match_init', initPayload);
  enterOnlineMatchArena({
    role: 'host',
    ...initPayload,
  });
}

/**
 * オンライン試合中に切断・退室されたときの安全クリーンアップ
 */
function handleOnlineDisconnected(reason) {
  clearClockSyncTimers();
  const wasInMatch = isOnlineMatch();

  onlineState.active = false;
  matchEngine.setNetworkRole('local'); // ★追加
  onlineState.role = null;
  onlineState.roomCode = null;
  onlineState.peerProfile = null;
  onlineState.peerHelloReceived = false;
  onlineState.pendingGuestToss = null;
  onlineState.latestActorsSync = null;
  onlineState.rematchRequestedByLocal = false;
  onlineState.rematchRequestedByPeer = false;

  // オフライン標準視点へ復帰
  tpsCamera.setSide('player');
  playerTeam.setMarkerVisible(true);
  opponentTeamController.setMarkerVisible(false);

  if (wasInMatch) {
    localState.appMode = 'menu';
    resetLocalMatchTransientState();
    inputAdapter.setGestureMode('idle');
    hud.setMode('idle');
    hud.hideMatchResult();
    hud.showCallout('DISCONNECTED', reason || '対戦相手との接続が切れました。', '#f87171', 2600);
  }

  if (typeof menuFlow?.onOnlineDisconnected === 'function') {
    menuFlow.onOnlineDisconnected(reason || '接続が切断されました。', { wasInMatch });
  }
  notifyOnlineStateChange({ disconnectReason: reason });
}

/**
 * Guest 側：弾道データのローカルシミュレーション（時刻オフセット先読み対応）
 */
function startGuestBallFlight(ev, latencySec) {
  const traj = ev?.trajectory;
  if (!traj) return;

  const originSrc =
    ev.origin ||
    ev.position ||
    traj.origin ||
    traj.start ||
    ev.snapshot?.ball || { x: 0, y: 1.4, z: 0 };

  const velSrc = traj.velocity || ev.snapshot?.ball || { vx: 0, vy: 0, vz: 0 };
  const flightTime = Math.max(0.05, Number(traj.flightTime) || 0.8);
  const gravity = Number.isFinite(traj.gravity) ? traj.gravity : PHYSICS.GRAVITY;

  const origin = {
    x: Number(originSrc.x) || 0,
    y: Number(originSrc.y) || 0,
    z: Number(originSrc.z) || 0,
  };
  const velocity = {
    vx: Number(velSrc.vx) || 0,
    vy: Number(velSrc.vy) || 0,
    vz: Number(velSrc.vz) || 0,
  };

  const initialElapsed = THREE.MathUtils.clamp(latencySec, 0, Math.max(0, flightTime - 0.015));

  guestSim.trajectory = traj;
  guestSim.flightId = ev.flightId ?? guestSim.flightId + 1;
  guestSim.ballFlight = {
    flightId: guestSim.flightId,
    origin,
    velocity,
    gravity,
    flightTime,
    elapsed: initialElapsed,
    correctionOffset: { x: 0, y: 0, z: 0 },
  };
  guestSim.ball = evaluateGuestBallFlight(guestSim.ballFlight);
}

function evaluateGuestBallFlight(flight) {
  if (!flight) return null;
  const t = Math.min(flight.elapsed, flight.flightTime);
  const g = flight.gravity;
  const x = flight.origin.x + flight.velocity.vx * t + flight.correctionOffset.x;
  const y = Math.max(
    PHYSICS.BALL_RADIUS,
    flight.origin.y + flight.velocity.vy * t - 0.5 * g * t * t + flight.correctionOffset.y
  );
  const z = flight.origin.z + flight.velocity.vz * t + flight.correctionOffset.z;
  const vy = flight.velocity.vy - g * t;
  const remainingTime = Math.max(0, flight.flightTime - flight.elapsed);

  return {
    x,
    y,
    z,
    vx: flight.velocity.vx,
    vy,
    vz: flight.velocity.vz,
    remainingTime,
    landed: flight.elapsed >= flight.flightTime,
  };
}

function applyGuestBallSync(ballSync) {
  if (!ballSync || !guestSim.ballFlight) return;
  if (ballSync.flightId !== guestSim.ballFlight.flightId) return;

  const pred = evaluateGuestBallFlight(guestSim.ballFlight);
  if (!pred) return;

  // 経過時間のズレが極端な場合はソフトに同期
  if (Number.isFinite(ballSync.elapsed)) {
    const dtErr = ballSync.elapsed - guestSim.ballFlight.elapsed;
    if (Math.abs(dtErr) > 0.035 && Math.abs(dtErr) < 0.35) {
      guestSim.ballFlight.elapsed += dtErr * 0.4;
    }
  }

  // 特殊軌道（カーブ・補正重力等）による位置差を滑らかに吸収
  const ex = (ballSync.x ?? pred.x) - (pred.x - guestSim.ballFlight.correctionOffset.x);
  const ey = (ballSync.y ?? pred.y) - (pred.y - guestSim.ballFlight.correctionOffset.y);
  const ez = (ballSync.z ?? pred.z) - (pred.z - guestSim.ballFlight.correctionOffset.z);

  if (Math.hypot(ex, ey, ez) > 0.04) {
    guestSim.ballFlight.correctionOffset.x = THREE.MathUtils.lerp(
      guestSim.ballFlight.correctionOffset.x,
      ex,
      0.55
    );
    guestSim.ballFlight.correctionOffset.y = THREE.MathUtils.lerp(
      guestSim.ballFlight.correctionOffset.y,
      ey,
      0.55
    );
    guestSim.ballFlight.correctionOffset.z = THREE.MathUtils.lerp(
      guestSim.ballFlight.correctionOffset.z,
      ez,
      0.55
    );
  }
}

function stepGuestSimulation(dt) {
  if (guestSim.optimisticJumpTimer > 0) {
    guestSim.optimisticJumpTimer = Math.max(0, guestSim.optimisticJumpTimer - dt);
  }

  if (guestSim.pendingJump) {
    guestSim.pendingJump.elapsed += dt;
    if (guestSim.pendingJump.elapsed >= guestSim.pendingJump.duration) {
      guestSim.pendingJump = null;
    }
  }

  if (
    guestSim.ballFlight &&
    (guestSim.state === MATCH_STATES.RALLY || guestSim.state === MATCH_STATES.SERVE_TOSS)
  ) {
    guestSim.ballFlight.elapsed += dt;
    // 補正オフセットをわずかに減衰させつつ現在座標算出
    guestSim.ball = evaluateGuestBallFlight(guestSim.ballFlight);
  }
}

function buildGuestSnapshot() {
  const base = guestSim.lastSnapshot || {};
  return {
    ...base,
    state: guestSim.state,
    servingTeam: guestSim.servingTeam,
    rallyTouchTeam: guestSim.rallyTouchTeam,
    touchCount: guestSim.touchCount,
    isServeBallInFlight: guestSim.isServeBallInFlight,
    scores: { ...guestSim.scores },
    sets: { ...guestSim.sets },
    setNumber: guestSim.setNumber,
    matchWinner: guestSim.matchWinner,
    tossTarget: guestSim.tossTarget,
    pendingJump: guestSim.pendingJump,
    pendingAttack: guestSim.pendingAttack,
    trajectory: guestSim.trajectory,
    ball: guestSim.ball,
  };
}

function syncGuestStateFromMatchEvent(ev, latencySec) {
  if (typeof ev.rallyId === 'number') {
    guestSim.rallyId = ev.rallyId;
  }

  if (ev.snapshot) {
    guestSim.lastSnapshot = ev.snapshot;
    if (ev.snapshot.state) guestSim.state = ev.snapshot.state;
    if (ev.snapshot.servingTeam) guestSim.servingTeam = ev.snapshot.servingTeam;
    if (ev.snapshot.rallyTouchTeam) guestSim.rallyTouchTeam = ev.snapshot.rallyTouchTeam;
    if (typeof ev.snapshot.touchCount === 'number') guestSim.touchCount = ev.snapshot.touchCount;
    if (typeof ev.snapshot.isServeBallInFlight === 'boolean') {
      guestSim.isServeBallInFlight = ev.snapshot.isServeBallInFlight;
    }
    if (ev.snapshot.scores) guestSim.scores = { ...ev.snapshot.scores };
    if (ev.snapshot.sets) guestSim.sets = { ...ev.snapshot.sets };
    if (typeof ev.snapshot.setNumber === 'number') guestSim.setNumber = ev.snapshot.setNumber;
    if (ev.snapshot.matchWinner !== undefined) guestSim.matchWinner = ev.snapshot.matchWinner;
    if (ev.snapshot.tossTarget !== undefined) guestSim.tossTarget = ev.snapshot.tossTarget;
  }

  switch (ev.type) {
    case 'SERVE_WAIT_ENTERED':
      guestSim.state = MATCH_STATES.SERVE_WAIT;
      guestSim.servingTeam = ev.servingTeam;
      guestSim.formation = ev.formation || null;
      guestSim.ballFlight = null;
      guestSim.ball = null;
      guestSim.trajectory = null;
      guestSim.pendingJump = null;
      guestSim.pendingAttack = null;
      guestSim.optimisticJumpTimer = 0;
      onlineState.snapActorsNextFrame = true;
      break;

    case 'SERVE_TOSS_LAUNCHED':
      guestSim.state = MATCH_STATES.SERVE_TOSS;
      startGuestBallFlight(ev, latencySec);
      break;

    case 'SERVE_KICKED':
      guestSim.state = MATCH_STATES.RALLY;
      guestSim.isServeBallInFlight = true;
      startGuestBallFlight(ev, latencySec);
      break;

    case 'BALL_RECEIVED':
      guestSim.state = MATCH_STATES.RALLY;
      guestSim.isServeBallInFlight = false;
      startGuestBallFlight(ev, latencySec);
      break;

    case 'BALL_TOSSED':
      guestSim.state = MATCH_STATES.RALLY;
      guestSim.isServeBallInFlight = false;
      guestSim.tossTarget = ev.attackSpot || ev.trajectory?.target || guestSim.tossTarget;
      startGuestBallFlight(ev, latencySec);
      break;

    case 'ATTACK_JUMPED':
      guestSim.optimisticJumpTimer = 0;
      guestSim.pendingJump = {
        team: ev.team,
        role: ev.role || 'killer',
        elapsed: Math.min(latencySec, (ev.duration || 0.6) * 0.5),
        duration: ev.duration || 0.6,
      };
      break;

    case 'ATTACK_JUMP_ENDED':
      guestSim.pendingJump = null;
      break;

    case 'ATTACK_STARTED':
      guestSim.pendingJump = null;
      guestSim.pendingAttack = {
        team: ev.team,
        role: ev.role || 'killer',
        attackType: ev.attackType,
      };
      break;

    case 'ATTACK_WHIFFED':
      guestSim.pendingJump = null;
      guestSim.pendingAttack = null;
      break;

    case 'ATTACK_LAUNCHED':
      guestSim.pendingJump = null;
      guestSim.pendingAttack = null;
      guestSim.isServeBallInFlight = false;
      startGuestBallFlight(ev, latencySec);
      break;

    case 'NET_HIT':
      if (ev.netType === 'net_cord' && ev.trajectory) {
        startGuestBallFlight(ev, latencySec);
      }
      break;

    case 'BLOCK_COLLISION':
      guestSim.pendingJump = null;
      guestSim.pendingAttack = null;
      if (ev.trajectory) {
        startGuestBallFlight(ev, latencySec);
      }
      break;

    case 'POINT_SCORED':
    case 'SET_ENDED':
    case 'MATCH_ENDED':
      guestSim.pendingJump = null;
      guestSim.pendingAttack = null;
      guestSim.optimisticJumpTimer = 0;
      guestSim.ballFlight = null;
      guestSim.ball = null;
      break;

    default:
      break;
  }
}

/**
 * Guest -> Host のアクション送信（rallyId & touchCount を付与して遅延破棄に対応）
 */
function sendGuestAction(actionPayload) {
  if (!isOnlineGuest() || !p2pClient.isConnected) return false;
  const activeAth = opponentTeamController.getActiveAthlete();
  const actorRole = actionPayload.role || activeAth?.role || 'tekong';
  const actor = opponentTeam[actorRole] || activeAth;

  return p2pClient.sendReliable('action', {
    ...actionPayload,
    rallyId: guestSim.rallyId,
    touchCount: guestSim.touchCount,
    clientSentAt: Date.now(),
    actorPos: actor
      ? {
          x: Number(actor.position.x.toFixed(3)),
          z: Number(actor.position.z.toFixed(3)),
        }
      : null,
  });
}

/**
 * Guest のスワイプトス入力の水平方向成分を180度反転（高さ・威力系パラメータは維持）
 */
function flipTossDataForGuest(tossData) {
  if (!tossData || typeof tossData !== 'object') return tossData;
  const flipped = { ...tossData };
  const horizontalFlipKeys = ['aimX', 'dx', 'dirX', 'x', 'offsetX', 'vx', 'targetX'];
  for (const key of horizontalFlipKeys) {
    if (typeof flipped[key] === 'number' && Number.isFinite(flipped[key])) {
      flipped[key] = -flipped[key];
    }
  }
  const depthFlipKeys = ['aimZ', 'dz', 'dirZ', 'z', 'offsetZ', 'vz', 'targetZ'];
  for (const key of depthFlipKeys) {
    if (typeof flipped[key] === 'number' && Number.isFinite(flipped[key])) {
      flipped[key] = -flipped[key];
    }
  }
  return flipped;
}

/**
 * Host 側：Guest から届いた action を検証・遅延破棄してから MatchEngine へ適用
 */
function handleRemoteGuestActionOnHost(payload) {
  if (!isOnlineHost() || !payload || typeof payload.type !== 'string') return;

  // 古いラリーの遅延入力を破棄
  if (typeof payload.rallyId === 'number' && payload.rallyId !== onlineState.rallyId) {
    return;
  }

  const snap = matchEngine.getSnapshot();

  // Guest ローカル位置を妥当範囲内だけ反映し、数フレーム分の位置ズレによる空振りを防ぐ
  if (payload.actorPos && payload.role && opponentTeam[payload.role]) {
    const ath = opponentTeam[payload.role];
    const dx = payload.actorPos.x - ath.position.x;
    const dz = payload.actorPos.z - ath.position.z;
    if (Number.isFinite(dx) && Number.isFinite(dz) && Math.hypot(dx, dz) <= 1.65) {
      const clampedX = THREE.MathUtils.clamp(payload.actorPos.x, -COURT.HALF_WIDTH - 0.8, COURT.HALF_WIDTH + 0.8);
      const clampedZ = THREE.MathUtils.clamp(payload.actorPos.z, -COURT.HALF_LENGTH - 0.8, -0.2);
      ath.setPosition(clampedX, clampedZ);
    }
  }

  const actorsSnapshot = buildActorsSnapshot();

  switch (payload.type) {
    case 'REQUEST_SERVE_TOSS':
      if (snap.state !== MATCH_STATES.SERVE_WAIT || snap.servingTeam !== 'opponent') return;
      matchEngine.dispatchAction({ type: 'REQUEST_SERVE_TOSS', team: 'opponent' }, actorsSnapshot);
      break;

    case 'SERVE_KICK':
      if (snap.state !== MATCH_STATES.SERVE_TOSS || snap.servingTeam !== 'opponent') return;
      matchEngine.dispatchAction(
        {
          type: 'SERVE_KICK',
          team: 'opponent',
          aimX: Number(payload.aimX) || 0,
          powerRatio: THREE.MathUtils.clamp(Number(payload.powerRatio) || 0.84, 0.25, 1.0),
          isFeint: Boolean(payload.isFeint),
          fromSwipe: Boolean(payload.fromSwipe),
        },
        actorsSnapshot
      );
      break;

    case 'RECEIVE': {
      if (
        snap.state !== MATCH_STATES.RALLY ||
        snap.rallyTouchTeam !== 'opponent' ||
        snap.touchCount !== 0
      ) {
        return;
      }
      if (typeof payload.touchCount === 'number' && payload.touchCount !== snap.touchCount) {
        return;
      }
      const role = opponentTeam[payload.role] ? payload.role : opponentTeamController.activeRole;
      const timingQuality = THREE.MathUtils.clamp(Number(payload.timingQuality) || 0.72, 0.45, 1.0);
      const timingGrade =
        payload.timingGrade === 'PERFECT' || payload.timingGrade === 'GOOD'
          ? payload.timingGrade
          : 'NORMAL';
      matchEngine.dispatchAction(
        {
          type: 'RECEIVE',
          team: 'opponent',
          role,
          timingQuality,
          timingGrade,
        },
        actorsSnapshot
      );
      break;
    }

    case 'TOSS': {
      if (
        snap.state !== MATCH_STATES.RALLY ||
        snap.rallyTouchTeam !== 'opponent' ||
        snap.touchCount !== 1
      ) {
        return;
      }
      if (typeof payload.touchCount === 'number' && payload.touchCount !== snap.touchCount) {
        return;
      }
      const feeder = opponentTeam.feeder;
      const sample = snap.ball;
      const dist = sample
        ? Math.hypot(feeder.position.x - sample.x, feeder.position.z - sample.z)
        : Infinity;
      const readyNow =
        sample &&
        ((sample.remainingTime <= 0.42 && sample.y <= 1.65) || (sample.vy < 0 && sample.y <= 1.1)) &&
        dist <= REACH.TOSS + 0.45;

      if (readyNow) {
        onlineState.pendingGuestToss = null;
        matchEngine.dispatchAction(
          { type: 'TOSS', team: 'opponent', role: 'feeder', tossData: payload.tossData },
          actorsSnapshot
        );
      } else {
        // ネットワーク先読みでわずかに早く届いた場合は Host 側で短時間保持して即消化
        onlineState.pendingGuestToss = {
          rallyId: onlineState.rallyId,
          role: 'feeder',
          tossData: payload.tossData,
          timer: 0.55,
        };
      }
      break;
    }

    case 'ATTACK_JUMP':
      if (
        snap.state !== MATCH_STATES.RALLY ||
        snap.rallyTouchTeam !== 'opponent' ||
        snap.touchCount !== 2 ||
        snap.pendingAttack ||
        snap.pendingJump
      ) {
        return;
      }
      matchEngine.dispatchAction(
        { type: 'ATTACK_JUMP', team: 'opponent', role: 'killer' },
        actorsSnapshot
      );
      break;

    case 'ATTACK':
      if (
        snap.state !== MATCH_STATES.RALLY ||
        snap.rallyTouchTeam !== 'opponent' ||
        snap.touchCount !== 2 ||
        snap.pendingAttack ||
        !snap.pendingJump ||
        snap.pendingJump.team !== 'opponent'
      ) {
        return;
      }
      matchEngine.dispatchAction(
        {
          type: 'ATTACK',
          team: 'opponent',
          role: 'killer',
          attackType: payload.attackType === 'rolling' ? 'rolling' : 'scissors',
          aimX: Number(payload.aimX) || 0,
          aimZ: Number(payload.aimZ) || 0,
          requireJump: true,
        },
        actorsSnapshot
      );
      break;

    case 'BLOCK_JUMP': {
      if (snap.state !== MATCH_STATES.RALLY) return;
      const role = opponentTeam[payload.role] ? payload.role : opponentTeamController.activeRole;
      const ath = opponentTeam[role];
      if (!ath || ath.isBlockBusy() || Math.abs(ath.position.z) >= PHYSICS.BLOCK_ZONE_Z + 0.25) {
        return;
      }
      matchEngine.dispatchAction(
        { type: 'BLOCK_JUMP', team: 'opponent', role },
        actorsSnapshot
      );
      break;
    }

    case 'SWITCH_ROLE': {
      const nextRole = payload.role === 'killer' ? 'killer' : 'tekong';
      opponentTeamController.setActiveRole(nextRole);
      matchEngine.dispatchAction(
        { type: 'SWITCH_ROLE', team: 'opponent', role: nextRole },
        actorsSnapshot
      );
      break;
    }

    default:
      break;
  }
}

/**
 * Host 側：試合イベントをネットワークシリアライズして Guest へ即時配信
 */
function broadcastMatchEventFromHost(ev) {
  if (!isOnlineHost() || !p2pClient.isConnected) return;

  if (ev.type === 'SERVE_WAIT_ENTERED') {
    onlineState.rallyId += 1;
    onlineState.pendingGuestToss = null;
  }
  if (
    ev.type === 'SERVE_TOSS_LAUNCHED' ||
    ev.type === 'SERVE_KICKED' ||
    ev.type === 'BALL_RECEIVED' ||
    ev.type === 'BALL_TOSSED' ||
    ev.type === 'ATTACK_LAUNCHED' ||
    (ev.type === 'NET_HIT' && ev.netType === 'net_cord') ||
    ev.type === 'BLOCK_COLLISION'
  ) {
    onlineState.flightId += 1;
  }

  const packet = {
    ...ev,
    hostSentAt: Date.now(),
    rallyId: onlineState.rallyId,
    flightId: onlineState.flightId,
  };
  p2pClient.sendReliable('match_event', packet);
}

/**
 * P2PClient コールバック接続
 */
p2pClient.onStatusChange = (status, detail) => {
  if (detail?.code) onlineState.roomCode = detail.code;
  if (detail?.ruleMode) onlineState.ruleMode = detail.ruleMode;
  if (status === 'connected') {
    startClockSyncProbe();
  }
  notifyOnlineStateChange({ status, detail });
};

p2pClient.onRttUpdate = (rttMs) => {
  notifyOnlineStateChange({ rttMs });
};

p2pClient.onPeerHello = ({ ruleMode, profile }) => {
  onlineState.peerProfile = profile || {};
  onlineState.peerHelloReceived = true;
  if (ruleMode) {
    onlineState.ruleMode = ruleMode === 'flat' ? 'flat' : 'training';
  }
  notifyOnlineStateChange();

  // Host はクロック同期が1〜2回完了するわずかな間（450ms）を置いてから試合開始を宣言
  if (p2pClient.role === 'host') {
    if (onlineState._startDelayTimer) clearTimeout(onlineState._startDelayTimer);
    onlineState._startDelayTimer = setTimeout(() => {
      onlineState._startDelayTimer = null;
      startOnlineMatchAsHost('player');
    }, 450);
  }
};

p2pClient.onMessage = (type, payload) => {
  switch (type) {
    case 'clock_ping':
      if (p2pClient.role === 'host') {
        p2pClient.sendReliable('clock_pong', {
          t0: payload?.t0 ?? 0,
          seq: payload?.seq ?? 0,
          hostNow: Date.now(),
        });
      }
      break;

    case 'clock_pong':
      if (p2pClient.role === 'guest' && payload) {
        const t1 = Date.now();
        const t0 = Number(payload.t0);
        const hostNow = Number(payload.hostNow);
        if (Number.isFinite(t0) && Number.isFinite(hostNow) && t1 >= t0) {
          const rtt = t1 - t0;
          const offsetSample = hostNow + rtt * 0.5 - t1;
          if (rtt <= onlineState.bestClockRttMs) {
            onlineState.bestClockRttMs = rtt;
            onlineState.clockOffsetMs = offsetSample;
          } else {
            onlineState.clockOffsetMs = onlineState.clockOffsetMs * 0.8 + offsetSample * 0.2;
          }
          onlineState.clockSynced = true;
        }
      }
      break;

    case 'online_match_init':
      if (p2pClient.role === 'guest' && payload) {
        enterOnlineMatchArena({
          role: 'guest',
          ruleMode: payload.ruleMode,
          stageId: payload.stageId,
          hostProfile: payload.hostProfile,
          guestProfile: payload.guestProfile || onlineState.localProfile,
          initialServingTeam: payload.initialServingTeam,
        });
      }
      break;

    case 'match_event':
      if (isOnlineGuest() && payload) {
        const latencySec = computeEventLatencySec(payload.hostSentAt);
        syncGuestStateFromMatchEvent(payload, latencySec);
        applyMatchEvent(payload);
      }
      break;

    case 'actors_sync':
      if (isOnlineGuest() && payload) {
        onlineState.latestActorsSync = payload;
        if (payload.ball) {
          applyGuestBallSync(payload.ball);
        }
      }
      break;

    case 'guest_move':
      if (isOnlineHost() && payload) {
        onlineState.remoteMoveVec = {
          x: THREE.MathUtils.clamp(Number(payload.x) || 0, -1, 1),
          z: THREE.MathUtils.clamp(Number(payload.z) || 0, -1, 1),
          magnitude: THREE.MathUtils.clamp(Number(payload.magnitude) || 0, 0, 1),
        };
        onlineState.remoteCrouchBroken = Boolean(payload.crouchBroken);
      }
      break;

    case 'action':
      if (isOnlineHost()) {
        handleRemoteGuestActionOnHost(payload);
      }
      break;

    case 'rematch_request':
      onlineState.rematchRequestedByPeer = true;
      notifyOnlineStateChange();
      if (p2pClient.role === 'host' && onlineState.rematchRequestedByLocal) {
        const nextServer = onlineState.matchCount % 2 === 1 ? 'opponent' : 'player';
        startOnlineMatchAsHost(nextServer);
      } else {
        hud.showCallout(
          'REMATCH?',
          `${getPeerDisplayName()} が再戦を希望しています`,
          '#38bdf8',
          2200
        );
      }
      break;

    default:
      break;
  }
};

p2pClient.onDisconnect = (reason) => {
  handleOnlineDisconnected(reason);
};

// ページ離脱時に相手へ即座に切断通知を送る
window.addEventListener('pagehide', () => {
  if (p2pClient.status !== 'idle') {
    p2pClient.disconnect('対戦相手がページを閉じました。');
  }
});

/**
 * Step 5（MenuFlow.js）へ渡すオンライン対戦コントローラー
 */
const onlineController = {
  p2pClient,

  getState: () => getOnlineUiState(),

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    onlineState.listeners.add(listener);
    return () => onlineState.listeners.delete(listener);
  },

  async createRoom({
  code = '',
  roomCode = '',
  ruleMode = 'training',
  playerName,
  equippedTitleId,
  stageId,
  profile: passedProfile = null,
} = {}) {
  onlineState.role = 'host';
  onlineState.ruleMode = ruleMode === 'flat' ? 'flat' : 'training';
  onlineState.stageId = stageId || ONLINE_DEFAULT_STAGE_ID;
  onlineState.peerProfile = null;
  onlineState.peerHelloReceived = false;
  onlineState.matchCount = 0;
  onlineState.rematchRequestedByLocal = false;
  onlineState.rematchRequestedByPeer = false;

  const profile = buildLocalOnlineProfile({
    playerName: playerName ?? passedProfile?.playerName,
    equippedTitleId: equippedTitleId ?? passedProfile?.equippedTitleId,
    lineupCharacters: passedProfile?.lineupCharacters,
    stageId: onlineState.stageId,
  });
  onlineState.localProfile = profile;

  const res = await p2pClient.createRoom({
    code: code || roomCode || '',
    ruleMode: onlineState.ruleMode,
    profile,
  });
  if (res?.code) {
    onlineState.roomCode = res.code;
  }
  notifyOnlineStateChange();
  return res;
},

async joinRoom({
  code = '',
  roomCode = '',
  playerName,
  equippedTitleId,
  profile: passedProfile = null,
} = {}) {
  onlineState.role = 'guest';
  onlineState.peerProfile = null;
  onlineState.peerHelloReceived = false;
  onlineState.matchCount = 0;
  onlineState.rematchRequestedByLocal = false;
  onlineState.rematchRequestedByPeer = false;

  const profile = buildLocalOnlineProfile({
    playerName: playerName ?? passedProfile?.playerName,
    equippedTitleId: equippedTitleId ?? passedProfile?.equippedTitleId,
    lineupCharacters: passedProfile?.lineupCharacters,
  });
  onlineState.localProfile = profile;

  const res = await p2pClient.joinRoom({
    code: code || roomCode || '',
    profile,
  });
  if (res?.code) {
    onlineState.roomCode = res.code;
    onlineState.ruleMode = res.ruleMode === 'flat' ? 'flat' : 'training';
  }
  notifyOnlineStateChange();
  return res;
},

  requestRematch() {
    if (!p2pClient.isConnected) return false;
    onlineState.rematchRequestedByLocal = true;
    p2pClient.sendReliable('rematch_request', { at: Date.now() });
    notifyOnlineStateChange();

    if (p2pClient.role === 'host' && onlineState.rematchRequestedByPeer) {
      const nextServer = onlineState.matchCount % 2 === 1 ? 'opponent' : 'player';
      startOnlineMatchAsHost(nextServer);
    } else {
      hud.showCallout('REMATCH REQUESTED', '相手の応答を待っています...', '#facc15', 2200);
    }
    return true;
  },

  leaveRoom(reason = '対戦相手が退室しました。') {
    clearClockSyncTimers();
    const wasInMatch = isOnlineMatch();
    onlineState.active = false;
    matchEngine.setNetworkRole('local'); // ★追加
    onlineState.role = null;
    onlineState.roomCode = null;
    onlineState.peerProfile = null;
    onlineState.peerHelloReceived = false;
    onlineState.pendingGuestToss = null;
    onlineState.latestActorsSync = null;
    onlineState.rematchRequestedByLocal = false;
    onlineState.rematchRequestedByPeer = false;

    p2pClient.disconnect(reason);

    tpsCamera.setSide('player');
    playerTeam.setMarkerVisible(true);
    opponentTeamController.setMarkerVisible(false);

    if (wasInMatch) {
      localState.appMode = 'menu';
      resetLocalMatchTransientState();
      inputAdapter.setGestureMode('idle');
      hud.setMode('idle');
      hud.hideMatchResult();
    }
    notifyOnlineStateChange();
  },
};

/* ==========================================================================
 * 入力イベント接続（上スワイプサーブ・画面タップレシーブ・トススワイプ・2段階アタック）
 * ========================================================================== */

/**
 * サーブ待機中の画面タップ → トス要求
 */
inputAdapter.onServeTap = () => {
  if (localState.appMode !== 'match') return;
  const snap = getCurrentMatchSnapshot();
  const localSide = getLocalTeamSide();
  if (snap.servingTeam !== localSide) return;

  if (snap.state === MATCH_STATES.SERVE_WAIT) {
    if (isOnlineGuest()) {
      sendGuestAction({ type: 'REQUEST_SERVE_TOSS', role: 'tekong' });
    } else {
      matchEngine.dispatchAction(
        { type: 'REQUEST_SERVE_TOSS', team: 'player' },
        buildActorsSnapshot()
      );
    }
  }
};

/**
 * サーブ用・上スワイプ → 方向＆威力付きでホースサーブ発射
 */
inputAdapter.onServeSwipe = (serveData) => {
  if (localState.appMode !== 'match') return;
  const snap = getCurrentMatchSnapshot();
  const localSide = getLocalTeamSide();
  if (snap.servingTeam !== localSide) return;

  if (snap.state === MATCH_STATES.SERVE_WAIT) {
    if (isOnlineGuest()) {
      sendGuestAction({ type: 'REQUEST_SERVE_TOSS', role: 'tekong' });
    } else {
      matchEngine.dispatchAction(
        { type: 'REQUEST_SERVE_TOSS', team: 'player' },
        buildActorsSnapshot()
      );
    }
    return;
  }

  if (snap.state === MATCH_STATES.SERVE_TOSS) {
    // Guest はカメラが180度反転しているため水平方向 aimX の符号を反転
    const aimX = isOnlineGuest() ? -(serveData.aimX || 0) : (serveData.aimX || 0);
    if (isOnlineGuest()) {
      sendGuestAction({
        type: 'SERVE_KICK',
        role: 'tekong',
        aimX,
        powerRatio: serveData.powerRatio,
        isFeint: Boolean(serveData.isFeint),
        fromSwipe: true,
      });
    } else {
      matchEngine.dispatchAction(
        {
          type: 'SERVE_KICK',
          team: 'player',
          aimX,
          powerRatio: serveData.powerRatio,
          isFeint: Boolean(serveData.isFeint),
          fromSwipe: true,
        },
        buildActorsSnapshot()
      );
    }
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
 * 2タッチ目スワイプトス入力 → dispatchAction / Guest action 送信
 */
inputAdapter.onTossSwipe = (tossData) => {
  if (localState.appMode === 'minigame') {
    minigameEngine.handleTossSwipe(tossData);
    return;
  }
  if (localState.appMode !== 'match') return;

  const snap = getCurrentMatchSnapshot();
  const localSide = getLocalTeamSide();
  if (
    snap.state !== MATCH_STATES.RALLY ||
    snap.rallyTouchTeam !== localSide ||
    snap.touchCount !== 1
  ) {
    return;
  }

  const normalizedToss = isOnlineGuest() ? flipTossDataForGuest(tossData) : tossData;
  localState.pendingPlayerToss = normalizedToss;

  if (snap.ball) {
    const feeder = getLocalTeamController().getAthlete('feeder');
    const dist = Math.hypot(feeder.position.x - snap.ball.x, feeder.position.z - snap.ball.z);
    if (snap.ball.remainingTime <= 0.36 && snap.ball.y <= 1.5 && dist <= REACH.TOSS) {
      if (isOnlineGuest()) {
        sendGuestAction({ type: 'TOSS', role: 'feeder', tossData: normalizedToss });
      } else {
        matchEngine.dispatchAction(
          { type: 'TOSS', team: 'player', role: 'feeder', tossData: normalizedToss },
          buildActorsSnapshot()
        );
      }
      localState.pendingPlayerToss = null;
    }
  }
};

function handlePlayerServeButton() {
  if (localState.appMode !== 'match') return;
  const snap = getCurrentMatchSnapshot();
  const localSide = getLocalTeamSide();
  if (snap.servingTeam !== localSide) return;

  if (snap.state === MATCH_STATES.SERVE_WAIT) {
    if (isOnlineGuest()) {
      sendGuestAction({ type: 'REQUEST_SERVE_TOSS', role: 'tekong' });
    } else {
      matchEngine.dispatchAction(
        { type: 'REQUEST_SERVE_TOSS', team: 'player' },
        buildActorsSnapshot()
      );
    }
  } else if (snap.state === MATCH_STATES.SERVE_TOSS) {
    const moveVec = inputAdapter.getMoveVector();
    const aimX = isOnlineGuest() ? -moveVec.x : moveVec.x;
    if (isOnlineGuest()) {
      sendGuestAction({
        type: 'SERVE_KICK',
        role: 'tekong',
        aimX,
        powerRatio: 0.84,
        fromSwipe: false,
      });
    } else {
      matchEngine.dispatchAction(
        { type: 'SERVE_KICK', team: 'player', aimX, powerRatio: 0.84, fromSwipe: false },
        buildActorsSnapshot()
      );
    }
  }
}

/**
 * 画面タップ式サーブレシーブの判定（FLX で許容ウィンドウを補正・Guest もローカル判定）
 */
function handlePlayerServeReceiveTap(tapData = null) {
  if (localState.appMode !== 'match') return;
  const snap = getCurrentMatchSnapshot();
  const localSide = getLocalTeamSide();
  const localSign = getLocalTeamSign();

  if (
    snap.state !== MATCH_STATES.RALLY ||
    snap.rallyTouchTeam !== localSide ||
    snap.touchCount !== 0 ||
    !snap.isServeBallInFlight ||
    !snap.ball ||
    !snap.trajectory
  ) {
    return;
  }

  const receiver = getLocalTeamController().getActiveAthlete();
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

    posAccuracy =
      tapDistPx <= perfectRadiusPx
        ? 1.0
        : THREE.MathUtils.clamp(1.0 - (tapDistPx / allowedRadiusPx) * 0.35, 0.65, 1.0);
  }

  // 2) タイミング判定（自陣に入ってから着弾直前のウィンドウ内か）
  const rem = sample.remainingTime;
  const immediateWindow = SERVE_TAP_CFG.IMMEDIATE_WINDOW * flxScale;

  if (sample.z * localSign < SERVE_TAP_CFG.MIN_BALL_Z || rem > immediateWindow) {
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

  // 4) タイミング精度 × タップ位置精度でレシーブ品質を決定（Guest もローカル判定値をそのまま送信）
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
  if (isOnlineGuest()) {
    receiver.triggerAction(ANIM_STATES.RECEIVE, 0.54 * ANIM_DURATION_SCALE, 0, 0);
    sendGuestAction({
      type: 'RECEIVE',
      role: receiver.role,
      timingQuality,
      timingGrade,
    });
  } else {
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

  const snap = getCurrentMatchSnapshot();
  const localSide = getLocalTeamSide();
  if (
    snap.state !== MATCH_STATES.RALLY ||
    snap.rallyTouchTeam !== localSide ||
    snap.touchCount !== 2 ||
    snap.pendingAttack ||
    snap.pendingJump ||
    !snap.ball
  ) {
    return;
  }

  if (isOnlineGuest()) {
    // ordered な ctrl チャネルで後続の ATTACK を弾かれないよう楽観的フラグを立てる
    guestSim.optimisticJumpTimer = 0.35;
    sendGuestAction({ type: 'ATTACK_JUMP', role: 'killer' });
  } else {
    matchEngine.dispatchAction(
      { type: 'ATTACK_JUMP', team: 'player', role: 'killer' },
      buildActorsSnapshot()
    );
  }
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

  const snap = getCurrentMatchSnapshot();
  const localSide = getLocalTeamSide();
  if (
    snap.state !== MATCH_STATES.RALLY ||
    snap.rallyTouchTeam !== localSide ||
    snap.touchCount !== 2 ||
    snap.pendingAttack ||
    !snap.ball
  ) {
    return;
  }

  const hasValidJump =
    Boolean(snap.pendingJump && snap.pendingJump.team === localSide) ||
    (isOnlineGuest() && guestSim.optimisticJumpTimer > 0);

  if (!hasValidJump) {
    hud.showCallout('JUMP FIRST!', 'まず中央の「ジャンプ」で跳躍！', '#34d399', 750);
    return;
  }

  const killer = getLocalTeamController().getAthlete('killer');
  const distToBall = Math.hypot(killer.position.x - snap.ball.x, killer.position.z - snap.ball.z);
  const distToSpot = snap.tossTarget
    ? Math.hypot(killer.position.x - snap.tossTarget.x, killer.position.z - snap.tossTarget.z)
    : distToBall;

  if (Math.min(distToBall, distToSpot) > REACH.ATTACK) return;

  const moveVec = inputAdapter.getMoveVector();
  const useHeld = moveVec.magnitude <= 0.15 && localState.lastAimInput.holdTimer > 0;
  const rawX = useHeld ? localState.lastAimInput.x : moveVec.x;
  const rawZ = useHeld ? localState.lastAimInput.z : moveVec.z;

  // Guest は視点が180度反転しているため水平 aimX を反転
  const aimX = isOnlineGuest() ? -rawX : rawX;
  // W/上入力(z < 0) = 相手コート奥へ(+1)、S/下入力(z > 0) = ネット際手前へ(-1)
  const aimZ = isOnlineGuest() && GUEST_FLIP_ATTACK_AIM_Z ? rawZ : -rawZ;

  if (isOnlineGuest()) {
    sendGuestAction({
      type: 'ATTACK',
      role: 'killer',
      attackType,
      aimX,
      aimZ,
      requireJump: true,
    });
  } else {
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
}

function handlePlayerReceiveButton() {
  if (localState.appMode === 'minigame') {
    minigameEngine.handleReceiveTap();
    return;
  }
  if (localState.appMode !== 'match') return;

  const snap = getCurrentMatchSnapshot();
  const localSide = getLocalTeamSide();
  const localSign = getLocalTeamSign();
  if (snap.state !== MATCH_STATES.RALLY || !snap.ball || !snap.trajectory) return;

  // 相手サーブ飛来中はサーブレシーブ処理へ委譲
  if (snap.rallyTouchTeam === localSide && snap.touchCount === 0 && snap.isServeBallInFlight) {
    handlePlayerServeReceiveTap();
    return;
  }

  const active = getLocalTeamController().getActiveAthlete();
  if (localState.attackRecoveryTimer > 0 && active.role === localState.attackRecoveryRole) {
    return;
  }

  // 自陣1タッチ目以外は空振りモーションのみ
  if (snap.rallyTouchTeam !== localSide || snap.touchCount !== 0) {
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

  // 2) タイミング判定（Guest もローカル判定した timingQuality / timingGrade を送信）
  const flxScale = getFlxWindowScale(active.stats);
  const rem = sample.remainingTime;
  const immediateWindow = RECEIVE_TIMING.ATTACK_IMMEDIATE * flxScale;
  const queueWindow = RECEIVE_TIMING.ATTACK_QUEUE * flxScale;

  if ((rem <= immediateWindow || (sample.vy < 0 && sample.y <= 1.35)) && sample.z * localSign > 0.05) {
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
    if (isOnlineGuest()) {
      active.triggerAction(ANIM_STATES.RECEIVE, 0.54 * ANIM_DURATION_SCALE, 0, 0);
      sendGuestAction({
        type: 'RECEIVE',
        role: active.role,
        timingQuality,
        timingGrade,
      });
    } else {
      matchEngine.dispatchAction(
        { type: 'RECEIVE', team: 'player', role: active.role, timingQuality, timingGrade },
        buildActorsSnapshot()
      );
    }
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
  const snap = getCurrentMatchSnapshot();
  if (snap.state !== MATCH_STATES.RALLY) return;

  const active = getLocalTeamController().getActiveAthlete();
  if (localState.attackRecoveryTimer > 0 && active.role === localState.attackRecoveryRole) {
    return;
  }
  if (active.isBlockBusy()) return;
  if (Math.abs(active.position.z) >= PHYSICS.BLOCK_ZONE_Z) {
    soundFX.playUiTap('error');
    hud.showCallout('ネットから遠い');
    return;
  }

  if (isOnlineGuest()) {
    sendGuestAction({ type: 'BLOCK_JUMP', role: active.role });
  } else {
    matchEngine.dispatchAction(
      { type: 'BLOCK_JUMP', team: 'player', role: active.role },
      buildActorsSnapshot()
    );
  }
}

function handlePlayerSwitchButton() {
  if (localState.appMode !== 'match') return;
  const localTeamCtrl = getLocalTeamController();
  const nextRole = localTeamCtrl.activeRole === 'killer' ? 'tekong' : 'killer';

  if (isOnlineGuest()) {
    localTeamCtrl.setActiveRole(nextRole);
    soundFX.playUiTap('switch');
    sendGuestAction({ type: 'SWITCH_ROLE', role: nextRole });
  } else {
    matchEngine.dispatchAction(
      { type: 'SWITCH_ROLE', team: 'player', role: nextRole },
      buildActorsSnapshot()
    );
  }
}

/**
 * MatchEngine からのイベント入口（Host のオンライン時は先に Guest へ即時送信）
 */
function handleMatchEvent(ev) {
  if (isOnlineHost()) {
    broadcastMatchEventFromHost(ev);
  } else if (!isOnlineMatch() && cpuBrain) {
    cpuBrain.onMatchEvent(ev);
  }
  applyMatchEvent(ev);
}

/**
 * ドメインイベントを視覚・モーション・VFX・SoundFX・カメラ・HUD・MenuFlowへ反映（オフライン / Host / Guest 共通）
 */
function applyMatchEvent(ev) {
  const isLiveMatch = localState.appMode === 'match';
  const localSide = getLocalTeamSide();
  const localSign = getLocalTeamSign();
  const localTeamCtrl = getLocalTeamController();
  const remoteTeamCtrl = getRemoteTeamController();
  const opponentLabel = isOnlineMatch() ? getPeerDisplayName() : 'CPU';

  switch (ev.type) {
    case 'MATCH_STARTED': {
      signatureVfx.clearAllFlightEffects();
      hud.hideMatchResult();
      updateHudScoreboard(ev.snapshot);
      if (isLiveMatch) {
        soundFX.playWhistle('serve_ready');
      }
      break;
    }

    case 'SERVE_WAIT_ENTERED': {
      signatureVfx.clearAllFlightEffects();
      clearMiniOverlays();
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

      // 両チーム6人を正規サーブフォーメーションへ配置
      if (ev.formation) {
        for (const role of ['tekong', 'feeder', 'killer']) {
          const pPos = ev.formation.player[role];
          const oPos = ev.formation.opponent[role];
          const pAth = playerTeam.getAthlete(role);
          pAth.setPosition(pPos.x, pPos.z);
          pAth.yaw = Math.PI;
          opponentTeam[role].setPosition(oPos.x, oPos.z);
          opponentTeam[role].yaw = 0;
        }
      }

      playerTeam.setActiveRole('tekong');
      opponentTeamController.setActiveRole('tekong');
      tpsCamera.setMode('follow');
      ballRenderer.clearTrail();
      ballRenderer.hideLandingRing();

      const isLocalServing = ev.servingTeam === localSide;
      inputAdapter.setGestureMode(isLocalServing ? 'serve' : 'idle');
      updateHudScoreboard(ev.snapshot);
      hud.setMode('serve');
      hud.updateServeState({ phase: 'wait', isPlayerServing: isLocalServing });
      hud.setStatus(isLocalServing ? 'YOUR SERVE' : `${opponentLabel} SERVE`, 'tekong');
      break;
    }

    case 'SERVE_TOSS_LAUNCHED': {
      const throwerRole = ev.throwerRole || 'killer';
      const thrower = getAthleteByTeamRole(ev.team, throwerRole);
      const tekong = getAthleteByTeamRole(ev.team, 'tekong');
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

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();

      if (ev.team === localSide) {
        inputAdapter.setGestureMode('serve');
        hud.setMode('serve');
        hud.updateServeState({ phase: 'toss', isPlayerServing: true });
        hud.setStatus('SWIPE UP TO SERVE!', 'tekong');
      }
      break;
    }

    case 'SERVE_SWING_STARTED': {
      const tekong = getAthleteByTeamRole(ev.team, 'tekong');
      if (tekong) {
        tekong.yaw = ev.team === 'player' ? Math.PI : 0;
        tekong.triggerAction(ANIM_STATES.SERVE, 0.86 * ANIM_DURATION_SCALE, 0, 0);
      }
      if (isLiveMatch) {
        soundFX.playWhoosh(0.65);
      }
      break;
    }

    case 'SERVE_KICKED': {
      signatureVfx.clearAllFlightEffects();
      localState.lastScoringAttackType = 'serve';
      localState.queuedServeReceive = null;
      if (isLiveMatch) {
        soundFX.playBallHit('serve', 1.0);
      }

      // 両チームのキャラ固有サーブ演出（hello 交換した相手側も含む）
      const srvFx = getTeamEffects(ev.team)?.tekong || null;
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
      updateHudScoreboard(ev.snapshot);

      // オンラインHost側で自陣がサーブしたときは相手側(opponent)のレシーバーも自動選択
      if (isOnlineHost() && ev.team === 'player') {
        opponentTeamController.autoSelectForTouch(0, ev.trajectory.target, {
          isServeReceive: true,
          isFeintServe: ev.trajectory?.shotType === 'FEINT_SERVE',
        });
      }

      if (ev.team !== localSide) {
        // 相手サーブ飛来 → 画面タップ式サーブレシーブモードへ切替
        const assigned = localTeamCtrl.autoSelectForTouch(0, ev.trajectory.target, {
          isServeReceive: true,
          isFeintServe: ev.trajectory?.shotType === 'FEINT_SERVE',
        });
        inputAdapter.setGestureMode('receive_tap');
        hud.setMode('receive_tap');
        hud.setStatus('TAP RECEIVE!', assigned.role);
      } else {
        inputAdapter.setGestureMode('idle');
        hud.setMode('defense');
        hud.setStatus('DEFENSE', localTeamCtrl.activeRole);
        if (ev.timingGrade === 'PERFECT') {
          showMiniGrade('PERFECT', '#fde047');
        }
      }
      break;
    }

    case 'BALL_RECEIVED': {
      signatureVfx.clearAllFlightEffects();
      localState.lastScoringAttackType = null;
      localState.queuedServeReceive = null;
      const receiver = getAthleteByTeamRole(ev.team, ev.role);
      if (receiver) {
        receiver.triggerAction(ANIM_STATES.RECEIVE, 0.54 * ANIM_DURATION_SCALE, 0, 0);
      }
      if (getTeamEffects(ev.team)?.[ev.role]?.flowerOnAction && receiver) {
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
      updateHudScoreboard(ev.snapshot);

      if (isOnlineHost() && ev.team === 'opponent') {
        opponentTeamController.autoSelectForTouch(1, ev.trajectory.target);
      }

      if (ev.team === localSide) {
        localState.pendingPlayerToss = null;
        localTeamCtrl.autoSelectForTouch(1, ev.trajectory.target);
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
      signatureVfx.clearAllFlightEffects();
      const feeder = getAthleteByTeamRole(ev.team, ev.role);
      if (feeder) {
        feeder.triggerAction(ANIM_STATES.TOSS, 0.58 * ANIM_DURATION_SCALE, 0, 0);
      }
      const tossFx = getTeamEffects(ev.team)?.[ev.role || 'feeder'];
      if (tossFx?.tossBallGold) signatureVfx.setBallGlowGold(true);
      if (tossFx?.tossBallFreeze) signatureVfx.setBallFrozen(true);
      if (tossFx?.flowerOnAction && feeder) {
        signatureVfx.spawnFlowersAt(feeder.position.x, feeder.position.z, 1.0);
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
      updateHudScoreboard(ev.snapshot);

      if (isOnlineHost() && ev.team === 'opponent') {
        opponentTeamController.autoSelectForTouch(2, ev.trajectory.target);
      }

      if (ev.team === localSide) {
        localTeamCtrl.autoSelectForTouch(2, ev.trajectory.target);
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
        hud.setStatus('BLOCK / DIG', localTeamCtrl.activeRole);
      }
      break;
    }

    case 'ATTACK_JUMPED': {
      const killer = getAthleteByTeamRole(ev.team, ev.role);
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
      if (ev.team === localSide) {
        hud.setStatus('AIRBORNE! 技を選択', 'killer');
      }
      break;
    }

    case 'ATTACK_JUMP_ENDED': {
      if (ev.team === localSide) {
        hud.setStatus('3rd JUMP → ATTACK', 'killer');
      }
      break;
    }

    case 'ATTACK_STARTED': {
      const role = ev.role || 'killer';
      const attacker = getAthleteByTeamRole(ev.team, role);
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
      const attacker = getAthleteByTeamRole(ev.team, role);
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
      if (ev.team === localSide) {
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
      signatureVfx.clearAllFlightEffects();
      localState.lastScoringAttackType = ev.attackType;
      const spec = ATTACK_VFX[ev.attackType] || ATTACK_VFX.scissors;
      const dir = new THREE.Vector3(
        ev.trajectory.velocity.vx,
        ev.trajectory.velocity.vy,
        ev.trajectory.velocity.vz
      ).normalize();

      const atkFx = getTeamEffects(ev.team)?.[ev.role || 'killer'] || null;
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
      updateHudScoreboard(ev.snapshot);

      if (isOnlineHost() && ev.team === 'player') {
        opponentTeamController.autoSelectForTouch(0, ev.trajectory.target);
      }

      if (ev.team === localSide) {
        inputAdapter.setGestureMode('idle');
        hud.setMode('defense');
        localState.attackRecoveryTimer = ATTACK_RECOVERY.LAUNCHED;
        localState.attackRecoveryRole = ev.role || 'killer';
        hud.setStatus(`ATTACK: ${ev.attackType.toUpperCase()}`, 'killer');
        if (ev.timingGrade === 'PERFECT') {
          showMiniGrade('SMASHED', ev.attackType === 'rolling' ? '#fd4747' : '#000000');
        }
      } else {
        const assigned = localTeamCtrl.autoSelectForTouch(0, ev.trajectory.target);
        tpsCamera.setMode('follow');
        inputAdapter.setGestureMode('idle');
        hud.setMode('defense');
        hud.setStatus('DEFEND SPIKE!', assigned.role);
      }
      break;
    }

    case 'BLOCK_JUMPED': {
      const actor = getAthleteByTeamRole(ev.team, ev.role);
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
      if (ev.team === localSide && ev.role) {
        localTeamCtrl.setActiveRole(ev.role);
        if (isLiveMatch && !isOnlineGuest()) {
          soundFX.playUiTap('switch');
        }
      } else if (isOnlineHost() && ev.team === 'opponent' && ev.role) {
        remoteTeamCtrl.setActiveRole(ev.role);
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
        if (target && target.z * localSign > 0) {
          const assigned = localTeamCtrl.autoSelectForTouch(0, target);
          tpsCamera.setMode('follow');
          inputAdapter.setGestureMode('idle');
          hud.setMode('defense');
          hud.setStatus('NET CORD!', assigned.role);
        }
        if (isOnlineHost() && target && target.z < 0) {
          opponentTeamController.autoSelectForTouch(0, target);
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
        const targetKiller = getAthleteByTeamRole(ev.blockingTeam, 'killer');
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

      const snapAfterBlock = ev.snapshot || getCurrentMatchSnapshot();
      updateHudScoreboard(snapAfterBlock);

      const target = ev.trajectory?.target;
      const isLocalSideRebound =
        snapAfterBlock?.rallyTouchTeam === localSide ||
        (target && target.z * localSign > 0) ||
        ((ev.outcome === 'one_touch' || ev.outcome === 'blast_through') &&
          ev.blockingTeam === localSide);

      if (isOnlineHost()) {
        const isOppSideRebound =
          snapAfterBlock?.rallyTouchTeam === 'opponent' ||
          (target && target.z < 0) ||
          ((ev.outcome === 'one_touch' || ev.outcome === 'blast_through') &&
            ev.blockingTeam === 'opponent');
        if (isOppSideRebound) {
          if (snapAfterBlock?.touchCount === 1) {
            opponentTeamController.setActiveRole('feeder');
          } else if (target) {
            opponentTeamController.autoSelectForTouch(0, target);
          }
        }
      }

      if (isLocalSideRebound) {
        localState.pendingPlayerToss = null;
        if (snapAfterBlock?.touchCount === 1) {
          localTeamCtrl.setActiveRole('feeder');
          tpsCamera.setMode('follow');
          inputAdapter.setGestureMode('toss');
          hud.setMode('toss');
          hud.setStatus('BLOCK 1st → 2nd TOSS', 'feeder');
        } else {
          const assigned = target
            ? localTeamCtrl.autoSelectForTouch(0, target)
            : localTeamCtrl.autoSelectForTouch(1);
          tpsCamera.setMode('follow');
          inputAdapter.setGestureMode('idle');
          hud.setMode('defense');
          hud.setStatus('BLOCK REBOUND!', assigned.role);
        }
      }
      break;
    }

    case 'POINT_SCORED': {
      signatureVfx.clearAllFlightEffects();
      clearMiniOverlays();
      localState.queuedServeReceive = null;
      localState.queuedAttackReceive = null;
      localState.attackRecoveryTimer = 0;
      localState.attackRecoveryRole = null;
      localState.killerServeCrouchBroken = false;
      localState.oppKillerServeCrouchBroken = false;
      inputAdapter.setGestureMode('idle');
      updateHudScoreboard(ev.snapshot);
      hud.setMode('idle');
      tpsCamera.setMode('follow');

      if (ev.landing) {
        startVisualBounce(ev.landing);
      }

      const localWonPoint = ev.winner === localSide;
      if (isLiveMatch) {
        soundFX.playWhistle('point');
        const isBigPlay =
          localState.lastScoringAttackType === 'rolling' ||
          localState.lastScoringAttackType === 'stuff_block' ||
          localState.lastScoringAttackType === 'blast_through';
        const cheerLevel = isBigPlay ? 1.1 : 0.8;
        soundFX.playCrowdCheer(cheerLevel, localWonPoint);
        courtBuilder.triggerCrowdCheer(isBigPlay ? 1.35 : 0.9);
      }

      const myScore = isOnlineGuest() ? ev.scores.opponent : ev.scores.player;
      const oppScore = isOnlineGuest() ? ev.scores.player : ev.scores.opponent;
      const sideText = localWonPoint ? 'YOU POINT!' : `${opponentLabel} POINT`;
      const subText = `${sideText}   ${myScore} - ${oppScore}`;
      hud.showCutIn(ev.title, subText, ev.color, 1650);
      break;
    }

    case 'SET_ENDED': {
      signatureVfx.clearAllFlightEffects();
      bgmManager.duck(0.45, 1.8);
      updateHudScoreboard(ev.snapshot);

      const localWonSet = ev.winner === localSide;
      if (isLiveMatch) {
        soundFX.playWhistle('set_end');
        soundFX.playCrowdCheer(1.15, localWonSet);
        courtBuilder.triggerCrowdCheer(1.4);
      }

      const myScore = isOnlineGuest() ? ev.scores.opponent : ev.scores.player;
      const oppScore = isOnlineGuest() ? ev.scores.player : ev.scores.opponent;
      const winnerLabel = localWonSet ? 'YOU WIN SET!' : `${opponentLabel} TAKES SET`;
      hud.showCutIn(
        `SET ${ev.setNumber} CLEAR`,
        `${winnerLabel}  (${myScore} - ${oppScore})`,
        localWonSet ? '#38bdf8' : '#f87171',
        2150
      );
      break;
    }

    case 'MATCH_ENDED': {
      signatureVfx.clearAllFlightEffects();
      bgmManager.duck(0.3, 3.0);
      clearMiniOverlays();
      inputAdapter.setGestureMode('idle');
      updateHudScoreboard(ev.snapshot);
      hud.setMode('idle');
      hud.hideMatchResult();

      const wasOnline = isOnlineMatch();
      const localWonMatch = ev.snapshot.matchWinner === localSide;
      const adaptedSnap = adaptSnapshotForLocalHud(ev.snapshot);

      localState.appMode = 'menu';

      if (wasOnline) {
        onlineState.active = false;
        onlineState.rematchRequestedByLocal = false;
        onlineState.rematchRequestedByPeer = false;

        soundFX.playWhistle('match_end');
        soundFX.playCrowdCheer(1.28, localWonMatch);
        courtBuilder.triggerCrowdCheer(1.6);

        if (typeof menuFlow?.recordAndShowOnlineMatchResult === 'function') {
          menuFlow.recordAndShowOnlineMatchResult({
            won: localWonMatch,
            snapshot: adaptedSnap,
            ruleMode: onlineState.ruleMode,
            roomCode: onlineState.roomCode,
            opponentName: getPeerDisplayName(),
            role: onlineState.role,
          });
        } else {
          hud.showMatchResult(adaptedSnap);
        }
        notifyOnlineStateChange();
        break;
      }

      // オフライン：エンドレスモードの勝敗に応じて連勝数を更新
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
      courtBuilder.triggerCrowdCheer(1.6);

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

  if (isEndless && wins > 0) {
    courtBuilder.triggerCrowdCheer(1.0 + Math.min(0.6, wins * 0.1));
  }
}

/* ==========================================================================
 * 自陣プレイヤーの接触判定・先行入力消化・HUD更新（オフライン / Host / Guest 共通）
 * ========================================================================== */

function updatePlayerGameplay(dt, snap, actorsSnapshot) {
  const localSide = getLocalTeamSide();
  const localSign = getLocalTeamSign();
  const localTeamCtrl = getLocalTeamController();

  if (localState.manualReceiveBoost > 0) {
    localState.manualReceiveBoost = Math.max(0, localState.manualReceiveBoost - dt);
  }

  if (snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) {
    hud.updateServeState({
      phase: snap.state === MATCH_STATES.SERVE_WAIT ? 'wait' : 'toss',
      isPlayerServing: snap.servingTeam === localSide,
    });
    return;
  }

  if (snap.state !== MATCH_STATES.RALLY || !snap.ball || !snap.trajectory) return;

  const sample = snap.ball;

  // 1. 相手陣から自陣へ向かう球（サーブ飛来＝タップ式 / ラリー中＝通常守備）
  if (snap.rallyTouchTeam === localSide && snap.touchCount === 0) {
    if (snap.isServeBallInFlight) {
      if (localState.queuedServeReceive) {
        localState.queuedServeReceive.timer -= dt;
        if (sample.remainingTime <= 0.28 && sample.z * localSign > 0.1) {
          const q = localState.queuedServeReceive;
          localState.queuedServeReceive = null;
          if (isOnlineGuest()) {
            sendGuestAction({
              type: 'RECEIVE',
              role: q.role,
              timingQuality: q.timingQuality,
              timingGrade: q.timingGrade,
            });
          } else {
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
          }
          return;
        }
        if (localState.queuedServeReceive.timer <= 0) {
          localState.queuedServeReceive = null;
        }
      }
      return;
    }

    const active = localTeamCtrl.getActiveAthlete();
    hud.updateDefenseState(Math.abs(active.position.z) < PHYSICS.BLOCK_ZONE_Z, active.role);

    if (localState.queuedAttackReceive) {
      localState.queuedAttackReceive.timer -= dt;
      const effReach = REACH.RECEIVE + active.getReceiveReachBonus();
      const distBall = Math.hypot(active.position.x - sample.x, active.position.z - sample.z);
      const distTarget = Math.hypot(
        active.position.x - snap.trajectory.target.x,
        active.position.z - snap.trajectory.target.z
      );

      if (
        sample.z * localSign > 0.1 &&
        sample.vy < 0 &&
        sample.y <= 1.25 &&
        Math.min(distBall, distTarget) <= effReach
      ) {
        const q = localState.queuedAttackReceive;
        localState.queuedAttackReceive = null;
        if (isOnlineGuest()) {
          sendGuestAction({
            type: 'RECEIVE',
            role: q.role,
            timingQuality: q.timingQuality,
            timingGrade: q.timingGrade,
          });
        } else {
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
        }
        return;
      }

      if (localState.queuedAttackReceive.timer <= 0) {
        localState.queuedAttackReceive = null;
      }
    }
    return;
  }

  // 2. 自陣2タッチ目（feederへレシーブ球飛来中：手動スワイプ必須・自動トスなし）
  if (snap.rallyTouchTeam === localSide && snap.touchCount === 1) {
    if (!localState.pendingPlayerToss) return;

    const feeder = localTeamCtrl.getAthlete('feeder');
    const dist = Math.hypot(feeder.position.x - sample.x, feeder.position.z - sample.z);
    if (sample.vy < 0 && sample.y <= 0.82 && dist <= REACH.TOSS) {
      const tossData = localState.pendingPlayerToss;
      localState.pendingPlayerToss = null;
      if (isOnlineGuest()) {
        sendGuestAction({ type: 'TOSS', role: 'feeder', tossData });
      } else {
        matchEngine.dispatchAction(
          { type: 'TOSS', team: 'player', role: 'feeder', tossData },
          actorsSnapshot
        );
      }
    }
    return;
  }

  // 3. 自陣3タッチ目（トス滞空中：横3連 [シザース][ジャンプ][ローリング] HUD更新＆空中ホーミング）
  const rawAim = inputAdapter.getMoveVector();
  if (rawAim.magnitude > 0.15) {
    localState.lastAimInput.x = rawAim.x;
    localState.lastAimInput.z = rawAim.z;
    localState.lastAimInput.holdTimer = 0.45;
  } else if (localState.lastAimInput.holdTimer > 0) {
    localState.lastAimInput.holdTimer = Math.max(0, localState.lastAimInput.holdTimer - dt);
  }

  if (snap.rallyTouchTeam === localSide && snap.touchCount === 2) {
    tpsCamera.updateAttackBallHint(sample);

    const killer = localTeamCtrl.getAthlete('killer');
    const distBall = Math.hypot(killer.position.x - sample.x, killer.position.z - sample.z);
    const distSpot = snap.tossTarget
      ? Math.hypot(killer.position.x - snap.tossTarget.x, killer.position.z - snap.tossTarget.z)
      : distBall;
    const inReach = Math.min(distBall, distSpot) <= REACH.ATTACK && !killer.isBlockBusy();

    const isAirborne = Boolean(
      (snap.pendingJump && snap.pendingJump.team === localSide) ||
        (isOnlineGuest() && guestSim.optimisticJumpTimer > 0)
    );
    const jumpProgress =
      snap.pendingJump && snap.pendingJump.team === localSide
        ? snap.pendingJump.elapsed / Math.max(snap.pendingJump.duration, 0.01)
        : 0;

    hud.updateAttackState(sample.y, inReach && !snap.pendingAttack, {
      isAirborne,
      jumpProgress,
      attackerStats: killer.stats,
    });

    if (snap.pendingAttack && snap.pendingAttack.team === localSide) {
      const homing = 1 - Math.exp(-5.0 * dt);
      killer.position.x = THREE.MathUtils.lerp(killer.position.x, sample.x, homing);
      const targetZ = localSign * Math.max(0.58, sample.z * localSign + 0.16);
      killer.position.z = THREE.MathUtils.lerp(killer.position.z, targetZ, homing);
      killer.yaw = localSign > 0 ? Math.PI : 0;
    }
  }
}

/* ==========================================================================
 * チーム陣形フェーズ算出ヘルパー（player / opponent 共通）
 * ========================================================================== */

function computeTeamUpdateContext(teamSide, snap, activeBallPos) {
  const isServePhase =
    snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS;

  let teamPhase = isServePhase ? 'serve_hold' : 'idle';
  let holdNonActive = false;

  if (snap.state === MATCH_STATES.RALLY) {
    if (snap.rallyTouchTeam === teamSide) {
      const isIncomingFastServe =
        snap.touchCount === 0 &&
        snap.isServeBallInFlight &&
        snap.trajectory?.shotType !== 'FEINT_SERVE';

      if (isIncomingFastServe) {
        teamPhase = 'incoming';
        holdNonActive = true;
      } else {
        teamPhase =
          snap.touchCount === 0 ? 'incoming' : snap.touchCount === 1 ? 'to_feeder' : 'to_killer';
      }
    } else {
      teamPhase = 'attack_flight';
    }
  }

  let serveFormation = null;
  if (isServePhase) {
    serveFormation = isOnlineGuest()
      ? guestSim.formation?.[teamSide] || null
      : matchEngine.getServeFormation(teamSide);
  }

  return {
    phase: teamPhase,
    holdNonActive,
    touchCount: snap.rallyTouchTeam === teamSide ? snap.touchCount : 0,
    ballPos: activeBallPos,
    ballTarget: snap.trajectory ? snap.trajectory.target : null,
    tossTarget: snap.tossTarget,
    serveFormation,
  };
}

/**
 * Host 側：20Hz で両チームの姿勢＋ボール同期情報を state チャネル配信
 */
function maybeSendActorsSyncFromHost(dt, snap, activeBallPos) {
  if (!isOnlineHost() || !p2pClient.isConnected) return;

  onlineState.actorsSyncAccum += dt;
  if (onlineState.actorsSyncAccum < ACTORS_SYNC_INTERVAL) return;
  onlineState.actorsSyncAccum %= ACTORS_SYNC_INTERVAL;

  let ballSync = null;
  if (
    (snap.state === MATCH_STATES.RALLY || snap.state === MATCH_STATES.SERVE_TOSS) &&
    snap.ball &&
    activeBallPos
  ) {
    const flightTime = snap.trajectory?.flightTime ?? 0;
    const rem = snap.ball.remainingTime ?? 0;
    ballSync = {
      flightId: onlineState.flightId,
      x: Number(snap.ball.x.toFixed(3)),
      y: Number(snap.ball.y.toFixed(3)),
      z: Number(snap.ball.z.toFixed(3)),
      elapsed: Number(Math.max(0, flightTime - rem).toFixed(3)),
    };
  }

  p2pClient.sendUnreliable('actors_sync', {
    hostSentAt: Date.now(),
    rallyId: onlineState.rallyId,
    player: playerTeam.exportNetState(),
    opponent: opponentTeamController.exportNetState(),
    ball: ballSync,
  });
}

/**
 * Guest 側：ワールド反転済みの移動ベクトルを state チャネルで Host へ送信
 */
function maybeSendGuestMoveToHost(dt, worldMoveVec, crouchBroken) {
  if (!isOnlineGuest() || !p2pClient.isConnected) return;

  onlineState.guestMoveSendAccum += dt;
  const last = onlineState.lastSentGuestMove;
  const changedSignificantly =
    Math.hypot(worldMoveVec.x - last.x, worldMoveVec.z - last.z) > 0.12 ||
    (worldMoveVec.magnitude === 0 && last.magnitude > 0) ||
    crouchBroken !== last.crouchBroken;

  const threshold = changedSignificantly ? GUEST_MOVE_FAST_INTERVAL : GUEST_MOVE_SEND_INTERVAL;
  if (onlineState.guestMoveSendAccum < threshold) return;
  onlineState.guestMoveSendAccum = 0;

  const payload = {
    x: Number(worldMoveVec.x.toFixed(3)),
    z: Number(worldMoveVec.z.toFixed(3)),
    magnitude: Number(worldMoveVec.magnitude.toFixed(3)),
    crouchBroken: Boolean(crouchBroken),
  };
  onlineState.lastSentGuestMove = {
    ...payload,
    activeRole: opponentTeamController.activeRole,
  };
  p2pClient.sendUnreliable('guest_move', payload);
}

/**
 * Guest 側：自分の操作キャラはローカル即応移動を維持しつつ Host 権威座標へソフト補正
 */
function reconcileGuestTeamWithHostSync(syncOpponent, dt, lookPoint) {
  if (!syncOpponent) return;

  const snapAll = onlineState.snapActorsNextFrame;
  if (snapAll) {
    onlineState.snapActorsNextFrame = false;
    opponentTeamController.applyNetState(syncOpponent, dt, { snap: true, lookPoint });
    return;
  }

  // 非操作2人は Host の状態を滑らかに補間適用、操作中1人はソフトリコンサイル
  const activeRole = opponentTeamController.activeRole;
  const softAlpha = 1 - Math.exp(-8 * Math.max(dt, 0.001));
  const nonActiveAlpha = 1 - Math.exp(-16 * Math.max(dt, 0.001));

  for (const role of ['tekong', 'feeder', 'killer']) {
    const ath = opponentTeam[role];
    const st = syncOpponent.athletes?.[role];
    if (!ath || !st) continue;

    const dx = st.x - ath.position.x;
    const dz = st.z - ath.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 1.8) {
      ath.setPosition(st.x, st.z);
      ath.yaw = st.yaw ?? ath.yaw;
      ath._syncTransform?.();
      continue;
    }

    if (role === activeRole) {
      // 操作中キャラ：ローカル移動の手触りを優先し、誤差が 0.14m を超えた分だけ優しく寄せる
      if (dist > 0.14) {
        ath.position.x += dx * softAlpha;
        ath.position.z += dz * softAlpha;
        ath._syncTransform?.();
      }
    } else {
      ath.position.x += dx * nonActiveAlpha;
      ath.position.z += dz * nonActiveAlpha;
      if (typeof st.yaw === 'number') {
        let diff = st.yaw - ath.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ath.yaw += diff * nonActiveAlpha;
      }
      ath._syncTransform?.();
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
    getMatchSnapshot: () => getCurrentMatchSnapshot(),
    onlineController,
    onStartMatch: (payload) => startTourMatch(payload),
    onStartMinigame: (payload) => startMinigame(payload),
    isMinigameActive: () => localState.appMode === 'minigame',
    onLineupChanged: (lineupCharacters) => applyPlayerLineupToCourt(lineupCharacters),
    onReturnToMenu: () => {
      if (minigameEngine.active) minigameEngine.stop();
      if (onlineState.active || p2pClient.status !== 'idle') {
        onlineController.leaveRoom('対戦相手がメニューへ戻りました。');
      }
      localState.appMode = 'menu';
      localState.endlessWins = 0;
      syncEndlessAtmosphere(false, 0);
      tpsCamera.setSide('player');
      playerTeam.setMarkerVisible(true);
      opponentTeamController.setMarkerVisible(false);
      const selectedStage = menuFlow?.getStageByIndex(menuFlow.selectedStageIndex);
      if (selectedStage) courtBuilder.setStage(selectedStage.id);
      inputAdapter.setGestureMode('idle');
      hud.setMode('idle');
      hud.hideMatchResult();
      resetLocalMatchTransientState();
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

  const currentBgmKey =
    localState.appMode === 'match'
      ? isOnlineMatch()
        ? `online:${onlineState.stageId}`
        : `stage:${localState.activeStage?.id || 'default'}`
      : localState.appMode;

  if (currentBgmKey !== _lastBgmMode) {
    _lastBgmMode = currentBgmKey;
    if (localState.appMode === 'match') {
      if (isOnlineMatch()) {
        bgmManager.setEndlessWins(0);
        bgmManager.play(onlineState.stageId || ONLINE_DEFAULT_STAGE_ID);
      } else if (localState.activeStage) {
        const isEndless = Boolean(localState.activeStage.isSurvival);
        bgmManager.setEndlessWins(isEndless ? localState.endlessWins : 0);
        bgmManager.play(localState.activeStage.id);
      }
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
    const guestMode = isOnlineGuest();
    const hostMode = isOnlineHost();

    // 1. 試合エンジン更新（Host / オフラインのみ。Guest は受信イベント＋ローカル弾道補間）
    if (guestMode) {
      stepGuestSimulation(simDt);
    } else {
      matchEngine.update(simDt, actorsSnapshot);
    }

    const snap = getCurrentMatchSnapshot();

    // Host 側：Guest からの先行トス予約があれば条件到達時に即消化
    if (hostMode && onlineState.pendingGuestToss) {
      const pending = onlineState.pendingGuestToss;
      pending.timer -= simDt;
      if (
        pending.timer <= 0 ||
        pending.rallyId !== onlineState.rallyId ||
        snap.state !== MATCH_STATES.RALLY ||
        snap.rallyTouchTeam !== 'opponent' ||
        snap.touchCount !== 1
      ) {
        onlineState.pendingGuestToss = null;
      } else if (snap.ball) {
        const feeder = opponentTeam.feeder;
        const dist = Math.hypot(feeder.position.x - snap.ball.x, feeder.position.z - snap.ball.z);
        if (snap.ball.vy < 0 && snap.ball.y <= 0.95 && dist <= REACH.TOSS + 0.45) {
          onlineState.pendingGuestToss = null;
          matchEngine.dispatchAction(
            { type: 'TOSS', team: 'opponent', role: 'feeder', tossData: pending.tossData },
            actorsSnapshot
          );
        }
      }
    }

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

    // 3. ローカルプレイヤー側タッチ判定・HUD更新
    updatePlayerGameplay(simDt, snap, actorsSnapshot);

    // 4. ローカル操作チームと相手チームの移動・同期更新
    const localSide = getLocalTeamSide();
    const localTeamCtrl = getLocalTeamController();

    const isServeLocked =
      (snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) &&
      snap.servingTeam === localSide;
    const isAttackRecoveryLocked =
      localState.attackRecoveryTimer > 0 &&
      localTeamCtrl.activeRole === localState.attackRecoveryRole;
    const isAttackLocked = Boolean(
      (snap.pendingAttack && snap.pendingAttack.team === localSide) ||
        (snap.pendingJump && snap.pendingJump.team === localSide) ||
        isAttackRecoveryLocked
    );
    const rawMoveVec =
      isServeLocked || isAttackLocked
        ? { x: 0, z: 0, magnitude: 0 }
        : inputAdapter.getMoveVector();

    if (guestMode) {
      // Guest: 画面入力の X/Z 符号を 180度反転してワールド移動ベクトルを生成
      const worldMoveVec = {
        x: -rawMoveVec.x,
        z: -rawMoveVec.z,
        magnitude: rawMoveVec.magnitude,
      };

      const isGuestServeReceivePhase =
        ((snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) &&
          snap.servingTeam === 'player') ||
        (snap.state === MATCH_STATES.RALLY &&
          snap.isServeBallInFlight &&
          snap.rallyTouchTeam === 'opponent' &&
          snap.touchCount === 0);

      if (isGuestServeReceivePhase) {
        if (opponentTeamController.activeRole === 'killer' && rawMoveVec.magnitude > 0.08) {
          localState.killerServeCrouchBroken = true;
        }
      } else {
        localState.killerServeCrouchBroken = false;
      }

      opponentTeam.killer.serveReceiveCrouch =
        isGuestServeReceivePhase && !localState.killerServeCrouchBroken;

      // ローカル先行移動で体感遅延をゼロに近づけつつ Host へ送信
      const guestCtx = computeTeamUpdateContext('opponent', snap, activeBallPos);
      opponentTeamController.update(simDt, worldMoveVec, guestCtx);
      maybeSendGuestMoveToHost(simDt, worldMoveVec, localState.killerServeCrouchBroken);

      // Host から受信した actors_sync で相手チーム補間＆自チームソフト補正
      const lookPoint = activeBallPos ? { x: activeBallPos.x, z: activeBallPos.z } : { x: 0, z: 0 };
      if (onlineState.latestActorsSync) {
        playerTeam.applyNetState(onlineState.latestActorsSync.player, simDt, {
          snap: onlineState.snapActorsNextFrame,
          lookPoint,
        });
        reconcileGuestTeamWithHostSync(onlineState.latestActorsSync.opponent, simDt, lookPoint);
      }
    } else {
      // オフライン または Host: playerTeam をローカル操作で更新
      const isPlayerServeReceivePhase =
        ((snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) &&
          snap.servingTeam === 'opponent') ||
        (snap.state === MATCH_STATES.RALLY &&
          snap.isServeBallInFlight &&
          snap.rallyTouchTeam === 'player' &&
          snap.touchCount === 0);

      if (isPlayerServeReceivePhase) {
        if (playerTeam.activeRole === 'killer' && rawMoveVec.magnitude > 0.08) {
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

      const playerCtx = computeTeamUpdateContext('player', snap, activeBallPos);
      playerTeam.update(simDt, rawMoveVec, playerCtx);

      // 5. 相手3人チーム更新（オンラインHostは Guest 入力駆動・CPU停止 / オフラインは CpuBrain 駆動）
      const isOppServeReceivePhase =
        ((snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) &&
          snap.servingTeam === 'player') ||
        (snap.state === MATCH_STATES.RALLY &&
          snap.isServeBallInFlight &&
          snap.rallyTouchTeam === 'opponent' &&
          snap.touchCount === 0);

      if (hostMode) {
        if (isOppServeReceivePhase) {
          if (onlineState.remoteCrouchBroken) {
            localState.oppKillerServeCrouchBroken = true;
          }
        } else {
          localState.oppKillerServeCrouchBroken = false;
        }
        opponentTeam.killer.serveReceiveCrouch =
          isOppServeReceivePhase && !localState.oppKillerServeCrouchBroken;

        const isOppServeLocked =
          (snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) &&
          snap.servingTeam === 'opponent';
        const isOppAttackLocked = Boolean(
          (snap.pendingAttack && snap.pendingAttack.team === 'opponent') ||
            (snap.pendingJump && snap.pendingJump.team === 'opponent')
        );
        const oppMoveVec =
          isOppServeLocked || isOppAttackLocked
            ? { x: 0, z: 0, magnitude: 0 }
            : onlineState.remoteMoveVec;

        const oppCtx = computeTeamUpdateContext('opponent', snap, activeBallPos);
        opponentTeamController.update(simDt, oppMoveVec, oppCtx);

        // 相手側アタックの空中ホーミングも Host 権威側で同期処理
        if (snap.state === MATCH_STATES.RALLY && snap.ball && snap.pendingAttack?.team === 'opponent') {
          const homing = 1 - Math.exp(-5.0 * simDt);
          opponentTeam.killer.position.x = THREE.MathUtils.lerp(
            opponentTeam.killer.position.x,
            snap.ball.x,
            homing
          );
          opponentTeam.killer.position.z = THREE.MathUtils.lerp(
            opponentTeam.killer.position.z,
            Math.min(-0.58, snap.ball.z - 0.16),
            homing
          );
          opponentTeam.killer.yaw = 0;
        }

        maybeSendActorsSyncFromHost(simDt, snap, activeBallPos);
      } else {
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

        cpuBrain.update(simDt, snap, actorsSnapshot);
      }
    }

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

    // 6. 動的TPSカメラ追従（ローカル操作チームのアクティブ選手を追従）
    const activeAthlete = localTeamCtrl.getActiveAthlete();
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
      bgmManager.play(st.id);
    });
    bar.appendChild(btn);
  }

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
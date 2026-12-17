import * as THREE from 'three';
import { ANIM_STATES, CAMERA, COURT, PHYSICS } from './config.js';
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

// スマホ横持ち時の長押しメニュー・ピンチズームを抑止
window.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

const container = document.getElementById('app');

// モーション尺の全体倍率（0.5倍速にしたい場合は 2.0、標準は 1.0）
const ANIM_DURATION_SCALE = 1.0;

// 0. Web Audio API 音響合成システム初期化（初回タップで自動アンロック＆UIタップ自動連携）
const soundFX = new SoundFX();
soundFX.attachGlobalUiListeners();
window.soundFX = soundFX;

function mountAudioToggleButton() {
  if (document.getElementById('st-audio-toggle-btn')) return;
  const btn = document.createElement('button');
  btn.id = 'st-audio-toggle-btn';
  btn.type = 'button';
  btn.title = '効果音 ON / OFF';
  Object.assign(btn.style, {
    position: 'fixed',
    top: 'max(10px, env(safe-area-inset-top))',
    right: 'max(12px, env(safe-area-inset-right))',
    zIndex: '3600',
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

  const syncLabel = () => {
    const muted = soundFX.isMuted();
    btn.textContent = muted ? 'SFX OFF' : 'SFX ON';
    btn.style.borderLeftColor = muted ? '#939AA8' : '#C6F91F';
    btn.style.color = muted ? '#939AA8' : '#F4F3EE';
  };
  syncLabel();

  btn.addEventListener('click', () => {
    soundFX.toggleMute();
    syncLabel();
  });
  document.body.appendChild(btn);
}

mountAudioToggleButton();

// 1. シーン・体育館コート・TPSカメラ・ボール描画・入力初期化
const sceneManager = new SceneManager(container);
const courtBuilder = new CourtBuilder(sceneManager.scene, sceneManager.renderer);
courtBuilder.build();

const inputAdapter = new InputAdapter(container);
inputAdapter.setTossPromptVisible(false);

const tpsCamera = new TpsCamera(sceneManager.camera);
const ballRenderer = new BallRenderer(sceneManager.scene, sceneManager.renderer);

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
  RECEIVE: 1.95,
  TOSS: 1.95,
  ATTACK: 2.45,
});

const ATTACK_VFX = Object.freeze({
  tap: {
    animState: ANIM_STATES.TAP,
    duration: 0.52 * ANIM_DURATION_SCALE,
    vfx: { intensity: 0.58, color: 0x6ee7b7, secondaryColor: 0x10b981 },
    hitstop: 0.025,
    shake: { intensity: 0.055, duration: 0.11 },
  },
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
  appMode: 'menu', // 'menu' | 'match'
  activeStage: null,
  menuCameraAngle: 0,
  lastScoringAttackType: null,

  pendingPlayerToss: null,
  manualReceiveBoost: 0,

  // 得点着弾後の視覚バウンド演出
  bounceActive: false,
  bouncePos: new THREE.Vector3(),
  bounceVel: new THREE.Vector3(),
};

// 5. 両チーム6人の現在位置＆ジャンプ状態スナップショットを生成（MatchEngine & CpuBrain へ供給）
function buildActorsSnapshot() {
  const extract = (athlete) => ({
    x: athlete.position.x,
    y: athlete.position.y,
    z: athlete.position.z,
    isJumping: Boolean(athlete.action && athlete.action.state === ANIM_STATES.BLOCK),
    jumpElevation: athlete.getTotalJumpElevation(),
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
    if (data && athlete) {
      athlete.applyCharacterData({
        id: data.id,
        name: data.name,
        stats: data.stats,
        appearance: data.appearance,
      });
    }
  }
}

/**
 * 選択ステージの相手ユニフォーム・3選手ステータス・AIプロファイルを適用
 */
function applyStageToOpponent(stage) {
  if (!stage) return;
  localState.activeStage = stage;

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
  applyPlayerLineupToCourt(lineupCharacters);
  applyStageToOpponent(stage);

  localState.appMode = 'match';
  localState.bounceActive = false;
  localState.pendingPlayerToss = null;
  localState.manualReceiveBoost = 0;
  localState.lastScoringAttackType = null;

  hud.hideMatchResult();
  matchEngine.dispatchAction(
    { type: 'START_MATCH', initialServingTeam: 'player' },
    buildActorsSnapshot()
  );
  tpsCamera.snapTo(playerTeam.getActiveAthlete().position);

  hud.showCallout(
    `STAGE ${stage.stageNumber}`,
    `${stage.nameJa}  (${stage.styleTag})`,
    '#38bdf8',
    1600
  );
}

// 6. 横画面アクション＆試合HUD初期化
const hud = new LandscapeHUD({
  onServeAction: () => handlePlayerServeButton(),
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

/**
 * 2タッチ目スワイプトス入力 → dispatchAction 経由で MatchEngine へ送信
 */
inputAdapter.onTossSwipe = (tossData) => {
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
    if (snap.ball.remainingTime <= 0.36 && snap.ball.y <= 2.35 && dist <= REACH.TOSS) {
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
    const moveVec = inputAdapter.getMoveVector();
    matchEngine.dispatchAction(
      { type: 'SERVE_KICK', team: 'player', aimX: moveVec.x },
      buildActorsSnapshot()
    );
  }
}

function handlePlayerAttackButton(attackType) {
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

  const killer = playerTeam.getAthlete('killer');
  const distToBall = Math.hypot(killer.position.x - snap.ball.x, killer.position.z - snap.ball.z);
  const distToSpot = snap.tossTarget
    ? Math.hypot(killer.position.x - snap.tossTarget.x, killer.position.z - snap.tossTarget.z)
    : distToBall;

  if (Math.min(distToBall, distToSpot) > REACH.ATTACK) return;

  const moveVec = inputAdapter.getMoveVector();
  matchEngine.dispatchAction(
    {
      type: 'ATTACK',
      team: 'player',
      role: 'killer',
      attackType,
      aimX: moveVec.x,
    },
    buildActorsSnapshot()
  );
}

function handlePlayerReceiveButton() {
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (snap.state !== MATCH_STATES.RALLY) return;
  const active = playerTeam.getActiveAthlete();
  active.triggerAction(ANIM_STATES.RECEIVE, 0.54 * ANIM_DURATION_SCALE, 0, 0);
  soundFX.playWhoosh(0.45);
  localState.manualReceiveBoost = 0.3;
}

function handlePlayerBlockButton() {
  if (localState.appMode !== 'match') return;
  const snap = matchEngine.getSnapshot();
  if (snap.state !== MATCH_STATES.RALLY) return;

  const active = playerTeam.getActiveAthlete();
  if (Math.abs(active.position.z) >= PHYSICS.BLOCK_ZONE_Z) {
    soundFX.playUiTap('error');
    hud.showCallout('NET ZONE ONLY', 'ネット際 (Z < 1.3m) でブロック可能', '#94a3b8', 850);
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
    case 'MATCH_STARTED': {
      hud.hideMatchResult();
      hud.updateScoreboard(ev.snapshot);
      if (isLiveMatch) {
        soundFX.playWhistle('serve_ready');
      }
      break;
    }

    case 'SERVE_WAIT_ENTERED': {
      localState.bounceActive = false;
      localState.pendingPlayerToss = null;
      localState.manualReceiveBoost = 0;
      localState.lastScoringAttackType = null;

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
      hud.updateScoreboard(ev.snapshot);
      hud.setMode(isPlayerServing ? 'serve' : 'defense');
      hud.updateServeState({ phase: 'wait', isPlayerServing });
      hud.setStatus(isPlayerServing ? 'YOUR SERVE' : 'CPU SERVE', 'tekong');
      break;
    }

    case 'SERVE_TOSS_LAUNCHED': {
  const throwerRole = ev.throwerRole || 'killer';
  const thrower =
  ev.team === 'player' ? playerTeam.getAthlete(throwerRole) : opponentTeam[throwerRole];
      if (thrower) {
        thrower.triggerAction(ANIM_STATES.TOSS, 0.56 * ANIM_DURATION_SCALE, 0, 0);
      }
      if (isLiveMatch) {
        soundFX.playBallHit('toss', 0.68);
      }

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();

      if (ev.team === 'player') {
        hud.setMode('serve');
        hud.updateServeState({ phase: 'toss', isPlayerServing: true });
        hud.setStatus('KICK TIMING!', 'tekong');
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
      localState.lastScoringAttackType = 'serve';
      if (isLiveMatch) {
        soundFX.playBallHit('serve', 1.0);
      }

      const dir = new THREE.Vector3(
        ev.trajectory.velocity.vx,
        ev.trajectory.velocity.vy,
        ev.trajectory.velocity.vz
      ).normalize();
      sceneManager.spawnImpactEffect(ev.origin, {
        intensity: 0.98,
        color: 0xfde047,
        secondaryColor: 0xf97316,
        direction: dir,
      });
      sceneManager.triggerCameraShake(0.09, 0.14);

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();
      hud.updateScoreboard(ev.snapshot);

      if (ev.team === 'opponent') {
        const assigned = playerTeam.autoSelectForTouch(0, ev.trajectory.target);
        hud.setMode('defense');
        hud.setStatus('1st RECEIVE', assigned.role);
      } else {
        hud.setMode('defense');
        hud.setStatus('DEFENSE', playerTeam.activeRole);
      }
      break;
    }

    case 'BALL_RECEIVED': {
      localState.lastScoringAttackType = null;
      const receiver =
        ev.team === 'player' ? playerTeam.getAthlete(ev.role) : opponentTeam[ev.role];
      if (receiver) {
        receiver.triggerAction(ANIM_STATES.RECEIVE, 0.54 * ANIM_DURATION_SCALE, 0, 0);
      }
      if (isLiveMatch) {
        soundFX.playBallHit('receive', 0.78);
      }

      sceneManager.spawnImpactEffect(ev.origin, {
        intensity: 0.45,
        color: 0xbae6fd,
        secondaryColor: 0x38bdf8,
      });

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();
      hud.updateScoreboard(ev.snapshot);

      if (ev.team === 'player') {
        localState.pendingPlayerToss = null;
        playerTeam.autoSelectForTouch(1, ev.trajectory.target);
        hud.setMode('toss');
        hud.setStatus('2nd SWIPE TOSS', 'feeder');
      }
      break;
    }

    case 'BALL_TOSSED': {
      const feeder =
        ev.team === 'player' ? playerTeam.getAthlete(ev.role) : opponentTeam[ev.role];
      if (feeder) {
        feeder.triggerAction(ANIM_STATES.TOSS, 0.58 * ANIM_DURATION_SCALE, 0, 0);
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
        hud.setMode('attack');
        hud.setStatus('3rd ATTACK', 'killer');
      } else {
        hud.setMode('defense');
        hud.setStatus('BLOCK / DIG', playerTeam.activeRole);
      }
      break;
    }

    case 'ATTACK_STARTED': {
      const spec = ATTACK_VFX[ev.attackType] || ATTACK_VFX.scissors;
      const killer =
        ev.team === 'player' ? playerTeam.getAthlete(ev.role) : opponentTeam[ev.role];
      if (killer) {
        killer.yaw = ev.team === 'player' ? Math.PI : 0;
        killer.triggerAction(spec.animState, spec.duration, 0, 0);
      }

      if (isLiveMatch) {
        if (ev.attackType === 'rolling') {
          soundFX.playRollingWindup();
        } else if (ev.attackType === 'scissors') {
          soundFX.playWhoosh(0.88);
        } else {
          soundFX.playWhoosh(0.45);
        }
      }
      break;
    }

    case 'ATTACK_LAUNCHED': {
      localState.lastScoringAttackType = ev.attackType;
      const spec = ATTACK_VFX[ev.attackType] || ATTACK_VFX.scissors;
      const dir = new THREE.Vector3(
        ev.trajectory.velocity.vx,
        ev.trajectory.velocity.vy,
        ev.trajectory.velocity.vz
      ).normalize();

      if (isLiveMatch) {
        if (ev.attackType === 'rolling') {
          soundFX.playRollingImpact();
        } else if (ev.attackType === 'scissors') {
          soundFX.playBallHit('scissors', 1.05);
        } else {
          soundFX.playBallHit('tap', 0.8);
        }
      }

      sceneManager.spawnImpactEffect(ev.origin, {
        ...spec.vfx,
        direction: dir,
      });
      sceneManager.triggerHitstop(spec.hitstop);
      sceneManager.triggerCameraShake(spec.shake.intensity, spec.shake.duration);

      ballRenderer.clearTrail();
      ballRenderer.showLandingRingParts();
      hud.updateScoreboard(ev.snapshot);

      if (ev.team === 'player') {
        hud.setMode('defense');
        hud.setStatus(`ATTACK: ${ev.attackType.toUpperCase()}`, 'killer');
      } else {
        const assigned = playerTeam.autoSelectForTouch(0, ev.trajectory.target);
        tpsCamera.setMode('follow');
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
        actor.triggerAction(ANIM_STATES.BLOCK, 0.74 * ANIM_DURATION_SCALE, 0, 0);
      }
      if (isLiveMatch) {
        soundFX.playJump(0.82);
      }
      if (ev.team === 'player') {
        hud.showCallout('BLOCK WALL!', '背面ジャンプブロック！', '#f97316', 750);
      }
      break;
    }

    case 'ROLE_SWITCHED': {
      if (ev.team === 'player' && ev.role) {
        playerTeam.setActiveRole(ev.role);
        if (isLiveMatch) {
          soundFX.playUiTap('switch');
        }
        const desc = ev.role === 'killer' ? 'ネット際ブロッカーへ切替' : '後方レシーバーへ切替';
        hud.showCallout(ev.role.toUpperCase(), desc, '#818cf8', 700);
      }
      break;
    }

    case 'NET_HIT': {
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
        hud.showCallout('NET CORD!', 'ネット上端をかすめてイン！', '#fde047', 950);
      }
      break;
    }

    case 'BLOCK_COLLISION': {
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
        hud.setMode('defense');
        hud.showCallout(
          'STUFF BLOCK!',
          ev.blockingTeam === 'player' ? '相手の強打を完全ブロック！' : '正面ブロックに跳ね返された！',
          ev.blockingTeam === 'player' ? '#38bdf8' : '#ef4444',
          1200
        );
      } else if (ev.outcome === 'one_touch') {
        sceneManager.spawnImpactEffect(ev.position, {
          intensity: 0.92,
          color: 0xfef08a,
          secondaryColor: 0xf59e0b,
          direction: reboundDir,
        });
        sceneManager.triggerHitstop(0.045);
        sceneManager.triggerCameraShake(0.11, 0.14);
        hud.showCallout('ONE TOUCH!', 'ブロックで減速上昇', '#fbbf24', 1000);
      } else if (ev.outcome === 'blast_through') {
        sceneManager.spawnImpactEffect(ev.position, {
          intensity: 1.6,
          color: 0xfde047,
          secondaryColor: 0xf43f5e,
          direction: reboundDir,
        });
        sceneManager.triggerHitstop(CAMERA.HITSTOP_DURATION);
        sceneManager.triggerCameraShake(0.23, 0.22);
        hud.showCallout('BLAST THROUGH!', 'POW差で浅いブロックを粉砕！', '#f43f5e', 1200);
      }

      // ブロックが自陣に残った場合は1タッチ消費済み → 自陣2タッチ目（トス）へ即座に切替
      if (
        (ev.outcome === 'one_touch' || ev.outcome === 'blast_through') &&
        ev.blockingTeam === 'player'
      ) {
        localState.pendingPlayerToss = null;
        playerTeam.autoSelectForTouch(1, ev.trajectory.target);
        hud.setMode('toss');
        hud.setStatus('BLOCK 1st → 2nd TOSS', 'feeder');
      }
      break;
    }

    case 'POINT_SCORED': {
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
      }

      const sideText = ev.winner === 'player' ? 'YOU POINT!' : 'CPU POINT';
      const subText = `${sideText}   ${ev.scores.player} - ${ev.scores.opponent}`;
      hud.showCutIn(ev.title, subText, ev.color, 1650);
      break;
    }

    case 'SET_ENDED': {
      hud.updateScoreboard(ev.snapshot);
      if (isLiveMatch) {
        soundFX.playWhistle('set_end');
        soundFX.playCrowdCheer(1.15, ev.winner === 'player');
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
      hud.updateScoreboard(ev.snapshot);
      hud.setMode('idle');
      hud.hideMatchResult();
      localState.appMode = 'menu';

      soundFX.playWhistle('match_end');
      soundFX.playCrowdCheer(1.28, ev.snapshot.matchWinner === 'player');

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

/* ==========================================================================
 * 自陣プレイヤーの自動接触判定（レシーブ・トス確定・HUD更新）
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

  // 1. 相手陣から自陣へ向かう球（1タッチ目レシーブ or ネット際ブロック）
  if (snap.rallyTouchTeam === 'player' && snap.touchCount === 0) {
    const active = playerTeam.getActiveAthlete();
    hud.updateDefenseState(Math.abs(active.position.z) < PHYSICS.BLOCK_ZONE_Z, active.role);

    if (sample.z > 0.15 && sample.vy < 0 && sample.y <= 1.15) {
      const reach = localState.manualReceiveBoost > 0 ? REACH.RECEIVE + 0.55 : REACH.RECEIVE;
      const candidates = [
        active,
        ...['tekong', 'feeder', 'killer']
          .map((r) => playerTeam.getAthlete(r))
          .filter((a) => a !== active),
      ];

      for (const candidate of candidates) {
        const distBall = Math.hypot(candidate.position.x - sample.x, candidate.position.z - sample.z);
        const distTarget = Math.hypot(
          candidate.position.x - snap.trajectory.target.x,
          candidate.position.z - snap.trajectory.target.z
        );
        const tecBonus = candidate.getReceiveReachBonus();
        const effReach = (candidate === active ? reach : REACH.RECEIVE * 0.78) + tecBonus;
        if (distBall <= effReach || distTarget <= effReach) {
          localState.manualReceiveBoost = 0;
          matchEngine.dispatchAction(
            { type: 'RECEIVE', team: 'player', role: candidate.role },
            actorsSnapshot
          );
          return;
        }
      }
    }
    return;
  }

  // 2. 自陣2タッチ目（feederへレシーブ球飛来中：スワイプトス or 下降時自動高トス）
  if (snap.rallyTouchTeam === 'player' && snap.touchCount === 1) {
    const feeder = playerTeam.getAthlete('feeder');
    const dist = Math.hypot(feeder.position.x - sample.x, feeder.position.z - sample.z);
    if (sample.vy < 0 && sample.y <= 1.3 && dist <= REACH.TOSS) {
      const tossData = localState.pendingPlayerToss || {
        flightTime: 1.48,
        peakY: 4.05,
        heightRatio: 0.9,
        targetX: 0,
        targetZ: 0.92,
        typeLabel: 'HIGH LOB (AUTO)',
        courseLabel: 'CENTER',
      };
      localState.pendingPlayerToss = null;
      matchEngine.dispatchAction(
        { type: 'TOSS', team: 'player', role: 'feeder', tossData },
        actorsSnapshot
      );
    }
    return;
  }

  // 3. 自陣3タッチ目（トス滞空中：TAP/SCISSORS/ROLLING HUD更新＆予備動作ホーミング）
  if (snap.rallyTouchTeam === 'player' && snap.touchCount === 2) {
    tpsCamera.updateAttackBallHint(sample);

    const killer = playerTeam.getAthlete('killer');
    const distBall = Math.hypot(killer.position.x - sample.x, killer.position.z - sample.z);
    const distSpot = snap.tossTarget
      ? Math.hypot(killer.position.x - snap.tossTarget.x, killer.position.z - snap.tossTarget.z)
      : distBall;
    const inReach = Math.min(distBall, distSpot) <= REACH.ATTACK;

    hud.updateAttackState(sample.y, inReach && !snap.pendingAttack);

    if (snap.pendingAttack && snap.pendingAttack.team === 'player') {
      const homing = 1 - Math.exp(-10 * dt);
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
  // 画面左のタイトルメニューを避け、3D選手群を右側へ美しくフレーミング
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
    onStartMatch: (payload) => startTourMatch(payload),
    onLineupChanged: (lineupCharacters) => applyPlayerLineupToCourt(lineupCharacters),
    onReturnToMenu: () => {
      localState.appMode = 'menu';
      hud.setMode('idle');
      hud.hideMatchResult();
      ballRenderer.clearTrail();
      ballRenderer.hideLandingRing();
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

function animate() {
  requestAnimationFrame(animate);

  const rawDt = Math.min(clock.getDelta(), 0.05);
  const { simDt } = sceneManager.stepFrame(rawDt);

  if (localState.appMode !== 'match') {
    updateMenuBackground(rawDt);
    sceneManager.render();
    return;
  }

  if (simDt > 0) {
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

    // 3. プレイヤー側タッチ判定・HUD更新
    updatePlayerGameplay(simDt, snap, actorsSnapshot);

    // 4. 自陣3人の移動＆陣形AI更新
    const isServeLocked =
      (snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS) &&
      snap.servingTeam === 'player';
    const isAttackLocked = Boolean(snap.pendingAttack && snap.pendingAttack.team === 'player');
    const moveVec =
      isServeLocked || isAttackLocked
        ? { x: 0, z: 0, magnitude: 0 }
        : inputAdapter.getMoveVector();

    const isServePhase =
      snap.state === MATCH_STATES.SERVE_WAIT || snap.state === MATCH_STATES.SERVE_TOSS;

    let teamPhase = isServePhase ? 'serve_hold' : 'idle';
    if (snap.state === MATCH_STATES.RALLY) {
      if (snap.rallyTouchTeam === 'player') {
        teamPhase =
          snap.touchCount === 0 ? 'incoming' : snap.touchCount === 1 ? 'to_feeder' : 'to_killer';
      } else {
        teamPhase = 'attack_flight';
      }
    }

    playerTeam.update(simDt, moveVec, {
      phase: teamPhase,
      touchCount: snap.rallyTouchTeam === 'player' ? snap.touchCount : 0,
      ballPos: activeBallPos,
      ballTarget: snap.trajectory ? snap.trajectory.target : null,
      tossTarget: snap.tossTarget,
      serveFormation: isServePhase ? matchEngine.getServeFormation('player') : null,
    });

    // 5. 相手3人チーム本格CPU思考AI更新
    cpuBrain.update(simDt, snap, actorsSnapshot);

    // 6. 動的TPSカメラ追従
    const activeAthlete = playerTeam.getActiveAthlete();
    tpsCamera.update(activeAthlete.position, simDt, activeAthlete.velocity);
  }

  sceneManager.render();
}

animate();
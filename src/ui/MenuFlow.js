/**
 * SEPAK TAKRAW 3D — Broadcast-Grade Sports Menu Flow & Persistent Save Manager
 *
 * 画面構成:
 *  - title  : 3Dライブ背景を活かす左レール型タイトル＋中継ティッカー＋操作ガイド
 *  - tour   : 6カ国ワールドツアー（各国SVGフラッグ・攻略スカウティング・3選手比較）
 *  - team   : タップ式ハーフコート戦術図＋リアルタイムSVG4軸レーダーチャート育成
 *  - result : スポーツ中継フルタイム・スコアボード＆EXP精算画面
 */

import { AuthService } from '../core/AuthService.js';
import { MINIGAME_DEFS, getMinigameDef } from '../minigame/minigameConfig.js';

const SAVE_STORAGE_KEY = 'sepak_takraw_3d_save_v1';
const MINIGAME_RANK_STORAGE_KEY = 'sepak_takraw_3d_mg_rankings_v1';
const STAT_KEYS = ['POW', 'JMP', 'SPD', 'FLX'];
const ROLES = ['tekong', 'feeder', 'killer'];
const MAX_STAT_VALUE = 100;
const INITIAL_BONUS_EXP = 150;
const DEBUG_UNLOCK_ALL_STAGES = false; // デバッグ用：false で通常の開放判定に戻す
const DEBUG_UNLOCK_ALL_CHARACTERS = false; // デバッグ用：true で全キャラ解放（false で通常の解放判定に戻す）

const ROLE_META = Object.freeze({
  tekong: { label: 'TEKONG', short: 'TK', ja: 'サーバー / 後衛', color: '#E8B931' },
  feeder: { label: 'FEEDER', short: 'FD', ja: 'トサー / 左前衛', color: '#38D9A9' },
  killer: { label: 'KILLER', short: 'KL', ja: 'アタッカー / 右前衛', color: '#FF4D4F' },
});

const STAT_META = Object.freeze({
  POW: { label: 'POW', desc: '球速・サーブ・ブロック突破', color: '#FF4D4F' },
  JMP: { label: 'JMP', desc: '最高打点・ブロック高', color: '#E8B931' },
  SPD: { label: 'SPD', desc: '移動・ブロック寄せ', color: '#38D9A9' },
  FLX: { label: 'FLX', desc: '反射・QTE許容幅・精度', color: '#60A5FA' },
});

const STAGE_BASE_EXP = Object.freeze([180, 280, 380, 500, 640, 850, 1200]);
const SURVIVAL_REWARD_MILESTONES = Object.freeze([4, 6, 8, 10, 12, 14, 16]);
const SURVIVAL_MILESTONE_BONUS_EXP = Object.freeze({
  4: 200,
  6: 250,
  8: 300,
  10: 400,
  12: 600,
  14: 800,
  16: 1000,
});
const SURVIVAL_MAX_MULT_BONUS = 3.0; // 最大 ×4.0（16連勝到達時）
const SURVIVAL_MULT_STEP = 0.2;

const TITLES = Object.freeze([
  // 初期・通算勝利（連勝モード含む）
  { id: 'cyber_rookie', name: 'はじめまして', cond: '初期解放', color: '#939AA8' },
  { id: 'win_1', name: '超！新星', cond: '通算1勝を達成', color: '#38D9A9' },
  { id: 'win_10', name: '10勝', cond: '通算10勝を達成', color: '#38D9A9' },
  { id: 'win_100', name: '電脳セパの覇王', cond: '通算100勝を達成', color: '#E8B931' },
  { id: 'win_500', name: '電脳王セパタクロードラゴン', cond: '通算500勝を達成', color: '#C6F91F' },

  // 累計テクニカル（各100得点）
  { id: 'rolling_100', name: 'ローリンガー', cond: 'ローリング累計100得点', color: '#E8B931' },
  { id: 'scissors_100', name: 'シザースニキ', cond: 'シザース累計100得点', color: '#FB923C' },
  { id: 'block_100', name: 'モンブラン', cond: 'ブロック累計100得点', color: '#60A5FA' },
  { id: 'ace_100', name: 'ビッグサーバー', cond: 'サービスエース累計100本', color: '#F472B6' },

  // ステージ撃破
  { id: 'world_champ', name: 'タイを統べるもの', cond: 'タイ代表（ST.6）を撃破', color: '#F59E0B' },
  { id: 'galaxy_hero', name: '宇宙を統べるもの', cond: '宇宙からの刺客（ST.7）を撃破', color: '#A855F7' },

  // 各国ステージ 0失点（完封）勝利
  { id: 'shutout_stage_1_local', name: '地元最強', cond: 'ST.1（ローカル大会）を0失点で勝利', color: '#2DD4BF' },
  { id: 'shutout_stage_2_japan', name: '日本特攻', cond: 'ST.2（vs日本）を0失点で勝利', color: '#60A5FA' },
  { id: 'shutout_stage_3_indonesia', name: '俺＞インドネシア', cond: 'ST.3（vsインドネシア）を0失点で勝利', color: '#F87171' },
  { id: 'shutout_stage_4_korea', name: '세팍타크로', cond: 'ST.4（vs韓国）を0失点で勝利', color: '#93C5FD' },
  { id: 'shutout_stage_5_malaysia', name: 'マレーシアの英雄', cond: 'ST.5（vsマレーシア）を0失点で勝利', color: '#FACC15' },
  { id: 'shutout_stage_6_thailand', name: 'เซปักตะกร้อ', cond: 'ST.6（vsタイ）を0失点で勝利', color: '#C6F91F' },
  { id: 'shutout_stage_7_alien', name: 'チーター', cond: 'ST.7（vs宇宙からの刺客）を0失点で勝利', color: '#C084FC' },

  // 育成（OVR 100 達成人数）
  { id: 'ovr100_1', name: '限界突破', cond: 'OVR 100 の選手を1人育成', color: '#FDE047' },
  { id: 'ovr100_3', name: '最強の三人', cond: 'OVR 100 の選手を3人育成', color: '#F59E0B' },
  { id: 'ovr100_all', name: 'やりすぎ', cond: '全キャラクターを OVR 100 に育成', color: '#C6F91F' },

  // オンライン対戦（STEP 12 連動）
  { id: 'online_match_50', name: '電脳', cond: 'オンライン対戦を50試合プレイ', color: '#38BDF8' },
  { id: 'online_win_50', name: '超！電脳王', cond: 'オンライン対戦で50勝を達成', color: '#F43F5E' },

  // 連勝チャレンジ
  { id: 'survival_5', name: '連勝', cond: '連勝チャレンジで5連勝を達成', color: '#38D9A9' },
  { id: 'survival_10', name: '電脳サバイバー', cond: '連勝チャレンジで10連勝を達成', color: '#C6F91F' },
]);
/* ============================================================================
 * カスタムSVGアセット群（絵文字ゼロ・高精細ベクター統一）
 * ============================================================================ */

function toCssColor(val, fallback = '#2A2F3A') {
  if (typeof val === 'string' && val.trim()) return val;
  if (typeof val === 'number' && Number.isFinite(val)) {
    return `#${Math.max(0, Math.min(0xffffff, Math.floor(val))).toString(16).padStart(6, '0')}`;
  }
  return fallback;
}

function svgTakrawEmblem(size = 28) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="currentColor" stroke-width="2.2"/>
      <ellipse cx="20" cy="20" rx="17" ry="6.8" stroke="currentColor" stroke-width="1.6"/>
      <ellipse cx="20" cy="20" rx="17" ry="6.8" transform="rotate(60 20 20)" stroke="currentColor" stroke-width="1.6"/>
      <ellipse cx="20" cy="20" rx="17" ry="6.8" transform="rotate(120 20 20)" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="20" cy="20" r="3.4" fill="currentColor"/>
    </svg>
  `;
}

function svgLock(size = 13) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7.5" rx="1.2" stroke="currentColor" stroke-width="1.6"/>
      <path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" stroke="currentColor" stroke-width="1.6"/>
    </svg>
  `;
}

function svgCheck(size = 12) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8.5L6.4 11.8L13.2 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/>
    </svg>
  `;
}

function svgArrowRight(size = 15) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 8H13M9 3.5L13.5 8L9 12.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="square"/>
    </svg>
  `;
}

function svgArrowLeft(size = 14) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M13.5 8H3M7 3.5L2.5 8L7 12.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="square"/>
    </svg>
  `;
}

function svgCrown(size = 15) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M2.5 14.5L4 6.5L8.2 10L10 4.5L11.8 10L16 6.5L17.5 14.5H2.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="miter"/>
      <path d="M3 16.8H17" stroke="currentColor" stroke-width="1.7"/>
    </svg>
  `;
}

function svgFlag(countryCode, accentColor, trimColor) {
  const code = String(countryCode || '').toUpperCase();
  const accent = toCssColor(accentColor, '#E8B931');
  const trim = toCssColor(trimColor, '#F4F3EE');

  if (code === 'JPN' || code === 'JP') {
    return `
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#F4F3EE"/>
        <circle cx="18" cy="12" r="6.4" fill="#BC002D"/>
      </svg>`;
  }
  if (code === 'IDN' || code === 'INA' || code === 'ID') {
    return `
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="12" fill="#CE1126"/>
        <rect y="12" width="36" height="12" fill="#F4F3EE"/>
      </svg>`;
  }
  if (code === 'KOR' || code === 'KR') {
    return `
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#F4F3EE"/>
        <path d="M18 6.5A5.5 5.5 0 0 1 23.5 12H12.5A5.5 5.5 0 0 1 18 6.5Z" fill="#CD2E3A"/>
        <path d="M18 17.5A5.5 5.5 0 0 1 12.5 12H23.5A5.5 5.5 0 0 1 18 17.5Z" fill="#0047A0"/>
        <path d="M6 5L10 9M6 19L10 15M30 5L26 9M30 19L26 15" stroke="#111827" stroke-width="1.6"/>
      </svg>`;
  }
  if (code === 'MYS' || code === 'MAS' || code === 'MY') {
    return `
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#F4F3EE"/>
        <rect y="0" width="36" height="3.4" fill="#CC0001"/>
        <rect y="6.8" width="36" height="3.4" fill="#CC0001"/>
        <rect y="13.6" width="36" height="3.4" fill="#CC0001"/>
        <rect y="20.4" width="36" height="3.6" fill="#CC0001"/>
        <rect width="17" height="13.6" fill="#010066"/>
        <circle cx="7.4" cy="6.8" r="3.8" fill="#FFCC00"/>
        <circle cx="8.9" cy="6.8" r="3.1" fill="#010066"/>
        <circle cx="12.2" cy="6.8" r="1.5" fill="#FFCC00"/>
      </svg>`;
  }
  if (code === 'THA' || code === 'TH') {
    return `
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#A51931"/>
        <rect y="4" width="36" height="16" fill="#F4F3EE"/>
        <rect y="8" width="36" height="8" fill="#2D2A4A"/>
      </svg>`;
  }
  return `
    <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
      <rect width="36" height="24" fill="#141820"/>
      <polygon points="0,24 14,0 24,0 10,24" fill="${accent}"/>
      <polygon points="22,24 36,0 36,10 28,24" fill="${trim}" opacity="0.85"/>
    </svg>`;
}

function svgRadarChart(currentStats, previewStats, hasPending) {
  const cx = 110;
  const cy = 96;
  const radius = 64;
  const stepDeg = 360 / STAT_KEYS.length;

  const getPoint = (idx, ratio) => {
    const angle = ((-90 + idx * stepDeg) * Math.PI) / 180;
    return [
      +(cx + Math.cos(angle) * radius * ratio).toFixed(1),
      +(cy + Math.sin(angle) * radius * ratio).toFixed(1),
    ];
  };

  const toPoly = (vals) =>
    STAT_KEYS.map((k, i) => {
      const ratio = Math.max(0.15, Math.min(1, (vals[k] || 50) / 99));
      return getPoint(i, ratio).join(',');
    }).join(' ');

  const gridPolys = [0.25, 0.5, 0.75, 1.0]
    .map((r) => {
      const pts = STAT_KEYS.map((_, i) => getPoint(i, r).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(244,243,238,${r === 1 ? '0.26' : '0.11'})" stroke-width="1"/>`;
    })
    .join('');

  const axes = STAT_KEYS.map((_, i) => {
    const [x, y] = getPoint(i, 1);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(244,243,238,0.12)" stroke-width="1"/>`;
  }).join('');

  const curPts = toPoly(currentStats);
  const prevPts = toPoly(previewStats);

  const curDots = STAT_KEYS.map((k, i) => {
    const [x, y] = getPoint(i, Math.max(0.15, Math.min(1, (currentStats[k] || 50) / 99)));
    return `<circle cx="${x}" cy="${y}" r="2.8" fill="#E8B931"/>`;
  }).join('');

  const previewDots = hasPending
    ? STAT_KEYS.map((k, i) => {
        if ((previewStats[k] || 0) <= (currentStats[k] || 0)) return '';
        const [x, y] = getPoint(i, Math.max(0.15, Math.min(1, (previewStats[k] || 50) / 99)));
        return `<circle cx="${x}" cy="${y}" r="3.5" fill="#C6F91F" stroke="#090B0E" stroke-width="1.2"/>`;
      }).join('')
    : '';

  const labels = STAT_KEYS.map((k, i) => {
    const [lx, ly] = getPoint(i, 1.27);
    const val = previewStats[k];
    const diff = val - currentStats[k];
    return `
      <g class="st-radar-label">
        <text x="${lx}" y="${ly - 2}" text-anchor="middle" fill="rgba(244,243,238,0.68)" font-size="9.5" font-weight="800" letter-spacing="0.08em">${k}</text>
        <text x="${lx}" y="${ly + 9}" text-anchor="middle" fill="${diff > 0 ? '#C6F91F' : '#F4F3EE'}" font-size="11.5" font-weight="800">${val}</text>
      </g>
    `;
  }).join('');

  return `
    <svg class="st-radar-svg" viewBox="0 0 220 192" aria-label="選手能力4軸レーダーチャート">
      ${gridPolys}
      ${axes}
      ${
        hasPending
          ? `<polygon class="st-radar-poly" points="${prevPts}" fill="rgba(198,249,31,0.22)" stroke="#C6F91F" stroke-width="2" stroke-linejoin="miter"/>`
          : ''
      }
      <polygon class="st-radar-poly" points="${curPts}" fill="rgba(232,185,49,0.26)" stroke="#E8B931" stroke-width="2" stroke-linejoin="miter"/>
      ${curDots}
      ${previewDots}
      ${labels}
    </svg>
  `;
}

export class MenuFlow {
  constructor({
    characters = [],
    stages = [],
    onStartMatch,
    onLineupChanged = null,
    onReturnToMenu = null,
    onScreenChanged = null,
    onAuthChanged = null,
    getMatchSnapshot = null,
    onStartMinigame = null,
    isMinigameActive = null,
    onlineController = null,
  }) {
    this.characters = characters;
    this.stages = stages;
    this.charMap = new Map(characters.map((c) => [c.id, c]));
    this.stageMap = new Map(stages.map((s) => [s.id, s]));

    this.onStartMatch = onStartMatch;
    this.onLineupChanged = onLineupChanged;
    this.onReturnToMenu = onReturnToMenu;
    this.onScreenChanged = onScreenChanged;
    this.onAuthChanged = onAuthChanged;
    this.getMatchSnapshot = getMatchSnapshot;
    this.onStartMinigame = onStartMinigame;
    this.isMinigameActive = isMinigameActive;
    this.onlineController = onlineController;
    this.lastMinigameResult = null;
    this.lastOnlineResult = null;

    this.onlineUi = {
      tab: 'create', // 'create' | 'join'
      ruleMode: 'training', // 'training' | 'flat'
      stageId: stages[1]?.id || stages[0]?.id || 'stage_2_japan',
      roomCodeInput: '',
      joinCodeInput: '',
      guestNameInput: '',
      statusMessage: '',
      errorMessage: '',
      isSubmitting: false,
    };

    this.auth = new AuthService({
      onSyncError: (msg, { status } = {}) => {
        if (status === 401) {
          this._syncAfterAuthChange(this._loadGuestSave(), { pushToRemote: false });
          this.showToast('セッションが切れました。再ログインしてください。', '#FF4D4F');
        } else {
          this.showToast(msg, '#E8B931');
        }
      },
    });
    this.saveData = this._loadSave();
    this.currentScreen = 'title';
    this.selectedStageIndex = Math.min(
      this.saveData.highestUnlockedStageIndex,
      Math.max(0, this.stages.length - 1)
    );
    this.selectedRole = 'killer';
    this.pendingDeltas = this._emptyStatBlock();
    this.lastResultData = null;
    this.currentSurvivalStreak = 0;
    this._toastTimer = null;

    this._injectStyles();
    this._mountDOM();
    this.showScreen('title');
    this._hydrateRemoteSession();
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && this.currentScreen !== 'playing') {
          void this._hydrateRemoteSession();
        }
      });
    }
  }

  /* ========================================================================
   * セーブデータ（localStorage 自動保存・読込・マイグレーション・初期化）
   * ======================================================================== */

  _emptyStatBlock() {
    return { POW: 0, JMP: 0, SPD: 0, FLX: 0 };
  }

  _createDefaultSave() {
    const defaultUnlocked = this.characters
      .filter((c) => c.unlockedByDefault)
      .map((c) => c.id);

    const pickDefault = (role) => {
      const found = this.characters.find((c) => c.unlockedByDefault && c.role === role);
      return found ? found.id : this.characters[0]?.id || '';
    };

    return {
      version: 2,
      exp: INITIAL_BONUS_EXP,
      highestUnlockedStageIndex: 0,
      clearedStageIds: [],
      unlockedCharacterIds: defaultUnlocked,
      lineup: {
        tekong: pickDefault('tekong'),
        feeder: pickDefault('feeder'),
        killer: pickDefault('killer'),
      },
      statUpgrades: {},
      customUniform: {
        enabled: false,
        jerseyColor: '#1d4ed8',
        jerseyTrimColor: '#f8fafc',
        shortsColor: '#0f172a',
        sockColor: '#f1f5f9',
        shoeColor: '#f8fafc',
      },
      unlockedTitleIds: ['cyber_rookie'],
      equippedTitleId: 'cyber_rookie',
      careerStats: {
        rolling: 0,
        scissors: 0,
        block: 0,
        ace: 0,
      },
      shutoutStageIds: [],
      online: { matches: 0, wins: 0 },
      records: { wins: 0, losses: 0 },
      bestSurvivalStreak: 0,
      minigameBestScores: {
        attack_strikeout: 0,
        serve_receive: 0,
        target_toss: 0,
      },
      claimedMinigameRewards: [],
    };
  }

  _normalizeSaveData(parsed) {
    const fallback = this._createDefaultSave();
    if (!parsed || typeof parsed !== 'object') return fallback;

    const unlockedSet = new Set([
      ...fallback.unlockedCharacterIds,
      ...(Array.isArray(parsed.unlockedCharacterIds) ? parsed.unlockedCharacterIds : []),
    ]);
    const bestStreakForUnlock = Math.max(0, Number(parsed.bestSurvivalStreak) || 0);
    for (const ch of this.characters) {
      if (
        ch.unlockCondition?.type === 'survival_streak' &&
        bestStreakForUnlock >= (Number(ch.unlockCondition.value) || Infinity)
      ) {
        unlockedSet.add(ch.id);
      }
    }
    const mgBest = {
      attack_strikeout: Math.max(0, Math.floor(Number(parsed.minigameBestScores?.attack_strikeout) || 0)),
      serve_receive: Math.max(0, Math.floor(Number(parsed.minigameBestScores?.serve_receive) || 0)),
      target_toss: Math.max(0, Math.floor(Number(parsed.minigameBestScores?.target_toss) || 0)),
    };
    for (const def of MINIGAME_DEFS) {
      for (const r of def.rewards) {
        if ((mgBest[def.id] || 0) >= r.score && this.charMap.has(r.characterId)) {
          unlockedSet.add(r.characterId);
        }
      }
    }
    const validUnlocked = [...unlockedSet].filter((id) => this.charMap.has(id));

    const lineup = { ...fallback.lineup };
    for (const role of ROLES) {
      const candidateId = parsed.lineup?.[role];
      const char = this.charMap.get(candidateId);
      if (
        char &&
        char.role === role &&
        (DEBUG_UNLOCK_ALL_CHARACTERS || unlockedSet.has(candidateId))
      ) {
        lineup[role] = candidateId;
      }
    }

    const clearedStageIds = Array.isArray(parsed.clearedStageIds)
      ? parsed.clearedStageIds.filter((id) => this.stageMap.has(id))
      : [];

    const maxIdx = Math.max(0, this.stages.length - 1);
    const highestUnlockedStageIndex = Math.max(
      0,
      Math.min(
        maxIdx,
        Number.isFinite(parsed.highestUnlockedStageIndex)
          ? parsed.highestUnlockedStageIndex
          : 0
      )
    );

    const statUpgrades = {};
    if (parsed.statUpgrades && typeof parsed.statUpgrades === 'object') {
      for (const [cid, ups] of Object.entries(parsed.statUpgrades)) {
        if (!this.charMap.has(cid) || !ups || typeof ups !== 'object') continue;
        statUpgrades[cid] = {
          POW: Math.max(0, Number(ups.POW) || 0),
          JMP: Math.max(0, Number(ups.JMP) || 0),
          SPD: Math.max(0, Number(ups.SPD) || 0),
          FLX: Math.max(
            0,
            Number(ups.FLX) ||
              Math.round(((Number(ups.TEC) || 0) + (Number(ups.SRV) || 0)) * 0.5)
          ),
        };
      }
    }

    return {
      version: 2,
      exp: Math.max(0, Math.floor(Number(parsed.exp) || 0)),
      highestUnlockedStageIndex,
      clearedStageIds,
      unlockedCharacterIds: validUnlocked,
      lineup,
      statUpgrades,
      customUniform: {
        ...fallback.customUniform,
        ...(parsed.customUniform && typeof parsed.customUniform === 'object'
          ? parsed.customUniform
          : {}),
      },
      unlockedTitleIds:
        Array.isArray(parsed.unlockedTitleIds) && parsed.unlockedTitleIds.length
          ? [...new Set(['cyber_rookie', ...parsed.unlockedTitleIds])]
          : ['cyber_rookie'],
      equippedTitleId:
        typeof parsed.equippedTitleId === 'string' &&
        TITLES.some((t) => t.id === parsed.equippedTitleId)
          ? parsed.equippedTitleId
          : 'cyber_rookie',
      careerStats: {
        rolling: Math.max(0, Number(parsed.careerStats?.rolling) || 0),
        scissors: Math.max(0, Number(parsed.careerStats?.scissors) || 0),
        block: Math.max(0, Number(parsed.careerStats?.block) || 0),
        ace: Math.max(0, Number(parsed.careerStats?.ace) || 0),
      },
      bestSurvivalStreak: Math.max(0, Number(parsed.bestSurvivalStreak) || 0),
      records: {
        wins: Math.max(0, Number(parsed.records?.wins) || 0),
        losses: Math.max(0, Number(parsed.records?.losses) || 0),
      },
      shutoutStageIds: Array.isArray(parsed.shutoutStageIds)
        ? parsed.shutoutStageIds.filter((id) => this.stageMap.has(id))
        : [],
      online: {
        matches: Math.max(0, Number(parsed.online?.matches) || 0),
        wins: Math.max(0, Number(parsed.online?.wins) || 0),
      },
      minigameBestScores: mgBest,
      claimedMinigameRewards: Array.isArray(parsed.claimedMinigameRewards)
        ? [...new Set(parsed.claimedMinigameRewards.filter((k) => typeof k === 'string'))]
        : [],
    };
  }

  _loadGuestSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return this._createDefaultSave();
      return this._normalizeSaveData(JSON.parse(raw));
    } catch {
      return this._createDefaultSave();
    }
  }

  _loadSave() {
    if (this.auth?.isLoggedIn()) {
      const accountSave = this.auth.getCurrentAccountSaveData();
      return accountSave ? this._normalizeSaveData(accountSave) : this._createDefaultSave();
    }
    return this._loadGuestSave();
  }

  _persistSave({ immediate = false } = {}) {
    if (this.auth?.isLoggedIn()) {
      this.auth.saveCurrentAccountData(this.saveData, { immediate });
      return;
    }
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore storage quota / private mode errors
    }
  }

  async _hydrateRemoteSession({ notify = false } = {}) {
    if (!this.auth?.isRemoteMode() || !this.auth.isLoggedIn()) return;
    if (this.auth.hasPendingRemoteSave()) return;

    const res = await this.auth.syncFromServer();
    if (res.skipped) return;

    if (res.sessionExpired) {
      this._syncAfterAuthChange(this._loadGuestSave(), { pushToRemote: false });
      this.showToast('セッションが切れました。再ログインしてください。', '#FF4D4F');
      return;
    }

    if (!res.ok) {
      if (notify) this.showToast(res.error || '同期に失敗しました。', '#E8B931');
      return;
    }

    if (res.rawSaveData) {
      this._syncAfterAuthChange(res.rawSaveData, { pushToRemote: false });
    }
    if (notify) this.showToast('クラウドの最新データを同期しました。', '#C6F91F');
  }

  _syncAfterAuthChange(nextSaveData, { pushToRemote = true, immediate = false } = {}) {
    this.saveData = this._normalizeSaveData(nextSaveData);
    this.pendingDeltas = this._emptyStatBlock();
    this.currentSurvivalStreak = 0;
    this.selectedStageIndex = Math.min(
      this.saveData.highestUnlockedStageIndex,
      Math.max(0, this.stages.length - 1)
    );
    if (pushToRemote) {
      this._persistSave({ immediate });
    } else {
      this.auth.updateLocalSessionCache(this.saveData);
    }
    if (this.onLineupChanged) {
      this.onLineupChanged(this.getActiveLineupCharacters());
    }
    if (this.onAuthChanged) {
      this.onAuthChanged(this.getAuthProfile());
    }
    this._renderCurrentScreen();
  }

  _hasMeaningfulGuestProgress(saveData) {
    if (!saveData) return false;
    return (
      (saveData.records?.wins || 0) > 0 ||
      (saveData.records?.losses || 0) > 0 ||
      (saveData.bestSurvivalStreak || 0) > 0 ||
      (saveData.clearedStageIds?.length || 0) > 0 ||
      (saveData.exp || 0) !== INITIAL_BONUS_EXP ||
      Object.keys(saveData.statUpgrades || {}).length > 0
    );
  }

  _mergeSaveData(accountSave, guestSave) {
    const base = this._normalizeSaveData(accountSave);
    const guest = this._normalizeSaveData(guestSave);

    const mergedUpgrades = { ...base.statUpgrades };
    for (const [cid, ups] of Object.entries(guest.statUpgrades || {})) {
      const cur = mergedUpgrades[cid] || this._emptyStatBlock();
      mergedUpgrades[cid] = {
        POW: Math.max(cur.POW || 0, ups.POW || 0),
        JMP: Math.max(cur.JMP || 0, ups.JMP || 0),
        SPD: Math.max(cur.SPD || 0, ups.SPD || 0),
        FLX: Math.max(cur.FLX || 0, ups.FLX || 0),
      };
    }

    return this._normalizeSaveData({
      ...base,
      exp: Math.max(base.exp || 0, guest.exp || 0),
      highestUnlockedStageIndex: Math.max(
        base.highestUnlockedStageIndex || 0,
        guest.highestUnlockedStageIndex || 0
      ),
      clearedStageIds: [...new Set([...(base.clearedStageIds || []), ...(guest.clearedStageIds || [])])],
      unlockedCharacterIds: [
        ...new Set([...(base.unlockedCharacterIds || []), ...(guest.unlockedCharacterIds || [])]),
      ],
      unlockedTitleIds: [
        ...new Set([...(base.unlockedTitleIds || []), ...(guest.unlockedTitleIds || [])]),
      ],
      shutoutStageIds: [
        ...new Set([...(base.shutoutStageIds || []), ...(guest.shutoutStageIds || [])]),
      ],
      statUpgrades: mergedUpgrades,
      careerStats: {
        rolling: Math.max(base.careerStats?.rolling || 0, guest.careerStats?.rolling || 0),
        scissors: Math.max(base.careerStats?.scissors || 0, guest.careerStats?.scissors || 0),
        block: Math.max(base.careerStats?.block || 0, guest.careerStats?.block || 0),
        ace: Math.max(base.careerStats?.ace || 0, guest.careerStats?.ace || 0),
      },
      records: {
        wins: Math.max(base.records?.wins || 0, guest.records?.wins || 0),
        losses: Math.max(base.records?.losses || 0, guest.records?.losses || 0),
      },
      online: {
        matches: Math.max(base.online?.matches || 0, guest.online?.matches || 0),
        wins: Math.max(base.online?.wins || 0, guest.online?.wins || 0),
      },
      bestSurvivalStreak: Math.max(base.bestSurvivalStreak || 0, guest.bestSurvivalStreak || 0),
      minigameBestScores: {
        attack_strikeout: Math.max(
          base.minigameBestScores?.attack_strikeout || 0,
          guest.minigameBestScores?.attack_strikeout || 0
        ),
        serve_receive: Math.max(
          base.minigameBestScores?.serve_receive || 0,
          guest.minigameBestScores?.serve_receive || 0
        ),
        target_toss: Math.max(
          base.minigameBestScores?.target_toss || 0,
          guest.minigameBestScores?.target_toss || 0
        ),
      },
      claimedMinigameRewards: [
        ...new Set([
          ...(base.claimedMinigameRewards || []),
          ...(guest.claimedMinigameRewards || []),
        ]),
      ],
    });
  }

  getAuthProfile() {
    const account = this.auth?.getCurrentAccount() || null;
    return {
      isLoggedIn: Boolean(account),
      playerName: account?.playerName || 'GUEST',
      hasRecoveryEmail: Boolean(account?.hasRecoveryEmail),
      recoveryEmail: account?.recoveryEmail || '',
    };
  }

  resetSaveData() {
    if (!this.auth?.isLoggedIn()) {
      try {
        window.localStorage.removeItem(SAVE_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    this.saveData = this._createDefaultSave();
    this.selectedStageIndex = 0;
    this.pendingDeltas = this._emptyStatBlock();
    this._persistSave({ immediate: true });
    if (this.onLineupChanged) {
      this.onLineupChanged(this.getActiveLineupCharacters());
    }
    this._renderCurrentScreen();
    this.showToast('SAVE DATA RESET COMPLETE', '#FF4D4F');
  }

  /* ========================================================================
   * ステータス・EXPコスト計算・編成取得API
   * ======================================================================== */

  getUpgradeCostForSinglePoint(currentStatValue) {
    if (currentStatValue >= MAX_STAT_VALUE) return Infinity;
    return Math.round(18 + Math.max(0, currentStatValue - 50) * 1.5);
  }

  getCharacterEffectiveStats(charId, extraDeltas = null) {
    const baseChar = this.charMap.get(charId);
    if (!baseChar) return { POW: 65, JMP: 65, SPD: 65, FLX: 65 };
    const saved = this.saveData.statUpgrades[charId] || this._emptyStatBlock();
    const out = {};
    for (const k of STAT_KEYS) {
      const add = (saved[k] || 0) + (extraDeltas ? extraDeltas[k] || 0 : 0);
      out[k] = Math.min(MAX_STAT_VALUE, (baseChar.stats[k] || 60) + add);
    }
    return out;
  }

  getPendingUpgradeCost(charId) {
    const currentStats = this.getCharacterEffectiveStats(charId);
    let total = 0;
    for (const k of STAT_KEYS) {
      const delta = this.pendingDeltas[k] || 0;
      for (let i = 0; i < delta; i++) {
        total += this.getUpgradeCostForSinglePoint(currentStats[k] + i);
      }
    }
    return total;
  }

  getActiveLineupCharacters() {
    const cu = this.saveData.customUniform;
    const result = {};
    for (const role of ROLES) {
      const id = this.saveData.lineup[role];
      const base = this.charMap.get(id);
      if (base) {
        result[role] = {
          ...base,
          appearance: {
            ...base.appearance,
            ...(cu?.enabled
              ? {
                  jerseyColor: cu.jerseyColor,
                  jerseyTrimColor: cu.jerseyTrimColor,
                  shortsColor: cu.shortsColor,
                  sockColor: cu.sockColor,
                  shoeColor: cu.shoeColor,
                  shoeAccentColor: cu.jerseyTrimColor,
                }
              : {}),
          },
          stats: this.getCharacterEffectiveStats(id),
        };
      }
    }
    return result;
  }

  calcOvr(stats) {
    if (!stats) return 60;
    const total = STAT_KEYS.reduce((sum, key) => sum + (stats[key] ?? 60), 0);
    return Math.round(total / STAT_KEYS.length);
  }

  getTeamAverageOvr() {
    let sum = 0;
    let count = 0;
    for (const role of ROLES) {
      const eff = this.getCharacterEffectiveStats(this.saveData.lineup[role]);
      sum += this.calcOvr(eff);
      count += 1;
    }
    return count ? Math.round(sum / count) : 65;
  }

  getEquippedTitle() {
    return TITLES.find((t) => t.id === this.saveData.equippedTitleId) || TITLES[0];
  }

  _evaluateTitles({ stage = null, isWin = false, totalConceded = null } = {}) {
    if (!Array.isArray(this.saveData.unlockedTitleIds)) {
      this.saveData.unlockedTitleIds = ['cyber_rookie'];
    }
    if (!Array.isArray(this.saveData.shutoutStageIds)) {
      this.saveData.shutoutStageIds = [];
    }
    if (!this.saveData.careerStats) {
      this.saveData.careerStats = { rolling: 0, scissors: 0, block: 0, ace: 0 };
    }
    if (!this.saveData.online) {
      this.saveData.online = { matches: 0, wins: 0 };
    }

    // 各国0失点勝利の記録
    if (isWin && stage && totalConceded === 0 && !this.saveData.shutoutStageIds.includes(stage.id)) {
      this.saveData.shutoutStageIds.push(stage.id);
    }

    // OVR 100 達成キャラ数をカウント
    let ovr100Count = 0;
    for (const ch of this.characters) {
      if (this.calcOvr(this.getCharacterEffectiveStats(ch.id)) >= 100) {
        ovr100Count += 1;
      }
    }

    const wins = this.saveData.records?.wins || 0;
    const cs = this.saveData.careerStats;
    const on = this.saveData.online;
    const shutouts = this.saveData.shutoutStageIds;

    const checks = [
      { id: 'win_1', ok: wins >= 1 },
      { id: 'win_10', ok: wins >= 10 },
      { id: 'win_100', ok: wins >= 100 },
      { id: 'win_500', ok: wins >= 500 },
      { id: 'rolling_100', ok: cs.rolling >= 100 },
      { id: 'scissors_100', ok: cs.scissors >= 100 },
      { id: 'block_100', ok: cs.block >= 100 },
      { id: 'ace_100', ok: cs.ace >= 100 },
      { id: 'world_champ', ok: this.saveData.clearedStageIds.includes('stage_6_thailand') },
      { id: 'galaxy_hero', ok: this.saveData.clearedStageIds.includes('stage_7_alien') },
      { id: 'shutout_stage_1_local', ok: shutouts.includes('stage_1_local') },
      { id: 'shutout_stage_2_japan', ok: shutouts.includes('stage_2_japan') },
      { id: 'shutout_stage_3_indonesia', ok: shutouts.includes('stage_3_indonesia') },
      { id: 'shutout_stage_4_korea', ok: shutouts.includes('stage_4_korea') },
      { id: 'shutout_stage_5_malaysia', ok: shutouts.includes('stage_5_malaysia') },
      { id: 'shutout_stage_6_thailand', ok: shutouts.includes('stage_6_thailand') },
      { id: 'shutout_stage_7_alien', ok: shutouts.includes('stage_7_alien') },
      { id: 'ovr100_1', ok: ovr100Count >= 1 },
      { id: 'ovr100_3', ok: ovr100Count >= 3 },
      { id: 'ovr100_all', ok: this.characters.length > 0 && ovr100Count >= this.characters.length },
      { id: 'online_match_50', ok: on.matches >= 50 },
      { id: 'online_win_50', ok: on.wins >= 50 },
      { id: 'survival_5', ok: (this.saveData.bestSurvivalStreak || 0) >= 5 },
      { id: 'survival_10', ok: (this.saveData.bestSurvivalStreak || 0) >= 10 },
    ];

    const newlyUnlocked = [];
    for (const check of checks) {
      if (check.ok && !this.saveData.unlockedTitleIds.includes(check.id)) {
        this.saveData.unlockedTitleIds.push(check.id);
        const def = TITLES.find((t) => t.id === check.id);
        if (def) newlyUnlocked.push(def);
      }
    }
    return newlyUnlocked;
  }

  getStageByIndex(index) {
    return this.stages[index] || this.stages[0] || null;
  }

  _getSurvivalMultiplier(streakBeforeWin = 0) {
    return +(
      1 + Math.min(SURVIVAL_MAX_MULT_BONUS, Math.max(0, streakBeforeWin) * SURVIVAL_MULT_STEP)
    ).toFixed(1);
  }

  _getSurvivalMilestoneEntries() {
    return SURVIVAL_REWARD_MILESTONES.map((streak) => {
      const character =
        this.characters.find(
          (c) =>
            c.unlockCondition?.type === 'survival_streak' &&
            Number(c.unlockCondition.value) === streak
        ) || null;
      return {
        streak,
        bonusExp: SURVIVAL_MILESTONE_BONUS_EXP[streak] || 0,
        character,
      };
    });
  }

  _getNextSurvivalMilestone(currentStreak = 0) {
    return (
      this._getSurvivalMilestoneEntries().find((m) => m.streak > currentStreak) || null
    );
  }

  _unlockEligibleSurvivalCharacters(bestStreak = this.saveData.bestSurvivalStreak || 0) {
    const unlocked = [];
    for (const ch of this.characters) {
      if (ch.unlockCondition?.type !== 'survival_streak') continue;
      if (this.saveData.unlockedCharacterIds.includes(ch.id)) continue;
      const req = Number(ch.unlockCondition.value) || Infinity;
      if (bestStreak >= req) {
        this.saveData.unlockedCharacterIds.push(ch.id);
        unlocked.push(ch);
      }
    }
    return unlocked;
  }

  _createSurvivalStage(streak = 0) {
    const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const stagePool =
      streak >= 12
        ? this.stages
        : this.stages.filter((s) => s.id !== 'stage_7_alien');
    const baseStage = pickRandom(stagePool.length ? stagePool : this.stages) || this.stages[0];

    // 1〜16戦目にかけて段階的に強化（1戦目:52-64 / 8戦目:71-81 / 12戦目:82-91 / 16戦目以降:93-100）
    const statMin = Math.min(93, Math.round(52 + streak * 2.75));
    const statMax = Math.min(100, Math.round(64 + streak * 2.45));
    const randStat = () =>
      Math.floor(statMin + Math.random() * Math.max(1, statMax - statMin + 1));

    const buildMember = (role) => {
      const pool = this.characters.filter((c) => c.role === role);
      const picked = pool.length ? pickRandom(pool) : null;
      return {
        name: picked ? picked.name : role.toUpperCase(),
        stats: {
          POW: randStat(),
          JMP: randStat(),
          SPD: randStat(),
          FLX: randStat(),
        },
      };
    };

    // AI精度も0連勝(入門)〜15連勝以降(宇宙級・16戦目)で滑らかに上昇
    const level = Math.min(1, Math.pow(Math.max(0, streak) / 15, 0.92));
    const lerp = (a, b, t) => +(a + (b - a) * t).toFixed(3);
    const mult = this._getSurvivalMultiplier(streak);
    const milestoneBonus = SURVIVAL_MILESTONE_BONUS_EXP[streak + 1] || 0;

    return {
      id: `survival_${streak + 1}`,
      isSurvival: true,
      survivalMatchNumber: streak + 1,
      setsToWin: 1,
      pointsToWin: 7,
      stageNumber: streak + 1,
      countryCode: baseStage.countryCode || 'CYB',
      name: `SURVIVAL #${streak + 1}`,
      nameJa: `連勝チャレンジ 第${streak + 1}戦`,
      teamName: `CYBER MIX #${streak + 1}`,
      styleTag: milestoneBonus
        ? `EXP ×${mult.toFixed(1)} / 節目 +${milestoneBonus}`
        : `連勝ボーナス ×${mult.toFixed(1)}`,
      difficulty: Math.min(6, 1 + Math.floor(streak / 3)),
      uniform: baseStage.uniform,
      roster: {
        tekong: buildMember('tekong'),
        feeder: buildMember('feeder'),
        killer: buildMember('killer'),
      },
      aiProfile: {
        name: `SURVIVAL LV.${streak + 1}`,
        reactionDelay: lerp(0.42, 0.08, level),
        moveSpeedScale: lerp(0.66, 0.99, level),
        receiveReach: lerp(1.25, 1.78, level),
        receiveMissRate: lerp(0.28, 0.03, level),
        highTossPreference: 0.8,
        openSpaceAwareness: lerp(0.28, 0.94, level),
        attackWeights: { rolling: lerp(0.28, 0.62, level), scissors: lerp(0.72, 0.38, level) },
        attackErrorRate: lerp(0.17, 0.02, level),
        blockReadSkill: lerp(0.26, 0.92, level),
        blockReactionDelay: lerp(0.42, 0.09, level),
        blockJumpTimingSkill: lerp(0.3, 0.92, level),
        servePowerRange: [lerp(0.48, 0.88, level), lerp(0.66, 1.0, level)],
        serveAimSkill: lerp(0.28, 0.92, level),
        serveWaitDelay: lerp(1.06, 0.66, level),
      },
    };
  }

  _startSurvivalMatch(resetStreak = false) {
    if (resetStreak) this.currentSurvivalStreak = 0;
    const stage = this._createSurvivalStage(this.currentSurvivalStreak);
    this.hideForMatch();
    if (this.onStartMatch) {
      this.onStartMatch({
        stage,
        lineupCharacters: this.getActiveLineupCharacters(),
      });
    }
  }

  _isStageVisible(stage) {
    if (!stage) return false;
    if (DEBUG_UNLOCK_ALL_STAGES) return true;
    if (stage.id === 'stage_7_alien') {
      return this.saveData.clearedStageIds.includes('stage_6_thailand');
    }
    return true;
  }

  getVisibleStages() {
    return this.stages.filter((s) => this._isStageVisible(s));
  }

  getVisibleStages() {
    return this.stages.filter((s) => this._isStageVisible(s));
  }

  _isCharacterUnlocked(charId) {
    if (!charId || !this.charMap.has(charId)) return false;
    if (DEBUG_UNLOCK_ALL_CHARACTERS) return true;
    return this.saveData.unlockedCharacterIds.includes(charId);
  }

  /* ========================================================================
   * 試合結果記録（EXP付与・次ステージ解放・選手解放・リザルト表示）
   * ======================================================================== */

  recordAndShowMatchResult({ stage, snapshot }) {
    const checkUnlockCondition = (cond) => {
      if (!cond || cond.type === 'stage_clear') return true;

      const totalConceded = (snapshot.setHistory || []).reduce(
        (sum, s) => sum + (s.opponent || 0),
        0
      );
      const isStraight = (snapshot.sets?.opponent || 0) === 0;
      const pStats = snapshot.stats?.player || {};

      switch (cond.type) {
        case 'max_conceded':
          return totalConceded <= (cond.value ?? 5);
        case 'straight_win':
          return isStraight;
        case 'min_scissors':
          return (pStats.scissors || 0) >= (cond.value ?? 5);
        case 'min_block':
          return (pStats.block || 0) >= (cond.value ?? 2);
        case 'min_ace':
          return (pStats.ace || 0) >= (cond.value ?? 2);
        case 'royal_dominance':
          return isStraight && totalConceded <= (cond.maxConceded ?? 10);
        default:
          return false;
      }
    };

    const isWin = snapshot.matchWinner === 'player';
    const stageIdx = Math.max(
      0,
      this.stages.findIndex((s) => s.id === stage.id)
    );
    const baseExp = STAGE_BASE_EXP[stageIdx] ?? 220;
    const pStats = snapshot.stats?.player || {
      points: 0,
      rolling: 0,
      scissors: 0,
      block: 0,
      ace: 0,
    };

    const wasCleared = this.saveData.clearedStageIds.includes(stage.id);
    let earnedBase = 0;
    let techBonus = 0;
    let firstClearBonus = 0;
    let straightBonus = 0;
    let survivalMilestoneBonus = 0;
    let newlyUnlockedStage = null;
    const newlyUnlockedChars = [];
    const cs = this.saveData.careerStats;
    cs.rolling += pStats.rolling || 0;
    cs.scissors += pStats.scissors || 0;
    cs.block += pStats.block || 0;
    cs.ace += pStats.ace || 0;

    const isSurvival = Boolean(stage.isSurvival);
    let survivalStreakAfter = this.currentSurvivalStreak;
    let isNewBestStreak = false;

    if (isSurvival) {
      if (isWin) {
        this.saveData.records.wins += 1;
        this.currentSurvivalStreak += 1;
        survivalStreakAfter = this.currentSurvivalStreak;
        if (survivalStreakAfter > (this.saveData.bestSurvivalStreak || 0)) {
          this.saveData.bestSurvivalStreak = survivalStreakAfter;
          isNewBestStreak = true;
        }
        const mult = this._getSurvivalMultiplier(survivalStreakAfter - 1);
        earnedBase = Math.round(160 * mult);
        survivalMilestoneBonus = SURVIVAL_MILESTONE_BONUS_EXP[survivalStreakAfter] || 0;
        techBonus =
          (pStats.rolling || 0) * 18 +
          (pStats.scissors || 0) * 14 +
          (pStats.block || 0) * 22 +
          (pStats.ace || 0) * 20;

        const unlockedBySurvival = this._unlockEligibleSurvivalCharacters(
          this.saveData.bestSurvivalStreak
        );
        newlyUnlockedChars.push(...unlockedBySurvival);
      } else {
        this.saveData.records.losses += 1;
        survivalStreakAfter = this.currentSurvivalStreak;
        this.currentSurvivalStreak = 0;
        earnedBase = 40 + Math.min(200, survivalStreakAfter * 12);
        techBonus = (pStats.points || 0) * 4;
      }
    } else if (isWin) {
      this.saveData.records.wins += 1;
      earnedBase = baseExp;
      techBonus =
        (pStats.rolling || 0) * 18 +
        (pStats.scissors || 0) * 14 +
        (pStats.block || 0) * 22 +
        (pStats.ace || 0) * 20;

      if (snapshot.sets?.opponent === 0) {
        straightBonus = 60;
      }

      if (!wasCleared) {
        this.saveData.clearedStageIds.push(stage.id);
        firstClearBonus = 100 * (stage.difficulty || 1);
      }

      if (
        stageIdx + 1 < this.stages.length &&
        this.saveData.highestUnlockedStageIndex < stageIdx + 1
      ) {
        this.saveData.highestUnlockedStageIndex = stageIdx + 1;
        newlyUnlockedStage = this.stages[stageIdx + 1];
      }

      // このステージに紐づく全キャラ（通常クリア枠＋特殊条件枠）を判定
      const stageUnlockCandidates = this.characters.filter(
        (c) => c.unlockStageId === stage.id || c.id === stage.unlockCharacterId
      );
      for (const ch of stageUnlockCandidates) {
        if (this.saveData.unlockedCharacterIds.includes(ch.id)) continue;
        if (checkUnlockCondition(ch.unlockCondition)) {
          this.saveData.unlockedCharacterIds.push(ch.id);
          newlyUnlockedChars.push(ch);
        }
      }
    } else {
      this.saveData.records.losses += 1;
      earnedBase = Math.round(baseExp * 0.35);
      techBonus = (pStats.points || 0) * 3;
    }

    const totalExp =
      earnedBase + techBonus + firstClearBonus + straightBonus + survivalMilestoneBonus;
    const totalConceded = (snapshot.setHistory || []).reduce(
      (sum, s) => sum + (s.opponent || 0),
      0
    );
    const newlyUnlockedTitles = this._evaluateTitles({ stage, isWin, totalConceded });

    this.saveData.exp += totalExp;
    this._persistSave({ immediate: true });

    const nextStage =
      stageIdx + 1 < this.stages.length &&
      (DEBUG_UNLOCK_ALL_STAGES || stageIdx + 1 <= this.saveData.highestUnlockedStageIndex)
        ? this.stages[stageIdx + 1]
        : null;

    this.lastResultData = {
      isWin,
      stage,
      stageIdx,
      nextStage,
      snapshot,
      expBreakdown: {
        earnedBase,
        techBonus,
        firstClearBonus,
        straightBonus,
        survivalMilestoneBonus,
        totalExp,
        newBalance: this.saveData.exp,
      },
      newlyUnlockedStage,
      newlyUnlockedChars,
      newlyUnlockedTitles,
      isSurvival,
      survivalStreakAfter,
      isNewBestStreak,
      isAllCleared: isWin && stageIdx === this.stages.length - 1,
    };

    this.showScreen('result');
  }

  /* ========================================================================
   * 画面遷移制御
   * ======================================================================== */

  showScreen(screenName) {
    this.currentScreen = screenName;
    this.pendingDeltas = this._emptyStatBlock();

    if (screenName === null) {
      this.overlayEl.classList.add('is-hidden');
      this.overlayEl.dataset.screen = '';
      this.inMatchMenuBtn.classList.remove('is-hidden');
    } else {
      this.overlayEl.classList.remove('is-hidden');
      this.overlayEl.dataset.screen = screenName;
      this.inMatchMenuBtn.classList.add('is-hidden');
      this._renderCurrentScreen();
    }

    if (this.onScreenChanged) {
      this.onScreenChanged(screenName);
    }
  }

  hideForMatch() {
    this.showScreen(null);
  }

  isMenuOpen() {
    return this.currentScreen !== null;
  }

  /* ========================================================================
   * オンライン対戦連携 API（main.js / P2PClient とのブリッジ）
   * ======================================================================== */

  getAuthToken() {
    if (!this.auth) return null;
    if (typeof this.auth.getToken === 'function') return this.auth.getToken();
    if (typeof this.auth.getAccessToken === 'function') return this.auth.getAccessToken();
    if (typeof this.auth.getSessionToken === 'function') return this.auth.getSessionToken();
    return this.auth.sessionToken || this.auth.token || this.auth.session?.token || null;
  }

  getPlayerProfileForOnline() {
    const authProfile = this.getAuthProfile();
    const rawName = authProfile.isLoggedIn
      ? authProfile.playerName
      : (this.onlineUi.guestNameInput || '').trim() || 'GUEST';
    return {
      playerName: rawName.slice(0, 16),
      equippedTitleId: this.saveData.equippedTitleId || 'cyber_rookie',
      lineupCharacters: this.getActiveLineupCharacters(),
    };
  }

  hideAllMenusForOnlineMatch() {
    this.onlineUi.isSubmitting = false;
    this.onlineUi.errorMessage = '';
    if (this.modalEl) {
      this.modalEl.classList.add('is-hidden');
    }
    this.hideForMatch();
  }

  onOnlineStateChanged(state = {}) {
    const detail = state.detail || {};
    if (detail.message) {
      this.onlineUi.statusMessage = detail.message;
    }

    if (state.status === 'error') {
      this.onlineUi.isSubmitting = false;
      this.onlineUi.errorMessage = detail.message || '接続エラーが発生しました。';
      this.onlineUi.statusMessage = '';
    } else if (
      state.status === 'waiting' ||
      state.status === 'connecting' ||
      state.status === 'connected'
    ) {
      this.onlineUi.isSubmitting = false;
      this.onlineUi.errorMessage = '';
    } else if (state.status === 'idle') {
      this.onlineUi.isSubmitting = false;
    }

    // RTTのみ更新された場合は入力フォーカスを維持するため部分DOM更新に留める
    const isRttOnlyUpdate =
      Object.prototype.hasOwnProperty.call(state, 'rttMs') &&
      !Object.prototype.hasOwnProperty.call(state, 'detail') &&
      !Object.prototype.hasOwnProperty.call(state, 'disconnectReason') &&
      !Object.prototype.hasOwnProperty.call(state, 'status') &&
      !Object.prototype.hasOwnProperty.call(state, 'rematchSelfRequested') &&
      !Object.prototype.hasOwnProperty.call(state, 'rematchPeerRequested');

    if (isRttOnlyUpdate) {
      this._updateOnlineRttBadge(state.rttMs);
      return;
    }

    if (this.currentScreen === 'online' || this.currentScreen === 'online_result') {
      this._renderCurrentScreen();
    }
  }

  onOnlineDisconnected(reason, { wasInMatch = false } = {}) {
    const msg = reason || '対戦相手との接続が切れました。';
    this.onlineUi.isSubmitting = false;
    this.onlineUi.statusMessage = '';
    this.onlineUi.errorMessage = msg;

    if (wasInMatch) {
      this.showScreen('online');
    } else if (this.currentScreen === 'online' || this.currentScreen === 'online_result') {
      this._renderCurrentScreen();
    }
    this.showToast(msg, '#FF4D4F');
  }

  recordAndShowOnlineMatchResult({
    won,
    snapshot,
    ruleMode = 'training',
    roomCode = null,
    opponentName = 'OPPONENT',
    role = 'host',
  }) {
    if (!this.saveData.online) {
      this.saveData.online = { matches: 0, wins: 0 };
    }
    if (!this.saveData.careerStats) {
      this.saveData.careerStats = { rolling: 0, scissors: 0, block: 0, ace: 0 };
    }

    const isWin = Boolean(won);
    const ps = snapshot?.stats?.player || {
      points: 0,
      rolling: 0,
      scissors: 0,
      block: 0,
      ace: 0,
    };

    // オンライン戦績 & 累計テクニカル加算
    this.saveData.online.matches += 1;
    if (isWin) {
      this.saveData.online.wins += 1;
    }

    this.saveData.careerStats.rolling += ps.rolling || 0;
    this.saveData.careerStats.scissors += ps.scissors || 0;
    this.saveData.careerStats.block += ps.block || 0;
    this.saveData.careerStats.ace += ps.ace || 0;

    // オンライン対戦EXP精算
    const earnedBase = isWin ? 180 : 70;
    const techBonus =
      (ps.rolling || 0) * 16 +
      (ps.scissors || 0) * 12 +
      (ps.block || 0) * 20 +
      (ps.ace || 0) * 18;
    const straightBonus = isWin && (snapshot?.sets?.opponent ?? 0) === 0 ? 50 : 0;
    const totalExp = earnedBase + techBonus + straightBonus;

    this.saveData.exp += totalExp;
    const newlyUnlockedTitles = this._evaluateTitles({ isWin });
    this._persistSave({ immediate: true });

    this.lastOnlineResult = {
      isWin,
      snapshot,
      ruleMode: ruleMode === 'flat' ? 'flat' : 'training',
      roomCode,
      opponentName: opponentName || 'OPPONENT',
      role,
      expBreakdown: {
        earnedBase,
        techBonus,
        straightBonus,
        totalExp,
        newBalance: this.saveData.exp,
      },
      newlyUnlockedTitles,
      onlineStatsAfter: { ...this.saveData.online },
    };

    this.showScreen('online_result');
  }

  _updateOnlineRttBadge(rttMs) {
    const el = this.overlayEl?.querySelector('[data-online-rtt]');
    if (!el) return;
    el.textContent = typeof rttMs === 'number' ? `PING ${rttMs}ms` : 'PING --ms';
  }

  /* ========================================================================
   * DOMマウント・モーダル・トースト
   * ======================================================================== */

  _mountDOM() {
    this.overlayEl = document.createElement('div');
    this.overlayEl.id = 'st-menu-overlay';
    document.body.appendChild(this.overlayEl);

    this.inMatchMenuBtn = document.createElement('button');
    this.inMatchMenuBtn.id = 'st-inmatch-menu-btn';
    this.inMatchMenuBtn.type = 'button';
    this.inMatchMenuBtn.className = 'is-hidden';
    this.inMatchMenuBtn.innerHTML = `<span class="st-burger"></span><span>MENU</span>`;
    this.inMatchMenuBtn.addEventListener('click', () => {
      if (this.onlineController?.getState?.()?.inMatch) {
        this._showConfirmModal(
          'ONLINE MATCH PAUSE',
          'オンライン対戦から退室して通信を切断しますか？（この試合の戦績は記録されません）',
          '退室して切断',
          () => {
            this.onlineController.leaveRoom('対戦相手が試合を退室しました。');
            if (this.onReturnToMenu) this.onReturnToMenu();
            this.showScreen('online');
            this.showToast('オンライン対戦から退室しました', '#E8B931');
          }
        );
        return;
      }
      if (this.isMinigameActive?.()) {
        this._showConfirmModal(
          'MINIGAME PAUSE',
          'ミニゲームを中断して選択画面へ戻りますか？（今回の記録は保存されません）',
          '選択画面へ戻る',
          () => {
            if (this.onReturnToMenu) this.onReturnToMenu();
            this.showScreen('minigame');
          }
        );
        return;
      }

      const snap = this.getMatchSnapshot ? this.getMatchSnapshot() : null;
      const scoredPoints = snap?.stats?.player?.points || 0;
      const retireExp = Math.min(100, scoredPoints * 5);

      const desc =
        retireExp > 0
          ? `試合を中断してタイトルへ戻りますか？現在の得点（${scoredPoints}点）に応じて +${retireExp} EXP を獲得できます。`
          : '試合を中断してタイトルへ戻りますか？（現在0点のため獲得EXPはありません）';

      this._showConfirmModal(
        'MATCH PAUSE',
        desc,
        retireExp > 0 ? `+${retireExp} EXPで戻る` : 'タイトルへ戻る',
        () => {
          if (retireExp > 0) {
            this.saveData.exp += retireExp;
            this._persistSave();
          }
          if (this.onReturnToMenu) this.onReturnToMenu();
          this.showScreen('title');
          if (retireExp > 0) {
            this.showToast(`MATCH BONUS +${retireExp} EXP (${scoredPoints} PTS)`, '#C6F91F');
          }
        }
      );
    });
    document.body.appendChild(this.inMatchMenuBtn);

    this.modalEl = document.createElement('div');
    this.modalEl.id = 'st-modal-backdrop';
    this.modalEl.className = 'is-hidden';
    document.body.appendChild(this.modalEl);

    this.toastEl = document.createElement('div');
    this.toastEl.id = 'st-menu-toast';
    document.body.appendChild(this.toastEl);
  }

  showToast(message, accentColor = '#E8B931') {
    this.toastEl.innerHTML = `<span class="st-toast-bar" style="background:${accentColor}"></span><span>${message}</span>`;
    this.toastEl.classList.add('is-visible');
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
    }, 2400);
  }

  _showConfirmModal(title, desc, confirmLabel, onConfirm) {
    this.modalEl.innerHTML = `
      <div class="st-modal-card">
        <div class="st-modal-kicker">CONFIRMATION</div>
        <div class="st-modal-title">${title}</div>
        <div class="st-modal-desc">${desc}</div>
        <div class="st-modal-actions">
          <button type="button" class="st-btn st-btn-ghost" data-action="cancel">CANCEL</button>
          <button type="button" class="st-btn st-btn-danger" data-action="confirm">${confirmLabel}</button>
        </div>
      </div>
    `;
    this.modalEl.classList.remove('is-hidden');

    this.modalEl.querySelector('[data-action="cancel"]').onclick = () => {
      this.modalEl.classList.add('is-hidden');
    };
    this.modalEl.querySelector('[data-action="confirm"]').onclick = () => {
      this.modalEl.classList.add('is-hidden');
      onConfirm();
    };
  }

  _showControlsModal() {
    this.modalEl.innerHTML = `
      <div class="st-modal-card st-controls-card">
        <div class="st-modal-kicker" style="color:#C6F91F">MATCH CONTROLS // HOW TO PLAY</div>
        <div class="st-modal-title">操作ガイド</div>
        <div class="st-ctrl-list">
          <div class="st-ctrl-row">
            <strong>サーブ</strong>
            <span><strong>画面タップ → 上スワイプ</strong>してコースと威力を決めて発射！</span>
          </div>
          <div class="st-ctrl-row">
            <strong>サーブレシーブ</strong>
            <span>飛んできたボールを<strong>タイミングよくタップ！</strong>ボールの落下地点にレシーバーがいないと上がらない。レシーバーはボールの飛んでくる方向によって自動で選ばれるぞ！</span>
          </div>
          <div class="st-ctrl-row">
            <strong>トス</strong>
            <span>右画面を<strong>上へスワイプ</strong>（短＝速攻 / 長＝高いトス、左右でコース振り分け）。</span>
          </div>
          <div class="st-ctrl-row">
            <strong>アタック</strong>
            <span>中央の<strong>「ジャンプ」</strong>で跳躍 → 滞空中に<strong>「シザース」</strong>または<strong>「ローリング」</strong>。アタック入力時の左スティック入力方向でアタックの方向が決定！</span>
          </div>
          <div class="st-ctrl-row">
            <strong>ブロック</strong>
            <span>ネット際に近づいて<strong>ジャンプ（真ん中ボタン）</strong>。</span>
          </div>
          <div class="st-ctrl-row">
            <strong>能力値</strong>
            <span><strong>POW</strong>：球速、<strong>JMP</strong>：打点/ブロック高さ、<strong>SPD</strong>：移動速度、<strong>FLX</strong>：QTE緩和。</span>
          </div>
        </div>
        <div class="st-modal-actions">
          <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="close">OK</button>
        </div>
      </div>
    `;
    this.modalEl.classList.remove('is-hidden');
    this.modalEl.querySelector('[data-action="close"]').onclick = () => {
      this.modalEl.classList.add('is-hidden');
    };
  }

  _showUniformModal() {
    const cu = this.saveData.customUniform;

    const renderModal = () => {
      const fields = [
        { key: 'jerseyColor', label: '上ユニフォーム' },
        { key: 'jerseyTrimColor', label: '胸ライン・襟（上と同色で非表示風）' },
        { key: 'shortsColor', label: '下ユニフォーム（パンツ）' },
        { key: 'sockColor', label: '靴下' },
        { key: 'shoeColor', label: '靴' },
      ];

      this.modalEl.innerHTML = `
        <div class="st-modal-card st-controls-card">
          <div class="st-modal-kicker" style="color:#C6F91F">TEAM KIT CUSTOMIZER</div>
          <div class="st-modal-title">ユニフォームカラー変更</div>

          <label class="st-kit-toggle">
            <input type="checkbox" data-kit-enabled ${cu.enabled ? 'checked' : ''} />
            <span>カスタムユニフォームをチーム全員に適用する</span>
          </label>

          <div class="st-kit-grid ${cu.enabled ? '' : 'is-disabled'}">
            ${fields
              .map(
                (f) => `
              <label class="st-kit-row">
                <span>${f.label}</span>
                <span class="st-kit-input-wrap">
                  <code>${cu[f.key].toUpperCase()}</code>
                  <input type="color" data-kit-color="${f.key}" value="${cu[f.key]}" ${cu.enabled ? '' : 'disabled'} />
                </span>
              </label>
            `
              )
              .join('')}
          </div>

          <div class="st-modal-actions">
            <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="reset-kit">初期色</button>
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="close">OK</button>
          </div>
        </div>
      `;

      const applyAndSync = () => {
        this._persistSave();
        if (this.onLineupChanged) {
          this.onLineupChanged(this.getActiveLineupCharacters());
        }
      };

      this.modalEl.querySelector('[data-kit-enabled]').onchange = (e) => {
        cu.enabled = e.target.checked;
        applyAndSync();
        renderModal();
      };

      this.modalEl.querySelectorAll('[data-kit-color]').forEach((input) => {
        input.oninput = (e) => {
          const key = e.target.dataset.kitColor;
          cu[key] = e.target.value;
          e.target.previousElementSibling.textContent = e.target.value.toUpperCase();
          applyAndSync();
        };
      });

      this.modalEl.querySelector('[data-action="reset-kit"]').onclick = () => {
        Object.assign(cu, {
          jerseyColor: '#1d4ed8',
          jerseyTrimColor: '#f8fafc',
          shortsColor: '#0f172a',
          sockColor: '#f1f5f9',
          shoeColor: '#f8fafc',
        });
        applyAndSync();
        renderModal();
      };

      this.modalEl.querySelector('[data-action="close"]').onclick = () => {
        this.modalEl.classList.add('is-hidden');
      };
    };

    this.modalEl.classList.remove('is-hidden');
    renderModal();
  }

  _showTitleModal() {
    if (!Array.isArray(this.saveData.unlockedTitleIds)) {
      this.saveData.unlockedTitleIds = ['cyber_rookie'];
    }
    if (!this.saveData.equippedTitleId) {
      this.saveData.equippedTitleId = 'cyber_rookie';
    }
    const renderModal = () => {
      const unlocked = this.saveData.unlockedTitleIds;
      const equipped = this.saveData.equippedTitleId;

      this.modalEl.innerHTML = `
        <div class="st-modal-card st-controls-card">
          <div class="st-modal-kicker" style="color:#E8B931">PLAYER TITLE // 二つ名設定</div>
          <div class="st-modal-title">称号セレクト（${unlocked.length}/${TITLES.length}）</div>
          <div class="st-ctrl-list">
            ${TITLES.map((t) => {
              const isUnlocked = unlocked.includes(t.id);
              const isEquipped = equipped === t.id;
              return `
                <button
                  type="button"
                  class="st-roster-item ${isEquipped ? 'is-equipped' : ''} ${isUnlocked ? '' : 'is-locked'}"
                  data-select-title="${t.id}"
                  ${isUnlocked ? '' : 'disabled'}
                >
                  <span class="st-roster-main">
                    <span class="st-roster-name" style="color:${isUnlocked ? t.color : 'inherit'}">
                      【${t.name}】
                      ${isEquipped ? '<span class="st-in-badge">EQUIPPED</span>' : ''}
                    </span>
                    <span class="st-roster-sub">${isUnlocked ? t.cond : `${svgLock(10)} ${t.cond}`}</span>
                  </span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="st-modal-actions">
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="close">OK</button>
          </div>
        </div>
      `;

      this.modalEl.querySelectorAll('[data-select-title]:not([disabled])').forEach((btn) => {
        btn.onclick = () => {
          this.saveData.equippedTitleId = btn.dataset.selectTitle;
          this._persistSave();
          const t = this.getEquippedTitle();
          this.showToast(`称号変更: 【${t.name}】`, t.color);
          renderModal();
        };
      });

      this.modalEl.querySelector('[data-action="close"]').onclick = () => {
        this.modalEl.classList.add('is-hidden');
      };
    };

    this.modalEl.classList.remove('is-hidden');
    renderModal();
  }

  _showAuthModal(initialTab = 'login') {
    const isRemote = this.auth.isRemoteMode();
    let tab = initialTab;
    let recoverStep = 'request'; // 'request' | 'confirm'
    let feedback = null;
    let isBusy = false;

    const guestSnapshot = this._loadGuestSave();
    const hasGuestProgress = this._hasMeaningfulGuestProgress(guestSnapshot);

    const draft = {
      playerName: '',
      playerId: '',
      recoveryEmail: '',
      recoveryIdentifier: '',
      resetCode: '',
      newPlayerId: '',
      carryOverGuest: hasGuestProgress,
    };
    const escapeHtml = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const renderModal = () => {
      const feedbackHtml = feedback
        ? `<div class="st-auth-msg is-${feedback.type}">${escapeHtml(feedback.text)}</div>`
        : '';

      let bodyHtml = '';
      if (tab === 'login') {
        bodyHtml = `
          <form class="st-auth-form" data-auth-form="login">
            <label class="st-auth-field">
              <span>プレイヤー名</span>
              <input type="text" name="playerName" maxlength="16" placeholder="例: KENTO" value="${escapeHtml(draft.playerName)}" autocomplete="username" required />
            </label>
            <label class="st-auth-field">
              <span>4桁のID</span>
              <input type="password" name="playerId" inputmode="numeric" maxlength="4" placeholder="0000" value="${escapeHtml(draft.playerId)}" autocomplete="current-password" required />
            </label>
            ${feedbackHtml}
            <div class="st-auth-sub-links">
              <button type="button" class="st-auth-text-link" data-switch-tab="recover">IDを忘れた方はこちら</button>
              <button type="button" class="st-auth-text-link" data-action="guest-close">ゲストのまま続ける</button>
            </div>
            <div class="st-modal-actions">
              <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="close">閉じる</button>
              <button type="submit" class="st-btn st-btn-volt st-btn-sm" ${isBusy ? 'disabled' : ''}>ログイン</button>
            </div>
          </form>
        `;
      } else if (tab === 'register') {
        bodyHtml = `
          <form class="st-auth-form" data-auth-form="register">
            <label class="st-auth-field">
              <span>プレイヤー名（1〜16文字）</span>
              <input type="text" name="playerName" maxlength="16" placeholder="例: KENTO" value="${escapeHtml(draft.playerName)}" autocomplete="username" required />
            </label>
            <label class="st-auth-field">
              <span>4桁のID（半角数字4桁）</span>
              <input type="text" name="playerId" inputmode="numeric" maxlength="4" placeholder="例: 1234" value="${escapeHtml(draft.playerId)}" required />
            </label>
            <label class="st-auth-field">
              <span>ID忘却時の送信用メールアドレス（任意）</span>
              <input type="email" name="recoveryEmail" placeholder="example@mail.com" value="${escapeHtml(draft.recoveryEmail)}" autocomplete="email" />
            </label>
            ${
              hasGuestProgress
                ? `
              <label class="st-auth-checkbox">
                <input type="checkbox" name="carryOverGuest" ${draft.carryOverGuest ? 'checked' : ''} />
                <span>現在のゲスト記録（BEST ${guestSnapshot.bestSurvivalStreak || 0}連勝 / ${guestSnapshot.records?.wins || 0}勝）を引き継ぐ</span>
              </label>`
                : ''
            }
            ${feedbackHtml}
            <div class="st-modal-actions">
              <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="close">閉じる</button>
              <button type="submit" class="st-btn st-btn-volt st-btn-sm" ${isBusy ? 'disabled' : ''}>登録して開始</button>
            </div>
          </form>
        `;
      } else if (isRemote && recoverStep === 'confirm') {
        bodyHtml = `
          <form class="st-auth-form" data-auth-form="recover-confirm">
            <p class="st-auth-note">登録メールに届いた6桁のコードと、新しく設定する4桁のIDを入力してください。</p>
            <label class="st-auth-field">
              <span>プレイヤー名 または 登録メールアドレス</span>
              <input type="text" name="recoveryIdentifier" value="${escapeHtml(draft.recoveryIdentifier)}" required />
            </label>
            <label class="st-auth-field">
              <span>メールの6桁コード</span>
              <input type="text" name="resetCode" inputmode="numeric" maxlength="6" placeholder="123456" value="${escapeHtml(draft.resetCode)}" required />
            </label>
            <label class="st-auth-field">
              <span>新しい4桁ID（半角数字4桁）</span>
              <input type="password" name="newPlayerId" inputmode="numeric" maxlength="4" placeholder="0000" value="${escapeHtml(draft.newPlayerId)}" required />
            </label>
            ${feedbackHtml}
            <div class="st-auth-sub-links">
              <button type="button" class="st-auth-text-link" data-recover-step="request">コードを再送信する</button>
              <button type="button" class="st-auth-text-link" data-switch-tab="login">ログインへ戻る</button>
            </div>
            <div class="st-modal-actions">
              <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="close">閉じる</button>
              <button type="submit" class="st-btn st-btn-volt st-btn-sm" ${isBusy ? 'disabled' : ''}>IDを再設定</button>
            </div>
          </form>
        `;
      } else {
        bodyHtml = `
          <form class="st-auth-form" data-auth-form="recover">
            <p class="st-auth-note">${
              isRemote
                ? '登録メール宛に6桁の再設定コードを送信します（有効期限15分）。'
                : '登録時にメールアドレスを設定したアカウントのみ、ID確認用の送信処理を実行できます。'
            }</p>
            <label class="st-auth-field">
              <span>プレイヤー名 または 登録メールアドレス</span>
              <input type="text" name="recoveryIdentifier" placeholder="例: KENTO / example@mail.com" value="${escapeHtml(draft.recoveryIdentifier)}" required />
            </label>
            ${feedbackHtml}
            <div class="st-auth-sub-links">
              ${
                isRemote
                  ? `<button type="button" class="st-auth-text-link" data-recover-step="confirm">すでにコードをお持ちの方</button>`
                  : `<button type="button" class="st-auth-text-link" data-switch-tab="login">ログイン画面に戻る</button>`
              }
            </div>
            <div class="st-modal-actions">
              <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="close">閉じる</button>
              <button type="submit" class="st-btn st-btn-gold st-btn-sm" ${isBusy ? 'disabled' : ''}>${
                isRemote ? 'コード送信' : '送信'
              }</button>
            </div>
          </form>
        `;
      }

      this.modalEl.innerHTML = `
        <div class="st-modal-card st-controls-card st-auth-card">
          <div class="st-modal-kicker" style="color:#E8B931">PLAYER ACCOUNT // OPTIONAL LOGIN</div>
          <div class="st-modal-title">${
            tab === 'login' ? 'ログイン' : tab === 'register' ? 'アカウント登録' : 'IDを忘れた場合'
          }</div>
          <div class="st-auth-tabs">
            <button type="button" class="st-auth-tab ${tab === 'login' ? 'is-active' : ''}" data-switch-tab="login">ログイン</button>
            <button type="button" class="st-auth-tab ${tab === 'register' ? 'is-active' : ''}" data-switch-tab="register">新規登録</button>
            <button type="button" class="st-auth-tab ${tab === 'recover' ? 'is-active' : ''}" data-switch-tab="recover">ID確認</button>
          </div>
          ${bodyHtml}
        </div>
      `;

      const closeModal = () => this.modalEl.classList.add('is-hidden');
      this.modalEl.querySelectorAll('[data-action="close"], [data-action="guest-close"]').forEach((btn) => {
        btn.onclick = closeModal;
      });

      const syncDraftFromInputs = () => {
        const form = this.modalEl.querySelector('[data-auth-form]');
        if (!form) return;
        if (form.playerName) draft.playerName = form.playerName.value;
        if (form.playerId) draft.playerId = form.playerId.value;
        if (form.recoveryEmail) draft.recoveryEmail = form.recoveryEmail.value;
        if (form.recoveryIdentifier) draft.recoveryIdentifier = form.recoveryIdentifier.value;
        if (form.resetCode) draft.resetCode = form.resetCode.value;
        if (form.newPlayerId) draft.newPlayerId = form.newPlayerId.value;
        if (form.carryOverGuest) draft.carryOverGuest = form.carryOverGuest.checked;
      };

      this.modalEl.querySelectorAll('[data-switch-tab]').forEach((btn) => {
        btn.onclick = () => {
          syncDraftFromInputs();
          tab = btn.dataset.switchTab;
          feedback = null;
          renderModal();
        };
      });

      this.modalEl.querySelectorAll('[data-recover-step]').forEach((btn) => {
        btn.onclick = () => {
          syncDraftFromInputs();
          recoverStep = btn.dataset.recoverStep;
          feedback = null;
          renderModal();
        };
      });

      const formEl = this.modalEl.querySelector('[data-auth-form]');
      if (!formEl) return;

      formEl.onsubmit = async (e) => {
        e.preventDefault();
        if (isBusy) return;
        syncDraftFromInputs();
        isBusy = true;
        feedback = null;
        renderModal();

        if (tab === 'login') {
          const res = await this.auth.login({
            playerName: draft.playerName,
            playerId: draft.playerId,
          });
          isBusy = false;
          if (!res.ok) {
            feedback = { type: 'error', text: res.error };
            renderModal();
            return;
          }

          if (hasGuestProgress) {
            this._showGuestMergeModal(res.account, res.rawSaveData, guestSnapshot);
          } else {
            this._syncAfterAuthChange(res.rawSaveData || this._createDefaultSave(), {
              pushToRemote: false,
            });
            closeModal();
            this.showToast(`LOGIN: ${res.account.playerName}`, '#C6F91F');
          }
          return;
        }

        if (tab === 'register') {
          const initialSave = draft.carryOverGuest ? guestSnapshot : this._createDefaultSave();
          const res = await this.auth.register({
            playerName: draft.playerName,
            playerId: draft.playerId,
            recoveryEmail: draft.recoveryEmail,
            initialSaveData: initialSave,
          });
          isBusy = false;
          if (!res.ok) {
            feedback = { type: 'error', text: res.error };
            renderModal();
            return;
          }
          this._syncAfterAuthChange(res.rawSaveData || initialSave, { pushToRemote: false });
          closeModal();
          this.showToast(`REGISTERED: ${res.account.playerName}`, '#C6F91F');
          return;
        }

        if (tab === 'recover') {
          if (isRemote && recoverStep === 'confirm') {
            const res = await this.auth.confirmIdReset({
              identifier: draft.recoveryIdentifier,
              code: draft.resetCode,
              newPlayerId: draft.newPlayerId,
            });
            isBusy = false;
            if (res.ok) {
              draft.playerId = '';
              draft.resetCode = '';
              draft.newPlayerId = '';
              tab = 'login';
              recoverStep = 'request';
              feedback = { type: 'success', text: res.message };
            } else {
              feedback = { type: 'error', text: res.error };
            }
            renderModal();
            return;
          }

          const res = await this.auth.requestIdReset(draft.recoveryIdentifier);
          isBusy = false;
          feedback = {
            type: res.ok ? 'success' : 'error',
            text: res.ok ? res.message : res.error,
          };
          if (res.ok && isRemote) {
            recoverStep = 'confirm';
          }
          renderModal();
        }
      };
    };

    this.modalEl.classList.remove('is-hidden');
    renderModal();
  }

  _showGuestMergeModal(account, rawAccountSave, guestSave) {
    const accountSave = rawAccountSave
      ? this._normalizeSaveData(rawAccountSave)
      : this._createDefaultSave();

    this.modalEl.innerHTML = `
      <div class="st-modal-card st-controls-card st-auth-card">
        <div class="st-modal-kicker" style="color:#C6F91F">GUEST DATA DETECTED</div>
        <div class="st-modal-title">ゲスト記録の引き継ぎ</div>
        <div class="st-modal-desc">
          ゲストプレイの進行・記録が見つかりました。<strong>${account.playerName}</strong> のデータと統合しますか？
        </div>
        <div class="st-auth-compare">
          <div class="st-auth-compare-box">
            <span>GUEST</span>
            <strong>BEST ${guestSave.bestSurvivalStreak || 0}連勝</strong>
            <small>${guestSave.records?.wins || 0}勝 / EXP ${(guestSave.exp || 0).toLocaleString()}</small>
          </div>
          <div class="st-auth-compare-box">
            <span>${account.playerName}</span>
            <strong>BEST ${accountSave.bestSurvivalStreak || 0}連勝</strong>
            <small>${accountSave.records?.wins || 0}勝 / EXP ${(accountSave.exp || 0).toLocaleString()}</small>
          </div>
        </div>
        <div class="st-modal-actions">
          <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="use-account">アカウントのみ</button>
          <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="merge-guest">記録を統合してログイン</button>
        </div>
      </div>
    `;
    this.modalEl.classList.remove('is-hidden');

    this.modalEl.querySelector('[data-action="use-account"]').onclick = () => {
      this._syncAfterAuthChange(accountSave, { pushToRemote: false });
      this.modalEl.classList.add('is-hidden');
      this.showToast(`LOGIN: ${account.playerName}`, '#C6F91F');
    };

    this.modalEl.querySelector('[data-action="merge-guest"]').onclick = () => {
      const merged = this._mergeSaveData(accountSave, guestSave);
      this._syncAfterAuthChange(merged, { pushToRemote: true, immediate: true });
      this.modalEl.classList.add('is-hidden');
      this.showToast(`MERGED & LOGIN: ${account.playerName}`, '#C6F91F');
    };
  }

  _showAccountModal() {
    let showId = false;
    let feedback = null;

    const escapeHtml = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const renderModal = () => {
      const account = this.auth.getCurrentAccount();
      if (!account) {
        this._showAuthModal('login');
        return;
      }
      const rawId = this.auth.getCurrentAccountRawId();
      const idText = showId && rawId ? rawId : '••••';
      const feedbackHtml = feedback
        ? `<div class="st-auth-msg is-${feedback.type}">${escapeHtml(feedback.text)}</div>`
        : '';

      this.modalEl.innerHTML = `
        <div class="st-modal-card st-controls-card st-auth-card">
          <div class="st-modal-kicker" style="color:#C6F91F">LOGGED IN // ACCOUNT</div>
          <div class="st-modal-title">${escapeHtml(account.playerName)}</div>

          <div class="st-auth-info-grid">
            <div class="st-auth-info-row">
              <span>4桁ID</span>
              <span class="st-auth-id-wrap">
                <strong>${idText}</strong>
                ${
                  rawId
                    ? `<button type="button" class="st-auth-mini-btn" data-action="toggle-id">${showId ? '隠す' : '表示'}</button>`
                    : ''
                }
              </span>
            </div>
            <div class="st-auth-info-row">
              <span>BEST連勝 / 戦績</span>
              <strong>${this.saveData.bestSurvivalStreak || 0}連勝 / ${this.saveData.records?.wins || 0}W-${this.saveData.records?.losses || 0}L</strong>
            </div>
            ${
              this.auth.isRemoteMode()
                ? `<div class="st-auth-info-row">
                    <span>クラウド同期</span>
                    <button type="button" class="st-auth-mini-btn" data-action="manual-sync">最新データを取得</button>
                  </div>`
                : ''
            }
          </div>

          <form class="st-auth-form" data-action="update-email-form">
            <label class="st-auth-field">
              <span>ID忘却時の送信用メールアドレス（任意・空で解除）</span>
              <input type="email" name="recoveryEmail" placeholder="example@mail.com" value="${escapeHtml(account.recoveryEmail || '')}" />
            </label>
            ${feedbackHtml}
            <div class="st-modal-actions" style="justify-content:space-between; width:100%;">
              <button type="button" class="st-btn st-btn-danger st-btn-sm" data-action="logout">ログアウト</button>
              <div style="display:flex; gap:6px;">
                <button type="submit" class="st-btn st-btn-outline st-btn-sm">メール保存</button>
                <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="close">OK</button>
              </div>
            </div>
          </form>
        </div>
      `;

      const toggleBtn = this.modalEl.querySelector('[data-action="toggle-id"]');
      if (toggleBtn) {
        toggleBtn.onclick = () => {
          showId = !showId;
          renderModal();
        };
      }

      const syncBtn = this.modalEl.querySelector('[data-action="manual-sync"]');
      if (syncBtn) {
        syncBtn.onclick = async () => {
          syncBtn.disabled = true;
          await this._hydrateRemoteSession({ notify: true });
          syncBtn.disabled = false;
          renderModal();
        };
      }

      this.modalEl.querySelector('[data-action="close"]').onclick = () => {
        this.modalEl.classList.add('is-hidden');
      };

      this.modalEl.querySelector('[data-action="logout"]').onclick = () => {
        this.auth.logout();
        this._syncAfterAuthChange(this._loadGuestSave(), { pushToRemote: false });
        this.modalEl.classList.add('is-hidden');
        this.showToast('LOGGED OUT (GUEST MODE)', '#E8B931');
      };

      this.modalEl.querySelector('[data-action="update-email-form"]').onsubmit = async (e) => {
        e.preventDefault();
        const emailVal = e.target.recoveryEmail.value;
        const res = await this.auth.updateRecoveryEmail(emailVal);
        feedback = res.ok
          ? { type: 'success', text: res.recoveryEmail ? 'メールアドレスを保存しました。' : 'メールアドレスを解除しました。' }
          : { type: 'error', text: res.error };
        renderModal();
      };
    };

    this.modalEl.classList.remove('is-hidden');
    renderModal();
  }

  _showSurvivalRankingModal() {
    let state = { loading: true, error: null, data: null };
    let cancelled = false;

    const escapeHtml = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const renderModal = () => {
      const authProfile = this.getAuthProfile();
      const myBest = this.saveData.bestSurvivalStreak || 0;
      const milestones = this._getSurvivalMilestoneEntries();

      const milestoneHtml = milestones
        .map((m) => {
          const achieved = myBest >= m.streak;
          const charLabel = m.character ? m.character.name : `+${m.bonusExp}`;
          return `
            <div class="st-ms-chip ${achieved ? 'is-done' : ''}">
              <strong>${m.streak}連勝</strong>
              <span>${achieved ? '✓ ' : ''}${escapeHtml(charLabel)}</span>
            </div>
          `;
        })
        .join('');

      let listHtml = '';
      if (state.loading) {
        listHtml = `<div class="st-rank-empty">ランキングを読み込み中...</div>`;
      } else if (state.error) {
        listHtml = `<div class="st-auth-msg is-error">${escapeHtml(state.error)}</div>`;
      } else if (!state.data?.entries?.length) {
        listHtml = `<div class="st-rank-empty">まだ記録が登録されていません。最初のランカーになろう！</div>`;
      } else {
        listHtml = `
          <div class="st-rank-table">
            <div class="st-rank-row st-rank-head">
              <span>#</span>
              <span>PLAYER</span>
              <span>BEST</span>
              <span>W-L</span>
            </div>
            ${state.data.entries
              .map((entry) => {
                const titleDef =
                  TITLES.find((t) => t.id === entry.equippedTitleId) || TITLES[0];
                const medalCls =
                  entry.rank === 1
                    ? 'is-gold'
                    : entry.rank === 2
                      ? 'is-silver'
                      : entry.rank === 3
                        ? 'is-bronze'
                        : '';
                return `
                  <div class="st-rank-row ${entry.isMe ? 'is-me' : ''}">
                    <span class="st-rank-num ${medalCls}">${entry.rank}</span>
                    <span class="st-rank-player">
                      <strong>${escapeHtml(entry.playerName)}</strong>
                      <small style="color:${titleDef.color}">【${escapeHtml(titleDef.name)}】</small>
                    </span>
                    <span class="st-rank-streak">${entry.bestSurvivalStreak}<em>連勝</em></span>
                    <span class="st-rank-wl">${entry.wins}-${entry.losses}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
        `;
      }

      const myRankData = state.data?.me || null;
      const myBarHtml = authProfile.isLoggedIn
        ? `
          <div class="st-rank-mybar">
            <div>
              <span class="st-rank-mytag">YOUR RECORD</span>
              <strong>${escapeHtml(authProfile.playerName)}</strong>
            </div>
            <div class="st-rank-mystat">
              <span>${
                myRankData?.rank
                  ? `${myRankData.rank}位 / ${state.data?.totalPlayers || 0}人`
                  : '記録なし（1勝以上で掲載）'
              }</span>
              <strong>BEST ${Math.max(myBest, myRankData?.bestSurvivalStreak || 0)}連勝</strong>
            </div>
          </div>
        `
        : `
          <div class="st-rank-mybar is-guest">
            <div>
              <span class="st-rank-mytag">GUEST MODE</span>
              <strong>BEST ${myBest}連勝（端末内記録）</strong>
              <small>ログイン・新規登録するとそのままランキングへ参加できます</small>
            </div>
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="rank-open-auth">
              登録して参加
            </button>
          </div>
        `;

      this.modalEl.innerHTML = `
        <div class="st-modal-card st-controls-card st-rank-card">
          <div class="st-rank-topbar">
            <div>
              <div class="st-modal-kicker" style="color:#E8B931">
                SURVIVAL LEADERBOARD ${state.data?.isLocal ? '// LOCAL' : '// CLOUD'}
              </div>
              <div class="st-modal-title">連勝ランキング</div>
            </div>
            <button type="button" class="st-auth-mini-btn" data-action="rank-refresh" ${
              state.loading ? 'disabled' : ''
            }>更新</button>
          </div>

          ${myBarHtml}

          <div class="st-ms-wrap">
            <div class="st-block-label">連勝報酬マイルストーン（達成でキャラ解放＆EXP）</div>
            <div class="st-ms-grid">${milestoneHtml}</div>
          </div>

          <div class="st-rank-scroll">${listHtml}</div>

          <div class="st-modal-actions">
            <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="close">閉じる</button>
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="rank-play">サバイバル挑戦</button>
          </div>
        </div>
      `;

      this.modalEl.querySelector('[data-action="close"]').onclick = () => {
        cancelled = true;
        this.modalEl.classList.add('is-hidden');
      };

      const refreshBtn = this.modalEl.querySelector('[data-action="rank-refresh"]');
      if (refreshBtn) {
        refreshBtn.onclick = () => {
          void fetchBoard();
        };
      }

      const playBtn = this.modalEl.querySelector('[data-action="rank-play"]');
      if (playBtn) {
        playBtn.onclick = () => {
          cancelled = true;
          this.modalEl.classList.add('is-hidden');
          this._startSurvivalMatch(true);
        };
      }

      const authBtn = this.modalEl.querySelector('[data-action="rank-open-auth"]');
      if (authBtn) {
        authBtn.onclick = () => {
          cancelled = true;
          this._showAuthModal('register');
        };
      }
    };

    const fetchBoard = async () => {
      state = { ...state, loading: true, error: null };
      renderModal();
      const res = await this.auth.getSurvivalLeaderboard({ limit: 50 });
      if (cancelled || this.modalEl.classList.contains('is-hidden')) return;
      state = res.ok
        ? { loading: false, error: null, data: res }
        : { loading: false, error: res.error || '取得に失敗しました。', data: null };
      renderModal();
    };

    this.modalEl.classList.remove('is-hidden');
    void fetchBoard();
  }

  _renderCurrentScreen() {
    switch (this.currentScreen) {
      case 'title':
        this._renderTitleScreen();
        break;
      case 'tour':
        this._renderTourScreen();
        break;
      case 'team':
        this._renderTeamScreen();
        break;
      case 'result':
        this._renderResultScreen();
        break;
      case 'minigame':
        this._renderMinigameScreen();
        break;
      case 'minigame_result':
        this._renderMinigameResultScreen();
        break;
      case 'online':
        this._renderOnlineScreen();
        break;
      case 'online_result':
        this._renderOnlineResultScreen();
        break;
      default:
        break;
    }
  }

  /* ========================================================================
   * 1. タイトル画面（3Dライブ体育館を開放する非対称スポーツ中継レイアウト）
   * ======================================================================== */

  _renderTitleScreen() {
    const cleared = this.saveData.clearedStageIds.length;
    const totalStages = this.getVisibleStages().length;
    const nextStage = this.getStageByIndex(
      Math.min(this.saveData.highestUnlockedStageIndex, Math.max(0, totalStages - 1))
    );
    const lineup = this.getActiveLineupCharacters();
    const teamOvr = this.getTeamAverageOvr();
    const authProfile = this.getAuthProfile();

    const lineupHudRows = ROLES.map((role) => {
      const c = lineup[role];
      const eff = c ? c.stats : null;
      const ovr = this.calcOvr(eff);
      const meta = ROLE_META[role];
      return `
        <div class="st-regu-row">
          <span class="st-regu-tag" style="color:${meta.color}">${meta.short}</span>
          <span class="st-regu-name">${c ? c.name : '-'}</span>
          <span class="st-regu-ovr">${ovr}</span>
        </div>
      `;
    }).join('');

    this.overlayEl.innerHTML = `
      <div class="st-title-stage">
        <div class="st-title-rail st-enter">
          <div class="st-title-brand">
            <div class="st-emblem-box">${svgTakrawEmblem(28)}</div>
            <div>
              <div class="st-kicker">CYBER REGU CIRCUIT</div>
              <h1 class="st-wordmark">超電脳！<span>セパタクロー</span><small>ONLINE</small></h1>
            </div>
          </div>

          <nav class="st-nav-stack" aria-label="メインメニュー">
            <button type="button" class="st-nav-item st-nav-primary" data-action="go-tour">
              <span class="st-nav-index">01</span>
              <span class="st-nav-body">
                <span class="st-nav-label">ワールドツアー</span>
                <span class="st-nav-sub">NEXT: ST.${nextStage ? nextStage.stageNumber : 1} ${nextStage ? nextStage.nameJa : ''}</span>
              </span>
              <span class="st-nav-right">
                <span class="st-nav-stat">${cleared}/${totalStages}</span>
                ${svgArrowRight(16)}
              </span>
            </button>

            <button type="button" class="st-nav-item" data-action="go-team">
              <span class="st-nav-index">02</span>
              <span class="st-nav-body">
                <span class="st-nav-label">編成 &amp; トレーニング</span>
                <span class="st-nav-sub">選手入替・EXP能力強化</span>
              </span>
              <span class="st-nav-right">
                <span class="st-nav-stat">OVR ${teamOvr}</span>
                ${svgArrowRight(16)}
              </span>
            </button>

            <div class="st-nav-split">
              <button type="button" class="st-nav-item" data-action="go-survival">
                <span class="st-nav-index">03</span>
                <span class="st-nav-body">
                  <span class="st-nav-label">SURVIVAL MODE</span>
                  <span class="st-nav-sub">${(() => {
                    const nm = this._getNextSurvivalMilestone(this.saveData.bestSurvivalStreak || 0);
                    return nm
                      ? `次の報酬: ${nm.streak}連勝${nm.character ? ` (${nm.character.name})` : ''} / EXP最大×4.0`
                      : '全マイルストーン達成・EXP最大×4.0';
                  })()}</span>
                </span>
                <span class="st-nav-right">
                  <span class="st-nav-stat">BEST ${this.saveData.bestSurvivalStreak || 0}</span>
                  ${svgArrowRight(16)}
                </span>
              </button>
              <button type="button" class="st-nav-rank-btn" data-action="open-survival-ranking">
                <span>RANK</span>
                <strong>${svgCrown(13)}</strong>
              </button>
            </div>

            <div class="st-nav-split">
              <button type="button" class="st-nav-item" data-action="go-minigame">
                <span class="st-nav-index">04</span>
                <span class="st-nav-body">
                  <span class="st-nav-label">MINIGAMES</span>
                  <span class="st-nav-sub">特訓ミニゲーム3種・限定キャラ6体解放</span>
                </span>
                <span class="st-nav-right">
                  <span class="st-nav-stat">${(() => {
                    const done = MINIGAME_DEFS.reduce(
                      (acc, d) => acc + d.rewards.filter((r) => (this.saveData.minigameBestScores?.[d.id] || 0) >= r.score).length,
                      0
                    );
                    return `REWARD ${done}/6`;
                  })()}</span>
                  ${svgArrowRight(16)}
                </span>
              </button>
              <button type="button" class="st-nav-rank-btn" data-action="open-minigame-ranking">
                <span>RANK</span>
                <strong>${svgCrown(13)}</strong>
              </button>
            </div>

            <button type="button" class="st-nav-item st-nav-online" data-action="go-online">
              <span class="st-nav-index">05</span>
              <span class="st-nav-body">
                <span class="st-nav-label">ONLINE MATCH</span>
                <span class="st-nav-sub">合言葉で1vs1 低遅延P2Pオンライン対戦</span>
              </span>
              <span class="st-nav-right">
                <span class="st-nav-stat">${this.saveData.online?.wins || 0}W / ${this.saveData.online?.matches || 0}戦</span>
                ${svgArrowRight(16)}
              </span>
            </button>
          </nav>

          <div class="st-title-foot-actions">
            <div class="st-record-line">
              <span>RECORD</span>
              <strong>${this.saveData.records.wins}W - ${this.saveData.records.losses}L</strong>
            </div>
            <div class="st-foot-links">
              <button type="button" class="st-link-info" data-action="show-controls">
                CONTROLS
              </button>
              <button
                type="button"
                class="st-foot-auth-btn ${authProfile.isLoggedIn ? 'is-logged-in' : ''}"
                data-action="open-auth"
              >
                <span class="st-foot-auth-dot"></span>
                <span>${authProfile.isLoggedIn ? authProfile.playerName : 'LOGIN / 新規登録'}</span>
              </button>
            </div>
          </div>
        </div>

        <aside class="st-title-live-hud st-enter">
          <div class="st-live-badge">
            <span class="st-live-dot"></span>
            <span>LIVE COURT PREVIEW</span>
          </div>
          <div class="st-regu-card">
            <div class="st-regu-card-head">
              <span>ACTIVE REGU</span>
              <strong>TEAM OVR ${teamOvr}</strong>
            </div>
            ${lineupHudRows}
          </div>
        </aside>

        <footer class="st-broadcast-ticker">
          <div class="st-ticker-tag">WORLD CIRCUIT</div>
          <div class="st-ticker-metrics">
            <span>EXP <strong>${this.saveData.exp.toLocaleString()}</strong></span>
            <span class="st-sep">/</span>
            <span>STAGES <strong>${cleared}/${totalStages}</strong></span>
            <span class="st-sep">/</span>
            <span>ROSTER <strong>${this.saveData.unlockedCharacterIds.length}/${this.characters.length}</strong></span>
          </div>
          <div class="st-ticker-right">${
            authProfile.isLoggedIn ? `ACCOUNT: ${authProfile.playerName}` : 'GUEST / AUTO-SAVE'
          }</div>
        </footer>
      </div>
    `;

    this.overlayEl.querySelector('[data-action="go-tour"]').onclick = () => this.showScreen('tour');
    this.overlayEl.querySelector('[data-action="go-team"]').onclick = () => this.showScreen('team');
    this.overlayEl.querySelector('[data-action="go-online"]').onclick = () => {
      this.onlineUi.errorMessage = '';
      this.onlineUi.statusMessage = '';
      this.showScreen('online');
    };
    this.overlayEl.querySelector('[data-action="show-controls"]').onclick = () => {
      this._showControlsModal();
    };
    this.overlayEl.querySelector('[data-action="open-auth"]').onclick = () => {
      if (authProfile.isLoggedIn) {
        this._showAccountModal();
      } else {
        this._showAuthModal('login');
      }
    };
    this.overlayEl.querySelector('[data-action="go-survival"]').onclick = () => {
      this._startSurvivalMatch(true);
    };
    this.overlayEl.querySelector('[data-action="open-survival-ranking"]').onclick = () => {
      this._showSurvivalRankingModal();
    };
    this.overlayEl.querySelector('[data-action="go-minigame"]').onclick = () => {
      this.showScreen('minigame');
    };
    this.overlayEl.querySelector('[data-action="open-minigame-ranking"]').onclick = () => {
      this._showMinigameRankingModal(MINIGAME_DEFS[0].id);
    };
  }

  /* ========================================================================
   * 2. ワールドツアー選択画面（6カ国トーナメント・スカウティングボード）
   * ======================================================================== */

  _renderTourScreen() {
    const selectedStage = this.getStageByIndex(this.selectedStageIndex);
    const isSelectedUnlocked =
      DEBUG_UNLOCK_ALL_STAGES || this.selectedStageIndex <= this.saveData.highestUnlockedStageIndex;
    const isSelectedCleared =
      selectedStage && this.saveData.clearedStageIds.includes(selectedStage.id);
    const baseExp = STAGE_BASE_EXP[this.selectedStageIndex] ?? 220;
    const stageUnlockChars = selectedStage
      ? this.characters.filter(
          (c) => c.unlockStageId === selectedStage.id || c.id === selectedStage.unlockCharacterId
        )
      : [];

    const stageRowsHtml = this.stages
      .map((stage, idx) => {
        if (!this._isStageVisible(stage)) return '';
        const unlocked =
          DEBUG_UNLOCK_ALL_STAGES || idx <= this.saveData.highestUnlockedStageIndex;
        const cleared = this.saveData.clearedStageIds.includes(stage.id);
        const active = idx === this.selectedStageIndex;
        const jersey = toCssColor(stage.uniform?.jerseyColor, '#E8B931');
        const trim = toCssColor(stage.uniform?.jerseyTrimColor, '#F4F3EE');
        const diffBars = Array.from({ length: 6 }, (_, i) =>
          `<i class="${i < stage.difficulty ? 'is-on' : ''}"></i>`
        ).join('');

        return `
          <button
            type="button"
            class="st-nation-card ${active ? 'is-selected' : ''} ${unlocked ? '' : 'is-locked'}"
            data-stage-index="${idx}"
            style="--team-accent:${jersey};"
          >
            <div class="st-nation-top">
              <div class="st-nation-flag-wrap">
                ${svgFlag(stage.countryCode, jersey, trim)}
                <span class="st-nation-num">ST.0${stage.stageNumber}</span>
              </div>
              <span class="st-nation-status ${cleared ? 'is-clear' : unlocked ? 'is-open' : 'is-lock'}">
                ${cleared ? `${svgCheck(11)} CLEARED` : unlocked ? 'OPEN' : `${svgLock(11)} LOCKED`}
              </span>
            </div>
            <div class="st-nation-name">${stage.nameJa}</div>
            <div class="st-nation-tag">${stage.styleTag}</div>
            <div class="st-nation-foot">
              <span class="st-nation-code">${stage.countryCode}</span>
              <span class="st-diff-bars" aria-label="難易度 ${stage.difficulty}/6">${diffBars}</span>
            </div>
          </button>
        `;
      })
      .join('');

    const oppRosterHtml = selectedStage
      ? ROLES.map((role) => {
          const member = selectedStage.roster?.[role];
          if (!member) return '';
          const ovr = this.calcOvr(member.stats);
          const topStat = STAT_KEYS.reduce(
            (best, k) => ((member.stats[k] || 0) > (member.stats[best] || 0) ? k : best),
            'POW'
          );
          return `
            <div class="st-scout-row">
              <span class="st-scout-role" style="color:${ROLE_META[role].color}">${ROLE_META[role].short}</span>
              <span class="st-scout-name">${member.name}</span>
              <span class="st-scout-peak">${topStat} <b>${member.stats[topStat]}</b></span>
              <span class="st-scout-ovr">${ovr}</span>
            </div>
          `;
        }).join('')
      : '';

    const jersey = toCssColor(selectedStage?.uniform?.jerseyColor, '#E8B931');
    const trim = toCssColor(selectedStage?.uniform?.jerseyTrimColor, '#F4F3EE');

    this.overlayEl.innerHTML = `
      <div class="st-page-shell st-enter">
        <header class="st-header st-header-team">
          <div class="st-header-left">
            <button type="button" class="st-back-btn" data-action="back">
              ${svgArrowLeft(14)}<span>TITLE</span>
            </button>
            <div class="st-header-title">
              <span class="st-header-kicker">WORLD CIRCUIT // STAGE SELECT</span>
              <h2>WORLD TOUR</h2>
            </div>
            <div class="st-team-header-tools">
              <div class="st-exp-chip">
                <span>EXP</span>
                <strong>${this.saveData.exp.toLocaleString()}</strong>
              </div>
              <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="go-team">
                REGU &amp; TRAINING ${svgArrowRight(13)}
              </button>
            </div>
          </div>
        </header>

        <main class="st-tour-layout">
          <section class="st-nation-grid">${stageRowsHtml}</section>

          <aside class="st-scout-panel">
            ${
              selectedStage
                ? `
              <div class="st-scout-head" style="--team-accent:${jersey}">
                <div class="st-scout-flag-lg">
                  ${svgFlag(selectedStage.countryCode, jersey, trim)}
                </div>
                <div class="st-scout-head-txt">
                  <div class="st-scout-kicker">STAGE 0${selectedStage.stageNumber} // ${selectedStage.teamName}</div>
                  <div class="st-scout-title">${selectedStage.nameJa}</div>
                  <div class="st-scout-style">${selectedStage.styleTag}</div>
                </div>
              </div>

              <p class="st-scout-desc">${selectedStage.description}</p>

              <div class="st-scout-hint">
                <span class="st-hint-tag">SCOUT NOTE</span>
                <span>${selectedStage.tacticalHint}</span>
              </div>

              <div class="st-scout-block">
                <div class="st-block-label">OPPONENT REGU</div>
                <div class="st-scout-list">${oppRosterHtml}</div>
              </div>

              <div class="st-reward-strip">
                <div class="st-reward-item">
                  <span>WIN REWARD</span>
                  <strong>+${baseExp} EXP${!isSelectedCleared ? ' + FIRST' : ''}</strong>
                </div>
                ${stageUnlockChars
                  .map((ch) => {
                    const isUnlocked = this.saveData.unlockedCharacterIds.includes(ch.id);
                    const condLabel = ch.unlockCondition?.label || 'ステージクリア';
                    return `
                  <div class="st-reward-item is-unlock">
                    <span>${isUnlocked ? 'UNLOCKED' : condLabel}</span>
                    <strong>${ch.name} (${ROLE_META[ch.role].short})${isUnlocked ? ' ✓' : ''}</strong>
                  </div>`;
                  })
                  .join('')}
              </div>

              <div class="st-scout-cta">
                ${
                  isSelectedUnlocked
                    ? `
                  <button type="button" class="st-btn st-btn-volt st-btn-kickoff" data-action="start-match">
                    <span>KICK OFF</span>
                    ${svgArrowRight(17)}
                  </button>`
                    : `
                  <button type="button" class="st-btn st-btn-locked-lg" disabled>
                    ${svgLock(14)}
                    <span>STAGE 0${selectedStage.stageNumber - 1} クリアで解放</span>
                  </button>`
                }
              </div>
            `
                : ''
            }
          </aside>
        </main>
      </div>
    `;

    this.overlayEl.querySelector('[data-action="back"]').onclick = () => this.showScreen('title');
    this.overlayEl.querySelector('[data-action="go-team"]').onclick = () => this.showScreen('team');

    this.overlayEl.querySelectorAll('.st-nation-card').forEach((btn) => {
      btn.onclick = () => {
        this.selectedStageIndex = Number(btn.dataset.stageIndex);
        this._renderTourScreen();
      };
    });

    const startBtn = this.overlayEl.querySelector('[data-action="start-match"]');
    if (startBtn && selectedStage && isSelectedUnlocked) {
      startBtn.onclick = () => {
        this.hideForMatch();
        if (this.onStartMatch) {
          this.onStartMatch({
            stage: selectedStage,
            lineupCharacters: this.getActiveLineupCharacters(),
          });
        }
      };
    }
  }

  /* ========================================================================
   * 3. チーム編成＆レベリング画面（ハーフコート戦術図＋4軸レーダーチャート）
   * ======================================================================== */

  _renderTeamScreen() {
    const activeRole = this.selectedRole;
    const selectedCharId = this.saveData.lineup[activeRole];
    const selectedChar = this.charMap.get(selectedCharId);
    const currentStats = this.getCharacterEffectiveStats(selectedCharId);
    const previewStats = this.getCharacterEffectiveStats(selectedCharId, this.pendingDeltas);
    const pendingCost = this.getPendingUpgradeCost(selectedCharId);
    const remainingExp = this.saveData.exp - pendingCost;
    const hasPending = STAT_KEYS.some((k) => this.pendingDeltas[k] > 0);
    const curOvr = this.calcOvr(currentStats);
    const prevOvr = this.calcOvr(previewStats);

    const courtNodesHtml = ROLES.map((role) => {
      const cid = this.saveData.lineup[role];
      const ch = this.charMap.get(cid);
      const eff = this.getCharacterEffectiveStats(cid);
      const ovr = this.calcOvr(eff);
      const meta = ROLE_META[role];
      const isSelected = role === activeRole;
      return `
        <button
          type="button"
          class="st-court-node st-node-${role} ${isSelected ? 'is-selected' : ''}"
          data-role="${role}"
          style="--role-color:${meta.color}"
        >
          <span class="st-node-badge">${meta.short}</span>
          <span class="st-node-info">
            <strong>${ch ? ch.name : '-'}</strong>
            <em>OVR ${ovr}</em>
          </span>
        </button>
      `;
    }).join('');

    const roleCandidates = this.characters.filter((c) => c.role === activeRole);
    const candidateListHtml = roleCandidates
      .map((c) => {
        const unlocked = this._isCharacterUnlocked(c.id);
        const equipped = c.id === selectedCharId;
        const unlockStage = c.unlockStageId ? this.stageMap.get(c.unlockStageId) : null;
        const eff = this.getCharacterEffectiveStats(c.id);
        const ovr = this.calcOvr(eff);
        const jersey = toCssColor(c.appearance?.jerseyColor, '#2563EB');
        const trim = toCssColor(c.appearance?.jerseyTrimColor, '#F4F3EE');

        return `
          <button
            type="button"
            class="st-roster-item ${equipped ? 'is-equipped' : ''} ${unlocked ? '' : 'is-locked'}"
            data-char-id="${c.id}"
            ${unlocked ? '' : 'disabled'}
          >
            <span class="st-kit-chip" style="background:${jersey}; border-bottom-color:${trim}"></span>
            <span class="st-roster-main">
              <span class="st-roster-name">
                ${c.name} <small>${c.nameJa}</small>
                ${equipped ? '<span class="st-in-badge">ACTIVE</span>' : ''}
              </span>
              <span class="st-roster-sub">
                ${
                  unlocked
                    ? c.title
                    : `${svgLock(10)} ${c.unlockCondition?.label || `${unlockStage ? unlockStage.nameJa : 'ツアー進行'} 撃破で解放`}`
                }
              </span>
            </span>
            <span class="st-roster-ovr">${unlocked ? ovr : '--'}</span>
          </button>
        `;
      })
      .join('');

    // 4ステータス強化行（POW / JMP / SPD / FLX）
    const statRowsHtml = STAT_KEYS.map((key) => {
      const meta = STAT_META[key];
      const cur = currentStats[key];
      const delta = this.pendingDeltas[key] || 0;
      const next = previewStats[key];
      const nextStepCost = this.getUpgradeCostForSinglePoint(next);
      const canAdd = next < MAX_STAT_VALUE && remainingExp >= nextStepCost;
      const canSub = delta > 0;

      return `
        <div class="st-train-row">
          <div class="st-train-key-col">
            <span class="st-train-key" style="color:${meta.color}">${meta.label}</span>
            <span class="st-train-desc">${meta.desc}</span>
          </div>
          <div class="st-train-bar">
            <div class="st-train-bar-cur" style="width:${cur}%; background:${meta.color}"></div>
            ${
              delta > 0
                ? `<div class="st-train-bar-add" style="left:${cur}%; width:${next - cur}%"></div>`
                : ''
            }
          </div>
          <div class="st-train-val">
            <span>${cur}</span>
            ${delta > 0 ? `<em class="st-train-next">+${delta}</em>` : ''}
          </div>
          <div class="st-train-btns">
            <button type="button" class="st-qty-btn" data-stat-sub="${key}" ${canSub ? '' : 'disabled'}>−</button>
            <button type="button" class="st-qty-btn is-add" data-stat-add="${key}" ${canAdd ? '' : 'disabled'}>
              ${next < MAX_STAT_VALUE ? `+1<small>${nextStepCost}</small>` : 'MAX'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    this.overlayEl.innerHTML = `
      <div class="st-page-shell st-enter">
        <header class="st-header st-header-team">
          <div class="st-header-left">
            <button type="button" class="st-back-btn" data-action="back">
              ${svgArrowLeft(14)}<span>TITLE</span>
            </button>
            <div class="st-header-title">
              <span class="st-header-kicker">SQUAD MANAGEMENT &amp; LEVELING</span>
              <h2>REGU &amp; TRAINING</h2>
            </div>
            <div class="st-team-header-tools">
              <div class="st-exp-chip ${hasPending ? 'is-spending' : ''}">
                <span>EXP</span>
                <strong>${this.saveData.exp.toLocaleString()}</strong>
                ${hasPending ? `<em class="st-exp-delta">→ ${remainingExp.toLocaleString()}</em>` : ''}
              </div>
              <button type="button" class="st-btn st-btn-outline st-btn-sm st-btn-title-ja" data-action="open-title">
                称号
              </button>
              <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="open-uniform">
                UNIFORM
              </button>
              <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="go-tour">
                WORLD TOUR ${svgArrowRight(13)}
              </button>
            </div>
          </div>
        </header>

        <main class="st-team-layout">
          <section class="st-team-col-left">
            <div class="st-court-box">
              <div class="st-court-label">FORMATION // TAP ROLE TO EDIT</div>
              <svg class="st-court-svg" viewBox="0 0 240 128" aria-hidden="true">
                <rect x="12" y="12" width="216" height="106" fill="rgba(232,185,49,0.05)" stroke="rgba(244,243,238,0.28)" stroke-width="1.4"/>
                <line x1="12" y1="12" x2="228" y2="12" stroke="#E8B931" stroke-width="3"/>
                <line x1="120" y1="12" x2="120" y2="118" stroke="rgba(244,243,238,0.16)" stroke-width="1" stroke-dasharray="3 3"/>
                <path d="M12 38 A26 26 0 0 0 38 12" fill="none" stroke="rgba(244,243,238,0.28)" stroke-width="1.2"/>
                <path d="M228 38 A26 26 0 0 1 202 12" fill="none" stroke="rgba(244,243,238,0.28)" stroke-width="1.2"/>
                <circle cx="120" cy="86" r="14" fill="none" stroke="rgba(244,243,238,0.28)" stroke-width="1.2"/>
              </svg>
              ${courtNodesHtml}
            </div>

            <div class="st-roster-wrap">
              <div class="st-block-label">
                SELECT ${ROLE_META[activeRole].label} <span>(${ROLE_META[activeRole].ja})</span>
              </div>
              <div class="st-roster-list">${candidateListHtml}</div>
            </div>
          </section>

          <section class="st-team-col-right">
            ${
              selectedChar
                ? `
              <div class="st-profile-head">
                <div class="st-profile-id">
                  <div class="st-profile-role" style="color:${ROLE_META[selectedChar.role].color}">
                    ${ROLE_META[selectedChar.role].label} // ${selectedChar.archetype}
                  </div>
                  <div class="st-profile-name">
                    ${selectedChar.name} <span>${selectedChar.nameJa}</span>
                  </div>
                  <div class="st-profile-bio">${selectedChar.title} — ${selectedChar.description}</div>
                </div>
                <div class="st-ovr-box">
                  <span>OVR</span>
                  <strong>${curOvr}${prevOvr > curOvr ? `<em>→${prevOvr}</em>` : ''}</strong>
                </div>
              </div>

              <div class="st-training-grid">
                <div class="st-radar-wrap">
                  ${svgRadarChart(currentStats, previewStats, hasPending)}
                </div>
                <div class="st-train-list">${statRowsHtml}</div>
              </div>

              <div class="st-train-footer">
                <div class="st-train-cost">
                  ${
                    hasPending
                      ? `COST <strong>-${pendingCost.toLocaleString()} EXP</strong> <span>(残り ${remainingExp.toLocaleString()})</span>`
                      : '＋1 で能力強化をプレビュー（レーダーチャート連動）'
                  }
                </div>
                <div class="st-train-actions">
                  <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="clear-preview" ${hasPending ? '' : 'disabled'}>
                    CANCEL
                  </button>
                  <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="apply-upgrade" ${hasPending ? '' : 'disabled'}>
                    APPLY UPGRADE
                  </button>
                </div>
              </div>
            `
                : ''
            }
          </section>
        </main>
      </div>
    `;

    this.overlayEl.querySelector('[data-action="back"]').onclick = () => this.showScreen('title');
    this.overlayEl.querySelector('[data-action="go-tour"]').onclick = () => this.showScreen('tour');

    this.overlayEl.querySelectorAll('.st-court-node').forEach((btn) => {
      btn.onclick = () => {
        this.selectedRole = btn.dataset.role;
        this.pendingDeltas = this._emptyStatBlock();
        this._renderTeamScreen();
      };
    });

    this.overlayEl.querySelector('[data-action="open-title"]').onclick = () => {
      this._showTitleModal();
    };

    this.overlayEl.querySelector('[data-action="open-uniform"]').onclick = () => {
      this._showUniformModal();
    };

    this.overlayEl.querySelectorAll('.st-roster-item:not([disabled])').forEach((btn) => {
      btn.onclick = () => {
        const nextId = btn.dataset.charId;
        if (this.saveData.lineup[activeRole] === nextId) return;
        this.saveData.lineup[activeRole] = nextId;
        this.pendingDeltas = this._emptyStatBlock();
        this._persistSave();
        if (this.onLineupChanged) {
          this.onLineupChanged(this.getActiveLineupCharacters());
        }
        const ch = this.charMap.get(nextId);
        this.showToast(`${ROLE_META[activeRole].label} → ${ch?.name}`, ROLE_META[activeRole].color);
        this._renderTeamScreen();
      };
    });

    this.overlayEl.querySelectorAll('[data-stat-add]').forEach((btn) => {
      btn.onclick = () => {
        const k = btn.dataset.statAdd;
        const curPreview = this.getCharacterEffectiveStats(selectedCharId, this.pendingDeltas)[k];
        const stepCost = this.getUpgradeCostForSinglePoint(curPreview);
        const curTotalCost = this.getPendingUpgradeCost(selectedCharId);
        if (curPreview < MAX_STAT_VALUE && this.saveData.exp - curTotalCost >= stepCost) {
          this.pendingDeltas[k] += 1;
          this._renderTeamScreen();
        }
      };
    });

    this.overlayEl.querySelectorAll('[data-stat-sub]').forEach((btn) => {
      btn.onclick = () => {
        const k = btn.dataset.statSub;
        if (this.pendingDeltas[k] > 0) {
          this.pendingDeltas[k] -= 1;
          this._renderTeamScreen();
        }
      };
    });

    const clearBtn = this.overlayEl.querySelector('[data-action="clear-preview"]');
    if (clearBtn) {
      clearBtn.onclick = () => {
        this.pendingDeltas = this._emptyStatBlock();
        this._renderTeamScreen();
      };
    }

    const applyBtn = this.overlayEl.querySelector('[data-action="apply-upgrade"]');
    if (applyBtn) {
      applyBtn.onclick = () => {
        const cost = this.getPendingUpgradeCost(selectedCharId);
        if (cost <= 0 || cost > this.saveData.exp) return;

        if (!this.saveData.statUpgrades[selectedCharId]) {
          this.saveData.statUpgrades[selectedCharId] = this._emptyStatBlock();
        }
        for (const k of STAT_KEYS) {
          this.saveData.statUpgrades[selectedCharId][k] += this.pendingDeltas[k];
        }
        this.saveData.exp -= cost;
        const unlockedTitles = this._evaluateTitles();
        this.pendingDeltas = this._emptyStatBlock();
        this._persistSave();

        if (this.onLineupChanged) {
          this.onLineupChanged(this.getActiveLineupCharacters());
        }
        if (unlockedTitles.length > 0) {
          this.showToast(`TITLE UNLOCKED: 【${unlockedTitles[0].name}】`, unlockedTitles[0].color);
        } else {
          this.showToast(`${selectedChar?.name} UPGRADE SAVED`, '#C6F91F');
        }
        this._renderTeamScreen();
      };
    }
  }

  /* ========================================================================
   * 4. 試合リザルト画面（スポーツ中継フルタイム・スコアボード）
   * ======================================================================== */

  _renderResultScreen() {
    const res = this.lastResultData;
    if (!res) {
      this.showScreen('title');
      return;
    }

    const {
      isWin,
      stage,
      nextStage,
      snapshot,
      expBreakdown,
      newlyUnlockedStage,
      newlyUnlockedChars = [],
      newlyUnlockedTitles = [],
      isAllCleared,
      isSurvival = false,
      survivalStreakAfter = 0,
      isNewBestStreak = false,
    } = res;

    const ps = snapshot.stats?.player || {};
    const jersey = toCssColor(stage.uniform?.jerseyColor, '#E8B931');
    const trim = toCssColor(stage.uniform?.jerseyTrimColor, '#F4F3EE');

    const setStrips = (snapshot.setHistory || [])
      .map((s) => `<span class="st-set-pill">S${s.set} <b>${s.player}-${s.opponent}</b></span>`)
      .join('');

    const unlockCards = [];

    if (isSurvival) {
      const bestStreakNow = this.saveData.bestSurvivalStreak || 0;
      const nextMs = this._getNextSurvivalMilestone(bestStreakNow);
      const authProfile = this.getAuthProfile();

      unlockCards.push(`
        <div class="st-unlock-row ${isWin ? 'is-stage' : 'is-champ'}">
          <span class="st-unlock-icon">${svgCrown(13)}</span>
          <span>
            ${
              isWin
                ? `SURVIVAL STREAK // <strong>${survivalStreakAfter} 連勝中！${isNewBestStreak ? ' (NEW RECORD!)' : ''}</strong>`
                : `SURVIVAL FINISHED // <strong>最終記録 ${survivalStreakAfter} 連勝 (BEST: ${bestStreakNow})</strong>`
            }
          </span>
        </div>
      `);

      if (nextMs) {
        unlockCards.push(`
          <div class="st-unlock-row is-milestone">
            <span class="st-unlock-icon">${svgArrowRight(13)}</span>
            <span>NEXT REWARD // <strong>${nextMs.streak}連勝まであと ${nextMs.streak - bestStreakNow}勝</strong>（+${nextMs.bonusExp} EXP${
              nextMs.character ? ` / ${nextMs.character.name}` : ''
            }）</span>
          </div>
        `);
      }

      if (!authProfile.isLoggedIn && bestStreakNow > 0) {
        unlockCards.push(`
          <div class="st-unlock-row is-guest-cta">
            <span class="st-unlock-icon">${svgCrown(13)}</span>
            <span class="st-guest-cta-text">ゲスト記録（BEST ${bestStreakNow}連勝）をクラウドに登録してランキングに参加できます</span>
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="open-auth-from-result">登録 / ログイン</button>
          </div>
        `);
      }
    }

    if (newlyUnlockedStage) {
      unlockCards.push(`
        <div class="st-unlock-row is-stage">
          <span class="st-unlock-icon">${svgArrowRight(13)}</span>
          <span>NEXT STAGE UNLOCKED // <strong>ST.0${newlyUnlockedStage.stageNumber} ${newlyUnlockedStage.nameJa}</strong></span>
        </div>
      `);
    }

    for (const ch of newlyUnlockedChars) {
      const isSpecial = ch.unlockCondition && ch.unlockCondition.type !== 'stage_clear';
      unlockCards.push(`
        <div class="st-unlock-row is-char">
          <span class="st-unlock-icon">${svgCheck(13)}</span>
          <span>${isSpecial ? 'SPECIAL UNLOCK' : 'NEW PLAYER JOINED'} // <strong>${ch.name} (${ch.nameJa} / ${ROLE_META[ch.role].label})</strong></span>
        </div>
      `);
    }

    for (const t of newlyUnlockedTitles) {
      unlockCards.push(`
        <div class="st-unlock-row is-champ">
          <span class="st-unlock-icon">${svgCrown(13)}</span>
          <span>TITLE UNLOCKED // <strong style="color:${t.color}">【${t.name}】</strong></span>
        </div>
      `);
    }

    if (isAllCleared) {
      unlockCards.push(`
        <div class="st-unlock-row is-champ">
          <span class="st-unlock-icon">${svgCrown(14)}</span>
          <span>WORLD CIRCUIT CHAMPION // <strong>完全制覇</strong></span>
        </div>
      `);
    }

    const bannerTitle = isSurvival
      ? `FULL TIME // ${stage.nameJa}`
      : `FULL TIME // STAGE 0${stage.stageNumber} ${stage.nameJa}`;

    this.overlayEl.innerHTML = `
      <div class="st-result-stage st-enter">
        <div class="st-result-board ${isWin ? 'is-win' : 'is-lose'}">
          <div class="st-res-banner">
            <div class="st-res-banner-left">
              <div class="st-res-kicker">
                ${svgFlag(stage.countryCode, jersey, trim)}
                <span>${bannerTitle}</span>
              </div>
              <div class="st-res-verdict">${isWin ? 'VICTORY' : 'DEFEAT'}</div>
            </div>
            <div class="st-res-scorebox">
              <div class="st-res-sets">${snapshot.sets?.player ?? 0}<span>-</span>${snapshot.sets?.opponent ?? 0}</div>
              <div class="st-res-setlist">${setStrips}</div>
            </div>
          </div>

          ${unlockCards.length > 0 ? `<div class="st-unlock-stack">${unlockCards.join('')}</div>` : ''}

          <div class="st-res-columns">
            <div class="st-res-panel">
              <div class="st-block-label">MATCH STATISTICS</div>
              <div class="st-kv"><span>TOTAL POINTS</span><strong>${ps.points ?? 0}</strong></div>
              <div class="st-kv"><span>ROLLING / SCISSORS</span><strong>${ps.rolling ?? 0} / ${ps.scissors ?? 0}</strong></div>
              <div class="st-kv"><span>STUFF BLOCK</span><strong>${ps.block ?? 0}</strong></div>
              <div class="st-kv"><span>SERVE ACE</span><strong>${ps.ace ?? 0}</strong></div>
            </div>

            <div class="st-res-panel">
              <div class="st-block-label">EXP SETTLEMENT</div>
              <div class="st-kv"><span>${isWin ? 'STAGE VICTORY' : 'MATCH PARTICIPATION'}</span><strong>+${expBreakdown.earnedBase}</strong></div>
              <div class="st-kv"><span>TECHNICAL BONUS</span><strong>+${expBreakdown.techBonus}</strong></div>
              ${
                expBreakdown.straightBonus > 0
                  ? `<div class="st-kv"><span>STRAIGHT SETS</span><strong>+${expBreakdown.straightBonus}</strong></div>`
                  : ''
              }
              ${
                expBreakdown.firstClearBonus > 0
                  ? `<div class="st-kv is-gold"><span>FIRST CLEAR BONUS</span><strong>+${expBreakdown.firstClearBonus}</strong></div>`
                  : ''
              }
              ${
                expBreakdown.survivalMilestoneBonus > 0
                  ? `<div class="st-kv is-gold"><span>MILESTONE BONUS</span><strong>+${expBreakdown.survivalMilestoneBonus}</strong></div>`
                  : ''
              }
              <div class="st-res-total-line">
                <span>TOTAL EXP</span>
                <strong>+${expBreakdown.totalExp.toLocaleString()}</strong>
              </div>
              <div class="st-res-wallet">BALANCE: ${expBreakdown.newBalance.toLocaleString()} EXP</div>
            </div>
          </div>

          <div class="st-res-actions">
            <button type="button" class="st-btn st-btn-ghost" data-action="to-menu">メニューへ</button>
            <button type="button" class="st-btn st-btn-outline" data-action="to-team">育成へ</button>
            ${
              isSurvival
                ? `<button type="button" class="st-btn st-btn-outline" data-action="open-survival-ranking">
                    RANKING
                  </button>` +
                  (isWin
                    ? `<button type="button" class="st-btn st-btn-volt" data-action="next-survival">
                        次の相手へ (${survivalStreakAfter + 1}戦目) ${svgArrowRight(14)}
                      </button>`
                    : `<button type="button" class="st-btn st-btn-gold" data-action="retry-survival">
                        最初から再挑戦
                      </button>`)
                : `<button type="button" class="st-btn st-btn-gold" data-action="rematch">再戦</button>
                   ${
                     nextStage
                       ? `<button type="button" class="st-btn st-btn-volt" data-action="next-stage">
                           次へ (${nextStage.countryCode}) ${svgArrowRight(14)}
                         </button>`
                       : ''
                   }`
            }
          </div>
        </div>
      </div>
    `;

    this.overlayEl.querySelector('[data-action="to-menu"]').onclick = () => {
      if (this.onReturnToMenu) this.onReturnToMenu();
      this.showScreen('title');
    };

    this.overlayEl.querySelector('[data-action="to-team"]').onclick = () => {
      if (this.onReturnToMenu) this.onReturnToMenu();
      this.showScreen('team');
    };

    const rematchBtn = this.overlayEl.querySelector('[data-action="rematch"]');
    if (rematchBtn) {
      rematchBtn.onclick = () => {
        this.hideForMatch();
        if (this.onStartMatch) {
          this.onStartMatch({
            stage,
            lineupCharacters: this.getActiveLineupCharacters(),
          });
        }
      };
    }

    const nextBtn = this.overlayEl.querySelector('[data-action="next-stage"]');
    if (nextBtn && nextStage) {
      nextBtn.onclick = () => {
        this.selectedStageIndex = res.stageIdx + 1;
        this.hideForMatch();
        if (this.onStartMatch) {
          this.onStartMatch({
            stage: nextStage,
            lineupCharacters: this.getActiveLineupCharacters(),
          });
        }
      };
    }

    const nextSurvBtn = this.overlayEl.querySelector('[data-action="next-survival"]');
    if (nextSurvBtn) {
      nextSurvBtn.onclick = () => this._startSurvivalMatch(false);
    }

    const retrySurvBtn = this.overlayEl.querySelector('[data-action="retry-survival"]');
    if (retrySurvBtn) {
      retrySurvBtn.onclick = () => this._startSurvivalMatch(true);
    }

    const rankBtn = this.overlayEl.querySelector('[data-action="open-survival-ranking"]');
    if (rankBtn) {
      rankBtn.onclick = () => this._showSurvivalRankingModal();
    }

    const authFromResBtn = this.overlayEl.querySelector('[data-action="open-auth-from-result"]');
    if (authFromResBtn) {
      authFromResBtn.onclick = () => this._showAuthModal('register');
    }
  }

  /* ========================================================================
   * 5. ミニゲーム（選択・結果・報酬解放・ローカル/クラウドランキング）
   * ======================================================================== */

  _startMinigame(minigameId) {
    const bestScore = this.saveData.minigameBestScores?.[minigameId] || 0;
    this.hideForMatch();
    if (this.onStartMinigame) {
      this.onStartMinigame({
        minigameId,
        bestScore,
        lineupCharacters: this.getActiveLineupCharacters(),
      });
    }
  }

  _loadLocalMinigameRankings() {
    try {
      const raw = window.localStorage.getItem(MINIGAME_RANK_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  _recordLocalMinigameRanking(minigameId, score) {
    if (score <= 0) return;
    const authProfile = this.getAuthProfile();
    const playerName = authProfile.isLoggedIn ? authProfile.playerName : 'GUEST';
    const equippedTitleId = this.saveData.equippedTitleId || 'cyber_rookie';

    const all = this._loadLocalMinigameRankings();
    const list = Array.isArray(all[minigameId]) ? all[minigameId] : [];
    list.push({
      playerName,
      equippedTitleId,
      score,
      playedAt: Date.now(),
    });
    list.sort((a, b) => (b.score - a.score) || (a.playedAt - b.playedAt));
    all[minigameId] = list.slice(0, 30);

    try {
      window.localStorage.setItem(MINIGAME_RANK_STORAGE_KEY, JSON.stringify(all));
    } catch {
      // ignore
    }
  }

  async _fetchMinigameLeaderboard(minigameId) {
    if (typeof this.auth?.getMinigameLeaderboard === 'function') {
      return this.auth.getMinigameLeaderboard({ minigameId, limit: 50 });
    }
    const authProfile = this.getAuthProfile();
    const myName = authProfile.isLoggedIn ? authProfile.playerName : 'GUEST';
    const all = this._loadLocalMinigameRankings();
    const rawList = Array.isArray(all[minigameId]) ? all[minigameId] : [];
    const entries = rawList.map((row, i) => ({
      rank: i + 1,
      playerName: row.playerName,
      equippedTitleId: row.equippedTitleId || 'cyber_rookie',
      score: row.score,
      isMe: row.playerName === myName,
    }));
    const bestScore = this.saveData.minigameBestScores?.[minigameId] || 0;
    const meIdx = entries.findIndex((e) => e.isMe);
    return {
      ok: true,
      isLocal: true,
      totalPlayers: entries.length,
      entries,
      me: {
        rank: meIdx >= 0 ? entries[meIdx].rank : null,
        bestScore,
      },
    };
  }

  recordAndShowMinigameResult({ minigameId, score }) {
    const def = getMinigameDef(minigameId);
    const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
    if (!this.saveData.minigameBestScores) {
      this.saveData.minigameBestScores = {
        attack_strikeout: 0,
        serve_receive: 0,
        target_toss: 0,
      };
    }
    if (!Array.isArray(this.saveData.claimedMinigameRewards)) {
      this.saveData.claimedMinigameRewards = [];
    }

    const prevBest = this.saveData.minigameBestScores[def.id] || 0;
    const isNewBest = cleanScore > prevBest;
    if (isNewBest) {
      this.saveData.minigameBestScores[def.id] = cleanScore;
    }

    const baseExp = cleanScore * (def.expPerPoint || 8);
    const newBestBonus = isNewBest && cleanScore > 0 ? 50 : 0;
    let milestoneBonus = 0;
    const newlyUnlockedChars = [];

    for (const r of def.rewards) {
      const rewardKey = `${def.id}:${r.tier}`;
      if (this.saveData.minigameBestScores[def.id] >= r.score) {
        if (!this.saveData.claimedMinigameRewards.includes(rewardKey)) {
          this.saveData.claimedMinigameRewards.push(rewardKey);
          milestoneBonus += r.bonusExp || 0;
        }
        if (!this.saveData.unlockedCharacterIds.includes(r.characterId)) {
          const ch = this.charMap.get(r.characterId);
          if (ch) {
            this.saveData.unlockedCharacterIds.push(r.characterId);
            newlyUnlockedChars.push(ch);
          }
        }
      }
    }

    const totalExp = baseExp + newBestBonus + milestoneBonus;
    this.saveData.exp += totalExp;
    this._persistSave({ immediate: true });
    this._recordLocalMinigameRanking(def.id, cleanScore);

    this.lastMinigameResult = {
      def,
      score: cleanScore,
      bestScore: this.saveData.minigameBestScores[def.id],
      isNewBest,
      baseExp,
      newBestBonus,
      milestoneBonus,
      totalExp,
      newBalance: this.saveData.exp,
      newlyUnlockedChars,
    };
    this.showScreen('minigame_result');
  }

  _renderMinigameScreen() {
    const itemsHtml = MINIGAME_DEFS.map((def) => {
      const best = this.saveData.minigameBestScores?.[def.id] || 0;
      const rewardsHtml = def.rewards
        .map((r) => {
          const ch = this.charMap.get(r.characterId);
          const done = best >= r.score;
          return `
            <div class="st-mg-reward-chip ${done ? 'is-done' : ''}">
              <span class="st-mg-reward-cond">${r.score}${def.unitLabel}</span>
              <strong class="st-mg-reward-name">${done ? '✓ ' : ''}${ch ? ch.name : r.characterId}</strong>
              <small class="st-mg-reward-exp">+${r.bonusExp} EXP</small>
            </div>
          `;
        })
        .join('');

      return `
        <div class="st-mg-entry">
          <button type="button" class="st-nav-item st-mg-play-btn" data-mg-play="${def.id}">
            <span class="st-nav-label">${def.nameJa}</span>
            <span class="st-nav-right">${svgArrowRight(16)}</span>
          </button>
          <div class="st-mg-rewards">${rewardsHtml}</div>
        </div>
      `;
    }).join('');

    this.overlayEl.innerHTML = `
      <div class="st-page-shell st-enter">
        <header class="st-header">
          <div class="st-header-left">
            <button type="button" class="st-back-btn" data-action="back">
              ${svgArrowLeft(14)}<span>TITLE</span>
            </button>
            <div class="st-header-title">
              <span class="st-header-kicker">TRAINING &amp; CHALLENGE</span>
              <h2>MINIGAMES</h2>
            </div>
          </div>
          <div class="st-header-right">
            <div class="st-exp-chip">
              <span>EXP</span><strong>${this.saveData.exp.toLocaleString()}</strong>
            </div>
            <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="open-mg-rank">
              ${svgCrown(13)} RANKING
            </button>
            <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="go-team">
              REGU &amp; TRAINING
            </button>
          </div>
        </header>
        <main class="st-mg-menu">
          <div class="st-mg-stack">${itemsHtml}</div>
        </main>
      </div>
    `;

    this.overlayEl.querySelector('[data-action="back"]').onclick = () => this.showScreen('title');
    this.overlayEl.querySelector('[data-action="go-team"]').onclick = () => this.showScreen('team');
    this.overlayEl.querySelector('[data-action="open-mg-rank"]').onclick = () => {
      this._showMinigameRankingModal(MINIGAME_DEFS[0].id);
    };
    this.overlayEl.querySelectorAll('[data-mg-play]').forEach((btn) => {
      btn.onclick = () => this._startMinigame(btn.dataset.mgPlay);
    });
  }

  _renderMinigameResultScreen() {
    const res = this.lastMinigameResult;
    if (!res) {
      this.showScreen('minigame');
      return;
    }
    const {
      def,
      score,
      bestScore,
      isNewBest,
      baseExp,
      newBestBonus,
      milestoneBonus,
      totalExp,
      newBalance,
      newlyUnlockedChars,
    } = res;

    const nextReward = def.rewards.find((r) => bestScore < r.score) || null;
    const unlockRows = [];

    if (newlyUnlockedChars.length > 0) {
      for (const ch of newlyUnlockedChars) {
        unlockRows.push(`
          <div class="st-unlock-row is-char">
            <span class="st-unlock-icon">${svgCheck(13)}</span>
            <span>NEW PLAYER UNLOCKED // <strong>${ch.name} (${ch.nameJa} / ${ROLE_META[ch.role]?.label || ch.role})</strong></span>
          </div>
        `);
      }
    }
    if (nextReward) {
      const nextCh = this.charMap.get(nextReward.characterId);
      unlockRows.push(`
        <div class="st-unlock-row is-milestone">
          <span class="st-unlock-icon">${svgArrowRight(13)}</span>
          <span>NEXT REWARD // <strong>${nextReward.score}点まであと ${nextReward.score - bestScore}点</strong>（${nextCh ? nextCh.name : nextReward.characterId} / +${nextReward.bonusExp} EXP）</span>
        </div>
      `);
    } else {
      unlockRows.push(`
        <div class="st-unlock-row is-champ">
          <span class="st-unlock-icon">${svgCrown(14)}</span>
          <span>ALL REWARDS COMPLETED // <strong>全報酬キャラ解放済み</strong></span>
        </div>
      `);
    }

    const authProfile = this.getAuthProfile();
    if (!authProfile.isLoggedIn && bestScore > 0) {
      unlockRows.push(`
        <div class="st-unlock-row is-guest-cta">
          <span class="st-unlock-icon">${svgCrown(13)}</span>
          <span class="st-guest-cta-text">ゲスト記録（BEST ${bestScore} ${def.unitLabel}）をクラウドに登録してランキングに参加できます</span>
          <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="mg-open-auth-from-result">登録 / ログイン</button>
        </div>
      `);
    }

    this.overlayEl.innerHTML = `
      <div class="st-result-stage st-enter">
        <div class="st-result-board is-win" style="border-top-color:${def.accentColor}">
          <div class="st-res-banner">
            <div class="st-res-banner-left">
              <div class="st-res-kicker">${def.code} // ${def.name}</div>
              <div class="st-res-verdict" style="color:${def.accentColor}">${isNewBest ? 'NEW RECORD!' : 'FINISH!'}</div>
            </div>
            <div class="st-res-scorebox">
              <div class="st-res-sets">${score}<span>${def.unitLabel}</span></div>
              <div class="st-res-setlist"><span class="st-set-pill">BEST <b>${bestScore}</b></span></div>
            </div>
          </div>

          <div class="st-unlock-stack">${unlockRows.join('')}</div>

          <div class="st-res-panel">
            <div class="st-block-label">EXP SETTLEMENT</div>
            <div class="st-kv"><span>SCORE BONUS (${score} × ${def.expPerPoint})</span><strong>+${baseExp}</strong></div>
            ${newBestBonus > 0 ? `<div class="st-kv is-gold"><span>NEW RECORD BONUS</span><strong>+${newBestBonus}</strong></div>` : ''}
            ${milestoneBonus > 0 ? `<div class="st-kv is-gold"><span>MILESTONE REWARD</span><strong>+${milestoneBonus}</strong></div>` : ''}
            <div class="st-res-total-line">
              <span>TOTAL EXP</span>
              <strong>+${totalExp.toLocaleString()}</strong>
            </div>
            <div class="st-res-wallet">BALANCE: ${newBalance.toLocaleString()} EXP</div>
          </div>

          <div class="st-res-actions">
            <button type="button" class="st-btn st-btn-ghost" data-action="mg-menu">選択画面へ</button>
            <button type="button" class="st-btn st-btn-outline" data-action="mg-team">育成へ</button>
            <button type="button" class="st-btn st-btn-outline" data-action="mg-rank">RANKING</button>
            <button type="button" class="st-btn st-btn-volt" data-action="mg-retry">もう一度挑戦 ${svgArrowRight(14)}</button>
          </div>
        </div>
      </div>
    `;

    this.overlayEl.querySelector('[data-action="mg-menu"]').onclick = () => this.showScreen('minigame');
    this.overlayEl.querySelector('[data-action="mg-team"]').onclick = () => this.showScreen('team');
    this.overlayEl.querySelector('[data-action="mg-rank"]').onclick = () => this._showMinigameRankingModal(def.id);
    this.overlayEl.querySelector('[data-action="mg-retry"]').onclick = () => this._startMinigame(def.id);

    const authFromMgResBtn = this.overlayEl.querySelector('[data-action="mg-open-auth-from-result"]');
    if (authFromMgResBtn) {
      authFromMgResBtn.onclick = () => this._showAuthModal('register');
    }
  }

  _showMinigameRankingModal(initialGameId = MINIGAME_DEFS[0].id) {
    let activeId = initialGameId;
    let state = { loading: true, error: null, data: null };
    let cancelled = false;
    let requestSeq = 0;

    const escapeHtml = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const renderModal = () => {
      const def = getMinigameDef(activeId);
      const authProfile = this.getAuthProfile();
      const myBest = this.saveData.minigameBestScores?.[def.id] || 0;
      const myRankData = state.data?.me || null;
      const tabsHtml = MINIGAME_DEFS.map(
        (d) => `<button type="button" class="st-auth-tab ${d.id === activeId ? 'is-active' : ''}" data-mg-tab="${d.id}">${d.code} ${escapeHtml(d.nameJa.slice(0, 6))}</button>`
      ).join('');

      let listHtml = '';
      if (state.loading) {
        listHtml = `<div class="st-rank-empty">ランキングを読み込み中...</div>`;
      } else if (state.error) {
        listHtml = `<div class="st-auth-msg is-error">${escapeHtml(state.error)}</div>`;
      } else if (!state.data?.entries?.length) {
        listHtml = `<div class="st-rank-empty">まだ記録がありません。まずはプレイしてスコアを残そう！</div>`;
      } else {
        listHtml = `
          <div class="st-rank-table">
            <div class="st-rank-row st-rank-head st-mg-rank-row">
              <span>#</span>
              <span>PLAYER</span>
              <span>SCORE</span>
            </div>
            ${state.data.entries
              .map((entry) => {
                const titleDef = TITLES.find((t) => t.id === entry.equippedTitleId) || TITLES[0];
                const medalCls =
                  entry.rank === 1 ? 'is-gold' : entry.rank === 2 ? 'is-silver' : entry.rank === 3 ? 'is-bronze' : '';
                return `
                  <div class="st-rank-row st-mg-rank-row ${entry.isMe ? 'is-me' : ''}">
                    <span class="st-rank-num ${medalCls}">${entry.rank}</span>
                    <span class="st-rank-player">
                      <strong>${escapeHtml(entry.playerName)}</strong>
                      <small style="color:${titleDef.color}">【${escapeHtml(titleDef.name)}】</small>
                    </span>
                    <span class="st-rank-streak">${entry.score}<em>${def.unitLabel}</em></span>
                  </div>
                `;
              })
              .join('')}
          </div>
        `;
      }

      const myBarHtml = authProfile.isLoggedIn
        ? `
          <div class="st-rank-mybar">
            <div>
              <span class="st-rank-mytag">YOUR RECORD</span>
              <strong>${escapeHtml(authProfile.playerName)}</strong>
            </div>
            <div class="st-rank-mystat">
              <span>${
                myRankData?.rank
                  ? `${myRankData.rank}位 / ${state.data?.totalPlayers || 0}人`
                  : '記録なし（1点以上で掲載）'
              }</span>
              <strong>BEST ${Math.max(myBest, myRankData?.bestScore || 0)} ${def.unitLabel}</strong>
            </div>
          </div>
        `
        : `
          <div class="st-rank-mybar is-guest">
            <div>
              <span class="st-rank-mytag">GUEST MODE</span>
              <strong>BEST ${myBest} ${def.unitLabel}（端末内記録）</strong>
              <small>ログイン・新規登録するとそのままランキングへ参加できます</small>
            </div>
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="mg-rank-open-auth">
              登録して参加
            </button>
          </div>
        `;

      this.modalEl.innerHTML = `
        <div class="st-modal-card st-controls-card st-rank-card">
          <div class="st-rank-topbar">
            <div>
              <div class="st-modal-kicker" style="color:${def.accentColor}">
                MINIGAME LEADERBOARD ${state.data?.isLocal ? '// LOCAL' : '// CLOUD'}
              </div>
              <div class="st-modal-title">${def.nameJa}</div>
            </div>
            <button type="button" class="st-auth-mini-btn" data-action="mg-rank-refresh" ${state.loading ? 'disabled' : ''}>更新</button>
          </div>

          <div class="st-auth-tabs st-mg-rank-tabs">${tabsHtml}</div>

          ${myBarHtml}

          <div class="st-rank-scroll">${listHtml}</div>

          <div class="st-modal-actions">
            <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="close">閉じる</button>
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="mg-rank-play">このゲームに挑戦</button>
          </div>
        </div>
      `;

      this.modalEl.querySelector('[data-action="close"]').onclick = () => {
        cancelled = true;
        this.modalEl.classList.add('is-hidden');
      };
      this.modalEl.querySelector('[data-action="mg-rank-refresh"]').onclick = () => void fetchBoard();
      this.modalEl.querySelector('[data-action="mg-rank-play"]').onclick = () => {
        cancelled = true;
        this.modalEl.classList.add('is-hidden');
        this._startMinigame(activeId);
      };
      const authBtn = this.modalEl.querySelector('[data-action="mg-rank-open-auth"]');
      if (authBtn) {
        authBtn.onclick = () => {
          cancelled = true;
          this._showAuthModal('register');
        };
      }
      this.modalEl.querySelectorAll('[data-mg-tab]').forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.mgTab === activeId) return;
          activeId = btn.dataset.mgTab;
          void fetchBoard();
        };
      });
    };

    const fetchBoard = async () => {
      const seq = ++requestSeq;
      const targetId = activeId;
      state = { ...state, loading: true, error: null };
      renderModal();
      const res = await this._fetchMinigameLeaderboard(targetId);
      if (cancelled || seq !== requestSeq || this.modalEl.classList.contains('is-hidden')) return;
      state = res.ok
        ? { loading: false, error: null, data: res }
        : { loading: false, error: res.error || '取得に失敗しました。', data: null };
      renderModal();
    };

    this.modalEl.classList.remove('is-hidden');
    void fetchBoard();
  }

  /* ========================================================================
   * 6. オンライン対戦ロビー & リザルト画面（合言葉マッチング・戦績連動）
   * ======================================================================== */

  _escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  _copyRoomCodeToClipboard(code) {
    if (!code) return;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(code)
        .then(() => this.showToast(`合言葉「${code}」をコピーしました`, '#C6F91F'))
        .catch(() => this._fallbackCopyText(code));
      return;
    }
    this._fallbackCopyText(code);
  }

  _fallbackCopyText(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      this.showToast(`合言葉「${text}」をコピーしました`, '#C6F91F');
    } catch {
      this.showToast(`合言葉: ${text}`, '#E8B931');
    }
  }

  _renderOnlineScreen() {
    const net = this.onlineController?.getState?.() || {
      status: 'idle',
      role: null,
      roomCode: null,
      ruleMode: this.onlineUi.ruleMode,
      rttMs: null,
      connected: false,
      peerName: null,
    };

    const authProfile = this.getAuthProfile();
    const equippedTitle = this.getEquippedTitle();
    const lineup = this.getActiveLineupCharacters();
    const teamOvr = this.getTeamAverageOvr();
    const onlineStats = this.saveData.online || { matches: 0, wins: 0 };
    const winRate =
      onlineStats.matches > 0
        ? Math.round((onlineStats.wins / onlineStats.matches) * 100)
        : 0;

    const isSessionActive =
      net.status === 'creating' ||
      net.status === 'waiting' ||
      net.status === 'joining' ||
      net.status === 'connecting' ||
      net.status === 'connected';

    const activeRuleMode = isSessionActive ? net.ruleMode : this.onlineUi.ruleMode;
    const displayName = authProfile.isLoggedIn
      ? authProfile.playerName
      : this.onlineUi.guestNameInput || '';

    const stageOptionsHtml = this.stages
      .map((st) => {
        const selected = st.id === this.onlineUi.stageId ? 'selected' : '';
        return `<option value="${this._escapeHtml(st.id)}" ${selected}>ST.0${st.stageNumber} ${this._escapeHtml(st.nameJa)}</option>`;
      })
      .join('');

    const lineupRowsHtml = ROLES.map((role) => {
      const ch = lineup[role];
      const meta = ROLE_META[role];
      const ovr = ch ? this.calcOvr(ch.stats) : 65;
      return `
        <div class="st-online-member">
          <span class="st-regu-tag" style="color:${meta.color}">${meta.short}</span>
          <span class="st-online-member-name">${this._escapeHtml(ch ? ch.name : '-')}</span>
          <span class="st-online-member-ovr">${activeRuleMode === 'flat' ? 'FLAT' : `OVR ${ovr}`}</span>
        </div>
      `;
    }).join('');

    const errorBannerHtml = this.onlineUi.errorMessage
      ? `
        <div class="st-online-alert is-error">
          <strong>CONNECTION ERROR</strong>
          <span>${this._escapeHtml(this.onlineUi.errorMessage)}</span>
        </div>
      `
      : '';

    let leftPanelBody = '';

    if (isSessionActive) {
      const statusLabelMap = {
        creating: 'CREATING ROOM...',
        waiting: 'WAITING FOR OPPONENT...',
        joining: 'SEARCHING ROOM...',
        connecting: 'CONNECTING P2P...',
        connected: 'CONNECTED // STARTING MATCH...',
      };
      const statusLabel = statusLabelMap[net.status] || 'CONNECTING...';
      const statusDesc =
        this.onlineUi.statusMessage ||
        (net.status === 'waiting'
          ? '合言葉を対戦相手へ伝えて入室を待ってください。'
          : '直接通信を確立しています...');

      leftPanelBody = `
        <div class="st-online-wait-box">
          <div class="st-online-wait-head">
            <span class="st-online-pulse"></span>
            <span>${statusLabel}</span>
            <span class="st-online-rtt" data-online-rtt>${
              typeof net.rttMs === 'number' ? `PING ${net.rttMs}ms` : 'PING --ms'
            }</span>
          </div>

          ${
            net.roomCode
              ? `
            <div class="st-online-code-card">
              <div class="st-online-code-meta">
                <span>ROOM PASSCODE</span>
                <strong>${activeRuleMode === 'flat' ? 'FLAT統一ルール' : '育成反映ルール'} / ${
                  net.role === 'host' ? 'HOST (+Z)' : 'GUEST (-Z)'
                }</strong>
              </div>
              <div class="st-online-code-row">
                <div class="st-online-code-val">${this._escapeHtml(net.roomCode)}</div>
                <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="copy-room-code">
                  COPY
                </button>
              </div>
            </div>
          `
              : ''
          }

          <p class="st-online-wait-desc">${this._escapeHtml(statusDesc)}</p>
          ${
            net.peerName
              ? `<div class="st-online-peer-line">OPPONENT: <strong>${this._escapeHtml(net.peerName)}</strong></div>`
              : ''
          }

          <div class="st-online-wait-actions">
            <button type="button" class="st-btn st-btn-danger st-btn-sm" data-action="cancel-online">
              キャンセル / 退室
            </button>
          </div>
        </div>
      `;
    } else if (this.onlineUi.tab === 'create') {
      leftPanelBody = `
        <form class="st-online-form" data-online-form="create">
          <div class="st-online-field-row">
            <label class="st-auth-field">
              <span>プレイヤー名${authProfile.isLoggedIn ? '（アカウント名）' : '（ゲスト任意・最大16文字）'}</span>
              <input
                type="text"
                name="playerName"
                maxlength="16"
                placeholder="GUEST"
                value="${this._escapeHtml(displayName)}"
                ${authProfile.isLoggedIn ? 'readonly' : ''}
              />
            </label>
            <label class="st-auth-field">
              <span>対戦コート</span>
              <select name="stageId" class="st-online-select">${stageOptionsHtml}</select>
            </label>
          </div>

          <div class="st-auth-field">
            <span>対戦ルール</span>
            <div class="st-online-rule-grid">
              <button
                type="button"
                class="st-online-rule-btn ${this.onlineUi.ruleMode === 'training' ? 'is-selected' : ''}"
                data-select-rule="training"
              >
                <strong>育成反映</strong>
                <small>強化した能力値で勝負</small>
              </button>
              <button
                type="button"
                class="st-online-rule-btn ${this.onlineUi.ruleMode === 'flat' ? 'is-selected' : ''}"
                data-select-rule="flat"
              >
                <strong>フラット統一</strong>
                <small>全選手同条件で実力勝負</small>
              </button>
            </div>
          </div>

          <label class="st-auth-field">
            <span>合言葉（任意・空欄なら5桁コードを自動発行）</span>
            <input
              type="text"
              name="roomCode"
              maxlength="16"
              placeholder="空欄で自動発行（例: 48291 / takraw）"
              value="${this._escapeHtml(this.onlineUi.roomCodeInput)}"
            />
          </label>

          <div class="st-online-submit-row">
            <button type="submit" class="st-btn st-btn-volt st-btn-kickoff" ${
              this.onlineUi.isSubmitting || !this.onlineController ? 'disabled' : ''
            }>
              <span>部屋を作成して合言葉を発行</span>
              ${svgArrowRight(16)}
            </button>
          </div>
        </form>
      `;
    } else {
      leftPanelBody = `
        <form class="st-online-form" data-online-form="join">
          <label class="st-auth-field">
            <span>プレイヤー名${authProfile.isLoggedIn ? '（アカウント名）' : '（ゲスト任意・最大16文字）'}</span>
            <input
              type="text"
              name="playerName"
              maxlength="16"
              placeholder="GUEST"
              value="${this._escapeHtml(displayName)}"
              ${authProfile.isLoggedIn ? 'readonly' : ''}
            />
          </label>

          <label class="st-auth-field">
            <span>ホストから受け取った合言葉</span>
            <input
              type="text"
              name="joinCode"
              maxlength="16"
              required
              placeholder="合言葉を入力（例: 48291）"
              value="${this._escapeHtml(this.onlineUi.joinCodeInput)}"
            />
          </label>

          <p class="st-online-hint">
            ※ ルール（育成反映 / フラット統一）とコートはホスト側の設定が適用されます。
          </p>

          <div class="st-online-submit-row">
            <button type="submit" class="st-btn st-btn-volt st-btn-kickoff" ${
              this.onlineUi.isSubmitting || !this.onlineController ? 'disabled' : ''
            }>
              <span>合言葉で部屋に参加する</span>
              ${svgArrowRight(16)}
            </button>
          </div>
        </form>
      `;
    }

    this.overlayEl.innerHTML = `
      <div class="st-screen st-sub-screen st-online-screen">
        <header class="st-topbar">
          <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="back-title">
            ${svgArrowLeft(15)}<span>TITLE</span>
          </button>
        </header>

        <div class="st-online-layout">
          <section class="st-online-main-card">
            <div class="st-online-tabs">
              <button
                type="button"
                class="st-online-tab ${this.onlineUi.tab === 'create' ? 'is-active' : ''}"
                data-online-tab="create"
                ${isSessionActive ? 'disabled' : ''}
              >
                部屋を作る（HOST）
              </button>
              <button
                type="button"
                class="st-online-tab ${this.onlineUi.tab === 'join' ? 'is-active' : ''}"
                data-online-tab="join"
                ${isSessionActive ? 'disabled' : ''}
              >
                合言葉で参加（GUEST）
              </button>
            </div>

            ${errorBannerHtml}
            ${leftPanelBody}
          </section>

          <aside class="st-online-side-card">
            <div class="st-section-cap">YOUR ENTRY REGU</div>
            <div class="st-online-profile-box">
              <div class="st-online-profile-name">${this._escapeHtml(
                authProfile.isLoggedIn ? authProfile.playerName : displayName || 'GUEST'
              )}</div>
              <div class="st-online-profile-title">${this._escapeHtml(equippedTitle.name)}</div>
              <div class="st-online-profile-ovr">
                ${activeRuleMode === 'flat' ? 'FLAT RULE (ALL EQUAL)' : `TEAM OVR ${teamOvr}`}
              </div>
            </div>

            <div class="st-online-members">${lineupRowsHtml}</div>

            <div class="st-online-side-actions">
              <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="go-training" ${
                isSessionActive ? 'disabled' : ''
              }>
                レグ編成・ユニフォーム変更
              </button>
            </div>

            <div class="st-online-notes">
              <div class="st-section-cap">P2P CONNECTION NOTES</div>
              <ul>
                <li>試合中はブラウザ同士の直接通信（WebRTC P2P）で動作します。</li>
                <li>両プレイヤーとも視点は手前側（180度反転同期）で操作できます。</li>
                <li>企業Wi-Fiや厳格なNAT環境では接続に失敗する場合があります。</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    `;

    // 戻る（待機中・接続中なら安全に退室）
    this.overlayEl.querySelector('[data-action="back-title"]').onclick = () => {
      if (isSessionActive) {
        this.onlineController?.leaveRoom?.('ホストまたはゲストがロビーを退出しました。');
      }
      this.onlineUi.errorMessage = '';
      this.onlineUi.statusMessage = '';
      this.showScreen('title');
    };

    // 編成画面へ
    const goTrainingBtn = this.overlayEl.querySelector('[data-action="go-training"]');
    if (goTrainingBtn) {
      goTrainingBtn.onclick = () => {
        if (isSessionActive) return;
        this.showScreen('training');
      };
    }

    // タブ切替
    this.overlayEl.querySelectorAll('[data-online-tab]').forEach((btn) => {
      btn.onclick = () => {
        if (isSessionActive) return;
        this.onlineUi.tab = btn.dataset.onlineTab;
        this.onlineUi.errorMessage = '';
        this._renderOnlineScreen();
      };
    });

    // ルール選択
    this.overlayEl.querySelectorAll('[data-select-rule]').forEach((btn) => {
      btn.onclick = () => {
        this.onlineUi.ruleMode = btn.dataset.selectRule === 'flat' ? 'flat' : 'training';
        this._renderOnlineScreen();
      };
    });

    // 合言葉コピー
    const copyBtn = this.overlayEl.querySelector('[data-action="copy-room-code"]');
    if (copyBtn && net.roomCode) {
      copyBtn.onclick = () => this._copyRoomCodeToClipboard(net.roomCode);
    }

    // キャンセル / 退室
    const cancelBtn = this.overlayEl.querySelector('[data-action="cancel-online"]');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        this.onlineController?.leaveRoom?.('対戦準備をキャンセルしました。');
        this.onlineUi.statusMessage = '';
        this.onlineUi.errorMessage = '';
        this._renderOnlineScreen();
      };
    }

    // 部屋作成フォーム
    const createForm = this.overlayEl.querySelector('[data-online-form="create"]');
    if (createForm) {
      const nameInput = createForm.querySelector('input[name="playerName"]');
      const codeInput = createForm.querySelector('input[name="roomCode"]');
      const stageSelect = createForm.querySelector('select[name="stageId"]');

      if (nameInput && !authProfile.isLoggedIn) {
        nameInput.addEventListener('input', () => {
          this.onlineUi.guestNameInput = nameInput.value;
        });
      }
      if (codeInput) {
        codeInput.addEventListener('input', () => {
          this.onlineUi.roomCodeInput = codeInput.value;
        });
      }
      if (stageSelect) {
        stageSelect.addEventListener('change', () => {
          this.onlineUi.stageId = stageSelect.value;
        });
      }

      createForm.onsubmit = async (e) => {
        e.preventDefault();
        if (!this.onlineController || this.onlineUi.isSubmitting) return;

        if (!authProfile.isLoggedIn && nameInput) {
          this.onlineUi.guestNameInput = nameInput.value.trim();
        }
        this.onlineUi.roomCodeInput = (codeInput?.value || '').trim();
        this.onlineUi.stageId = stageSelect?.value || this.onlineUi.stageId;
        this.onlineUi.errorMessage = '';
        this.onlineUi.statusMessage = '部屋を作成しています...';
        this.onlineUi.isSubmitting = true;
        this._renderOnlineScreen();

        try {
          await this.onlineController.createRoom({
            roomCode: this.onlineUi.roomCodeInput || null,
            ruleMode: this.onlineUi.ruleMode,
            stageId: this.onlineUi.stageId,
            profile: this.getPlayerProfileForOnline(),
            authToken: this.getAuthToken(),
          });
        } catch (err) {
          this.onlineUi.isSubmitting = false;
          this.onlineUi.statusMessage = '';
          this.onlineUi.errorMessage = err?.message || '部屋の作成に失敗しました。';
          this._renderOnlineScreen();
        }
      };
    }

    // 部屋参加フォーム
    const joinForm = this.overlayEl.querySelector('[data-online-form="join"]');
    if (joinForm) {
      const nameInput = joinForm.querySelector('input[name="playerName"]');
      const joinCodeInput = joinForm.querySelector('input[name="joinCode"]');

      if (nameInput && !authProfile.isLoggedIn) {
        nameInput.addEventListener('input', () => {
          this.onlineUi.guestNameInput = nameInput.value;
        });
      }
      if (joinCodeInput) {
        joinCodeInput.addEventListener('input', () => {
          this.onlineUi.joinCodeInput = joinCodeInput.value;
        });
      }

      joinForm.onsubmit = async (e) => {
        e.preventDefault();
        if (!this.onlineController || this.onlineUi.isSubmitting) return;

        if (!authProfile.isLoggedIn && nameInput) {
          this.onlineUi.guestNameInput = nameInput.value.trim();
        }
        const code = (joinCodeInput?.value || '').trim();
        this.onlineUi.joinCodeInput = code;

        if (!code) {
          this.onlineUi.errorMessage = '合言葉を入力してください。';
          this._renderOnlineScreen();
          return;
        }

        this.onlineUi.errorMessage = '';
        this.onlineUi.statusMessage = `合言葉「${code}」の部屋へ接続中...`;
        this.onlineUi.isSubmitting = true;
        this._renderOnlineScreen();

        try {
          await this.onlineController.joinRoom({
            roomCode: code,
            profile: this.getPlayerProfileForOnline(),
            authToken: this.getAuthToken(),
          });
        } catch (err) {
          this.onlineUi.isSubmitting = false;
          this.onlineUi.statusMessage = '';
          this.onlineUi.errorMessage = err?.message || '部屋への参加に失敗しました。';
          this._renderOnlineScreen();
        }
      };
    }
  }

  _renderOnlineResultScreen() {
    const r = this.lastOnlineResult;
    if (!r) {
      this.showScreen('online');
      return;
    }

    const net = this.onlineController?.getState?.() || {
      connected: false,
      rttMs: null,
      rematchSelfRequested: false,
      rematchPeerRequested: false,
    };

    const sets = r.snapshot?.sets || { player: 0, opponent: 0 };
    const ps = r.snapshot?.stats?.player || {
      points: 0,
      rolling: 0,
      scissors: 0,
      block: 0,
      ace: 0,
    };
    const os = r.snapshot?.stats?.opponent || {
      points: 0,
      rolling: 0,
      scissors: 0,
      block: 0,
      ace: 0,
    };

    const canRematch = Boolean(net.connected);
    let rematchLabel = 'もう一度対戦（再戦）';
    let rematchNotice = '';

    if (!canRematch) {
      rematchLabel = '通信切断済み';
      rematchNotice = '対戦相手との接続が終了したため再戦できません。';
    } else if (net.rematchSelfRequested) {
      rematchLabel = '相手の応答待ち...';
      rematchNotice = '再戦リクエストを送信しました。相手が承諾すると試合が始まります。';
    } else if (net.rematchPeerRequested) {
      rematchLabel = '再戦リクエストを承諾！';
      rematchNotice = `${r.opponentName} が再戦を希望しています！`;
    }

    const unlockedHtml =
      r.newlyUnlockedTitles && r.newlyUnlockedTitles.length > 0
        ? `
          <div class="st-online-unlock-box">
            <div class="st-section-cap">NEW TITLE UNLOCKED</div>
            ${r.newlyUnlockedTitles
              .map((t) => `<div class="st-online-unlock-item">${this._escapeHtml(t.name)}</div>`)
              .join('')}
          </div>
        `
        : '';

    this.overlayEl.innerHTML = `
      <div class="st-screen st-sub-screen st-online-result-screen">
        <div class="st-online-result-card ${r.isWin ? 'is-win' : 'is-lose'}">
          <div class="st-online-result-head">
            <div class="st-topbar-kicker">
              ONLINE MATCH RESULT // ${r.ruleMode === 'flat' ? 'FLAT RULE' : 'TRAINING RULE'}
              ${r.roomCode ? `// ROOM ${this._escapeHtml(r.roomCode)}` : ''}
            </div>
            <h2 class="st-online-result-verdict">${r.isWin ? 'VICTORY' : 'DEFEAT'}</h2>
            <div class="st-online-result-score">
              <span>YOU</span>
              <strong>${sets.player} - ${sets.opponent}</strong>
              <span>${this._escapeHtml(r.opponentName)}</span>
            </div>
          </div>

          <div class="st-online-result-grid">
            <div class="st-online-stat-box">
              <div class="st-section-cap">MATCH STATS (YOU / OPP)</div>
              <div class="st-online-stat-row"><span>TOTAL POINTS</span><strong>${ps.points || 0} / ${os.points || 0}</strong></div>
              <div class="st-online-stat-row"><span>ROLLING SPIKE</span><strong>${ps.rolling || 0} / ${os.rolling || 0}</strong></div>
              <div class="st-online-stat-row"><span>SCISSORS KICK</span><strong>${ps.scissors || 0} / ${os.scissors || 0}</strong></div>
              <div class="st-online-stat-row"><span>BLOCK POINTS</span><strong>${ps.block || 0} / ${os.block || 0}</strong></div>
              <div class="st-online-stat-row"><span>SERVICE ACE</span><strong>${ps.ace || 0} / ${os.ace || 0}</strong></div>
            </div>

            <div class="st-online-stat-box">
              <div class="st-section-cap">REWARD &amp; CAREER RECORD</div>
              <div class="st-online-stat-row"><span>MATCH BASE</span><strong>+${r.expBreakdown.earnedBase} EXP</strong></div>
              <div class="st-online-stat-row"><span>TECHNICAL BONUS</span><strong>+${r.expBreakdown.techBonus} EXP</strong></div>
              ${
                r.expBreakdown.straightBonus > 0
                  ? `<div class="st-online-stat-row"><span>STRAIGHT WIN</span><strong>+${r.expBreakdown.straightBonus} EXP</strong></div>`
                  : ''
              }
              <div class="st-online-stat-row is-total"><span>TOTAL EARNED</span><strong>+${r.expBreakdown.totalExp} EXP</strong></div>
              <div class="st-online-stat-row"><span>ONLINE RECORD</span><strong>${r.onlineStatsAfter.wins}勝 / ${r.onlineStatsAfter.matches}戦</strong></div>
            </div>
          </div>

          ${unlockedHtml}
          ${rematchNotice ? `<div class="st-online-rematch-note">${this._escapeHtml(rematchNotice)}</div>` : ''}

          <div class="st-online-result-actions">
            <button
              type="button"
              class="st-btn st-btn-volt"
              data-action="online-rematch"
              ${!canRematch || net.rematchSelfRequested ? 'disabled' : ''}
            >
              ${rematchLabel}
            </button>
            <button type="button" class="st-btn st-btn-outline" data-action="online-to-lobby">
              部屋を出てロビーへ
            </button>
            <button type="button" class="st-btn st-btn-ghost" data-action="online-to-title">
              タイトルへ
            </button>
          </div>
        </div>
      </div>
    `;

    const rematchBtn = this.overlayEl.querySelector('[data-action="online-rematch"]');
    if (rematchBtn) {
      rematchBtn.onclick = () => {
        if (!canRematch || net.rematchSelfRequested) return;
        this.onlineController?.requestRematch?.();
        this._renderOnlineResultScreen();
      };
    }

    this.overlayEl.querySelector('[data-action="online-to-lobby"]').onclick = () => {
      this.onlineController?.leaveRoom?.('対戦相手がロビーへ戻りました。');
      this.onlineUi.errorMessage = '';
      this.onlineUi.statusMessage = '';
      this.showScreen('online');
    };

    this.overlayEl.querySelector('[data-action="online-to-title"]').onclick = () => {
      this.onlineController?.leaveRoom?.('対戦相手がタイトルへ戻りました。');
      this.onlineUi.errorMessage = '';
      this.onlineUi.statusMessage = '';
      this.showScreen('title');
    };
  }

  /* ========================================================================
   * スポーツ中継デザインシステム CSS（高コントラスト・鋭角カット・16:9最適化）
   * ======================================================================== */

  _injectStyles() {
    if (!document.getElementById('st-menu-fonts')) {
      const link = document.createElement('link');
      link.id = 'st-menu-fonts';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700;1,800&family=Noto+Sans+JP:wght@500;700;900&display=swap';
      document.head.appendChild(link);
    }

    if (document.getElementById('st-menu-flow-styles')) return;
    const style = document.createElement('style');
    style.id = 'st-menu-flow-styles';
    style.textContent = `
      :root {
        --st-bg: #090B0E;
        --st-panel: #11151C;
        --st-panel-2: #171C26;
        --st-ink: #F4F3EE;
        --st-muted: #939AA8;
        --st-line: rgba(244, 243, 238, 0.14);
        --st-line-strong: rgba(244, 243, 238, 0.28);
        --st-gold: #E8B931;
        --st-volt: #C6F91F;
        --st-red: #FF4D4F;
        --st-font-display: 'Barlow Condensed', 'Arial Narrow', 'Noto Sans JP', sans-serif;
        --st-font-body: 'Noto Sans JP', -apple-system, BlinkMacSystemFont, sans-serif;
      }

      #st-menu-overlay {
        position: fixed;
        inset: 0;
        z-index: 3000;
        color: var(--st-ink);
        font-family: var(--st-font-body);
        user-select: none;
        -webkit-user-select: none;
        box-sizing: border-box;
        overflow: hidden;
        background:
          repeating-linear-gradient(
            -45deg,
            rgba(244, 243, 238, 0.015) 0px,
            rgba(244, 243, 238, 0.015) 1px,
            transparent 1px,
            transparent 16px
          ),
          rgba(8, 10, 14, 0.9);
      }

      #st-menu-overlay[data-screen="title"] {
        background:
          linear-gradient(
            98deg,
            rgba(8, 10, 14, 0.94) 0%,
            rgba(8, 10, 14, 0.84) 38%,
            rgba(8, 10, 14, 0.28) 64%,
            rgba(8, 10, 14, 0.08) 100%
          );
      }

      #st-menu-overlay.is-hidden,
      #st-inmatch-menu-btn.is-hidden,
      #st-modal-backdrop.is-hidden {
        display: none !important;
      }

      @keyframes stSlideIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .st-enter { animation: stSlideIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) both; }

      .st-btn {
        appearance: none;
        border: 1px solid transparent;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        font-family: var(--st-font-display);
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        padding: 9px 18px;
        font-size: 15px;
        clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
        transition: transform 0.1s ease, filter 0.12s ease, background 0.12s ease;
      }
      .st-btn:active:not(:disabled) { transform: scale(0.97); }
      .st-btn:disabled { opacity: 0.36; cursor: not-allowed; }
      .st-btn-sm { padding: 6px 14px; font-size: 13px; }
      .st-btn-volt { background: var(--st-volt); color: #090B0E; }
      .st-btn-volt:hover:not(:disabled) { filter: brightness(1.06); }
      .st-btn-gold { background: var(--st-gold); color: #090B0E; }
      .st-btn-danger { background: var(--st-red); color: #F4F3EE; }
      .st-btn-outline {
        background: rgba(17, 21, 28, 0.85);
        color: var(--st-ink);
        border-color: var(--st-line-strong);
        clip-path: none;
      }
      .st-btn-outline:hover:not(:disabled) { border-color: var(--st-gold); color: var(--st-gold); }
      .st-btn-ghost {
        background: rgba(244, 243, 238, 0.08);
        color: var(--st-ink);
        clip-path: none;
      }
      .st-btn-locked-lg {
        width: 100%;
        background: rgba(255, 255, 255, 0.06);
        color: var(--st-muted);
        border: 1px solid var(--st-line);
        clip-path: none;
        padding: 11px 16px;
      }
      .st-btn-kickoff {
        width: 100%;
        padding: 11px 20px;
        font-size: 19px;
        letter-spacing: 0.12em;
      }

      .st-flag-svg {
        width: 28px;
        height: 19px;
        display: block;
        border: 1px solid rgba(255, 255, 255, 0.25);
        flex-shrink: 0;
      }

      /* 1. TITLE SCREEN */
      .st-title-stage {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding:
          max(14px, env(safe-area-inset-top))
          max(22px, env(safe-area-inset-right))
          max(44px, calc(env(safe-area-inset-bottom) + 34px))
          max(24px, env(safe-area-inset-left));
        box-sizing: border-box;
      }

      .st-title-rail {
        width: min(410px, 50vw);
        display: flex;
        flex-direction: column;
        gap: 10px;
        z-index: 2;
      }

      .st-title-brand {
        display: flex;
        align-items: center;
        gap: 12px;
        border-left: 4px solid var(--st-gold);
        padding-left: 12px;
      }
      .st-emblem-box {
        color: var(--st-gold);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .st-kicker {
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.22em;
        color: var(--st-gold);
      }
      .st-wordmark {
        margin: 0;
        font-family: var(--st-font-body);
        font-size: clamp(20px, 3.1vw, 30px);
        font-weight: 900;
        line-height: 1.08;
        letter-spacing: 0.02em;
        color: var(--st-ink);
      }
      .st-wordmark span { color: var(--st-volt); }
      .st-wordmark small {
        display: inline-block;
        margin-left: 6px;
        font-family: var(--st-font-display);
        font-size: 0.72em;
        color: var(--st-gold);
        letter-spacing: 0.12em;
      }
      .st-nav-stack {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .st-nav-item {
        position: relative;
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        text-align: left;
        padding: 7px 14px 7px 12px;
        background: rgba(17, 21, 28, 0.86);
        border: 1px solid var(--st-line);
        border-left: 3px solid var(--st-line-strong);
        color: var(--st-ink);
        cursor: pointer;
        clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
        transition: transform 0.14s ease, border-color 0.14s ease, background 0.14s ease;
      }
      .st-nav-item:hover {
        transform: translateX(6px);
        border-left-color: var(--st-gold);
        background: rgba(25, 31, 42, 0.95);
      }
      .st-nav-primary {
        background: linear-gradient(95deg, #E8B931 0%, #D49B1A 100%);
        border-color: #F6D365;
        border-left-color: #090B0E;
        color: #090B0E;
      }
      .st-nav-primary:hover {
        background: linear-gradient(95deg, #F2C94C 0%, #E8B931 100%);
        border-left-color: #090B0E;
      }
      .st-nav-primary .st-nav-index,
      .st-nav-primary .st-nav-sub,
      .st-nav-primary .st-nav-stat { color: rgba(9, 11, 14, 0.78); }
      .st-nav-item.is-locked { opacity: 0.56; }
      .st-nav-index {
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
        color: var(--st-gold);
        width: 20px;
      }
      .st-nav-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .st-nav-label {
        font-family: var(--st-font-display);
        font-size: clamp(15px, 2.1vw, 20px);
        font-weight: 800;
        font-style: italic;
        letter-spacing: 0.04em;
        line-height: 1.05;
      }
      .st-nav-sub {
        font-size: 9.5px;
        color: var(--st-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 1px;
      }
      .st-nav-right {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .st-nav-stat {
        font-family: var(--st-font-display);
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: var(--st-volt);
      }

      .st-title-foot-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 4px;
        border-top: 1px solid var(--st-line);
      }
      .st-foot-links {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .st-record-line {
        display: flex;
        align-items: baseline;
        gap: 8px;
        font-family: var(--st-font-display);
        font-size: 12px;
        letter-spacing: 0.14em;
        color: var(--st-muted);
      }
      .st-record-line strong { font-size: 16px; color: var(--st-ink); }
      .st-link-info, .st-link-danger {
        background: none;
        border: none;
        padding: 3px 0;
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.14em;
        cursor: pointer;
      }
      .st-link-info { color: var(--st-gold); }
      .st-link-info:hover { color: var(--st-volt); }
      .st-link-danger { color: var(--st-muted); }
      .st-link-danger:hover { color: var(--st-red); }

      .st-title-live-hud {
        align-self: flex-start;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
      }
      .st-live-badge {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 4px 10px;
        background: rgba(9, 11, 14, 0.78);
        border: 1px solid var(--st-line);
        font-family: var(--st-font-display);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.16em;
        color: var(--st-ink);
      }
      .st-live-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--st-red);
      }
      .st-regu-card {
        width: 210px;
        background: rgba(9, 11, 14, 0.76);
        border: 1px solid var(--st-line);
        border-top: 2px solid var(--st-gold);
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      
      .st-regu-card-head {
        display: flex;
        justify-content: space-between;
        font-family: var(--st-font-display);
        font-size: 11px;
        letter-spacing: 0.12em;
        color: var(--st-muted);
        padding-bottom: 4px;
        border-bottom: 1px solid var(--st-line);
      }
      .st-regu-card-head strong { color: var(--st-volt); }
      .st-regu-row {
        display: grid;
        grid-template-columns: 24px 1fr auto;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
      }
      .st-regu-tag { font-family: var(--st-font-display); font-weight: 800; font-size: 12px; }
      .st-regu-name { font-weight: 700; }
      .st-regu-ovr {
        font-family: var(--st-font-display);
        font-size: 13px;
        font-weight: 800;
        color: var(--st-ink);
      }

      .st-broadcast-ticker {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 30px;
        background: rgba(9, 11, 14, 0.94);
        border-top: 1px solid var(--st-line);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 max(16px, env(safe-area-inset-right)) 0 0;
        font-family: var(--st-font-display);
        font-size: 12px;
        letter-spacing: 0.12em;
      }
      .st-ticker-tag {
        height: 100%;
        display: flex;
        align-items: center;
        padding: 0 18px 0 max(16px, env(safe-area-inset-left));
        background: var(--st-gold);
        color: #090B0E;
        font-weight: 800;
        clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
      }
      .st-ticker-metrics {
        display: flex;
        align-items: center;
        gap: 10px;
        color: var(--st-muted);
      }
      .st-ticker-metrics strong { color: var(--st-ink); font-size: 14px; }
      .st-sep { opacity: 0.35; }
      .st-ticker-right { color: var(--st-muted); font-size: 11px; }

      /* 共通サブ画面ヘッダー・シェル */
      .st-page-shell {
        width: 100%;
        max-width: 1120px;
        height: 100%;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding:
          max(5px, env(safe-area-inset-top))
          max(12px, env(safe-area-inset-right))
          max(6px, env(safe-area-inset-bottom))
          max(12px, env(safe-area-inset-left));
        box-sizing: border-box;
      }

      .st-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-bottom: 4px;
        border-bottom: 1px solid var(--st-line);
        flex-shrink: 0;
      }
      .st-header-left, .st-header-right {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .st-header-team {
        justify-content: flex-start;
        padding-right: 250px;
      }
      @media (min-width: 1620px) {
        .st-header-team {
          padding-right: 0;
        }
      }
      .st-header-team .st-header-left {
        flex-wrap: wrap;
        row-gap: 4px;
        min-width: 0;
      }
      .st-header-team .st-header-title h2 {
        white-space: nowrap;
      }
      .st-team-header-tools {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-left: 6px;
      }
      .st-team-header-tools .st-btn-sm {
        padding: 4px 10px;
        font-size: 12px;
        white-space: nowrap;
      }
      .st-team-header-tools .st-btn-title-ja {
        font-family: var(--st-font-body);
        font-weight: 700;
        letter-spacing: 0.04em;
      }
      .st-back-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 8px;
        background: var(--st-panel);
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.08em;
        cursor: pointer;
      }
      .st-back-btn:hover { border-color: var(--st-gold); color: var(--st-gold); }
      .st-header-kicker { display: none; }
      .st-header-title h2 {
        margin: 0;
        font-family: var(--st-font-display);
        font-size: clamp(16px, 2.2vw, 20px);
        font-weight: 800;
        font-style: italic;
        line-height: 1;
        letter-spacing: 0.04em;
      }
      .st-header-title h2 em {
        font-style: normal;
        color: var(--st-volt);
        font-size: 14px;
        margin-left: 4px;
      }
      .st-exp-chip {
        display: inline-flex;
        align-items: baseline;
        gap: 5px;
        padding: 2px 8px;
        background: var(--st-panel);
        border: 1px solid rgba(232, 185, 49, 0.45);
        font-family: var(--st-font-display);
      }
      .st-exp-chip span { font-size: 10px; font-weight: 700; letter-spacing: 0.1em; color: var(--st-gold); }
      .st-exp-chip strong { font-size: 14px; font-weight: 800; font-variant-numeric: tabular-nums; }
      .st-exp-delta { font-style: normal; font-size: 12px; font-weight: 800; color: var(--st-volt); }

      .st-block-label {
        font-family: var(--st-font-display);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.16em;
        color: var(--st-muted);
      }
      .st-block-label span { font-family: var(--st-font-body); font-size: 10px; font-weight: 500; }

      /* 2. WORLD TOUR SCREEN */
      .st-tour-layout {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 1.35fr 1fr;
        gap: 12px;
      }
      .st-nation-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        grid-template-rows: repeat(2, 1fr);
        gap: 8px;
        min-height: 0;
        grid-template-columns: repeat(4, 1fr);
      }
      .st-nation-card {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        text-align: left;
        padding: 10px 11px;
        background: var(--st-panel);
        border: 1px solid var(--st-line);
        border-top: 3px solid var(--team-accent);
        color: var(--st-ink);
        cursor: pointer;
        transition: border-color 0.12s ease, transform 0.12s ease, background 0.12s ease;
      }
      .st-nation-card:hover { background: var(--st-panel-2); }
      .st-nation-card.is-selected {
        background: #1A202C;
        border-color: var(--st-volt);
        box-shadow: inset 0 0 0 1px var(--st-volt);
      }
      .st-nation-card.is-locked { opacity: 0.45; filter: saturate(0.35); }
      .st-nation-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }
      .st-nation-flag-wrap { display: flex; align-items: center; gap: 6px; }
      .st-nation-num {
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 800;
        color: var(--st-muted);
      }
      .st-nation-status {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.08em;
      }
      .st-nation-status.is-clear { color: var(--st-volt); }
      .st-nation-status.is-open { color: var(--st-gold); }
      .st-nation-status.is-lock { color: var(--st-muted); }

      .st-nation-name {
        font-size: clamp(13px, 1.6vw, 16px);
        font-weight: 900;
        margin-top: 4px;
      }
      .st-nation-tag {
        font-size: 10px;
        color: var(--st-muted);
        line-height: 1.3;
      }
      .st-nation-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 6px;
        padding-top: 5px;
        border-top: 1px solid var(--st-line);
      }
      .st-nation-code {
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.1em;
        color: var(--st-ink);
      }
      .st-diff-bars { display: inline-flex; gap: 2px; }
      .st-diff-bars i {
        display: block;
        width: 7px;
        height: 4px;
        background: rgba(244, 243, 238, 0.14);
        transform: skewX(-18deg);
      }
      .st-diff-bars i.is-on { background: var(--st-gold); }

      .st-scout-panel {
        background: var(--st-panel);
        border: 1px solid var(--st-line);
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        overflow-y: auto;
        min-height: 0;
      }
      .st-scout-head {
        display: flex;
        align-items: center;
        gap: 10px;
        padding-left: 10px;
        border-left: 4px solid var(--team-accent);
      }
      .st-scout-flag-lg .st-flag-svg { width: 42px; height: 28px; }
      .st-scout-kicker {
        font-family: var(--st-font-display);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: var(--st-muted);
      }
      .st-scout-title { font-size: 18px; font-weight: 900; line-height: 1.1; }
      .st-scout-style { font-size: 11px; font-weight: 700; color: var(--st-gold); margin-top: 1px; }
      .st-scout-desc { margin: 0; font-size: 11.5px; line-height: 1.48; color: #CDD2DC; }
      .st-scout-hint {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 7px 9px;
        background: rgba(232, 185, 49, 0.08);
        border-left: 2px solid var(--st-gold);
        font-size: 11px;
        color: var(--st-ink);
      }
      .st-hint-tag {
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: var(--st-gold);
      }
      .st-scout-block { display: flex; flex-direction: column; gap: 4px; }
      .st-scout-list { display: flex; flex-direction: column; gap: 4px; }
      .st-scout-row {
        display: grid;
        grid-template-columns: 26px 1fr auto 32px;
        align-items: center;
        gap: 8px;
        padding: 4px 8px;
        background: var(--st-panel-2);
        font-size: 11.5px;
      }
      .st-scout-role { font-family: var(--st-font-display); font-weight: 800; font-size: 12px; }
      .st-scout-name { font-weight: 700; }
      .st-scout-peak { font-family: var(--st-font-display); font-size: 12px; color: var(--st-muted); }
      .st-scout-peak b { color: var(--st-gold); }
      .st-scout-ovr {
        text-align: right;
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
      }
      .st-reward-strip {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        padding-top: 4px;
        border-top: 1px solid var(--st-line);
      }
      .st-reward-item {
        flex: 1;
        min-width: 110px;
        display: flex;
        flex-direction: column;
        background: var(--st-panel-2);
        padding: 5px 8px;
      }
      .st-reward-item span {
        font-family: var(--st-font-display);
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.12em;
        color: var(--st-muted);
      }
      .st-reward-item strong { font-size: 11.5px; color: var(--st-gold); }
      .st-reward-item.is-unlock strong { color: var(--st-volt); }
      .st-scout-cta { margin-top: auto; padding-top: 4px; }

      /* 3. TEAM & TRAINING SCREEN */
      .st-team-layout {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: minmax(0, 0.84fr) minmax(0, 1.56fr);
        gap: 8px;
      }
      .st-team-col-left, .st-team-col-right {
        background: var(--st-panel);
        border: 1px solid var(--st-line);
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-height: 0;
        min-width: 0;
        overflow: hidden;
      }

      .st-court-box {
        position: relative;
        height: 94px;
        flex-shrink: 0;
        background: #0D1117;
        border: 1px solid var(--st-line);
      }
      .st-court-label {
        position: absolute;
        top: 2px;
        left: 6px;
        font-family: var(--st-font-display);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: var(--st-muted);
        pointer-events: none;
      }
      .st-court-svg { width: 100%; height: 100%; display: block; }
      .st-court-node {
        position: absolute;
        transform: translate(-50%, -50%);
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 3px 6px 3px 4px;
        background: rgba(17, 21, 28, 0.94);
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        cursor: pointer;
        transition: border-color 0.12s ease, transform 0.12s ease;
      }
      .st-court-node:hover { border-color: var(--role-color); }
      .st-court-node.is-selected {
        border-color: var(--role-color);
        background: #1B2230;
        box-shadow: 0 0 0 1px var(--role-color);
        transform: translate(-50%, -50%) scale(1.04);
      }
      .st-node-feeder { left: 26%; top: 38%; }
      .st-node-killer { left: 74%; top: 38%; }
      .st-node-tekong { left: 50%; top: 76%; }
      .st-node-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 19px;
        height: 19px;
        background: var(--role-color);
        color: #090B0E;
        font-family: var(--st-font-display);
        font-size: 11px;
        font-weight: 800;
      }
      .st-node-info {
        display: flex;
        flex-direction: column;
        text-align: left;
        line-height: 1.05;
      }
      .st-node-info strong { font-size: 10.5px; font-weight: 900; }
      .st-node-info em {
        font-style: normal;
        font-family: var(--st-font-display);
        font-size: 9.5px;
        font-weight: 700;
        color: var(--st-gold);
      }

      .st-roster-wrap {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .st-roster-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 3px;
        padding-right: 2px;
      }
      .st-roster-item {
        display: flex;
        align-items: center;
        gap: 7px;
        text-align: left;
        padding: 4px 7px;
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
        color: var(--st-ink);
        cursor: pointer;
        flex-shrink: 0;
      }
      .st-roster-item.is-equipped {
        border-color: var(--st-volt);
        background: rgba(198, 249, 31, 0.08);
      }
      .st-roster-item.is-locked { opacity: 0.45; cursor: not-allowed; }
      .st-kit-chip {
        width: 10px;
        height: 20px;
        border-bottom: 4px solid #fff;
        flex-shrink: 0;
      }
      .st-roster-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
      .st-roster-name {
        font-size: 11.5px;
        font-weight: 900;
        display: flex;
        align-items: center;
        gap: 4px;
        line-height: 1.15;
      }
      .st-roster-name small { font-size: 9.5px; font-weight: 500; color: var(--st-muted); }
      .st-in-badge {
        padding: 0px 4px;
        background: var(--st-volt);
        color: #090B0E;
        font-family: var(--st-font-display);
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 0.08em;
      }
      .st-roster-sub {
        display: block;
        font-size: 9.5px;
        color: var(--st-muted);
        margin-top: 1px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .st-roster-ovr {
        font-family: var(--st-font-display);
        font-size: 15px;
        font-weight: 800;
        color: var(--st-gold);
      }

      .st-profile-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        padding-bottom: 5px;
        border-bottom: 1px solid var(--st-line);
        flex-shrink: 0;
      }
      .st-profile-id { min-width: 0; flex: 1; }
      .st-profile-role {
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.14em;
      }
      .st-profile-name {
        font-family: var(--st-font-display);
        font-size: clamp(18px, 2.3vw, 22px);
        font-weight: 800;
        line-height: 1.05;
        letter-spacing: 0.03em;
      }
      .st-profile-name span {
        font-family: var(--st-font-body);
        font-size: 11px;
        font-weight: 700;
        color: var(--st-muted);
        margin-left: 5px;
      }
      .st-profile-bio {
        font-size: 10px;
        color: #C2C7D1;
        margin-top: 1px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .st-ovr-box {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        padding: 2px 8px;
        background: var(--st-panel-2);
        border-right: 3px solid var(--st-gold);
        flex-shrink: 0;
      }
      .st-ovr-box span {
        font-family: var(--st-font-display);
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: var(--st-muted);
      }
      .st-ovr-box strong {
        font-family: var(--st-font-display);
        font-size: 22px;
        font-weight: 800;
        line-height: 0.95;
      }
      .st-ovr-box strong em {
        font-style: normal;
        font-size: 13px;
        color: var(--st-volt);
        margin-left: 2px;
      }

      .st-training-grid {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        overflow-x: hidden;
        display: grid;
        grid-template-columns: 126px minmax(0, 1fr);
        gap: 8px;
        align-items: center;
      }
      .st-radar-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        max-height: 144px;
        background: #0D1117;
        border: 1px solid var(--st-line);
      }
      .st-radar-svg { width: 100%; max-height: 136px; display: block; }
      .st-radar-poly { transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1); }

      .st-train-list {
        min-width: 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 6px;
      }
      .st-train-row {
        display: grid;
        grid-template-columns: 36px minmax(28px, 1fr) 44px auto;
        align-items: center;
        gap: 6px;
      }
      .st-train-key-col { display: flex; flex-direction: column; line-height: 1.05; }
      .st-train-key {
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
        letter-spacing: 0.04em;
      }
      .st-train-desc { display: none; }
      .st-train-bar {
        position: relative;
        height: 7px;
        background: rgba(244, 243, 238, 0.1);
        overflow: hidden;
      }
      .st-train-bar-cur { position: absolute; left: 0; top: 0; bottom: 0; }
      .st-train-bar-add { position: absolute; top: 0; bottom: 0; background: var(--st-volt); }
      .st-train-val {
        text-align: right;
        font-family: var(--st-font-display);
        font-size: 15px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .st-train-next { font-style: normal; font-size: 11px; color: var(--st-volt); margin-left: 2px; }
      .st-train-btns { display: flex; justify-content: flex-end; gap: 5px; flex-shrink: 0; }
      .st-qty-btn {
        background: var(--st-panel-2);
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        font-family: var(--st-font-display);
        font-size: 13px;
        font-weight: 800;
        padding: 5px 8px;
        min-width: 30px;
        min-height: 28px;
        cursor: pointer;
        touch-action: manipulation;
      }
      .st-qty-btn.is-add {
        border-color: rgba(198, 249, 31, 0.55);
        color: var(--st-volt);
        min-width: 56px;
      }
      .st-qty-btn.is-add small { font-size: 10px; opacity: 0.85; margin-left: 3px; color: var(--st-ink); }
      .st-qty-btn:disabled { opacity: 0.28; cursor: not-allowed; }

      .st-train-footer {
        flex-shrink: 0;
        position: relative;
        z-index: 2;
        background: var(--st-panel);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 6px;
        border-top: 1px solid var(--st-line);
      }
      .st-train-cost { font-size: 10.5px; color: var(--st-muted); }
      .st-train-cost strong { color: var(--st-gold); font-family: var(--st-font-display); font-size: 13px; }
      .st-train-actions { display: flex; gap: 6px; }

      /* 4. RESULT SCREEN */
      .st-result-stage {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
        box-sizing: border-box;
      }
      .st-result-board {
        width: 100%;
        max-width: 760px;
        max-height: 100%;
        overflow-y: auto;
        background: var(--st-panel);
        border: 1px solid var(--st-line-strong);
        border-top: 4px solid var(--st-volt);
        padding: 16px 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .st-result-board.is-lose { border-top-color: var(--st-red); }
      .st-res-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--st-line);
      }
      .st-res-kicker {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: var(--st-muted);
      }
      .st-res-verdict {
        font-family: var(--st-font-display);
        font-size: clamp(32px, 5vw, 48px);
        font-weight: 800;
        font-style: italic;
        line-height: 0.94;
        color: var(--st-volt);
        margin-top: 4px;
      }
      .st-result-board.is-lose .st-res-verdict { color: var(--st-red); }
      .st-res-scorebox { text-align: right; }
      .st-res-sets {
        font-family: var(--st-font-display);
        font-size: 38px;
        font-weight: 800;
        line-height: 1;
      }
      .st-res-sets span { color: var(--st-muted); margin: 0 5px; }
      .st-res-setlist { display: flex; gap: 6px; justify-content: flex-end; margin-top: 4px; }
      .st-set-pill {
        padding: 2px 7px;
        background: var(--st-panel-2);
        font-family: var(--st-font-display);
        font-size: 11px;
        color: var(--st-muted);
      }
      .st-set-pill b { color: var(--st-ink); }

      .st-unlock-stack { display: flex; flex-direction: column; gap: 5px; }
      .st-unlock-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px;
        background: rgba(198, 249, 31, 0.1);
        border-left: 3px solid var(--st-volt);
        font-size: 12px;
      }
      .st-unlock-row.is-champ {
        background: rgba(232, 185, 49, 0.14);
        border-left-color: var(--st-gold);
      }
      .st-unlock-icon { color: var(--st-volt); display: flex; }
      .st-unlock-row.is-champ .st-unlock-icon { color: var(--st-gold); }

      .st-res-columns {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .st-res-panel {
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .st-kv {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: #CBD1DC;
      }
      .st-kv strong { font-family: var(--st-font-display); font-size: 15px; color: var(--st-ink); }
      .st-kv.is-gold strong { color: var(--st-gold); }
      .st-res-total-line {
        margin-top: 4px;
        padding-top: 6px;
        border-top: 1px solid var(--st-line-strong);
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
        color: var(--st-volt);
      }
      .st-res-total-line strong { font-size: 20px; }
      .st-res-wallet {
        text-align: right;
        font-family: var(--st-font-display);
        font-size: 11px;
        letter-spacing: 0.1em;
        color: var(--st-muted);
      }
      .st-res-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        flex-wrap: wrap;
      }

      /* 試合中コンパクトMENUボタン */
      #st-inmatch-menu-btn {
        position: fixed;
        top: max(10px, env(safe-area-inset-top));
        left: max(12px, env(safe-area-inset-left));
        z-index: 2400;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 6px 12px;
        background: rgba(9, 11, 14, 0.82);
        border: 1px solid var(--st-line-strong);
        border-left: 3px solid var(--st-gold);
        color: var(--st-ink);
        font-family: var(--st-font-display);
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.12em;
        cursor: pointer;
      }
      .st-burger {
        width: 11px;
        height: 7px;
        border-top: 2px solid var(--st-gold);
        border-bottom: 2px solid var(--st-gold);
      }

      /* モーダル・操作ガイド・トースト */
      #st-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 4000;
        background: rgba(5, 7, 10, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .st-modal-card {
        width: 100%;
        max-width: 390px;
        padding: 18px 20px;
        background: var(--st-panel);
        border: 1px solid var(--st-line-strong);
        border-top: 3px solid var(--st-red);
        color: var(--st-ink);
      }
      .st-controls-card {
        max-width: 520px;
        max-height: 90vh;
        overflow-y: auto;
        border-top-color: var(--st-volt);
      }
      .st-ctrl-list {
        display: flex;
        flex-direction: column;
        gap: 7px;
        margin: 8px 0 14px;
      }
      .st-ctrl-row {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 6px 9px;
        background: var(--st-panel-2);
        border-left: 2px solid var(--st-gold);
        font-size: 11px;
        line-height: 1.45;
        color: #CBD1DC;
      }
      .st-ctrl-row strong {
        font-family: var(--st-font-display);
        font-size: 12.5px;
        letter-spacing: 0.08em;
        color: var(--st-gold);
      }
      .st-ctrl-row span strong {
        font-family: var(--st-font-body);
        font-size: 11px;
        color: var(--st-ink);
      }
      .st-modal-kicker {
        font-family: var(--st-font-display);
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.18em;
        color: var(--st-red);
      }
      .st-modal-title {
        font-family: var(--st-font-display);
        font-size: 22px;
        font-weight: 800;
        margin: 2px 0 6px;
      }
      .st-modal-desc { font-size: 12px; line-height: 1.5; color: #C2C7D1; margin-bottom: 16px; }
      .st-modal-actions { display: flex; justify-content: flex-end; gap: 8px; }

      #st-menu-toast {
        position: fixed;
        bottom: 38px;
        right: 20px;
        z-index: 4500;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 16px 9px 12px;
        background: var(--st-panel);
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
        letter-spacing: 0.08em;
        opacity: 0;
        pointer-events: none;
        transform: translateX(16px);
        transition: opacity 0.18s ease, transform 0.18s ease;
      }
      #st-menu-toast.is-visible { opacity: 1; transform: translateX(0); }
      .st-toast-bar { width: 4px; height: 16px; display: block; }

      .st-kit-toggle {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .st-kit-grid {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 14px;
      }
      .st-kit-grid.is-disabled { opacity: 0.45; }
      .st-kit-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 10px;
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
        font-size: 12px;
      }
      .st-kit-input-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .st-kit-input-wrap code {
        font-family: var(--st-font-display);
        font-size: 12px;
        color: var(--st-muted);
      }
      .st-kit-input-wrap input[type="color"] {
        width: 34px;
        height: 24px;
        border: 1px solid var(--st-line-strong);
        background: none;
        padding: 0;
        cursor: pointer;
      }

      /* LOGIN / ACCOUNT UI */
      .st-foot-auth-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        max-width: 170px;
        padding: 5px 12px;
        background: var(--st-volt);
        border: 1px solid var(--st-volt);
        color: #090B0E;
        font-family: var(--st-font-display);
        font-size: 12.5px;
        font-weight: 800;
        letter-spacing: 0.06em;
        cursor: pointer;
        clip-path: polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%);
        transition: filter 0.12s ease, transform 0.1s ease;
      }
      .st-foot-auth-btn span:last-child {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .st-foot-auth-btn:hover { filter: brightness(1.08); }
      .st-foot-auth-btn:active { transform: scale(0.97); }
      .st-foot-auth-btn.is-logged-in {
        background: rgba(17, 21, 28, 0.92);
        border-color: var(--st-volt);
        color: var(--st-ink);
        clip-path: none;
      }
      .st-foot-auth-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #090B0E;
        flex-shrink: 0;
      }
      .st-foot-auth-btn.is-logged-in .st-foot-auth-dot {
        background: var(--st-volt);
      }
      .st-auth-chip {
        width: 210px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 10px;
        background: rgba(9, 11, 14, 0.84);
        border: 1px solid var(--st-line-strong);
        border-left: 3px solid var(--st-gold);
        color: var(--st-ink);
        cursor: pointer;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .st-auth-chip:hover {
        background: rgba(25, 31, 42, 0.96);
        border-color: var(--st-gold);
      }
      .st-auth-chip.is-logged-in {
        border-left-color: var(--st-volt);
      }
      .st-auth-chip-label {
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.12em;
        color: var(--st-gold);
        flex-shrink: 0;
      }
      .st-auth-chip.is-logged-in .st-auth-chip-label {
        color: var(--st-volt);
      }
      .st-auth-chip-name {
        font-size: 12px;
        font-weight: 900;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .st-auth-card {
        max-width: 440px;
      }
      .st-auth-tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 4px;
        margin: 8px 0 12px;
      }
      .st-auth-tab {
        padding: 6px 8px;
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
        color: var(--st-muted);
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .st-auth-tab.is-active {
        background: rgba(232, 185, 49, 0.16);
        border-color: var(--st-gold);
        color: var(--st-ink);
      }
      .st-auth-form {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .st-auth-field {
        display: flex;
        flex-direction: column;
        gap: 3px;
        font-size: 11px;
        color: #CBD1DC;
      }
      .st-auth-field input {
        width: 100%;
        padding: 7px 10px;
        background: #0D1117;
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        font-size: 13px;
        font-family: var(--st-font-body);
        user-select: text !important;
        -webkit-user-select: text !important;
        touch-action: auto !important;
      }
      .st-auth-field input:focus {
        outline: none;
        border-color: var(--st-volt);
      }
      .st-auth-note {
        margin: 0;
        font-size: 11px;
        line-height: 1.45;
        color: var(--st-muted);
      }
      .st-auth-checkbox {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 11px;
        color: var(--st-volt);
        cursor: pointer;
      }
      .st-auth-sub-links {
        display: flex;
        justify-content: space-between;
        gap: 8px;
      }
      .st-auth-text-link {
        background: none;
        border: none;
        padding: 2px 0;
        color: var(--st-gold);
        font-size: 11px;
        text-decoration: underline;
        cursor: pointer;
      }
      .st-auth-msg {
        padding: 6px 9px;
        font-size: 11px;
        line-height: 1.4;
        border-left: 3px solid var(--st-gold);
        background: rgba(232, 185, 49, 0.12);
        color: var(--st-ink);
      }
      .st-auth-msg.is-error {
        border-left-color: var(--st-red);
        background: rgba(255, 77, 79, 0.14);
        color: #fecaca;
      }
      .st-auth-msg.is-success {
        border-left-color: var(--st-volt);
        background: rgba(198, 249, 31, 0.12);
      }
      .st-auth-compare {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 14px;
      }
      .st-auth-compare-box {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 8px 10px;
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
      }
      .st-auth-compare-box span {
        font-family: var(--st-font-display);
        font-size: 11px;
        color: var(--st-gold);
        letter-spacing: 0.08em;
      }
      .st-auth-compare-box strong {
        font-size: 14px;
        color: var(--st-volt);
      }
      .st-auth-compare-box small {
        font-size: 10.5px;
        color: var(--st-muted);
      }
      .st-auth-info-grid {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 10px;
      }
      .st-auth-info-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 10px;
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
        font-size: 11.5px;
      }
      .st-auth-id-wrap {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
      .st-auth-mini-btn {
        padding: 2px 7px;
        background: rgba(244, 243, 238, 0.1);
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        font-size: 10.5px;
        cursor: pointer;
      }

      /* SURVIVAL RANKING & MILESTONE UI */
      .st-nav-split {
        display: flex;
        align-items: stretch;
        gap: 5px;
      }
      .st-nav-split .st-nav-item {
        flex: 1;
        min-width: 0;
      }
      .st-nav-rank-btn {
        width: 58px;
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        background: rgba(17, 21, 28, 0.9);
        border: 1px solid rgba(232, 185, 49, 0.45);
        border-top: 2px solid var(--st-gold);
        color: var(--st-gold);
        cursor: pointer;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .st-nav-rank-btn:hover {
        background: rgba(232, 185, 49, 0.16);
        border-color: var(--st-volt);
        color: var(--st-volt);
      }
      .st-nav-rank-btn span {
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.1em;
      }

      .st-unlock-row.is-milestone {
        background: rgba(96, 165, 250, 0.1);
        border-left-color: #60A5FA;
      }
      .st-unlock-row.is-milestone .st-unlock-icon {
        color: #60A5FA;
      }
      .st-unlock-row.is-guest-cta {
        justify-content: space-between;
        gap: 10px;
        background: rgba(232, 185, 49, 0.12);
        border-left-color: var(--st-gold);
      }
      .st-guest-cta-text {
        flex: 1;
        font-size: 11px;
        color: var(--st-ink);
      }

      .st-rank-card {
        max-width: 560px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .st-rank-topbar {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
      }
      .st-rank-mybar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 11px;
        background: rgba(198, 249, 31, 0.08);
        border: 1px solid rgba(198, 249, 31, 0.35);
      }
      .st-rank-mybar.is-guest {
        background: rgba(232, 185, 49, 0.1);
        border-color: rgba(232, 185, 49, 0.4);
      }
      .st-rank-mybar > div {
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }
      .st-rank-mybar small {
        font-size: 10px;
        color: var(--st-muted);
      }
      .st-rank-mytag {
        font-family: var(--st-font-display);
        font-size: 9.5px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: var(--st-gold);
      }
      .st-rank-mystat {
        align-items: flex-end;
        text-align: right;
        font-size: 10.5px;
        color: var(--st-muted);
        flex-shrink: 0;
      }
      .st-rank-mystat strong {
        font-family: var(--st-font-display);
        font-size: 16px;
        color: var(--st-volt);
      }

      .st-ms-wrap {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .st-ms-grid {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 3px;
      }
      .st-ms-chip {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 4px 2px;
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
        text-align: center;
        opacity: 0.65;
      }
      .st-ms-chip.is-done {
        opacity: 1;
        border-color: var(--st-volt);
        background: rgba(198, 249, 31, 0.1);
      }
      .st-ms-chip strong {
        font-family: var(--st-font-display);
        font-size: 11px;
        color: var(--st-gold);
      }
      .st-ms-chip.is-done strong {
        color: var(--st-volt);
      }
      .st-ms-chip span {
        font-size: 8.5px;
        color: var(--st-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }

      .st-rank-scroll {
        max-height: 230px;
        overflow-y: auto;
        border: 1px solid var(--st-line);
        background: #0D1117;
      }
      .st-rank-empty {
        padding: 18px 12px;
        text-align: center;
        font-size: 11.5px;
        color: var(--st-muted);
      }
      .st-rank-table {
        display: flex;
        flex-direction: column;
      }
      .st-rank-row {
        display: grid;
        grid-template-columns: 34px 1fr 72px 54px;
        align-items: center;
        gap: 6px;
        padding: 6px 9px;
        border-bottom: 1px solid var(--st-line);
        font-size: 11.5px;
      }
      .st-rank-row.st-rank-head {
        position: sticky;
        top: 0;
        background: #141922;
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.12em;
        color: var(--st-muted);
        z-index: 1;
      }
      .st-rank-row.is-me {
        background: rgba(198, 249, 31, 0.1);
        border-left: 3px solid var(--st-volt);
      }
      .st-rank-num {
        font-family: var(--st-font-display);
        font-size: 15px;
        font-weight: 800;
        color: var(--st-muted);
      }
      .st-rank-num.is-gold { color: #FACC15; }
      .st-rank-num.is-silver { color: #E2E8F0; }
      .st-rank-num.is-bronze { color: #FB923C; }
      .st-rank-player {
        display: flex;
        flex-direction: column;
        min-width: 0;
        line-height: 1.15;
      }
      .st-rank-player strong {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .st-rank-player small {
        font-size: 9.5px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .st-rank-streak {
        text-align: right;
        font-family: var(--st-font-display);
        font-size: 15px;
        font-weight: 800;
        color: var(--st-volt);
      }
      .st-rank-streak em {
        font-style: normal;
        font-size: 10px;
        color: var(--st-muted);
        margin-left: 2px;
      }
      .st-rank-wl {
        text-align: right;
        font-family: var(--st-font-display);
        font-size: 12px;
        color: var(--st-muted);
      }

      @media (max-height: 430px) {
        .st-title-stage { padding-top: 8px; padding-bottom: 34px; }
        .st-auth-card { padding: 12px 14px; }
        .st-auth-tabs { margin: 5px 0 8px; }
        .st-auth-form { gap: 6px; }
        .st-auth-field input { padding: 5px 8px; font-size: 12px; }
        .st-title-rail { gap: 6px; }
        .st-wordmark { font-size: clamp(16px, 2.6vw, 22px); }
        .st-nav-stack { gap: 4px; }
        .st-nav-item { padding: 5px 10px; }
        .st-nav-sub { display: none; }
        .st-page-shell { gap: 6px; padding-top: 6px; padding-bottom: 6px; }
        .st-header { padding-bottom: 5px; }
        .st-nation-card { padding: 7px 8px; }
        .st-scout-panel { padding: 9px 11px; gap: 5px; }
        .st-court-box { height: 78px; }
        .st-training-grid { grid-template-columns: 104px minmax(0, 1fr); gap: 6px; }
        .st-radar-wrap { max-height: 112px; }
        .st-radar-svg { max-height: 106px; }
        .st-train-list { gap: 4px; }
        .st-train-row { grid-template-columns: 32px minmax(18px, 1fr) 40px auto; gap: 4px; }
        .st-result-board { padding: 12px 14px; gap: 8px; }
        .st-mg-stack { gap: 7px; }
        .st-mg-play-btn { padding: 7px 12px; }
        .st-mg-reward-chip { padding: 3px 6px; font-size: 10px; }
      }

      /* 5. MINIGAMES SCREEN */
      #st-menu-overlay[data-screen="minigame"] {
        background:
          linear-gradient(
            98deg,
            rgba(8, 10, 14, 0.94) 0%,
            rgba(8, 10, 14, 0.86) 46%,
            rgba(8, 10, 14, 0.36) 76%,
            rgba(8, 10, 14, 0.14) 100%
          );
      }
      .st-mg-menu {
        flex: 1;
        min-height: 0;
        display: flex;
        align-items: center;
        overflow-y: auto;
        padding: 4px 0;
      }
      .st-mg-stack {
        width: min(460px, 100%);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .st-mg-entry {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .st-mg-play-btn {
        justify-content: space-between;
        padding: 11px 16px 11px 14px;
        border-left-color: var(--st-gold);
      }
      .st-mg-play-btn .st-nav-label {
        font-family: var(--st-font-body);
        font-style: normal;
        font-size: clamp(15px, 2vw, 19px);
        font-weight: 900;
        letter-spacing: 0.04em;
      }
      .st-mg-play-btn:hover {
        border-color: var(--st-gold);
        border-left-color: var(--st-volt);
      }
      .st-mg-play-btn:hover .st-nav-right {
        color: var(--st-volt);
      }
      .st-mg-rewards {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
        padding-left: 10px;
      }
      .st-mg-reward-chip {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 8px;
        background: rgba(17, 21, 28, 0.82);
        border: 1px solid var(--st-line);
        border-left: 2px solid var(--st-line-strong);
        font-size: 11px;
        min-width: 0;
      }
      .st-mg-reward-chip.is-done {
        border-color: rgba(198, 249, 31, 0.45);
        border-left-color: var(--st-volt);
        background: rgba(198, 249, 31, 0.1);
      }
      .st-mg-reward-cond {
        font-family: var(--st-font-display);
        font-size: 11px;
        font-weight: 800;
        color: var(--st-gold);
        flex-shrink: 0;
      }
      .st-mg-reward-chip.is-done .st-mg-reward-cond {
        color: var(--st-volt);
      }
      .st-mg-reward-name {
        flex: 1;
        min-width: 0;
        font-size: 11px;
        font-weight: 700;
        color: var(--st-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .st-mg-reward-exp {
        font-family: var(--st-font-display);
        font-size: 10px;
        color: var(--st-muted);
        flex-shrink: 0;
      }
      .st-mg-rank-row {
        grid-template-columns: 34px 1fr 84px;
      }
      .st-mg-rank-tabs {
        margin: 0;
      }
      /* ===== 05 ONLINE MATCH (LOBBY & RESULT) ===== */
      .st-online-screen {
        height: 100%;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        box-sizing: border-box;
        padding:
          max(8px, env(safe-area-inset-top))
          max(10px, env(safe-area-inset-right))
          max(16px, env(safe-area-inset-bottom))
          max(10px, env(safe-area-inset-left));
      }
      .st-topbar {
        display: flex;
        align-items: center;
        max-width: 980px;
        margin: 0 auto 6px;
        padding: 0 16px;
        box-sizing: border-box;
      }
      .st-nav-online:hover {
        border-color: rgba(198, 249, 31, 0.55);
      }
      .st-online-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.85fr);
        gap: 16px;
        align-items: start;
        width: 100%;
        max-width: 980px;
        margin: 0 auto;
        padding: 12px 16px 24px;
        box-sizing: border-box;
      }
      .st-online-main-card,
      .st-online-side-card,
      .st-online-result-card {
        background: rgba(10, 16, 28, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 14px;
        padding: 18px;
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45);
      }
      .st-online-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 16px;
      }
      .st-online-tab {
        padding: 11px 12px;
        border-radius: 9px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.04);
        color: rgba(255, 255, 255, 0.72);
        font-weight: 800;
        font-size: 13px;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .st-online-tab.is-active {
        background: rgba(198, 249, 31, 0.16);
        border-color: #C6F91F;
        color: #C6F91F;
      }
      .st-online-tab:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .st-online-form {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .st-online-field-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
      .st-online-select {
        width: 100%;
        padding: 10px 12px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(6, 11, 20, 0.9);
        color: #FFFFFF;
        font-size: 13px;
        font-weight: 700;
        outline: none;
      }
      .st-online-rule-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .st-online-rule-btn {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
        padding: 11px 12px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.15);
        background: rgba(255, 255, 255, 0.04);
        color: #FFFFFF;
        cursor: pointer;
        text-align: left;
      }
      .st-online-rule-btn strong {
        font-size: 13px;
        letter-spacing: 0.03em;
      }
      .st-online-rule-btn small {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.68);
      }
      .st-online-rule-btn.is-selected {
        border-color: #C6F91F;
        background: rgba(198, 249, 31, 0.14);
      }
      .st-online-hint {
        margin: 0;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.68);
        line-height: 1.5;
      }
      .st-online-submit-row {
        margin-top: 4px;
      }
      .st-online-alert {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 11px 13px;
        border-radius: 10px;
        margin-bottom: 14px;
        font-size: 12px;
        line-height: 1.5;
      }
      .st-online-alert.is-error {
        background: rgba(255, 77, 79, 0.15);
        border: 1px solid rgba(255, 77, 79, 0.65);
        color: #FFD6D6;
      }
      .st-online-wait-box {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .st-online-wait-head {
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 800;
        font-size: 13px;
        letter-spacing: 0.06em;
        color: #C6F91F;
      }
      .st-online-pulse {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #C6F91F;
        box-shadow: 0 0 12px #C6F91F;
        animation: stOnlinePulse 1.2s infinite ease-in-out;
      }
      @keyframes stOnlinePulse {
        0%, 100% { transform: scale(0.85); opacity: 0.55; }
        50% { transform: scale(1.2); opacity: 1; }
      }
      .st-online-rtt {
        margin-left: auto;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
        color: #7AD7FF;
      }
      .st-online-code-card {
        padding: 14px;
        border-radius: 12px;
        background: rgba(198, 249, 31, 0.08);
        border: 1px solid rgba(198, 249, 31, 0.4);
      }
      .st-online-code-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 11px;
        color: rgba(255, 255, 255, 0.72);
        margin-bottom: 8px;
      }
      .st-online-code-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .st-online-code-val {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 28px;
        font-weight: 900;
        letter-spacing: 0.14em;
        color: #FFFFFF;
        word-break: break-all;
      }
      .st-online-wait-desc {
        margin: 0;
        font-size: 13px;
        color: rgba(255, 255, 255, 0.85);
        line-height: 1.6;
      }
      .st-online-peer-line {
        font-size: 13px;
        color: #7AD7FF;
      }
      .st-online-profile-box {
        padding: 12px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.1);
        margin-bottom: 12px;
      }
      .st-online-profile-name {
        font-size: 16px;
        font-weight: 900;
        color: #FFFFFF;
      }
      .st-online-profile-title {
        font-size: 11px;
        color: #E8B931;
        margin-top: 2px;
      }
      .st-online-profile-ovr {
        font-size: 12px;
        font-weight: 800;
        color: #C6F91F;
        margin-top: 6px;
      }
      .st-online-members {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 12px;
      }
      .st-online-member {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.04);
        font-size: 12px;
      }
      .st-online-member-name {
        flex: 1;
        font-weight: 700;
        color: #FFFFFF;
      }
      .st-online-member-ovr {
        font-weight: 800;
        color: rgba(255, 255, 255, 0.78);
      }
      .st-online-side-actions {
        margin-bottom: 14px;
      }
      .st-online-notes ul {
        margin: 6px 0 0;
        padding-left: 16px;
        font-size: 11px;
        line-height: 1.6;
        color: rgba(255, 255, 255, 0.68);
      }
      .st-online-result-screen {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .st-online-result-card {
        width: 100%;
        max-width: 720px;
      }
      .st-online-result-card.is-win {
        border-color: rgba(198, 249, 31, 0.55);
      }
      .st-online-result-card.is-lose {
        border-color: rgba(255, 77, 79, 0.5);
      }
      .st-online-result-head {
        text-align: center;
        margin-bottom: 16px;
      }
      .st-online-result-verdict {
        margin: 6px 0;
        font-size: 38px;
        font-weight: 900;
        letter-spacing: 0.1em;
        color: #C6F91F;
      }
      .st-online-result-card.is-lose .st-online-result-verdict {
        color: #FF6B6B;
      }
      .st-online-result-score {
        display: inline-flex;
        align-items: center;
        gap: 14px;
        padding: 8px 18px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
        font-size: 14px;
        font-weight: 800;
      }
      .st-online-result-score strong {
        font-size: 22px;
        color: #FFFFFF;
      }
      .st-online-result-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 14px;
      }
      .st-online-stat-box {
        padding: 12px 14px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
      }
      .st-online-stat-row {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        padding: 5px 0;
        border-bottom: 1px dashed rgba(255, 255, 255, 0.08);
        color: rgba(255, 255, 255, 0.78);
      }
      .st-online-stat-row:last-child {
        border-bottom: none;
      }
      .st-online-stat-row strong {
        color: #FFFFFF;
      }
      .st-online-stat-row.is-total strong {
        color: #C6F91F;
        font-size: 14px;
      }
      .st-online-unlock-box {
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(232, 185, 49, 0.14);
        border: 1px solid rgba(232, 185, 49, 0.5);
        margin-bottom: 12px;
      }
      .st-online-unlock-item {
        font-size: 13px;
        font-weight: 800;
        color: #FFE58F;
        margin-top: 4px;
      }
      .st-online-rematch-note {
        text-align: center;
        font-size: 12px;
        color: #7AD7FF;
        margin-bottom: 12px;
      }
      .st-online-result-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px;
      }
      @media (max-width: 768px) {
        .st-online-layout,
        .st-online-field-row,
        .st-online-result-grid {
          grid-template-columns: 1fr;
        }
        .st-online-code-val {
          font-size: 22px;
        }
      }
    `;
    document.head.appendChild(style);
  }
}
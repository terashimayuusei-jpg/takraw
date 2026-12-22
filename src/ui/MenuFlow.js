/**
 * SEPAK TAKRAW 3D — Broadcast-Grade Sports Menu Flow & Persistent Save Manager
 *
 * 画面構成:
 *  - title  : 3Dライブ背景を活かす左レール型タイトル＋中継ティッカー＋操作ガイド
 *  - tour   : 6カ国ワールドツアー（各国SVGフラッグ・攻略スカウティング・3選手比較）
 *  - team   : タップ式ハーフコート戦術図＋リアルタイムSVG4軸レーダーチャート育成
 *  - result : スポーツ中継フルタイム・スコアボード＆EXP精算画面
 */

const SAVE_STORAGE_KEY = 'sepak_takraw_3d_save_v1';
const STAT_KEYS = ['POW', 'JMP', 'SPD', 'FLX'];
const ROLES = ['tekong', 'feeder', 'killer'];
const MAX_STAT_VALUE = 100;
const INITIAL_BONUS_EXP = 150;
const DEBUG_UNLOCK_ALL_STAGES = false; // デバッグ用：false で通常の開放判定に戻す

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
    getMatchSnapshot = null,
  }) {
    this.characters = characters;
    this.stages = stages;
    this.charMap = new Map(characters.map((c) => [c.id, c]));
    this.stageMap = new Map(stages.map((s) => [s.id, s]));

    this.onStartMatch = onStartMatch;
    this.onLineupChanged = onLineupChanged;
    this.onReturnToMenu = onReturnToMenu;
    this.onScreenChanged = onScreenChanged;
    this.getMatchSnapshot = getMatchSnapshot;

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
    };
  }

  _loadSave() {
    const fallback = this._createDefaultSave();
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;

      const unlockedSet = new Set([
        ...fallback.unlockedCharacterIds,
        ...(Array.isArray(parsed.unlockedCharacterIds) ? parsed.unlockedCharacterIds : []),
      ]);
      const validUnlocked = [...unlockedSet].filter((id) => this.charMap.has(id));

      const lineup = { ...fallback.lineup };
      for (const role of ROLES) {
        const candidateId = parsed.lineup?.[role];
        const char = this.charMap.get(candidateId);
        if (char && char.role === role && unlockedSet.has(candidateId)) {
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
      };
    } catch {
      return fallback;
    }
  }

  _persistSave() {
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore storage quota / private mode errors
    }
  }

  resetSaveData() {
    try {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // ignore
    }
    this.saveData = this._createDefaultSave();
    this.selectedStageIndex = 0;
    this.pendingDeltas = this._emptyStatBlock();
    this._persistSave();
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

  _createSurvivalStage(streak = 0) {
    const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const baseStage = pickRandom(this.stages.filter((s) => s.id !== 'stage_7_alien')) || this.stages[0];

    // 連勝数に応じてステータスを 55〜99 へ段階的に引き上げ
    const statMin = Math.min(92, 52 + streak * 5);
    const statMax = Math.min(99, 64 + streak * 5);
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

    // 連勝数に応じてAIを段階強化（0連勝=入門、8連勝以降=王者級）
    const level = Math.min(1, streak / 8);
    const lerp = (a, b, t) => +(a + (b - a) * t).toFixed(3);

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
      styleTag: `連勝ボーナス ×${(1 + Math.min(1.5, streak * 0.2)).toFixed(1)}`,
      difficulty: Math.min(6, 1 + Math.floor(streak / 2)),
      uniform: baseStage.uniform,
      roster: {
        tekong: buildMember('tekong'),
        feeder: buildMember('feeder'),
        killer: buildMember('killer'),
      },
      aiProfile: {
        name: `SURVIVAL LV.${streak + 1}`,
        reactionDelay: lerp(0.42, 0.1, level),
        moveSpeedScale: lerp(0.66, 0.97, level),
        receiveReach: lerp(1.25, 1.74, level),
        receiveMissRate: lerp(0.28, 0.04, level),
        highTossPreference: 0.8,
        openSpaceAwareness: lerp(0.3, 0.92, level),
        attackWeights: { rolling: lerp(0.3, 0.6, level), scissors: lerp(0.7, 0.4, level) },
        attackErrorRate: lerp(0.16, 0.02, level),
        blockReadSkill: lerp(0.28, 0.9, level),
        blockReactionDelay: lerp(0.4, 0.1, level),
        blockJumpTimingSkill: lerp(0.32, 0.9, level),
        servePowerRange: [lerp(0.5, 0.86, level), lerp(0.68, 1.0, level)],
        serveAimSkill: lerp(0.3, 0.9, level),
        serveWaitDelay: lerp(1.05, 0.7, level),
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
        const mult = 1 + Math.min(1.5, (survivalStreakAfter - 1) * 0.2);
        earnedBase = Math.round(160 * mult);
        techBonus =
          (pStats.rolling || 0) * 18 +
          (pStats.scissors || 0) * 14 +
          (pStats.block || 0) * 22 +
          (pStats.ace || 0) * 20;
      } else {
        this.saveData.records.losses += 1;
        survivalStreakAfter = this.currentSurvivalStreak;
        this.currentSurvivalStreak = 0;
        earnedBase = 40;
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

    const totalExp = earnedBase + techBonus + firstClearBonus + straightBonus;
    const totalConceded = (snapshot.setHistory || []).reduce(
  (sum, s) => sum + (s.opponent || 0),
      0
    );
    const newlyUnlockedTitles = this._evaluateTitles({ stage, isWin, totalConceded });

    this.saveData.exp += totalExp;
    this._persistSave();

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

            <button type="button" class="st-nav-item" data-action="go-survival">
              <span class="st-nav-index">03</span>
              <span class="st-nav-body">
                <span class="st-nav-label">SURVIVAL MODE</span>
                <span class="st-nav-sub">エンドレス連勝チャレンジ・EXP倍率UP</span>
              </span>
              <span class="st-nav-right">
                <span class="st-nav-stat">BEST ${this.saveData.bestSurvivalStreak || 0}</span>
                ${svgArrowRight(16)}
              </span>
            </button>

            <button type="button" class="st-nav-item is-locked" data-action="go-online">
              <span class="st-nav-index">04</span>
              <span class="st-nav-body">
                <span class="st-nav-label">ONLINE MATCH</span>
                <span class="st-nav-sub">リアルタイム通信対戦</span>
              </span>
              <span class="st-nav-right">
                <span class="st-nav-lock">${svgLock(14)}</span>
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
              <button type="button" class="st-link-danger" data-action="reset-save">
                RESET SAVE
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
          <div class="st-ticker-right">AUTO-SAVE ENABLED</div>
        </footer>
      </div>
    `;

    this.overlayEl.querySelector('[data-action="go-tour"]').onclick = () => this.showScreen('tour');
    this.overlayEl.querySelector('[data-action="go-team"]').onclick = () => this.showScreen('team');
    this.overlayEl.querySelector('[data-action="go-online"]').onclick = () => {
      this.showToast('To Be Continued...', '#E8B931');
    };
    this.overlayEl.querySelector('[data-action="show-controls"]').onclick = () => {
      this._showControlsModal();
    };
    this.overlayEl.querySelector('[data-action="reset-save"]').onclick = () => {
      this._showConfirmModal(
        'RESET SAVE DATA',
        '解放済みステージ・選手・所持EXP・能力強化をすべて初期状態に戻します。',
        '完全に初期化',
        () => this.resetSaveData()
      );
    };
    this.overlayEl.querySelector('[data-action="go-survival"]').onclick = () => {
      this._startSurvivalMatch(true);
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
        <header class="st-header">
          <div class="st-header-left">
            <button type="button" class="st-back-btn" data-action="back">
              ${svgArrowLeft(14)}<span>TITLE</span>
            </button>
            <div class="st-header-title">
              <span class="st-header-kicker">CHAMPIONSHIP CIRCUIT</span>
              <h2>WORLD TOUR <em>${this.saveData.clearedStageIds.length}/${this.getVisibleStages().length}</em></h2>
            </div>
          </div>
          <div class="st-header-right">
            <div class="st-exp-chip">
              <span>EXP</span><strong>${this.saveData.exp.toLocaleString()}</strong>
            </div>
            <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="go-team">
              REGU &amp; TRAINING
            </button>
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
        const unlocked = this.saveData.unlockedCharacterIds.includes(c.id);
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
        <header class="st-header">
          <div class="st-header-left">
            <button type="button" class="st-back-btn" data-action="back">
              ${svgArrowLeft(14)}<span>TITLE</span>
            </button>
            <div class="st-header-title">
              <span class="st-header-kicker">SQUAD MANAGEMENT &amp; LEVELING</span>
              <h2>REGU &amp; TRAINING</h2>
            </div>
          </div>
          <div class="st-header-right">
            <div class="st-exp-chip ${hasPending ? 'is-spending' : ''}">
              <span>EXP</span>
              <strong>${this.saveData.exp.toLocaleString()}</strong>
              ${hasPending ? `<em class="st-exp-delta">→ ${remainingExp.toLocaleString()}</em>` : ''}
            </div>
            <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="open-title">
              TITLE
            </button>
            <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="open-uniform">
              UNIFORM
            </button>
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="go-tour">
              WORLD TOUR ${svgArrowRight(13)}
            </button>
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
      unlockCards.push(`
        <div class="st-unlock-row ${isWin ? 'is-stage' : 'is-champ'}">
          <span class="st-unlock-icon">${svgCrown(13)}</span>
          <span>
            ${
              isWin
                ? `SURVIVAL STREAK // <strong>${survivalStreakAfter} 連勝中！${isNewBestStreak ? ' (NEW RECORD!)' : ''}</strong>`
                : `SURVIVAL FINISHED // <strong>最終記録 ${survivalStreakAfter} 連勝 (BEST: ${this.saveData.bestSurvivalStreak || 0})</strong>`
            }
          </span>
        </div>
      `);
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
                ? isWin
                  ? `<button type="button" class="st-btn st-btn-volt" data-action="next-survival">
                      次の相手へ (${survivalStreakAfter + 1}戦目) ${svgArrowRight(14)}
                    </button>`
                  : `<button type="button" class="st-btn st-btn-gold" data-action="retry-survival">
                      最初から再挑戦
                    </button>`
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

      @media (max-height: 430px) {
        .st-title-stage { padding-top: 8px; padding-bottom: 34px; }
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
      }
    `;
    document.head.appendChild(style);
  }
}
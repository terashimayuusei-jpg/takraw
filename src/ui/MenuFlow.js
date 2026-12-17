/**
 * スマホ横画面（16:9）最適化 スポーツメニューUI・編成＆EXP育成・localStorage永続セーブ管理
 *
 * 画面構成:
 *  - title  : タイトル画面（WORLD TOUR / TEAM & TRAINING / ONLINE MATCH[Step 12] / セーブ初期化）
 *  - tour   : ワールドツアー選択画面（6カ国カード、ロック状態、特徴タグ、戦術ヒント）
 *  - team   : チーム編成＆レベリング画面（3ロール入替、EXP消費ステータス強化＋リアルタイムプレビュー）
 *  - result : 試合リザルト画面（勝敗・スタッツ・EXP獲得・ステージ/選手解放・再戦/次へ/メニューへ）
 */

const SAVE_STORAGE_KEY = 'sepak_takraw_3d_save_v1';
const STAT_KEYS = ['POW', 'JMP', 'SPD', 'TEC', 'SRV'];
const ROLES = ['tekong', 'feeder', 'killer'];
const MAX_STAT_VALUE = 99;
const INITIAL_BONUS_EXP = 150;

const ROLE_META = Object.freeze({
  tekong: { label: 'TEKONG', ja: 'サーバー / 後衛', color: '#38bdf8' },
  feeder: { label: 'FEEDER', ja: 'トサー / 司令塔', color: '#fbbf24' },
  killer: { label: 'KILLER', ja: 'アタッカー / ブロック', color: '#f43f5e' },
});

const STAT_META = Object.freeze({
  POW: { label: 'POW', desc: '球速・ブロック突破', color: '#f43f5e' },
  JMP: { label: 'JMP', desc: '最高打点・ブロック高', color: '#a855f7' },
  SPD: { label: 'SPD', desc: '移動・ブロック寄せ', color: '#38bdf8' },
  TEC: { label: 'TEC', desc: 'トス精度・レシーブ', color: '#10b981' },
  SRV: { label: 'SRV', desc: 'サーブ球速・変化量', color: '#f59e0b' },
});

const STAGE_BASE_EXP = Object.freeze([180, 280, 380, 500, 640, 850]);

export class MenuFlow {
  /**
   * @param {Object} options
   * @param {Array<Object>} options.characters - characters.json の characters 配列
   * @param {Array<Object>} options.stages - stages.json の stages 配列
   * @param {(payload: { stage: Object, lineupCharacters: Object }) => void} options.onStartMatch
   * @param {(lineupCharacters: Object) => void} [options.onLineupChanged]
   * @param {() => void} [options.onReturnToMenu]
   * @param {(screen: string | null) => void} [options.onScreenChanged]
   */
  constructor({
    characters = [],
    stages = [],
    onStartMatch,
    onLineupChanged = null,
    onReturnToMenu = null,
    onScreenChanged = null,
  }) {
    this.characters = characters;
    this.stages = stages;
    this.charMap = new Map(characters.map((c) => [c.id, c]));
    this.stageMap = new Map(stages.map((s) => [s.id, s]));

    this.onStartMatch = onStartMatch;
    this.onLineupChanged = onLineupChanged;
    this.onReturnToMenu = onReturnToMenu;
    this.onScreenChanged = onScreenChanged;

    this.saveData = this._loadSave();
    this.currentScreen = 'title'; // 'title' | 'tour' | 'team' | 'result' | null (試合中)
    this.selectedStageIndex = Math.min(
      this.saveData.highestUnlockedStageIndex,
      Math.max(0, this.stages.length - 1)
    );
    this.selectedRole = 'killer';
    this.pendingDeltas = this._emptyStatBlock();
    this.lastResultData = null;
    this._toastTimer = null;

    this._injectStyles();
    this._mountDOM();
    this.showScreen('title');
  }

  /* ========================================================================
   * セーブデータ（localStorage 自動保存・読込・初期化）
   * ======================================================================== */

  _emptyStatBlock() {
    return { POW: 0, JMP: 0, SPD: 0, TEC: 0, SRV: 0 };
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
      version: 1,
      exp: INITIAL_BONUS_EXP,
      highestUnlockedStageIndex: 0,
      clearedStageIds: [],
      unlockedCharacterIds: defaultUnlocked,
      lineup: {
        tekong: pickDefault('tekong'),
        feeder: pickDefault('feeder'),
        killer: pickDefault('killer'),
      },
      statUpgrades: {}, // { [charId]: { POW, JMP, SPD, TEC, SRV } }
      records: { wins: 0, losses: 0 },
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
            TEC: Math.max(0, Number(ups.TEC) || 0),
            SRV: Math.max(0, Number(ups.SRV) || 0),
          };
        }
      }

      return {
        version: 1,
        exp: Math.max(0, Math.floor(Number(parsed.exp) || 0)),
        highestUnlockedStageIndex,
        clearedStageIds,
        unlockedCharacterIds: validUnlocked,
        lineup,
        statUpgrades,
        records: {
          wins: Math.max(0, Number(parsed.records?.wins) || 0),
          losses: Math.max(0, Number(parsed.records?.losses) || 0),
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
      // プライベートブラウズ等でストレージ書込不可の場合は無視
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
    this.showToast('セーブデータを初期化しました', '#f87171');
  }

  /* ========================================================================
   * ステータス計算・EXPコスト計算・編成取得API
   * ======================================================================== */

  getUpgradeCostForSinglePoint(currentStatValue) {
    if (currentStatValue >= MAX_STAT_VALUE) return Infinity;
    return Math.round(30 + Math.max(0, currentStatValue - 50) * 2.6);
  }

  getCharacterEffectiveStats(charId, extraDeltas = null) {
    const baseChar = this.charMap.get(charId);
    if (!baseChar) return { POW: 65, JMP: 65, SPD: 65, TEC: 65, SRV: 65 };
    const saved = this.saveData.statUpgrades[charId] || this._emptyStatBlock();
    const out = {};
    for (const k of STAT_KEYS) {
      const add = (saved[k] || 0) + (extraDeltas ? extraDeltas[k] || 0 : 0);
      out[k] = Math.min(MAX_STAT_VALUE, (baseChar.stats[k] || 60) + add);
    }
    return out;
  }

  /**
   * 現在のプレビュー強化（pendingDeltas）に必要な合計EXPを算出
   */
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

  /**
   * 現在の3ポジション編成（強化後ステータス込み）を返す
   */
  getActiveLineupCharacters() {
    const result = {};
    for (const role of ROLES) {
      const id = this.saveData.lineup[role];
      const base = this.charMap.get(id);
      if (base) {
        result[role] = {
          ...base,
          stats: this.getCharacterEffectiveStats(id),
        };
      }
    }
    return result;
  }

  getStageByIndex(index) {
    return this.stages[index] || this.stages[0] || null;
  }

  /* ========================================================================
   * 試合結果記録（EXP付与・次ステージ解放・選手解放・リザルト表示）
   * ======================================================================== */

  /**
   * 試合終了時に main.js から呼び出し、報酬処理・永続保存・リザルト画面表示を一括実行
   * @param {{ stage: Object, snapshot: Object }} params
   */
  recordAndShowMatchResult({ stage, snapshot }) {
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
      tap: 0,
      block: 0,
      ace: 0,
    };

    const wasCleared = this.saveData.clearedStageIds.includes(stage.id);
    let earnedBase = 0;
    let techBonus = 0;
    let firstClearBonus = 0;
    let straightBonus = 0;
    let newlyUnlockedStage = null;
    let newlyUnlockedChar = null;

    if (isWin) {
      this.saveData.records.wins += 1;
      earnedBase = baseExp;
      techBonus =
        pStats.rolling * 18 +
        pStats.scissors * 12 +
        pStats.tap * 10 +
        pStats.block * 22 +
        pStats.ace * 20;

      if (snapshot.sets?.opponent === 0) {
        straightBonus = 60;
      }

      if (!wasCleared) {
        this.saveData.clearedStageIds.push(stage.id);
        firstClearBonus = 100 * (stage.difficulty || 1);
      }

      // 次ステージ解放
      if (
        stageIdx + 1 < this.stages.length &&
        this.saveData.highestUnlockedStageIndex < stageIdx + 1
      ) {
        this.saveData.highestUnlockedStageIndex = stageIdx + 1;
        newlyUnlockedStage = this.stages[stageIdx + 1];
      }

      // 対応選手解放
      if (
        stage.unlockCharacterId &&
        this.charMap.has(stage.unlockCharacterId) &&
        !this.saveData.unlockedCharacterIds.includes(stage.unlockCharacterId)
      ) {
        this.saveData.unlockedCharacterIds.push(stage.unlockCharacterId);
        newlyUnlockedChar = this.charMap.get(stage.unlockCharacterId);
      }
    } else {
      this.saveData.records.losses += 1;
      earnedBase = Math.round(baseExp * 0.35);
      techBonus = pStats.points * 3;
    }

    const totalExp = earnedBase + techBonus + firstClearBonus + straightBonus;
    this.saveData.exp += totalExp;
    this._persistSave();

    const nextStage =
      stageIdx + 1 < this.stages.length &&
      stageIdx + 1 <= this.saveData.highestUnlockedStageIndex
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
      newlyUnlockedChar,
      isAllCleared:
        isWin && stageIdx === this.stages.length - 1,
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
      this.inMatchMenuBtn.classList.remove('is-hidden');
    } else {
      this.overlayEl.classList.remove('is-hidden');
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
   * DOM構築・スタイル定義
   * ======================================================================== */

  _mountDOM() {
    // 1. フルスクリーンメニューオーバーレイ（#app の外、document.body 直下）
    this.overlayEl = document.createElement('div');
    this.overlayEl.id = 'st-menu-overlay';
    document.body.appendChild(this.overlayEl);

    // 2. 試合中のコンパクト「MENU」ボタン
    this.inMatchMenuBtn = document.createElement('button');
    this.inMatchMenuBtn.id = 'st-inmatch-menu-btn';
    this.inMatchMenuBtn.type = 'button';
    this.inMatchMenuBtn.className = 'is-hidden';
    this.inMatchMenuBtn.textContent = 'MENU';
    this.inMatchMenuBtn.addEventListener('click', () => {
      this._showConfirmModal(
        '試合を中断してメニューへ戻りますか？',
        '現在の試合経過は破棄されます。',
        'メニューへ戻る',
        () => {
          if (this.onReturnToMenu) this.onReturnToMenu();
          this.showScreen('title');
        }
      );
    });
    document.body.appendChild(this.inMatchMenuBtn);

    // 3. 確認モーダル＆トースト通知コンテナ
    this.modalEl = document.createElement('div');
    this.modalEl.id = 'st-modal-backdrop';
    this.modalEl.className = 'is-hidden';
    document.body.appendChild(this.modalEl);

    this.toastEl = document.createElement('div');
    this.toastEl.id = 'st-menu-toast';
    document.body.appendChild(this.toastEl);
  }

  showToast(message, accentColor = '#38bdf8') {
    this.toastEl.textContent = message;
    this.toastEl.style.borderColor = accentColor;
    this.toastEl.classList.add('is-visible');
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
    }, 2200);
  }

  _showConfirmModal(title, desc, confirmLabel, onConfirm) {
    this.modalEl.innerHTML = `
      <div class="st-modal-card">
        <div class="st-modal-title">${title}</div>
        <div class="st-modal-desc">${desc}</div>
        <div class="st-modal-actions">
          <button type="button" class="st-btn st-btn-ghost" data-action="cancel">キャンセル</button>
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

  /* ========================================================================
   * 各画面レンダリング
   * ======================================================================== */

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

  /* ---------- 1. タイトル画面 ---------- */
  _renderTitleScreen() {
    const cleared = this.saveData.clearedStageIds.length;
    const totalStages = this.stages.length;
    const lineup = this.getActiveLineupCharacters();

    const lineupChips = ROLES.map((role) => {
      const c = lineup[role];
      const meta = ROLE_META[role];
      return `
        <div class="st-mini-chip">
          <span class="st-mini-role" style="color:${meta.color}">${meta.label}</span>
          <span class="st-mini-name">${c ? c.name : '-'}</span>
        </div>
      `;
    }).join('');

    this.overlayEl.innerHTML = `
      <div class="st-shell st-title-shell">
        <header class="st-topbar">
          <div class="st-brand-pill">
            <span class="st-dot"></span>
            <span>WORLD REGU CHAMPIONSHIP</span>
          </div>
          <div class="st-topbar-right">
            <div class="st-exp-pill">
              <span class="st-exp-label">EXP</span>
              <span class="st-exp-val">${this.saveData.exp.toLocaleString()}</span>
            </div>
            <div class="st-stat-pill">CLEAR ${cleared}/${totalStages}</div>
            <button type="button" class="st-btn st-btn-xs st-btn-ghost" data-action="reset-save">
              データ初期化
            </button>
          </div>
        </header>

        <main class="st-title-grid">
          <section class="st-hero-col">
            <div class="st-hero-kicker">3 vs 3 ACROBATIC FOOT VOLLEY</div>
            <h1 class="st-hero-title">SEPAK<br>TAKRAW <span>3D</span></h1>
            <p class="st-hero-sub">
              ホースサーブ・スワイプトス・ローリングスパイクを繋ぎ、<br>
              東南アジアの強豪6カ国を制覇せよ。
            </p>
            <div class="st-lineup-strip">
              <div class="st-strip-label">ACTIVE REGU</div>
              <div class="st-strip-chips">${lineupChips}</div>
            </div>
          </section>

          <section class="st-menu-col">
            <button type="button" class="st-mode-card st-mode-primary" data-action="go-tour">
              <div class="st-mode-badge">STAGE ${Math.min(this.saveData.highestUnlockedStageIndex + 1, totalStages)} / ${totalStages}</div>
              <div class="st-mode-title">WORLD TOUR</div>
              <div class="st-mode-desc">ローカル大会〜絶対王者タイまで6カ国を制覇</div>
              <span class="st-mode-arrow">▶</span>
            </button>

            <button type="button" class="st-mode-card st-mode-secondary" data-action="go-team">
              <div class="st-mode-badge">UNLOCKED ${this.saveData.unlockedCharacterIds.length}/${this.characters.length}</div>
              <div class="st-mode-title">TEAM & TRAINING</div>
              <div class="st-mode-desc">3ポジション選手入替・EXP消費で能力強化</div>
              <span class="st-mode-arrow">▶</span>
            </button>

            <button type="button" class="st-mode-card st-mode-locked" data-action="go-online">
              <div class="st-mode-badge st-badge-lock">STEP 12 COMING SOON</div>
              <div class="st-mode-title">ONLINE MATCH</div>
              <div class="st-mode-desc">全国のプレイヤーと3vs3リアルタイム通信対戦</div>
              <span class="st-mode-arrow">🔒</span>
            </button>
          </section>
        </main>
      </div>
    `;

    this.overlayEl.querySelector('[data-action="go-tour"]').onclick = () => {
      this.showScreen('tour');
    };
    this.overlayEl.querySelector('[data-action="go-team"]').onclick = () => {
      this.showScreen('team');
    };
    this.overlayEl.querySelector('[data-action="go-online"]').onclick = () => {
      this.showToast('オンライン対戦は Step 12 で解放されます！', '#fbbf24');
    };
    this.overlayEl.querySelector('[data-action="reset-save"]').onclick = () => {
      this._showConfirmModal(
        'セーブデータを初期化しますか？',
        '解放済みステージ・選手・所持EXP・ステータス強化がすべて初期状態に戻ります。',
        '完全に初期化する',
        () => this.resetSaveData()
      );
    };
  }

  /* ---------- 2. ワールドツアー選択画面（6カ国カード） ---------- */
  _renderTourScreen() {
    const selectedStage = this.getStageByIndex(this.selectedStageIndex);
    const isSelectedUnlocked = this.selectedStageIndex <= this.saveData.highestUnlockedStageIndex;
    const isSelectedCleared = selectedStage && this.saveData.clearedStageIds.includes(selectedStage.id);
    const baseExp = STAGE_BASE_EXP[this.selectedStageIndex] ?? 200;
    const unlockChar = selectedStage?.unlockCharacterId
      ? this.charMap.get(selectedStage.unlockCharacterId)
      : null;

    const cardsHtml = this.stages
      .map((stage, idx) => {
        const unlocked = idx <= this.saveData.highestUnlockedStageIndex;
        const cleared = this.saveData.clearedStageIds.includes(stage.id);
        const active = idx === this.selectedStageIndex;
        const stars = '★'.repeat(stage.difficulty) + '☆'.repeat(Math.max(0, 6 - stage.difficulty));
        const jersey = stage.uniform?.jerseyColor || '#334155';
        const trim = stage.uniform?.jerseyTrimColor || '#f8fafc';

        return `
          <button
            type="button"
            class="st-stage-card ${active ? 'is-selected' : ''} ${unlocked ? '' : 'is-locked'}"
            data-stage-index="${idx}"
            style="--accent:${jersey}; --trim:${trim};"
          >
            <div class="st-stage-head">
              <span class="st-stage-num">ST.${stage.stageNumber}</span>
              <span class="st-stage-code">${stage.countryCode}</span>
              ${
                cleared
                  ? '<span class="st-stage-cleared">CLEAR</span>'
                  : unlocked
                  ? '<span class="st-stage-open">OPEN</span>'
                  : '<span class="st-stage-lock">🔒</span>'
              }
            </div>
            <div class="st-stage-name">${stage.nameJa}</div>
            <div class="st-stage-tag">${stage.styleTag}</div>
            <div class="st-stage-stars">${stars}</div>
          </button>
        `;
      })
      .join('');

    const oppRosterHtml = selectedStage
      ? ROLES.map((role) => {
          const member = selectedStage.roster?.[role];
          if (!member) return '';
          const topStat = STAT_KEYS.reduce((best, k) =>
            (member.stats[k] || 0) > (member.stats[best] || 0) ? k : best
          , 'POW');
          return `
            <div class="st-opp-row">
              <span class="st-opp-role" style="color:${ROLE_META[role].color}">${ROLE_META[role].label}</span>
              <span class="st-opp-name">${member.name}</span>
              <span class="st-opp-best">${topStat} <strong>${member.stats[topStat]}</strong></span>
            </div>
          `;
        }).join('')
      : '';

    this.overlayEl.innerHTML = `
      <div class="st-shell st-tour-shell">
        <header class="st-topbar">
          <div class="st-topbar-left">
            <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="back">◀ TITLE</button>
            <h2 class="st-screen-title">WORLD TOUR <span>6 STAGES</span></h2>
          </div>
          <div class="st-topbar-right">
            <div class="st-exp-pill">
              <span class="st-exp-label">EXP</span>
              <span class="st-exp-val">${this.saveData.exp.toLocaleString()}</span>
            </div>
            <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="go-team">
              編成＆育成
            </button>
          </div>
        </header>

        <main class="st-tour-body">
          <section class="st-stage-grid">${cardsHtml}</section>

          <aside class="st-stage-detail">
            ${
              selectedStage
                ? `
              <div class="st-detail-banner" style="border-left-color:${selectedStage.uniform?.jerseyColor || '#38bdf8'}">
                <div class="st-detail-kicker">STAGE ${selectedStage.stageNumber} · ${selectedStage.teamName}</div>
                <div class="st-detail-name">${selectedStage.nameJa}</div>
                <div class="st-detail-style">${selectedStage.styleTag}</div>
              </div>

              <p class="st-detail-desc">${selectedStage.description}</p>
              <div class="st-detail-hint"><strong>攻略ヒント:</strong> ${selectedStage.tacticalHint}</div>

              <div class="st-opp-list">${oppRosterHtml}</div>

              <div class="st-reward-row">
                <span>勝利報酬: <strong>+${baseExp} EXP</strong>${!isSelectedCleared ? ' + 初回ボーナス' : ''}</span>
                ${
                  unlockChar
                    ? `<span class="st-unlock-pill">撃破解放: ${unlockChar.name} (${ROLE_META[unlockChar.role].label})</span>`
                    : ''
                }
              </div>

              <div class="st-detail-cta">
                ${
                  isSelectedUnlocked
                    ? `<button type="button" class="st-btn st-btn-primary st-btn-lg" data-action="start-match">
                        MATCH START ▶
                      </button>`
                    : `<button type="button" class="st-btn st-btn-disabled st-btn-lg" disabled>
                        🔒 STAGE ${selectedStage.stageNumber - 1} クリアで解放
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

    this.overlayEl.querySelectorAll('.st-stage-card').forEach((btn) => {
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

  /* ---------- 3. チーム編成＆EXPレベリング画面 ---------- */
  _renderTeamScreen() {
    const activeRole = this.selectedRole;
    const selectedCharId = this.saveData.lineup[activeRole];
    const selectedChar = this.charMap.get(selectedCharId);
    const currentStats = this.getCharacterEffectiveStats(selectedCharId);
    const previewStats = this.getCharacterEffectiveStats(selectedCharId, this.pendingDeltas);
    const pendingCost = this.getPendingUpgradeCost(selectedCharId);
    const remainingExp = this.saveData.exp - pendingCost;
    const hasPending = STAT_KEYS.some((k) => this.pendingDeltas[k] > 0);

    // 3ポジションタブ（現在メンバー表示）
    const roleTabsHtml = ROLES.map((role) => {
      const cid = this.saveData.lineup[role];
      const ch = this.charMap.get(cid);
      const eff = this.getCharacterEffectiveStats(cid);
      const ovr = Math.round(
        (eff.POW + eff.JMP + eff.SPD + eff.TEC + eff.SRV) / 5
      );
      const isSelected = role === activeRole;
      const meta = ROLE_META[role];
      return `
        <button
          type="button"
          class="st-role-slot ${isSelected ? 'is-selected' : ''}"
          data-role="${role}"
          style="--role-color:${meta.color}"
        >
          <div class="st-slot-top">
            <span class="st-slot-role">${meta.label}</span>
            <span class="st-slot-ovr">OVR ${ovr}</span>
          </div>
          <div class="st-slot-name">${ch ? ch.name : '-'}</div>
          <div class="st-slot-arch">${ch ? ch.archetype : ''}</div>
        </button>
      `;
    }).join('');

    // 選択中ロールの候補選手リスト
    const roleCandidates = this.characters.filter((c) => c.role === activeRole);
    const candidateListHtml = roleCandidates
      .map((c) => {
        const unlocked = this.saveData.unlockedCharacterIds.includes(c.id);
        const equipped = c.id === selectedCharId;
        const unlockStage = c.unlockStageId ? this.stageMap.get(c.unlockStageId) : null;
        return `
          <button
            type="button"
            class="st-cand-item ${equipped ? 'is-equipped' : ''} ${unlocked ? '' : 'is-locked'}"
            data-char-id="${c.id}"
            ${unlocked ? '' : 'disabled'}
          >
            <div class="st-cand-swatch" style="background:${c.appearance?.jerseyColor || '#1d4ed8'}; border-color:${c.appearance?.jerseyTrimColor || '#fff'}"></div>
            <div class="st-cand-info">
              <div class="st-cand-name">
                ${c.name} <small>${c.nameJa}</small>
                ${equipped ? '<span class="st-tag-equipped">IN</span>' : ''}
              </div>
              <div class="st-cand-sub">
                ${
                  unlocked
                    ? c.title
                    : `🔒 ${unlockStage ? unlockStage.nameJa : 'ツアー進行'} 撃破で解放`
                }
              </div>
            </div>
          </button>
        `;
      })
      .join('');

    // 5ステータス強化＋プレビューバー
    const statRowsHtml = STAT_KEYS.map((key) => {
      const meta = STAT_META[key];
      const cur = currentStats[key];
      const delta = this.pendingDeltas[key] || 0;
      const next = previewStats[key];
      const nextStepCost = this.getUpgradeCostForSinglePoint(next);
      const canAdd = next < MAX_STAT_VALUE && remainingExp >= nextStepCost;
      const canSub = delta > 0;

      return `
        <div class="st-stat-row">
          <div class="st-stat-meta">
            <span class="st-stat-key" style="color:${meta.color}">${meta.label}</span>
            <span class="st-stat-desc">${meta.desc}</span>
          </div>
          <div class="st-stat-bar-wrap">
            <div class="st-stat-bar-bg">
              <div class="st-stat-bar-cur" style="width:${cur}%; background:${meta.color}"></div>
              ${
                delta > 0
                  ? `<div class="st-stat-bar-preview" style="left:${cur}%; width:${next - cur}%"></div>`
                  : ''
              }
            </div>
          </div>
          <div class="st-stat-nums">
            <span class="st-stat-cur">${cur}</span>
            ${
              delta > 0
                ? `<span class="st-stat-arrow">→</span><span class="st-stat-next">${next}</span>`
                : ''
            }
          </div>
          <div class="st-stat-ctrl">
            <button type="button" class="st-step-btn" data-stat-sub="${key}" ${canSub ? '' : 'disabled'}>−</button>
            <button type="button" class="st-step-btn st-step-add" data-stat-add="${key}" ${canAdd ? '' : 'disabled'}>
              +${next < MAX_STAT_VALUE ? `<small>${nextStepCost}</small>` : 'MAX'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    this.overlayEl.innerHTML = `
      <div class="st-shell st-team-shell">
        <header class="st-topbar">
          <div class="st-topbar-left">
            <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="back">◀ TITLE</button>
            <h2 class="st-screen-title">TEAM & TRAINING</h2>
          </div>
          <div class="st-topbar-right">
            <div class="st-exp-pill ${hasPending ? 'is-previewing' : ''}">
              <span class="st-exp-label">EXP</span>
              <span class="st-exp-val">${this.saveData.exp.toLocaleString()}</span>
              ${
                hasPending
                  ? `<span class="st-exp-after">→ ${remainingExp.toLocaleString()}</span>`
                  : ''
              }
            </div>
            <button type="button" class="st-btn st-btn-primary st-btn-sm" data-action="go-tour">
              ツアーへ ▶
            </button>
          </div>
        </header>

        <main class="st-team-body">
          <section class="st-team-left">
            <div class="st-role-slots">${roleTabsHtml}</div>
            <div class="st-panel-label">選手入替 (${ROLE_META[activeRole].label} / ${ROLE_META[activeRole].ja})</div>
            <div class="st-cand-list">${candidateListHtml}</div>
          </section>

          <section class="st-team-right">
            ${
              selectedChar
                ? `
              <div class="st-char-header">
                <div>
                  <div class="st-char-kicker">${selectedChar.archetype} · ${ROLE_META[selectedChar.role].label}</div>
                  <div class="st-char-name">${selectedChar.name} <span>${selectedChar.nameJa}</span></div>
                </div>
                <div class="st-char-title">${selectedChar.title}</div>
              </div>
              <p class="st-char-desc">${selectedChar.description}</p>

              <div class="st-stat-list">${statRowsHtml}</div>

              <div class="st-upgrade-footer">
                <div class="st-cost-summary">
                  ${
                    hasPending
                      ? `消費EXP: <strong>-${pendingCost.toLocaleString()}</strong> （残り ${remainingExp.toLocaleString()}）`
                      : '＋ボタンで強化をプレビューできます（自動セーブ対応）'
                  }
                </div>
                <div class="st-upgrade-actions">
                  <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="clear-preview" ${hasPending ? '' : 'disabled'}>
                    取消
                  </button>
                  <button type="button" class="st-btn st-btn-confirm st-btn-sm" data-action="apply-upgrade" ${hasPending ? '' : 'disabled'}>
                    強化を確定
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

    this.overlayEl.querySelectorAll('.st-role-slot').forEach((btn) => {
      btn.onclick = () => {
        this.selectedRole = btn.dataset.role;
        this.pendingDeltas = this._emptyStatBlock();
        this._renderTeamScreen();
      };
    });

    this.overlayEl.querySelectorAll('.st-cand-item:not([disabled])').forEach((btn) => {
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
        this.showToast(`${ROLE_META[activeRole].label} を ${ch?.name} に変更しました`, ROLE_META[activeRole].color);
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
        this.pendingDeltas = this._emptyStatBlock();
        this._persistSave();

        if (this.onLineupChanged) {
          this.onLineupChanged(this.getActiveLineupCharacters());
        }
        this.showToast(`${selectedChar?.name} の強化を保存しました！`, '#10b981');
        this._renderTeamScreen();
      };
    }
  }

  /* ---------- 4. 試合リザルト画面（EXP付与・解放演出・再戦/次へ/メニューへ） ---------- */
  _renderResultScreen() {
    const res = this.lastResultData;
    if (!res) {
      this.showScreen('title');
      return;
    }

    const { isWin, stage, nextStage, snapshot, expBreakdown, newlyUnlockedStage, newlyUnlockedChar, isAllCleared } = res;
    const ps = snapshot.stats?.player || {};
    const setLines = (snapshot.setHistory || [])
      .map((s) => `<span>SET ${s.set}: <strong>${s.player} - ${s.opponent}</strong></span>`)
      .join('');

    const unlockAlerts = [];
    if (newlyUnlockedStage) {
      unlockAlerts.push(
        `<div class="st-unlock-banner">🌏 NEW STAGE UNLOCKED: <strong>STAGE ${newlyUnlockedStage.stageNumber} ${newlyUnlockedStage.nameJa}</strong></div>`
      );
    }
    if (newlyUnlockedChar) {
      unlockAlerts.push(
        `<div class="st-unlock-banner st-unlock-char">⚡ NEW PLAYER UNLOCKED: <strong>${newlyUnlockedChar.name} (${newlyUnlockedChar.nameJa} / ${ROLE_META[newlyUnlockedChar.role].label})</strong></div>`
      );
    }
    if (isAllCleared) {
      unlockAlerts.push(
        `<div class="st-unlock-banner st-unlock-champ">🏆 WORLD TOUR CHAMPION! 全6カ国を制覇しました！</div>`
      );
    }

    this.overlayEl.innerHTML = `
      <div class="st-shell st-result-shell">
        <div class="st-result-card ${isWin ? 'is-win' : 'is-lose'}">
          <div class="st-result-head">
            <div>
              <div class="st-result-stage">STAGE ${stage.stageNumber} · ${stage.nameJa}</div>
              <div class="st-result-verdict">${isWin ? 'VICTORY!' : 'DEFEAT...'}</div>
            </div>
            <div class="st-result-sets">
              <div class="st-sets-big">${snapshot.sets?.player ?? 0} - ${snapshot.sets?.opponent ?? 0}</div>
              <div class="st-sets-history">${setLines}</div>
            </div>
          </div>

          ${unlockAlerts.length > 0 ? `<div class="st-unlock-stack">${unlockAlerts.join('')}</div>` : ''}

          <div class="st-result-grid">
            <div class="st-res-box">
              <div class="st-res-box-title">MATCH STATS</div>
              <div class="st-res-kv"><span>TOTAL POINTS</span><strong>${ps.points ?? 0}</strong></div>
              <div class="st-res-kv"><span>ROLLING SPIKE</span><strong>${ps.rolling ?? 0}</strong></div>
              <div class="st-res-kv"><span>SCISSORS / TAP</span><strong>${ps.scissors ?? 0} / ${ps.tap ?? 0}</strong></div>
              <div class="st-res-kv"><span>BLOCK / ACE</span><strong>${ps.block ?? 0} / ${ps.ace ?? 0}</strong></div>
            </div>

            <div class="st-res-box">
              <div class="st-res-box-title">EXP REWARD</div>
              <div class="st-res-kv"><span>${isWin ? '勝利ベース報酬' : '試合参加EXP'}</span><strong>+${expBreakdown.earnedBase}</strong></div>
              <div class="st-res-kv"><span>テクニックボーナス</span><strong>+${expBreakdown.techBonus}</strong></div>
              ${
                expBreakdown.straightBonus > 0
                  ? `<div class="st-res-kv"><span>ストレート勝利</span><strong>+${expBreakdown.straightBonus}</strong></div>`
                  : ''
              }
              ${
                expBreakdown.firstClearBonus > 0
                  ? `<div class="st-res-kv st-res-gold"><span>初回クリアボーナス</span><strong>+${expBreakdown.firstClearBonus}</strong></div>`
                  : ''
              }
              <div class="st-res-total">
                <span>TOTAL GAINED</span>
                <strong>+${expBreakdown.totalExp.toLocaleString()} EXP</strong>
              </div>
              <div class="st-res-balance">所持EXP: ${expBreakdown.newBalance.toLocaleString()}</div>
            </div>
          </div>

          <div class="st-result-actions">
            <button type="button" class="st-btn st-btn-ghost" data-action="to-menu">メニューへ</button>
            <button type="button" class="st-btn st-btn-outline" data-action="to-team">育成へ</button>
            <button type="button" class="st-btn st-btn-secondary" data-action="rematch">再戦</button>
            ${
              nextStage
                ? `<button type="button" class="st-btn st-btn-primary" data-action="next-stage">
                    次へ (${nextStage.countryCode}) ▶
                  </button>`
                : ''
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
    this.overlayEl.querySelector('[data-action="rematch"]').onclick = () => {
      this.hideForMatch();
      if (this.onStartMatch) {
        this.onStartMatch({
          stage,
          lineupCharacters: this.getActiveLineupCharacters(),
        });
      }
    };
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
  }

  /* ========================================================================
   * 横画面16:9最適化 CSS（スマホ横持ち〜PCまで余白・スクロール崩れなし）
   * ======================================================================== */

  _injectStyles() {
    if (document.getElementById('st-menu-flow-styles')) return;
    const style = document.createElement('style');
    style.id = 'st-menu-flow-styles';
    style.textContent = `
      #st-menu-overlay {
        position: fixed;
        inset: 0;
        z-index: 3000;
        display: flex;
        align-items: stretch;
        justify-content: center;
        background:
          radial-gradient(120% 90% at 15% 15%, rgba(14, 165, 233, 0.24), transparent 55%),
          radial-gradient(90% 80% at 85% 85%, rgba(244, 63, 94, 0.2), transparent 55%),
          linear-gradient(135deg, rgba(6, 11, 22, 0.84), rgba(10, 18, 34, 0.78));
        backdrop-filter: blur(7px);
        -webkit-backdrop-filter: blur(7px);
        color: #f8fafc;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans JP', sans-serif;
        user-select: none;
        -webkit-user-select: none;
        padding: max(8px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right))
          max(8px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left));
        box-sizing: border-box;
        overflow: hidden;
      }
      #st-menu-overlay.is-hidden,
      #st-inmatch-menu-btn.is-hidden,
      #st-modal-backdrop.is-hidden {
        display: none !important;
      }

      .st-shell {
        width: 100%;
        max-width: 1080px;
        height: 100%;
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 0;
      }

      /* Topbar */
      .st-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-shrink: 0;
        padding: 4px 2px;
      }
      .st-topbar-left, .st-topbar-right {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .st-brand-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(56, 189, 248, 0.45);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: #7dd3fc;
      }
      .st-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #38bdf8;
        box-shadow: 0 0 8px #38bdf8;
      }
      .st-screen-title {
        margin: 0;
        font-size: clamp(16px, 2.6vw, 22px);
        font-weight: 900;
        font-style: italic;
        letter-spacing: 0.05em;
      }
      .st-screen-title span {
        font-size: 12px;
        color: #38bdf8;
        font-style: normal;
        margin-left: 6px;
      }
      .st-exp-pill, .st-stat-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(250, 204, 21, 0.45);
        font-size: 12px;
        font-weight: 800;
      }
      .st-exp-label { color: #facc15; letter-spacing: 0.08em; font-size: 10px; }
      .st-exp-after { color: #34d399; font-size: 11px; }
      .st-stat-pill { border-color: rgba(148, 163, 184, 0.35); color: #cbd5e1; }

      /* Buttons */
      .st-btn {
        appearance: none;
        border: none;
        border-radius: 10px;
        font-weight: 800;
        letter-spacing: 0.04em;
        cursor: pointer;
        padding: 9px 16px;
        font-size: 13px;
        color: #f8fafc;
        transition: transform 0.12s ease, filter 0.12s ease, opacity 0.12s ease;
      }
      .st-btn:active:not(:disabled) { transform: scale(0.96); }
      .st-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .st-btn-sm { padding: 6px 12px; font-size: 12px; border-radius: 8px; }
      .st-btn-xs { padding: 4px 9px; font-size: 11px; border-radius: 7px; }
      .st-btn-lg { width: 100%; padding: 11px 16px; font-size: 14px; }
      .st-btn-primary {
        background: linear-gradient(135deg, #0284c7, #2563eb);
        box-shadow: 0 4px 16px rgba(37, 99, 235, 0.45);
      }
      .st-btn-secondary {
        background: linear-gradient(135deg, #f59e0b, #ea580c);
        box-shadow: 0 4px 14px rgba(234, 88, 12, 0.38);
      }
      .st-btn-confirm {
        background: linear-gradient(135deg, #10b981, #059669);
        box-shadow: 0 4px 14px rgba(16, 185, 129, 0.38);
      }
      .st-btn-danger {
        background: linear-gradient(135deg, #ef4444, #b91c1c);
      }
      .st-btn-outline {
        background: rgba(15, 23, 42, 0.65);
        border: 1px solid rgba(56, 189, 248, 0.55);
        color: #bae6fd;
      }
      .st-btn-ghost {
        background: rgba(30, 41, 59, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.3);
        color: #e2e8f0;
      }
      .st-btn-disabled {
        background: rgba(30, 41, 59, 0.75);
        color: #94a3b8;
        border: 1px solid rgba(148, 163, 184, 0.25);
      }

      /* 1. Title Screen */
      .st-title-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 1.05fr 1fr;
        gap: 18px;
        align-items: center;
      }
      .st-hero-col {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 8px 6px;
      }
      .st-hero-kicker {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.2em;
        color: #facc15;
      }
      .st-hero-title {
        margin: 0;
        font-size: clamp(32px, 6.2vw, 60px);
        line-height: 0.94;
        font-weight: 900;
        font-style: italic;
        letter-spacing: -0.02em;
        text-shadow: 0 8px 26px rgba(0, 0, 0, 0.55);
      }
      .st-hero-title span {
        color: #38bdf8;
        text-shadow: 0 0 24px rgba(56, 189, 248, 0.65);
      }
      .st-hero-sub {
        margin: 0;
        font-size: clamp(11px, 1.5vw, 13px);
        line-height: 1.5;
        color: #cbd5e1;
      }
      .st-lineup-strip {
        margin-top: 4px;
        padding: 8px 10px;
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.22);
      }
      .st-strip-label {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: #94a3b8;
        margin-bottom: 5px;
      }
      .st-strip-chips {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
      }
      .st-mini-chip {
        display: flex;
        flex-direction: column;
        background: rgba(30, 41, 59, 0.65);
        padding: 4px 8px;
        border-radius: 7px;
      }
      .st-mini-role { font-size: 9px; font-weight: 900; letter-spacing: 0.08em; }
      .st-mini-name { font-size: 12px; font-weight: 800; color: #f8fafc; }

      .st-menu-col {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .st-mode-card {
        position: relative;
        text-align: left;
        border: 1px solid rgba(148, 163, 184, 0.28);
        border-radius: 14px;
        padding: 13px 40px 13px 16px;
        background: rgba(15, 23, 42, 0.8);
        color: #f8fafc;
        cursor: pointer;
        transition: transform 0.14s ease, border-color 0.14s ease, background 0.14s ease;
      }
      .st-mode-card:hover { transform: translateX(4px); }
      .st-mode-primary {
        background: linear-gradient(125deg, rgba(2, 132, 199, 0.88), rgba(30, 64, 175, 0.86));
        border-color: rgba(125, 211, 252, 0.68);
        box-shadow: 0 8px 24px rgba(2, 132, 199, 0.32);
      }
      .st-mode-secondary {
        background: linear-gradient(125deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.86));
        border-color: rgba(250, 204, 21, 0.45);
      }
      .st-mode-locked {
        opacity: 0.72;
        background: rgba(15, 23, 42, 0.65);
      }
      .st-mode-badge {
        display: inline-block;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.08em;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(0, 0, 0, 0.35);
        color: #fde047;
        margin-bottom: 4px;
      }
      .st-badge-lock { color: #cbd5e1; }
      .st-mode-title {
        font-size: clamp(16px, 2.3vw, 21px);
        font-weight: 900;
        font-style: italic;
        letter-spacing: 0.03em;
      }
      .st-mode-desc {
        font-size: 11px;
        color: #e2e8f0;
        opacity: 0.88;
        margin-top: 2px;
      }
      .st-mode-arrow {
        position: absolute;
        right: 14px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 18px;
        opacity: 0.85;
      }

      /* 2. Tour Screen */
      .st-tour-body {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 1.35fr 1fr;
        gap: 12px;
      }
      .st-stage-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        grid-template-rows: repeat(2, 1fr);
        gap: 8px;
        min-height: 0;
      }
      .st-stage-card {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        text-align: left;
        padding: 9px 10px;
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.86);
        border: 2px solid rgba(148, 163, 184, 0.22);
        border-top: 4px solid var(--accent);
        color: #f8fafc;
        cursor: pointer;
        transition: transform 0.12s ease, border-color 0.12s ease;
      }
      .st-stage-card.is-selected {
        border-color: #38bdf8;
        box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.35), 0 8px 18px rgba(0, 0, 0, 0.45);
        transform: translateY(-2px);
      }
      .st-stage-card.is-locked {
        opacity: 0.52;
        filter: grayscale(0.45);
      }
      .st-stage-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        font-size: 10px;
        font-weight: 800;
      }
      .st-stage-num { color: #94a3b8; }
      .st-stage-code {
        padding: 1px 6px;
        border-radius: 5px;
        background: var(--accent);
        color: #fff;
        text-shadow: 0 1px 2px rgba(0,0,0,0.65);
      }
      .st-stage-cleared { color: #34d399; }
      .st-stage-open { color: #38bdf8; }
      .st-stage-name {
        font-size: clamp(12px, 1.55vw, 15px);
        font-weight: 900;
        margin-top: 4px;
      }
      .st-stage-tag {
        font-size: 10px;
        line-height: 1.3;
        color: #cbd5e1;
        margin-top: 2px;
      }
      .st-stage-stars {
        font-size: 11px;
        color: #facc15;
        letter-spacing: 1px;
        margin-top: 4px;
      }

      .st-stage-detail {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 12px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.88);
        border: 1px solid rgba(148, 163, 184, 0.26);
        overflow-y: auto;
        min-height: 0;
      }
      .st-detail-banner {
        border-left: 4px solid #38bdf8;
        padding-left: 10px;
      }
      .st-detail-kicker { font-size: 10px; font-weight: 800; color: #94a3b8; letter-spacing: 0.08em; }
      .st-detail-name { font-size: 18px; font-weight: 900; }
      .st-detail-style { font-size: 11px; font-weight: 700; color: #fde047; }
      .st-detail-desc { margin: 0; font-size: 11.5px; line-height: 1.45; color: #cbd5e1; }
      .st-detail-hint {
        padding: 6px 9px;
        border-radius: 8px;
        background: rgba(56, 189, 248, 0.12);
        border: 1px solid rgba(56, 189, 248, 0.28);
        font-size: 11px;
        color: #e0f2fe;
      }
      .st-opp-list { display: flex; flex-direction: column; gap: 4px; }
      .st-opp-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 4px 8px;
        border-radius: 7px;
        background: rgba(30, 41, 59, 0.68);
        font-size: 11px;
      }
      .st-opp-role { font-weight: 900; width: 58px; font-size: 10px; }
      .st-opp-name { flex: 1; font-weight: 700; }
      .st-opp-best { color: #cbd5e1; font-size: 11px; }
      .st-opp-best strong { color: #facc15; }
      .st-reward-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
        font-size: 11px;
        color: #cbd5e1;
      }
      .st-reward-row strong { color: #facc15; }
      .st-unlock-pill {
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.2);
        border: 1px solid rgba(16, 185, 129, 0.45);
        color: #6ee7b7;
        font-size: 10px;
        font-weight: 700;
      }
      .st-detail-cta { margin-top: auto; }

      /* 3. Team & Training Screen */
      .st-team-body {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 1fr 1.35fr;
        gap: 12px;
      }
      .st-team-left, .st-team-right {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.88);
        border: 1px solid rgba(148, 163, 184, 0.25);
        min-height: 0;
      }
      .st-role-slots {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        flex-shrink: 0;
      }
      .st-role-slot {
        text-align: left;
        padding: 7px 8px;
        border-radius: 10px;
        background: rgba(30, 41, 59, 0.72);
        border: 2px solid transparent;
        color: #f8fafc;
        cursor: pointer;
      }
      .st-role-slot.is-selected {
        border-color: var(--role-color);
        background: rgba(30, 41, 59, 0.98);
      }
      .st-slot-top { display: flex; justify-content: space-between; font-size: 9px; font-weight: 900; }
      .st-slot-role { color: var(--role-color); }
      .st-slot-ovr { color: #facc15; }
      .st-slot-name { font-size: 13px; font-weight: 900; margin-top: 2px; }
      .st-slot-arch { font-size: 9px; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

      .st-panel-label {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: #94a3b8;
        flex-shrink: 0;
      }
      .st-cand-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-right: 2px;
      }
      .st-cand-item {
        display: flex;
        align-items: center;
        gap: 10px;
        text-align: left;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(30, 41, 59, 0.65);
        border: 1px solid rgba(148, 163, 184, 0.2);
        color: #f8fafc;
        cursor: pointer;
      }
      .st-cand-item.is-equipped {
        border-color: #38bdf8;
        background: rgba(14, 165, 233, 0.16);
      }
      .st-cand-item.is-locked { opacity: 0.5; cursor: not-allowed; }
      .st-cand-swatch {
        width: 24px;
        height: 24px;
        border-radius: 7px;
        border: 2px solid #fff;
        flex-shrink: 0;
      }
      .st-cand-name { font-size: 13px; font-weight: 800; }
      .st-cand-name small { font-size: 10px; color: #cbd5e1; margin-left: 4px; }
      .st-tag-equipped {
        display: inline-block;
        margin-left: 6px;
        padding: 1px 6px;
        border-radius: 999px;
        background: #38bdf8;
        color: #0f172a;
        font-size: 9px;
        font-weight: 900;
      }
      .st-cand-sub { font-size: 10.5px; color: #94a3b8; margin-top: 2px; }

      .st-char-header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 8px;
      }
      .st-char-kicker { font-size: 10px; font-weight: 800; color: #38bdf8; letter-spacing: 0.1em; }
      .st-char-name { font-size: 20px; font-weight: 900; }
      .st-char-name span { font-size: 12px; color: #cbd5e1; margin-left: 6px; }
      .st-char-title { font-size: 11px; font-weight: 700; color: #fde047; }
      .st-char-desc { margin: 0; font-size: 11px; line-height: 1.4; color: #cbd5e1; }

      .st-stat-list {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-evenly;
        gap: 6px;
      }
      .st-stat-row {
        display: grid;
        grid-template-columns: 110px 1fr 68px 86px;
        align-items: center;
        gap: 8px;
      }
      .st-stat-meta { display: flex; flex-direction: column; }
      .st-stat-key { font-size: 12px; font-weight: 900; }
      .st-stat-desc { font-size: 9.5px; color: #94a3b8; }
      .st-stat-bar-bg {
        position: relative;
        height: 10px;
        border-radius: 999px;
        background: rgba(30, 41, 59, 0.95);
        overflow: hidden;
      }
      .st-stat-bar-cur {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        border-radius: 999px;
      }
      .st-stat-bar-preview {
        position: absolute;
        top: 0;
        bottom: 0;
        background: #34d399;
        box-shadow: 0 0 8px #34d399;
      }
      .st-stat-nums {
        text-align: right;
        font-size: 13px;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
      }
      .st-stat-arrow { color: #94a3b8; margin: 0 2px; font-size: 10px; }
      .st-stat-next { color: #34d399; }
      .st-stat-ctrl {
        display: flex;
        gap: 4px;
        justify-content: flex-end;
      }
      .st-step-btn {
        border: 1px solid rgba(148, 163, 184, 0.35);
        background: rgba(30, 41, 59, 0.9);
        color: #f8fafc;
        border-radius: 7px;
        padding: 4px 8px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        min-width: 28px;
      }
      .st-step-add {
        background: rgba(16, 185, 129, 0.22);
        border-color: rgba(16, 185, 129, 0.55);
        color: #6ee7b7;
        min-width: 50px;
      }
      .st-step-add small { font-size: 9.5px; opacity: 0.9; margin-left: 2px; }
      .st-step-btn:disabled { opacity: 0.32; cursor: not-allowed; }

      .st-upgrade-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 6px;
        border-top: 1px solid rgba(148, 163, 184, 0.2);
      }
      .st-cost-summary { font-size: 11px; color: #cbd5e1; }
      .st-cost-summary strong { color: #facc15; }
      .st-upgrade-actions { display: flex; gap: 6px; }

      /* 4. Result Screen */
      .st-result-shell {
        align-items: center;
        justify-content: center;
      }
      .st-result-card {
        width: 100%;
        max-width: 740px;
        max-height: 100%;
        overflow-y: auto;
        padding: 16px 20px;
        border-radius: 18px;
        background: rgba(15, 23, 42, 0.94);
        border: 2px solid rgba(56, 189, 248, 0.55);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .st-result-card.is-lose { border-color: rgba(248, 113, 113, 0.55); }
      .st-result-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .st-result-stage { font-size: 11px; font-weight: 800; color: #94a3b8; letter-spacing: 0.1em; }
      .st-result-verdict {
        font-size: clamp(26px, 4.5vw, 40px);
        font-weight: 900;
        font-style: italic;
        color: #38bdf8;
        line-height: 1.05;
      }
      .st-result-card.is-lose .st-result-verdict { color: #f87171; }
      .st-result-sets { text-align: right; }
      .st-sets-big { font-size: 28px; font-weight: 900; letter-spacing: 0.06em; }
      .st-sets-history { display: flex; gap: 10px; font-size: 11px; color: #cbd5e1; justify-content: flex-end; }
      .st-unlock-stack { display: flex; flex-direction: column; gap: 5px; }
      .st-unlock-banner {
        padding: 6px 12px;
        border-radius: 9px;
        background: rgba(16, 185, 129, 0.18);
        border: 1px solid rgba(16, 185, 129, 0.55);
        font-size: 12px;
        color: #a7f3d0;
      }
      .st-unlock-char {
        background: rgba(56, 189, 248, 0.18);
        border-color: rgba(56, 189, 248, 0.55);
        color: #bae6fd;
      }
      .st-unlock-champ {
        background: rgba(250, 204, 21, 0.22);
        border-color: rgba(250, 204, 21, 0.65);
        color: #fef08a;
      }
      .st-result-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .st-res-box {
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(30, 41, 59, 0.72);
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .st-res-box-title {
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.12em;
        color: #94a3b8;
        margin-bottom: 2px;
      }
      .st-res-kv {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: #cbd5e1;
      }
      .st-res-gold strong { color: #facc15; }
      .st-res-total {
        margin-top: 4px;
        padding-top: 5px;
        border-top: 1px solid rgba(148, 163, 184, 0.25);
        display: flex;
        justify-content: space-between;
        font-size: 14px;
        font-weight: 900;
        color: #facc15;
      }
      .st-res-balance { text-align: right; font-size: 11px; color: #94a3b8; }
      .st-result-actions {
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
        padding: 6px 12px;
        border-radius: 9px;
        border: 1px solid rgba(148, 163, 184, 0.4);
        background: rgba(15, 23, 42, 0.72);
        color: #e2e8f0;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        cursor: pointer;
        backdrop-filter: blur(4px);
      }

      /* 確認モーダル */
      #st-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 4000;
        background: rgba(2, 6, 23, 0.74);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .st-modal-card {
        width: 100%;
        max-width: 380px;
        padding: 18px;
        border-radius: 14px;
        background: #0f172a;
        border: 1px solid rgba(148, 163, 184, 0.35);
        color: #f8fafc;
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
      }
      .st-modal-title { font-size: 15px; font-weight: 900; margin-bottom: 6px; }
      .st-modal-desc { font-size: 12px; color: #cbd5e1; line-height: 1.5; margin-bottom: 14px; }
      .st-modal-actions { display: flex; justify-content: flex-end; gap: 8px; }

      /* トースト通知 */
      #st-menu-toast {
        position: fixed;
        bottom: 16px;
        left: 50%;
        transform: translate(-50%, 16px);
        z-index: 4500;
        padding: 8px 16px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.94);
        border: 1px solid #38bdf8;
        color: #f8fafc;
        font-size: 12px;
        font-weight: 800;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease, transform 0.2s ease;
      }
      #st-menu-toast.is-visible {
        opacity: 1;
        transform: translate(-50%, 0);
      }

      /* 小型スマホ横持ち向けコンパクト調整（高さ430px以下） */
      @media (max-height: 430px) {
        .st-shell { gap: 6px; }
        .st-mode-card { padding: 9px 34px 9px 12px; }
        .st-stage-card { padding: 6px 8px; }
        .st-stage-detail { padding: 9px; gap: 5px; }
        .st-team-left, .st-team-right { padding: 8px 10px; gap: 5px; }
        .st-stat-row { grid-template-columns: 96px 1fr 62px 82px; gap: 6px; }
        .st-result-card { padding: 12px 14px; gap: 8px; }
      }
    `;
    document.head.appendChild(style);
  }
}
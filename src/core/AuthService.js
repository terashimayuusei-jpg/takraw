/**
 * プレイヤー認証・クラウド保存サービス（Supabase Edge Functions 対応）
 * - USE_REMOTE_API: false → ブラウザ(localStorage)完結モード
 * - USE_REMOTE_API: true  → Supabase Edge Functions 連携モード
 */

const ACCOUNTS_STORAGE_KEY = 'sepak_takraw_3d_accounts_v1';
const SESSION_STORAGE_KEY = 'sepak_takraw_3d_session_v1';

export const AUTH_CONFIG = Object.freeze({
  USE_REMOTE_API: true,
  API_BASE_URL: 'https://atwuyxoisoctbyvwmpua.supabase.co/functions/v1/game-api',
  SHOW_LOCAL_RECOVERY_HINT: true,
  REMOTE_SAVE_DEBOUNCE_MS: 1500,
});

export const LEADERBOARD_CATEGORIES = Object.freeze({
  SURVIVAL: 'survival',
  ATTACK_STRIKEOUT: 'attack_strikeout',
  SERVE_RECEIVE: 'serve_receive',
  TARGET_TOSS: 'target_toss',
});

const VALID_LEADERBOARD_CATEGORIES = new Set(Object.values(LEADERBOARD_CATEGORIES));

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID_REGEX = /^\d{4}$/;
const RESET_CODE_REGEX = /^\d{6}$/;

function cloneJson(value) {
  if (value === null || value === undefined) return value;
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

export function toHalfWidthDigits(value) {
  return String(value ?? '')
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .trim();
}

export function normalizePlayerName(value) {
  return String(value ?? '').trim();
}

export function getPlayerNameKey(playerName) {
  return normalizePlayerName(playerName).toLowerCase();
}

function maskEmail(email) {
  const [local, domain] = String(email || '').split('@');
  if (!local || !domain) return '';
  if (local.length <= 2) return `${local[0] || '*'}*@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

export class AuthService {
  constructor({ onSyncError = null } = {}) {
    this.onSyncError = onSyncError;
    this.session = this._loadSession();
    this._pendingSaveData = null;
    this._saveTimer = null;
    this._saveInFlight = false;
    this._activeSavePromise = null;

    if (typeof window !== 'undefined') {
      this._boundPageHide = () => {
        if (this.isRemoteMode() && this._pendingSaveData) {
          this.flushPendingSave({ keepalive: true });
        }
      };
      window.addEventListener('pagehide', this._boundPageHide);
    }
  }

  isRemoteMode() {
    return Boolean(AUTH_CONFIG.USE_REMOTE_API && AUTH_CONFIG.API_BASE_URL);
  }

  hasPendingRemoteSave() {
    return Boolean(this._pendingSaveData || this._saveInFlight);
  }

  _apiUrl(path) {
    return `${AUTH_CONFIG.API_BASE_URL.replace(/\/+$/, '')}${path}`;
  }

  async _fetchJson(path, { method = 'GET', body = undefined, auth = false, keepalive = false } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && this.session?.token) {
      headers.Authorization = `Bearer ${this.session.token}`;
    }
    const res = await fetch(this._apiUrl(path), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      keepalive,
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  _loadAccounts() {
    try {
      const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  _saveAccounts(accounts) {
    try {
      window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
      return true;
    } catch {
      return false;
    }
  }

  _loadSession() {
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.nameKey !== 'string') return null;

      if (this.isRemoteMode()) {
        return parsed.token ? parsed : null;
      }
      const accounts = this._loadAccounts();
      return accounts[parsed.nameKey] ? parsed : null;
    } catch {
      return null;
    }
  }

  _saveSession(session) {
    this.session = session;
    try {
      if (session) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }

  _cancelPendingRemoteSave() {
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }
    this._pendingSaveData = null;
  }

  _toPublicAccount(account) {
    if (!account) return null;
    return {
      nameKey: getPlayerNameKey(account.playerName),
      playerName: account.playerName,
      playerId: this.isRemoteMode() ? '****' : account.playerId,
      recoveryEmail: account.recoveryEmail || '',
      hasRecoveryEmail: Boolean(account.recoveryEmail),
      createdAt: account.createdAt || null,
      updatedAt: account.updatedAt || null,
    };
  }

  isLoggedIn() {
    return Boolean(this.getCurrentAccount());
  }

  getCurrentAccount() {
    if (!this.session?.nameKey) return null;
    if (this.isRemoteMode()) {
      return this.session.account || null;
    }
    const accounts = this._loadAccounts();
    const acc = accounts[this.session.nameKey];
    return acc ? this._toPublicAccount(acc) : null;
  }

  getCurrentAccountRawId() {
    if (this.isRemoteMode()) return null;
    if (!this.session?.nameKey) return null;
    const accounts = this._loadAccounts();
    return accounts[this.session.nameKey]?.playerId || null;
  }

  getCurrentAccountSaveData() {
    if (!this.session?.nameKey) return null;
    if (this.isRemoteMode()) {
      return cloneJson(this.session.saveData || null);
    }
    const accounts = this._loadAccounts();
    const acc = accounts[this.session.nameKey];
    return acc?.saveData ? cloneJson(acc.saveData) : null;
  }

  updateLocalSessionCache(saveData) {
    if (!this.session?.nameKey || !this.isRemoteMode()) return;
    this.session.saveData = cloneJson(saveData);
    this._saveSession(this.session);
  }

  saveCurrentAccountData(saveData, { immediate = false } = {}) {
    if (!this.session?.nameKey) return false;
    const snapshot = cloneJson(saveData);

    if (this.isRemoteMode()) {
      this.session.saveData = snapshot;
      this._saveSession(this.session);
      this._pendingSaveData = snapshot;

      if (this._saveTimer) {
        clearTimeout(this._saveTimer);
        this._saveTimer = null;
      }

      if (immediate) {
        void this.flushPendingSave();
      } else {
        this._saveTimer = setTimeout(() => {
          this._saveTimer = null;
          void this.flushPendingSave();
        }, AUTH_CONFIG.REMOTE_SAVE_DEBOUNCE_MS);
      }
      return true;
    }

    const accounts = this._loadAccounts();
    const acc = accounts[this.session.nameKey];
    if (!acc) return false;
    acc.saveData = snapshot;
    acc.updatedAt = new Date().toISOString();
    return this._saveAccounts(accounts);
  }

  async flushPendingSave({ keepalive = false } = {}) {
    if (!this.isRemoteMode() || !this.session?.token) {
      return { ok: true, skipped: true };
    }
    if (!this._pendingSaveData) {
      if (this._activeSavePromise) return this._activeSavePromise;
      return { ok: true, skipped: true };
    }
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }

    if (this._activeSavePromise) {
      await this._activeSavePromise.catch(() => {});
      if (!this._pendingSaveData || !this.session?.token) {
        return { ok: true, skipped: true };
      }
    }

    const payload = this._pendingSaveData;
    this._pendingSaveData = null;
    this._saveInFlight = true;

    const run = (async () => {
      try {
        const { ok, status, data } = await this._fetchJson('/save', {
          method: 'POST',
          body: { saveData: payload },
          auth: true,
          keepalive,
        });

        if (!ok) {
          if (status === 401) {
            this._cancelPendingRemoteSave();
            this._saveSession(null);
          }
          const msg = data.error || 'クラウド保存に失敗しました。';
          if (this.onSyncError) this.onSyncError(msg, { status });
          return { ok: false, status, error: msg, sessionExpired: status === 401 };
        }

        return { ok: true, updatedAt: data.updatedAt || null };
      } catch {
        const msg = '通信エラーのためクラウド保存できませんでした。';
        if (this.onSyncError) this.onSyncError(msg, { status: 0 });
        return { ok: false, error: msg };
      } finally {
        this._saveInFlight = false;
        this._activeSavePromise = null;
      }
    })();

    this._activeSavePromise = run;
    const result = await run;
    if (this._pendingSaveData && this.session?.token) {
      return this.flushPendingSave({ keepalive });
    }
    return result;
  }
  async syncFromServer() {
    if (!this.isRemoteMode() || !this.session?.token) {
      return { ok: true, skipped: true };
    }
    if (this.hasPendingRemoteSave()) {
      return { ok: true, skipped: true };
    }

    try {
      const { ok, status, data } = await this._fetchJson('/auth/me', {
        method: 'GET',
        auth: true,
      });

      if (!ok) {
        if (status === 401) {
          this._cancelPendingRemoteSave();
          this._saveSession(null);
          return { ok: false, sessionExpired: true, error: data.error || 'セッションが切れました。' };
        }
        return { ok: false, error: data.error || '同期に失敗しました。' };
      }

      // 通信中にローカル保存が発生していた場合は上書きしない
      if (this.hasPendingRemoteSave()) {
        return { ok: true, skipped: true };
      }

      this.session.account = data.account;
      this.session.saveData = cloneJson(data.saveData || null);
      this._saveSession(this.session);

      return {
        ok: true,
        account: data.account,
        rawSaveData: data.saveData ? cloneJson(data.saveData) : null,
      };
    } catch {
      return { ok: false, error: '通信エラーのためクラウド同期できませんでした。' };
    }
  }

  validateCredentials({ playerName, playerId, recoveryEmail = '' }) {
    const cleanName = normalizePlayerName(playerName);
    const cleanId = toHalfWidthDigits(playerId);
    const cleanEmail = String(recoveryEmail ?? '').trim();

    if (cleanName.length < 1 || cleanName.length > 16) {
      return { ok: false, error: 'プレイヤー名は1〜16文字で入力してください。' };
    }
    if (!ID_REGEX.test(cleanId)) {
      return { ok: false, error: 'IDは半角数字4桁（0000〜9999）で入力してください。' };
    }
    if (cleanEmail && !EMAIL_REGEX.test(cleanEmail)) {
      return { ok: false, error: 'メールアドレスの形式が正しくありません。' };
    }

    return {
      ok: true,
      playerName: cleanName,
      nameKey: getPlayerNameKey(cleanName),
      playerId: cleanId,
      recoveryEmail: cleanEmail,
    };
  }

  async register({ playerName, playerId, recoveryEmail = '', initialSaveData = null }) {
    const v = this.validateCredentials({ playerName, playerId, recoveryEmail });
    if (!v.ok) return v;

    if (this.isRemoteMode()) {
      try {
        const { ok, data } = await this._fetchJson('/auth/register', {
          method: 'POST',
          body: {
            playerName: v.playerName,
            playerId: v.playerId,
            recoveryEmail: v.recoveryEmail || null,
            initialSaveData,
          },
        });
        if (!ok) return { ok: false, error: data.error || '登録に失敗しました。' };
        this._cancelPendingRemoteSave();
        this._saveSession({
          nameKey: v.nameKey,
          token: data.token,
          account: data.account,
          saveData: cloneJson(data.saveData ?? initialSaveData),
          loggedInAt: new Date().toISOString(),
        });
        return { ok: true, account: data.account, rawSaveData: data.saveData ?? initialSaveData };
      } catch {
        return { ok: false, error: 'サーバーへ接続できませんでした。通信環境を確認してください。' };
      }
    }

    const accounts = this._loadAccounts();
    if (accounts[v.nameKey]) {
      return {
        ok: false,
        error: '同じプレイヤー名が既に登録されています。「ログイン」タブからログインしてください。',
      };
    }

    const now = new Date().toISOString();
    const record = {
      playerName: v.playerName,
      playerId: v.playerId,
      recoveryEmail: v.recoveryEmail,
      createdAt: now,
      updatedAt: now,
      saveData: initialSaveData ? cloneJson(initialSaveData) : null,
    };
    accounts[v.nameKey] = record;

    if (!this._saveAccounts(accounts)) {
      return { ok: false, error: 'ブラウザの保存領域が足りず登録できませんでした。' };
    }

    this._saveSession({ nameKey: v.nameKey, loggedInAt: now });
    return {
      ok: true,
      account: this._toPublicAccount(record),
      rawSaveData: record.saveData ? cloneJson(record.saveData) : null,
    };
  }

  async login({ playerName, playerId }) {
    const v = this.validateCredentials({ playerName, playerId });
    if (!v.ok) return v;

    if (this.isRemoteMode()) {
      try {
        const { ok, data } = await this._fetchJson('/auth/login', {
          method: 'POST',
          body: { playerName: v.playerName, playerId: v.playerId },
        });
        if (!ok) return { ok: false, error: data.error || 'ログインに失敗しました。' };
        this._cancelPendingRemoteSave();
        this._saveSession({
          nameKey: v.nameKey,
          token: data.token,
          account: data.account,
          saveData: cloneJson(data.saveData || null),
          loggedInAt: new Date().toISOString(),
        });
        return {
          ok: true,
          account: data.account,
          rawSaveData: data.saveData ? cloneJson(data.saveData) : null,
        };
      } catch {
        return { ok: false, error: 'サーバーへ接続できませんでした。通信環境を確認してください。' };
      }
    }

    const accounts = this._loadAccounts();
    const record = accounts[v.nameKey];
    if (!record) {
      return { ok: false, error: 'そのプレイヤー名は登録されていません。「新規登録」からお試しください。' };
    }
    if (record.playerId !== v.playerId) {
      return { ok: false, error: '4桁のIDが一致しません。' };
    }

    this._saveSession({ nameKey: v.nameKey, loggedInAt: new Date().toISOString() });
    return {
      ok: true,
      account: this._toPublicAccount(record),
      rawSaveData: record.saveData ? cloneJson(record.saveData) : null,
    };
  }

  async updateRecoveryEmail(email) {
    if (!this.session?.nameKey) {
      return { ok: false, error: 'ログインしていません。' };
    }
    const cleanEmail = String(email ?? '').trim();
    if (cleanEmail && !EMAIL_REGEX.test(cleanEmail)) {
      return { ok: false, error: 'メールアドレスの形式が正しくありません。' };
    }

    if (this.isRemoteMode()) {
      try {
        const { ok, status, data } = await this._fetchJson('/auth/email', {
          method: 'PATCH',
          body: { recoveryEmail: cleanEmail || null },
          auth: true,
        });
        if (!ok) {
          if (status === 401) this._saveSession(null);
          return { ok: false, error: data.error || '更新に失敗しました。' };
        }
        if (this.session.account) {
          this.session.account.recoveryEmail = data.recoveryEmail || '';
          this.session.account.hasRecoveryEmail = Boolean(data.recoveryEmail);
          this._saveSession(this.session);
        }
        return { ok: true, recoveryEmail: data.recoveryEmail || '' };
      } catch {
        return { ok: false, error: 'サーバーへ接続できませんでした。' };
      }
    }

    const accounts = this._loadAccounts();
    const record = accounts[this.session.nameKey];
    if (!record) return { ok: false, error: 'アカウントが見つかりません。' };

    record.recoveryEmail = cleanEmail;
    record.updatedAt = new Date().toISOString();
    this._saveAccounts(accounts);
    return { ok: true, recoveryEmail: cleanEmail };
  }

  async requestIdReset(identifier) {
    const query = String(identifier ?? '').trim();
    if (!query) {
      return { ok: false, error: 'プレイヤー名または登録メールアドレスを入力してください。' };
    }

    if (!this.isRemoteMode()) {
      return this.requestIdRecovery(query);
    }

    try {
      const { ok, data } = await this._fetchJson('/auth/request-reset', {
        method: 'POST',
        body: { identifier: query },
      });
      if (!ok) return { ok: false, error: data.error || '送信に失敗しました。' };
      return { ok: true, message: data.message || '再設定コードを送信しました。' };
    } catch {
      return { ok: false, error: 'サーバーへ接続できませんでした。' };
    }
  }

  async confirmIdReset({ identifier, code, newPlayerId }) {
    const query = String(identifier ?? '').trim();
    const cleanCode = toHalfWidthDigits(code);
    const cleanId = toHalfWidthDigits(newPlayerId);

    if (!query) return { ok: false, error: 'プレイヤー名または登録メールアドレスを入力してください。' };
    if (!RESET_CODE_REGEX.test(cleanCode)) {
      return { ok: false, error: '再設定コードは半角数字6桁で入力してください。' };
    }
    if (!ID_REGEX.test(cleanId)) {
      return { ok: false, error: '新しいIDは半角数字4桁で入力してください。' };
    }

    try {
      const { ok, data } = await this._fetchJson('/auth/confirm-reset', {
        method: 'POST',
        body: { identifier: query, code: cleanCode, newPlayerId: cleanId },
      });
      if (!ok) return { ok: false, error: data.error || 'IDの再設定に失敗しました。' };
      return { ok: true, message: data.message || '4桁IDを更新しました。' };
    } catch {
      return { ok: false, error: 'サーバーへ接続できませんでした。' };
    }
  }

  async requestIdRecovery(identifier) {
    const query = String(identifier ?? '').trim();
    if (!query) {
      return { ok: false, error: 'プレイヤー名または登録メールアドレスを入力してください。' };
    }

    const accounts = this._loadAccounts();
    const queryLower = query.toLowerCase();
    let matched = accounts[queryLower] || null;
    if (!matched) {
      matched =
        Object.values(accounts).find(
          (acc) => acc.recoveryEmail && acc.recoveryEmail.toLowerCase() === queryLower
        ) || null;
    }

    if (!matched) {
      return { ok: false, error: '該当するプレイヤーまたはメールアドレスが見つかりませんでした。' };
    }
    if (!matched.recoveryEmail) {
      return {
        ok: false,
        error: 'このアカウントには送信用メールアドレスが登録されていないため送信できません。',
      };
    }

    const masked = maskEmail(matched.recoveryEmail);
    console.info(
      `[AuthService:MockMail] to=${matched.recoveryEmail} player=${matched.playerName} id=${matched.playerId}`
    );
    const hint = AUTH_CONFIG.SHOW_LOCAL_RECOVERY_HINT
      ? `（ローカル確認用: 送信予定ID = ${matched.playerId}）`
      : '';

    return {
      ok: true,
      simulated: true,
      maskedEmail: masked,
      message: `${masked} 宛の送信処理を実行しました。※ローカルモードのため実メールは届きません。${hint}`,
    };
  }

  _normalizeLeaderboardCategory(category) {
    const key = String(category || LEADERBOARD_CATEGORIES.SURVIVAL).trim().toLowerCase();
    return VALID_LEADERBOARD_CATEGORIES.has(key) ? key : LEADERBOARD_CATEGORIES.SURVIVAL;
  }

  _extractCategoryScore(saveData, category) {
    if (!saveData || typeof saveData !== 'object') return 0;
    if (category === LEADERBOARD_CATEGORIES.SURVIVAL) {
      return Math.max(0, Number(saveData.bestSurvivalStreak) || 0);
    }

    // セーブデータ内のミニゲーム記録キー（実装に合わせて必要なら1行に統一）
    const raw =
      saveData.minigameBestScores?.[category] ??
      saveData.minigameHighScores?.[category] ??
      saveData.minigames?.[category] ??
      saveData.records?.minigames?.[category];

    if (typeof raw === 'number') return Math.max(0, raw);
    if (raw && typeof raw === 'object') {
      return Math.max(0, Number(raw.bestScore ?? raw.highScore ?? raw.best ?? raw.score) || 0);
    }
    return 0;
  }

  async getLeaderboard({ category = LEADERBOARD_CATEGORIES.SURVIVAL, limit = 50 } = {}) {
    const safeCategory = this._normalizeLeaderboardCategory(category);
    const safeLimit = Math.max(1, Math.min(100, Math.floor(Number(limit) || 50)));

    // 直前のプレイ結果がクラウドへ送信中・待機中なら完了を待つ
    if (this.isRemoteMode() && this.hasPendingRemoteSave()) {
      await this.flushPendingSave();
    }

    if (this.isRemoteMode()) {
      try {
        const query = `category=${encodeURIComponent(safeCategory)}&limit=${safeLimit}`;
        const { ok, data } = await this._fetchJson(`/leaderboard?${query}`, {
          method: 'GET',
          auth: Boolean(this.session?.token),
        });
        if (!ok) {
          return { ok: false, error: data.error || 'ランキングの取得に失敗しました。' };
        }

        const normalizeRow = (row) => {
          if (!row) return null;
          const score =
            Number(
              row.score ??
                (safeCategory === LEADERBOARD_CATEGORIES.SURVIVAL ? row.bestSurvivalStreak : 0)
            ) || 0;
          return {
            ...row,
            score,
            bestScore: Number(row.bestScore ?? score) || 0,
            bestSurvivalStreak:
              safeCategory === LEADERBOARD_CATEGORIES.SURVIVAL
                ? score
                : Number(row.bestSurvivalStreak) || 0,
          };
        };

        return {
          ok: true,
          category: data.category || safeCategory,
          entries: Array.isArray(data.entries) ? data.entries.map(normalizeRow) : [],
          totalPlayers: Number(data.totalPlayers) || 0,
          me: normalizeRow(data.me),
          updatedAt: data.updatedAt || null,
          isLocal: false,
        };
      } catch {
        return { ok: false, error: '通信エラーのためランキングを取得できませんでした。' };
      }
    }

    // ローカルモード時の集計フォールバック
    const accounts = this._loadAccounts();
    const myKey = this.session?.nameKey || null;
    const sorted = Object.entries(accounts)
      .map(([nameKey, acc]) => {
        const score = this._extractCategoryScore(acc.saveData, safeCategory);
        return {
          nameKey,
          playerName: acc.playerName,
          score,
          bestSurvivalStreak: Number(acc.saveData?.bestSurvivalStreak) || 0,
          wins: Number(acc.saveData?.records?.wins) || 0,
          losses: Number(acc.saveData?.records?.losses) || 0,
          equippedTitleId: acc.saveData?.equippedTitleId || 'cyber_rookie',
          updatedAt: acc.updatedAt || acc.createdAt || '',
        };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return String(a.updatedAt).localeCompare(String(b.updatedAt));
      });

    const entries = sorted.slice(0, safeLimit).map((item, idx) => ({
      rank: idx + 1,
      playerName: item.playerName,
      score: item.score,
      bestSurvivalStreak: item.bestSurvivalStreak,
      wins: item.wins,
      losses: item.losses,
      equippedTitleId: item.equippedTitleId,
      updatedAt: item.updatedAt,
      isMe: Boolean(myKey && item.nameKey === myKey),
    }));

    let me = null;
    if (myKey && accounts[myKey]) {
      const acc = accounts[myKey];
      const myScore = this._extractCategoryScore(acc.saveData, safeCategory);
      const rankIdx = sorted.findIndex((item) => item.nameKey === myKey);
      me = {
        rank: rankIdx >= 0 ? rankIdx + 1 : null,
        playerName: acc.playerName,
        score: myScore,
        bestScore: myScore,
        bestSurvivalStreak: Number(acc.saveData?.bestSurvivalStreak) || 0,
        wins: Number(acc.saveData?.records?.wins) || 0,
        losses: Number(acc.saveData?.records?.losses) || 0,
        equippedTitleId: acc.saveData?.equippedTitleId || 'cyber_rookie',
      };
    }

    return {
      ok: true,
      category: safeCategory,
      entries,
      totalPlayers: sorted.length,
      me,
      updatedAt: new Date().toISOString(),
      isLocal: true,
    };
  }

  async getSurvivalLeaderboard({ limit = 50 } = {}) {
    return this.getLeaderboard({ category: LEADERBOARD_CATEGORIES.SURVIVAL, limit });
  }

  async getMinigameLeaderboard(arg1, options = {}) {
    const isObj = arg1 && typeof arg1 === 'object';
    const minigameId = isObj ? arg1.minigameId : arg1;
    const limit = isObj ? (arg1.limit ?? 50) : (options.limit ?? 50);

    if (
      !VALID_LEADERBOARD_CATEGORIES.has(minigameId) ||
      minigameId === LEADERBOARD_CATEGORIES.SURVIVAL
    ) {
      return { ok: false, error: '無効なミニゲームIDです。' };
    }
    return this.getLeaderboard({ category: minigameId, limit });
  }

  logout() {
    const token = this.session?.token || null;
    this._cancelPendingRemoteSave();
    this._saveSession(null);

    if (this.isRemoteMode() && token) {
      fetch(this._apiUrl('/auth/logout'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        keepalive: true,
      }).catch(() => {});
    }
  }
}
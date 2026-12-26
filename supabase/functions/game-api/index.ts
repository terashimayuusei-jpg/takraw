import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ALLOWED_ORIGIN = Deno.env.get('ALLOWED_ORIGIN') ?? '*';
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? '';
const RESEND_FROM_EMAIL = Deno.env.get('RESEND_FROM_EMAIL') ?? '';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID_REGEX = /^\d{4}$/;
const RESET_CODE_REGEX = /^\d{6}$/;

const PBKDF2_ITERATIONS = 100_000;
const SESSION_TTL_DAYS = 30;
const MAX_LOGIN_FAILS = 5;
const LOGIN_LOCK_MINUTES = 15;
const RESET_CODE_TTL_MINUTES = 15;
const RESET_COOLDOWN_SECONDS = 60;
const MAX_RESET_ATTEMPTS = 5;
const MAX_SAVE_BYTES = 100_000;
const P2P_ROOM_TTL_MINUTES = 10;
const MAX_P2P_PAYLOAD_BYTES = 64_000;
const P2P_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 紛らわしい 0/O/1/I を除外

function normalizeRoomCode(value: unknown): string {
  return String(value ?? '')
    .trim()
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .toUpperCase();
}

function generateRoomCode(length = 6): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += P2P_CODE_CHARS[bytes[i] % P2P_CODE_CHARS.length];
  }
  return out;
}

function validateJsonBytes(value: unknown, maxBytes = MAX_P2P_PAYLOAD_BYTES): boolean {
  if (value === null || value === undefined) return true;
  return encoder.encode(JSON.stringify(value)).byteLength <= maxBytes;
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const encoder = new TextEncoder();

function buildCorsHeaders(req: Request): HeadersInit {
  const reqOrigin = req.headers.get('Origin') ?? '';
  let allowOrigin = '*';

  if (ALLOWED_ORIGIN !== '*') {
    const allowList = ALLOWED_ORIGIN.split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    allowOrigin = allowList.includes(reqOrigin) ? reqOrigin : (allowList[0] ?? '');
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
    'Vary': 'Origin',
  };
}

function jsonResponse(req: Request, status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(req),
    },
  });
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  if (!hex || hex.length % 2 !== 0) return new Uint8Array();
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function randomHex(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

function generateSixDigitCode(): string {
  // 剰余バイアスを避けた6桁乱数生成
  const limit = 4_294_000_000;
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= limit);
  return String(val % 1_000_000).padStart(6, '0');
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  return bytesToHex(new Uint8Array(digest));
}

async function hashPlayerId(playerId: string, saltHex: string): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(playerId),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: hexToBytes(saltHex),
      iterations: PBKDF2_ITERATIONS,
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

function toHalfWidthDigits(value: unknown): string {
  return String(value ?? '')
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .trim();
}

function normalizePlayerName(value: unknown): string {
  return String(value ?? '').trim();
}

function normalizeEmail(value: unknown): string {
  return String(value ?? '').trim().toLowerCase();
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function clampNonNegativeInt(value: unknown, max = 10_000_000): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(max, Math.floor(n)));
}

function extractSummary(saveData: Record<string, unknown> | null) {
  const records = isPlainObject(saveData?.records) ? saveData.records : null;
  const mgBest = isPlainObject(saveData?.minigameBestScores)
    ? saveData.minigameBestScores
    : null;
  return {
    best_survival_streak: clampNonNegativeInt(saveData?.bestSurvivalStreak),
    best_attack_strikeout: clampNonNegativeInt(mgBest?.attack_strikeout),
    best_serve_receive: clampNonNegativeInt(mgBest?.serve_receive),
    best_target_toss: clampNonNegativeInt(mgBest?.target_toss),
    wins: clampNonNegativeInt(records?.wins),
    losses: clampNonNegativeInt(records?.losses),
  };
}

function validateSaveDataSize(saveData: unknown): { ok: boolean; error?: string } {
  if (saveData === null || saveData === undefined) return { ok: true };
  if (!isPlainObject(saveData)) {
    return { ok: false, error: 'セーブデータの形式が不正です。' };
  }
  const bytes = encoder.encode(JSON.stringify(saveData)).byteLength;
  if (bytes > MAX_SAVE_BYTES) {
    return { ok: false, error: 'セーブデータがサイズ上限を超えています。' };
  }
  return { ok: true };
}

function toPublicAccount(row: Record<string, unknown>) {
  const email = typeof row.recovery_email === 'string' ? row.recovery_email : '';
  return {
    nameKey: row.name_key,
    playerName: row.player_name,
    playerId: '****',
    recoveryEmail: email,
    hasRecoveryEmail: Boolean(email),
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
  };
}

async function readJsonBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const parsed = await req.json();
    return isPlainObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getBearerToken(req: Request): string | null {
  const auth = req.headers.get('Authorization') ?? '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

async function createSession(accountId: string): Promise<string> {
  const rawToken = randomHex(32);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 86400 * 1000).toISOString();

  const { error } = await supabase.from('player_sessions').insert({
    token_hash: tokenHash,
    account_id: accountId,
    expires_at: expiresAt,
  });
  if (error) throw new Error(`SESSION_CREATE_FAILED: ${error.message}`);
  return rawToken;
}

async function requireSession(req: Request) {
  const rawToken = getBearerToken(req);
  if (!rawToken) return null;

  const tokenHash = await sha256Hex(rawToken);
  const { data: session, error: sErr } = await supabase
    .from('player_sessions')
    .select('token_hash, account_id, expires_at')
    .eq('token_hash', tokenHash)
    .maybeSingle();

  if (sErr || !session) return null;
  if (new Date(session.expires_at).getTime() <= Date.now()) {
    await supabase.from('player_sessions').delete().eq('token_hash', tokenHash);
    return null;
  }

  const { data: account, error: aErr } = await supabase
    .from('player_accounts')
    .select('*')
    .eq('id', session.account_id)
    .maybeSingle();

  if (aErr || !account) return null;
  return { tokenHash, account };
}

async function findAccountByIdentifier(rawIdentifier: string) {
  const lower = rawIdentifier.trim().toLowerCase();
  if (!lower) return null;

  const column = lower.includes('@') ? 'recovery_email' : 'name_key';
  const { data, error } = await supabase
    .from('player_accounts')
    .select('*')
    .eq(column, lower)
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

async function sendResetCodeEmail(to: string, playerName: string, code: string) {
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
    throw new Error('MAIL_NOT_CONFIGURED');
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: RESEND_FROM_EMAIL,
      to: [to],
      subject: '【SEPAK TAKRAW 3D】4桁ID 再設定コード',
      text: [
        `${playerName} 様`,
        '',
        '4桁IDの再設定リクエストを受け付けました。',
        `再設定コード：${code}`,
        '',
        `※このコードの有効期限は ${RESET_CODE_TTL_MINUTES} 分です。`,
        '※心当たりがない場合は、このメールを破棄してください。',
      ].join('\n'),
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`MAIL_SEND_FAILED: ${res.status} ${detail}`);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: buildCorsHeaders(req) });
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return jsonResponse(req, 500, { error: 'サーバーの環境設定が不足しています。' });
  }

  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/(?:functions\/v1\/)?game-api(?=\/|$)/, '') || '/';

  try {
    // POST /auth/register
    if (req.method === 'POST' && path === '/auth/register') {
      const body = await readJsonBody(req);
      if (!body) return jsonResponse(req, 400, { error: 'リクエスト形式が不正です。' });

      const playerName = normalizePlayerName(body.playerName);
      const nameKey = playerName.toLowerCase();
      const playerId = toHalfWidthDigits(body.playerId);
      const recoveryEmail = normalizeEmail(body.recoveryEmail);
      const initialSaveData = body.initialSaveData ?? null;

      if (playerName.length < 1 || playerName.length > 16) {
        return jsonResponse(req, 400, { error: 'プレイヤー名は1〜16文字で入力してください。' });
      }
      if (!ID_REGEX.test(playerId)) {
        return jsonResponse(req, 400, { error: 'IDは半角数字4桁（0000〜9999）で入力してください。' });
      }
      if (recoveryEmail && !EMAIL_REGEX.test(recoveryEmail)) {
        return jsonResponse(req, 400, { error: 'メールアドレスの形式が正しくありません。' });
      }

      const sizeCheck = validateSaveDataSize(initialSaveData);
      if (!sizeCheck.ok) {
        return jsonResponse(req, 400, { error: sizeCheck.error ?? 'セーブデータが不正です。' });
      }

      const saltHex = randomHex(16);
      const idHash = await hashPlayerId(playerId, saltHex);
      const saveObj = isPlainObject(initialSaveData) ? initialSaveData : null;
      const summary = extractSummary(saveObj);
      const now = new Date().toISOString();

      const { data: created, error } = await supabase
        .from('player_accounts')
        .insert({
          name_key: nameKey,
          player_name: playerName,
          id_hash: idHash,
          id_salt: saltHex,
          recovery_email: recoveryEmail || null,
          save_data: saveObj,
          ...summary,
          created_at: now,
          updated_at: now,
        })
        .select('*')
        .single();

      if (error) {
        if (error.code === '23505') {
          return jsonResponse(req, 409, {
            error: '同じプレイヤー名が既に登録されています。「ログイン」タブからログインしてください。',
          });
        }
        throw new Error(error.message);
      }

      const token = await createSession(created.id);
      return jsonResponse(req, 201, {
        token,
        account: toPublicAccount(created),
        saveData: created.save_data ?? null,
      });
    }

    // POST /auth/login
    if (req.method === 'POST' && path === '/auth/login') {
      const body = await readJsonBody(req);
      if (!body) return jsonResponse(req, 400, { error: 'リクエスト形式が不正です。' });

      const playerName = normalizePlayerName(body.playerName);
      const nameKey = playerName.toLowerCase();
      const playerId = toHalfWidthDigits(body.playerId);

      if (playerName.length < 1 || playerName.length > 16 || !ID_REGEX.test(playerId)) {
        return jsonResponse(req, 400, { error: 'プレイヤー名または4桁のIDの形式が正しくありません。' });
      }

      const { data: account, error } = await supabase
        .from('player_accounts')
        .select('*')
        .eq('name_key', nameKey)
        .maybeSingle();

      if (error || !account) {
        return jsonResponse(req, 401, { error: 'プレイヤー名または4桁のIDが正しくありません。' });
      }

      if (account.locked_until && new Date(account.locked_until).getTime() > Date.now()) {
        const remainMin = Math.max(
          1,
          Math.ceil((new Date(account.locked_until).getTime() - Date.now()) / 60_000)
        );
        return jsonResponse(req, 429, {
          error: `連続失敗のため一時ロック中です。約${remainMin}分後に再度お試しください。`,
        });
      }

      const candidateHash = await hashPlayerId(playerId, account.id_salt);
      if (!timingSafeEqualHex(candidateHash, account.id_hash)) {
        const nextFails = (Number(account.failed_attempts) || 0) + 1;
        const shouldLock = nextFails >= MAX_LOGIN_FAILS;
        await supabase
          .from('player_accounts')
          .update({
            failed_attempts: shouldLock ? 0 : nextFails,
            locked_until: shouldLock
              ? new Date(Date.now() + LOGIN_LOCK_MINUTES * 60_000).toISOString()
              : null,
          })
          .eq('id', account.id);

        return jsonResponse(req, shouldLock ? 429 : 401, {
          error: shouldLock
            ? `連続失敗のため${LOGIN_LOCK_MINUTES}分間ロックされました。IDを忘れた場合は再設定してください。`
            : 'プレイヤー名または4桁のIDが正しくありません。',
        });
      }

      if (account.failed_attempts > 0 || account.locked_until) {
        await supabase
          .from('player_accounts')
          .update({ failed_attempts: 0, locked_until: null })
          .eq('id', account.id);
      }

      const token = await createSession(account.id);
      return jsonResponse(req, 200, {
        token,
        account: toPublicAccount(account),
        saveData: account.save_data ?? null,
      });
    }

    // GET /auth/me（別端末からの最新セーブ同期）
    if (req.method === 'GET' && path === '/auth/me') {
      const ctx = await requireSession(req);
      if (!ctx) return jsonResponse(req, 401, { error: 'セッションが無効または期限切れです。' });

      return jsonResponse(req, 200, {
        account: toPublicAccount(ctx.account),
        saveData: ctx.account.save_data ?? null,
      });
    }

    // POST /auth/logout
    if (req.method === 'POST' && path === '/auth/logout') {
      const rawToken = getBearerToken(req);
      if (rawToken) {
        const tokenHash = await sha256Hex(rawToken);
        await supabase.from('player_sessions').delete().eq('token_hash', tokenHash);
      }
      return jsonResponse(req, 200, { ok: true });
    }

    // PATCH /auth/email
    if (req.method === 'PATCH' && path === '/auth/email') {
      const ctx = await requireSession(req);
      if (!ctx) return jsonResponse(req, 401, { error: 'ログインが必要です。' });

      const body = await readJsonBody(req);
      if (!body) return jsonResponse(req, 400, { error: 'リクエスト形式が不正です。' });

      const recoveryEmail = normalizeEmail(body.recoveryEmail);
      if (recoveryEmail && !EMAIL_REGEX.test(recoveryEmail)) {
        return jsonResponse(req, 400, { error: 'メールアドレスの形式が正しくありません。' });
      }

      const now = new Date().toISOString();
      const { error } = await supabase
        .from('player_accounts')
        .update({ recovery_email: recoveryEmail || null, updated_at: now })
        .eq('id', ctx.account.id);

      if (error) throw new Error(error.message);
      return jsonResponse(req, 200, { ok: true, recoveryEmail });
    }

    // POST /save
    if (req.method === 'POST' && path === '/save') {
      const ctx = await requireSession(req);
      if (!ctx) return jsonResponse(req, 401, { error: 'ログインが必要です。' });

      const body = await readJsonBody(req);
      if (!body || !isPlainObject(body.saveData)) {
        return jsonResponse(req, 400, { error: 'セーブデータの形式が不正です。' });
      }

      const sizeCheck = validateSaveDataSize(body.saveData);
      if (!sizeCheck.ok) {
        return jsonResponse(req, 400, { error: sizeCheck.error ?? 'サイズ上限超過です。' });
      }

      const summary = extractSummary(body.saveData);
      const updatedAt = new Date().toISOString();
      const { error } = await supabase
        .from('player_accounts')
        .update({
          save_data: body.saveData,
          ...summary,
          updated_at: updatedAt,
        })
        .eq('id', ctx.account.id);

      if (error) throw new Error(error.message);
      return jsonResponse(req, 200, { ok: true, updatedAt });
    }

    // POST /auth/request-reset（6桁再設定コード発行＆メール送信）
    if (req.method === 'POST' && path === '/auth/request-reset') {
      const body = await readJsonBody(req);
      const identifier = String(body?.identifier ?? '').trim();
      if (!identifier) {
        return jsonResponse(req, 400, {
          error: 'プレイヤー名または登録メールアドレスを入力してください。',
        });
      }

      if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
        return jsonResponse(req, 503, {
          error: '現在メール送信機能は未設定のため利用できません。',
        });
      }

      const genericMessage =
        '該当アカウントにメールアドレスが登録されている場合、6桁の再設定コードを送信しました。';

      const account = await findAccountByIdentifier(identifier);
      if (!account || !account.recovery_email) {
        return jsonResponse(req, 200, { ok: true, message: genericMessage });
      }

      // 連続送信抑止（60秒クールダウン）
      const { data: latestCode } = await supabase
        .from('id_reset_codes')
        .select('created_at')
        .eq('account_id', account.id)
        .is('used_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (
        latestCode &&
        Date.now() - new Date(latestCode.created_at).getTime() < RESET_COOLDOWN_SECONDS * 1000
      ) {
        return jsonResponse(req, 200, { ok: true, message: genericMessage });
      }

      const code = generateSixDigitCode();
      const codeHash = await sha256Hex(`${code}:${account.id}`);
      const expiresAt = new Date(Date.now() + RESET_CODE_TTL_MINUTES * 60_000).toISOString();

      await supabase.from('id_reset_codes').delete().eq('account_id', account.id).is('used_at', null);
      const { error: insertErr } = await supabase.from('id_reset_codes').insert({
        account_id: account.id,
        code_hash: codeHash,
        expires_at: expiresAt,
      });
      if (insertErr) throw new Error(insertErr.message);

      await sendResetCodeEmail(account.recovery_email, account.player_name, code);
      return jsonResponse(req, 200, { ok: true, message: genericMessage });
    }

    // POST /auth/confirm-reset（6桁コード検証＋新しい4桁IDへ変更）
    if (req.method === 'POST' && path === '/auth/confirm-reset') {
      const body = await readJsonBody(req);
      const identifier = String(body?.identifier ?? '').trim();
      const code = toHalfWidthDigits(body?.code);
      const newPlayerId = toHalfWidthDigits(body?.newPlayerId);

      if (!identifier) {
        return jsonResponse(req, 400, { error: 'プレイヤー名またはメールアドレスを入力してください。' });
      }
      if (!RESET_CODE_REGEX.test(code)) {
        return jsonResponse(req, 400, { error: '再設定コードは半角数字6桁で入力してください。' });
      }
      if (!ID_REGEX.test(newPlayerId)) {
        return jsonResponse(req, 400, { error: '新しいIDは半角数字4桁で入力してください。' });
      }

      const account = await findAccountByIdentifier(identifier);
      if (!account) {
        return jsonResponse(req, 400, { error: 'コードが無効か期限切れです。' });
      }

      const { data: resetRow } = await supabase
        .from('id_reset_codes')
        .select('*')
        .eq('account_id', account.id)
        .is('used_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!resetRow || new Date(resetRow.expires_at).getTime() <= Date.now()) {
        return jsonResponse(req, 400, { error: 'コードが無効か期限切れです。' });
      }

      if ((Number(resetRow.attempts) || 0) >= MAX_RESET_ATTEMPTS) {
        return jsonResponse(req, 429, { error: '試行回数が上限に達しました。コードを再送信してください。' });
      }

      const expectedHash = await sha256Hex(`${code}:${account.id}`);
      if (!timingSafeEqualHex(expectedHash, resetRow.code_hash)) {
        await supabase
          .from('id_reset_codes')
          .update({ attempts: (Number(resetRow.attempts) || 0) + 1 })
          .eq('id', resetRow.id);
        return jsonResponse(req, 400, { error: '再設定コードが一致しません。' });
      }

      const newSalt = randomHex(16);
      const newHash = await hashPlayerId(newPlayerId, newSalt);
      const now = new Date().toISOString();

      await supabase
        .from('id_reset_codes')
        .update({ used_at: now })
        .eq('id', resetRow.id);

      const { error: updateErr } = await supabase
        .from('player_accounts')
        .update({
          id_hash: newHash,
          id_salt: newSalt,
          failed_attempts: 0,
          locked_until: null,
          updated_at: now,
        })
        .eq('id', account.id);
      if (updateErr) throw new Error(updateErr.message);

      // 安全のため既存端末の全セッションを失効
      await supabase.from('player_sessions').delete().eq('account_id', account.id);

      return jsonResponse(req, 200, {
        ok: true,
        message: '4桁のIDを更新しました。新しいIDでログインしてください。',
      });
    }

    // GET /leaderboard?category=survival|attack_strikeout|serve_receive|target_toss&limit=50
    if (req.method === 'GET' && path === '/leaderboard') {
      const LEADERBOARD_COLUMN_MAP: Record<string, string> = {
        survival: 'best_survival_streak',
        attack_strikeout: 'best_attack_strikeout',
        serve_receive: 'best_serve_receive',
        target_toss: 'best_target_toss',
      };

      const category = (url.searchParams.get('category') ?? 'survival').trim().toLowerCase();
      const scoreColumn = LEADERBOARD_COLUMN_MAP[category];
      if (!scoreColumn) {
        return jsonResponse(req, 400, { error: '無効なランキングカテゴリです。' });
      }

      const rawLimit = Number(url.searchParams.get('limit') ?? 50);
      const limit = Number.isFinite(rawLimit)
        ? Math.max(1, Math.min(100, Math.floor(rawLimit)))
        : 50;

      const ctx = await requireSession(req);
      const myAccountId = ctx ? String(ctx.account.id) : null;

      const { data: rows, error: listErr } = await supabase
        .from('player_accounts')
        .select(
          'id, player_name, best_survival_streak, best_attack_strikeout, best_serve_receive, best_target_toss, wins, losses, updated_at, save_data'
        )
        .gt(scoreColumn, 0)
        .order(scoreColumn, { ascending: false })
        .order('updated_at', { ascending: true })
        .limit(limit);

      if (listErr) throw new Error(listErr.message);

      const { count: totalPlayers, error: countErr } = await supabase
        .from('player_accounts')
        .select('id', { count: 'exact', head: true })
        .gt(scoreColumn, 0);

      if (countErr) throw new Error(countErr.message);

      const extractTitleId = (saveRaw: unknown): string => {
        if (!isPlainObject(saveRaw)) return 'cyber_rookie';
        return typeof saveRaw.equippedTitleId === 'string' && saveRaw.equippedTitleId
          ? saveRaw.equippedTitleId
          : 'cyber_rookie';
      };

      const entries = (rows ?? []).map((row, idx) => {
        const rec = row as Record<string, unknown>;
        const score = Number(rec[scoreColumn]) || 0;
        return {
          rank: idx + 1,
          playerName: String(rec.player_name ?? ''),
          score,
          bestSurvivalStreak: Number(rec.best_survival_streak) || 0,
          wins: Number(rec.wins) || 0,
          losses: Number(rec.losses) || 0,
          equippedTitleId: extractTitleId(rec.save_data),
          updatedAt: rec.updated_at ?? null,
          isMe: Boolean(myAccountId && String(rec.id) === myAccountId),
        };
      });

      let me: Record<string, unknown> | null = null;
      if (ctx) {
        const acc = ctx.account as Record<string, unknown>;
        const myScore = Number(acc[scoreColumn]) || 0;
        let myRank: number | null = null;

        if (myScore > 0) {
          const myUpdated = String(acc.updated_at);
          const { count: higherCount } = await supabase
            .from('player_accounts')
            .select('id', { count: 'exact', head: true })
            .gt(scoreColumn, myScore);
          const { count: earlierSameCount } = await supabase
            .from('player_accounts')
            .select('id', { count: 'exact', head: true })
            .eq(scoreColumn, myScore)
            .lt('updated_at', myUpdated);
          myRank = (higherCount ?? 0) + (earlierSameCount ?? 0) + 1;
        }

        me = {
          rank: myRank,
          playerName: String(acc.player_name ?? ''),
          score: myScore,
          bestScore: myScore,
          bestSurvivalStreak: Number(acc.best_survival_streak) || 0,
          wins: Number(acc.wins) || 0,
          losses: Number(acc.losses) || 0,
          equippedTitleId: extractTitleId(acc.save_data),
        };
      }

      return jsonResponse(req, 200, {
        ok: true,
        category,
        entries,
        totalPlayers: totalPlayers ?? entries.length,
        me,
        updatedAt: new Date().toISOString(),
      });
    }

    // =========================================================
    // P2P シグナリング用エンドポイント (/p2p/rooms/*)
    // =========================================================

    // POST /p2p/rooms（ホストによる部屋作成・Offer登録）
    if (req.method === 'POST' && path === '/p2p/rooms') {
      const body = await readJsonBody(req);
      if (!body) return jsonResponse(req, 400, { error: 'リクエスト形式が不正です。' });

      const offer = body.offer ?? body.offerSdp ?? null;
      const hostProfile = body.hostProfile ?? body.profile ?? null;
      const ruleMode = body.ruleMode === 'flat' ? 'flat' : 'training';

      if (!offer) {
        return jsonResponse(req, 400, { error: '接続情報（Offer）が不足しています。' });
      }
      if (!validateJsonBytes(offer) || !validateJsonBytes(hostProfile)) {
        return jsonResponse(req, 400, { error: '送信データサイズが上限を超えています。' });
      }

      const nowIso = new Date().toISOString();
      const expiresAt = new Date(Date.now() + P2P_ROOM_TTL_MINUTES * 60_000).toISOString();

      // 期限切れの部屋を掃除
      await supabase.from('p2p_rooms').delete().lte('expires_at', nowIso);

      let code = normalizeRoomCode(body.code ?? body.roomCode);
      if (code) {
        if (code.length < 2 || code.length > 24) {
          return jsonResponse(req, 400, { error: '合言葉は2〜24文字で入力してください。' });
        }
      } else {
        // 未指定時は衝突しないランダム合言葉を生成
        for (let i = 0; i < 5; i++) {
          const candidate = generateRoomCode(6);
          const { data: exists } = await supabase
            .from('p2p_rooms')
            .select('code')
            .eq('code', candidate)
            .maybeSingle();
          if (!exists) {
            code = candidate;
            break;
          }
        }
        if (!code) {
          return jsonResponse(req, 500, { error: '合言葉の生成に失敗しました。再度お試しください。' });
        }
      }

      const hostSecret = randomHex(24);
      const hostSecretHash = await sha256Hex(hostSecret);

      const { error: insertErr } = await supabase.from('p2p_rooms').insert({
        code,
        host_secret_hash: hostSecretHash,
        rule_mode: ruleMode,
        offer,
        host_profile: hostProfile,
        status: 'waiting',
        created_at: nowIso,
        updated_at: nowIso,
        expires_at: expiresAt,
      });

      if (insertErr) {
        if (insertErr.code === '23505') {
          return jsonResponse(req, 409, {
            error: 'この合言葉は現在使用中です。別の合言葉をお試しください。',
          });
        }
        throw new Error(insertErr.message);
      }

      return jsonResponse(req, 201, {
        ok: true,
        code,
        hostSecret,
        ruleMode,
        expiresAt,
      });
    }

    // GET /p2p/rooms/offer?code=...（ゲストによるOffer取得）
    if (req.method === 'GET' && path === '/p2p/rooms/offer') {
      const code = normalizeRoomCode(url.searchParams.get('code'));
      if (!code) {
        return jsonResponse(req, 400, { error: '合言葉を入力してください。' });
      }

      const { data: room, error } = await supabase
        .from('p2p_rooms')
        .select('code, rule_mode, offer, host_profile, status, expires_at')
        .eq('code', code)
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!room || new Date(room.expires_at).getTime() <= Date.now()) {
        if (room) await supabase.from('p2p_rooms').delete().eq('code', code);
        return jsonResponse(req, 404, { error: '指定された合言葉の部屋が見つかりません。' });
      }
      if (room.status !== 'waiting') {
        return jsonResponse(req, 409, { error: 'この部屋はすでに別のプレイヤーが参加済みです。' });
      }

      return jsonResponse(req, 200, {
        ok: true,
        code: room.code,
        ruleMode: room.rule_mode,
        offer: room.offer,
        hostProfile: room.host_profile ?? null,
        expiresAt: room.expires_at,
      });
    }

    // POST /p2p/rooms/answer（ゲストによるAnswer登録）
    if (req.method === 'POST' && path === '/p2p/rooms/answer') {
      const body = await readJsonBody(req);
      if (!body) return jsonResponse(req, 400, { error: 'リクエスト形式が不正です。' });

      const code = normalizeRoomCode(body.code ?? body.roomCode);
      const answer = body.answer ?? body.answerSdp ?? null;
      const guestProfile = body.guestProfile ?? body.profile ?? null;

      if (!code || !answer) {
        return jsonResponse(req, 400, { error: '合言葉または接続情報（Answer）が不足しています。' });
      }
      if (!validateJsonBytes(answer) || !validateJsonBytes(guestProfile)) {
        return jsonResponse(req, 400, { error: '送信データサイズが上限を超えています。' });
      }

      const nowIso = new Date().toISOString();
      const { data: updated, error } = await supabase
        .from('p2p_rooms')
        .update({
          answer,
          guest_profile: guestProfile,
          status: 'answered',
          updated_at: nowIso,
        })
        .eq('code', code)
        .eq('status', 'waiting')
        .gt('expires_at', nowIso)
        .select('code, rule_mode')
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!updated) {
        return jsonResponse(req, 404, {
          error: '部屋が見つからないか、すでに参加済み・期限切れです。',
        });
      }

      return jsonResponse(req, 200, {
        ok: true,
        code: updated.code,
        ruleMode: updated.rule_mode,
      });
    }

    // GET /p2p/rooms/poll?code=...&hostSecret=...（ホストによるAnswerポーリング）
    if (req.method === 'GET' && path === '/p2p/rooms/poll') {
      const code = normalizeRoomCode(url.searchParams.get('code'));
      const hostSecret = String(url.searchParams.get('hostSecret') ?? '').trim();

      if (!code || !hostSecret) {
        return jsonResponse(req, 400, { error: '部屋コードまたは認証情報が不足しています。' });
      }

      const { data: room, error } = await supabase
        .from('p2p_rooms')
        .select('code, host_secret_hash, status, answer, guest_profile, expires_at')
        .eq('code', code)
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!room || new Date(room.expires_at).getTime() <= Date.now()) {
        if (room) await supabase.from('p2p_rooms').delete().eq('code', code);
        return jsonResponse(req, 404, { error: '部屋の有効期限が切れたか、すでに閉じられています。' });
      }

      const candidateHash = await sha256Hex(hostSecret);
      if (!timingSafeEqualHex(candidateHash, room.host_secret_hash)) {
        return jsonResponse(req, 403, { error: '部屋の認証情報が一致しません。' });
      }

      const ready = room.status === 'answered' && Boolean(room.answer);
      return jsonResponse(req, 200, {
        ok: true,
        code: room.code,
        status: room.status,
        ready,
        answer: ready ? room.answer : null,
        guestProfile: ready ? (room.guest_profile ?? null) : null,
      });
    }

    // POST /p2p/rooms/close（ホストによる部屋クローズ・削除）
    if (req.method === 'POST' && path === '/p2p/rooms/close') {
      const body = await readJsonBody(req);
      const code = normalizeRoomCode(body?.code ?? body?.roomCode);
      const hostSecret = String(body?.hostSecret ?? '').trim();

      if (!code) {
        return jsonResponse(req, 200, { ok: true });
      }

      const { data: room } = await supabase
        .from('p2p_rooms')
        .select('host_secret_hash')
        .eq('code', code)
        .maybeSingle();

      if (room && hostSecret) {
        const candidateHash = await sha256Hex(hostSecret);
        if (timingSafeEqualHex(candidateHash, room.host_secret_hash)) {
          await supabase.from('p2p_rooms').delete().eq('code', code);
        }
      }

      return jsonResponse(req, 200, { ok: true });
    }

    return jsonResponse(req, 404, { error: 'Not Found' });
  } catch (err) {
    console.error('[game-api error]', err);
    return jsonResponse(req, 500, { error: 'サーバーエラーが発生しました。' });
  }
});
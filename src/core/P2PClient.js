/**
 * core/P2PClient.js
 * WebRTC DataChannel による 1vs1 オンライン対戦用 P2P クライアント
 *
 * - シグナリング（Offer / Answer SDP 交換）のみ game-api を使用
 * - 接続後はサーバーを経由せず、ブラウザ間で直接通信する
 * - 2チャネル構成:
 *   - ctrl  (reliable / ordered)   : hello, match制御, 得点イベント, リマッチ, 切断通知
 *   - state (unreliable / maxRetransmits: 0) : 入力送信(Guest->Host), スナップショット(Host->Guest)
 */

const DEFAULT_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];

const ICE_GATHER_TIMEOUT_MS = 3500;
const POLL_INTERVAL_MS = 1200;
const CONNECT_TIMEOUT_MS = 16000;
const PING_INTERVAL_MS = 2000;
const HEARTBEAT_TIMEOUT_MS = 8500;
const DISCONNECT_GRACE_MS = 4000;
const MAX_UNRELIABLE_BUFFERED_BYTES = 65536;

export class P2PClient {
  /**
   * @param {object} options
   * @param {string} options.apiBaseUrl - Supabase Edge Function `game-api` のベースURL
   * @param {string} [options.apiKey] - 必要に応じて Supabase anon key（apikeyヘッダ用）
   * @param {() => (string|null)} [options.getAuthToken] - ログイン中セッショントークン取得関数
   * @param {RTCIceServer[]} [options.iceServers] - カスタムICEサーバー配列
   */
  constructor(options = {}) {
    this.apiBaseUrl = String(options.apiBaseUrl || '').replace(/\/+$/, '');
    this.apiKey = options.apiKey || '';
    this.getAuthToken = typeof options.getAuthToken === 'function' ? options.getAuthToken : () => null;
    this.iceServers = Array.isArray(options.iceServers) && options.iceServers.length > 0
      ? options.iceServers
      : DEFAULT_ICE_SERVERS;

    // セッション状態
    this.role = null; // 'host' | 'guest' | null
    this.status = 'idle'; // idle | creating | waiting | joining | connecting | connected | disconnected | error
    this.roomCode = null;
    this.hostSecret = null;
    this.ruleMode = 'training';
    this.localProfile = null;
    this.peerProfile = null;

    // WebRTC オブジェクト
    this.pc = null;
    this.ctrlChannel = null;
    this.stateChannel = null;

    // タイマー・制御トークン
    this._sessionGen = 0;
    this._pollTimer = null;
    this._connectTimer = null;
    this._pingTimer = null;
    this._graceTimer = null;
    this._helloSent = false;
    this._roomClosedOnServer = false;

    // 通信品質・連番管理
    this.rttMs = null;
    this._lastRecvAt = 0;
    this._sendSeq = 0;
    this._lastRecvSeqByType = Object.create(null);

    // コールバック
    this.onStatusChange = null; // (status, detail) => void
    this.onMessage = null;      // (type, payload, meta) => void
    this.onPeerHello = null;    // (peerProfile) => void
    this.onRttUpdate = null;    // (rttMs) => void
    this.onDisconnect = null;   // (reason) => void

    this._handlePageHide = this._onPageHide.bind(this);
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', this._handlePageHide);
    }
  }

  get isConnected() {
    return (
      this.status === 'connected' &&
      this.ctrlChannel?.readyState === 'open' &&
      this.stateChannel?.readyState === 'open'
    );
  }

  get isHost() {
    return this.role === 'host';
  }

  get isGuest() {
    return this.role === 'guest';
  }

  /**
   * 外部設定の更新（API URL 等を後から差し替えたい場合）
   */
  configure({ apiBaseUrl, apiKey, getAuthToken } = {}) {
    if (apiBaseUrl !== undefined) {
      this.apiBaseUrl = String(apiBaseUrl || '').replace(/\/+$/, '');
    }
    if (apiKey !== undefined) {
      this.apiKey = apiKey || '';
    }
    if (typeof getAuthToken === 'function') {
      this.getAuthToken = getAuthToken;
    }
  }

  /**
   * Host: 部屋を作成して待機を開始する
   * @param {object} params
   * @param {string} [params.code] - 任意の合言葉（空ならサーバーが5桁自動発行）
   * @param {'training'|'flat'} [params.ruleMode='training']
   * @param {object} [params.profile] - { playerName, equippedTitleId, roster, ... }
   * @returns {Promise<{ code: string, ruleMode: string, expiresAt: string }>}
   */
  async createRoom({ code = '', ruleMode = 'training', profile = {} } = {}) {
    this._assertApiConfigured();
    this._resetInternal({ notifyPeer: false, closeRemoteRoom: true });

    const gen = ++this._sessionGen;
    this.role = 'host';
    this.ruleMode = ruleMode === 'flat' ? 'flat' : 'training';
    this.localProfile = { ...profile };
    this._setStatus('creating', { message: '対戦ルームを作成しています...' });

    try {
      const pc = this._createPeerConnection(gen);

      // Host 側が 2 本の DataChannel を生成
      const ctrl = pc.createDataChannel('ctrl', { ordered: true });
      const state = pc.createDataChannel('state', { ordered: false, maxRetransmits: 0 });
      this._attachDataChannel(ctrl, 'ctrl', gen);
      this._attachDataChannel(state, 'state', gen);

      const offer = await pc.createOffer();
      if (gen !== this._sessionGen) throw new Error('CANCELLED');
      await pc.setLocalDescription(offer);
      await this._waitForIceGathering(pc, gen);
      if (gen !== this._sessionGen) throw new Error('CANCELLED');

      const localDesc = pc.localDescription;
      if (!localDesc?.sdp) {
        throw new Error('通信情報(Offer)の生成に失敗しました。');
      }

      const hostName = String(profile?.playerName || 'HOST').trim().slice(0, 16) || 'HOST';
      const res = await this._apiFetch('/p2p/rooms', {
        method: 'POST',
        body: {
          code: String(code || '').trim(),
          ruleMode: this.ruleMode,
          hostName,
          offer: { type: localDesc.type, sdp: localDesc.sdp },
        },
      });
      if (gen !== this._sessionGen) {
        // 作成途中でキャンセルされた場合はサーバー側の部屋を即削除
        this._closeRoomOnServer(res.code, res.hostSecret, false);
        throw new Error('CANCELLED');
      }

      this.roomCode = res.code;
      this.hostSecret = res.hostSecret;
      this.ruleMode = res.ruleMode || this.ruleMode;
      this._roomClosedOnServer = false;

      this._setStatus('waiting', {
        code: this.roomCode,
        ruleMode: this.ruleMode,
        expiresAt: res.expiresAt,
        message: '対戦相手の参加を待っています...',
      });

      this._startHostPolling(gen);

      return {
        code: this.roomCode,
        ruleMode: this.ruleMode,
        expiresAt: res.expiresAt,
      };
    } catch (err) {
      if (err?.message === 'CANCELLED') {
        return { cancelled: true };
      }
      this._handleFatalError(gen, err?.message || 'ルームの作成に失敗しました。');
      throw err;
    }
  }

  /**
   * Guest: 合言葉で部屋へ参加する
   * @param {object} params
   * @param {string} params.code - 合言葉
   * @param {object} [params.profile] - { playerName, equippedTitleId, roster, ... }
   * @returns {Promise<{ code: string, ruleMode: string, hostName: string }>}
   */
  async joinRoom({ code = '', profile = {} } = {}) {
    this._assertApiConfigured();
    const normalizedCode = String(code || '').trim();
    if (!normalizedCode) {
      throw new Error('合言葉を入力してください。');
    }

    this._resetInternal({ notifyPeer: false, closeRemoteRoom: true });

    const gen = ++this._sessionGen;
    this.role = 'guest';
    this.localProfile = { ...profile };
    this._setStatus('joining', { message: '対戦ルームを検索しています...' });

    try {
      const offerRes = await this._apiFetch(
        `/p2p/rooms/offer?code=${encodeURIComponent(normalizedCode)}`,
        { method: 'GET' }
      );
      if (gen !== this._sessionGen) throw new Error('CANCELLED');

      this.roomCode = offerRes.code;
      this.ruleMode = offerRes.ruleMode === 'flat' ? 'flat' : 'training';

      this._setStatus('connecting', {
        code: this.roomCode,
        ruleMode: this.ruleMode,
        hostName: offerRes.hostName,
        message: 'ホストと直接接続しています...',
      });

      const pc = this._createPeerConnection(gen);
      pc.ondatachannel = (ev) => {
        if (gen !== this._sessionGen) return;
        const ch = ev.channel;
        if (ch.label === 'ctrl' || ch.label === 'state') {
          this._attachDataChannel(ch, ch.label, gen);
        }
      };

      await pc.setRemoteDescription(new RTCSessionDescription(offerRes.offer));
      if (gen !== this._sessionGen) throw new Error('CANCELLED');

      const answer = await pc.createAnswer();
      if (gen !== this._sessionGen) throw new Error('CANCELLED');
      await pc.setLocalDescription(answer);
      await this._waitForIceGathering(pc, gen);
      if (gen !== this._sessionGen) throw new Error('CANCELLED');

      const localDesc = pc.localDescription;
      if (!localDesc?.sdp) {
        throw new Error('通信情報(Answer)の生成に失敗しました。');
      }

      const guestName = String(profile?.playerName || 'GUEST').trim().slice(0, 16) || 'GUEST';
      await this._apiFetch('/p2p/rooms/answer', {
        method: 'POST',
        body: {
          code: this.roomCode,
          guestName,
          answer: { type: localDesc.type, sdp: localDesc.sdp },
        },
      });
      if (gen !== this._sessionGen) throw new Error('CANCELLED');

      this._startConnectTimeout(gen);

      return {
        code: this.roomCode,
        ruleMode: this.ruleMode,
        hostName: offerRes.hostName || 'HOST',
      };
    } catch (err) {
      if (err?.message === 'CANCELLED') {
        return { cancelled: true };
      }
      this._handleFatalError(gen, err?.message || 'ルームへの参加に失敗しました。');
      throw err;
    }
  }

  /**
   * 待機・接続のキャンセルまたは試合終了後の切断
   */
  disconnect(reason = '') {
    const wasConnected = this.status === 'connected';
    this._sessionGen++;
    this._resetInternal({ notifyPeer: wasConnected, closeRemoteRoom: true, leaveReason: reason });
    this._setStatus('idle', { reason });
  }

  /**
   * 信頼配送チャネル（ctrl）でメッセージ送信
   * 試合開始・得点・リマッチ・イベントなど確実性が必要な通信用
   */
  sendReliable(type, payload = null) {
    if (!this.ctrlChannel || this.ctrlChannel.readyState !== 'open') {
      return false;
    }
    try {
      this.ctrlChannel.send(JSON.stringify({ t: type, p: payload }));
      return true;
    } catch (err) {
      console.warn('[P2PClient] sendReliable failed:', err);
      return false;
    }
  }

  /**
   * 低遅延チャネル（state）でメッセージ送信
   * 入力・スナップショットなど毎フレーム〜30Hz更新する通信用
   */
  sendUnreliable(type, payload = null) {
    if (!this.stateChannel || this.stateChannel.readyState !== 'open') {
      return false;
    }
    if (this.stateChannel.bufferedAmount > MAX_UNRELIABLE_BUFFERED_BYTES) {
      // 回線が詰まっている場合は古いフレームを破棄して最新フレームを優先
      return false;
    }
    try {
      const seq = ++this._sendSeq;
      this.stateChannel.send(JSON.stringify({ t: type, s: seq, p: payload }));
      return true;
    } catch (err) {
      console.warn('[P2PClient] sendUnreliable failed:', err);
      return false;
    }
  }

  // ===== 用途別ショートハンド =====

  sendInput(inputPayload) {
    return this.sendUnreliable('input', inputPayload);
  }

  sendSnapshot(snapshotPayload) {
    return this.sendUnreliable('snapshot', snapshotPayload);
  }

  sendMatchEvent(eventName, data = null) {
    return this.sendReliable('match_event', { event: eventName, data });
  }

  destroy() {
    this.disconnect('destroyed');
    if (typeof window !== 'undefined') {
      window.removeEventListener('pagehide', this._handlePageHide);
    }
  }

  // ============================================================================
  // 内部処理
  // ============================================================================

  _assertApiConfigured() {
    if (!this.apiBaseUrl) {
      throw new Error('P2PシグナリングのAPI URLが設定されていません。');
    }
    if (typeof RTCPeerConnection === 'undefined') {
      throw new Error('このブラウザは WebRTC オンライン対戦に対応していません。');
    }
  }

  _setStatus(status, detail = {}) {
    this.status = status;
    if (typeof this.onStatusChange === 'function') {
      try {
        this.onStatusChange(status, detail);
      } catch (err) {
        console.error('[P2PClient] onStatusChange error:', err);
      }
    }
  }

  _createPeerConnection(gen) {
    const pc = new RTCPeerConnection({
      iceServers: this.iceServers,
      iceCandidatePoolSize: 2,
    });
    this.pc = pc;

    pc.onconnectionstatechange = () => {
      if (gen !== this._sessionGen) return;
      const st = pc.connectionState;
      if (st === 'connected') {
        this._clearGraceTimer();
      } else if (st === 'disconnected') {
        // 一時的な瞬断の可能性があるため猶予タイマーを挟む
        this._startDisconnectGrace(gen, '通信が不安定になり切断されました。');
      } else if (st === 'failed') {
        const msg = this.status === 'connected'
          ? '対戦相手との接続が切断されました。'
          : 'P2P直接接続に失敗しました（ネットワーク環境やファイアウォールにより制限されている可能性があります）。';
        this._triggerDisconnect(gen, msg);
      } else if (st === 'closed') {
        if (this.status === 'connected') {
          this._triggerDisconnect(gen, '接続が終了しました。');
        }
      }
    };

    pc.oniceconnectionstatechange = () => {
      if (gen !== this._sessionGen) return;
      const st = pc.iceConnectionState;
      if (st === 'connected' || st === 'completed') {
        this._clearGraceTimer();
      } else if (st === 'failed') {
        const msg = this.status === 'connected'
          ? '対戦相手との通信経路が切断されました。'
          : 'P2P直接接続を確立できませんでした（回線環境を変更してお試しください）。';
        this._triggerDisconnect(gen, msg);
      }
    };

    return pc;
  }

  _attachDataChannel(channel, kind, gen) {
    if (kind === 'ctrl') {
      this.ctrlChannel = channel;
    } else {
      this.stateChannel = channel;
    }

    channel.onopen = () => {
      if (gen !== this._sessionGen) return;
      this._checkBothChannelsOpen(gen);
    };

    channel.onmessage = (ev) => {
      if (gen !== this._sessionGen) return;
      this._handleIncomingRaw(ev.data, kind, gen);
    };

    channel.onerror = (ev) => {
      if (gen !== this._sessionGen) return;
      console.warn(`[P2PClient] DataChannel(${kind}) error:`, ev);
    };

    channel.onclose = () => {
      if (gen !== this._sessionGen) return;
      if (this.status === 'connected') {
        this._triggerDisconnect(gen, '対戦相手との接続が切れました。');
      }
    };
  }

  _checkBothChannelsOpen(gen) {
    if (
      this.ctrlChannel?.readyState !== 'open' ||
      this.stateChannel?.readyState !== 'open'
    ) {
      return;
    }

    this._clearConnectTimer();
    this._clearPollTimer();
    this._lastRecvAt = Date.now();

    // P2P 開通直後にシグナリング用レコードを掃除
    if (this.role === 'host' && this.roomCode && this.hostSecret && !this._roomClosedOnServer) {
      this._roomClosedOnServer = true;
      this._closeRoomOnServer(this.roomCode, this.hostSecret, false);
    }

    this._setStatus('connected', {
      code: this.roomCode,
      role: this.role,
      ruleMode: this.ruleMode,
      message: '接続完了！',
    });

    // 双方のプロフィール・ルール情報を交換
    if (!this._helloSent) {
      this._helloSent = true;
      this.sendReliable('__hello', {
        role: this.role,
        ruleMode: this.ruleMode,
        profile: this.localProfile || {},
      });
    }

    this._startHeartbeat(gen);
  }

  _handleIncomingRaw(raw, kind, gen) {
    this._lastRecvAt = Date.now();
    if (typeof raw !== 'string') return;

    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (!msg || typeof msg.t !== 'string') return;

    const type = msg.t;
    const payload = msg.p;

    // 内部制御メッセージ
    if (type === '__ping') {
      this.sendReliable('__pong', { ts: payload?.ts ?? 0 });
      return;
    }
    if (type === '__pong') {
      const sentTs = Number(payload?.ts);
      if (Number.isFinite(sentTs) && sentTs > 0) {
        const sampleRtt = Math.max(0, Math.round(performance.now() - sentTs));
        this.rttMs = this.rttMs === null
          ? sampleRtt
          : Math.round(this.rttMs * 0.7 + sampleRtt * 0.3);
        if (typeof this.onRttUpdate === 'function') {
          this.onRttUpdate(this.rttMs);
        }
      }
      return;
    }
    if (type === '__hello') {
      this.peerProfile = payload?.profile || {};
      if (typeof this.onPeerHello === 'function') {
        try {
          this.onPeerHello({
            role: payload?.role || (this.role === 'host' ? 'guest' : 'host'),
            ruleMode: payload?.ruleMode || this.ruleMode,
            profile: this.peerProfile,
          });
        } catch (err) {
          console.error('[P2PClient] onPeerHello error:', err);
        }
      }
      return;
    }
    if (type === '__leave') {
      const reason = payload?.reason || '対戦相手が退室しました。';
      this._triggerDisconnect(gen, reason);
      return;
    }

    // 非信頼チャネルは順序逆転した古いパケットを破棄
    if (kind === 'state' && typeof msg.s === 'number') {
      const lastSeq = this._lastRecvSeqByType[type] || 0;
      if (msg.s <= lastSeq) return;
      this._lastRecvSeqByType[type] = msg.s;
    }

    if (typeof this.onMessage === 'function') {
      try {
        this.onMessage(type, payload, { channel: kind, seq: msg.s ?? null });
      } catch (err) {
        console.error('[P2PClient] onMessage error:', err);
      }
    }
  }

  _waitForIceGathering(pc, gen) {
    if (pc.iceGatheringState === 'complete') {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', onStateChange);
        pc.removeEventListener('icecandidate', onCandidate);
        resolve();
      };

      const onStateChange = () => {
        if (gen !== this._sessionGen || pc.iceGatheringState === 'complete') {
          done();
        }
      };

      const onCandidate = (ev) => {
        if (gen !== this._sessionGen || ev.candidate === null) {
          done();
        }
      };

      const timer = setTimeout(done, ICE_GATHER_TIMEOUT_MS);
      pc.addEventListener('icegatheringstatechange', onStateChange);
      pc.addEventListener('icecandidate', onCandidate);
    });
  }

  _startHostPolling(gen) {
    this._clearPollTimer();

    const pollOnce = async () => {
      if (gen !== this._sessionGen || !this.roomCode || !this.hostSecret) return;

      try {
        const res = await this._apiFetch(
          `/p2p/rooms/poll?code=${encodeURIComponent(this.roomCode)}&hostSecret=${encodeURIComponent(this.hostSecret)}`,
          { method: 'GET' }
        );
        if (gen !== this._sessionGen) return;

        if (res.status === 'answered' && res.answer) {
          this._clearPollTimer();
          this._setStatus('connecting', {
            code: this.roomCode,
            guestName: res.guestName || 'GUEST',
            message: `${res.guestName || '対戦相手'} と接続しています...`,
          });

          await this.pc.setRemoteDescription(new RTCSessionDescription(res.answer));
          if (gen !== this._sessionGen) return;
          this._startConnectTimeout(gen);
          return;
        }
      } catch (err) {
        if (gen !== this._sessionGen) return;
        // 404（期限切れ）など致命的エラー時は終了
        if (err?.status === 404 || err?.status === 403) {
          this._handleFatalError(gen, err.message || 'ルームの有効期限が切れました。');
          return;
        }
        // 一時的なネットワークエラーは次回ポーリングで再試行
        console.warn('[P2PClient] poll retry:', err?.message || err);
      }

      if (gen === this._sessionGen) {
        this._pollTimer = setTimeout(pollOnce, POLL_INTERVAL_MS);
      }
    };

    this._pollTimer = setTimeout(pollOnce, POLL_INTERVAL_MS);
  }

  _startConnectTimeout(gen) {
    this._clearConnectTimer();
    this._connectTimer = setTimeout(() => {
      if (gen !== this._sessionGen || this.status === 'connected') return;
      this._triggerDisconnect(
        gen,
        'P2P接続がタイムアウトしました。通信環境やファイアウォール設定をご確認ください。'
      );
    }, CONNECT_TIMEOUT_MS);
  }

  _startHeartbeat(gen) {
    this._clearPingTimer();
    this._pingTimer = setInterval(() => {
      if (gen !== this._sessionGen || this.status !== 'connected') {
        this._clearPingTimer();
        return;
      }

      if (Date.now() - this._lastRecvAt > HEARTBEAT_TIMEOUT_MS) {
        this._triggerDisconnect(gen, '通信がタイムアウトしました。');
        return;
      }

      this.sendReliable('__ping', { ts: performance.now() });
    }, PING_INTERVAL_MS);
  }

  _startDisconnectGrace(gen, reason) {
    if (this._graceTimer) return;
    this._graceTimer = setTimeout(() => {
      this._graceTimer = null;
      if (gen !== this._sessionGen) return;
      const st = this.pc?.connectionState;
      if (st !== 'connected') {
        this._triggerDisconnect(gen, reason);
      }
    }, DISCONNECT_GRACE_MS);
  }

  _triggerDisconnect(gen, reason) {
    if (gen !== this._sessionGen) return;
    this._sessionGen++;
    this._resetInternal({ notifyPeer: false, closeRemoteRoom: true });
    this._setStatus('disconnected', { reason });
    if (typeof this.onDisconnect === 'function') {
      try {
        this.onDisconnect(reason);
      } catch (err) {
        console.error('[P2PClient] onDisconnect error:', err);
      }
    }
  }

  _handleFatalError(gen, message) {
    if (gen !== this._sessionGen) return;
    this._sessionGen++;
    this._resetInternal({ notifyPeer: false, closeRemoteRoom: true });
    this._setStatus('error', { message });
  }

  _resetInternal({ notifyPeer = false, closeRemoteRoom = true, leaveReason = '' } = {}) {
    this._clearPollTimer();
    this._clearConnectTimer();
    this._clearPingTimer();
    this._clearGraceTimer();

    if (notifyPeer && this.ctrlChannel?.readyState === 'open') {
      try {
        this.ctrlChannel.send(JSON.stringify({
          t: '__leave',
          p: { reason: leaveReason || '対戦相手が退室しました。' },
        }));
      } catch {
        // ignore
      }
    }

    if (
      closeRemoteRoom &&
      this.role === 'host' &&
      this.roomCode &&
      this.hostSecret &&
      !this._roomClosedOnServer
    ) {
      this._roomClosedOnServer = true;
      this._closeRoomOnServer(this.roomCode, this.hostSecret, false);
    }

    if (this.ctrlChannel) {
      this.ctrlChannel.onopen = null;
      this.ctrlChannel.onmessage = null;
      this.ctrlChannel.onerror = null;
      this.ctrlChannel.onclose = null;
      try { this.ctrlChannel.close(); } catch { /* ignore */ }
      this.ctrlChannel = null;
    }

    if (this.stateChannel) {
      this.stateChannel.onopen = null;
      this.stateChannel.onmessage = null;
      this.stateChannel.onerror = null;
      this.stateChannel.onclose = null;
      try { this.stateChannel.close(); } catch { /* ignore */ }
      this.stateChannel = null;
    }

    if (this.pc) {
      this.pc.onconnectionstatechange = null;
      this.pc.oniceconnectionstatechange = null;
      this.pc.ondatachannel = null;
      try { this.pc.close(); } catch { /* ignore */ }
      this.pc = null;
    }

    this.role = null;
    this.roomCode = null;
    this.hostSecret = null;
    this.peerProfile = null;
    this.rttMs = null;
    this._helloSent = false;
    this._sendSeq = 0;
    this._lastRecvSeqByType = Object.create(null);
  }

  _clearPollTimer() {
    if (this._pollTimer) {
      clearTimeout(this._pollTimer);
      this._pollTimer = null;
    }
  }

  _clearConnectTimer() {
    if (this._connectTimer) {
      clearTimeout(this._connectTimer);
      this._connectTimer = null;
    }
  }

  _clearPingTimer() {
    if (this._pingTimer) {
      clearInterval(this._pingTimer);
      this._pingTimer = null;
    }
  }

  _clearGraceTimer() {
    if (this._graceTimer) {
      clearTimeout(this._graceTimer);
      this._graceTimer = null;
    }
  }

  _onPageHide() {
    if (this.role === 'host' && this.roomCode && this.hostSecret && !this._roomClosedOnServer) {
      this._roomClosedOnServer = true;
      this._closeRoomOnServer(this.roomCode, this.hostSecret, true);
    }
  }

  _buildHeaders(hasBody = false) {
    const headers = {};
    if (hasBody) {
      headers['Content-Type'] = 'application/json';
    }
    if (this.apiKey) {
      headers['apikey'] = this.apiKey;
    }
    const token = this.getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  async _apiFetch(path, { method = 'GET', body = null } = {}) {
    const url = `${this.apiBaseUrl}${path}`;
    const hasBody = body !== null && method !== 'GET';
    const res = await fetch(url, {
      method,
      headers: this._buildHeaders(hasBody),
      body: hasBody ? JSON.stringify(body) : undefined,
    });

    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }

    if (!res.ok) {
      const err = new Error(data?.error || `通信エラー (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  _closeRoomOnServer(code, hostSecret, useKeepalive = false) {
    if (!this.apiBaseUrl || !code || !hostSecret) return;
    try {
      fetch(`${this.apiBaseUrl}/p2p/rooms/close`, {
        method: 'POST',
        headers: this._buildHeaders(true),
        body: JSON.stringify({ code, hostSecret }),
        keepalive: Boolean(useKeepalive),
      }).catch(() => {});
    } catch {
      // ignore
    }
  }
}
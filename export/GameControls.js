/**
 * GameControls.js — 『超電脳！セパタクローONLINE』の操作一式（この1ファイルで完結）
 *
 * 依存なし（import・画像・CSSファイル・Three.js 不要）。ブラウザの ES Modules で動作。
 * 操作の受付・ボタン表示・操作方向の計算までを担当し、キャラやボールの処理は
 * コールバックを受け取ったゲーム側で行う。横画面スマホ＋PCキーボード/マウス対応。
 *
 * ────────────────────────────────────────────────────────────
 * 1. 操作一覧（setMode で場面を切り替える）
 * ────────────────────────────────────────────────────────────
 *  mode          スマホ                             PC                         呼ばれるもの
 *  共通          左半面ドラッグ=移動                WASD / 矢印                getMoveVector()
 *  'serve' wait  画面タップ or 上下スワイプ         SPACE / J / K              onServeToss
 *  'serve' kick  上スワイプ=サーブ（左右=コース、   ドラッグ、                 onServeKick
 *                長さ/速さ=威力）下=フェイント      または SPACE / J / K
 *  'receive_tap' 画面タップ（左下隅は移動用）       クリック / SPACE / J       onReceive
 *  'toss'        右半面を上スワイプ（長さ/遅さ=     右ドラッグ、または         onToss
 *                高さ、左右=コース）                右半面を左ドラッグ
 *  'attack'      [ジャンプ]→空中で[シザース]        K / SPACE →                onJump →
 *                [ローリング]。スティック=狙い      J=シザース L=ローリング    onAttack
 *  'defense'     [RECEIVE][BLOCK][切替]             J / K / SPACE              onReceive / onBlock /
 *                                                                              onSwitchRole
 *  'idle'        アクションなし（移動のみ）
 *
 *  元ゲームの流れ: serve → (相手サーブ)receive_tap → toss → attack → defense → …
 *  serve 中はスマホの全画面がスワイプ受付になり、スティックは使えない。
 *
 * ────────────────────────────────────────────────────────────
 * 2. 使い方
 * ────────────────────────────────────────────────────────────
 *  import { GameControls, stepMovement } from './GameControls.js';
 *
 *  const controls = new GameControls(document.getElementById('app'), {
 *    onServeToss:  () => {},                 // サーブ用トスの要求 → 上がったら setServeState
 *    onServeKick:  ({ aimX, powerRatio, isFeint, fromSwipe }) => {},
 *    onReceive:    (tap) => {},              // tap={clientX,clientY,normX,normY,timestamp}
 *                                            // ボタン/キーの場合は null
 *    onToss:       ({ targetX, targetZ, flightTime, peakY, heightRatio }) => {},
 *    onTossPreview:(tossOrNull) => {},       // スワイプ中のプレビュー（任意）
 *    onJump:       () => {},
 *    onAttack:     ({ type, aimX, aimZ }) => {}, // type: 'scissors' | 'rolling'
 *    onBlock:      () => {},
 *    onSwitchRole: () => {},
 *  });
 *
 *  // 場面が変わったとき
 *  controls.setMode('serve');
 *  controls.setServeState({ phase: 'wait', isPlayerServing: true }); // トス後は phase: 'toss'
 *
 *  // 毎フレーム（dt は秒）
 *  controls.update(dt);
 *  stepMovement(player, controls.getMoveVector(), dt);   // player={position:{x,z},velocity:{x,z}}
 *  // attack 中は必須: 渡さないと空中技ボタンが有効にならない
 *  controls.setAttackState({ ballHeight, inReach, isAirborne, jumpProgress });
 *  // defense 中（任意）: ボタンの見た目用
 *  controls.setDefenseState({ inBlockZone, activeRole });
 *
 *  controls.dispose();   // 破棄
 *
 *  ・渡す要素（#app など）は画面全体を覆うこと。左右の判定は window の幅で行う。
 *  ・HTML に <meta name="viewport" content="width=device-width, initial-scale=1.0,
 *    maximum-scale=1.0, user-scalable=no, viewport-fit=cover"> を入れること。
 *
 * ────────────────────────────────────────────────────────────
 * 3. 値の意味
 * ────────────────────────────────────────────────────────────
 *  移動: x=右+ / z=手前+（奥が -z）、magnitude 0〜1。
 *  aimX: -1(左)〜+1(右)。 aimZ: +1(奥)〜-1(手前)。
 *  aim はスティックを離しても 0.45 秒保持される（指を離してからボタンを押せるように）。
 *  targetX/targetZ/peakY はメートル。targetZ はネット(0)からの距離。別ゲームでは TOSS を変更。
 *  powerRatio: 通常 0.5〜1.0、フェイント 0〜1（大きいほど手前に落とす）、ボタン/キーは固定 0.84。
 *
 *  調整する場所: TOSS / ATTACK_HEIGHT / MOVE / AIM（下の定数）、
 *  スティック径と遊びは InputAdapter の _calcStickRadius / deadzone、
 *  スワイプの最短距離は swipeState.minUpDist、感度は _evaluateServeSwipe / _evaluateTossSwipe。
 *
 * ────────────────────────────────────────────────────────────
 * 4. ゲーム側で行う判定（このファイルには含まない。元ゲームの値）
 * ────────────────────────────────────────────────────────────
 *  ・届く距離: レシーブ 1.0m / サーブレシーブ 1.55m / トス 1.0m / アタック 1.75m
 *  ・レシーブ受付: 着弾まで 0.28 秒以内（サーブは 0.34 秒以内）。0.12 秒前が最良
 *  ・サーブレシーブのタップ位置: ボールから max(76px, 短辺×0.20) 以内。
 *    PERFECT は max(36px, 短辺×0.095) 以内
 *  ・トスは先行入力。スワイプ結果を保持し、ボールが届いた時点で実行
 *  ・インパクトまで: シザース 0.12 秒 / ローリング 0.29 秒
 *  ・ブロック可能: ネットから 1.3m 未満
 *  ・サーブ中とジャンプ/アタック中は移動入力を無視
 */

/* ==========================================================================
 * 調整用定数（元ゲームと同じ値）
 * ========================================================================== */

export const TOSS = {
  QUICK_TIME: 0.75, // 低いトスの滞空秒
  QUICK_PEAK_Y: 2.3, // 低いトスの最高点(m)
  LOB_TIME: 1.55,
  LOB_PEAK_Y: 4.2,
  TARGET_X_MAX: 2.2, // 左右コースの最大幅(m)
};

/** 空中技を出せるボールの高さ(m) */
export const ATTACK_HEIGHT = {
  SCISSORS: { minHeight: 1.45, maxHeight: 3.85 },
  ROLLING: { minHeight: 2.5, maxHeight: 4.5 },
};

export const MOVE = {
  SPEED_BASE: 2.75, // 最高速(m/s) = BASE + spd/100 * SCALE
  SPEED_SCALE: 3.2,
  ACCEL_BASE: 7.5, // 追従の速さ = BASE + spd/100 * SCALE
  ACCEL_SCALE: 9.5,
};

export const AIM = {
  HOLD_TIME: 0.45, // スティックを離した後に狙いを保持する秒数
  DEADZONE: 0.15,
  BUTTON_SERVE_POWER: 0.84,
};

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

/**
 * 元ゲームと同じ加減速で移動させる（position / velocity を直接更新）
 * @param {{ position: {x:number,z:number}, velocity: {x:number,z:number} }} body
 * @param {{ x: number, z: number }} moveVec getMoveVector() の戻り値
 * @param {number} dt 秒
 * @param {number} [spd=65] 素早さ 30〜100
 */
export function stepMovement(body, moveVec, dt, spd = 65) {
  if (dt <= 0) return;
  const s = clamp(spd, 30, 100) / 100;
  const maxSpeed = MOVE.SPEED_BASE + s * MOVE.SPEED_SCALE;
  const alpha = 1 - Math.exp(-(MOVE.ACCEL_BASE + s * MOVE.ACCEL_SCALE) * dt);
  body.velocity.x += (moveVec.x * maxSpeed - body.velocity.x) * alpha;
  body.velocity.z += (moveVec.z * maxSpeed - body.velocity.z) * alpha;
  body.position.x += body.velocity.x * dt;
  body.position.z += body.velocity.z * dt;
}

/** ボールの高さと跳躍力(attackerStats.JMP、省略時65)から出せる技を判定 */
function getAttackAvailability(ballHeight, attackerStats = null) {
  const h = Number.isFinite(ballHeight) ? ballHeight : 0;
  const jmp = clamp((Number.isFinite(attackerStats?.JMP) ? attackerStats.JMP : 65) / 100, 0.3, 1);
  const bonus = Math.max(0, (jmp - 0.6) * 0.85);
  const { SCISSORS, ROLLING } = ATTACK_HEIGHT;
  const rollingMin = ROLLING.minHeight - clamp((jmp - 0.75) * 0.35, 0, 0.12);
  return {
    ballHeight: h,
    scissors: h >= SCISSORS.minHeight && h <= SCISSORS.maxHeight + bonus * 0.7,
    rolling: h >= rollingMin && h <= Math.min(4.5, ROLLING.maxHeight + bonus),
  };
}

/* ==========================================================================
 * GameControls: 通常はこのクラスだけを使う
 * ========================================================================== */

export class GameControls {
  /**
   * @param {HTMLElement} target 画面全体を覆うゲーム要素
   * @param {Object} [callbacks] 冒頭コメントの「使い方」を参照
   */
  constructor(target, callbacks = {}) {
    this.target = target;
    this.callbacks = callbacks;
    this.mode = 'idle';
    this._servePhase = 'wait';
    this._canServe = false;
    this._aim = { x: 0, z: 0, holdTimer: 0 };

    // ブラウザ標準のスクロール・選択・右クリックメニューを止める
    Object.assign(target.style, {
      touchAction: 'none',
      userSelect: 'none',
      webkitUserSelect: 'none',
      webkitTouchCallout: 'none',
    });
    this._onContextMenu = (e) => e.preventDefault();
    window.addEventListener('contextmenu', this._onContextMenu);

    this.buttons = new ActionButtons({
      onServeAction: () => this._serveByButton(),
      onReceive: () => this._emit('onReceive', null),
      onJump: () => this._emit('onJump'),
      onAttack: (type) => this._emit('onAttack', { type, ...this.getAim() }),
      onBlock: () => this._emit('onBlock'),
      onSwitchRole: () => this._emit('onSwitchRole'),
    });

    this.input = new InputAdapter(target);
    this.input.onServeTap = () => this._requestServeToss();
    this.input.onServeSwipe = (serve) => {
      if (this._servePhase === 'wait') {
        this._requestServeToss();
      } else if (this.mode === 'serve' && this._canServe) {
        this._emit('onServeKick', { ...serve, fromSwipe: true });
      }
    };
    this.input.onReceiveTap = (tap) => this._emit('onReceive', tap);
    this.input.onTossSwipe = (toss) => {
      if (this.mode === 'toss') this._emit('onToss', toss);
    };
    this.input.onTossSwipePreview = (toss) => {
      if (this.mode === 'toss') this._emit('onTossPreview', toss);
    };

    this.setMode('idle');
  }

  /** @param {'idle'|'serve'|'receive_tap'|'toss'|'attack'|'defense'} mode */
  setMode(mode) {
    this.mode = mode;
    this.buttons.setMode(mode);
    this._syncGesture();
  }

  /** @param {{ phase: 'wait' | 'toss', isPlayerServing: boolean }} state */
  setServeState({ phase, isPlayerServing }) {
    this._servePhase = phase;
    this._canServe = Boolean(isPlayerServing);
    this.buttons.updateServeState({ phase, isPlayerServing });
    this._syncGesture();
  }

  /** attack 中に毎フレーム呼ぶ。jumpProgress はジャンプ開始0〜着地1 */
  setAttackState({ ballHeight, inReach = true, isAirborne = false, jumpProgress = 0, attackerStats = null }) {
    this.buttons.updateAttackState(ballHeight, inReach, { isAirborne, jumpProgress, attackerStats });
  }

  /** @param {{ inBlockZone: boolean, activeRole?: string }} state activeRole は 'killer'=前衛 / その他=後衛 */
  setDefenseState({ inBlockZone, activeRole }) {
    this.buttons.updateDefenseState(inBlockZone, activeRole);
  }

  /** @returns {{ x: number, z: number, magnitude: number }} */
  getMoveVector() {
    return this.input.getMoveVector();
  }

  /** 毎フレーム呼ぶ（狙い方向の保持に使用） */
  update(dt) {
    const v = this.getMoveVector();
    if (v.magnitude > AIM.DEADZONE) {
      this._aim = { x: v.x, z: v.z, holdTimer: AIM.HOLD_TIME };
    } else {
      this._aim.holdTimer = Math.max(0, this._aim.holdTimer - dt);
    }
  }

  /** @returns {{ aimX: number, aimZ: number }} aimX: 右+ / aimZ: 奥+ */
  getAim() {
    const v = this.getMoveVector();
    const src = v.magnitude <= AIM.DEADZONE && this._aim.holdTimer > 0 ? this._aim : v;
    return { aimX: src.x, aimZ: -src.z };
  }

  dispose() {
    window.removeEventListener('contextmenu', this._onContextMenu);
    this.input.dispose();
    this.buttons.dispose();
  }

  _emit(name, payload) {
    this.callbacks[name]?.(payload);
  }

  _syncGesture() {
    const gesture =
      this.mode === 'serve'
        ? this._canServe ? 'serve' : 'idle'
        : this.mode === 'toss' || this.mode === 'receive_tap' ? this.mode : 'idle';
    this.input.setGestureMode(gesture);
  }

  _requestServeToss() {
    if (this.mode === 'serve' && this._canServe && this._servePhase === 'wait') {
      this._emit('onServeToss');
    }
  }

  _serveByButton() {
    if (this._servePhase === 'wait') {
      this._requestServeToss();
      return;
    }
    this._emit('onServeKick', {
      aimX: this.getMoveVector().x,
      powerRatio: AIM.BUTTON_SERVE_POWER,
      isFeint: false,
      fromSwipe: false,
    });
  }
}

/* ==========================================================================
 * InputAdapter: スティック・スワイプ・タップ（元ゲームの src/core/InputAdapter.js と同一）
 * ========================================================================== */

/**
 * マルチタッチ完全分離（pointerId管理）入力アダプター
 * - 左半面: フローティング仮想ジョイスティック（押した位置が中心）
 * - 右半面 / 画面タップ: 試合フェーズに応じた自動切替
 *   1) 'toss'        : 上方向スワイプによる2タッチ目トス制御（距離/速度 → クイック〜ハイロブ、横 → コース）
 *   2) 'serve'       : 上方向スワイプによるホースサーブ発射（横 → 狙いコース、速度/距離 → 威力）
 *                      ※ SERVE_WAIT 中の単タップでトス要求コールバックも発火
 *   3) 'receive_tap' : 相手サーブに対する画面タップ式レシーブ（即反応＋波紋エフェクト）
 * - PCフォールバック: WASD/矢印移動 ＋ 右ドラッグ（または右半面左ドラッグ）でスワイプ、クリックでタップ
 */
export class InputAdapter {
  /**
   * @param {HTMLElement} targetElement
   */
  constructor(targetElement) {
    this.target = targetElement;

    // 左スティック設定
    this.maxRadius = this._calcStickRadius();
    this.deadzone = 0.1;

    // pointerId 分離管理
    this.leftPointerId = null;
    this.rightPointerId = null;

    this.stickOrigin = { x: 0, y: 0 };
    this.stickVector = { x: 0, z: 0 };

    // 右半面ジェスチャーモード: 'toss' | 'serve' | 'receive_tap' | 'idle'
    this.gestureMode = 'toss';

    // 右半面スワイプ状態
    this.swipeState = {
      active: false,
      modeAtStart: 'toss',
      startX: 0,
      startY: 0,
      currX: 0,
      currY: 0,
      startTime: 0,
      minUpDist: 28,
    };

    // キーボード入力状態
    this.keys = new Set();

    // コールバックフック
    /** @type {((tossData: Object) => void) | null} */
    this.onTossSwipe = null;
    /** @type {((tossData: Object | null) => void) | null} */
    this.onTossSwipePreview = null;
    /** @type {((serveData: Object) => void) | null} */
    this.onServeSwipe = null;
    /** @type {(() => void) | null} */
    this.onServeTap = null;
    /** @type {((tapData: { clientX: number, clientY: number, normX: number, normY: number, timestamp: number }) => void) | null} */
    this.onReceiveTap = null;

    this._createJoystickUI();
    this._createSwipeGuideUI();
    this._bindEvents();
  }

  /**
   * 右半面／タップの受付モードを切り替え
   * @param {'toss' | 'serve' | 'receive_tap' | 'idle'} mode
   */
  setGestureMode(mode) {
    if (this.gestureMode === mode) return;
    this.gestureMode = mode;
    if (mode !== 'toss' && mode !== 'serve' && this.swipeState.active) {
      this._clearSwipeVisuals();
      this.swipeState.active = false;
      this.rightPointerId = null;
    }
  }

  _calcStickRadius() {
    const shortSide = Math.min(window.innerWidth, window.innerHeight);
    // スマホ(390px)で 56px、iPad(768px〜1024px)で 82〜92px にスケール
    return Math.round(Math.max(56, Math.min(92, shortSide * 0.145)));
  }

  _applyStickSize() {
    this.maxRadius = this._calcStickRadius();
    const baseDiameter = this.maxRadius * 2;
    const knobDiameter = Math.round(this.maxRadius * 0.82);

    if (this.baseEl) {
      this.baseEl.style.width = `${baseDiameter}px`;
      this.baseEl.style.height = `${baseDiameter}px`;
    }
    if (this.knobEl) {
      this.knobEl.style.width = `${knobDiameter}px`;
      this.knobEl.style.height = `${knobDiameter}px`;
      this.knobEl.style.marginLeft = `${-knobDiameter / 2}px`;
      this.knobEl.style.marginTop = `${-knobDiameter / 2}px`;
    }
  }

  _createJoystickUI() {
    this.uiLayer = document.createElement('div');
    this.uiLayer.id = 'input-overlay-layer';
    Object.assign(this.uiLayer.style, {
      position: 'fixed',
      inset: '0',
      pointerEvents: 'none',
      zIndex: '20',
      overflow: 'hidden',
      touchAction: 'none',
    });

    // 左仮想スティック外周
    this.baseEl = document.createElement('div');
    const baseDiameter = this.maxRadius * 2;
    Object.assign(this.baseEl.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: `${baseDiameter}px`,
      height: `${baseDiameter}px`,
      borderRadius: '50%',
      background: 'rgba(15, 23, 42, 0.28)',
      border: '2px solid rgba(248, 250, 252, 0.36)',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25), inset 0 0 12px rgba(255, 255, 255, 0.08)',
      backdropFilter: 'blur(4px)',
      webkitBackdropFilter: 'blur(4px)',
      transform: 'translate3d(-999px, -999px, 0)',
      opacity: '0',
      transition: 'opacity 140ms ease-out',
      willChange: 'transform, opacity',
    });

    // 左仮想スティックノブ
    this.knobEl = document.createElement('div');
    const knobDiameter = 46;
    Object.assign(this.knobEl.style, {
      position: 'absolute',
      left: '50%',
      top: '50%',
      width: `${knobDiameter}px`,
      height: `${knobDiameter}px`,
      marginLeft: `${-knobDiameter / 2}px`,
      marginTop: `${-knobDiameter / 2}px`,
      borderRadius: '50%',
      background:
        'radial-gradient(circle at 35% 35%, rgba(255,255,255,0.88), rgba(203,213,225,0.58))',
      border: '1.5px solid rgba(255, 255, 255, 0.72)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
      transform: 'translate3d(0px, 0px, 0)',
      willChange: 'transform',
    });

    this.baseEl.appendChild(this.knobEl);
    this.uiLayer.appendChild(this.baseEl);
    document.body.appendChild(this.uiLayer);
    this._applyStickSize();
    this._positionIdleHint();
  }

  /**
   * 右半面スワイプ（トス・サーブ共通）の方向・高さ/威力ガイド＆待機ヒント
   */
  _createSwipeGuideUI() {
    const svgNS = 'http://www.w3.org/2000/svg';
    this.swipeSvg = document.createElementNS(svgNS, 'svg');
    Object.assign(this.swipeSvg.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      display: 'none',
      overflow: 'visible',
    });

    // 起点リング
    this.swipeOriginCircle = document.createElementNS(svgNS, 'circle');
    this.swipeOriginCircle.setAttribute('r', '16');
    this.swipeOriginCircle.setAttribute('fill', 'rgba(255, 255, 255, 0.14)');
    this.swipeOriginCircle.setAttribute('stroke', 'rgba(255, 255, 255, 0.7)');
    this.swipeOriginCircle.setAttribute('stroke-width', '2');

    // スワイプ軌跡ライン
    this.swipeLine = document.createElementNS(svgNS, 'line');
    this.swipeLine.setAttribute('stroke', '#38bdf8');
    this.swipeLine.setAttribute('stroke-width', '5');
    this.swipeLine.setAttribute('stroke-linecap', 'round');

    // 矢印ヘッド
    this.swipeArrowHead = document.createElementNS(svgNS, 'polygon');
    this.swipeArrowHead.setAttribute('fill', '#38bdf8');

    // 放物線補助弧
    this.swipeArcPath = document.createElementNS(svgNS, 'path');
    this.swipeArcPath.setAttribute('fill', 'none');
    this.swipeArcPath.setAttribute('stroke', 'rgba(255, 255, 255, 0.45)');
    this.swipeArcPath.setAttribute('stroke-width', '2');
    this.swipeArcPath.setAttribute('stroke-dasharray', '5 5');

    this.swipeSvg.appendChild(this.swipeArcPath);
    this.swipeSvg.appendChild(this.swipeLine);
    this.swipeSvg.appendChild(this.swipeArrowHead);
    this.swipeSvg.appendChild(this.swipeOriginCircle);
    this.uiLayer.appendChild(this.swipeSvg);

    // スワイプ中バッジ
    this.swipeBadge = document.createElement('div');
    Object.assign(this.swipeBadge.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      display: 'none',
      padding: '7px 11px',
      borderRadius: '10px',
      background: 'rgba(11, 15, 23, 0.86)',
      border: '1.5px solid rgba(56, 189, 248, 0.85)',
      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
      color: '#f8fafc',
      fontSize: '12px',
      fontWeight: '700',
      lineHeight: '1.35',
      whiteSpace: 'nowrap',
      transform: 'translate(-50%, -100%)',
      willChange: 'transform',
    });

    this.swipeBadgeLabel = document.createElement('div');
    this.swipeBadgeSub = document.createElement('div');
    Object.assign(this.swipeBadgeSub.style, {
      fontSize: '11px',
      fontWeight: '500',
      color: '#cbd5e1',
      marginTop: '2px',
    });

    this.swipeGaugeTrack = document.createElement('div');
    Object.assign(this.swipeGaugeTrack.style, {
      marginTop: '5px',
      width: '132px',
      height: '5px',
      borderRadius: '999px',
      background: 'rgba(148, 163, 184, 0.28)',
      overflow: 'hidden',
    });
    this.swipeGaugeFill = document.createElement('div');
    Object.assign(this.swipeGaugeFill.style, {
      width: '0%',
      height: '100%',
      borderRadius: '999px',
      background: '#38bdf8',
    });
    this.swipeGaugeTrack.appendChild(this.swipeGaugeFill);

    this.swipeBadge.appendChild(this.swipeBadgeLabel);
    this.swipeBadge.appendChild(this.swipeBadgeSub);
    this.swipeBadge.appendChild(this.swipeGaugeTrack);
    this.uiLayer.appendChild(this.swipeBadge);

    // 2タッチ目待機ヒント（互換用）
    this.tossPromptEl = document.createElement('div');
    Object.assign(this.tossPromptEl.style, {
      position: 'absolute',
      right: '24px',
      bottom: '26px',
      display: 'none',
      padding: '10px 14px',
      borderRadius: '12px',
      background: 'rgba(245, 158, 11, 0.18)',
      border: '1.5px solid rgba(251, 191, 36, 0.72)',
      color: '#fef3c7',
      fontSize: '12px',
      fontWeight: '700',
      letterSpacing: '0.03em',
      textAlign: 'center',
      backdropFilter: 'blur(6px)',
      webkitBackdropFilter: 'blur(6px)',
      boxShadow: '0 4px 18px rgba(0, 0, 0, 0.35)',
    });
    this.tossPromptEl.innerHTML =
      '▲ 右半面を上スワイプでトス<br><span style="font-size:10px;font-weight:500;color:#fde68a;">小/速=クイック ・ 大/長=ハイロブ ・ 左右=コース (PC:右ドラッグ)</span>';
    this.uiLayer.appendChild(this.tossPromptEl);
  }

  /**
   * サーブレシーブ等の画面タップ時に視覚波紋を再生
   */
  spawnTapRipple(x, y, color = '#38bdf8') {
    const ripple = document.createElement('div');
    Object.assign(ripple.style, {
      position: 'absolute',
      left: `${x}px`,
      top: `${y}px`,
      width: '28px',
      height: '28px',
      marginLeft: '-14px',
      marginTop: '-14px',
      borderRadius: '50%',
      border: `2.5px solid ${color}`,
      background: 'rgba(56, 189, 248, 0.18)',
      boxShadow: `0 0 18px ${color}`,
      transform: 'scale(0.6)',
      opacity: '0.95',
      transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms ease-out',
      pointerEvents: 'none',
    });
    this.uiLayer.appendChild(ripple);

    requestAnimationFrame(() => {
      ripple.style.transform = 'scale(3.1)';
      ripple.style.opacity = '0';
    });

    setTimeout(() => {
      if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
    }, 280);
  }

  /**
   * 2タッチ目トス待機ヒントの表示切替
   * @param {boolean} visible
   */
  setTossPromptVisible(visible) {
    this.tossPromptEl.style.display = visible ? 'block' : 'none';
  }

  _positionIdleHint() {
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (!isTouchDevice) {
      this.baseEl.style.opacity = '0';
      return;
    }
    const hintX = Math.max(this.maxRadius + 28, window.innerWidth * 0.14);
    const hintY = window.innerHeight - (this.maxRadius + 32);
    this._setBaseTransform(hintX, hintY);
    this._setKnobTransform(0, 0);
    this.baseEl.style.opacity = '0.26';
  }

  _setBaseTransform(cx, cy) {
    const x = cx - this.maxRadius;
    const y = cy - this.maxRadius;
    this.baseEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  _setKnobTransform(dx, dy) {
    this.knobEl.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  }

  _bindEvents() {
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onBlur = this._handleResetAll.bind(this);
    this._onResize = () => {
      this._applyStickSize();
      if (this.leftPointerId === null) {
        this._positionIdleHint();
      }
    };

    this.target.addEventListener('pointerdown', this._onPointerDown, { passive: false });
    window.addEventListener('pointermove', this._onPointerMove, { passive: false });
    window.addEventListener('pointerup', this._onPointerUp, { passive: false });
    window.addEventListener('pointercancel', this._onPointerUp, { passive: false });
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    window.addEventListener('resize', this._onResize, { passive: true });
  }

  _handlePointerDown(e) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const halfWidth = w * 0.5;
    const isRightMouseDrag = e.pointerType === 'mouse' && e.button === 2;
    const isLeftMouseBtn = e.pointerType === 'mouse' && e.button === 0;

    // 1. 相手サーブ飛来中の「画面タップ式サーブレシーブ」モード
    //    左下端のスティック領域以外をタップすれば1フレームの遅延なく即発火
    if (this.gestureMode === 'receive_tap') {
      const inLeftStickCorner = e.clientX < w * 0.24 && e.clientY > h * 0.52;
      if (!inLeftStickCorner && (e.pointerType !== 'mouse' || isLeftMouseBtn || isRightMouseDrag)) {
        e.preventDefault();
        this.spawnTapRipple(e.clientX, e.clientY, '#38bdf8');
        if (this.onReceiveTap) {
          this.onReceiveTap({
            clientX: e.clientX,
            clientY: e.clientY,
            normX: (e.clientX / Math.max(w, 1)) * 2 - 1,
            normY: -((e.clientY / Math.max(h, 1)) * 2 - 1),
            timestamp: performance.now(),
          });
        }
        return;
      }
    }

    // 2. サーブモード中は画面のどこからでも上スワイプ（およびタップでトス要求）を受け付け
    if (this.gestureMode === 'serve' && (e.pointerType !== 'mouse' || isLeftMouseBtn || isRightMouseDrag)) {
      if (this.rightPointerId !== null) return;
      e.preventDefault();
      this._beginRightSwipe(e, 'serve');
      return;
    }

    // 3. PCの右ドラッグは画面位置を問わずトススワイプへ割り当て
    if (isRightMouseDrag) {
      if (this.rightPointerId !== null) return;
      e.preventDefault();
      this._beginRightSwipe(e, this.gestureMode === 'serve' ? 'serve' : 'toss');
      return;
    }

    // マウスのその他ボタン（中クリック等）は無視
    if (e.pointerType === 'mouse' && !isLeftMouseBtn) return;

    // 4. 左半面：フローティング仮想ジョイスティック
    if (e.clientX < halfWidth) {
      if (this.leftPointerId !== null) return;
      e.preventDefault();

      this.leftPointerId = e.pointerId;
      const pad = this.maxRadius + 10;
      const ox = Math.min(Math.max(e.clientX, pad), halfWidth - 16);
      const oy = Math.min(Math.max(e.clientY, pad), h - pad);

      this.stickOrigin.x = ox;
      this.stickOrigin.y = oy;
      this.stickVector.x = 0;
      this.stickVector.z = 0;

      this._setBaseTransform(ox, oy);
      this._setKnobTransform(0, 0);
      this.baseEl.style.opacity = '0.92';
      return;
    }

    // 5. 右半面：上方向スワイプ（トス）
    if (this.rightPointerId === null) {
      e.preventDefault();
      this._beginRightSwipe(e, 'toss');
    }
  }

  _beginRightSwipe(e, modeAtStart) {
    this.rightPointerId = e.pointerId;
    this.swipeState.active = true;
    this.swipeState.modeAtStart = modeAtStart;
    this.swipeState.startX = e.clientX;
    this.swipeState.startY = e.clientY;
    this.swipeState.currX = e.clientX;
    this.swipeState.currY = e.clientY;
    this.swipeState.startTime = performance.now();

    this._updateSwipeVisuals(null);
  }

  _handlePointerMove(e) {
    // 左スティック追従
    if (e.pointerId === this.leftPointerId) {
      e.preventDefault();

      let dx = e.clientX - this.stickOrigin.x;
      let dy = e.clientY - this.stickOrigin.y;
      const dist = Math.hypot(dx, dy);

      const followThreshold = this.maxRadius * 1.25;
      if (dist > followThreshold) {
        const pull = dist - followThreshold;
        const nx = dx / dist;
        const ny = dy / dist;
        const halfWidth = window.innerWidth * 0.5;
        const pad = this.maxRadius + 10;

        this.stickOrigin.x = Math.min(Math.max(this.stickOrigin.x + nx * pull, pad), halfWidth - 16);
        this.stickOrigin.y = Math.min(
          Math.max(this.stickOrigin.y + ny * pull, pad),
          window.innerHeight - pad
        );
        this._setBaseTransform(this.stickOrigin.x, this.stickOrigin.y);

        dx = e.clientX - this.stickOrigin.x;
        dy = e.clientY - this.stickOrigin.y;
      }

      const clampedDist = Math.min(Math.hypot(dx, dy), this.maxRadius);
      const angle = Math.atan2(dy, dx);
      this._setKnobTransform(Math.cos(angle) * clampedDist, Math.sin(angle) * clampedDist);

      const normMag = clampedDist / this.maxRadius;
      if (normMag < this.deadzone) {
        this.stickVector.x = 0;
        this.stickVector.z = 0;
      } else {
        const adjusted = (normMag - this.deadzone) / (1 - this.deadzone);
        this.stickVector.x = Math.cos(angle) * adjusted;
        this.stickVector.z = Math.sin(angle) * adjusted;
      }
      return;
    }

    // 右半面スワイプ追従＋リアルタイム視覚ガイド更新
    if (e.pointerId === this.rightPointerId && this.swipeState.active) {
      e.preventDefault();
      this.swipeState.currX = e.clientX;
      this.swipeState.currY = e.clientY;

      const isServe = this.swipeState.modeAtStart === 'serve';
      const preview = isServe ? this._evaluateServeSwipe() : this._evaluateTossSwipe();
      this._updateSwipeVisuals(preview);

      if (!isServe && this.onTossSwipePreview) {
        this.onTossSwipePreview(preview);
      }
    }
  }

  _handlePointerUp(e) {
    if (e.pointerId === this.leftPointerId) {
      this.leftPointerId = null;
      this.stickVector.x = 0;
      this.stickVector.z = 0;
      this._setKnobTransform(0, 0);
      this._positionIdleHint();
      return;
    }

    if (e.pointerId === this.rightPointerId) {
      if (this.swipeState.active) {
        this.swipeState.currX = e.clientX;
        this.swipeState.currY = e.clientY;

        const isServe = this.swipeState.modeAtStart === 'serve';
        const movedDist = Math.hypot(
          this.swipeState.currX - this.swipeState.startX,
          this.swipeState.currY - this.swipeState.startY
        );

        const result = isServe ? this._evaluateServeSwipe() : this._evaluateTossSwipe();

        this._clearSwipeVisuals();
        this.swipeState.active = false;
        this.rightPointerId = null;

        if (isServe) {
          if (result && this.onServeSwipe) {
            this.onServeSwipe(result);
          } else if (movedDist < 22 && this.onServeTap) {
            // サーブ待機中の単タップ → トス要求
            this.spawnTapRipple(e.clientX, e.clientY, '#fde047');
            this.onServeTap();
          }
        } else {
          if (this.onTossSwipePreview) {
            this.onTossSwipePreview(null);
          }
          if (result && this.onTossSwipe) {
            this.onTossSwipe(result);
          }
        }
      } else {
        this.rightPointerId = null;
      }
    }
  }

  /**
   * サーブ用・上スワイプ解析
   * - 上スワイプの長さ＆速さ → サーブ威力 (powerRatio: 0.50〜1.00)
   * - 横方向ベクトル → 相手コート狙いコース (aimX: -1.0〜+1.0)
   */
  _evaluateServeSwipe() {
    const dx = this.swipeState.currX - this.swipeState.startX;
    const dy = this.swipeState.currY - this.swipeState.startY;
    const upDist = -dy;
    const downDist = dy;

    const isFeint = downDist >= this.swipeState.minUpDist;
    const isNormal = upDist >= this.swipeState.minUpDist;
    if (!isNormal && !isFeint) {
      return null;
    }

    const activeDist = isFeint ? downDist : upDist;
    const elapsedMs = Math.max(performance.now() - this.swipeState.startTime, 35);
    const speedPxPerMs = activeDist / elapsedMs;

    const minDistPx = Math.max(36, window.innerHeight * 0.08);
    const maxDistPx = Math.max(150, window.innerHeight * 0.34);
    const distRatio = Math.min(Math.max((activeDist - minDistPx) / (maxDistPx - minDistPx), 0), 1);
    const speedRatio = Math.min(Math.max((speedPxPerMs - 0.25) / 1.35, 0), 1);

    // フェイント時は下に引くほど「より手前（短く）」落とす強さ（0.0〜1.0）
    const powerRatio = isFeint
      ? Math.min(Math.max(distRatio * 0.75 + speedRatio * 0.25, 0), 1)
      : Math.min(Math.max(0.5 + (distRatio * 0.6 + speedRatio * 0.4) * 0.5, 0.5), 1.0);

    const maxHorizPx = Math.min(Math.max(window.innerWidth * 0.18, 100), 185);
    const aimX = Math.min(Math.max(dx / maxHorizPx, -1), 1);

    const courseLabel = aimX < -0.28 ? 'LEFT' : aimX > 0.28 ? 'RIGHT' : 'CENTER';
    const typeLabel = isFeint
      ? powerRatio >= 0.78
        ? 'ULTRA DROP (RISK!)'
        : 'FEINT DROP SERVE'
      : powerRatio >= 0.86
        ? 'MAX HORSE SERVE'
        : powerRatio >= 0.68
          ? 'DRIVE SERVE'
          : 'CONTROL SERVE';

    return {
      kind: 'serve',
      isFeint,
      aimX,
      powerRatio,
      courseLabel,
      typeLabel,
      heightRatio: isFeint ? powerRatio : (powerRatio - 0.5) / 0.5,
      upDist: activeDist,
      speedPxPerMs,
    };
  }
  /**
   * 2タッチ目トス用・上スワイプ解析
   * - 小・速 ＝ 低いクイックトス（滞空 0.75s, 最高点目安 ~2.3m）
   * - 大・長 ＝ 高いロブトス（滞空 1.55s, 最高点目安 ~4.2m）
   * - 横ベクトル ＝ ネット際の左・中央・右（X = -2.2m 〜 +2.2m）
   */
  _evaluateTossSwipe() {
    const dx = this.swipeState.currX - this.swipeState.startX;
    const dy = this.swipeState.currY - this.swipeState.startY;
    const upDist = -dy;

    if (upDist < this.swipeState.minUpDist) {
      return null;
    }

    const elapsedMs = Math.max(performance.now() - this.swipeState.startTime, 40);
    const speedPxPerMs = upDist / elapsedMs;

    const minDistPx = Math.max(38, window.innerHeight * 0.08);
    const maxDistPx = Math.max(155, window.innerHeight * 0.36);
    const distRatio = Math.min(Math.max((upDist - minDistPx) / (maxDistPx - minDistPx), 0), 1);

    const slowRatio = Math.min(Math.max(1 - (speedPxPerMs - 0.28) / 1.15, 0), 1);
    const rawRatio = distRatio * 0.74 + slowRatio * 0.26;
    const heightRatio = Math.min(Math.max((rawRatio - 0.06) / 0.86, 0), 1);

    const flightTime = TOSS.QUICK_TIME + (TOSS.LOB_TIME - TOSS.QUICK_TIME) * heightRatio;
    const peakY = TOSS.QUICK_PEAK_Y + (TOSS.LOB_PEAK_Y - TOSS.QUICK_PEAK_Y) * heightRatio;

    const maxHorizPx = Math.min(Math.max(window.innerWidth * 0.16, 95), 165);
    const normX = Math.min(Math.max(dx / maxHorizPx, -1), 1);
    const targetX = normX * TOSS.TARGET_X_MAX;
    const targetZ = 0.76 + heightRatio * 0.2;

    const typeLabel =
      heightRatio < 0.33 ? 'QUICK TOSS' : heightRatio > 0.67 ? 'HIGH LOB' : 'MID TOSS';
    const courseLabel = targetX < -0.65 ? 'LEFT' : targetX > 0.65 ? 'RIGHT' : 'CENTER';

    return {
      kind: 'toss',
      flightTime,
      peakY,
      heightRatio,
      targetX,
      targetZ,
      typeLabel,
      courseLabel,
      upDist,
      speedPxPerMs,
    };
  }

  _updateSwipeVisuals(preview) {
    const sx = this.swipeState.startX;
    const sy = this.swipeState.startY;
    const cx = this.swipeState.currX;
    const cy = this.swipeState.currY;

    this.swipeSvg.style.display = 'block';
    this.swipeOriginCircle.setAttribute('cx', `${sx}`);
    this.swipeOriginCircle.setAttribute('cy', `${sy}`);

    const dx = cx - sx;
    const dy = cy - sy;
    const dist = Math.hypot(dx, dy);

    if (dist < 10) {
      this.swipeLine.style.display = 'none';
      this.swipeArrowHead.style.display = 'none';
      this.swipeArcPath.style.display = 'none';
      this.swipeBadge.style.display = 'none';
      return;
    }

    const isServe = preview?.kind === 'serve';
    let strokeColor = '#94a3b8';
    if (preview) {
      if (isServe) {
        strokeColor =
          preview.powerRatio >= 0.86 ? '#f43f5e' : preview.powerRatio >= 0.68 ? '#fde047' : '#38bdf8';
      } else if (preview.heightRatio < 0.33) {
        strokeColor = '#22d3ee';
      } else if (preview.heightRatio > 0.67) {
        strokeColor = '#fb923c';
      } else {
        strokeColor = '#fbbf24';
      }
    }

    this.swipeLine.style.display = 'block';
    this.swipeArrowHead.style.display = 'block';
    this.swipeLine.setAttribute('x1', `${sx}`);
    this.swipeLine.setAttribute('y1', `${sy}`);
    this.swipeLine.setAttribute('x2', `${cx}`);
    this.swipeLine.setAttribute('y2', `${cy}`);
    this.swipeLine.setAttribute('stroke', strokeColor);

    const angle = Math.atan2(dy, dx);
    const headLen = 16;
    const headW = 9;
    const tipX = cx + Math.cos(angle) * 4;
    const tipY = cy + Math.sin(angle) * 4;
    const leftX = cx - Math.cos(angle) * headLen + Math.cos(angle + Math.PI / 2) * headW;
    const leftY = cy - Math.sin(angle) * headLen + Math.sin(angle + Math.PI / 2) * headW;
    const rightX = cx - Math.cos(angle) * headLen + Math.cos(angle - Math.PI / 2) * headW;
    const rightY = cy - Math.sin(angle) * headLen + Math.sin(angle - Math.PI / 2) * headW;

    this.swipeArrowHead.setAttribute(
      'points',
      `${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}`
    );
    this.swipeArrowHead.setAttribute('fill', strokeColor);

    if (preview) {
      const ctrlX = (sx + cx) * 0.5;
      const arcLift = isServe ? 18 + preview.heightRatio * 42 : 26 + preview.heightRatio * 88;
      const ctrlY = Math.min(sy, cy) - arcLift;
      this.swipeArcPath.style.display = 'block';
      this.swipeArcPath.setAttribute('d', `M ${sx} ${sy} Q ${ctrlX} ${ctrlY} ${cx} ${cy}`);
      this.swipeArcPath.setAttribute('stroke', strokeColor);

      const badgeX = Math.min(Math.max(cx, 92), window.innerWidth - 92);
      const badgeY = Math.max(cy - 22, 68);
      this.swipeBadge.style.display = 'block';
      this.swipeBadge.style.left = `${badgeX}px`;
      this.swipeBadge.style.top = `${badgeY}px`;
      this.swipeBadge.style.borderColor = strokeColor;
      this.swipeBadgeLabel.style.color = strokeColor;

      if (isServe) {
        const pwrPct = Math.round(preview.powerRatio * 100);
        this.swipeBadgeLabel.textContent = `${preview.typeLabel}  (${pwrPct}%)`;
        this.swipeBadgeSub.textContent = `コース: ${preview.courseLabel} / 上に離してキック！`;
        this.swipeGaugeFill.style.width = `${pwrPct}%`;
      } else {
        const xSign = preview.targetX >= 0 ? '+' : '';
        this.swipeBadgeLabel.textContent = `${preview.typeLabel}  (${preview.flightTime.toFixed(2)}s)`;
        this.swipeBadgeSub.textContent = `コース: ${preview.courseLabel} (${xSign}${preview.targetX.toFixed(1)}m) / 最高約${preview.peakY.toFixed(1)}m`;
        this.swipeGaugeFill.style.width = `${Math.round(14 + preview.heightRatio * 86)}%`;
      }
      this.swipeGaugeFill.style.background = strokeColor;
    } else {
      this.swipeArcPath.style.display = 'none';
      this.swipeBadge.style.display = 'none';
    }
  }

  _clearSwipeVisuals() {
    this.swipeSvg.style.display = 'none';
    this.swipeBadge.style.display = 'none';
  }

  _handleKeyDown(e) {
    const code = e.code;
    if (
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      this.keys.add(code);
    }
  }

  _handleKeyUp(e) {
    this.keys.delete(e.code);
  }

  _handleResetAll() {
    this.keys.clear();
    this.leftPointerId = null;
    this.rightPointerId = null;
    this.swipeState.active = false;
    this._clearSwipeVisuals();
    this.stickVector.x = 0;
    this.stickVector.z = 0;
    this._setKnobTransform(0, 0);
    this._positionIdleHint();
  }

  /**
   * 現在の移動入力ベクトル（ワールドXZ平面、最大長 1.0）を取得
   * @returns {{ x: number, z: number, magnitude: number }}
   */
  getMoveVector() {
    if (this.leftPointerId !== null) {
      const mag = Math.hypot(this.stickVector.x, this.stickVector.z);
      return {
        x: this.stickVector.x,
        z: this.stickVector.z,
        magnitude: Math.min(mag, 1),
      };
    }

    let x = 0;
    let z = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) z += 1;

    const len = Math.hypot(x, z);
    if (len > 0) {
      return { x: x / len, z: z / len, magnitude: 1 };
    }
    return { x: 0, z: 0, magnitude: 0 };
  }

  dispose() {
    this.target.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    window.removeEventListener('resize', this._onResize);

    if (this.uiLayer && this.uiLayer.parentNode) {
      this.uiLayer.parentNode.removeChild(this.uiLayer);
    }
  }
}

/* ==========================================================================
 * ActionButtons: 右下のボタンとキー割り当て（元ゲームの src/ui/LandscapeHUD.js の操作部分）
 * ========================================================================== */

export class ActionButtons {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.mode = 'idle';
    this.availability = { scissors: false, rolling: false, ballHeight: 0 };
    this.inAttackReach = false;
    this.isAirborne = false;
    this.inBlockZone = false;
    this._serveCanTrigger = false;

    this._injectStyles();
    this._buildDOM();
    this._bindKeyboard();
    this.setMode('idle');
  }

  _injectStyles() {
    if (document.getElementById('game-controls-styles')) return;

    const style = document.createElement('style');
    style.id = 'game-controls-styles';
    style.textContent = `
      :where(#game-controls, #game-controls *, #input-overlay-layer, #input-overlay-layer *) {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
        -webkit-tap-highlight-color: transparent;
      }

      #game-controls,
      #input-overlay-layer {
        user-select: none;
        -webkit-user-select: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Noto Sans JP", sans-serif;
      }

      #game-controls {
        position: fixed;
        inset: 0;
        z-index: 40;
        pointer-events: none;
        touch-action: none;
        --btn-size: clamp(78px, 14.5vmin, 124px);
        --btn-jump-size: clamp(84px, 15.8vmin, 134px);
        --btn-serve-size: clamp(96px, 17.5vmin, 148px);
        --btn-serve-compact: clamp(72px, 13.5vmin, 114px);
        --dock-gap: clamp(10px, 1.8vmin, 16px);
      }

      /* ===== 右下アクションドック ===== */
      .hud-action-dock {
        position: absolute;
        right: max(clamp(16px, 3vmin, 32px), env(safe-area-inset-right));
        bottom: max(clamp(16px, 3vmin, 32px), env(safe-area-inset-bottom));
        display: flex;
        align-items: flex-end;
        gap: var(--dock-gap);
      }

      .hud-cluster {
        display: none;
        align-items: flex-end;
        gap: var(--dock-gap);
      }

      .hud-cluster.is-active {
        display: flex;
      }

      /* アタックストラックアウト用：右下のゲージ関連をすべて非表示 */
      .hud-cluster.is-gauges-hidden .hud-height-meter,
      .hud-cluster.is-gauges-hidden .hud-air-status {
        display: none;
      }

      /* ボール高さインジケーター（2.5m ROLLING解禁ライン） */
      .hud-height-meter {
        width: clamp(42px, 7.6vmin, 62px);
        height: clamp(118px, 21.5vmin, 182px);
        padding: clamp(5px, 1vmin, 9px) clamp(4px, 0.8vmin, 7px);
        border-radius: clamp(12px, 2vmin, 16px);
        background: rgba(11, 15, 23, 0.8);
        border: 1px solid rgba(148, 163, 184, 0.28);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }

      .hud-height-track {
        position: relative;
        width: clamp(11px, 2vmin, 16px);
        flex: 1;
        min-height: 60px;
        border-radius: 999px;
        background: rgba(30, 41, 59, 0.9);
        overflow: hidden;
        border: 1px solid rgba(148, 163, 184, 0.25);
      }

      .hud-height-fill {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 0%;
        background: linear-gradient(to top, #38bdf8 0%, #fbbf24 55%, #f43f5e 100%);
        transition: height 40ms linear;
      }

      .hud-height-threshold {
        position: absolute;
        left: -2px;
        right: -2px;
        bottom: 59.5%;
        height: 2px;
        background: #fb7185;
        box-shadow: 0 0 6px #f43f5e;
      }

      .hud-height-val {
        font-size: clamp(10px, 1.8vmin, 14px);
        font-weight: 800;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        color: #e2e8f0;
      }

      .hud-height-tag {
        font-size: clamp(8px, 1.45vmin, 12px);
        font-weight: 700;
        color: #fb7185;
      }

      /* 横3連ボタンコンテナ（アタック・守備共通） */
      .hud-attack-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: clamp(7px, 1.3vmin, 12px);
      }

      .hud-air-status {
        width: 100%;
        padding: clamp(4px, 0.8vmin, 7px) clamp(10px, 1.8vmin, 16px);
        border-radius: 999px;
        background: rgba(11, 15, 23, 0.82);
        border: 1px solid rgba(148, 163, 184, 0.3);
        display: flex;
        align-items: center;
        gap: clamp(8px, 1.4vmin, 12px);
        font-size: clamp(10px, 1.8vmin, 14px);
        font-weight: 800;
        color: #cbd5e1;
      }

      .hud-air-status.is-airborne {
        border-color: #fde047;
        color: #fef08a;
        box-shadow: 0 0 12px rgba(250, 204, 21, 0.35);
      }

      .hud-air-track {
        position: relative;
        flex: 1;
        height: clamp(6px, 1.1vmin, 10px);
        border-radius: 999px;
        background: rgba(30, 41, 59, 0.9);
        overflow: hidden;
      }

      .hud-air-sweet {
        position: absolute;
        left: 32%;
        width: 36%;
        top: 0;
        bottom: 0;
        background: rgba(250, 204, 21, 0.35);
      }

      .hud-air-fill {
        position: relative;
        width: 0%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #38bdf8, #fde047, #f43f5e);
        transition: width 30ms linear;
      }

      .hud-btn-row {
        display: flex;
        flex-direction: row;
        align-items: flex-end;
        gap: var(--dock-gap);
      }

      .hud-btn {
        pointer-events: auto;
        position: relative;
        width: var(--btn-size);
        height: var(--btn-size);
        border-radius: 50%;
        border: 2px solid rgba(148, 163, 184, 0.28);
        background: rgba(15, 23, 42, 0.72);
        color: rgba(226, 232, 240, 0.45);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: clamp(1px, 0.3vmin, 3px);
        cursor: pointer;
        touch-action: none;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        transition: transform 90ms ease, box-shadow 130ms ease, border-color 130ms ease,
          background 130ms ease, opacity 130ms ease, color 130ms ease;
        opacity: 0.42;
        filter: saturate(0.35);
      }

      .hud-btn:active {
        transform: scale(0.92);
      }

      .hud-btn.btn-jump {
        width: var(--btn-jump-size);
        height: var(--btn-jump-size);
        margin-bottom: clamp(6px, 1.1vmin, 12px);
      }

      .hud-btn-key {
        font-size: clamp(9px, 1.6vmin, 13px);
        font-weight: 700;
        opacity: 0.76;
      }

      .hud-btn-name {
        font-size: clamp(13px, 2.3vmin, 19px);
        font-weight: 900;
        letter-spacing: 0.02em;
        line-height: 1.1;
      }

      .hud-btn-sub {
        font-size: clamp(9px, 1.6vmin, 13px);
        font-weight: 700;
        opacity: 0.88;
      }

      .hud-btn.is-ready {
        opacity: 1;
        filter: saturate(1.15);
        color: #ffffff;
      }

      .hud-btn.btn-jump.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(16, 185, 129, 0.95), rgba(4, 120, 87, 0.9));
        border-color: #6ee7b7;
        box-shadow: 0 0 22px rgba(16, 185, 129, 0.72), inset 0 0 12px rgba(255, 255, 255, 0.28);
      }

      .hud-btn.btn-jump.is-airborne {
        opacity: 0.92;
        filter: saturate(1.1);
        color: #fef08a;
        background: radial-gradient(circle at 35% 30%, rgba(234, 179, 8, 0.45), rgba(113, 63, 18, 0.65));
        border-color: #fde047;
        box-shadow: 0 0 16px rgba(250, 204, 21, 0.45);
      }

      .hud-btn.btn-scissors.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(14, 165, 233, 0.96), rgba(29, 78, 216, 0.9));
        border-color: #7dd3fc;
        box-shadow: 0 0 24px rgba(56, 189, 248, 0.78), inset 0 0 12px rgba(255, 255, 255, 0.28);
        animation: atk-pulse 0.7s ease-in-out infinite;
      }

      .hud-btn.btn-rolling.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(244, 63, 94, 0.96), rgba(180, 83, 9, 0.92));
        border-color: #fde047;
        box-shadow: 0 0 26px rgba(244, 63, 94, 0.88), 0 0 12px rgba(253, 224, 71, 0.7),
          inset 0 0 14px rgba(255, 255, 255, 0.3);
        animation: atk-pulse 0.65s ease-in-out infinite;
      }

      @keyframes atk-pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.06); }
      }

      .hud-btn.btn-receive.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(56, 189, 248, 0.9), rgba(3, 105, 161, 0.86));
        border-color: #bae6fd;
        box-shadow: 0 0 18px rgba(56, 189, 248, 0.55);
      }

      .hud-btn.btn-block.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(249, 115, 22, 0.92), rgba(154, 52, 18, 0.88));
        border-color: #fed7aa;
        box-shadow: 0 0 20px rgba(249, 115, 22, 0.65);
      }

      .hud-btn.btn-switch.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(99, 102, 241, 0.88), rgba(49, 46, 129, 0.88));
        border-color: #c7d2fe;
        box-shadow: 0 0 16px rgba(99, 102, 241, 0.5);
      }

      /* サーブクラスター */
      .hud-serve-box {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: clamp(8px, 1.5vmin, 14px);
      }

      .hud-serve-guide {
        padding: clamp(7px, 1.3vmin, 11px) clamp(13px, 2.2vmin, 20px);
        border-radius: 12px;
        background: rgba(11, 15, 23, 0.82);
        border: 1.5px solid rgba(250, 204, 21, 0.55);
        color: #fef08a;
        font-size: clamp(11px, 2vmin, 15px);
        font-weight: 800;
        text-align: right;
        line-height: 1.4;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
      }

      .hud-serve-btn {
        pointer-events: auto;
        width: var(--btn-serve-size);
        height: var(--btn-serve-size);
        border-radius: 50%;
        border: 2.5px solid #fde047;
        background: radial-gradient(circle at 35% 30%, rgba(250, 204, 21, 0.95), rgba(180, 83, 9, 0.92));
        color: #ffffff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: clamp(2px, 0.4vmin, 4px);
        cursor: pointer;
        touch-action: none;
        box-shadow: 0 0 24px rgba(250, 204, 21, 0.68), inset 0 0 14px rgba(255, 255, 255, 0.3);
        transition: transform 90ms ease, opacity 130ms ease;
      }

      .hud-serve-btn .hud-btn-name {
        font-size: clamp(12px, 2.1vmin, 18px);
      }

      .hud-serve-btn:active {
        transform: scale(0.92);
      }

      .hud-serve-btn.is-disabled {
        opacity: 0.38;
        filter: saturate(0.3);
        box-shadow: none;
      }

      .hud-serve-btn.is-compact {
        width: var(--btn-serve-compact);
        height: var(--btn-serve-compact);
        opacity: 0.85;
      }

      /* 画面タップ式サーブレシーブプロンプト */
      .hud-receive-tap-hint {
        display: none;
        padding: clamp(12px, 2.2vmin, 18px) clamp(18px, 3.2vmin, 28px);
        border-radius: 14px;
        background: rgba(14, 165, 233, 0.22);
        border: 2px solid rgba(56, 189, 248, 0.88);
        color: #e0f2fe;
        font-size: clamp(13px, 2.4vmin, 19px);
        font-weight: 900;
        text-align: center;
        line-height: 1.4;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        box-shadow: 0 0 24px rgba(56, 189, 248, 0.45);
        animation: atk-pulse 0.85s ease-in-out infinite;
      }

      .hud-receive-tap-hint.is-active {
        display: block;
      }

      .hud-receive-tap-hint span {
        display: block;
        font-size: clamp(10px, 1.8vmin, 14px);
        font-weight: 700;
        color: #bae6fd;
        margin-top: 2px;
      }

      /* トスモード時プロンプト */
      .hud-toss-hint {
        display: none;
        padding: clamp(11px, 2vmin, 16px) clamp(16px, 2.8vmin, 24px);
        border-radius: 14px;
        background: rgba(245, 158, 11, 0.2);
        border: 1.5px solid rgba(251, 191, 36, 0.78);
        color: #fef3c7;
        font-size: clamp(12px, 2.2vmin, 17px);
        font-weight: 800;
        text-align: center;
        line-height: 1.45;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.35);
      }

      .hud-toss-hint.is-active {
        display: block;
      }

      .hud-toss-hint span {
        display: block;
        font-size: clamp(10px, 1.8vmin, 14px);
        font-weight: 600;
        color: #fde68a;
        margin-top: 2px;
      }
    `;
    document.head.appendChild(style);
  }

  _buildDOM() {
    this.root = this._makeEl('div');
    this.root.id = 'game-controls';

    this.actionDock = this._makeEl('div', 'hud-action-dock');

    // --- 攻撃クラスター（高さゲージ ＋ 横3連：[シザース] [ジャンプ] [ローリング]） ---
    this.attackCluster = this._makeEl('div', 'hud-cluster');

    const heightMeter = this._makeEl('div', 'hud-height-meter');
    const heightTag = this._makeEl('div', 'hud-height-tag', '2.5m+');
    const heightTrack = this._makeEl('div', 'hud-height-track');
    this.heightFill = this._makeEl('div', 'hud-height-fill');
    const thresholdLine = this._makeEl('div', 'hud-height-threshold');
    heightTrack.append(this.heightFill, thresholdLine);
    this.heightVal = this._makeEl('div', 'hud-height-val', '0.0m');
    heightMeter.append(heightTag, heightTrack, this.heightVal);

    const attackCol = this._makeEl('div', 'hud-attack-col');

    this.airStatusEl = this._makeEl('div', 'hud-air-status');
    this.airStatusLabel = this._makeEl('span', '', '1st ジャンプ');
    const airTrack = this._makeEl('div', 'hud-air-track');
    const airSweet = this._makeEl('div', 'hud-air-sweet');
    this.airFill = this._makeEl('div', 'hud-air-fill');
    airTrack.append(airSweet, this.airFill);
    this.airStatusEl.append(this.airStatusLabel, airTrack);

    const attackRow = this._makeEl('div', 'hud-btn-row');
    this.btnScissors = this._createButton({
      className: 'hud-btn btn-scissors',
      keyHint: 'J',
      label: 'シザース',
      sub: '跳んで発動',
      onPress: () => this._triggerAttack('scissors'),
    });
    this.btnJump = this._createButton({
      className: 'hud-btn btn-jump is-ready',
      keyHint: 'K / SPC',
      label: 'ジャンプ',
      sub: '1st 跳躍',
      onPress: () => this._triggerJump(),
    });
    this.btnRolling = this._createButton({
      className: 'hud-btn btn-rolling',
      keyHint: 'L',
      label: 'ローリング',
      sub: '2.5m+跳躍',
      onPress: () => this._triggerAttack('rolling'),
    });
    attackRow.append(this.btnScissors, this.btnJump, this.btnRolling);
    attackCol.append(this.airStatusEl, attackRow);
    this.attackCluster.append(heightMeter, attackCol);

    // --- 守備クラスター（横3連：[RECEIVE] [BLOCK] [切替]） ---
    this.defenseCluster = this._makeEl('div', 'hud-cluster');
    const defenseRow = this._makeEl('div', 'hud-btn-row');
    this.btnReceive = this._createButton({
      className: 'hud-btn btn-receive is-ready',
      keyHint: 'J',
      label: 'RECEIVE',
      sub: 'レシーブ',
      onPress: () => this.callbacks.onReceive && this.callbacks.onReceive(),
    });
    this.btnBlock = this._createButton({
      className: 'hud-btn btn-block is-ready',
      keyHint: 'K',
      label: 'BLOCK',
      sub: 'ネット際',
      onPress: () => this.callbacks.onBlock && this.callbacks.onBlock(),
    });
    this.btnSwitch = this._createButton({
      className: 'hud-btn btn-switch is-ready',
      keyHint: 'SPACE',
      label: '切替',
      sub: '前衛⇔後衛',
      onPress: () => this.callbacks.onSwitchRole && this.callbacks.onSwitchRole(),
    });
    defenseRow.append(this.btnReceive, this.btnBlock, this.btnSwitch);
    this.defenseCluster.appendChild(defenseRow);

    // --- サーブクラスター ---
    this.serveCluster = this._makeEl('div', 'hud-cluster');
    const serveBox = this._makeEl('div', 'hud-serve-box');
    this.serveGuideEl = this._makeEl('div', 'hud-serve-guide', 'タップまたはボタンでトス要求');
    this.btnServe = document.createElement('button');
    this.btnServe.type = 'button';
    this.btnServe.className = 'hud-serve-btn';
    this.btnServeKey = this._makeEl('span', 'hud-btn-key', '[SPACE / J]');
    this.btnServeLabel = this._makeEl('span', 'hud-btn-name', 'SERVE TOSS');
    this.btnServeSub = this._makeEl('span', 'hud-btn-sub', 'トス要求');
    this.btnServe.append(this.btnServeKey, this.btnServeLabel, this.btnServeSub);
    this.btnServe.addEventListener(
      'pointerdown',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        this._triggerServeAction();
      },
      { passive: false }
    );
    serveBox.append(this.serveGuideEl, this.btnServe);
    this.serveCluster.appendChild(serveBox);

    // --- 画面タップ式サーブレシーブプロンプト ---
    this.receiveTapHintEl = this._makeEl('div', 'hud-receive-tap-hint');
    this.receiveTapHintEl.innerHTML =
      'TAP TO RECEIVE!<span>タイミングよく画面タップでレシーブ（PC: SPACE / J）</span>';

    // --- トス待機ヒント ---
    this.tossHintEl = this._makeEl('div', 'hud-toss-hint');
    this.tossHintEl.innerHTML =
      '▲ 右半面を上スワイプでトス<span>小/速=クイック ・ 大/長=高ロブ(2.5m+ローリング) ・ 左右=コース</span>';

    this.actionDock.append(
      this.attackCluster,
      this.defenseCluster,
      this.serveCluster,
      this.receiveTapHintEl,
      this.tossHintEl
    );
    this.root.appendChild(this.actionDock);
    document.body.appendChild(this.root);
  }

  _makeEl(tag, className = '', text = '') {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  _createButton({ className, keyHint, label, sub, onPress }) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.append(
      this._makeEl('span', 'hud-btn-key', `[${keyHint}]`),
      this._makeEl('span', 'hud-btn-name', label),
      this._makeEl('span', 'hud-btn-sub', sub)
    );
    btn.addEventListener(
      'pointerdown',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        onPress();
      },
      { passive: false }
    );
    return btn;
  }

  _triggerJump() {
    if (this.mode !== 'attack' || this.isAirborne) return;
    if (this.callbacks.onJump) {
      this.callbacks.onJump();
    }
  }

  _triggerAttack(type) {
    if (this.mode !== 'attack') return;
    if (!this.isAirborne) return;
    if (!this.availability[type]) return;
    if (this.callbacks.onAttack) {
      this.callbacks.onAttack(type);
    }
  }

  _triggerServeAction() {
    if (this.mode !== 'serve' || !this._serveCanTrigger) return;
    if (this.callbacks.onServeAction) {
      this.callbacks.onServeAction();
    }
  }

  _bindKeyboard() {
    this._onKeyDown = (e) => {
      if (e.repeat) return;

      if (this.mode === 'serve') {
        if (e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyK') {
          e.preventDefault();
          this._triggerServeAction();
        }
        return;
      }

      if (this.mode === 'receive_tap') {
        if (e.code === 'Space' || e.code === 'KeyJ') {
          e.preventDefault();
          if (this.callbacks.onReceive) this.callbacks.onReceive();
        }
        return;
      }

      if (this.mode === 'attack') {
        if (e.code === 'KeyJ') {
          e.preventDefault();
          this._triggerAttack('scissors');
        } else if (e.code === 'KeyK' || e.code === 'Space') {
          e.preventDefault();
          this._triggerJump();
        } else if (e.code === 'KeyL') {
          e.preventDefault();
          this._triggerAttack('rolling');
        }
        return;
      }

      if (this.mode === 'defense') {
        if (e.code === 'KeyJ') {
          e.preventDefault();
          if (this.callbacks.onReceive) this.callbacks.onReceive();
        } else if (e.code === 'KeyK') {
          e.preventDefault();
          if (this.callbacks.onBlock) this.callbacks.onBlock();
        } else if (e.code === 'Space') {
          e.preventDefault();
          if (this.callbacks.onSwitchRole) this.callbacks.onSwitchRole();
        }
      }
    };

    window.addEventListener('keydown', this._onKeyDown);
  }

  /**
   * HUDモード切替 ('attack' | 'defense' | 'receive_tap' | 'toss' | 'serve' | 'idle')
   */
  setMode(mode) {
    this.mode = mode;
    this.attackCluster.classList.toggle('is-active', mode === 'attack');
    this.defenseCluster.classList.toggle('is-active', mode === 'defense');
    this.serveCluster.classList.toggle('is-active', mode === 'serve');
    this.receiveTapHintEl.classList.toggle('is-active', mode === 'receive_tap');
    this.tossHintEl.classList.toggle('is-active', mode === 'toss');
  }

  /**
   * サーブ用HUDの状態更新（上スワイプサーブ対応）
   */
  updateServeState({ phase, isPlayerServing }) {
    this._serveCanTrigger = Boolean(isPlayerServing);
    this.btnServe.classList.toggle('is-disabled', !isPlayerServing);
    this.btnServe.classList.toggle('is-compact', Boolean(isPlayerServing && phase !== 'wait'));

    if (!isPlayerServing) {
      this.btnServe.style.display = 'none';
      this.serveGuideEl.innerHTML = 'CPU SERVE<br>飛来したら画面タップでレシーブ！';
      return;
    }

    this.btnServe.style.display = 'flex';
    if (phase === 'wait') {
      this.btnServeLabel.textContent = 'SERVE TOSS';
      this.btnServeSub.textContent = 'トス要求';
      this.serveGuideEl.innerHTML = '画面タップ or ボタンで右前衛からトス！';
    } else {
      this.btnServeLabel.textContent = 'KICK';
      this.btnServeSub.textContent = 'PC補助';
      this.serveGuideEl.innerHTML =
        '▲ 画面を上スワイプでホースサーブ！<br>左右=コース ・ 速さ/距離=威力';
    }
  }

  /**
   * 攻撃3タッチ目：ジャンプ→空中アタック（シザース / ローリング）2段階状態を更新
   * @param {number} ballHeight
   * @param {boolean} [inReach=true]
   * @param {{ isAirborne?: boolean, jumpProgress?: number, attackerStats?: Object | null }} [options]
   */
  updateAttackState(ballHeight, inReach = true, options = {}) {
    const isAirborne = Boolean(options.isAirborne);
    const jumpProgress = Math.max(0, Math.min(1, options.jumpProgress ?? 0));
    const avail = getAttackAvailability(ballHeight, options.attackerStats || null);

    this.inAttackReach = inReach;
    this.isAirborne = isAirborne;
    this.availability = {
      ballHeight: avail.ballHeight,
      tap: false,
      scissors: isAirborne && inReach && avail.scissors,
      rolling: isAirborne && inReach && avail.rolling,
    };

    // ジャンプボタン
    this.btnJump.classList.toggle('is-ready', !isAirborne);
    this.btnJump.classList.toggle('is-airborne', isAirborne);
    const jumpSub = this.btnJump.querySelector('.hud-btn-sub');
    if (jumpSub) {
      jumpSub.textContent = isAirborne ? '滞空中！' : inReach ? '今だ跳べ！' : '1st 跳躍';
    }

    // シザース＆ローリング（ジャンプ中かつ高さ＆リーチ成立時のみ発光）
    this.btnScissors.classList.toggle('is-ready', this.availability.scissors);
    this.btnRolling.classList.toggle('is-ready', this.availability.rolling);

    const sciSub = this.btnScissors.querySelector('.hud-btn-sub');
    if (sciSub) {
      sciSub.textContent = this.availability.scissors
        ? '発動OK!'
        : isAirborne
          ? '打点待ち'
          : '跳んで発動';
    }
    const rolSub = this.btnRolling.querySelector('.hud-btn-sub');
    if (rolSub) {
      rolSub.textContent = this.availability.rolling
        ? '発動OK!'
        : isAirborne
          ? '2.5m+待ち'
          : '2.5m+跳躍';
    }

    // 空中滞空ゲージ更新
    this.airStatusEl.classList.toggle('is-airborne', isAirborne);
    this.airStatusLabel.textContent = isAirborne ? 'AIRBORNE → 技選択!' : '1st ジャンプ → 技';
    this.airFill.style.width = isAirborne ? `${Math.round(jumpProgress * 100)}%` : '0%';

    // 高さゲージ更新
    const clampedH = Math.max(0, Math.min(4.2, avail.ballHeight));
    this.heightFill.style.height = `${((clampedH / 4.2) * 100).toFixed(1)}%`;
    this.heightVal.textContent = `${avail.ballHeight.toFixed(1)}m`;
    this.heightVal.style.color =
      avail.ballHeight >= ATTACK_HEIGHT.ROLLING.minHeight ? '#fde047' : '#e2e8f0';
  }

  /**
   * 守備時：ネット際距離・現在ロールに応じてボタン表示を更新
   */
  updateDefenseState(inBlockZone, activeRole) {
    this.inBlockZone = inBlockZone;
    this.btnReceive.classList.add('is-ready');
    this.btnBlock.classList.toggle('is-ready', inBlockZone);
    this.btnSwitch.classList.add('is-ready');

    const switchSub = this.btnSwitch.querySelector('.hud-btn-sub');
    if (switchSub) {
      switchSub.textContent = activeRole === 'killer' ? '→ 後方守備' : '→ ネット際';
    }
  }

  setAttackGaugesVisible(visible) {
    if (this.attackCluster) {
      this.attackCluster.classList.toggle('is-gauges-hidden', !visible);
    }
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    this.root.remove();
  }
}

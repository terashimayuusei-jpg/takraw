import { TOSS } from '../config.js';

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
/**
 * プロジェクト全体で共有する定数（Single Source of Truth）
 * Three.js の 1単位 = 1.0メートル
 * 原点 (0, 0, 0) = コート中央・ネット直下の床面
 */

export const COURT = Object.freeze({
  LENGTH: 13.4, // Z軸全長（自陣 +6.7m / 相手陣 -6.7m）
  WIDTH: 6.1, // X軸全幅（-3.05m 〜 +3.05m）
  HALF_LENGTH: 6.7,
  HALF_WIDTH: 3.05,
  LINE_WIDTH: 0.04, // 外周・サーブサークル線幅 4cm
  CENTER_LINE_WIDTH: 0.025, // センターライン幅
  SERVICE_CIRCLE_Z: 4.25, // サーブサークル中心のZ距離
  SERVICE_CIRCLE_RADIUS: 0.3, // サーブサークル内半径 30cm
  QUARTER_CIRCLE_RADIUS: 0.9, // ネット際クォーターサークル半径 90cm
  RUNOFF_X: 3.6, // 木目フロアの横方向余白
  RUNOFF_Z: 3.8, // 木目フロアの縦方向余白
});

export const NET = Object.freeze({
  HEIGHT: 1.52, // ネット上端（男子公式規格）
  BAND_HEIGHT: 0.7, // ネット網部分の縦幅
  BOTTOM_Y: 0.82, // ネット下端（1.52 - 0.70）
  TOP_TAPE_HEIGHT: 0.05, // 上端白帯の幅
  BOTTOM_TAPE_HEIGHT: 0.04, // 下端白帯の幅
  SIDE_TAPE_WIDTH: 0.05, // 左右サイド白帯の幅
  POST_OFFSET: 0.3, // サイドライン外側から支柱中心までの距離
  POST_HEIGHT: 1.55, // 支柱の高さ
  POST_RADIUS: 0.04, // 支柱半径
});

export const PHYSICS = Object.freeze({
  GRAVITY: 14.0, // 基本重力加速度 (m/s^2)
  BALL_RADIUS: 0.085, // 視認性を考慮した籐球半径 (m)
  NET_HIT_THRESHOLD: NET.HEIGHT + 0.085,
  BLOCK_ZONE_Z: 1.3, // ブロック可能エリア（|Z| < 1.3m）
  BLOCK_RANGE_X: 0.5, // ブロック判定のX許容差
});

export const RENDER = Object.freeze({
  MAX_DPR: 2, // devicePixelRatio 上限（60fps維持）
  SHADOW_MAP_SIZE: 1024, // 影マップ解像度固定
  FOV: 48,
  NEAR: 0.1,
  FAR: 110,
  BG_COLOR: 0x0b0f17,
  FOG_COLOR: 0x0b0f17,
  FOG_NEAR: 20,
  FOG_FAR: 52,
});

export const CAMERA = Object.freeze({
  TPS_OFFSET_Y: 2.65, // 3.2 → 2.65
  TPS_OFFSET_Z: 4.15, // 5.2 → 4.15
  HITSTOP_DURATION: 0.08,
});

export const TOSS = Object.freeze({
  QUICK_TIME: 0.75,
  QUICK_PEAK_Y: 2.3,
  LOB_TIME: 1.55,
  LOB_PEAK_Y: 4.2,
  TARGET_X_MIN: -2.2,
  TARGET_X_MAX: 2.2,
});

/**
 * アタック2種定義（TAP廃止・SCISSORS / ROLLING のみ）
 */
export const ATTACKS = Object.freeze({
  SCISSORS: { minHeight: 1.45, maxHeight: 3.85, flightTime: 0.6 },
  ROLLING: { minHeight: 2.5, maxHeight: 4.95, flightTime: 0.44 },
});

/**
 * 4ステータス定義（FLX = Reflex：QTEタイミング許容幅・トス/レシーブ安定性）
 */
export const STAT_KEYS = Object.freeze(['POW', 'JMP', 'SPD', 'FLX']);

/**
 * QTE 許容幅の基準定数（タイミング判定と共通使用）
 */
export const QTE = Object.freeze({
  FLX_BASE_STAT: 65,
  MIN_WINDOW_SCALE: 0.72,
  MAX_WINDOW_SCALE: 1.42,
});

export const ANIM_STATES = Object.freeze({
  IDLE: 'Idle',
  RUN: 'Run',
  RECEIVE: 'Receive',
  TOSS: 'Toss',
  SERVE_THROW: 'serve_throw', // ← 追加
  JUMP: 'Jump',
  SCISSORS: 'Scissors',
  ROLLING: 'Rolling',
  BLOCK: 'Block',
  SERVE: 'Serve',
  TAP: 'Tap', // モデル互換維持用（試合中未使用）
});
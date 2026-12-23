import { COURT } from '../config.js';

export const MINIGAME_IDS = Object.freeze({
  ATTACK_STRIKEOUT: 'attack_strikeout',
  SERVE_RECEIVE: 'serve_receive',
  TARGET_TOSS: 'target_toss',
});

export const MINIGAME_MAX_LIVES = 3;

/**
 * 3×2 ストラックアウトの着弾判定境界
 * Trajectory.js の FEINT_ATTACK (奥行き 1.4〜2.55m) と通常アタック (2.7〜5.75m) に合わせて Z = -2.65m で分割
 */
export const STRIKEOUT_SPLIT_Z = -2.65;

export const STRIKEOUT_CELLS = Object.freeze([
  // 手前（フェイント帯）
  { id: 'front_left', row: 'front', col: 'left', label: '手前・左', shotHint: 'FEINT', color: 0x38bdf8 },
  { id: 'front_center', row: 'front', col: 'center', label: '手前・中央', shotHint: 'FEINT', color: 0x34d399 },
  { id: 'front_right', row: 'front', col: 'right', label: '手前・右', shotHint: 'FEINT', color: 0xfacc15 },
  // 奥（速球帯）
  { id: 'back_left', row: 'back', col: 'left', label: '奥・左', shotHint: 'FAST', color: 0xa855f7 },
  { id: 'back_center', row: 'back', col: 'center', label: '奥・中央', shotHint: 'FAST', color: 0xf97316 },
  { id: 'back_right', row: 'back', col: 'right', label: '奥・右', shotHint: 'FAST', color: 0xf43f5e },
]);

export function getStrikeoutCellRect(cell) {
  const halfW = COURT.HALF_WIDTH;
  const colW = (halfW * 2) / 3;
  let minX = -halfW;
  let maxX = -halfW + colW;
  if (cell.col === 'center') {
    minX = -halfW + colW;
    maxX = halfW - colW;
  } else if (cell.col === 'right') {
    minX = halfW - colW;
    maxX = halfW;
  }

  const isFront = cell.row === 'front';
  const minZ = isFront ? STRIKEOUT_SPLIT_Z : -COURT.HALF_LENGTH;
  const maxZ = isFront ? -0.35 : STRIKEOUT_SPLIT_Z;

  return {
    minX,
    maxX,
    minZ,
    maxZ,
    centerX: (minX + maxX) * 0.5,
    centerZ: (minZ + maxZ) * 0.5,
    width: maxX - minX,
    depth: maxZ - minZ,
  };
}

/**
 * 3種のミニゲーム定義 & 2段階報酬ライン（スコアしきい値はここで微調整）
 */
export const MINIGAME_DEFS = Object.freeze([
  {
    id: MINIGAME_IDS.ATTACK_STRIKEOUT,
    order: 1,
    code: 'MG-01',
    name: 'ATTACK STRIKEOUT',
    nameJa: 'アタック・ストラックアウト',
    roleHint: '操作: アタッカーのみ',
    accentColor: '#FF4D4F',
    unitLabel: 'HITS',
    description:
      '自動トスマシーンのトスを追いかけ、相手コート6マスへ速球＆フェイントを打ち分けろ！進行するとシザース／ローリングの技指定も発生。',
    controlsHint: '左スティック: 移動＋打ち分け（下＝手前フェイント） / ジャンプ → シザース or ローリング',
    expPerPoint: 8,
    rewards: [
      { tier: 1, score: 15, characterId: 'mg_mini_jet', bonusExp: 200, label: '15点達成' },
      { tier: 2, score: 35, characterId: 'mg_golden_titan', bonusExp: 600, label: '35点達成（超難関）' },
    ],
  },
  {
    id: MINIGAME_IDS.SERVE_RECEIVE,
    order: 2,
    code: 'MG-02',
    name: 'RAPID SERVE RECEIVE',
    nameJa: '連続サーブレシーブ',
    roleHint: '操作: チーム全員',
    accentColor: '#E8B931',
    unitLabel: 'REC',
    description:
      'テニスラケットから繰り出される連続疑似サーブ＆フェイントを捌き続けろ！続くほどラケットが赤熱・白熱して球速が跳ね上がる。',
    controlsHint: '左スティック: 落下点へ移動 / 飛来ボールをタイミングよく画面タップ（PC: SPACE / J）',
    expPerPoint: 8,
    rewards: [
      { tier: 1, score: 15, characterId: 'mg_racket_master', bonusExp: 200, label: '15本達成' },
      { tier: 2, score: 35, characterId: 'mg_overheat', bonusExp: 600, label: '35本達成（超難関）' },
    ],
  },
  {
    id: MINIGAME_IDS.TARGET_TOSS,
    order: 3,
    code: 'MG-03',
    name: 'TARGET TOSS CHALLENGE',
    nameJa: 'ターゲット・トスチャレンジ',
    roleHint: '操作: トサーのみ',
    accentColor: '#38D9A9',
    unitLabel: 'PTS',
    description:
      'レーン上をスライドするブロック人形を見極め、空いたコースへトスを上げ続けろ！動くブロックには低いクイックトスで対抗。',
    controlsHint: '左スティック: 位置調整 / 右半面を上スワイプ（短＝クイック・長＝ロブ・左右＝コース）',
    expPerPoint: 10,
    rewards: [
      { tier: 1, score: 12, characterId: 'mg_dummy_01', bonusExp: 200, label: '12本達成' },
      { tier: 2, score: 30, characterId: 'mg_zero_g', bonusExp: 600, label: '30本達成（超難関）' },
    ],
  },
]);

export function getMinigameDef(id) {
  return MINIGAME_DEFS.find((d) => d.id === id) || MINIGAME_DEFS[0];
}
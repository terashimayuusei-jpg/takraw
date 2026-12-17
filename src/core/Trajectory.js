import { ATTACKS, COURT, NET, PHYSICS, TOSS } from '../config.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function normStat(stats, key, fallback = 65) {
  const val = stats && Number.isFinite(stats[key]) ? stats[key] : fallback;
  return clamp(val / 100, 0.3, 1.0);
}

/**
 * 始点 → 終点 を指定滞空時間 T で結ぶ初速ベクトルを計算
 * - curveAccelX: 横変化加速度 (m/s^2)（ホースサーブのカーブ変化量）
 * - gravity: 実効重力加速度 (m/s^2)（ドライブ回転による急降下）
 */
export function computeInitialVelocity(
  origin,
  target,
  flightTime,
  gravity = PHYSICS.GRAVITY,
  curveAccelX = 0
) {
  const T = Math.max(0.08, flightTime);
  const vx = (target.x - origin.x - 0.5 * curveAccelX * T * T) / T;
  const vy = (target.y - origin.y + 0.5 * gravity * T * T) / T;
  const vz = (target.z - origin.z) / T;
  return { vx, vy, vz };
}

/**
 * イン/アウトおよび着弾コート側判定
 */
export function evaluateCourtBounds(x, z) {
  const halfW = COURT.HALF_WIDTH + PHYSICS.BALL_RADIUS * 0.5;
  const halfL = COURT.HALF_LENGTH + PHYSICS.BALL_RADIUS * 0.5;
  const inBounds = Math.abs(x) <= halfW && Math.abs(z) <= halfL;
  const side = z >= 0 ? 'player' : 'opponent';
  return { inBounds, side };
}

/**
 * 任意の軌道（通常放物線＋変化球加速度対応）を構築
 *
 * @param {{ x: number, y: number, z: number }} origin
 * @param {{ x: number, y: number, z: number }} target
 * @param {number} flightTime
 * @param {Object} [meta]
 */
export function createTrajectory(origin, target, flightTime, meta = {}) {
  const T = Math.max(0.12, flightTime);
  const extraGravity = Number.isFinite(meta.extraGravity) ? meta.extraGravity : 0;
  const gravity = PHYSICS.GRAVITY + extraGravity;
  const curveAccelX = Number.isFinite(meta.curveAccelX) ? meta.curveAccelX : 0;

  const velocity = computeInitialVelocity(origin, target, T, gravity, curveAccelX);

  // 頂点計算
  const tApex = clamp(velocity.vy / gravity, 0, T);
  const apex = {
    t: tApex,
    x: origin.x + velocity.vx * tApex + 0.5 * curveAccelX * tApex * tApex,
    y: origin.y + velocity.vy * tApex - 0.5 * gravity * tApex * tApex,
    z: origin.z + velocity.vz * tApex,
  };

  // Z=0 ネット平面通過＆接触判定
  const crossesNet =
    (origin.z > 0 && target.z < 0) || (origin.z < 0 && target.z > 0);
  let netCheck = {
    crossesNet: false,
    tNet: null,
    xAtNet: origin.x,
    yAtNet: origin.y,
    hitNet: false,
    type: 'clear',
  };

  if (crossesNet && Math.abs(velocity.vz) > 1e-4) {
    const tNet = -origin.z / velocity.vz;
    if (tNet >= 0 && tNet <= T) {
      const xAtNet = origin.x + velocity.vx * tNet + 0.5 * curveAccelX * tNet * tNet;
      const yAtNet = origin.y + velocity.vy * tNet - 0.5 * gravity * tNet * tNet;

      const withinPosts = Math.abs(xAtNet) <= COURT.HALF_WIDTH + 0.35;
      const clearHeight = NET.HEIGHT + PHYSICS.BALL_RADIUS;
      const cordBand = PHYSICS.BALL_RADIUS * 1.15;

      let hitNet = false;
      let type = 'clear';
      if (withinPosts) {
        if (yAtNet < clearHeight - cordBand) {
          hitNet = true;
          type = 'net_fault';
        } else if (yAtNet < clearHeight + cordBand * 0.45) {
          hitNet = true;
          type = 'net_cord';
        }
      }

      netCheck = {
        crossesNet: true,
        tNet,
        xAtNet,
        yAtNet,
        hitNet,
        type,
      };
    }
  }

  const bounds = evaluateCourtBounds(target.x, target.z);

  return {
    origin: { x: origin.x, y: origin.y, z: origin.z },
    target: { x: target.x, y: target.y, z: target.z },
    velocity,
    flightTime: T,
    gravity,
    extraGravity,
    curveAccelX,
    apex,
    netCheck,
    bounds,
    shotType: meta.shotType || 'BALL',
    attackType: meta.attackType || null,
    power: Number.isFinite(meta.power) ? meta.power : 65,
    serveCurveX: curveAccelX,
  };
}

/**
 * 時刻 t におけるボール位置・速度・着弾状態を厳密サンプリング
 */
export function sampleTrajectory(trajectory, t) {
  const T = trajectory.flightTime;
  const clampedT = clamp(t, 0, T);
  const { origin, velocity, gravity, curveAccelX = 0 } = trajectory;

  const x = origin.x + velocity.vx * clampedT + 0.5 * curveAccelX * clampedT * clampedT;
  const rawY = origin.y + velocity.vy * clampedT - 0.5 * gravity * clampedT * clampedT;
  const y = Math.max(0, rawY);
  const z = origin.z + velocity.vz * clampedT;

  const vx = velocity.vx + curveAccelX * clampedT;
  const vy = velocity.vy - gravity * clampedT;
  const vz = velocity.vz;

  return {
    x,
    y,
    z,
    vx,
    vy,
    vz,
    t: clampedT,
    remainingTime: Math.max(0, T - clampedT),
    progress: T > 0 ? clampedT / T : 1,
    landed: t >= T,
  };
}

/**
 * ボール高さとアタッカーの JMP に基づき、発動可能な攻撃3種を判定
 * - JMP が高い選手ほど高打点レンジ（シザース／ローリングの上限）が拡張される
 */
export function getAttackAvailability(ballHeight, attackerStats = null) {
  const h = Number.isFinite(ballHeight) ? ballHeight : 0;
  const jmpNorm = normStat(attackerStats, 'JMP', 65);
  const jmpHeightBonus = Math.max(0, (jmpNorm - 0.6) * 0.85); // JMP 95 で +0.30m 拡張

  const scissorsMax = Math.max(ATTACKS.SCISSORS.maxHeight, 3.8) + jmpHeightBonus * 0.7;
  const rollingMin = Math.max(2.38, ATTACKS.ROLLING.minHeight - Math.max(0, (jmpNorm - 0.75) * 0.35));
  const rollingMax = Math.max(ATTACKS.ROLLING.maxHeight, 4.9) + jmpHeightBonus;

  return {
    ballHeight: h,
    tap: h >= ATTACKS.TAP.minHeight && h <= ATTACKS.TAP.maxHeight,
    scissors: h >= ATTACKS.SCISSORS.minHeight && h <= scissorsMax,
    rolling: h >= rollingMin && h <= rollingMax,
  };
}

/**
 * TEC（トス精度）を反映した2タッチ目トス軌道生成
 * - TEC が低いと目標打点からわずかにズレ・高さブレが発生し、高TECフィーダーは極上トスを安定供給
 */
export function createTossTrajectory(origin, tossData, feederStats = null, sideSign = 1) {
  const tecNorm = normStat(feederStats, 'TEC', 65);
  const scatter = clamp((1 - tecNorm) * 0.56, 0.03, 0.42);
  const jitterX = (Math.random() * 2 - 1) * scatter;
  const jitterZ = (Math.random() * 2 - 1) * scatter * 0.45;

  const targetX = clamp((tossData?.targetX ?? 0) + jitterX, TOSS.TARGET_X_MIN, TOSS.TARGET_X_MAX);
  const targetZ = sideSign * clamp(Math.abs(tossData?.targetZ ?? 0.92) + jitterZ, 0.62, 1.55);
  const heightRatio = clamp(tossData?.heightRatio ?? 0.85, 0, 1);

  // 高TECほど意図した滞空・頂点高さを正確に再現
  const heightJitter = (Math.random() * 2 - 1) * (1 - tecNorm) * 0.14;
  const flightTime = clamp((tossData?.flightTime ?? 1.44) + heightJitter, 0.78, 1.88);

  const G = PHYSICS.GRAVITY;
  const hitRefY = 1.42 + (0 - 1.42) * Math.pow(heightRatio, 0.75);
  const vRef = computeInitialVelocity(origin, { x: targetX, y: hitRefY, z: targetZ }, flightTime, G);
  const disc = vRef.vy * vRef.vy + 2 * G * Math.max(origin.y, 0.1);
  const floorFlightTime = (vRef.vy + Math.sqrt(disc)) / G;
  const floorTarget = {
    x: origin.x + vRef.vx * floorFlightTime,
    y: 0,
    z: origin.z + vRef.vz * floorFlightTime,
  };

  return {
    trajectory: createTrajectory(origin, floorTarget, floorFlightTime, {
      shotType: tossData?.typeLabel || 'TOSS',
    }),
    attackSpot: { x: targetX, z: targetZ },
  };
}

/**
 * SRV（球速＆横カーブ・ドライブ急降下変化量）＋ POW を反映したホースサーブ軌道生成
 * - SRV 55: 素直な放物線（滞空 ~1.28s、変化極小）
 * - SRV 94 (マレーシア等): 剛速球（滞空 ~0.78s）＋強烈なドライブ沈み込み＆横カーブ！
 */
export function createServeTrajectory(origin, options = {}) {
  const {
    aimX = 0,
    powerRatio = 0.82,
    targetSide = 'opponent',
    serverStats = null,
  } = options;

  const sideSign = targetSide === 'opponent' ? -1 : 1;
  const srvNorm = normStat(serverStats, 'SRV', 65);
  const powNorm = normStat(serverStats, 'POW', 65);

  const clampedAim = clamp(aimX, -1, 1);
  const clampedPower = clamp(powerRatio, 0.45, 1);

  // コース幅：高SRVほどサイドライン際まで鋭く狙える
  const maxWidth = 2.15 + srvNorm * 0.65;
  const targetX = clamp(clampedAim * maxWidth, -2.8, 2.8);
  const targetZ = sideSign * clamp(3.35 + clampedPower * 2.15 + powNorm * 0.45, 3.2, 6.15);

  // 球速（滞空時間）：SRV + POW で大幅に高速化
  let flightTime = 1.46 - (srvNorm * 0.34 + powNorm * 0.12 + clampedPower * 0.22);
  flightTime = clamp(flightTime, 0.74, 1.46);

  // 変化量（SRV 60以上で顕著になるドライブ急降下＋横マグヌスカーブ）
  const breakIntensity = clamp((srvNorm - 0.5) / 0.5, 0, 1);
  const extraGravity = breakIntensity * (1.8 + clampedPower * 2.6); // 最大 +4.4 m/s^2 の急降下ドライブ
  const curveDir = Math.abs(clampedAim) > 0.15 ? Math.sign(clampedAim) : (Math.random() < 0.5 ? 1 : -1);
  const curveAccelX = curveDir * breakIntensity * (1.4 + clampedPower * 2.1); // 最大 ±3.5 m/s^2 の横カーブ

  let traj = createTrajectory(origin, { x: targetX, y: 0, z: targetZ }, flightTime, {
    shotType: 'HORSE_SERVE',
    power: serverStats?.POW ?? 65,
    extraGravity,
    curveAccelX,
  });

  // 有効サーブが意図せずネット下部へ刺さらないよう最小限の弧を補正
  const minClearY = NET.HEIGHT + PHYSICS.BALL_RADIUS + 0.12;
  for (let i = 0; i < 6; i++) {
    if (!traj.netCheck.crossesNet || traj.netCheck.yAtNet >= minClearY) break;
    flightTime += 0.055;
    traj = createTrajectory(origin, { x: targetX, y: 0, z: targetZ }, flightTime, {
      shotType: 'HORSE_SERVE',
      power: serverStats?.POW ?? 65,
      extraGravity,
      curveAccelX,
    });
  }

  return traj;
}

/**
 * 3種アタック（TAP / SCISSORS / ROLLING）の軌道生成
 * - POW: 球速（滞空短縮）＆深さ加速
 * - JMP: 高打点時の急角度叩き込みボーナス
 * - TEC: 左右コース幅＆ネット際タップの精密落とし
 */
export function createAttackTrajectory(attackType, origin, options = {}) {
  const { aimX = 0, targetSide = 'opponent', attackerStats = null } = options;
  const sideSign = targetSide === 'opponent' ? -1 : 1;

  const powNorm = normStat(attackerStats, 'POW', 68);
  const jmpNorm = normStat(attackerStats, 'JMP', 68);
  const tecNorm = normStat(attackerStats, 'TEC', 64);

  // 高JMP選手は見た目だけでなく物理的な最高打点も引き上げられる
  const effectiveOriginY = origin.y + Math.max(0, (jmpNorm - 0.65) * 0.45);
  const strikeOrigin = { x: origin.x, y: effectiveOriginY, z: origin.z };

  let targetX = 0;
  let targetZ = sideSign * 4.0;
  let flightTime = 0.72;
  let shotLabel = 'ATTACK';
  let extraGravity = 0;

  if (attackType === 'tap') {
    // タップ：TEC が高いほどネット際ギリギリ＆左右ライン際へ精密に落とせる
    const widthRange = 2.2 + tecNorm * 0.62;
    const defaultSide = origin.x >= 0 ? -1.55 : 1.55;
    targetX = clamp(Math.abs(aimX) > 0.12 ? aimX * widthRange : defaultSide, -2.85, 2.85);
    const dropDepth = 2.15 - (tecNorm - 0.5) * 0.62; // 高TECは Z=1.7m の超手前落とし！
    targetZ = sideSign * clamp(dropDepth, 1.55, 2.55);
    flightTime = ATTACKS.TAP.flightTime - (tecNorm - 0.55) * 0.08;
    shotLabel = 'TAP';
  } else if (attackType === 'scissors') {
    // シザース：高打点＋POW＋TECで鋭角クロス・ストレートを射抜く
    const widthRange = 2.35 + tecNorm * 0.52;
    const defaultCross = origin.x >= 0 ? -1.6 : 1.6;
    targetX = clamp(Math.abs(aimX) > 0.12 ? aimX * widthRange : defaultCross, -2.85, 2.85);
    const heightBonus = clamp((effectiveOriginY - 2.0) / 1.5, 0, 1);
    const depth = 4.35 - heightBonus * 0.85 + powNorm * 0.8;
    targetZ = sideSign * clamp(depth, 3.05, 5.75);
    flightTime =
      ATTACKS.SCISSORS.flightTime -
      (powNorm - 0.55) * 0.16 -
      heightBonus * 0.06;
    extraGravity = powNorm * 1.4;
    shotLabel = 'SCISSORS';
  } else {
    // ローリング：高打点2.5m+から POW で超高速・急角度ドライブ叩き込み！
    const widthRange = 2.25 + tecNorm * 0.55;
    targetX = clamp(aimX * widthRange, -2.85, 2.85);
    const heightBonus = clamp((effectiveOriginY - 2.4) / 1.4, 0, 1);
    const depth = 4.15 - heightBonus * 0.95 + powNorm * 0.65;
    targetZ = sideSign * clamp(depth, 2.75, 5.45);
    flightTime =
      ATTACKS.ROLLING.flightTime -
      (powNorm - 0.55) * 0.18 -
      heightBonus * 0.05;
    extraGravity = 1.6 + powNorm * 2.4; // 強烈なトップスピン叩き落とし
    shotLabel = 'ROLLING';
  }

  flightTime = clamp(flightTime, 0.34, 1.25);

  let traj = createTrajectory(strikeOrigin, { x: targetX, y: 0, z: targetZ }, flightTime, {
    shotType: shotLabel,
    attackType,
    power: attackerStats?.POW ?? 68,
    extraGravity,
  });

  // ローリング/シザース/タップが自爆ネットフォルトにならない最小補正（極端に低い打点を除く）
  const minClear = NET.HEIGHT + PHYSICS.BALL_RADIUS + (attackType === 'tap' ? 0.16 : 0.08);
  for (let i = 0; i < 5; i++) {
    if (!traj.netCheck.crossesNet || traj.netCheck.yAtNet >= minClear) break;
    flightTime += 0.05;
    traj = createTrajectory(strikeOrigin, { x: targetX, y: 0, z: targetZ }, flightTime, {
      shotType: shotLabel,
      attackType,
      power: attackerStats?.POW ?? 68,
      extraGravity,
    });
  }

  return traj;
}

/**
 * ネット通過時の空間ブロック衝突＆POW vs JMP/POW 突破判定
 * - ブロッカー JMP: ネット上の最高到達高さ（blockPeakY）と横壁幅を直接強化（韓国の鉄壁ブロック）
 * - アタッカー POW: ブロックを弾き飛ばす BLAST THROUGH 突破力を直接強化（マレーシアの強打粉砕）
 */
export function evaluateBlockCollision(trajectory, blocker, attackerStats = null) {
  const net = trajectory?.netCheck;
  if (!net || !net.crossesNet || !blocker) {
    return { collided: false, outcome: 'clear', reboundTrajectory: null };
  }

  // ネット際ブロックゾーン外なら不成立
  if (Math.abs(blocker.z) >= PHYSICS.BLOCK_ZONE_Z) {
    return { collided: false, outcome: 'clear', reboundTrajectory: null };
  }

  const blkJmpNorm = normStat(blocker.stats, 'JMP', 65);
  const blkPowNorm = normStat(blocker.stats, 'POW', 65);
  const blkTecNorm = normStat(blocker.stats, 'TEC', 65);
  const atkPowNorm = normStat(attackerStats, 'POW', (trajectory.power || 68) / 100);
  const atkJmpNorm = normStat(attackerStats, 'JMP', 68);

  // 1. ブロック到達高さ＆横幅（JMP が大きく効く）
  const jumpElev = Math.max(0, blocker.jumpElevation || 0);
  const blockPeakY = blocker.isJumping
    ? 2.02 + jumpElev * 0.72 + blkJmpNorm * 0.58
    : 1.78 + blkJmpNorm * 0.14;

  const blockHalfWidth = blocker.isJumping
    ? 0.52 + blkJmpNorm * 0.24 + blkTecNorm * 0.1
    : 0.34;

  const dx = Math.abs(net.xAtNet - blocker.x);
  const heightMargin = blockPeakY - net.yAtNet;

  // 横幅または高さが届かなければブロックの上／横を打ち抜く
  if (dx > blockHalfWidth || heightMargin < -0.1) {
    return {
      collided: false,
      outcome: 'clear',
      reboundTrajectory: null,
      blockPeakY,
      netY: net.yAtNet,
      dx,
    };
  }

  // 2. ブロック接触成立 → POW vs ブロック強度で 3分岐（STUFF_BLOCK / ONE_TOUCH / BLAST_THROUGH）
  const isCoreHit = dx <= blockHalfWidth * 0.55 && heightMargin >= 0.1;
  const attackType = trajectory.attackType;

  const typePowerBonus =
    attackType === 'rolling' ? 16 : attackType === 'scissors' ? 6 : attackType === 'tap' ? -18 : 0;
  const attackForce = atkPowNorm * 100 + atkJmpNorm * 14 + typePowerBonus;
  const blockStrength =
    blkPowNorm * 46 +
    blkJmpNorm * 58 +
    (blocker.isJumping ? 14 : -22) +
    (isCoreHit ? 16 : -12) +
    clamp(heightMargin * 26, -10, 18);

  const forceDiff = attackForce - blockStrength;

  const attackerSideSign = trajectory.origin.z >= 0 ? 1 : -1;
  const defenderSideSign = -attackerSideSign;
  const impactOrigin = {
    x: net.xAtNet,
    y: Math.max(NET.HEIGHT + 0.12, net.yAtNet),
    z: 0,
  };

  let outcome;
  let reboundTrajectory;

  if (blocker.isJumping && isCoreHit && forceDiff < 14) {
    // 完全シャットアウトブロック：攻撃側コートの手前〜中盤へ鋭く叩き返す
    outcome = 'stuff_block';
    const stuffTarget = {
      x: clamp(net.xAtNet + (net.xAtNet - blocker.x) * 1.4, -2.55, 2.55),
      y: 0,
      z: attackerSideSign * clamp(2.15 + (1 - blkJmpNorm) * 0.9, 1.65, 3.25),
    };
    reboundTrajectory = createTrajectory(impactOrigin, stuffTarget, 0.58 - blkPowNorm * 0.1, {
      shotType: 'STUFF_BLOCK',
      power: blocker.stats?.POW ?? 68,
    });
  } else if (forceDiff >= 11 && attackType !== 'tap') {
    // パワー突破（BLAST THROUGH）：浅いブロックを吹き飛ばし守備側コートへ強烈に弾き飛ばす
    outcome = 'blast_through';
    const blastTarget = {
      x: clamp(trajectory.target.x + (Math.random() * 2 - 1) * 0.7, -2.75, 2.75),
      y: 0,
      z: defenderSideSign * clamp(Math.abs(trajectory.target.z) + 0.65, 3.8, 6.2),
    };
    reboundTrajectory = createTrajectory(impactOrigin, blastTarget, 0.54, {
      shotType: 'BLAST_THROUGH',
      attackType,
      power: attackerStats?.POW ?? 80,
    });
  } else {
    // ワンタッチ：ブロックで球威を殺して守備側コートへ高く緩やかに跳ね上げる
    outcome = 'one_touch';
    const oneTouchTarget = {
      x: clamp(net.xAtNet * 0.65 + (Math.random() * 2 - 1) * 0.9, -2.4, 2.4),
      y: 0,
      z: defenderSideSign * clamp(3.3 + Math.random() * 1.6, 2.8, 5.2),
    };
    reboundTrajectory = createTrajectory(impactOrigin, oneTouchTarget, 1.38, {
      shotType: 'ONE_TOUCH',
      power: 45,
    });
  }

  return {
    collided: true,
    outcome,
    reboundTrajectory,
    blockPeakY,
    netY: net.yAtNet,
    dx,
    forceDiff,
  };
}
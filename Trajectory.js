import { ATTACKS, COURT, NET, PHYSICS, TOSS } from '../config.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function normStat(stats, key, fallback = 65) {
  if (!stats) return clamp(fallback / 100, 0.3, 1.0);
  if (Number.isFinite(stats[key])) {
    return clamp(stats[key] / 100, 0.3, 1.0);
  }
  // 旧ステータス名フォールバック
  if (key === 'FLX') {
    const legacy = stats.TEC ?? stats.SRV ?? fallback;
    return clamp(legacy / 100, 0.3, 1.0);
  }
  return clamp(fallback / 100, 0.3, 1.0);
}

/**
 * 始点 → 終点 を指定滞空時間 T で結ぶ初速ベクトルを計算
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
 */
export function createTrajectory(origin, target, flightTime, meta = {}) {
  const T = Math.max(0.12, flightTime);
  const extraGravity = Number.isFinite(meta.extraGravity) ? meta.extraGravity : 0;
  const gravity = PHYSICS.GRAVITY + extraGravity;
  const curveAccelX = Number.isFinite(meta.curveAccelX) ? meta.curveAccelX : 0;

  const velocity = computeInitialVelocity(origin, target, T, gravity, curveAccelX);

  const tApex = clamp(velocity.vy / gravity, 0, T);
  const apex = {
    t: tApex,
    x: origin.x + velocity.vx * tApex + 0.5 * curveAccelX * tApex * tApex,
    y: origin.y + velocity.vy * tApex - 0.5 * gravity * tApex * tApex,
    z: origin.z + velocity.vz * tApex,
  };

  const crossesNet = (origin.z > 0 && target.z < 0) || (origin.z < 0 && target.z > 0);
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
 * ボール高さとアタッカーの JMP に基づき、発動可能な攻撃2種（SCISSORS / ROLLING）を判定
 * ※ TAP は Phase 2 より廃止（互換のため tap: false を返す）
 */
export function getAttackAvailability(ballHeight, attackerStats = null) {
  const h = Number.isFinite(ballHeight) ? ballHeight : 0;
  const jmpNorm = normStat(attackerStats, 'JMP', 65);
  const jmpHeightBonus = Math.max(0, (jmpNorm - 0.6) * 0.85);

  const scissorsMin = 1.45;
  const scissorsMax = Math.max(ATTACKS.SCISSORS.maxHeight, 3.85) + jmpHeightBonus * 0.7;
  const rollingMin = Math.max(2.38, ATTACKS.ROLLING.minHeight - Math.max(0, (jmpNorm - 0.75) * 0.35));
  const rollingMax = Math.max(ATTACKS.ROLLING.maxHeight, 4.95) + jmpHeightBonus;

  return {
    ballHeight: h,
    tap: false,
    scissors: h >= scissorsMin && h <= scissorsMax,
    rolling: h >= rollingMin && h <= rollingMax,
  };
}

/**
 * FLX（トス精度）を反映した2タッチ目トス軌道生成
 */
export function createTossTrajectory(origin, tossData, feederStats = null, sideSign = 1) {
  const flxNorm = normStat(feederStats, 'FLX', 65);
  const scatter = clamp((1 - flxNorm) * 0.54, 0.03, 0.4);
  const jitterX = (Math.random() * 2 - 1) * scatter;
  const jitterZ = (Math.random() * 2 - 1) * scatter * 0.45;

  const targetX = clamp((tossData?.targetX ?? 0) + jitterX, TOSS.TARGET_X_MIN, TOSS.TARGET_X_MAX);
  const targetZ = sideSign * clamp(Math.abs(tossData?.targetZ ?? 0.92) + jitterZ, 0.62, 1.55);
  const heightRatio = clamp(tossData?.heightRatio ?? 0.85, 0, 1);

  const heightJitter = (Math.random() * 2 - 1) * (1 - flxNorm) * 0.14;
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

export function createServeTrajectory(origin, options = {}) {
  const {
    aimX = 0,
    powerRatio = 0.82,
    timingQuality = 0.85,
    targetSide = 'opponent',
    serverStats = null,
  } = options;

  const sideSign = targetSide === 'opponent' ? -1 : 1;
  const powNorm = normStat(serverStats, 'POW', 65);
  const flxNorm = normStat(serverStats, 'FLX', 65);
  const serveSkill = powNorm * 0.55 + flxNorm * 0.45;

  const clampedAim = clamp(aimX, -1, 1);
  const clampedPower = clamp(powerRatio, 0.45, 1);
  const clampedTiming = clamp(timingQuality, 0.45, 1.0);

  // ▼ 肌感調整ポイント1：コース幅（aimX = ±1.0 でサイドラインを少し越える設計）
  // FLXが低い or タイミングが悪いとブレが増えてラインを割りやすい
  const aimSpread = (1 - flxNorm * 0.55) * (1.1 - clampedTiming) * 0.55;
  const aimNoise = (Math.random() * 2 - 1) * aimSpread;
  const maxWidth = COURT.HALF_WIDTH + 0.38; // ギリギリ攻めるとサイドアウトになる幅
  const targetX = clamp(clampedAim * maxWidth + aimNoise, -(COURT.HALF_WIDTH + 0.9), COURT.HALF_WIDTH + 0.9);

  // ▼ 肌感調整ポイント2：奥行き（powerRatio 0.92以上やタイミングずれでオーバーアウトする）
  const depthOver = Math.max(0, clampedPower - 0.88) * 5.2; // MAXパワー付近で伸びる
  const timingOver = (1 - clampedTiming) * 0.95;            // タイミングずれで伸びやすい
  const rawDepth = 3.35 + clampedPower * 2.95 + powNorm * 0.45 + depthOver + timingOver;
  const targetZ = sideSign * clamp(rawDepth, 2.8, COURT.HALF_LENGTH + 0.95);

  // ▼ 肌感調整ポイント3：サーブ球速（滞空時間を短縮して高速化：旧 1.48 / 下限 0.72）
  let flightTime =
    1.12 - (serveSkill * 0.28 + powNorm * 0.08 + clampedPower * 0.24 + (clampedTiming - 0.5) * 0.12);
  flightTime = clamp(flightTime, 0.48, 1.08);

  // 変化量（ドライブ急降下＋横カーブ）
  const breakIntensity = clamp((serveSkill - 0.42) / 0.58, 0, 1) * (0.65 + clampedTiming * 0.35);
  const extraGravity = breakIntensity * (2.2 + clampedPower * 3.0);
  const curveDir = Math.abs(clampedAim) > 0.15 ? Math.sign(clampedAim) : Math.random() < 0.5 ? 1 : -1;
  const curveAccelX = curveDir * breakIntensity * (1.45 + clampedPower * 2.2);

  // ▼ ネット越え強制回避ループを削除：
  // タイミングや打点が低く強すぎると、ちゃんとネットに引っかかる（NET_FAULT / NET_CORD）
  return createTrajectory(origin, { x: targetX, y: 0, z: targetZ }, flightTime, {
    shotType: 'HORSE_SERVE',
    power: Math.round((serverStats?.POW ?? 65) * (0.85 + clampedTiming * 0.2)),
    extraGravity,
    curveAccelX,
  });
}
/**
 * 2種アタック（SCISSORS / ROLLING）の軌道生成
 * - POW: 球速（滞空短縮）＆深さ加速
 * - JMP: 高打点時の急角度叩き込みボーナス
 * - FLX: 左右コース幅の鋭さ
 * - timingQuality: ジャンプ→空中アタックの打点一致度（0.5〜1.0）
 */
export function createAttackTrajectory(attackType, origin, options = {}) {
  const resolvedType = attackType === 'rolling' ? 'rolling' : 'scissors';
  const {
    aimX = 0,
    timingQuality = 0.85,
    targetSide = 'opponent',
    attackerStats = null,
  } = options;
  const sideSign = targetSide === 'opponent' ? -1 : 1;

  const powNorm = normStat(attackerStats, 'POW', 68);
  const jmpNorm = normStat(attackerStats, 'JMP', 68);
  const flxNorm = normStat(attackerStats, 'FLX', 64);
  const tq = clamp(timingQuality, 0.5, 1.0);

  const effectiveOriginY = origin.y + Math.max(0, (jmpNorm - 0.65) * 0.45);
  const strikeOrigin = { x: origin.x, y: effectiveOriginY, z: origin.z };

  let targetX = 0;
  let targetZ = sideSign * 4.0;
  let flightTime = 0.62;
  let shotLabel = 'SCISSORS';
  let extraGravity = 0;

  if (resolvedType === 'scissors') {
    const widthRange = 2.35 + flxNorm * 0.52;
    const defaultCross = origin.x >= 0 ? -1.6 : 1.6;
    targetX = clamp(Math.abs(aimX) > 0.12 ? aimX * widthRange : defaultCross, -2.85, 2.85);
    const heightBonus = clamp((effectiveOriginY - 2.0) / 1.5, 0, 1);
    const depth = 4.35 - heightBonus * 0.85 + powNorm * 0.78;
    targetZ = sideSign * clamp(depth, 3.0, 5.75);
    flightTime =
      ATTACKS.SCISSORS.flightTime -
      (powNorm - 0.55) * 0.15 -
      heightBonus * 0.06 -
      (tq - 0.7) * 0.09;
    extraGravity = powNorm * 1.45 * (0.8 + tq * 0.25);
    shotLabel = 'SCISSORS';
  } else {
    const widthRange = 2.25 + flxNorm * 0.55;
    targetX = clamp(aimX * widthRange, -2.85, 2.85);
    const heightBonus = clamp((effectiveOriginY - 2.4) / 1.4, 0, 1);
    const depth = 4.15 - heightBonus * 0.95 + powNorm * 0.65;
    targetZ = sideSign * clamp(depth, 2.7, 5.45);
    flightTime =
      ATTACKS.ROLLING.flightTime -
      (powNorm - 0.55) * 0.18 -
      heightBonus * 0.05 -
      (tq - 0.7) * 0.08;
    extraGravity = (1.6 + powNorm * 2.4) * (0.85 + tq * 0.25);
    shotLabel = 'ROLLING';
  }

  flightTime = clamp(flightTime, 0.32, 1.1);
  const effPower = Math.round((attackerStats?.POW ?? 68) * (0.84 + tq * 0.22));

  let traj = createTrajectory(strikeOrigin, { x: targetX, y: 0, z: targetZ }, flightTime, {
    shotType: shotLabel,
    attackType: resolvedType,
    power: effPower,
    extraGravity,
  });

  const minClear = NET.HEIGHT + PHYSICS.BALL_RADIUS + 0.08;
  for (let i = 0; i < 5; i++) {
    if (!traj.netCheck.crossesNet || traj.netCheck.yAtNet >= minClear) break;
    flightTime += 0.05;
    traj = createTrajectory(strikeOrigin, { x: targetX, y: 0, z: targetZ }, flightTime, {
      shotType: shotLabel,
      attackType: resolvedType,
      power: effPower,
      extraGravity,
    });
  }

  return traj;
}

/**
 * ネット通過時の空間ブロック衝突＆POW vs JMP/POW 突破判定
 */
export function evaluateBlockCollision(trajectory, blocker, attackerStats = null) {
  const net = trajectory?.netCheck;
  if (!net || !net.crossesNet || !blocker) {
    return { collided: false, outcome: 'clear', reboundTrajectory: null };
  }

  if (Math.abs(blocker.z) >= PHYSICS.BLOCK_ZONE_Z) {
    return { collided: false, outcome: 'clear', reboundTrajectory: null };
  }

  const blkJmpNorm = normStat(blocker.stats, 'JMP', 65);
  const blkPowNorm = normStat(blocker.stats, 'POW', 65);
  const blkFlxNorm = normStat(blocker.stats, 'FLX', 65);
  const atkPowNorm = normStat(attackerStats, 'POW', (trajectory.power || 68) / 100);
  const atkJmpNorm = normStat(attackerStats, 'JMP', 68);

  const jumpElev = Math.max(0, blocker.jumpElevation || 0);
  const blockPeakY = blocker.isJumping
    ? 2.02 + jumpElev * 0.72 + blkJmpNorm * 0.58
    : 1.78 + blkJmpNorm * 0.14;

  const blockHalfWidth = blocker.isJumping
    ? 0.52 + blkJmpNorm * 0.24 + blkFlxNorm * 0.1
    : 0.34;

  const dx = Math.abs(net.xAtNet - blocker.x);
  const heightMargin = blockPeakY - net.yAtNet;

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

  const isCoreHit = dx <= blockHalfWidth * 0.55 && heightMargin >= 0.1;
  const attackType = trajectory.attackType;

  const typePowerBonus = attackType === 'rolling' ? 16 : attackType === 'scissors' ? 6 : 0;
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
  } else if (forceDiff >= 11) {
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
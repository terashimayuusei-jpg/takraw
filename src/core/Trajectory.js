import { ATTACKS, COURT, NET, PHYSICS, TOSS } from '../config.js';

// import の直後に追加
const ONLINE_TUNING = Object.freeze({
  SERVE_SPEED_SCALE: 0.8,        // オンライン時：通常サーブの速度を20%減（滞空時間 = 1 / 0.8 = 1.25倍）
  FEINT_FLIGHT_TIME_SCALE: 1.2,  // オンライン時：フェイント（サーブ／アタック）の滞空時間を20%増
});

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
  const scissorsMax = Math.min(4.5, Math.max(ATTACKS.SCISSORS.maxHeight, 3.85) + jmpHeightBonus * 0.7);
  const rollingMin = Math.max(2.38, ATTACKS.ROLLING.minHeight - Math.max(0, (jmpNorm - 0.75) * 0.35));
  const rollingMax = Math.min(4.5, ATTACKS.ROLLING.maxHeight + jmpHeightBonus);

  return {
    ballHeight: h,
    tap: false,
    scissors: h >= scissorsMin && h <= scissorsMax,
    rolling: h >= rollingMin && h <= rollingMax,
  };
}

/**
 * FLX（トス精度）を反映した2タッチ目トス軌道生成
 * 

 */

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
  console.log('SERVE_CHECK', { isFeint: options.isFeint, powerRatio: options.powerRatio });
  const {
    aimX = 0,
    powerRatio = 0.82,
    timingQuality = 0.85,
    targetSide = 'opponent',
    serverStats = null,
    isOnline = false, // ★追加
  } = options;

  const sideSign = targetSide === 'opponent' ? -1 : 1;
  const powNorm = normStat(serverStats, 'POW', 65);
  const flxNorm = normStat(serverStats, 'FLX', 65);
  const serveSkill = powNorm * 0.55 + flxNorm * 0.45;

  const clampedAim = clamp(aimX, -1, 1);
  const clampedPower = clamp(powerRatio, 0.45, 1);
  const clampedTiming = clamp(timingQuality, 0.45, 1.0);

  // ▼ 下フリック：フェイント（ドロップ）サーブ
  if (options.isFeint) {
    const dropStrength = clamp(powerRatio, 0, 1); // 下に引くほどネット際へ短く落とす
    const targetX = clamp(
      clampedAim * (COURT.HALF_WIDTH - 0.3),
      -(COURT.HALF_WIDTH + 0.35),
      COURT.HALF_WIDTH + 0.35
    );

    // 軽く下スワイプで約3.1m、強めで約1.5mに着弾
    const rawDepth = clamp(3.15 - dropStrength * 1.65, 1.45, 3.2);
    const targetZ = sideSign * rawDepth;

    // 通常はネット上 +1.10〜1.55m のふわっとした山なり（反応できる滞空時間を確保）
    // 引きすぎ（PERFECT: 92%超 / GOOD: 87%超 / NORMAL: 82%超）の時だけ低く落ちてネットのリスクが出る
    const clearY = NET.HEIGHT + PHYSICS.BALL_RADIUS;
    const riskThreshold = 0.82 + Math.max(0, clampedTiming - 0.68) * 0.32;
    const overPull = Math.max(0, dropStrength - riskThreshold);
    const desiredNetY =
      overPull > 0
        ? clearY + 0.08 - overPull * 4.2
        : clearY + 1.55 - dropStrength * 0.45;

    // 狙ったネット通過高さになるよう滞空時間を物理逆算
    const z0 = Math.max(0.5, Math.abs(origin.z));
    const z1 = rawDepth;
    const alpha = z0 / (z0 + z1);
    const oneMinusAlpha = 1 - alpha;
    const riseNeeded = Math.max(0.12, desiredNetY - origin.y * oneMinusAlpha);
    const calcFlightTime = Math.sqrt(
      (2 * riseNeeded) / Math.max(0.1, PHYSICS.GRAVITY * alpha * oneMinusAlpha)
    );
    let flightTime = clamp(calcFlightTime, 0.75, 1.72);

    if (isOnline) {
      flightTime *= ONLINE_TUNING.FEINT_FLIGHT_TIME_SCALE; // ★フェイントサーブ滞空時間 +20%
    }

    return createTrajectory(origin, { x: targetX, y: 0, z: targetZ }, flightTime, {
      shotType: 'FEINT_SERVE',
      power: 40,
      extraGravity: 0,
      curveAccelX: 0,
    });
  }

  // ▼ コース幅：通常はサイドライン内ギリギリに収まり、低FLX＋タイミングずれ時のみサイドアウトの危険が出る
  const aimSpread = (1 - flxNorm * 0.65) * (1.05 - clampedTiming) * 0.5;
  const aimNoise = (Math.random() * 2 - 1) * aimSpread;
  const maxWidth = COURT.HALF_WIDTH - 0.14;
  const targetX = clamp(clampedAim * maxWidth + aimNoise, -(COURT.HALF_WIDTH + 0.65), COURT.HALF_WIDTH + 0.65);

  // ▼ 奥行き：MAXパワー＆高POWでもタイミングが合えばベースライン際(約6.35m)に収まる
  //   タイミングが大きくズレたとき（clampedTiming < 0.78）だけオーバーアウトの危険が出る
  const timingMiss = Math.max(0, 0.78 - clampedTiming);
  const depthOver = Math.max(0, clampedPower - 0.92) * 1.4;
  const timingOver = timingMiss * 2.6;
  const rawDepth = 3.25 + clampedPower * 2.55 + powNorm * 0.42 + depthOver + timingOver;
  const targetZ = sideSign * clamp(rawDepth, 2.8, COURT.HALF_LENGTH + 0.75);

  // ▼ サーブ球速（滞空時間）
  let flightTime =
    1.12 - (serveSkill * 0.28 + powNorm * 0.08 + clampedPower * 0.24 + (clampedTiming - 0.5) * 0.12);
  flightTime = clamp(flightTime, 0.48, 1.08);

  // 変化量（ドライブ急降下＋横カーブ）
  const breakIntensity = clamp((serveSkill - 0.42) / 0.58, 0, 1) * (0.65 + clampedTiming * 0.35);
  let extraGravity = breakIntensity * (2.2 + clampedPower * 3.0);
  const curveDir = Math.abs(clampedAim) > 0.15 ? Math.sign(clampedAim) : Math.random() < 0.5 ? 1 : -1;
  let curveAccelX = curveDir * breakIntensity * (1.45 + clampedPower * 2.2);

  // ★オンライン時：球速を20%落としつつ、重力とカーブも連動させて低い弾道を維持
  if (isOnline) {
    const s = ONLINE_TUNING.SERVE_SPEED_SCALE;
    const s2 = s * s;
    flightTime /= s;
    const scaledGravity = (PHYSICS.GRAVITY + extraGravity) * s2;
    extraGravity = scaledGravity - PHYSICS.GRAVITY;
    curveAccelX *= s2;
  }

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
    aimZ = 0,
    timingQuality = 0.85,
    targetSide = 'opponent',
    attackerStats = null,
    isOnline = false, // ★追加
  } = options;
  const sideSign = targetSide === 'opponent' ? -1 : 1;

  const powNorm = normStat(attackerStats, 'POW', 68);
  const jmpNorm = normStat(attackerStats, 'JMP', 68);
  const flxNorm = normStat(attackerStats, 'FLX', 64);
  const tq = clamp(timingQuality, 0.5, 1.0);

  // 最大打点は 4.5m に制限
  const effectiveOriginY = Math.min(4.5, origin.y + Math.max(0, (jmpNorm - 0.65) * 0.45));
  const strikeOrigin = { x: origin.x, y: effectiveOriginY, z: origin.z };

  // 下スティック入力でフェイントアタック（下入力＝負の値）
  const isFeintAttack = aimZ <= -0.35;

  let targetX = 0;
  let targetZ = sideSign * 4.0;
  let flightTime = 0.62;
  let shotLabel = 'SCISSORS';
  let extraGravity = 0;
  let effPower = Math.round((attackerStats?.POW ?? 68) * (0.84 + tq * 0.22));

  if (isFeintAttack) {
    const feintStrength = clamp((-aimZ - 0.35) / 0.65, 0, 1);
    // 下スティック入力と同時の横入力は aimX が小さくなりやすいため補正してライン際まで振る
    const boostedAimX = clamp(aimX * 1.45, -1, 1);
    const maxFeintX = COURT.HALF_WIDTH - 0.05;
    const widthRange = maxFeintX * (0.86 + flxNorm * 0.14);
    targetX = clamp(boostedAimX * widthRange, -maxFeintX, maxFeintX);
    // 下に引くほどネット際へ短く落とす（約1.4m〜2.45m）
    const depth = clamp(2.45 - feintStrength * 1.0, 1.4, 2.55);
    targetZ = sideSign * depth;

    // 打点からふわっと上に浮き上がる山なり（目標の頂点高さ）から滞空時間を逆算
    const clearY = NET.HEIGHT + PHYSICS.BALL_RADIUS;
    const arcLift =  feintStrength * 0.25; // 打点より +0.65〜0.90m 上へ浮かせる
    const minApexY = clearY + 0.9 + feintStrength * 0.25; // 低打点でもネット上 +0.90〜1.15m を確保
    const desiredApexY = Math.max(strikeOrigin.y + arcLift, minApexY);

    const g = PHYSICS.GRAVITY;
    const vy = Math.sqrt(2 * g * Math.max(0.12, desiredApexY - strikeOrigin.y));
    const calcFlightTime = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0.1, strikeOrigin.y))) / g;
    flightTime = clamp(calcFlightTime, 0.85, 1.45);
    extraGravity = 0;
    shotLabel = 'FEINT_ATTACK';
    effPower = Math.round(38 + flxNorm * 14);
  } else if (resolvedType === 'scissors') {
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

  flightTime = clamp(flightTime, 0.32, 1.4);

  if (isFeintAttack && isOnline) {
    flightTime *= ONLINE_TUNING.FEINT_FLIGHT_TIME_SCALE; // ★フェイントアタック滞空時間 +20%
  }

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

  // ネット通過時の高さを必ず 3.2m 以下に落とす（山なりフェイントは対象外）
  const maxNetY = 3.2;
  if (!isFeintAttack && traj.netCheck.crossesNet && traj.netCheck.yAtNet > maxNetY) {
    const z0 = Math.max(0.1, Math.abs(strikeOrigin.z));
    let absZ1 = Math.abs(targetZ);

    // 高打点時は直線でも 3.2m 以下を通る角度になるよう着弾奥行きを詰める
    const lineCap = maxNetY - 0.14;
    if (strikeOrigin.y > lineCap) {
      const maxDepth = z0 * (lineCap / (strikeOrigin.y - lineCap));
      absZ1 = Math.min(absZ1, Math.max(0.75, maxDepth));
      targetZ = sideSign * absZ1;
    }

    const alpha = z0 / (z0 + absZ1);
    const oneMinusAlpha = 1 - alpha;
    const gTotal = PHYSICS.GRAVITY + extraGravity;
    const archBudget = maxNetY - strikeOrigin.y * oneMinusAlpha;

    if (archBudget > 0.02) {
      const maxFlightT = Math.sqrt(
        (2 * archBudget) / Math.max(0.1, gTotal * alpha * oneMinusAlpha)
      );
      flightTime = clamp(Math.min(flightTime, maxFlightT), 0.22, 1.1);
    } else {
      flightTime = clamp(flightTime, 0.22, 0.34);
    }

    traj = createTrajectory(strikeOrigin, { x: targetX, y: 0, z: targetZ }, flightTime, {
      shotType: shotLabel,
      attackType: resolvedType,
      power: effPower,
      extraGravity,
    });

    // 安全補正：まだ 3.2m を超える場合は追加重力・滞空・奥行きを詰めて確実に収める
    for (let i = 0; i < 5 && traj.netCheck.crossesNet && traj.netCheck.yAtNet > maxNetY; i++) {
      extraGravity *= 0.5;
      absZ1 = Math.max(0.65, absZ1 * 0.86);
      targetZ = sideSign * absZ1;
      flightTime = Math.max(0.22, flightTime * 0.9);
      traj = createTrajectory(strikeOrigin, { x: targetX, y: 0, z: targetZ }, flightTime, {
        shotType: shotLabel,
        attackType: resolvedType,
        power: effPower,
        extraGravity,
      });
    }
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
  // ジャンプ中のみ高く届く（地上は 1.48m 程度に下げて、飛ばないと止まらないようにする）
  const blockPeakY = blocker.isJumping
    ? 1.88 + jumpElev * 0.68 + blkJmpNorm * 0.45
    : 1.48 + blkJmpNorm * 0.1;

  const blockHalfWidth = blocker.isJumping
    ? 0.44 + blkJmpNorm * 0.2 + blkFlxNorm * 0.08
    : 0.28;

  const dx = Math.abs(net.xAtNet - blocker.x);
  const heightMargin = blockPeakY - net.yAtNet;

  // heightMargin < 0.02 に引き締め（最高点より上なら綺麗に抜ける）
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

  const isFeintAttack = trajectory.shotType === 'FEINT_ATTACK';
  const typePowerBonus = isFeintAttack
    ? -28
    : attackType === 'rolling'
      ? 16
      : attackType === 'scissors'
        ? 6
        : 0;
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
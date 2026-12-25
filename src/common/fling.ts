/**
 * Residual velocity (fling) projection.
 *
 * When a pan is released while moving, the view keeps travelling
 * and decelerates to a stop, like Google Maps. Google's values are
 * unpublished, so these are the MapLibre/Mapbox defaults:
 *
 * - linearity 0.3: only 30% of release velocity carries over
 * - maxSpeed 1400 px/s: cap, however hard the fling
 * - deceleration 2500 px/s^2: constant braking to a stop
 *
 * @param velocity per-axis speed, px/ms, unsigned (use-gesture)
 * @param direction per-axis sign, -1/0/1 (use-gesture)
 * @returns projected travel, px, signed; [0, 0] below threshold
 */
export function flingOffset(
  velocity: [number, number],
  direction: [number, number],
): [number, number] {
  // Signed velocity vector, converted px/ms -> px/s.
  const vx = velocity[0] * direction[0] * 1000;
  const vy = velocity[1] * direction[1] * 1000;

  // Overall speed, px/s.
  const speed = Math.hypot(vx, vy);

  // Too slow to be a fling: stop where released.
  if (speed <= 50) return [0, 0];

  // Carry over 30% of velocity, capped at 1400 px/s.
  const capped = Math.min(speed * 0.3, 1400);

  // Seconds until braking at 2500 px/s^2 brings it to rest.
  // (Dividing by linearity undoes its effect on duration, as in
  // MapLibre: duration = speed / (deceleration * linearity).)
  const duration = capped / (2500 * 0.3);

  // Distance travelled while braking: average speed * duration,
  // average speed being half the starting speed.
  const dist = (capped * duration) / 2;

  // Scale the velocity vector so its length is exactly dist,
  // preserving direction at any angle.
  const k = dist / speed;

  return [vx * k, vy * k];
}

/**
 * Project a scalar rate forward with exponential friction decay:
 * v(t) = v0 * exp(-t/tau); total travel = v0 * tau.
 * @param rate units per second at release
 * @param tau decay time constant, seconds
 * @param cap maximum absolute rate
 * @returns total projected change in units
 */
export function projectRate(rate: number, tau = 0.3, cap = 4): number {
  const capped = Math.max(-cap, Math.min(cap, rate));
  return capped * tau;
}

/**
 * Projected zoom after a pinch is released while still moving.
 *
 * Worked example: fingers 200 px apart separating at 0.2 px/ms
 * (200 px/s) have relative rate 200/200 = 1/s. With 50% velocity
 * carry-over and tau 0.375, log-zoom travel is 1 * 0.4 * 0.375
 * = 0.1875, so z = 4 coasts to 4 * exp(0.1875) = 4.825.
 *
 * @param z zoom at release
 * @param distancePx finger distance at release, px
 * @param signedVelocityPxPerMs separation velocity, signed, px/ms
 * @returns projected zoom target (caller clamps to zoom range)
 */
export function projectedPinchZoom(
  z: number,
  distancePx: number,
  signedVelocityPxPerMs: number,
): number {
  // Relative separation rate, per second: scale-free, so the same
  // gesture multiplies zoom by the same factor at any depth.
  const relativeRate = (signedVelocityPxPerMs / Math.max(distancePx, 1)) * 1000;

  // Exponential friction: travel = carry-over rate * tau, capped.
  const logTravel = projectRate(relativeRate * 0.5, 0.375, 4);

  return z * Math.exp(logTravel);
}

/**
 * Projected extra rotation after a twist is released while moving.
 *
 * Worked example: twisting at 0.18 deg/ms (180 deg/s) with 5%
 * velocity carry-over and tau 1.5 coasts a further
 * 180 * 0.05 * 1.5 = 13.5 degrees (0.2356 rad).
 *
 * @param signedVelocityDegPerMs angular velocity, signed, deg/ms
 * @returns projected extra rotation, radians, signed
 */
export function projectedRotationDelta(signedVelocityDegPerMs: number): number {
  // Angular velocity, rad/s.
  const omega = signedVelocityDegPerMs * 1000 * (Math.PI / 180);

  // Exponential friction: travel = carry-over rate * tau, capped.
  return projectRate(omega * 0.05, 1.5, 8);
}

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
 * Project a scalar rate forward with friction decay.
 * @param rate units per second at release
 * @param seconds projection horizon
 * @param cap maximum absolute rate
 * @returns projected change in units
 */
export function projectRate(rate: number, seconds = 0.25, cap = 2): number {
  const capped = Math.max(-cap, Math.min(cap, rate));
  return capped * seconds;
}

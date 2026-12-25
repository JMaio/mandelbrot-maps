// Pinch gesture maths, pure and unit-tested (src/tests/pinch.test.ts).
//
// Coordinate systems:
// - Screen: client pixels, y down. Midpoint/centre are in this space.
// - Fractal: complex plane, y up. xy is the fractal point at canvas centre.
// - Shader mapping for a screen point p (offset from centre, in the
//   normalised units below): c = xy + R(theta) * p / z,
//   where R(theta) rotates by theta and z is zoom.
//
// Normalised screen units: shader p spans [-aspect, aspect] x [-1, 1]
// over the canvas, so 1 fractal unit = height*z/2 pixels vertically.
// Hence pixels -> fractal units multiplies by 2/(height*z), y flipped.
import { Vector, vAdd, vRotate, vScale, vSub } from "vec-la-fp";

/**
 * Inputs for {@link pinchTransform}.
 * Screen points are client pixels (y down); xy is fractal (y up).
 */
export interface PinchInput {
  /** Fractal centre at gesture start. */
  xy0: Vector;
  /** Zoom at gesture start. */
  z0: number;
  /** Rotation at gesture start, radians. */
  t0: number;
  /** Pinch midpoint at gesture start, client px. */
  mid0: Vector;
  /** Pinch midpoint now, client px. */
  mid1: Vector;
  /** Canvas centre, client px. */
  centre: Vector;
  /** Canvas CSS height, px. */
  height: number;
  /** Finger distance now / at start; z1 already encodes it. */
  scaleRatio: number;
  /** Rotation change this gesture, radians. */
  dTheta: number;
  /** Zoom now, already clamped by caller. */
  z1: number;
}

/** Fractal point shown at a screen point, per shader mapping above.
 * @param p screen point, client px
 * @param centre canvas centre, client px
 * @param height canvas CSS height, px
 * @param xy fractal centre
 * @param z zoom
 * @param theta rotation, rad
 * @returns fractal point at p
 */
export function screenToFractal(
  p: Vector,
  centre: Vector,
  height: number,
  xy: Vector,
  z: number,
  theta: number,
): Vector {
  // Offset from centre: px -> fractal units, y flipped (screen y down).
  const off = vScale(2 / (height * z), vSub(p, centre));
  const offF: Vector = [off[0], -off[1]];

  // Rotate into fractal orientation and translate by centre point.
  return vAdd(xy, vRotate(theta, offF));
}

/** New view (xy, z, theta) for a pinch, anchored at the midpoint:
 * fractal point under midpoint at start stays under midpoint now,
 * despite zoom, rotation and midpoint movement. */
export function pinchTransform(i: PinchInput) {
  // Midpoint offset from centre in fractal units at start zoom.
  const off = vScale(2 / (i.height * i.z0), vSub(i.mid0, i.centre));
  const offF: Vector = [off[0], -off[1]]; // y flip: screen -> fractal

  // Anchor shift: c under midpoint must not change.
  //   start: c = xy0 + R(t0) * offF
  //   now:   c = xy1 + R(t0+dTheta) * offF * (z0/z1)
  //          (same screen offset is z0/z1 as many fractal units)
  //   => xy1 - xy0 = R(t0)*offF - R(t0+dTheta)*offF*(z0/z1)
  const anchor = vSub(
    vRotate(i.t0, offF),
    vRotate(i.t0 + i.dTheta, vScale(i.z0 / i.z1, offF)),
  );

  // Pan: midpoint movement, px -> fractal units at new zoom, negated
  // (dragging right moves the view left), y flipped, rotated into
  // fractal orientation at the new theta.
  const pan = vScale(-2 / (i.height * i.z1), vSub(i.mid1, i.mid0));
  const panF = vRotate(i.t0 + i.dTheta, [pan[0], -pan[1]]);

  // New centre = start centre + anchor compensation + pan.
  return {
    xy: vAdd(i.xy0, vAdd(anchor, panF)),
    z: i.z1, // zoom passthrough (clamped by caller)
    theta: i.t0 + i.dTheta, // rotation passthrough
  };
}

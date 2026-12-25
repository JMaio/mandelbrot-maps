# Inertial pan, zoom and rotation

## View model

Screen point p (client px, y down), canvas centre c, height h.
Fractal centre xy, zoom z, rotation theta. Shader:

    c_fractal = xy + R(theta) * flip(p - c) * 2/(h*z)

flip negates y (screen y-down to fractal y-up).

## Pinch anchor

Midpoint m0 -> m1, zoom z0 -> z1, rotation t0 -> t0+dTheta.
Fractal point under midpoint invariant:

    xy0 + R(t0)*off = xy1 + R(t0+dTheta)*off*(z0/z1)
    off = flip(m0-c)*2/(h*z0)
    xy1 = xy0 + R(t0)*off - R(t0+dTheta)*off*(z0/z1) + pan
    pan = R(t0+dTheta)*flip(-(m1-m0))*2/(h*z1)

Implemented pure in src/common/pinch.ts, unit-tested invariant.

## Residual velocity (projection)

On release, gesture velocity v projects extra travel; springs
animate to projected target. Same method all three channels:

- Pan: MapLibre dragPan defaults. linearity 0.3, maxSpeed
  1400 px/s, deceleration 2500 px/s^2.
  duration = min(0.3|v|,1400)/(2500*0.3); dist = capped*duration/2.
  Direction from signed velocity vector, any angle.
- Zoom: log space, relative. rate = (distRate/dist);
  projected log-zoom change = capped rate * tau;
  z_target = z * exp(change), clamped.
- Rotation: angular rate omega; theta_target = theta +
  capped omega * tau.

Exponential friction v(t)=v0*exp(-t/tau) integrates to total
travel v0*tau. Tau/caps tuned by feel; MapLibre GL JS has no
pinch inertia constants (dragPan only), Google unpublished.

Projected z/theta feed pinchTransform with midpoint anchor, so
coast zooms/rotates around gesture midpoint, xy target moves
accordingly. Springs unchanged.

## Screen space to number space

Scale factor 2/(h*z): pixels to fractal units, y flipped,
rotated by R(theta). Pan fling travel (px) multiplies by this
at current z, so same fling moves less fractal distance when
zoomed in. Zoom inertia is log-relative, scale-free: same
gesture multiplies z by same factor at any depth. Rotation
inertia is radians, direct. Anchor equation converts coast
in z/theta into xy shift keeping midpoint point fixed.

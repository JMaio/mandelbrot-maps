import { RefObject, useCallback, useEffect, useState } from 'react';

const clamp = (n: number, min: number, max: number): number =>
  Math.min(Math.max(n, min), max);

const addV = (a: Vector2, b: Vector2): Vector2 => [a[0] + b[0], a[1] + b[1]];
const subV = (a: Vector2, b: Vector2): Vector2 => [a[0] - b[0], a[1] - b[1]];
import { RgbColor } from 'react-colorful';

import {
  FullGestureState,
  UserHandlers,
  UserGestureConfig,
  Vector2,
} from '@use-gesture/react';
import { Vector, vRotate, vScale } from 'vec-la-fp';
import {
  precisionSpecifier,
  RgbFloatColour,
  ViewerControlSprings,
  ViewerLocation,
} from './types';
import { defaultPrecision, springsConfigs } from './values';
import { pinchTransform } from './pinch';
import { flingOffset, projectedPinchZoom, projectedRotationDelta } from './fling';

// https://usehooks.com/useWindowSize/
export function useWindowSize(): { w: number; h: number } {
  const isClient = typeof window === 'object';

  const getSize = useCallback(
    () => ({
      // default to zero, at least it's not undefined
      w: isClient ? window.innerWidth : 0,
      h: isClient ? window.innerHeight : 0,
    }),
    [isClient],
  );

  const [windowSize, setWindowSize] = useState(getSize);

  useEffect(() => {
    if (!isClient) {
      // return false;
      return () => {
        // do nothing
      };
    }

    function handleResize() {
      setWindowSize(getSize());
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [getSize, isClient]);
  // Empty array ensures that effect is only run on mount and unmount

  return windowSize;
}

export interface GenericTouchBindParams {
  domTarget: RefObject<HTMLCanvasElement | null>;
  controls: ViewerControlSprings;
  // screenScaleMultiplier: number;
  // gl: any,
  setDragging: React.Dispatch<React.SetStateAction<boolean>>;
  DPR: number;
  precision: precisionSpecifier;
}

export interface FrozenTouchBindParams extends GenericTouchBindParams {
  align: (z: number) => void;
}

export interface GenericTouchBindReturn {
  handlers: Partial<UserHandlers>;
  config: UserGestureConfig;
}

// --------------------------------------------------------------------------
// https://gist.github.com/evdokimovm/0e7163faf7c8fe24e41e6b68461e4feb
// Convert from degrees to radians.
export const degToRad = (deg: number): number => (deg * Math.PI) / 180;
// Math.radians(90); // 1.5707963267948966

// Convert from radians to degrees.
// eslint-disable-next-line
export const radToDeg = (rad: number): number => (rad * 180) / Math.PI;
// Math.degrees(3.141592653589793); // 180
// --------------------------------------------------------------------------

// a touchbind for re-using across renderers
export function genericTouchBind({
  domTarget,
  controls,
  setDragging,
  DPR,
  precision,
}: GenericTouchBindParams): GenericTouchBindReturn {
  const [{ xy }, setControlXY] = controls.xyCtrl;
  const [{ z, minZoom, maxZoom }, setControlZoom] = controls.zoomCtrl;
  const [{ theta }, setControlRot] = controls.rotCtrl;

  const conf = springsConfigs(precision);

  const zoomMult = { in: 3e-3, out: 1e-3 };

  // used to have screenScaleMultiplier here
  const getRealZoom = (z: number) => (domTarget.current?.height || 100) * z;
  // * screenScaleMultiplier;

  /** Re-usable logic for XY "panning" */
  const updateXY = ({
    xy,
    theta,
    relMove,
    down,
  }: {
    xy: Vector2;
    theta: number;
    relMove: Vector2;
    down: boolean;
  }) => {
    setControlXY({
      // add to the current position the relative displacement (relMove), rotated by theta,
      // to maintain the correct displacement direction (without this it would move as if theta=0)
      xy: addV(xy, vScale(DPR, vRotate(theta, relMove))),
      config: down ? conf.user.xyCtrl : conf.default.xyCtrl,
      // reset immediate value from warp function
      immediate: false,
    });
  };
  /** Re-usable logic for zooming. Coast (after pinch release)
   * uses the pan decay profile so xy/zoom/rotation settle together. */
  const updateZ = ({ z, down, coast }: { z: number; down: boolean; coast?: boolean }) => {
    setControlZoom({
      z: z,
      config: {
        ...(coast
          ? conf.default.xyCtrl
          : down
          ? conf.user.zoomCtrl
          : conf.default.zoomCtrl),
        // settle relative to zoom level: same feel at z=4 and z=1e12
        precision: Math.max(z * 1e-4, 1e-12),
      },
      // reset immediate value from warp function
      immediate: false,
    });
  };

  /** Re-usable logic for rotating. Coast decay matches pan, as above. */
  const updateT = ({ t, down, coast }: { t: number; down: boolean; coast?: boolean }) => {
    setControlRot({
      theta: t,
      // reset immediate value from warp function
      immediate: false,
      config: coast
        ? conf.default.xyCtrl
        : down
        ? conf.user.rotCtrl
        : conf.default.rotCtrl,
    });
  };

  return {
    handlers: {
      // prevent some browser events such as swipe-based navigation or
      // pinch-based zoom and instead redirect them to this handler
      // onDragStart: ({ event }: FullGestureState<'drag'>) =>
      //   event?.preventDefault(),
      // onPinchStart: ({ event }: FullGestureState<'pinch'>) =>
      //   event?.preventDefault(),
      // onWheelStart: ({ event }: FullGestureState<'wheel'>) =>
      //   event?.preventDefault(),

      onPinch: ({
        // Raw browser event; preventDefault stops browser pinch-zoom.
        event,
        // [distance px, angle deg] between the two pointers right now.
        da: [d, a],
        // True while at least one pointer is down.
        down,
        // [distance change, angle change deg] since gesture start.
        movement: [md, ma],
        // Change since previous event (unused).
        delta: [dd, da],
        // Cumulative pinch scale across ALL gestures (never resets),
        // so it must be normalised by the value at this gesture start.
        offset: [scale],
        velocity: [vDist, vAngle],
        direction: [dirDist, dirAngle],
        last,
        // True on first event of this gesture.
        first,
        // Midpoint between pointers, client px.
        origin,
        // State captured on first event, reused for whole gesture:
        // xy/z/t = view at gesture start, s = scale at gesture start,
        // o = pinch midpoint at gesture start.
        memo = {
          xy: xy.get(),
          z: z.get(),
          t: theta.get(),
          a: 0,
          s: scale,
          o: [0, 0] as Vector2,
        },
      }: FullGestureState<'pinch'>) => {
        event && event.preventDefault();

        if (first) {
          // Remember where the pinch started; anchor maths uses this.
          memo.o = origin;
        }

        // Zoom: fingers twice as far apart as at start => zoom x2.
        // scale/memo.s is this gesture's distance ratio.
        const newZ = memo.z * (scale / memo.s);
        // Clamp to allowed zoom range for this viewer.
        const newZclamp = clamp(newZ, minZoom.get(), maxZoom.get());
        // Pixels-per-fractal-unit at new zoom (canvas height * z).
        const realZoom = getRealZoom(newZclamp);

        // Anchor maths in pinch.ts, unit-tested: midpoint fractal
        // point stays fixed under zoom+rotate+pan.
        const rect = domTarget.current?.getBoundingClientRect();
        const centre: Vector2 = rect
          ? [rect.left + rect.width / 2, rect.top + rect.height / 2]
          : memo.o;
        const dTheta = degToRad(ma);
        const out = pinchTransform({
          xy0: memo.xy,
          z0: memo.z,
          t0: memo.t,
          mid0: memo.o,
          mid1: origin,
          centre,
          height: rect?.height || 100,
          scaleRatio: scale / memo.s,
          dTheta,
          z1: newZclamp,
        });
        // Residual velocity by projection (see fling.ts worked
        // examples): on release, project log-zoom and rotation
        // forward from gesture velocity, capped, then let springs
        // animate to the targets anchored at the midpoint.
        let projZ = newZclamp;
        let projTheta = dTheta;
        if (last) {
          projZ = clamp(
            projectedPinchZoom(newZclamp, d, vDist * dirDist),
            minZoom.get(),
            maxZoom.get(),
          );
          projTheta = dTheta + projectedRotationDelta(vAngle * dirAngle);
        }
        const target = last
          ? pinchTransform({
              xy0: memo.xy,
              z0: memo.z,
              t0: memo.t,
              mid0: memo.o,
              mid1: origin,
              centre,
              height: rect?.height || 100,
              scaleRatio: scale / memo.s,
              dTheta: projTheta,
              z1: projZ,
            })
          : out;
        setControlXY({
          xy: target.xy,
          config: down ? conf.user.xyCtrl : conf.default.xyCtrl,
          immediate: false,
        });
        updateZ({ z: projZ, down: down, coast: last });
        updateT({ t: memo.t + projTheta, down: down, coast: last });

        // Persist memo for next event in this gesture.
        return memo;
      },

      onWheel: ({
        event,
        movement: [, my],
        active,
        shiftKey,
        memo = { zoom: z.get(), t: theta.get() },
      }: FullGestureState<'wheel'>) => {
        // disable native browser events
        event && event.preventDefault();

        if (shiftKey) {
          // if shift is pressed, rotate instead of zoom
          const newT = memo.t + my * 1.5e-3;

          updateT({
            t: newT,
            down: active,
          });
        } else {
          // set different multipliers based on zoom direction
          // mouse movement negative = move up the page = zoom in
          //                                   zoom        in           out
          const newZ = memo.zoom * Math.exp(-my * zoomMult.in);

          // setControlZoom({
          //   z: clamp(newZ, minZoom.get(), maxZoom.get()),
          //   config: active ? springsConfigs.user.zoom : springsConfigs.default.zoom,
          //   // reset immediate value from warp function
          //   immediate: false,
          // });
          updateZ({
            z: clamp(newZ, minZoom.get(), maxZoom.get()),
            down: active,
          });
        }
        return memo;
      },

      onDrag: ({
        event,
        down,
        movement,
        direction: [dx, dy],
        velocity,
        pinching,
        last,
        cancel,
        memo = { xy: xy.get(), theta: theta.get() },
      }: FullGestureState<'drag'>) => {
        // disable native browser events
        event && event.preventDefault();

        // let pinch handle movement
        if (pinching) cancel && cancel();
        // change according to this formula:
        // move (x, y) in the opposite direction of drag (pan with cursor)
        // divide by canvas size to scale appropriately
        // multiply by 2 to correct scaling on viewport (?)
        // use screen multiplier for more granularity
        const realZoom = getRealZoom(z.get());

        const [px, py]: Vector = vScale(-2 / realZoom, movement);
        // const relMove: Vector = vScale(2 / realZoom, movement);

        const relMove: Vector = [px, -py];
        // const relDir: Vector = [dx, -dy];

        // const t = theta.get();

        // const vecXY = addV(memo.xy, vRotate(t, relMove)); // add the displacement to the starting position
        // const velXY = vScale(velocity, vNorm(vecXY))

        // setControlXY({
        //   // add to the current position the relative displacement (relMove), rotated by theta,
        //   // to maintain the correct displacement direction (without this it would move as if theta=0)
        //   xy: vecXY,
        //   // immediate: down, // immediately apply if the gesture is active
        //   config: down ? springsConfigs.user.xy : springsConfigs.default.xy,
        //   // reset immediate value from warp function
        //   immediate: false,
        //   //  {
        //   //   // velocity also needs to be rotated according to theta
        //   //   // -@ts-expect-error - velocity should be `[number, number]`, but only `number` allowed
        //   //   // velocity: vScale(-velocity / realZoom, vRotate(t, relDir)), // set the velocity (gesture momentum)
        //   //   // velocity: vMag(vScale(-velocity / realZoom, vRotate(t, relDir))), // set the velocity (gesture momentum)
        //   //   // velocity: velocity / screenScaleMultiplier, // set the velocity (gesture momentum)
        //   //   // mass: down ? 1 : 5,
        //   //   ...xyCtrlSpringConfig,
        //   //   tension: down ? xyCtrlSpringConfig.tension : xyCtrlSpringConfig.tension / 2,
        //   //   // -@ts-expect-error - decay is undocumented?
        //   //   // decay: true,
        //   // },
        // });

        // Residual velocity: projected travel px -> fractal units.
        const [fx, fy] = last ? flingOffset(velocity, [dx, dy]) : [0, 0];
        const fling: Vector = vScale(-2 / realZoom, [fx, -fy]);
        updateXY({
          xy: memo.xy,
          theta: theta.get(),
          relMove: [relMove[0] + fling[0], relMove[1] + fling[1]],
          down: down,
        });

        // tell the renderer that it's being dragged on
        setDragging(down);

        return memo;
      },
    },
    config: {
      eventOptions: { passive: false, capture: false },
      target: domTarget,
      // The config object passed to useGesture has drag, wheel, scroll, pinch and move keys
      // for specific gesture options. See here for more details.
      // drag: {
      //   bounds,
      //   rubberband: true,
      // }
    },
  };
}

export function synchronisedZoomTouchBind({
  domTarget,
  controls,
  setDragging,
  align,
}: FrozenTouchBindParams): GenericTouchBindReturn {
  const [{ xy }] = controls.xyCtrl;
  const [{ z, minZoom, maxZoom }] = controls.zoomCtrl;
  const [{ theta }] = controls.rotCtrl;

  const zoomMult = { in: 3e-3, out: 1e-3 };

  /** Re-usable logic for zooming. Coast (after pinch release)
   * uses the pan decay profile so xy/zoom/rotation settle together. */
  const updateZ = ({ z }: { z: number; down: boolean }) => {
    align(z);
    return null;
  };

  return {
    handlers: {
      onPinch: ({
        event,
        da: [d, a],
        down,
        movement: [md, ma],
        delta: [dd, da],
        offset: [scale],
        first,
        // initial, // initial [d, a]
        origin,
        memo = {
          xy: xy.get(),
          z: z.get(),
          t: theta.get(),
          a: 0,
          s: scale,
          o: [0, 0] as Vector2,
        },
      }: FullGestureState<'pinch'>) => {
        // disable native browser events
        event && event.preventDefault();

        // new zoom is the product of initial zoom and a function of the delta since the pinch
        //   (initial zoom) exponentially changed by md, with linear and exponential multipliers
        //     linear multiplier:
        //     exponential multiplier: scale faster as pinch becomes more distant
        //     if decreasing, scale must decrease more slowly
        // const em = 1.33;
        // const newZ =
        //   memo.z * (1 + Math.sign(md) * 1e-2 * Math.abs(md) ** (md <= 0 ? 1 / em : em)); //(1 - zdelta * Math.abs(zdelta));
        const newZ = memo.z * (scale / memo.s); //(1 - zdelta * Math.abs(zdelta));
        // console.log(Math.abs(md * 1e-2));
        // console.log(
        //   md.toFixed(2) + ' => ' + 1e-2 * Math.abs(md) ** (md <= 0 ? 0.8 : 1.1),
        // );
        // console.log(newZ);
        const newZclamp = clamp(newZ, minZoom.get(), maxZoom.get());

        updateZ({ z: newZclamp, down: down });

        return memo;
      },

      onWheel: ({
        event,
        movement: [, my],
        active,
        shiftKey,
        memo = { zoom: z.get(), t: theta.get() },
      }: FullGestureState<'wheel'>) => {
        // disable native browser events
        event && event.preventDefault();

        if (!shiftKey) {
          // set different multipliers based on zoom direction
          // mouse movement negative = move up the page = zoom in
          //                                   zoom        in           out
          const newZ = memo.zoom * Math.exp(-my * zoomMult.in);

          updateZ({
            z: clamp(newZ, minZoom.get(), maxZoom.get()),
            down: active,
          });
        }
        return memo;
      },

      onDrag: ({
        event,
        down,
        movement,
        direction: [dx, dy],
        velocity,
        pinching,
        last,
        cancel,
        memo = { xy: xy.get(), theta: theta.get() },
      }: FullGestureState<'drag'>) => {
        // disable native browser events
        event && event.preventDefault();

        // let pinch handle movement
        if (pinching) cancel && cancel();

        setDragging(down);

        return memo;
      },
    },
    config: {
      eventOptions: { passive: false, capture: false },
      target: domTarget,
    },
  };
}

export function frozenTouchBind({
  domTarget,
  controls,
}: GenericTouchBindParams): GenericTouchBindReturn {
  const [{ xy }] = controls.xyCtrl;
  const [{ z }] = controls.zoomCtrl;
  const [{ theta }] = controls.rotCtrl;

  return {
    handlers: {
      onPinch: ({
        event,
        da: [d, a],
        movement: [md, ma],
        delta: [dd, da],
        offset: [scale],
        memo = {
          xy: xy.get(),
          z: z.get(),
          t: theta.get(),
          a: 0,
          s: scale,
          o: [0, 0] as Vector2,
        },
      }: FullGestureState<'pinch'>) => {
        // disable native browser events
        event && event.preventDefault();

        return memo;
      },

      onWheel: ({
        event,
        movement: [, my],
        memo = { zoom: z.get(), t: theta.get() },
      }: FullGestureState<'wheel'>) => {
        // disable native browser events
        event && event.preventDefault();

        return memo;
      },

      onDrag: ({
        event,
        direction: [dx, dy],
        memo = { xy: xy.get(), theta: theta.get() },
      }: FullGestureState<'drag'>) => {
        // disable native browser events
        event && event.preventDefault();

        return memo;
      },
    },
    config: {
      eventOptions: { passive: false, capture: false },
      target: domTarget,
    },
  };
}

/**
 * Warps the given controller to a desired viewer location.
 * @param controls The controller to be animated
 * @param location The (partial) viewer location to warp to: xy, zoom, theta
 * @param immediate Should the update happen immediately? (Useful for testing)
 */
export const warpToPoint = (
  { xyCtrl: [, setXY], zoomCtrl: [, setZ], rotCtrl: [, setR] }: ViewerControlSprings,
  // warp destination
  { xy, z, theta }: Partial<ViewerLocation>,
  precision: precisionSpecifier = defaultPrecision,
  immediate = false,
): void => {
  const conf = springsConfigs(precision);
  // can't do a simple "if (x)" check since values could be zero (evaluates to "false")
  if (xy !== undefined) {
    setXY({
      // use screen scale multiplier for a simpler API
      xy: xy,
      config: conf.default.xyCtrl,
      immediate: immediate,
    });
  }
  if (z !== undefined) {
    setZ({
      z: z,
      config: conf.default.zoomCtrl,
      immediate: immediate,
    });
  }
  if (theta !== undefined) {
    setR({
      theta: theta,
      config: conf.default.rotCtrl,
      immediate: immediate,
    });
  }
};

// no longer using screenScaleMultiplier
// export const screenToReal = (x: number): number => x * screenScaleMultiplier;
// export const RealToScreen = (x: number): number => x / screenScaleMultiplier;

export const Rgb255ColourToFloat = (c: RgbColor): RgbFloatColour =>
  [c.r, c.g, c.b].map((e) => e / 255) as RgbFloatColour;

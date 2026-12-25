import { SpringConfig, SpringValue } from '@react-spring/web';

export interface SpringControl {
  config?: SpringConfig;
}

export type springConfigKeys = 'default' | 'user';
export type springPropertyKeys = 'xy' | 'zoom' | 'rot';
export type springControlKeys = 'xyCtrl' | 'zoomCtrl' | 'rotCtrl';

export type XYType = [number, number];
export type ZoomType = number;
export type ThetaType = number;

/** An RGB colour in range [0, 255], maps to range [0, 1] by applying (x / 255) */
export type RgbFloatColour = [number, number, number];

/**
 * Used to change between precision values (normal / deep mode)
 */
export interface precisionSpecifier {
  // react-spring precision
  default: number;
  // x, y coordinates
  floatFixed: number;
  // zoom, theta
  shortFloatFixed: number;
}

export interface precisionFormatterInterface {
  toFloatDisplay: (n: number) => number;
  toFloatDisplayFixed: (n: number) => string;
  toFloatDisplayShort: (n: number) => string;
}

/**
 * Holds viewer location data (can be used to control a view)
 */
export interface ViewerLocation {
  xy: XYType;
  z: ZoomType;
  theta: ThetaType;
}

export interface ViewerXYControl extends SpringControl {
  xy: XYType;
}

export interface ViewerZoomControl extends SpringControl {
  z: ZoomType;
  // last_pointer_dist: 0,
  minZoom: ZoomType;
  maxZoom: ZoomType;
}

export interface ViewerRotationControl extends SpringControl {
  theta: ThetaType;
}

export interface ViewerControls {
  xy: ViewerXYControl;
  zoom: ViewerZoomControl;
  rot: ViewerRotationControl;
}

// useSpring factory form: [values, api]. Values are SpringValues;
// api.start / the setter function accepts partial props + config.
export type SpringValues<T> = { [K in keyof T]: SpringValue<T[K]> };
export type SpringSetter<T> = (
  props: Partial<T> &
    SpringControl & {
      immediate?: boolean;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onRest?: (...args: any[]) => void;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onChange?: (...args: any[]) => void;
    }
) => void;
export type SpringAnimatedValueWithSetter<T> = [SpringValues<T>, SpringSetter<T>];

export type ViewerXYControlSpring = SpringAnimatedValueWithSetter<ViewerXYControl>;
export type ViewerZoomControlSpring = SpringAnimatedValueWithSetter<ViewerZoomControl>;
export type ViewerRotationControlSpring = SpringAnimatedValueWithSetter<ViewerRotationControl>;

export type GenericViewerControlSprings = {
  [k in springControlKeys]: SpringAnimatedValueWithSetter<SpringControl>;
};

export interface ViewerControlSprings extends GenericViewerControlSprings {
  xyCtrl: ViewerXYControlSpring;
  zoomCtrl: ViewerZoomControlSpring;
  rotCtrl: ViewerRotationControlSpring;
}

export interface MandelbrotMapsWebGLUniforms {
  xy: SpringValue<XYType>;
  zoom: SpringValue<ZoomType>;
  maxI: number;
  c?: SpringValue<XYType>;
  theta: SpringValue<ThetaType>;
  colour: RgbFloatColour;
}

export interface DefaultRendererProps {
  controls: ViewerControls;
}

export type ReactUseStateType<T> = [T, React.Dispatch<React.SetStateAction<T>>];

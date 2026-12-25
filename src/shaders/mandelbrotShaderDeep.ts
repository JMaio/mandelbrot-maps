import { RendererRenderValues } from '../common/render';
import deepFrag from './mandelbrot-deep.frag.glsl?raw';
import deepVert from './mandelbrot-deep.vert.glsl?raw';

const makeCrosshair = (stroke: number, radius: number) => ({
  stroke,
  radius,
});

export const standardCrosshair = makeCrosshair(2, 100);
export const miniCrosshair = makeCrosshair(1, 30);

export interface MandelbrotShaderParams {
  maxI: number;
  /** Radial boundary */
  B: number;
  /** Anti-aliasing samples */
  AA: number;
}

export const mandelbrotDeepVert = deepVert;

const mandelbrotShaderDeep = (
  { maxI = 300, AA = 1, B = 64 }: RendererRenderValues,
  showCrosshair = true,
  crosshairShape = {
    stroke: 2,
    radius: 100,
  },
): string =>
  deepFrag
    .replaceAll('__AA__', String(AA))
    .replaceAll('__MAXI__', String(maxI))
    .replaceAll('__B__', B.toFixed(1))
    .replaceAll('__SHOW_CROSSHAIR__', String(showCrosshair))
    .replaceAll('__CROSS_STROKE__', crosshairShape.stroke.toFixed(1))
    .replaceAll('__CROSS_RADIUS__', crosshairShape.radius.toFixed(1));

export default mandelbrotShaderDeep;

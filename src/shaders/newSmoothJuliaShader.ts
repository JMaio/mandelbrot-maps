import { RendererRenderValues } from '../common/render';
import juliaFrag from './julia.frag.glsl?raw';

const newSmoothJuliaShader = ({
  maxI = 300,
  AA = 1,
  B = 64,
}: RendererRenderValues): string =>
  juliaFrag
    .replace('__AA__', String(AA))
    .replace('__MAXI__', String(maxI))
    .replace('__B__', B.toFixed(1));

export default newSmoothJuliaShader;

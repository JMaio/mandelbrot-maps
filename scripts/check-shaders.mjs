// Parse-check every extracted GLSL shader, substituting
// placeholders the same way the TS wrappers do.
// Fails the build on invalid GLSL syntax.
import { readFileSync } from 'node:fs';
import glslx from 'glslx';

// glslx has no preprocessor: expand #define, evaluate #if/#ifdef
// branches ourselves (only the forms our shaders use).
const preprocess = (source) => {
  const defines = new Map();
  const out = [];
  const stack = [true];
  for (const line of source.split('\n')) {
    const trimmed = line.trim();
    const active = stack.every(Boolean);
    if (trimmed.startsWith('#define')) {
      if (active) {
        const [, name, value] = trimmed.match(/#define\s+(\w+)\s*(.*)/);
        defines.set(name, value);
      }
    } else if (trimmed.startsWith('#ifdef')) {
      stack.push(defines.has(trimmed.split(/\s+/)[1]));
    } else if (trimmed.startsWith('#if')) {
      const expr = trimmed.slice(3).trim().replace(/[()]/g, '').replace(/\b(\w+)\b/g, (m) => defines.get(m) ?? m);
      // only forms our shaders use: `N > M`, `true`, `false`, `N`
      const cmp = expr.match(/^(-?\d+(?:\.\d+)?)\s*(>=|<=|>|<|==|!=)\s*(-?\d+(?:\.\d+)?)$/);
      const value = cmp
        ? { '>': +cmp[1] > +cmp[3], '<': +cmp[1] < +cmp[3], '>=': +cmp[1] >= +cmp[3], '<=': +cmp[1] <= +cmp[3], '==': +cmp[1] === +cmp[3], '!=': +cmp[1] !== +cmp[3] }[cmp[2]]
        : expr !== 'false' && expr !== '0';
      stack.push(active && value);
    } else if (trimmed.startsWith('#else')) {
      stack[stack.length - 1] = !stack[stack.length - 1];
    } else if (trimmed.startsWith('#endif')) {
      stack.pop();
    } else if (active && !trimmed.startsWith('#')) {
      out.push(line.replace(/\b(\w+)\b/g, (m) => defines.get(m) ?? m));
    }
  }
  return out.join('\n');
};

const compiler = {
  compileGLSL: (source) => {
    const result = glslx.compile(preprocess(source), { format: 'json' });
    if (result.log) throw new Error(result.log);
  },
};

const substitute = (src, values) =>
  Object.entries(values).reduce(
    (acc, [k, v]) => acc.replaceAll(`__${k}__`, String(v)),
    src,
  );

const fragDefaults = {
  AA: 1,
  MAXI: 300,
  B: '64.0',
  SHOW_CROSSHAIR: 'true',
  CROSS_STROKE: '2.0',
  CROSS_RADIUS: '100.0',
};

export const checkShaders = () => {
const cases = [];
for (const name of ['mandelbrot.frag', 'julia.frag', 'mandelbrot-deep.frag']) {
  const src = readFileSync(`src/shaders/${name}.glsl`, 'utf8');
  for (const AA of [1, 2]) {
    cases.push({
      label: `${name} AA=${AA}`,
      stage: 'fragment',
      source: substitute(src, { ...fragDefaults, AA }),
    });
  }
}
cases.push({
  label: 'mandelbrot-deep.vert',
  stage: 'vertex',
  source: readFileSync('src/shaders/mandelbrot-deep.vert.glsl', 'utf8'),
});
cases.push({
  label: 'fullscreen.vert',
  stage: 'vertex',
  source: readFileSync('src/shaders/fullscreen.vert.glsl', 'utf8'),
});

let failed = false;
for (const { label, stage, source } of cases) {
  try {
    compiler.compileGLSL(source, stage, false, '1.0');
    console.log(`ok ${label}`);
  } catch (e) {
    failed = true;
    console.error(`FAIL ${label}: ${e.message ?? e}`);
  }
}
return failed;
};

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(checkShaders() ? 1 : 0);
}

// WebGL renderers are mocked in the tests themselves;
// jest-webgl-canvas-mock was dropped with Jest (it references the
// jest global). Add Vitest setup here if needed.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Shared between playwright.config.js and tests/serve.mjs / tests/smoke.spec.js
// so the port and mount path can't drift out of sync between them.
export const PORT = 4623;
export const BASE_PATH = '/games/ironmarch/';
export const GAME_URL = `http://localhost:${PORT}${BASE_PATH}index.html`;

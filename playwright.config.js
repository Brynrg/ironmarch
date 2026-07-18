import { defineConfig } from '@playwright/test';
import { PORT, GAME_URL } from './tests/constants.mjs';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  timeout: 30000,
  webServer: {
    command: 'node tests/serve.mjs',
    url: GAME_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 10000,
  },
  use: {
    baseURL: `http://localhost:${PORT}/`,
  },
});

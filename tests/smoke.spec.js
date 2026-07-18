import { test, expect } from '@playwright/test';
import { GAME_URL } from './constants.mjs';

test('game loads under its portal mount path with no console errors and a game-root element', async ({ page }) => {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));

  await page.goto(GAME_URL);
  await expect(page.locator('[data-game-root]')).toBeVisible({ timeout: 3000 });
  await page.waitForTimeout(3000);

  expect(errors, `console errors:\n${errors.join('\n')}`).toEqual([]);
});

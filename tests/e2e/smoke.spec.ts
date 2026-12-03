import {expect, test, type Page} from '@playwright/test';
import {devices} from '@playwright/test';

/**
 * Samples the game canvas and returns how many pixels changed between two
 * snapshots taken `delayMs` apart. A live simulation must animate.
 */
async function canvasPixelDelta(page: Page, delayMs = 450): Promise<number> {
  return page.evaluate(
    async (delay) => {
      const canvas = document.querySelector<HTMLCanvasElement>('canvas');
      if (!canvas) throw new Error('canvas not found');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('2d context unavailable');
      const sample = () => {
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let sum = 0;
        for (let i = 0; i < img.length; i += 397 * 4) {
          sum += img[i] + img[i + 1] + img[i + 2];
        }
        return sum;
      };
      const a = sample();
      await new Promise((resolve) => setTimeout(resolve, delay));
      const b = sample();
      return Math.abs(b - a);
    },
    delayMs
  );
}

test('game boots to the title screen without console errors', async ({page}) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  await page.goto('/');
  await expect(page).toHaveTitle(/One Jump to Rule Them All/);
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();

  // The title screen renders animated art; give the loop a few frames.
  await page.waitForTimeout(1200);
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);

  const blankness = await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return -1;
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let nonBlack = 0;
    for (let i = 0; i < img.length; i += 997 * 4) {
      if (img[i] + img[i + 1] + img[i + 2] > 30) nonBlack++;
    }
    return nonBlack;
  });
  expect(blankness, 'title screen should draw visible art').toBeGreaterThan(0);
});

test('starting a game animates the canvas and pausing freezes it', async ({page}) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();

  // Enter starts the game from TITLE_MENU.
  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);

  const playingDelta = await canvasPixelDelta(page);
  expect(playingDelta, 'simulation must render motion while playing').toBeGreaterThan(0);

  // P pauses; a paused simulation redraws a frozen frame (delta ~0).
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(150);
  const pausedDelta = await canvasPixelDelta(page, 400);
  expect(pausedDelta, 'paused simulation must not animate').toBeLessThan(500);

  // Resume and mute must not throw.
  await page.keyboard.press('KeyP');
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(300);
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
});

test('field guide opens and closes', async ({page}) => {
  await page.goto('/');
  await page.getByRole('button', {name: 'Field Guide', exact: true}).first().click();
  await expect(page.getByText('Fellowship Field Guide')).toBeVisible();
  await page.getByRole('button', {name: 'Close Field Guide'}).click();
  await expect(page.getByText('Fellowship Field Guide')).toBeHidden();
});

test('boss stage (Moria) boots, animates and tolerates blind play', async ({page}) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  await page.goto('/');
  await page.getByRole('button', {name: /1-4 ·/}).click();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(6000); // boss intro, hazards, likely a death or two

  const playingDelta = await canvasPixelDelta(page);
  expect(playingDelta).toBeGreaterThan(0);
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
});

test('touch pad drives input on a phone-sized viewport', async ({browser}) => {
  const phone = devices['iPhone 13'];
  const consoleErrors: string[] = [];
  const context = await browser.newContext({...phone});
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();

  await page.getByRole('button', {name: 'Move Right'}).tap();
  await page.getByRole('button', {name: /jump/i}).tap();
  await page.waitForTimeout(600);
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
  await context.close();
});

test('each hero starts a playable game', async ({page}) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  for (const heroName of ['Hobbit', 'Samwise', 'Legolas', 'Gimli', 'Aragorn', 'Gandalf']) {
    await page.goto('/');
    await page.getByRole('button', {name: new RegExp(heroName)}).click();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1200);
    const delta = await canvasPixelDelta(page, 300);
    expect(delta, `${heroName} game should animate`).toBeGreaterThan(0);
    await page.keyboard.press('KeyP'); // pause before reload
  }
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
});

test('mute state persists across reloads', async ({page}) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();

  await page.keyboard.press('KeyM');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('fellowship_bros_muted')))
    .toBe('1');

  await page.reload();
  await expect(canvas).toBeVisible();
  // Engine reads the persisted mute flag in its constructor and reports it
  // back through the HUD (button aria-pressed reflects sound off).
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('fellowship_bros_muted')))
    .toBe('1');
  const muteButton = page.getByRole('button', {name: 'Turn sound on'});
  await expect(muteButton).toBeVisible();
});

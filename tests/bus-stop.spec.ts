import { expect, test } from '@playwright/test';

const snapshot = (page: import('@playwright/test').Page) => page.locator('.bus-stop').evaluate((canvas: HTMLCanvasElement) => {
  const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
  let hash = 0, ink = 0, cat = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    ink++;
    hash = (hash * 31 + i + pixels[i] + pixels[i + 3]) | 0;
    if (pixels[i] === 227 && pixels[i + 1] === 155 && pixels[i + 2] === 85) cat++;
  }
  return { hash, ink, cat };
});

test('the bus stop cat moves around and the scene stays decorative', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 15, 13, 0, 0) });
  await page.goto('/');
  await page.clock.runFor(500);
  const scene = page.locator('.bus-stop');
  await expect(scene).toHaveAttribute('aria-hidden', 'true');
  await expect(scene).toHaveCSS('pointer-events', 'none');
  const first = await snapshot(page);
  expect(first.ink).toBeGreaterThan(1000);
  expect(first.cat).toBeGreaterThan(0);
  await page.clock.runFor(20000);
  expect((await snapshot(page)).hash).not.toBe(first.hash);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('the departure board shows the local time in amber LEDs', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 15, 13, 0, 0) });
  await page.goto('/');
  await page.clock.runFor(500);
  const amber = await page.locator('.bus-stop').evaluate((canvas: HTMLCanvasElement) => {
    const left = canvas.width - 180;
    // The board hangs under the roof, centred over the shelter.
    const pixels = canvas.getContext('2d')!.getImageData(left + 108, 50, 32, 9).data;
    let lit = 0;
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i] === 255 && pixels[i + 1] === 181 && pixels[i + 2] === 71) lit++;
    return lit;
  });
  expect(amber).toBeGreaterThan(20);
});

test('the scene sits in the bottom-right corner on wide screens', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones show the scene at the end of the page.');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const box = (await page.locator('.bus-stop').boundingBox())!;
  // The page reserves room for a classic scrollbar, so the scene ends at most a scrollbar's width from the edge.
  expect(1440 - (box.x + box.width)).toBeGreaterThanOrEqual(0);
  expect(1440 - (box.x + box.width)).toBeLessThanOrEqual(16);
  expect(box.y + box.height).toBeCloseTo(900, 0);
});

test('narrow screens stretch the grass across the whole bottom', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const scene = page.locator('.bus-stop');
  await scene.scrollIntoViewIfNeeded();
  const box = (await scene.boundingBox())!;
  expect(box.x).toBe(0);
  expect(box.width).toBeGreaterThanOrEqual(390 - 16);
  // The far-left ground pixel is opaque grass rather than a fade.
  await expect.poll(() => scene.evaluate((canvas: HTMLCanvasElement) => canvas.getContext('2d')!.getImageData(1, 90, 1, 1).data[3])).toBe(255);
});

test('night shows the sky glow, and the scene follows the local clock', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 15, 23, 0, 0) });
  await page.goto('/');
  await page.clock.runFor(500);
  const night = await page.locator('.bus-stop').evaluate((canvas: HTMLCanvasElement) => {
    // The night sky fills the scene; sample it left of the shelter, above the grass.
    const [r, g, b] = canvas.getContext('2d')!.getImageData(canvas.width - 150, 70, 1, 1).data;
    return b > r + 10 && b > g;
  });
  expect(night).toBe(true);
});

test('reduced motion and hidden tabs keep the scene still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: new Date(2026, 11, 15, 13, 0, 0) });
  await page.goto('/');
  await page.clock.runFor(100);
  const still = await snapshot(page);
  expect(still.cat).toBeGreaterThan(0);
  await page.clock.runFor(8000);
  expect(await snapshot(page)).toEqual(still);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const hidden = await snapshot(page);
  await page.clock.runFor(8000);
  expect(await snapshot(page)).toEqual(hidden);
});

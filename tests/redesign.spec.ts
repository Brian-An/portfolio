import { expect, test } from '@playwright/test';

const nav = (page: import('@playwright/test').Page) => page.getByRole('navigation', { name: 'Main' });

test('home stacks the intro, work, and contributions under a shared header', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Brian An', exact: true, level: 1 })).toBeVisible();
  for (const name of ['Projects', 'Lab', 'Photos', 'Writing']) await expect(nav(page).getByRole('link', { name, exact: true })).toBeVisible();
  await expect(page.getByText('I study CS and Finance at the')).toBeVisible();
  await expect(page.getByRole('link', { name: 'University of Waterloo', exact: true })).toHaveClass(/chip/);
  await expect(page.getByRole('heading', { name: 'Work', exact: true })).toBeVisible();
  const rows = page.locator('.work-list li');
  await expect(rows).toHaveCount(4);
  const expected = [
    ['Forward Deployed Engineer Intern at TriFetch', '2027'],
    ['Software Engineer Intern at AXL Labs', '2026'],
    ['Software Engineer Intern at Rogers', '2025'],
    ['Software Engineer Intern at TouchBistro', '2024'],
  ];
  for (const [index, [role, year]] of expected.entries()) {
    await expect(rows.nth(index).locator('.work-role')).toContainText(role);
    await expect(rows.nth(index).locator('.work-year')).toHaveText(year);
    await expect.poll(() => rows.nth(index).locator('img.work-logo').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.getByText('UW Data Science Club')).toHaveCount(0);
  await expect(page.locator('body')).toHaveCSS('font-family', /Geist/);
});

test('links darken on hover, and the current page stays highlighted green', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Hover needs a fine pointer.');
  await page.goto('/projects');
  const green = 'rgb(205, 207, 181)';
  await expect(nav(page).getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(nav(page).getByRole('link', { name: 'Projects', exact: true })).toHaveCSS('background-color', green);
  // Header links are grey text that darkens on hover, with no box.
  const lab = nav(page).getByRole('link', { name: 'Lab', exact: true });
  await expect(lab).toHaveCSS('color', 'rgb(107, 106, 97)');
  await lab.hover();
  await expect(lab).toHaveCSS('color', 'rgb(37, 37, 33)');
  await expect(lab).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  const projects = nav(page).getByRole('link', { name: 'Projects', exact: true });
  await projects.hover();
  await expect(projects).toHaveCSS('background-color', green);
  await expect(projects).toHaveCSS('color', 'rgb(37, 37, 33)');
  // Chip links in the content darken a small step toward green.
  const title = page.getByRole('link', { name: 'Legal Desk', exact: true });
  await expect(title).toHaveCSS('background-color', 'rgb(232, 230, 220)');
  await title.hover();
  await expect(title).toHaveCSS('background-color', 'rgb(223, 224, 207)');
  await expect(title).toHaveCSS('border-top-left-radius', '2px');
});

test('lab and writing say they are coming soon', async ({ page }) => {
  for (const [label, path] of [['Lab', '/lab'], ['Writing', '/writing']]) {
    await page.goto('/');
    await nav(page).getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole('heading', { name: label, exact: true, level: 1 })).toHaveCount(1);
    await expect(page.getByText('Coming soon.', { exact: true })).toBeVisible();
    await expect(nav(page).getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page');
  }
});

test('projects show two cards per row with summaries and points', async ({ page, isMobile }) => {
  await page.goto('/projects');
  const cards = page.locator('.project-card');
  await expect(cards).toHaveCount(11);
  const first = (await cards.nth(0).boundingBox())!;
  const second = (await cards.nth(1).boundingBox())!;
  if (isMobile) expect(second.y).toBeGreaterThan(first.y + first.height);
  else expect(Math.abs(second.y - first.y)).toBeLessThan(1);
  await expect(cards.nth(0).getByRole('link', { name: 'Legal Desk', exact: true })).toHaveAttribute('href', 'https://github.com/Brian-An/Legal-Desk');
  for (const card of await cards.all()) {
    await expect(card.locator('.project-summary')).not.toBeEmpty();
    expect(await card.locator('.project-points li').count()).toBeGreaterThanOrEqual(2);
  }
  await expect(page.locator('.project-points').first()).toHaveCSS('list-style-type', 'disc');
  // Every bullet fits on one line.
  const heights = await page.locator('.project-points li').evaluateAll(items => items.map(item => item.getClientRects().length === 1 && item.getBoundingClientRect().height < parseFloat(getComputedStyle(item).lineHeight) * 1.5));
  expect(heights.every(Boolean)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('project carousels show dots only when there is more than one slide', async ({ page }) => {
  await page.goto('/projects');
  const legal = page.getByRole('region', { name: 'Jane Street Estimathon media' });
  await expect(legal.getByRole('button')).toHaveCount(0);
  const turnstone = page.getByRole('region', { name: 'Turnstone media' });
  const dots = turnstone.getByRole('button', { name: /^Show \d of 3$/ });
  await expect(dots).toHaveCount(3);
  await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  await dots.nth(2).click();
  await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true');
  await expect(turnstone.locator('.project-slide[data-active="true"] video')).toHaveAttribute('aria-label', /background editor/);
  await page.keyboard.press('ArrowRight');
  await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  await expect(dots.first()).toBeFocused();
});

test('carousel arrows and swipes move between slides with large tap targets', async ({ page, isMobile }) => {
  await page.goto('/projects');
  const carousel = page.getByRole('region', { name: 'Turnstone media' });
  await carousel.scrollIntoViewIfNeeded();
  const dots = carousel.getByRole('button', { name: /^Show \d of 3$/ });
  const next = carousel.getByRole('button', { name: 'Next slide', exact: true });
  const previous = carousel.getByRole('button', { name: 'Previous slide', exact: true });
  const box = (await next.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  if (isMobile) await expect(next).toHaveCSS('opacity', '1');
  else await carousel.hover();
  await next.click();
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
  await previous.click();
  await previous.click();
  await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true');
  if (isMobile) {
    const frame = (await carousel.boundingBox())!;
    await carousel.dispatchEvent('pointerdown', { pointerType: 'touch', clientX: frame.x + frame.width - 40, clientY: frame.y + 40 });
    await carousel.dispatchEvent('pointerup', { pointerType: 'touch', clientX: frame.x + 40, clientY: frame.y + 40 });
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  }
});

test('company names and project titles sit in a resting box', async ({ page }) => {
  await page.goto('/');
  for (const link of await page.locator('.work-role a').all()) await expect(link).toHaveClass(/chip/);
  await page.goto('/projects');
  for (const link of await page.locator('.project-head a').all()) await expect(link).toHaveClass(/chip/);
});

test('image carousels advance on their own and pause on hover', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Hover needs a fine pointer.');
  await page.clock.install();
  await page.goto('/projects');
  const carousel = page.getByRole('region', { name: 'UWGitRank media' });
  await carousel.scrollIntoViewIfNeeded();
  const dots = carousel.getByRole('button', { name: /^Show / });
  await page.clock.runFor(5000);
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
  await carousel.hover();
  await page.clock.runFor(10000);
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
});

test('reduced motion keeps carousels still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/projects');
  const carousel = page.getByRole('region', { name: 'UWGitRank media' });
  await carousel.scrollIntoViewIfNeeded();
  await page.clock.runFor(12000);
  await expect(carousel.getByRole('button', { name: /^Show / }).first()).toHaveAttribute('aria-current', 'true');
});

test('work links open the company site without a hover preview', async ({ page, isMobile }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'TriFetch', exact: true });
  await expect(link).toHaveAttribute('href', 'https://trifetch.ai/');
  if (!isMobile) await link.hover();
  await expect(page.locator('main img')).toHaveCount(4);
  for (const logo of await page.locator('.work-logo').all()) {
    const box = (await logo.boundingBox())!;
    expect(box.width).toBe(20);
    expect(box.height).toBe(20);
  }
});

test('every page shares one column width and keeps its title for screen readers only', async ({ page }) => {
  let columnX: number | undefined;
  for (const [path, title] of [['/', ''], ['/projects', 'Projects'], ['/photography', 'Photography'], ['/lab', 'Lab'], ['/writing', 'Writing']]) {
    await page.goto(path);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarGutter)).toBe('stable');
    const header = (await page.locator('.site-header').boundingBox())!;
    columnX ??= header.x;
    expect(header.x).toBeCloseTo(columnX, 0);
    if (title) {
      const heading = page.getByRole('heading', { name: title, exact: true, level: 1 });
      await expect(heading).toHaveCount(1);
      expect((await heading.boundingBox())!.width).toBeLessThanOrEqual(1);
    }
  }
});

test('gallery captions are always visible', async ({ page }) => {
  await page.goto('/photography');
  const photo = page.getByRole('button', { name: /^Open photo:/ }).first();
  await expect(photo.locator('.photo-caption')).toHaveText('Dec 2024 · Los Angeles');
  await expect(photo.locator('.photo-caption')).toHaveCSS('opacity', '1');
  await photo.click();
  await expect(page.getByRole('dialog').getByText('Dec 2024 · Los Angeles', { exact: true })).toBeVisible();
});

test('closing a photo opened by pointer leaves no focus ring, but keyboard keeps one', async ({ page }) => {
  await page.goto('/photography');
  const photo = page.getByRole('button', { name: /^Open photo:/ }).nth(1);
  await photo.click();
  await page.getByRole('button', { name: 'Close photo', exact: true }).click();
  await expect(photo).toBeFocused();
  await expect(photo).toHaveCSS('outline-style', 'none');
  await photo.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(photo).toBeFocused();
  await expect(photo).toHaveCSS('outline-style', 'solid');
});

test('gallery reserves each photo’s natural proportions before loading', async ({ page }) => {
  await page.route('**/_next/image?*', route => route.abort());
  await page.goto('/photography');
  const box = await page.getByRole('button', { name: /^Open photo:/ }).first().getByRole('img').boundingBox();
  expect(box!.width / box!.height).toBeCloseTo(0.75, 2);
});

test('every gallery photo loads when scrolled into view', async ({ page }) => {
  await page.goto('/photography');
  for (const photo of await page.getByRole('button', { name: /^Open photo:/ }).all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.getByRole('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
});

test('Golden Gate photos share the correct dates across captions and lightbox', async ({ page }) => {
  await page.goto('/photography');
  for (const [filename, date] of [['goldengate2.jpg', 'Oct 2025'], ['goldgate.jpg', 'Dec 2024']]) {
    const photo = page.locator('.gallery-photo').filter({ has: page.locator(`img[src*="${filename}"]`) });
    await expect(photo.locator('.photo-caption')).toHaveText(`${date} · San Francisco`);
    await expect(photo).toHaveAccessibleName(`Open photo: San Francisco, ${date}`);
    await photo.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('img')).toHaveAttribute('alt', `San Francisco, ${date}`);
    await expect(dialog.locator('#photo-caption')).toHaveText(`${date} · San Francisco`);
    await page.keyboard.press('Escape');
  }
});

test('missing pages provide a keyboard-accessible route home', async ({ page }) => {
  const response = await page.goto('/missing-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Looks like you’re lost' })).toBeVisible();
  const home = page.getByRole('link', { name: 'Go back home' });
  await home.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: 'Brian An', exact: true })).toBeVisible();
});

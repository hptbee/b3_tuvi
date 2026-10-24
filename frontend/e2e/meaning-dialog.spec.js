import { openStarFilters, openViewOptions } from './ux-controls.js';
import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

// Browser-only risks: native <dialog> focus containment, Escape, backdrop close and
// mobile fit. Palace details are structural; public meanings stay withheld (403).
const chartUrl = '/la-so?day=15&month=6&year=1990&hour=8&gender=1';
const require = createRequire(import.meta.url);

test('main-star directory opens the existing knowledge panel with native focus across reading modes', async ({ page }) => {
  const forbidden = [];
  page.on('request', request => { if (/\/api\/(?:meanings|star-knowledge)/.test(request.url())) forbidden.push(request.url()); });
  const artifactDir = path.resolve('..', '.b3', 'autodev', 'star-knowledge-explorer-v2');
  await mkdir(artifactDir, { recursive: true });
  for (const width of [320, 375, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartUrl);
    const inline = width === 320 || width === 390;
    if (inline) await openViewOptions(page);
    if (inline) await page.getByRole('button', { name: 'Đọc liên tục', exact: true }).click();
    await page.locator('.chart-star-explorer > summary').click();
    const beforeBrowse = await page.locator('.palace-box.is-selected').evaluateAll(nodes => nodes.map(node => node.dataset.position));
    await openStarFilters(page);
    await page.getByRole('button', { name: 'Danh mục chính tinh', exact: true }).click();
    await expect(page.locator('.star-explorer-directory-note')).toContainText('14 / 14 chính tinh, 14 vị trí');
    await expect(page.getByRole('list', { name: 'Kết quả tìm sao' }).getByRole('listitem')).toHaveCount(14);
    const afterBrowse = await page.locator('.palace-box.is-selected').evaluateAll(nodes => nodes.map(node => node.dataset.position));
    expect(afterBrowse).toEqual(beforeBrowse);
    await page.getByRole('searchbox', { name: 'Tìm tên sao' }).fill('tu vi');
    const source = page.getByRole('button', { name: /^Xem ý nghĩa sao Tử Vi tại cung/ });
    for (const control of await page.locator('.star-explorer-modes button, .star-explorer-results button:visible').all()) {
      expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    const finder = page.locator('.chart-star-explorer');
    expect(await finder.evaluate(node => node.getBoundingClientRect().right <= innerWidth)).toBe(true);
    await finder.screenshot({ path: path.join(artifactDir, `directory-${width}.png`) });
    await source.focus();
    const detailResponse = page.waitForResponse(response => /\/api\/stars\/tu_vi$/.test(response.url()));
    await page.keyboard.press('Enter');
    const detail = await detailResponse;
    expect(detail.status()).toBe(200);
    expect((await detail.json()).publication.state).toBe('withheld');
    const panel = page.getByRole('region', { name: 'Ý nghĩa sao Tử Vi', exact: true });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('heading').first()).toBeFocused();
    await expect(panel).toContainText('Ý nghĩa tổng quan của sao này chưa được phát hành.');
    await expect(page.getByRole('dialog')).toHaveCount(inline ? 0 : 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    expect(await panel.evaluate(async node => (await window.axe.run(node)).violations)).toEqual([]);
    await panel.screenshot({ path: path.join(artifactDir, `knowledge-${width}.png`) });
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Xem ý nghĩa sao Tử Vi', exact: true })).toBeFocused();
    if (!inline) {
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(source).toBeFocused();
    }
    await expect(page.locator('.palace-box.is-selected')).toHaveCount(1);
  }
  expect(forbidden).toEqual([]);
});

test('star knowledge consumes Escape before the native palace dialog and restores both focus levels', async ({ page }) => {
  const forbidden = [];
  page.on('request', request => { if (/\/api\/(?:meanings|public-star|star-knowledge)/.test(request.url())) forbidden.push(request.url()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chartUrl);
  const origin = page.locator('.major-star:visible').first();
  await origin.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  const action = dialog.getByRole('button', { name: /^Xem ý nghĩa sao/ });
  const selected = await page.locator('.palace-box.is-selected').getAttribute('data-position');
  await action.focus();
  await page.keyboard.press('Enter');
  const panel = dialog.locator('.star-meaning-panel');
  await expect(panel.getByRole('heading').first()).toBeFocused();
  await expect(panel).toContainText('Ý nghĩa tổng quan của sao này chưa được phát hành.');
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await page.keyboard.press('Tab');
  expect(await dialog.evaluate(node => node.contains(document.activeElement))).toBe(true);
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  expect((await dialog.boundingBox()).width).toBeLessThanOrEqual(390);
  expect(await dialog.evaluate(node => node.scrollHeight > node.clientHeight)).toBe(true);
  await panel.getByRole('button', { name: 'Đóng ý nghĩa sao' }).scrollIntoViewIfNeeded();
  await expect(panel.getByRole('button', { name: 'Đóng ý nghĩa sao' })).toBeInViewport();
  await panel.getByRole('button', { name: 'Đóng ý nghĩa sao' }).focus();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(action).toBeFocused();
  await expect(dialog).toBeVisible();
  await expect(page.locator('.palace-box.is-selected')).toHaveAttribute('data-position', selected);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(origin).toBeFocused();
  expect(forbidden).toEqual([]);
});

test('star knowledge fits reading widths, remains keyboard accessible at enlarged text and never prints', async ({ page }) => {
  const artifactDir = path.resolve('..', '.b3', 'autodev', 'star-meaning-ui-v1');
  await mkdir(artifactDir, { recursive: true });
  for (const width of [320, 375, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartUrl);
    await openViewOptions(page);
    await page.getByRole('button', { name: 'Đọc liên tục', exact: true }).click();
    await page.locator('.chart-star-explorer > summary').click();
    await page.getByRole('searchbox', { name: 'Tìm tên sao' }).fill('tu vi');
    await page.getByRole('button', { name: /^Xem sao Tử Vi tại cung/ }).first().click();
    const action = page.getByRole('button', { name: 'Xem ý nghĩa sao Tử Vi', exact: true });
    await action.focus();
    await page.keyboard.press('Enter');
    const panel = page.getByRole('region', { name: 'Ý nghĩa sao Tử Vi', exact: true });
    await expect(panel.getByRole('heading').first()).toBeFocused();
    await expect(panel).toContainText('Ý nghĩa tổng quan của sao này chưa được phát hành.');
    await expect(panel.getByRole('heading', { name: 'Thuộc tính cấu trúc' })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const button of await panel.getByRole('button').all()) {
      expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    expect(await panel.evaluate(async node => (await window.axe.run(node)).violations)).toEqual([]);
    await panel.screenshot({ path: path.join(artifactDir, `meaning-${width}.png`) });
    if (width === 320) {
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      const overflow = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(node => {
        const bounds = node.getBoundingClientRect();
        return bounds.width && bounds.right > innerWidth + 1;
      }).map(node => `${node.tagName}.${node.className}`).slice(0, 20));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), JSON.stringify(overflow)).toBe(true);
      await panel.getByRole('button', { name: 'Đóng ý nghĩa sao' }).scrollIntoViewIfNeeded();
      await expect(panel.getByRole('button', { name: 'Đóng ý nghĩa sao' })).toBeInViewport();
    }
    await page.emulateMedia({ reducedMotion: 'reduce', media: 'print' });
    await expect(panel).toBeHidden();
    await expect(page.locator('.chart-print-summary')).toBeVisible();
    await page.emulateMedia({ media: 'screen' });
  }
});

test('continuous reading supports native keyboard navigation without a second dialog at mobile widths', async ({ page }) => {
  const meaningRequests = [];
  page.on('request', request => { if (request.url().includes('/api/meanings')) meaningRequests.push(request.url()); });
  for (const width of [320, 375, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(chartUrl);
    await openViewOptions(page);
    const enter = page.getByRole('button', { name: 'Đọc liên tục', exact: true });
    await enter.focus();
    await page.keyboard.press('Enter');
    const reading = page.getByRole('region', { name: 'Đọc cấu trúc lá số', exact: true });
    await expect(reading).toBeVisible();
    const heading = reading.getByRole('heading').first();
    await expect(heading).toBeFocused();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('.tuvi-chart')).toHaveCount(1);
    await expect(page.locator('.palace-details')).toHaveCount(1);
    const choice = page.getByRole('combobox', { name: 'Cung đang xem', exact: true });
    const initial = await choice.inputValue();
    await page.getByRole('button', { name: 'Cung tiếp theo', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(choice).not.toHaveValue(initial);
    await expect(heading).toBeFocused();
    await page.getByRole('button', { name: 'Cung trước', exact: true }).click();
    await expect(choice).toHaveValue(initial);
    await page.locator('.chart-star-explorer > summary').focus();
    await page.keyboard.press('Enter');
    await page.getByRole('searchbox', { name: 'Tìm tên sao', exact: true }).fill('tu vi');
    await page.getByRole('button', { name: /^Xem sao Tử Vi tại cung/ }).first().click();
    await expect(reading.locator('.detail-star[aria-current="true"]')).toHaveCount(1);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const selected = await choice.inputValue();
    await openViewOptions(page);
    await page.getByRole('button', { name: 'Đọc từng cung', exact: true }).click();
    await expect(reading).toHaveCount(0);
    await expect(choice).toHaveValue(selected);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await enter.click();
    for (const control of await page.locator('.chart-mode-switch button, .chart-palace-nav button, .chart-palace-nav select').all()) {
      const bounds = await control.boundingBox();
      if (bounds) expect(bounds.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    // Paint-dependent contrast runs in Chromium, alongside jsdom semantic axe coverage.
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const contrast = await reading.evaluate(async node => (await window.axe.run(node, { runOnly: ['color-contrast'] })).violations);
    expect(contrast).toEqual([]);
    const artifactDir = path.resolve('..', '.b3', 'autodev', 'frontend-v6');
    await mkdir(artifactDir, { recursive: true });
    await reading.screenshot({ path: path.join(artifactDir, `continuous-reading-${width}.png`) });
    await page.locator('.chart-mode-switch').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(artifactDir, `reading-overview-${width}.png`) });
  }
  expect(meaningRequests).toEqual([]);
});

test('palace details trap keyboard focus, never request meanings and restore their trigger', async ({ page }) => {
  const meaningRequests = [];
  page.on('request', request => { if (request.url().includes('/api/meanings')) meaningRequests.push(request.url()); });
  await page.goto(chartUrl);
  const origin = page.locator('.major-star').first();
  await expect(origin).toBeVisible();
  await origin.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole('button', { name: 'Đóng thông tin' });
  await expect(close).toBeFocused();
  await expect(dialog.getByRole('heading', { name: 'Sao trong cung' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Luận giải cung' })).toBeVisible();
  await expect(dialog.locator('[aria-current="true"]')).toHaveCount(1);
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Cung trước trong chi tiết', exact: true })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button').last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(origin).toBeFocused();
  await expect(page.locator('.center-info')).toContainText('8:00 · Thìn');
  expect(meaningRequests).toEqual([]);
});

test('star search and relation navigation preserve a single selected palace at phone and tablet widths', async ({ page }) => {
  for (const width of [320, 375, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(chartUrl);
    await expect(page.locator('.palace-box')).toHaveCount(12);
    await expect(page.locator('.chart-star-explorer > summary')).toBeVisible();
    await page.locator('.chart-star-explorer > summary').focus();
    await page.keyboard.press('Enter');
    const search = page.getByRole('searchbox', { name: 'Tìm tên sao', exact: true });
    await search.fill('tu vi');
    const result = page.getByRole('button', { name: /^Xem sao Tử Vi tại cung/ }).first();
    await expect(result).toBeVisible();
    const artifactDir = path.resolve('..', '.b3', 'autodev', 'frontend-v5');
    await mkdir(artifactDir, { recursive: true });
    await page.locator('.chart-star-explorer').screenshot({ path: path.join(artifactDir, `star-search-${width}.png`) });
    for (const control of await page.locator('.chart-star-explorer input:visible, .chart-star-explorer select:visible, .chart-star-explorer button:visible').all()) {
      const bounds = await control.boundingBox();
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    }
    await result.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('.detail-star[aria-current="true"]')).toContainText('Tử Vi');
    await expect(page.locator('.palace-box.is-selected')).toHaveCount(1);
    const selectedPosition = await page.locator('.palace-box.is-selected').getAttribute('data-position');
    await dialog.getByRole('button', { name: 'Bỏ chọn sao', exact: true }).click();
    await expect(dialog.locator('.detail-star[aria-current="true"]')).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: 'Tử Vi', exact: true })).toBeFocused();
    await expect(page.locator('.palace-box.is-selected')).toHaveAttribute('data-position', selectedPosition);
    const relation = dialog.getByRole('button', { name: /— Xung chiếu$/ });
    await relation.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('heading', { level: 2 })).toBeFocused();
    expect(await page.locator('.palace-box.is-selected').getAttribute('data-position')).not.toBe(selectedPosition);
    if (width <= 600) await expect(page.locator('.palace-box.is-selected')).toHaveClass(/is-focused/);
    const bounds = await dialog.boundingBox();
    expect(bounds.width).toBeLessThanOrEqual(width);
    for (const control of await dialog.locator('.palace-detail-navigation button, .palace-detail-navigation select, .palace-details .explorer-action').all()) {
      expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    await dialog.screenshot({ path: path.join(artifactDir, `palace-details-${width}.png`) });
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(result).toBeFocused();
    await page.getByRole('button', { name: 'Xóa bộ lọc sao', exact: true }).click();
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('');
    await expect(page.locator('.palace-box.is-selected')).toHaveCount(1);
    await page.getByRole('button', { name: 'Bỏ chọn cung', exact: true }).click();
    await expect(page.locator('.palace-box.is-selected')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('palace details fit mobile, scroll and close from the backdrop', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto(chartUrl);
  const origin = page.locator('.palace-box:visible .cung-name-group').first();
  await expect(origin).toBeVisible();
  await origin.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Quan hệ cung' })).toBeVisible();
  const bounds = await dialog.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.width).toBeLessThanOrEqual(320);
  expect(bounds.height).toBeLessThanOrEqual(480);
  expect(await dialog.evaluate(node => node.scrollHeight > node.clientHeight)).toBe(true);
  await page.mouse.click(2, 2);
  await expect(dialog).toHaveCount(0);
  await expect(origin).toBeFocused();
});

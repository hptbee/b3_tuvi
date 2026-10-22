import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

// Browser-only risks: native <dialog> focus containment, Escape, backdrop close and
// mobile fit. Palace details are structural; public meanings stay withheld (403).
const chartUrl = '/la-so?day=15&month=6&year=1990&hour=8&gender=1';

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
  await expect(dialog.getByRole('heading', { name: 'Lời luận' })).toBeVisible();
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
    await expect(page.getByRole('button', { name: /Mệnh:/ })).toBeVisible();
    await page.locator('.chart-star-explorer > summary').focus();
    await page.keyboard.press('Enter');
    const search = page.getByRole('searchbox', { name: 'Tìm tên sao', exact: true });
    await search.fill('tu vi');
    const result = page.getByRole('button', { name: /^Xem sao Tử Vi tại cung/ }).first();
    await expect(result).toBeVisible();
    const artifactDir = path.resolve('..', '.b3', 'autodev', 'frontend-v5');
    await mkdir(artifactDir, { recursive: true });
    await page.locator('.chart-star-explorer').screenshot({ path: path.join(artifactDir, `star-search-${width}.png`) });
    for (const control of await page.locator('.chart-star-explorer input, .chart-star-explorer select, .chart-star-explorer button:visible').all()) {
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

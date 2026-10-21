import { test, expect } from '@playwright/test';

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
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(origin).toBeFocused();
  await expect(page.locator('.center-info')).toContainText('8:00 · Thìn');
  expect(meaningRequests).toEqual([]);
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

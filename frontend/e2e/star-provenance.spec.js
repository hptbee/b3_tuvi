import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const note = 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.';
const url = '/la-so?day=15&month=6&year=1990&hour=8&gender=1';
const output = path.resolve('../.b3/autodev/star-provenance-v2');
const main = { schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general',
  publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'unverified', noteVi: note },
  content: { paragraphs: ['Đoạn kiểm thử đầy đủ, giữ nguyên điều kiện.', 'Mệnh đề bất lợi kiểm thử và giới hạn đầy đủ.'] } };

async function select(page, name) {
  await page.locator('.chart-star-explorer > summary').click();
  await page.getByRole('searchbox', { name: 'Tìm tên sao' }).fill(name);
  await page.getByRole('button', { name: new RegExp('^Xem sao ' + name + ' tại cung') }).first().click();
  return page.getByRole('dialog');
}

test('released provenance appears once; nonmodal star inspector uses side/bottom sheet on desktop and mobile', async ({ page }) => {
  await mkdir(output, { recursive: true });
  await page.route('**/api/stars/tu_vi', route => route.fulfill({ json: main }));
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(url);
    const panel = await select(page, 'Tử Vi');
    await expect(panel.getByRole('heading', { name: 'Tử Vi', exact: true })).toBeFocused();
    await panel.getByRole('button', { name: /Kiến thức chung về sao/ }).click();
    await expect(panel.getByText(note, { exact: true })).toHaveCount(1);
    await expect(panel.getByText(note, { exact: true })).toBeVisible();
    const bounds = await panel.boundingBox();
    if (width >= 1200) {
      expect(bounds.width).toBeLessThanOrEqual(420);
      expect(bounds.x).toBeGreaterThanOrEqual(width / 2);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
      expect(width - (bounds.x + bounds.width)).toBeLessThanOrEqual(24);
    } else if (width >= 768) {
      expect(bounds.height).toBeLessThanOrEqual(900 * .59);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
    } else expect(bounds.height).toBeLessThanOrEqual(900 * .59);
    for (const paragraph of main.content.paragraphs) await expect(panel.getByText(paragraph, { exact: true })).toBeVisible();
    await expect(panel.getByText(note, { exact: true })).toHaveCount(1);
    await page.screenshot({ path: path.join(output, 'released-' + width + '.png') });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(panel.getByRole('button', { name: 'Đóng thông tin' })).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
  }
});

test('authenticated and withheld views show no unverified disclosure', async ({ page }) => {
  for (const state of ['released', 'withheld']) {
    await page.route('**/api/stars/tu_vi', route => route.fulfill({ json: { ...main,
      publication: { state, audience: 'public' }, provenance: state === 'released'
        ? { sourceAuthentication: 'authenticated' } : main.provenance } }));
    await page.goto(url);
    const panel = await select(page, 'Tử Vi');
    await panel.getByRole('button', { name: /Kiến thức chung về sao/ }).click();
    await expect(panel.getByText(state === 'released' ? main.content.paragraphs[0] : 'Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
    await expect(panel.getByText(note, { exact: true })).toHaveCount(0);
    await page.unroute('**/api/stars/tu_vi');
  }
});

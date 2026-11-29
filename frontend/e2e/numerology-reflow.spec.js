import { test, expect } from '@playwright/test';

for (const width of [320, 390]) test(`numerology reflows at ${width}px and simulated zoom`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/than-so-hoc');
  await page.locator('#num-day').fill('29');
  await page.locator('#num-month').fill('11');
  await page.locator('#num-year').fill('1999');
  await page.locator('#num-name').fill('Nguyễn Văn An');
  await page.getByRole('button', { name: 'Xem kết quả' }).click();
  await expect(page.locator('.num-results')).toBeVisible();
  for (const zoom of [1, 2]) {
    await page.evaluate(z => { document.body.style.zoom = String(z); }, zoom);
    const dims = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(dims.content).toBeLessThanOrEqual(dims.viewport + 1);
    await expect(page.getByRole('heading', { name: 'Biểu đồ ngày sinh', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Biểu đồ ngày sinh và tên' })).toBeVisible();
    const frame = page.locator('.num-diagram-scroll');
    const nodes = frame.locator('button.num-node');
    await expect(nodes).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await nodes.nth(i).focus();
      await expect(nodes.nth(i)).toBeFocused();
      const visible = await nodes.nth(i).evaluate(el => {
        const frame = el.closest('.num-diagram-scroll');
        const f = frame.getBoundingClientRect(), b = el.getBoundingClientRect();
        return b.left >= f.left - 1 && b.right <= f.right + 1 && b.left >= -1 && b.right <= innerWidth + 1;
      });
      expect(visible).toBe(true);
    }
  }
});

test('print retains sources and hides unselected name', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/than-so-hoc');
  await page.locator('#num-day').fill('29');
  await page.locator('#num-month').fill('11');
  await page.locator('#num-year').fill('1999');
  await page.locator('#num-name').fill('Nguyễn Văn An');
  await page.getByRole('button', { name: 'Xem kết quả' }).click();
  await expect(page.locator('.num-results')).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.num-name-trace')).toBeHidden();
  await expect(page.locator('.num-results')).toContainText('Nguồn và giới hạn');
  expect(await page.locator('.num-page').evaluate(el => getComputedStyle(el).containerType)).toBe('normal');
  await page.pdf({ path: testInfo.outputPath('numerology.pdf'), format: 'A4', printBackground: true });
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
});

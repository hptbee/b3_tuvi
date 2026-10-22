import { test, expect } from '@playwright/test';

const chartUrl = '/la-so?day=15&month=6&year=1990&hour=8&gender=1';

// Browser-only layout/print/download regressions; not domain reference fixtures.
test('focused and traditional charts fit realistic phone/tablet/desktop layouts', async ({ page }) => {
  for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartUrl);
    await expect(page.locator('.palace-box:visible').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('.palace-box')).toHaveCount(12);
    if (width <= 600) {
      await expect(page.locator('.palace-box:visible')).toHaveCount(1);
      const choice = page.getByRole('combobox', { name: 'Cung đang xem' });
      const original = await choice.inputValue();
      await page.getByRole('button', { name: 'Cung tiếp theo' }).click();
      await expect(choice).not.toHaveValue(original);
      await page.getByRole('button', { name: 'Toàn bộ 12 cung' }).click();
    }
    await expect(page.locator('.palace-box:visible')).toHaveCount(12);
    expect(await page.locator('.grid-container').evaluate(grid => {
      const cells = [...grid.querySelectorAll('.palace-box')];
      return cells.every(cell => {
        const footer = cell.querySelector('.box-footer').getBoundingClientRect();
        const stars = cell.querySelector('.minor-stars-container').getBoundingClientRect();
        return stars.bottom <= footer.top + 1 && footer.bottom <= cell.getBoundingClientRect().bottom;
      });
    })).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    // Real layout decides whether the traditional board scrolls; only then is its frame a tab stop.
    const frame = page.locator('.chart-scroll');
    if (width <= 375) await expect(frame).toHaveAttribute('tabindex', '0');
    if (width >= 768) await expect(frame).not.toHaveAttribute('tabindex'); // the board fits from tablet width up
  }
});

test('printing from focused mode restores all palaces and exporting preserves chart-only data', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chartUrl);
  await expect(page.locator('.palace-box:visible')).toHaveCount(1);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải JSON' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('la-so.json');
  const stream = await download.createReadStream();
  let content = '';
  for await (const chunk of stream) content += chunk;
  const exported = JSON.parse(content);
  expect(exported.approvedInterpretation).toBe(false);
  expect(exported.prose).toBeNull();
  expect(Object.keys(exported.boxes)).toHaveLength(12);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.palace-box:visible')).toHaveCount(12);
  await expect(page.locator('.center-info')).toBeVisible();
  await expect(page.locator('.chart-toolbar')).toBeHidden();
  await expect(page.locator('.input-column')).toBeHidden();
  expect(await page.locator('.grid-container').evaluate(node => getComputedStyle(node).display)).toBe('grid');
  await page.pdf({ format: 'A4', preferCSSPageSize: true });
});

test('dense synthetic presentation data retains names, brightness and boundary markers', async ({ page }) => {
  await page.route('**/api/charts/generate', async route => {
    const response = await route.fetch();
    const body = await response.json();
    const palace = body.tuviInfo.boxes[6];
    palace.majorStars = ['Tử Vi (M)', 'Thiên Phủ (Đ)'];
    palace.goodStars = Array.from({ length: 14 }, (_, index) => `Văn Xương (Đ) · ${index + 1}`);
    palace.badStars = Array.from({ length: 14 }, (_, index) => `Địa Kiếp (H) · ${index + 1}`);
    palace.isTuan = true;
    palace.isTriet = true;
    await route.fulfill({ response, json: body });
  });
  await page.goto(chartUrl);
  const palace = page.locator('[data-position="6"]');
  await expect(palace.locator('.minor-star')).toHaveCount(28);
  await expect(palace.getByText('Tử Vi (M)', { exact: true })).toBeVisible();
  await expect(palace.getByText('Thiên Phủ (Đ)', { exact: true })).toBeVisible();
  await expect(palace.getByText('Tuần', { exact: true })).toBeVisible();
  await expect(palace.getByText('Triệt', { exact: true })).toBeVisible();
  expect(await palace.evaluate(node => {
    const footer = node.querySelector('.box-footer').getBoundingClientRect();
    return [...node.querySelectorAll('.major-star, .minor-star, .palace-boundary-labels')]
      .every(star => star.getBoundingClientRect().bottom <= footer.top);
  })).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await palace.locator('.major-star').first().evaluate(node => getComputedStyle(node).transitionDuration)).toBe('0s');
});

import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const chartUrl = '/la-so?day=15&month=6&year=1990&hour=8&gender=1';

// Browser-only layout/print/download regressions; not domain reference fixtures.
test('focused and traditional charts fit realistic phone/tablet/desktop layouts', async ({ page }) => {
  for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartUrl);
    await expect(page.locator('.palace-box:visible').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('.palace-box')).toHaveCount(12);
    await page.evaluate(() => document.fonts.ready);
    const guideBounds = await page.locator('.chart-reading-guide').evaluate(node => {
      const box = node.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      return { width: box.width, clientWidth: node.clientWidth, scrollWidth: node.scrollWidth,
        lineRects: [...range.getClientRects()].map(rect => ({ left: rect.left - box.left, right: rect.right - box.left })),
        chartWidth: node.closest('.tuvi-chart').getBoundingClientRect().width };
    });
    expect(guideBounds.width).toBeLessThanOrEqual(guideBounds.chartWidth);
    expect(guideBounds.scrollWidth).toBeLessThanOrEqual(guideBounds.clientWidth);
    // Glyphs need space inside the chart's clipped scroll frame, even when the
    // paragraph itself reports no layout overflow (the original320px case).
    for (const line of guideBounds.lineRects) {
      expect(line.left).toBeGreaterThanOrEqual(4);
      expect(line.right).toBeLessThanOrEqual(guideBounds.width - 4);
    }
    if ([320, 375, 390, 768].includes(width)) {
      const legend = page.locator('.chart-legend');
      await legend.locator('summary').focus();
      await page.keyboard.press('Enter');
      await expect(legend).toHaveAttribute('open', '');
      await expect(legend).toContainText('Không có ký hiệu không đồng nghĩa');
      for (const control of await page.locator('.chart-mode-switch button, .chart-legend summary').all()) {
        expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44);
      }
      const artifactDir = path.resolve('..', '.b3', 'autodev', 'frontend-v3');
      await mkdir(artifactDir, { recursive: true });
      await page.locator('.tuvi-chart').screenshot({ path: path.join(artifactDir, `chart-${width}.png`) });
      await page.keyboard.press('Enter');
      await expect(legend).not.toHaveAttribute('open');
      const timePanel = page.getByRole('region', { name: 'Vị trí Đại hạn — hồ sơ phần mềm iztro' });
      await timePanel.getByLabel('Hồ sơ Đại hạn', { exact: true }).selectOption('iztro-pinned-menh-cuc-decadal');
      await timePanel.getByLabel('Tuổi mụ cho Đại hạn', { exact: true }).fill('15');
      await timePanel.getByRole('button', { name: 'Áp dụng tuổi mụ Đại hạn', exact: true }).click();
      const showTime = timePanel.getByRole('button', { name: 'Xem Đại hạn trên lá số', exact: true });
      await expect(showTime).toBeVisible();
      for (const control of await timePanel.locator('input, select, button').all()) {
        const bounds = await control.boundingBox();
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
      }
      await timePanel.screenshot({ path: path.join(artifactDir, `major-controls-${width}.png`) });
      await showTime.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('.palace-box.is-time-focused .cung-name-group')).toBeFocused();
      const clearTime = page.getByRole('button', { name: 'Bỏ đánh dấu thời gian', exact: true });
      expect((await clearTime.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await clearTime.click();
      await expect(timePanel.getByRole('heading')).toBeFocused();
      await expect(page.locator('.palace-box.is-time-focused')).toHaveCount(0);
    }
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

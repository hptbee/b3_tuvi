import { openAdvancedTools, openViewOptions } from './ux-controls.js';
import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const chartUrl = '/la-so?day=15&month=6&year=1990&hour=8&gender=1';

test('desktop inspector leaves page navigation and footer links visible to keyboard users', async ({ page }) => {
  for (const width of [1200, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartUrl);
    await page.locator('.cung-name-group:visible').first().click();
    const panel = page.locator('.chart-inspector');
    for (const selector of ['.nav-cta', '.results-heading a', '.app-footer a']) {
      const link = page.locator(selector);
      await link.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      const bounds = await link.boundingBox();
      const sheet = await panel.boundingBox();
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(sheet.x);
      expect(await link.evaluate(node => {
        const rect = node.getBoundingClientRect();
        const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return hit === node || node.contains(hit);
      })).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.emulateMedia({ media: 'print' });
    await expect(panel).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
  }
});

test('nonmodal inspector keeps keyboard targets visible and usable in short viewports', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(chartUrl);
  await page.locator('.cung-name-group:visible').first().click();
  const inspector = page.getByRole('dialog');
  const footerLink = page.locator('.app-footer a');
  for (const [width, height] of [[390, 800], [768, 800], [640, 360], [640, 240]]) {
    await page.setViewportSize({ width, height });
    await inspector.getByRole('heading', { level: 2 }).focus();
    await footerLink.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(footerLink).toBeFocused();
    const bounds = await footerLink.boundingBox();
    const panel = await inspector.boundingBox();
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(panel.y + 1);
    expect(await inspector.evaluate(node => node.scrollHeight <= node.clientHeight + 1)).toBe(true);
    if (height <= 500) {
      const body = await inspector.locator('.chart-inspector-body').boundingBox();
      expect(body.height).toBeGreaterThanOrEqual(Math.min(100, height * .3));
      await expect(inspector.getByRole('button', { name: 'Đóng thông tin' })).toBeInViewport();
    }
  }
  await page.emulateMedia({ media: 'print' });
  await expect(inspector).toBeHidden();
  expect(await page.locator('.app-footer').evaluate(node => parseFloat(getComputedStyle(node).paddingBottom))).toBeLessThan(100);
});

test('opening a palace on tablets keeps the full chart frame usable', async ({ page }) => {
  for (const width of [768, 1024, 1199, 1200]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartUrl);
    const origin = page.locator('.cung-name-group:visible').first();
    await origin.click();
    const inspector = page.getByRole('dialog');
    await expect(inspector).toBeVisible();
    await expect(inspector.getByRole('button', { name: 'Đóng thông tin' })).toBeInViewport();
    const frame = page.locator('.chart-scroll');
    expect(await frame.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(inspector).toHaveCount(0);
    await expect(origin).toBeFocused();
  }
});

test('chart inspectors retain space on tablet and desktop', async ({ page }) => {
  for (const width of [768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartUrl);
    await page.locator('.cung-name-group:visible').first().click();
    const inspector = page.getByRole('dialog');
    await expect(inspector).toBeVisible();
    // The chart-wide inspector is available only in internal preview. Exercise
    // its presentation class without enabling or exposing preview content.
    await inspector.evaluate(node => node.classList.replace('chart-inspector--palace', 'chart-inspector--chart'));
    const layout = page.locator('.tuvi-results-layout.has-chart');
    const chart = page.locator('.tuvi-chart');
    if (width < 1200) {
      const panel = await inspector.boundingBox();
      expect(panel.x).toBe(0);
      expect(panel.width).toBe(width);
      expect(await chart.evaluate(node => parseFloat(getComputedStyle(node).paddingBottom))).toBeGreaterThan(500);
      expect(await page.locator('.chart-scroll').evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    } else {
      expect(await layout.evaluate(node => parseFloat(getComputedStyle(node).marginRight))).toBeGreaterThan(0);
    }

  }
});

test('star inspector keeps the chart usable and restores focus across screen sizes', async ({ page }) => {
  for (const width of [768, 1024, 1200, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartUrl);
    const origin = page.locator('.major-star:visible').first();
    await origin.click();
    const inspector = page.locator('.chart-inspector--star');
    await expect(inspector).toBeVisible();
    const panel = await inspector.boundingBox();
    const frame = page.locator('.chart-scroll');
    expect(await frame.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width < 1200) {
      expect(panel.x).toBe(0);
      expect(panel.width).toBe(width);
      expect(await page.locator('.tuvi-chart').evaluate(node => parseFloat(getComputedStyle(node).paddingBottom))).toBeGreaterThan(500);
    } else {
      const board = await frame.boundingBox();
      expect(board.x + board.width).toBeLessThanOrEqual(panel.x + 1);
      expect(panel.x + panel.width).toBeLessThanOrEqual(width);
    }
    await page.keyboard.press('Escape');
    await expect(inspector).toHaveCount(0);
    await expect(origin).toBeFocused();
  }
});
test('wide chart center uses space without losing facts or changing print layout', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto(`${chartUrl}&name=${encodeURIComponent('Nguyễn Thị Thanh Hương')}`);
  const center = page.locator('.center-info');
  await expect(center).toContainText('Nguyễn Thị Thanh Hương');
  await expect(center).toContainText('Dương lịch');
  await expect(center).toContainText('Thân cư');
  expect(await center.locator('.info-grid').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length)).toBe(2);
  expect(await center.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  const chart = page.locator('.tuvi-chart');
  for (const [width, columns] of [[1049, 1], [1050, 2]]) {
    await chart.evaluate((node, value) => { node.style.width = `${value}px`; }, width);
    expect(await center.locator('.info-grid').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length)).toBe(columns);
    expect(await center.locator('.info-row').evaluateAll(rows => rows.every(row => row.scrollWidth <= row.clientWidth))).toBe(true);
  }
  await chart.evaluate(node => { node.style.width = ''; });
  await page.emulateMedia({ media: 'print' });
  expect(await center.locator('.info-grid').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length)).toBe(1);
  await expect(page.locator('.palace-box:visible')).toHaveCount(12);
});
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
      for (const control of await page.locator('.chart-view-options > summary, .chart-legend summary').all()) {
        expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44);
      }
      const artifactDir = path.resolve('..', '.b3', 'autodev', 'frontend-v3');
      await mkdir(artifactDir, { recursive: true });
      await page.locator('.tuvi-chart').screenshot({ path: path.join(artifactDir, `chart-${width}.png`) });
      await page.keyboard.press('Enter');
      await expect(legend).not.toHaveAttribute('open');
      await openAdvancedTools(page);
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
      await expect(page.getByRole('group', { name: 'Sơ đồ 12 cung' })).toBeVisible();
      await expect(page.getByRole('group', { name: 'Sơ đồ 12 cung' }).getByRole('button')).toHaveCount(12);
      const choice = page.getByRole('combobox', { name: 'Cung đang xem' });
      const original = await choice.inputValue();
      await page.getByRole('button', { name: 'Cung tiếp theo' }).click();
      await expect(choice).not.toHaveValue(original);
      await openViewOptions(page);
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
  const artifactDir = path.resolve('..', '.b3', 'autodev', 'frontend-v6');
  await mkdir(artifactDir, { recursive: true });
  await page.pdf({ path: path.join(artifactDir, 'standard-a4.pdf'), format: 'A4', preferCSSPageSize: true, printBackground: true });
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

test('A4 continuous-reading print retains dense stars and excludes draft and internal metadata', async ({ page }) => {
  const hidden = ['DEBUG_V6_PRIVATE', 'SOURCE_V6_PRIVATE', 'CLAIM_V6_PRIVATE', 'WITHHELD_V6_PRIVATE'];
  let expectedStars = [];
  await page.route('**/api/charts/generate', async route => {
    const response = await route.fetch();
    expect(response.ok()).toBe(true);
    const body = await response.json();
    const palace = body.tuviInfo.boxes[6];
    expectedStars = Array.from({ length: 32 }, (_, index) => `Văn Xương (Đ) · mẫu ${index + 1}`);
    palace.goodStars = expectedStars.slice(0, 16);
    palace.badStars = expectedStars.slice(16);
    palace.isTuan = true;
    palace.isTriet = true;
    // This synthetic fixture intentionally uses the legacy presentation branch.
    body.normalizedChart = null;
    body.debug = hidden[0];
    body.sourceProfile = hidden[1];
    body.claimIds = [hidden[2]];
    body.prose = hidden[3];
    await route.fulfill({ response, json: body });
  });
  await page.route('**/api/combinations/match', route => route.fulfill({ json: { combinations: [{
    _id: 'synthetic-v6', catalogId: 'synthetic-v6', name: 'Tổ hợp cấu trúc mẫu', type: 'cat_cach',
    placements: [{ star: 'Văn Xương', palaces: [6] }], evidence: { palaceId: 6 },
    description: hidden[3], sourceProfile: hidden[1], claimId: hidden[2], debug: hidden[0]
  }] } }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${chartUrl}&name=CommittedV6`);
  await openViewOptions(page);
  await page.getByRole('button', { name: 'Đọc liên tục', exact: true }).click();
  await expect(page.locator('.cach-cuc-panel')).toContainText('Tổ hợp cấu trúc mẫu');
  await page.getByText('Chỉnh sửa thông tin', { exact: true }).click();
  await page.getByRole('textbox', { name: /Họ và tên/ }).fill('DRAFT_V6_PRIVATE');
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.palace-box:visible')).toHaveCount(12);
  await expect(page.locator('.chart-print-summary')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Đọc cấu trúc lá số', exact: true })).toBeHidden();
  await expect(page.locator('.print-palace-detail')).toHaveCount(12);
  const inventory = page.locator('.print-palace-inventory');
  for (const name of expectedStars) await expect(inventory).toContainText(name);
  await expect(page.locator('.print-formations')).toContainText('Tổ hợp cấu trúc mẫu');
  for (const secret of [...hidden, 'DRAFT_V6_PRIVATE']) {
    await expect(page.locator('.chart-print-summary')).not.toContainText(secret);
    expect(await page.locator('body').evaluate((body, value) => [...body.querySelectorAll('*')]
      .filter(node => node.children.length === 0 && node.getClientRects().length)
      .some(node => node.textContent.includes(value)), secret)).toBe(false);
  }
  await expect(page.locator('.center-info')).toContainText('CommittedV6');
  const artifactDir = path.resolve('..', '.b3', 'autodev', 'frontend-v6');
  await mkdir(artifactDir, { recursive: true });
  await page.pdf({ path: path.join(artifactDir, 'dense-private-safe-a4.pdf'), format: 'A4', preferCSSPageSize: true, printBackground: true });
  await page.locator('.chart-print-summary').screenshot({ path: path.join(artifactDir, 'print-inventory.png') });
});


test('Calendar V4 uncertainty stays committed in reading and A4 print without private or draft metadata', async ({ page }) => {
  await page.route('**/api/charts/generate', async route => {
    const response = await route.fetch();
    expect(response.ok()).toBe(true);
    const body = await response.json();
    expect(body.calendar).toEqual({ convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' });
    body.calendar.ephemerisLocator = 'CALENDAR_PRIVATE_LOCATOR';
    body.calendar.internalNote = 'CALENDAR_PRIVATE_INTERNAL';
    await route.fulfill({ response, json: body });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/la-so?day=7&month=7&year=1967&hour=23&gender=1&name=CalendarCommitted');
  await expect(page.locator('.calendar-notice[data-calendar-status="uncertain"]')).toHaveCount(2);
  await expect(page.locator('.birth-calendar-summary')).toHaveCount(0);
  const notice = page.locator('.chart-view > .calendar-notice');
  await expect(notice).toContainText('Ngày âm lịch này nằm gần thời điểm chuyển tháng.');
  await openViewOptions(page);
  await page.getByRole('button', { name: 'Đọc liên tục', exact: true }).click();
  await expect(notice).toBeVisible();
  await expect(page.getByRole('region', { name: 'Đọc cấu trúc lá số', exact: true })).toBeVisible();
  await page.getByText('Chỉnh sửa thông tin', { exact: true }).click();
  await page.getByRole('textbox', { name: /Họ và tên/ }).fill('CALENDAR_UNSENT_DRAFT');
  await page.getByRole('spinbutton', { name: 'Năm', exact: true }).fill('1990');
  await expect(notice).toHaveAttribute('data-calendar-status', 'uncertain');
  const artifactDir = path.resolve('..', '.b3', 'autodev', 'frontend-calendar-v4');
  await mkdir(artifactDir, { recursive: true });
  await notice.screenshot({ path: path.join(artifactDir, 'uncertainty-reading-390.png') });
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.palace-box:visible')).toHaveCount(12);
  await expect(notice).toBeVisible();
  await expect(page.locator('.center-info')).toContainText('CalendarCommitted');
  await expect(page.locator('.center-info')).toContainText('7/7/1967');
  await expect(page.locator('.center-info .calendar-notice')).toHaveAttribute('data-calendar-status', 'uncertain');
  await expect(page.locator('.birth-calendar-summary')).toHaveCount(0);
  for (const secret of ['CALENDAR_UNSENT_DRAFT', 'CALENDAR_PRIVATE_LOCATOR', 'CALENDAR_PRIVATE_INTERNAL']) {
    expect(await page.locator('body').evaluate((node, value) => node.innerText.includes(value), secret)).toBe(false);
  }
  await page.pdf({ path: path.join(artifactDir, 'uncertain-calendar-a4.pdf'), format: 'A4', preferCSSPageSize: true, printBackground: true });
});

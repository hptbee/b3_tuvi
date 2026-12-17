import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const directory = process.env.BIRTH_HOUR_SCREENSHOTS;
const require = createRequire(import.meta.url);
const views = [[1440, 900], [1280, 720], [768, 1024], [390, 844], [360, 800]];
const postChart = request => request.method() === 'POST' && new URL(request.url()).pathname === '/api/charts/generate';

async function fillBirth(page) {
  await page.getByLabel('Ngày', { exact: true }).fill('15');
  await page.getByLabel('Tháng', { exact: true }).fill('6');
  await page.getByLabel('Năm', { exact: true }).fill('1992');
  await page.getByRole('combobox', { name: /^Giới tính/ }).selectOption('1');
}

async function verifyWidth(page) {
  const width = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(width.content).toBeLessThanOrEqual(width.viewport + 1);
}

for (const [width, height] of views) {
  test(`compares real charts at ${width}×${height}`, async ({ page }, testInfo) => {
    const requests = new Set();
    const payloads = [];
    const unexpected = [];
    let peak = 0;
    page.on('request', request => {
      if (!postChart(request)) return;
      payloads.push(request.postDataJSON());
      requests.add(request);
      peak = Math.max(peak, requests.size);
    });
    page.on('requestfinished', request => requests.delete(request));
    page.on('requestfailed', request => { if (requests.delete(request)) unexpected.push(request.failure()?.errorText); });
    page.on('response', response => { if (postChart(response.request()) && !response.ok()) unexpected.push(response.status()); });
    page.on('pageerror', error => unexpected.push(error.message));
    page.on('console', message => { if (message.type() === 'error') unexpected.push(message.text()); });
    await page.setViewportSize({ width, height });
    const full = width === 1440 || width === 390;
    if (full) {
      await page.goto('/');
      await page.getByRole('link', { name: 'Bạn chưa chắc giờ sinh? So sánh lá số theo giờ sinh' }).click();
    } else {
      await page.goto('/so-sanh-gio-sinh');
    }
    await expect(page.getByRole('heading', { name: 'So sánh giờ sinh', exact: true })).toBeVisible();
    await fillBirth(page);
    await verifyWidth(page);
    if (directory && full) await page.screenshot({ path: `${directory}/birth-hour-${width}-input.png`, animations: 'disabled' });
    const started = performance.now();
    await page.getByRole('button', { name: 'Lập lá số theo giờ sinh' }).click();
    await expect(page.getByRole('checkbox', { name: 'Đối chiếu Giờ Tý' })).toBeVisible();
    const firstTime = performance.now() - started;
    await expect(page.getByText('Đã lập 12/12 lá số.', { exact: true })).toBeVisible();
    const fullTime = performance.now() - started;
    expect(payloads).toHaveLength(12);
    expect(peak).toBeGreaterThanOrEqual(1);
    expect(peak).toBeLessThanOrEqual(3);
    expect(payloads.map(({ hour }) => hour)).toEqual([0, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);
    expect(payloads.every(body => Object.keys(body).length === 5 && body.day === 15 && body.month === 6 && body.year === 1992 && body.gender === 1)).toBe(true);
    for (const hour of ['Tý', 'Sửu', 'Dần']) await page.getByRole('checkbox', { name: 'Đối chiếu Giờ ' + hour }).check();
    const compare = page.getByRole('region', { name: 'Đối chiếu lá số', exact: true });
    await expect(compare.getByRole('tab', { name: 'Tổng quan' })).toBeVisible();
    await compare.getByRole('tab', { name: 'Mệnh và Thân' }).click();
    await expect(compare.getByRole('tabpanel')).toBeVisible();
    await verifyWidth(page);
    if (directory && full) {
      await compare.getByRole('heading', { name: 'Đối chiếu lá số' }).evaluate(node => node.scrollIntoView({ block: 'start' }));
      await page.screenshot({ path: `${directory}/birth-hour-${width}-comparison.png`, animations: 'disabled' });
    }
    await compare.getByRole('tab', { name: '12 cung' }).click();
    await expect(compare.getByRole('tabpanel')).toBeVisible();
    await expect(compare.locator('.grid-container')).toHaveCount(0);
    await compare.getByRole('tab', { name: 'Vị trí sao' }).click();
    await compare.getByRole('combobox', { name: 'Mức độ giống nhau' }).selectOption('changed');
    await compare.getByRole('searchbox').fill('tu vi');
    await expect(compare.getByRole('rowheader', { name: /^Tử Vi/ })).toBeVisible();
    await compare.getByRole('tab', { name: 'Lá số đối chiếu' }).click();
    await expect(compare.locator('.grid-container').first()).toBeVisible();
    await expect(compare.locator('.grid-container')).toHaveCount(width >= 1200 ? 2 : 1);
    const switching = performance.now();
    await compare.getByRole('combobox', { name: /^Lá số (bên trái|đang xem)/ }).selectOption('dan');
    await expect(compare.getByRole('region', { name: 'Dần', exact: true })).toBeVisible();
    const switchTime = performance.now() - switching;
    await verifyWidth(page);
    if (directory && width === 1440) {
      await compare.locator('.bhc-chart-panels').evaluate(node => node.scrollIntoView({ block: 'start' }));
      await page.screenshot({ path: `${directory}/birth-hour-desktop-charts.png`, animations: 'disabled' });
    }
    if (full) {
      const candidate = page.getByRole('article', { name: 'Giờ Tý', exact: true });
      await candidate.getByText('Ghi chú và lựa chọn').click();
      await candidate.getByRole('textbox', { name: 'Ghi chú riêng cho Giờ Tý' }).fill('Ghi chú thử riêng');
      await candidate.getByRole('button', { name: 'Ghim Giờ Tý' }).click();
      await expect(candidate.getByText('Đã ghim', { exact: true })).toBeVisible();
      await candidate.getByRole('button', { name: 'Đặt làm ưu tiên' }).click();
      await candidate.getByRole('button', { name: 'Mở lá số Giờ Tý' }).click();
      await expect(page.getByRole('heading', { name: 'Lá số giờ Tý' })).toBeVisible();
      await expect(page.locator('.grid-container').first()).toBeVisible();
      await expect(compare.locator('.grid-container')).toHaveCount(0);
      expect(new URL(page.url()).search).toBe('');
      await page.goBack();
      await expect(page.getByText('3/4 lá số đã chọn · Tý, Sửu, Dần')).toBeVisible();
      await expect(candidate.getByRole('button', { name: 'Mở lá số Giờ Tý' })).toBeFocused();

      const downloadEvent = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Tải JSON' }).click();
      const download = await downloadEvent;
      expect(download.suggestedFilename()).toBe('so-sanh-gio-sinh.json');
      const exported = JSON.parse(await readFile(await download.path(), 'utf8'));
      expect(exported.approvedInterpretation).toBe(false);
      expect(exported.candidates).toHaveLength(3);
      expect(JSON.stringify(exported)).not.toContain('Ghi chú thử riêng');
      await page.emulateMedia({ media: 'print' });
      await expect(page.getByRole('region', { name: 'Bản in đối chiếu giờ sinh' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Tải JSON' })).toBeHidden();
      await page.emulateMedia({ media: 'screen' });
      if (!await candidate.getByRole('textbox').isVisible()) await candidate.getByText('Ghi chú và lựa chọn').click();
      await candidate.getByRole('button', { name: 'Xóa ghi chú' }).click();
      await expect(candidate.getByRole('textbox')).toHaveValue('');
      await candidate.getByRole('button', { name: 'Loại khỏi danh sách' }).click();
      await candidate.getByRole('button', { name: 'Khôi phục Giờ Tý' }).click();
      await page.getByRole('button', { name: 'Đặt lại phiên' }).click();
      await expect(page.getByLabel('Năm', { exact: true })).toHaveValue('');
    }
    expect(unexpected).toEqual([]);
    testInfo.annotations.push({ type: 'measurement', description: `${width}×${height}, ${fullTime.toFixed(1)} ms to all 12 results, ${payloads.length} requests, peak ${peak}` });
    console.log(`Birth comparison ${width}×${height}: first ${firstTime.toFixed(0)} ms, all 12 ${fullTime.toFixed(0)} ms, chart switch ${switchTime.toFixed(0)} ms, 12 requests, peak ${peak}`);
  });
}

test('existing chart flow prefills comparison without query data', async ({ page }) => {
  await page.goto('/la-so');
  await fillBirth(page);
  await page.getByRole('combobox', { name: /^Giờ sinh/ }).selectOption('7');
  await page.getByRole('button', { name: 'Lập Lá Số' }).click();
  await expect(page.getByRole('heading', { name: 'Lá số đã sẵn sàng' })).toBeVisible();
  await page.getByRole('link', { name: 'So sánh giờ sinh', exact: true }).click();
  await expect(page.getByLabel('Năm', { exact: true })).toHaveValue('1992');
  await expect(page.getByRole('combobox', { name: /^Giới tính/ })).toHaveValue('1');
  expect(new URL(page.url()).search).toBe('');
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Lá số đã sẵn sàng' })).toBeVisible();
});

test('overnight and specific hours, keyboard tabs, and opt-in notes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/so-sanh-gio-sinh');
  await fillBirth(page);
  const hours = [];
  page.on('request', request => { if (postChart(request)) hours.push(request.postDataJSON().hour); });
  await page.getByRole('radio', { name: 'Nhớ khoảng giờ' }).check();
  await page.getByRole('button', { name: 'Lập lá số theo giờ sinh' }).click();
  await expect(page.getByText('Đã lập 3/3 lá số.')).toBeVisible();
  expect(hours).toEqual([21, 0, 1]);
  await page.getByRole('radio', { name: 'Có vài giờ nghi ngờ' }).check();
  await page.getByRole('checkbox', { name: /^Tý / }).check();
  await page.getByRole('checkbox', { name: /^Dần / }).check();
  await page.getByRole('button', { name: 'Lập lá số theo giờ sinh' }).click();
  await expect(page.getByText('Đã lập 2/2 lá số.')).toBeVisible();
  expect(hours).toEqual([21, 0, 1, 3]);
  await page.getByRole('checkbox', { name: 'Đối chiếu Giờ Tý' }).check();
  await page.getByRole('checkbox', { name: 'Đối chiếu Giờ Dần' }).check();
  const startTab = page.getByRole('tab', { name: 'Tổng quan' });
  await startTab.click();
  await startTab.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Mệnh và Thân' })).toBeFocused();
  await page.getByRole('tab', { name: 'Điểm giống và khác' }).click();
  await page.getByRole('checkbox', { name: 'Chỉ hiện điểm khác biệt' }).check();
  await expect(page.getByRole('tabpanel')).toBeVisible();
  await page.getByRole('article', { name: 'Giờ Tý' }).getByText('Ghi chú và lựa chọn').click();
  await page.getByRole('textbox', { name: 'Ghi chú riêng cho Giờ Tý' }).fill('Chỉ chia sẻ khi chọn');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('region', { name: 'Bản in đối chiếu giờ sinh' })).not.toContainText('Chỉ chia sẻ khi chọn');
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('checkbox', { name: 'Kèm ghi chú' }).check();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('region', { name: 'Bản in đối chiếu giờ sinh' })).toContainText('Chỉ chia sẻ khi chọn');
  const pdf = await page.pdf({ preferCSSPageSize: true });
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  await page.emulateMedia({ media: 'screen' });
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải JSON' }).click();
  const download = await downloadEvent;
  expect(await readFile(await download.path(), 'utf8')).toContain('Chỉ chia sẻ khi chọn');
  await page.addScriptTag({ path: require.resolve('axe-core') });
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run('.birth-hours', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
    return result.violations.map(({ id, nodes }) => ({ id, selectors: nodes.map(node => node.target) }));
  });
  expect(violations).toEqual([]);
});

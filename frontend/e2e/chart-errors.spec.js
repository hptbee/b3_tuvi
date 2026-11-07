import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { openAdvancedTools } from './ux-controls.js';

// Real server error shape plus non-JSON failures: never render backend content.
for (const failure of [
  { status: 400, body: JSON.stringify({ error: { code: 'INVALID_INPUT', message: 'PRIVATE invalid detail' } }), contentType: 'application/json', message: 'Thông tin gửi lên chưa hợp lệ' },
  { status: 429, body: JSON.stringify({ error: { code: 'RATE_LIMITED', message: 'PRIVATE rate detail' } }), contentType: 'application/json', message: 'Bạn gửi yêu cầu quá nhanh', headers: { 'Retry-After': '7' } },
  { status: 500, body: '<html>PRIVATE gateway detail</html>', contentType: 'text/html', message: 'Chưa tải được thông tin' },
]) {
  test(`chart ${failure.status} is readable and retries without exposing its response`, async ({ page }) => {
    let recovering = false;
    await page.route('**/api/charts/generate', route => recovering ? route.continue() : route.fulfill({
      status: failure.status, body: failure.body, contentType: failure.contentType, headers: failure.headers,
    }));
    await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
    const alert = page.getByRole('alert');
    await expect(alert).toContainText(failure.message);
    await expect(alert).not.toContainText('PRIVATE');
    await expect(alert).not.toContainText('[object Object]');
    await expect(page.locator('.palace-box')).toHaveCount(0);
    recovering = true;
    await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
    await expect(page.locator('.palace-box')).toHaveCount(12);
    await expect(alert).toHaveCount(0);
  });
}

for (const target of [
  { endpoint: 'interpretations/analyze', panel: 'section[aria-labelledby="evidence-heading"]', retry: 'Tải lại cấu trúc cung' },
  { endpoint: 'combinations/match', panel: '.cach-cuc-panel', retry: 'Thử lại cách cục' },
]) {
  for (const failure of [
    { status: 400, message: 'Thông tin gửi lên chưa hợp lệ', body: JSON.stringify({ error: { code: 'INVALID_INPUT', message: 'PRIVATE invalid details' } }), contentType: 'application/json' },
    { status: 429, message: 'Bạn gửi yêu cầu quá nhanh', body: JSON.stringify({ error: { code: 'RATE_LIMITED', message: 'PRIVATE rate details' } }), contentType: 'application/json' },
    { status: 500, message: 'Chưa tải được thông tin', body: '<html>PRIVATE gateway details</html>', contentType: 'text/html' },
  ]) {
    test(`${target.endpoint} ${failure.status} preserves chart and recovers safely`, async ({ page }) => {
      let recovering = false;
      await page.route(`**/api/${target.endpoint}`, route => recovering ? route.continue() : route.fulfill({
        status: failure.status, contentType: failure.contentType, body: failure.body,
      }));
      await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
      await openAdvancedTools(page);
      const panel = page.locator(target.panel);
      await expect(panel.getByRole('alert')).toContainText(failure.message);
      await expect(panel).not.toContainText('PRIVATE');
      await expect(panel).not.toContainText('[object Object]');
      await expect(page.locator('.palace-box')).toHaveCount(12);
      recovering = true;
      await panel.getByRole('button', { name: target.retry, exact: true }).click();
      await expect(panel.getByRole('alert')).toHaveCount(0);
      await expect(page.locator('.palace-box')).toHaveCount(12);
    });
  }
}

const chartUrl = '/la-so?day=15&month=6&year=1990&hour=8&gender=1';

test('a date-only shared link requires confirmation of missing birth details', async ({ page }) => {
  const requests = [];
  page.on('request', request => { if (request.url().endsWith('/api/charts/generate')) requests.push(request.postDataJSON()); });
  await page.goto('/la-so?day=15&month=6&year=1990');
  await expect(page.getByRole('alert')).toContainText(/giờ sinh|giới tính/);
  await expect(page.locator('.palace-box')).toHaveCount(0);
  expect(requests).toEqual([]);
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('23');
  await page.getByRole('combobox', { name: 'Giới tính', exact: true }).selectOption('-1');
  await page.getByRole('button', { name: 'Lập Lá Số', exact: true }).click();
  await expect(page.locator('.palace-box')).toHaveCount(12);
  expect(requests.at(-1)).toEqual({ name: '', day: 15, month: 6, year: 1990, hour: 23, gender: -1 });
});

test('an explicit lunar link is not silently interpreted as a Gregorian date', async ({ page }) => {
  const requests = [];
  page.on('request', request => { if (request.url().endsWith('/api/charts/generate')) requests.push(request.postDataJSON()); });
  await page.goto(`${chartUrl}&calendar=lunar&isLeapMonth=true`);
  await expect(page.getByRole('alert')).toContainText(/âm lịch|chưa hỗ trợ/);
  expect(requests).toEqual([]);
  await expect(page.locator('.palace-box')).toHaveCount(0);
  // A user must explicitly confirm a Gregorian date; the UI performs no conversion.
  await page.getByPlaceholder('Ngày dương').fill('16');
  const generated = page.waitForResponse(response => response.url().endsWith('/api/charts/generate') && response.request().method() === 'POST');
  await page.getByRole('button', { name: 'Lập Lá Số', exact: true }).click();
  expect((await generated).ok()).toBe(true);
  await expect(page.locator('.palace-box')).toHaveCount(12);
  expect(requests.at(-1)).toEqual({ name: '', day: 16, month: 6, year: 1990, hour: 8, gender: 1 });
  expect(new URL(page.url()).searchParams.has('calendar')).toBe(false);
  expect(new URL(page.url()).searchParams.has('isLeapMonth')).toBe(false);
});

test('calendar date parts and late birth hour survive browser timezone and a failed request', async ({ browser, baseURL }) => {
  for (const timezoneId of ['Pacific/Honolulu', 'Pacific/Kiritimati']) {
    const context = await browser.newContext({ baseURL, timezoneId });
    try {
      const page = await context.newPage();
      const requests = [];
      let recover = false;
      await page.route('**/api/charts/generate', route => {
        requests.push(route.request().postDataJSON());
        return recover ? route.continue() : route.fulfill({ status: 503, contentType: 'text/html', body: '<html>PRIVATE failure</html>' });
      });
      await page.goto('/la-so');
      await page.getByPlaceholder('Ngày dương').fill('29');
      await page.getByPlaceholder('Tháng dương').fill('2');
      await page.getByPlaceholder('Năm dương').fill('2000');
      await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('23');
      await page.getByRole('combobox', { name: 'Giới tính', exact: true }).selectOption('-1');
      await page.getByRole('button', { name: 'Lập Lá Số', exact: true }).click();
      await expect(page.getByRole('alert')).toContainText('Chưa tải được thông tin');
      await expect(page.getByPlaceholder('Ngày dương')).toHaveValue('29');
      await expect(page.getByRole('combobox', { name: 'Giờ sinh', exact: true })).toHaveValue('23');
      await expect(page.locator('body')).not.toContainText('PRIVATE');
      recover = true;
      await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
      await expect(page.locator('.palace-box')).toHaveCount(12);
      for (const request of requests) expect(request).toEqual({ name: '', day: 29, month: 2, year: 2000, hour: 23, gender: -1 });
      await expect(page.locator('.center-info')).toContainText('29/2/2000');
    } finally { await context.close(); }
  }
});

test('invalid calendar date is explained and the corrected form succeeds', async ({ page }) => {
  await page.goto('/la-so?day=31&month=2&year=1990&hour=8&gender=1');
  await expect(page.getByRole('alert')).toContainText('Ngày sinh không tồn tại trong tháng đã chọn');
  await expect(page.locator('.palace-box')).toHaveCount(0);
  await page.getByPlaceholder('Ngày dương').fill('15');
  await page.getByRole('button', { name: 'Lập Lá Số' }).click();
  await expect(page.locator('.palace-box')).toHaveCount(12);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('a failed chart request can be retried without changing birth details', async ({ page }) => {
  let recovering = false;
  const retries = [];
  await page.route('**/api/charts/generate', async route => {
    if (!recovering) {
      await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Máy chủ tạm thời chưa sẵn sàng' }) });
    } else {
      retries.push(route.request().postDataJSON());
      await route.continue();
    }
  });
  await page.goto(chartUrl);
  await expect(page.getByRole('alert')).toContainText('Chưa tải được thông tin');
  await expect(page.locator('body')).not.toContainText('Máy chủ tạm thời chưa sẵn sàng');
  recovering = true;
  await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
  await expect(page.locator('.center-info')).toContainText('8:00 · Thìn');
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(retries).toEqual([{ name: '', day: 15, month: 6, year: 1990, hour: 8, gender: 1 }]);
});

test('a combination API failure does not appear as an empty match result', async ({ page }) => {
  await page.route('**/api/combinations/match', route => route.fulfill({
    status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Lỗi đối chiếu cách cục' })
  }));
  await page.goto(chartUrl);
  await openAdvancedTools(page);
  await expect(page.getByRole('alert')).toContainText('Chưa tải được thông tin. Vui lòng thử lại.');
  await expect(page.locator('.palace-box')).toHaveCount(12);
  await expect(page.locator('.cach-cuc-loading')).toHaveCount(0);
  await expect(page.locator('.cach-cuc-empty')).not.toContainText('Không tìm thấy');
});

test('download exports the displayed chart as valid JSON', async ({ page }) => {
  const responsePromise = page.waitForResponse(async response => {
    if (!response.url().endsWith('/api/charts/generate') || response.status() !== 200) return false;
    try {
      if (await response.finished()) return false;
      await response.json();
      return true;
    } catch {
      // StrictMode may cancel a response after its headers arrive.
      return false;
    }
  });
  await page.goto(chartUrl);
  const expectedChart = await (await responsePromise).json();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải JSON' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('la-so.json');
  const file = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(file.lunarInfo).toEqual(expectedChart.lunarInfo);
  expect(file.boxes).toEqual(expectedChart.tuviInfo.boxes);
  expect(file.menh).toEqual(expectedChart.tuviInfo.menh);
  expect(file.approvedInterpretation).toBe(false);
  expect(file.prose).toBeNull();
});

import { openViewOptions, openAdvancedTools } from './ux-controls.js';
import { test, expect } from '@playwright/test';

test('generates a chart, evidence, and export controls', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Ngày dương').fill('15');
  await page.getByPlaceholder('Tháng dương').fill('6');
  await page.getByPlaceholder('Năm dương').fill('1990');
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('8');
  await page.getByRole('combobox', { name: 'Giới tính', exact: true }).selectOption('1');
  await page.getByRole('button', { name: 'Lập Lá Số' }).click();
  await expect(page.getByRole('heading', { name: 'Lá số Tử Vi' })).toBeVisible();
  await expect(page.locator('.palace-box').filter({ hasText: 'MỆNH' })).toBeVisible();
  await page.locator('.palace-box').filter({ hasText: 'MỆNH' }).locator('.cung-name-group').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText('Luận giải tổng hợp cho cung này chưa được phát hành.')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.chart-more-tools')).not.toHaveAttribute('open');
  await page.locator('.chart-more-tools > summary').click();
  await expect(page.getByRole('heading', { name: /Cách cục/ })).toBeVisible();
  await expect(page.getByText('Luận giải:')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'In lá số' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tải JSON' })).toBeVisible();
});

test('keeps the newer hour when the first analysis is slow', async ({ page }) => {
  await page.route('**/api/interpretations/analyze', async (route) => {
    const body = route.request().postDataJSON();
    if (body.hour === 8) await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
  const firstAnalysis = page.waitForRequest(request => request.url().endsWith('/api/interpretations/analyze') && request.postDataJSON().hour === 8);
  await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
  await firstAnalysis;
  await page.getByText('Chỉnh sửa thông tin', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('10');
  await page.getByRole('button', { name: 'Lập Lá Số' }).click();
  await expect(page).toHaveURL(/hour=10/);
  await openAdvancedTools(page);
  await expect(page.getByRole('heading', { name: 'Vị trí sao theo chi năm xem' })).toBeVisible();
  await expect(page.locator('.center-info')).toContainText('10:00 · Tị');
});

test('shows a safe message when analysis fails', async ({ page }) => {
  await page.route('**/api/interpretations/analyze', (route) => route.fulfill({
    status: 500,
    contentType: 'application/json',
    body: JSON.stringify({ error: 'PRIVATE-SERVER-ERROR' })
  }));
  await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
  await openAdvancedTools(page);
  // The UI shows its own message and never echoes server error text.
  await expect(page.getByRole('alert')).toContainText('Chưa tải được thông tin');
  await expect(page.locator('body')).not.toContainText('PRIVATE-SERVER-ERROR');
  await expect(page.getByRole('heading', { name: 'Lá số Tử Vi' })).toBeVisible();
});

test('keyboard reaches and activates the print control', async ({ page }) => {
  await page.addInitScript(() => {
    window.printCalls = 0;
    window.print = () => { window.printCalls += 1; };
  });
  await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
  const print = page.getByRole('button', { name: 'In lá số' });
  await expect(print).toBeVisible();
  const flowNavigation = page.getByRole('navigation', { name: 'Điều hướng lá số' });
  await flowNavigation.getByRole('link', { name: 'Thông tin sinh', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(flowNavigation.getByRole('link', { name: 'Kết quả lá số', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(flowNavigation.getByRole('link', { name: 'So sánh giờ sinh', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(flowNavigation.getByRole('link', { name: '11 tầng đọc', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.birth-edit > summary')).toBeFocused();
  await expect(page.locator('.birth-edit')).not.toHaveAttribute('open', '');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Bỏ qua lá số' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'In hoặc tải lá số' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(print).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.printCalls)).toBe(1);
});

test('editing the form keeps the chart tied to the submitted birth time', async ({ page }) => {
  await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
  await expect(page.locator('.center-info')).toContainText('8:00 · Thìn');
  await page.getByText('Chỉnh sửa thông tin', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('10');
  await expect(page.locator('.center-info')).toContainText('8:00 · Thìn');
  await page.getByRole('button', { name: 'Lập Lá Số' }).click();
  await expect(page.locator('.center-info')).toContainText('10:00 · Tị');
});

test('a slow chart cannot replace the latest chart after navigation', async ({ page }) => {
  let releaseOld;
  let markOldReady;
  let markOldSettled;
  const oldGate = new Promise(resolve => { releaseOld = resolve; });
  const oldReady = new Promise(resolve => { markOldReady = resolve; });
  const oldSettled = new Promise(resolve => { markOldSettled = resolve; });
  await page.route('**/api/charts/generate', async route => {
    if (route.request().postDataJSON().hour !== 8) return route.continue();
    let response;
    try {
      response = await route.fetch();
      if (!response.ok()) throw new Error(`Old chart request failed: HTTP ${response.status()}`);
      markOldReady({ response });
    } catch (error) {
      markOldReady({ error });
      markOldSettled('fetch-failed');
      return;
    }
    await oldGate;
    try {
      await route.fulfill({ response });
      markOldSettled({ state: 'delivered' });
    } catch (error) {
      // Only treat a failed request as navigation cancellation; surface other errors.
      const failure = route.request().failure();
      markOldSettled(failure ? { state: 'aborted', failure: failure.errorText } : { error });
    }
  });
  try {
    await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
    const old = await oldReady;
    if (old.error) throw old.error;
    await page.getByRole('link', { name: '← Về trang bắt đầu' }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.getByPlaceholder('Ngày dương').fill('15');
    await page.getByPlaceholder('Tháng dương').fill('6');
    await page.getByPlaceholder('Năm dương').fill('1990');
    await page.getByRole('combobox', { name: 'Giới tính', exact: true }).selectOption('1');
    const hour = page.getByRole('combobox', { name: 'Giờ sinh', exact: true });
    await expect(hour).toHaveValue('');
    await hour.selectOption('10');
    await expect(hour).toHaveValue('10');
    await page.getByRole('button', { name: 'Lập Lá Số' }).click();
    await expect(page.locator('.center-info')).toContainText('10:00 · Tị');
    releaseOld();
    const outcome = await oldSettled;
    if (outcome.error) throw outcome.error;
    expect(['delivered', 'aborted']).toContain(outcome.state);
    await expect(page.locator('.center-info')).toContainText('10:00 · Tị');
  } finally {
    releaseOld();
  }
});

test('mobile navigation separates the disciplines without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Lập lá số của bạn' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('navigation', { name: 'Chọn lĩnh vực' }).getByRole('link', { name: /Thần Số Học/ }).click();
  await expect(page).toHaveURL(/than-so-hoc/);
  await expect(page.getByRole('heading', { name: 'Tính chỉ số của bạn', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
  await openViewOptions(page);
  await expect(page.getByRole('button', { name: 'Đọc từng cung', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.palace-box.is-focused')).toBeVisible();
  // Single-palace reading keeps the chart summary, placed below the focused palace.
  expect(await page.evaluate(() => document.querySelector('.center-info').getBoundingClientRect().top >= document.querySelector('.palace-box.is-focused').getBoundingClientRect().bottom)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await openViewOptions(page);
  await page.getByRole('button', { name: 'Toàn bộ 12 cung', exact: true }).click();
  await expect(page.locator('.center-info')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('chart precedes actions and readings and the keyboard skip reaches the actions', async ({ page }) => {
  const loadedReadings = page.waitForResponse(response => response.url().endsWith('/api/released-interpretations/v3/chart'));
  await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
  await loadedReadings;
  const readings = page.getByRole('region', { name: 'Diễn giải theo cung', exact: true });
  await expect(readings.getByText('Đang tải diễn giải đã phát hành…')).toHaveCount(0);
  const chart = page.locator('.chart-scroll');
  expect(await chart.evaluate((node, panel) => Boolean(node.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING), await readings.elementHandle())).toBe(true);
  const actions = page.locator('.chart-actions');
  expect(await chart.evaluate((node, panel) => Boolean(node.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING), await actions.elementHandle())).toBe(true);
  expect(await actions.evaluate((node, panel) => Boolean(node.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING), await readings.elementHandle())).toBe(true);
  const skip = page.getByRole('link', { name: 'Bỏ qua lá số' });
  await skip.focus();
  expect(await skip.evaluate(link => link.getBoundingClientRect().width)).toBeGreaterThan(40);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'In hoặc tải lá số' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'In lá số' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Tải JSON' })).toBeFocused();
});

test('chart readings have breathing room and visible keyboard focus on mobile and desktop', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
    const panel = page.getByRole('region', { name: 'Diễn giải theo cung', exact: true });
    await expect(panel).toBeVisible();
    for (const button of await page.locator('.chart-actions button').all()) {
      const geometry = await button.evaluate(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return { height: node.getBoundingClientRect().height, lines: range.getClientRects().length };
      });
      expect(geometry.height).toBeGreaterThanOrEqual(44);
      expect(geometry.lines).toBe(1);
    }
    const heading = panel.getByRole('heading', { name: 'Diễn giải theo cung', exact: true });
    const layout = await panel.evaluate(node => {
      const panelBox = node.getBoundingClientRect();
      const headingBox = node.querySelector('h2').getBoundingClientRect();
      return { left: headingBox.left - panelBox.left, top: headingBox.top - panelBox.top,
        right: panelBox.right - headingBox.right, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth };
    });
    expect(layout.left).toBeGreaterThanOrEqual(16);
    expect(layout.top).toBeGreaterThanOrEqual(16);
    expect(layout.right).toBeGreaterThanOrEqual(16);
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
    await heading.focus();
    await expect(heading).toBeFocused();
    const outline = await heading.evaluate(node => {
      const style = getComputedStyle(node);
      return { width: parseFloat(style.outlineWidth), style: style.outlineStyle, offset: parseFloat(style.outlineOffset) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThanOrEqual(2);
    expect(layout.left).toBeGreaterThan(outline.width + outline.offset);
    expect(layout.top).toBeGreaterThan(outline.width + outline.offset);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('keeps a pending birth draft and focus through chart success or failure', async ({ page }) => {
  for (const outcome of ['success', 'error']) {
    let resolveRequest;
    const gate = new Promise(resolve => { resolveRequest = resolve; });
    await page.route('**/api/charts/generate', async route => {
      await gate;
      if (outcome === 'error') await route.fulfill({ status: 503, contentType: 'application/json', body: '{}' });
      else await route.continue();
    });
    await page.goto('/la-so?name=An&day=15&month=6&year=1990&hour=8&gender=1');
    const details = page.locator('#birth-details > details');
    await expect(details).not.toHaveAttribute('open');
    await page.getByText('Chỉnh sửa thông tin', { exact: true }).click();
    const name = page.getByRole('textbox', { name: /Họ và tên/ });
    await name.fill('An Bình');
    await name.focus();
    resolveRequest();
    if (outcome === 'success') await expect(page.locator('.center-info')).toBeVisible();
    else await expect(page.locator('.error-message')).toBeVisible();
    await expect(details).toHaveAttribute('open');
    await expect(name).toHaveValue('An Bình');
    await expect(name).toBeFocused();
    if (outcome === 'success') await expect(page.locator('.center-info')).not.toContainText('An Bình');
    await page.unroute('**/api/charts/generate');
  }
});

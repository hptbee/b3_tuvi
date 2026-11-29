import { openStarFilters, openViewOptions } from './ux-controls.js';
import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

// Browser-only risks: portal geometry, native focus/Back, text zoom, and print.
// Synthetic released prose below is route-local test data, never a release grant.
const chartUrl = '/la-so?day=15&month=6&year=1990&hour=8&gender=1';
const require = createRequire(import.meta.url);
const artifacts = path.resolve('..', '.b3', 'autodev', 'tuvi-complete-ux-redesign');
test.beforeAll(async () => { await mkdir(artifacts, { recursive: true }); });

async function search(page) {
  await page.locator('.chart-star-explorer > summary').click();
  await page.getByRole('searchbox', { name: 'Tìm tên sao' }).fill('tu vi');
  return page.getByRole('button', { name: /^Xem sao Tử Vi tại cung/ }).first();
}
test('real public directory releases 14 major stars and opens the same context-first inspector at six viewport widths', async ({ page, request }, testInfo) => {
  const { apiBaseURL } = testInfo.config.metadata;
  const index = await request.get(`${apiBaseURL}/api/stars/`);
  expect(index.status()).toBe(200);
  const body = await index.json();
  const entries = Array.isArray(body) ? body : body.stars;
  expect(entries).toHaveLength(14);
  // Committed release state (b3-release-policy/3): 14 general major star entries are public, with unverified-source disclosure.
  for (const entry of entries) {
    const response = await request.get(`${apiBaseURL}/api/stars/${entry.starId}`);
    const record = await response.json();
    expect(record.publication.state).toBe('released');
    expect(record.content == null).toBe(false);
    if (entry.starId === 'tu_vi') expect(record.provenance.sourceAuthentication).toBe('unverified');
  }
  const forbidden = [];
  page.on('request', req => { if (/\/api\/(?:meanings|star-knowledge)/.test(req.url())) forbidden.push(req.url()); });
  for (const width of [360, 390, 430, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartUrl);
    await expect(page.locator('.palace-box:visible').first()).toBeVisible();
    await page.locator('.chart-scroll').screenshot({ path: path.join(artifacts, 'chart-' + width + '.png') });
    const source = await search(page);
    await openStarFilters(page);
    await page.getByRole('button', { name: 'Danh mục chính tinh', exact: true }).click();
    expect((await page.getByRole('combobox', { name: 'Nhóm sao' }).boundingBox()).height).toBeGreaterThanOrEqual(44);
    await expect(page.locator('.star-explorer-directory-note')).toContainText('14 / 14 chính tinh');
    await source.focus(); await page.keyboard.press('Enter');
    const panel = page.getByRole('dialog', { name: 'Tử Vi', exact: true });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('heading', { name: 'Tử Vi', exact: true })).toBeFocused();
    // Context first: no released contextual reading evaluates for this chart, so a neutral message; general knowledge only on request.
    await expect(panel).toContainText(/Chưa (?:có diễn giải theo sách cổ|đủ dữ liệu chắc chắn để đánh giá diễn giải) cho sao này tại cung này\./);
    await expect(panel.locator('.star-meaning-prose')).toHaveCount(0);
    const response = page.waitForResponse(res => /\/api\/stars\/tu_vi$/.test(res.url()));
    await panel.getByRole('button', { name: /Kiến thức chung về sao/ }).click();
    expect((await response).status()).toBe(200);
    await expect(panel.locator('.star-meaning-prose')).toBeVisible();
    await expect(panel).toContainText('bản chép nguồn chưa được đối chiếu với bản khắc gốc');
    await expect(panel.getByRole('heading', { name: 'Sao trong cung' })).toHaveCount(0);
    expect(await panel.getAttribute('aria-modal')).not.toBe('true');
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
    const bounds = await panel.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
    if (width < 768) expect(bounds.height).toBeLessThanOrEqual(900 * .59);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    expect(await panel.evaluate(async node => (await window.axe.run(node)).violations)).toEqual([]);
    await page.screenshot({ path: path.join(artifacts, 'quick-view-' + width + '.png') });
    await page.keyboard.press('Escape');
    await expect(panel.locator('.star-meaning-prose')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0); await expect(source).toBeFocused();
    await expect(page.locator('.palace-box.is-selected')).toHaveCount(1);
  }
  expect(forbidden).toEqual([]);
});

test('palace overview is distinct, relationships optional and star selection replaces the panel', async ({ page }) => {
  await page.goto(chartUrl);
  const origin = page.locator('.cung-name-group:visible').first();
  await origin.click();
  const panel = page.getByRole('dialog');
  await expect(panel.getByRole('heading', { name: 'Sao trong cung' })).toBeVisible();
  await expect(panel.locator('.palace-relationships')).not.toHaveAttribute('open');
  await panel.locator('.palace-relationships > summary').click();
  await expect(panel.getByRole('heading', { name: 'Quan hệ cung' })).toBeVisible();
  await page.screenshot({ path: path.join(artifacts, 'palace-overview.png') });
  await panel.locator('.detail-star-name').first().click();
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await expect(panel.locator('.star-quick-view')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(page.locator('.palace-box.is-selected [data-star-key][aria-pressed="true"]')).toBeFocused();
});

test('Back closes one inspector session and next Back returns to the previous route', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Lập lá số/ }).first().click();
  await page.goto(chartUrl);
  const original = page.url();
  const source = await search(page);
  await source.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(page.url()).toBe(original);
  await expect(source).toBeFocused();
  await page.goBack();
  expect(page.url()).not.toBe(original);
});

test('continuous reading shares the inspector, enlarged text stays usable and the inspector never prints', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(chartUrl);
  await openViewOptions(page);
  await page.getByRole('button', { name: 'Đọc liên tục', exact: true }).click();
  const reading = page.getByRole('region', { name: 'Đọc cấu trúc lá số', exact: true });
  await expect(reading.getByRole('heading').first()).toBeFocused();
  await reading.locator('.detail-star-name').first().click();
  const panel = page.getByRole('dialog');
  await expect(panel).toBeVisible();
  await expect(page.locator('.tuvi-chart')).toHaveCount(1);
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  expect((await panel.boundingBox()).width).toBeLessThanOrEqual(390);
  await expect(panel.getByRole('button', { name: 'Đóng thông tin' })).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'reduce', media: 'print' });
  await expect(panel).toBeHidden();
  await expect(page.locator('.chart-print-summary')).toBeVisible();
  await page.screenshot({ path: path.join(artifacts, 'print.png'), fullPage: true });
  await page.emulateMedia({ media: 'screen' });
  await panel.getByRole('button', { name: 'Về lá số' }).click();
  await expect(reading.locator('.detail-star-name[aria-pressed="true"]')).toBeFocused();
});

test('synthetic released general knowledge opens on request with complete clauses and Escape collapses before dismissing', async ({ page }) => {
  const paragraphs = ['SYNTHETIC: Một đoạn thử nghiệm ngắn, có điều kiện cuối câu.', 'SYNTHETIC: Điều kiện và giới hạn phải còn nguyên.'];
  await page.route('**/api/stars/tu_vi', route => route.fulfill({ json: {
    schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general',
    publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, content: { paragraphs }
  } }));
  await page.goto(chartUrl);
  await (await search(page)).click();
  const panel = page.getByRole('dialog');
  // General knowledge is an optional reference: hidden until requested.
  await expect(panel.getByText(paragraphs[0], { exact: true })).toHaveCount(0);
  await panel.getByRole('button', { name: /Kiến thức chung về sao/ }).click();
  for (const paragraph of paragraphs) await expect(panel.getByText(paragraph, { exact: true })).toBeVisible();
  await page.screenshot({ path: path.join(artifacts, 'synthetic-released-detail.png') });
  await page.keyboard.press('Escape');
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('button', { name: /Kiến thức chung về sao/ })).toBeFocused();
  await expect(panel.getByText(paragraphs[0], { exact: true })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
});

test('temporary error retries through the same public client', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/stars/tu_vi', async route => {
    calls++;
    await route.fulfill(calls === 1 ? { status: 503, json: { error: 'synthetic' } } : {
      json: { schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general',
        publication: { state: 'withheld', audience: 'public' } }
    });
  });
  await page.goto(chartUrl);
  await (await search(page)).click();
  const panel = page.getByRole('dialog');
  await panel.getByRole('button', { name: /Kiến thức chung về sao/ }).click();
  await expect(panel.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await page.screenshot({ path: path.join(artifacts, 'temporary-error.png') });
  await panel.getByRole('button', { name: 'Thử lại' }).click();
  await expect(panel).toContainText('Nội dung ý nghĩa sao này đang được hoàn thiện.');
  expect(calls).toBe(2);
});

test('birth form places required inputs before optional name on mobile and desktop', async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/la-so');
    const form = page.locator('.tuvi-birth-form');
    await expect(form).toBeVisible();
    expect(await form.locator('input').first().getAttribute('placeholder')).toBe('Ngày dương');
    await form.screenshot({ path: path.join(artifacts, 'birth-' + width + '.png') });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('direct chart selection retains chart context while a stale request is cancelled', async ({ page }) => {
  let finish;
  const gate = new Promise(resolve => { finish = resolve; });
  await page.route('**/api/stars/thien_phu', route => route.fulfill({
    json: { schema: 'b3.public-star-knowledge/1', starId: 'thien_phu', displayName: 'Thiên Phủ', scope: 'general',
      publication: { state: 'withheld', audience: 'public' } }
  }));
  await page.route('**/api/stars/tu_vi', async route => {
    await gate;
    await route.fulfill({ json: { schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general',
      publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, content: { paragraphs: ['SYNTHETIC_STALE_PROSE'] } } }).catch(() => {});
  });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(chartUrl);
  await (await search(page)).click();
  const panel = page.getByRole('dialog');
  await panel.getByRole('button', { name: /Kiến thức chung về sao/ }).click();
  await expect(panel).toContainText('Đang tải ý nghĩa sao…');
  await page.screenshot({ path: path.join(artifacts, 'loading.png') });
  await panel.getByRole('button', { name: 'Đóng thông tin' }).click();
  await page.locator('.chart-star-explorer > summary').click();
  const star = page.locator('.palace-box.is-focused .major-star').first();
  await star.scrollIntoViewIfNeeded();
  await star.click();
  await expect(panel).toBeVisible();
  await expect.poll(async () => {
    const starBounds = await star.boundingBox();
    const sheetBounds = await panel.boundingBox();
    return starBounds.y >= 0 && starBounds.y + starBounds.height <= sheetBounds.y;
  }).toBe(true);
  await page.screenshot({ path: path.join(artifacts, 'direct-chart-mobile.png') });
  await page.getByRole('combobox', { name: 'Cung đang xem', exact: true }).selectOption('1');
  // The nonmodal inspector remains independently selected; choose another star
  // through the common finder to replace it and reject the old response.
  await panel.getByRole('button', { name: 'Đóng thông tin' }).click();
  await page.locator('.chart-star-explorer > summary').click();
  await page.getByRole('searchbox', { name: 'Tìm tên sao' }).fill('thien phu');
  await page.getByRole('button', { name: /^Xem sao Thiên Phủ tại cung/ }).first().click();
  await expect(panel).toHaveAccessibleName('Thiên Phủ');
  await panel.getByRole('button', { name: /Kiến thức chung về sao/ }).click();
  finish();
  await expect(panel).toContainText('Nội dung ý nghĩa sao này đang được hoàn thiện.');
  await expect(page.locator('body')).not.toContainText('SYNTHETIC_STALE_PROSE');
});

test('rapid close and reopen leaves one Back step, and app navigation remains usable', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Lập lá số/ }).first().click();
  await page.goto(chartUrl);
  const source = await search(page);
  await source.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.evaluate(() => {
    document.querySelector('.chart-inspector-header button').click();
    // Next event turn, before the asynchronous history traversal is guaranteed.
    setTimeout(() => document.querySelector('[data-star-result]').click(), 0);
  });
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(history.state?.b3Inspector))).toBe(true);
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => history.state?.b3Inspector)).toBeUndefined();
  await source.click();
  await page.getByRole('link', { name: '← Về trang bắt đầu' }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await expect(page.locator('.palace-box')).toHaveCount(12);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => history.state?.b3Inspector)).toBeUndefined();
  await page.goBack();
  expect(await page.evaluate(() => history.state?.b3Inspector)).toBeUndefined();
});

import { openAdvancedTools } from './ux-controls.js';
import { test, expect } from '@playwright/test';

const chartUrl = '/la-so?day=15&month=6&year=1990&hour=8&gender=1';
// Synthetic presentation data: these tests do not certify a domain formation.
// Backend prose fields are withheld English placeholders and must never be rendered.
const combination = { _id: 'same-id', name: 'Cách minh họa', type: 'cat_cach', catalogId: 'cach_minh_hoa',
  description: 'Formation identity; catalog interpretation is withheld.',
  formula_text: 'Structural conditions are evaluated under the selected source profile.',
  summary: 'Interpretation withheld. This result describes a structural match only.',
  disclaimer: 'A structural match is not a prediction about a person or their life.', tags: ['tham khảo'],
  verification_status: 'provisional', sourceProfile: 'modern-108s', formulaVersion: 's9-v1',
  gradeStatus: 'not_applicable', certainty: 'unverified', placements: [{ star: 'Thiên Khôi', starId: 'thien_khoi', palaces: [2] }] };
const matched = (name = combination.name) => ({ count: 1, combinations: [{ ...combination, name }] });
const reply = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

test('selected-star formations and anchor navigation keep filters and highlights independent on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 844 });
  let anchorPalace;
  await page.route('**/api/combinations/match', route => {
    const boxes = route.request().postDataJSON().boxes;
    const find = name => Number(Object.entries(boxes).find(([, box]) => [...box.majorStars, ...box.goodStars, ...box.badStars].includes(name))?.[0]);
    const khoi = find('Thiên Khôi');
    const viet = find('Thiên Việt');
    anchorPalace = khoi === 1 ? 2 : 1;
    return reply(route, { combinations: [
      { ...combination, placements: [{ star: 'Thiên Khôi', starId: 'thien_khoi', palaces: [khoi] }], evidence: { palaceId: anchorPalace } },
      { ...combination, catalogId: 'another', name: 'Cách sao khác', placements: [{ star: 'Thiên Việt', starId: 'thien_viet', palaces: [viet] }] },
    ] });
  });
  await page.goto(chartUrl);
  await openAdvancedTools(page);
  await page.locator('.chart-star-explorer > summary').click();
  const search = page.getByRole('searchbox', { name: 'Tìm tên sao', exact: true });
  await search.fill('thien khoi');
  await page.getByRole('button', { name: /^Xem sao Thiên Khôi tại cung/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Liên hệ trên lá số', { exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Đánh dấu cách cục Cách minh họa', exact: true })).toBeVisible();
  await expect(dialog).not.toContainText('Cách sao khác');
  await dialog.getByRole('button', { name: 'Đánh dấu cách cục Cách minh họa', exact: true }).click();
  await page.keyboard.press('Escape');
  const panel = page.locator('.cach-cuc-panel');
  const context = panel.getByRole('button', { name: 'Chỉ hiện cách cục liên quan', exact: true });
  await context.click();
  await expect(panel.locator('.cach-cuc-card')).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Lọc theo nhóm', exact: true }).selectOption('hung_bai_cach');
  await expect(panel.locator('.cach-cuc-card')).toHaveCount(0);
  await panel.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click();
  await expect(context).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.locator('.cach-cuc-card')).toHaveCount(1);
  const anchor = panel.getByRole('button', { name: /^Đến cung đối chiếu:/ });
  await anchor.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('.palace-box.is-selected')).toHaveAttribute('data-position', String(anchorPalace));
  await expect(page.locator('.palace-box.is-selected')).toHaveClass(/is-focused/);
  await page.keyboard.press('Escape');
  await expect(anchor).toBeFocused();
  await panel.getByRole('button', { name: 'Bỏ đánh dấu cách cục', exact: true }).click();
  await expect(page.locator('.palace-box.is-formation')).toHaveCount(0);
  await expect(page.locator('.palace-box.is-selected')).toHaveCount(1);
  await expect(search).toHaveValue('thien khoi');
});

test('formation filters combine and clear without leaving hidden highlights at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.route('**/api/combinations/match', route => reply(route, { count: 2, combinations: [combination,
    { ...combination, _id: 'other-id', catalogId: 'other', name: 'Cách phụ', type: 'dac_biet_cach', placements: [{ star: 'Thiên Việt', starId: 'thien_viet', palaces: [4] }] },
  ] }));
  await page.goto(chartUrl);
  await openAdvancedTools(page);
  const panel = page.locator('.cach-cuc-panel');
  await panel.getByRole('button', { name: 'Cách minh họa', exact: true }).click();
  await panel.getByRole('button', { name: 'Xem trên lá số: Cách minh họa', exact: true }).click();
  await expect(page.locator('.palace-box.is-formation')).toHaveCount(1);
  await expect(panel.locator('.cach-cuc-highlight-status')).toContainText('Cách minh họa');
  await page.getByRole('combobox', { name: 'Lọc theo nhóm', exact: true }).selectOption('dac_biet_cach');
  await expect(panel.getByRole('button', { name: 'Cách minh họa', exact: true })).toHaveCount(0);
  await expect(panel.getByRole('button', { name: 'Cách phụ', exact: true })).toBeVisible();
  // A hidden card's highlight stays explicit and can always be cleared.
  await panel.getByRole('button', { name: 'Bỏ đánh dấu cách cục', exact: true }).click();
  await expect(page.locator('.palace-box.is-formation')).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Lọc theo cung', exact: true }).selectOption('2');
  await expect(panel.locator('.cach-cuc-card')).toHaveCount(0);
  await panel.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(panel.locator('.cach-cuc-card')).toHaveCount(2);
  await expect(page.getByRole('combobox', { name: 'Lọc theo cung', exact: true })).toHaveValue('');
  await expect(page.getByRole('combobox', { name: 'Lọc theo nhóm', exact: true })).toHaveValue('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('keyboard opens and closes technical details at 320px with a valid disclosure relationship', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.route('**/api/combinations/match', route => reply(route, matched()));
  await page.goto(chartUrl);
  await openAdvancedTools(page);
  const toggle = page.getByRole('button', { name: 'Cách minh họa', exact: true });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const id = await toggle.getAttribute('aria-controls');
  const detail = page.locator('.cach-cuc-panel .card-detail');
  await expect(detail).toHaveAttribute('id', id);
  expect(await page.evaluate(controlled => Boolean(document.getElementById(controlled)), id)).toBe(true);
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(detail).toBeVisible();
  await expect(detail).toContainText('Hồ sơ nguồn: Hồ sơ hiện đại 108 sao · phiên bản công thức s9-v1');
  await expect(detail).toContainText('Mã hồ sơ: modern-108s');
  const panel = page.locator('.cach-cuc-panel');
  for (const prose of [combination.description, combination.formula_text, combination.summary, combination.disclaimer]) await expect(panel).not.toContainText(prose);
  await expect(panel.getByText('Chưa xác thực — không phải kết luận về cuộc đời')).toBeVisible();
  await expect(panel.getByText('Lời luận cho cách cục này chưa được phát hành.')).toBeVisible();
  const focusedOutline = await toggle.evaluate(element => getComputedStyle(element).outlineStyle);
  expect(focusedOutline).not.toBe('none');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(detail).toBeHidden();
  await expect(toggle).toBeFocused();
});

test('failed match retries the committed chart without another chart generation', async ({ page }) => {
  let recovering = false;
  let chartRequests = 0;
  const failed = [];
  const retried = [];
  page.on('request', request => { if (request.url().endsWith('/api/charts/generate')) chartRequests += 1; });
  await page.route('**/api/combinations/match', route => {
    (recovering ? retried : failed).push(route.request().postDataJSON());
    return reply(route, recovering ? matched() : { error: 'Private server detail' }, recovering ? 200 : 503);
  });
  await page.goto(chartUrl);
  await openAdvancedTools(page);
  await expect(page.locator('.center-info')).toContainText('8:00 · Thìn');
  await expect(page.locator('.cach-cuc-panel').getByRole('alert')).toContainText('Chưa tải được thông tin. Vui lòng thử lại.');
  await expect(page.locator('.cach-cuc-panel')).not.toContainText('Private');
  await page.getByText('Chỉnh sửa thông tin', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('10');
  const originalChartRequests = chartRequests;
  recovering = true;
  await page.getByRole('button', { name: 'Thử lại cách cục' }).click();
  await expect(page.getByRole('button', { name: 'Cách minh họa', exact: true })).toBeVisible();
  expect(retried).toEqual([failed.at(-1)]);
  expect(chartRequests).toBe(originalChartRequests);
  await expect(page.locator('.center-info')).toContainText('8:00 · Thìn');
  await expect(page.locator('.cach-cuc-panel').getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Cách cục', exact: true })).toBeFocused();
});

test('malformed successful match data is recoverable and does not replace the chart', async ({ page }) => {
  let recovering = false;
  await page.route('**/api/combinations/match', route => reply(route, recovering ? matched() : { combinations: [{ ...combination, name: '' }] }));
  await page.goto(chartUrl);
  await openAdvancedTools(page);
  await expect(page.locator('.cach-cuc-panel').getByRole('alert')).toContainText('Chưa tải được thông tin. Vui lòng thử lại.');
  await expect(page.locator('.palace-box')).toHaveCount(12);
  await expect(page.getByText('Không phát hiện cách cục đặc biệt nào trong lá số này.')).toHaveCount(0);
  recovering = true;
  await page.getByRole('button', { name: 'Thử lại cách cục' }).click();
  await expect(page.getByRole('button', { name: 'Cách minh họa', exact: true })).toBeVisible();
});

test('changing charts closes existing expansion and ignores delayed matcher results', async ({ page }) => {
  let phase = 'first';
  const held = [];
  await page.route('**/api/combinations/match', async route => {
    if (phase === 'held') {
      let complete;
      const finished = new Promise(resolve => { complete = resolve; });
      await new Promise(resolve => held.push({ release: resolve, finished }));
      try { await reply(route, matched('Cách cũ')); } catch { /* Chart change aborts this request. */ }
      complete();
      return;
    }
    await reply(route, matched());
  });
  await page.goto(chartUrl);
  await openAdvancedTools(page);
  const toggle = page.getByRole('button', { name: 'Cách minh họa', exact: true });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  phase = 'held';
  await page.getByText('Chỉnh sửa thông tin', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('9');
  await page.getByRole('button', { name: 'Lập Lá Số' }).click();
  await expect(page.locator('.center-info')).toContainText('9:00 · Tị');
  await expect.poll(() => held.length).toBeGreaterThan(0);
  phase = 'new';
  await page.getByText('Chỉnh sửa thông tin', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('10');
  await page.getByRole('button', { name: 'Lập Lá Số' }).click();
  await expect(page.locator('.center-info')).toContainText('10:00 · Tị');
  await openAdvancedTools(page);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  for (const pending of held) pending.release();
  await Promise.all(held.map(pending => pending.finished));
  await expect(page.getByRole('button', { name: 'Cách cũ', exact: true })).toHaveCount(0);
});

import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const endpoint = '**/api/numerology/calculate';
const output = (page, name) => page.getByRole('status', { name, exact: true });
async function fill(page, { day = 15, month = 6, year = 1990, name = '' } = {}) {
  await page.locator('#num-day').fill(String(day));
  await page.locator('#num-month').fill(String(month));
  await page.locator('#num-year').fill(String(year));
  await page.locator('#num-name').fill(name);
}
const submit = page => page.getByRole('button', { name: 'Xem kết quả' }).click();

test('calculator and named report pass automated WCAG 2.0/2.1 A and AA tagged checks', async ({ page }) => {
  test.slow();
  await page.goto('/than-so-hoc');
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = () => page.evaluate(async () => (await window.axe.run('.numerology-page', {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
  })).violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(node => node.target) })));
  expect(await violations()).toEqual([]);
  await fill(page, { name: 'Nguyễn Văn An' });
  const calculating = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
  await submit(page);
  expect((await calculating).status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Các chỉ số của bạn' })).toBeVisible();
  expect(await violations()).toEqual([]);
});
function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

test('date-only uses the real API, leaves name metrics unavailable and exposes keyboard traces', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/than-so-hoc');
  await expect(page.locator('.num-results')).toHaveCount(0);
  await expect(page.getByRole('combobox')).toHaveCount(0);
  await fill(page);
  const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
  await submit(page);
  const response = await responsePromise;
  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toBe('no-store');
  expect(response.request().postDataJSON()).toEqual({ birthDate: { day: 15, month: 6, year: 1990 } });
  await expect(output(page, 'Đường đời')).toHaveText('4');
  await expect(output(page, 'Ngày sinh')).toHaveText('6');
  await expect(output(page, 'Thái độ')).toHaveText('3');
  await expect(page.getByText('Thêm họ tên để tính chỉ số này.', { exact: true })).toHaveCount(4);
  await expect(page.getByRole('heading', { name: 'Các chỉ số của bạn' })).toBeFocused();
  const trace = page.locator('.num-trace').first();
  const summary = trace.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(trace).toHaveAttribute('open', '');
  await expect(trace).toContainText('Ngày: 1 + 5 = 6');
  await expect(trace).toContainText('31 → 3 + 1 = 4');
  await page.keyboard.press('Enter');
  await expect(trace).not.toHaveAttribute('open', '');
});

test('Vietnamese name produces seven independently expected values and a private normalization trace', async ({ page }) => {
  await page.goto('/than-so-hoc');
  await fill(page, { name: 'Nguyễn Văn An' });
  await submit(page);
  for (const [name, value] of [['Đường đời', 4], ['Ngày sinh', 6], ['Thái độ', 3], ['Biểu đạt', 3], ['Linh hồn', 1], ['Nhân cách', 11], ['Trưởng thành', 7]]) {
    await expect(output(page, name)).toHaveText(String(value));
  }
  await expect(page.getByRole('article', { name: 'Nhân cách', exact: true })).toContainText('Số đặc biệt · Gốc 2');
  const trace = page.locator('.num-name-trace');
  await trace.locator('summary').click();
  await expect(trace).toContainText('NGUYEN VAN AN');
  await expect(trace).toContainText('Y là phụ âm');
  await expect(trace.getByLabel('Y bằng 7')).toBeVisible();
  await expect(page).toHaveURL(/\/than-so-hoc$/);
  expect(await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }))).toEqual({ local: {}, session: {} });
  await page.reload();
  await expect(page.locator('.num-results')).toHaveCount(0);
  await expect(page.locator('#num-name')).toHaveValue('');
});

for (const fixture of [
  { name: 'LY', missingId: 'soulUrge', label: 'Linh hồn', reason: 'no_vowels', message: 'Tên chuẩn hóa không có nguyên âm A, E, I, O, U.', companionLabel: 'Nhân cách', companion: 1, expression: 1, maturity: 5 },
  { name: 'AE', missingId: 'personality', label: 'Nhân cách', reason: 'no_consonants', message: 'Tên chuẩn hóa không có phụ âm.', companionLabel: 'Linh hồn', companion: 6, expression: 6, maturity: 1 }
]) {
  test(`accepted ${fixture.name} explains its unavailable metric in overview and relationships`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto('/than-so-hoc');
    await fill(page, { name: fixture.name });
    const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
    await submit(page);
    const response = await responsePromise;
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.metrics[fixture.missingId]).toMatchObject({ status: 'unavailable', reason: fixture.reason, value: null });
    await expect(output(page, 'Biểu đạt')).toHaveText(String(fixture.expression));
    await expect(output(page, fixture.companionLabel)).toHaveText(String(fixture.companion));
    await expect(output(page, 'Trưởng thành')).toHaveText(String(fixture.maturity));
    await expect(output(page, fixture.label)).toHaveCount(0);
    const overview = page.getByRole('region', { name: 'Tổng quan' });
    const missing = overview.getByRole('article').filter({ hasText: fixture.label });
    await expect(missing.locator('strong')).toHaveText('Chưa tính được');
    await expect(missing.locator('small')).toHaveText(fixture.message);
    await expect(overview.getByRole('article').filter({ hasText: fixture.companionLabel }).locator('strong')).toHaveText(String(fixture.companion));
    const relations = page.getByRole('region', { name: 'Các mối nối đã định nghĩa' });
    await expect(relations).toContainText(`${fixture.label}: ${fixture.message.replace(/\.$/, '')}`);
    await expect(relations).not.toContainText(/null|undefined/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

for (const fixture of [
  { day: 29, month: 9, year: 2007, value: 11, root: 2 },
  { day: 11, month: 1, year: 1990, value: 22, root: 4 },
  { day: 29, month: 3, year: 1990, value: 33, root: 6 }
]) {
  test(`real date arithmetic preserves master ${fixture.value} with root ${fixture.root}`, async ({ page }) => {
    await page.goto('/than-so-hoc');
    await fill(page, fixture);
    await submit(page);
    await expect(output(page, 'Đường đời')).toHaveText(String(fixture.value));
    const card = page.getByRole('article', { name: 'Đường đời', exact: true });
    await expect(card).toContainText(`Số đặc biệt · Gốc ${fixture.root}`);
    await card.getByText('Cách tính Đường đời', { exact: true }).click();
    await expect(card).toContainText('Giữ 11, 22, 33');
  });
}

test('impossible date focuses the date field and corrected input calculates', async ({ page }) => {
  await page.goto('/than-so-hoc');
  await fill(page, { day: 31, month: 2 });
  await submit(page);
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('#num-day')).toBeFocused();
  await expect(page.locator('#num-day')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#num-day')).toHaveAccessibleDescription(/Ngày sinh dương lịch không tồn tại/);
  await expect(page.locator('.num-results')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
  await fill(page);
  await submit(page);
  await expect(output(page, 'Đường đời')).toHaveText('4');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('hidden-only name reaches backend rejection and Vietnamese Đ remains supported', async ({ page }) => {
  await page.goto('/than-so-hoc');
  await fill(page, { name: '\uFEFF' });
  const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
  await submit(page);
  const response = await responsePromise;
  expect(response.status()).toBe(400);
  expect(response.request().postDataJSON().fullName).toBe('\uFEFF');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('#num-name')).toBeFocused();
  await expect(page.locator('#num-name')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#num-name').fill('Đỗ');
  await submit(page);
  await expect(output(page, 'Biểu đạt')).toHaveText('1');
  await expect(output(page, 'Linh hồn')).toHaveText('6');
  await expect(output(page, 'Nhân cách')).toHaveText('4');
  await page.locator('.num-name-trace summary').click();
  await expect(page.locator('.num-name-trace')).toContainText('DO');
});

test('editing leaves results attached to the submitted date until resubmission', async ({ page }) => {
  await page.goto('/than-so-hoc');
  await fill(page);
  await submit(page);
  await expect(output(page, 'Đường đời')).toHaveText('4');
  await page.locator('#num-day').fill('16');
  await expect(page.locator('.num-draft-note')).toBeVisible();
  await expect(page.locator('.num-results-heading')).toContainText('15/6/1990');
  await expect(output(page, 'Đường đời')).toHaveText('4');
  await submit(page);
  await expect(output(page, 'Đường đời')).toHaveText('5');
  await expect(page.locator('.num-results-heading')).toContainText('16/6/1990');
  await expect(page.locator('.num-draft-note')).toHaveCount(0);
});

test('service retry sends the failed snapshot even after unsent form edits', async ({ page }) => {
  let recovering = false;
  const retries = [];
  await page.route(endpoint, async route => {
    if (!recovering) await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, error: { message: 'Máy chủ đang bận', fields: [] } }) });
    else { retries.push(route.request().postDataJSON()); await route.continue(); }
  });
  await page.goto('/than-so-hoc');
  await fill(page);
  await submit(page);
  await expect(page.getByRole('alert')).toContainText('Máy chủ đang bận');
  await page.locator('#num-day').fill('16');
  recovering = true;
  await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
  await expect(output(page, 'Đường đời')).toHaveText('4');
  expect(retries).toEqual([{ birthDate: { year: 1990, month: 6, day: 15 } }]);
  await expect(page.locator('.num-results-heading')).toContainText('15/6/1990');
  await expect(page.locator('#num-day')).toHaveValue('16');
  await expect(page.locator('.num-draft-note')).toBeVisible();
});

test('a changed submission replaces a held calculation without stale results', async ({ page }) => {
  const captured = deferred(), release = deferred(), finished = deferred();
  await page.route(endpoint, async route => {
    if (route.request().postDataJSON().birthDate.day !== 15) return route.continue();
    const response = await route.fetch();
    captured.resolve();
    await release.promise;
    try { await route.fulfill({ response }); } catch { /* Client deliberately aborted this request. */ }
    finally { finished.resolve(); }
  });
  try {
    await page.goto('/than-so-hoc');
    await fill(page);
    await submit(page);
    await captured.promise;
    await expect(page.getByRole('button', { name: 'Đang tính…' })).toBeDisabled();
    await page.locator('#num-day').fill('16');
    await submit(page);
    await expect(output(page, 'Đường đời')).toHaveText('5');
    release.resolve();
    await finished.promise;
    await expect(output(page, 'Đường đời')).toHaveText('5');
    await expect(page.locator('.num-results-heading')).toContainText('16/6/1990');
    await expect(page.getByRole('alert')).toHaveCount(0);
  } finally { release.resolve(); }
});

test('navigation cancels a pending calculation and returning starts a fresh form', async ({ page }) => {
  const captured = deferred(), release = deferred(), finished = deferred();
  let requests = 0;
  await page.route(endpoint, async route => {
    requests += 1;
    const response = await route.fetch();
    captured.resolve();
    await release.promise;
    try { await route.fulfill({ response }); } catch { /* Navigation deliberately aborted this request. */ }
    finally { finished.resolve(); }
  });
  try {
    await page.goto('/than-so-hoc');
    await fill(page, { name: 'Nguyễn Văn An' });
    await submit(page);
    await captured.promise;
    const domains = page.getByRole('navigation', { name: 'Chọn lĩnh vực' });
    await domains.getByRole('link', { name: 'Tử Vi', exact: true }).click();
    await expect(page).toHaveURL('/');
    await domains.getByRole('link', { name: 'Thần Số Học', exact: true }).click();
    release.resolve();
    await finished.promise;
    await expect(page).toHaveURL(/\/than-so-hoc$/);
    await expect(page.locator('.num-results')).toHaveCount(0);
    await expect(page.locator('#num-name')).toHaveValue('');
    await expect(page.locator('#num-day')).toHaveValue('');
    expect(requests).toBe(1);
  } finally { release.resolve(); }
});

for (const width of [320, 390]) {
  test(`mobile calculator and trace stay within ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/than-so-hoc');
    await fill(page, { name: 'Nguyễn Văn An' });
    await submit(page);
    await expect(output(page, 'Trưởng thành')).toHaveText('7');
    await page.locator('.num-name-trace summary').click();
    await expect(page.locator('.num-name-trace')).toContainText('NGUYEN VAN AN');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const pinnacleColumns = await page.locator('.num-pinnacle-values').first().evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    expect(pinnacleColumns).toBe(1);
    await expect(page.getByRole('navigation', { name: 'Chọn lĩnh vực' })).toBeVisible();
  });
}


test('birth grid and calendar cycles match real server fixtures for selected and default dates', async ({ page }) => {
  await page.goto('/than-so-hoc'); await fill(page);
  await page.locator('#num-target').fill('2027-01-01'); await submit(page);
  await expect(output(page, 'Năm cá nhân')).toHaveText('5');
  await expect(output(page, 'Tháng cá nhân')).toHaveText('6');
  await expect(output(page, 'Ngày cá nhân')).toHaveText('7');
  await expect(page.getByRole('cell', { name: 'Số 1: 2 lần', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Số 2: 0 lần', exact: true })).toContainText('Không xuất hiện');
  await expect(page.locator('.num-grid-zero')).toContainText('2 chữ số 0');
  await expect(page.locator('.num-lines li').filter({ hasText: '1 – 5 – 9' })).toContainText('Đủ 3 số');
  await page.getByRole('button', { name: /1 – 5 – 9/ }).click();
  await expect(page.locator('#bieu-do-ngay-sinh [role="status"]')).toContainText('Đang xem tuyến 1–5–9');
  await expect(page.locator('.num-cycle-date')).toContainText('01/01/2027');
  await page.locator('#num-target').fill('2028-01-01');
  await expect(page.locator('.num-cycle-date')).toContainText('01/01/2027');
  await expect(page.locator('.num-draft-note')).toBeVisible();
  await page.locator('#num-target').fill('1989-01-01'); await submit(page);
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('#num-target')).toBeFocused();
  await expect(page.locator('#num-target')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#num-target').fill('');
  const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
  await submit(page);
  const body = await (await responsePromise).json();
  await expect(page.locator('.num-cycle-date')).toContainText(body.referenceDate.split('-').reverse().join('/'));
  expect(body.cycles.targetDate).toBe(body.referenceDate);
  await expect(page).toHaveURL(/\/than-so-hoc$/);
});

test('pinnacle timeline keeps challenge zero and follows the selected age', async ({ page }) => {
  await page.goto('/than-so-hoc');
  await fill(page);
  await page.locator('#num-target').fill('2026-10-13');
  await submit(page);
  await expect(page.getByRole('heading', { name: 'Đỉnh cao và thử thách' })).toBeVisible();
  await expect(output(page, 'Đỉnh cao giai đoạn 1')).toHaveText('3');
  await expect(output(page, 'Thử thách giai đoạn 1')).toHaveText('0');
  await expect(page.getByRole('listitem', { name: 'Giai đoạn 3' })).toContainText('Hiệu tuyệt đối của 0 và 5');
  await expect(output(page, 'Đỉnh cao giai đoạn 2')).toHaveText('7');
  await expect(output(page, 'Đỉnh cao giai đoạn 3')).toHaveText('1');
  await expect(output(page, 'Đỉnh cao giai đoạn 4')).toHaveText('7');
  await expect(page.getByRole('listitem', { name: 'Giai đoạn 2' })).toContainText('Đang trong giai đoạn này');
  await page.getByText('Cách tính Đỉnh cao giai đoạn 1', { exact: true }).click();
  await expect(page.locator('.num-pinnacle-period').first()).toContainText('12 → 1 + 2 = 3');
  await page.locator('#num-target').fill('1990-06-15');
  await submit(page);
  await expect(page.getByRole('listitem', { name: 'Giai đoạn 1' })).toContainText('Đang trong giai đoạn này');
  await expect(page.getByRole('listitem', { name: 'Giai đoạn 2' })).not.toContainText('Đang trong giai đoạn này');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});


test('original reflective reading and source disclosure open by keyboard', async ({ page }) => {
  await page.goto('/than-so-hoc'); await fill(page, { name: 'Nguyễn Văn An' }); await submit(page);
  await expect(output(page, 'Đường đời')).toHaveText('4');
  const card = page.getByRole('article', { name: 'Đường đời', exact: true });
  const reading = card.locator('.num-reading');
  await expect(reading.locator('h4')).toContainText('Lời luận tham khảo');
  await expect(reading.locator('.num-reading-title')).toContainText('Đường đời 4');
  await expect(reading).toContainText('khung suy ngẫm về hướng đi dài hạn');
  await expect(reading.getByRole('heading', { name: 'Câu hỏi để tự suy ngẫm' })).toBeVisible();
  const source = reading.locator('.num-reading-source');
  await source.locator('summary').focus(); await page.keyboard.press('Enter');
  await expect(source).toContainText('không phải lời luận đã được chuyên gia xác minh');
  await expect(source.getByRole('link')).toHaveAttribute('href', 'https://github.com/evoluteur/motivational-numerology/blob/c0535c9c9e7bcdc340b7eed255f89f64146dd8d5/i18n/meaning_en.js');
  await expect(source.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(page).toHaveURL(/\/than-so-hoc$/);
});

test('print hides the form and import recalculates instead of trusting the file', async ({ page }) => {
  await page.goto('/than-so-hoc');
  await fill(page);
  await submit(page);
  await expect(output(page, 'Đường đời')).toHaveText('4');
  await expect(page.getByText('Thử thách dùng cùng cửa sổ tuổi với đỉnh cao')).toBeVisible();
  await expect(page.getByText(/Ngày lập \d{2}\/\d{2}\/\d{4}/)).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.num-form')).toBeHidden();
  await expect(page.locator('.num-form .num-actions')).toBeHidden();
  await expect(page.locator('.num-results .num-actions')).toBeHidden();
  await expect(page.locator('.site-nav')).toBeHidden();
  await expect(page.locator('.num-results')).toBeVisible();
  const printCss = await page.evaluate(async () => {
    const chunks = [...document.querySelectorAll('style')].map(style => style.textContent || '');
    for (const sheet of document.styleSheets) {
      if (!sheet.href) continue;
      chunks.push(await (await fetch(sheet.href)).text());
    }
    return chunks.join('\n');
  });
  expect(printCss).toContain('@page { size: A4; margin: 14mm; }');
  expect(printCss).toMatch(/\.num-omit-print(?:\s*,[^{]+|\s*)\{[^}]*display:\s*none\s*!important/);
  await page.emulateMedia({ media: 'screen' });
  await page.reload();
  await expect(page.locator('.num-results')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Nhập JSON', exact: true })).toBeVisible();
  const tampered = {
    exportVersion: '1.0.0', schemaVersion: '1.2.0',
    profile: { id: 'pythagorean-vn-v1', version: '1.2.0' },
    birthDate: { year: 1990, month: 6, day: 15 },
    metrics: { lifePath: { value: 33 } },
    nameChart: { normalized: 'FORGED' }, indicators: { balance: { value: 99 } }
  };
  const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
  await page.getByLabel('Chọn tệp JSON đã xuất').setInputFiles({
    name: 'than-so-hoc.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(tampered))
  });
  const response = await responsePromise;
  expect(response.request().postDataJSON()).toEqual({ birthDate: { year: 1990, month: 6, day: 15 } });
  expect(response.request().postDataJSON().metrics).toBeUndefined();
  expect(response.request().postDataJSON().indicators).toBeUndefined();
  await expect(output(page, 'Đường đời')).toHaveText('4');
  await expect(page.getByRole('heading', { name: 'Các chỉ số của bạn' })).toBeFocused();
});

test('download includes the complete report and shares name traces only when opted in', async ({ page }) => {
  await page.goto('/than-so-hoc');
  await fill(page, { name: 'Nguyễn Văn An' });
  const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
  await submit(page);
  const calculated = await (await responsePromise).json();
  await expect(output(page, 'Đường đời')).toHaveText('4');
  const downloadReport = async () => {
    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Tải JSON', exact: true }).click();
    const download = await downloading;
    expect(download.suggestedFilename()).toBe('than-so-hoc-1990-06-15.json');
    const chunks = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  };
  const hidden = await downloadReport();
  expect(hidden.exportVersion).toBe('1.0.0');
  for (const key of ['profile', 'capabilities', 'warnings', 'birthGrid', 'cycles', 'pinnacles', 'referenceDate', 'schemaVersion', 'contentVersion', 'metrics']) {
    expect(hidden[key]).toEqual(calculated[key]);
  }
  expect(hidden.fullName).toBeNull();
  expect(hidden.nameAnalysis).toBeUndefined();
  expect(hidden.nameChart.counts).toEqual(calculated.nameChart.counts);
  expect(hidden.nameChart).not.toHaveProperty('normalized');
  expect(hidden.nameChart).not.toHaveProperty('letters');
  expect(hidden.combinedChart).toEqual(calculated.combinedChart);
  expect(hidden.indicators.hiddenPassion).toEqual(calculated.indicators.hiddenPassion);
  expect(hidden.indicators.balance).not.toHaveProperty('initials');
  expect(hidden.indicators.rationalThought).not.toHaveProperty('token');
  expect(JSON.stringify(hidden)).not.toContain('Nguyễn Văn An');
  expect(JSON.stringify(hidden)).not.toContain('NGUYEN');
  await page.getByRole('checkbox', { name: /Kèm họ tên/ }).check();
  const shared = await downloadReport();
  expect(shared.fullName).toBe('Nguyễn Văn An');
  expect(shared.nameChart).toEqual(calculated.nameChart);
  expect(shared.indicators).toEqual(calculated.indicators);
  expect(shared.nameAnalysis).toEqual(calculated.nameAnalysis);
  expect(await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }))).toEqual({ local: {}, session: {} });
  await expect(page).toHaveURL(/\/than-so-hoc$/);
  shared.metrics.lifePath.value = 33;
  shared.indicators.balance.value = 99;
  shared.metrics.lifePath.meaning = { summary: 'FORGED_PRIVATE_TEXT' };
  shared.profile.lifePathMethod = 'forged';
  await page.reload();
  await expect(page.locator('.num-results')).toHaveCount(0);
  const reimporting = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
  await page.getByLabel('Chọn tệp JSON đã xuất').setInputFiles({ name: 'report.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(shared)) });
  const recalculated = await reimporting;
  expect((await recalculated.json()).profile).toEqual(calculated.profile);
  expect(recalculated.request().postDataJSON()).toEqual({ birthDate: { year: 1990, month: 6, day: 15 }, fullName: 'Nguyễn Văn An', targetDate: calculated.cycles.targetDate });
  await expect(output(page, 'Đường đời')).toHaveText('4');
  await expect(output(page, 'Biểu đạt')).toHaveText('3');
  await expect(page.getByText('FORGED_PRIVATE_TEXT')).toHaveCount(0);
});

test('name sharing must be selected again for a different person', async ({ page }) => {
  await page.goto('/than-so-hoc');
  await fill(page, { name: 'Nguyễn Văn An' });
  await submit(page);
  await expect(output(page, 'Biểu đạt')).toHaveText('3');
  const consent = page.getByRole('checkbox', { name: /Kèm họ tên/ });
  await consent.check();
  await page.locator('#num-name').fill('Đỗ');
  await submit(page);
  await expect(output(page, 'Biểu đạt')).toHaveText('1');
  await expect(consent).not.toBeChecked();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.num-results-heading').getByText('Đỗ · 15/6/1990')).toBeHidden();
  await expect(page.locator('.num-name-trace')).toBeHidden();
});

test('informational numerology page stays indexable without a birth-data canonical', async ({ page }) => {
  await page.goto('/than-so-hoc');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  const robots = await page.request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Disallow: /la-so');
  await page.goto('/la-so?day=15&month=6&year=1990&hour=8&gender=1');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  expect(page.url()).toContain('day=15');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test('master33 stays numeric with a clear unavailable-reading reason', async ({ page }) => {
  await page.goto('/than-so-hoc'); await fill(page, { day: 29, month: 3, year: 1990 });
  const calculating = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
  await submit(page);
  expect((await calculating).status()).toBe(200);
  const card = page.getByRole('article', { name: 'Đường đời', exact: true });
  await expect(output(page, 'Đường đời')).toHaveText('33');
  await expect(card).toContainText('Số đặc biệt · Gốc 6');
  await expect(card).toContainText('Chưa có lời luận đủ căn cứ cho số 33.');
  await expect(card.locator('.num-reading')).toHaveCount(0);
});


test('retained cycle exports and print keep the completed snapshot through failure and retry', async ({ page }) => {
  const captured = deferred(), release = deferred();
  let refreshes = 0;
  await page.route(endpoint, async route => {
    const input = route.request().postDataJSON();
    if (input.targetDate !== '2027-10-01') return route.continue();
    refreshes += 1;
    if (refreshes > 1) return route.continue();
    // Obtain a real backend response before holding the browser request.
    await route.fetch();
    captured.resolve();
    await release.promise;
    await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, error: { message: 'Thử lại sau.', fields: [] } }) });
  });
  const exported = async target => {
    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Tải JSON', exact: true }).click();
    const chunks = [];
    for await (const chunk of await (await downloading).createReadStream()) chunks.push(chunk);
    const report = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    expect(report.birthDate).toEqual({ year: 1990, month: 6, day: 15 });
    expect(report.targetDate).toBe(target);
    expect(report.cycles.targetDate).toBe(target);
    expect(report.pinnacles.asOf).toBe(target);
    expect(report.fullName).toBeNull();
  };
  try {
    await page.goto('/than-so-hoc');
    await fill(page, { name: 'Nguyễn Văn An' });
    await page.locator('#num-target').fill('2026-10-13');
    const initialCalculation = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
    await submit(page);
    expect((await initialCalculation).status()).toBe(200);
    await expect(output(page, 'Đường đời')).toHaveText('4');
    await page.getByRole('button', { name: /^2027/ }).click();
    await captured.promise;
    await page.locator('#num-day').fill('16');
    await exported('2026-10-13');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.num-results-heading')).toContainText('15/6/1990');
    await expect(page.locator('.num-results-heading').getByText('Nguyễn Văn An · 15/6/1990')).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    release.resolve();
    await expect(page.getByRole('alert')).toContainText('Thử lại sau.');
    await exported('2026-10-13');
    const retried = page.waitForResponse(response => response.url().endsWith('/api/numerology/calculate'));
    await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
    const response = await retried;
    expect(response.request().postDataJSON()).toEqual({ birthDate: { year: 1990, month: 6, day: 15 }, fullName: 'Nguyễn Văn An', targetDate: '2027-10-01' });
    await expect(page.locator('.num-cycle-date')).toContainText('01/10/2027');
    await exported('2027-10-01');
    await expect(page.locator('#num-day')).toHaveValue('16');
  } finally { release.resolve(); }
});

test('file import has one visible keyboard stop and still opens the chooser', async ({ page }) => {
  await page.goto('/than-so-hoc');
  const button = page.getByRole('button', { name: 'Nhập JSON', exact: true });
  const input = page.getByLabel('Chọn tệp JSON đã xuất');
  await button.focus();
  await page.keyboard.press('Tab');
  await expect(input).not.toBeFocused();
  const choosing = page.waitForEvent('filechooser');
  await button.focus();
  await page.keyboard.press('Enter');
  const chooser = await choosing;
  await chooser.setFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('not json') });
  await expect(page.getByRole('alert')).toBeVisible();
});

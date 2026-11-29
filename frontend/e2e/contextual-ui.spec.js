import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { contextualItem, contextualPayload, provenanceNote } from '../src/test/contextualFixtures.js';

const url = '/la-so?day=15&month=6&year=1990&hour=23&gender=-1';
const output = path.resolve('../.b3/autodev/contextual-ui-v1');

test('palace readings preserve order, counter-readings and one provenance note on desktop and mobile', async ({ page }) => {
  await mkdir(output, { recursive: true });
  const chartInputs = [];
  const contextInputs = [];
  page.on('request', request => { if (request.url().endsWith('/api/charts/generate')) chartInputs.push(request.postDataJSON()); });
  await page.route('**/api/contextual-interpretations', route => {
    contextInputs.push(route.request().postDataJSON());
    return route.fulfill({ json: contextualPayload(contextualItem({ polarity: 'favourable' }),
      contextualItem({ starId: 'thien_phu', polarity: 'unfavourable', paragraphs: ['Đoạn bất lợi thứ hai giữ nguyên.'], conditionVi: 'Điều kiện thứ hai.', cautionVi: null, provenance: { sourceAuthentication: 'authenticated' } })) });
  });
  for (const width of [1280, 390]) {
    const previous = contextInputs.length;
    await page.setViewportSize({ width, height: 900 });
    await page.goto(url);
    await expect(page.locator('.palace-box:visible').first()).toBeVisible();
    await page.locator('.palace-box:visible').getByRole('button', { name: /^MỆNH/ }).click();
    const panel = page.getByRole('dialog');
    const readings = panel.getByRole('region', { name: 'Diễn giải theo sách cổ' });
    await expect(readings).toBeVisible();
    expect(contextInputs).toHaveLength(previous + 1);
    expect(contextInputs.at(-1)).toEqual(chartInputs.at(-1));
    await expect(readings.getByText(provenanceNote, { exact: true })).toHaveCount(1);
    expect(await readings.locator('h4').allTextContents()).toEqual(['Tử Vi Cát', 'Thiên Phủ Hung']);
    await readings.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(output, 'palace-' + width + '.png') });
    const caution = readings.getByText('Đối cách bất lợi kiểm thử không được giấu.', { exact: true });
    await caution.scrollIntoViewIfNeeded(); await expect(caution).toBeVisible();
    expect(await caution.evaluate(node => Boolean(node.closest('details')))).toBe(false);
    await page.screenshot({ path: path.join(output, 'caution-' + width + '.png') });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(panel.getByRole('button', { name: 'Đóng thông tin' })).toBeInViewport();
    await page.keyboard.press('Escape');
    await page.locator('.palace-box:visible').getByRole('button', { name: /^MỆNH/ }).click();
    await expect(readings).toBeVisible();
    expect(contextInputs).toHaveLength(previous + 1);
  }
});

test('a delayed Chart A response cannot replace Chart B and palace changes do not refetch', async ({ page }) => {
  let releaseA;
  const gate = new Promise(resolve => { releaseA = resolve; });
  const inputs = [];
  await page.route('**/api/contextual-interpretations', async route => {
    const input = route.request().postDataJSON(); inputs.push(input);
    if (input.hour === 23) await gate;
    await route.fulfill({ json: contextualPayload(contextualItem({ conditionVi: input.hour === 23 ? 'STALE A condition' : 'Chart B condition' })) }).catch(() => {});
  });
  await page.goto(url);
  await expect(page.locator('.palace-box')).toHaveCount(12);
  await page.locator('.birth-edit > summary').click();
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('0');
  await page.getByRole('button', { name: 'Lập Lá Số', exact: true }).click();
  await expect.poll(() => inputs.length).toBe(2);
  await page.getByRole('button', { name: /^MỆNH/ }).click();
  await expect(page.getByText('Chart B condition', { exact: true })).toBeVisible();
  releaseA();
  await expect(page.locator('body')).not.toContainText('STALE A condition');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^MỆNH/ }).click();
  await expect(page.getByText('Chart B condition', { exact: true })).toBeVisible();
  expect(inputs).toHaveLength(2);
  expect(inputs[0].hour).toBe(23); expect(inputs[1].hour).toBe(0);
});

test('the real mounted endpoint remains quiet when nothing is released', async ({ page }) => {
  const contextual = page.waitForResponse(response => response.url().endsWith('/api/contextual-interpretations'));
  await page.goto(url);
  const response = await contextual;
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ schema: 'b3.public-contextual/1', availability: 'none_released', interpretations: [] });
  await page.getByRole('button', { name: /^MỆNH/ }).click();
  await expect(page.getByRole('region', { name: 'Diễn giải theo sách cổ' })).toHaveCount(0);
  await expect(page.getByRole('dialog')).toBeVisible();
});

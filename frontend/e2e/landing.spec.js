import { openViewOptions } from './ux-controls.js';
import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

test('Gregorian guidance, clearing and validation remain keyboard accessible on phone and tablet', async ({ page }) => {
  for (const width of [320, 375, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/la-so');
    const form = page.locator('.tuvi-birth-form');
    await expect(form.getByRole('heading', { name: 'Lịch nhập: Dương lịch', exact: true })).toBeVisible();
    const summary = form.locator('summary').filter({ hasText: 'Tôi chỉ biết ngày âm lịch hoặc tháng nhuận?' });
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(form.getByText(/Chưa hỗ trợ nhập ngày âm lịch hay chọn tháng nhuận/)).toBeVisible();
    expect(await form.getByRole('checkbox').count()).toBe(0);
    const clear = form.getByRole('button', { name: 'Xóa bản nhập', exact: true });
    await clear.focus();
    await page.keyboard.press('Enter');
    await expect(form.getByPlaceholder('Ngày dương')).toBeFocused();
    await expect(form.getByPlaceholder('Ngày dương')).toHaveValue('');
    await expect(form.getByRole('combobox', { name: 'Giờ sinh', exact: true })).toHaveValue('');
    await form.getByRole('button', { name: 'Lập Lá Số', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(form.getByRole('alert')).toBeFocused();
    await expect(form.getByPlaceholder('Ngày dương')).toHaveAttribute('aria-invalid', 'true');
    for (const control of await form.locator('input, select, button, summary').all()) {
      const bounds = await control.boundingBox();
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const artifactDir = path.resolve('..', '.b3', 'autodev', 'frontend-v4');
    await mkdir(artifactDir, { recursive: true });
    await form.screenshot({ path: path.join(artifactDir, `birth-form-${width}.png`) });
  }
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`landing CTA opens the chart workflow at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Hiểu mình hơn.');
    await page.getByRole('link', { name: 'Khám phá lá số của bạn' }).click();
    await expect(page).toHaveURL(/#lap-la-so$/);
    await expect(page.getByRole('heading', { name: 'Lập lá số của bạn' })).toBeInViewport();
    await page.getByPlaceholder('Ngày dương').fill('15');
    await page.getByPlaceholder('Tháng dương').fill('6');
    await page.getByPlaceholder('Năm dương').fill('1990');
    await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('8');
    await page.getByRole('combobox', { name: 'Giới tính', exact: true }).selectOption('1');
    await page.getByRole('button', { name: 'Lập Lá Số' }).click();
    await expect(page).toHaveURL(/\/la-so\?.*hour=8/);
    if (viewport.width <= 600) {
      await openViewOptions(page);
      await expect(page.getByRole('button', { name: 'Đọc từng cung', exact: true })).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.palace-box.is-focused')).toBeVisible();
      // Single-palace reading keeps the chart summary, placed below the focused palace.
      expect(await page.evaluate(() => document.querySelector('.center-info').getBoundingClientRect().top >= document.querySelector('.palace-box.is-focused').getBoundingClientRect().bottom)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await openViewOptions(page);
      await page.getByRole('button', { name: 'Toàn bộ 12 cung', exact: true }).click();
    }
    await expect(page.locator('.center-info')).toBeVisible();
    await expect(page.locator('.center-info')).toContainText('8:00 · Thìn');
    await expect(page.locator('.birth-edit')).not.toHaveAttribute('open', '');
    await page.locator('.birth-edit > summary').click();
    const calendarHelps = page.locator('.birth-edit .birth-calendar-mode summary');
    await expect(calendarHelps).toHaveCount(2);
    for (const calendarHelp of await calendarHelps.all()) {
    await expect(calendarHelp).toBeVisible();
    expect(await calendarHelp.evaluate(node => getComputedStyle(node).display)).toBe('flex');
    const helpBounds = await calendarHelp.boundingBox();
    expect(helpBounds.height).toBeGreaterThanOrEqual(44);
    expect(helpBounds.x + helpBounds.width).toBeLessThanOrEqual(viewport.width);
    }
    await page.locator('.birth-edit > summary').click();
    await expect(page.locator('.birth-edit')).not.toHaveAttribute('open', '');
  });
}

test('header entry opens an empty chart form and numerology has its own calculator', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('banner').getByRole('link', { name: 'Lập lá số', exact: true }).click();
  await expect(page).toHaveURL(/\/la-so$/);
  await expect(page.getByRole('heading', { name: 'Bắt đầu với thông tin sinh' })).toBeVisible();
  await expect(page.locator('.palace-box')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Chọn lĩnh vực' }).getByRole('link', { name: /Thần Số Học/ }).click();
  await expect(page.getByRole('heading', { name: 'Tính chỉ số của bạn', exact: true })).toBeVisible();
  await expect(page.getByText('Bản thử nghiệm', { exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Chọn lĩnh vực' }).getByRole('link', { name: 'Tử Vi', exact: true }).click();
  await expect(page).toHaveURL('/');
});

test('FAQ opens and closes with keyboard', async ({ page }) => {
  await page.goto('/');
  const question = page.locator('summary').filter({ hasText: 'Tôi nên nhập ngày âm hay ngày dương?' });
  const answer = page.getByText('Hãy nhập ngày sinh dương lịch. Công cụ sẽ chuyển sang âm lịch để lập lá số.');
  await expect(answer).toBeHidden();
  await question.focus();
  await page.keyboard.press('Enter');
  await expect(answer).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(answer).toBeHidden();
});

for (const width of [320, 390, 1440]) {
  test(`resource pages give usable guidance and fit ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [route, title] of [['/kien-thuc', 'Hiểu cách đọc kết quả'], ['/tai-lieu', 'Nguồn để đối chiếu'], ['/luan-giai', 'Hiểu trạng thái luận giải'], ['/lien-he', 'Góp ý cho dự án']]) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      if (route === '/kien-thuc' || route === '/tai-lieu') {
        await page.screenshot({ path: testInfo.outputPath(`${route.slice(1)}-${width}.png`), fullPage: true });
      }
    }
    await expect(page.getByRole('link', { name: 'Mở trang góp ý trên GitHub' })).toHaveAttribute('href', 'https://github.com/hptbee/b3_tuvi/issues');
    await expect(page.getByText(/Trang góp ý công khai/)).toBeVisible();
    await page.goto('/kien-thuc');
    const sourceLink = page.getByRole('link', { name: /Xem nguồn để đối chiếu/ });
    await sourceLink.focus();
    await expect(sourceLink).toBeFocused();
    expect(await sourceLink.evaluate(node => getComputedStyle(node).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/tai-lieu');
    await expect(page.getByRole('link', { name: 'Can Chi và giờ theo Địa Chi' })).toHaveAttribute('href', 'https://www.hko.gov.hk/en/gts/time/stemsandbranches.htm');
    await page.goto('/luan-giai');
    await page.getByRole('link', { name: 'Mở báo cáo Thần số học' }).click();
    await expect(page).toHaveURL('/than-so-hoc');
    await expect(page.getByRole('heading', { name: 'Tính chỉ số của bạn', exact: true })).toBeVisible();
  });
}

test('numerology form control boundaries contrast with surrounding surfaces', async ({ page }) => {
  await page.goto('/than-so-hoc');
  const input = page.locator('.numerology-page input:visible').first();
  await expect(input).toBeVisible();
  const colors = await input.evaluate(node => {
    const style = getComputedStyle(node);
    let parent = node.parentElement;
    while (parent && getComputedStyle(parent).backgroundColor === 'rgba(0, 0, 0, 0)') parent = parent.parentElement;
    return { border: style.borderTopColor, fill: style.backgroundColor, adjacent: getComputedStyle(parent).backgroundColor };
  });
  const luminance = color => {
    const rgb = color.match(/\d+/g).slice(0, 3).map(Number).map(value => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const contrast = (a, b) => { const values = [luminance(a), luminance(b)].sort((x, y) => y - x); return (values[0] + 0.05) / (values[1] + 0.05); };
  expect(contrast(colors.border, colors.fill)).toBeGreaterThanOrEqual(3);
  expect(contrast(colors.border, colors.adjacent)).toBeGreaterThanOrEqual(3);
});

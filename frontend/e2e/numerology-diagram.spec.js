import { test, expect } from '@playwright/test';

test('pinnacle diagram stays readable and keyboard-operable at narrow zoom', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/than-so-hoc');
  await page.locator('#num-day').fill('29');
  await page.locator('#num-month').fill('11');
  await page.locator('#num-year').fill('1999');
  await page.getByRole('button', { name: 'Xem kết quả' }).click();
  const frame = page.getByRole('region', { name: 'Sơ đồ bốn đỉnh, có thể cuộn ngang khi cần' });
  await expect(frame).toBeVisible();
  await page.evaluate(() => { document.body.style.zoom = '2'; });
  const layout = await frame.evaluate(el => {
    const nodes = [...el.querySelectorAll('.num-node')];
    const rects = nodes.map(node => node.getBoundingClientRect());
    const overlaps = rects.some((a, i) => rects.slice(i + 1).some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
    return { overlaps, scrollable: el.scrollWidth > el.clientWidth, fontSize: getComputedStyle(nodes[0].querySelector('span')).fontSize };
  });
  expect(layout).toEqual({ overlaps: false, scrollable: true, fontSize: '12px' });
  await frame.focus();
  for (const key of ["Tab", "Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    const focused = page.locator('.num-diagram-scroll button.num-node:focus');
    await expect(focused).toHaveCount(1);
    const visible = await focused.evaluate(node => {
      const frameRect = node.closest('.num-diagram-scroll').getBoundingClientRect();
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      const scale = frameRect.width / node.closest('.num-diagram-scroll').offsetWidth || 1;
      const outline = (parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset)) * scale;
      return rect.left - outline >= frameRect.left - 1 && rect.right + outline <= frameRect.right + 1
        && rect.left - outline >= 0 && rect.right + outline <= window.innerWidth;
    });
    expect(visible).toBe(true);
  }
  await page.keyboard.press('Enter');
  await expect(page.locator('.num-diagram-scroll button.num-node:focus')).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => { document.body.style.zoom = ''; });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ media: 'print' });
  expect(await frame.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

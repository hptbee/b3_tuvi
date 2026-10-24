export async function openViewOptions(page) {
  const summary = page.locator('.chart-view-options > summary');
  if (!await summary.evaluate(node => node.parentElement.open)) await summary.click();
}
export async function openAdvancedTools(page) {
  const summary = page.locator('.chart-more-tools > summary');
  if (!await summary.evaluate(node => node.parentElement.open)) await summary.click();
}
export async function openStarFilters(page) {
  const button = page.getByRole('button', { name: 'Lọc sao', exact: true });
  if (await button.getAttribute('aria-expanded') !== 'true') await button.click();
}

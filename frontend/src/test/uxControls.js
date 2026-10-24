import { screen } from '@testing-library/react';

// Explicit user interactions with progressive disclosure, never a global auto-open.
export async function openViewOptions(user) {
  const summary = screen.getByText('Cách xem lá số', { selector: 'summary' });
  if (!summary.parentElement.open) await user.click(summary);
}
export async function openStarFilters(user) {
  const button = screen.getByRole('button', { name: 'Lọc sao', exact: true });
  if (button.getAttribute('aria-expanded') !== 'true') await user.click(button);
}
export async function openAdvancedTools(user) {
  const summary = screen.getByText('Khám phá thêm', { selector: 'summary' });
  if (!summary.parentElement.open) await user.click(summary);
}

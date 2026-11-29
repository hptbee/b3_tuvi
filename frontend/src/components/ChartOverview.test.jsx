import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChartOverview from './ChartOverview';

it('announces the visible palace name, its Thân placement and fallback, and supports keyboard selection', async () => {
  const onFocus = vi.fn();
  const user = userEvent.setup();
  render(<ChartOverview
    palaces={{
      1: { id: 1, cungName: 'CUNG CŨ / THÂN', functionLabel: 'TÀI BẠCH', branchName: 'Tí', isThan: true },
      2: { id: 2, cungName: '', functionLabel: null, branchName: null, isThan: false },
    }}
    focusPosition={1}
    onFocus={onFocus}
    overlaysByPalace={{}}
    formationPalaces={new Set()}
    roles={{}}
  />);

  const palace = screen.getByRole('button', { name: 'TÀI BẠCH, Tí, Thân cư' });
  expect(palace).toHaveTextContent('TÀI BẠCH');
  expect(palace).toHaveAttribute('aria-current', 'true');
  expect(screen.getByRole('button', { name: 'Vị trí 2' })).toHaveTextContent('Vị trí 2');
  palace.focus();
  await user.keyboard('{Enter}');
  expect(onFocus).toHaveBeenCalledWith(1);
});

import { openViewOptions } from './test/uxControls';
import axe from 'axe-core';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import TuViChart from './components/TuViChart';

afterEach(cleanup);

// Synthetic presentation fixture; this certifies no astronomical/domain result.
const boxes = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
  cungName: index === 1 ? 'MỆNH' : `CUNG ${index + 1}`, chiName: `Chi ${index + 1}`,
  fullCanChi: 'Canh Ngọ', daiHan: 6, trangSinh: 'Thai', thang: 1,
  majorStars: ['Tử Vi'], goodStars: ['Thiên Khôi'], badStars: []
}]));

it('continuous reading retains heading focus and unique structural labels without a modal, and clearing a star closes its inspector', async () => {
  const user = userEvent.setup();
  const { container } = render(<TuViChart tuviInfo={{ menh: 2, than: 12, boxes }}
    lunarInfo={{ lunarDay: 1, lunarMonth: 1, lunarYear: 1990 }}
    userInfo={{ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }} />);
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục', exact: true }));
  const reading = screen.getByRole('region', { name: 'Đọc cấu trúc lá số' });
  expect(reading.querySelector('h2')).toHaveFocus();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(container.querySelectorAll('#palace-detail-stars')).toHaveLength(1);

  await user.click(within(reading).getByRole('button', { name: 'Tử Vi', exact: true }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  await user.click(within(reading).getByText('Liên hệ và vị trí'));
  await user.click(within(reading).getByRole('button', { name: 'Bỏ chọn sao' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(container.querySelectorAll('#palace-detail-stars')).toHaveLength(1);

  // jsdom cannot paint contrast or measure target/scroll geometry; Chromium covers these.
  const result = await axe.run(container, { rules: {
    'color-contrast': { enabled: false }, region: { enabled: false },
    'scrollable-region-focusable': { enabled: false }, 'target-size': { enabled: false },
    'css-orientation-lock': { enabled: false }
  } });
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))).toEqual([]);
});

it('continuous reading moves focus back inside the visible reading panel if a star-explorer trigger disconnects before closing', async () => {
  const user = userEvent.setup();
  const { container } = render(<TuViChart tuviInfo={{ menh: 2, than: 12, boxes }}
    lunarInfo={{ lunarDay: 1, lunarMonth: 1, lunarYear: 1990 }}
    userInfo={{ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }} />);
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục', exact: true }));
  await user.click(screen.getByText('Tìm sao'));
  await user.type(screen.getByRole('searchbox', { name: 'Tìm tên sao' }), 'Tử Vi');
  await user.click(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH' }));
  const dialog = screen.getByRole('dialog');
  expect(dialog).toBeInTheDocument();
  // Disconnect the star-explorer trigger before closing the inspector.
  await user.click(screen.getByText('Tìm sao'));
  await user.click(within(dialog).getByRole('button', { name: 'Đóng thông tin' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  const reading = screen.getByRole('region', { name: 'Đọc cấu trúc lá số' });
  expect(reading.contains(document.activeElement)).toBe(true);
  expect(container.querySelector('.grid-container').contains(document.activeElement)).toBe(false);
});

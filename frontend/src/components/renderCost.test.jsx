import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach } from 'vitest';
import TuViWorkspace from './TuViWorkspace';
import TuViChart from './TuViChart';

// Render-count regression checks (counted PalaceBox renders, not timings).
const palaceRenders = vi.hoisted(() => ({ count: 0 }));
vi.mock('./PalaceBox', async importOriginal => {
  const { default: Original } = await importOriginal();
  const { memo } = await import('react');
  const Inner = Original.type ?? Original;
  const Counted = props => { palaceRenders.count += 1; return Inner(props); };
  // Keep the production memo boundary, if any, around the counter.
  return { default: Original.$$typeof === Symbol.for('react.memo') ? memo(Counted, Original.compare) : Counted };
});

const boxes = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
  cungName: index === 1 ? 'MỆNH' : `CUNG ${index + 1}`, chiName: `Chi ${index + 1}`, fullCanChi: 'X', daiHan: 6, trangSinh: 'Thai', thang: 1,
  majorStars: ['Tử Vi'], goodStars: ['Thiên Khôi', 'Văn Xương'], badStars: ['Kình Dương']
}]));
const chartData = { lunarInfo: { lunarDay: 1, lunarMonth: 1, lunarYear: 1990, canName: 'Canh', chiName: 'Ngọ' }, tuviInfo: { menh: 2, than: 12, boxes }, normalizedChart: null };
const userInfo = { name: '', day: 15, month: 6, year: 1990, hour: 9, gender: 1 };

beforeEach(() => {
  palaceRenders.count = 0;
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value() { this.setAttribute('open', ''); } },
    close: { configurable: true, value() { this.removeAttribute('open'); } }
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('does not re-render the chart workspace when an unrelated parent state changes (e.g. typing in the birth form)', () => {
  // App re-renders with the same committed chart while the user types in the form.
  const view = render(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  const initial = palaceRenders.count;
  for (let index = 0; index < 10; index += 1) view.rerender(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  console.info(`[render-cost] palace renders for 10 unrelated parent updates: ${palaceRenders.count - initial}`);
  expect(palaceRenders.count - initial).toBe(0);
});

it('re-renders only the palaces whose display changes when one palace is selected', async () => {
  const user = userEvent.setup();
  render(<TuViChart tuviInfo={chartData.tuviInfo} lunarInfo={chartData.lunarInfo} userInfo={userInfo} />);
  const initial = palaceRenders.count;
  await user.click(screen.getByRole('button', { name: /^MỆNH/ }));
  const delta = palaceRenders.count - initial;
  console.info(`[render-cost] palace renders after selecting one palace: ${delta}`);
  // Without relations only the selected palace changes.
  expect(delta).toBe(1);
});

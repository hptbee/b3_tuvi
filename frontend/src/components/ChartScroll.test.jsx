import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ChartScroll from './ChartScroll';

let observers;
class FakeResizeObserver {
  constructor(callback) { this.callback = callback; this.targets = []; observers.push(this); }
  observe(target) { this.targets.push(target); }
  disconnect() { this.targets = []; }
}
// jsdom has no layout, so each frame reports the widths a test assigns to it.
const widths = { scroll: 600, client: 600 };
const resize = (scroll, client) => {
  Object.assign(widths, { scroll, client });
  act(() => observers.forEach(observer => observer.callback([])));
};
const frame = container => container.querySelector('.chart-scroll');
const show = () => render(<>
  <ChartScroll skipTargetId="after-chart">
    <div className="grid-container"><button type="button">Tử Vi</button><button type="button">MỆNH</button></div>
  </ChartScroll>
  <h2 id="after-chart" tabIndex={-1}>Cách cục</h2>
</>);

beforeEach(() => {
  observers = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  Object.assign(widths, { scroll: 600, client: 600 });
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => widths.scroll);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => widths.client);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('skip link precedes the chart buttons and moves focus to the next section heading', async () => {
  const user = userEvent.setup(); show();
  const skip = screen.getByRole('link', { name: 'Bỏ qua lá số' });
  await user.tab();
  expect(skip).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('heading', { name: 'Cách cục' })).toHaveFocus();
  expect(window.location.hash).toBe('');
});

it('skip link gives a heading without tabindex a programmatic focus target', async () => {
  const user = userEvent.setup();
  render(<><ChartScroll skipTargetId="plain"><button type="button">Tử Vi</button></ChartScroll><h2 id="plain">Phân tích</h2></>);
  await user.click(screen.getByRole('link', { name: 'Bỏ qua lá số' }));
  const heading = screen.getByRole('heading', { name: 'Phân tích' });
  expect(heading).toHaveFocus();
  expect(heading).toHaveAttribute('tabindex', '-1');
});

it('keeps a non-overflowing frame out of the tab order and landmark list', async () => {
  const user = userEvent.setup(); const { container } = show();
  expect(frame(container)).not.toHaveAttribute('tabindex');
  expect(screen.queryByRole('region')).not.toBeInTheDocument();
  await user.tab(); await user.tab();
  expect(screen.getByRole('button', { name: 'Tử Vi' })).toHaveFocus();
});

it('becomes a focusable labelled region only while the chart overflows horizontally', async () => {
  const user = userEvent.setup(); const { container } = show();
  resize(900, 360);
  const region = screen.getByRole('region', { name: 'Lá số 12 cung, có thể cuộn ngang' });
  expect(region).toBe(frame(container));
  expect(region).toHaveAttribute('tabindex', '0');
  await user.tab(); await user.tab();
  expect(region).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Tử Vi' })).toHaveFocus();

  resize(360, 360);
  expect(frame(container)).not.toHaveAttribute('tabindex');
  expect(screen.queryByRole('region')).not.toBeInTheDocument();
});

it('watches both the frame and the board inside it, and disconnects on unmount', () => {
  const { container, unmount } = show();
  const [observer] = observers;
  expect(observer.targets).toEqual([frame(container), container.querySelector('.grid-container')]);
  unmount();
  expect(observer.targets).toEqual([]);
});

it('keeps natively focusable summary targets in the keyboard tab order', async () => {
  const user = userEvent.setup();
  render(<>
    <ChartScroll skipTargetId="chart-more-tools"><button type="button">Tử Vi</button></ChartScroll>
    <details><summary id="chart-more-tools">Khám phá thêm</summary></details>
  </>);
  await user.click(screen.getByRole('link', { name: 'Bỏ qua lá số' }));
  const summary = screen.getByText('Khám phá thêm');
  expect(summary).toHaveFocus();
  expect(summary.tabIndex).toBe(0);
  expect(summary).not.toHaveAttribute('tabindex');
});

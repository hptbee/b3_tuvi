import { act, render, screen } from '@testing-library/react';
import usePrintDisclosures from './usePrintDisclosures';

function Fixture({ excluded = true }) {
  const ref = usePrintDisclosures();
  return <>
    <details data-testid="outside"><summary>Outside</summary><p>Outside contents</p></details>
    <section className="num-results">
      <details data-testid="closed"><summary>Closed</summary><p>Source and limitations</p></details>
      <details data-testid="open" open><summary>Open</summary><p>Already open</p></details>
      <div className={excluded ? 'num-omit-print' : undefined}>
        <details data-testid="name"><summary>Name</summary><p>Private name</p></details>
      </div>
      <div ref={ref} />
    </section>
  </>;
}

const printEvent = name => act(() => window.dispatchEvent(new Event(name)));

it('temporarily opens printable details and restores their previous state after printing or cancel', () => {
  render(<Fixture />);
  const closed = screen.getByTestId('closed');
  const open = screen.getByTestId('open');
  const name = screen.getByTestId('name');
  printEvent('beforeprint');
  expect(closed.open).toBe(true);
  expect(open.open).toBe(true);
  expect(name.open).toBe(false);
  expect(screen.getByTestId('outside').open).toBe(false);
  printEvent('beforeprint');
  printEvent('afterprint');
  expect(closed.open).toBe(false);
  expect(open.open).toBe(true);
  expect(name.open).toBe(false);
  printEvent('beforeprint');
  expect(closed.open).toBe(true);
  printEvent('afterprint');
  expect(closed.open).toBe(false);
});

it('opens a name disclosure only when it is included for printing', () => {
  render(<Fixture excluded={false} />);
  const name = screen.getByTestId('name');
  printEvent('beforeprint');
  expect(name.open).toBe(true);
  printEvent('afterprint');
  expect(name.open).toBe(false);
});

it('restores temporary changes and removes listeners when unmounted during printing', () => {
  const { unmount } = render(<Fixture />);
  const closed = screen.getByTestId('closed');
  const open = screen.getByTestId('open');
  printEvent('beforeprint');
  unmount();
  expect(closed.open).toBe(false);
  expect(open.open).toBe(true);
  printEvent('beforeprint');
  expect(closed.open).toBe(false);
});

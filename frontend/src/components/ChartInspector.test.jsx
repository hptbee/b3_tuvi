import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import ChartInspector from './ChartInspector';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('resets scroll and focuses the new selection while preserving one portal', () => {
  const view = render(<ChartInspector title="A" selection="1:a" onClose={() => {}}>First</ChartInspector>);
  const panel = screen.getByRole('dialog');
  const body = panel.querySelector('.chart-inspector-body');
  body.scrollTop = 300;
  view.rerender(<ChartInspector title="B" selection="2:b" onClose={() => {}}>Second</ChartInspector>);
  expect(screen.getByRole('dialog')).toBe(panel);
  expect(body.scrollTop).toBe(0);
  expect(screen.getByRole('heading', { name: 'B' })).toHaveFocus();
  expect(panel).not.toHaveAttribute('aria-modal');
  expect(document.body.style.overflow).not.toBe('hidden');
});

it('permits native Tab and handles Escape from the chart unless a child consumed it', () => {
  const onClose = vi.fn();
  render(<ChartInspector title="A" selection="1:a" onClose={onClose}>
    <button onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation(); }}>Details</button>
  </ChartInspector>);
  const heading = screen.getByRole('heading');
  expect(fireEvent.keyDown(heading, { key: 'Tab' })).toBe(true);
  fireEvent.keyDown(screen.getByRole('button', { name: 'Details' }), { key: 'Escape' });
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('falls back safely without crashing when crypto.randomUUID is unavailable', () => {
  vi.stubGlobal('crypto', {});
  const view = render(<ChartInspector title="Cung Mệnh" selection="1:palace" onClose={() => {}}>Nội dung</ChartInspector>);
  expect(screen.getByRole('dialog')).toBeVisible();
  view.unmount();
});

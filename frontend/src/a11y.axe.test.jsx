// E-04 automated accessibility gate: axe-core over the main routes in the real App shell (jsdom).
// Matrix: docs/engineering/quality/RELEASE_QUALITY_MATRIX.md
import axe from 'axe-core';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
// Real backend engine produces the chart fixture so the UI renders the actual response shape.
import { solarToLunar } from '../../backend/src/engine/lunar.js';
import { calculateTuVi } from '../../backend/src/engine/tuviRules.mjs';
import { hourBranchIndex } from '../../backend/src/engine/hourBranch.js';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

// Rules deliberately disabled, with reasons:
// - color-contrast: needs computed layout/paint; jsdom has no rendering. Contrast is a manual/staging check.
// - region: we scan the rendered app subtree, not a whole document, so "content outside landmarks" is not meaningful.
// - scrollable-region-focusable: depends on real scroll geometry (scrollWidth/clientWidth are 0 in jsdom).
// - target-size / css-orientation-lock: layout-dependent.
const AXE_OPTIONS = {
  rules: {
    'color-contrast': { enabled: false },
    region: { enabled: false },
    'scrollable-region-focusable': { enabled: false },
    'target-size': { enabled: false },
    'css-orientation-lock': { enabled: false }
  }
};

function chartResponse() {
  const ld = solarToLunar(15, 6, 1990);
  const tuviInfo = calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(8), 1, ld.isLeapMonth);
  return { lunarInfo: ld, tuviInfo, normalizedChart: null };
}
function stubFetch() {
  vi.stubGlobal('fetch', vi.fn(async url => {
    if (String(url).endsWith('/api/charts/generate')) return { ok: true, status: 200, json: async () => structuredClone(chartResponse()) };
    return { ok: false, status: 404, json: async () => ({ ok: false, error: { code: 'NOT_FOUND', message: 'not found' } }) };
  }));
}
async function violationIdsAt(path) {
  return [...new Set((await violationsAt(path)).map(v => v.split(' ')[0]))].sort();
}
async function violationsAt(path) {
  stubFetch();
  const { container } = render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
  if (path.startsWith('/la-so?')) await screen.findByRole('heading', { name: 'Lá số đã sẵn sàng' });
  const result = await axe.run(container, AXE_OPTIONS);
  return result.violations.map(v => `${v.id} (${v.impact}): ${v.nodes.map(n => n.target.join(' ') + ' ' + n.html.slice(0, 200)).join(' | ')}`);
}

const CLEAN_ROUTES = [
  ['landing', '/'],
  ['la-so empty form', '/la-so'],
  ['la-so with rendered chart', '/la-so?day=15&month=6&year=1990&hour=8&gender=1&name=Minh'],
  ['luan-giai', '/luan-giai'],
  ['lien-he', '/lien-he']
];

// Real findings, recorded in RELEASE_QUALITY_MATRIX.md (A11Y-1..3). Components are owned by the UI owners, so each
// route's violation id set is PINNED to exactly the known finding: any new or different violation still fails.
// When the UI owners fix a finding, tighten its expectation to [] (and move the route to CLEAN_ROUTES).
const KNOWN_FINDINGS = [
  // A11Y-1: landmark-unique (moderate) - section#tinh-chi-so (aria-labelledby="num-form-heading") has the same
  // accessible name as its nested section.form-container (aria-labelledby="num-form-heading"): duplicate region name.
  ['than-so-hoc [A11Y-1 landmark-unique]', '/than-so-hoc', ['landmark-unique']],
  // A11Y-2: landmark-complementary-is-top-level (moderate) - aside.guide-note[aria-label="Dữ liệu riêng tư"] is
  // nested inside <main>/<article>; a complementary landmark must be top level.
  ['kien-thuc [A11Y-2 landmark-complementary-is-top-level]', '/kien-thuc', ['landmark-complementary-is-top-level']],
  // A11Y-3: same rule - aside.guide-note[aria-label="Trạng thái kiểm chứng"] nested inside <main>.
  ['tai-lieu [A11Y-3 landmark-complementary-is-top-level]', '/tai-lieu', ['landmark-complementary-is-top-level']]
];

describe('axe-core: zero violations on the main routes (jsdom-meaningful rules)', () => {
  it.each(CLEAN_ROUTES)('%s', async (_name, path) => {
    expect(await violationsAt(path)).toEqual([]);
  }, 30000);
  it.each(KNOWN_FINDINGS)('%s (pinned)', async (_name, path, ids) => {
    expect(await violationIdsAt(path)).toEqual(ids);
  }, 30000);
});

// E-04 automated accessibility gate: axe-core over the main routes in the real App shell (jsdom).
// Matrix: docs/engineering/quality/RELEASE_QUALITY_MATRIX.md
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import axe from 'axe-core';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { KienThuc } from './pages/Pages';
import { UNVERIFIED_SOURCE_NOTE } from './tuvi/publicProvenance';
// Real backend engine produces the chart fixture so the UI renders the actual response shape.
// Load b3Calendar.js via native Node ESM require (Node 22) so its internal readFileSync(new URL(..., import.meta.url))
// receives a real file:// URL instead of Vitest's transformed module URL.
const { convertB3, publicCalendarBlock } = createRequire(fileURLToPath(import.meta.url))(
  '../../backend/src/calendar/b3Calendar.js',
);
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
  const conversion = convertB3({ day: 15, month: 6, year: 1990 });
  if (!conversion.ok) throw new Error(`convertB3 failed in a11y fixture: ${conversion.code}`);
  const ld = { ...conversion.lunar };
  const tuviInfo = calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(8), 1, ld.isLeapMonth);
  return { lunarInfo: ld, tuviInfo, normalizedChart: null, calendar: publicCalendarBlock(conversion) };
}
function stubFetch() {
  vi.stubGlobal('fetch', vi.fn(async url => {
    if (String(url).endsWith('/api/charts/generate')) return { ok: true, status: 200, json: async () => structuredClone(chartResponse()) };
    return { ok: false, status: 404, json: async () => ({ ok: false, error: { code: 'NOT_FOUND', message: 'not found' } }) };
  }));
}
async function violationsAt(path) {
  stubFetch();
  const { container } = render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
  await screen.findByRole('heading', { level: 1 });
  if (path.startsWith('/la-so?')) {
    await screen.findByRole('heading', { name: 'Lá số đã sẵn sàng' });
    // The chart response is ready before the real lazy TuViWorkspace import.
    // Settle pending dynamic imports inside React act before scanning its DOM;
    // do not scan a Suspense placeholder or premount/mock the workspace.
    await act(async () => { await vi.dynamicImportSettled(); });
    const chartResults = within(screen.getByRole('region', { name: 'Kết quả lá số' }));
    expect(chartResults.queryByText('Đang tải…', { selector: 'p[role="status"]' })).not.toBeInTheDocument();
    await chartResults.findByRole('heading', { name: 'Không gian đọc lá số theo 11 tầng' });
  }
  const result = await axe.run(container, AXE_OPTIONS);
  return result.violations.map(v => `${v.id} (${v.impact}): ${v.nodes.map(n => n.target.join(' ') + ' ' + n.html.slice(0, 200)).join(' | ')}`);
}

const CLEAN_ROUTES = [
  ['landing', '/'],
  ['la-so empty form', '/la-so'],
  ['la-so with rendered chart', '/la-so?day=15&month=6&year=1990&hour=8&gender=1&name=Minh'],
  ['so-sanh-gio-sinh', '/so-sanh-gio-sinh'],
  ['than-so-hoc', '/than-so-hoc'],
  ['kien-thuc', '/kien-thuc'],
  ['tai-lieu', '/tai-lieu'],
  ['luan-giai', '/luan-giai'],
  ['lien-he', '/lien-he']
];

describe('axe-core: zero violations on the main routes (jsdom-meaningful rules)', () => {
  it.each(CLEAN_ROUTES)('%s', async (_name, path) => {
    expect(await violationsAt(path)).toEqual([]);
  }, 30000);

  it('kien-thuc 93-star glossary stays axe-clean with expanded major and supporting star details', async () => {
    const user = userEvent.setup();
    const client = {
      load: vi.fn(async (starId) => {
        if (starId === 'tu_vi') {
          return {
            status: 'available',
            record: {
              starId: 'tu_vi',
              displayName: 'Tử Vi',
              scope: 'general',
              publiclyReleased: true,
              provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE },
              paragraphs: ['Đoạn mẫu chính tinh trên trang tra cứu.'],
              themes: [{ key: 'quyen_uy', labelVi: 'Chủ đề cát mẫu', polarity: 'favourable', disputed: false }],
            },
          };
        }
        return {
          status: 'available',
          record: {
            kind: 'supporting',
            starId: 'kinh_duong',
            displayName: 'Kình Dương',
            scope: 'general',
            publiclyReleased: true,
            provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE },
            classification: { value: 'sat_tinh', label: 'Sát tinh', groupVi: 'Lục sát', disputed: false },
            aliases: [],
            attributes: [],
            sections: [
              { key: 'overview', titleVi: 'Tổng quan', paragraphs: ['Tổng quan phụ tinh mẫu.'] },
              { key: 'favourable', titleVi: 'Ý nghĩa cát', paragraphs: ['Ý nghĩa cát mẫu.'] },
              { key: 'unfavourable', titleVi: 'Ý nghĩa hung', paragraphs: ['Ý nghĩa hung mẫu.'] },
              { key: 'conditions', titleVi: 'Điều kiện và tương tác', paragraphs: ['Điều kiện mẫu.'] },
              { key: 'limitations', titleVi: 'Giới hạn', paragraphs: ['Giới hạn mẫu.'] },
            ],
            themes: [{ key: 'sat_khi', labelVi: 'Chủ đề phụ tinh mẫu', polarity: 'unfavourable', conditional: true, disputed: false }],
          },
        };
      }),
    };
    const { container } = render(<MemoryRouter initialEntries={['/kien-thuc']}><KienThuc client={client} /></MemoryRouter>);
    const glossary = screen.getByRole('region', { name: 'Tra cứu 93 sao Tử Vi (kiến thức chung)' });
    await user.click(within(glossary).getByRole('button', { name: /Tử Vi/ }));
    expect(await within(glossary).findByText('Đoạn mẫu chính tinh trên trang tra cứu.')).toBeVisible();
    expect((await axe.run(container, AXE_OPTIONS)).violations).toEqual([]);

    await user.click(within(glossary).getByRole('button', { name: /Kình Dương/ }));
    expect(await within(glossary).findByText('Tổng quan phụ tinh mẫu.')).toBeVisible();
    expect((await axe.run(container, AXE_OPTIONS)).violations).toEqual([]);
  }, 30000);
});

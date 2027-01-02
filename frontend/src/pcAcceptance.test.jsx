// Independent acceptance probes for PC-005 (unavailable name metrics) and PC-006 (guidance pages).
// Audit record: docs/engineering/quality/PC_ACCEPTANCE_AUDIT.md
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import NumerologyPage from './numerology/NumerologyPage';
// The real backend calculator produces the API fixtures, so the UI is exercised with the actual response shape.
import { calculateNumerology } from '../../backend/src/numerology/calculate.js';
import { PROFILE } from '../../backend/src/numerology/profile.js';
import { contentStore } from '../../backend/src/numerology/content.js';

vi.mock('./components/TuViChart', () => ({ default: () => <div data-testid="rendered-chart" /> }));
vi.mock('./components/CachCucPanel', () => ({ default: () => null }));
vi.mock('./components/StructuredAnalysis', () => ({ default: () => null }));
vi.mock('./components/ChartActions', () => ({ default: () => null }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const REFERENCE_DATE = '2026-10-20';
function realBackendFetch() {
  return vi.fn(async (url, init) => {
    if (String(url).endsWith('/api/numerology/calculate')) {
      const body = calculateNumerology(JSON.parse(init.body), REFERENCE_DATE);
      return { ok: true, status: 200, json: async () => structuredClone(body) };
    }
    return { ok: false, status: 404, json: async () => ({ ok: false, error: { code: 'NOT_FOUND', message: 'not found' } }) };
  });
}

describe('PC-005: names without vowels or consonants show explicit availability', () => {
  const NAME_METRICS = [['expression', 'Biểu đạt'], ['soulUrge', 'Linh hồn'], ['personality', 'Nhân cách'], ['maturity', 'Trưởng thành']];
  // Reason wording is asserted by topic, not by re-using the UI's own message table.
  const REASON_TOPIC = { no_vowels: /nguyên âm/i, no_consonants: /phụ âm/i };

  it.each([
    ['LY', 'no_vowels'], ['BCD', 'no_vowels'], ['Y Ý', 'no_vowels'], ['MRS', 'no_vowels'],
    ['AE', 'no_consonants'], ['Ê Ô', 'no_consonants']
  ])('name %s (%s) via the real calculator', async (name, reason) => {
    const fetch = realBackendFetch();
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    render(<NumerologyPage />);
    await user.type(screen.getByRole('spinbutton', { name: 'Ngày', exact: true }), '15');
    await user.type(screen.getByRole('spinbutton', { name: 'Tháng', exact: true }), '6');
    await user.type(screen.getByRole('spinbutton', { name: 'Năm', exact: true }), '1990');
    await user.type(screen.getByRole('textbox', { name: /Họ tên khai sinh/ }), name);
    await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
    await screen.findByRole('heading', { name: 'Các chỉ số của bạn' });

    const api = calculateNumerology(JSON.parse(fetch.mock.calls[0][1].body), REFERENCE_DATE);
    const unavailable = NAME_METRICS.filter(([id]) => api.metrics[id].status !== 'available');
    expect(unavailable.length).toBeGreaterThan(0);
    expect(unavailable.every(([id]) => api.metrics[id].reason === reason)).toBe(true);

    // No raw null/undefined/NaN leaks anywhere on the rendered report.
    expect(document.body.textContent).not.toMatch(/\bnull\b|\bundefined\b|\bNaN\b/);

    const overview = screen.getByRole('region', { name: 'Tổng quan' });
    for (const [id, label] of NAME_METRICS) {
      const card = within(overview).getByText(label, { exact: true }).closest('article');
      const shown = card.querySelector('strong').textContent.trim();
      expect(shown).not.toBe('');
      if (api.metrics[id].status === 'available') {
        expect(shown).toBe(String(api.metrics[id].value));
      } else {
        expect(shown).not.toMatch(/^\d+$/);
        expect(card.textContent).toMatch(REASON_TOPIC[reason]);
        // The detailed metric section explains the same reason and shows no number output.
        const section = screen.getByRole('article', { name: label, exact: true });
        expect(section.textContent).toMatch(REASON_TOPIC[reason]);
        expect(screen.queryByRole('status', { name: label, exact: true })).not.toBeInTheDocument();
      }
    }

    // Relationship sections: the missing metric is named with its reason; every bullet has content.
    const relations = screen.getByRole('region', { name: 'Các mối nối đã định nghĩa' });
    for (const [, label] of unavailable) expect(relations.textContent).toMatch(new RegExp(`${label}:[^;.]*${REASON_TOPIC[reason].source}`, 'i'));
    for (const item of document.querySelectorAll('.num-relations li')) expect(item.textContent.trim().length).toBeGreaterThan(5);
    // The soulUrge-personality bridge is unavailable for these names and must say so explicitly.
    expect(api.indicators.bridges.find(item => item.id === 'soulUrge-personality').status).toBe('unavailable');
    const bridge = within(screen.getByRole('region', { name: 'Chỉ số bổ sung' })).getByText('Cầu Linh hồn – Nhân cách').closest('li');
    expect(bridge.textContent).toMatch(REASON_TOPIC[reason]);
  });
});

function renderAt(path) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}
const GUIDE_ROUTES = [['/kien-thuc', 'Hiểu cách đọc kết quả'], ['/tai-lieu', 'Nguồn để đối chiếu'], ['/luan-giai', 'Hiểu trạng thái luận giải'], ['/lien-he', 'Góp ý cho dự án']];
const NOT_FOUND = 'Trang chưa có nội dung';

async function tabTo(user, element) {
  for (let i = 0; i < 80 && document.activeElement !== element; i += 1) await user.tab();
  return document.activeElement === element;
}

describe('PC-006: guidance destinations inside the real app shell', () => {
  it.each(GUIDE_ROUTES)('%s renders usable guidance, not an empty or fallback page', async (path, title) => {
    vi.stubGlobal('fetch', realBackendFetch());
    renderAt(path);
    await screen.findByRole('heading', { level: 1 });
    const main = screen.getByRole('main');
    expect(within(main).getAllByRole('heading', { level: 1 }).map(h => h.textContent)).toEqual([title]);
    expect(main.textContent).not.toContain(NOT_FOUND);
    const cards = main.querySelectorAll('article');
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) expect(card.textContent.trim().length).toBeGreaterThan(80);
  });

  it('every internal link on the guidance pages lands on a real route and calculator links open working forms (keyboard)', async () => {
    vi.stubGlobal('fetch', realBackendFetch());
    const visited = new Set();
    const destinationHeadings = new Map([
      ...GUIDE_ROUTES,
      ['/la-so', 'Lá số của bạn'],
      ['/than-so-hoc', /^Những con số\.\s*Một góc nhìn về bạn\.$/],
    ]);
    for (const [path, title] of GUIDE_ROUTES) {
      renderAt(path);
      await screen.findByRole('heading', { level: 1, name: title });
      const hrefs = [...screen.getByRole('main').querySelectorAll('a[href^="/"]')].map(a => a.getAttribute('href'));
      cleanup();
      for (const href of hrefs) {
        const user = userEvent.setup();
        renderAt(path);
        await screen.findByRole('heading', { level: 1, name: title });
        const link = [...screen.getByRole('main').querySelectorAll(`a[href="${href}"]`)][0];
        expect(await tabTo(user, link)).toBe(true);
        await user.keyboard('{Enter}');
        // A lazy route transition may retain the previous guide H1 while its
        // destination loads. Wait for the actual destination, never any H1.
        expect(destinationHeadings.has(href), `${path} -> ${href}`).toBe(true);
        await act(async () => { await vi.dynamicImportSettled(); });
        const main = screen.getByRole('main');
        expect(await within(main).findByRole('heading', { level: 1, name: destinationHeadings.get(href) })).toBeVisible();
        expect(main.textContent, `${path} -> ${href}`).not.toContain(NOT_FOUND);
        if (href === '/la-so') {
          expect(within(main).getByRole('spinbutton', { name: 'Ngày' })).toBeInTheDocument();
          expect(within(main).getByRole('button', { name: /Lập Lá Số/ })).toBeEnabled();
        }
        if (href === '/than-so-hoc') {
          expect(within(main).getByRole('heading', { name: 'Tính chỉ số của bạn', exact: true })).toBeInTheDocument();
          expect(within(main).getByRole('button', { name: 'Xem kết quả' })).toBeEnabled();
        }
        visited.add(href);
        cleanup();
      }
    }
    expect([...visited]).toEqual(expect.arrayContaining(['/la-so', '/than-so-hoc', '/tai-lieu', '/kien-thuc', '/luan-giai']));
  });

  it('a numerology calculator entry point reached from guidance computes a real report', async () => {
    vi.stubGlobal('fetch', realBackendFetch());
    const user = userEvent.setup();
    renderAt('/luan-giai');
    await user.click(await screen.findByRole('link', { name: 'Mở báo cáo Thần số học' }));
    await user.type(await screen.findByRole('spinbutton', { name: 'Ngày', exact: true }), '15');
    await user.type(screen.getByRole('spinbutton', { name: 'Tháng', exact: true }), '6');
    await user.type(screen.getByRole('spinbutton', { name: 'Năm', exact: true }), '1990');
    await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
    const expected = calculateNumerology({ birthDate: { year: 1990, month: 6, day: 15 } }, REFERENCE_DATE).metrics.lifePath.value;
    expect(await screen.findByRole('status', { name: 'Đường đời', exact: true })).toHaveTextContent(String(expected));
  });

  it('external source and feedback links are absolute https, open safely, and no email inbox is offered', async () => {
    for (const [path] of GUIDE_ROUTES) {
      renderAt(path);
      await screen.findByRole('heading', { level: 1 });
      const anchors = [...document.querySelectorAll('a[href]')];
      expect(anchors.some(a => a.getAttribute('href').startsWith('mailto:'))).toBe(false);
      expect(document.body.textContent).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
      for (const a of anchors.filter(item => /^https?:/.test(item.getAttribute('href')))) {
        expect(a.getAttribute('href')).toMatch(/^https:\/\//);
        expect(a.getAttribute('target')).toBe('_blank');
        expect(a.getAttribute('rel')).toMatch(/noopener/);
        expect(a.textContent.trim().length).toBeGreaterThan(3);
      }
      cleanup();
    }
    renderAt('/tai-lieu');
    await screen.findByRole('heading', { level: 1 });
    const sources = [...screen.getByRole('main').querySelectorAll('a[href^="https://"]')].map(a => new URL(a.href).hostname);
    expect(sources.length).toBeGreaterThanOrEqual(4);
    expect(new Set(sources)).toEqual(new Set(['www.hko.gov.hk', 'www.worldnumerology.com']));
    cleanup();
    renderAt('/lien-he');
    await screen.findByRole('heading', { level: 1 });
    expect(screen.getByRole('link', { name: /góp ý trên GitHub/ }).getAttribute('href')).toMatch(/^https:\/\/github\.com\/hptbee\/b3_tuvi\/issues\/?$/);
  });

  it('the skip link and header navigation are keyboard reachable from a guidance page', async () => {
    vi.stubGlobal('fetch', realBackendFetch());
    const user = userEvent.setup();
    renderAt('/tai-lieu');
    await screen.findByRole('heading', { level: 1 });
    await user.tab();
    expect(document.activeElement).toHaveTextContent('Đến nội dung chính');
    const nav = screen.getByRole('navigation', { name: 'Chọn lĩnh vực' });
    const knowledge = within(nav).getByRole('link', { name: 'Kiến thức' });
    expect(await tabTo(user, knowledge)).toBe(true);
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('heading', { level: 1, name: 'Hiểu cách đọc kết quả' })).toBeInTheDocument();
  });

  async function reachableFrom(start) {
    const seen = new Set([start]);
    const queue = [start];
    while (queue.length) {
      const path = queue.shift();
      renderAt(path);
      await screen.findByRole('heading', { level: 1 });
      for (const a of document.querySelectorAll('a[href^="/"]')) {
        const href = a.getAttribute('href').split(/[?#]/)[0];
        if (!seen.has(href)) { seen.add(href); queue.push(href); }
      }
      cleanup();
    }
    return seen;
  }

  it('knowledge, sources and interpretation guidance are reachable by in-app navigation from the home page', async () => {
    vi.stubGlobal('fetch', realBackendFetch());
    const reachable = await reachableFrom('/');
    for (const path of ['/kien-thuc', '/tai-lieu', '/luan-giai', '/la-so', '/than-so-hoc']) expect(reachable.has(path), path).toBe(true);
  });

  // Regression for audit defect D1: /lien-he was routed but unlinked; the footer now links it.
  it('the feedback page (/lien-he) is reachable by in-app navigation from the home page', async () => {
    vi.stubGlobal('fetch', realBackendFetch());
    const reachable = await reachableFrom('/');
    expect(reachable.has('/lien-he')).toBe(true);
  });

  it('guidance wording matches the actual numerology profile and content evidence', async () => {
    vi.stubGlobal('fetch', realBackendFetch());
    renderAt('/kien-thuc');
    await screen.findByRole('heading', { level: 1 });
    const text = screen.getByRole('main').textContent;
    expect(text).toContain(`${PROFILE.id} ${PROFILE.version}`);
    // "Y luôn là phụ âm": a name made only of Y has no vowel under the real calculator.
    expect(text).toMatch(/Y luôn là phụ âm/);
    expect(calculateNumerology({ birthDate: { year: 1990, month: 6, day: 15 }, fullName: 'Y' }, REFERENCE_DATE).metrics.soulUrge.reason).toBe('no_vowels');
    // "Số 33, thử thách 0 ... chưa có bài luận đã duyệt": the content store withholds them.
    expect(text).toMatch(/Số 33, thử thách 0/);
    for (const metric of ['lifePath', 'expression', 'soulUrge', 'personality', 'maturity']) expect(contentStore.getMeaning(metric, 33).meaning).toBeNull();
    expect(contentStore.getMeaning('challenge', 0).meaning).toBeNull();
    // Existing readings are original editorial text, not expert- or book-verified.
    expect(text).toMatch(/chưa được chuyên gia hoặc ấn bản sách xác minh/);
    const sample = contentStore.getMeaning('lifePath', 4).meaning;
    expect(sample.kind).toBe('original_editorial');
    // "cộng toàn bộ chữ số ngày sinh cho Đường đời"
    expect(PROFILE.lifePathMethod).toBe('all-date-digits');
  });
});

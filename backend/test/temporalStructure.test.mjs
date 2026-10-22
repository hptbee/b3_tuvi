// Internal lưu niên Thái Tuế palace pointer (temporalStructure.js). Structural only.
// Independent oracle: expected branches come from the published Vietnamese Tết table in
// placementReference.json `tetDates` (not from lunar.js) plus the fixed sexagenary succession; expected
// palaces come from Mệnh positions hand-derived with the classical 安命 count (month forward from Dần,
// hour back) and the palace order 命前一宮 = 父母, 命後一宮 = 兄弟 written out literally below.
// Nothing expected is read from the engine or from the module under test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { solarToLunar } from '../src/engine/lunar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { timeOverlay } from '../src/time/timeEngine.js';
import { createFortuneTimeContext } from '../src/time/timeContext.js';
import { nguyetDucBranch } from '../src/time/thienDuc.js';
import { luuThaiTuePosition, LUU_THAI_TUE_CAPABILITY_ID, LUU_THAI_TUE_PROFILE, LUU_THAI_TUE_SOURCES,
    TEMPORAL_STRUCTURE_VERSION } from '../src/time/temporalStructure.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const lines = rel => readFileSync(join(ROOT, rel), 'utf8').split(/\r?\n/);
const TZ = 'Asia/Ho_Chi_Minh';
const ORDER = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
// Han strings are assembled from pieces of at most 4 characters (project text rule); the matched text is unchanged.
const HAN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const BRANCH_CLASS = `[${HAN.join('')}]`;
const YEAR_HEADING = new RegExp(`(${BRANCH_CLASS})年太歲[併並]小限到(${BRANCH_CLASS})`, 'g');
const WORKED_EXAMPLE = ['如命在子', '宮太歲', '到子'].join('');
const palaceIdOf = b => String(ORDER.indexOf(b) + 1); // engine palace id convention (branch index), not a fortune fact
const dated = (day, month, year) => ({ view: { date: { day, month, year }, timezone: TZ }, conventions: { yearBoundary: 'lunar_new_year' } });

function natalChart(day, month, year, hourBranch, gender = 1) {
    const l = solarToLunar(day, month, year);
    return normalizeChart({ tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranch, gender, l.isLeapMonth), lunarInfo: l, input: { gender } });
}
// Natal A: born on Tết Mậu Thân (1968-01-29, lunar 1/1 per the Tết table), hour Tý.
//   Month 1 at Dần, hour Tý counts back 0 -> Mệnh Dần.
// Natal B: born on Tết Ất Sửu (1985-01-21, lunar 1/1 per the Tết table), hour Ngọ.
//   Month 1 at Dần, hour Ngọ counts back 6 -> Mệnh Thân.
const NATAL = {
    A: { year: 1968, chart: natalChart(29, 1, 1968, 1), menh: 'Dần', fn: { Dần: 'menh', Mão: 'phu_mau', Thìn: 'phuc_duc', Tị: 'dien_trach', Ngọ: 'quan_loc', Mùi: 'no_boc',
        Thân: 'thien_di', Dậu: 'tat_ach', Tuất: 'tai_bach', Hợi: 'tu_tuc', Tí: 'phu_the', Sửu: 'huynh_de' } },
    B: { year: 1985, chart: natalChart(21, 1, 1985, 7, -1), menh: 'Thân', fn: { Thân: 'menh', Dậu: 'phu_mau', Tuất: 'phuc_duc', Hợi: 'dien_trach', Tí: 'quan_loc', Sửu: 'no_boc',
        Dần: 'thien_di', Mão: 'tat_ach', Thìn: 'tai_bach', Tị: 'tu_tuc', Ngọ: 'phu_the', Mùi: 'huynh_de' } }
};

const tet = JSON.parse(readFileSync(new URL('../src/data/placementReference.json', import.meta.url), 'utf8')).tetDates.cases;

test('registered source rows and witness lines the rule rests on are present (drift guard)', () => {
    assert.deepEqual(LUU_THAI_TUE_SOURCES.map(s => s.split('#')[1]), ['TC-18', 'TC-19', 'TC-20', 'E-A9-04', 'E-A5-02', 'E-A9-03', 'L59', 'L65']);
    // Qing ws2 anchors (TSV-04): the flow-year Thai Tue is named as a palace (L59) and as the year branch in a count (L65).
    // Files use simplified characters; strings are pieces of at most 4 characters. TC-20 cites T1 p.268, which is not in the
    // repository, so only its matrix row text can be drift-tested (above).
    const ws2 = lines('docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt');
    const flowTaiSui = ['流年', '太岁'].join('');
    assert.ok(ws2[58].includes(flowTaiSui + '宫起') && ws2[58].includes('斗君'));
    assert.ok(ws2[64].includes(flowTaiSui + '上是也') && ws2[64].includes('天德') && ws2[64].includes('月德'));
    assert.ok(lines('docs/knowledge/research/vietnamese-editorial-adjudication-v1/escalations/ESCALATION_RULINGS.json').join('').includes('E-A9-03'));
    for (const s of LUU_THAI_TUE_SOURCES) assert.ok(readFileSync(join(ROOT, s.split('#')[0]), 'utf8').length > 0, s);
    const matrix = lines('docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_MATRIX.md');
    assert.ok(matrix.some(l => l.startsWith('| TC-18 |') && l.includes('thai_tue_palace') && l.includes('palace of the current year branch')));
    assert.ok(matrix.some(l => l.startsWith('| TC-19 |') && l.includes('thai_tue_vs_tieu_han')));
    assert.ok(matrix.some(l => l.startsWith('| TC-20 |') && l.includes('thai_tue_palace') && l.includes('Agrees with TC-18')));
    // One worked example (TC-18 "shown by example"): Mệnh at Tí, Thái Tuế reaches Tí. Qing IZ3 L149, Ming W1-I L156 (AI).
    assert.ok(lines('docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt')[148].includes(WORKED_EXAMPLE));
    assert.ok(lines('docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt')[155].includes('太歲到子'));
    // Both witnesses: twelve year-branch headings "year X, Thái Tuế with Tiểu hạn at palace X"; never a different palace branch.
    for (const rel of ['docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt']) {
        const text = lines(rel).join('\n').replace(/\[己\/巳\]/g, '巳');
        const pairs = [...text.matchAll(YEAR_HEADING)];
        assert.deepEqual([...new Set(pairs.map(m => m[1]))].sort(), [...HAN].sort(), rel);
        assert.ok(pairs.every(m => m[1] === m[2]), rel);
    }
    const rulings = JSON.parse(readFileSync(join(ROOT, 'docs/knowledge/research/vietnamese-editorial-adjudication-v1/escalations/ESCALATION_RULINGS.json'), 'utf8')).rulings;
    const a9 = rulings.find(r => r.id === 'E-A9-04');
    assert.ok(a9.ruling.includes('VIEWING-YEAR POINTER') && a9.ruling.includes('NEW, profile-scoped capability id') && a9.states.includes('ENGINEERING_SAFE_TO_PREPARE'));
    assert.ok(rulings.some(r => r.id === 'E-A5-02'));
});

test('hand-derived natal Mệnh matches the engine charts used as fixtures', () => {
    for (const { chart, menh, fn } of Object.values(NATAL)) {
        assert.equal(chart.palaces.find(p => p.isMenh).branchName, menh);
        for (const p of chart.palaces) assert.equal(p.functionId, fn[p.branchName], p.branchName);
    }
});

test('the published Tết table is self-consistent with the sexagenary year branch', () => {
    assert.equal(tet.length >= 9, true);
    for (const c of tet) assert.equal(c.chiName, ORDER[(((c.year - 4) % 12) + 12) % 12], `${c.year}`);
});

test('Tết boundary: view on Tết day takes the new branch, the day before keeps the previous one', () => {
    for (const c of tet) {
        const prev = new Date(Date.UTC(c.year, c.month - 1, c.day - 1));
        const before = ORDER[(ORDER.indexOf(c.chiName) + 11) % 12];
        for (const [key, n] of Object.entries(NATAL)) {
            const onTet = luuThaiTuePosition(n.chart, dated(c.day, c.month, c.year));
            if (c.year < n.year) {
                assert.deepEqual([onTet.status, onTet.reason, onTet.branch], ['INVALID_INPUT', 'VIEW_DATE_BEFORE_NATAL_YEAR', null], `${key} ${c.year}`);
                continue;
            }
            if (c.year === 1968) {
                // 1968-01-29 is a North/South calendar divergence date (TSV-13w): the date does not fix the year.
                assert.deepEqual([onTet.status, onTet.reason, onTet.branch, onTet.palaceId, onTet.functionId], ['UNRESOLVED', 'NORTH_SOUTH_CALENDAR_YEAR_DIVERGENCE', null, null, null], key);
            } else {
                assert.equal(onTet.status, 'SUPPORTED');
                assert.deepEqual([onTet.view.lunarYear, onTet.view.yearBranch, onTet.view.origin, onTet.branch, onTet.palaceId, onTet.functionId],
                    [c.year, c.chiName, 'solarToLunar', c.chiName, palaceIdOf(c.chiName), n.fn[c.chiName]], `${key} ${c.year} Tết`);
            }
            const eve = luuThaiTuePosition(n.chart, dated(prev.getUTCDate(), prev.getUTCMonth() + 1, prev.getUTCFullYear()));
            if (c.year - 1 < n.year) {
                // The day before natal Tết is the previous lunar year: no flowing year yet.
                assert.deepEqual([eve.status, eve.reason, eve.view.lunarYear, eve.branch], ['INVALID_INPUT', 'VIEW_DATE_BEFORE_NATAL_YEAR', c.year - 1, null], `${key} ${c.year} eve`);
                continue;
            }
            assert.deepEqual([eve.view.lunarYear, eve.branch, eve.palaceId, eve.functionId],
                [c.year - 1, before, palaceIdOf(before), n.fn[before]], `${key} ${c.year} eve`);
        }
    }
});

test('Vietnam-specific Tết dates (2007, 1985) are honoured, not the Chinese ones', () => {
    // Vietnamese calendar: Tết Đinh Hợi 17 Feb 2007 (China 18 Feb); Tết Ất Sửu 21 Jan 1985 (China 20 Feb).
    const n = NATAL.A;
    assert.equal(luuThaiTuePosition(n.chart, dated(17, 2, 2007)).branch, 'Hợi');
    assert.equal(luuThaiTuePosition(n.chart, dated(16, 2, 2007)).branch, 'Tuất');
    assert.equal(luuThaiTuePosition(n.chart, dated(21, 1, 1985)).branch, 'Sửu');
    assert.equal(luuThaiTuePosition(n.chart, dated(19, 2, 1985)).branch, 'Sửu');
    assert.equal(luuThaiTuePosition(n.chart, dated(20, 1, 1985)).branch, 'Tí');
    // 1968: Tết Mậu Thân on 29 Jan in the Vietnamese table (China 30 Jan); natal A is born on it.
    // Since TSV-13w the Tết day itself is UNRESOLVED (South UTC+8 calendar puts Tết on 30 Jan); the next day is Thân.
    assert.equal(luuThaiTuePosition(n.chart, dated(29, 1, 1968)).status, 'UNRESOLVED');
    assert.equal(luuThaiTuePosition(n.chart, dated(30, 1, 1968)).branch, 'Thân');
    assert.equal(luuThaiTuePosition(n.chart, dated(28, 1, 1968)).reason, 'VIEW_DATE_BEFORE_NATAL_YEAR');
});

test('twelve consecutive viewing years walk every palace once (1 July, always after Tết)', () => {
    // 2024 is Giáp Thìn (Tết table); each following year advances one branch.
    const expected = ['Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi', 'Tí', 'Sửu', 'Dần', 'Mão'];
    for (const [key, n] of Object.entries(NATAL)) {
        const seen = new Set();
        expected.forEach((b, i) => {
            const r = luuThaiTuePosition(n.chart, dated(1, 7, 2024 + i));
            assert.deepEqual([r.view.lunarYear, r.branch, r.palaceId, r.functionId], [2024 + i, b, palaceIdOf(b), n.fn[b]], `${key} ${2024 + i}`);
            seen.add(r.palaceId);
        });
        assert.equal(seen.size, 12);
    }
});

test('explicit branch path: every branch lands on its own palace; agreement with a date is enforced', () => {
    for (const b of ORDER) for (const n of Object.values(NATAL)) {
        const r = luuThaiTuePosition(n.chart, { view: { yearBranch: b } });
        assert.deepEqual([r.status, r.view.origin, r.view.lunarYear, r.branch, r.palaceId, r.functionId],
            ['SUPPORTED', 'caller_supplied_branch', null, b, palaceIdOf(b), n.fn[b]]);
        // Cross-check with the existing Nguyệt Đức placement, which the 全書 puts on the year branch itself.
        assert.equal(nguyetDucBranch(b).branch, r.branch);
    }
    const both = { view: { date: { day: 10, month: 2, year: 2024 }, yearBranch: 'Thìn', timezone: TZ }, conventions: { yearBoundary: 'lunar_new_year' } };
    assert.equal(luuThaiTuePosition(NATAL.A.chart, both).status, 'SUPPORTED');
    const clash = { ...both, view: { ...both.view, yearBranch: 'Mão' } };
    assert.deepEqual([luuThaiTuePosition(NATAL.A.chart, clash).status, luuThaiTuePosition(NATAL.A.chart, clash).reason], ['INVALID_INPUT', 'CONFLICTING_VIEW_BRANCH']);
});

test('refusals: civil year, missing identity, conventions, bad dates, malformed charts', () => {
    const c = NATAL.A.chart;
    const reasonOf = (chart, opts) => { const r = luuThaiTuePosition(chart, opts); return [r.status, r.reason]; };
    assert.deepEqual(reasonOf(c, { view: { year: 2024, timezone: TZ }, conventions: { yearBoundary: 'lunar_new_year' } }), ['INVALID_INPUT', 'CIVIL_YEAR_NOT_ACCEPTED']);
    assert.deepEqual(reasonOf(c, {}), ['INSUFFICIENT_INPUT', 'MISSING_VIEW_YEAR_IDENTITY']);
    assert.deepEqual(reasonOf(c, undefined), ['INSUFFICIENT_INPUT', 'MISSING_VIEW_YEAR_IDENTITY']);
    assert.deepEqual(reasonOf(c, null), ['INVALID_INPUT', 'INVALID_TEMPORAL_OPTIONS']);
    assert.deepEqual(reasonOf(c, { view: { date: { day: 10, month: 2, year: 2024 } }, conventions: { yearBoundary: 'lunar_new_year' } }), ['UNSUPPORTED_CONVENTION', 'TIMEZONE_UNSPECIFIED']);
    assert.deepEqual(reasonOf(c, { view: { date: { day: 10, month: 2, year: 2024 }, timezone: TZ } }), ['UNSUPPORTED_CONVENTION', 'YEAR_BOUNDARY_UNSPECIFIED']);
    assert.deepEqual(reasonOf(c, { view: { yearBranch: 'Tí', timezone: 'UTC' } }), ['UNSUPPORTED_CONVENTION', 'UNSUPPORTED_TIMEZONE']);
    assert.deepEqual(reasonOf(c, { view: { yearBranch: 'Tí' }, conventions: { yearBoundary: 'lap_xuan' } }), ['UNSUPPORTED_CONVENTION', 'UNSUPPORTED_YEAR_BOUNDARY']);
    for (const b of ['', 'Ti', 'tí', 1, null]) assert.deepEqual(reasonOf(c, { view: { yearBranch: b } }), ['INVALID_INPUT', 'INVALID_VIEW_BRANCH']);
    for (const date of [{ day: 30, month: 2, year: 2024 }, { day: 30, month: 1, year: 1200 }, { day: 1, month: 1, year: 2200 }, { day: 1, month: 1 },
        { day: 1.5, month: 1, year: 2024 }, { day: 1, month: 1, year: 2024, hour: 3 }, '2024-02-10'])
        assert.deepEqual(reasonOf(c, { view: { date, timezone: TZ }, conventions: { yearBoundary: 'lunar_new_year' } }), ['INVALID_INPUT', 'INVALID_VIEW_DATE']);
    for (const extra of [{ gender: 1 }, { majorPeriod: {} }]) assert.deepEqual(reasonOf(c, { view: { yearBranch: 'Tí' }, ...extra }), ['INVALID_INPUT', 'INVALID_TEMPORAL_OPTIONS']);
    assert.deepEqual(reasonOf(c, { view: { yearBranch: 'Tí', nominalAge: 3 } }), ['INVALID_INPUT', 'INVALID_TEMPORAL_OPTIONS']);
    const getter = { view: {} }; Object.defineProperty(getter.view, 'yearBranch', { get() { throw new Error('trap'); }, enumerable: true });
    assert.deepEqual(reasonOf(c, getter), ['INVALID_INPUT', 'INVALID_TEMPORAL_OPTIONS']);
    // Malformed natal layouts are refused, never guessed.
    const ok = { view: { yearBranch: 'Thìn' } };
    assert.deepEqual(reasonOf(null, ok), ['INVALID_INPUT', 'INVALID_NATAL_LAYOUT']);
    assert.deepEqual(reasonOf({ ...c, ok: false }, ok), ['INVALID_INPUT', 'INVALID_NATAL_LAYOUT']);
    assert.deepEqual(reasonOf({ ...c, palaces: c.palaces.slice(1) }, ok), ['INVALID_INPUT', 'INVALID_NATAL_LAYOUT']);
    const dup = structuredClone(c); dup.palaces[1].functionId = dup.palaces[0].functionId;
    assert.deepEqual(reasonOf(dup, ok), ['INVALID_INPUT', 'INVALID_NATAL_LAYOUT']);
    let reads = 0;
    const trapped = { ...c }; Object.defineProperty(trapped, 'palaces', { get() { reads++; return c.palaces; }, enumerable: true });
    assert.deepEqual(reasonOf(trapped, ok), ['INVALID_INPUT', 'INVALID_NATAL_DATA']);
    assert.equal(reads, 0);
    // A refusal still carries the closed structural contract.
    const r = luuThaiTuePosition(c, {});
    assert.deepEqual([r.branch, r.palaceId, r.functionId, r.publicFortune, r.interpretation], [null, null, null, false, null]);
});

test('output is a closed, frozen, structural DTO: ids, branches and enums only', () => {
    const r = luuThaiTuePosition(NATAL.B.chart, dated(10, 2, 2024));
    assert.deepEqual(Object.keys(r).sort(), ['boundaries', 'branch', 'conventionReasons', 'evidenceStatus', 'functionId', 'id', 'interpretation', 'interpretationStatus', 'palaceId',
        'profile', 'publicFortune', 'publicRelease', 'reason', 'sources', 'status', 'version', 'view'].sort());
    assert.deepEqual([r.version, r.id, r.profile], [TEMPORAL_STRUCTURE_VERSION, LUU_THAI_TUE_CAPABILITY_ID, LUU_THAI_TUE_PROFILE]);
    assert.deepEqual([r.publicFortune, r.interpretation, r.interpretationStatus, r.publicRelease], [false, null, 'blocked', 'withheld']);
    assert.deepEqual(r.boundaries, { yearBoundary: 'lunar_new_year', timezone: TZ, flowYearMenhRotation: 'not_applied',
        schoolVariant: 'trung_chau_not_applied', leapMonth: 'not_relevant_to_year_pointer' });
    assert.ok(Object.isFrozen(r) && Object.isFrozen(r.view) && Object.isFrozen(r.sources) && Object.isFrozen(r.boundaries));
    assert.equal(JSON.stringify(r).includes('functionLabel'), false);
    // Leap viewing month changes nothing about the year pointer (2023 has leap month 2; 4 Apr 2023 is in it).
    const leap = luuThaiTuePosition(NATAL.A.chart, dated(4, 4, 2023));
    assert.deepEqual([leap.view.lunarYear, leap.branch], [2023, 'Mão']);
});

test('non-interference: default overlay is unchanged, only the internal time context imports the module', () => {
    const chart = NATAL.A.chart;
    const overlay = timeOverlay(chart, { viewYearBranch: 'Thìn' });
    assert.deepEqual(overlay.capabilities.luu_nien, { id: 'luu_nien', status: 'blocked', reason: 'no_approved_formula', interpretation: null });
    assert.equal(JSON.stringify(overlay).includes('thai_tue'), false);
    const ctx = createFortuneTimeContext(chart, { view: { date: { day: 10, month: 2, year: 2024 }, timezone: TZ },
        conventions: { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' } });
    // Time Context V2 wires the pointer in as capability luu_thai_tue (own key); luu_nien stays blocked and the
    // pointer's own capability id is not used as a context key.
    assert.equal(Object.hasOwn(ctx.capabilities, LUU_THAI_TUE_CAPABILITY_ID), false);
    assert.equal(ctx.capabilities.luu_thai_tue.status, 'SUPPORTED');
    assert.equal(ctx.capabilities.luu_nien.status, 'BLOCKED_SOURCE');
    const src = fileURLToPath(new URL('../src/', import.meta.url));
    const walk = dir => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    const importers = walk(src).filter(p => /\.(m?js)$/.test(p) && !p.endsWith('temporalStructure.js') && /(?:from|import\(?)\s*['"][^'"]*temporalStructure\.js['"]/.test(readFileSync(p, 'utf8')));
    assert.deepEqual(importers.map(p => p.replace(/\\/g, '/').split('/src/')[1]), ['time/timeContext.js']);
});

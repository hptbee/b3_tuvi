// Calculation audit: independent-oracle checks.
// Every expected value below is derived from a written rule (an an-sao mnemonic or the
// sexagenary cycle), independent calendar references, or placementReference.json.
// Nothing is derived from engine output. See docs/engineering/quality/CALCULATION_AUDIT.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { solarToLunar } from '../src/engine/lunar.js';
import { validateChartInput } from '../src/engine/chartInput.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { getAdjacentPalaces, getOppositePalace, getPalaceByFunction, getTamHopPalaces } from '../src/engine/chartQuery.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { expectedOn } from './fixtures/b3Utc7References.mjs';
import { evaluateNormalizedFormulas } from '../src/engine/combinationMatch.js';
import { nhiHop, branchIndexRelations } from '../src/engine/palaceRelation.js';
import placementReference from '../src/data/placementReference.json' with { type: 'json' };

// ---- Independent vocabulary (literal, not imported from the engine) ----
const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']; // 0-based
const B = (name) => CHI.indexOf(name) + 1; // 1 = Tí … 12 = Hợi
const w = (x) => ((x - 1) % 12 + 12) % 12 + 1;

// Every (can, chi) pair of the sexagenary cycle, chi 1-based.
const YEARS = [];
for (let n = 0; n < 60; n++) YEARS.push({ can: n % 10, chi: (n % 12) + 1, n });

function clean(s) { return String(s).replace(/\s*\([^)]*\)\s*$/, '').trim(); }
function where(tv, name) {
    const hits = [];
    for (let i = 1; i <= 12; i++) {
        const b = tv.boxes[i];
        if ([...b.majorStars, ...b.goodStars, ...b.badStars].some((s) => clean(s) === name)) hits.push(i);
    }
    return hits;
}

// ---- Rule oracles ----
// Mệnh/Thân: Dần is month 1, count forward to the birth month; from there (as hour Tí)
// count backward to the birth hour for Mệnh, forward for Thân.
function oracleMenhThan(month, hour) {
    let p = B('Dần');
    for (let m = 1; m < month; m++) p = w(p + 1);
    let menh = p, than = p;
    for (let h = 1; h < hour; h++) { menh = w(menh - 1); than = w(than + 1); }
    return { menh, than };
}
// Ngũ Hổ Độn: stem of the Dần palace by year stem.
const DAN_STEM = { 0: 'Bính', 5: 'Bính', 1: 'Mậu', 6: 'Mậu', 2: 'Canh', 7: 'Canh', 3: 'Nhâm', 8: 'Nhâm', 4: 'Giáp', 9: 'Giáp' };
function oraclePalaceStem(yearCan, branch) {
    // Dần, Mão, … Hợi, then Tí, Sửu continue the sequence.
    const order = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2];
    return CAN[(CAN.indexOf(DAN_STEM[yearCan]) + order.indexOf(branch)) % 10];
}
// Nạp âm element of the 30 sexagenary pairs (Hải Trung Kim, Lô Trung Hỏa, …, Đại Hải Thủy).
const NAP_AM = ['Kim', 'Hỏa', 'Mộc', 'Thổ', 'Kim', 'Hỏa', 'Thủy', 'Thổ', 'Kim', 'Mộc', 'Thủy', 'Thổ', 'Hỏa', 'Mộc', 'Thủy',
    'Kim', 'Hỏa', 'Mộc', 'Thổ', 'Kim', 'Hỏa', 'Thủy', 'Thổ', 'Kim', 'Mộc', 'Thủy', 'Thổ', 'Hỏa', 'Mộc', 'Thủy'];
function sexagenaryIndex(canIdx, chi1) {
    for (let n = 0; n < 60; n++) if (n % 10 === canIdx && n % 12 === chi1 - 1) return n;
    return -1;
}
const CUC_BY_ELEMENT = { 'Thủy': 2, 'Mộc': 3, 'Kim': 4, 'Thổ': 5, 'Hỏa': 6 };
const CUC_LABEL = { 2: 'Thủy nhị cục', 3: 'Mộc tam cục', 4: 'Kim tứ cục', 5: 'Thổ ngũ cục', 6: 'Hỏa lục cục' };
function oracleCuc(yearCan, menh) {
    const stem = CAN.indexOf(oraclePalaceStem(yearCan, menh));
    return CUC_BY_ELEMENT[NAP_AM[Math.floor(sexagenaryIndex(stem, menh) / 2)]];
}
// Tử Vi: smallest x >= 0 with (day + x) divisible by cục; q = quotient; from Dần count q
// palaces (Dần = 1), then move back x if x is odd, forward x if x is even.
function oracleTuVi(day, cuc) {
    let x = 0;
    while ((day + x) % cuc !== 0) x++;
    const q = (day + x) / cuc;
    let p = w(B('Dần') + q - 1);
    p = x % 2 ? w(p - x) : w(p + x);
    return p;
}
// Thiên Phủ mirrors Tử Vi across the Dần–Thân axis.
function oracleThienPhu(tuVi) {
    const mirror = { 3: 3, 9: 9, 2: 4, 4: 2, 1: 5, 5: 1, 12: 6, 6: 12, 11: 7, 7: 11, 10: 8, 8: 10 };
    return mirror[tuVi];
}
const TUVI_SERIES = { 'Tử Vi': 0, 'Thiên Cơ': -1, 'Thái Dương': -3, 'Vũ Khúc': -4, 'Thiên Đồng': -5, 'Liêm Trinh': -8 };
const PHU_SERIES = { 'Thiên Phủ': 0, 'Thái Âm': 1, 'Tham Lang': 2, 'Cự Môn': 3, 'Thiên Tướng': 4, 'Thiên Lương': 5, 'Thất Sát': 6, 'Phá Quân': 10 };
function oracleMajors(day, cuc) {
    const tv = oracleTuVi(day, cuc), tp = oracleThienPhu(tv), out = {};
    for (const [s, o] of Object.entries(TUVI_SERIES)) out[s] = w(tv + o);
    for (const [s, o] of Object.entries(PHU_SERIES)) out[s] = w(tp + o);
    return out;
}
// "Giáp lộc đáo Dần, Ất Mão, Bính Mậu Tị, Đinh Kỷ Ngọ, Canh Thân, Tân Dậu, Nhâm Hợi, Quý Tí."
const LOC_TON = ['Dần', 'Mão', 'Tị', 'Ngọ', 'Tị', 'Ngọ', 'Thân', 'Dậu', 'Hợi', 'Tí'].map(B);
// "Giáp Mậu Canh ngưu dương, Ất Kỷ thử hầu, Bính Đinh trư kê, Nhâm Quý thỏ xà, Tân mã hổ."
// Canh = Sửu/Mùi is the engine convention (alternative Ngọ/Dần: TU_VI_SCHOOL_VARIANTS.md).
const KHOI_VIET = [['Sửu', 'Mùi'], ['Tí', 'Thân'], ['Hợi', 'Dậu'], ['Hợi', 'Dậu'], ['Sửu', 'Mùi'], ['Tí', 'Thân'], ['Sửu', 'Mùi'], ['Ngọ', 'Dần'], ['Mão', 'Tị'], ['Mão', 'Tị']]
    .map(([k, v]) => [B(k), B(v)]);
// Tứ Hóa, Vietnamese editorial convention P-VN-EDITORIAL (a2-tuhoa/TUHOA_RESOLUTION.md §1-2):
// order Lộc, Quyền, Khoa, Kỵ. Disputed cells (Canh Khoa/Kỵ, Tân Quyền, Nhâm Khoa) are kept as the convention.
const TU_HOA = [
    ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
    ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
    ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
    ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'], ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']
];
const HOA = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
// "Triệt: Giáp Kỷ Thân Dậu, Ất Canh Ngọ Mùi, Bính Tân Thìn Tị, Đinh Nhâm Dần Mão, Mậu Quý Tí Sửu."
const TRIET = [['Thân', 'Dậu'], ['Ngọ', 'Mùi'], ['Thìn', 'Tị'], ['Dần', 'Mão'], ['Tí', 'Sửu']].map((p) => p.map(B).sort((a, b) => a - b));
// Tuần: the two branches not reached by the ten stems of the year's Giáp decade.
function oracleTuan(canIdx, chi1) {
    const n = sexagenaryIndex(canIdx, chi1), start = n - canIdx, seen = new Set();
    for (let k = start; k < start + 10; k++) seen.add((k % 12) + 1);
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((b) => !seen.has(b));
}
// Tam hợp groups and the Hỏa/Linh starting palaces by year branch group.
const GROUPS = [['Dần', 'Ngọ', 'Tuất'], ['Thân', 'Tí', 'Thìn'], ['Tị', 'Dậu', 'Sửu'], ['Hợi', 'Mão', 'Mùi']].map((g) => g.map(B));
const HOA_LINH_START = [['Sửu', 'Mão'], ['Dần', 'Tuất'], ['Mão', 'Tuất'], ['Dậu', 'Tuất']].map((p) => p.map(B));
const groupOf = (chi) => GROUPS.findIndex((g) => g.includes(chi));
// Tràng Sinh starts: Thủy, Thổ at Thân; Mộc at Hợi; Kim at Tị; Hỏa at Dần.
const TRANG_SINH_START = { 2: B('Thân'), 5: B('Thân'), 3: B('Hợi'), 4: B('Tị'), 6: B('Dần') };

const isThuan = (can, gender) => (can % 2 === 0) === (gender === 1); // Dương nam / Âm nữ

test('A1 Mệnh, Thân, palace stems and Cục follow the counting rule and Nạp Âm (all stems × months × hours)', () => {
    let n = 0;
    for (let can = 0; can < 10; can++) for (let month = 1; month <= 12; month++) for (let hour = 1; hour <= 12; hour++) {
        const chi = YEARS.find((y) => y.can === can).chi;
        const tv = calculateTuVi(can, chi, 1, month, hour, 1);
        const o = oracleMenhThan(month, hour);
        assert.equal(tv.menh, o.menh); assert.equal(tv.than, o.than);
        assert.equal(tv.cucInfo, CUC_LABEL[oracleCuc(can, o.menh)], `can ${can} m ${month} h ${hour}`);
        for (let b = 1; b <= 12; b++) assert.equal(tv.boxes[b].fullCanChi.split('.')[0], oraclePalaceStem(can, b)[0]);
        n++;
    }
    assert.equal(n, 1440);
});

test('A2 the 14 major stars follow the Tử Vi / Thiên Phủ placement rule (every Cục × day 1-30)', () => {
    // One Mệnh per Cục is enough: majors depend only on (day, Cục).
    const seeds = {};
    for (let can = 0; can < 10 && Object.keys(seeds).length < 5; can++) for (let m = 1; m <= 12; m++) {
        const cuc = oracleCuc(can, oracleMenhThan(m, 1).menh);
        if (!seeds[cuc]) seeds[cuc] = { can, m };
    }
    assert.deepEqual(Object.keys(seeds).sort(), ['2', '3', '4', '5', '6']);
    for (const [cuc, { can, m }] of Object.entries(seeds)) for (let day = 1; day <= 30; day++) {
        const chi = YEARS.find((y) => y.can === can).chi;
        const tv = calculateTuVi(can, chi, day, m, 1, 1);
        for (const [star, pos] of Object.entries(oracleMajors(day, Number(cuc)))) {
            assert.deepEqual(where(tv, star), [pos], `${star} cục ${cuc} day ${day}`);
        }
    }
});

test('A3 year-stem stars: Lộc Tồn, Kình Dương, Đà La, Khôi, Việt, Tứ Hóa (60 years × 4 sample births)', () => {
    for (const { can, chi } of YEARS) for (const [day, month, hour, gender] of [[1, 1, 1, 1], [17, 6, 7, -1], [30, 12, 12, 1], [9, 3, 4, -1]]) {
        const tv = calculateTuVi(can, chi, day, month, hour, gender);
        const loc = LOC_TON[can];
        assert.deepEqual(where(tv, 'Lộc Tồn'), [loc]);
        assert.deepEqual(where(tv, 'Kình Dương'), [w(loc + 1)]);
        assert.deepEqual(where(tv, 'Đà La'), [w(loc - 1)]);
        assert.deepEqual(where(tv, 'Thiên Khôi'), [KHOI_VIET[can][0]]);
        assert.deepEqual(where(tv, 'Thiên Việt'), [KHOI_VIET[can][1]]);
        // Tứ Hóa sits in the palace of its source star, located by the independent rules.
        const { menh } = oracleMenhThan(month, hour);
        const src = {
            ...oracleMajors(day, oracleCuc(can, menh)),
            'Văn Xương': w(B('Tuất') - (hour - 1)), 'Văn Khúc': w(B('Thìn') + (hour - 1)),
            'Tả Phù': w(B('Thìn') + (month - 1)), 'Hữu Bật': w(B('Tuất') - (month - 1))
        };
        TU_HOA[can].forEach((star, i) => assert.deepEqual(where(tv, HOA[i]), [src[star]], `${CAN[can]} ${HOA[i]}`));
    }
});

test('A4 month/hour stars: Tả Hữu, Xương Khúc, Không Kiếp, Hỏa Linh (all years × months × hours, both genders)', () => {
    for (const { can, chi } of YEARS) for (let month = 1; month <= 12; month += 1) for (let hour = 1; hour <= 12; hour++) {
        if ((month + hour) % 3 !== 0) continue; // a third of the month×hour grid, all residues covered
        for (const gender of [1, -1]) {
            const tv = calculateTuVi(can, chi, 10, month, hour, gender);
            assert.deepEqual(where(tv, 'Tả Phù'), [w(B('Thìn') + month - 1)]);
            assert.deepEqual(where(tv, 'Hữu Bật'), [w(B('Tuất') - month + 1)]);
            assert.deepEqual(where(tv, 'Văn Xương'), [w(B('Tuất') - hour + 1)]);
            assert.deepEqual(where(tv, 'Văn Khúc'), [w(B('Thìn') + hour - 1)]);
            assert.deepEqual(where(tv, 'Địa Không'), [w(B('Hợi') - hour + 1)]);
            assert.deepEqual(where(tv, 'Địa Kiếp'), [w(B('Hợi') + hour - 1)]);
            // Hỏa Linh: start by year-branch group; Dương nam / Âm nữ: Hỏa forward, Linh backward; otherwise reversed.
            const [h0, l0] = HOA_LINH_START[groupOf(chi)];
            const fwd = isThuan(can, gender);
            assert.deepEqual(where(tv, 'Hỏa Tinh'), [w(fwd ? h0 + hour - 1 : h0 - hour + 1)]);
            assert.deepEqual(where(tv, 'Linh Tinh'), [w(fwd ? l0 - hour + 1 : l0 + hour - 1)]);
        }
    }
});

test('A5 Tuần, Triệt, Thái Tuế, Tràng Sinh start and Đại hạn direction', () => {
    for (const { can, chi } of YEARS) for (const gender of [1, -1]) for (const month of [1, 5, 9]) {
        const tv = calculateTuVi(can, chi, 12, month, 3, gender);
        const tuan = [], triet = [];
        for (let b = 1; b <= 12; b++) { if (tv.boxes[b].isTuan) tuan.push(b); if (tv.boxes[b].isTriet) triet.push(b); }
        assert.deepEqual(tuan, oracleTuan(can, chi), `Tuần ${CAN[can]} ${CHI[chi - 1]}`);
        assert.deepEqual(triet, TRIET[can % 5], `Triệt ${CAN[can]}`);
        assert.deepEqual(where(tv, 'Thái Tuế'), [chi]);
        const { menh } = oracleMenhThan(month, 3);
        const cuc = oracleCuc(can, menh), fwd = isThuan(can, gender);
        assert.equal(tv.boxes[TRANG_SINH_START[cuc]].trangSinh, 'Trường Sinh');
        assert.equal(tv.boxes[w(fwd ? TRANG_SINH_START[cuc] + 1 : TRANG_SINH_START[cuc] - 1)].trangSinh, 'Mộc Dục');
        assert.equal(tv.boxes[menh].daiHan, cuc);
        assert.equal(tv.boxes[w(fwd ? menh + 1 : menh - 1)].daiHan, cuc + 10);
    }
});

test('A6 palace relations: tam hợp = element triad, xung = opposite, nhị hợp pairs sum to 3 (mod 12)', () => {
    for (let b = 1; b <= 12; b++) {
        const r = branchIndexRelations(b);
        assert.deepEqual([...r.tamHop, b].sort((x, y) => x - y), [...GROUPS[groupOf(b)]].sort((x, y) => x - y));
        assert.equal(Math.abs(r.xungChieu - b), 6);
        assert.equal((nhiHop(b) + b) % 12, 3);
        assert.notEqual(nhiHop(b), b);
    }
});

test('A7 formation predicates agree with the rule oracle: Tử Phủ Đồng Cung and Cơ Nguyệt Đồng Lương', () => {
    const catalog = [{ name: 'Tử Phủ Đồng Cung' }, { name: 'Cơ Nguyệt Đồng Lương' }];
    let tuPhu = 0, coNguyet = 0, total = 0;
    for (const can of [0, 3, 6, 9]) for (let month = 1; month <= 12; month++) for (const hour of [1, 5, 9]) for (const day of [1, 6, 13, 22, 29]) {
        const chi = YEARS.find((y) => y.can === can).chi;
        const tuviInfo = calculateTuVi(can, chi, day, month, hour, 1);
        const chart = normalizeChart({ tuviInfo, lunarInfo: { lunarYear: 2000, canName: CAN[can], chiName: CHI[chi - 1], canIndex: can, chiIndex: chi, lunarDay: day, lunarMonth: month, isLeapMonth: false }, input: {} });
        const names = evaluateNormalizedFormulas(chart, catalog, { includeNonPublic: true }).map((m) => m.name);
        const { menh } = oracleMenhThan(month, hour);
        const maj = oracleMajors(day, oracleCuc(can, menh));
        const expTuPhu = maj['Tử Vi'] === menh && maj['Thiên Phủ'] === menh && [B('Dần'), B('Thân')].includes(menh);
        const triad = [menh, w(menh + 4), w(menh + 8)];
        const expCoNguyet = ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].every((s) => triad.includes(maj[s]));
        assert.equal(names.includes('Tử Phủ Đồng Cung'), expTuPhu, `Tử Phủ can ${can} m ${month} h ${hour} d ${day}`);
        assert.equal(names.includes('Cơ Nguyệt Đồng Lương'), expCoNguyet, `Cơ Nguyệt can ${can} m ${month} h ${hour} d ${day}`);
        tuPhu += expTuPhu; coNguyet += expCoNguyet; total++;
    }
    assert.ok(tuPhu > 0 && coNguyet > 0 && tuPhu < total && coNguyet < total, 'both outcomes exercised');
});

test('A8 calendar: published Tết dates and leap months (placementReference.json), year Can Chi = sexagenary of lunarYear', () => {
    for (const c of placementReference.tetDates.cases) {
        const l = solarToLunar(c.day, c.month, c.year);
        assert.deepEqual([l.lunarDay, l.lunarMonth, l.canName, l.chiName], [c.lunarDay, c.lunarMonth, c.canName, c.chiName]);
    }
    for (const c of placementReference.leapMonths.cases) {
        const l = solarToLunar(c.day, c.month, c.year);
        assert.deepEqual([l.lunarMonth, l.isLeapMonth], [c.lunarMonth, c.isLeapMonth]);
    }
    for (let y = 1200; y <= 2199; y += 7) {
        const l = solarToLunar(15, 7, y);
        const n = ((y - 4) % 60 + 60) % 60;
        assert.equal(l.lunarYear, y);
        assert.deepEqual([l.canName, l.chiName, l.canIndex, l.chiIndex], [CAN[n % 10], CHI[n % 12], n % 10, (n % 12) + 1]);
    }
});

// Scoped to the documented data base 1800-2199 (lunar.js header). Before 1800 the same check
// fails in 106 years (54 five-hex-digit year codes in TK13-TK18; L3, CALCULATION_AUDIT.md C-2),
// and before 15 Oct 1582 lunar.js reads input as Julian while this loop is proleptic Gregorian.
test('A9 calendar continuity 1800-2199: each day advances the lunar day by 1 or starts a 29/30-day month', () => {
    const d = new Date(Date.UTC(1800, 0, 1));
    let prev = null, days = 0;
    for (; d.getUTCFullYear() < 2200; d.setUTCDate(d.getUTCDate() + 1)) {
        const l = solarToLunar(d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear());
        assert.ok(l.lunarYear > 0, d.toISOString());
        if (prev) {
            if (l.lunarDay === prev.lunarDay + 1) {
                assert.equal(l.lunarMonth, prev.lunarMonth); assert.equal(l.isLeapMonth, prev.isLeapMonth);
            } else {
                assert.equal(l.lunarDay, 1, d.toISOString());
                assert.ok(prev.lunarDay === 29 || prev.lunarDay === 30, d.toISOString());
                const leapStart = l.isLeapMonth && l.lunarMonth === prev.lunarMonth;
                const next = !l.isLeapMonth && l.lunarMonth === (prev.lunarMonth % 12) + 1;
                assert.ok(leapStart || next, d.toISOString());
                if (l.lunarMonth === 1 && !l.isLeapMonth) assert.equal(l.lunarYear, prev.lunarYear + 1);
                else assert.equal(l.lunarYear, prev.lunarYear);
            }
        }
        prev = l; days++;
    }
    assert.equal(days, 146097); // 400 Gregorian years
});

test('FIX E-08 L1: out-of-range solarToLunar has no lunar date and no Can Chi (was a fake "Canh Thân")', () => {
    for (const [dd, mm, yy] of [[31, 12, 1199], [1, 1, 1200], [30, 1, 1200], [1, 1, 2200], [15, 6, 1100], [15, 6, 2500]]) {
        assert.deepEqual(solarToLunar(dd, mm, yy), {
            lunarDay: 0, lunarMonth: 0, lunarYear: 0, isLeapMonth: false,
            canName: '', chiName: '', canIndex: null, chiIndex: null
        });
    }
    // In-range boundary output is unchanged.
    assert.deepEqual(solarToLunar(31, 1, 1200), { lunarDay: 14, lunarMonth: 1, lunarYear: 1200, isLeapMonth: false, canName: 'Canh', chiName: 'Thân', canIndex: 6, chiIndex: 9 });
    assert.equal(solarToLunar(31, 12, 2199).lunarYear, 2199);
});

test('FIX E-08 L2 (Calendar V4): validateChartInput accepts exactly 1960-01-01..2199-12-31 and refuses 1200..1959 with the range code', () => {
    const v = (day, month, year) => validateChartInput({ day, month, year, hour: 5, gender: 1 });
    const RANGE = 'Ngày sinh dương lịch phải từ 01/01/1960 đến 31/12/2199';
    // The pre-V4 converter-edge dates (1-30 Jan 1200, 1199) are now simply outside the supported range.
    for (const [day, month, year] of [[1, 1, 1200], [30, 1, 1200], [31, 1, 1200], [1, 2, 1200], [1, 1, 1199], [31, 12, 1959], [1, 1, 2200]]) {
        const r = v(day, month, year);
        assert.equal(r.ok, false, `${day}/${month}/${year}`);
        assert.deepEqual(r.errors, [RANGE]);
        assert.equal(r.code, 'DATE_OUT_OF_SUPPORTED_RANGE');
    }
    assert.equal(v(1, 1, 1960).ok, true);
    assert.equal(v(1, 1, 1961).ok, true);
    assert.equal(v(31, 12, 2199).ok, true);
    // Gate and converter agree on every day of 1960 and of 2199; every day of 1959 has a converter value but the gate refuses it.
    for (const year of [1960, 2199]) {
        const d = new Date(Date.UTC(year, 0, 1));
        for (; d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
            const [dd, mm] = [d.getUTCDate(), d.getUTCMonth() + 1];
            assert.equal(v(dd, mm, year).ok, solarToLunar(dd, mm, year).lunarYear > 0, `${dd}/${mm}/${year}`);
        }
    }
    {
        const d = new Date(Date.UTC(1959, 0, 1));
        for (; d.getUTCFullYear() === 1959; d.setUTCDate(d.getUTCDate() + 1)) {
            const [dd, mm] = [d.getUTCDate(), d.getUTCMonth() + 1];
            assert.ok(solarToLunar(dd, mm, 1959).lunarYear > 0);
            assert.equal(v(dd, mm, 1959).ok, false, `${dd}/${mm}/1959`);
        }
    }
    // A non-existent date is still reported as such (no range code); a real out-of-range date with other faults keeps the code.
    assert.deepEqual(v(30, 2, 1959).errors, ['Ngày dương lịch không tồn tại']);
    assert.equal(v(30, 2, 1959).code, undefined);
    // The Phase 1 `legacyConverterRange` option (pre-V4 range 31 Jan 1200.. for time-context view dates) is gone: view dates now use
    // this same gate, and an unknown second argument changes nothing.
    assert.equal(validateChartInput({ day: 31, month: 1, year: 1200, hour: 5, gender: 1 }, { legacyConverterRange: true }).ok, false);
    assert.equal(validateChartInput.length, 1);
});

// Function-ring order is counted toward Huynh Đệ (W1-K lines 77–79 and WS2 lines 78–80,
// as cited in TEMPORAL_STRUCTURE_V1.md). Thân overlays one of these functions.
const FUNCTIONS_FROM_MENH_BACKWARD = [
    'menh', 'huynh_de', 'phu_the', 'tu_tuc', 'tai_bach', 'tat_ach',
    'thien_di', 'no_boc', 'quan_loc', 'dien_trach', 'phuc_duc', 'phu_mau',
];
// Full stage order from the modern §41 witness in the F01 source audit.
const TRANG_SINH_STAGES = [
    'Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy',
    'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng',
];
const BRANCH_HOUR_BY_CLOCK = [
    1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 1,
];

// F01 source-audit civil dates; vary the clock and sex rather than reusing saved engine charts.
// The calendar operand comes from the independent DE441 UTC+7 fixture helper.
// Leap month day 15 and the 23:00 civil day are B3 policy conformance checks.
for (const iso of [
    '1990-02-01', '1991-02-18', '1992-02-06', '1993-03-10',
    '1994-02-09', '1994-02-10', '2023-04-04', '2023-04-05',
]) {
    test(`A10 normalized chart for ${iso}: source-rule stars, 12 functional rotations and both cycle directions`, () => {
        const ref = expectedOn(iso);
        assert.equal(ref.certainty, 'DECIDED');
        const birth = ref.lunar;
        const yearIndex = ((birth.year - 4) % 60 + 60) % 60;
        const { can, chi } = YEARS[yearIndex];
        const placementMonth = birth.leap && birth.day >= 15 ? birth.month % 12 + 1 : birth.month;
        const [year, month, day] = iso.split('-').map(Number);
        const observedMenh = new Set(), observedThan = new Set();

        for (let hour = 0; hour <= 23; hour++) {
            const branchHour = BRANCH_HOUR_BY_CLOCK[hour];
            const { menh, than } = oracleMenhThan(placementMonth, branchHour);
            const cuc = oracleCuc(can, menh);
            // T1 §§8.6–8.7 and F01 supporting audit. This is a narrow placement reference;
            // it deliberately omits disputed Thiên Quý and unverified brightness.
            const expectedStars = {
                ...oracleMajors(birth.day, cuc),
                'Tả Phù': w(B('Thìn') + placementMonth - 1),
                'Hữu Bật': w(B('Tuất') - placementMonth + 1),
                'Văn Xương': w(B('Tuất') - branchHour + 1),
                'Văn Khúc': w(B('Thìn') + branchHour - 1),
                'Địa Không': w(B('Hợi') - branchHour + 1),
                'Địa Kiếp': w(B('Hợi') + branchHour - 1),
                'Lộc Tồn': LOC_TON[can],
                'Thiên Thương': w(menh - 7),
                'Thiên Sứ': w(menh - 5),
            };

            for (const gender of [1, -1]) {
                const label = `${iso} hour=${hour} gender=${gender}`;
                const parsed = validateChartInput({ year, month, day, hour, gender });
                assert.equal(parsed.ok, true, label);
                const cast = normalizedChartCastOf(parsed.value);
                assert.ok(cast?.chart.ok, label);
                const { chart } = cast;
                if (hour === 23 && gender === -1) assert.deepEqual(normalizedChartCastOf(parsed.value), cast, label);
                assert.deepEqual(chart.lunar, {
                    lunarYear: birth.year, lunarMonth: birth.month, lunarDay: birth.day, isLeapMonth: birth.leap,
                    canName: CAN[can], chiName: CHI[chi - 1], canIndex: can, chiIndex: chi,
                }, label);
                assert.equal(chart.anSaoMonth, placementMonth, label);
                assert.deepEqual(chart.cuc, { number: cuc, name: CUC_LABEL[cuc] }, label);
                assert.equal(chart.menhPalaceId, String(menh), label);
                assert.equal(chart.thanPalaceId, String(than), label);
                assert.equal(chart.palaces.length, 12, label);
                assert.deepEqual(chart.palaces.filter(palace => palace.isMenh).map(palace => palace.branchId), [menh], label);
                assert.deepEqual(chart.palaces.filter(palace => palace.isThan).map(palace => palace.branchId), [than], label);
                observedMenh.add(chart.menhPalaceId);
                observedThan.add(chart.thanPalaceId);

                const direction = isThuan(can, gender) ? 1 : -1;
                const palaceByBranch = new Map(chart.palaces.map(palace => [palace.branchId, palace]));
                for (const [step, functionId] of FUNCTIONS_FROM_MENH_BACKWARD.entries()) {
                    const branch = w(menh - step);
                    const palace = getPalaceByFunction(chart, functionId);
                    const context = `${label} ${functionId}`;
                    assert.equal(palace?.branchId, branch, context);
                    assert.equal(palace.id, String(branch), context);
                    assert.deepEqual(getTamHopPalaces(chart, palace.id).map(p => p.branchId).sort((a, b) => a - b),
                        GROUPS[groupOf(branch)].filter(partner => partner !== branch).sort((a, b) => a - b), context);
                    assert.equal(getOppositePalace(chart, palace.id)?.branchId, w(branch + 6), context);
                    assert.deepEqual(getAdjacentPalaces(chart, palace.id).map(p => p.branchId), [w(branch - 1), w(branch + 1)], context);
                    assert.equal(palaceByBranch.get(w(menh + direction * step)).daiHan, cuc + step * 10, context);
                    assert.equal(palaceByBranch.get(w(TRANG_SINH_START[cuc] + direction * step)).trangSinh,
                        TRANG_SINH_STAGES[step], context);
                }

                // F01 supporting audit: the two Quan identities occupy different source rings.
                // Thiên Không follows natal Thái Tuế and Địa Không follows the birth hour.
                const distinctIdentities = {
                    quan_phu_f9: w(chi + 4),
                    quan_phu_1ee7: w(LOC_TON[can] + direction * 11),
                    thien_khong: w(chi + 1),
                    dia_khong: expectedStars['Địa Không'],
                };
                for (const [starId, branch] of Object.entries(distinctIdentities)) {
                    assert.deepEqual(chart.byStarId[starId]?.map(star => star.palaceId), [String(branch)], `${label} ${starId}`);
                }
                const stars = chart.palaces.flatMap(palace => palace.stars);
                assert.equal(stars.filter(star => star.list === 'major').length, 14, label);
                for (const [name, branch] of Object.entries(expectedStars)) {
                    assert.deepEqual(stars.filter(star => star.canonicalName === name).map(star => star.palaceId),
                        [String(branch)], `${label} ${name}`);
                }
            }
        }
        assert.equal(observedMenh.size, 12);
        assert.equal(observedThan.size, 12);
    });
}

// Engineering invariant from PUBLIC_API_CONTRACT_V1 §1 (stateless calculation), not a new placement oracle.
// A later call or a caller editing an earlier mutable result must not alter another birth's chart.
for (const [can, chi, day, month, hour, gender, leap] of [
    [0, 1, 14, 2, 1, 1, true], [0, 1, 15, 2, 12, -1, true],
    [1, 2, 30, 12, 1, -1, false], [9, 12, 1, 1, 12, 1, false]
]) test(`calculation state isolation: stem ${can}, day ${day}, month ${month}, hour ${hour}, leap ${leap}`, () => {
    const args = [can, chi, day, month, hour, gender, leap];
    const a = calculateTuVi(...args);
    const expected = JSON.stringify(a);
    const b = calculateTuVi((can + 1) % 10, (chi % 12) + 1, 7, 8, 6, -gender, false);
    assert.equal(JSON.stringify(a), expected, 'an intervening birth cannot change A');
    // Mutate the caller-owned output at several depths, then make the same request again.
    for (const box of Object.values(b.boxes)) {
        box.majorStars.splice(0); box.goodStars.push('SYNTHETIC_CALLER_MUTATION');
        box.cungName = 'SYNTHETIC_CALLER_MUTATION';
    }
    assert.equal(JSON.stringify(a), expected, 'birth B cannot share palace arrays with A');
    const again = calculateTuVi(...args);
    assert.equal(JSON.stringify(again), expected, 'A → B → A remains byte-identical');
    assert.notEqual(again, a); assert.notEqual(again.boxes, a.boxes);
    for (let branch = 1; branch <= 12; branch++) {
        assert.notEqual(again.boxes[branch], a.boxes[branch]);
        for (const list of ['majorStars', 'goodStars', 'badStars']) assert.notEqual(again.boxes[branch][list], a.boxes[branch][list]);
    }
    a.boxes[a.menh].majorStars.splice(0);
    assert.equal(JSON.stringify(calculateTuVi(...args)), expected, 'editing A cannot poison subsequent A requests');
});

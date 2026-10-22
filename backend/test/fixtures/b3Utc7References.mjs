// Expected values for the B3 default calendar convention `b3-vietnamese-utc7/v1` (Vietnamese lunisolar calendar on
// UTC+7, owner decision OD-CAL-02) over the supported range 1960-01-01..2199-12-31 (OD-CAL-01). Calendar V4, Worker C.
// Documentation: docs/engineering/calendar/ORACLE_V4.md.
//
// Independence. Nothing here imports backend/src, the legacy converter (lunar.js) or the Meeus oracle
// (independentLunisolar.mjs). Expected lunar dates come from two kinds of evidence only:
//   1. Published Vietnamese statements: government Tết holiday notices and newspaper reports (rows below, with URL and
//      access date), plus the Vietnamese rows already transcribed in publishedCalendarReferences.mjs.
//   2. Published astronomy: the JPL Horizons DE441 instant of every new moon and principal term of 1959-09..2200-04
//      (de441Utc7Events.mjs). The UTC+7 civil day of each instant is taken from that published instant, and the calendar
//      rule below is applied to those days. The rule is written here from its statement; it is not a port of the oracle.
//
// Calendar rule (the Vietnamese rule as stated in the V3 documents; UTC+7 civil days throughout):
//   1. A month starts on the UTC+7 civil day that contains the new moon.
//   2. Month 11 is the month that contains the December solstice (principal term 270 degrees).
//   3. If 13 month starts lie from one month 11 to the next, the first month after month 11 with no principal term
//      (multiple of 30 degrees) on any of its days is the leap month; it repeats the number of the month before it.
//   4. Month 1 day 1 is Tết; months 11 and 12 belong to the lunar year that ends at the next Tết.
//
// Certainty (OD-CAL-04). Up to 2025 the UT instant uses the observed Delta T reported by Horizons, uncertainty 0.15 min
// (ORACLE_V3.md); an event is decided only beyond 1 min of midnight (the Lead's margin; in 1960-2025 only one principal
// term lies between 0.15 and 1 min, and it moves no date, so both margins give the same uncertain days; the test checks
// this). From 2026 Delta T is a prediction: Espenak & Meeus (2006) centre, +/- (8 s + 3 sigma Huber 2000).
// An event within its uncertainty of UTC+7 midnight is UNDECIDED. Every civil day whose lunar date changes when one
// undecided event is moved to the other side of midnight is an uncertain day: the adapter must flag it
// BOUNDARY_UNCERTAIN, and its value must be one of the candidates. Undecided events are moved one at a time; the test
// checks that moving all of them together changes exactly the union of those days (no interaction).

import { DE441_NEW_MOONS, DE441_TERMS, DE441_FIRST_TERM_DEGREES, DE441_ACCESS_DATE } from './de441Utc7Events.mjs';
import { publishedUt, huberSigmaSeconds } from './publishedNewMoons.mjs';

export const ACCESS_DATE = '2026-10-22';
export const CONVENTION = 'b3-vietnamese-utc7/v1';
export const SUPPORTED_RANGE = Object.freeze({ from: '1960-01-01', to: '2199-12-31' });
export const OFFSET_HOURS = 7;

/**
 * Evidence levels used by this file, in decreasing independence from any calendar algorithm.
 * Same-lineage sources (Hồ Ngọc Đức tables and their mirrors, lịch vạn niên clones) are never counted as independent.
 */
export const LEVELS = Object.freeze({
    PUBLISHED_REFERENCE: 'Official Vietnamese text: a government Tết holiday notice, read in the full notice text '
        + '(legal-database reproduction of the signed document).',
    PUBLISHED_SECONDARY: 'A national newspaper report of the official calendar or of a government notice.',
    PUBLISHED_ASTRONOMY: 'Decided by the DE441 instant with observed Delta T, 1968-2025, when UTC+7 was the civil '
        + 'calendar meridian (North Vietnam from 1968, unified Vietnam from 1976).',
    COMPUTED_FROM_PUBLISHED_ASTRONOMY: 'Decided by the DE441 instant with observed Delta T, 1960-1967. Vietnam\'s civil '
        + 'calendar then was not UTC+7 (North: UTC+8 until 1967); the value is the B3 convention, not a historical date.',
    PUBLISHED_ASTRONOMY_PREDICTED_DELTA_T: 'Decided by the DE441 dynamical-time instant and the predicted Delta T '
        + '(+/- 8 s + 3 sigma), 2026-2199. A computation, not an observation; decided only outside the interval.',
    SAME_LINEAGE: 'Hồ Ngọc Đức pages and mirrors: the legacy converter is built from his tables. Checked, never counted.'
});

// ---- civil dates <-> Julian Day Numbers (UTC civil calendar arithmetic only) -------------------------------------
const DAY_MS = 86400000;
export const jdnOf = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY_MS + 2440588; };
export const isoOf = jdn => new Date((jdn - 2440588) * DAY_MS).toISOString().slice(0, 10);
const hhmm = jd => { const local = jd + 0.5 + OFFSET_HOURS / 24, dn = Math.floor(local); let min = Math.round((local - dn) * 1440), day = dn;
    if (min === 1440) { min = 0; day += 1; } return `${isoOf(day)} ${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`; };
const utIso = jd => { const dn = Math.floor(jd + 0.5); let min = Math.round((jd + 0.5 - dn) * 1440), day = dn;
    if (min === 1440) { min = 0; day += 1; } return `${isoOf(day)}T${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}Z`; };

// ---- DE441 events ------------------------------------------------------------------------------------------------
const decode = text => text.trim().split(/\s+/).map(cell => {
    const [t, d] = cell.split('/');
    return { tt: Number(t) + 2400000, deltaTH: d === undefined ? null : Number(d) };
});
function withLocalDay(e) {
    const p = publishedUt(e.tt, e.deltaTH), { ut, deltaT } = p;
    // Observed era: the decision margin is 1 min (Lead's rule; the published instant itself is good to 0.15 min).
    const uncertaintyMin = e.deltaTH === null ? p.uncertaintyMin : Math.max(p.uncertaintyMin, 1);
    const local = ut + 0.5 + OFFSET_HOURS / 24, day = Math.floor(local), frac = local - day;
    const minutesFromMidnight = frac < 0.5 ? frac * 1440 : -(1 - frac) * 1440; // + after the midnight starting `day`, - before the next
    return Object.freeze({ ...e, ut, uncertaintyMin, deltaT, day, minutesFromMidnight,
        decided: Math.abs(minutesFromMidnight) > uncertaintyMin, utIso: utIso(ut), utc7: hhmm(ut) });
}
export const NEW_MOONS = Object.freeze(decode(DE441_NEW_MOONS).map(e => withLocalDay({ kind: 'new_moon', ...e })));
export const TERMS = Object.freeze(decode(DE441_TERMS).map((e, i) => withLocalDay({ kind: 'term', deg: (DE441_FIRST_TERM_DEGREES + 30 * i) % 360, ...e })));
export { DE441_ACCESS_DATE };

// ---- the calendar rule (pure integer logic on civil days; `dayOf` lets one event move to the other side of midnight) ----
const lastAtOrBefore = (sorted, v) => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] <= v) lo = m + 1; else hi = m; } return lo - 1; };
function assemble(dayOf = e => e.day) {
    const starts = NEW_MOONS.map(dayOf);
    const termDays = TERMS.map(dayOf).slice().sort((a, b) => a - b);
    const solstices = TERMS.filter(t => t.deg === 270).map(dayOf);
    const hasTerm = (from, to) => { const i = lastAtOrBefore(termDays, from - 1) + 1; return i < termDays.length && termDays[i] < to; };
    const months = [];
    for (let s = 0; s < solstices.length; s++) {
        const a = lastAtOrBefore(starts, solstices[s]);
        const sYear = Number(isoOf(solstices[s]).slice(0, 4));
        if (s + 1 === solstices.length) { // last solstice in the data (2199): only its month 11 is needed
            months.push({ start: starts[a], end: starts[a + 1], month: 11, leap: false, lunarYear: sYear, a });
            break;
        }
        const b = lastAtOrBefore(starts, solstices[s + 1]), count = b - a;
        let leapAt = -1;
        if (count === 13) { for (let j = a + 1; j < b; j++) if (!hasTerm(starts[j], starts[j + 1])) { leapAt = j; break; } }
        else if (count !== 12) throw new Error(`sui from ${isoOf(solstices[s])}: ${count} months`);
        let number = 11, afterTet = false;
        for (let j = a; j < b; j++) {
            const leap = j === leapAt;
            if (j > a && !leap) number = number === 12 ? 1 : number + 1;
            if (number === 1 && !leap) afterTet = true;
            months.push({ start: starts[j], end: starts[j + 1], month: number, leap, lunarYear: afterTet ? sYear + 1 : sYear, a: j });
        }
    }
    return months;
}
function lookup(months, jdn) {
    let lo = 0, hi = months.length - 1;
    if (jdn < months[0].start || jdn >= months[hi].end) throw new RangeError(`no DE441 month for ${isoOf(jdn)}`);
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (months[m].start <= jdn) lo = m; else hi = m - 1; }
    const mo = months[lo];
    return { year: mo.lunarYear, month: mo.month, day: jdn - mo.start + 1, leap: mo.leap };
}
/** The rule applied with a custom day per event, and the month lookup (exported for the joint-flip check in the test). */
export const assembleWith = assemble;
export const lunarIn = lookup;
const sameLunar = (a, b) => a.year === b.year && a.month === b.month && a.day === b.day && a.leap === b.leap;
export const showLunar = l => `${l.day}/${l.month}${l.leap ? 'L' : ''}/${l.year}`;

let memo = null;
/**
 * The DE441 UTC+7 calendar over the supported range: { months, undecided: [event + affected], uncertain: Map(jdn ->
 * { candidates, causes }) }. `affected` lists the supported civil days whose lunar date changes when that event moves.
 */
export function de441Calendar() {
    if (memo) return memo;
    const months = assemble();
    const from = jdnOf(SUPPORTED_RANGE.from), to = jdnOf(SUPPORTED_RANGE.to);
    const undecided = [];
    const uncertain = new Map();
    for (const ev of [...NEW_MOONS, ...TERMS]) {
        if (ev.decided) continue;
        const flipped = ev.minutesFromMidnight >= 0 ? ev.day - 1 : ev.day + 1;
        const alt = assemble(e => (e === ev ? flipped : e.day));
        const affected = [];
        for (let d = Math.max(from, ev.day - 420); d <= Math.min(to, ev.day + 420); d++) {
            const a = lookup(months, d), b = lookup(alt, d);
            if (!sameLunar(a, b)) {
                affected.push(d);
                const u = uncertain.get(d) ?? { candidates: [a], causes: [] };
                if (!u.candidates.some(c => sameLunar(c, b))) u.candidates.push(b);
                u.causes.push(ev.kind === 'term' ? `term ${ev.deg} ${ev.utIso}` : `new moon ${ev.utIso}`);
                uncertain.set(d, u);
            }
        }
        undecided.push(Object.freeze({ ...ev, alternativeDay: flipped, affected: Object.freeze(affected) }));
    }
    memo = Object.freeze({ months, undecided: Object.freeze(undecided), uncertain });
    return memo;
}

/** Level of a DE441-derived value on a civil day (see LEVELS). */
export const astronomyLevel = iso => (iso < '1968-01-01' ? 'COMPUTED_FROM_PUBLISHED_ASTRONOMY'
    : iso <= '2025-12-31' ? 'PUBLISHED_ASTRONOMY' : 'PUBLISHED_ASTRONOMY_PREDICTED_DELTA_T');

/** Expected value of the convention on one civil day: { lunar, certainty: 'DECIDED' | 'UNDECIDED', candidates, causes, level }. */
export function expectedOn(iso) {
    const { months, uncertain } = de441Calendar();
    const jdn = jdnOf(iso), lunar = lookup(months, jdn), u = uncertain.get(jdn);
    return { solar: iso, lunar, certainty: u ? 'UNDECIDED' : 'DECIDED', candidates: u ? u.candidates : [lunar], causes: u ? u.causes : [], level: astronomyLevel(iso) };
}

// ---- published Vietnamese statements (read 2026-10-22 as web pages; quotes at most 15 words) --------------------------
/** Sources of the statements below. Level PUBLISHED_REFERENCE only where the notice text itself was read. */
export const SOURCES = Object.freeze({
    NOTICE_4713_2011: { level: 'PUBLISHED_REFERENCE', url: 'https://luatvietnam.vn/lao-dong/thong-bao-4713-tb-bldtbxh-bo-lao-dong-thuong-binh-va-xa-hoi-67169-d6.html',
        title: 'Thông báo 4713/TB-BLĐTBXH (30/12/2011), Bộ Lao động - Thương binh và Xã hội: hoán đổi ngày nghỉ Tết Âm lịch 2012',
        quote: 'Nghỉ ngày Thứ Sáu, 27/01/2012 (tức ngày mùng 5 tháng giêng năm Nhâm Thìn)' },
    NOTICE_5083_2013: { level: 'PUBLISHED_REFERENCE', url: 'https://hethongphapluat.com/announcement-no-5083-tb-bldtbxh-dated-december-23-2013-days-off-during-tet-holiday-and-swapping-of-days-off-during-public-holidays-in-2014.html',
        title: 'Thông báo 5083/TB-BLĐTBXH (23/12/2013), Bộ Lao động - Thương binh và Xã hội: nghỉ Tết Âm lịch 2014',
        quote: 'đến hết ngày 06 tháng Giêng năm Giáp Ngọ' },
    NOTICE_4659_2015: { level: 'PUBLISHED_REFERENCE', url: 'https://hoatieu.vn/phap-luat/thong-bao-4659-tb-ldtbxh-ve-viec-nghi-le-tet-nam-2016-cua-can-bo-cong-chuc-101580',
        title: 'Thông báo 4659/TB-BLĐTBXH (13/11/2015), Bộ Lao động - Thương binh và Xã hội: nghỉ lễ, Tết năm 2016',
        quote: 'tức từ ngày 28 tháng Chạp năm Ất Mùi' },
    NOTICE_4699_2016: { level: 'PUBLISHED_REFERENCE', url: 'https://hoatieu.vn/phap-luat/thong-bao-4699-tb-ldtbxh-ve-nghi-tet-am-lich-nam-2017-doi-voi-can-bo-cong-vien-chuc-va-nguoi-lao-dong-118145',
        title: 'Thông báo 4699/TB-LĐTBXH (24/11/2016), Bộ Lao động - Thương binh và Xã hội: nghỉ Tết Âm lịch 2017',
        quote: 'ngày 29/01/2017 (tức là ngày mùng 1 và mùng 2 Tết Âm lịch)' },
    NOTICE_5427_2017: { level: 'PUBLISHED_REFERENCE', url: 'https://hethongphapluat.com/notice-no-5427-tb-ldtbxh-dated-december-22-2017.html',
        title: 'Thông báo 5427/TB-LĐTBXH (22/12/2017), Bộ Lao động - Thương binh và Xã hội: nghỉ Tết Âm lịch 2018',
        quote: 'đến hết ngày mùng 5 tháng Giêng năm Mậu Tuất' },
    NOTICE_4544_2019: { level: 'PUBLISHED_REFERENCE', url: 'https://luatvietnam.vn/lao-dong/thong-bao-4544-tb-ldtbxh-177775-d6.html',
        title: 'Thông báo 4544/TB-LĐTBXH (25/10/2019), Bộ Lao động - Thương binh và Xã hội: nghỉ Tết Âm lịch 2020',
        quote: 'tức là từ ngày 29 tháng Chạp năm Kỷ Hợi' },
    NOTICE_5034_2022: { level: 'PUBLISHED_REFERENCE', url: 'https://hoatieu.vn/phap-luat/lich-nghi-tet-am-lich-va-quoc-khanh-204693',
        title: 'Thông báo 5034/TB-LĐTBXH (07/12/2022), Bộ Lao động - Thương binh và Xã hội: nghỉ Tết Âm lịch và Quốc khánh 2023',
        quote: 'từ thứ Sáu ngày 20/01/2023 Dương lịch (tức ngày 29 tháng Chạp năm Nhâm Dần)' },
    BAOPHAPLUAT_2011: { level: 'PUBLISHED_SECONDARY', url: 'https://baophapluat.vn/nghi-tet-nguyen-dan-tan-mao-8-ngay-post129886.html',
        title: 'Nghỉ Tết Nguyên đán Tân Mão 8 ngày (Báo Pháp Luật Việt Nam, 05/01/2011)',
        quote: 'được nghỉ từ ngày 30 tháng Chạp năm Canh Dần' },
    TIENPHONG_2012: { level: 'PUBLISHED_SECONDARY', url: 'https://tienphong.vn/xa-hoi/601552/Tet-Am-lich-duoc-nghi-9-ngay-tpp.html',
        title: 'Tết Âm lịch, được nghỉ 9 ngày (Tiền Phong, 24/11/2012)',
        quote: 'được nghỉ liền 9 ngày từ 9-2-2013 (tức 29 tháng Chạp) đến hết 17-2-2013' },
    BAODAUTU_2014: { level: 'PUBLISHED_SECONDARY', url: 'https://baodautu.vn/lich-nghi-cac-ngay-le-tet-nam-2015-d806.html',
        title: 'Lịch nghỉ các ngày lễ, Tết năm 2015 (Báo Đầu tư, 12/12/2014)',
        quote: 'tới hết mùng 3 tháng Giêng năm Ất Mùi' },
    VNBUSINESS_2018: { level: 'PUBLISHED_SECONDARY', url: 'https://vnbusiness.vn/lich-nghi-tet-duong-lich-tet-nguyen-dan-2019.html',
        title: 'Lịch nghỉ Tết Dương lịch, Tết Nguyên đán 2019 (VnBusiness, 09/11/2018)',
        quote: 'đến hết ngày mùng 6 tháng Giêng năm Kỷ Hợi' },
    LSVN_2021: { level: 'PUBLISHED_SECONDARY', url: 'https://lsvn.vn/thu-tuong-chot-lich-nghi-tet-am-lich-chinh-thuc-nam-2021-a88128.html',
        title: 'Thủ tướng "chốt" lịch nghỉ Tết Âm lịch chính thức năm 2021 (Luật sư Việt Nam, 05/01/2021)',
        quote: 'tức ngày 29 tháng Chạp năm Canh Tý' },
    VNECONOMY_2022: { level: 'PUBLISHED_SECONDARY', url: 'https://vneconomy.vn/tet-am-lich-nam-2022-duoc-nghi-9-ngay.htm',
        title: 'Tết Âm lịch năm 2022 được nghỉ 9 ngày (VnEconomy, 17/01/2022)',
        quote: 'đến hết ngày mùng 4 tháng Giêng năm Nhâm Dần' },
    CAFEF_2026: { level: 'PUBLISHED_SECONDARY', url: 'https://cafef.vn/bo-noi-vu-thong-bao-chi-tiet-lich-nghi-tet-am-lich-quoc-khanh-2027-188261010120450778.chn',
        title: 'Bộ Nội vụ thông báo chi tiết lịch nghỉ Tết âm lịch, Quốc khánh 2027 (CafeF, 10/10/2026)',
        quote: 'từ thứ Năm ngày 4/2/2027 dương lịch (tức ngày 28 tháng chạp năm Bính Ngọ)' }
});

const L = (year, month, day, leap = false) => Object.freeze({ year, month, day, leap });
/** Explicit solar = lunar statements in the sources above (lunar year = Gregorian year in which that lunar year begins). */
export const NOTICE_STATEMENTS = Object.freeze([
    ['BAOPHAPLUAT_2011', '2011-01-31', L(2010, 12, 28), '28 Tết'],
    ['BAOPHAPLUAT_2011', '2011-02-01', L(2010, 12, 29), '29 Tết'],
    ['BAOPHAPLUAT_2011', '2011-02-02', L(2010, 12, 30), '30 tháng Chạp năm Canh Dần'],
    ['BAOPHAPLUAT_2011', '2011-02-05', L(2011, 1, 3), 'mùng 3 tháng Giêng năm Tân Mão'],
    ['BAOPHAPLUAT_2011', '2011-02-07', L(2011, 1, 5), 'mùng 5 Tết'],
    ['BAOPHAPLUAT_2011', '2011-04-11', L(2011, 3, 9), 'mùng 9 tháng 3 âm lịch'],
    ['BAOPHAPLUAT_2011', '2011-04-12', L(2011, 3, 10), 'mùng 10 tháng 3 âm lịch (Giỗ Tổ)'],
    ['NOTICE_4713_2011', '2012-01-27', L(2012, 1, 5), 'mùng 5 tháng giêng năm Nhâm Thìn'],
    ['NOTICE_4713_2011', '2012-02-04', L(2012, 1, 13), '13 tháng giêng năm Nhâm Thìn'],
    ['TIENPHONG_2012', '2013-02-09', L(2012, 12, 29), '29 tháng Chạp'],
    ['TIENPHONG_2012', '2013-02-15', L(2013, 1, 6), 'mồng 6 tháng Giêng'],
    ['TIENPHONG_2012', '2013-02-17', L(2013, 1, 8), '8 tháng Giêng'],
    ['TIENPHONG_2012', '2013-02-23', L(2013, 1, 14), '14 tháng Giêng'],
    ['NOTICE_5083_2013', '2014-01-28', L(2013, 12, 28), '28 tháng Chạp năm Quý Tỵ'],
    ['NOTICE_5083_2013', '2014-02-05', L(2014, 1, 6), '06 tháng Giêng năm Giáp Ngọ'],
    ['BAODAUTU_2014', '2015-02-15', L(2014, 12, 27), '27 tháng Chạp năm Giáp Ngọ'],
    ['BAODAUTU_2014', '2015-02-17', L(2014, 12, 29), '29 tháng Chạp năm Giáp Ngọ'],
    ['BAODAUTU_2014', '2015-02-21', L(2015, 1, 3), 'mùng 3 tháng Giêng năm Ất Mùi'],
    ['BAODAUTU_2014', '2015-02-23', L(2015, 1, 5), 'mùng 5 tháng Giêng năm Ất Mùi'],
    ['NOTICE_4659_2015', '2016-02-06', L(2015, 12, 28), '28 tháng Chạp năm Ất Mùi'],
    ['NOTICE_4659_2015', '2016-02-07', L(2015, 12, 29), '29 tháng Chạp năm Ất Mùi'],
    ['NOTICE_4659_2015', '2016-02-11', L(2016, 1, 4), '04 tháng Giêng năm Bính Thân'],
    ['NOTICE_4659_2015', '2016-02-14', L(2016, 1, 7), '07 tháng Giêng năm Bính Thân'],
    ['NOTICE_4699_2016', '2017-01-26', L(2016, 12, 29), '29 tháng Chạp năm Bính Thân'],
    ['NOTICE_4699_2016', '2017-01-28', L(2017, 1, 1), 'mùng 1 Tết Âm lịch'],
    ['NOTICE_4699_2016', '2017-01-29', L(2017, 1, 2), 'mùng 2 Tết Âm lịch'],
    ['NOTICE_4699_2016', '2017-01-31', L(2017, 1, 4), 'mùng 4 Tết Âm lịch'],
    ['NOTICE_4699_2016', '2017-02-01', L(2017, 1, 5), 'mùng 5 tháng Giêng năm Đinh Dậu'],
    ['NOTICE_5427_2017', '2018-02-14', L(2017, 12, 29), '29 tháng Chạp năm Đinh Dậu'],
    ['NOTICE_5427_2017', '2018-02-17', L(2018, 1, 2), 'Mùng 2 Tết Âm lịch'],
    ['NOTICE_5427_2017', '2018-02-18', L(2018, 1, 3), 'Mùng 3 Tết Âm lịch'],
    ['NOTICE_5427_2017', '2018-02-20', L(2018, 1, 5), 'mùng 5 tháng Giêng năm Mậu Tuất'],
    ['VNBUSINESS_2018', '2019-02-02', L(2018, 12, 28), '28 tháng Chạp năm Mậu Tuất'],
    ['VNBUSINESS_2018', '2019-02-10', L(2019, 1, 6), 'mùng 6 tháng Giêng năm Kỷ Hợi'],
    ['NOTICE_4544_2019', '2020-01-23', L(2019, 12, 29), '29 tháng Chạp năm Kỷ Hợi'],
    ['NOTICE_4544_2019', '2020-01-25', L(2020, 1, 1), 'Mùng 1 Tết Âm lịch'],
    ['NOTICE_4544_2019', '2020-01-26', L(2020, 1, 2), 'Mùng 2 Tết Âm lịch'],
    ['NOTICE_4544_2019', '2020-01-28', L(2020, 1, 4), 'Mùng 4 Tết Âm lịch'],
    ['NOTICE_4544_2019', '2020-01-29', L(2020, 1, 5), 'mùng 5 tháng Giêng năm Canh Tý'],
    ['LSVN_2021', '2021-02-10', L(2020, 12, 29), '29 tháng Chạp năm Canh Tý'],
    ['LSVN_2021', '2021-02-16', L(2021, 1, 5), 'mùng 5 tháng Giêng năm Tân Sửu'],
    ['VNECONOMY_2022', '2022-01-31', L(2021, 12, 29), '29 tháng Chạp năm Tân Sửu'],
    ['VNECONOMY_2022', '2022-02-04', L(2022, 1, 4), 'mùng 4 tháng Giêng năm Nhâm Dần'],
    ['NOTICE_5034_2022', '2023-01-20', L(2022, 12, 29), '29 tháng Chạp năm Nhâm Dần'],
    ['NOTICE_5034_2022', '2023-01-26', L(2023, 1, 5), 'mùng 5 tháng Giêng năm Quý Mão'],
    ['CAFEF_2026', '2027-02-04', L(2026, 12, 28), '28 tháng chạp năm Bính Ngọ'],
    ['CAFEF_2026', '2027-02-10', L(2027, 1, 5), 'mùng 5 tháng giêng năm Đinh Mùi']
].map(([source, solar, lunar, says]) => Object.freeze({ id: `${source}:${solar}`, source, solar, lunar, says,
    level: SOURCES[source].level, url: SOURCES[source].url })));

// ---- (c) the four 1960-1967 months where UTC+7 and the legacy converter (UTC+8 before 1968) differ --------------------
/**
 * Hand-checked against the DE441 instant of the month's new moon (and of the next one, which falls on the same civil day
 * at UTC+7 and UTC+8, so the span ends there). Level COMPUTED_FROM_PUBLISHED_ASTRONOMY: UTC+7 was not Vietnam's civil
 * calendar meridian then; these are the B3 convention's values. `firstDay`..`lastDay` is the span (30 days each).
 */
export const CHANGED_MONTHS_1960_1967 = Object.freeze([
    { id: 'changed_1961_m4', newMoonUt: '1961-05-14T16:54Z', utc7: '1961-05-14 23:54', utc8: '1961-05-15 00:54',
        firstDay: '1961-05-14', lastDay: '1961-06-12', month: L(1961, 4, 1), length: 30, nextMonthStart: '1961-06-13' },
    { id: 'changed_1964_m9', newMoonUt: '1964-10-05T16:20Z', utc7: '1964-10-05 23:20', utc8: '1964-10-06 00:20',
        firstDay: '1964-10-05', lastDay: '1964-11-03', month: L(1964, 9, 1), length: 30, nextMonthStart: '1964-11-04' },
    { id: 'changed_1965_tet', newMoonUt: '1965-02-01T16:36Z', utc7: '1965-02-01 23:36', utc8: '1965-02-02 00:36',
        firstDay: '1965-02-01', lastDay: '1965-03-02', month: L(1965, 1, 1), length: 30, nextMonthStart: '1965-03-03' },
    { id: 'changed_1967_m11', newMoonUt: '1967-12-01T16:10Z', utc7: '1967-12-01 23:10', utc8: '1967-12-02 00:10',
        firstDay: '1967-12-01', lastDay: '1967-12-30', month: L(1967, 11, 1), length: 30, nextMonthStart: '1967-12-31' }
].map(Object.freeze));

// ---- (d) specifically requested years: hand-written expectations, each re-derived by the test from DE441 -------------
/**
 * 1985: the one-month offset from China. The December solstice of 1984 is 1984-12-21 16:23 UT = 23:23 UTC+7 (00:23 on
 * 12-22 at UTC+8) and the new moon of 1984-12-22 is at 11:47 UT, so at UTC+7 the solstice falls in the month that
 * started 1984-11-23 (month 11) and the 12-22 month is month 12; at UTC+8 the solstice day is the new-moon day, so the
 * 12-22 month is month 11 and China inserts leap 10 in 1984. At UTC+7 the 1984-85 sui has 13 months and the first
 * month without a principal term after month 11 starts 1985-03-21: leap month 2. 2007: Tết new moon 2007-02-17 16:14 UT
 * = 23:14 UTC+7 (00:14 on 02-18 at UTC+8), so Vietnamese Tết is one day before the Chinese one.
 */
export const REQUESTED_YEAR_ROWS = Object.freeze([
    ['y1984_m11', '1984-11-23', L(1984, 11, 1)], ['y1984_solstice_day', '1984-12-21', L(1984, 11, 29)],
    ['y1984_m12', '1984-12-22', L(1984, 12, 1)], ['y1985_tet_eve', '1985-01-20', L(1984, 12, 30)],
    ['y1985_tet', '1985-01-21', L(1985, 1, 1)], ['y1985_m2', '1985-02-20', L(1985, 2, 1)],
    ['y1985_leap2', '1985-03-21', L(1985, 2, 1, true)], ['y1985_leap2_end', '1985-04-19', L(1985, 2, 30, true)],
    ['y1985_m3', '1985-04-20', L(1985, 3, 1)], ['y2007_tet_eve', '2007-02-16', L(2006, 12, 29)],
    ['y2007_tet', '2007-02-17', L(2007, 1, 1)], ['y2007_d2', '2007-02-18', L(2007, 1, 2)],
    ['y2006_m6', '2006-06-25', L(2006, 6, 1)]
].map(([id, solar, lunar]) => Object.freeze({ id, solar, lunar, level: astronomyLevel(solar) })));

// ---- generated DE441 rows: (b) Tết transitions, leap-month boundaries, near-midnight new moons -------------------------
/** Minutes from UTC+7 midnight under which a decided new moon is listed as a near-midnight row. */
export const NEAR_MIDNIGHT_LIST_MIN = 30;
/**
 * Rows derived from the DE441 calendar: for every lunar year 1960-2199 its Tết and the day before; for every leap month
 * its first day and the day before; for every new moon within NEAR_MIDNIGHT_LIST_MIN of UTC+7 midnight (decided or not)
 * the civil day before and after that midnight. Each row: { id, kind, solar, lunar, level, certainty, candidates, basis }.
 */
export function generatedRows() {
    const { months } = de441Calendar();
    const from = jdnOf(SUPPORTED_RANGE.from), to = jdnOf(SUPPORTED_RANGE.to);
    const rows = new Map();
    const add = (kind, jdn, basis) => {
        if (jdn < from || jdn > to) return;
        const solar = isoOf(jdn), id = `${kind}:${solar}`;
        if (!rows.has(id)) rows.set(id, Object.freeze({ id, kind, ...expectedOn(solar), basis }));
    };
    for (const m of months) {
        const ev = NEW_MOONS[m.a];
        const basis = `new moon ${ev.utIso} = ${ev.utc7} UTC+7`;
        if (m.month === 1 && !m.leap) { add('tet', m.start, basis); add('tet_eve', m.start - 1, basis); }
        if (m.leap) { add('leap_start', m.start, basis); add('leap_eve', m.start - 1, basis); }
    }
    for (const ev of NEW_MOONS) {
        if (Math.abs(ev.minutesFromMidnight) >= NEAR_MIDNIGHT_LIST_MIN) continue;
        const after = ev.minutesFromMidnight >= 0 ? ev.day : ev.day + 1; // first civil day after the nearby midnight
        const basis = `new moon ${ev.utIso} = ${ev.utc7} UTC+7, ${ev.minutesFromMidnight.toFixed(1)} min from midnight, +/- ${ev.uncertaintyMin.toFixed(2)}`;
        add('near_midnight_before', after - 1, basis);
        add('near_midnight_after', after, basis);
    }
    return [...rows.values()];
}

// ---- refined instants of the new moons within 1.5 min of UTC+7 midnight ------------------------------------------------
/** Window half-width (days) of the refined Horizons samples: 0.0005 d = 43.2 s. */
export const REFINED_STEP_DAYS = 0.0005;
/**
 * Every new moon of 1959-2200 whose DE441 instant is within 1.5 min of UTC+7 midnight, re-sampled from the Horizons API
 * (same query as de441Utc7Events.mjs, TLIST = t0 - 0.0005, t0, t0 + 0.0005) to remove the interpolation error of the
 * 0.02 d window. Row: [t0 (JD TT), moon lon x3, sun lon x3, TDB-UT seconds at t0], as in publishedNewMoons.mjs.
 * Measured: the 0.02 d roots differ from these by at most 0.42 s, so the 0.15 min observed-era bound is not driven by
 * interpolation. `status` is the decision under the published margin of the instant's era (1 min up to 2025, as requested
 * by the Lead; +/- (8 s + 3 sigma) after 2025). The test recomputes `secondsFromMidnight` from the samples.
 */
export const NEAR_MIDNIGHT_REFINED = Object.freeze([
    { id: 'nm_1967_07_07', row: [2439679.20881, 104.8785153, 104.8851635, 104.8918117, 104.8847407, 104.8852177, 104.8856946, 37.929714],
        secondsFromMidnight: 3.6, status: 'UNDECIDED', nominalMonthStart: '1967-07-08', alternativeMonthStart: '1967-07-07',
        note: 'DE441 puts the conjunction 3.6 s AFTER UTC+7 midnight (1967-07-08 00:00:04), so the nominal month start is 07-08, '
            + 'which is also the legacy (UTC+8) day. The Meeus oracle puts it 0.04 min BEFORE midnight (07-07): the oracle\'s '
            + 'nominal value is wrong here, but 3.6 s is inside the 1 min margin, so the day is recorded as undecided, not as a correction.' },
    { id: 'nm_1998_09_20', row: [2451077.2101, 177.5239909, 177.5300145, 177.5360381, 177.5295064, 177.5299953, 177.5304841, 63.182394],
        secondsFromMidnight: 89.3, status: 'DECIDED', nominalMonthStart: '1998-09-21', alternativeMonthStart: null,
        note: '1.49 min after UTC+7 midnight with observed Delta T: decided under the 1 min margin.' },
    { id: 'nm_2054_05_07', row: [2471395.20984, 47.3637202, 47.3705024, 47.3772846, 47.3699666, 47.3704508, 47.370935, 69.185395],
        secondsFromMidnight: 27.9, status: 'UNDECIDED', nominalMonthStart: '2054-05-08', alternativeMonthStart: '2054-05-07',
        note: '0.47 min after midnight; predicted Delta T interval +/- 1.01 min (2054).' },
    { id: 'nm_2072_12_09', row: [2478186.20909, 258.4658228, 258.4726213, 258.4794196, 258.4721496, 258.4726578, 258.473166, 69.183308],
        secondsFromMidnight: -75.7, status: 'UNDECIDED', nominalMonthStart: '2072-12-09', alternativeMonthStart: '2072-12-10',
        note: '1.26 min before midnight; interval +/- 1.54 min (2072).' },
    { id: 'nm_2077_11_15', row: [2479988.21, 233.965259, 233.971354, 233.977449, 233.9708199, 233.9713237, 233.9718275, 69.182736],
        secondsFromMidnight: -8.4, status: 'UNDECIDED', nominalMonthStart: '2077-11-15', alternativeMonthStart: '2077-11-16',
        note: '0.14 min before midnight; interval +/- 1.71 min (2077).' },
    { id: 'nm_2085_10_18', row: [2482882.21001, 206.0308948, 206.0371205, 206.0433462, 206.0366567, 206.0371532, 206.0376498, 69.182413],
        secondsFromMidnight: -24.8, status: 'UNDECIDED', nominalMonthStart: '2085-10-18', alternativeMonthStart: '2085-10-19',
        note: '0.41 min before midnight; interval +/- 1.98 min (2085).' },
    { id: 'nm_2150_05_26', row: [2506477.21173, 65.479608, 65.4871783, 65.4947487, 65.486629, 65.4871098, 65.4875905, 69.18508],
        secondsFromMidnight: -36.3, status: 'UNDECIDED', nominalMonthStart: '2150-05-26', alternativeMonthStart: '2150-05-27',
        note: '0.60 min before midnight; interval +/- 4.69 min (2150).' },
    { id: 'nm_2153_10_17', row: [2507717.21315, 204.5655216, 204.5730972, 204.5806728, 204.5725925, 204.5730883, 204.573584, 69.182382],
        secondsFromMidnight: 79.6, status: 'UNDECIDED', nominalMonthStart: '2153-10-18', alternativeMonthStart: '2153-10-17',
        note: '1.33 min after midnight; interval +/- 4.84 min (2153).' },
    { id: 'nm_2175_01_22', row: [2515484.21249, 302.5070493, 302.514162, 302.5212747, 302.5136762, 302.5141853, 302.5146945, 69.184448],
        secondsFromMidnight: -24.1, status: 'UNDECIDED', nominalMonthStart: '2175-01-22', alternativeMonthStart: '2175-01-23',
        note: 'Tết 2175. 0.40 min before midnight; interval +/- 5.95 min (2175). AstroPixels (newer Delta T prediction) gives 17:02 UT, i.e. 01-23.' }
].map(Object.freeze));
/** Margin (minutes) that decides an observed-era (1960-2025) event, as requested by the Lead; the fixture's own bound is 0.15. */
export const OBSERVED_ERA_DECISION_MARGIN_MIN = 1;

/** Uncertainty interval (minutes) of a post-2025 instant under the prediction model, for the ORACLE_V4 evaluation. */
export const predictedUncertaintyMin = year => (8 + 3 * huberSigmaSeconds(year)) / 60;

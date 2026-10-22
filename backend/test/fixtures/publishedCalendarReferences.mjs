// Published calendar references, transcribed by hand from web pages read on 2026-10-22.
// Nothing here is computed: no astronomy, no output of backend/src/engine/lunar.js, no AI recall.
// Each dated fact names its source (URL, title, access date) and an independence level.
// Evidence and verdicts: docs/engineering/calendar/VN_HISTORICAL_CALENDAR_V3.md.
//
// Independence levels (see the doc, section 0):
//   PUBLISHED_REFERENCE        a dated calendar published by an institution
//   PUBLISHED_SECONDARY        a paper, article or news report
//   SAME_LINEAGE_AS_CONVERTER  Ho Ngoc Duc's pages (the converter is built from his tables)
// COMPUTED_ASTRONOMY and AI_RECALL are never used as references in this file.

export const ACCESS_DATE = '2026-10-22';
export const LEVELS = Object.freeze(['PUBLISHED_REFERENCE', 'PUBLISHED_SECONDARY', 'SAME_LINEAGE_AS_CONVERTER']);
/** Which civil calendar a reference describes. */
export const CALENDARS = Object.freeze(['CHINESE', 'VIETNAMESE']);

const hko = year => `https://www.hko.gov.hk/en/gts/time/calendar/text/files/T${year}e.txt`;

/** Sources that back the dated facts below. `quote` is at most 15 words, copied from the page. */
export const SOURCES = Object.freeze({
    HKO: Object.freeze({
        url: hko('YYYY'), urlOf: hko, accessed: ACCESS_DATE, level: 'PUBLISHED_REFERENCE', calendar: 'CHINESE',
        title: 'Gregorian-Lunar Calendar Conversion Table of YYYY (Hong Kong Observatory), one file per year',
        statement: 'Day-by-day Gregorian to Chinese lunar dates, 1901-2100. A month start is the row whose lunar column is a month name. '
            + 'The text table does not mark leap months; a repeated month label is transcribed as `R`. The pages read do not state the meridian.',
        quote: '1925/01/24     1st Lunar month     Saturday'
    }),
    HKO_NOTES: Object.freeze({
        url: 'https://www.hko.gov.hk/en/gts/time/conversion.htm', accessed: ACCESS_DATE, level: 'PUBLISHED_REFERENCE', calendar: 'CHINESE',
        title: 'Gregorian-Lunar Calendar Conversion Table (Hong Kong Observatory)',
        statement: 'Range 1901-2100; near-midnight new moons may shift a month start by one day (names 2057, 2089, 2097).',
        quote: 'may have a discrepancy of one day'
    }),
    YTLIU_RULES: Object.freeze({
        url: 'https://ytliu0.github.io/ChineseCalendar/rules.html', accessed: ACCESS_DATE, level: 'PUBLISHED_SECONDARY', calendar: 'CHINESE',
        title: 'Rules for the Chinese Calendar (Yuk Tung Liu)',
        statement: 'Before 1929 times were based on the Beijing meridian; 120 E only from 1929. The 1916 new year was celebrated on 3 February.',
        quote: 'the new moon was on February 3 at 23:51'
    }),
    YTLIU_COMPUTATION: Object.freeze({
        url: 'https://ytliu0.github.io/ChineseCalendar/computation.html', accessed: ACCESS_DATE, level: 'PUBLISHED_SECONDARY', calendar: 'CHINESE',
        title: 'Calendar computation (Yuk Tung Liu), modern period',
        statement: 'Official calendars before 1929 differ from a 120 E computation in N1914 month 10, N1916 month 1, N1920 month 10; '
            + 'the N1914 month-10 conjunction was 17 November in the official calendar. 1914-1928 used Beijing mean solar time, earlier years apparent time.',
        quote: 'times were changed from Beijing\'s apparent solar time to Beijing\'s mean solar time'
    }),
    NHANDAN_2006: Object.freeze({
        url: 'https://nhandan.vn/chung-quanh-thong-tin-ve-ngay-am-lich-khac-nhau-tren-mot-so-loai-lich-post489744.html',
        accessed: ACCESS_DATE, level: 'PUBLISHED_SECONDARY', calendar: 'VIETNAMESE',
        title: 'Chung quanh thông tin về ngày âm lịch khác nhau trên một số loại lịch (Nhân Dân, 29/06/2006)',
        statement: 'Vietnamese calendar (State Calendar Board, zone 7): Tết 1968 and 1969 one day before China, 1985 one month before; '
            + '2007, 2030, 2053 one day before. Lunar 1/6 = 25-6 (2006); lunar 1/1 = 17-2 (2007).',
        quote: 'Mậu Thân (năm 1968) và Kỷ Dậu (năm 1969), trước một ngày'
    }),
    SGGP_2006: Object.freeze({
        url: 'https://www.sggp.org.vn/sieu-loi-nhuan-93118.html', accessed: ACCESS_DATE, level: 'PUBLISHED_SECONDARY', calendar: 'VIETNAMESE',
        title: 'Siêu lợi nhuận (Sài Gòn Giải Phóng, 03/10/2006)',
        statement: 'Vietnamese mùng 1 Tết Đinh Hợi is 17-2-2007, which is 30 Tết in the Chinese calendar.',
        quote: 'ngày mùng một Tết Đinh Hợi của VN (là ngày 17-2-2007)'
    }),
    VIETNAMNET_2024: Object.freeze({
        url: 'https://vietnamnet.vn/lich-nghi-tet-nguyen-dan-giap-thin-2024-2243244.html', accessed: ACCESS_DATE, level: 'PUBLISHED_SECONDARY', calendar: 'VIETNAMESE',
        title: 'Lịch nghỉ Tết Nguyên đán Giáp Thìn 2024 (VietNamNet, 06/02/2024)',
        statement: 'Official Tết 2024 holiday: 8/2 = 29 tháng Chạp Quý Mão; 14/2 = mùng 5 tháng Giêng Giáp Thìn.',
        quote: 'thứ Năm ngày 29 tháng Chạp năm Quý Mão'
    }),
    VNECONOMY_2024: Object.freeze({
        url: 'https://vneconomy.vn/chinh-thuc-co-lich-nghi-tet-at-ty-bat-dau-tu-26-thang-chap.htm', accessed: ACCESS_DATE, level: 'PUBLISHED_SECONDARY', calendar: 'VIETNAMESE',
        title: 'Chính thức có lịch nghỉ Tết Ất Tỵ, bắt đầu từ 26 tháng Chạp (VnEconomy, 03/12/2024)',
        statement: 'Ministry of Labour notice for Tết 2025: 25/1/2025 = 26 tháng Chạp Giáp Thìn; 2/2/2025 = mùng 5 tháng Giêng Ất Tỵ.',
        quote: 'ngày 25/1/2025 Dương lịch (tức ngày 26 tháng Chạp năm Giáp Thìn)'
    }),
    BAOVANHOA_2025: Object.freeze({
        url: 'https://baovanhoa.vn/doi-song/tet-binh-ngo-duoc-nghi-9-ngay-lien-tuc-174537.html', accessed: ACCESS_DATE, level: 'PUBLISHED_SECONDARY', calendar: 'VIETNAMESE',
        title: 'Tết Bính Ngọ được nghỉ 9 ngày liên tục (Báo Văn Hóa, 13/10/2025)',
        statement: 'Tết 2026 holiday agreed by the Prime Minister: 14.2.2026 = 27 tháng Chạp Ất Tỵ; 22.2.2026 = mùng 6 tháng Giêng Bính Ngọ.',
        quote: 'ngày 14.2.2026 (tức 27 tháng Chạp, năm Ất Tỵ)'
    }),
    HND_CALRULES: Object.freeze({
        url: 'https://www.xemamlich.uhm.vn/calrules_en.html', accessed: ACCESS_DATE, level: 'SAME_LINEAGE_AS_CONVERTER', calendar: 'VIETNAMESE',
        title: 'How to compute the Vietnamese lunar calendar (Ho Ngoc Duc; mirror)',
        statement: 'Vietnamese vs Chinese Tết: 21/01/1985 vs 20/02/1985; 17/02/2007 vs 18/02/2007; 02/02/2030 vs 03/02/2030; '
            + '18/02/2053 vs 19/02/2053. Vietnamese leap month 1985 from 21/03/1985 to 19/04/1985.',
        quote: 'While New Year in Vietnam falls on 21/01/1985, it is on 20/02/1985 in China.'
    })
});

/**
 * Hong Kong Observatory month starts (Chinese calendar), transcribed row by row: 'MM-DD label', label = lunar month number,
 * suffix R = the table repeats the previous row's month label (a leap month; the English text table has no leap marker).
 * Rows before the "1st Lunar month" row belong to the previous lunar year.
 */
export const HKO_MONTH_STARTS = Object.freeze({
    1901: '01-20 12,02-19 1,03-20 2,04-19 3,05-18 4,06-16 5,07-16 6,08-14 7,09-13 8,10-12 9,11-11 10,12-11 11',
    1903: '01-29 1,02-27 2,03-29 3,04-27 4,05-27 5,06-25 5R,07-24 6,08-23 7,09-21 8,10-20 9,11-19 10,12-19 11',
    1906: '01-25 1,02-23 2,03-25 3,04-24 4,05-23 4R,06-22 5,07-21 6,08-20 7,09-18 8,10-18 9,11-16 10,12-16 11',
    1914: '01-26 1,02-25 2,03-27 3,04-25 4,05-25 5,06-23 5R,07-23 6,08-21 7,09-20 8,10-19 9,11-17 10,12-17 11',
    1916: '01-05 12,02-03 1,03-04 2,04-03 3,05-02 4,06-01 5,06-30 6,07-30 7,08-29 8,09-27 9,10-27 10,11-25 11,12-25 12',
    1917: '01-23 1,02-22 2,03-23 2R,04-21 3,05-21 4,06-19 5,07-19 6,08-18 7,09-16 8,10-16 9,11-15 10,12-14 11',
    1920: '01-21 12,02-20 1,03-20 2,04-19 3,05-18 4,06-16 5,07-16 6,08-14 7,09-12 8,10-12 9,11-10 10,12-10 11',
    1922: '01-28 1,02-27 2,03-28 3,04-27 4,05-27 5,06-25 5R,07-24 6,08-23 7,09-21 8,10-20 9,11-19 10,12-18 11',
    1924: '01-06 12,02-05 1,03-05 2,04-04 3,05-04 4,06-02 5,07-02 6,08-01 7,08-30 8,09-29 9,10-28 10,11-27 11,12-26 12',
    1925: '01-24 1,02-23 2,03-24 3,04-23 4,05-22 4R,06-21 5,07-21 6,08-19 7,09-18 8,10-18 9,11-16 10,12-16 11',
    1935: '01-05 12,02-04 1,03-05 2,04-03 3,05-03 4,06-01 5,07-01 6,07-30 7,08-29 8,09-28 9,10-27 10,11-26 11,12-26 12',
    1954: '01-05 12,02-03 1,03-05 2,04-03 3,05-03 4,06-01 5,06-30 6,07-30 7,08-28 8,09-27 9,10-27 10,11-25 11,12-25 12',
    1965: '01-03 12,02-02 1,03-03 2,04-02 3,05-01 4,05-31 5,06-29 6,07-28 7,08-27 8,09-25 9,10-24 10,11-23 11,12-23 12',
    1968: '01-30 1,02-28 2,03-29 3,04-27 4,05-27 5,06-26 6,07-25 7,08-24 7R,09-22 8,10-22 9,11-20 10,12-20 11',
    1969: '01-18 12,02-17 1,03-18 2,04-17 3,05-16 4,06-15 5,07-14 6,08-13 7,09-12 8,10-11 9,11-10 10,12-09 11',
    1974: '01-23 1,02-22 2,03-24 3,04-22 4,05-22 4R,06-20 5,07-19 6,08-18 7,09-16 8,10-15 9,11-14 10,12-14 11',
    1975: '01-12 12,02-11 1,03-13 2,04-12 3,05-11 4,06-10 5,07-09 6,08-07 7,09-06 8,10-05 9,11-03 10,12-03 11',
    1984: '01-03 12,02-02 1,03-03 2,04-01 3,05-01 4,05-31 5,06-29 6,07-28 7,08-27 8,09-25 9,10-24 10,11-23 10R,12-22 11',
    1985: '01-21 12,02-20 1,03-21 2,04-20 3,05-20 4,06-18 5,07-18 6,08-16 7,09-15 8,10-14 9,11-12 10,12-12 11',
    2007: '01-19 12,02-18 1,03-19 2,04-17 3,05-17 4,06-15 5,07-14 6,08-13 7,09-11 8,10-11 9,11-10 10,12-10 11',
    2030: '01-04 12,02-03 1,03-04 2,04-03 3,05-02 4,06-01 5,07-01 6,07-30 7,08-29 8,09-27 9,10-27 10,11-25 11,12-25 12',
    2053: '01-20 12,02-19 1,03-20 2,04-19 3,05-18 4,06-16 5,07-16 6,08-14 7,09-12 8,10-12 9,11-10 10,12-10 11'
});

/** Parse HKO_MONTH_STARTS into reference rows (structure only: the lunar year follows from the row's position). */
export function hkoMonthStartRows() {
    const rows = [];
    for (const [yearText, list] of Object.entries(HKO_MONTH_STARTS)) {
        const year = Number(yearText);
        let seenFirst = false;
        for (const item of list.split(',')) {
            const [md, label] = item.split(' ');
            const month = Number.parseInt(label, 10);
            if (month === 1 && !label.endsWith('R')) seenFirst = true;
            rows.push(Object.freeze({
                id: `HKO:${year}-${md}`, source: 'HKO', url: hko(year), calendar: 'CHINESE', level: 'PUBLISHED_REFERENCE',
                kind: 'month_start', solar: `${year}-${md}`,
                lunar: Object.freeze({ year: seenFirst ? year : year - 1, month, day: 1, leap: label.endsWith('R') })
            }));
        }
    }
    return rows;
}

/** Explicit solar = lunar statements read in a source (not computed). */
export const DATE_STATEMENTS = Object.freeze([
    // Chinese calendar, secondary
    { id: 'YTLIU:1916-02-03', source: 'YTLIU_RULES', calendar: 'CHINESE', solar: '1916-02-03', lunar: { year: 1916, month: 1, day: 1, leap: false },
        note: 'Chinese new year 1916 celebrated on 3 February (Beijing-meridian new moon 23:51).' },
    { id: 'YTLIU:1914-11-17', source: 'YTLIU_COMPUTATION', calendar: 'CHINESE', solar: '1914-11-17', lunar: { year: 1914, month: 10, day: 1, leap: false },
        note: 'Official N1914 month-10 conjunction day 17 November (a 120 E computation gives 18 November 00:02).' },
    // Vietnamese calendar, secondary (national newspaper quoting the State Calendar Board; government holiday notices via news)
    { id: 'NHANDAN:2006-06-25', source: 'NHANDAN_2006', calendar: 'VIETNAMESE', solar: '2006-06-25', lunar: { year: 2006, month: 6, day: 1, leap: false },
        note: 'Vietnamese lunar 1/6 = 25-6-2006; Chinese calendars give 26-6.' },
    { id: 'NHANDAN:2007-02-17', source: 'NHANDAN_2006', calendar: 'VIETNAMESE', solar: '2007-02-17', lunar: { year: 2007, month: 1, day: 1, leap: false },
        note: 'Vietnamese mùng 1 Tết = 17-2-2007; Chinese calendars give 18-2.' },
    { id: 'SGGP:2007-02-17', source: 'SGGP_2006', calendar: 'VIETNAMESE', solar: '2007-02-17', lunar: { year: 2007, month: 1, day: 1, leap: false },
        note: 'Mùng 1 Tết Đinh Hợi = 17-2-2007 (30 Tết in the Chinese calendar).' },
    { id: 'VIETNAMNET:2024-02-08', source: 'VIETNAMNET_2024', calendar: 'VIETNAMESE', solar: '2024-02-08', lunar: { year: 2023, month: 12, day: 29, leap: false } },
    { id: 'VIETNAMNET:2024-02-14', source: 'VIETNAMNET_2024', calendar: 'VIETNAMESE', solar: '2024-02-14', lunar: { year: 2024, month: 1, day: 5, leap: false } },
    { id: 'VNECONOMY:2025-01-25', source: 'VNECONOMY_2024', calendar: 'VIETNAMESE', solar: '2025-01-25', lunar: { year: 2024, month: 12, day: 26, leap: false } },
    { id: 'VNECONOMY:2025-02-02', source: 'VNECONOMY_2024', calendar: 'VIETNAMESE', solar: '2025-02-02', lunar: { year: 2025, month: 1, day: 5, leap: false } },
    { id: 'BAOVANHOA:2026-02-14', source: 'BAOVANHOA_2025', calendar: 'VIETNAMESE', solar: '2026-02-14', lunar: { year: 2025, month: 12, day: 27, leap: false } },
    { id: 'BAOVANHOA:2026-02-22', source: 'BAOVANHOA_2025', calendar: 'VIETNAMESE', solar: '2026-02-22', lunar: { year: 2026, month: 1, day: 6, leap: false } },
    // Same lineage as the converter: checked, but never counted as independent agreement
    { id: 'HND:1985-01-21', source: 'HND_CALRULES', calendar: 'VIETNAMESE', solar: '1985-01-21', lunar: { year: 1985, month: 1, day: 1, leap: false } },
    { id: 'HND:1985-03-21', source: 'HND_CALRULES', calendar: 'VIETNAMESE', solar: '1985-03-21', lunar: { year: 1985, month: 2, day: 1, leap: true },
        note: 'The month 21/03/1985-19/04/1985 contains no principal term and is the leap month (it follows month 2).' },
    { id: 'HND:2007-02-17', source: 'HND_CALRULES', calendar: 'VIETNAMESE', solar: '2007-02-17', lunar: { year: 2007, month: 1, day: 1, leap: false } },
    { id: 'HND:2030-02-02', source: 'HND_CALRULES', calendar: 'VIETNAMESE', solar: '2030-02-02', lunar: { year: 2030, month: 1, day: 1, leap: false } },
    { id: 'HND:2053-02-18', source: 'HND_CALRULES', calendar: 'VIETNAMESE', solar: '2053-02-18', lunar: { year: 2053, month: 1, day: 1, leap: false } }
].map(s => Object.freeze({ ...s, lunar: Object.freeze(s.lunar), url: SOURCES[s.source].url, level: SOURCES[s.source].level })));

/**
 * Relative statements read in a source: the Vietnamese Tết of `lunarYear` is earlier than the Chinese Tết by one day or one month.
 * The test resolves "Chinese Tết" from the transcribed HKO rows only (arithmetic, no astronomy).
 */
export const RELATIVE_TET_STATEMENTS = Object.freeze([
    ...[1968, 1969, 2007, 2030, 2053].map(lunarYear => ({ lunarYear, relation: 'ONE_DAY_BEFORE_CHINESE' })),
    { lunarYear: 1985, relation: 'ONE_MONTH_BEFORE_CHINESE' }
].map(s => Object.freeze({ ...s, source: 'NHANDAN_2006', url: SOURCES.NHANDAN_2006.url, level: SOURCES.NHANDAN_2006.level })));

/**
 * Every published reference the converter does not reproduce, with the reason. The test requires the observed
 * disagreement set to equal this list exactly. `class`:
 *   EXPECTED_MERIDIAN_DIFFERENCE  the reference is the Chinese (UTC+8) calendar; from 1968 the converter is the Vietnamese UTC+7
 *                                 calendar and a Vietnamese source states the difference (Nhân Dân 2006) or it follows from the
 *                                 same new moon falling on different civil days (1974, 1975, 1984).
 *   UNEXPLAINED_PRE_1968           the converter is supposed to follow the Chinese calendar here (H-MER) but does not.
 */
export const PINNED_DISAGREEMENTS = Object.freeze([
    { id: 'HKO:1906-04-24', class: 'UNEXPLAINED_PRE_1968', converter: '2/4 (month 4 starts 1906-04-23)',
        reason: 'Pre-1914 published Chinese (late Qing) month start. The converter is one day earlier. ytliu0 says pre-1914 calendars used Beijing apparent '
            + 'solar time and Qing methods; the converter matches neither here. The Vietnamese 1906 calendar was not read (Deloustal 1908 covers it day by day).' },
    { id: 'HKO:1925-01-24', class: 'UNEXPLAINED_PRE_1968', converter: '30/12 Giáp Tý (Tết 1925-01-25)',
        reason: 'Chinese Tết 1925 is 01-24 (HKO; ytliu0 lists no pre-1929 official deviation for 1925). The converter makes month 12 of Giáp Tý 30 days. '
            + 'No Vietnamese 1925 (Hiệp Kỷ) calendar was located, so whether 01-25 is a real Vietnamese date is UNRESOLVED.' },
    { id: 'HKO:1968-01-30', class: 'EXPECTED_MERIDIAN_DIFFERENCE', converter: '2/1 (Tết 1968-01-29)', reason: 'Nhân Dân 2006: Vietnamese Tết 1968 one day before China.' },
    { id: 'HKO:1969-02-17', class: 'EXPECTED_MERIDIAN_DIFFERENCE', converter: '2/1 (Tết 1969-02-16)', reason: 'Nhân Dân 2006: Vietnamese Tết 1969 one day before China.' },
    { id: 'HKO:1974-12-14', class: 'EXPECTED_MERIDIAN_DIFFERENCE', converter: '2/11 (month 11 starts 1974-12-13)',
        reason: 'UTC+7 vs UTC+8 civil day of one new moon. No Vietnamese source for this month was read.' },
    { id: 'HKO:1975-04-12', class: 'EXPECTED_MERIDIAN_DIFFERENCE', converter: '2/3 (month 3 starts 1975-04-11)',
        reason: 'UTC+7 vs UTC+8 civil day of one new moon. No Vietnamese source for this month was read.' },
    { id: 'HKO:1984-05-31', class: 'EXPECTED_MERIDIAN_DIFFERENCE', converter: '2/5 (month 5 starts 1984-05-30)', reason: 'UTC+7 vs UTC+8 civil day of one new moon.' },
    ...['1984-11-23', '1984-12-22', '1985-01-21', '1985-02-20', '1985-03-21'].map(date => ({ id: `HKO:${date}`, class: 'EXPECTED_MERIDIAN_DIFFERENCE',
        converter: 'month numbering of the Vietnamese 1984-85 calendar',
        reason: 'Chinese leap 10 in 1984 vs Vietnamese leap 2 in 1985 (winter solstice 1984 on different civil days). Nhân Dân 2006: '
            + 'Vietnamese Tết 1985 one month before China; Ho Ngoc Duc gives 21/01/1985 vs 20/02/1985.' })),
    { id: 'HKO:2007-02-18', class: 'EXPECTED_MERIDIAN_DIFFERENCE', converter: '2/1 (Tết 2007-02-17)', reason: 'Nhân Dân 2006 and SGGP 2006: Vietnamese Tết 2007 = 17-2.' },
    { id: 'HKO:2030-02-03', class: 'EXPECTED_MERIDIAN_DIFFERENCE', converter: '2/1 (Tết 2030-02-02)', reason: 'Nhân Dân 2006: Vietnamese Tết 2030 one day before China.' },
    { id: 'HKO:2053-02-19', class: 'EXPECTED_MERIDIAN_DIFFERENCE', converter: '2/1 (Tết 2053-02-18)', reason: 'Nhân Dân 2006: Vietnamese Tết 2053 one day before China.' }
].map(Object.freeze));

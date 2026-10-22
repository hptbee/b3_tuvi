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
export const CALENDARS = Object.freeze(['CHINESE', 'VIETNAMESE', 'VIETNAMESE_SOUTH']);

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
    YTLIU_DATA: Object.freeze({
        url: 'https://ytliu0.github.io/ChineseCalendar/index_c.js', accessed: ACCESS_DATE, level: 'PUBLISHED_SECONDARY', calendar: 'CHINESE',
        title: 'Chinese calendar page script, ChineseToGregorian() per-year month starts (Yuk Tung Liu)',
        statement: 'RECONSTRUCTION of the official Qing (Shixian) and Republican/PRC calendars from published compilations, '
            + 'corrected to them (faq.html, computation.html). Read as data; transcribed for lunar years 1800-1967.',
        quote: '[1925,24,54,83,113,172,202,231,261,291,320,350,379,142,4,385]'
    }),
    VBC_2025: Object.freeze({
        url: 'https://veteransbreakfastclub.org/why-north-vietnam-accidentally-launched-the-tet-offensive-of-1968-a-day-early/',
        accessed: ACCESS_DATE, level: 'PUBLISHED_SECONDARY', calendar: 'VIETNAMESE',
        title: 'Why North Vietnam Accidentally Launched the Tet Offensive of 1968 a Day Early (Todd DePastino, 2025-10-06)',
        statement: 'Popular history article (not HND): after the 8 August 1967 decree the North kept Tết 1968 on 29 January; in the South '
            + 'the first day of Tết was 30 January. It cites no source for the dates; its links point to Aslaksen and Ho Ngoc Duc.',
        quote: 'For them, the first day of Tet was on January 30.'
    }),
    NHANDAN_2006: Object.freeze({        url: 'https://nhandan.vn/chung-quanh-thong-tin-ve-ngay-am-lich-khac-nhau-tren-mot-so-loai-lich-post489744.html',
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

/**
 * Yuk Tung Liu's per-year Chinese calendar data (ChineseToGregorian() in index_c.js), lunar years 1800-1967, copied row by row.
 * A RECONSTRUCTION of the official Qing (Shixian) and Republican / PRC calendars, built from published almanac compilations
 * (faq.html: New Edition of Perpetual Calendar; Zhang Peiyu) and corrected to them; not an almanac image. Level PUBLISHED_SECONDARY.
 * Row: [lunarYear, m1..m12, leapStart, leapMonth, yearLength]. Each start is a day count from 0 January of `lunarYear`
 * (1 = 1 January; larger than the year length = the next Gregorian year); leapStart is the start of the leap month that repeats
 * `leapMonth` (0, 0 = no leap); yearLength is the lunar year in days. Read as data from the script; not computed here.
 * 1968 onward is not transcribed: from then on the Chinese (UTC+8) and Vietnamese (UTC+7) calendars are known to differ.
 */
export const YTLIU_ROWS = Object.freeze(`
1800,25,55,84,114,173,203,232,262,291,321,350,380,144,4,384
1801,44,73,103,133,162,192,221,251,281,310,340,369,0,0,355
1802,34,63,92,122,151,181,210,240,270,300,329,359,0,0,354
1803,23,53,111,141,170,200,229,259,289,318,348,378,82,2,384
1804,42,72,101,130,160,189,218,248,278,307,337,367,0,0,355
1805,31,60,90,119,149,178,236,266,295,325,355,385,207,6,383
1806,49,79,109,138,168,197,226,255,285,314,344,374,0,0,354
1807,38,68,98,128,157,186,216,245,274,304,333,363,0,0,355
1808,28,57,87,117,146,205,235,264,294,323,352,382,176,5,383
1809,45,75,105,134,164,194,223,253,282,312,341,370,0,0,355
1810,35,64,94,123,153,183,212,242,272,301,331,360,0,0,355
1811,25,54,83,142,172,201,231,261,290,320,350,379,113,3,384
1812,44,73,102,132,161,191,220,250,279,309,339,369,0,0,354
1813,32,62,91,121,150,179,208,238,267,297,327,357,0,0,354
1814,21,51,110,140,169,198,227,257,286,316,346,375,81,2,384
1815,40,70,100,129,158,188,217,246,276,305,335,364,0,0,354
1816,29,59,89,118,148,177,236,265,295,324,354,383,207,6,384
1817,47,77,106,136,166,195,225,254,284,313,342,372,0,0,354
1818,36,66,95,125,155,184,214,244,273,303,332,361,0,0,355
1819,26,55,85,114,173,203,233,262,292,322,351,381,144,4,384
1820,45,74,104,133,163,192,222,251,281,311,341,370,0,0,355
1821,34,63,92,122,151,180,210,239,269,299,329,358,0,0,354
1822,23,53,82,141,170,199,229,258,288,318,347,377,112,3,384
1823,42,72,101,131,160,189,218,248,277,307,336,366,0,0,354
1824,31,61,90,120,149,179,208,267,296,326,355,385,237,7,384
1825,49,79,108,138,167,197,226,255,285,314,344,373,0,0,354
1826,38,68,97,127,157,186,216,245,274,304,333,363,0,0,354
1827,27,57,86,116,146,205,234,264,293,323,352,382,175,5,384
1828,46,76,105,135,164,194,224,253,283,312,342,371,0,0,355
1829,35,64,94,123,153,182,212,241,271,301,330,360,0,0,355
1830,25,54,83,113,171,201,230,260,290,319,349,379,142,4,384
1831,44,73,102,132,161,190,220,249,279,308,338,368,0,0,354
1832,33,62,92,121,151,180,209,239,268,327,357,387,298,9,384
1833,51,80,110,139,169,198,227,257,286,316,345,375,0,0,354
1834,40,69,99,129,158,188,217,246,276,305,335,364,0,0,354
1835,29,58,88,118,147,177,236,265,295,324,354,383,207,6,384
1836,48,77,107,136,166,196,225,255,284,314,343,373,0,0,354
1837,36,66,95,125,154,184,213,243,?,302,332,361,0,0,355
1838,26,55,85,114,173,202,232,262,291,321,351,380,144,4,384
1839,45,74,104,133,162,192,221,251,280,310,340,370,0,0,354
1840,34,64,93,123,152,181,211,240,270,299,329,359,0,0,355
1841,23,52,82,141,170,199,229,258,288,317,347,376,111,3,383
1842,41,71,101,130,160,189,218,248,277,307,336,366,0,0,354
1843,30,60,90,120,149,179,208,267,296,326,355,385,237,7,384
1844,49,79,109,138,168,197,227,256,286,315,345,374,0,0,355
1845,38,67,97,126,156,186,215,245,274,304,333,363,0,0,354
1846,27,57,86,116,145,204,234,263,293,323,352,382,175,5,384
1847,46,76,105,134,164,193,223,252,282,312,342,371,0,0,355
1848,36,65,95,124,153,183,212,242,271,301,331,361,0,0,354
1849,24,54,83,113,171,201,230,260,289,319,348,378,142,4,384
1850,43,73,102,132,161,190,220,249,278,308,338,367,0,0,354
1851,32,62,92,121,151,180,209,239,297,327,356,386,268,8,384
1852,51,81,110,140,170,199,228,258,287,317,346,375,0,0,354
1853,39,69,98,128,158,187,217,246,276,305,335,364,0,0,355
1854,29,58,88,117,147,176,206,265,295,324,354,383,236,7,384
1855,48,77,106,136,165,195,225,254,284,314,343,373,0,0,354
1856,37,67,96,125,155,184,214,243,273,303,333,362,0,0,355
1857,26,55,85,114,143,202,232,261,291,320,350,380,173,5,384
1858,45,74,104,133,162,192,221,250,280,310,339,369,0,0,354
1859,34,64,93,123,152,181,211,240,269,299,328,358,0,0,354
1860,23,53,82,142,171,200,230,259,288,318,347,377,112,3,384
1861,41,70,100,130,159,189,218,248,277,307,336,365,0,0,354
1862,30,60,89,119,148,178,208,237,296,326,355,384,267,8,384
1863,49,78,108,138,167,197,226,256,286,315,345,374,0,0,355
1864,39,68,97,127,156,186,215,245,275,304,334,364,0,0,354
1865,27,57,86,115,145,204,233,263,293,322,352,382,174,5,384
1866,46,76,105,134,164,193,222,252,282,311,341,371,0,0,355
1867,36,65,95,124,153,183,212,241,271,300,330,360,0,0,354
1868,25,54,84,114,172,202,231,260,290,319,349,379,143,4,383
1869,42,72,102,132,161,190,220,249,278,308,337,367,0,0,354
1870,31,61,91,121,150,180,209,239,268,297,356,386,327,10,384
1871,50,80,110,139,169,199,228,258,287,317,346,375,0,0,355
1872,40,69,99,128,158,188,217,247,276,306,336,365,0,0,355
1873,29,58,87,117,146,176,235,265,294,324,354,383,205,6,384
1874,48,77,106,136,165,195,224,254,283,313,343,373,0,0,354
1875,37,67,96,125,155,184,213,243,272,302,332,362,0,0,354
1876,26,56,86,115,144,203,232,262,291,321,351,380,174,5,384
1877,44,74,104,133,162,192,221,250,280,309,339,368,0,0,354
1878,33,63,93,122,152,181,211,240,269,299,328,358,0,0,354
1879,22,52,82,141,171,200,230,259,288,318,347,377,111,3,384
1880,41,71,100,130,160,189,219,249,278,308,337,366,0,0,355
1881,30,59,89,118,148,177,207,266,296,326,355,385,237,7,384
1882,49,78,108,137,167,196,226,255,285,315,344,374,0,0,355
1883,39,68,97,127,156,185,215,244,274,304,334,363,0,0,354
1884,28,58,87,116,146,204,234,263,293,323,352,382,175,5,384
1885,46,76,105,134,164,193,222,252,281,311,340,370,0,0,354
1886,35,65,94,124,153,183,212,241,271,300,330,359,0,0,354
1887,24,54,84,113,172,202,231,260,290,319,349,378,143,4,384
1888,43,73,102,132,162,191,221,250,279,309,338,368,0,0,354
1889,31,61,90,120,150,179,209,238,268,297,327,356,0,0,355
1890,21,50,109,139,168,198,228,257,287,316,346,375,80,2,384
1891,40,69,99,128,158,187,217,246,276,306,335,365,0,0,355
1892,30,59,88,118,147,176,235,265,295,324,354,384,206,6,384
1893,48,77,106,136,165,194,224,253,283,312,342,372,0,0,354
1894,37,66,96,125,155,184,213,243,272,302,331,361,0,0,354
1895,26,56,85,115,144,203,232,262,291,321,350,380,174,5,383
1896,44,74,104,134,163,193,222,251,281,310,340,369,0,0,355
1897,33,62,92,122,151,181,210,240,269,299,328,358,0,0,354
1898,22,52,81,140,170,200,229,259,288,318,347,377,111,3,384
1899,41,71,100,130,159,189,218,248,278,307,337,366,0,0,355
1900,31,60,90,119,148,178,207,237,296,326,356,385,267,8,384
1901,50,79,109,138,167,197,226,256,285,315,345,375,0,0,354
1902,39,69,98,128,157,186,216,245,275,304,334,364,0,0,355
1903,29,58,88,117,147,205,235,264,293,323,353,382,176,5,383
1904,47,77,107,136,166,195,224,254,283,312,342,372,0,0,354
1905,35,65,95,124,154,184,213,242,272,301,331,360,0,0,355
1906,25,54,84,114,173,202,232,261,291,320,350,379,143,4,384
1907,44,73,103,132,162,191,221,251,280,310,339,369,0,0,354
1908,33,63,92,121,151,181,210,240,269,299,329,358,0,0,355
1909,22,51,110,139,169,198,228,257,287,317,347,376,81,2,384
1910,41,70,100,129,158,188,217,247,276,306,336,366,0,0,354
1911,30,60,89,119,148,177,236,265,295,325,354,384,207,6,384
1912,49,79,108,138,167,196,226,255,284,314,344,373,0,0,354
1913,37,67,97,126,156,185,214,244,273,302,332,361,0,0,354
1914,26,56,86,115,145,204,233,263,292,321,351,380,174,5,384
1915,45,75,104,134,164,193,223,252,282,311,341,370,0,0,354
1916,34,64,94,123,153,182,212,242,271,301,330,360,0,0,355
1917,23,53,111,141,170,200,230,259,289,319,348,378,82,2,384
1918,42,72,101,130,160,189,219,248,278,308,337,367,0,0,355
1919,32,61,91,120,149,179,208,267,297,326,356,386,237,7,384
1920,51,80,110,139,168,198,227,256,286,315,345,375,0,0,354
1921,39,69,98,128,157,186,216,245,274,304,333,363,0,0,354
1922,28,58,87,117,147,205,235,264,293,323,352,382,176,5,384
1923,47,76,106,136,165,195,224,254,283,312,342,371,0,0,354
1924,36,65,95,125,154,184,214,243,273,302,332,361,0,0,354
1925,24,54,83,113,172,202,231,261,291,320,350,379,142,4,385
1926,44,73,102,132,161,191,220,250,280,309,339,369,0,0,354
1927,33,63,92,121,151,180,210,239,269,298,328,358,0,0,355
1928,23,52,111,140,170,199,228,258,287,317,347,377,82,2,384
1929,41,70,100,129,158,188,217,246,276,305,335,365,0,0,354
1930,30,59,89,119,148,177,236,265,295,324,354,384,207,6,383
1931,48,78,108,137,167,196,226,255,284,314,343,373,0,0,354
1932,37,67,97,127,156,186,215,245,274,303,333,362,0,0,355
1933,26,55,85,115,144,204,233,263,292,322,351,380,174,5,384
1934,45,74,104,133,163,193,222,252,281,311,341,370,0,0,355
1935,35,64,93,123,152,182,211,241,271,300,330,360,0,0,354
1936,24,54,83,142,171,200,230,260,289,319,349,379,112,3,384
1937,42,72,101,130,160,189,218,248,277,307,337,367,0,0,354
1938,31,61,91,120,149,179,208,267,296,326,356,385,237,7,384
1939,50,80,110,139,168,198,227,256,286,315,345,374,0,0,354
1940,39,69,99,128,158,187,217,246,275,305,334,364,0,0,354
1941,27,57,87,116,146,176,235,264,293,323,352,382,205,6,384
1942,46,76,105,135,165,194,224,253,283,312,342,371,0,0,355
1943,36,65,95,124,154,183,213,243,272,302,331,361,0,0,354
1944,25,55,84,114,173,202,232,261,291,321,350,380,143,4,385
1945,44,73,102,132,161,190,220,249,279,309,339,368,0,0,354
1946,33,63,92,121,151,180,209,239,268,298,328,357,0,0,354
1947,22,52,111,140,170,199,228,258,287,317,346,376,82,2,384
1948,41,71,100,130,159,189,218,247,277,306,336,365,0,0,354
1949,29,59,88,118,148,177,207,265,295,324,354,383,236,7,384
1950,48,77,107,137,166,196,226,255,284,314,343,373,0,0,354
1951,37,67,96,126,156,185,215,244,274,303,333,362,0,0,355
1952,27,56,86,115,145,204,233,263,293,322,352,381,174,5,384
1953,45,74,104,133,162,192,222,251,281,311,340,370,0,0,354
1954,34,64,93,123,152,181,211,240,270,300,329,359,0,0,355
1955,24,53,83,142,171,200,230,259,289,318,348,378,112,3,384
1956,43,72,102,131,161,190,219,249,278,308,337,367,0,0,354
1957,31,61,90,120,149,179,208,237,296,326,355,385,267,8,383
1958,49,79,109,139,168,198,227,256,286,315,345,374,0,0,355
1959,39,68,98,128,157,187,216,246,275,305,334,364,0,0,354
1960,28,58,87,117,146,176,235,265,294,324,353,383,206,6,384
1961,46,76,105,135,164,194,223,253,283,312,342,371,0,0,355
1962,36,65,95,124,153,183,212,242,272,301,331,361,0,0,354
1963,25,55,84,114,172,202,231,261,290,320,350,380,143,4,384
1964,44,74,103,133,162,191,221,250,280,309,339,369,0,0,355
1965,33,62,92,121,151,180,209,239,268,297,327,357,0,0,353
1966,21,51,81,140,170,199,228,258,287,316,346,376,111,3,384
1967,40,70,100,129,159,189,218,247,277,306,336,365,0,0,355
`.trim().split('\n'));

/**
 * Transcription audit. The 1 MB script was read through a page-reading tool that misreads digits now and then, so every row was
 * read at least twice (two full passes for 1800-1967 plus targeted re-reads). Rows below differed between reads; the kept value is
 * the one read more often, which also passes the 29/30-day and year-length checks. 1837 month 9 stayed tied and is not used.
 */
export const YTLIU_UNSTABLE_READS = Object.freeze([
    { year: 1837, element: 'month 9 start', reads: { 272: 3, 273: 3 }, kept: null, note: 'Tied (both values give valid 29/30-day months); excluded.' },
    { year: 1840, element: 'month 4 start', reads: { 122: 1, 123: 2 }, kept: 123 },
    { year: 1862, element: 'months 7-8 starts', reads: { '208,237': 3, '207,236': 1 }, kept: '208,237', note: 'The minority read breaks the 29/30-day rule.' },
    { year: 1868, element: 'year length', reads: { 384: 1, 383: 2 }, kept: 383, note: 'Only 383 chains to the 1869 month-1 start.' },
    { year: 1895, element: 'months 3-11', reads: { 'first pass': 3, 'second pass': 1 }, kept: 'first pass', note: 'The minority read fails the year-length check.' },
    { year: 1902, element: 'month 10 start', reads: { 305: 1, 304: 2 }, kept: 304 },
    { year: 1905, element: 'month 6 start', reads: { 183: 1, 184: 2 }, kept: 184 },
    { year: 1957, element: 'months 2, 4, 6 starts', reads: { '60,119,178': 1, '61,120,179': 2 }, kept: '61,120,179' },
    { year: 1967, element: 'month 12 start', reads: { 365: 3, 366: 1 }, kept: 365 }
].map(Object.freeze));

const YTLIU_DATA_URL = 'https://ytliu0.github.io/ChineseCalendar/index_c.js';
const isoFromDayCount = (year, n) => new Date(Date.UTC(year, 0, n)).toISOString().slice(0, 10);

/** Parse YTLIU_ROWS into month-start reference rows (pure decoding of the transcribed numbers). */
export function ytliuMonthStartRows() {
    const rows = [];
    for (const line of YTLIU_ROWS) {
        const v = line.split(',').map(Number); // '?' becomes NaN: an unstable read, skipped (YTLIU_UNSTABLE_READS)
        const [year, leapStart, leapMonth] = [v[0], v[13], v[14]];
        const starts = v.slice(1, 13).map((n, i) => ({ n, month: i + 1, leap: false }));
        if (leapMonth) starts.push({ n: leapStart, month: leapMonth, leap: true });
        starts.sort((a, b) => a.n - b.n);
        for (const s of starts) {
            if (Number.isNaN(s.n)) continue;
            const solar = isoFromDayCount(year, s.n);
            rows.push(Object.freeze({
                id: `YTLIU-DATA:${solar}`, source: 'YTLIU_DATA', url: YTLIU_DATA_URL, calendar: 'CHINESE', level: 'PUBLISHED_SECONDARY',
                kind: 'month_start', solar, lunar: Object.freeze({ year, month: s.month, day: 1, leap: s.leap })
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
 * Revision 2: North/South statements for 1968 (domain review L3). Kept apart from DATE_STATEMENTS so the profile impact
 * report's published-reference section (which consumes DATE_STATEMENTS) is unchanged until its owner adopts them.
 */
export const REGIONAL_DATE_STATEMENTS = Object.freeze([
    { id: 'VBC:1968-01-29', source: 'VBC_2025', calendar: 'VIETNAMESE', solar: '1968-01-29', lunar: { year: 1968, month: 1, day: 1, leap: false },
        note: 'North Vietnam (DRV) Tết 1968.' },
    { id: 'VBC:1968-01-30', source: 'VBC_2025', calendar: 'VIETNAMESE_SOUTH', solar: '1968-01-30', lunar: { year: 1968, month: 1, day: 1, leap: false },
        note: 'South Vietnam (RVN) Tết 1968.' }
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
 *   VAN_TOAN_PERIOD                lunar years 1800-1812, before the Nguyen court adopted the Qing method (Hiep Ky, 1813); the
 *                                 converter's values plausibly encode the Vietnamese Van Toan calendar, not the Qing one.
 *   SOUTH_REGIONAL_CALENDAR        a statement about the Republic of Vietnam's (UTC+8) calendar 1968-1975; the converter is the North's.
 *   PERPETUAL_CALENDAR_VALUE      the converter has the Imperial Perpetual Calendar's date where the issued Shixian calendar
 *                                 differed (ytliu0 rules.html names the month).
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
    { id: 'HKO:2053-02-19', class: 'EXPECTED_MERIDIAN_DIFFERENCE', converter: '2/1 (Tết 2053-02-18)', reason: 'Nhân Dân 2006: Vietnamese Tết 2053 one day before China.' },
    { id: 'VBC:1968-01-30', class: 'SOUTH_REGIONAL_CALENDAR', converter: '2/1 (Tết 1968-01-29, the North)',
        reason: 'From 1968 the converter is the North (UTC+7) calendar; the South kept the UTC+8 calendar (VBC 2025; HND). Regional window.' },
    // ytliu0 reconstruction of the official Chinese calendar (lunar years 1800-1967)
    ...[['1800-04-24', '1/3L: leap 3 (Qing leap 4)'], ['1800-05-24', '2/4'], ['1801-03-14', '30/1 (month 2 starts 03-15)'],
        ['1803-02-22', '1/1L: leap 1 (Qing leap 2)'], ['1803-03-23', '1/2'], ['1804-05-09', '30/3 (month 4 starts 05-10)'],
        ['1805-07-26', '1/7 (Qing leap 6)'], ['1805-08-24', '1/8'], ['1805-09-23', '1/8L: leap 8'],
        ['1808-06-24', '1/6 (Qing leap 5)'], ['1808-07-23', '1/6L: leap 6'], ['1810-01-05', '30/11 (month 12 starts 01-06)'],
        ['1811-03-24', '1/2L: leap 2 (Qing leap 3)'], ['1811-04-23', '1/3']]
        .map(([date, converter]) => ({ id: `YTLIU-DATA:${date}`, class: 'VAN_TOAN_PERIOD', converter,
            reason: 'Before Hiệp Kỷ (1813) the Nguyễn used the Vạn Toàn calendar (Đại Thống method), which differed from the Qing calendar '
                + '(Archives VN 2024; HND; Trần Tiến Bình). No 1800-1812 Vietnamese calendar was read: PLAUSIBLE_UNLOCATED.' })),
    { id: 'YTLIU-DATA:1890-08-16', class: 'PERPETUAL_CALENDAR_VALUE', converter: '2/7 (month 7 starts 1890-08-15)',
        reason: 'ytliu0 rules.html: the 1890 month 7 of the issued Shixian calendar started one day later than in the Imperial Perpetual '
            + 'Calendar of 1862. The converter has the earlier day, i.e. the Perpetual Calendar value.' },
    { id: 'YTLIU-DATA:1906-04-24', class: 'UNEXPLAINED_PRE_1968', converter: '2/4 (month 4 starts 1906-04-23)', reason: 'Same month as HKO:1906-04-24.' },
    { id: 'YTLIU-DATA:1925-01-24', class: 'UNEXPLAINED_PRE_1968', converter: '30/12 Giáp Tý (Tết 1925-01-25)', reason: 'Same event as HKO:1925-01-24.' }
].map(Object.freeze));

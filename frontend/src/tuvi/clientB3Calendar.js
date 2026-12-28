// Pure-JS client mirror of B3 Calendar V4 (b3-vietnamese-utc7/v1, 1960-01-01..2199-12-31).
// Zero Node built-ins so Vite browser bundles and Vitest execute identically.
// Mirrors backend/src/calendar/b3Calendar.js (TK20..TK22 + committed overrides & uncertain spans).

const TK20 = [0x3c4bd8,0x624ae0,0x4ca570,0x3854d5,0x5cd260,0x44d950,0x315554,0x5656a0,0x409ad0,0x2a55d2,0x504ae0,0x3aa5b6,0x60a4d0,0x48d250,0x33d255,0x58b540,0x42d6a0,0x2cada2,0x5295b0,0x3f4977,0x644970,0x4ca4b0,0x36b4b5,0x5c6a50,0x466d50,0x312b54,0x562b60,0x409570,0x2c52f2,0x504970,0x3a6566,0x5ed4a0,0x48ea50,0x336a95,0x585ad0,0x442b60,0x2f86e3,0x5292e0,0x3dc8d7,0x62c950,0x4cd4a0,0x35d8a6,0x5ab550,0x4656a0,0x31a5b4,0x5625d0,0x4092d0,0x2ad2b2,0x50a950,0x38b557,0x5e6ca0,0x48b550,0x355355,0x584da0,0x42a5b0,0x2f4573,0x5452b0,0x3ca9a8,0x60e950,0x4c6aa0,0x36aea6,0x5aab50,0x464b60,0x30aae4,0x56a570,0x405260,0x28f263,0x4ed940,0x38db47,0x5cd6a0,0x4896d0,0x344dd5,0x5a4ad0,0x42a4d0,0x2cd4b4,0x52b250,0x3cd558,0x60b540,0x4ab5a0,0x3755a6,0x5c95b0,0x4649b0,0x30a974,0x56a4b0,0x40aa50,0x29aa52,0x4e6d20,0x39ad47,0x5eab60,0x489370,0x344af5,0x5a4970,0x4464b0,0x2c74a3,0x50ea50,0x3d6a58,0x6256a0,0x4aaad0,0x3696d5,0x5c92e0];
const TK21 = [0x46c960,0x2ed954,0x54d4a0,0x3eda50,0x2a7552,0x4e56a0,0x38a7a7,0x5ea5d0,0x4a92b0,0x32aab5,0x58a950,0x42b4a0,0x2cbaa4,0x50ad50,0x3c55d9,0x624ba0,0x4ca5b0,0x375176,0x5c5270,0x466930,0x307934,0x546aa0,0x3ead50,0x2a5b52,0x504b60,0x38a6e6,0x5ea4e0,0x48d260,0x32ea65,0x56d520,0x40daa0,0x2d56a3,0x5256d0,0x3c4afb,0x6249d0,0x4ca4d0,0x37d0b6,0x5ab250,0x44b520,0x2edd25,0x54b5a0,0x3e55d0,0x2a55b2,0x5049b0,0x3aa577,0x5ea4b0,0x48aa50,0x33b255,0x586d20,0x40ad60,0x2d4b63,0x525370,0x3e49e8,0x60c970,0x4c54b0,0x3768a6,0x5ada50,0x445aa0,0x2fa6a4,0x54aad0,0x4052e0,0x28d2e3,0x4ec950,0x38d557,0x5ed4a0,0x46d950,0x325d55,0x5856a0,0x42a6d0,0x2c55d4,0x5252b0,0x3ca9b8,0x62a930,0x4ab490,0x34b6a6,0x5aad50,0x4655a0,0x2eab64,0x54a570,0x4052b0,0x2ab173,0x4e6930,0x386b37,0x5e6aa0,0x48ad50,0x332ad5,0x582b60,0x42a570,0x2e52e4,0x50d160,0x3ae958,0x60d520,0x4ada90,0x355aa6,0x5a56d0,0x462ae0,0x30a9d4,0x54a2d0,0x3ed150,0x28e952];
const TK22 = [0x4eb520,0x38d727,0x5eada0,0x4a55b0,0x362db5,0x5a45b0,0x44a2b0,0x2eb2b4,0x54a950,0x3cb559,0x626b20,0x4cad50,0x385766,0x5c5370,0x484570,0x326574,0x5852b0,0x406950,0x2a7953,0x505aa0,0x3baaa7,0x5ea6d0,0x4a4ae0,0x35a2e5,0x5aa550,0x42d2a0,0x2de2a4,0x52d550,0x3e5abb,0x6256a0,0x4c96d0,0x3949b6,0x5e4ab0,0x46a8d0,0x30d4b5,0x56b290,0x40b550,0x2a6d52,0x504da0,0x3b9567,0x609570,0x4a49b0,0x34a975,0x5a64b0,0x446a90,0x2cba94,0x526b50,0x3e2b60,0x28ab61,0x4c9570,0x384ae6,0x5cd160,0x46e4a0,0x2eed25,0x54da90,0x405b50,0x2c36d3,0x502ae0,0x3a93d7,0x6092d0,0x4ac950,0x32d556,0x58b4a0,0x42b690,0x2e5d94,0x5255b0,0x3e25fa,0x6425b0,0x4e92b0,0x36aab6,0x5c6950,0x4674a0,0x31b2a5,0x54ad50,0x4055a0,0x2aab73,0x522570,0x3a5377,0x6052b0,0x4a6950,0x346d56,0x585aa0,0x42ab50,0x2e56d4,0x544ae0,0x3ca570,0x2864d2,0x4cd260,0x36eaa6,0x5ad550,0x465aa0,0x30ada5,0x5695d0,0x404ad0,0x2aa9b3,0x50a4d0,0x3ad2b7,0x5eb250,0x48b540,0x33d556];

const CAN_NAMES = Object.freeze(['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ']);
const CHI_NAMES = Object.freeze(['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi']);

const OVERRIDES = Object.freeze([
  Object.freeze({ from: '1961-05-14', to: '1961-06-12', lunarStart: Object.freeze([1961, 4, 0, 1]) }),
  Object.freeze({ from: '1964-10-05', to: '1964-11-03', lunarStart: Object.freeze([1964, 9, 0, 1]) }),
  Object.freeze({ from: '1965-02-01', to: '1965-03-02', lunarStart: Object.freeze([1965, 1, 0, 1]) }),
  Object.freeze({ from: '1967-12-01', to: '1967-12-30', lunarStart: Object.freeze([1967, 11, 0, 1]) }),
  Object.freeze({ from: '2054-05-07', to: '2054-05-07', lunarStart: Object.freeze([2054, 3, 0, 30]) }),
  Object.freeze({ from: '2054-05-08', to: '2054-06-05', lunarStart: Object.freeze([2054, 4, 0, 1]) }),
]);

const UNCERTAIN_SPANS = Object.freeze([
  Object.freeze({ from: '1967-07-07', to: '1967-08-05', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2031-04-21', to: '2031-05-20', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2051-03-12', to: '2051-04-10', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2054-05-07', to: '2054-06-05', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2062-12-30', to: '2063-01-28', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2070-12-02', to: '2070-12-31', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2072-12-09', to: '2073-01-07', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2073-08-03', to: '2073-09-01', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2073-12-28', to: '2074-01-26', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2077-11-15', to: '2077-12-14', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2078-11-04', to: '2078-12-03', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2079-08-26', to: '2079-09-24', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2084-03-06', to: '2084-04-04', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2084-08-01', to: '2084-08-30', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2085-10-18', to: '2085-11-16', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2086-04-13', to: '2086-05-12', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2090-09-23', to: '2090-10-22', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2099-09-14', to: '2099-10-13', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2110-10-13', to: '2110-11-11', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2114-04-05', to: '2114-05-04', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2117-02-01', to: '2117-03-02', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2125-01-04', to: '2125-02-02', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2130-05-07', to: '2130-06-05', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2131-12-19', to: '2132-01-17', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2134-07-21', to: '2134-08-19', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2138-04-09', to: '2138-05-08', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2141-06-04', to: '2141-07-03', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2149-08-03', to: '2149-09-01', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2150-05-26', to: '2150-06-24', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2153-10-17', to: '2153-11-15', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2159-05-17', to: '2159-06-15', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2171-03-06', to: '2171-04-04', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2175-01-22', to: '2175-02-20', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2179-02-06', to: '2179-03-07', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2183-04-22', to: '2183-06-19', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2188-04-26', to: '2188-05-25', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
  Object.freeze({ from: '2199-01-26', to: '2199-02-24', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }),
]);

const LUNAR_YEAR_UNCERTAIN = Object.freeze(new Set([
  '2117-02-01',
  '2175-01-22',
  '2179-02-06',
  '2199-01-26',
]));

const isLeapGregorian = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInGregorianMonth = (y, m) => [31, isLeapGregorian(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const isoOf = (y, m, d) => `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const dayCount = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
};

function jdn(dd, mm, yy) {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  if (jd < 2299161) {
    jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  }
  return jd;
}

function decodeLunarYear(yy, k) {
  const monthLengths = [29, 30];
  const regularMonths = new Array(12);
  const offsetOfTet = k >> 17;
  const leapMonth = k & 0xf;
  const leapMonthLength = monthLengths[(k >> 16) & 0x1];
  let currentJD = jdn(1, 1, yy) + offsetOfTet;
  let bits = k >> 4;
  for (let i = 0; i < 12; i += 1) {
    regularMonths[11 - i] = monthLengths[bits & 0x1];
    bits >>= 1;
  }
  const ly = [];
  if (leapMonth === 0) {
    for (let mm = 1; mm <= 12; mm += 1) {
      ly.push({ day: 1, month: mm, year: yy, leap: 0, jd: currentJD });
      currentJD += regularMonths[mm - 1];
    }
  } else {
    for (let mm = 1; mm <= leapMonth; mm += 1) {
      ly.push({ day: 1, month: mm, year: yy, leap: 0, jd: currentJD });
      currentJD += regularMonths[mm - 1];
    }
    ly.push({ day: 1, month: leapMonth, year: yy, leap: 1, jd: currentJD });
    currentJD += leapMonthLength;
    for (let mm = leapMonth + 1; mm <= 12; mm += 1) {
      ly.push({ day: 1, month: mm, year: yy, leap: 0, jd: currentJD });
      currentJD += regularMonths[mm - 1];
    }
  }
  return ly;
}

function yearCodeFor(yyyy) {
  if (yyyy >= 1900 && yyyy < 2000) return TK20[yyyy - 1900];
  if (yyyy >= 2000 && yyyy < 2100) return TK21[yyyy - 2000];
  if (yyyy >= 2100 && yyyy <= 2199) return TK22[yyyy - 2100];
  return null;
}

function lunarShape(lunarYear, lunarMonth, lunarDay, isLeapMonth) {
  return Object.freeze({
    lunarDay,
    lunarMonth,
    lunarYear,
    isLeapMonth,
    canName: CAN_NAMES[lunarYear % 10],
    chiName: CHI_NAMES[lunarYear % 12],
    canIndex: (((lunarYear - 4) % 10) + 10) % 10,
    chiIndex: ((((lunarYear - 4) % 12) + 12) % 12) + 1,
  });
}

function spanAt(spans, iso) {
  let lo = 0;
  let hi = spans.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (spans[mid].from <= iso) lo = mid + 1;
    else hi = mid;
  }
  const s = spans[lo - 1];
  return s && iso <= s.to ? s : null;
}

export function isRealCivilDate(year, month, day) {
  if (![year, month, day].every(Number.isSafeInteger)) return false;
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= daysInGregorianMonth(year, month);
}

/**
 * Pure-JS B3 Calendar V4 converter (1960-01-01..2199-12-31, UTC+7).
 * Returns `{ ok: true, lunar, calendar, isLunarYearUncertain }` or `{ ok: false, code }`.
 */
export function convertB3Client(date) {
  if (!date || typeof date !== 'object' || Array.isArray(date)) {
    return Object.freeze({ ok: false, code: 'INVALID_DATE' });
  }
  const proto = Object.getPrototypeOf(date);
  if (proto !== Object.prototype && proto !== null) {
    return Object.freeze({ ok: false, code: 'INVALID_DATE' });
  }
  if (!Object.hasOwn(date, 'day') || !Object.hasOwn(date, 'month') || !Object.hasOwn(date, 'year')) {
    return Object.freeze({ ok: false, code: 'INVALID_DATE' });
  }
  const day = date.day;
  const month = date.month;
  const year = date.year;
  if (!isRealCivilDate(year, month, day)) {
    return Object.freeze({ ok: false, code: 'INVALID_DATE' });
  }
  if (year < 1960 || year > 2199) {
    return Object.freeze({ ok: false, code: 'DATE_OUT_OF_SUPPORTED_RANGE' });
  }
  const iso = isoOf(year, month, day);
  const override = spanAt(OVERRIDES, iso);
  let lunar;
  if (override) {
    const [ly, lm, isLeap, ld] = override.lunarStart;
    lunar = lunarShape(ly, lm, ld + dayCount(iso) - dayCount(override.from), isLeap === 1);
  } else {
    let lyInfo = decodeLunarYear(year, yearCodeFor(year));
    const jd = jdn(day, month, year);
    if (jd < lyInfo[0].jd) {
      lyInfo = decodeLunarYear(year - 1, yearCodeFor(year - 1));
    }
    let idx = lyInfo.length - 1;
    while (idx > 0 && jd < lyInfo[idx].jd) idx -= 1;
    const entry = lyInfo[idx];
    lunar = lunarShape(entry.year, entry.month, entry.day + (jd - entry.jd), entry.leap === 1);
  }
  const uncertain = spanAt(UNCERTAIN_SPANS, iso);
  const calendar = uncertain
    ? Object.freeze({ convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: uncertain.reason })
    : Object.freeze({ convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null });
  return Object.freeze({
    ok: true,
    lunar,
    calendar,
    isLunarYearUncertain: LUNAR_YEAR_UNCERTAIN.has(iso),
  });
}

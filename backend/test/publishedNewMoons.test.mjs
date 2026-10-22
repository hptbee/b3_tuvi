// The independent lunisolar oracle against published astronomy (Calendar V3). Truth here is JPL DE441 (Horizons),
// transcribed in fixtures/publishedNewMoons.mjs; F. Espenak's phase tables (Meeus family) check the implementation.
// Expected values come from those published samples, never from solarToLunar; this file does not import backend/src.
// Engineering calendar evidence only. Documentation: docs/engineering/calendar/ORACLE_V3.md.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as P from './fixtures/publishedNewMoons.mjs';
import * as O from './fixtures/independentLunisolar.mjs';

const H = P.HORIZONS_STEP_DAYS;
const decimalYear = jd => 2000 + (jd - 2451545) / 365.25;
const range = y => (y < 1900 ? '1800-1899' : y < 2000 ? '1900-1999' : y <= 2025 ? '2000-2025' : y < 2100 ? '2026-2099' : y < 2150 ? '2100-2149' : '2150-2199');
const kOf = jd => Math.round((jd - 2451550.09766) / 29.530588861);
const nms = P.HORIZONS_NEW_MOONS.map(r => ({ row: r, ...P.horizonsNewMoon(r) })).map(n => ({ ...n, y: P.yearOfJd(n.tt), k: kOf(n.tt) }));
const terms = P.HORIZONS_SOLAR_TERMS.map(r => ({ row: r, ...P.horizonsTerm(r) })).map(t => ({ ...t, y: P.yearOfJd(t.tt) }));
const oracleTermJde = (deg, guess) => {
    let jde = guess;
    for (let i = 0; i < 60; i++) {
        let diff = deg - O.solarApparentLongitude(jde);
        diff = ((diff + 540) % 360) - 180;
        const step = diff * 365.2422 / 360;
        jde += step;
        if (Math.abs(step) < 1e-9) break;
    }
    return jde;
};
const stats = list => {
    const out = {};
    for (const [r, v] of list) { out[r] ??= { n: 0, max: 0, ss: 0 }; out[r].n++; out[r].max = Math.max(out[r].max, Math.abs(v)); out[r].ss += v * v; }
    return Object.fromEntries(Object.entries(out).sort().map(([r, a]) => [r, { n: a.n, max: Number(a.max.toFixed(2)), rms: Number(Math.sqrt(a.ss / a.n).toFixed(2)) }]));
};
const counts = {};

test('sources: URL, access date, level and independence recorded; unavailable items listed', () => {
    for (const s of Object.values(P.SOURCES)) {
        assert.match(s.url, /^https:\/\//);
        assert.equal(s.accessed, P.ACCESS_DATE);
        assert.equal(s.level, 'PUBLISHED_ASTRONOMY');
        assert.ok(['INDEPENDENT_EPHEMERIS', 'SAME_ALGORITHM_FAMILY'].includes(s.independence));
    }
    assert.equal(P.LEVEL, 'PUBLISHED_ASTRONOMY');
    for (const e of Object.values(P.ESPENAK_NEW_MOONS)) assert.ok(P.SOURCES[e.source], e.source);
    assert.ok(P.UNAVAILABLE.length >= 1 && P.UNAVAILABLE.every(s => typeof s === 'string' && s.length > 40));
});

test('Horizons samples are internally consistent (catches transcription errors before any comparison)', () => {
    assert.equal(new Set(nms.map(n => n.k)).size, nms.length, 'one row per lunation');
    for (const n of nms) {
        const d2m = n.moon[2] - 2 * n.moon[1] + n.moon[0], d2s = n.sun[2] - 2 * n.sun[1] + n.sun[0];
        assert.ok(Math.abs(d2m) < 4e-4, `moon curvature ${n.t0}`); // lunar acceleration bound over 2 x 28.8 min
        assert.ok(Math.abs(d2s) < 2e-6, `sun curvature ${n.t0}`);
        const vm = (n.moon[2] - n.moon[0]) / 2, vs = (n.sun[2] - n.sun[0]) / 2;
        assert.ok(vm > 0.2 && vm < 0.33 && vs > 0.0185 && vs < 0.021, `speeds ${n.t0}`);
        assert.ok(Math.abs(n.tt - n.t0) <= H, `root inside window ${n.t0}`);
        assert.ok(n.deltaTH > -6 && n.deltaTH < 70, `Delta T ${n.t0}`);
    }
    for (const t of terms) {
        const d2 = t.sun[2] - 2 * t.sun[1] + t.sun[0], v = (t.sun[2] - t.sun[0]) / 2;
        assert.ok(Math.abs(d2) < 2e-6 && v > 0.0185 && v < 0.021, `sun samples ${t.t0}`);
        assert.ok(Math.abs(t.tt - t.t0) <= H, `term root inside window ${t.t0}`);
        assert.equal(t.deg % 30, 0);
    }
    for (const [year, e] of Object.entries(P.ESPENAK_NEW_MOONS)) {
        const jds = e.list.map(s => P.espenakJd(Number(year), s));
        assert.ok(jds.length === 12 || jds.length === 13, year);
        for (let i = 1; i < jds.length; i++) assert.ok(jds[i] - jds[i - 1] > 29.2 && jds[i] - jds[i - 1] < 29.9, `${year} ${e.list[i]}`);
    }
    Object.assign(counts, { horizonsNewMoons: nms.length, horizonsTerms: terms.length, espenakYears: Object.keys(P.ESPENAK_NEW_MOONS).length });
});

// Measured on 2026-10-22 (ORACLE_V3.md section 2). Pinned so that any change of oracle or data is visible.
const NEW_MOON_TT_ERROR = {
    '1800-1899': { n: 98, max: 0.14, rms: 0.06 }, '1900-1999': { n: 151, max: 0.2, rms: 0.08 }, '2000-2025': { n: 24, max: 0.1, rms: 0.05 },
    '2026-2099': { n: 13, max: 0.18, rms: 0.11 }, '2100-2149': { n: 26, max: 0.15, rms: 0.07 }, '2150-2199': { n: 61, max: 0.14, rms: 0.06 }
};

test('oracle new moons (Meeus ch. 49) vs DE441 in dynamical time: per-range max and RMS, within the stated bound', () => {
    const errs = nms.map(n => {
        const jde = O.trueNewMoonJde(n.k);
        assert.ok(Math.abs(jde - n.tt) < 0.01, `lunation match ${n.t0}`);
        return [range(n.y), (jde - n.tt) * 1440];
    });
    const s = stats(errs);
    assert.deepEqual(s, NEW_MOON_TT_ERROR);
    assert.ok(Math.max(...errs.map(([, e]) => Math.abs(e))) <= O.NEW_MOON_EPHEMERIS_BOUND_MIN);
    counts.newMoonTtErrorMinutes = s;
});

test('Delta T: Espenak & Meeus 2006 vs the observed Horizons values (1801-2025), and UT error of the oracle', () => {
    const dts = [], uts = [];
    for (const n of nms.filter(x => x.y <= P.LAST_OBSERVED_DELTA_T_YEAR)) {
        dts.push([range(n.y), O.deltaTSeconds(decimalYear(n.tt)) - n.deltaTH]);
        uts.push([range(n.y), (O.trueNewMoonUt(n.k) - (n.tt - n.deltaTH / 86400)) * 1440]);
    }
    const sd = stats(dts), su = stats(uts);
    assert.deepEqual(Object.fromEntries(Object.entries(sd).map(([r, a]) => [r, a.max])), { '1800-1899': 4.86, '1900-1999': 1.16, '2000-2025': 4.66 });
    assert.deepEqual(Object.fromEntries(Object.entries(su).map(([r, a]) => [r, a.max])), { '1800-1899': 0.21, '1900-1999': 0.2, '2000-2025': 0.14 });
    // The observed-era margin covers both: Delta T within OBSERVED_DELTA_T_BOUND_S and UT error within the margin.
    assert.ok(Math.max(...dts.map(([, v]) => Math.abs(v))) <= O.OBSERVED_DELTA_T_BOUND_S - 3);
    assert.ok(Math.max(...uts.map(([, v]) => Math.abs(v))) <= O.NEW_MOON_EPHEMERIS_BOUND_MIN + O.OBSERVED_DELTA_T_BOUND_S / 60);
    counts.deltaTDiffSeconds = sd; counts.newMoonUtErrorMinutes = su;
});

test('oracle principal terms (Meeus ch. 25 low-accuracy Sun) vs DE441: measured error justifies the 30 min margin', () => {
    const errs = terms.map(t => [range(t.y), (oracleTermJde(t.deg, t.t0) - t.tt) * 1440]);
    const s = stats(errs);
    assert.deepEqual(Object.fromEntries(Object.entries(s).map(([r, a]) => [r, [a.n, a.max]])),
        { '1800-1899': [43, 8.91], '1900-1999': [45, 10.26], '2000-2025': [2, 1.46], '2026-2099': [12, 8.18], '2100-2149': [13, 7.77], '2150-2199': [27, 6.77] });
    const maxErr = Math.max(...errs.map(([, e]) => Math.abs(e)));
    // Bias: the oracle is early in most cases (negative error); a single DE441 comparison decides near cases.
    assert.ok(errs.filter(([, e]) => e < 0).length > errs.length / 2);
    assert.ok(2 * maxErr + 3 * O.predictedDeltaTSigmaSeconds(2199) / 60 < O.TERM_MARGIN_MIN);
    counts.termErrorMinutes = s;
});

test('range-dependent new-moon margin: values, and coverage of measured error plus Delta T uncertainty', () => {
    assert.equal(O.newMoonMarginMinutes(1800), 1);
    assert.equal(O.newMoonMarginMinutes(2025), 1);
    assert.equal(O.newMoonMarginMinutes(2026), 10);
    assert.equal(O.newMoonMarginMinutes(2199), 10);
    // Huber 3 sigma in minutes (NASA GSFC formula, calibration 2005); the fixture's copy agrees with the oracle's.
    const s3 = y => 3 * O.predictedDeltaTSigmaSeconds(y) / 60;
    assert.deepEqual([2054, 2100, 2150, 2199].map(y => Number(s3(y).toFixed(1))), [0.9, 2.4, 4.6, 7.1]);
    for (const y of [2030, 2100, 2199]) assert.equal(P.huberSigmaSeconds(y), O.predictedDeltaTSigmaSeconds(y));
    const measuredTt = Math.max(...Object.values(NEW_MOON_TT_ERROR).map(a => a.max));
    for (let y = 1800; y <= 2199; y++) {
        const dT = y <= O.LAST_OBSERVED_DELTA_T_YEAR ? 4.86 / 60 : (O.OBSERVED_DELTA_T_BOUND_S + 3 * O.predictedDeltaTSigmaSeconds(y)) / 60;
        assert.ok(O.newMoonMarginMinutes(y) >= 2 * measuredTt + dT, `margin ${y}`);
    }
});

test('Espenak tables (same algorithm family): agree with DE441 and with the oracle up to rounding; post-2100 spread is Delta T', () => {
    const rows = [];
    for (const [ys, e] of Object.entries(P.ESPENAK_NEW_MOONS)) {
        const year = Number(ys);
        for (const s of e.list) {
            const jd = P.espenakJd(year, s);
            const k = [kOf(jd) - 1, kOf(jd), kOf(jd) + 1].reduce((b, x) => (Math.abs(O.trueNewMoonUt(x) - jd) < Math.abs(O.trueNewMoonUt(b) - jd) ? x : b));
            const vsOracle = (O.trueNewMoonUt(k) - jd) * 1440;
            if (year <= P.LAST_OBSERVED_DELTA_T_YEAR) assert.ok(Math.abs(vsOracle) <= 0.6, `${year} ${s} vs oracle ${vsOracle}`);
            else assert.ok(Math.abs(vsOracle) <= 0.5 + 3 * O.predictedDeltaTSigmaSeconds(year) / 60, `${year} ${s}`);
            const d = nms.find(n => n.k === k);
            if (d && d.y <= P.LAST_OBSERVED_DELTA_T_YEAR) {
                const vsDe = (d.tt - d.deltaTH / 86400 - jd) * 1440;
                assert.ok(Math.abs(vsDe) <= 0.7, `${year} ${s} vs DE441 ${vsDe}`); // 0.21 min + rounding to the minute
                rows.push(vsDe);
            }
            if (year > 2100) rows.push(null);
        }
    }
    counts.espenakVsDe441Checked = rows.filter(r => r !== null).length;
    // Post-2100 the Espenak tables are 2-3 min later than the oracle: a different Delta T prediction, not ephemeris.
    const lag = P.ESPENAK_NEW_MOONS[2199].list.map(s => { const jd = P.espenakJd(2199, s); const k = kOf(jd); return (jd - O.trueNewMoonUt(k)) * 1440; });
    assert.ok(lag.every(x => x > 2 && x < 3.5));
});

test('boundary events: local day at UTC+7, UTC+8 and Beijing LMT from the PUBLISHED instant (pinned)', () => {
    const at = iso => Date.parse(`${iso}T12:00:00Z`) / 86400000 + 2440587.5;
    const computed = P.BOUNDARY_DECISIONS.map(d => {
        const ev = d.kind === 'new_moon'
            ? nms.reduce((b, x) => (Math.abs(x.tt - at(d.date)) < Math.abs(b.tt - at(d.date)) ? x : b))
            : terms.find(x => x.deg === d.deg && Math.abs(x.tt - at(d.date)) < 1.5);
        assert.ok(ev && Math.abs(ev.tt - at(d.date)) < 1.5, d.id);
        const p = P.publishedUt(ev.tt, ev.deltaTH);
        const L = P.localDays(p.ut, p.uncertaintyMin);
        const ut = new Date(Math.round((p.ut - 2440587.5) * 1440) * 60000).toISOString().slice(0, 16) + 'Z';
        return { id: d.id, kind: d.kind, date: d.date, ...(d.kind === 'zhongqi' ? { deg: d.deg } : {}), ut, uncertaintyMin: Number(p.uncertaintyMin.toFixed(2)),
            utc7: L.utc7.local, utc8: L.utc8.local, beijingLmt: L.beijingLmt.local, undecided: Object.keys(L).filter(k => !L[k].decided) };
    });
    assert.deepEqual(computed, P.BOUNDARY_DECISIONS.map(d => ({ ...d, undecided: [...d.undecided] })));
    counts.boundaryEvents = computed.length;
    counts.undecided = computed.filter(d => d.undecided.length).map(d => d.id);
});

test('1925: the published new moon is on 24 January at every candidate meridian, 75-135 min before midnight', () => {
    const d = P.BOUNDARY_DECISIONS.find(x => x.id === 'tet_1925_divergence');
    assert.deepEqual([d.utc7, d.utc8, d.beijingLmt], ['1925-01-24 21:45', '1925-01-24 22:45', '1925-01-24 22:31']);
    assert.deepEqual(d.undecided, []);
    assert.equal(P.ESPENAK_NEW_MOONS[1925].list[0], '01-24 14:45');
    // So Tet 1925 is 24 January astronomically; the converter's 25 January stays a pinned divergence.
    const div = O.DIVERGENCES.find(x => x.kind === 'tet' && x.date === '1925-01-24');
    assert.deepEqual([div.oracle, div.converter], ['1925-01-24', '1925-01-25']);
});

test('pre-1900 month-start divergences: the published instant is before Beijing midnight on the earlier day', () => {
    const rows = O.DIVERGENCES.filter(d => d.kind === 'month_start' && /^New moon \d\d:\d\d UT/.test(d.reason));
    assert.equal(rows.length, 14);
    for (const r of rows) {
        const d = P.BOUNDARY_DECISIONS.find(x => x.kind === 'new_moon' && x.date === r.date && x.id.startsWith('pre1900_day'));
        assert.ok(d, r.date);
        assert.equal(d.beijingLmt.slice(0, 10), r.date, `${r.date}: astronomical day at Beijing LMT`);
        assert.ok(d.beijingLmt.slice(11) >= '23:15' && d.beijingLmt.slice(11) < '24:00');
    }
});

test('NEAR_BOUNDARY years decided on the published instant (version 2 list, H-MER meridian), pinned verdicts', () => {
    const at = iso => Date.parse(`${iso}T12:00:00Z`) / 86400000 + 2440587.5;
    const hours = name => P.MERIDIANS[name];
    const computed = [];
    for (const v of P.NEAR_YEAR_VERDICTS) {
        const near = O.NEAR_BOUNDARY_YEARS.find(y => y.lunarYear === v.lunarYear);
        const dec = P.BOUNDARY_DECISIONS.find(d => d.id === v.cause);
        const isTerm = dec.kind === 'zhongqi';
        // The oracle's own instant of the same event (for its local day at the H-MER meridian of that date).
        const y = Number(dec.date.slice(0, 4)), ev = O.computeEvents(y, y);
        const pool = isTerm ? ev.terms.filter(t => t.deg === dec.deg) : ev.newMoons;
        const o = pool.reduce((b, x) => (Math.abs(x.ut - at(dec.date)) < Math.abs(b.ut - at(dec.date)) ? x : b));
        assert.equal(O.historicalMeridianHours(o.ut), hours(v.meridian), `${v.lunarYear} meridian`);
        const oracleDay = Math.floor(o.ut + 0.5 + hours(v.meridian) / 24);
        const pubDay = Math.floor(Date.parse(`${dec[v.meridian].slice(0, 10)}T00:00:00Z`) / 86400000 + 2440588);
        const nominal = v.quantity === 'tet' ? near.tet : near.leapMonth;
        const alternative = v.quantity === 'tet' ? near.alternatives.tet[0] : near.alternatives.leapMonth[0];
        const undecided = dec.undecided.includes(v.meridian);
        const published = undecided ? null : (pubDay === oracleDay ? nominal : alternative);
        const converter = v.quantity === 'tet' ? near.converterTet : near.converterLeap;
        const verdict = undecided ? 'UNDECIDED' : published === converter ? 'CONVERTER_AGREES' : 'CONVERTER_DIFFERS';
        computed.push({ lunarYear: v.lunarYear, quantity: v.quantity, cause: v.cause, meridian: v.meridian, oracleNominal: nominal, published, converter, verdict });
    }
    assert.deepEqual(computed, P.NEAR_YEAR_VERDICTS.map(v => ({ ...v })));
    // Every version 2 near year (each near quantity) has a verdict; nothing is silently skipped.
    const want = O.NEAR_BOUNDARY_YEARS.flatMap(y => [...(y.nearTet ? [`${y.lunarYear}:tet`] : []), ...(y.nearLeap ? [`${y.lunarYear}:leap`] : [])]).sort();
    assert.deepEqual(P.NEAR_YEAR_VERDICTS.map(v => `${v.lunarYear}:${v.quantity}`).sort(), want);
    // A CONVERTER_DIFFERS verdict must be a pinned divergence.
    for (const v of P.NEAR_YEAR_VERDICTS.filter(x => x.verdict === 'CONVERTER_DIFFERS')) {
        assert.ok(O.DIVERGENCES.some(d => d.kind === v.quantity && d.date.startsWith(String(v.lunarYear))), `${v.lunarYear}`);
    }
    counts.nearVerdicts = Object.fromEntries(['CONVERTER_AGREES', 'CONVERTER_DIFFERS', 'UNDECIDED'].map(k => [k, P.NEAR_YEAR_VERDICTS.filter(v => v.verdict === k).length]));
});

test('summary (logged for ORACLE_V3.md)', () => {
    console.log(`published astronomy vs ${O.ORACLE_ID}: ${JSON.stringify(counts)}`);
});

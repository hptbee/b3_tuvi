#!/usr/bin/env node
// Calendar V4 compatibility report (observed only): what the B3 default convention changes against the legacy converter.
// Writes docs/engineering/calendar/calendar-v4-compatibility.json and CALENDAR_V4_COMPATIBILITY.md.
// Three separate levels, aggregate only (no birth rows):
//   calendar        overridden and uncertain civil dates (counts, spans)
//   chart           Menh, Than, Cuc, star placement, year stem / branch and Tu Hoa on the overridden dates, 12 hour branches x 2 genders,
//                   cast with the legacy lunar value and with the B3 lunar value
//   interpretation  internal claim eligibility on the same cases, and the 1984-1995 applicability cohort before / after
//
// Usage
//   node scripts/calendarV4Compatibility.mjs           write both files
//   node scripts/calendarV4Compatibility.mjs --check   exit 1 if a committed file differs from a fresh build
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { B3_CALENDAR_CONVENTION, B3_OVERRIDES_SHA256, b3OverrideSpans, b3UncertainSpans, convertB3 } from '../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { solarToLunar } from '../src/engine/lunar.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { fixedCoverageInputs, interpretationApplicabilityReport } from './interpretationApplicability.mjs';

const CAL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'engineering', 'calendar');
export const JSON_PATH = resolve(CAL_DIR, 'calendar-v4-compatibility.json');
export const MD_PATH = resolve(CAL_DIR, 'CALENDAR_V4_COMPATIBILITY.md');
const SCHEMA = 'calendar-v4-compatibility/v1';

const parts = (iso) => { const [year, month, day] = iso.split('-').map(Number); return { day, month, year }; };
const addDays = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
const days = (from, to) => { const out = []; for (let d = from; d <= to; d = addDays(d, 1)) out.push(d); return out; };
const spanDays = (s) => Math.round((Date.parse(s.to) - Date.parse(s.from)) / 864e5) + 1;
const sha = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

function cast(lunar, hour, gender) {
    const tuviInfo = calculateTuVi(lunar.canIndex, lunar.chiIndex, lunar.lunarDay, lunar.lunarMonth, hourBranchIndex(hour), gender, lunar.isLeapMonth);
    const chart = normalizeChart({ tuviInfo, lunarInfo: lunar, input: {} });
    if (!chart.ok) throw new Error('chart not ok');
    const stars = new Map(), hoa = new Map();
    for (const palace of chart.palaces) for (const star of palace.stars) {
        stars.set(star.starId, palace.id);
        if (star.starId.startsWith('hoa_')) hoa.set(star.starId, `${palace.id}:${star.association?.sourceStarId ?? ''}`);
    }
    const eligible = new Set();
    for (const statement of interpretChart(chart).statements) for (const gate of statement.claimApplicability) if (gate.eligible) eligible.add(gate.claimId);
    return { menh: tuviInfo.menh, than: tuviInfo.than, cuc: tuviInfo.cucInfo, canIndex: lunar.canIndex, chiIndex: lunar.chiIndex, stars, hoa, eligible };
}

function chartLevel(basis = 'DECIDED') {
    const claimIds = claimsDoc.claims.map((c) => c.claimId);
    const perClaim = Object.fromEntries(claimIds.map((id) => [id, { eligibleLegacy: 0, eligibleB3: 0, gained: 0, lost: 0 }]));
    const bySpan = [];
    const total = { cases: 0, casesWithAnyChartChange: 0, menh: 0, than: 0, cuc: 0, starPlacement: 0, yearStem: 0, yearBranch: 0, tuHoa: 0, starsMoved: 0, casesWithEligibilityChange: 0 };
    for (const span of b3OverrideSpans().filter((s) => s.basis === basis)) {
        const row = { from: span.from, to: span.to, cases: 0, casesWithAnyChartChange: 0, menh: 0, than: 0, cuc: 0, starPlacement: 0, yearStem: 0, yearBranch: 0, tuHoa: 0, starsMoved: 0, casesWithEligibilityChange: 0 };
        for (const iso of days(span.from, span.to)) {
            const p = parts(iso), legacyLunar = solarToLunar(p.day, p.month, p.year), b3Lunar = convertB3(p).lunar;
            for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
                // hour is the clock hour of each of the 12 hour branches (0 = Ti, 2 = Suu, ...): hourBranchIndex(hour) takes 0..23.
                const a = cast(legacyLunar, hour, gender), b = cast(b3Lunar, hour, gender);
                const moved = [...a.stars].filter(([id, palace]) => b.stars.get(id) !== palace).length;
                const flags = {
                    menh: a.menh !== b.menh, than: a.than !== b.than, cuc: a.cuc !== b.cuc, starPlacement: moved > 0,
                    yearStem: a.canIndex !== b.canIndex, yearBranch: a.chiIndex !== b.chiIndex,
                    tuHoa: JSON.stringify([...a.hoa].sort()) !== JSON.stringify([...b.hoa].sort())
                };
                const eligibilityChange = claimIds.some((id) => a.eligible.has(id) !== b.eligible.has(id));
                for (const id of claimIds) {
                    const c = perClaim[id], x = a.eligible.has(id), y = b.eligible.has(id);
                    c.eligibleLegacy += Number(x); c.eligibleB3 += Number(y); c.gained += Number(!x && y); c.lost += Number(x && !y);
                }
                row.cases++; row.starsMoved += moved; row.casesWithEligibilityChange += Number(eligibilityChange);
                for (const k of Object.keys(flags)) row[k] += Number(flags[k]);
                row.casesWithAnyChartChange += Number(Object.values(flags).some(Boolean));
            }
        }
        bySpan.push(row);
        for (const k of Object.keys(total)) total[k] += row[k];
    }
    return { chart: { basis, castingCases: 'each overridden civil date x 12 hour branches x 2 genders', total, bySpan }, claims: { claimCount: claimIds.length, perClaim } };
}

function cohort() {
    const inputs = fixedCoverageInputs();
    const lunarChanged = inputs.filter((i) => JSON.stringify(convertB3(i).lunar) !== JSON.stringify(solarToLunar(i.day, i.month, i.year))).length;
    const uncertain = inputs.filter((i) => convertB3(i).calendar.certainty !== 'COMPUTED').length;
    const report = interpretationApplicabilityReport();
    // The cohort script casts with the legacy converter. When no cohort input changes its lunar date under B3, the B3 cohort is the
    // same computation; if any did change, the report would be recomputed (not the case today, guarded below).
    if (lunarChanged !== 0) throw new Error('cohort lunar dates changed under B3: recompute the cohort with convertB3 before reporting');
    return {
        cohortId: report.cohortId, charts: report.summary.charts, inputsWhoseLunarDateChangesUnderB3: lunarChanged, inputsOnUncertainDates: uncertain,
        chartsWithAnyClaimBefore: report.summary.chartsWithAnyClaim, chartsWithAnyClaimAfter: report.summary.chartsWithAnyClaim, chartsWithoutAnyClaim: report.summary.chartsWithoutAnyClaim,
        claimHits: report.summary.claimHits, applicabilityPercent: Number(report.summary.applicabilityPercent.toFixed(4)),
        reportDigestSha256: sha(report), note: 'The old 647/770 value stays recorded as the pre-V4 reference; it is unchanged because no cohort input falls on an overridden or uncertain date.'
    };
}

export function buildReport() {
    const overrides = b3OverrideSpans(), uncertain = b3UncertainSpans();
    const sum = (list, pred = () => true) => list.filter(pred).reduce((n, s) => n + spanDays(s), 0);
    const calendar = {
        overriddenSpans: overrides.map((s) => ({ from: s.from, to: s.to, days: spanDays(s), basis: s.basis })),
        overriddenDecidedDays: sum(overrides, (s) => s.basis === 'DECIDED'), overriddenNominalUnderUncertaintyDays: sum(overrides, (s) => s.basis === 'NOMINAL_UNDER_UNCERTAINTY'),
        overriddenDays: sum(overrides, (s) => s.basis === 'DECIDED'), overriddenDays1960to2100: sum(overrides, (s) => s.to <= '2100-12-31'), overriddenDays2101to2199: sum(overrides, (s) => s.from >= '2101-01-01'),
        uncertainSpanCount: uncertain.length, uncertainDays: sum(uncertain), uncertainDays1960to2100: sum(uncertain, (s) => s.to <= '2100-12-31'), uncertainDays2101to2199: sum(uncertain, (s) => s.from >= '2101-01-01'),
        uncertainDaysByReason: Object.fromEntries([...new Set(uncertain.map((s) => s.reason))].sort().map((r) => [r, sum(uncertain, (s) => s.reason === r)])),
        uncertainSpans: uncertain.map((s) => ({ from: s.from, to: s.to, days: spanDays(s), reason: s.reason })),
        totalDaysInRange: days('1960-01-01', '2199-12-31').length
    };
    const { chart, claims } = chartLevel();
    const nominal = chartLevel('NOMINAL_UNDER_UNCERTAINTY');
    chart.nominalUnderUncertainty = { castingCases: 'each nominal-under-uncertainty civil date x 12 hour branches x 2 genders (value flagged BOUNDARY_UNCERTAIN)', total: nominal.chart.total, bySpan: nominal.chart.bySpan };
    return {
        schema: SCHEMA, convention: B3_CALENDAR_CONVENTION, overridesSha256: B3_OVERRIDES_SHA256,
        classification: 'observed differences between solarToLunar and the B3 default convention; internal engineering report, not a correctness claim about either',
        levels: { calendar, chart, interpretation: { claimEligibilityOnOverriddenCases: claims, applicabilityCohort: cohort() } }
    };
}

function renderMarkdown(report) {
    const { calendar, chart, interpretation } = report.levels;
    const t = chart.total, c = interpretation.applicabilityCohort;
    const pct = (n) => `${n} (${(n / t.cases * 100).toFixed(1)}%)`;
    const claimRows = Object.entries(interpretation.claimEligibilityOnOverriddenCases.perClaim)
        .map(([id, v]) => `| ${id} | ${v.eligibleLegacy} | ${v.eligibleB3} | ${v.gained} | ${v.lost} |`).join('\n');
    return `# Calendar V4 compatibility report

Generated by \`backend/scripts/calendarV4Compatibility.mjs\` (\`--check\` verifies it). Convention \`${report.convention}\`, override table sha256 \`${report.overridesSha256}\`. Observed only: it lists what differs from the legacy converter and makes no claim that either value is right. No birth rows; aggregates only. The three levels below are separate on purpose.

## 1. Calendar level

| Measure | Value |
| --- | --- |
| Days in the supported range 1960-01-01..2199-12-31 | ${calendar.totalDaysInRange} |
| Overridden days, decided (B3 differs from legacy) | ${calendar.overriddenDays} (all in 1960-1967) |
| Overridden days, nominal under uncertainty (best DE441 estimate differs from legacy; flagged BOUNDARY_UNCERTAIN) | ${calendar.overriddenNominalUnderUncertaintyDays} |
| Uncertain days (BOUNDARY_UNCERTAIN; value = best DE441 estimate, equal to legacy except the nominal overrides above) | ${calendar.uncertainDays} in ${calendar.uncertainSpanCount} spans (1960-2100: ${calendar.uncertainDays1960to2100}; 2101-2199: ${calendar.uncertainDays2101to2199}) |
| Uncertain days by reason | ${Object.entries(calendar.uncertainDaysByReason).map(([r, n]) => `${r}: ${n}`).join('; ')}; PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT: ${calendar.uncertainDaysByReason.PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT ?? 0} |

Overridden spans: ${calendar.overriddenSpans.map((s) => `${s.from}..${s.to} (${s.days} days)`).join(', ')}.

The uncertain spans (${calendar.uncertainSpanCount}) are listed in \`calendar-v4-compatibility.json\`.

## 2. Chart level (decided overridden dates; the ${report.levels.chart.nominalUnderUncertainty.total.cases} nominal-under-uncertainty cases are in the JSON)

Each decided overridden civil date is cast for 12 hour branches and 2 genders with the legacy lunar value and with the B3 value: ${t.cases} cases.

| Changed between legacy and B3 | Cases |
| --- | --- |
| Any chart-level change | ${pct(t.casesWithAnyChartChange)} |
| Menh palace | ${pct(t.menh)} |
| Than palace | ${pct(t.than)} |
| Cuc | ${pct(t.cuc)} |
| Any star placement | ${pct(t.starPlacement)} (${t.starsMoved} star placements moved in total) |
| Year stem | ${pct(t.yearStem)} |
| Year branch | ${pct(t.yearBranch)} |
| Tu Hoa (palace or source star) | ${pct(t.tuHoa)} |

Per span figures are in the JSON. Only the 1965-02-01..03-02 span changes the lunar year (and so the year stem and branch). Tu Hoa also differs elsewhere because a Hoa follows the palace of its source star, and the source stars move when the lunar day or month changes.

## 3. Interpretation level

Internal claim eligibility (not a public release; the ${interpretation.claimEligibilityOnOverriddenCases.claimCount} claims stay withheld) on the same ${t.cases} cases: ${pct(t.casesWithEligibilityChange)} cases change the eligible claim set.

| Claim | Eligible legacy | Eligible B3 | Gained | Lost |
| --- | --- | --- | --- | --- |
${claimRows}

Applicability cohort \`${c.cohortId}\` (${c.charts} charts): charts with at least one eligible claim before ${c.chartsWithAnyClaimBefore}, after ${c.chartsWithAnyClaimAfter}; inputs whose lunar date changes under B3: ${c.inputsWhoseLunarDateChangesUnderB3}; inputs on uncertain dates: ${c.inputsOnUncertainDates}. ${c.note}
`;
}

export function build({ check = false } = {}) {
    const report = buildReport();
    const jsonText = `${JSON.stringify(report, null, 2)}\n`, mdText = renderMarkdown(report);
    const problems = [];
    for (const [path, text] of [[JSON_PATH, jsonText], [MD_PATH, mdText]]) {
        if (check) {
            const have = existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : null;
            if (have !== text) problems.push(`${path} differs from a fresh build`);
        } else writeFileSync(path, text);
    }
    return problems;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
    const check = process.argv.includes('--check');
    const problems = build({ check });
    if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
    else console.log(check ? 'calendar V4 compatibility report is up to date' : 'calendar V4 compatibility report written');
}

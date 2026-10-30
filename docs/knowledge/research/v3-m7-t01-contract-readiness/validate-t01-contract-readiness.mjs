#!/usr/bin/env node
// Read-only validator for the M7 / P7-T01 contract-readiness packet (see README.md).
//   node docs/knowledge/research/v3-m7-t01-contract-readiness/validate-t01-contract-readiness.mjs
// It never writes. It re-checks:
//   1. source pins: raw file SHA-256, LF span SHA-256 and clause presence for every retained span;
//   2. upstream pins: the exact bytes of the inherited T01 packets, decision record and the T01 code path;
//   3. scenarios: an independent calendar-only recomputation (B3 calendar + arithmetic, no temporal code) of every
//      scenario operand, agreement with the recorded engine observation, and the PROPOSED reference status;
//   4. the Tết window used for year-boundary decisiveness, scanned from the B3 calendar.
// The full engine re-observation lives in the node:test file; it needs backend dependencies (ajv) and is skipped
// with an explicit UNKNOWN reason when they are absent. Nothing here evaluates, adopts or publishes T01.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '../../../..');
export const sha = b => createHash('sha256').update(b).digest('hex');
const lf = b => b.toString('utf8').replace(/\r\n/g, '\n');
const readRepo = p => readFileSync(resolve(ROOT, p));
export const loadJson = name => JSON.parse(readFileSync(resolve(HERE, name), 'utf8'));
export const mod12 = n => ((n % 12) + 12) % 12;

const { convertB3 } = await import(pathToFileURL(resolve(ROOT, 'backend/src/calendar/b3Calendar.js')).href);

// ---------- independent calendar-only oracle ----------
/** Hour 23 and 0 are Tý (0); hour h maps to floor((h+1)/2) mod 12. */
export const hourBranch = h => Math.floor((h + 1) / 2) % 12;
/** Standard An Mệnh arithmetic on TY_ZERO: month 1 starts at Dần (2) forward, hour counted backward. */
export const menhOf = (lunarMonth, hour) => mod12(2 + (lunarMonth - 1) - hourBranch(hour));
/** Year-branch pointer on TY_ZERO: 1984 (Giáp Tý) is Tý. */
export const pointerOf = lunarYear => mod12(lunarYear - 1984);
const iso = d => `${String(d.year).padStart(4, '0')}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
const addDays = (d, n) => { const t = new Date(Date.UTC(d.year, d.month - 1, d.day + n)); return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() }; };

/** Civil date of lunar 1/1 (non-leap) for civil year y under the B3 calendar. */
export function tetOf(year) {
    for (let d = { year, month: 1, day: 15 }; d.month < 3; d = addDays(d, 1)) {
        const c = convertB3(d);
        if (c.ok && c.lunar.lunarMonth === 1 && c.lunar.lunarDay === 1 && !c.lunar.isLeapMonth) return d;
    }
    return null;
}
/** Lập Xuân falls on 3–5 February (AI recall; no repository witness, B3 computes no solar terms). */
export const LAP_XUAN_RANGE = Object.freeze({ from: '02-03', to: '02-05', evidence: 'AI_RECALL_NOT_REPOSITORY_SOURCED' });

/** A view date whose lunar-year identity could differ between the Tết and a Lập Xuân boundary. */
export function boundaryWindow(view) {
    const tet = tetOf(view.year);
    if (!tet) return null;
    const md = iso(view).slice(5), tetMd = iso(tet).slice(5);
    const lower = tetMd < LAP_XUAN_RANGE.from ? tetMd : LAP_XUAN_RANGE.from;
    const lastBeforeTet = iso(addDays(tet, -1)).slice(5);
    const upper = lastBeforeTet > LAP_XUAN_RANGE.to ? lastBeforeTet : LAP_XUAN_RANGE.to;
    const inWindow = md >= lower && md <= upper;
    // Before Tết the Tết year is the previous one; a Lập Xuân reading could already be the next branch.
    return { tet: iso(tet), inWindow, alternativeShift: !inWindow ? 0 : md < tetMd ? 1 : -1 };
}

/** Calendar-only recomputation of one scenario's operands. No temporal, readiness or chart code is used. */
export function independentOf(s) {
    const out = { natalCertainty: null, natalLunar: null, menhBranch: null, alternativeMenh: {}, viewLunarYear: null, pointerBranch: null, viewCertainty: null, boundary: null };
    const n = convertB3({ year: s.natal.year, month: s.natal.month, day: s.natal.day });
    if (!n.ok) return { ...out, natalError: n.code };
    const l = n.lunar;
    out.natalCertainty = n.calendar.certainty;
    out.natalLunar = { lunarYear: l.lunarYear, lunarMonth: l.lunarMonth, lunarDay: l.lunarDay, isLeapMonth: l.isLeapMonth };
    // B3 engine leap convention ENGINE_DAY15_SPLIT: days 1-15 of a leap month count as that month, 16+ as the next.
    const month = l.isLeapMonth && l.lunarDay > 15 ? l.lunarMonth + 1 : l.lunarMonth;
    out.menhBranch = menhOf(month, s.natal.hour);
    if (l.isLeapMonth) out.alternativeMenh.NATAL_LEAP_MONTH_CONVENTION = menhOf(l.lunarDay > 15 ? l.lunarMonth : l.lunarMonth + 1, s.natal.hour);
    if (s.natal.hour === 23) {
        const next = convertB3(addDays(s.natal, 1));
        if (next.ok && next.lunar.lunarMonth === 1 && next.lunar.lunarDay === 1 && !next.lunar.isLeapMonth && next.lunar.lunarYear === l.lunarYear + 1)
            out.alternativeMenh.NATAL_YEAR_TY_ROLLOVER_CONVENTION = menhOf(1, 0);
    }
    const date = s.request?.view?.date;
    if (date) {
        const v = convertB3(date);
        if (v.ok) {
            out.viewLunarYear = v.lunar.lunarYear; out.pointerBranch = pointerOf(v.lunar.lunarYear); out.viewCertainty = v.calendar.certainty;
            out.boundary = boundaryWindow(date);
        } else out.viewError = v.code;
    }
    return out;
}

// ---------- PROPOSED reference outcome (CONTRACT_READINESS.md §6); a specification check, not an evaluator ----------
// UNRESOLVED (D-T01-2 option C) and CONTESTED (a future declared peer) are in the vocabulary; no current scenario reaches them.
export const STATUSES = Object.freeze(['REJECTED_BINDING', 'REJECTED_REQUEST', 'NOT_EVALUABLE', 'DOES_NOT_APPLY', 'UNRESOLVED', 'CONTESTED', 'APPLIES', 'APPLIES_UNDER_CONVENTION']);

/** CONTRACT_READINESS.md §6: every reason code belongs to exactly one pre-applicability outcome. */
export const REASON_CLASSES = Object.freeze({
    REJECTED_BINDING: ['INVALID_BIRTH_INPUT', 'INVALID_CALENDAR_INPUT', 'INVALID_COMMITTED_CHART', 'STALE_OR_MISMATCHED_NATAL_CHART', 'CONFLICTING_NATAL_CALENDAR',
        'INVALID_TEMPORAL_REQUEST', 'UNSUPPORTED_SOURCE_CALCULATION_PERIOD_BINDING', 'UNSUPPORTED_TEMPORAL_CANONICAL_BINDING', 'UNTRUSTED_TEMPORAL_NATAL', 'UNTRUSTED_TEMPORAL_CONTEXT',
        'SOURCE_EVIDENCE_PIN_MISMATCH', 'TEMPORAL_SOURCE_PIN_MISMATCH', 'TEMPORAL_CANONICAL_SOURCE_PIN_MISMATCH', 'BINDING_REDERIVATION_MISMATCH'],
    REJECTED_REQUEST: ['CONFLICTING_VIEW_CAN_CHI', 'CONFLICTING_VIEW_BRANCH', 'VIEW_YEAR_BEFORE_NATAL_YEAR', 'VIEW_DATE_BEFORE_NATAL_YEAR', 'INVALID_VIEW_DATE',
        'VIEW_DATE_OUTSIDE_CALENDAR', 'DERIVED_AGE_REQUIRES_VIEW_DATE', 'CONFLICTING_EXPLICIT_AGES', 'INVALID_TEMPORAL_OPTIONS', 'UNSUPPORTED_CONVENTION_VALUE'],
    NOT_EVALUABLE: ['NATAL_CALENDAR_BOUNDARY_UNCERTAIN', 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'OUTSIDE_PRODUCT_RANGE', 'CIVIL_YEAR_NOT_ACCEPTED', 'MISSING_VIEW_YEAR_IDENTITY',
        'missing_view_year_branch', 'MISSING_VIEW_LUNAR_YEAR_IDENTITY', 'TIMEZONE_UNSPECIFIED', 'UNSUPPORTED_TIMEZONE', 'YEAR_BOUNDARY_UNSPECIFIED', 'UNSUPPORTED_YEAR_BOUNDARY'],
});
/** Codes introduced by the delta; current code does not emit them. */
export const DELTA_REASON_CODES = Object.freeze(['BINDING_REDERIVATION_MISMATCH', 'UNSUPPORTED_CONVENTION_VALUE', 'MISSING_VIEW_LUNAR_YEAR_IDENTITY']);
export const classOfReason = code => Object.keys(REASON_CLASSES).find(k => REASON_CLASSES[k].includes(code)) ?? null;

/** Known convention names. lap_xuan is named but not admitted (NOT_EVALUABLE); any other value is unregistered (REJECTED_REQUEST). */
export const CONVENTION_REGISTRY = Object.freeze({
    ageConvention: ['caller_supplied_nominal_age', 'lunar_year_difference_plus_one'],
    yearBoundary: ['lunar_new_year', 'lap_xuan'],
    leapMonth: ['not_applied'],
});
export const unregisteredConventions = request => Object.entries(request?.conventions ?? {})
    .filter(([k, v]) => !(CONVENTION_REGISTRY[k] ?? []).includes(v)).map(([k]) => k);

/** True when backend dependencies needed by the engine re-observation resolve. */
export function runtimeAvailable() {
    try { createRequire(resolve(ROOT, 'backend/package.json')).resolve('ajv'); return true; } catch { return false; }
}

export function referenceOutcome(s, ind = independentOf(s)) {
    const o = s.observed;
    if (o.natalRejection || o.contextRejection || o.bindingRejection || o.mutationAccepted === false)
        return { predicate: 'NOT_EVALUATED', status: 'REJECTED_BINDING', decisiveConventions: [] };
    if (['BLOCKED_SOURCE', 'UNSUPPORTED_PROFILE'].includes(o.contextCalculationStatus)) return { predicate: 'NOT_EVALUATED', status: 'REJECTED_BINDING', decisiveConventions: [] };
    if (unregisteredConventions(s.request).length || o.contextCalculationStatus === 'INVALID_INPUT') return { predicate: 'NOT_EVALUATED', status: 'REJECTED_REQUEST', decisiveConventions: [] };
    if (o.bindingAvailability !== 'AVAILABLE' || o.viewLunarYear === null || o.pointerBranch === null || o.natalMenhBranch === null)
        return { predicate: 'NOT_EVALUATED', status: 'NOT_EVALUABLE', decisiveConventions: [] };
    const truth = o.pointerBranch === o.natalMenhBranch;
    const decisive = [];
    for (const [code, alt] of Object.entries(ind.alternativeMenh)) if (o.reasonCodes.includes(code) && (alt === o.pointerBranch) !== truth) decisive.push(code);
    if (ind.boundary?.inWindow && (mod12(o.pointerBranch + ind.boundary.alternativeShift) === o.natalMenhBranch) !== truth) decisive.push('YEAR_BOUNDARY_TET_VN_CONVENTION');
    if (truth && o.reasonCodes.includes('VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR')) decisive.push('VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR');
    decisive.sort();
    return { predicate: truth ? 'MATCH' : 'NO_MATCH', status: truth ? (decisive.length ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES') : 'DOES_NOT_APPLY', decisiveConventions: decisive };
}

// ---------- checks ----------
export function sourceProblems(pins = loadJson('source-pins.json'), read = readRepo) {
    const p = [];
    for (const f of pins.files) {
        let raw;
        try { raw = read(f.path); } catch { p.push(`missing source ${f.path}`); continue; }
        if (sha(raw) !== f.fileSha256) p.push(`file hash drift ${f.path}`);
        const lines = lf(raw).split('\n');
        for (const s of f.spans) {
            const span = lines.slice(s.startLine - 1, s.endLine).join('\n');
            if (sha(span) !== s.lfSha256) p.push(`span hash drift ${s.id}`);
            const flat = span.replace(/^\d+ /gm, '').replace(/[\s　]/g, '');
            for (const must of s.mustContain ?? []) if (!flat.includes(must)) p.push(`${s.id} lacks ${must}`);
        }
        for (const c of f.phraseCounts ?? []) {
            const flatFile = lines.map(x => x.replace(/^\d+ /, '')).join('').replace(/[\s　]/g, '');
            const n = flatFile.split(c.phrase).length - 1;
            if (n !== c.count) p.push(`${f.path} phrase ${c.phrase} occurs ${n}, expected ${c.count}`);
        }
    }
    for (const u of pins.upstream) {
        let raw;
        try { raw = read(u.path); } catch { p.push(`missing upstream ${u.path}`); continue; }
        if (sha(lf(raw)) !== u.lfSha256) p.push(`upstream drift ${u.path}`);
    }
    return p;
}

export function scenarioProblems(doc = loadJson('scenarios.json')) {
    const p = [];
    if (doc.schemaVersion !== 'b3.m7-t01-contract-readiness-scenarios/1') p.push('schemaVersion');
    for (const [k, v] of Object.entries({ status: 'PROPOSED_NOT_ADOPTED', executionAuthorization: 'NONE', interpretation: null, publication: 'WITHHELD', method: 'NONE' }))
        if (doc[k] !== v) p.push(`governance field ${k}`);
    const ids = new Set();
    const classes = { POSITIVE: 0, NEGATIVE: 0, UNKNOWN: 0, REJECT: 0 };
    for (const s of doc.scenarios ?? []) {
        if (ids.has(s.id)) p.push(`duplicate ${s.id}`); ids.add(s.id);
        if (!(s.class in classes)) { p.push(`${s.id} class`); continue; }
        classes[s.class]++;
        const ind = independentOf(s);
        const want = s.independent;
        for (const k of ['natalCertainty', 'menhBranch', 'viewLunarYear', 'pointerBranch'])
            if ((want?.[k] ?? null) !== (ind[k] ?? null)) p.push(`${s.id} independent ${k}: recorded ${want?.[k]} recomputed ${ind[k]}`);
        if (JSON.stringify(want?.alternativeMenh ?? {}) !== JSON.stringify(ind.alternativeMenh)) p.push(`${s.id} independent alternativeMenh`);
        if ((want?.boundaryInWindow ?? null) !== (ind.boundary ? ind.boundary.inWindow : null)) p.push(`${s.id} independent boundaryInWindow`);
        const o = s.observed ?? {};
        // The engine observation must agree with the independent oracle wherever the engine reported a value.
        if (o.natalMenhBranch != null && ind.menhBranch !== null && o.natalMenhBranch !== ind.menhBranch) p.push(`${s.id} engine Mệnh ${o.natalMenhBranch} != oracle ${ind.menhBranch}`);
        if (o.pointerBranch != null && ind.pointerBranch !== null && o.pointerBranch !== ind.pointerBranch) p.push(`${s.id} engine pointer ${o.pointerBranch} != oracle ${ind.pointerBranch}`);
        if (o.natalCertainty != null && o.natalCertainty !== ind.natalCertainty) p.push(`${s.id} natal certainty`);
        const ref = referenceOutcome(s, ind);
        if (!STATUSES.includes(s.expected?.status)) p.push(`${s.id} expected status vocabulary`);
        if (JSON.stringify(ref) !== JSON.stringify({ predicate: s.expected?.predicate, status: s.expected?.status, decisiveConventions: s.expected?.decisiveConventions }))
            p.push(`${s.id} expected ${JSON.stringify(s.expected)} != reference ${JSON.stringify(ref)}`);
        // Reason codes: every non-applicability outcome names at least one code, every code belongs to that outcome's
        // class (one input, one outcome), codes not marked proposedOnly are emitted by current code, proposedOnly codes are delta codes.
        const codes = s.expected?.reasonCodes ?? [], proposed = s.expected?.proposedOnly ?? [];
        const emitted = [...(o.reasonCodes ?? []), o.natalRejection, o.contextRejection, o.bindingRejection].filter(Boolean);
        if (['REJECTED_BINDING', 'REJECTED_REQUEST', 'NOT_EVALUABLE'].includes(s.expected?.status) && !codes.length) p.push(`${s.id} ${s.expected.status} without a reason code`);
        for (const r of codes) {
            if (['REJECTED_BINDING', 'REJECTED_REQUEST', 'NOT_EVALUABLE'].includes(s.expected?.status) && classOfReason(r) !== s.expected.status) p.push(`${s.id} reason ${r} belongs to ${classOfReason(r)}, not ${s.expected.status}`);
            if (proposed.includes(r)) { if (!DELTA_REASON_CODES.includes(r)) p.push(`${s.id} proposedOnly ${r} is not a delta code`); if (emitted.includes(r)) p.push(`${s.id} ${r} is already emitted; not proposedOnly`); }
            else if (!emitted.includes(r)) p.push(`${s.id} lacks reason ${r}`);
        }
        for (const r of proposed) if (!codes.includes(r)) p.push(`${s.id} proposedOnly ${r} not in reasonCodes`);
        if (s.observationKind === 'CODE_INSPECTION') {
            const src = lf(readRepo(s.codeEvidence.path));
            for (const must of s.codeEvidence.mustContain) if (!src.includes(must)) p.push(`${s.id} code evidence lacks ${must}`);
        } else if (s.observationKind !== 'ENGINE') p.push(`${s.id} observationKind`);
        if (['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(s.expected?.status) && s.expected.publication !== 'WITHHELD') p.push(`${s.id} a positive status must keep publication WITHHELD`);
    }
    if (classes.POSITIVE < 5 || classes.NEGATIVE < 5 || classes.UNKNOWN < 5 || classes.REJECT < 5) p.push(`class floor ${JSON.stringify(classes)}`);
    return p;
}

/** The Tết window bounds recorded in scenarios.json are scanned, not asserted. */
export function tetWindowProblems(doc = loadJson('scenarios.json')) {
    let min = '12-31', max = '01-01';
    for (let y = 1960; y <= 2199; y++) { const t = tetOf(y); if (!t) return [`no Tết found for ${y}`]; const md = iso(t).slice(5); if (md < min) min = md; if (md > max) max = md; }
    return doc.tetWindow?.earliest === min && doc.tetWindow?.latest === max ? [] : [`Tết window recorded ${JSON.stringify(doc.tetWindow)} scanned ${min}..${max}`];
}

/** D-T01-1 must pin the exact delta it would adopt: DECISIONS.md quotes the LF SHA-256 of CONTRACT_READINESS.md. */
export function adoptionPinProblems(read = name => readFileSync(resolve(HERE, name))) {
    const delta = sha(lf(read('CONTRACT_READINESS.md')));
    return lf(read('DECISIONS.md')).includes(delta) ? [] : [`DECISIONS.md does not pin CONTRACT_READINESS.md LF sha256 ${delta}`];
}

export function validate() {
    return [...sourceProblems(), ...scenarioProblems(), ...tetWindowProblems(), ...adoptionPinProblems()];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const problems = validate();
    if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
    const d = loadJson('scenarios.json');
    console.log(`PASS (static): sources, upstream pins, adoption pin and ${d.scenarios.length} scenarios against the calendar-only oracle.`);
    console.log(runtimeAvailable()
        ? 'Engine re-observation: dependencies present; it runs in validate-t01-contract-readiness.test.mjs (this script does not run it).'
        : 'UNKNOWN / INCOMPLETE: engine re-observation not run (backend dependencies absent; run `npm ci --prefix backend`, then the node:test file).');
}

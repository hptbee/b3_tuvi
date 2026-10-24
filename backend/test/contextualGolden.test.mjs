// Golden cases for the contextual star resolver (internal, not wired): Tử Vi and Thiên Phủ pilot entries.
// Fixture: backend/test/fixtures/contextualGolden.json (schema b3.contextual-golden/1). Spec:
// docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md; entries: docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json.
//
// Every expectation in the fixture was derived by hand from the cited J2 source line and the spec's stated semantics
// (Worker D, independent of the engine output, the pilot witnesses / grid hints and the engine's own tests). Where the
// source line and the spec encoding disagree, the case records the source reading and a finding id; the assertion
// itself checks the engine against the spec encoding, so a spec issue is documented and an engine defect still fails.
//
// Entry source: the committed profile b3-contextual-stars.v1.json once it holds entries (every id the fixture names
// must then exist there, or the suite fails loudly); until then the PILOT_READY entryDrafts of PILOT_SPECS.json.
// Each case runs against a sub-profile: the named entries plus every entry their disputes reference (the profile
// validator requires dispute targets to exist), so the default contextual bounds (64 entries, 8192 data nodes) hold.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart, toLegacyBoxes } from '../src/engine/normalizeChart.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { THIEN_CAN } from '../src/engine/constants.js';
import { DEFAULT_CONTEXTUAL_PROFILE, validateContextualProfile } from '../src/knowledge/semantics/contextualProfile.js';
import { CONTEXTUAL_GATE, resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const ROOT = path.resolve(BACKEND, '..');
const readJson = (...p) => JSON.parse(readFileSync(path.join(...p), 'utf8'));
const GOLDEN = readJson(BACKEND, 'test', 'fixtures', 'contextualGolden.json');
const PROFILE_FILE = readJson(BACKEND, 'src', 'knowledge', 'semantics', 'profiles', 'b3-contextual-stars.v1.json');
const SPECS = readJson(ROOT, 'docs', 'knowledge', 'research', 'contextual-stars-v1', 'PILOT_SPECS.json');
const clone = (v) => JSON.parse(JSON.stringify(v));
const sorted = (a) => [...a].sort();

// ---------------------------------------------------------------- entry source

const COMMITTED_MODE = DEFAULT_CONTEXTUAL_PROFILE.entries.length > 0;
const ENTRY_SOURCE = COMMITTED_MODE
    ? new Map(DEFAULT_CONTEXTUAL_PROFILE.entries.map((e) => [e.entryId, e]))
    : new Map(SPECS.candidates.filter((c) => c.classification === 'PILOT_READY').map((c) => [c.id, c.entryDraft]));
const PROBES = new Map(GOLDEN.probeEntries.map((p) => [p.entryId, p]));

function entryOf(id) {
    if (PROBES.has(id)) {
        const p = PROBES.get(id);
        return { ...clone(entryOf(p.base)), ...clone(p.override), entryId: id };
    }
    if (!ENTRY_SOURCE.has(id)) throw new Error(`golden: entry ${id} is missing from the ${COMMITTED_MODE ? 'committed profile b3-contextual-stars.v1.json' : 'PILOT_SPECS entryDrafts'}`);
    return clone(ENTRY_SOURCE.get(id));
}

/** The named entries plus the transitive closure of their dispute targets that are profile entries. */
function closureOf(ids) {
    const out = new Set();
    const queue = [...ids];
    while (queue.length) {
        const id = queue.shift();
        if (out.has(id)) continue;
        out.add(id);
        for (const d of entryOf(id).disputes) if (typeof d.against === 'string' && d.against.startsWith('CSI-v1-')) queue.push(d.against);
    }
    return sorted(out);
}

const HEADER = Object.fromEntries(Object.entries(PROFILE_FILE).filter(([k]) => k !== 'entries'));
function profileFor(ids, order = 'sorted') {
    const all = closureOf(ids);
    const entries = (order === 'reversed' ? [...all].reverse() : all).map(entryOf);
    return { ...clone(HEADER), entries };
}

// ---------------------------------------------------------------- charts

function cast([year, month, day, hour, gender]) {
    const l = solarToLunar(day, month, year);
    return { lunarInfo: l, chart: normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth) }) };
}

const baseCache = new Map();
/** A real chart with the wanted natal year stem and function palace `palace` on `branchId` (1 = Tí). */
function baseChart({ palace, branchId, stem }) {
    const key = `${palace}|${branchId}|${stem}`;
    if (baseCache.has(key)) return baseCache.get(key);
    const k = THIEN_CAN.indexOf(stem);
    assert.ok(k >= 0, `unknown stem ${stem}`);
    // Lunar months 3..12 of solar year 1984 + k carry stem k (1984 is Giáp Tí).
    for (let month = 3; month <= 12; month++) for (let hour = 0; hour <= 22; hour += 2) {
        const c = cast([1984 + k, month, 15, hour, 1]);
        if (c.chart.lunar.canName === stem && c.chart.palaces.find((p) => p.functionId === palace).branchId === branchId) {
            baseCache.set(key, c);
            return c;
        }
    }
    throw new Error(`golden: no base chart for ${key}`);
}

const PARK = GOLDEN.conventions.park.stars;
/**
 * Synthetic chart: a real base chart (geometry, Mệnh/Thân and lunar facts), every star removed, then exactly the layout
 * placed; the park stars the layout does not place go to the park palace. Rebuilt through toLegacyBoxes/normalizeChart,
 * the same round trip the facts adapter performs.
 */
function synthChart(spec) {
    const { lunarInfo, chart: real } = baseChart(spec.base);
    const boxes = toLegacyBoxes(real);
    for (const b of Object.values(boxes)) { b.majorStars = []; b.goodStars = []; b.badStars = []; b.minorStars = []; }
    const branchOf = Object.fromEntries(real.palaces.map((p) => [p.functionId, p.branchId]));
    const layout = clone(spec.layout);
    const placed = new Set(Object.values(layout).flat());
    const parkPalace = spec.park ?? GOLDEN.conventions.park.palace;
    const parked = PARK.filter((s) => !placed.has(s));
    if (parked.length) layout[parkPalace] = [...(layout[parkPalace] || []), ...parked];
    for (const [fn, ids] of Object.entries(layout)) for (const id of ids) {
        const s = getStarById(id);
        assert.ok(s, `unknown star ${id}`);
        (s.category === 'chinh_tinh' ? boxes[branchOf[fn]].majorStars : boxes[branchOf[fn]].minorStars).push(s.displayName);
    }
    const chart = normalizeChart({ input: {}, lunarInfo, tuviInfo: { boxes, menh: real.menhPalaceId, than: real.thanPalaceId } });
    assert.equal(chart.ok, true);
    assert.deepEqual(chart.unknownStars, []);
    // Guard: the chart holds exactly the layout.
    for (const p of chart.palaces) assert.deepEqual(sorted(p.stars.map((s) => s.starId)), sorted(layout[p.functionId] || []), `layout of ${p.functionId}`);
    return chart;
}

function buildChart(spec) {
    let chart;
    if (spec.birth) {
        chart = cast(spec.birth).chart;
        for (const [fn, ids] of Object.entries(spec.verify || {})) {
            const p = chart.palaces.find((x) => x.functionId === fn);
            for (const id of ids) assert.ok(p.stars.some((s) => s.starId === id), `real chart ${spec.birth}: ${id} expected in ${fn}`);
        }
        for (const [fn, ids] of Object.entries(spec.verifyAbsent || {})) {
            const p = chart.palaces.find((x) => x.functionId === fn);
            for (const id of ids) assert.ok(!p.stars.some((s) => s.starId === id), `real chart ${spec.birth}: ${id} not expected in ${fn}`);
        }
        if (spec.verifyStem) assert.equal(chart.lunar.canName, spec.verifyStem);
        if (spec.verifyBranch) for (const [fn, b] of Object.entries(spec.verifyBranch)) assert.equal(chart.palaces.find((x) => x.functionId === fn).branchId, b, `${fn} branch`);
    } else chart = synthChart(spec);
    chart = clone(chart);
    if (spec.lunar === 'MISSING') chart.lunar = null;
    if (spec.lunar === 'INCONSISTENT') chart.lunar.canName = THIEN_CAN[(chart.lunar.canIndex + 1) % 10];
    return chart;
}

// ---------------------------------------------------------------- running and reading

function optionsFor(c, ids) {
    const o = c.options || {};
    const opts = { enabled: true, profiles: { contextual: profileFor(ids, o.entryOrder) } };
    if (o.asIfEnabled !== false) opts.asIfEnabled = true;
    if (o.preview === true) opts.preview = true;
    if (o.editorial) opts.editorial = o.editorial;
    return opts;
}
const contextualCandidates = (res) => res.contexts.flatMap((x) => x.candidates).filter((c) => c.source === 'CONTEXTUAL');
const candidateOf = (res, id) => contextualCandidates(res).find((c) => c.id === id);
const codesOf = (c) => sorted(new Set(c.unresolvedRequirements.map((r) => r.code)));
const leavesOf = (c) => [...(c.trace.condition?.leaves || []), ...(c.trace.exclusion?.leaves || [])];
const detailsOf = (c) => [...(c.trace.condition?.details || []), ...(c.trace.exclusion?.details || [])];
const conflictsOf = (res) => res.contexts.flatMap((x) => x.conflicts.map((k) => ({
    context: `${x.palace}|${x.starId}`, kind: k.kind, group: k.group, candidateIds: k.candidateIds, explained: k.explained, mode: k.resolution.mode
}))).sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1);
const normConflicts = (list) => list.map((k) => ({ context: k.context, kind: k.kind, group: k.group ?? null, candidateIds: sorted(k.candidateIds), explained: k.explained, mode: k.mode }))
    .sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1);

/** Invariants every gated-on run must satisfy (UNRESOLVED never MATCH, eligibility always WITHHELD, preview gated). */
function assertInvariants(res, previewOn, label) {
    assert.equal(res.eligibility.status, 'WITHHELD', label);
    for (const ctx of res.contexts) {
        assert.equal(ctx.eligibility.status, 'WITHHELD', label);
        for (const c of ctx.candidates) {
            assert.equal(c.eligibility.status, 'WITHHELD', `${label} ${c.id}`);
            if (c.result !== 'MATCH') assert.ok(!ctx.matched.includes(c.id), `${label}: non-MATCH ${c.id} listed as matched`);
            if (c.result === 'UNRESOLVED') {
                assert.ok(ctx.unresolved.includes(c.id) && c.eligibility.reasons.includes('UNRESOLVED_FAIL_CLOSED'), `${label} ${c.id}`);
            }
            if (c.source === 'CONTEXTUAL') {
                assert.ok(c.eligibility.reasons.includes('CONTEXTUAL_ENTRY_PROVISIONAL'), `${label} ${c.id}`);
                assert.equal(Object.hasOwn(c, 'preview'), previewOn, `${label}: preview key on ${c.id}`);
            }
        }
        assert.deepEqual(ctx.matched, ctx.candidates.filter((c) => c.result === 'MATCH').map((c) => c.id), label);
    }
    const all = res.contexts.flatMap((x) => x.candidates);
    const unique = new Map(all.map((c) => [`${c.source}|${c.id}`, c]));
    assert.equal(res.summary.matched, [...unique.values()].filter((c) => c.result === 'MATCH').length, label);
    assert.equal(res.summary.unresolved, [...unique.values()].filter((c) => c.result === 'UNRESOLVED').length, label);
}

function runCase(c) {
    const ids = [...Object.keys(c.expected), ...(c.alsoInProfile || [])];
    const chart = buildChart(c.chart);
    const opts = optionsFor(c, ids);
    const res = resolveContextualInterpretation(chart, opts);
    assert.equal(res.enabled, true, c.id);
    assert.deepEqual(res.errors, [], `${c.id}: profile or options rejected`);
    assert.equal(res.ok, true, c.id);
    return { chart, opts, res };
}

function checkCase(c) {
    const { res } = runCase(c);
    assertInvariants(res, c.options?.preview === true, c.id);
    if (c.chart.birthStemStatus) assert.equal(res.chart.birthStemStatus, c.chart.birthStemStatus, `${c.id} birth stem status`);
    for (const [id, exp] of Object.entries(c.expected)) {
        const got = candidateOf(res, id);
        assert.ok(got, `${c.id}: ${id} not reported`);
        const where = `${c.id} ${id} (reasons ${got.reasons.join(',')}; codes ${codesOf(got).join(',')})`;
        assert.equal(got.result, exp.result, where);
        for (const code of exp.codes || []) assert.ok(codesOf(got).includes(code), `${where}: requirement ${code} expected`);
        if (exp.result === 'UNRESOLVED') assert.ok(got.unresolvedRequirements.length > 0, `${where}: an UNRESOLVED candidate names its requirement`);
        for (const leaf of exp.traceLeaves || []) {
            assert.ok(leavesOf(got).some((l) => l.op === leaf.op && l.status === leaf.status), `${where}: trace leaf ${leaf.op}=${leaf.status}`);
            if (leaf.code) assert.ok(detailsOf(got).some((d) => d.op === leaf.op && d.code === leaf.code), `${where}: trace detail ${leaf.op} ${leaf.code}`);
        }
        if (exp.fired) assert.deepEqual(got.exclusionsFired, exp.fired, `${where}: exclusions fired`);
        if (exp.committedEnabled !== undefined) assert.equal(got.committedEnabled, exp.committedEnabled, where);
        if (exp.preview) assert.equal(got.preview?.status, exp.preview, `${where}: preview`);
    }
    // Entries the spec withdrew: absent from the profile and from the output, excluded in PILOT_SPECS for the stated reason.
    for (const [id, exp] of Object.entries(c.absent || {})) {
        assert.ok(!ENTRY_SOURCE.has(id), `${c.id}: ${id} should have left the entry source`);
        const spec = SPECS.candidates.find((x) => x.id === id);
        assert.ok(spec, `${c.id}: ${id} is still a PILOT_SPECS candidate`);
        assert.equal(spec.classification, 'EXCLUDED', `${c.id}: ${id} classification`);
        assert.equal(spec.exclusionReason?.code, exp.code, `${c.id}: ${id} exclusion reason`);
        assert.equal(candidateOf(res, id), undefined, `${c.id}: ${id} must not be reported`);
    }
    // No contextual MATCH that the hand derivation did not list (closure entries included).
    for (const got of contextualCandidates(res)) {
        if (!Object.hasOwn(c.expected, got.id)) assert.notEqual(got.result, 'MATCH', `${c.id}: unexpected MATCH of ${got.id}`);
    }
    assert.deepEqual(conflictsOf(res), normConflicts(c.conflicts || []), `${c.id}: conflicts`);
    for (const [key, status] of Object.entries(c.starPresent || {})) {
        const ctx = res.contexts.find((x) => `${x.palace}|${x.starId}` === key);
        assert.ok(ctx, `${c.id}: context ${key}`);
        assert.equal(ctx.starPresent, status, `${c.id}: starPresent ${key}`);
    }
    return res;
}

// ---------------------------------------------------------------- tests

test('golden fixture: schema, ids, categories and finding references', () => {
    assert.equal(GOLDEN.schema, 'b3.contextual-golden/1');
    const ids = GOLDEN.cases.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length, 'unique case ids');
    assert.ok(GOLDEN.cases.length >= 60, 'at least 60 cases');
    const findings = new Set(GOLDEN.findings.map((f) => f.id));
    for (const c of GOLDEN.cases) {
        assert.ok(GOLDEN.categories.includes(c.category), `${c.id} category ${c.category}`);
        assert.ok(typeof c.derivation === 'string' && c.derivation.length > 20, `${c.id} derivation note`);
        assert.ok(Array.isArray(c.sourceLines), `${c.id} source lines`);
        for (const exp of Object.values(c.expected || {})) {
            assert.ok(['MATCH', 'NO_MATCH', 'UNRESOLVED', 'EXCLUDED', 'DISABLED'].includes(exp.result), c.id);
            if (exp.finding) assert.ok(findings.has(exp.finding), `${c.id} finding ${exp.finding}`);
        }
        for (const [id, exp] of Object.entries(c.absent || {})) {
            assert.ok(typeof exp.code === 'string' && !Object.hasOwn(c.expected || {}, id), `${c.id} absent ${id}`);
            if (exp.finding) assert.ok(findings.has(exp.finding), `${c.id} finding ${exp.finding}`);
        }
    }
    for (const f of GOLDEN.findings) assert.ok(['ENGINE_BUG', 'SPEC_ENCODING_ISSUE', 'SOURCE_AMBIGUITY'].includes(f.class), f.id);
    // Both pilot stars, and every palace that has ready entries for them, have a positive case.
    const positives = GOLDEN.cases.filter((c) => c.category === 'POSITIVE').flatMap((c) => Object.entries(c.expected).filter(([, e]) => e.result === 'MATCH').map(([id]) => id));
    for (const id of ENTRY_SOURCE.keys()) {
        const [, star, palace] = /^CSI-v1-([a-z_]+?)-([a-z_]+)-\d{2}$/.exec(id);
        assert.ok(positives.some((p) => p.startsWith(`CSI-v1-${star}-${palace}-`)), `positive case for ${star} in ${palace}`);
    }
});

test('golden entries exist in the entry source (fails loudly when the committed profile lacks one)', () => {
    const named = new Set(GOLDEN.cases.flatMap((c) => [...Object.keys(c.expected || {}), ...(c.alsoInProfile || [])]));
    const missing = [...named].filter((id) => !PROBES.has(id) && !ENTRY_SOURCE.has(id)).sort();
    assert.deepEqual(missing, [], `missing from the ${COMMITTED_MODE ? 'committed profile' : 'pilot drafts'}: ${missing.join(', ')}`);
    for (const p of PROBES.values()) assert.ok(ENTRY_SOURCE.has(p.base), `probe base ${p.base}`);
    if (COMMITTED_MODE) for (const e of DEFAULT_CONTEXTUAL_PROFILE.entries) assert.equal(e.enabled, false, `${e.entryId} committed disabled`);
});

test('every golden sub-profile validates under the default contextual bounds', () => {
    for (const c of GOLDEN.cases) {
        const ids = [...Object.keys(c.expected || {}), ...(c.alsoInProfile || [])];
        if (!ids.length) continue;
        const v = validateContextualProfile(profileFor(ids));
        assert.equal(v.ok, true, `${c.id}: ${v.errors.slice(0, 3).join('; ')}`);
    }
});

for (const c of GOLDEN.cases.filter((x) => !x.kind)) {
    test(`golden ${c.id} [${c.category}] ${c.purpose}`, () => { checkCase(c); });
}

// The whole committed profile in one run (no profiles override): an entry's result does not depend on the other
// entries, so every hand-derived per-candidate expectation must also hold there. Conflicts are not compared here,
// since the full profile can add matches in the same context that a case's sub-profile leaves out.
test('golden expectations hold against the full committed profile (default profiles, asIfEnabled)', { skip: !COMMITTED_MODE && 'committed profile holds no entry yet' }, () => {
    for (const c of GOLDEN.cases.filter((x) => !x.kind && (x.options?.asIfEnabled ?? true) && !x.options?.preview)) {
        const ids = Object.keys(c.expected).filter((id) => !PROBES.has(id));
        if (!ids.length) continue;
        const res = resolveContextualInterpretation(buildChart(c.chart), { enabled: true, asIfEnabled: true });
        assert.equal(res.ok, true, c.id);
        assert.equal(res.sources.contextual.entries, DEFAULT_CONTEXTUAL_PROFILE.entries.length, c.id);
        assertInvariants(res, false, `${c.id} (full profile)`);
        for (const id of ids) assert.equal(candidateOf(res, id)?.result, c.expected[id].result, `${c.id} ${id} (full profile)`);
    }
});

// ---------------------------------------------------------------- special kinds

const special = (kind) => GOLDEN.cases.filter((c) => c.kind === kind);

for (const c of special('GATE_OFF')) {
    test(`golden ${c.id} [${c.category}] ${c.purpose}`, () => {
        const chart = buildChart(c.chart);
        for (const raw of c.gateOptions) {
            const opts = raw === 'NO_OPTIONS' ? undefined : { ...raw, profiles: { contextual: profileFor(Object.keys(c.expected)) } };
            const res = opts === undefined ? resolveContextualInterpretation(chart) : resolveContextualInterpretation(chart, opts);
            assert.deepEqual({ ...res }, { enabled: false, gate: CONTEXTUAL_GATE }, JSON.stringify(raw));
        }
    });
}

for (const c of special('DISABLED_WITHOUT_AS_IF')) {
    test(`golden ${c.id} [${c.category}] ${c.purpose}`, () => {
        const res = checkCase(c);
        assert.deepEqual(res.contexts.flatMap((x) => x.matched).filter((id) => id.startsWith('CSI-v1-')), [], 'nothing contextual matches while disabled');
        for (const got of contextualCandidates(res)) {
            assert.equal(got.result, 'DISABLED', got.id);
            assert.ok(got.eligibility.reasons.includes('ENTRY_DISABLED_IN_PROFILE'), got.id);
        }
    });
}

for (const c of special('DETERMINISM')) {
    test(`golden ${c.id} [${c.category}] ${c.purpose}`, () => {
        const { chart, opts, res } = runCase(c);
        checkCase(c);
        const again = resolveContextualInterpretation(clone(chart), { ...opts, profiles: { contextual: profileFor(Object.keys(c.expected)) } });
        assert.equal(JSON.stringify(again), JSON.stringify(res), 'same chart, same output');
        const permute = (v) => Array.isArray(v) ? v.map(permute) : v && typeof v === 'object'
            ? Object.fromEntries(Object.keys(v).reverse().map((k) => [k, permute(v[k])])) : v;
        const permuted = resolveContextualInterpretation(permute(chart), { asIfEnabled: true, profiles: { contextual: permute(profileFor(Object.keys(c.expected))) }, enabled: true });
        assert.equal(JSON.stringify(permuted), JSON.stringify(res), 'permuted object key order, same output');
        const reordered = resolveContextualInterpretation(chart, { ...opts, profiles: { contextual: profileFor(Object.keys(c.expected), 'reversed') } });
        assert.deepEqual(reordered.contexts, res.contexts, 'profile entry order does not change the contexts');
    });
}

for (const c of special('PREVIEW')) {
    test(`golden ${c.id} [${c.category}] ${c.purpose}`, () => {
        const res = checkCase(c);
        for (const got of contextualCandidates(res)) {
            const e = entryOf(got.id);
            const expectStatus = e.editorialRef === null ? 'NO_EDITORIAL_REF' : got.result !== 'MATCH' ? 'NOT_MATCHED'
                : Object.hasOwn(c.options.editorial || {}, e.editorialRef) ? 'INTERNAL_PREVIEW_NOT_RELEASED' : 'EDITORIAL_UNAVAILABLE';
            assert.equal(got.preview.status, expectStatus, got.id);
            if (expectStatus !== 'INTERNAL_PREVIEW_NOT_RELEASED') assert.equal(got.preview.text, null, got.id);
            else assert.equal(got.preview.text, c.options.editorial[e.editorialRef], got.id);
            assert.equal(got.eligibility.status, 'WITHHELD', got.id);
        }
    });
}

test('golden findings: every source reading that differs from the spec encoding is recorded', () => {
    const differing = GOLDEN.cases.flatMap((c) => [
        ...Object.entries(c.expected || {}).filter(([, e]) => e.sourceReading && e.sourceReading !== e.result),
        // An entry the spec withdrew while the source reading would keep it is a disagreement too.
        ...Object.entries(c.absent || {}).filter(([, e]) => e.sourceReading)
    ].map(([id, e]) => ({ caseId: c.id, id, finding: e.finding })));
    for (const d of differing) assert.ok(d.finding, `${d.caseId} ${d.id}: a differing source reading needs a finding`);
    const byFinding = new Map();
    for (const d of differing) byFinding.set(d.finding, [...(byFinding.get(d.finding) || []), d.caseId]);
    for (const f of GOLDEN.findings) for (const caseId of f.caseIds || []) assert.ok(GOLDEN.cases.some((c) => c.id === caseId), `${f.id} case ${caseId}`);
});

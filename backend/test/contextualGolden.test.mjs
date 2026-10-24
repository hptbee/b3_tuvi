// Golden cases for the contextual star resolver (internal, not wired): Tử Vi, Thiên Phủ and Thiên Đồng entries.
// Fixture: backend/test/fixtures/contextualGolden.json (schema b3.contextual-golden/1). Spec:
// docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md; entries: docs/knowledge/research/contextual-stars-v2/SPECS.json
// (the V1 cases: docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json, frozen).
//
// Every expectation in the fixture was derived by hand from the cited J2 source line and the spec's stated semantics
// (Worker D for the V1 cases, Worker C for the V2 cases; independent of the engine output, the pilot witnesses / grid
// hints and the engine's own tests). Where the source line and the spec encoding disagree, the case records the source
// reading and a finding id; the assertion itself checks the engine against the spec encoding, so a spec issue is
// documented and an engine defect still fails.
//
// Entry source: the committed profile b3-contextual-stars.v2.json (every id the fixture names must exist there, or the
// suite fails loudly). V1 behaviour evidence: the v1 profile file is retired, so every case whose entries all come from
// the V1 pilot is ALSO run against the frozen V1 PILOT_READY entryDrafts, lifted into the v2 entry shape (labels only;
// the trees are unchanged), with `expectedV1` / `conflictsV1` where the V2 spec changed a carried-over entry.
// Each case runs against a sub-profile: the named entries plus every entry their disputes reference (the profile
// validator requires dispute targets to exist), so the default contextual bounds hold.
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
import { CANDIDATE_CORE, CONTEXTUAL_ENTRY_KEYS, DEFAULT_CONTEXTUAL_PROFILE, POLARITY_OF_VALENCE, evaluateContextualEntry, validateContextualProfile } from '../src/knowledge/semantics/contextualProfile.js';
import { chartContextOf } from '../src/knowledge/semantics/contextualLeaves.js';
import { CONTEXTUAL_GATE, resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const ROOT = path.resolve(BACKEND, '..');
const readJson = (...p) => JSON.parse(readFileSync(path.join(...p), 'utf8'));
const GOLDEN = readJson(BACKEND, 'test', 'fixtures', 'contextualGolden.json');
const PROFILE_FILE = readJson(BACKEND, 'src', 'knowledge', 'semantics', 'profiles', 'b3-contextual-stars.v2.json');
const SPECS = readJson(ROOT, 'docs', 'knowledge', 'research', 'contextual-stars-v1', 'PILOT_SPECS.json');
const SPECS_V2 = readJson(ROOT, 'docs', 'knowledge', 'research', 'contextual-stars-v2', 'SPECS.json');
const clone = (v) => JSON.parse(JSON.stringify(v));
const sorted = (a) => [...a].sort();
const ENTRY_ID = /^CSI-v[12]-([a-z_]+?)-([a-z_]+)-\d{2}$/;

// ---------------------------------------------------------------- entry source

const nodesOf = (t) => (!t || typeof t !== 'object' ? [] : [t, ...(Array.isArray(t.items) ? t.items.flatMap(nodesOf) : []), ...(t.item ? nodesOf(t.item) : [])]);
/**
 * A frozen V1 entryDraft in the v2 entry shape: the labels are added (polarity from valence; classification from the
 * trees: CONDITIONAL_CANDIDATE when a placeholder, brightness or tu_hoa leaf is present, else ELIGIBLE; SOURCE_DISPUTED
 * is never inferred), nothing else changes. Test-only: V1 behaviour evidence, not a V2 entry.
 */
function liftV1(draft) {
    const conditional = [...nodesOf(draft.condition), ...nodesOf(draft.exclusion)].some((n) => ['unresolved', 'brightness', 'tu_hoa'].includes(n.op));
    const e = { ...clone(draft), classification: conditional ? 'CONDITIONAL_CANDIDATE' : 'ELIGIBLE_CONTEXTUAL_CANDIDATE', polarity: POLARITY_OF_VALENCE[draft.valence], publicationRestriction: null, claimRef: `CLM-${draft.entryId}` };
    return Object.fromEntries(CONTEXTUAL_ENTRY_KEYS.map((k) => [k, e[k]]));
}
const V2_SOURCE = new Map(DEFAULT_CONTEXTUAL_PROFILE.entries.map((e) => [e.entryId, e]));
const V1_SOURCE = new Map(SPECS.candidates.filter((c) => c.classification === 'PILOT_READY').map((c) => [c.id, liftV1(c.entryDraft)]));
/** The entry source the cases run against: the committed v2 profile, or (V1 behaviour evidence) the lifted V1 drafts. */
let ENTRY_SOURCE = V2_SOURCE;
let SOURCE_NAME = 'committed profile b3-contextual-stars.v2.json';
const COMMITTED_MODE = true;
const PROBES = new Map(GOLDEN.probeEntries.map((p) => [p.entryId, p]));

function entryOf(id) {
    if (PROBES.has(id)) {
        // A probe overrides a base entry; labels the override does not set follow the overridden fields (polarity from
        // valence; ELIGIBLE / CONDITIONAL from the trees, as liftV1), so a probe stays a valid v2 entry.
        const p = PROBES.get(id);
        const e = { ...clone(entryOf(p.base)), ...clone(p.override), entryId: id };
        if (!Object.hasOwn(p.override, 'polarity')) e.polarity = POLARITY_OF_VALENCE[e.valence];
        if (!Object.hasOwn(p.override, 'classification') && ['ELIGIBLE_CONTEXTUAL_CANDIDATE', 'CONDITIONAL_CANDIDATE'].includes(e.classification)) e.classification = liftV1(e).classification;
        return e;
    }
    if (!ENTRY_SOURCE.has(id)) throw new Error(`golden: entry ${id} is missing from the ${SOURCE_NAME}`);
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
        for (const d of entryOf(id).disputes) if (typeof d.against === 'string' && ENTRY_ID.test(d.against)) queue.push(d.against);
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
    // The base chart is cast male (gender 1); the rebuild keeps that gender in input.gender (native_sex leaf). A case may
    // state `sex: 'female'` or `sex: 'unknown'` (no input.gender and no amDuong: the leaf is UNRESOLVED).
    const sex = spec.sex ?? 'male';
    const input = sex === 'unknown' ? {} : { gender: sex === 'female' ? -1 : 1 };
    const chart = normalizeChart({ input, lunarInfo, tuviInfo: { boxes, menh: real.menhPalaceId, than: real.thanPalaceId } });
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
    const ids = [...Object.keys(expectedOf(c)), ...(c.alsoInProfile || [])];
    const chart = buildChart(c.chart);
    const opts = optionsFor(c, ids);
    const res = resolveContextualInterpretation(chart, opts);
    assert.equal(res.enabled, true, c.id);
    assert.deepEqual(res.errors, [], `${c.id}: profile or options rejected`);
    assert.equal(res.ok, true, c.id);
    return { chart, opts, res };
}

/**
 * The expectations of a case for the current entry source: `expected` holds for both; `expectedV2` / `conflictsV2`
 * add or override for the committed v2 profile (an entry the V2 spec changed or promoted), `expectedV1` /
 * `conflictsV1` for the frozen V1 drafts. Each override carries its own derivation (`v2Note` / `v1Note`).
 */
const isV1 = () => ENTRY_SOURCE === V1_SOURCE;
const expectedOf = (c) => ({ ...c.expected, ...((isV1() ? c.expectedV1 : c.expectedV2) || {}) });
const conflictsExpected = (c) => (isV1() ? c.conflictsV1 : c.conflictsV2) ?? c.conflicts ?? [];

function checkCase(c) {
    const { res, chart } = runCase(c);
    assertInvariants(res, c.options?.preview === true, c.id);
    if (c.chart.birthStemStatus) assert.equal(res.chart.birthStemStatus, c.chart.birthStemStatus, `${c.id} birth stem status`);
    for (const [id, exp] of Object.entries(expectedOf(c))) {
        const got = candidateOf(res, id);
        assert.ok(got, `${c.id}: ${id} not reported`);
        const where = `${c.id} ${id} (reasons ${got.reasons.join(',')}; codes ${codesOf(got).join(',')})`;
        assert.equal(got.result, exp.result, where);
        // Polarity retention: the candidate record carries the entry's own labels, whatever its result.
        const e = entryOf(id);
        assert.deepEqual([got.polarity, got.classification, got.claimRef], [e.polarity, e.classification, e.claimRef], `${where}: labels`);
        if (exp.polarity) assert.equal(got.polarity, exp.polarity, `${where}: polarity`);
        // A publication restriction is a WITHHELD reason on every result, never a block of the reading.
        if (exp.restriction) {
            assert.equal(got.publicationRestriction?.code, exp.restriction, `${where}: restriction`);
            assert.ok(got.eligibility.reasons.includes(`PUBLICATION_RESTRICTED_${exp.restriction}`), `${where}: restriction reason`);
        }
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
    // Entries the spec withdrew: absent from the entry source and from the output, excluded in PILOT_SPECS (V1) for the
    // stated reason; in V2 still absent (an id the V2 spec carries again must be moved from `absent` to `expected`).
    for (const [id, exp] of Object.entries(c.absent || {})) {
        // A V1 withdrawal the V2 spec promoted: present in v2, with its own hand-derived expectation in expectedV2.
        if (!isV1() && ENTRY_SOURCE.has(id)) { assert.ok(Object.hasOwn(c.expectedV2 || {}, id), `${c.id}: ${id} is promoted in V2 and needs an expectedV2`); continue; }
        assert.ok(!ENTRY_SOURCE.has(id), `${c.id}: ${id} should have left the entry source`);
        const spec = SPECS.candidates.find((x) => x.id === id);
        assert.ok(spec, `${c.id}: ${id} is still a PILOT_SPECS candidate`);
        assert.equal(spec.classification, 'EXCLUDED', `${c.id}: ${id} classification`);
        assert.equal(spec.exclusionReason?.code, exp.code, `${c.id}: ${id} exclusion reason`);
        assert.equal(candidateOf(res, id), undefined, `${c.id}: ${id} must not be reported`);
    }
    // Entries the V2 spec withdrew (not encodable any more; V2 only): absent from the committed profile and the output,
    // a V2 candidate of the stated class and reason with no draft. `wouldBe` is the hand-derived result its recorded
    // trees would give if encoded (evidence for the reason, evaluated as a would-be entry on the same chart).
    if (!isV1()) for (const [id, exp] of Object.entries(c.absentV2 || {})) {
        assert.ok(!ENTRY_SOURCE.has(id), `${c.id}: ${id} should have left the committed profile`);
        assert.equal(candidateOf(res, id), undefined, `${c.id}: ${id} must not be reported`);
        const spec = SPECS_V2.candidates.find((x) => x.id === id);
        assert.ok(spec, `${c.id}: ${id} is a V2 candidate`);
        assert.deepEqual([spec.classification, spec.classificationReason?.code, Object.hasOwn(spec, 'entryDraft')], [exp.classification, exp.reason, false], `${c.id}: ${id} class and reason`);
        if (exp.wouldBe) {
            const base = [...V2_SOURCE.values()][0];
            const e = { ...clone(base), entryId: id, starId: spec.starId, palaceRole: spec.palaceRole, valence: spec.statement.valence, condition: clone(spec.condition), exclusion: clone(spec.exclusion ?? null), enabled: true, disputes: [] };
            const r = evaluateContextualEntry(e, CANDIDATE_CORE.chartFactsReader(chart), chartContextOf(chart));
            assert.equal(r.result, exp.wouldBe.result, `${c.id}: ${id} as encoded`);
            // The requirement codes, named as the resolver names them (a placeholder leaf: <OPERAND>_PLACEHOLDER; a resolver
            // leaf: its detail code).
            const nodeAt = (tree, p) => [...p.matchAll(/items\[(\d+)\]|\.item(?!s)/g)].reduce((n, m) => (m[1] !== undefined ? n?.items?.[Number(m[1])] : n?.item), tree);
            const codes = ['condition', 'exclusion'].flatMap((part) => (r.parts[part]?.status === 'UNRESOLVED' ? r.parts[part].unresolved : []).map((u) => (u.reason === 'UNSUPPORTED_OPERAND' ? `${String(nodeAt(e[part], u.path)?.operand).toUpperCase()}_PLACEHOLDER` : (r.parts[part].details || []).find((d) => d.path === u.path)?.code ?? u.reason)));
            for (const code of exp.wouldBe.codes || []) assert.ok(codes.includes(code), `${c.id}: ${id} as encoded names ${code} (${codes.join(',')})`);
        }
    }
    // No contextual MATCH that the hand derivation did not list (closure entries included).
    const expected = expectedOf(c);
    for (const got of contextualCandidates(res)) {
        if (!Object.hasOwn(expected, got.id)) assert.notEqual(got.result, 'MATCH', `${c.id}: unexpected MATCH of ${got.id}`);
    }
    assert.deepEqual(conflictsOf(res), normConflicts(conflictsExpected(c)), `${c.id}: conflicts`);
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
        if (c.expectedV2 || c.conflictsV2) assert.ok(typeof c.v2Note === 'string' && c.v2Note.length > 20, `${c.id}: expectedV2 needs a v2Note`);
        for (const exp of [...Object.values(c.expected || {}), ...Object.values(c.expectedV1 || {}), ...Object.values(c.expectedV2 || {})]) {
            assert.ok(['MATCH', 'NO_MATCH', 'UNRESOLVED', 'EXCLUDED', 'DISABLED'].includes(exp.result), c.id);
            if (exp.finding) assert.ok(findings.has(exp.finding), `${c.id} finding ${exp.finding}`);
            if (exp.polarity) assert.ok(['TRADITIONAL_FAVOURABLE', 'TRADITIONAL_UNFAVOURABLE', 'MIXED', 'TRADITIONAL_NEUTRAL'].includes(exp.polarity), c.id);
        }
        if (c.expectedV1) assert.ok(typeof c.v1Note === 'string' && c.v1Note.length > 20, `${c.id}: expectedV1 needs a v1Note`);
        for (const [id, exp] of Object.entries(c.absentV2 || {})) {
            assert.ok(typeof exp.classification === 'string' && typeof exp.reason === 'string' && !Object.hasOwn(c.expected || {}, id) && !Object.hasOwn(c.expectedV2 || {}, id), `${c.id} absentV2 ${id}`);
            assert.ok(typeof c.v2Note === 'string' && c.v2Note.length > 20, `${c.id}: absentV2 needs a v2Note`);
        }
        for (const [id, exp] of Object.entries(c.absent || {})) {
            assert.ok(typeof exp.code === 'string' && !Object.hasOwn(c.expected || {}, id), `${c.id} absent ${id}`);
            if (exp.finding) assert.ok(findings.has(exp.finding), `${c.id} finding ${exp.finding}`);
        }
    }
    for (const f of GOLDEN.findings) assert.ok(['ENGINE_BUG', 'SPEC_ENCODING_ISSUE', 'SOURCE_AMBIGUITY'].includes(f.class), f.id);
    // Every star, and every palace that has entries for it, has a positive case (the pilot stars of V1 and V2).
    const positives = GOLDEN.cases.filter((c) => c.category === 'POSITIVE').flatMap((c) => Object.entries(expectedOf(c)).filter(([, e]) => e.result === 'MATCH').map(([id]) => id));
    const cellOf = (id) => { const [, star, palace] = ENTRY_ID.exec(id); return `${star}|${palace}`; };
    for (const id of V2_SOURCE.keys()) assert.ok(positives.some((p) => cellOf(p) === cellOf(id)), `positive case for ${cellOf(id)}`);
});

test('golden entries exist in the entry source (fails loudly when the committed profile lacks one)', () => {
    const named = new Set(GOLDEN.cases.flatMap((c) => [...Object.keys(expectedOf(c)), ...(c.alsoInProfile || [])]));
    const missing = [...named].filter((id) => !PROBES.has(id) && !V2_SOURCE.has(id)).sort();
    assert.deepEqual(missing, [], `missing from the committed profile: ${missing.join(', ')}`);
    for (const p of PROBES.values()) assert.ok(V2_SOURCE.has(p.base), `probe base ${p.base}`);
    for (const e of DEFAULT_CONTEXTUAL_PROFILE.entries) assert.equal(e.enabled, false, `${e.entryId} committed disabled`);
});

// V2 coverage obligations (Contextual Interpretation V2 plan §2, task 6): every new Thiên Đồng entry has a positive and a
// negative case, every promoted V1 exclusion has a case, and an unfavourable entry MATCHes with its polarity intact.
test('golden V2 coverage: Thiên Đồng positives and negatives, promoted entries, polarity retention', () => {
    const named = (pred) => GOLDEN.cases.flatMap((c) => Object.entries(expectedOf(c)).filter(([, e]) => pred(e, c)).map(([id]) => id));
    const positive = new Set(named((e) => e.result === 'MATCH'));
    const negative = new Set(named((e) => e.result === 'NO_MATCH' || e.result === 'EXCLUDED'));
    const any = new Set(named(() => true));
    const origin = new Map(SPECS_V2.candidates.map((c) => [c.id, c.origin]));
    for (const e of DEFAULT_CONTEXTUAL_PROFILE.entries) {
        if (e.starId === 'thien_dong') {
            assert.ok(positive.has(e.entryId), `${e.entryId}: a positive case`);
            assert.ok(negative.has(e.entryId), `${e.entryId}: a negative case`);
        }
        if (origin.get(e.entryId) === 'V1_PROMOTED') assert.ok(any.has(e.entryId), `${e.entryId}: a case for the promoted entry`);
    }
    const retained = GOLDEN.cases.flatMap((c) => Object.entries(expectedOf(c)).filter(([id, e]) => e.result === 'MATCH' && e.polarity === 'TRADITIONAL_UNFAVOURABLE' && V2_SOURCE.get(id)?.polarity === 'TRADITIONAL_UNFAVOURABLE'));
    assert.ok(retained.length >= 1, 'an unfavourable entry MATCHes with its polarity label asserted');
});

// V1 behaviour evidence: the retired v1 profile was generated from these drafts, so the V1 cases must still hold on them.
test('golden V1 behaviour evidence: every V1-only case also holds against the frozen V1 drafts (lifted to the v2 shape)', () => {
    const v1Only = GOLDEN.cases.filter((c) => !c.kind && [...Object.keys(c.expected || {}), ...Object.keys(c.expectedV1 || {}), ...(c.alsoInProfile || [])]
        .every((id) => (PROBES.has(id) ? V1_SOURCE.has(PROBES.get(id).base) : V1_SOURCE.has(id))));
    assert.ok(v1Only.length >= 60, `the V1 cases (${v1Only.length})`);
    ENTRY_SOURCE = V1_SOURCE;
    SOURCE_NAME = 'frozen V1 drafts (contextual-stars-v1/PILOT_SPECS.json)';
    try {
        for (const c of v1Only) checkCase(c);
    } finally {
        ENTRY_SOURCE = V2_SOURCE;
        SOURCE_NAME = 'committed profile b3-contextual-stars.v2.json';
    }
});

test('every golden sub-profile validates under the default contextual bounds', () => {
    for (const c of GOLDEN.cases) {
        const ids = [...Object.keys(expectedOf(c)), ...(c.alsoInProfile || [])];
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
        const ids = Object.keys(expectedOf(c)).filter((id) => !PROBES.has(id));
        if (!ids.length) continue;
        const res = resolveContextualInterpretation(buildChart(c.chart), { enabled: true, asIfEnabled: true });
        assert.equal(res.ok, true, c.id);
        assert.equal(res.sources.contextual.entries, DEFAULT_CONTEXTUAL_PROFILE.entries.length, c.id);
        assertInvariants(res, false, `${c.id} (full profile)`);
        for (const id of ids) assert.equal(candidateOf(res, id)?.result, expectedOf(c)[id].result, `${c.id} ${id} (full profile)`);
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
        assert.deepEqual(res.contexts.flatMap((x) => x.matched).filter((id) => ENTRY_ID.test(id)), [], 'nothing contextual matches while disabled');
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

// ---------------------------------------------------------------- Thiên Đồng Mệnh: the L211 seat grade
//
// SPECS.md §3 and §12.3 (DSP-58): the J2 counter-verse L211 (落閑宮, a seat grade) sits under the 男命 header J2:208. Revision
// 4 (and 6, for menh-03) encodes the favourable J2 table lines with two L211 exclusions, and(native_sex male, brightness B/H) and the same with
// 火鈴殺湊. A brightness leaf is never MATCH, so on a male chart the lines are UNRESOLVED (BRIGHTNESS_UNAPPROVED) wherever
// the condition holds and never MATCH; on a female chart L211 is silent; with the sex unknown they are never MATCH.
// The male-only verses that carry their own L211 (L209: menh-16, -17) stay OPERAND_BLOCKED: their would-be entry (the
// candidate condition with the blocking fragment as exclusion) is never MATCH either. Asserted on the fixed 1,152-chart
// cohort (both sexes, cast through the engine), each chart also evaluated with the sex removed.
const { castChart } = await import('../scripts/semanticDiagnosticsReport.mjs');
const { fixedCoverageInputs } = await import('../scripts/interpretationApplicability.mjs');

const nodesHaving = (t, pred) => nodesOf(t).filter(pred);
const isL211Gate = (n) => n.op === 'and' && n.items.some((x) => x.op === 'native_sex' && x.sex === 'male') && n.items.some((x) => x.op === 'brightness' && x.star === 'thien_dong');

test('golden V2: L211 (男命, DSP-58) on the favourable Thiên Đồng Mệnh lines: never MATCH on a male or unknown-sex chart, silent on a female chart', () => {
    const encoded = [...V2_SOURCE.values()].filter((e) => e.starId === 'thien_dong' && e.palaceRole === 'menh' && e.polarity === 'TRADITIONAL_FAVOURABLE' && nodesHaving(e.exclusion, isL211Gate).length);
    assert.deepEqual(encoded.map((e) => e.entryId).sort(), ['02', '03', '10', '11', '12', '13', '15', '24'].map((n) => `CSI-v2-thien_dong-menh-${n}`), 'the L211-gated table lines (SPECS §12.3; menh-03 since revision 6, §14.2)');
    for (const e of encoded) assert.equal(nodesHaving(e.exclusion, isL211Gate).length, 2, `${e.entryId}: both L211 items are male-gated`);
    const blocked = SPECS_V2.candidates.filter((c) => c.starId === 'thien_dong' && c.palaceRole === 'menh' && c.polarity === 'TRADITIONAL_FAVOURABLE' && c.blockingFragment?.tree);
    assert.deepEqual(blocked.map((c) => c.id).sort(), ['CSI-v2-thien_dong-menh-16', 'CSI-v2-thien_dong-menh-17'], 'the still-blocked L209 verses');
    const base = V2_SOURCE.get('CSI-v2-thien_dong-menh-29');
    const wouldBe = blocked.map((c) => {
        assert.equal(c.classification, 'OPERAND_BLOCKED', c.id);
        assert.equal(Object.hasOwn(c, 'entryDraft'), false, `${c.id}: no draft`);
        assert.ok(!V2_SOURCE.has(c.id), `${c.id}: not in the committed profile`);
        const tree = c.blockingFragment.tree;
        assert.equal((tree.op === 'and' ? tree.items[0] : tree).op, 'brightness', `${c.id}: the L211 fragment is (or opens with) the seat grade`);
        return { ...clone(base), entryId: c.id, valence: 'FAVOURABLE', polarity: 'TRADITIONAL_FAVOURABLE', condition: clone(c.condition), exclusion: clone(c.blockingFragment.tree), enabled: true, disputes: [] };
    });
    const live = encoded.map((e) => ({ ...clone(e), enabled: true }));
    const tally = { male: 0, female: 0, femaleMatch: 0, blocked: 0 };
    for (const input of fixedCoverageInputs()) {
        const chart = castChart(input);
        const factsOf = CANDIDATE_CORE.chartFactsReader(chart);
        const context = chartContextOf(chart);
        assert.equal(context.sexStatus, 'KNOWN', 'the cohort casts carry amDuong');
        const unknown = { ...context, sex: null, sexStatus: 'MISSING', sexSource: null };
        for (const e of live) {
            const r = evaluateContextualEntry(e, factsOf, context);
            const u = evaluateContextualEntry(e, factsOf, unknown);
            assert.notEqual(u.result, 'MATCH', `${e.entryId} on ${JSON.stringify(input)} with the sex unknown`);
            if (r.parts.condition?.status !== 'MATCH') continue;
            if (context.sex === 'male') {
                tally.male++;
                assert.equal(r.result, 'UNRESOLVED', `${e.entryId} on ${JSON.stringify(input)}: the male seat grade is unevaluable`);
                assert.ok(r.parts.exclusion.details.some((d) => d.op === 'brightness' && d.code === 'BRIGHTNESS_UNAPPROVED'), e.entryId);
            } else {
                tally.female++;
                // L211 is silent; only the ML-1 half-quorum of menh-02 can leave a female chart UNRESOLVED (its condition then is not MATCH).
                assert.equal(r.result, 'MATCH', `${e.entryId} on ${JSON.stringify(input)}: female, L211 silent`);
                tally.femaleMatch++;
            }
        }
        for (const e of wouldBe) {
            const r = evaluateContextualEntry(e, factsOf, context);
            assert.notEqual(r.result, 'MATCH', `${e.entryId} on ${JSON.stringify(input)}`);
            if (r.parts.condition?.status === 'MATCH') {
                tally.blocked++;
                assert.equal(r.result, 'UNRESOLVED', `${e.entryId} on ${JSON.stringify(input)}: the seat grade is unevaluable`);
            }
        }
    }
    assert.ok(tally.male > 0 && tally.female > 0 && tally.femaleMatch === tally.female, `the cohort reaches the gated lines on both sexes ${JSON.stringify(tally)}`);
    // The committed profile reports none of the blocked verses on any chart.
    const res = resolveContextualInterpretation(castChart(fixedCoverageInputs()[0]), { enabled: true, asIfEnabled: true });
    for (const c of blocked) assert.equal(candidateOf(res, c.id), undefined, c.id);
});

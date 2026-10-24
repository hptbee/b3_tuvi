// Internal domain candidate profile (gate internal-domain-candidates/v1, status PROVISIONAL_INTERNAL_CANDIDATE).
// Spec: docs/engineering/semantic-engine/K_DOMAIN_CANDIDATES.md. Engineering evidence only: a candidate result is not an
// interpretation, a source approval or a release grant. Entries here are SYNTHETIC; real entries are added later.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import {
    CANDIDATE_GATE, CANDIDATE_STATUS, DEFAULT_CANDIDATE_PROFILE, assertCommittedProfile, evaluateDomainCandidates, validateCandidateProfile, withEnabledEntries
} from '../src/knowledge/semantics/candidateProfile.js';
import { computeCandidateReport, render as renderReport } from '../scripts/domainCandidateReport.mjs';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const ROOT = path.resolve(BACKEND, '..');
const PROFILE_FILE = JSON.parse(readFileSync(path.join(BACKEND, 'src', 'knowledge', 'semantics', 'profiles', 'b3-domain-candidates.v1.json'), 'utf8'));
const isDeepFrozen = (v) => !v || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(isDeepFrozen));
const clone = (v) => JSON.parse(JSON.stringify(v));

function cast([year, month, day, hour, gender]) {
    const l = solarToLunar(day, month, year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth) });
}
const star = (op, target, starId) => ({ op, target, starId });
const LOC = { file: 'docs/knowledge/example.txt', entry: 'section', line: 1, lfLineSha256: 'a'.repeat(64), lineChars: 10, role: 'primary' };
const DELTA = { positives: 0, exclusionHits: 0, unresolved: 0, net: 0, overlapWithEligible: 0, gain: 0, intensifierHits: 0 };
function entry(n, over = {}) {
    return {
        entryId: `B3-DC-v1-${String(n).padStart(3, '0')}`, candidateId: 'DE-P2-01', palace: 'tai_bach', locators: [clone(LOC)],
        sourceEdition: { sourceId: 'synthetic-source', editionId: 'synthetic-edition' }, sourceProfile: 'synthetic-profile', confidence: 'MEDIUM', boardVerdict: 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', decisionCondition: 'CONDITIONAL_ON_BOARD_RATIFICATION', sensitivity: { level: 'MEDIUM', codes: ['FINANCE_OUTCOME'] }, intensifier: null,
        condition: star('star_present', 'tai_bach', 'tu_vi'), exclusion: star('star_present', 'tai_bach', 'kinh_duong'),
        unresolvedBehaviour: 'FAIL_CLOSED', erratumRefs: [], cohortDelta: clone(DELTA), rollback: 'Set enabled to false or delete the entry; nothing else depends on it.',
        enabled: true, ...over
    };
}
const profileOf = (entries, over = {}) => ({ ...clone(PROFILE_FILE), entries, ...over });

// Find synthetic-cohort charts by structure (not by hard-coded dates): tu_vi in tai_bach with / without kinh_duong, and one without tu_vi.
const palaceStars = (chart, fn) => new Set(chart.palaces.find((p) => p.functionId === fn).stars.map((s) => s.starId));
const FOUND = (() => {
    const out = {};
    for (let year = 1984; year <= 1995 && !(out.match && out.excluded && out.none); year++) {
        for (let month = 1; month <= 12; month++) for (const hour of [0, 6, 12, 18]) for (const gender of [-1, 1]) {
            const chart = cast([year, month, 15, hour, gender]);
            const s = palaceStars(chart, 'tai_bach');
            if (s.has('tu_vi') && !s.has('kinh_duong')) out.match ??= chart;
            else if (s.has('tu_vi') && s.has('kinh_duong')) out.excluded ??= chart;
            else if (!s.has('tu_vi')) out.none ??= chart;
        }
    }
    return out;
})();
const run = (chart, profile) => evaluateDomainCandidates(chart, { enabled: true, profile });
const resultOf = (res, i = 0) => res.entries[i].result;

test('synthetic cohort search finds MATCH, EXCLUDED and NO_MATCH charts', () => {
    assert.ok(FOUND.match && FOUND.excluded && FOUND.none);
});

// ---------------------------------------------------------------- gate
test('gate: off unless an own enumerable data property enabled is exactly true', () => {
    const chart = FOUND.match;
    let getterCalls = 0;
    const getter = Object.defineProperty({}, 'enabled', { enumerable: true, get() { getterCalls++; return true; } });
    const nonEnumerable = Object.defineProperty({}, 'enabled', { enumerable: false, value: true });
    const inherited = Object.create({ enabled: true });
    const proxy = new Proxy({ enabled: true }, {});
    for (const options of [undefined, {}, { enabled: false }, { enabled: 'true' }, { enabled: 1 }, { enabled: undefined }, getter, nonEnumerable, inherited, proxy, null]) {
        const res = options === undefined ? evaluateDomainCandidates(chart) : evaluateDomainCandidates(chart, options);
        assert.deepEqual({ ...res }, { enabled: false, gate: CANDIDATE_GATE });
        assert.ok(Object.isFrozen(res));
    }
    assert.equal(getterCalls, 0, 'getters are never invoked');
    const on = evaluateDomainCandidates(chart, { enabled: true });
    assert.equal(on.enabled, true);
    assert.equal(on.gate, CANDIDATE_GATE);
    assert.equal(on.status, CANDIDATE_STATUS);
    assert.equal(on.ok, true);
});

test('committed profile: exact keys, six disabled entries, defaults off, authority wording', () => {
    assert.deepEqual(Object.keys(PROFILE_FILE), ['profileId', 'version', 'status', 'authority', 'researchRef', 'retiredEntryIds', 'entries']);
    assert.equal(PROFILE_FILE.status, 'PROVISIONAL_INTERNAL_CANDIDATE');
    assert.match(PROFILE_FILE.authority, /PROVISIONAL INTERNAL/);
    assert.match(PROFILE_FILE.authority, /Not human, classical-expert, Source Review or owner approval/);
    assert.match(PROFILE_FILE.authority, /not a publication or release grant/);
    assert.ok(PROFILE_FILE.entries.every((e) => e.enabled === false), 'every committed entry defaults to enabled false');
    assert.deepEqual(DEFAULT_CANDIDATE_PROFILE, PROFILE_FILE);
    assert.ok(isDeepFrozen(DEFAULT_CANDIDATE_PROFILE));
    assert.equal(validateCandidateProfile(PROFILE_FILE).ok, true);
});

// ---------------------------------------------------------------- validation
test('validation: a well-formed synthetic profile is accepted and frozen; any deviation fails closed', () => {
    const good = validateCandidateProfile(profileOf([entry(1), entry(2, { exclusion: null })]));
    assert.equal(good.ok, true, good.errors.join('; '));
    assert.ok(isDeepFrozen(good.profile));

    const bad = (label, p) => { const v = validateCandidateProfile(p); assert.equal(v.ok, false, label); assert.equal(v.profile, null, label); return v.errors.join('|'); };
    bad('unknown profile key', { ...profileOf([]), extra: 1 });
    bad('missing profile key', (() => { const p = profileOf([]); delete p.researchRef; return p; })());
    bad('wrong profileId', profileOf([], { profileId: 'x' }));
    bad('wrong version', profileOf([], { version: 'v2' }));
    bad('approved status', profileOf([], { status: 'approved' }));
    bad('authority without marker', profileOf([], { authority: 'Approved by the owner.' }));
    bad('authority without release disclaimer', profileOf([], { authority: 'PROVISIONAL INTERNAL candidates. Not an approval.' }));
    bad('entries not an array', profileOf(null));
    bad('too many entries', profileOf(Array.from({ length: 65 }, (_, i) => entry(i + 1))));
    for (const [label, over] of [
        ['unknown entry key', { extra: 1 }],
        ['bad entryId', { entryId: 'B3-DC-v1-1' }],
        ['bad candidateId', { candidateId: 'DE-2-01' }],
        ['non-function palace', { palace: 'than' }],
        ['unknown palace', { palace: 'nowhere' }],
        ['no locators', { locators: [] }],
        ['bad locator hash', { locators: [{ ...LOC, lfLineSha256: 'xyz' }] }],
        ['bad locator line', { locators: [{ ...LOC, line: 0 }] }],
        ['extra locator key', { locators: [{ ...LOC, quote: 'text' }] }],
        ['string sourceEdition', { sourceEdition: 'x' }],
        ['extra sourceEdition key', { sourceEdition: { sourceId: 'a', editionId: 'b', x: 1 } }],
        ['bad confidence', { confidence: 'CERTAIN' }],
        ['condition missing', { condition: null }],
        ['condition unknown star', { condition: star('star_present', 'tai_bach', 'no_such_star') }],
        ['condition unknown palace', { condition: star('star_present', 'nowhere', 'tu_vi') }],
        ['condition unknown operator', { condition: { op: 'predict_wealth' } }],
        ['exclusion unknown star', { exclusion: star('star_absent', 'tai_bach', 'no_such_star') }],
        ['exclusion malformed logic', { exclusion: { op: 'and', items: [] } }],
        ['unresolvedBehaviour', { unresolvedBehaviour: 'MATCH' }],
        ['erratum ref', { erratumRefs: ['X-1'] }],
        ['duplicate erratum', { erratumRefs: ['E-1', 'E-1'] }],
        ['cohortDelta key', { cohortDelta: { ...DELTA, extra: 1 } }],
        ['cohortDelta negative', { cohortDelta: { ...DELTA, positives: -1 } }],
        ['cohortDelta net', { cohortDelta: { ...DELTA, positives: 3, net: 1, overlapWithEligible: 1 } }],
        ['cohortDelta split', { cohortDelta: { ...DELTA, positives: 2, net: 2, overlapWithEligible: 1, gain: 0 } }],
        ['rollback missing', { rollback: '' }],
        ['enabled not boolean', { enabled: 'yes' }]
    ]) bad(label, profileOf([entry(1, over)]));
    bad('duplicate entryIds', profileOf([entry(1), entry(1)]));
});

test('validation: oversized or deep trees and non-plain data are rejected', () => {
    let deep = star('star_present', 'tai_bach', 'tu_vi');
    for (let i = 0; i < 9; i++) deep = { op: 'not', item: deep };
    assert.equal(validateCandidateProfile(profileOf([entry(1, { condition: deep })])).ok, false);
    const wide = { op: 'or', items: Array.from({ length: 9 }, () => star('star_present', 'tai_bach', 'tu_vi')) };
    assert.equal(validateCandidateProfile(profileOf([entry(1, { condition: wide })])).ok, false);
    const many = { op: 'and', items: Array.from({ length: 8 }, () => ({ op: 'and', items: Array.from({ length: 8 }, () => star('star_present', 'tai_bach', 'tu_vi')) })) };
    assert.equal(validateCandidateProfile(profileOf([entry(1, { condition: many })])).ok, false, '73 nodes');
    assert.equal(validateCandidateProfile(profileOf([entry(1, { condition: { op: 'or', items: Array.from({ length: 8 }, () => star('star_present', 'tai_bach', 'tu_vi')) } })])).ok, true);

    const withGetter = profileOf([entry(1)]);
    Object.defineProperty(withGetter, 'researchRef', { enumerable: true, get() { throw new Error('getter invoked'); } });
    assert.equal(validateCandidateProfile(withGetter).ok, false);
    assert.equal(validateCandidateProfile(new Proxy(profileOf([]), {})).ok, false);
    const cyc = profileOf([]); cyc.self = cyc;
    assert.equal(validateCandidateProfile(cyc).ok, false);
    assert.equal(validateCandidateProfile(Object.assign(Object.create({ inherited: 1 }), profileOf([]))).ok, false);
    assert.equal(validateCandidateProfile(null).ok, false);
    assert.equal(validateCandidateProfile([]).ok, false);
});

test('validation: host_stars leaf and unresolved placeholder are allowed; blocked operators are not', () => {
    const hs = { op: 'host_stars', target: 'tai_bach', stars: ['tu_vi'], mode: 'includes' };
    assert.equal(validateCandidateProfile(profileOf([entry(1, { condition: hs })])).ok, true);
    assert.equal(validateCandidateProfile(profileOf([entry(1, { condition: { ...hs, stars: ['kinh_duong'] } })])).ok, false, 'not a main star');
    assert.equal(validateCandidateProfile(profileOf([entry(1, { condition: { op: 'unresolved', operand: 'brightness' } })])).ok, true);
    assert.equal(validateCandidateProfile(profileOf([entry(1, { condition: { op: 'brightness', target: 'tai_bach', starId: 'tu_vi' } })])).ok, false);
});

// ---------------------------------------------------------------- evaluation
test('results: MATCH, EXCLUDED, NO_MATCH, UNRESOLVED and DISABLED on synthetic entries', () => {
    const p = profileOf([entry(1), entry(2, { enabled: false }), entry(3, { exclusion: null })]);
    const match = run(FOUND.match, p);
    assert.equal(match.ok, true);
    assert.deepEqual(match.entries.map((e) => e.result), ['MATCH', 'DISABLED', 'MATCH']);
    assert.deepEqual(match.entries[0].reasons, ['CONDITION_MET', 'EXCLUSION_NOT_MET']);
    assert.deepEqual(match.entries[1].reasons, ['ENTRY_DISABLED']);
    assert.deepEqual(run(FOUND.excluded, p).entries.map((e) => e.result), ['EXCLUDED', 'DISABLED', 'MATCH']);
    assert.deepEqual(run(FOUND.excluded, p).entries[0].reasons, ['CONDITION_MET', 'EXCLUSION_MET']);
    assert.deepEqual(run(FOUND.none, p).entries.map((e) => e.result), ['NO_MATCH', 'DISABLED', 'NO_MATCH']);

    // UNRESOLVED fail-closed: unusable facts, unresolved placeholder condition, unresolved exclusion.
    for (const bad of [{}, { ok: false }, null, 'chart']) {
        const res = run(bad, profileOf([entry(1)]));
        assert.equal(res.ok, true);
        assert.equal(resultOf(res), 'UNRESOLVED');
        assert.ok(res.entries[0].reasons.includes('FAIL_CLOSED'));
    }
    const placeholder = { op: 'unresolved', operand: 'brightness' };
    assert.equal(resultOf(run(FOUND.match, profileOf([entry(1, { condition: placeholder })]))), 'UNRESOLVED');
    assert.equal(resultOf(run(FOUND.match, profileOf([entry(1, { condition: { op: 'and', items: [star('star_present', 'tai_bach', 'tu_vi'), placeholder] } })]))), 'UNRESOLVED');
    assert.equal(resultOf(run(FOUND.none, profileOf([entry(1, { condition: { op: 'and', items: [star('star_present', 'tai_bach', 'tu_vi'), placeholder] } })]))), 'NO_MATCH', 'a determinate NO_MATCH wins');
    const unresolvedExclusion = run(FOUND.match, profileOf([entry(1, { exclusion: placeholder })]));
    assert.equal(resultOf(unresolvedExclusion), 'UNRESOLVED');
    assert.ok(unresolvedExclusion.entries[0].reasons.includes('EXCLUSION_UNRESOLVED'));
    assert.notEqual(resultOf(run(FOUND.match, profileOf([entry(1, { exclusion: { op: 'or', items: [placeholder, star('star_present', 'tai_bach', 'kinh_duong')] } })]))), 'MATCH');
});

test('invalid supplied profile fails closed: ok false, no entries, errors listed', () => {
    for (const bad of [profileOf([entry(1, { enabled: 'yes' })]), null, undefined, 'x']) {
        const res = evaluateDomainCandidates(FOUND.match, { enabled: true, profile: bad });
        assert.equal(res.ok, false);
        assert.deepEqual(res.entries, []);
        assert.ok(res.errors.length > 0);
    }
    const withGetterProfile = Object.defineProperty({ enabled: true }, 'profile', { enumerable: true, get() { return profileOf([]); } });
    const res = evaluateDomainCandidates(FOUND.match, withGetterProfile);
    assert.equal(res.ok, false);
});

test('output: deep-frozen, ids and reason codes only, no locator, wording, birth input or chart payload', () => {
    const input = { name: 'PRIVATE_BIRTH_SENTINEL', day: 15, month: 3, year: 1990 };
    const l = solarToLunar(15, 3, 1990);
    const chart = normalizeChart({ input, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(6), 1, l.isLeapMonth) });
    const res = run(chart, profileOf([entry(1), entry(2, { enabled: false })]));
    assert.ok(isDeepFrozen(res));
    assert.deepEqual(Object.keys(res).sort(), ['authority', 'enabled', 'entries', 'errors', 'gate', 'ok', 'profileId', 'status', 'version']);
    for (const e of res.entries) assert.deepEqual(Object.keys(e), ['entryId', 'candidateId', 'palace', 'result', 'reasons']);
    const text = JSON.stringify(res);
    for (const token of ['PRIVATE_BIRTH_SENTINEL', 'synthetic-edition', 'docs/knowledge', LOC.lfLineSha256, 'rollback', 'locators', 'lunar', 'palaces', 'gender', '1990']) {
        assert.equal(text.includes(token), false, token);
    }
    assert.equal(res.authority, PROFILE_FILE.authority);
});

test('inputs are never mutated and no module state is kept', () => {
    const profile = profileOf([entry(1), entry(2, { enabled: false })]);
    const chart = cast([1990, 3, 15, 6, 1]);
    const profileBefore = JSON.stringify(profile);
    const chartBefore = JSON.stringify(chart);
    const options = { enabled: true, profile };
    const optionsBefore = JSON.stringify(options);
    const first = evaluateDomainCandidates(chart, options);
    const second = evaluateDomainCandidates(chart, options);
    assert.deepEqual(first, second);
    assert.notEqual(first, second);
    assert.equal(JSON.stringify(profile), profileBefore);
    assert.equal(JSON.stringify(chart), chartBefore);
    assert.equal(JSON.stringify(options), optionsBefore);
    assert.ok(!Object.isFrozen(profile) && !Object.isFrozen(chart), 'caller objects are not frozen by the evaluator');
    // Evaluating another chart in between changes nothing.
    evaluateDomainCandidates(FOUND.excluded, options);
    assert.deepEqual(evaluateDomainCandidates(chart, options), first);
});

test('rollback: removing or disabling an entry changes nothing else', () => {
    const all = profileOf([entry(1), entry(2, { condition: star('star_present', 'tai_bach', 'thien_co'), exclusion: null }), entry(3, { exclusion: null })]);
    for (const chart of [FOUND.match, FOUND.excluded, FOUND.none]) {
        const full = run(chart, all).entries;
        const without = run(chart, profileOf(all.entries.filter((e) => e.entryId !== 'B3-DC-v1-002'))).entries;
        assert.deepEqual(without, full.filter((e) => e.entryId !== 'B3-DC-v1-002'));
        const toggled = run(chart, withEnabledEntries(all, ['B3-DC-v1-001', 'B3-DC-v1-003'])).entries;
        assert.deepEqual(toggled.filter((e) => e.entryId !== 'B3-DC-v1-002'), full.filter((e) => e.entryId !== 'B3-DC-v1-002'));
        assert.equal(toggled.find((e) => e.entryId === 'B3-DC-v1-002').result, 'DISABLED');
    }
    assert.deepEqual(run(FOUND.match, profileOf([])).entries, []);
});

test('default eligibility of the 14 shipped claims is identical with the candidate profile on and off', () => {
    const gates = (chart) => JSON.stringify(interpretChart(chart).statements.map((s) => [s.functionId, s.thanOverlay === true, s.claimApplicability, s.prose, s.publicInterpretationReleased]));
    const profile = profileOf([entry(1), entry(2, { exclusion: null })]);
    for (const chart of [FOUND.match, FOUND.excluded, FOUND.none, cast([1990, 3, 15, 6, 1]), cast([1987, 8, 15, 12, -1])]) {
        const before = gates(chart);
        evaluateDomainCandidates(chart, { enabled: true, profile });
        evaluateDomainCandidates(chart, { enabled: true });
        assert.equal(gates(chart), before);
    }
});

// ---------------------------------------------------------------- locators (checked in test, not at runtime)
test('locators: every committed entry locator matches the referenced file line', () => {
    for (const e of DEFAULT_CANDIDATE_PROFILE.entries) for (const l of e.locators) {
        const file = path.join(ROOT, l.file);
        assert.ok(existsSync(file), `${e.entryId}: ${l.file} missing`);
        const lines = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n').split('\n');
        const line = lines[l.line - 1];
        assert.equal(typeof line, 'string', `${e.entryId}: line ${l.line} out of range`);
        assert.equal([...line].length, l.lineChars, `${e.entryId}: lineChars`);
        assert.equal(createHash('sha256').update(`${line}
`).digest('hex'), l.lfLineSha256, `${e.entryId}: lfLineSha256`);
    }
});

// ---------------------------------------------------------------- isolation
function reachableFiles(entryFile, { skip = new Set() } = {}) {
    const seen = new Set();
    const stack = [entryFile];
    const spec = /(?:\bimport|\bexport)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
    while (stack.length) {
        const file = stack.pop();
        if (seen.has(file) || skip.has(file)) continue;
        seen.add(file);
        if (!/\.(m?js)$/.test(file)) continue;
        for (const m of readFileSync(file, 'utf8').matchAll(spec)) {
            const s = m[1] ?? m[2] ?? m[3];
            if (!s.startsWith('.')) continue;
            const base = path.resolve(path.dirname(file), s);
            const hit = [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js')].find((c) => { try { return statSync(c).isFile(); } catch { return false; } });
            if (hit) stack.push(hit);
        }
    }
    return seen;
}
const scan = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? (d.name === 'node_modules' ? [] : scan(path.join(dir, d.name))) : [path.join(dir, d.name)]));

test('isolation: unreachable from server.js and app.js; no production module refers to the candidate profile', () => {
    const MARK = /candidateProfile|b3-domain-candidates|PROVISIONAL_INTERNAL_CANDIDATE|internal-domain-candidates/;
    // Contextual publication V1 (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md): the served contextual runtime evaluates entries
    // with the shared core CANDIDATE_CORE, so candidateProfile.js (and the domain profile it loads at import) is reached
    // through it, and ONLY through it. The runtime never evaluates or names a domain candidate.
    const RUNTIME = path.join(BACKEND, 'src', 'knowledge', 'contextualRelease', 'contextualReleaseRuntime.js');
    for (const entryFile of ['server.js', path.join('src', 'app.js')]) {
        const reached = reachableFiles(path.join(BACKEND, entryFile), { skip: new Set([RUNTIME]) });
        assert.ok(reached.size > 20, 'the walk sees the real graph');
        for (const f of reached) assert.ok(!MARK.test(f), `${f} is reachable from ${entryFile} other than through the contextual runtime`);
    }
    assert.deepEqual([...reachableFiles(RUNTIME)].filter((f) => MARK.test(f)).map((f) => path.basename(f)).sort(), ['b3-domain-candidates.v1.json', 'candidateProfile.js']);
    assert.doesNotMatch(readFileSync(RUNTIME, 'utf8'), /DOMAIN|domain|interpretChart|pipeline/, 'the runtime uses no domain candidate and no claim pipeline');
    for (const name of ['pipeline.js', 'eligibility.js', 'publicAnalysis.js']) {
        const file = scan(path.join(BACKEND, 'src')).find((f) => path.basename(f) === name);
        assert.ok(file, name);
        for (const f of reachableFiles(file)) assert.ok(!MARK.test(f), `${f} is reachable from ${name}`);
    }
    const allowed = new Set([path.join(BACKEND, 'src', 'knowledge', 'semantics', 'candidateProfile.js'), path.join(BACKEND, 'scripts', 'domainCandidateReport.mjs'),
        // The contextual star profile runs on the shared core (CANDIDATE_CORE) and lists the domain profile as a resolver
        // source. It is itself unreachable from every runtime entry (guard in contextualResolver.test.mjs).
        path.join(BACKEND, 'src', 'knowledge', 'semantics', 'contextualProfile.js'),
        // The test runner registers test files by name; it is not runtime code.
        path.join(BACKEND, 'scripts', 'runTests.mjs')]);
    for (const f of [...scan(path.join(BACKEND, 'src')), ...scan(path.join(BACKEND, 'scripts')), path.join(BACKEND, 'server.js')].filter((x) => /\.(m?js)$/.test(x))) {
        if (allowed.has(f)) continue;
        assert.ok(!MARK.test(readFileSync(f, 'utf8')), `${f} refers to the candidate profile`);
    }
    const own = readFileSync(path.join(BACKEND, 'src', 'knowledge', 'semantics', 'candidateProfile.js'), 'utf8');
    const specs = [...own.matchAll(/^import [^;]*?from '([^']+)'/gm)].map((m) => m[1]).sort();
    assert.deepEqual(specs, ['../../engine/palaceCatalog.js', '../../engine/starCatalog.js', '../conditional/contract.js', './condition.js',
        './plainSnapshot.js', './profiles/b3-domain-candidates.v1.json', 'node:util']);
});

test('committed report: default totals untouched, synthetic cohort only', () => {
    const report = JSON.parse(readFileSync(path.join(ROOT, 'docs', 'engineering', 'semantic-engine', 'domain-candidates-report.json'), 'utf8'));
    assert.equal(report.gate, CANDIDATE_GATE);
    assert.equal(report.status, CANDIDATE_STATUS);
    assert.deepEqual(report.defaultTotals, { chartsWithAnyClaim: 647, claimHits: 770 });
    assert.ok(report.cohort.applicabilityOutputSha256.startsWith('f6ba17c8'));
    assert.deepEqual(report.crossChecks, { problems: 0, status: 'PASS' });
    assert.deepEqual(report.entries.map((e) => e.entryId), DEFAULT_CANDIDATE_PROFILE.entries.map((e) => e.entryId));
    assert.ok(report.entries.every((e) => e.enabled === false));
});

// ---------------------------------------------------------------- committed entries (specs revision 2)
const COMMITTED = DEFAULT_CANDIDATE_PROFILE.entries;
// entry order in the file: 001 DE-P2-01, 002 DE-P2-02, 003 DE-P2-03, 004 DE-P2-04, 006 DE-P2-07, 007 DE-P2-05 (B3-DC-v1-005 is retired)
const IDS = { 'B3-DC-v1-001': 'DE-P2-01', 'B3-DC-v1-002': 'DE-P2-02', 'B3-DC-v1-003': 'DE-P2-03', 'B3-DC-v1-004': 'DE-P2-04', 'B3-DC-v1-006': 'DE-P2-07', 'B3-DC-v1-007': 'DE-P2-05' };
// positives, exclusionHits, unresolved, net, overlapWithEligible, gain, intensifierHits (candidate-specs.json revision 2 cohort figures)
const FIGURES = {
    'DE-P2-01': [22, 12, 6, 4, 4, 0, 0], 'DE-P2-02': [12, 1, 6, 5, 0, 5, 0], 'DE-P2-03': [28, 6, 12, 10, 0, 10, 0],
    'DE-P2-04': [16, 12, 1, 3, 0, 3, 0], 'DE-P2-05': [50, 34, 9, 7, 7, 0, 0], 'DE-P2-07': [6, 0, 0, 6, 6, 0, 0]
};

test('committed entries: prepared set of revision 2, stable ids, DE-P2-06 retired, all disabled, no wording or prose', () => {
    assert.deepEqual(COMMITTED.map((e) => [e.entryId, e.candidateId]), Object.entries(IDS));
    assert.deepEqual(PROFILE_FILE.retiredEntryIds, ['B3-DC-v1-005']);
    assert.ok(COMMITTED.every((e) => e.enabled === false));
    assert.ok(COMMITTED.every((e) => e.unresolvedBehaviour === 'FAIL_CLOSED' && e.rollback.length < 200));
    assert.ok(COMMITTED.every((e) => ['LOW', 'MEDIUM', 'HIGH'].includes(e.sensitivity.level) && e.sensitivity.codes.length >= 1));
    assert.deepEqual(COMMITTED.find((e) => e.candidateId === 'DE-P2-04').sensitivity.level, 'HIGH');
    const han = JSON.stringify(PROFILE_FILE).match(/[㐀-鿿]+/g) ?? [];
    assert.ok(han.every((h) => h.length <= 4), 'no long Han runs in the runtime profile');
    // ABSTAIN: DE-P2-06 (retired) and DE-P2-09.
    assert.ok(!COMMITTED.some((e) => ['DE-P2-06', 'DE-P2-09'].includes(e.candidateId)));
    COMMITTED.forEach((e) => assert.deepEqual(Object.values(e.cohortDelta), FIGURES[e.candidateId]));
    // AI board V3: DE-P2-04's Khong/Kiep clause is a host exclusion, so no committed entry uses the (generic) intensifier.
    assert.deepEqual(COMMITTED.filter((e) => e.intensifier !== null), []);
    const ex4 = JSON.stringify(COMMITTED.find((e) => e.candidateId === 'DE-P2-04').exclusion);
    assert.ok(ex4.includes('dia_khong') && ex4.includes('dia_kiep'));
    assert.deepEqual(COMMITTED.map((e) => e.boardVerdict), ['PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS',
        'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', 'CONTESTED']);
    assert.ok(COMMITTED.every((e) => e.locators.every((l) => Object.keys(l).join() === 'file,entry,line,lfLineSha256,lineChars,role' && l.file.startsWith('docs/knowledge/'))));
});

test('retired entry ids are rejected and never reusable', () => {
    const base = clone(PROFILE_FILE);
    const reuse = { ...clone(COMMITTED[0]), entryId: 'B3-DC-v1-005' };
    const v = validateCandidateProfile({ ...base, entries: [reuse] });
    assert.equal(v.ok, false);
    assert.match(v.errors.join('|'), /retired/);
    assert.equal(validateCandidateProfile({ ...base, entries: [{ ...reuse, entryId: 'B3-DC-v1-008' }] }).ok, true);
    assert.equal(validateCandidateProfile({ ...base, retiredEntryIds: ['B3-DC-v1-005', 'B3-DC-v1-005'] }).ok, false);
    assert.equal(validateCandidateProfile({ ...base, retiredEntryIds: ['x'] }).ok, false);
    const noRetired = clone(base); delete noRetired.retiredEntryIds;
    assert.equal(validateCandidateProfile(noRetired).ok, false);
});

test('committed report: per-entry figures, intensifier, union and coverage', () => {
    const report = JSON.parse(readFileSync(path.join(ROOT, 'docs', 'engineering', 'semantic-engine', 'domain-candidates-report.json'), 'utf8'));
    const keys = ['positives', 'exclusionHits', 'unresolved', 'net', 'overlapWithEligible', 'gain', 'intensifierHits'];
    assert.equal(report.entries.length, 6);
    for (const e of report.entries) assert.deepEqual(keys.map((k) => e.cohortDelta[k]), FIGURES[e.candidateId], e.candidateId);
    assert.deepEqual(report.entries.map((e) => e.intensifierOnNet), [0, 0, 0, 0, 0, 0], 'MATCH subset that carries the intensifier reason');
    assert.deepEqual(report.union, { net: 33, gain: 18, hypotheticalCoverage: 665 });
    assert.deepEqual(report.defaultTotals, { chartsWithAnyClaim: 647, claimHits: 770 });
});

// Synthetic fixtures: a real chart whose host palace sits on the wanted branch, with the named palaces' stars replaced.
// Birth hours are irrelevant (the cohort's four hours cannot place every Dia Khong / Dia Kiep / Van Khuc seat).
function chartAt(fn, branchId) {
    for (let year = 1984; year <= 1995; year++) for (let month = 1; month <= 12; month++) {
        const chart = cast([year, month, 15, 0, 1]);
        if (chart.palaces.find((p) => p.functionId === fn).branchId === branchId) return chart;
    }
    throw new Error(`no chart with ${fn} at ${branchId}`);
}
async function place(chart, layout) {
    const { getStarById } = await import('../src/engine/starCatalog.js');
    const out = clone(chart);
    // Every star id must stay unique in the chart (the facts adapter refuses duplicates): drop the placed stars elsewhere first.
    const placed = new Set(Object.values(layout).flat());
    for (const p of out.palaces) p.stars = p.stars.filter((s) => !placed.has(s.starId));
    for (const [fn, ids] of Object.entries(layout)) {
        const palace = out.palaces.find((p) => p.functionId === fn);
        palace.stars = ids.map((starId, i) => {
            const s = getStarById(starId);
            assert.ok(s, starId);
            return { instanceId: `${palace.id}:${starId}:${i}`, starId, canonicalName: s.displayName, displayName: s.displayName, status: 'known', category: s.category,
                list: s.category === 'chinh_tinh' ? 'major' : 'minor', palaceId: palace.id, brightness: null, brightnessStatus: 'none', brightnessLabel: null, element: null, elementStatus: 'unknown', association: null };
        });
    }
    return out;
}
const T = 'tai_bach';
const D = 'dien_trach';
// [description, host fn, branchId (1 = Ty), layout, expected result, optional reason code that must be present]
// DE-P2-01 exclusion items: (1) Hao/Kiep/Khong set, (2) Van Khuc + sat, (3) Ta/Huu/Loc + sat or Hao, (4) Da La + Khong/Kiep,
// (5) Van Khuc/Ta/Huu/Loc + tu_hoa placeholder, (6) Van Xuong + sat + brightness placeholder, (7) Da/Hoa/Linh + brightness placeholder.
const FIXTURES = {
    'DE-P2-01': [
        ['Liem alone at Dan', T, 3, { [T]: ['liem_trinh'] }, 'MATCH'],
        ['Liem alone at Than', T, 9, { [T]: ['liem_trinh'] }, 'MATCH'],
        ['item 1: Than with Dia Kiep', T, 9, { [T]: ['liem_trinh', 'dia_kiep'] }, 'EXCLUDED'],
        ['item 1: Thien Khong', T, 9, { [T]: ['liem_trinh', 'thien_khong'] }, 'EXCLUDED'],
        ['item 1: Tieu Hao', T, 9, { [T]: ['liem_trinh', 'tieu_hao'] }, 'EXCLUDED'],
        ['item 2: Van Khuc with Kinh Duong', T, 3, { [T]: ['liem_trinh', 'van_khuc', 'kinh_duong'] }, 'EXCLUDED'],
        ['item 3: Loc Ton with Kinh Duong', T, 3, { [T]: ['liem_trinh', 'loc_ton', 'kinh_duong'] }, 'EXCLUDED'],
        ['item 4: Da La with Dia Khong', T, 9, { [T]: ['liem_trinh', 'da_la', 'dia_khong'] }, 'EXCLUDED'],
        ['item 5: Van Khuc alone, tu_hoa unevaluated', T, 3, { [T]: ['liem_trinh', 'van_khuc'] }, 'UNRESOLVED', 'EXCLUSION_UNSUPPORTED_OPERAND'],
        ['item 6: Van Xuong with Kinh Duong, brightness unevaluated', T, 9, { [T]: ['liem_trinh', 'van_xuong', 'kinh_duong'] }, 'UNRESOLVED'],
        ['item 7: Hoa Tinh, brightness unevaluated', T, 3, { [T]: ['liem_trinh', 'hoa_tinh'] }, 'UNRESOLVED'],
        ['Liem with Tham at Ty (branch fails)', T, 6, { [T]: ['liem_trinh', 'tham_lang'] }, 'NO_MATCH'],
        ['Liem in Quan Loc, Tai Bach other stars (palace fails)', T, 3, { [T]: ['tu_vi'], quan_loc: ['liem_trinh'] }, 'NO_MATCH']
    ],
    'DE-P2-02': [
        ['Pha Quan alone at Ty', T, 1, { [T]: ['pha_quan'] }, 'MATCH'],
        ['Pha Quan alone at Ngo', T, 7, { [T]: ['pha_quan'] }, 'MATCH'],
        ['item 1: Ngo with Dia Kiep', T, 7, { [T]: ['pha_quan', 'dia_kiep'] }, 'EXCLUDED'],
        ['item 1: Ty with Dia Khong', T, 1, { [T]: ['pha_quan', 'dia_khong'] }, 'EXCLUDED'],
        ['item 2: Van Khuc with Linh Tinh', T, 1, { [T]: ['pha_quan', 'van_khuc', 'linh_tinh'] }, 'EXCLUDED'],
        ['item 3: Huu Bat with Tieu Hao', T, 7, { [T]: ['pha_quan', 'huu_bat', 'tieu_hao'] }, 'EXCLUDED'],
        ['item 4: Da La with Dia Kiep', T, 1, { [T]: ['pha_quan', 'da_la', 'dia_kiep'] }, 'EXCLUDED'],
        ['item 5: Loc Ton, tu_hoa unevaluated', T, 1, { [T]: ['pha_quan', 'loc_ton'] }, 'UNRESOLVED'],
        ['item 6: Van Xuong with Kinh Duong', T, 7, { [T]: ['pha_quan', 'van_xuong', 'kinh_duong'] }, 'UNRESOLVED'],
        ['item 7: Da La, brightness unevaluated', T, 1, { [T]: ['pha_quan', 'da_la'] }, 'UNRESOLVED'],
        ['Thin (branch fails)', T, 5, { [T]: ['pha_quan'] }, 'NO_MATCH'],
        ['Pha Quan in Quan Loc at Ty (palace fails)', T, 1, { [T]: ['tu_vi'], quan_loc: ['pha_quan'] }, 'NO_MATCH']
    ],
    'DE-P2-03': [
        ['Pha Quan alone at Thin', T, 5, { [T]: ['pha_quan'] }, 'MATCH'],
        ['Pha Quan alone at Tuat', T, 11, { [T]: ['pha_quan'] }, 'MATCH'],
        ['item 1: Thin with Dia Kiep', T, 5, { [T]: ['pha_quan', 'dia_kiep'] }, 'EXCLUDED'],
        ['item 1: Tuat with Dia Khong', T, 11, { [T]: ['pha_quan', 'dia_khong'] }, 'EXCLUDED'],
        ['item 2: Van Khuc with Da La', T, 5, { [T]: ['pha_quan', 'van_khuc', 'da_la'] }, 'EXCLUDED'],
        ['item 3: Ta Phu with Linh Tinh', T, 11, { [T]: ['pha_quan', 'ta_phu', 'linh_tinh'] }, 'EXCLUDED'],
        ['item 4: Da La with Dia Khong', T, 5, { [T]: ['pha_quan', 'da_la', 'dia_khong'] }, 'EXCLUDED'],
        ['item 5: Ta Phu, tu_hoa unevaluated', T, 5, { [T]: ['pha_quan', 'ta_phu'] }, 'UNRESOLVED'],
        ['item 6: Van Xuong with Linh Tinh', T, 11, { [T]: ['pha_quan', 'van_xuong', 'linh_tinh'] }, 'UNRESOLVED'],
        ['item 7: Hoa Tinh, brightness unevaluated', T, 5, { [T]: ['pha_quan', 'hoa_tinh'] }, 'UNRESOLVED'],
        ['Pha Quan with Tu Vi at Suu (branch fails)', T, 2, { [T]: ['pha_quan', 'tu_vi'] }, 'NO_MATCH']
    ],
    'DE-P2-04': [
        ['Pha Quan with Vu Khuc at Hoi', T, 12, { [T]: ['pha_quan', 'vu_khuc'] }, 'MATCH'],
        ['board V3 item: Dia Kiep is a host exclusion', T, 6, { [T]: ['pha_quan', 'vu_khuc', 'dia_kiep'] }, 'EXCLUDED'],
        ['board V3 item: Dia Khong is a host exclusion', T, 12, { [T]: ['pha_quan', 'vu_khuc', 'dia_khong'] }, 'EXCLUDED'],
        ['item 1: Thien Viet excludes', T, 6, { [T]: ['pha_quan', 'vu_khuc', 'thien_viet'] }, 'EXCLUDED'],
        ['item 1: Loc Ton excludes (no intensifier reason on a non-MATCH)', T, 12, { [T]: ['pha_quan', 'vu_khuc', 'loc_ton', 'dia_kiep'] }, 'EXCLUDED'],
        ['item 2: Van Khuc, brightness unevaluated', T, 6, { [T]: ['pha_quan', 'vu_khuc', 'van_khuc'] }, 'UNRESOLVED'],
        ['Pha Quan alone (pair fails)', T, 12, { [T]: ['pha_quan'] }, 'NO_MATCH'],
        ['Vu Khuc with Tham Lang (pair fails)', T, 6, { [T]: ['vu_khuc', 'tham_lang'] }, 'NO_MATCH'],
        ['Pair at Phu The, Tai Bach without it (palace fails)', T, 12, { [T]: ['tu_vi'], phu_the: ['pha_quan', 'vu_khuc'] }, 'NO_MATCH']
    ],
    'DE-P2-05': [
        ['Kinh Duong alone at Mui', T, 8, { [T]: ['kinh_duong'] }, 'MATCH'],
        ['Kinh Duong with Thien Co at Thin', T, 5, { [T]: ['kinh_duong', 'thien_co'] }, 'EXCLUDED'],
        ['item 5: Thien Dong opening (fail-closed exclusion)', T, 5, { [T]: ['kinh_duong', 'thien_dong'] }, 'EXCLUDED'],
        ['Kinh Duong with a minor star only at Thin', T, 5, { [T]: ['kinh_duong', 'thien_khoi'] }, 'MATCH'],
        ['item 1: Tu Vi with Thien Tuong at Thin', T, 5, { [T]: ['kinh_duong', 'tu_vi', 'thien_tuong'] }, 'EXCLUDED'],
        ['item 1: Cu Mon at Thin', T, 5, { [T]: ['kinh_duong', 'cu_mon'] }, 'EXCLUDED'],
        ['item 2: Van Khuc at Mui', T, 8, { [T]: ['kinh_duong', 'van_khuc'] }, 'EXCLUDED'],
        ['item 3: Pha Quan with Dia Kiep at Suu', T, 2, { [T]: ['kinh_duong', 'pha_quan', 'dia_kiep'] }, 'EXCLUDED'],
        ['item 4: Tham Lang alone at Tuat, brightness unevaluated', T, 11, { [T]: ['kinh_duong', 'tham_lang'] }, 'UNRESOLVED'],
        ['Kinh Duong at Ngo (branch fails)', T, 7, { [T]: ['kinh_duong'] }, 'NO_MATCH']
    ],
    'DE-P2-07': [
        ['Thai Duong with Cu Mon at Than', D, 9, { [D]: ['thai_duong', 'cu_mon'] }, 'MATCH'],
        ['item 1: Kinh Duong', D, 9, { [D]: ['thai_duong', 'cu_mon', 'kinh_duong'] }, 'EXCLUDED'],
        ['item 1: Da La (no cohort chart)', D, 9, { [D]: ['thai_duong', 'cu_mon', 'da_la'] }, 'EXCLUDED'],
        ['item 1: Linh Tinh', D, 9, { [D]: ['thai_duong', 'cu_mon', 'linh_tinh'] }, 'EXCLUDED'],
        ['item 2: Ta Phu', D, 9, { [D]: ['thai_duong', 'cu_mon', 'ta_phu'] }, 'EXCLUDED'],
        ['item 3: Van Khuc, brightness unevaluated', D, 9, { [D]: ['thai_duong', 'cu_mon', 'van_khuc'] }, 'UNRESOLVED'],
        ['at Dan (branch fails)', D, 3, { [D]: ['thai_duong', 'cu_mon'] }, 'NO_MATCH'],
        ['pair in Phuc Duc at Than (palace fails)', D, 9, { [D]: ['tu_vi'], phuc_duc: ['thai_duong', 'cu_mon'] }, 'NO_MATCH']
    ]
};

test('committed entries: positive, negative, per-exclusion-item and UNRESOLVED fixtures (enabled only in memory)', async () => {
    const all = withEnabledEntries(DEFAULT_CANDIDATE_PROFILE, COMMITTED.map((e) => e.entryId));
    let count = 0;
    for (const [candidateId, fixtures] of Object.entries(FIXTURES)) {
        const index = COMMITTED.findIndex((e) => e.candidateId === candidateId);
        assert.ok(index >= 0, candidateId);
        for (const result of ['MATCH', 'NO_MATCH']) assert.ok(fixtures.some((f) => f[4] === result), `${candidateId}: ${result} fixture`);
        assert.ok(fixtures.some((f) => f[4] === 'UNRESOLVED'), `${candidateId}: placeholder-driven UNRESOLVED fixture`);
        for (const [description, fn, branchId, layout, expected, reason] of fixtures) {
            const chart = await place(chartAt(fn, branchId), layout);
            const res = run(chart, all);
            assert.equal(res.ok, true);
            const got = res.entries[index];
            assert.equal(got.result, expected, `${candidateId}: ${description}`);
            if (reason) assert.ok(got.reasons.includes(reason), `${candidateId}: ${description}: ${got.reasons}`);
            if (got.result !== 'MATCH') assert.ok(!got.reasons.includes('INTENSIFIER_PRESENT'), `${candidateId}: ${description}: intensifier only on MATCH`);
            if (got.result === 'UNRESOLVED') assert.ok(got.reasons.includes('FAIL_CLOSED') && got.reasons.includes('EXCLUSION_UNRESOLVED'), description);
            // The committed (all disabled) profile never matches.
            assert.equal(evaluateDomainCandidates(chart, { enabled: true }).entries[index].result, 'DISABLED');
            count++;
        }
    }
    assert.equal(count, Object.values(FIXTURES).reduce((n, f) => n + f.length, 0));
    assert.ok(count >= 60);
});

test('generic intensifier support: reason code on MATCH only, never changes the result (synthetic entry)', () => {
    const tree = star('star_present', 'tai_bach', 'tu_vi');
    const withIt = profileOf([entry(1, { intensifier: tree })]);
    const withoutIt = profileOf([entry(1)]);
    for (const chart of [FOUND.match, FOUND.excluded, FOUND.none]) {
        const a = run(chart, withIt).entries[0];
        const b = run(chart, withoutIt).entries[0];
        assert.equal(a.result, b.result);
        assert.deepEqual(a.reasons.filter((r) => r !== 'INTENSIFIER_PRESENT'), b.reasons);
        assert.equal(a.reasons.includes('INTENSIFIER_PRESENT'), a.result === 'MATCH');
    }
    assert.equal(validateCandidateProfile(profileOf([entry(1, { intensifier: { op: 'star_present', target: T, starId: 'no_such_star' } })])).ok, false);
    assert.equal(validateCandidateProfile(profileOf([entry(1, { cohortDelta: { ...DELTA, intensifierHits: 1 } })])).ok, false, 'intensifierHits without an intensifier');
});

test('boardVerdict: strict enum, a reason code only; REJECTED and ABSTAIN entries can never be enabled', () => {
    for (const verdict of ['PROVISIONAL_SUPPORTED', 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', 'CONTESTED']) {
        assert.equal(validateCandidateProfile(profileOf([entry(1, { boardVerdict: verdict })])).ok, true, verdict);
    }
    for (const bad of ['approved', 'supported', '', null, undefined]) assert.equal(validateCandidateProfile(profileOf([entry(1, { boardVerdict: bad })])).ok, false, String(bad));
    for (const verdict of ['REJECTED', 'ABSTAIN_INSUFFICIENT_EVIDENCE']) {
        assert.equal(validateCandidateProfile(profileOf([entry(1, { boardVerdict: verdict, enabled: false })])).ok, true, 'a disabled entry may carry it');
        const enabled = validateCandidateProfile(profileOf([entry(1, { boardVerdict: verdict, enabled: true })]));
        assert.equal(enabled.ok, false, verdict);
        assert.match(enabled.errors.join('|'), /can never be enabled/);
        // Not even through withEnabledEntries: the entry stays disabled and evaluates DISABLED.
        const base = profileOf([entry(1, { boardVerdict: verdict, enabled: false }), entry(2)]);
        const toggled = withEnabledEntries(base, ['B3-DC-v1-001', 'B3-DC-v1-002']);
        assert.deepEqual(toggled.entries.map((e) => e.enabled), [false, true]);
        assert.deepEqual(run(FOUND.match, toggled).entries.map((e) => e.result), ['DISABLED', 'MATCH']);
        assert.equal(run(FOUND.match, profileOf([entry(1, { boardVerdict: verdict, enabled: true })])).ok, false, 'a hand-enabled profile is refused whole');
    }
    // The verdict is a code only: CONTESTED does not change the result.
    assert.deepEqual(run(FOUND.match, profileOf([entry(1, { boardVerdict: 'CONTESTED' })])).entries, run(FOUND.match, profileOf([entry(1)])).entries);
});

test('committed entries: facts failure is UNRESOLVED (never NO_MATCH or MATCH) for every entry', () => {
    const all = withEnabledEntries(DEFAULT_CANDIDATE_PROFILE, COMMITTED.map((e) => e.entryId));
    for (const bad of [{}, null, { ok: false }]) assert.ok(run(bad, all).entries.every((e) => e.result === 'UNRESOLVED'));
});

// ---------------------------------------------------------------- hardening (review findings)
test('assertCommittedProfile: invalid or enabled-by-default profiles throw', () => {
    assert.equal(assertCommittedProfile(PROFILE_FILE).entries.length, PROFILE_FILE.entries.length);
    const enabled = clone(PROFILE_FILE);
    enabled.entries[0].enabled = true;
    assert.throws(() => assertCommittedProfile(enabled), /enabled false/);
    assert.equal(validateCandidateProfile(enabled).ok, true, 'structurally valid; only the committed-file rule rejects it');
    assert.throws(() => assertCommittedProfile({ ...clone(PROFILE_FILE), status: 'approved' }), /invalid committed candidate profile/);
});

test('prototype-pollution keys and over-long strings are rejected', () => {
    const text = JSON.stringify(profileOf([entry(1)]));
    for (const key of ['__proto__', 'constructor', 'prototype']) {
        const top = JSON.parse(text.replace('"researchRef"', `"${key}":{"x":1},"researchRef"`));
        assert.equal(validateCandidateProfile(top).ok, false, `${key} at profile level`);
        const nested = JSON.parse(text.replace('"op":"star_present","target":"tai_bach","starId":"tu_vi"', `"op":"star_present","target":"tai_bach","starId":"tu_vi","${key}":{}`));
        assert.equal(validateCandidateProfile(nested).ok, false, `${key} inside a condition`);
    }
    const long = (n) => 'x'.repeat(n);
    for (const [label, over] of [['rollback', { rollback: long(1025) }], ['sourceProfile', { sourceProfile: long(1025) }], ['sourceEdition.sourceId', { sourceEdition: { sourceId: long(1025), editionId: 'b' } }],
        ['locator role', { locators: [{ ...LOC, role: long(1025) }] }], ['locator entry', { locators: [{ ...LOC, entry: long(1025) }] }], ['huge string', { rollback: long(5000) }]]) {
        assert.equal(validateCandidateProfile(profileOf([entry(1, over)])).ok, false, label);
    }
    assert.equal(validateCandidateProfile(profileOf([entry(1, { rollback: long(1024) })])).ok, true, '1024 characters is the bound');
    assert.equal(validateCandidateProfile(profileOf([], { authority: `PROVISIONAL INTERNAL. Not an approval. Not a publication or release grant. ${long(1100)}` })).ok, false);
    assert.equal(validateCandidateProfile(profileOf([], { researchRef: long(1025) })).ok, false);
});

test('bounds: at most 8 erratum refs, locator lineChars a positive integer, locator file under docs/knowledge', () => {
    const errata = (n) => Array.from({ length: n }, (_, i) => `E-${i + 1}`);
    assert.equal(validateCandidateProfile(profileOf([entry(1, { erratumRefs: errata(8) })])).ok, true);
    assert.equal(validateCandidateProfile(profileOf([entry(1, { erratumRefs: errata(9) })])).ok, false);
    for (const lineChars of [0, -1, 1.5, '3', null]) assert.equal(validateCandidateProfile(profileOf([entry(1, { locators: [{ ...LOC, lineChars }] })])).ok, false, `lineChars ${lineChars}`);
    for (const line of [0, 1.5, '1']) assert.equal(validateCandidateProfile(profileOf([entry(1, { locators: [{ ...LOC, line }] })])).ok, false, `line ${line}`);
    assert.equal(validateCandidateProfile(profileOf([entry(1, { locators: Array.from({ length: 33 }, () => clone(LOC)) })])).ok, false, 'at most 32 locators');
    for (const file of ['../../../../Windows/win.ini', '/etc/passwd', 'docs/knowledge/../../backend/server.js', 'docs/knowledge/./x', 'docs/knowledge//x', 'C:\\Windows\\win.ini',
        'docs\\knowledge\\x', 'docs/other/x.txt', 'backend/server.js', 'docs/knowledge/', '']) {
        assert.equal(validateCandidateProfile(profileOf([entry(1, { locators: [{ ...LOC, file }] })])).ok, false, `file ${file}`);
    }
    assert.equal(validateCandidateProfile(profileOf([entry(1, { locators: [{ ...LOC, file: 'docs/knowledge/research/a-b/c_d.txt', entry: null }] })])).ok, true);
});

test('hostile chart: a Proxy or a throwing getter makes every enabled entry UNRESOLVED, never a throw', () => {
    const all = withEnabledEntries(DEFAULT_CANDIDATE_PROFILE, COMMITTED.map((e) => e.entryId));
    const good = cast([1990, 3, 15, 6, 1]);
    const throwingOk = { get ok() { throw new Error('getter invoked'); } };
    const throwingPalaces = Object.defineProperty({ ...good }, 'palaces', { enumerable: true, get() { throw new Error('getter invoked'); } });
    const throwingProxy = new Proxy(good, { get() { throw new Error('trap'); }, getPrototypeOf() { throw new Error('trap'); } });
    for (const hostile of [throwingOk, throwingPalaces, throwingProxy, new Proxy(good, {})]) {
        let res;
        assert.doesNotThrow(() => { res = run(hostile, all); });
        assert.equal(res.ok, true);
        assert.ok(res.entries.every((e) => e.result === 'UNRESOLVED' && e.reasons.includes('FAIL_CLOSED')));
        assert.ok(res.entries.every((e) => e.reasons.includes('CHART_UNREADABLE')));
    }
    // Disabled entries are not evaluated at all, so a hostile chart is not even read.
    assert.ok(run(throwingProxy, DEFAULT_CANDIDATE_PROFILE).entries.every((e) => e.result === 'DISABLED'));
});

test('report script: a fresh computation equals the committed report (so --check runs in CI)', () => {
    const { report, problems } = computeCandidateReport();
    assert.deepEqual(problems, []);
    const committed = JSON.parse(readFileSync(path.join(ROOT, 'docs', 'engineering', 'semantic-engine', 'domain-candidates-report.json'), 'utf8'));
    assert.deepEqual(report, committed);
    assert.equal(renderReport(report).replace(/\r\n?/g, '\n'), readFileSync(path.join(ROOT, 'docs', 'engineering', 'semantic-engine', 'domain-candidates-report.json'), 'utf8').replace(/\r\n?/g, '\n'));
});

test('formation placeholder is accepted and evaluates UNRESOLVED; decisionCondition is a strict code', () => {
    const formation = { op: 'unresolved', operand: 'formation' };
    const p = profileOf([entry(1, { exclusion: { op: 'or', items: [formation, star('star_present', 'tai_bach', 'kinh_duong')] } })]);
    assert.equal(validateCandidateProfile(p).ok, true);
    assert.equal(resultOf(run(FOUND.match, p)), 'UNRESOLVED');
    assert.equal(resultOf(run(FOUND.excluded, profileOf([entry(1, { exclusion: { op: 'or', items: [formation, star('star_present', 'tai_bach', 'tu_vi')] } })]))), 'EXCLUDED', 'a determinate MATCH wins over the placeholder');
    assert.ok(COMMITTED.every((e) => e.decisionCondition === 'CONDITIONAL_ON_BOARD_RATIFICATION'));
    for (const decisionCondition of ['approved', '', null, 'conditional on per-claim board ratification']) {
        assert.equal(validateCandidateProfile(profileOf([entry(1, { decisionCondition })])).ok, false, String(decisionCondition));
    }
});

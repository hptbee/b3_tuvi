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
    CANDIDATE_GATE, CANDIDATE_STATUS, DEFAULT_CANDIDATE_PROFILE, evaluateDomainCandidates, validateCandidateProfile, withEnabledEntries
} from '../src/knowledge/semantics/candidateProfile.js';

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
const LOC = { file: 'docs/knowledge/example.txt', path: 'section', line: 1, lfLineSha256: 'a'.repeat(64), lineChars: 10, role: 'primary' };
const DELTA = { positives: 0, exclusionHits: 0, unresolved: 0, net: 0, overlapWithEligible: 0, gain: 0 };
function entry(n, over = {}) {
    return {
        entryId: `B3-DC-v1-${String(n).padStart(3, '0')}`, candidateId: 'DE-P2-01', palace: 'tai_bach', locators: [clone(LOC)],
        sourceEdition: 'synthetic-edition', sourceProfile: 'synthetic-profile',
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

test('committed profile: exact keys, empty entries, defaults off, authority wording', () => {
    assert.deepEqual(Object.keys(PROFILE_FILE), ['profileId', 'version', 'status', 'authority', 'researchRef', 'entries']);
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
        ['empty sourceEdition', { sourceEdition: '' }],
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
        assert.equal(createHash('sha256').update(line).digest('hex'), l.lfLineSha256, `${e.entryId}: lfLineSha256`);
    }
});

// ---------------------------------------------------------------- isolation
function reachableFiles(entryFile) {
    const seen = new Set();
    const stack = [entryFile];
    const spec = /(?:\bimport|\bexport)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
    while (stack.length) {
        const file = stack.pop();
        if (seen.has(file)) continue;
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
    for (const entryFile of ['server.js', path.join('src', 'app.js')]) {
        const reached = reachableFiles(path.join(BACKEND, entryFile));
        assert.ok(reached.size > 20, 'the walk sees the real graph');
        for (const f of reached) assert.ok(!MARK.test(f), `${f} is reachable from ${entryFile}`);
    }
    for (const name of ['pipeline.js', 'eligibility.js', 'publicAnalysis.js']) {
        const file = scan(path.join(BACKEND, 'src')).find((f) => path.basename(f) === name);
        assert.ok(file, name);
        for (const f of reachableFiles(file)) assert.ok(!MARK.test(f), `${f} is reachable from ${name}`);
    }
    const allowed = new Set([path.join(BACKEND, 'src', 'knowledge', 'semantics', 'candidateProfile.js'), path.join(BACKEND, 'scripts', 'domainCandidateReport.mjs'),
        // The test runner registers test files by name; it is not runtime code.
        path.join(BACKEND, 'scripts', 'runTests.mjs')]);
    for (const f of [...scan(path.join(BACKEND, 'src')), ...scan(path.join(BACKEND, 'scripts')), path.join(BACKEND, 'server.js')].filter((x) => /\.(m?js)$/.test(x))) {
        if (allowed.has(f)) continue;
        assert.ok(!MARK.test(readFileSync(f, 'utf8')), `${f} refers to the candidate profile`);
    }
    const own = readFileSync(path.join(BACKEND, 'src', 'knowledge', 'semantics', 'candidateProfile.js'), 'utf8');
    const specs = [...own.matchAll(/^import [^;]*?from '([^']+)'/gm)].map((m) => m[1]).sort();
    assert.deepEqual(specs, ['../../engine/palaceCatalog.js', '../../engine/starCatalog.js', '../conditional/contract.js', './condition.js',
        './profiles/b3-domain-candidates.v1.json', 'node:util']);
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

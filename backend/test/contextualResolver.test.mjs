// Contextual star resolver and profile b3-contextual-stars/v1 (internal, not wired). Spec:
// docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md. Contextual entries here are SYNTHETIC; the committed
// profile holds no entry until the pilot specs land. Every result is engineering evidence and every candidate is WITHHELD.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { DEFAULT_CANDIDATE_PROFILE, evaluateDomainCandidates, validateCandidateProfile, withEnabledEntries } from '../src/knowledge/semantics/candidateProfile.js';
import {
    CONTEXTUAL_STATUS, DEFAULT_CONTEXTUAL_PROFILE, assertCommittedContextualProfile, validateContextualProfile, withEnabledContextualEntries
} from '../src/knowledge/semantics/contextualProfile.js';
import { CONTEXTUAL_GATE, CONTEXTUAL_SOURCES, resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';
import { castChart } from '../scripts/semanticDiagnosticsReport.mjs';
import { computeContextualReport, render as renderReport } from '../scripts/contextualReport.mjs';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const ROOT = path.resolve(BACKEND, '..');
const PROFILE_FILE = JSON.parse(readFileSync(path.join(BACKEND, 'src', 'knowledge', 'semantics', 'profiles', 'b3-contextual-stars.v1.json'), 'utf8'));
const clone = (v) => JSON.parse(JSON.stringify(v));
const isDeepFrozen = (v) => !v || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(isDeepFrozen));

const CHART = castChart({ year: 1990, month: 3, day: 15, hour: 6, gender: 1 }); // natal stem Canh
const palaceOf = (chart, starId) => chart.palaces.find((p) => p.stars.some((s) => s.starId === starId))?.functionId ?? null;
const TV = palaceOf(CHART, 'tu_vi');
const TA = palaceOf(CHART, 'thai_am');

const LOC = { file: 'docs/knowledge/example.txt', entry: 'section', line: 1, lfLineSha256: 'a'.repeat(64), lineChars: 10, role: 'primary' };
const NOT = { status: 'NOT_STATED' };
const quals = (over = {}) => ({ brightness: NOT, tu_hoa: NOT, birth_stem: NOT, coHost: NOT, malefic: NOT, ...over });
const present = (target, starId) => ({ op: 'star_present', target, starId });
function entry(star, palace, nn, over = {}) {
    return {
        entryId: `CSI-v1-${star}-${palace}-${String(nn).padStart(2, '0')}`, starId: star, palaceRole: palace, scope: 'SYNTHETIC_SCOPE', valence: 'FAVOURABLE',
        locators: [clone(LOC)], sourceEdition: { sourceId: 'synthetic-source', editionId: 'synthetic-edition' }, sourceProfile: 'synthetic-profile', schoolProfile: 'vn-tam-hop-default',
        confidence: 'MEDIUM', boardVerdict: 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', sensitivity: { level: 'LOW', codes: ['SYNTHETIC_ONLY'] },
        condition: present(palace, star), exclusion: null, qualifiers: quals(), mutualExclusionGroup: null, precedence: null, disputes: [], editorialRef: null,
        unresolvedBehaviour: 'FAIL_CLOSED', rollback: 'Set enabled to false or delete the entry; nothing else depends on it.', enabled: true, ...over
    };
}
const profileOf = (entries, over = {}) => ({ ...clone(PROFILE_FILE), entries, ...over });
const resolve = (chart, entries, opts = {}) => resolveContextualInterpretation(chart, { enabled: true, profiles: { contextual: profileOf(entries) }, ...opts });
const contextOf = (res, palace, starId) => res.contexts.find((c) => c.palace === palace && c.starId === starId);
const candidateOf = (res, id) => res.contexts.flatMap((c) => c.candidates).find((c) => c.id === id);

// ---------------------------------------------------------------- profile

test('committed profile: valid, provisional, no entry yet, every entry disabled by rule', () => {
    assert.equal(DEFAULT_CONTEXTUAL_PROFILE.status, CONTEXTUAL_STATUS);
    assert.deepEqual(DEFAULT_CONTEXTUAL_PROFILE.entries, []);
    assert.ok(isDeepFrozen(DEFAULT_CONTEXTUAL_PROFILE));
    assert.throws(() => assertCommittedContextualProfile(profileOf([entry('tu_vi', 'menh', 1)])), /enabled false/);
    assert.equal(assertCommittedContextualProfile(profileOf([entry('tu_vi', 'menh', 1, { enabled: false })])).entries.length, 1);
    assert.throws(() => assertCommittedContextualProfile({ ...clone(PROFILE_FILE), status: 'APPROVED' }), /invalid committed contextual profile/);
});

test('profile validation: strict ids, keys, anchors, qualifiers and fields; whole-profile fail closed', () => {
    assert.equal(validateContextualProfile(profileOf([entry('tu_vi', 'menh', 1)])).ok, true);
    const bad = {
        'id format': entry('tu_vi', 'menh', 1, { entryId: 'CSI-v1-tu_vi-menh-1' }),
        'id names another star': entry('tu_vi', 'menh', 1, { entryId: 'CSI-v1-thien_phu-menh-01' }),
        'unknown star': entry('no_such', 'menh', 1, { condition: present('menh', 'tu_vi') }),
        'marker star': entry('tuan', 'menh', 1),
        'Than overlay palace': entry('tu_vi', 'than', 1, { condition: present('menh', 'tu_vi') }),
        'scope': entry('tu_vi', 'menh', 1, { scope: 'lower' }),
        'valence': entry('tu_vi', 'menh', 1, { valence: 'GOOD' }),
        'no anchor': entry('tu_vi', 'menh', 1, { condition: present('menh', 'thien_phu') }),
        'negated anchor only': entry('tu_vi', 'menh', 1, { condition: { op: 'not', item: present('menh', 'tu_vi') } }),
        'unknown leaf': entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'marker' }] } }),
        'malformed tu_hoa leaf': entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'tu_hoa', target: 'menh', star: 'tu_vi', hoa: 'loc' }] }, qualifiers: quals({ tu_hoa: { status: 'ENCODED', evidence: [0] } }) }),
        'tu_hoa leaf without ENCODED': entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'tu_hoa', target: 'menh', star: 'tu_vi', hoa: 'hoa_khoa' }] } }),
        'ENCODED tu_hoa without leaf': entry('tu_vi', 'menh', 1, { qualifiers: quals({ tu_hoa: { status: 'ENCODED', evidence: [0] } }) }),
        'ENCODED brightness': entry('tu_vi', 'menh', 1, { qualifiers: quals({ brightness: { status: 'ENCODED', evidence: [0] } }) }),
        'brightness leaf not BLOCKED': entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['M'] }] } }),
        'birth_stem leaf not ENCODED': entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'birth_stem', stems: ['Giáp'] }] } }),
        'ENCODED malefic without exclusion': entry('tu_vi', 'menh', 1, { qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) }),
        'ENCODED coHost without a co-host leaf': entry('tu_vi', 'menh', 1, { qualifiers: quals({ coHost: { status: 'ENCODED', evidence: [0] } }) }),
        'evidence out of range': entry('tu_vi', 'menh', 1, { qualifiers: quals({ malefic: { status: 'DISPUTED', evidence: [1] } }) }),
        'stated without evidence': entry('tu_vi', 'menh', 1, { qualifiers: quals({ malefic: { status: 'DISPUTED' } }) }),
        'qualifier status': entry('tu_vi', 'menh', 1, { qualifiers: quals({ malefic: { status: 'YES' } }) }),
        'missing qualifier': entry('tu_vi', 'menh', 1, { qualifiers: { brightness: NOT, tu_hoa: NOT, birth_stem: NOT, coHost: NOT } }),
        'group': entry('tu_vi', 'menh', 1, { mutualExclusionGroup: 'group-a' }),
        'precedence 0': entry('tu_vi', 'menh', 1, { precedence: 0 }),
        'precedence float': entry('tu_vi', 'menh', 1, { precedence: 1.5 }),
        'dispute against unknown': entry('tu_vi', 'menh', 1, { disputes: [{ code: 'SOURCE_CONFLICT', against: 'CSI-v1-tu_vi-menh-09', evidence: [0] }] }),
        'dispute against itself': entry('tu_vi', 'menh', 1, { disputes: [{ code: 'SOURCE_CONFLICT', against: 'CSI-v1-tu_vi-menh-01', evidence: [0] }] }),
        'dispute code': entry('tu_vi', 'menh', 1, { disputes: [{ code: 'WRONG', against: null, evidence: [0] }] }),
        'editorialRef': entry('tu_vi', 'menh', 1, { editorialRef: '' }),
        'unresolvedBehaviour': entry('tu_vi', 'menh', 1, { unresolvedBehaviour: 'BEST_EFFORT' }),
        'REJECTED enabled': entry('tu_vi', 'menh', 1, { boardVerdict: 'REJECTED' }),
        'extra key': { ...entry('tu_vi', 'menh', 1), intensifier: null },
        'locator path': entry('tu_vi', 'menh', 1, { locators: [{ ...LOC, file: '../x' }] }),
        'schoolProfile': entry('tu_vi', 'menh', 1, { schoolProfile: 'VN Default' })
    };
    for (const [label, e] of Object.entries(bad)) assert.equal(validateContextualProfile(profileOf([e])).ok, false, label);
    // Valid variants of the same fields.
    const ok = [
        entry('tu_vi', 'menh', 1, { mutualExclusionGroup: 'MX-tu-vi-menh', precedence: 1 }),
        entry('tu_vi', 'menh', 1, { disputes: [{ code: 'SCHOOL_VARIANT', against: 'interp-quanshu-huynh-de-tu-vi-host', evidence: [0] }, { code: 'READING_DISPUTE', against: 'DE-P2-01', evidence: [0] }] }),
        entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'birth_stem', stems: ['Giáp', 'Ất'] }] }, qualifiers: quals({ birth_stem: { status: 'ENCODED', evidence: [0] } }) }),
        entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'unresolved', operand: 'tu_hoa' }] }, qualifiers: quals({ tu_hoa: { status: 'BLOCKED', evidence: [0] } }) }),
        entry('tu_vi', 'menh', 1, { condition: { op: 'host_stars', target: 'menh', stars: ['tu_vi', 'thien_phu'], mode: 'exact' }, qualifiers: quals({ coHost: { status: 'ENCODED', evidence: [0] } }) }),
        entry('tu_vi', 'menh', 1, { exclusion: present('menh', 'kinh_duong'), qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) })
    ];
    for (const e of ok) assert.equal(validateContextualProfile(profileOf([e])).ok, true, JSON.stringify(e.qualifiers));
    // Cross-entry: duplicates, retired ids, disputes between entries.
    assert.equal(validateContextualProfile(profileOf([entry('tu_vi', 'menh', 1), entry('tu_vi', 'menh', 1)])).ok, false);
    assert.equal(validateContextualProfile(profileOf([entry('tu_vi', 'menh', 1)], { retiredEntryIds: ['CSI-v1-tu_vi-menh-01'] })).ok, false);
    assert.equal(validateContextualProfile(profileOf([entry('tu_vi', 'menh', 1, { disputes: [{ code: 'SOURCE_CONFLICT', against: 'CSI-v1-tu_vi-menh-02', evidence: [0] }] }), entry('tu_vi', 'menh', 2)])).ok, true);
    for (const top of [{ status: 'PROVISIONAL_INTERNAL_CANDIDATE' }, { schoolTablesRef: 'x' }, { profileId: 'x' }, { authority: 'approved' }]) {
        assert.equal(validateContextualProfile(profileOf([], top)).ok, false, JSON.stringify(top));
    }
    assert.equal(validateContextualProfile(new Proxy(profileOf([]), {})).ok, false);
    const getter = profileOf([]);
    Object.defineProperty(getter, 'entries', { enumerable: true, get() { throw new Error('getter invoked'); } });
    assert.equal(validateContextualProfile(getter).ok, false);
});

test('generalisation: the domain grammar is unchanged (no contextual leaf is accepted there)', () => {
    const domain = clone(DEFAULT_CANDIDATE_PROFILE);
    domain.entries[0].condition = { op: 'and', items: [domain.entries[0].condition, { op: 'birth_stem', stems: ['Giáp'] }] };
    assert.equal(validateCandidateProfile(domain).ok, false);
    assert.equal(validateCandidateProfile(clone(DEFAULT_CANDIDATE_PROFILE)).ok, true);
});

// ---------------------------------------------------------------- gate

test('gate: off unless enabled is an own enumerable data property exactly true; nothing is read', () => {
    const chart = new Proxy(CHART, { get() { throw new Error('chart read'); } });
    const inherited = Object.create({ enabled: true });
    const nonEnumerable = Object.defineProperty({}, 'enabled', { value: true, enumerable: false });
    const getter = { get enabled() { throw new Error('getter invoked'); } };
    for (const options of [undefined, {}, { enabled: 'true' }, { enabled: 1 }, { enabled: false }, inherited, nonEnumerable, getter, new Proxy({ enabled: true }, {}), null, 7]) {
        let res;
        assert.doesNotThrow(() => { res = resolveContextualInterpretation(chart, options); });
        assert.deepEqual(res, { enabled: false, gate: CONTEXTUAL_GATE });
        assert.ok(Object.isFrozen(res));
    }
    const on = resolveContextualInterpretation(CHART, { enabled: true });
    assert.equal(on.enabled, true);
    assert.equal(on.ok, true);
    assert.equal(on.eligibility.status, 'WITHHELD');
});

// ---------------------------------------------------------------- determinism and immutability

test('determinism: the same chart and profile give byte-identical, deep-frozen output; inputs are never mutated', () => {
    const entries = [entry('tu_vi', TV, 1), entry('thai_am', TA, 1, { valence: 'UNFAVOURABLE', scope: 'OTHER_SCOPE' })];
    const chartBefore = JSON.stringify(CHART);
    const profile = profileOf(entries);
    const profileBefore = JSON.stringify(profile);
    const a = resolveContextualInterpretation(CHART, { enabled: true, asIfEnabled: true, profiles: { contextual: profile } });
    const b = resolveContextualInterpretation(clone(CHART), { enabled: true, asIfEnabled: true, profiles: { contextual: clone(profile) } });
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    assert.ok(isDeepFrozen(a));
    assert.equal(JSON.stringify(CHART), chartBefore);
    assert.equal(JSON.stringify(profile), profileBefore);
    // Contexts are ordered by palace order then star id; candidates by source then id.
    const keys = a.contexts.map((c) => `${c.palace}|${c.starId}`);
    assert.deepEqual(new Set(keys).size, keys.length);
    for (const c of a.contexts) {
        const order = c.candidates.map((x) => ['CONTEXTUAL', 'CLAIM', 'DOMAIN_CANDIDATE'].indexOf(x.source));
        assert.deepEqual(order, [...order].sort((x, y) => x - y));
    }
});

// ---------------------------------------------------------------- sources

test('claims and domain candidates are included; claim gates equal the unchanged pipeline, domain results equal the domain evaluator', () => {
    for (const input of [{ year: 1990, month: 3, day: 15, hour: 6, gender: 1 }, { year: 1986, month: 7, day: 15, hour: 12, gender: -1 }, { year: 1993, month: 1, day: 15, hour: 0, gender: 1 }]) {
        const chart = castChart(input);
        const res = resolveContextualInterpretation(chart, { enabled: true, asIfEnabled: true });
        assert.equal(res.ok, true);
        assert.equal(res.summary.candidates, 20);
        const statements = interpretChart(chart).statements.filter((s) => !s.thanOverlay);
        for (const claim of CONTEXTUAL_SOURCES.claims) {
            const gate = statements.find((s) => s.functionId === claim.palace).claimApplicability.find((g) => g.claimId === claim.claimId);
            const got = candidateOf(res, claim.claimId);
            assert.equal(got.source, 'CLAIM');
            assert.equal(got.result === 'MATCH', gate.eligible, claim.claimId);
            assert.equal(got.eligibility.status, 'WITHHELD');
            for (const starId of claim.anchors) assert.ok(contextOf(res, claim.palace, starId).candidates.some((c) => c.id === claim.claimId));
        }
        const domain = evaluateDomainCandidates(chart, { enabled: true, profile: withEnabledEntries(DEFAULT_CANDIDATE_PROFILE, DEFAULT_CANDIDATE_PROFILE.entries.map((e) => e.entryId)) });
        for (const d of domain.entries) {
            const got = candidateOf(res, d.entryId);
            assert.equal(got.source, 'DOMAIN_CANDIDATE');
            assert.equal(got.result, d.result, d.entryId);
            assert.deepEqual(got.reasons, d.reasons, d.entryId);
            assert.ok(got.evidence.internalIds.includes(d.candidateId));
            assert.equal(got.committedEnabled, false);
            assert.ok(got.eligibility.reasons.includes('ENTRY_DISABLED_IN_PROFILE'));
        }
    }
    // Without asIfEnabled the committed (disabled) domain entries are DISABLED and not evaluated.
    const res = resolveContextualInterpretation(CHART, { enabled: true });
    for (const e of DEFAULT_CANDIDATE_PROFILE.entries) assert.equal(candidateOf(res, e.entryId).result, 'DISABLED');
    assert.ok(res.contexts.some((c) => c.disabled.length > 0));
    // Claim placement: every claim names at least one anchor star in its palace.
    assert.equal(CONTEXTUAL_SOURCES.claims.length, 14);
    assert.deepEqual(CONTEXTUAL_SOURCES.claims.find((c) => c.claimId === 'interp-tu-phu-dong-cung-giap-menh').anchors, ['thien_phu', 'tu_vi']);
    assert.deepEqual(CONTEXTUAL_SOURCES.claims.find((c) => c.claimId === 'interp-quanshu-tai-bach-tu-vi-four-adverse-host').anchors, ['tu_vi']);
});

// ---------------------------------------------------------------- UNRESOLVED

test('UNRESOLVED is never MATCH: brightness, a Tu Hoa school variant and placeholders stay unresolved, with their requirement', () => {
    const blocked = { brightness: { status: 'BLOCKED', evidence: [0] } };
    const entries = [
        entry('tu_vi', TV, 1, { condition: { op: 'and', items: [present(TV, 'tu_vi'), { op: 'brightness', target: TV, star: 'tu_vi', grades: ['M', 'V', 'Đ', 'B', 'H'] }] }, qualifiers: quals(blocked) }),
        entry('thai_am', TA, 1, { condition: { op: 'and', items: [present(TA, 'thai_am'), { op: 'tu_hoa', target: TA, star: 'thai_am', hoa: 'hoa_khoa' }] }, qualifiers: quals({ tu_hoa: { status: 'ENCODED', evidence: [0] } }) }),
        entry('tu_vi', TV, 2, { condition: { op: 'and', items: [present(TV, 'tu_vi'), { op: 'unresolved', operand: 'tu_hoa' }] }, qualifiers: quals({ tu_hoa: { status: 'BLOCKED', evidence: [0] } }) }),
        entry('tu_vi', TV, 3, { exclusion: { op: 'brightness', target: TV, star: 'tu_vi', grades: ['H'] }, qualifiers: quals(blocked) }),
        // Agreed Tu Hoa cell (Canh Loc = Thai Duong) is determinate.
        entry('thai_duong', palaceOf(CHART, 'thai_duong'), 1, { condition: { op: 'and', items: [present(palaceOf(CHART, 'thai_duong'), 'thai_duong'), { op: 'tu_hoa', target: palaceOf(CHART, 'thai_duong'), star: 'thai_duong', hoa: 'hoa_loc' }] }, qualifiers: quals({ tu_hoa: { status: 'ENCODED', evidence: [0] } }) })
    ];
    const res = resolve(CHART, entries);
    assert.equal(res.ok, true, res.errors.join('; '));
    const want = {
        [entries[0].entryId]: ['condition', 'BRIGHTNESS_UNAPPROVED'], [entries[1].entryId]: ['condition', 'TU_HOA_SCHOOL_VARIANT'],
        [entries[2].entryId]: ['condition', 'TU_HOA_PLACEHOLDER'], [entries[3].entryId]: ['exclusion', 'BRIGHTNESS_UNAPPROVED']
    };
    for (const [id, [part, code]] of Object.entries(want)) {
        const c = candidateOf(res, id);
        assert.equal(c.result, 'UNRESOLVED', id);
        assert.ok(c.reasons.includes('FAIL_CLOSED'));
        assert.deepEqual(c.unresolvedRequirements.map((r) => [r.part, r.code]), [[part, code]], id);
        const ctx = res.contexts.find((x) => x.candidates.some((y) => y.id === id));
        assert.ok(ctx.unresolved.includes(id) && !ctx.matched.includes(id));
        assert.ok(ctx.unresolvedRequirements.some((r) => r.candidateId === id && r.code === code));
        assert.equal(c.eligibility.status, 'WITHHELD');
        assert.ok(c.eligibility.reasons.includes('UNRESOLVED_FAIL_CLOSED'));
    }
    const variant = candidateOf(res, entries[1].entryId).trace.condition.details.find((d) => d.op === 'tu_hoa');
    assert.equal(variant.code, 'TU_HOA_SCHOOL_VARIANT');
    assert.equal(variant.outcomes.MING_W1_AI, 'NO_MATCH');
    assert.equal(variant.outcomes.RUNTIME_ENGINE, 'MATCH');
    assert.equal(candidateOf(res, entries[4].entryId).result, 'MATCH');
    // The per-leaf trace carries op, path and status for every evaluated node.
    const trace = candidateOf(res, entries[0].entryId).trace.condition.leaves;
    assert.deepEqual(trace.map((l) => [l.path, l.op, l.status]), [['$', 'and', 'UNRESOLVED'], ['$.items[0]', 'star_present', 'MATCH'], ['$.items[1]', 'brightness', 'UNRESOLVED']]);
});

test('exclusions that fired are listed; EXCLUDED counts as noMatch and excluded', () => {
    const kd = palaceOf(CHART, 'kinh_duong');
    const star = CHART.palaces.find((p) => p.functionId === kd).stars.find((s) => s.category === 'chinh_tinh')?.starId ?? 'kinh_duong';
    const e = entry(star, kd, 1, { exclusion: { op: 'or', items: [present(kd, 'thien_khoi'), present(kd, 'kinh_duong')] }, qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) });
    const res = resolve(CHART, [e]);
    const c = candidateOf(res, e.entryId);
    assert.equal(c.result, 'EXCLUDED');
    assert.ok(c.exclusionsFired.includes('$.items[1]'));
    const ctx = contextOf(res, kd, star);
    assert.ok(ctx.excluded.includes(e.entryId) && ctx.noMatch.includes(e.entryId) && !ctx.matched.includes(e.entryId));
});

test('missing fields: no natal stem, unreadable or empty charts fail closed for every candidate', () => {
    const stemmed = entry('tu_vi', TV, 1, { condition: { op: 'and', items: [present(TV, 'tu_vi'), { op: 'birth_stem', stems: ['Canh'] }] }, qualifiers: quals({ birth_stem: { status: 'ENCODED', evidence: [0] } }) });
    assert.equal(candidateOf(resolve(CHART, [stemmed]), stemmed.entryId).result, 'MATCH', 'the cast chart stem is Canh');
    const noLunar = clone(CHART);
    delete noLunar.lunar;
    const r1 = resolve(noLunar, [stemmed]);
    assert.equal(r1.chart.birthStemStatus, 'MISSING');
    assert.deepEqual(candidateOf(r1, stemmed.entryId).unresolvedRequirements.map((r) => r.code), ['BIRTH_STEM_MISSING']);
    const wrongName = clone(CHART);
    wrongName.lunar.canName = 'Giáp';
    assert.equal(candidateOf(resolve(wrongName, [stemmed]), stemmed.entryId).result, 'UNRESOLVED');
    const getter = Object.defineProperty(clone(CHART), 'palaces', { enumerable: true, get() { throw new Error('getter invoked'); } });
    for (const bad of [null, {}, { ok: false }, new Proxy(clone(CHART), {}), getter, 'chart']) {
        let res;
        assert.doesNotThrow(() => { res = resolve(bad, [stemmed], { asIfEnabled: true }); });
        assert.equal(res.ok, true);
        const all = res.contexts.flatMap((c) => c.candidates);
        assert.equal(new Set(all.map((c) => c.id)).size, 21);
        assert.ok(all.every((c) => c.result === 'UNRESOLVED'), JSON.stringify(all.filter((c) => c.result !== 'UNRESOLVED').map((c) => [c.id, c.result])));
        assert.ok(res.contexts.every((c) => c.matched.length === 0 && c.starPresent === 'UNRESOLVED'));
    }
});

// ---------------------------------------------------------------- conflicts, precedence, duplicates

test('conflicts: mutual exclusion and opposite valence; explicit precedence only, otherwise REPORT_BOTH_WITH_CONFLICT', () => {
    const base = (nn, over) => entry('tu_vi', TV, nn, { scope: `SCOPE_${nn}`, ...over });
    const run = (entries) => contextOf(resolve(CHART, entries), TV, 'tu_vi');
    let ctx = run([base(1, { mutualExclusionGroup: 'MX-a', precedence: 2 }), base(2, { mutualExclusionGroup: 'MX-a', precedence: 1 })]);
    assert.deepEqual(ctx.conflicts.map((c) => [c.kind, c.resolution.mode, c.resolution.winner]), [['MUTUAL_EXCLUSION', 'EXPLICIT_PRECEDENCE', 'CSI-v1-tu_vi-' + TV + '-02']]);
    assert.ok(ctx.candidates.every((c) => c.eligibility.status === 'WITHHELD'), 'precedence never releases');
    ctx = run([base(1, { mutualExclusionGroup: 'MX-a', precedence: 1 }), base(2, { mutualExclusionGroup: 'MX-a', precedence: 1 })]);
    assert.equal(ctx.conflicts[0].resolution.mode, 'REPORT_BOTH_WITH_CONFLICT', 'tied precedence');
    ctx = run([base(1, { mutualExclusionGroup: 'MX-a', precedence: 1 }), base(2, { mutualExclusionGroup: 'MX-a' })]);
    assert.equal(ctx.conflicts[0].resolution.mode, 'REPORT_BOTH_WITH_CONFLICT', 'precedence not explicit on both');
    ctx = run([base(1, { mutualExclusionGroup: 'MX-a' }), base(2, { mutualExclusionGroup: 'MX-b' })]);
    assert.deepEqual(ctx.conflicts, [], 'different groups, same valence');
    ctx = run([base(1), base(2, { valence: 'UNFAVOURABLE' })]);
    assert.deepEqual(ctx.conflicts.map((c) => [c.kind, c.explained, c.resolution.mode]), [['OPPOSITE_VALENCE', false, 'REPORT_BOTH_WITH_CONFLICT']]);
    ctx = run([base(1, { disputes: [{ code: 'SOURCE_CONFLICT', against: `CSI-v1-tu_vi-${TV}-02`, evidence: [0] }] }), base(2, { valence: 'UNFAVOURABLE' })]);
    assert.equal(ctx.conflicts[0].explained, true);
    ctx = run([base(1), base(2, { valence: 'MIXED' }), base(3, { valence: 'NEUTRAL' })]);
    assert.deepEqual(ctx.conflicts, []);
    // A non-matching opposite entry is no conflict.
    ctx = run([base(1), base(2, { valence: 'UNFAVOURABLE', condition: { op: 'and', items: [present(TV, 'tu_vi'), present(TV, 'that_sat')] } })]);
    assert.deepEqual(ctx.conflicts, []);
});

test('duplicates: two matching candidates with the same scope', () => {
    const run = (entries) => contextOf(resolve(CHART, entries), TV, 'tu_vi');
    assert.deepEqual(run([entry('tu_vi', TV, 1), entry('tu_vi', TV, 2)]).duplicates, [{ scope: 'SYNTHETIC_SCOPE', candidateIds: [`CSI-v1-tu_vi-${TV}-01`, `CSI-v1-tu_vi-${TV}-02`] }]);
    assert.deepEqual(run([entry('tu_vi', TV, 1), entry('tu_vi', TV, 2, { scope: 'OTHER' })]).duplicates, []);
    assert.deepEqual(run([entry('tu_vi', TV, 1), entry('tu_vi', TV, 2, { enabled: false })]).duplicates, [], 'a disabled entry is not evaluated');
});

// ---------------------------------------------------------------- preview

test('preview: off by default; on only with an own data property true, for MATCH entries whose editorial text is supplied', () => {
    const entries = [entry('tu_vi', TV, 1, { editorialRef: 'ED-1' }), entry('tu_vi', TV, 2, { editorialRef: 'ED-2', condition: { op: 'and', items: [present(TV, 'tu_vi'), present(TV, 'that_sat')] } }),
        entry('tu_vi', TV, 3), entry('tu_vi', TV, 4, { editorialRef: 'ED-missing' })];
    const editorial = { 'ED-1': 'Văn bản biên tập thử nghiệm.', 'ED-2': 'Không khớp.' };
    const off = resolve(CHART, entries, { editorial });
    assert.ok(off.contexts.flatMap((c) => c.candidates).every((c) => !Object.hasOwn(c, 'preview')));
    assert.ok(!JSON.stringify(off).includes('Văn bản'));
    for (const preview of ['true', 1]) assert.ok(!JSON.stringify(resolve(CHART, entries, { editorial, preview })).includes('Văn bản'));
    const getter = { enabled: true, profiles: { contextual: profileOf(entries) }, editorial };
    Object.defineProperty(getter, 'preview', { enumerable: true, get() { throw new Error('getter invoked'); } });
    assert.ok(!JSON.stringify(resolveContextualInterpretation(CHART, getter)).includes('Văn bản'));
    const on = resolve(CHART, entries, { editorial, preview: true });
    const p = (n) => candidateOf(on, `CSI-v1-tu_vi-${TV}-0${n}`).preview;
    assert.deepEqual(p(1), { editorialRef: 'ED-1', status: 'INTERNAL_PREVIEW_NOT_RELEASED', text: editorial['ED-1'] });
    assert.deepEqual(p(2), { editorialRef: 'ED-2', status: 'NOT_MATCHED', text: null });
    assert.deepEqual(p(3), { editorialRef: null, status: 'NO_EDITORIAL_REF', text: null });
    assert.deepEqual(p(4), { editorialRef: 'ED-missing', status: 'EDITORIAL_UNAVAILABLE', text: null });
    assert.ok(candidateOf(on, `CSI-v1-tu_vi-${TV}-01`).eligibility.status === 'WITHHELD');
    // Claims and domain candidates never carry a preview.
    assert.ok(on.contexts.flatMap((c) => c.candidates).filter((c) => c.source !== 'CONTEXTUAL').every((c) => !Object.hasOwn(c, 'preview')));
    assert.equal(resolve(CHART, entries, { editorial: { 'ED-1': 7 }, preview: true }).ok, false);
});

test('options: invalid profiles or editorial fail closed (ok false, no contexts)', () => {
    for (const profiles of [{ contextual: profileOf([entry('tu_vi', 'menh', 1, { valence: 'GOOD' })]) }, { domain: { ...clone(DEFAULT_CANDIDATE_PROFILE), status: 'APPROVED' } }, { other: {} }, 'x', null]) {
        const res = resolveContextualInterpretation(CHART, { enabled: true, profiles });
        assert.equal(res.ok, false, JSON.stringify(profiles)?.slice(0, 60));
        assert.deepEqual(res.contexts, []);
    }
    const getter = { enabled: true };
    Object.defineProperty(getter, 'profiles', { enumerable: true, get() { throw new Error('getter invoked'); } });
    assert.equal(resolveContextualInterpretation(CHART, getter).ok, false);
    // asIfEnabled never enables a REJECTED entry.
    const rejected = entry('tu_vi', TV, 1, { boardVerdict: 'REJECTED', enabled: false });
    assert.equal(candidateOf(resolve(CHART, [rejected], { asIfEnabled: true }), rejected.entryId).result, 'DISABLED');
    assert.deepEqual(withEnabledContextualEntries(profileOf([rejected]), [rejected.entryId]).entries.map((e) => e.enabled), [false]);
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
const SEM = path.join(BACKEND, 'src', 'knowledge', 'semantics');
const OWN = ['contextualLeaves.js', 'contextualProfile.js', 'contextualResolver.js', 'contextualQuality.js'].map((f) => path.join(SEM, f));

test('isolation: unreachable from server, app, pipeline, eligibility, publicAnalysis and routes; no other module refers to it; no route; no LLM', () => {
    const MARK = /contextual(?:Leaves|Profile|Resolver|Quality)|b3-contextual-stars|tu-hoa-school-tables|internal-contextual-resolver|resolveContextualInterpretation/;
    const routes = scan(path.join(BACKEND, 'src', 'routes')).filter((f) => /\.(m?js)$/.test(f));
    const entries = [path.join(BACKEND, 'server.js'), path.join(BACKEND, 'src', 'app.js'), ...['pipeline.js', 'eligibility.js', 'publicAnalysis.js'].map((n) => scan(path.join(BACKEND, 'src')).find((f) => path.basename(f) === n)), ...routes];
    assert.ok(routes.length > 0);
    for (const entryFile of entries) {
        assert.ok(entryFile, 'entry exists');
        const reached = reachableFiles(entryFile);
        for (const f of reached) assert.ok(!MARK.test(f), `${f} is reachable from ${entryFile}`);
    }
    assert.ok(reachableFiles(path.join(BACKEND, 'server.js')).size > 20, 'the walk sees the real graph');
    const allowed = new Set([...OWN, path.join(BACKEND, 'scripts', 'contextualReport.mjs'), path.join(BACKEND, 'scripts', 'runTests.mjs')]);
    for (const f of [...scan(path.join(BACKEND, 'src')), ...scan(path.join(BACKEND, 'scripts')), path.join(BACKEND, 'server.js')].filter((x) => /\.(m?js)$/.test(x))) {
        if (allowed.has(f)) continue;
        assert.ok(!MARK.test(readFileSync(f, 'utf8')), `${f} refers to the contextual resolver`);
    }
    // Pinned imports: catalogs, the unchanged pipeline (read only), the semantic engine and the shared core. No network, no model.
    const specs = (f) => [...readFileSync(f, 'utf8').matchAll(/^import [^;]*?from '([^']+)'/gm)].map((m) => m[1]).sort();
    assert.deepEqual(specs(OWN[0]), ['../../data/tuHoaMap.json', '../../engine/constants.js', '../../engine/palaceCatalog.js', '../../engine/starCatalog.js', '../conditional/chartFacts.js', './plainSnapshot.js', './profiles/tu-hoa-school-tables.v1.json']);
    assert.deepEqual(specs(OWN[1]), ['../../../../docs/knowledge/interpretation-claims.json', '../../engine/palaceCatalog.js', '../../engine/starCatalog.js', './candidateProfile.js', './condition.js', './contextualLeaves.js', './profiles/b3-contextual-stars.v1.json']);
    assert.deepEqual(specs(OWN[2]), ['../../../../docs/knowledge/interpretation-claims.json', '../../data/rulesV2.json', '../../engine/palaceCatalog.js', '../../engine/starCatalog.js', '../../interpretation/pipeline.js', './condition.js', './contextualLeaves.js', './contextualProfile.js', './plainSnapshot.js', 'node:util']);
    assert.deepEqual(specs(OWN[3]), ['../../engine/palaceCatalog.js', './contextualProfile.js', './plainSnapshot.js']);
    for (const f of OWN) {
        const text = readFileSync(f, 'utf8');
        for (const token of [/\bfetch\s*\(/, /node:https?/, /anthropic|openai|langchain|@ai-sdk|node:net|child_process/i, /process\.env/, /writeFileSync|appendFileSync/]) assert.ok(!token.test(text), `${path.basename(f)} matches ${token}`);
    }
    assert.ok(!/contextual/i.test(readFileSync(path.join(BACKEND, 'src', 'app.js'), 'utf8')), 'no route');
});

// ---------------------------------------------------------------- report

test('report: a fresh computation equals the committed report; default totals untouched; cross-checks pass', () => {
    const { report, problems } = computeContextualReport();
    assert.deepEqual(problems, []);
    const file = path.join(ROOT, 'docs', 'engineering', 'semantic-engine', 'contextual-report.json');
    assert.equal(renderReport(report), readFileSync(file, 'utf8').replace(/\r\n?/g, '\n'));
    assert.deepEqual(report.defaultTotals, { chartsWithAnyClaim: 647, claimHits: 770 });
    assert.ok(report.cohort.applicabilityOutputSha256.startsWith('f6ba17c8'));
    assert.equal(report.cohort.charts, 1152);
    assert.deepEqual(report.crossChecks, { problems: 0, status: 'PASS' });
    assert.equal(report.candidates.filter((c) => c.source === 'CLAIM').reduce((n, c) => n + c.counts.MATCH, 0), 770);
    assert.equal(report.chartsWithAnyMatch, 665, '647 claim charts plus the 18 domain-candidate gain charts');
});

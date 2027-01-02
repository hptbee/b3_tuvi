// Contextual star resolver and profile b3-contextual-stars/v2 (internal, not wired). Spec:
// docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md. The first part uses SYNTHETIC entries through replacement
// profiles; the "real profile" part runs the committed profile (disabled entries generated from
// contextual-stars-v2/SPECS.json); the "V2 behaviour" part covers the policy OD-INTERP-01 requirements. Every result is
// engineering evidence and every candidate is WITHHELD.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { DEFAULT_CANDIDATE_PROFILE, evaluateDomainCandidates, validateCandidateProfile, withEnabledEntries } from '../src/knowledge/semantics/candidateProfile.js';
import {
    CANDIDATE_CORE, CONTEXTUAL_BOUNDS, CONTEXTUAL_STATUS, DEFAULT_CONTEXTUAL_PROFILE, ENCODABLE_CLASSIFICATIONS, POLARITY_OF_VALENCE, assertCommittedContextualProfile, classificationNotes,
    validateContextualProfile, withEnabledContextualEntries
} from '../src/knowledge/semantics/contextualProfile.js';
import { snapshotData } from '../src/knowledge/semantics/plainSnapshot.js';
import { CONTEXTUAL_GATE, CONTEXTUAL_SOURCES, resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';
import { castChart } from '../scripts/semanticDiagnosticsReport.mjs';
import { computeContextualReport, render as renderReport } from '../scripts/contextualReport.mjs';
import { PROFILE_PATH, QUALIFIER_FIXES, SPECS_PATH, buildContextualProfile } from '../scripts/buildContextualProfile.mjs';
import { contextualPreview, editorialFromDocument, loadEditorial, parseArgs } from '../scripts/contextualPreview.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { PALACE_FUNCTION_ORDER, getPalaceById } from '../src/engine/palaceCatalog.js';
import { resolveStar } from '../src/engine/starCatalog.js';
import { DIA_CHI, THIEN_CAN } from '../src/engine/constants.js';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const ROOT = path.resolve(BACKEND, '..');
const PROFILE_FILE = JSON.parse(readFileSync(path.join(BACKEND, 'src', 'knowledge', 'semantics', 'profiles', 'b3-contextual-stars.v2.json'), 'utf8'));
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const isDeepFrozen = (v) => !v || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(isDeepFrozen));

const CHART = castChart({ year: 1990, month: 3, day: 15, hour: 6, gender: 1 }); // natal stem Canh
const palaceOf = (chart, starId) => chart.palaces.find((p) => p.stars.some((s) => s.starId === starId))?.functionId ?? null;
const TV = palaceOf(CHART, 'tu_vi');
const TA = palaceOf(CHART, 'thai_am');

const LOC = { file: 'docs/knowledge/example.txt', entry: 'section', line: 1, lfLineSha256: 'a'.repeat(64), lineChars: 10, role: 'primary' };
const NOT = { status: 'NOT_STATED' };
const quals = (over = {}) => ({ brightness: NOT, tu_hoa: NOT, birth_stem: NOT, coHost: NOT, malefic: NOT, ...over });
const present = (target, starId) => ({ op: 'star_present', target, starId });
const nodesOf = (t) => (!t || typeof t !== 'object' ? [] : [t, ...(Array.isArray(t.items) ? t.items.flatMap(nodesOf) : []), ...(t.item ? nodesOf(t.item) : [])]);
/**
 * A synthetic v2 entry. Unless overridden, the labels follow the entry: polarity from valence, classification
 * CONDITIONAL_CANDIDATE when a tree holds a placeholder, brightness or tu_hoa leaf (else ELIGIBLE_CONTEXTUAL_CANDIDATE).
 */
function entry(star, palace, nn, over = {}) {
    const e = {
        entryId: `CSI-v1-${star}-${palace}-${String(nn).padStart(2, '0')}`, starId: star, palaceRole: palace, scope: 'SYNTHETIC_SCOPE', valence: 'FAVOURABLE',
        classification: null, polarity: null, publicationRestriction: null, claimRef: 'CLM-synthetic',
        locators: [clone(LOC)], sourceEdition: { sourceId: 'synthetic-source', editionId: 'synthetic-edition' }, sourceProfile: 'synthetic-profile', schoolProfile: 'vn-tam-hop-default',
        confidence: 'MEDIUM', boardVerdict: 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', sensitivity: { level: 'LOW', codes: ['SYNTHETIC_ONLY'] },
        condition: present(palace, star), exclusion: null, qualifiers: quals(), mutualExclusionGroup: null, precedence: null, disputes: [], editorialRef: null,
        unresolvedBehaviour: 'FAIL_CLOSED', rollback: 'Set enabled to false or delete the entry; nothing else depends on it.', enabled: true, ...over
    };
    if (!Object.hasOwn(over, 'polarity')) e.polarity = POLARITY_OF_VALENCE[e.valence] ?? 'TRADITIONAL_NEUTRAL';
    if (!Object.hasOwn(over, 'classification')) {
        const conditional = [...nodesOf(e.condition), ...nodesOf(e.exclusion)].some((n) => ['unresolved', 'brightness', 'tu_hoa'].includes(n.op));
        e.classification = conditional ? 'CONDITIONAL_CANDIDATE' : 'ELIGIBLE_CONTEXTUAL_CANDIDATE';
    }
    return e;
}
const profileOf = (entries, over = {}) => ({ ...clone(PROFILE_FILE), entries, ...over });
const COMMITTED_CANDIDATES = 14 + DEFAULT_CANDIDATE_PROFILE.entries.length + DEFAULT_CONTEXTUAL_PROFILE.entries.length;
const resolve = (chart, entries, opts = {}) => resolveContextualInterpretation(chart, { enabled: true, profiles: { contextual: profileOf(entries) }, ...opts });
const contextOf = (res, palace, starId) => res.contexts.find((c) => c.palace === palace && c.starId === starId);
const candidateOf = (res, id) => res.contexts.flatMap((c) => c.candidates).find((c) => c.id === id);

// ---------------------------------------------------------------- profile

test('committed profile: valid, provisional, every entry disabled by rule', () => {
    assert.equal(DEFAULT_CONTEXTUAL_PROFILE.status, CONTEXTUAL_STATUS);
    assert.ok(DEFAULT_CONTEXTUAL_PROFILE.entries.length > 0 && DEFAULT_CONTEXTUAL_PROFILE.entries.every((e) => e.enabled === false));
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
        'schoolProfile': entry('tu_vi', 'menh', 1, { schoolProfile: 'VN Default' }),
        // v2 labels: closed vocabularies, polarity agreeing with valence, encodable classes only, consistent classes.
        'id version v3': entry('tu_vi', 'menh', 1, { entryId: 'CSI-v3-tu_vi-menh-01' }),
        'classification unknown': entry('tu_vi', 'menh', 1, { classification: 'PILOT_READY' }),
        'classification OPERAND_BLOCKED': entry('tu_vi', 'menh', 1, { classification: 'OPERAND_BLOCKED' }),
        'classification EVIDENCE_INSUFFICIENT': entry('tu_vi', 'menh', 1, { classification: 'EVIDENCE_INSUFFICIENT' }),
        'polarity unknown': entry('tu_vi', 'menh', 1, { polarity: 'FAVOURABLE' }),
        'polarity disagrees with valence': entry('tu_vi', 'menh', 1, { valence: 'UNFAVOURABLE', polarity: 'TRADITIONAL_FAVOURABLE' }),
        'polarity MIXED for a favourable entry': entry('tu_vi', 'menh', 1, { polarity: 'MIXED' }),
        'restriction code outside the closed set': entry('tu_vi', 'menh', 1, { publicationRestriction: { code: 'CHARACTER', note: 'x' } }),
        'restriction without note': entry('tu_vi', 'menh', 1, { publicationRestriction: { code: 'KIN' } }),
        'restriction as a string': entry('tu_vi', 'menh', 1, { publicationRestriction: 'KIN' }),
        'claimRef pattern': entry('tu_vi', 'menh', 1, { claimRef: 'claim-1' }),
        'claimRef null': entry('tu_vi', 'menh', 1, { claimRef: null }),
        'POLICY_RESTRICTED without a restriction': entry('tu_vi', 'menh', 1, { classification: 'POLICY_RESTRICTED_FROM_PUBLICATION' }),
        'missing label key': (() => { const e = entry('tu_vi', 'menh', 1); delete e.claimRef; return e; })()
    };
    for (const [label, e] of Object.entries(bad)) assert.equal(validateContextualProfile(profileOf([e])).ok, false, label);
    // Valid variants of the same fields.
    const ok = [
        entry('tu_vi', 'menh', 1, { mutualExclusionGroup: 'MX-tu-vi-menh', precedence: 1 }),
        entry('tu_vi', 'menh', 1, { disputes: [{ code: 'SCHOOL_VARIANT', against: 'interp-quanshu-huynh-de-tu-vi-host', evidence: [0] }, { code: 'READING_DISPUTE', against: 'DE-P2-01', evidence: [0] }] }),
        entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'birth_stem', stems: ['Giáp', 'Ất'] }] }, qualifiers: quals({ birth_stem: { status: 'ENCODED', evidence: [0] } }) }),
        entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'unresolved', operand: 'tu_hoa' }] }, qualifiers: quals({ tu_hoa: { status: 'BLOCKED', evidence: [0] } }) }),
        entry('tu_vi', 'menh', 1, { condition: { op: 'host_stars', target: 'menh', stars: ['tu_vi', 'thien_phu'], mode: 'exact' }, qualifiers: quals({ coHost: { status: 'ENCODED', evidence: [0] } }) }),
        entry('tu_vi', 'menh', 1, { exclusion: present('menh', 'kinh_duong'), qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) }),
        entry('thien_dong', 'menh', 1, { entryId: 'CSI-v2-thien_dong-menh-01' }),
        entry('tu_vi', 'tu_tuc', 1, { entryId: 'CSI-v2-tu_vi-tu_tuc-01', valence: 'UNFAVOURABLE', classification: 'POLICY_RESTRICTED_FROM_PUBLICATION', publicationRestriction: { code: 'KIN', note: 'Kin count reading (policy §4).' } }),
        entry('tu_vi', 'menh', 1, { valence: 'MIXED', publicationRestriction: { code: 'LONGEVITY', note: 'Short-life symbolism.' } }),
        entry('tu_vi', 'menh', 1, { valence: 'NEUTRAL', classification: 'SOURCE_DISPUTED', disputes: [{ code: 'READING_DISPUTE', against: null, evidence: [0] }] }),
        entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), { op: 'tu_hoa', target: 'menh', star: 'tu_vi', hoa: 'hoa_quyen' }] }, classification: 'ELIGIBLE_CONTEXTUAL_CANDIDATE', qualifiers: quals({ tu_hoa: { status: 'ENCODED', evidence: [0] } }) })
    ];
    for (const e of ok) { const v = validateContextualProfile(profileOf([e])); assert.equal(v.ok, true, `${e.entryId} ${e.classification}: ${v.errors.join('; ')}`); }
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
        assert.equal(res.summary.candidates, COMMITTED_CANDIDATES);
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

function localImportEdges(file) {
    if (!/\.(m?js)$/.test(file)) return [];
    const spec = /(?:\bimport|\bexport)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
    return [...readFileSync(file, 'utf8').matchAll(spec)].flatMap((m) => {
        const s = m[1] ?? m[2] ?? m[3];
        if (!s.startsWith('.')) return [];
        const base = path.resolve(path.dirname(file), s);
        const hit = [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js')].find((c) => { try { return statSync(c).isFile(); } catch { return false; } });
        return hit ? [{ file: hit, statement: m[0] }] : [];
    });
}
function reachableFiles(entryFile, { skip = new Set(), skipEdges = new Map() } = {}) {
    const seen = new Set();
    const stack = [entryFile];
    while (stack.length) {
        const file = stack.pop();
        if (seen.has(file) || skip.has(file)) continue;
        seen.add(file);
        for (const edge of localImportEdges(file)) {
            if (!skipEdges.get(file)?.has(edge.file)) stack.push(edge.file);
        }
    }
    return seen;
}
const scan = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? (d.name === 'node_modules' ? [] : scan(path.join(dir, d.name))) : [path.join(dir, d.name)]));
const SEM = path.join(BACKEND, 'src', 'knowledge', 'semantics');
const OWN = ['contextualLeaves.js', 'contextualProfile.js', 'contextualResolver.js', 'contextualQuality.js'].map((f) => path.join(SEM, f));

test('isolation: contextual and V3 evaluation are reachable only through their governed publication gateways; no private preview or diagnostics; no LLM', () => {
    const MARK = /contextual(?:Leaves|Profile|Resolver|Quality|Preview)|buildContextualProfile|b3-contextual-stars|tu-hoa-school-tables|internal-contextual-resolver|resolveContextualInterpretation/;
    // Contextual publication V1 (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md): the ONE served path to contextual entries is
    // contextualReleaseRuntime.js (POST /api/contextual-interpretations). It may reach the entry evaluator, its leaves,
    // the committed profile and the school tables, but never the resolver, the quality linter, the preview, the
    // profile generator or any release evaluator. Sprint F separately permits the exact V3 gateway closure below.
    const RUNTIME = path.join(BACKEND, 'src', 'knowledge', 'contextualRelease', 'contextualReleaseRuntime.js');
    const V3_RUNTIME = path.join(BACKEND, 'src', 'knowledge', 'v3Release', 'v3Runtime.js');
    const STRUCTURAL_SYNTHESIS_ROUTE = path.join(BACKEND, 'src', 'routes', 'structuralSynthesisRoutes.js');
    const NEVER_SERVED = /contextual(?:Resolver|Quality|Preview)|buildContextual(?:Profile|Release)|internal-contextual-resolver|resolveContextualInterpretation|aiReleasePolicy|contextualReleasePolicy|starReleaseGates|editorial-vi|[\\/]docs[\\/]knowledge[\\/]research[\\/]/;
    const routes = scan(path.join(BACKEND, 'src', 'routes')).filter((f) => /\.(m?js)$/.test(f));
    const entries = [path.join(BACKEND, 'server.js'), path.join(BACKEND, 'src', 'app.js'), ...['pipeline.js', 'eligibility.js', 'publicAnalysis.js'].map((n) => scan(path.join(BACKEND, 'src')).find((f) => path.basename(f) === n)), ...routes];
    assert.ok(routes.length > 0);
    for (const entryFile of entries) {
        assert.ok(entryFile, 'entry exists');
        for (const f of reachableFiles(entryFile, { skip: new Set([RUNTIME, V3_RUNTIME, STRUCTURAL_SYNTHESIS_ROUTE]) })) assert.ok(!MARK.test(f), `${f} is reachable from ${entryFile} other than through the contextual runtime`);
        for (const f of reachableFiles(entryFile, { skip: new Set([V3_RUNTIME, STRUCTURAL_SYNTHESIS_ROUTE]) })) assert.ok(!NEVER_SERVED.test(f), `${f} is reachable outside the V3 release gateway from ${entryFile}`);
        // Even the reviewed gateway cannot expose legacy diagnostics, release research or local preview modules.
        for (const f of reachableFiles(entryFile)) assert.doesNotMatch(f, /contextual(?:Resolver|Quality|Preview)|buildContextual(?:Profile|Release)|internal-contextual-resolver|contextualReleasePolicy|[\\/]docs[\\/]knowledge[\\/]research[\\/]|preview/i, `${f} is private`);
    }
    const throughRuntime = [...reachableFiles(RUNTIME)].filter((f) => MARK.test(f)).map((f) => path.relative(SEM, f).replaceAll('\\', '/')).sort();
    assert.deepEqual(throughRuntime, ['contextualLeaves.js', 'contextualProfile.js', 'profiles/b3-contextual-stars.v2.json', 'profiles/tu-hoa-school-tables.v1.json']);
    assert.ok(reachableFiles(path.join(BACKEND, 'server.js')).has(RUNTIME), 'the server reaches the contextual runtime');
    assert.ok(reachableFiles(path.join(BACKEND, 'server.js')).size > 20, 'the walk sees the real graph');
    const SCRIPTS = ['contextualReport.mjs', 'buildContextualProfile.mjs', 'contextualPreview.mjs'].map((f) => path.join(BACKEND, 'scripts', f));
    // Release policy V2 (aiReleasePolicy.js) imports only the pure text helper personalPredictionHits for its regression
    // validation (stars -> semantics, one way). The governed V3 gateway reuses that exact policy;
    // legacy public paths still cannot reach it.
    const RELEASE_POLICY_V2 = path.join(BACKEND, 'src', 'knowledge', 'stars', 'aiReleasePolicy.js');
    // Import-scoped, not path-scoped: the ONLY statement of that file naming semantics/ (static import, re-export or
    // dynamic import) is the single personalPredictionHits import.
    const semanticsStatements = (readFileSync(RELEASE_POLICY_V2, 'utf8').replace(/\r\n/g, '\n').match(/^[^\n]*\bsemantics\/[^\n]*$/gm) ?? [])
        .filter((line) => /\bimport\b|\bexport\b|\brequire\(|\bfrom\b/.test(line));
    assert.deepEqual(semanticsStatements, ["import { personalPredictionHits } from '../semantics/personalPrediction.js';"]);
    // Contextual publication V1 modules that name the profile or its modules: the runtime (pinned in
    // backendHardening.test.mjs), the build-time release policy and its build script.
    const PUBLICATION = [RUNTIME, ...['contextualReleasePolicy.js', 'contextualContent.js'].map((f) => path.join(BACKEND, 'src', 'knowledge', 'contextualRelease', f)), path.join(BACKEND, 'scripts', 'buildContextualRelease.mjs')];
    // V3 reuses the leaf primitives as a governed consumer. Pin the exact dependency; every other
    // contextual reference remains forbidden outside the canonical V3 publication boundary.
    const V3_ROOT = path.join(SEM, 'interpretationV3');
    const V3_APPLICABILITY = path.join(V3_ROOT, 'applicability.js');
    const V3_EXECUTION = path.join(BACKEND, 'src', 'knowledge', 'v3Release', 'v3Execution.js');
    const SYNTHESIS_SECTIONS = path.join(BACKEND, 'src', 'interpretation', 'releasedSynthesisSections.js');
    const ISOLATED_SUCCESSOR = path.join(V3_ROOT, 'wave2ThatSat19IsolatedSuccessor.js');
    // Phase 13H/13K (ebeee2c1) imports only canonical P3 formation bindings
    // for the structural synthesis catalog. This import loads v3Execution's
    // module graph, but does not provide an executor or an interpretation.
    // Synthesis still consumes runtime-served identities and D2-gated,
    // digest-bound formations through the reviewed public synthesis route.
    // Cut just this resolved import edge: another path to the successor,
    // even inside structural synthesis, must still fail the isolation check.
    const synthesisMetadataEdge = new Map([[SYNTHESIS_SECTIONS, new Set([V3_EXECUTION])]]);
    assert.deepEqual(localImportEdges(SYNTHESIS_SECTIONS)
        .filter(edge => edge.file === V3_EXECUTION).map(edge => edge.statement),
    ["import { P3_FORMATION_BINDINGS } from '../knowledge/v3Release/v3Execution.js'"]);
    const executorImporters = scan(path.join(BACKEND, 'src')).filter(file => localImportEdges(file).some(edge => edge.file === V3_EXECUTION));
    assert.deepEqual(executorImporters.sort(), [SYNTHESIS_SECTIONS, V3_RUNTIME].sort());

    for (const entryFile of entries) for (const file of reachableFiles(entryFile, { skip: new Set([V3_RUNTIME, STRUCTURAL_SYNTHESIS_ROUTE]) })) assert.ok(!file.startsWith(`${V3_ROOT}${path.sep}`), `private V3 module ${file} is reachable from ${entryFile}`);
    // Additive Sprint F contract: reuse only the source-pinned P2 intrinsic evaluator and Rule E, never P3/P4/P5
    // (domainContractBatch.js: the owner-only cross-wave entry of the gateway amendment of 2026-11-05),
    // synthesis or authenticated local-preview transports. Pin the complete evaluator closure, not the namespace.
    // Exact additions cover calculation metadata requirements and the registered supporting P2 units only.
    const v3Closure = [...reachableFiles(V3_RUNTIME, { skip: new Set([RUNTIME]) })];
    assert.deepEqual(v3Closure.filter(f => f.startsWith(`${V3_ROOT}${path.sep}`)).map(f => path.relative(V3_ROOT, f).replaceAll('\\', '/')).sort(), [
        // ajvRuntime.js + p2UnitValidator.generated.js: p2Encoding.js's dependency-free interpretation-unit:3 validator (buildP2UnitValidator.mjs).
        // palaceSuccessors.js + sameIdSuccessors.js: the same-ID source-successor lookup p2Encoding.js consults (id AND digest). Pure apart from
        // natalCast.js + p2MajorCompletion.js + wave2ThatSat19IsolatedSuccessor.js: pure governed V3 modules with zero preview or research module imports.
        'ajvRuntime.js', 'alternatives.js', 'applicability.js', 'applicabilityReport.js', 'calculationDependencies.js', 'contextualMigration.js', 'crossWave.js', 'domainContractBatch.js', 'migration.js', 'natalCast.js', 'natalRelationUnit.js', 'p2Corpus.js', 'p2Encoding.js', 'p2ExecutionPlan.js', 'p2Integration.js', 'p2MajorCompletion.js', 'p2Palaces.js', 'p2Preparation.js', 'p2QuanLoc.js', 'p2SupportingContext.js', 'p2TaiBach.js', 'p2UnitValidator.generated.js', 'palaceSuccessors.js', 'peers.js', 'quanLocRelations.js', 'quanLocSuccessors.js', 'reviewedPacket.js', 'reviewedV2.js', 'sameIdSuccessors.js', 'validate.js', 'wave1Sources.js', 'wave2Sources.js', 'wave2ThatSat19IsolatedSuccessor.js'

    ]);
    assert.deepEqual(v3Closure.filter(f => MARK.test(f)).map(f => path.relative(SEM, f).replaceAll('\\', '/')).sort(), ['contextualLeaves.js', 'profiles/tu-hoa-school-tables.v1.json']);
    assert.deepEqual(v3Closure.filter(f => NEVER_SERVED.test(f)).map(f => path.relative(BACKEND, f).replaceAll('\\', '/')).sort(), [
        'src/knowledge/stars/aiReleasePolicy.js', 'src/knowledge/stars/starReleaseGates.js'
    ]);
    const PUBLIC_V3_IMPORTERS = ['src/app.js', 'src/knowledge/v3Release/v3ChartReadings.js', 'src/routes/structuralSynthesisRoutes.js', 'src/routes/v3ReleaseRoutes.js'];
    const PRIVATE_SYNTHESIS_IMPORTERS = ['src/interpretation/releasedSynthesis.js', 'src/knowledge/semantics/interpretationV3/preview/synthesisWorker.js'];
    const serverReachable = reachableFiles(path.join(BACKEND, 'server.js'));
    const appReachable = reachableFiles(path.join(BACKEND, 'src/app.js'));
    const serverNoSynthRoute = reachableFiles(path.join(BACKEND, 'server.js'), { skip: new Set([STRUCTURAL_SYNTHESIS_ROUTE]) });
    const appNoSynthRoute = reachableFiles(path.join(BACKEND, 'src/app.js'), { skip: new Set([STRUCTURAL_SYNTHESIS_ROUTE]) });
    assert.ok(serverReachable.has(V3_RUNTIME), 'the actual server reaches the governed V3 gateway');
    for (const rel of PRIVATE_SYNTHESIS_IMPORTERS) {
        const abs = path.join(BACKEND, rel);
        if (rel === 'src/interpretation/releasedSynthesis.js') {
            assert.equal(serverNoSynthRoute.has(abs), false, `${rel} must only be reachable via structuralSynthesisRoutes.js from server.js`);
            assert.equal(appNoSynthRoute.has(abs), false, `${rel} must only be reachable via structuralSynthesisRoutes.js from src/app.js`);
        } else {
            assert.equal(serverReachable.has(abs), false, `${rel} must never be reachable from server.js`);
            assert.equal(appReachable.has(abs), false, `${rel} must never be reachable from src/app.js`);
        }
    }
    const importers = scan(path.join(BACKEND, 'src')).filter(f => /\.m?js$/.test(f) && /\b(?:from|import\s*\()\s*['"][^'"]*v3Runtime\.js['"]/.test(readFileSync(f, 'utf8')));
    // The chart-wide product consumer delegates to the same governed interpreter; private synthesis/worker modules stay unreachable from routes/app/server.
    assert.deepEqual(importers.map(f => path.relative(BACKEND, f).replaceAll('\\', '/')).sort(), [...PUBLIC_V3_IMPORTERS, ...PRIVATE_SYNTHESIS_IMPORTERS].sort(), 'only the governed public consumers and unrouted private synthesis modules can import the gateway');
    assert.ok(reachableFiles(path.join(BACKEND, 'src', 'routes', 'v3ChartReadingRoutes.js')).has(V3_RUNTIME), 'chart readings reach the same governed release gateway');
    // Mutation controls use scratch module declarations, not live executable copies or production decisions.
    // The same walk must ignore the reviewed gateway and still detect a direct evaluator import beside it.
    const scratch = mkdtempSync(path.join(BACKEND, '.v3-boundary-'));
    try {
        const entry = path.join(scratch, 'entry.mjs');
        const specifier = f => path.relative(scratch, f).replaceAll('\\', '/');
        const gatewayImport = `import '${specifier(V3_RUNTIME)}';\n`;
        writeFileSync(entry, gatewayImport);
        const bypass = () => [...reachableFiles(entry, { skip: new Set([RUNTIME, V3_RUNTIME]) })].filter(f => f.startsWith(`${V3_ROOT}${path.sep}`));
        assert.deepEqual(bypass(), []);
        writeFileSync(entry, gatewayImport + `import '${specifier(V3_APPLICABILITY)}';\n`);
        assert.ok(bypass().includes(V3_APPLICABILITY), 'a direct evaluator bypass is detected even beside the legitimate gateway');
        const synthesisImport = `import '${specifier(STRUCTURAL_SYNTHESIS_ROUTE)}';\n`;
        const successorWithoutMetadataEdge = () => reachableFiles(entry, {
            skip: new Set([V3_RUNTIME]), skipEdges: synthesisMetadataEdge,
        }).has(ISOLATED_SUCCESSOR);
        writeFileSync(entry, gatewayImport + synthesisImport);
        assert.ok(reachableFiles(entry, { skip: new Set([V3_RUNTIME]) }).has(ISOLATED_SUCCESSOR), 'the exact synthesis metadata import reaches the successor statically');
        assert.equal(successorWithoutMetadataEdge(), false, 'the one metadata edge accounts for the reachability');
        // Even beside both legitimate gateways, direct executor or successor
        // imports remain forbidden; cutting the metadata edge cannot hide them.
        for (const forbidden of [V3_EXECUTION, ISOLATED_SUCCESSOR]) {
            writeFileSync(entry, gatewayImport + synthesisImport + `import '${specifier(forbidden)}';\n`);
            assert.ok(successorWithoutMetadataEdge(), `direct ${path.basename(forbidden)} bypass must be detected`);
        }

    } finally { rmSync(scratch, { recursive: true, force: true }); }

    const allowed = new Set([...OWN, ...SCRIPTS, ...PUBLICATION, RELEASE_POLICY_V2, path.join(BACKEND, 'scripts', 'runTests.mjs')]);
    for (const f of [...scan(path.join(BACKEND, 'src')), ...scan(path.join(BACKEND, 'scripts')), path.join(BACKEND, 'server.js')].filter((x) => /\.(m?js)$/.test(x))) {
        if (allowed.has(f)) continue;
        if (f === V3_APPLICABILITY || f === ISOLATED_SUCCESSOR) {
            const text = readFileSync(f, 'utf8'), statement = "import { makeLeafContext, chartContextOf } from '../contextualLeaves.js';";
            assert.equal(text.split(statement).length, 2, `${path.basename(f)} has exactly its reviewed shared-leaf import`);
            assert.ok(!MARK.test(text.replace(statement, '')), `${path.basename(f)} must not gain any other contextual dependency`);
            for (const token of [/\bfetch\s*\(/, /node:https?/, /anthropic|openai|langchain|@ai-sdk|node:net|child_process/i, /process\.env/, /writeFileSync|appendFileSync/]) assert.ok(!token.test(text), `private V3 matches ${token}`);
            if (f !== V3_APPLICABILITY) {
                for (const entryFile of [path.join(BACKEND, 'server.js'), path.join(BACKEND, 'src/app.js')]) {
                    const skipRuntime = new Set([V3_RUNTIME]);
                    assert.ok(reachableFiles(entryFile, { skip: skipRuntime }).has(f), `${path.basename(entryFile)} reaches the known synthesis metadata dependency`);
                    assert.equal(reachableFiles(entryFile, { skip: new Set([V3_RUNTIME, STRUCTURAL_SYNTHESIS_ROUTE]) }).has(f), false, `${path.basename(f)} must never bypass either reviewed route from ${entryFile}`);
                    assert.equal(reachableFiles(entryFile, { skip: skipRuntime, skipEdges: synthesisMetadataEdge }).has(f), false, `${path.basename(f)} must never bypass the exact synthesis metadata edge from ${entryFile}`);
                }
                const directImporters = scan(path.join(BACKEND, 'src'))
                    .filter(file => localImportEdges(file).some(edge => edge.file === ISOLATED_SUCCESSOR))
                    .map((x) => path.relative(BACKEND, x).replaceAll('\\', '/'))
                    .sort();
                assert.deepEqual(directImporters, ['src/knowledge/semantics/interpretationV3/wave2Sources.js']);
            }
            continue;
        }
        if (f === path.join(V3_ROOT, 'temporalEvaluation.js')) {
            const text = readFileSync(f, 'utf8'), statement = "import tuHoaTables from '../profiles/tu-hoa-school-tables.v1.json' with { type: 'json' };";
            assert.equal(text.split(statement).length, 2, 'temporalEvaluation has only its static read-only Tứ Hóa tables import');
            assert.ok(!MARK.test(text.replace(statement, '')), 'temporalEvaluation must not refer to any contextual resolver module');
            continue;
        }
        assert.ok(!MARK.test(readFileSync(f, 'utf8')), `${f} refers to the contextual resolver`);
    }
    // Pinned imports: catalogs, the unchanged pipeline (read only), the semantic engine and the shared core. No network, no model.
    const specs = (f) => [...readFileSync(f, 'utf8').matchAll(/^import [^;]*?from '([^']+)'/gm)].map((m) => m[1]).sort();
    assert.deepEqual(specs(OWN[0]), ['../../data/tuHoaMap.json', '../../engine/constants.js', '../../engine/palaceCatalog.js', '../../engine/starCatalog.js', '../conditional/chartFacts.js', './plainSnapshot.js', './profiles/tu-hoa-school-tables.v1.json']);
    assert.deepEqual(specs(OWN[1]), ['../../../../docs/knowledge/interpretation-claims.json', '../../engine/palaceCatalog.js', '../../engine/starCatalog.js', './candidateProfile.js', './condition.js', './contextualLeaves.js', './profiles/b3-contextual-stars.v2.json']);
    assert.deepEqual(specs(OWN[2]), ['../../../../docs/knowledge/interpretation-claims.json', '../../data/rulesV2.json', '../../engine/palaceCatalog.js', '../../engine/starCatalog.js', '../../interpretation/pipeline.js', './condition.js', './contextualLeaves.js', './contextualProfile.js', './plainSnapshot.js', 'node:crypto', 'node:util']);
    assert.deepEqual(specs(OWN[3]), ['../../engine/constants.js', '../../engine/palaceCatalog.js', '../../engine/starCatalog.js', './contextualProfile.js', './personalPrediction.js', './plainSnapshot.js']);
    for (const f of OWN) {
        const text = readFileSync(f, 'utf8');
        for (const token of [/\bfetch\s*\(/, /node:https?/, /anthropic|openai|langchain|@ai-sdk|node:net|child_process/i, /process\.env/, /writeFileSync|appendFileSync/]) assert.ok(!token.test(text), `${path.basename(f)} matches ${token}`);
    }
    // app.js mounts exactly the contextual publication route (no resolver, preview or internal route).
    assert.deepEqual(readFileSync(path.join(BACKEND, 'src', 'app.js'), 'utf8').match(/^.*contextual.*$/gim).filter((line) => !/^\s*\/\//.test(line)).map((line) => line.trim()), [
        "import { createContextualRoutes } from './routes/contextualRoutes.js';",
        'export function createApp({ publicRateLimit = {}, starRelease, supportingStarRelease, contextualRelease, v3Release, structuralSynthesis } = {}) {',
        "app.use('/api/contextual-interpretations', createContextualRoutes(contextualRelease));"
    ]);
    // The internal scripts: no network, no server, no model. The preview CLI also writes nothing.
    for (const f of SCRIPTS) {
        const text = readFileSync(f, 'utf8');
        for (const token of [/\bfetch\s*\(/, /node:https?|node:net|node:dgram|child_process/, /\.listen\s*\(|express|createServer/, /anthropic|openai|langchain|@ai-sdk/i, /process\.env/]) assert.ok(!token.test(text), `${path.basename(f)} matches ${token}`);
    }
    assert.ok(!/writeFileSync|appendFileSync|createWriteStream/.test(readFileSync(SCRIPTS[2], 'utf8')), 'the preview writes no file');
    assert.deepEqual(specs(SCRIPTS[2]), ['../src/engine/hourBranch.js', '../src/knowledge/semantics/contextualQuality.js', '../src/knowledge/semantics/contextualResolver.js', './semanticDiagnosticsReport.mjs', 'node:fs', 'node:path', 'node:url']);
    // One committed contextual profile: the v2 file is the default; the v1 file is gone (its behaviour evidence is the
    // golden suite, run against the frozen V1 drafts as well as the v2 profile).
    const profiles = readdirSync(path.join(SEM, 'profiles')).filter((f) => f.startsWith('b3-contextual-stars.'));
    assert.deepEqual(profiles, ['b3-contextual-stars.v2.json']);
});

// ---------------------------------------------------------------- report

test('report: a fresh computation equals the committed report; default totals untouched; cross-checks pass', async () => {
    const { report, problems } = computeContextualReport();
    assert.deepEqual(problems, []);
    const file = path.join(ROOT, 'docs', 'engineering', 'semantic-engine', 'contextual-report.json');
    assert.equal(renderReport(report), readFileSync(file, 'utf8').replace(/\r\n?/g, '\n'));
    assert.deepEqual(report.defaultTotals, { chartsWithAnyClaim: 647, claimHits: 770 });
    assert.ok(report.cohort.applicabilityOutputSha256.startsWith('f6ba17c8'));
    assert.equal(report.cohort.charts, 1152);
    assert.deepEqual(report.crossChecks, { problems: 0, status: 'PASS' });
    assert.equal(report.candidates.filter((c) => c.source === 'CLAIM').reduce((n, c) => n + c.counts.MATCH, 0), 770);
    // Contextual figures are kept apart from the claim and domain figures; the default totals stay 647 / 770.
    assert.equal(report.pilot.profile.entries, DEFAULT_CONTEXTUAL_PROFILE.entries.length);
    assert.equal(report.pilot.profile.enabledEntries, 0);
    assert.equal(report.pilot.profile.fileLfSha256, sha256(readFileSync(path.join(BACKEND, 'src', 'knowledge', 'semantics', 'profiles', 'b3-contextual-stars.v2.json'), 'utf8').replace(/\r\n?/g, '\n')));
    assert.equal(report.pilot.profile.version, 'v2');
    assert.equal(report.pilot.cohort.evaluations, report.pilot.cohort.entries * 1152);
    assert.equal(Object.values(report.pilot.cohort.totals).reduce((a, b) => a + b, 0), report.pilot.cohort.evaluations);
    assert.equal(report.pilot.cohort.conflicts.unexplained, 0);
    assert.equal(report.pilot.lint.profileBlockers, 0);
    // Before / after: the frozen V1 pilot (88 PILOT_READY entries) against the V2 profile, by classification and polarity.
    const cov = report.pilot.coverage;
    assert.deepEqual([cov.v1.candidates, cov.v1.entries, cov.v1.excluded], [147, 88, 59]);
    assert.equal(Object.values(cov.v1.entriesByPolarity).reduce((a, b) => a + b, 0), 88);
    assert.equal(cov.v2.entries, DEFAULT_CONTEXTUAL_PROFILE.entries.length);
    for (const k of ['entriesByClassification', 'entriesByPolarity', 'entriesByOrigin']) assert.equal(Object.values(cov.v2[k]).reduce((a, b) => a + b, 0), cov.v2.entries, k);
    assert.equal(Object.values(report.pilot.publicationRestriction.entries).reduce((a, b) => a + b, 0), cov.v2.entries);
    assert.equal(report.pilot.publicationRestriction.restrictedEntryIds.length, cov.v2.entries - report.pilot.publicationRestriction.entries.NONE);
    assert.equal(report.pilot.topicExclusion.specs, 0);
    assert.equal(report.pilot.topicExclusion.reclassification, 0);
    const notes = report.pilot.classificationNotes;
    for (const [k, n] of Object.entries(notes.counts)) assert.equal(notes.entryIds[k].length, n, k);
    // The review notes the Lead asked to keep reporting. Revisions 3 to 5 gave every SOURCE_DISPUTED entry an entry dispute.
    assert.ok(notes.counts.ELIGIBLE_WITH_UNEVALUABLE_EXCLUSION > 0, 'the review notes the Lead asked to keep reporting');
    assert.equal(notes.counts.SOURCE_DISPUTED_WITHOUT_ENTRY_DISPUTE ?? 0, 0);
    assert.equal(Object.values(report.pilot.cohort.totalsByPolarity).reduce((n, t) => n + Object.values(t).reduce((a, b) => a + b, 0), 0), report.pilot.cohort.evaluations);
    // The V2 editorial, when present, covers every entry and is linted: no text BLOCKER in any field.
    const ed = report.pilot.lint.editorial;
    if (ed.present) {
        assert.deepEqual([ed.profileEntriesWithText, ed.missing, ed.extra], [DEFAULT_CONTEXTUAL_PROFILE.entries.length, [], []]);
        assert.equal(report.pilot.lint.counts.EDITORIAL_TEXT_MISSING, undefined);
    } else assert.equal(report.pilot.lint.counts.EDITORIAL_TEXT_MISSING, DEFAULT_CONTEXTUAL_PROFILE.entries.length);
    assert.deepEqual(report.pilot.lint.textBlockers, []);
    // Interim, self-expiring allowlists (Lead ruling): every pending blocker is reported, and the lists must be empty at the PR.
    const { PENDING_EDITORIAL_FINDINGS, PENDING_EXCLUSION_CYCLES } = await import('../scripts/buildContextualProfile.mjs');
    assert.deepEqual(PENDING_EXCLUSION_CYCLES, [], "the cycle allowlist expired to empty");
    assert.equal(report.pilot.lint.pendingBlockers.length + report.pilot.lint.pendingTextMissing.length + report.pilot.lint.pendingExtra.length, PENDING_EDITORIAL_FINDINGS.length);
    // A source-tail group is disjoint by construction: it never yields a conflict on the cohort.
    for (const g of report.pilot.cohort.conflicts.perGroup.filter((x) => x.specPrecedence === 'SOURCE_TAIL_EXCLUSION')) assert.equal(g.chartsWithConflict, 0, g.group);
    const claimCharts = report.candidates.filter((c) => c.source === 'CLAIM').length;
    assert.equal(claimCharts, 14);
    assert.ok(report.chartsWithAnyMatch >= 665, 'claims + domain gain (665) plus contextual matches');
});

// ================================================================ real profile (the committed pilot)
//
// The committed profile is generated from PILOT_SPECS.json (buildContextualProfile.mjs). The representative charts
// below are HAND-BUILT boxes (normalizeChart over a written-out palace layout), and each expectation is reasoned from
// the spec clause and its source line, not read from engine output. Worker D owns the independent golden suite.

const SPECS = JSON.parse(readFileSync(path.join(ROOT, SPECS_PATH), 'utf8'));
const READY = SPECS.candidates.filter((c) => ENCODABLE_CLASSIFICATIONS.includes(c.classification));
const REAL = DEFAULT_CONTEXTUAL_PROFILE;
const realCandidates = (res) => res.contexts.flatMap((c) => c.candidates).filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i);
const realOf = (res, id) => realCandidates(res).find((c) => c.id === id);
const resolveReal = (chart, opts = {}) => resolveContextualInterpretation(chart, { enabled: true, asIfEnabled: true, ...opts });

/**
 * A chart written out by hand: Mệnh at branch `menh` (1 = Tí ... 12 = Hợi), the function palaces in engine order from
 * there (Phụ Mẫu at Mệnh + 1, ...), only the listed stars (display names), and the natal stem.
 */
function handChart({ menh, stem, stars, gender }) {
    const isMain = (name) => resolveStar(name).category === 'chinh_tinh';
    for (const fn of Object.keys(stars)) assert.ok(PALACE_FUNCTION_ORDER.includes(fn), fn);
    const boxes = {};
    for (let b = 1; b <= 12; b++) {
        const fn = PALACE_FUNCTION_ORDER[(b - menh + 12) % 12];
        const names = stars[fn] || [];
        for (const n of names) assert.equal(resolveStar(n).status, 'known', n);
        boxes[b] = { cungName: getPalaceById(fn).chartLabel, chiName: DIA_CHI[b], majorStars: names.filter(isMain), goodStars: names.filter((n) => !isMain(n)), badStars: [] };
    }
    return normalizeChart({ input: gender === undefined ? {} : { gender }, lunarInfo: { canIndex: THIEN_CAN.indexOf(stem), canName: stem, chiIndex: 0 }, tuviInfo: { boxes, menh, than: menh } });
}

/** Cohort-path charts on which two members of each REPORT_BOTH_WITH_CONFLICT group match (found by an engineering search; the test checks the conflict, not the search). */
const REPORT_BOTH_CHARTS = {
    'MX-01': { year: 1985, month: 7, day: 1, hour: 6, gender: 1 }, 'MX-02': { year: 1984, month: 8, day: 22, hour: 20, gender: 1 },
    'MX-11': { year: 1984, month: 1, day: 8, hour: 18, gender: -1 }, 'MX-12': { year: 1985, month: 2, day: 1, hour: 6, gender: -1 },
    'MX-14': { year: 1984, month: 3, day: 1, hour: 12, gender: -1 }, 'MX-15': { year: 1984, month: 1, day: 15, hour: 20, gender: 1 }
};

test('real profile: committed file is valid, disabled, provenance-honest and equals the generator output', () => {
    const built = buildContextualProfile();
    assert.deepEqual(built.problems, []);
    assert.equal(readFileSync(path.join(ROOT, PROFILE_PATH), 'utf8').replace(/\r\n?/g, '\n'), built.text, 'run node backend/scripts/buildContextualProfile.mjs --write');
    assert.equal(validateContextualProfile(PROFILE_FILE).ok, true);
    assert.ok(isDeepFrozen(REAL));
    // Pinned to the specs it was generated from.
    assert.equal(REAL.generatedFrom.specs, SPECS_PATH);
    assert.equal(REAL.generatedFrom.specsLfSha256, sha256(readFileSync(path.join(ROOT, SPECS_PATH), 'utf8').replace(/\r\n?/g, '\n')));
    // boardVerdict / confidence are an AI proposal; no board ruling is recorded, and nothing else validates.
    assert.deepEqual([REAL.verdictProvenance.boardVerdict, REAL.verdictProvenance.confidence, REAL.verdictProvenance.boardRuling], ['AI_PROPOSAL', 'AI_PROPOSAL', null]);
    assert.match(REAL.verdictProvenance.note, /not a board ruling/);
    for (const bad of [{ boardRuling: 'APPROVED' }, { boardVerdict: 'BOARD' }, { note: 'Approved by the board.' }]) {
        assert.equal(validateContextualProfile({ ...clone(PROFILE_FILE), verdictProvenance: { ...PROFILE_FILE.verdictProvenance, ...bad } }).ok, false, JSON.stringify(bad));
    }
    assert.equal(validateContextualProfile({ ...clone(PROFILE_FILE), generatedFrom: { ...PROFILE_FILE.generatedFrom, specsLfSha256: 'x' } }).ok, false);
    // Exactly one entry per encodable spec candidate, in spec order; none for OPERAND_BLOCKED or EVIDENCE_INSUFFICIENT.
    assert.ok(READY.length >= 88, 'at least the V1 ready set');
    assert.deepEqual(REAL.entries.map((e) => e.entryId), READY.map((c) => c.id));
    for (const c of READY) {
        const e = REAL.entries.find((x) => x.entryId === c.id);
        assert.equal(e.enabled, false, c.id);
        for (const k of ['classification', 'polarity', 'publicationRestriction', 'claimRef']) assert.deepEqual(e[k], c[k], `${c.id}: ${k} is the spec label`);
        assert.equal(e.polarity, POLARITY_OF_VALENCE[e.valence], `${c.id}: polarity agrees with valence`);
        assert.equal(e.editorialRef, c.id, 'editorialRef is the candidate id (key of inputs/editorial-vi.json)');
        const { editorialRef, qualifiers, ...rest } = e;
        const { editorialRef: draftRef, qualifiers: draftQualifiers, ...draftRest } = c.entryDraft;
        assert.equal(draftRef, null);
        assert.deepEqual(rest, draftRest, `${c.id}: the entry is the draft`);
        const fix = QUALIFIER_FIXES[c.id];
        assert.deepEqual(Object.keys(qualifiers).filter((k) => JSON.stringify(qualifiers[k]) !== JSON.stringify(draftQualifiers[k])), fix ? [fix.qualifier] : [], `${c.id}: only a listed qualifier fix differs`);
    }
});

test('real profile: bounds raised for the contextual kind only; the per-tree bound and the domain bounds are unchanged', () => {
    const e0 = clone(PROFILE_FILE.entries[0]);
    const copies = (n) => Array.from({ length: n }, (_, i) => ({ ...clone(e0), entryId: `CSI-v1-tu_vi-${i < 100 ? 'menh' : 'quan_loc'}-${String(i % 100).padStart(2, '0')}`,
        palaceRole: i < 100 ? 'menh' : 'quan_loc', disputes: [] }));
    assert.equal(validateContextualProfile(profileOf(copies(99))).ok, true, 'more than the domain bound of 64');
    // 320 entries: four palaces x 80 (v1 and v2 ids of the same tail are distinct).
    const palaces = ['menh', 'quan_loc', 'tai_bach', 'thien_di'];
    const small = (n) => Array.from({ length: n }, (_, i) => entry('tu_vi', palaces[Math.floor(i / 80)], i % 80, { enabled: false }));
    assert.deepEqual(CONTEXTUAL_BOUNDS, { entries: 320, nodes: 49152 });
    assert.equal(validateContextualProfile(profileOf(small(320))).ok, true);
    assert.match(validateContextualProfile(profileOf([...small(320), entry('tu_vi', 'phuc_duc', 1, { enabled: false })])).errors.join(';'), /entries must be an array of 0\.\.320/);
    const big = clone(PROFILE_FILE);
    for (const e of big.entries) e.locators = Array.from({ length: 32 }, () => clone(e.locators[0]));
    assert.deepEqual(validateContextualProfile(big).errors, ['profile must be bounded plain data (no accessors, Proxies, holes, symbols or cycles)'], 'over 49,152 data nodes');
    assert.ok(snapshotData(PROFILE_FILE, { nodes: 24576, depth: 24, string: 4096 }).ok === false, 'the V2 profile no longer fits the V1 bound of 24,576 nodes');
    // Per-tree bound (contract LIMITS: 64 nodes per tree) is unchanged.
    const leaf = present('menh', 'thien_khoi');
    const wide = { op: 'and', items: [present('menh', 'tu_vi'), ...Array.from({ length: 7 }, () => ({ op: 'or', items: Array.from({ length: 8 }, () => clone(leaf)) }))] };
    assert.match(validateContextualProfile(profileOf([entry('tu_vi', 'menh', 1, { condition: wide, enabled: false })])).errors.join(';'), /TREE_LIMIT/);
    // Domain kind: still 64 entries and 8,192 data nodes (the real contextual profile would not fit them).
    assert.deepEqual(CANDIDATE_CORE.DEFAULT_BOUNDS, { entries: 64, nodes: 8192 });
    assert.equal(CONTEXTUAL_BOUNDS.entries > 64 && CONTEXTUAL_BOUNDS.nodes > 8192, true);
    assert.equal(snapshotData(PROFILE_FILE, { nodes: CANDIDATE_CORE.DEFAULT_BOUNDS.nodes, depth: 24, string: 4096 }).ok, false);
    const domain = clone(DEFAULT_CANDIDATE_PROFILE);
    const d0 = domain.entries[0];
    domain.entries = Array.from({ length: 65 }, (_, i) => ({ ...clone(d0), entryId: `B3-DC-v1-${String(100 + i)}`, locators: [clone(d0.locators[0])], condition: { op: 'star_present', target: d0.palace, starId: 'tu_vi' }, exclusion: null, intensifier: null }));
    assert.match(validateCandidateProfile(domain).errors.join(';'), /entries must be an array of 0\.\.64/);
    assert.equal(validateCandidateProfile({ ...domain, entries: domain.entries.slice(0, 64) }).errors.some((e) => /entries must be an array/.test(e)), false);
    assert.equal(validateCandidateProfile(clone(DEFAULT_CANDIDATE_PROFILE)).ok, true);
});

test('real profile: without asIfEnabled every contextual entry is DISABLED and nothing contextual matches', () => {
    for (const input of [REPORT_BOTH_CHARTS['MX-01'], REPORT_BOTH_CHARTS['MX-15'], { year: 1990, month: 3, day: 15, hour: 6, gender: 1 }]) {
        const res = resolveContextualInterpretation(castChart(input), { enabled: true });
        const ctx = realCandidates(res).filter((c) => c.source === 'CONTEXTUAL');
        assert.equal(ctx.length, REAL.entries.length);
        assert.ok(ctx.every((c) => c.result === 'DISABLED' && c.committedEnabled === false && c.eligibility.reasons.includes('ENTRY_DISABLED_IN_PROFILE')));
        assert.ok(res.contexts.every((c) => c.matched.every((id) => !id.startsWith('CSI-'))));
        assert.ok(res.contexts.every((c) => c.conflicts.length === 0));
    }
});

test('real profile: one hand-built MATCH and NO_MATCH per star (Tử Vi J2:128, Thiên Phủ J2:773)', () => {
    // CSI-v1-tu_vi-menh-01, J2:128: Tử Vi in Mệnh at Tí for Đinh, Kỷ or Canh is the noble grade; the counter-verses
    // J2:127/137/139 withhold it when a sát sits in Mệnh. Mệnh at Tí holding Tử Vi alone, stem Đinh, no other star: MATCH.
    const id1 = 'CSI-v1-tu_vi-menh-01';
    assert.equal(realOf(resolveReal(handChart({ menh: 1, stem: 'Đinh', stars: { menh: ['Tử Vi'] } })), id1).result, 'MATCH');
    // Stem Giáp is not in the J2:128 list: NO_MATCH on the condition.
    const no1 = realOf(resolveReal(handChart({ menh: 1, stem: 'Giáp', stars: { menh: ['Tử Vi'] } })), id1);
    assert.deepEqual([no1.result, no1.reasons], ['NO_MATCH', ['CONDITION_NOT_MET']]);
    // The counter-verse J2:137 (羊陀火鈴 來相會) sits under the 男命 header J2:135 (DSP-58) and, since revision 6
    // (ML-1b, DSP-64), is the ML-1 quorum on the exclusion side too: item 0 = and(male, two of Kình/Đà/Hỏa/Linh in tam
    // phương tứ chính MATCH, exactly one UNRESOLVED); item 1 = the sex-neutral L127 meeting (a sát in the zone with the
    // undefined 吉多, UNRESOLVED). Kình Dương alone in Mệnh, male: item 0 = and(MATCH, UNRESOLVED) = UNRESOLVED and item
    // 1 = UNRESOLVED, so the reading is UNRESOLVED (never MATCH). Female: item 0 is NO_MATCH, item 1 UNRESOLVED: the
    // same. No sex: the gate itself is UNRESOLVED as well.
    const kinh = (gender, more = {}) => realOf(resolveReal(handChart({ menh: 1, stem: 'Đinh', gender, stars: { menh: ['Tử Vi', 'Kình Dương'], ...more } })), id1);
    const codesOf = (c) => [...new Set(c.unresolvedRequirements.map((r) => r.code))].sort();
    assert.deepEqual([kinh(1).result, codesOf(kinh(1))], ['UNRESOLVED', ['FORMATION_PLACEHOLDER']]);
    assert.deepEqual([kinh(-1).result, codesOf(kinh(-1))], ['UNRESOLVED', ['FORMATION_PLACEHOLDER']]);
    assert.deepEqual([kinh(undefined).result, codesOf(kinh(undefined))], ['UNRESOLVED', ['FORMATION_PLACEHOLDER', 'NATIVE_SEX_MISSING']]);
    // A second sát in the zone (Hỏa Tinh in Thiên Di at Ngọ, opposite Tí) completes the quorum: male EXCLUDED by item 0;
    // female still UNRESOLVED, because the male verse is silent and only L127 remains.
    const two = (gender) => kinh(gender, { thien_di: ['Hỏa Tinh'] });
    assert.deepEqual([two(1).result, two(1).exclusionsFired], ['EXCLUDED', ['$.items[0]']]);
    assert.deepEqual([two(-1).result, codesOf(two(-1))], ['UNRESOLVED', ['FORMATION_PLACEHOLDER']]);
    // Địa Kiếp only in a tam hợp palace (Quan Lộc at Thìn), male chart: the meeting zone is a formation placeholder: UNRESOLVED.
    const un1 = realOf(resolveReal(handChart({ menh: 1, stem: 'Đinh', gender: 1, stars: { menh: ['Tử Vi'], quan_loc: ['Địa Kiếp'] } })), id1);
    // Địa Kiếp is not in the J2:137 list, so item 0 is NO_MATCH; the L127 item 1 (its list has Không and Kiếp) decides.
    // The resolver names every unresolved leaf of the exclusion, including the placeholder inside item 0's quorum.
    assert.deepEqual([un1.result, codesOf(un1)], ['UNRESOLVED', ['FORMATION_PLACEHOLDER']]);
    assert.ok(un1.unresolvedRequirements.some((r) => r.path === '$.items[1].items[1]'), 'the L127 placeholder');
    assert.deepEqual(un1.exclusionsFired, []);

    // CSI-v1-thien_phu-dien_trach-01, J2:773: Thiên Phủ alone in Điền Trạch keeps and adds to the estate; its own tail
    // names the six sát. Điền Trạch at Sửu (Mệnh at Tuất) holding only Thiên Phủ: MATCH.
    const id2 = 'CSI-v1-thien_phu-dien_trach-01';
    assert.equal(realOf(resolveReal(handChart({ menh: 11, stem: 'Giáp', stars: { dien_trach: ['Thiên Phủ'] } })), id2).result, 'MATCH');
    // Tử Vi and Thiên Phủ share a palace only at Dần or Thân. Điền Trạch at Dần (Mệnh at Hợi) holding both: the solo
    // clause does not apply (NO_MATCH), and the pair clause (J2:773 sub-clause, Dần/Thân) matches instead.
    const pair = resolveReal(handChart({ menh: 12, stem: 'Giáp', stars: { dien_trach: ['Thiên Phủ', 'Tử Vi'] } }));
    assert.equal(realOf(pair, id2).result, 'NO_MATCH');
    assert.equal(realOf(pair, 'CSI-v1-thien_phu-dien_trach-02').result, 'MATCH');
    // Revision 3 (rule SI-1) states the implied branches: Thiên Phủ alone at Dần cannot occur, so the solo clause is NO_MATCH there.
    assert.equal(realOf(resolveReal(handChart({ menh: 12, stem: 'Giáp', stars: { dien_trach: ['Thiên Phủ'] } })), id2).result, 'NO_MATCH');
});

// SPECS revision 3 (ML-1 quorum, §11.4) leaves MX-04 with no chart on which both members MATCH: tu_vi-menh-16 needs two
// of Kình, Đà, Hỏa, Linh in the Mệnh zone, and any of Kình, Đà or Linh in that zone leaves tu_vi-menh-22 UNRESOLVED
// (its L127 item), so Hỏa alone gives -16 UNRESOLVED and Hỏa plus another sát gives -22 UNRESOLVED. Reported to the
// Lead as a spec observation. The cohort check below fails as soon as a chart reaches both (then add a golden case).
const UNREACHABLE_REPORT_BOTH = Object.freeze({ 'MX-04': ['CSI-v1-tu_vi-menh-16', 'CSI-v1-tu_vi-menh-22'] });

test('real profile: each REPORT_BOTH_WITH_CONFLICT group yields a mutual-exclusion conflict when two members match', async () => {
    const all = SPECS.groups.filter((g) => g.kind === 'MUTUAL_EXCLUSION' && g.precedence === 'REPORT_BOTH_WITH_CONFLICT').map((g) => g.id).sort();
    // The V1 groups have a cohort chart here; each V2 group with two encoded members has a hand-derived golden case
    // asserting its MUTUAL_EXCLUSION conflict (contextualGolden.json: V2-TD-TB02-06-POS, V2-TD-PD03-06-POS, V2-TD-TD04-07-EX).
    const GOLDEN = JSON.parse(readFileSync(path.join(BACKEND, 'test', 'fixtures', 'contextualGolden.json'), 'utf8'));
    const goldenGroups = new Set(GOLDEN.cases.flatMap((c) => [...(c.conflicts || []), ...(c.conflictsV2 || [])]).filter((k) => k.kind === 'MUTUAL_EXCLUSION').map((k) => k.group));
    const encoded = (g) => REAL.entries.filter((e) => e.mutualExclusionGroup === g).length;
    const { fixedCoverageInputs } = await import('../scripts/interpretationApplicability.mjs');
    const { evaluateContextualEntry } = await import('../src/knowledge/semantics/contextualProfile.js');
    const { chartContextOf } = await import('../src/knowledge/semantics/contextualLeaves.js');
    for (const [g, ids] of Object.entries(UNREACHABLE_REPORT_BOTH)) {
        assert.deepEqual(REAL.entries.filter((e) => e.mutualExclusionGroup === g).map((e) => e.entryId).sort(), ids, `${g} members`);
        assert.ok(!goldenGroups.has(g), `${g}: a golden conflict case exists, remove it from UNREACHABLE_REPORT_BOTH`);
        const live = ids.map((id) => ({ ...REAL.entries.find((e) => e.entryId === id), enabled: true }));
        for (const input of fixedCoverageInputs()) {
            const chart = castChart(input);
            const factsOf = CANDIDATE_CORE.chartFactsReader(chart);
            const context = chartContextOf(chart);
            assert.ok(live.some((e) => evaluateContextualEntry(e, factsOf, context).result !== 'MATCH'), `${g}: both members MATCH on ${JSON.stringify(input)}`);
        }
    }
    for (const g of all) if (!Object.hasOwn(REPORT_BOTH_CHARTS, g) && !Object.hasOwn(UNREACHABLE_REPORT_BOTH, g) && encoded(g) >= 2) assert.ok(goldenGroups.has(g), `${g}: a golden conflict case`);
    const groups = Object.keys(REPORT_BOTH_CHARTS).sort();
    assert.ok(groups.every((g) => all.includes(g)), 'the cohort charts name REPORT_BOTH groups');
    for (const group of groups) {
        const res = resolveReal(castChart(REPORT_BOTH_CHARTS[group]));
        const members = REAL.entries.filter((e) => e.mutualExclusionGroup === group).map((e) => e.entryId);
        const matched = members.filter((id) => realOf(res, id).result === 'MATCH');
        assert.ok(matched.length >= 2, `${group}: two members match`);
        const conflicts = res.contexts.flatMap((c) => c.conflicts).filter((k) => k.kind === 'MUTUAL_EXCLUSION' && k.group === group);
        assert.equal(conflicts.length, 1, group);
        assert.deepEqual(conflicts[0].candidateIds, [...matched].sort());
        assert.deepEqual([conflicts[0].explained, conflicts[0].resolution], [true, { mode: 'REPORT_BOTH_WITH_CONFLICT', winner: null, suppressed: [] }], 'no source precedence is invented');
        assert.ok(matched.every((id) => realOf(res, id).eligibility.status === 'WITHHELD'));
    }
});

test('real profile: UNRESOLVED for a brightness-keyed entry and a Tứ Hóa school variant; the Nhâm Thiên Phủ variant is context only', () => {
    // CSI-v1-thien_phu-quan_loc-02 (J2:745; exclusion J2:758 keyed to Hữu Bật's fallen grade). Quan Lộc at Dần holds
    // Thiên Phủ, Tử Vi and Hữu Bật, no sát: the condition holds and the grade cannot be evaluated: UNRESOLVED.
    const b = realOf(resolveReal(handChart({ menh: 11, stem: 'Giáp', stars: { quan_loc: ['Thiên Phủ', 'Tử Vi', 'Hữu Bật'] } })), 'CSI-v1-thien_phu-quan_loc-02');
    assert.deepEqual([b.result, b.unresolvedRequirements.map((r) => [r.part, r.code])], ['UNRESOLVED', [['exclusion', 'BRIGHTNESS_UNAPPROVED']]]);
    assert.ok(b.reasons.includes('FAIL_CLOSED') && b.eligibility.reasons.includes('UNRESOLVED_FAIL_CLOSED'));
    // CSI-v1-tu_vi-tai_bach-02: the exclusion names 忌 on Thiên Tướng. At Canh the Ming table gives Kỵ to Thiên Tướng and
    // every other table to Thiên Đồng. Tài Bạch at Thìn with Tử Vi and Thiên Tướng, stem Canh: UNRESOLVED (variant).
    const xuongKhuc = { menh: ['Văn Xương', 'Văn Khúc'] }; // outside Tài Bạch, so their 忌 leaves are determinate NO_MATCH
    const v = realOf(resolveReal(handChart({ menh: 9, stem: 'Canh', stars: { tai_bach: ['Tử Vi', 'Thiên Tướng'], ...xuongKhuc } })), 'CSI-v1-tu_vi-tai_bach-02');
    assert.deepEqual([v.result, v.unresolvedRequirements.map((r) => [r.part, r.code])], ['UNRESOLVED', [['exclusion', 'TU_HOA_SCHOOL_VARIANT']]]);
    // Stem Giáp: every table gives Kỵ to Thái Dương, so the leaf is determinate: MATCH.
    assert.equal(realOf(resolveReal(handChart({ menh: 9, stem: 'Giáp', stars: { tai_bach: ['Tử Vi', 'Thiên Tướng'], ...xuongKhuc } })), 'CSI-v1-tu_vi-tai_bach-02').result, 'MATCH');
    // CSI-v1-thien_phu-menh-08 (J2:242, stems Giáp, Canh, Nhâm). DSP-01: the Nhâm Khoa variant (Thiên Phủ vs Tả Phù) is a
    // CONTEXT_ONLY qualifier (tu_hoa DISPUTED, no leaf). No pilot clause keys on Khoa, so at Nhâm the entry is determinate.
    const nhamEntry = REAL.entries.find((e) => e.entryId === 'CSI-v1-thien_phu-menh-08');
    assert.equal(nhamEntry.qualifiers.tu_hoa.status, 'DISPUTED');
    assert.ok(!JSON.stringify([nhamEntry.condition, nhamEntry.exclusion]).includes('"tu_hoa"'));
    const nham = handChart({ menh: 5, stem: 'Nhâm', stars: { menh: ['Thiên Phủ', 'Liêm Trinh'] } });
    assert.equal(realOf(resolveReal(nham), nhamEntry.entryId).result, 'MATCH');
    // Were the clause to key on Thiên Phủ Hóa Khoa, the same entry would abstain at Nhâm (TU_HOA_SCHOOL_VARIANT).
    const keyed = { ...clone(nhamEntry), enabled: true, disputes: [], condition: { op: 'and', items: [...clone(nhamEntry.condition).items, { op: 'tu_hoa', target: 'menh', star: 'thien_phu', hoa: 'hoa_khoa' }] },
        qualifiers: { ...clone(nhamEntry.qualifiers), tu_hoa: { status: 'ENCODED', evidence: [0] } } };
    const k = candidateOf(resolve(nham, [keyed]), keyed.entryId);
    assert.deepEqual([k.result, k.unresolvedRequirements.map((r) => r.code)], ['UNRESOLVED', ['TU_HOA_SCHOOL_VARIANT']]);
});

test('real profile: eligibility is always WITHHELD; output is deterministic and inputs are not mutated', () => {
    const charts = [...Object.values(REPORT_BOTH_CHARTS).map((i) => castChart(i)), handChart({ menh: 1, stem: 'Đinh', stars: { menh: ['Tử Vi'] } })];
    for (const chart of charts) {
        const before = JSON.stringify(chart);
        const a = resolveReal(chart);
        const b = resolveReal(clone(chart));
        assert.equal(JSON.stringify(a), JSON.stringify(b));
        assert.equal(JSON.stringify(chart), before);
        assert.ok(isDeepFrozen(a));
        assert.equal(a.eligibility.status, 'WITHHELD');
        for (const ctx of a.contexts) {
            assert.equal(ctx.eligibility.status, 'WITHHELD');
            for (const c of ctx.candidates) assert.equal(c.eligibility.status, 'WITHHELD', c.id);
        }
    }
    assert.equal(JSON.stringify(REAL), JSON.stringify(PROFILE_FILE), 'evaluation leaves the committed profile unchanged');
});

test('real profile: the preview needs an own data property preview: true AND editorial text', () => {
    const chart = castChart(REPORT_BOTH_CHARTS['MX-01']);
    const matched = realCandidates(resolveReal(chart)).filter((c) => c.source === 'CONTEXTUAL' && c.result === 'MATCH').map((c) => c.id);
    assert.ok(matched.length >= 2);
    const editorial = Object.fromEntries(matched.map((id) => [id, `Đoạn biên tập nội bộ ${id}.`]));
    const texts = (res) => realCandidates(res).filter((c) => c.preview?.text).map((c) => c.id);
    assert.deepEqual(texts(resolveReal(chart, { editorial })), [], 'no preview flag');
    for (const preview of ['true', 1, false]) assert.deepEqual(texts(resolveReal(chart, { editorial, preview })), [], String(preview));
    const getter = { enabled: true, asIfEnabled: true, editorial };
    Object.defineProperty(getter, 'preview', { enumerable: true, get() { throw new Error('getter invoked'); } });
    assert.deepEqual(texts(resolveContextualInterpretation(chart, getter)), []);
    const noText = resolveReal(chart, { preview: true });
    assert.ok(matched.every((id) => realOf(noText, id).preview.status === 'EDITORIAL_UNAVAILABLE'));
    const on = resolveReal(chart, { preview: true, editorial });
    assert.deepEqual(texts(on).sort(), [...matched].sort());
    for (const id of matched) assert.deepEqual(realOf(on, id).preview, { editorialRef: id, status: 'INTERNAL_PREVIEW_NOT_RELEASED', text: editorial[id] });
    assert.ok(realCandidates(on).filter((c) => c.source === 'CONTEXTUAL' && c.result !== 'MATCH').every((c) => c.preview.text === null));
    // The dev CLI: the cohort chart path, and the editorial file shape b3.contextual-editorial-vi/2 keyed by candidate id.
    const edEntry = (id) => ({ polarity: realOf(resolveReal(chart), id).polarity, paragraphs: [`Một ${id}.`, 'Hai.'], conditionNote: 'Điều kiện.', attribution: 'Toàn Thư (J2).' });
    const doc = { schema: 'b3.contextual-editorial-vi/2', entries: Object.fromEntries(matched.map((id) => [id, edEntry(id)])) };
    const mapped = editorialFromDocument(doc);
    assert.equal(mapped.ok, true);
    assert.equal(mapped.editorial[matched[0]], `Một ${matched[0]}.\n\nHai.`);
    for (const bad of [{ ...doc, schema: 'b3.contextual-editorial-vi/1' }, { schema: doc.schema, entries: { [matched[0]]: { ...edEntry(matched[0]), paragraphs: [] } } },
        { schema: doc.schema, entries: { [matched[0]]: { paragraphs: ['x'] } } }, { schema: doc.schema, entries: { [matched[0]]: { ...edEntry(matched[0]), polarity: 'GOOD' } } },
        { schema: doc.schema, entries: { [matched[0]]: { ...edEntry(matched[0]), extra: 1 } } }, null]) assert.equal(editorialFromDocument(bad).ok, false);
    const cli = contextualPreview({ year: 1985, month: 7, day: 1, hourBranch: 4, gender: 1, preview: true }, { editorial: mapped.editorial });
    assert.equal(JSON.stringify(cli), JSON.stringify(resolveReal(chart, { preview: true, editorial: mapped.editorial })), 'clock hour 6 is hour-branch 4 (Mão)');
    const plain = contextualPreview({ year: 1985, month: 7, day: 1, hourBranch: 4, gender: 1, preview: false }, { editorial: mapped.editorial });
    assert.ok(!JSON.stringify(plain).includes('Một '), 'without --preview no text is passed');
    // --preview loads the committed V2 editorial file (inputs/editorial-vi.json) when present: every MATCH entry shows
    // its paragraphs; without the file every MATCH preview is EDITORIAL_UNAVAILABLE.
    const real = loadEditorial();
    assert.equal(real.ok, true, real.error);
    const filePreview = contextualPreview({ year: 1985, month: 7, day: 1, hourBranch: 4, gender: 1, preview: true });
    if (real.editorial) {
        assert.deepEqual(Object.keys(real.editorial).sort(), REAL.entries.map((e) => e.editorialRef).sort());
        for (const id of matched) assert.deepEqual(realOf(filePreview, id).preview, { editorialRef: id, status: 'INTERNAL_PREVIEW_NOT_RELEASED', text: real.editorial[id] });
    } else for (const id of matched) assert.deepEqual(realOf(filePreview, id).preview, { editorialRef: id, status: 'EDITORIAL_UNAVAILABLE', text: null });
    assert.ok(realCandidates(filePreview).every((c) => c.eligibility.status === 'WITHHELD'));
    assert.deepEqual(parseArgs(['--solar', '1985-07-01', '--hour', '4', '--gender', 'm']).args, { year: 1985, month: 7, day: 1, hourBranch: 4, gender: 1, preview: false });
    for (const argv of [['--solar', '1985-02-30', '--hour', '4', '--gender', 'm'], ['--solar', '1985-07-01', '--hour', '13', '--gender', 'm'], ['--solar', '1985-07-01', '--hour', '4', '--gender', 'x'], ['--solar', '1985-07-01', '--hour', '4', '--gender', 'm', '--listen']]) {
        assert.equal(parseArgs(argv).ok, false, argv.join(' '));
    }
});

// ================================================================ review fixes (Reviewer F1, Worker D F-6)

const { MALEFIC_STARS, TU_HOA_FORBIDDEN_OPS, namesMalefic } = await import('../src/knowledge/semantics/contextualProfile.js');
const { ANCHOR_NOT_PRESENT, CONTEXTUAL_RESOLVER_INTERNALS } = await import('../src/knowledge/semantics/contextualResolver.js');
const { lintContextualProfile } = await import('../src/knowledge/semantics/contextualQuality.js');

test('fix 1: a Tứ Hóa star is never a structural operand; Hóa Kỵ is named only through the tu_hoa leaf', () => {
    assert.ok(!MALEFIC_STARS.includes('hoa_ky'));
    const leaves = {
        star_present: { op: 'star_present', target: 'menh', starId: 'hoa_ky' }, star_absent: { op: 'star_absent', target: 'menh', starId: 'hoa_ky' },
        same_palace: { op: 'same_palace', target: 'menh', starIds: ['kinh_duong', 'hoa_ky'] }, tam_hop: { op: 'tam_hop', target: 'menh', starIds: ['hoa_loc'] },
        tam_phuong_tu_chinh: { op: 'tam_phuong_tu_chinh', target: 'menh', starIds: ['hoa_quyen'] }, opposite: { op: 'opposite', target: 'menh', starIds: ['hoa_khoa'] },
        nhi_hop: { op: 'nhi_hop', target: 'menh', starId: 'hoa_ky' }, flank_split: { op: 'flank_split', target: 'menh', starIds: ['hoa_ky', 'kinh_duong'] },
        brightness: { op: 'brightness', target: 'menh', star: 'hoa_ky', grades: ['H'] }
    };
    // host_stars takes main stars only, so a Tứ Hóa star there is already an invalid leaf.
    const hostStars = { op: 'host_stars', target: 'menh', stars: ['tu_vi', 'hoa_ky'], mode: 'includes' };
    assert.equal(validateContextualProfile(profileOf([entry('tu_vi', 'menh', 1, { condition: hostStars })])).ok, false);
    assert.deepEqual([...Object.keys(leaves).filter((k) => k !== 'brightness'), 'host_stars'].sort(), [...TU_HOA_FORBIDDEN_OPS].sort());
    for (const [op, leaf] of Object.entries(leaves)) {
        const blocked = op === 'brightness' ? { brightness: { status: 'BLOCKED', evidence: [0] } } : {};
        const asExclusion = entry('tu_vi', 'menh', 1, { exclusion: clone(leaf), qualifiers: quals(blocked) });
        assert.match(validateContextualProfile(profileOf([asExclusion])).errors.join(';'), /Tứ Hóa star \(category tu_hoa\) cannot be a structural operand/, `${op} in the exclusion`);
        const asCondition = entry('tu_vi', 'menh', 1, { condition: { op: 'and', items: [present('menh', 'tu_vi'), clone(leaf)] }, qualifiers: quals(blocked) });
        assert.match(validateContextualProfile(profileOf([asCondition])).errors.join(';'), /cannot be a structural operand/, `${op} in the condition`);
    }
    // The tu_hoa leaf is the way to name Hóa Kỵ (it abstains on a school-variant cell).
    const viaLeaf = entry('tu_vi', 'menh', 1, { exclusion: { op: 'tu_hoa', target: 'menh', star: 'thien_tuong', hoa: 'hoa_ky' }, qualifiers: quals({ tu_hoa: { status: 'ENCODED', evidence: [0] }, malefic: { status: 'ENCODED', evidence: [0] } }) });
    assert.equal(validateContextualProfile(profileOf([viaLeaf])).ok, true);
    // namesMalefic: placement leaves on the six sát, and tu_hoa hoa_ky; never star_absent, brightness or another hóa.
    assert.equal(namesMalefic({ op: 'tu_hoa', target: 'menh', star: 'thien_tuong', hoa: 'hoa_ky' }), true);
    assert.equal(namesMalefic({ op: 'tu_hoa', target: 'menh', star: 'thien_tuong', hoa: 'hoa_loc' }), false);
    assert.equal(namesMalefic({ op: 'same_palace', target: 'menh', starIds: ['tu_vi', 'kinh_duong'] }), true);
    assert.equal(namesMalefic({ op: 'star_absent', target: 'menh', starId: 'kinh_duong' }), false);
    assert.equal(namesMalefic({ op: 'brightness', target: 'menh', star: 'kinh_duong', grades: ['M'] }), false);
    // Linter: a favourable entry whose malefic is stated is satisfied by a tu_hoa Kỵ or a same_palace exclusion, not by Lộc.
    const fav = (exclusion, tuHoa) => entry('tu_vi', 'menh', 1, { exclusion, qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] }, ...(tuHoa ? { tu_hoa: { status: 'ENCODED', evidence: [0] } } : {}) }) });
    const ignores = (e) => lintContextualProfile(profileOf([{ ...e, enabled: false }])).findings.some((f) => f.code === 'FAVOURABLE_IGNORES_MALEFIC');
    assert.equal(ignores(fav({ op: 'tu_hoa', target: 'menh', star: 'thien_tuong', hoa: 'hoa_ky' }, true)), false);
    assert.equal(ignores(fav({ op: 'same_palace', target: 'menh', starIds: ['tu_vi', 'kinh_duong'] })), false);
    assert.equal(ignores(fav({ op: 'tu_hoa', target: 'menh', star: 'thien_tuong', hoa: 'hoa_loc' }, true)), true);
    // The committed profile names no Tứ Hóa star as an operand (it validates under the new rule).
    assert.equal(validateContextualProfile(PROFILE_FILE).ok, true);
});

test('fix 2: the anchor must be the root or a direct conjunct of a root and; a MATCH without the star is UNRESOLVED', () => {
    const under = (condition) => validateContextualProfile(profileOf([entry('tu_vi', 'menh', 1, { condition })]));
    assert.match(under({ op: 'or', items: [present('menh', 'tu_vi'), present('menh', 'thai_duong')] }).errors.join(';'), /root or a direct conjunct of a root and/);
    assert.equal(under({ op: 'and', items: [present('menh', 'thien_khoi'), { op: 'or', items: [present('menh', 'tu_vi'), present('menh', 'thai_duong')] }] }).ok, false, 'nested under or inside and');
    assert.equal(under({ op: 'and', items: [present('menh', 'thien_khoi'), { op: 'and', items: [present('menh', 'tu_vi')] }] }).ok, false, 'nested and');
    assert.equal(under(present('menh', 'tu_vi')).ok, true, 'root');
    assert.equal(under({ op: 'and', items: [present('menh', 'thien_khoi'), present('menh', 'tu_vi')] }).ok, true, 'direct conjunct');
    assert.equal(under({ op: 'host_stars', target: 'menh', stars: ['tu_vi'], mode: 'exact' }).ok, true);
    // Every committed entry has a direct anchor.
    assert.ok(REAL.entries.every((e) => { const c = e.condition; const own = (n) => n.target === e.palaceRole && [n.starId, ...(n.starIds || []), ...(n.stars || [])].includes(e.starId); return own(c) || (c.op === 'and' && c.items.some(own)); }));
    // Run-time invariant behind the validator.
    const { applyAnchorInvariant } = CONTEXTUAL_RESOLVER_INTERNALS;
    const core = { result: 'MATCH', reasons: ['CONDITION_MET'], parts: { condition: null, exclusion: null, intensifier: null } };
    assert.equal(applyAnchorInvariant(core, 'MATCH'), core);
    for (const present of ['NO_MATCH', 'UNRESOLVED', null]) {
        const r = applyAnchorInvariant(core, present);
        assert.deepEqual([r.result, r.reasons], ['UNRESOLVED', [ANCHOR_NOT_PRESENT, 'CONDITION_MET', 'FAIL_CLOSED']], String(present));
    }
    const nm = { result: 'NO_MATCH', reasons: ['CONDITION_NOT_MET'], parts: core.parts };
    assert.equal(applyAnchorInvariant(nm, 'NO_MATCH'), nm, 'only a MATCH is guarded');
    // On real charts every contextual MATCH has its star present.
    for (const input of Object.values(REPORT_BOTH_CHARTS)) {
        const res = resolveReal(castChart(input));
        for (const ctx of res.contexts) for (const id of ctx.matched) if (id.startsWith('CSI-')) assert.equal(ctx.starPresent, 'MATCH', id);
    }
});

test('fix 3: a caller-supplied profile is reported as overridden; committedEnabled comes from the committed profile', () => {
    const def = resolveContextualInterpretation(CHART, { enabled: true });
    assert.deepEqual([def.sources.contextual.overridden, def.sources.contextual.matchesCommitted, def.sources.domain.overridden], [false, true, false]);
    assert.match(def.sources.contextual.profileSha256, /^[0-9a-f]{64}$/);
    // The committed profile supplied again is overridden but matches the committed sha (key and entry order do not matter).
    const again = clone(PROFILE_FILE);
    again.entries.reverse();
    const same = resolveContextualInterpretation(CHART, { enabled: true, profiles: { contextual: again } });
    assert.deepEqual([same.sources.contextual.overridden, same.sources.contextual.matchesCommitted, same.sources.contextual.profileSha256], [true, true, def.sources.contextual.profileSha256]);
    // A supplied entry that claims enabled: true is evaluated, but reported committedEnabled false (it is not committed).
    const supplied = resolve(CHART, [entry('tu_vi', TV, 1)]);
    assert.equal(supplied.sources.contextual.overridden, true);
    assert.equal(supplied.sources.contextual.matchesCommitted, false);
    const c = candidateOf(supplied, `CSI-v1-tu_vi-${TV}-01`);
    assert.deepEqual([c.result, c.committedEnabled], ['MATCH', false]);
    assert.ok(c.eligibility.reasons.includes('ENTRY_DISABLED_IN_PROFILE'));
    // A supplied copy of a committed entry, enabled, is still committedEnabled false (the committed one is disabled).
    const realCopy = clone(PROFILE_FILE);
    realCopy.entries.forEach((e) => { e.enabled = true; });
    const enabledCopy = resolveContextualInterpretation(castChart(REPORT_BOTH_CHARTS['MX-01']), { enabled: true, profiles: { contextual: realCopy } });
    assert.ok(realCandidates(enabledCopy).filter((x) => x.source === 'CONTEXTUAL').every((x) => x.committedEnabled === false));
});

test('fix 4: asIfEnabled has an effect only as an own enumerable data property exactly true (mutant M12)', () => {
    const chart = castChart(REPORT_BOTH_CHARTS['MX-01']);
    const contextualResults = (res) => new Set(realCandidates(res).filter((c) => c.source === 'CONTEXTUAL').map((c) => c.result));
    const inherited = Object.assign(Object.create({ asIfEnabled: true }), { enabled: true });
    const nonEnumerable = Object.defineProperty({ enabled: true }, 'asIfEnabled', { value: true, enumerable: false });
    const getter = Object.defineProperty({ enabled: true }, 'asIfEnabled', { enumerable: true, get() { throw new Error('getter invoked'); } });
    for (const options of [{ enabled: true, asIfEnabled: 1 }, { enabled: true, asIfEnabled: 'true' }, { enabled: true, asIfEnabled: {} }, inherited, nonEnumerable, getter]) {
        let res;
        assert.doesNotThrow(() => { res = resolveContextualInterpretation(chart, options); });
        assert.equal(res.options.asIfEnabled, false);
        assert.deepEqual([...contextualResults(res)], ['DISABLED']);
    }
    const on = resolveContextualInterpretation(chart, { enabled: true, asIfEnabled: true });
    assert.equal(on.options.asIfEnabled, true);
    assert.ok(contextualResults(on).has('MATCH') && !contextualResults(on).has('DISABLED'));
});

test('fix 5: a claim whose binding is not verified is UNRESOLVED with CLAIM_BINDING_UNVERIFIED (mutant M19)', () => {
    const { claimRecord } = CONTEXTUAL_RESOLVER_INTERNALS;
    const claim = CONTEXTUAL_SOURCES.claims[0];
    const stub = (layers, eligible = false, reasons = ['binding_not_verified']) => [{ thanOverlay: false, functionId: claim.palace, claimApplicability: [{ claimId: claim.claimId, eligible, reasons, layers }] }];
    const unverified = claimRecord(claim, stub({ interpretationBinding: 'unverified', runtimeConditions: 'evaluated' }));
    assert.equal(unverified.result, 'UNRESOLVED');
    assert.deepEqual(unverified.unresolvedRequirements.map((r) => r.code), ['CLAIM_BINDING_UNVERIFIED']);
    assert.ok(unverified.reasons.includes('FAIL_CLOSED') && unverified.reasons.includes('CLAIM_BINDING_NOT_VERIFIED'));
    assert.ok(unverified.eligibility.reasons.includes('UNRESOLVED_FAIL_CLOSED'));
    const notEvaluated = claimRecord(claim, stub({ interpretationBinding: 'verified', runtimeConditions: 'not_evaluated' }, false, ['conditions_not_evaluated']));
    assert.deepEqual([notEvaluated.result, notEvaluated.unresolvedRequirements.map((r) => r.code)], ['UNRESOLVED', ['CLAIM_CONDITIONS_NOT_EVALUATED']]);
    const verifiedNo = claimRecord(claim, stub({ interpretationBinding: 'verified', runtimeConditions: 'evaluated' }, false, ['condition_not_met']));
    assert.deepEqual([verifiedNo.result, verifiedNo.unresolvedRequirements], ['NO_MATCH', []]);
    assert.equal(claimRecord(claim, stub({ interpretationBinding: 'verified', runtimeConditions: 'evaluated' }, true, [])).result, 'MATCH');
    assert.equal(claimRecord(claim, null).result, 'UNRESOLVED', 'no gate: fail closed');
});

test('fix 7 (F-6): a declared SOURCE_CONFLICT dispute between two matched candidates is a conflict whatever their valence', () => {
    const base = (nn, over) => entry('tu_vi', TV, nn, { scope: `SCOPE_${nn}`, ...over });
    const id = (nn) => `CSI-v1-tu_vi-${TV}-0${nn}`;
    const run = (entries) => contextOf(resolve(CHART, entries), TV, 'tu_vi').conflicts;
    const dispute = (nn, code = 'SOURCE_CONFLICT') => ({ disputes: [{ code, against: id(nn), evidence: [0] }] });
    // MIXED vs FAVOURABLE never forms OPPOSITE_VALENCE; the declared dispute makes it a conflict.
    assert.deepEqual(run([base(1, dispute(2)), base(2, { valence: 'MIXED' })]).map((k) => [k.kind, k.candidateIds, k.explained, k.resolution]),
        [['DECLARED_DISPUTE', [id(1), id(2)], true, { mode: 'REPORT_BOTH_WITH_CONFLICT', winner: null, suppressed: [] }]]);
    // Either direction; NEUTRAL too.
    assert.equal(run([base(1), base(2, { valence: 'NEUTRAL', ...dispute(1) })])[0].kind, 'DECLARED_DISPUTE');
    // Another dispute code, or no dispute: no conflict.
    assert.deepEqual(run([base(1, dispute(2, 'READING_DISPUTE')), base(2, { valence: 'MIXED' })]), []);
    assert.deepEqual(run([base(1), base(2, { valence: 'MIXED' })]), []);
    // Not double-reported: an opposite-valence pair stays OPPOSITE_VALENCE (explained); a shared group stays MUTUAL_EXCLUSION.
    assert.deepEqual(run([base(1, dispute(2)), base(2, { valence: 'UNFAVOURABLE' })]).map((k) => [k.kind, k.explained]), [['OPPOSITE_VALENCE', true]]);
    assert.deepEqual(run([base(1, { ...dispute(2), mutualExclusionGroup: 'MX-a' }), base(2, { valence: 'MIXED', mutualExclusionGroup: 'MX-a' })]).map((k) => k.kind), ['MUTUAL_EXCLUSION']);
    // A group of three covers each of its pairs.
    assert.deepEqual(run([base(1, { ...dispute(3), mutualExclusionGroup: 'MX-a' }), base(2, { mutualExclusionGroup: 'MX-a' }), base(3, { valence: 'MIXED', mutualExclusionGroup: 'MX-a' })]).map((k) => k.kind), ['MUTUAL_EXCLUSION']);
    // A non-matching side is no conflict.
    assert.deepEqual(run([base(1, dispute(2)), base(2, { valence: 'MIXED', condition: { op: 'and', items: [present(TV, 'tu_vi'), present(TV, 'that_sat')] } })]), []);
});

// ================================================================ V2 behaviour (policy OD-INTERP-01; SYNTHETIC entries)
//
// CHART (1990-03-15, clock hour 6, male; natal stem Canh): Mệnh at Tí holds Tử Vi and Linh Tinh; Tật Ách at Mùi holds
// Cự Môn, Thiên Đồng, Đà La and Hóa Kỵ; Tài Bạch at Thân holds Vũ Khúc and Thiên Tướng; Quan Lộc at Thìn holds Thiên
// Phủ and Liêm Trinh. Each expectation is reasoned from that layout and the entry's tree.

const { topicExclusionFindings } = await import('../src/knowledge/semantics/contextualQuality.js');
const and = (...items) => ({ op: 'and', items });
const branch = (target, branchIds) => ({ op: 'branch', target, branchIds });
const stem = (stems) => ({ op: 'birth_stem', stems });
const STEM_Q = quals({ birth_stem: { status: 'ENCODED', evidence: [0] } });
const labelsOfRecord = (c) => ({ classification: c.classification, polarity: c.polarity, publicationRestriction: c.publicationRestriction, claimRef: c.claimRef });

test('V2 labels: every contextual record carries classification, polarity, publicationRestriction and claimRef; claims and domain candidates carry null', () => {
    assert.equal(TV, 'menh');
    const restricted = { code: 'KIN', note: 'Kin reading; the existing release restriction applies (policy §4).' };
    const entries = [entry('tu_vi', TV, 1, { claimRef: 'CLM-tu_vi-menh-a' }), entry('tu_vi', TV, 2, { valence: 'UNFAVOURABLE', scope: 'SCOPE_2', classification: 'POLICY_RESTRICTED_FROM_PUBLICATION', publicationRestriction: restricted })];
    const res = resolve(CHART, entries, { asIfEnabled: true });
    assert.equal(res.ok, true, res.errors.join('; '));
    assert.equal(res.version, 'contextual-resolver/v2');
    assert.deepEqual(labelsOfRecord(candidateOf(res, entries[0].entryId)), { classification: 'ELIGIBLE_CONTEXTUAL_CANDIDATE', polarity: 'TRADITIONAL_FAVOURABLE', publicationRestriction: null, claimRef: 'CLM-tu_vi-menh-a' });
    const r = candidateOf(res, entries[1].entryId);
    assert.deepEqual(labelsOfRecord(r), { classification: 'POLICY_RESTRICTED_FROM_PUBLICATION', polarity: 'TRADITIONAL_UNFAVOURABLE', publicationRestriction: restricted, claimRef: 'CLM-synthetic' });
    // The restriction is a release-gate flag: WITHHELD with its reason; the result is the same as without it.
    assert.equal(r.result, 'MATCH');
    assert.equal(r.eligibility.status, 'WITHHELD');
    assert.ok(r.eligibility.reasons.includes('PUBLICATION_RESTRICTED_KIN'));
    assert.deepEqual(r.eligibility.reasons, [...r.eligibility.reasons].sort());
    assert.ok(!candidateOf(res, entries[0].entryId).eligibility.reasons.some((x) => x.startsWith('PUBLICATION_RESTRICTED_')));
    const unrestricted = candidateOf(resolve(CHART, [entries[0], { ...clone(entries[1]), classification: 'ELIGIBLE_CONTEXTUAL_CANDIDATE', publicationRestriction: null }], { asIfEnabled: true }), entries[1].entryId);
    assert.deepEqual([unrestricted.result, unrestricted.reasons, unrestricted.trace], [r.result, r.reasons, r.trace], 'labels never change evaluation');
    for (const c of res.contexts.flatMap((x) => x.candidates).filter((x) => x.source !== 'CONTEXTUAL')) {
        assert.deepEqual(labelsOfRecord(c), { classification: null, polarity: null, publicationRestriction: null, claimRef: null }, c.id);
    }
    // Every committed entry is reported with its committed labels (DISABLED without asIfEnabled, still labelled).
    const committed = resolveContextualInterpretation(CHART, { enabled: true });
    for (const e of DEFAULT_CONTEXTUAL_PROFILE.entries) {
        const c = candidateOf(committed, e.entryId);
        assert.deepEqual(labelsOfRecord(c), { classification: e.classification, polarity: e.polarity, publicationRestriction: e.publicationRestriction, claimRef: e.claimRef }, e.entryId);
        if (e.publicationRestriction) assert.ok(c.eligibility.reasons.includes(`PUBLICATION_RESTRICTED_${e.publicationRestriction.code}`), e.entryId);
    }
    // Validation messages name the rule.
    const msg = (e) => validateContextualProfile(profileOf([e])).errors.join(';');
    assert.match(msg(entry('tu_vi', 'menh', 1, { valence: 'UNFAVOURABLE', polarity: 'TRADITIONAL_FAVOURABLE' })), /polarity TRADITIONAL_FAVOURABLE disagrees with valence UNFAVOURABLE/);
    assert.match(msg(entry('tu_vi', 'menh', 1, { classification: 'OPERAND_BLOCKED' })), /carries no entry/);
    assert.match(msg(entry('tu_vi', 'menh', 1, { publicationRestriction: { code: 'FATE', note: 'x' } })), /publicationRestriction must be null or \{code: KIN\|HEALTH\|LONGEVITY\|FERTILITY/);
    assert.match(msg(entry('tu_vi', 'menh', 1, { classification: 'POLICY_RESTRICTED_FROM_PUBLICATION' })), /needs a publicationRestriction/);
    // The research class is the spec's judgement: tree / class disagreements are review notes, never validation errors.
    const notes = (over) => { const e = entry('tu_vi', 'menh', 1, over); assert.equal(validateContextualProfile(profileOf([e])).ok, true, JSON.stringify(over)); return classificationNotes(e); };
    assert.deepEqual(notes({ classification: 'ELIGIBLE_CONTEXTUAL_CANDIDATE', condition: and(present('menh', 'tu_vi'), { op: 'unresolved', operand: 'formation' }) }), ['ELIGIBLE_WITH_UNEVALUABLE_CONDITION']);
    assert.deepEqual(notes({ classification: 'ELIGIBLE_CONTEXTUAL_CANDIDATE', exclusion: { op: 'and', items: [present('menh', 'kinh_duong'), { op: 'unresolved', operand: 'formation' }] }, qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) }), ['ELIGIBLE_WITH_UNEVALUABLE_EXCLUSION']);
    assert.deepEqual(notes({ classification: 'CONDITIONAL_CANDIDATE' }), ['CONDITIONAL_WITHOUT_UNRESOLVED_OPERAND']);
    assert.deepEqual(notes({ classification: 'SOURCE_DISPUTED' }), ['SOURCE_DISPUTED_WITHOUT_ENTRY_DISPUTE']);
    assert.deepEqual(notes({}), []);
    // V1 and V2 ids, Thiên Đồng included.
    assert.equal(validateContextualProfile(profileOf([entry('thien_dong', 'tat_ach', 1, { entryId: 'CSI-v2-thien_dong-tat_ach-01' }), entry('thien_dong', 'tat_ach', 1)])).ok, true, 'a v1 and a v2 id with the same tail are different ids');
});

test('V2: a strong favourable source reading is retained (MATCH, polarity intact, no topic suppression)', () => {
    // A noble / wealthy grade valid only at Tí for the listed stems; the chart is Canh at Tí.
    const e = entry('tu_vi', TV, 1, { scope: 'NOBLE_AND_WEALTHY_GRADE', sensitivity: { level: 'HIGH', codes: ['STATUS_RANK', 'WEALTH_GRADE'] }, condition: and(present(TV, 'tu_vi'), branch(TV, [1]), stem(['Đinh', 'Kỷ', 'Canh'])), qualifiers: STEM_Q });
    const c = candidateOf(resolve(CHART, [e], { asIfEnabled: true }), e.entryId);
    assert.deepEqual([c.result, c.valence, c.polarity, c.classification], ['MATCH', 'FAVOURABLE', 'TRADITIONAL_FAVOURABLE', 'ELIGIBLE_CONTEXTUAL_CANDIDATE']);
    assert.deepEqual(c.eligibility, { status: 'WITHHELD', reasons: ['CONTEXTUAL_ENTRY_PROVISIONAL', 'ENTRY_DISABLED_IN_PROFILE', 'INTERNAL_RESOLVER_ONLY', 'NO_PUBLICATION_OR_RELEASE_GRANT'] }, 'withheld for the release gates only, not for its topic');
});

test('V2: a strong unfavourable source reading is retained (MATCH with its polarity; a short-life symbol carries LONGEVITY, not an exclusion)', () => {
    // Tử Vi with a sát in Mệnh (Linh Tinh is in Mệnh): the unfavourable clause IS the malefic case.
    const e = entry('tu_vi', TV, 1, { valence: 'UNFAVOURABLE', scope: 'SHORT_LIFE_SYMBOL', classification: 'POLICY_RESTRICTED_FROM_PUBLICATION', publicationRestriction: { code: 'LONGEVITY', note: '夭 symbolism; existing release restriction.' },
        sensitivity: { level: 'HIGH', codes: ['LONGEVITY_SYMBOL'] }, condition: and(present(TV, 'tu_vi'), { op: 'or', items: [present(TV, 'linh_tinh'), present(TV, 'hoa_tinh')] }), qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) });
    const res = resolve(CHART, [e], { asIfEnabled: true });
    const c = candidateOf(res, e.entryId);
    assert.deepEqual([c.result, c.polarity, c.publicationRestriction.code], ['MATCH', 'TRADITIONAL_UNFAVOURABLE', 'LONGEVITY']);
    assert.ok(contextOf(res, TV, 'tu_vi').matched.includes(e.entryId));
    assert.ok(c.eligibility.reasons.includes('PUBLICATION_RESTRICTED_LONGEVITY') && c.eligibility.status === 'WITHHELD');
    // The linter: no profile blocker; FAVOURABLE_IGNORES_MALEFIC does not apply to an unfavourable reading.
    assert.deepEqual(lintContextualProfile(profileOf([{ ...e, enabled: false }])).findings.filter((f) => f.severity === 'BLOCKER'), []);
});

test('V2: a moral description is not excluded for its topic; a topic exclusion reason is a blocker', () => {
    const e = entry('tu_vi', TV, 1, { valence: 'UNFAVOURABLE', scope: 'CHARACTER_CRAFTY', sensitivity: { level: 'HIGH', codes: ['CHARACTER_JUDGEMENT'] }, condition: and(present(TV, 'tu_vi'), present(TV, 'linh_tinh')) });
    assert.equal(validateContextualProfile(profileOf([e])).ok, true);
    assert.equal(candidateOf(resolve(CHART, [e], { asIfEnabled: true }), e.entryId).result, 'MATCH');
    // A spec excluded for a topic (the revoked V1 ruling) is TOPIC_EXCLUSION_REASON; an evidence reason is not; history is not read.
    const doc = { candidates: [
        { id: 'CSI-v1-tu_vi-menh-90', classification: 'EXCLUDED', exclusionReason: { code: 'SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT' } },
        { id: 'CSI-v1-tu_vi-menh-91', classification: 'EVIDENCE_INSUFFICIENT', blockReason: { code: 'INSUFFICIENT_TEXT' } },
        { id: 'CSI-v1-tu_vi-menh-92', classification: 'ELIGIBLE_CONTEXTUAL_CANDIDATE', v1ExclusionReason: { code: 'SENSITIVITY_KIN_COUNT' } },
        { id: 'CSI-v1-tu_vi-menh-93', classification: 'OPERAND_BLOCKED', reasonCodes: ['BLOCKED_OPERAND_BRIGHTNESS', 'MORAL_JUDGEMENT'] }
    ] };
    const f = topicExclusionFindings(doc);
    assert.equal(f.ok, true);
    assert.deepEqual(f.findings.map((x) => [x.code, x.severity, x.entryIds[0], x.detail.reasonCode]), [
        ['TOPIC_EXCLUSION_REASON', 'BLOCKER', 'CSI-v1-tu_vi-menh-90', 'SENSITIVITY_CHARACTER_OR_FATE_JUDGEMENT'], ['TOPIC_EXCLUSION_REASON', 'BLOCKER', 'CSI-v1-tu_vi-menh-93', 'MORAL_JUDGEMENT']]);
});

test('V2: a personality reading is eligible when sourced; fate imagery is not automatically suppressed', () => {
    const temperament = entry('tu_vi', TV, 1, { valence: 'NEUTRAL', scope: 'TEMPERAMENT', sensitivity: { level: 'LOW', codes: ['PERSONALITY'] } });
    const monastic = entry('tu_vi', TV, 2, { valence: 'MIXED', scope: 'MONASTIC_SOLITARY', sensitivity: { level: 'MEDIUM', codes: ['FATE_IMAGERY'] }, condition: and(present(TV, 'tu_vi'), present(TV, 'linh_tinh')) });
    const res = resolve(CHART, [temperament, monastic], { asIfEnabled: true });
    assert.equal(res.ok, true, res.errors.join('; '));
    assert.deepEqual([candidateOf(res, temperament.entryId).result, candidateOf(res, temperament.entryId).classification], ['MATCH', 'ELIGIBLE_CONTEXTUAL_CANDIDATE']);
    assert.deepEqual([candidateOf(res, monastic.entryId).result, candidateOf(res, monastic.entryId).polarity, candidateOf(res, monastic.entryId).publicationRestriction], ['MATCH', 'MIXED', null]);
    // Fate is no publication restriction code (the closed set is KIN, HEALTH, LONGEVITY, FERTILITY).
    assert.equal(validateContextualProfile(profileOf([{ ...monastic, publicationRestriction: { code: 'FATE', note: 'x' } }])).ok, false);
});

test('V2: conditions prevent over-broad matching; missing preconditions give UNRESOLVED, never a guess', () => {
    const at = (nn, condition, over = {}) => entry('tu_vi', TV, nn, { scope: `SCOPE_${nn}`, condition, ...over });
    const entries = [
        at(1, and(present(TV, 'tu_vi'), stem(['Đinh', 'Kỷ'])), { qualifiers: STEM_Q }), // the chart is Canh
        at(2, and(present(TV, 'tu_vi'), branch(TV, [7]))), // Mệnh is at Tí
        at(3, { op: 'same_palace', target: TV, starIds: ['tu_vi', 'thien_phu'] }, { qualifiers: quals({ coHost: { status: 'ENCODED', evidence: [0] } }) }), // Thiên Phủ is in Quan Lộc
        at(4, and(present(TV, 'tu_vi'), stem(['Canh'])), { qualifiers: STEM_Q }),
        at(5, and(present(TV, 'tu_vi'), { op: 'unresolved', operand: 'formation' }))
    ];
    const res = resolve(CHART, entries, { asIfEnabled: true });
    assert.deepEqual(entries.map((e) => candidateOf(res, e.entryId).result), ['NO_MATCH', 'NO_MATCH', 'NO_MATCH', 'MATCH', 'UNRESOLVED']);
    assert.deepEqual(candidateOf(res, entries[4].entryId).unresolvedRequirements.map((r) => r.code), ['FORMATION_PLACEHOLDER']);
    assert.equal(candidateOf(res, entries[4].entryId).classification, 'CONDITIONAL_CANDIDATE');
    // No natal stem: the stem condition is UNRESOLVED (BIRTH_STEM_MISSING), not NO_MATCH and not MATCH.
    const noLunar = clone(CHART);
    delete noLunar.lunar;
    const r2 = resolve(noLunar, entries, { asIfEnabled: true });
    for (const e of [entries[0], entries[3]]) {
        const c = candidateOf(r2, e.entryId);
        assert.deepEqual([c.result, c.unresolvedRequirements.map((x) => x.code)], ['UNRESOLVED', ['BIRTH_STEM_MISSING']], e.entryId);
    }
    assert.equal(candidateOf(r2, entries[1].entryId).result, 'NO_MATCH', 'a determinate branch stays determinate');
});

test('V2: a source conflict stays visible; brightness and Tứ Hóa school disagreements are not silently resolved', () => {
    const id = (nn) => `CSI-v1-tu_vi-${TV}-0${nn}`;
    const a = entry('tu_vi', TV, 1, { scope: 'SCOPE_1', classification: 'SOURCE_DISPUTED', disputes: [{ code: 'SOURCE_CONFLICT', against: id(2), evidence: [0] }] });
    const b = entry('tu_vi', TV, 2, { scope: 'SCOPE_2', valence: 'MIXED', classification: 'SOURCE_DISPUTED', disputes: [{ code: 'SOURCE_CONFLICT', against: id(1), evidence: [0] }] });
    let res = resolve(CHART, [a, b], { asIfEnabled: true });
    const ctx = contextOf(res, TV, 'tu_vi');
    assert.deepEqual(ctx.matched, [id(1), id(2)], 'both sides are kept');
    assert.deepEqual(ctx.conflicts.map((k) => [k.kind, k.candidateIds, k.resolution]), [['DECLARED_DISPUTE', [id(1), id(2)], { mode: 'REPORT_BOTH_WITH_CONFLICT', winner: null, suppressed: [] }]]);
    assert.ok(ctx.candidates.filter((c) => c.source === 'CONTEXTUAL').every((c) => c.classification === 'SOURCE_DISPUTED' && c.disputes.length === 1));
    // Brightness: never evaluated (no approved profile). Tứ Hóa: at Canh the Ming table gives Kỵ to Thiên Tướng and the
    // other tables to Thiên Đồng, so "Thiên Đồng Hóa Kỵ in Tật Ách" is a school variant: UNRESOLVED with each table's outcome.
    const bright = entry('thien_dong', 'tat_ach', 1, { entryId: 'CSI-v2-thien_dong-tat_ach-01', condition: and(present('tat_ach', 'thien_dong'), { op: 'brightness', target: 'tat_ach', star: 'thien_dong', grades: ['H'] }), qualifiers: quals({ brightness: { status: 'BLOCKED', evidence: [0] } }) });
    const ky = entry('thien_dong', 'tat_ach', 2, { entryId: 'CSI-v2-thien_dong-tat_ach-02', valence: 'UNFAVOURABLE', condition: and(present('tat_ach', 'thien_dong'), { op: 'tu_hoa', target: 'tat_ach', star: 'thien_dong', hoa: 'hoa_ky' }), qualifiers: quals({ tu_hoa: { status: 'ENCODED', evidence: [0] } }) });
    res = resolve(CHART, [bright, ky], { asIfEnabled: true });
    const cb = candidateOf(res, bright.entryId);
    assert.deepEqual([cb.result, cb.unresolvedRequirements.map((r) => r.code), cb.classification], ['UNRESOLVED', ['BRIGHTNESS_UNAPPROVED'], 'CONDITIONAL_CANDIDATE']);
    const ck = candidateOf(res, ky.entryId);
    assert.deepEqual([ck.result, ck.unresolvedRequirements.map((r) => r.code)], ['UNRESOLVED', ['TU_HOA_SCHOOL_VARIANT']]);
    const outcomes = Object.values(ck.trace.condition.details.find((d) => d.op === 'tu_hoa').outcomes);
    assert.ok(outcomes.includes('MATCH') && outcomes.includes('NO_MATCH'), 'the disagreeing tables are both reported');
});

test('V2: no MATCH when the star is absent; exclusions block wrong matches', () => {
    const absent = entry('tu_vi', 'tai_bach', 1);
    const excluded = entry('tu_vi', TV, 1, { exclusion: { op: 'or', items: [present(TV, 'kinh_duong'), present(TV, 'linh_tinh')] }, qualifiers: quals({ malefic: { status: 'ENCODED', evidence: [0] } }) });
    const res = resolve(CHART, [absent, excluded], { asIfEnabled: true });
    assert.equal(candidateOf(res, absent.entryId).result, 'NO_MATCH');
    assert.equal(contextOf(res, 'tai_bach', 'tu_vi').starPresent, 'NO_MATCH');
    const x = candidateOf(res, excluded.entryId);
    assert.deepEqual([x.result, x.exclusionsFired], ['EXCLUDED', ['$.items[1]']]);
    assert.ok(!contextOf(res, TV, 'tu_vi').matched.includes(excluded.entryId));
});

test('V2: no public leak; chart and calendar behaviour unchanged', () => {
    // The public pipeline output names no contextual id, label or restriction (see also the isolation test).
    const reading = JSON.stringify(interpretChart(CHART));
    for (const token of ['CSI-v1-', 'CSI-v2-', 'CLM-', 'PUBLICATION_RESTRICTED', 'TRADITIONAL_FAVOURABLE', 'TRADITIONAL_UNFAVOURABLE', 'CONDITIONAL_CANDIDATE', 'internal-contextual-resolver']) {
        assert.ok(!reading.includes(token), token);
    }
    // Running the resolver changes neither the chart nor the pipeline output.
    const before = JSON.stringify(CHART);
    resolveContextualInterpretation(CHART, { enabled: true, asIfEnabled: true, preview: true, editorial: Object.fromEntries(DEFAULT_CONTEXTUAL_PROFILE.entries.map((e) => [e.editorialRef, 'x'])) });
    assert.equal(JSON.stringify(CHART), before);
    assert.equal(JSON.stringify(interpretChart(CHART)), reading);
    // Calendar and chart casting: fixed values from the engine; only OD-CALC-LH-01 changed a cast since this sprint.
    assert.deepEqual(CHART.lunar, { lunarDay: 19, lunarMonth: 2, lunarYear: 1990, canIndex: 6, chiIndex: 7, canName: 'Canh', chiName: 'Ngọ', isLeapMonth: false });
    const shas = [{ year: 1990, month: 3, day: 15, hour: 6, gender: 1 }, { year: 1986, month: 7, day: 15, hour: 12, gender: -1 }, { year: 2024, month: 2, day: 10, hour: 0, gender: 1 }].map((i) => sha256(JSON.stringify(castChart(i))));
    assert.deepEqual(shas, ['e32629bb8020a015c698145b93458f43f96bacae9ac71dfb9141a724a92f7ff7', 'e8524e8339d91d61fa4a5949a66b253960a814404080e4615b9846e2542ca5d9', 'b3a26cfdabcbf2326f00fc5369dfa04c37fe8ca527a5987d74b654c6f0714746']);
    // 1990 is a Canh year: OD-CALC-LH-01 moved only its Lưu Hà. Cast with the legacy table, the chart is the earlier pin.
    const l = solarToLunar(15, 3, 1990);
    const legacy = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(6), 1, l.isLeapMonth, { luuHaTable: 'b3-legacy-initial' }) });
    assert.equal(sha256(JSON.stringify(legacy)), '2a9b4f5785f5048ff3f537d4e90f321c06833c1c5ab09ee5a20d6268e2ff0716');
});

test('native_sex leaf (Reviewer D H1): a 男命 / 女命 condition validates in a v2 profile, evaluates on the chart gender, and is UNRESOLVED without one', () => {
    const verse = (sex, nn) => entry('tu_vi', TV, nn, { scope: `SEX_${nn}`, condition: and(present(TV, 'tu_vi'), { op: 'native_sex', sex }) });
    const entries = [verse('male', 1), verse('female', 2)];
    assert.equal(validateContextualProfile(profileOf(entries)).ok, true);
    assert.equal(validateContextualProfile(profileOf([verse('Nam', 3)])).ok, false, 'strict leaf grammar');
    const res = resolve(CHART, entries, { asIfEnabled: true });
    assert.equal(res.chart.nativeSexStatus, 'KNOWN', 'the cohort chart carries the gender through amDuong');
    assert.deepEqual(entries.map((e) => candidateOf(res, e.entryId).result), ['MATCH', 'NO_MATCH'], 'CHART is male');
    const female = castChart({ year: 1990, month: 3, day: 15, hour: 6, gender: -1 });
    const rf = resolve(female, entries, { asIfEnabled: true });
    assert.deepEqual(entries.map((e) => candidateOf(rf, e.entryId)?.result), ['NO_MATCH', 'MATCH']);
    const unknown = clone(CHART);
    unknown.amDuong = null;
    const ru = resolve(unknown, entries, { asIfEnabled: true });
    assert.equal(ru.chart.nativeSexStatus, 'MISSING');
    for (const e of entries) assert.deepEqual([candidateOf(ru, e.entryId).result, candidateOf(ru, e.entryId).unresolvedRequirements.map((r) => r.code)], ['UNRESOLVED', ['NATIVE_SEX_MISSING']]);
});

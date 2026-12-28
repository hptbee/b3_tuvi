// Internal tests for backend/src/knowledge/semantics/contradictionDiagnostics.js and the proposed
// relation data docs/knowledge/claim-relations.proposed.json
// (docs/engineering/semantic-engine/C_CONTRADICTION.md). Nothing here is wired into the pipeline.
// Expected values come from docs/engineering/CLAIM_SEMANTICS_CONTRACT.md machine blocks,
// CLAIM_QUALITY_AUDIT figures and fixed synthetic inputs; the function under test is never its own oracle.
//   (a) schema accept/reject table
//   (b) diagnoseCoFiring on synthetic inputs
//   (c) the proposed file validates and covers every section 7 candidate once
//   (d) section 7 tuples reproduce the documented co-fire through the real eligibility machinery
//   (e) 1152 cohort charts: activeEffect NONE everywhere; documented co-fire counts
//   (f) pipeline output is byte-identical with and without loading the proposed file
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { FORMULAS } from '../src/data/formulaV1.mjs';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { fixedCoverageInputs } from '../scripts/interpretationApplicability.mjs';
import {
    RELATION_STATES, INACTIVE_ONLY_STATES, RELATION_DECLARATION_VERSION, MAX_FIRINGS, validateRelationDeclaration, diagnoseCoFiring, validateProposedRelations
} from '../src/knowledge/semantics/contradictionDiagnostics.js';

const ROOT = new URL('../../', import.meta.url);
const BACKEND = new URL('../', import.meta.url);
const PROPOSED_PATH = 'docs/knowledge/claim-relations.proposed.json';
const readText = (ref) => readFileSync(new URL(ref, ROOT), 'utf8');
const PROPOSED = JSON.parse(readText(PROPOSED_PATH));
const CLAIMS = claimsDoc.claims;
const KNOWN = CLAIMS.map((c) => c.claimId);
const CONTRACT_DOC = readText('docs/engineering/CLAIM_SEMANTICS_CONTRACT.md');

function machineBlock(name) {
    const at = CONTRACT_DOC.indexOf(`<!-- machine:${name} -->`);
    assert.notEqual(at, -1, name);
    return JSON.parse(/```json\r?\n([\s\S]*?)\r?\n```/.exec(CONTRACT_DOC.slice(at))[1]);
}
function cast([year, month, day, hour, gender]) {
    const l = solarToLunar(day, month, year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth) });
}
// Firing set of one chart from the existing eligibility machinery (physical palaces only).
function firingsOf(analysis) {
    return analysis.statements.filter((s) => !s.thanOverlay).flatMap((s) => s.claimApplicability
        .filter((g) => g.eligible && KNOWN.includes(g.claimId)).map((g) => ({ claimId: g.claimId, palace: s.functionId })));
}

const A = 'interp-quanshu-tai-bach-tu-vi-four-adverse-host';
const B = 'interp-quanshu-tai-tuvi-pha-quan-host';
const base = () => ({ version: RELATION_DECLARATION_VERSION, id: 'rel-test', claims: [A, B], state: 'COMPLEMENTARY',
    sourceProfile: 'quanshu-iztro-2f00e2ab', evidenceRefs: ['docs/engineering/CLAIM_SEMANTICS_CONTRACT.md#C1'], activation: 'inactive' });
// Synthetic approval record (contract §4.2/§4.3): owner decision id, two reviewers, c9 tuple.
const APPROVAL = Object.freeze({ decisionRef: 'D-99', reviewers: ['synthetic-reviewer-a', 'synthetic-reviewer-b'], evidenceTuple: [1988, 8, 15, 6, -1] });
const approval = (over = {}) => ({ ...APPROVAL, reviewers: [...APPROVAL.reviewers], evidenceTuple: [...APPROVAL.evidenceTuple], ...over });
const approved = (over = {}) => ({ activation: 'approved', approval: approval(), ...over });

// ---------------------------------------------------------------- (a) schema
test('(a) RELATION_STATES is the fixed five-state list; SOURCE_PROFILE_DISAGREEMENT is inactive-only', () => {
    assert.deepEqual([...RELATION_STATES], ['COMPLEMENTARY', 'DISTINCT_CONTEXT', 'UNRESOLVED', 'SOURCE_PROFILE_DISAGREEMENT', 'APPROVED_CONTRADICTION']);
    assert.ok(Object.isFrozen(RELATION_STATES));
    assert.deepEqual([...INACTIVE_ONLY_STATES], ['SOURCE_PROFILE_DISAGREEMENT']);
    assert.ok(Object.isFrozen(INACTIVE_ONLY_STATES));
    // Backward compatible: the version is unchanged.
    assert.equal(RELATION_DECLARATION_VERSION, 'claim-relation/v1');
});

// Synthetic cross-profile pair: #1 (tan-bien) x #2 (quanshu). Real ids, synthetic relation.
const T1 = 'interp-quanshu-tai-bach-tu-vi-four-adverse-host';
const T0 = 'interp-tu-phu-dong-cung-giap-menh';
const spd = (over = {}) => ({ version: RELATION_DECLARATION_VERSION, id: 'rel-spd', claims: [T1, T0], state: 'SOURCE_PROFILE_DISAGREEMENT',
    sourceProfile: 'tan-bien', claimProfiles: ['quanshu-iztro-2f00e2ab', 'tan-bien'], evidenceRefs: ['docs/engineering/CLAIM_SEMANTICS_CONTRACT.md#C19'],
    activation: 'inactive', ...over });

test('(a) SOURCE_PROFILE_DISAGREEMENT schema: two different profiles, named and checked against the claims', () => {
    assert.deepEqual(validateRelationDeclaration(spd(), { knownClaimIds: KNOWN, claims: CLAIMS }), { ok: true, errors: [] });
    assert.deepEqual(validateRelationDeclaration(spd({ sourceProfile: 'quanshu-iztro-2f00e2ab' }), { claims: CLAIMS }), { ok: true, errors: [] });
    // Approved-shaped is accepted by the schema (it still never has an effect, see (b)).
    assert.equal(validateRelationDeclaration(spd(approved()), { knownClaimIds: KNOWN, claims: CLAIMS }).ok, true);
    const noProfiles = spd();
    delete noProfiles.claimProfiles;
    const reject = [
        ['missing claimProfiles', noProfiles, ['missing_field']],
        ['claimProfiles on another state', { ...base(), claimProfiles: ['a', 'b'] }, ['claim_profiles_only_for_source_profile_disagreement']],
        ['one profile', spd({ claimProfiles: ['tan-bien'] }), ['bad_claim_profiles']],
        ['blank profile', spd({ claimProfiles: ['tan-bien', ' '] }), ['bad_claim_profiles']],
        ['same profile twice', spd({ claimProfiles: ['tan-bien', 'tan-bien'] }), ['source_profile_disagreement_needs_two_profiles']],
        ['recording profile outside the pair', spd({ sourceProfile: 'bound-source' }), ['source_profile_not_in_claim_profiles']],
        ['profiles swapped against the claims', spd({ claimProfiles: ['tan-bien', 'quanshu-iztro-2f00e2ab'] }), ['claim_profile_mismatch', 'claim_profile_mismatch']],
        ['same-profile claims (C1 pair)', spd({ claims: [A, B], claimProfiles: ['quanshu-iztro-2f00e2ab', 'tan-bien'] }), ['claim_profile_mismatch']],
        ['precedence on SPD', spd({ precedence: { winner: T0, scope: { sourceProfile: 'tan-bien' } } }), ['precedence_not_allowed_for_state']]
    ];
    for (const [label, d, expected] of reject) {
        const result = validateRelationDeclaration(d, { knownClaimIds: KNOWN, claims: CLAIMS });
        assert.deepEqual(result.errors.map((e) => e.code), expected, label);
    }
    assert.throws(() => validateRelationDeclaration(spd(), { claims: 'x' }), TypeError);
});

test('(a) schema accept table', () => {
    const accept = [
        ['minimal inactive', base()],
        ...RELATION_STATES.filter((s) => !['APPROVED_CONTRADICTION', 'SOURCE_PROFILE_DISAGREEMENT'].includes(s)).map((state) => [`inactive ${state}`, { ...base(), state }]),
        ['approved contradiction with full approval', { ...base(), state: 'APPROVED_CONTRADICTION', ...approved() }],
        ['approved complementary', { ...base(), ...approved() }],
        ['X- decision, three reviewers', { ...base(), ...approved({ approval: approval({ decisionRef: 'X-03', reviewers: ['r1', 'r2', 'r3'] }) }) }],
        ['Q-BR- decision', { ...base(), ...approved({ approval: approval({ decisionRef: 'Q-BR-05' }) }) }],
        ['source-scoped precedence on DISTINCT_CONTEXT', { ...base(), state: 'DISTINCT_CONTEXT',
            precedence: { winner: B, scope: { sourceProfile: 'quanshu-iztro-2f00e2ab' } } }]
    ];
    for (const [label, d] of accept) {
        assert.deepEqual(validateRelationDeclaration(d, { knownClaimIds: KNOWN }), { ok: true, errors: [] }, label);
    }
    // knownClaimIds is optional; a Set is accepted.
    assert.equal(validateRelationDeclaration(base()).ok, true);
    assert.equal(validateRelationDeclaration(base(), { knownClaimIds: new Set(KNOWN) }).ok, true);
});

test('(a) schema reject table', () => {
    const noActivation = base();
    delete noActivation.activation;
    const reject = [
        ['null', null, ['not_object']],
        ['array', [], ['not_object']],
        ['unknown key', { ...base(), contradicts: [B] }, ['unknown_key']],
        ['missing activation', noActivation, ['missing_field']],
        ['wrong version', { ...base(), version: 'claim-relation/v2' }, ['bad_version']],
        ['bad id', { ...base(), id: 'Rel Test' }, ['bad_id']],
        ['self relation', { ...base(), claims: [A, A] }, ['self_relation']],
        ['unsorted', { ...base(), claims: [B, A] }, ['unsorted_claims']],
        ['three claims', { ...base(), claims: [A, B, 'x'] }, ['bad_claims']],
        ['claims not strings', { ...base(), claims: [A, 7] }, ['bad_claims']],
        ['unknown claim', { ...base(), claims: [A, 'synthetic-unknown'] }, ['unknown_claim']],
        ['bad state', { ...base(), state: 'GENUINE_CONTRADICTION' }, ['bad_state']],
        ['empty profile', { ...base(), sourceProfile: '' }, ['bad_source_profile']],
        ['no evidence', { ...base(), evidenceRefs: [] }, ['bad_evidence_refs']],
        ['duplicate evidence', { ...base(), evidenceRefs: ['x', 'x'] }, ['bad_evidence_refs']],
        ['bad activation', { ...base(), activation: 'active' }, ['bad_activation']],
        ['approved without approval', { ...base(), activation: 'approved' }, ['approval_required']],
        ['legacy approvalRef string', { ...base(), activation: 'approved', approvalRef: 'docs/knowledge/decisions/x.json' }, ['unknown_key', 'approval_required']],
        ['approval not object', { ...base(), activation: 'approved', approval: 'D-01' }, ['bad_approval']],
        ['approval missing reviewers', { ...base(), activation: 'approved', approval: { decisionRef: 'D-01', evidenceTuple: [1988, 8, 15, 6, -1] } },
            ['missing_field']],
        ['approval extra key', { ...base(), ...approved({ approval: approval({ note: 'x' }) }) }, ['unknown_key']],
        ['decisionRef is a path', { ...base(), ...approved({ approval: approval({ decisionRef: 'docs/x.json' }) }) }, ['bad_decision_ref']],
        ['decisionRef lower case', { ...base(), ...approved({ approval: approval({ decisionRef: 'd-01' }) }) }, ['bad_decision_ref']],
        ['one reviewer', { ...base(), ...approved({ approval: approval({ reviewers: ['r1'] }) }) }, ['bad_reviewers']],
        ['same reviewer twice', { ...base(), ...approved({ approval: approval({ reviewers: ['r1', 'r1'] }) }) }, ['bad_reviewers']],
        ['blank reviewer', { ...base(), ...approved({ approval: approval({ reviewers: ['r1', ' '] }) }) }, ['bad_reviewers']],
        ['tuple too short', { ...base(), ...approved({ approval: approval({ evidenceTuple: [1988, 8, 15, 6] }) }) }, ['bad_evidence_tuple']],
        ['tuple bad gender', { ...base(), ...approved({ approval: approval({ evidenceTuple: [1988, 8, 15, 6, 0] }) }) }, ['bad_evidence_tuple']],
        ['tuple bad month', { ...base(), ...approved({ approval: approval({ evidenceTuple: [1988, 13, 15, 6, 1] }) }) }, ['bad_evidence_tuple']],
        ['tuple as object', { ...base(), ...approved({ approval: approval({ evidenceTuple: { year: 1988 } }) }) }, ['bad_evidence_tuple']],
        ['inactive with approval', { ...base(), approval: approval() }, ['approval_forbidden']],
        ['contradiction not approved', { ...base(), state: 'APPROVED_CONTRADICTION' }, ['contradiction_requires_approval']],
        ['precedence on contradiction', { ...base(), state: 'APPROVED_CONTRADICTION', ...approved(),
            precedence: { winner: A, scope: { sourceProfile: 'quanshu-iztro-2f00e2ab' } } }, ['precedence_not_allowed_for_state']],
        ['precedence on complementary', { ...base(), precedence: { winner: A, scope: { sourceProfile: 'quanshu-iztro-2f00e2ab' } } },
            ['precedence_not_allowed_for_state']],
        ['winner outside pair', { ...base(), state: 'DISTINCT_CONTEXT', precedence: { winner: 'x', scope: { sourceProfile: 'quanshu-iztro-2f00e2ab' } } },
            ['precedence_winner_not_in_pair']],
        ['precedence unscoped', { ...base(), state: 'DISTINCT_CONTEXT', precedence: { winner: A } }, ['bad_precedence']],
        ['precedence other profile', { ...base(), state: 'DISTINCT_CONTEXT', precedence: { winner: A, scope: { sourceProfile: 'tan-bien' } } },
            ['precedence_scope_mismatch']],
        ['precedence extra key', { ...base(), state: 'DISTINCT_CONTEXT', precedence: { winner: A, scope: { sourceProfile: 'quanshu-iztro-2f00e2ab', school: 'x' } } },
            ['unknown_key']],
        ['precedence not object', { ...base(), state: 'DISTINCT_CONTEXT', precedence: 'A' }, ['bad_precedence']]
    ];
    for (const [label, d, expected] of reject) {
        const result = validateRelationDeclaration(d, { knownClaimIds: KNOWN });
        assert.equal(result.ok, false, label);
        assert.deepEqual(result.errors.map((e) => e.code), expected, label);
    }
    assert.throws(() => validateRelationDeclaration(base(), { knownClaimIds: 'x' }), TypeError);
});

// ---------------------------------------------------------------- (b) synthetic diagnosis
const P = (claimId, palace) => ({ claimId, palace });
const SYN = ['synthetic-a', 'synthetic-b', 'synthetic-c'];
const syn = (over) => ({ version: RELATION_DECLARATION_VERSION, id: 'rel-syn', claims: ['synthetic-a', 'synthetic-b'], state: 'UNRESOLVED',
    sourceProfile: 'p1', evidenceRefs: ['synthetic'], activation: 'inactive', ...over });

test('(b) structure only: same palace UNRESOLVED, different palace DISTINCT_CONTEXT, never a contradiction', () => {
    const out = diagnoseCoFiring([P('synthetic-c', 'menh'), P('synthetic-b', 'tai_bach'), P('synthetic-a', 'tai_bach')], [], { knownClaimIds: SYN });
    assert.deepEqual(out, [
        { pair: ['synthetic-a', 'synthetic-b'], sharedPalaces: ['tai_bach'], structuralState: 'UNRESOLVED', declarationId: null,
            declaredState: null, activeEffect: 'NONE', reasons: ['same_palace_cofire', 'no_declaration'] },
        { pair: ['synthetic-a', 'synthetic-c'], sharedPalaces: [], structuralState: 'DISTINCT_CONTEXT', declarationId: null,
            declaredState: null, activeEffect: 'NONE', reasons: ['different_palace_cofire', 'no_declaration'] },
        { pair: ['synthetic-b', 'synthetic-c'], sharedPalaces: [], structuralState: 'DISTINCT_CONTEXT', declarationId: null,
            declaredState: null, activeEffect: 'NONE', reasons: ['different_palace_cofire', 'no_declaration'] }
    ]);
    // Deterministic: input order and duplicate firings do not change the output.
    const again = diagnoseCoFiring([P('synthetic-a', 'tai_bach'), P('synthetic-c', 'menh'), P('synthetic-b', 'tai_bach'), P('synthetic-a', 'tai_bach')], [],
        { knownClaimIds: new Set(SYN) });
    assert.deepEqual(again, out);
    assert.deepEqual(diagnoseCoFiring([P('synthetic-a', 'menh')], [], { knownClaimIds: SYN }), []);
    assert.deepEqual(diagnoseCoFiring([], [], { knownClaimIds: SYN }), []);
});

// Claim metadata: both synthetic claims belong to profile p1 (synthetic-c to p2).
const SYN_CLAIMS = [{ claimId: 'synthetic-a', sourceProfile: 'p1' }, { claimId: 'synthetic-b', sourceProfile: 'p1' },
    { claimId: 'synthetic-c', sourceProfile: 'p2' }];

test('(b) declarations: inactive shows declaredState only; only approved APPROVED_CONTRADICTION on one palace is active', () => {
    const same = [P('synthetic-a', 'tai_bach'), P('synthetic-b', 'tai_bach')];
    const cross = [P('synthetic-a', 'tai_bach'), P('synthetic-b', 'menh')];
    const run = (firings, d, options = {}) => diagnoseCoFiring(firings, [d], { knownClaimIds: SYN, claims: SYN_CLAIMS, ...options })[0];
    for (const state of ['COMPLEMENTARY', 'DISTINCT_CONTEXT', 'UNRESOLVED']) {
        const r = run(same, syn({ state }));
        assert.equal(r.declaredState, state);
        assert.equal(r.structuralState, 'UNRESOLVED', 'structure never adopts the declared state');
        assert.equal(r.activeEffect, 'NONE');
        assert.deepEqual(r.reasons, ['same_palace_cofire', 'declaration_inactive_no_effect']);
        const approvedState = run(same, syn({ state, ...approved() }));
        assert.equal(approvedState.activeEffect, 'NONE', state);
        assert.ok(approvedState.reasons.includes('approved_declaration_no_contradiction_effect'));
    }
    const contradiction = syn({ state: 'APPROVED_CONTRADICTION', ...approved() });
    const active = run(same, contradiction);
    assert.equal(active.activeEffect, 'CONTRADICTION');
    assert.equal(active.declarationId, 'rel-syn');
    assert.deepEqual(active.reasons, ['same_palace_cofire', 'approved_contradiction_active']);
    const crossed = run(cross, contradiction);
    assert.equal(crossed.activeEffect, 'NONE', 'no cross-palace edge, as pipeline.js:69');
    assert.ok(crossed.reasons.includes('approved_contradiction_cross_palace_no_effect'));
    // Profile scope: a declaration from another profile is ignored when a profile is selected.
    const scoped = run(same, contradiction, { sourceProfile: 'p2' });
    assert.equal(scoped.activeEffect, 'NONE');
    assert.equal(scoped.declaredState, null);
    assert.ok(scoped.reasons.includes('declaration_outside_profile_scope_ignored'));
    assert.equal(run(same, contradiction, { sourceProfile: 'p1' }).activeEffect, 'CONTRADICTION');
    // Two profiles for one pair: no profile selected, so neither is chosen.
    const two = diagnoseCoFiring(same, [syn({ id: 'rel-p1' }), syn({ id: 'rel-p2', sourceProfile: 'p2' })], { knownClaimIds: SYN, claims: SYN_CLAIMS })[0];
    assert.equal(two.declaredState, null);
    assert.ok(two.reasons.includes('several_profile_declarations_select_a_profile'));
    // Precedence is recorded, never applied.
    const prec = run(same, syn({ state: 'DISTINCT_CONTEXT', precedence: { winner: 'synthetic-a', scope: { sourceProfile: 'p1' } } }));
    assert.equal(prec.activeEffect, 'NONE');
    assert.ok(prec.reasons.includes('precedence_recorded_no_runtime_effect'));
});

test('(b) SOURCE_PROFILE_DISAGREEMENT never has an effect, even approved-shaped on a same-palace cross-profile pair', () => {
    const ac = [P('synthetic-a', 'tai_bach'), P('synthetic-c', 'tai_bach')];
    const d = (over = {}) => syn({ claims: ['synthetic-a', 'synthetic-c'], state: 'SOURCE_PROFILE_DISAGREEMENT', claimProfiles: ['p1', 'p2'], ...over });
    const run = (decl, options = {}) => diagnoseCoFiring(ac, [decl], { knownClaimIds: SYN, claims: SYN_CLAIMS, ...options })[0];
    assert.deepEqual(run(d()).reasons, ['same_palace_cofire', 'different_source_profiles_not_compared', 'declaration_inactive_no_effect',
        'source_profile_disagreement_never_active']);
    for (const decl of [d(approved()), d({ ...approved(), sourceProfile: 'p2' })]) {
        const r = run(decl);
        assert.equal(r.activeEffect, 'NONE');
        assert.equal(r.declaredState, 'SOURCE_PROFILE_DISAGREEMENT');
        assert.deepEqual(r.reasons, ['same_palace_cofire', 'different_source_profiles_not_compared', 'source_profile_disagreement_never_active']);
    }
    // Declared profiles that disagree with the claims are reported; still no effect.
    const swapped = run(d({ claimProfiles: ['p2', 'p1'], sourceProfile: 'p2' }));
    assert.ok(swapped.reasons.includes('PROFILE_MISMATCH'));
    assert.equal(swapped.activeEffect, 'NONE');
    // knownProfiles: a profile outside the known list is unverified, so the pair is not called cross-profile.
    const unknown = run(d(approved()), { knownProfiles: ['p1'] });
    assert.equal(unknown.reasons.includes('different_source_profiles_not_compared'), false);
    assert.equal(unknown.activeEffect, 'NONE');
});

test('(b) source scope: an approved contradiction is never active across or outside its profile', () => {
    const contradiction = (over = {}) => syn({ state: 'APPROVED_CONTRADICTION', ...approved(), ...over });
    const run = (firings, d, claims) => diagnoseCoFiring(firings, [d], { knownClaimIds: SYN, claims })[0];
    const ac = [P('synthetic-a', 'tai_bach'), P('synthetic-c', 'tai_bach')];
    // Cross-profile pair (p1 x p2): a SOURCE_PROFILE_DISAGREEMENT, whichever profile the declaration names.
    for (const sourceProfile of ['p1', 'p2', 'p3']) {
        const r = run(ac, contradiction({ claims: ['synthetic-a', 'synthetic-c'], sourceProfile }), SYN_CLAIMS);
        assert.equal(r.activeEffect, 'NONE', sourceProfile);
        assert.equal(r.declaredState, 'APPROVED_CONTRADICTION');
        assert.deepEqual(r.reasons, ['same_palace_cofire', 'different_source_profiles_not_compared', 'PROFILE_MISMATCH',
            'approved_contradiction_profile_mismatch_no_effect'], sourceProfile);
    }
    // Same-profile pair, declaration in another profile.
    const ab = [P('synthetic-a', 'tai_bach'), P('synthetic-b', 'tai_bach')];
    const other = run(ab, contradiction({ sourceProfile: 'p2' }), SYN_CLAIMS);
    assert.equal(other.activeEffect, 'NONE');
    assert.deepEqual(other.reasons, ['same_palace_cofire', 'PROFILE_MISMATCH', 'approved_contradiction_profile_mismatch_no_effect']);
    // One claim's profile unknown, the other mismatched: still a mismatch.
    assert.ok(run(ab, contradiction({ sourceProfile: 'p2' }), [SYN_CLAIMS[0]]).reasons.includes('PROFILE_MISMATCH'));
    // Inactive declarations also report the mismatch, with no effect.
    assert.deepEqual(run(ab, syn({ sourceProfile: 'p2' }), SYN_CLAIMS).reasons,
        ['same_palace_cofire', 'PROFILE_MISMATCH', 'declaration_inactive_no_effect']);
    // Profiles not supplied (or only one known): fail closed.
    for (const claims of [undefined, [SYN_CLAIMS[0]], [{ claimId: 'synthetic-a' }, { claimId: 'synthetic-b' }]]) {
        const r = run(ab, contradiction(), claims);
        assert.equal(r.activeEffect, 'NONE', JSON.stringify(claims));
        assert.deepEqual(r.reasons, ['same_palace_cofire', 'PROFILE_UNVERIFIED']);
    }
    // Matching profiles: active.
    assert.equal(run(ab, contradiction(), SYN_CLAIMS).activeEffect, 'CONTRADICTION');
});

test('(b) palace lookup from claims, profile reason, and fail-closed input errors', () => {
    const claims = [{ claimId: 'synthetic-a', relatedPalaces: ['menh'], sourceProfile: 'p1' },
        { claimId: 'synthetic-b', relatedPalaces: ['menh'], sourceProfile: 'p2' }];
    const r = diagnoseCoFiring(['synthetic-a', 'synthetic-b'], [], { knownClaimIds: SYN, claims });
    assert.deepEqual(r[0].reasons, ['same_palace_cofire', 'different_source_profiles_not_compared', 'no_declaration']);
    assert.throws(() => diagnoseCoFiring([], []), /knownClaimIds/);
    assert.throws(() => diagnoseCoFiring('x', [], { knownClaimIds: SYN }), TypeError);
    assert.throws(() => diagnoseCoFiring([P('synthetic-z', 'menh')], [], { knownClaimIds: SYN }), RangeError);
    assert.throws(() => diagnoseCoFiring(['synthetic-a'], [], { knownClaimIds: SYN }), /no palace/);
    assert.throws(() => diagnoseCoFiring([{ palace: 'menh' }], [], { knownClaimIds: SYN }), /claimId/);
    assert.throws(() => diagnoseCoFiring([], {}, { knownClaimIds: SYN }), /declarations/);
    // Bounded input: MAX_FIRINGS entries are accepted, one more throws (no quadratic blow-up).
    assert.equal(MAX_FIRINGS, 64);
    const many = Array.from({ length: 2000 }, (_, i) => `synthetic-${i}`);
    assert.throws(() => diagnoseCoFiring(many.map((id) => P(id, 'menh')), [], { knownClaimIds: many }), /too many firings: 2000 > 64/);
    assert.throws(() => diagnoseCoFiring(many.slice(0, 65).map((id) => P(id, 'menh')), [], { knownClaimIds: many }), RangeError);
    assert.equal(diagnoseCoFiring(many.slice(0, 64).map((id) => P(id, 'menh')), [], { knownClaimIds: many }).length, 64 * 63 / 2);
    const invalid = (() => { try { diagnoseCoFiring([], [syn({ activation: 'approved' })], { knownClaimIds: SYN }); } catch (e) { return e; } })();
    assert.deepEqual(invalid.errors.map((e) => e.code), ['approval_required']);
    assert.throws(() => diagnoseCoFiring([], [syn(), syn()], { knownClaimIds: SYN }), /duplicate/);
    assert.throws(() => diagnoseCoFiring([], [syn(), syn({ id: 'rel-other' })], { knownClaimIds: SYN }), /one pair and profile/);
});

// ---------------------------------------------------------------- (c) proposed file
const FORMATION_IDS = FORMULAS.map((f) => f.id);
const OPTS = { knownClaimIds: KNOWN, knownFormationIds: FORMATION_IDS };
const refOf = (record) => record.candidateRef ?? /#(C\d+)$/.exec(record.evidenceRefs.find((r) => /#C\d+$/.test(r)))[1];

test('(c) the proposed file validates, approves nothing, and covers every section 7 candidate exactly once', () => {
    assert.deepEqual(validateProposedRelations(PROPOSED, OPTS), { ok: true, errors: [] });
    for (const d of PROPOSED.declarations) {
        assert.deepEqual(validateRelationDeclaration(d, { knownClaimIds: KNOWN }), { ok: true, errors: [] }, d.id);
        assert.equal(d.activation, 'inactive');
        assert.equal(Object.hasOwn(d, 'approval'), false);
        // Source-scoped: both claims belong to the declaration's profile.
        for (const id of d.claims) assert.equal(CLAIMS.find((c) => c.claimId === id).sourceProfile, d.sourceProfile, d.id);
    }
    const all = [...PROPOSED.declarations, ...PROPOSED.claimFormationCandidates, ...PROPOSED.claimClauseCandidates];
    for (const record of all) assert.notEqual(record.state, 'APPROVED_CONTRADICTION');
    // Evidence refs resolve to a contract table row or a framework section.
    for (const record of all) for (const ref of record.evidenceRefs) {
        const [path, anchor] = ref.split('#');
        const text = readText(path);
        assert.ok(/^C\d+$/.test(anchor) ? text.includes(`| ${anchor} |`) : new RegExp(`^## ${anchor}\\. `, 'm').test(text), ref);
    }
    // Coverage: C1..C20 once each (C1-C18 rows of the machine block, plus C19 and C20 in notEncoded).
    const rows = machineBlock('pair-evidence');
    const refs = [...all.map(refOf), ...PROPOSED.notEncoded.map((n) => n.candidateRef)];
    assert.deepEqual([...refs].sort(), Array.from({ length: 20 }, (_, i) => `C${i + 1}`).sort());
    // State per candidate follows the contract class (DIFFERENT_CONTEXT is DISTINCT_CONTEXT here);
    // a formation target has no edge type, so it stays UNRESOLVED and keeps its contract class.
    const mapped = { COMPLEMENTARY: 'COMPLEMENTARY', DIFFERENT_CONTEXT: 'DISTINCT_CONTEXT', UNRESOLVED: 'UNRESOLVED' };
    for (const record of all) {
        const row = rows.find((r) => r.id === refOf(record));
        assert.ok(row, refOf(record));
        if (record.contractClass) assert.equal(record.contractClass, row.class, row.id);
        const expected = PROPOSED.claimFormationCandidates.includes(record) ? 'UNRESOLVED' : mapped[row.class];
        assert.equal(record.state, expected, row.id);
        const units = record.claims ?? [record.claim];
        assert.deepEqual([...units].sort(), [...units].filter((id) => row.eligible.includes(id)).sort(), `${row.id}: units eligible on the tuple`);
        if (record.formation) assert.ok(row.formulas.includes(record.formation), row.id);
    }
    // Two-claim declarations are exactly the section 7 candidates naming two eligible claims.
    assert.deepEqual(rows.filter((r) => r.eligible.length === 2).map((r) => r.id), PROPOSED.declarations.map(refOf));
    const count = (list) => list.reduce((acc, r) => ({ ...acc, [r.state]: (acc[r.state] || 0) + 1 }), {});
    assert.deepEqual(count(PROPOSED.declarations), { COMPLEMENTARY: 1 });
    assert.deepEqual(count(PROPOSED.claimFormationCandidates), { UNRESOLVED: 3 });
    // UNRESOLVED there is a layer limitation, not the relation class (C17/C18 keep DIFFERENT_CONTEXT).
    assert.ok(PROPOSED.claimFormationCandidates.every((c) => c.stateReason === 'NO_FORMATION_EDGE_TYPE'));
    assert.deepEqual(PROPOSED.claimFormationCandidates.map((c) => c.contractClass), ['UNRESOLVED', 'DIFFERENT_CONTEXT', 'DIFFERENT_CONTEXT']);
    assert.deepEqual(count(PROPOSED.claimClauseCandidates), { COMPLEMENTARY: 5, DISTINCT_CONTEXT: 2, UNRESOLVED: 7 });
    // The C20 pairs are the contract's zero-co-fire same-palace pairs.
    const zero = machineBlock('cofire').filter((r) => r.charts === 0).map((r) => [...r.pair].sort());
    assert.deepEqual(PROPOSED.notEncoded.find((n) => n.candidateRef === 'C20').pairs, zero);
    // Cross-profile re-check (contract section 7): no recorded pair of two claims crosses profiles, so nothing is a
    // SOURCE_PROFILE_DISAGREEMENT. C17/C18 pair a quanshu claim with a bound-source formation; the contract keeps them
    // DIFFERENT_CONTEXT because the formation carries no outcome (an SPD candidate only if one is attached).
    assert.equal(all.some((r) => r.state === 'SOURCE_PROFILE_DISAGREEMENT' || r.contractClass === 'SOURCE_PROFILE_DISAGREEMENT'), false);
    const crossFormation = PROPOSED.claimFormationCandidates.filter((c) => c.claimSourceProfile !== c.formationSourceProfile);
    assert.deepEqual(crossFormation.map((c) => [c.candidateRef, c.contractClass]), [['C17', 'DIFFERENT_CONTEXT'], ['C18', 'DIFFERENT_CONTEXT']]);
    assert.match(CONTRACT_DOC, /SOURCE_PROFILE_DISAGREEMENT \*\*0\*\*/);
    // C2 (#1, tan-bien) is a same-profile formation candidate; #1 is the only tan-bien claim and sits alone in Mệnh.
    assert.deepEqual(CLAIMS.filter((c) => c.sourceProfile === 'tan-bien').map((c) => c.relatedPalaces), [['menh']]);
    assert.equal(CLAIMS.filter((c) => c.sourceProfile !== 'tan-bien').some((c) => c.relatedPalaces.includes('menh')), false);
    // No claim gains a relation field.
    for (const claim of CLAIMS) for (const key of ['contradicts', 'supports']) assert.equal(Object.hasOwn(claim, key), false, claim.claimId);
});

test('(c) proposed-file validator rejects approval, wrong formation state and broken structure', () => {
    const clone = () => JSON.parse(JSON.stringify(PROPOSED));
    const errs = (doc) => validateProposedRelations(doc, OPTS).errors.map((e) => e.code);
    let doc = clone();
    Object.assign(doc.declarations[0], approved());
    assert.deepEqual(errs(doc), ['proposed_must_be_inactive']);
    doc = clone();
    Object.assign(doc.declarations[0], { state: 'APPROVED_CONTRADICTION', ...approved() });
    assert.deepEqual(errs(doc), ['proposed_must_be_inactive', 'proposed_cannot_be_contradiction']);
    doc = clone(); doc.claimFormationCandidates[1].state = 'DISTINCT_CONTEXT';
    assert.deepEqual(errs(doc), ['formation_candidate_must_be_unresolved']);
    doc = clone(); doc.claimFormationCandidates[1].stateReason = 'DIFFERENT_CONTEXT';
    assert.deepEqual(errs(doc), ['bad_state_reason']);
    doc = clone(); delete doc.claimFormationCandidates[2].stateReason;
    assert.deepEqual(errs(doc), ['missing_field', 'bad_state_reason']);
    doc = clone(); doc.claimFormationCandidates[0].formation = 'synthetic_formation';
    assert.deepEqual(errs(doc), ['unknown_formation']);
    doc = clone(); doc.claimClauseCandidates[0].claim = 'synthetic-unknown';
    assert.deepEqual(errs(doc), ['unknown_claim']);
    doc = clone(); doc.claimClauseCandidates[1].candidateRef = 'C3';
    assert.deepEqual(errs(doc), ['duplicate_candidate_ref']);
    doc = clone(); doc.claimClauseCandidates[0].state = 'SOURCE_PROFILE_DISAGREEMENT';
    assert.deepEqual(errs(doc), ['clause_candidate_single_profile']);
    doc = clone(); doc.declarations.push(spd());
    assert.deepEqual(errs(doc), [], 'an inactive SOURCE_PROFILE_DISAGREEMENT proposal is valid');
    doc = clone(); doc.declarations.push(spd(approved()));
    assert.deepEqual(errs(doc), ['proposed_must_be_inactive']);
    doc = clone(); doc.claimClauseCandidates[0].activation = 'approved';
    assert.deepEqual(errs(doc), ['proposed_must_be_inactive']);
    doc = clone(); doc.claimClauseCandidates[0].extra = 1;
    assert.deepEqual(errs(doc), ['unknown_key']);
    doc = clone(); doc.notEncoded[1].pairs = [['b', 'a']];
    assert.deepEqual(errs(doc), ['bad_pairs']);
    doc = clone(); doc.status = 'approved';
    assert.deepEqual(errs(doc), ['bad_status']);
    doc = clone(); delete doc.claimClauseCandidates;
    assert.deepEqual(errs(doc), ['missing_field', 'not_array']);
    assert.deepEqual(errs(null), ['not_object']);
});

// ---------------------------------------------------------------- (d) section 7 tuples
test('(d) section 7 tuples reproduce the documented co-fire through the real eligibility machinery', () => {
    const rows = machineBlock('pair-evidence');
    const records = [...PROPOSED.declarations, ...PROPOSED.claimFormationCandidates, ...PROPOSED.claimClauseCandidates];
    assert.equal(records.length, rows.length);
    for (const record of records) {
        const row = rows.find((r) => r.id === refOf(record));
        const analysis = interpretChart(cast(row.tuple), { includeInternal: true });
        const firings = firingsOf(analysis);
        const atPalace = firings.filter((f) => f.palace === row.palace).map((f) => f.claimId).sort();
        assert.deepEqual(atPalace, [...row.eligible].sort(), `${row.id}: eligible at ${row.palace}`);
        const diagnosis = diagnoseCoFiring(firings, PROPOSED.declarations, { knownClaimIds: KNOWN, claims: CLAIMS });
        assert.ok(diagnosis.every((r) => r.activeEffect === 'NONE'), row.id);
        if (record.claims) {
            const r = diagnosis.find((x) => x.pair.join() === record.claims.join());
            assert.deepEqual(r, { pair: record.claims, sharedPalaces: [row.palace], structuralState: 'UNRESOLVED', declarationId: record.id,
                declaredState: 'COMPLEMENTARY', activeEffect: 'NONE', reasons: ['same_palace_cofire', 'declaration_inactive_no_effect'] }, row.id);
        }
        if (record.formation) {
            const statement = analysis.statements.find((s) => !s.thanOverlay && s.functionId === row.palace);
            // hoa_cai_cu_phu_the (C17/C18) was quarantined from public formulaEvaluations in P6E-T001 (d8ef9163).
            const quarantined = record.formation === 'hoa_cai_cu_phu_the';
            assert.equal(statement.formulaEvaluations.some((f) => f.catalogId === record.formation), !quarantined, `${row.id}: formation co-fires`);
            const profiles = FORMULAS.find((f) => f.id === record.formation).variants.map((v) => v.profile);
            assert.ok(profiles.includes(record.formationSourceProfile), row.id);
            assert.equal(CLAIMS.find((c) => c.claimId === record.claim).sourceProfile, record.claimSourceProfile, row.id);
        }
        if (record.clause) assert.equal(CLAIMS.find((c) => c.claimId === record.claim).sourceProfile, record.sourceProfile, row.id);
    }
});

// ---------------------------------------------------------------- (e) cohort
test('(e) 1152 cohort charts: activeEffect NONE everywhere; structural states and co-fire match the audits', () => {
    const cofire = machineBlock('cofire');
    const cofireSeen = cofire.map(() => 0);
    const pairs = new Set();
    const byState = {}, declared = {}, formation = {};
    let charts = 0, chartsWithAny = 0, hits = 0, chartsWithPair = 0, records = 0;
    const approvedC1 = PROPOSED.declarations.map((d) => ({ ...d, state: 'APPROVED_CONTRADICTION', ...approved() }));
    let syntheticActive = 0;
    for (const input of fixedCoverageInputs()) {
        const analysis = interpretChart(cast([input.year, input.month, input.day, input.hour, input.gender]), { includeInternal: true });
        assert.equal(analysis.ok, true);
        const firings = firingsOf(analysis);
        charts++; hits += firings.length; if (firings.length) chartsWithAny++;
        const out = diagnoseCoFiring(firings, PROPOSED.declarations, { knownClaimIds: KNOWN, claims: CLAIMS });
        if (out.length) chartsWithPair++;
        for (const r of out) {
            records++;
            assert.equal(r.activeEffect, 'NONE', JSON.stringify(input));
            pairs.add(r.pair.join());
            byState[r.structuralState] = (byState[r.structuralState] || 0) + 1;
            if (r.declaredState) declared[r.declaredState] = (declared[r.declaredState] || 0) + 1;
        }
        const ids = new Set(firings.map((f) => f.claimId));
        cofire.forEach((row, i) => { if (row.pair.every((id) => ids.has(id))) cofireSeen[i]++; });
        for (const c of PROPOSED.claimFormationCandidates) {
            const s = analysis.statements.find((x) => !x.thanOverlay && firings.some((f) => f.claimId === c.claim && f.palace === x.functionId));
            if (s && s.formulaEvaluations.some((f) => f.catalogId === c.formation)) formation[c.candidateRef] = (formation[c.candidateRef] || 0) + 1;
        }
        // Non-vacuity: the same pair with a synthetic approved contradiction is active exactly where it co-fires.
        syntheticActive += diagnoseCoFiring(firings, approvedC1, { knownClaimIds: KNOWN, claims: CLAIMS }).filter((r) => r.activeEffect === 'CONTRADICTION').length;
        // The pipeline itself still reports no contradiction anywhere.
        assert.ok(analysis.statements.every((s) => s.availabilityStatus !== 'contradiction'));
    }
    // Cohort invariants (CLAIM_QUALITY_AUDIT section 0): 1152 charts, 14 claims, 647 charts with any claim, 770 hits.
    assert.equal(charts, 1152);
    assert.equal(KNOWN.length, 14);
    assert.equal(chartsWithAny, 647);
    assert.equal(hits, 770);
    // CLAIM_QUALITY_AUDIT section 3: 11 co-firing pairs on 123 charts; one same-palace pair on 2 charts.
    assert.equal(pairs.size, 11);
    assert.equal(chartsWithPair, 123);
    assert.deepEqual(cofireSeen, cofire.map((row) => row.charts));
    assert.equal(byState.UNRESOLVED, cofire.reduce((n, row) => n + row.charts, 0));
    assert.deepEqual(declared, { COMPLEMENTARY: 2 });
    assert.equal(records, byState.UNRESOLVED + byState.DISTINCT_CONTEXT);
    // Formation co-fire: C2 2 charts (C17/C18 hoa_cai_cu_phu_the quarantined in P6E-T001 d8ef9163).
    assert.deepEqual(formation, { C2: 2 });
    assert.equal(syntheticActive, 2);
});

// ---------------------------------------------------------------- (f) not wired into the pipeline
const CHILD = `
const [backend, mode] = process.argv.slice(1);
const u = (p) => new URL(p, backend).href;
const { createHash } = await import('node:crypto');
const { readFileSync } = await import('node:fs');
let diag = null, relations = null, known = null;
if (mode === 'with') {
    diag = await import(u('src/knowledge/semantics/contradictionDiagnostics.js'));
    relations = JSON.parse(readFileSync(new URL('../${PROPOSED_PATH}', backend), 'utf8'));
    known = JSON.parse(readFileSync(new URL('../docs/knowledge/interpretation-claims.json', backend), 'utf8')).claims.map((c) => c.claimId);
}
const { solarToLunar } = await import(u('src/engine/lunar.js'));
const { hourBranchIndex } = await import(u('src/engine/hourBranch.js'));
const { calculateTuVi } = await import(u('src/engine/tuviRules.mjs'));
const { normalizeChart } = await import(u('src/engine/normalizeChart.js'));
const { interpretChart } = await import(u('src/interpretation/pipeline.js'));
const { synthesize } = await import(u('src/interpretation/wholeChart.js'));
const { publicAnalysis } = await import(u('src/interpretation/publicAnalysis.js'));
const { fixedCoverageInputs } = await import(u('scripts/interpretationApplicability.mjs'));
const hash = createHash('sha256');
let n = 0;
for (const i of fixedCoverageInputs()) {
    const l = solarToLunar(i.day, i.month, i.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(i.hour), i.gender, l.isLeapMonth) });
    const internal = interpretChart(chart, { includeInternal: true });
    if (diag) diag.diagnoseCoFiring(internal.statements.filter((s) => !s.thanOverlay).flatMap((s) => s.claimApplicability
        .filter((g) => g.eligible && known.includes(g.claimId)).map((g) => ({ claimId: g.claimId, palace: s.functionId }))),
        relations.declarations, { knownClaimIds: known });
    hash.update(JSON.stringify([internal, interpretChart(chart), synthesize(internal), publicAnalysis(internal)]));
    n++;
}
process.stdout.write(JSON.stringify({ n, sha: hash.digest('hex'), loaded: Boolean(diag && relations) }));
`;

function child(mode) {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', CHILD, BACKEND.href, mode],
        { cwd: fileURLToPath(BACKEND), encoding: 'utf8', maxBuffer: 1 << 20 });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
}

test('(f) pipeline, whole-chart and public output are byte-identical with and without loading the proposed file', () => {
    const without = child('without');
    const withFile = child('with');
    assert.equal(without.n, 1152);
    assert.equal(without.loaded, false);
    assert.equal(withFile.loaded, true);
    assert.equal(withFile.sha, without.sha);
});

test('(f) no runtime source references the diagnostics module or the proposed file', () => {
    const src = fileURLToPath(new URL('src/', BACKEND));
    const files = [];
    const walk = (dir) => { for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) walk(full); else if (/\.(m?js|json)$/.test(name)) files.push(full);
    } };
    walk(src);
    const self = join(src, 'knowledge', 'semantics', 'contradictionDiagnostics.js');
    // The shadow report (H_SHADOW_RELATIONS.md) is the one internal consumer; nothing under src imports it.
    const shadow = join(src, 'knowledge', 'semantics', 'shadowRelations.js');
    assert.ok(files.includes(self));
    assert.ok(files.includes(shadow));
    assert.ok(files.length > 50);
    for (const file of files) {
        if (file === self) continue;
        const text = readFileSync(file, 'utf8');
        const tokens = file === shadow ? ['claim-relations', 'claim-relation/v1'] : ['contradictionDiagnostics', 'claim-relations', 'claim-relation/v1', 'shadowRelations'];
        for (const token of tokens) {
            assert.equal(text.includes(token), false, `${file}: ${token}`);
        }
    }
    // The module is pure: it imports nothing.
    assert.equal(/^\s*import\s/m.test(readFileSync(self, 'utf8')), false);
    assert.ok(existsSync(new URL(PROPOSED_PATH, ROOT)));
});

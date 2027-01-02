// Tests of the inert D-2 / D-4 / D-5 contract modules (D2-D4-D5-CONTRACTS/v1, RECOMMENDED_PENDING_OWNER_ADOPTION).
// Oracles are literals typed from docs/planning/d2-d4-d5-contracts.v1.json counterexamples, not values computed by the code under test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { D245_STATUS, D245_CONTRACTS, D245_SPEC, d245PinProblems, d245Authority, INTERPRETATION_HOLD, PUBLICATION } from '../src/knowledge/semantics/domainContracts/d245Contracts.js';
import {
    DEFINITION_IDENTITY_FIELDS, definitionIdentity, sameDefinition, definitionDisputed, d2ReadingStatus, applyD2Policy, attachFormationToPalace, formationStarPeers,
    D2P3_TIER1_ALLOWLIST, isD2P3Tier1Allowed,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    UNKNOWN_STATES, makeClaim, reviewBinding, declaredContradictions, synthesize, synthesisTextPrerequisites,
} from '../src/knowledge/semantics/domainContracts/d4Synthesis.js';
import {
    oppositeBranch, D5_SCOPES, d5ScopeFor, R_SECTION_CANDIDATE_ROSTER, d5S1Trigger, d5BorrowingEvidence, d5PalaceEvidence,
} from '../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { getStarById } from '../src/engine/starCatalog.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const srcRoot = fileURLToPath(new URL('../src/', import.meta.url));
const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';

function assertInert(o) {
    assert.ok(Object.isFrozen(o), 'frozen');
    if ('publication' in o) assert.equal(o.publication, 'WITHHELD');
    for (const k of ['meaning', 'score', 'conclusion', 'verdict', 'grade', 'polarity', 'strength', 'sentence', 'ranking']) if (k in o) assert.equal(o[k], null, k);
}

// ---------------------------------------------------------------------------------------------------------------------
// Pins, authority, isolation
// ---------------------------------------------------------------------------------------------------------------------
const reader = (rel) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), 'utf8') : null);

test('constants: status and pins', () => {
    assert.equal(D245_STATUS, 'RECOMMENDED_PENDING_OWNER_ADOPTION');
    assert.deepEqual(D245_CONTRACTS.map((c) => [c.decisionId, c.contractId]), [['D-2', 'D2-FORMATION-AUTHORITY/v1'], ['D-4', 'D4-SYNTHESIS-METHOD/v1'], ['D-5', 'D5-VCD-BORROWING/v1']]);
    assert.equal(D245_SPEC.contractSetId, 'D2-D4-D5-CONTRACTS/v1');
    assert.ok(Object.isFrozen(D245_CONTRACTS) && Object.isFrozen(D245_CONTRACTS[0]) && Object.isFrozen(D245_SPEC));
    assert.deepEqual(INTERPRETATION_HOLD, { state: 'UNAVAILABLE', reason: 'OWNER_DECISION_BLOCKED', content: null, method: 'NONE' });
    assert.equal(PUBLICATION, 'WITHHELD');
});

test('pins match the real files; changed or missing text is reported', () => {
    assert.deepEqual(d245PinProblems(reader), []);
    // CRLF checkouts hash identically after LF normalisation.
    assert.deepEqual(d245PinProblems((p) => reader(p).replaceAll('\r\n', '\n').replaceAll('\n', '\r\n')), []);
    const changed = d245PinProblems((p) => (p === D245_CONTRACTS[1].docPath ? `${reader(p)}x` : reader(p)));
    assert.deepEqual(changed, [{ code: 'D245_TEXT_CHANGED', path: 'docs/planning/D4_SYNTHESIS_METHOD_CONTRACT.md' }]);
    const missing = d245PinProblems((p) => (p === D245_SPEC.path ? null : reader(p)));
    assert.deepEqual(missing, [{ code: 'D245_TEXT_MISSING', path: 'docs/planning/d2-d4-d5-contracts.v1.json' }]);
    assert.equal(d245PinProblems(() => { throw new Error('x'); }).length, 4);
    assert.equal(d245PinProblems(undefined).length, 4);
});

test('d245Authority is never adopted: null, forged and simulated capabilities', () => {
    const closed = { adopted: false, mechanism: 'NONE', holds: ['D2_NOT_ADOPTED', 'D4_NOT_ADOPTED', 'D5_NOT_ADOPTED'], reason: 'NO_ADOPTION_MECHANISM' };
    const forged = Object.freeze({ kind: 'b3-domain-contract-authority', decisions: ['D2-FORMATION-AUTHORITY/v1#D2-R1'] });
    for (const cap of [null, undefined, {}, forged, createSimulatedAdoption(), 'x', 7]) {
        assert.deepEqual(d245Authority(cap), closed);
        assert.ok(Object.isFrozen(d245Authority(cap)));
    }
});

function jsFiles(dir) {
    const out = [];
    for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) out.push(...jsFiles(p));
        else if (name.endsWith('.js') || name.endsWith('.mjs')) out.push(p);
    }
    return out;
}
const OWN = ['d245Contracts', 'd2FormationAuthority', 'd4Synthesis', 'd5VoChinhDieu'];

const P3_PILOT_REL = 'knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';
const P3_PILOT_ALLOWED = new Set(['d245Contracts', 'd2FormationAuthority']);
const V3_EXEC_REL = 'knowledge/v3Release/v3Execution.js';
const V3_EXEC_ALLOWED = new Set(['d2FormationAuthority']);
const SYNTH_REL = 'interpretation/releasedSynthesis.js';
const SYNTH_ALLOWED = new Set(['d5VoChinhDieu']);
const SYNTH_SEC_REL = 'interpretation/releasedSynthesisSections.js';
const SYNTH_SEC_ALLOWED = new Set(['d245Contracts', 'd4Synthesis']);

test('static isolation: nothing outside the four modules imports them (except reviewed p3FormationPilotReadiness D-2 pins, v3Execution D-2 formation executor, and releasedSynthesis/Sections D-5/D-4 shared consumers); they use no fs/env/clock/network', () => {
    const files = jsFiles(srcRoot);
    assert.ok(files.length > 50);
    for (const f of files) {
        const rel = relative(srcRoot, f).split(sep).join('/');
        const text = readFileSync(f, 'utf8');
        const isOwn = OWN.some((n) => rel === `knowledge/semantics/domainContracts/${n}.js`);
        if (isOwn) {
            for (const bad of ['process.env', 'node:fs', 'child_process', 'Date.now', 'fetch(']) assert.ok(!text.includes(bad), `${rel} contains ${bad}`);
        } else if (rel === P3_PILOT_REL) {
            for (const n of OWN) {
                if (!P3_PILOT_ALLOWED.has(n)) assert.ok(!new RegExp(`${n}(\\.js)?['"]`).test(text), `${rel} imports ${n}`);
            }
            assert.deepEqual([...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/domainContracts\/d245Contracts\.js['"]/g)].map((m) => m[1].trim()), ['d245Authority']);
            assert.deepEqual([...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/domainContracts\/d2FormationAuthority\.js['"]/g)].map((m) => m[1].trim()), ['applyD2Policy, d2UnitEligibility, definitionDigestV1']);
        } else if (rel === V3_EXEC_REL) {
            for (const n of OWN) {
                if (!V3_EXEC_ALLOWED.has(n)) assert.ok(!new RegExp(`${n}(\\.js)?['"]`).test(text), `${rel} imports ${n}`);
            }
            assert.ok(!/p3FormationPilotReadiness(\.js)?['"]/.test(text), `${rel} imports ${P3_PILOT_REL}`);
            assert.deepEqual([...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/semantics\/domainContracts\/d2FormationAuthority\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
                [['SCOPE009_DEFINITION_PROFILES', 'applyD2Policy', 'attachFormationToPalace', 'd2UnitEligibility', 'definitionDigestV1', 'formationStarPeers', 'isScope006CapabilityAuthorized', 'isScope007FormationAuthorized', 'isScope009FormationAuthorized']]);
        } else if (rel === 'routes/structuralSynthesisRoutes.js') {
            for (const n of OWN) {
                if (n !== 'd5VoChinhDieu') assert.ok(!new RegExp(`${n}(\\.js)?['"]`).test(text), `${rel} imports ${n}`);
            }
            assert.ok(!/p3FormationPilotReadiness(\.js)?['"]/.test(text), `${rel} imports ${P3_PILOT_REL}`);
            assert.deepEqual([...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/knowledge\/semantics\/domainContracts\/d5VoChinhDieu\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
                [['evaluateD5MenhStructuralGeometry']]);
        } else if (rel === SYNTH_REL) {
            for (const n of OWN) {
                if (!SYNTH_ALLOWED.has(n)) assert.ok(!new RegExp(`${n}(\\.js)?['"]`).test(text), `${rel} imports ${n}`);
            }
            assert.ok(!/p3FormationPilotReadiness(\.js)?['"]/.test(text), `${rel} imports ${P3_PILOT_REL}`);
            assert.deepEqual([...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/knowledge\/semantics\/domainContracts\/d5VoChinhDieu\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
                [['R_SECTION_CANDIDATE_ROSTER', 'evaluateSharedVcdD51A']]);
        } else if (rel === SYNTH_SEC_REL) {
            for (const n of OWN) {
                if (!SYNTH_SEC_ALLOWED.has(n)) assert.ok(!new RegExp(`${n}(\\.js)?['"]`).test(text), `${rel} imports ${n}`);
            }
            assert.ok(!/p3FormationPilotReadiness(\.js)?['"]/.test(text), `${rel} imports ${P3_PILOT_REL}`);
            assert.deepEqual([...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/knowledge\/semantics\/domainContracts\/d245Contracts\.js['"]/g)].map((m) => m[1].trim()), ['v2ActiveStagedKeys']);
            assert.deepEqual([...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/knowledge\/semantics\/domainContracts\/d4Synthesis\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean).sort()),
                [['ATTRIBUTION_FIELDS', 'DETERMINATE_STATES', 'UNKNOWN_STATES', 'declaredContradictions', 'makeClaim', 'reviewBinding', 'synthesisTextPrerequisites', 'synthesize as d4Synthesize']]);
        } else {
            for (const n of OWN) assert.ok(!new RegExp(`${n}(\\.js)?['"]`).test(text), `${rel} imports ${n}`);
            assert.ok(!/p3FormationPilotReadiness(\.js)?['"]/.test(text), `${rel} imports ${P3_PILOT_REL}`);
        }
    }
    assert.ok(!/d245|d2Formation|d4Synthesis|d5Vo/.test(readFileSync(join(srcRoot, 'knowledge/semantics/domainContracts/index.js'), 'utf8')));
});

// ---------------------------------------------------------------------------------------------------------------------
// D-2
// ---------------------------------------------------------------------------------------------------------------------
const DEF = Object.freeze({ formationId: 'FD-01', definitionId: 'FD-01-T1', sourceId: 'tan-bien', editionId: 'tan-bien-retypeset', locator: 'p.10', passageDigest: 'a'.repeat(8), definitionDigest: 'b'.repeat(8) });

test('D2-R1 identity: seven fields, never by name or text', () => {
    assert.deepEqual([...DEFINITION_IDENTITY_FIELDS], ['formationId', 'definitionId', 'sourceId', 'editionId', 'locator', 'passageDigest', 'definitionDigest']);
    assert.equal(definitionIdentity(DEF).key, 'FD-01|FD-01-T1|tan-bien|tan-bien-retypeset|p.10|aaaaaaaa|bbbbbbbb');
    assert.deepEqual(definitionIdentity({ ...DEF, locator: '' }), { ok: false, key: null, missing: ['locator'] });
    assert.equal(sameDefinition(DEF, { ...DEF }), true);
    assert.equal(sameDefinition({ ...DEF, name: 'Tử Phủ', text: 't' }, { ...DEF, sourceId: 'other', name: 'Tử Phủ', text: 't' }), false);
    assert.equal(sameDefinition({ name: 'a', text: 't' }, { name: 'a', text: 't' }), false);
});

test('definitionDisputed', () => {
    assert.equal(definitionDisputed({ researchDecision: 'CONFLICT' }), true);
    assert.equal(definitionDisputed({ formulaComparison: 'CONFLICT' }), true);
    assert.equal(definitionDisputed({ readingRelation: 'GENUINE_CONTRADICTION' }), true);
    assert.equal(definitionDisputed({ openDisputes: ['X'] }), true);
    assert.equal(definitionDisputed({ researchDecision: 'AI_ACCEPTED', readingRelation: null, openDisputes: [] }), false);
});

test('D2-CX1 disputed definition: positive becomes UNRESOLVED/DEFINITION_DISPUTE, negatives keep status', () => {
    const def = { ...DEF, researchDecision: 'AI_ACCEPTED', formulaComparison: 'CONFLICT' };
    const pos = applyD2Policy({ definition: def, readings: [{ label: 'A', status: 'APPLIES' }], evidenceState: 'COMPLETE' });
    assert.equal(pos.prospectiveStatus, 'UNRESOLVED');
    assert.ok(pos.reasonCodes.includes('DEFINITION_DISPUTE'));
    assert.equal(pos.status, 'UNRESOLVED');
    for (const s of ['DOES_NOT_APPLY', 'EXCLUDED']) {
        const neg = applyD2Policy({ definition: def, readings: [{ label: 'A', status: s }], evidenceState: 'COMPLETE' });
        assert.equal(neg.prospectiveStatus, s);
        assert.equal(neg.status, s);
    }
    // research decision CONFLICT
    const c = applyD2Policy({ definition: { ...DEF, researchDecision: 'CONFLICT' }, readings: [{ label: 'A', status: 'APPLIES_UNDER_CONVENTION' }], evidenceState: 'COMPLETE' });
    assert.ok(c.reasonCodes.includes('DEFINITION_DISPUTE'));
    assert.equal(c.prospectiveStatus, 'UNRESOLVED');
});

test('D2-CX2 FD-01 Tu Phu at Dan: readings disagree and exclusion Sat undefined', () => {
    const a = d2ReadingStatus({ conditionStatus: M, exclusions: [{ defined: false, status: N }] });
    assert.equal(a.status, 'UNRESOLVED');
    assert.deepEqual(a.reasonCodes, ['BREAKING_CONDITION_UNDEFINED']);
    const b = d2ReadingStatus({ conditionStatus: M, exclusions: [] });
    assert.equal(b.status, 'APPLIES');
    const r = applyD2Policy({ definition: DEF, readings: [{ label: 'REVIEW_A', status: a.status }, { label: 'REVIEW_B', status: b.status }], readingRelation: 'UNRESOLVED_SOURCE_DISAGREEMENT', evidenceState: 'COMPLETE' });
    assert.equal(r.prospectiveStatus, 'UNRESOLVED');
    assert.ok(r.reasonCodes.includes('SOURCE_DISAGREEMENT_OPEN'));
    assert.notEqual(r.status, 'EXCLUDED');
    assert.notEqual(r.status, 'APPLIES');
    // Genuine contradiction: CONTESTED, no winner.
    const g = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES' }, { label: 'B', status: 'DOES_NOT_APPLY' }], readingRelation: 'GENUINE_CONTRADICTION', evidenceState: 'COMPLETE' });
    assert.equal(g.status, 'CONTESTED');
    // Differing readings with no relation recorded.
    const m = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES' }, { label: 'B', status: 'DOES_NOT_APPLY' }], evidenceState: 'COMPLETE' });
    assert.ok(m.reasonCodes.includes('READING_RELATION_MISSING'));
    // review LOW: a decisive unapproved convention never hides a declared contradiction; an approved decisive one is APPLIES_UNDER_CONVENTION
    const gc = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES' }, { label: 'B', status: 'DOES_NOT_APPLY' }], readingRelation: 'GENUINE_CONTRADICTION',
        conventions: [{ id: 'CONV-HOI-HOP-ZONE', decisive: true, approved: false }], evidenceState: 'COMPLETE' });
    assert.equal(gc.status, 'CONTESTED');
    assert.ok(gc.reasonCodes.includes('CONVENTION_UNAPPROVED:CONV-HOI-HOP-ZONE'));
    const uc = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES' }], conventions: [{ id: 'CONV-X', decisive: true, approved: true }], evidenceState: 'COMPLETE' });
    assert.deepEqual([uc.prospectiveStatus, uc.status], ['APPLIES_UNDER_CONVENTION', 'UNRESOLVED']);
    assert.equal(d2ReadingStatus({ conditionStatus: 'NOT_EVALUABLE', exclusions: [{ defined: false, status: 'NO_MATCH' }] }).status, 'NOT_EVALUABLE');
});

test('D2-R4 undefined exclusion is never DOES_NOT_APPLY or APPLIES while condition is not NO_MATCH', () => {
    for (const exclStatus of [M, N, U]) for (const cond of [M, U]) {
        const r = d2ReadingStatus({ conditionStatus: cond, exclusions: [{ defined: false, status: exclStatus }] });
        assert.equal(r.status, 'UNRESOLVED', `${cond}/${exclStatus}`);
        assert.ok(r.reasonCodes.includes('BREAKING_CONDITION_UNDEFINED'));
    }
    // condition NO_MATCH silences the exclusion.
    assert.equal(d2ReadingStatus({ conditionStatus: N, exclusions: [{ defined: false, status: M }] }).status, 'DOES_NOT_APPLY');
    // a defined matching exclusion still excludes, next to an undefined one.
    assert.equal(d2ReadingStatus({ conditionStatus: M, exclusions: [{ defined: true, status: M }, { defined: false, status: U }] }).status, 'EXCLUDED');
    assert.equal(d2ReadingStatus({ conditionStatus: M, exclusions: [{ defined: true, status: N }] }).status, 'APPLIES');
    assert.equal(d2ReadingStatus({ conditionStatus: M, exclusions: [{ defined: true, status: N }, { defined: false, status: N }] }).status, 'UNRESOLVED');
    assert.equal(d2ReadingStatus({ conditionStatus: M, exclusions: [{ status: M }] }).status, 'UNRESOLVED'); // defined missing counts as undefined
    // the breaking condition is structural only
    const p = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'EXCLUDED' }], evidenceState: 'COMPLETE' });
    assert.equal(p.status, 'EXCLUDED');
    assert.equal(p.breakingEffect, 'STRUCTURAL_ONLY');
    assert.equal(p.polarity, null);
});

test('D2-CX3 qualifier consulted: UNRESOLVED, effect NOT_AUTHORIZED, no weakened wording', () => {
    const u = d2ReadingStatus({ conditionStatus: M, qualifiers: [{ status: U }] });
    assert.equal(u.status, 'UNRESOLVED');
    assert.deepEqual(u.reasonCodes, ['QUALIFIER_UNRESOLVED']);
    assert.equal(u.qualifierEffect, 'NOT_AUTHORIZED');
    const m = d2ReadingStatus({ conditionStatus: M, qualifiers: [{ status: M }] });
    assert.equal(m.status, 'UNRESOLVED');
    assert.deepEqual(m.reasonCodes, ['QUALIFIER_EFFECT_REQUIRES_D2']);
    const both = d2ReadingStatus({ conditionStatus: M, qualifiers: [{ status: M }, { status: U }] });
    assert.deepEqual(both.reasonCodes, ['QUALIFIER_UNRESOLVED', 'QUALIFIER_EFFECT_REQUIRES_D2']);
    const r = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: m.status }], evidenceState: 'COMPLETE' });
    assert.equal(r.sentence, null);
    assert.equal(r.qualifierEffect, 'NOT_AUTHORIZED');
    assert.equal(r.grade, null);
});

test('D2-R5 a qualifier never raises a result', () => {
    // condition NO_MATCH: not consulted
    assert.deepEqual(d2ReadingStatus({ conditionStatus: N, qualifiers: [{ status: M }] }).reasonCodes, ['CONDITION_NOT_MET']);
    assert.equal(d2ReadingStatus({ conditionStatus: N, qualifiers: [{ status: M }, { status: U }] }).status, 'DOES_NOT_APPLY');
    // EXCLUDED: not consulted, stays EXCLUDED
    const ex = d2ReadingStatus({ conditionStatus: M, exclusions: [{ defined: true, status: M }], qualifiers: [{ status: M }] });
    assert.equal(ex.status, 'EXCLUDED');
    // qualifier NO_MATCH changes nothing
    assert.equal(d2ReadingStatus({ conditionStatus: M, qualifiers: [{ status: N }] }).status, 'APPLIES');
    assert.equal(d2ReadingStatus({ conditionStatus: U, qualifiers: [{ status: N }] }).status, 'UNRESOLVED');
    // an UNRESOLVED base stays UNRESOLVED with a MATCH qualifier
    assert.equal(d2ReadingStatus({ conditionStatus: U, qualifiers: [{ status: M }] }).status, 'UNRESOLVED');
});

test('D2-CX4 unsourced peer FD-P58: never positive; geometry-only negatives', () => {
    const pos = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES' }], evidenceState: 'COMPLETE', usage: 'unsourced_peer' });
    assert.equal(pos.prospectiveStatus, 'UNRESOLVED');
    assert.ok(pos.reasonCodes.includes('SOURCE_EVIDENCE_INCOMPLETE'));
    const neg = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'DOES_NOT_APPLY' }], evidenceState: 'COMPLETE', usage: 'unsourced_peer' });
    assert.equal(neg.status, 'DOES_NOT_APPLY');
    assert.ok(neg.reasonCodes.includes('FORMULA_GEOMETRY_ONLY'));
});

test('D2-CX5 decisive unapproved convention gives CONVENTION_UNAPPROVED; non-decisive is disclosed', () => {
    const r = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES' }], evidenceState: 'COMPLETE',
        conventions: [{ id: 'CONV-HOI-HOP-ZONE', decisive: true, approved: false }, { id: 'CONV-OTHER', decisive: false, approved: false }] });
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.reasonCodes.includes('CONVENTION_UNAPPROVED:CONV-HOI-HOP-ZONE'));
    assert.ok(!r.reasonCodes.includes('CONVENTION_UNAPPROVED:CONV-OTHER'));
    assert.deepEqual(r.disclosedConventions, ['CONV-OTHER']);
});

test('D2-R8 research decisions and missing evidence are never positive', () => {
    for (const researchDecision of ['PASSAGE_NOT_LOCATED', 'UNRESOLVED']) {
        const r = applyD2Policy({ definition: { ...DEF, researchDecision }, readings: [{ label: 'A', status: 'APPLIES' }], evidenceState: 'COMPLETE' });
        assert.equal(r.prospectiveStatus, 'UNRESOLVED');
        assert.ok(r.reasonCodes.includes('SOURCE_EVIDENCE_INCOMPLETE'));
    }
    assert.equal(applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES' }], evidenceState: 'PARTIAL' }).prospectiveStatus, 'UNRESOLVED');
    assert.equal(applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES' }], evidenceState: 'CONFLICT' }).reasonCodes.includes('DEFINITION_DISPUTE'), true);
    assert.equal(applyD2Policy({ definition: { ...DEF, researchDecision: 'PASSAGE_NOT_LOCATED' }, readings: [{ label: 'A', status: 'DOES_NOT_APPLY' }], evidenceState: 'COMPLETE' }).status, 'DOES_NOT_APPLY');
});

test('D2 gate: prospective positive is released as UNRESOLVED with D2_NOT_ADOPTED; incomplete identity is UNRESOLVED', () => {
    const r = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES' }, { label: 'B', status: 'APPLIES' }], evidenceState: 'COMPLETE' });
    assert.equal(r.prospectiveStatus, 'APPLIES');
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.reasonCodes.includes('D2_NOT_ADOPTED'));
    assert.equal(r.structuralOnly, true);
    assert.deepEqual(r.interpretation, { state: 'UNAVAILABLE', reason: 'OWNER_DECISION_BLOCKED', content: null, method: 'NONE' });
    assert.equal(r.runtimeFormulaChange, 'NOT_AUTHORIZED');
    assertInert(r);
    const conv = applyD2Policy({ definition: DEF, readings: [{ label: 'A', status: 'APPLIES_UNDER_CONVENTION' }], evidenceState: 'COMPLETE' });
    assert.equal(conv.status, 'UNRESOLVED');
    const bad = applyD2Policy({ definition: { ...DEF, passageDigest: null }, readings: [{ label: 'A', status: 'DOES_NOT_APPLY' }], evidenceState: 'COMPLETE' });
    assert.equal(bad.status, 'UNRESOLVED');
    assert.ok(bad.reasonCodes.includes('DEFINITION_IDENTITY_INCOMPLETE'));
    assert.equal(applyD2Policy({ definition: DEF, readings: [], evidenceState: 'COMPLETE' }).status, 'UNRESOLVED');
    assertInert(d2ReadingStatus({ conditionStatus: M }));
});

test('D2-R7 anchoring: branch is not a function palace; geometry refused; non-anchor refused', () => {
    const result = { status: 'UNRESOLVED' };
    const anchors = ['menh', 'quan_loc'];
    const ok = attachFormationToPalace({ result, functionId: 'quan_loc', anchors });
    assert.equal(ok.attached, true);
    assert.equal(ok.matchedAnchor, 'quan_loc');
    for (const f of [3, 'Tý', 'Hợi', '子', '亥', 'branch:3', 'Tị']) assert.deepEqual({ a: attachFormationToPalace({ result, functionId: f, anchors: [...anchors, f] }).attached, r: attachFormationToPalace({ result, functionId: f, anchors: [...anchors, f] }).reason }, { a: false, r: 'BRANCH_NOT_FUNCTION_PALACE' });
    for (const via of ['OPPOSITE', 'TAM_HOP', 'x']) assert.equal(attachFormationToPalace({ result, functionId: 'menh', anchors, via }).reason, 'GEOMETRY_RELOCATION_REFUSED');
    const no = attachFormationToPalace({ result, functionId: 'tai_bach', anchors });
    assert.equal(no.attached, false);
    assert.equal(no.reason, 'NOT_AN_ANCHOR');
    assert.equal(attachFormationToPalace({ result, functionId: 'menh', anchors: undefined }).reason, 'NOT_AN_ANCHOR');
});

test('D2-CX6 / R6 peers: statuses unchanged, no precedence, no netting, polarity never read', () => {
    const formations = [{ definitionId: 'FD-01-T1', status: 'APPLIES' }];
    const starUnits = [{ unitId: 'U-1', status: 'APPLIES', polarity: 'ADVERSE' }];
    const r = formationStarPeers({ formations, starUnits });
    assert.deepEqual(r.formations, [{ definitionId: 'FD-01-T1', status: 'APPLIES' }]);
    assert.deepEqual(r.starUnits, [{ unitId: 'U-1', status: 'APPLIES', polarity: 'ADVERSE' }]);
    assert.equal(r.precedence, 'NONE');
    assert.equal(r.netting, false);
    assert.equal(r.suppression, false);
    assert.notEqual(r.formations, formations); // deep copy
    assertInert(r);
    // relations
    const f = { kind: 'FormationRef', definitionId: 'FD-01-T1' }, s = { kind: 'StarUnitRef', unitId: 'U-1' };
    const rel = formationStarPeers({ formations, starUnits, relations: [
        { from: f, to: s, sourceStated: true }, { from: f, to: { kind: 'StarUnitRef', unitId: 'U-MISSING' } }, { from: 'FD-01-T1', to: 'U-1' }, { from: { kind: 'FormationRef' }, to: s }] });
    assert.deepEqual(rel.relations.map((x) => [x.peerState, x.effect]), [['PEERS_PRESENT', 'NOT_APPLIED'], ['PEER_UNKNOWN', 'NOT_APPLIED']]);
    assert.deepEqual(rel.refusedRelations.map((x) => x.reason), ['RELATION_NOT_ID_BOUND', 'RELATION_NOT_ID_BOUND']);
    // no flag can apply a relation (review LOW): a would-be ruleEAdopted option is ignored and every effect stays NOT_APPLIED
    const rule = formationStarPeers({ formations, starUnits, relations: [{ from: f, to: s, sourceStated: true }, { from: f, to: s }], ruleEAdopted: true });
    assert.deepEqual(rule.relations.map((x) => [x.effect, x.sourceStated]), [['NOT_APPLIED', true], ['NOT_APPLIED', false]]);
    assert.deepEqual(rule.formations, formations);
});

// ---------------------------------------------------------------------------------------------------------------------
// D-4
// ---------------------------------------------------------------------------------------------------------------------
const attr = (over = {}) => ({ sourceId: 'j2', editionId: 'iztro-juan2', locator: 'L664', passageDigest: 'd1', chartRevision: 'c1', sourceRevision: 's1', unitId: 'U-1', conventions: [], disputes: [], ...over });
const ev = (id, status, over = {}) => ({ kind: 'UNIT_RESULT', id, status, attribution: attr({ unitId: id, ...over }) });

test('D4 constants', () => {
    assert.deepEqual([...UNKNOWN_STATES], ['UNRESOLVED', 'NOT_EVALUABLE', 'CONTESTED', 'UNRESOLVED_D5', 'MISSING_CLAUSE', 'NOT_INTEGRATED', 'PEER_MISSING', 'PEER_UNKNOWN']);
});

test('D4-R3 allowlist (review MEDIUM): any status that is not a known determinate one is UNKNOWN, never silently known', () => {
    for (const s of ['PEER_UNKNOWN', 'WITHHELD', 'APPLIES ', 'applies', 'MATCH', 'SOMETHING_NEW']) {
        const c = makeClaim({ claimId: `C-${s}`, evidence: [ev('U-1', s)] });
        assert.equal(c.state, 'UNKNOWN', s);
        assert.deepEqual(c.unknowns, [{ id: 'U-1', status: s }]);
    }
    for (const s of ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED', 'COMPUTED']) assert.equal(makeClaim({ claimId: 'K', evidence: [ev('U-1', s)] }).state, 'EVIDENCED', s);
});

test('makeClaim: evidenced, unknown, refused states; never eligible for text', () => {
    const ok = makeClaim({ claimId: 'C1', evidence: [ev('U-1', 'APPLIES')] });
    assert.equal(ok.state, 'EVIDENCED');
    assert.equal(ok.eligibleForText, false);
    assert.deepEqual(ok.eligibilityReasons, ['ENTAILMENT_CONTRACT_NOT_ADOPTED', 'D4_NOT_ADOPTED']);
    assert.match(ok.claimDigest, /^[0-9a-f]{64}$/);
    assert.ok(!('text' in ok) && !('sentence' in ok));
    assertInert(ok);
    // aggregation never makes eligible
    assert.equal(makeClaim({ claimId: 'C2', evidence: [ev('U-1', 'APPLIES'), ev('U-2', 'APPLIES'), ev('U-3', 'APPLIES')] }).eligibleForText, false);
    // entailment supplied but unverifiable
    const ent = makeClaim({ claimId: 'C3', evidence: [ev('U-1', 'APPLIES')], entailment: { verified: true, ok: true } });
    assert.equal(ent.eligibleForText, false);
    assert.deepEqual(ent.eligibilityReasons, ['ENTAILMENT_CONTRACT_NOT_ADOPTED', 'D4_NOT_ADOPTED', 'ENTAILMENT_NOT_VERIFIED']);
    assert.deepEqual(ent.entailment, { recorded: true, verified: false });
    // empty evidence
    const empty = makeClaim({ claimId: 'C4', evidence: [] });
    assert.equal(empty.state, 'REFUSED');
    assert.ok(empty.reasons.includes('NO_EVIDENCE'));
    // missing attribution
    const miss = makeClaim({ claimId: 'C5', evidence: [{ kind: 'UNIT_RESULT', id: 'U-9', status: 'APPLIES', attribution: { sourceId: 'j2' } }] });
    assert.ok(miss.reasons.includes('ATTRIBUTION_INCOMPLETE:U-9'));
    assert.notEqual(miss.state, 'EVIDENCED');
    // both unitId and definitionId, or neither, is incomplete
    assert.ok(makeClaim({ claimId: 'C6', evidence: [ev('U-1', 'APPLIES', { definitionId: 'D' })] }).reasons.includes('ATTRIBUTION_INCOMPLETE:U-1'));
    // digest changes with evidence status and is stable
    assert.equal(makeClaim({ claimId: 'C1', evidence: [ev('U-1', 'APPLIES')] }).claimDigest, ok.claimDigest);
    assert.notEqual(makeClaim({ claimId: 'C1', evidence: [ev('U-1', 'DOES_NOT_APPLY')] }).claimDigest, ok.claimDigest);
});

test('D4-R3 unknown propagation: every unknown state is UNKNOWN, never dropped or negative', () => {
    for (const s of ['UNRESOLVED', 'NOT_EVALUABLE', 'CONTESTED', 'UNRESOLVED_D5', 'MISSING_CLAUSE', 'NOT_INTEGRATED', 'PEER_MISSING']) {
        const c = makeClaim({ claimId: 'CU', evidence: [ev('U-1', 'APPLIES'), ev('U-2', s)] });
        assert.equal(c.state, 'UNKNOWN', s);
        assert.deepEqual(c.unknowns, [{ id: 'U-2', status: s }]);
    }
    assert.equal(makeClaim({ claimId: 'CN', evidence: [ev('U-1', 'DOES_NOT_APPLY')] }).state, 'EVIDENCED'); // a negative is a known negative, not an unknown
});

test('D4-CX1 3 favourable + 1 UNRESOLVED: no conclusion, unknown disclosed, method NONE', () => {
    const claims = [1, 2, 3].map((i) => makeClaim({ claimId: `F${i}`, evidence: [ev(`U-${i}`, 'APPLIES')] }));
    claims.push(makeClaim({ claimId: 'A1', evidence: [ev('U-4', 'UNRESOLVED')] }));
    const s = synthesize({ scope: 'PALACE', palaceId: 'menh', claims });
    assert.equal(s.method, 'NONE');
    assert.equal(s.conclusion, null);
    assert.equal(s.verdict, null);
    assert.equal(s.score, null);
    assert.equal(s.ranking, null);
    assert.equal(s.netting, false);
    assert.equal(s.publication, 'WITHHELD');
    assert.equal(s.claims.length, 4);
    assert.deepEqual(s.unknowns, [{ claimId: 'A1', unknowns: [{ id: 'U-4', status: 'UNRESOLVED' }] }]);
    assert.equal(s.palaceId, 'menh');
    assertInert(s);
    assert.equal(synthesize({ scope: 'CHART', palaceId: 'menh', claims: [] }).palaceId, null);
    assert.throws(() => synthesize({ scope: 'X' }), /D4_SCOPE_INVALID/);
});

test('D4-CX2 presentationOrder reorders only; states unchanged; unknown ids ignored; unsourced refused', () => {
    const tat = makeClaim({ claimId: 'TAT', evidence: [ev('U-1', 'UNRESOLVED')] });
    const menh = makeClaim({ claimId: 'MENH', evidence: [ev('U-2', 'APPLIES')] });
    const base = synthesize({ scope: 'PALACE', palaceId: 'tat_ach', claims: [tat, menh] });
    const ord = synthesize({ scope: 'PALACE', palaceId: 'tat_ach', claims: [tat, menh], presentationOrder: { sourceRef: 'J2:664', order: ['MENH', 'GHOST', 'TAT'] } });
    assert.deepEqual(base.claims.map((c) => c.claimId), ['TAT', 'MENH']);
    assert.deepEqual(ord.claims.map((c) => c.claimId), ['MENH', 'TAT']);
    assert.deepEqual(ord.presentationOrder, { sourceRef: 'J2:664', order: ['MENH', 'TAT'], ignored: ['GHOST'] });
    for (const c of ord.claims) assert.deepEqual(c, base.claims.find((b) => b.claimId === c.claimId));
    assert.deepEqual(ord.unknowns, base.unknowns);
    assert.equal(ord.conclusion, null);
    const un = synthesize({ scope: 'PALACE', claims: [tat, menh], presentationOrder: { order: ['MENH'] } });
    assert.equal(un.presentationOrder, null);
    assert.equal(un.presentationOrderRefusal, 'PRESENTATION_ORDER_UNSOURCED');
    assert.deepEqual(un.claims.map((c) => c.claimId), ['TAT', 'MENH']);
    // partial order: unnamed claims follow
    const part = synthesize({ scope: 'PALACE', claims: [tat, menh], presentationOrder: { sourceRef: 'J2:664', order: ['MENH'] } });
    assert.deepEqual(part.claims.map((c) => c.claimId), ['MENH', 'TAT']);
});

test('D4-CX3 natal favourable vs hạn adverse: both kept, no precedence, no contradiction from polarity', () => {
    const natal = { ...makeClaim({ claimId: 'NATAL', evidence: [ev('U-1', 'APPLIES', { chartRevision: 'natal' })] }), polarity: 'FAVOURABLE' };
    const han = { ...makeClaim({ claimId: 'HAN', evidence: [ev('U-2', 'APPLIES', { chartRevision: 'han' })] }), polarity: 'ADVERSE' };
    const s = synthesize({ scope: 'CHART', claims: [natal, han] });
    assert.deepEqual(s.claims.map((c) => c.claimId), ['NATAL', 'HAN']);
    assert.deepEqual(s.contradictions, []);
    assert.ok(s.claims.every((c) => !('polarity' in c)));
    assert.equal(s.verdict, null);
    assert.equal(s.ranking, null);
});

test('D4-CX4 two sources in one claim is refused; separate attributed claims are fine', () => {
    const mixed = makeClaim({ claimId: 'MIX', evidence: [ev('U-1', 'APPLIES', { sourceId: 'j2' }), ev('U-2', 'APPLIES', { sourceId: 'tan-bien', editionId: 'tb' })] });
    assert.equal(mixed.state, 'REFUSED');
    assert.ok(mixed.reasons.includes('MIXED_SOURCE_CLAIM'));
    assert.equal(mixed.eligibleForText, false);
    const a = makeClaim({ claimId: 'A', evidence: [ev('U-1', 'APPLIES', { sourceId: 'j2' })] });
    const b = makeClaim({ claimId: 'B', evidence: [ev('U-2', 'APPLIES', { sourceId: 'tan-bien', editionId: 'tb' })] });
    assert.equal(a.state, 'EVIDENCED');
    assert.equal(b.state, 'EVIDENCED');
    assert.equal(synthesize({ scope: 'PALACE', claims: [a, b] }).claims.length, 2);
    // same source, same edition: one claim is fine
    assert.equal(makeClaim({ claimId: 'S', evidence: [ev('U-1', 'APPLIES'), ev('U-2', 'APPLIES')] }).state, 'EVIDENCED');
});

test('D4-R2 declared contradictions only', () => {
    const c1 = makeClaim({ claimId: 'C1', evidence: [ev('U-1', 'APPLIES')] }), c2 = makeClaim({ claimId: 'C2', evidence: [ev('U-2', 'APPLIES')] });
    const c3 = makeClaim({ claimId: 'C3', evidence: [ev('U-3', 'CONTESTED')] });
    assert.deepEqual(declaredContradictions([c1, c2], {}), []);
    const rel = declaredContradictions([c1, c2], { relations: [{ kind: 'CONTRADICTS', from: 'C1', to: 'C2', sourceStated: true }] });
    assert.deepEqual(rel.map((x) => [x.basis, x.claimIds, x.winner, x.netting]), [['SOURCE_RELATION', ['C1', 'C2'], null, false]]);
    assert.deepEqual(declaredContradictions([c1, c2], { relations: [{ kind: 'CONTRADICTS', from: 'C1', to: 'C2' }, { kind: 'CONTRADICTS', from: 'C1', to: 'NOPE', sourceStated: true }, { kind: 'SUPPORTS', from: 'C1', to: 'C2', sourceStated: true }] }), []);
    assert.deepEqual(declaredContradictions([c1, c2], { disputes: [{ disputeId: 'DSP', claimIds: ['C1', 'C2'] }, { disputeId: 'ONE', claimIds: ['C1'] }, { claimIds: ['C1', 'C2'] }] }).map((x) => [x.basis, x.disputeId]), [['DISPUTE', 'DSP']]);
    assert.deepEqual(declaredContradictions([c3], {}).map((x) => [x.basis, x.claimIds]), [['CONTESTED_EVIDENCE', ['C3']]]);
    assert.ok(Object.isFrozen(rel));
});

test('reviewBinding never creates eligibility; synthesisTextPrerequisites lists D4-R7 items', () => {
    const c = makeClaim({ claimId: 'C1', evidence: [ev('U-1', 'APPLIES')] });
    assert.deepEqual(reviewBinding(c, { claimDigest: c.claimDigest }), { bound: true, eligibleForText: false, reason: 'D4_R7_PREREQUISITES_MISSING' });
    assert.equal(reviewBinding(c, { claimDigest: 'x' }).bound, false);
    assert.equal(reviewBinding(c, null).bound, false);
    assert.equal(reviewBinding(c, {}).bound, false);
    assert.deepEqual(synthesisTextPrerequisites(c).missing, ['ENTAILMENT_SUCCESSOR_CONTRACT', 'PER_CLAIM_REVIEW_BOUND_TO_DIGEST']);
    assert.deepEqual(synthesisTextPrerequisites(c, { formation: true, brightness: true, tuHoa: true, vcd: true }).missing,
        ['ENTAILMENT_SUCCESSOR_CONTRACT', 'PER_CLAIM_REVIEW_BOUND_TO_DIGEST', 'D2_ADOPTION', 'D2_R3_INTERPRETATION_UNIT', 'M5_INTEROPERABILITY', 'D1_D6_ADOPTION', 'D3_ADOPTION', 'D5_ADOPTION']);
    assert.equal(synthesisTextPrerequisites(c).publication, 'WITHHELD');
    assertInert(synthesisTextPrerequisites(c));
});

test('synthesize normalises forged claims: eligibleForText forced false, extra fields dropped', () => {
    const c = { ...makeClaim({ claimId: 'C1', evidence: [ev('U-1', 'APPLIES')] }), eligibleForText: true, text: 'A sentence', publication: 'PUBLISHED', score: 9 };
    const s = synthesize({ scope: 'CHART', claims: [c] });
    assert.equal(s.claims[0].eligibleForText, false);
    assert.equal(s.claims[0].publication, 'WITHHELD');
    assert.ok(!('text' in s.claims[0]) && !('score' in s.claims[0]));
});

// ---------------------------------------------------------------------------------------------------------------------
// D-5
// ---------------------------------------------------------------------------------------------------------------------
const FUNCTIONS = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const MAIN = ['tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan'];
const star = (starId) => ({ starId, category: getStarById(starId).category });
/** 12 palaces, branchId 1..12 in FUNCTIONS order; the 14 main stars placed once, round robin over the palaces not in `avoid`; `extra` adds catalog stars per palace. */
function chart({ avoid = ['tu_tuc'], extra = {}, drop = [] } = {}) {
    const palaces = FUNCTIONS.map((functionId, i) => ({ functionId, branchId: i + 1, stars: [] }));
    const targets = palaces.filter((p) => !avoid.includes(p.functionId));
    MAIN.filter((id) => !drop.includes(id)).forEach((id, i) => targets[i % targets.length].stars.push(star(id)));
    for (const [fid, ids] of Object.entries(extra)) palaces.find((p) => p.functionId === fid).stars.push(...ids.map((id) => (typeof id === 'string' ? star(id) : id)));
    return { palaces };
}

test('catalog facts used by the D5 oracles', () => {
    assert.equal(MAIN.every((id) => getStarById(id)?.category === 'chinh_tinh'), true);
    assert.equal(getStarById('tuan').category, 'marker');
    assert.equal(getStarById('triet').category, 'marker');
    assert.equal(getStarById('hong_loan').category, 'phu_tinh');
    assert.equal(getStarById('thien_hinh').category, 'phu_tinh');
    assert.equal(getStarById('hoa_ky').category, 'tu_hoa');
    assert.equal(getStarById('van_xuong').category, 'phu_tinh');
});

test('oppositeBranch literals', () => {
    assert.equal(oppositeBranch(1), 7);
    assert.equal(oppositeBranch(7), 1);
    assert.equal(oppositeBranch(12), 6);
    assert.equal(oppositeBranch(6), 12);
    assert.equal(oppositeBranch(10), 4);
    for (const bad of [0, 13, null, undefined, 1.5, '3', NaN, -1]) assert.equal(oppositeBranch(bad), null);
});

test('D5 scopes and roster', () => {
    assert.equal(d5ScopeFor('tu_tuc').scopeId, 'D5-S1');
    assert.equal(d5ScopeFor('tu_tuc').status, 'RECOMMENDED_PENDING_OWNER_ADOPTION');
    assert.equal(d5ScopeFor('menh').scopeId, 'D5-S2');
    assert.equal(d5ScopeFor('menh').status, 'WITHHELD');
    assert.equal(d5ScopeFor('tai_bach').scopeId, 'D5-S3');
    assert.equal(d5ScopeFor('tai_bach').status, 'WITHHELD');
    assert.equal(d5ScopeFor(7), null);
    assert.equal(D5_SCOPES['D5-S1b'].status, 'WITHHELD');
    assert.equal(R_SECTION_CANDIDATE_ROSTER.length, 31);
    for (const id of ['tu_vi', 'pha_quan', 'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'thien_khoi', 'thien_viet', 'thien_hinh', 'dai_hao', 'tieu_hao', 'hoa_ky']) {
        assert.ok(R_SECTION_CANDIDATE_ROSTER.includes(id), id);
        assert.ok(getStarById(id), id);
    }
    assert.ok(!R_SECTION_CANDIDATE_ROSTER.includes('hong_loan'));
    assert.ok(!R_SECTION_CANDIDATE_ROSTER.includes('tuan'));
});

test('D5-CX1 Tu Tuc without a main star but with Van Xuong: UNRESOLVED, no borrowing', () => {
    const t = d5S1Trigger(chart({ extra: { tu_tuc: ['van_xuong'] } }));
    assert.equal(t.trigger, 'UNRESOLVED');
    assert.equal(t.reason, 'D5_TRIGGER_READING_DISAGREES');
    assert.deepEqual(t.readings, { R_MAIN: 'EMPTY', R_SECTION: 'OCCUPIED', R_LITERAL: 'OCCUPIED' });
    const b = d5BorrowingEvidence(chart({ extra: { tu_tuc: ['van_xuong'] } }));
    assert.equal(b.status, 'UNRESOLVED_D5');
    assert.deepEqual(b.prospective.context, []);
    assert.deepEqual(b.borrowedUnitIds, []);
});

test('D5-CX2 Tu Tuc with no star at all: MATCH, opposite palace cited as BORROWING_CONTEXT, no count', () => {
    const n = chart();
    const t = d5S1Trigger(n);
    assert.equal(t.trigger, 'MATCH');
    assert.equal(t.reason, null);
    assert.deepEqual(t.readings, { R_MAIN: 'EMPTY', R_SECTION: 'EMPTY_UNDER_CANDIDATE_ROSTER', R_LITERAL: 'EMPTY' });
    assert.equal(t.tuTucBranch, 10);
    assert.equal(t.oppositeBranch, 4);
    assert.equal(t.rosterStatus, 'CANDIDATE_NEEDS_REVIEW');
    assert.equal(t.markerReading, 'OPEN');
    const b = d5BorrowingEvidence(n);
    assert.equal(b.status, 'UNRESOLVED_D5');
    assert.deepEqual(b.holds, ['D5_NOT_ADOPTED', 'D5_S1_REQUIRED_EVIDENCE_MISSING']);
    assert.deepEqual(b.borrowedUnitIds, []);
    assert.deepEqual(b.borrowedMainStarIds, []);
    assert.equal(b.publication, 'WITHHELD');
    assert.deepEqual(b.interpretation, { state: 'UNAVAILABLE', reason: 'OWNER_DECISION_BLOCKED', content: null, method: 'NONE' });
    assert.equal(b.prospective.scope, 'D5-S1');
    assert.equal(b.prospective.oppositeBranch, 4);
    assert.equal(b.prospective.oppositeFunctionId, 'dien_trach');
    assert.deepEqual(b.prospective.context, [{ starId: 'vu_khuc', category: 'chinh_tinh', palaceFunctionId: 'dien_trach', citation: 'J2:602', role: 'BORROWING_CONTEXT' }]);
    assert.equal(b.prospective.childCount, null);
    assert.equal(b.prospective.countRule, 'D5-S1b WITHHELD');
    assert.equal(b.prospective.brightnessAtEmptyBranch, 'NOT_EVALUATED');
    assert.equal(b.prospective.tuanTrietEffect, 'NONE_ADOPTED');
    assert.equal(b.prospective.clauseScope, '主有幾子 only');
    assert.equal(b.requiredEvidence.length, 4);
    assertInert(b);
    assert.ok(Object.isFrozen(b.prospective.context));
    // capability cannot change it
    assert.deepEqual(d5BorrowingEvidence(n, { capability: createSimulatedAdoption() }), b);
});

test('D5-CX2b Tu Tuc holding only Thien Hinh or Hong Loan: R-LITERAL occupied, UNRESOLVED', () => {
    for (const id of ['thien_hinh', 'hong_loan']) {
        const t = d5S1Trigger(chart({ extra: { tu_tuc: [id] } }));
        assert.equal(t.trigger, 'UNRESOLVED', id);
        assert.equal(t.readings.R_LITERAL, 'OCCUPIED');
        assert.equal(t.readings.R_MAIN, 'EMPTY');
        assert.deepEqual(d5BorrowingEvidence(chart({ extra: { tu_tuc: [id] } })).prospective.context, []);
    }
    assert.equal(d5S1Trigger(chart({ extra: { tu_tuc: ['thien_hinh'] } })).readings.R_SECTION, 'OCCUPIED');
    assert.equal(d5S1Trigger(chart({ extra: { tu_tuc: ['hong_loan'] } })).readings.R_SECTION, 'EMPTY_UNDER_CANDIDATE_ROSTER');
    assert.equal(d5S1Trigger(chart({ extra: { tu_tuc: ['hoa_ky'] } })).trigger, 'UNRESOLVED'); // tu_hoa counts as a star of the engine profile
});

test('D5 Tuan/Triet only: whether a marker is a star of the engine profile is open, so the trigger is UNRESOLVED (never MATCH)', () => {
    const n = chart({ extra: { tu_tuc: ['tuan', 'triet'] } });
    const t = d5S1Trigger(n);
    assert.equal(t.trigger, 'UNRESOLVED');
    assert.equal(t.reason, 'D5_MARKER_READING_OPEN');
    assert.equal(t.markerReading, 'OPEN');
    assert.equal(t.readings.R_LITERAL, 'MARKER_ONLY_OPEN');
    assert.deepEqual(d5BorrowingEvidence(n).prospective.context, []);
    assert.equal(d5BorrowingEvidence(n).prospective.tuanTrietEffect, 'NONE_ADOPTED');
    // markers in the opposite palace are not cited as stars
    const opp = chart({ extra: { dien_trach: ['tuan'] } });
    assert.deepEqual(d5BorrowingEvidence(opp).prospective.context.map((c) => c.starId), ['vu_khuc']);
});

test('D5 main star present: NO_MATCH, no context', () => {
    const t = d5S1Trigger(chart({ avoid: [], extra: {} }));
    // round robin over all 12: tu_tuc (index 9) receives thien_luong? literal oracle below is checked through the trigger only
    assert.equal(t.trigger, 'NO_MATCH');
    assert.equal(t.reason, 'MAIN_STAR_PRESENT');
    assert.equal(t.readings.R_MAIN, 'OCCUPIED');
    assert.deepEqual(d5BorrowingEvidence(chart({ avoid: [] })).prospective.context, []);
});

test('D5 insufficient facts: incomplete inventory, duplicate or missing tu_tuc, unknown star, missing category', () => {
    for (const n of [chart({ drop: ['tu_vi'] }), { palaces: chart().palaces.slice(0, 11) }, null, {}, { palaces: [] }]) {
        const t = d5S1Trigger(n);
        assert.equal(t.trigger, 'UNRESOLVED');
        assert.equal(t.reason, 'INSUFFICIENT_FACTS');
        assert.equal(t.readings, null);
        assert.equal(d5BorrowingEvidence(n).status, 'UNRESOLVED_D5');
    }
    const dup = chart(); dup.palaces[2].functionId = 'tu_tuc';
    assert.equal(d5S1Trigger(dup).reason, 'INSUFFICIENT_FACTS');
    const none = chart(); none.palaces[9].functionId = 'x';
    assert.equal(d5S1Trigger(none).reason, 'INSUFFICIENT_FACTS');
    const badBranch = chart(); badBranch.palaces[9].branchId = 'Dậu';
    assert.equal(d5S1Trigger(badBranch).reason, 'INSUFFICIENT_FACTS');
    assert.equal(d5S1Trigger(chart({ extra: { tu_tuc: [{ starId: 'not_a_star', category: 'phu_tinh' }] } })).reason, 'INSUFFICIENT_FACTS');
    assert.equal(d5S1Trigger(chart({ extra: { tu_tuc: [{ starId: 'van_xuong' }] } })).reason, 'INSUFFICIENT_FACTS');
    assert.equal(d5S1Trigger(chart({ extra: { tu_tuc: [{ starId: 'van_xuong', category: 'chinh_tinh' }] } })).reason, 'INSUFFICIENT_FACTS');
});

test('D5-CX3 Tai Bach vo chinh dieu: UNRESOLVED_D5 with empty borrowed lists; other palaces WITHHELD', () => {
    const n = chart({ avoid: ['tai_bach'] });
    const r = d5PalaceEvidence(n, 'tai_bach');
    assert.equal(r.scope, 'D5-S3');
    assert.equal(r.status, 'WITHHELD');
    assert.equal(r.vcd, true);
    assert.equal(r.result, 'UNRESOLVED_D5');
    assert.deepEqual(r.borrowedUnitIds, []);
    assert.deepEqual(r.borrowedMainStarIds, []);
    assert.equal(r.geometry, 'NAVIGATION_ONLY');
    assertInert(r);
    const occ = d5PalaceEvidence(chart({ avoid: ['tu_tuc'] }), 'tai_bach');
    assert.equal(occ.vcd, false);
    assert.equal(occ.result, null);
    assert.equal(d5PalaceEvidence(chart({ drop: ['tu_vi'], avoid: ['tai_bach'] }), 'tai_bach').vcd, null);
    assert.equal(d5PalaceEvidence(n, 'nonexistent').vcd, null);
    assert.equal(d5PalaceEvidence(n, 'tu_tuc').status, 'REFUSED');
});

test('D5-CX4 Menh vo chinh dieu with Tuan: WITHHELD, no rescue reading', () => {
    const n = chart({ avoid: ['menh', 'tu_tuc'], extra: { menh: ['tuan'] } });
    const r = d5PalaceEvidence(n, 'menh');
    assert.equal(r.scope, 'D5-S2');
    assert.equal(r.status, 'WITHHELD');
    assert.equal(r.vcd, true); // the marker is not a main star
    assert.equal(r.result, 'UNRESOLVED_D5');
    assert.deepEqual(r.borrowedUnitIds, []);
    assert.deepEqual(r.borrowedMainStarIds, []);
    assert.equal(r.meaning ?? null, null);
    assert.ok(!('rescue' in r));
});

test('D5-CX5 empty Tu Tuc, opposite palace holds a malefic: context only; no count; no 守 application', () => {
    const n = chart({ extra: { dien_trach: ['kinh_duong'] } });
    const b = d5BorrowingEvidence(n);
    assert.equal(b.prospective.trigger.trigger, 'MATCH');
    assert.deepEqual(b.prospective.context.map((c) => [c.starId, c.palaceFunctionId, c.role, c.citation]),
        [['vu_khuc', 'dien_trach', 'BORROWING_CONTEXT', 'J2:602'], ['kinh_duong', 'dien_trach', 'BORROWING_CONTEXT', 'J2:602']]);
    assert.equal(b.prospective.childCount, null);
    assert.deepEqual(b.borrowedUnitIds, []);
    assert.deepEqual(b.borrowedMainStarIds, []);
    assert.equal(b.status, 'UNRESOLVED_D5');
    const json = JSON.stringify(b);
    assert.ok(!/ADVERSE|FAVOURABLE|polarity|fertil/i.test(json));
});

test('D5 dual marker guard: palace.isTuan and palace.isTriet flags hold UNRESOLVED even without marker star objects in stars[]', () => {
    for (const flag of [{ isTuan: true }, { isTriet: true }, { isTuan: true, isTriet: true }]) {
        const n = chart();
        Object.assign(n.palaces.find((p) => p.functionId === 'tu_tuc'), flag);
        const t = d5S1Trigger(n);
        assert.equal(t.trigger, 'UNRESOLVED', JSON.stringify(flag));
        assert.equal(t.reason, 'D5_MARKER_READING_OPEN');
        assert.equal(t.readings.R_LITERAL, 'MARKER_ONLY_OPEN');
        const b = d5BorrowingEvidence(n);
        assert.equal(b.status, 'UNRESOLVED_D5');
        assert.deepEqual(b.prospective.context, []);
        assert.deepEqual(d5BorrowingEvidence(n, { capability: createSimulatedAdoption() }), b);
    }
});

test('D2P-3 allowlist stays strictly closed for null, forged, simulated capabilities, spoofed identity-only objects, and non-source_bound usage', () => {
    assert.deepEqual(Object.keys(D2P3_TIER1_ALLOWLIST).sort(), ['FD-V07A', 'FD-V12A', 'FD-V55A']);
    for (const cap of [null, undefined, {}, { kind: 'b3-domain-contract-authority' }, createSimulatedAdoption()]) {
        assert.equal(isD2P3Tier1Allowed({ definitionId: 'FD-V07A' }, cap), false);
        assert.equal(isD2P3Tier1Allowed({ ...DEF, definitionId: 'FD-V07A', definitionDigest: D2P3_TIER1_ALLOWLIST['FD-V07A'] }, cap), false);
        assert.equal(isD2P3Tier1Allowed({ definitionId: 'FD-V07A', readings: [{}] }, cap, { usage: 'capture_bound' }), false);
    }
});

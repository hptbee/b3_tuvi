// P3 formation catalog V2: conflict variants (variant_of, attribution, conflictHold) and capture-bound PASSAGE_NOT_LOCATED
// entries, plus the star_on_branch leaf. Structural only; nothing here asserts meaning or prose.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, prepEngine, prepSynthetic, syntheticDefinition, completeEvidence } from './fixtures/formationsV3Charts.mjs';
import { evaluateFormation, evaluateFormationBatch } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import { validateFormationDefinition } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { loadFormationSources, normalizeEvidence } from '../src/knowledge/semantics/formationsV3/sources.js';
import { TRUSTED_FORMATION_DEFINITIONS, TRUSTED_FORMATION_CONVENTIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1, FORMATION_CAPTURES_V1 } from '../src/knowledge/semantics/formationsV3/catalogV2.js';

const SOURCES = loadFormationSources(ROOT, TRUSTED_FORMATION_DEFINITIONS);
const research = JSON.parse(readFileSync(resolve(ROOT, 'docs/knowledge/combination-research.json'), 'utf8')).entries;
const CONFLICTS = research.filter(r => r.decision === 'CONFLICT').map(r => r.combinationId).sort();

test('every V2 definition validates and every id is unique in the trusted pool', () => {
    for (const def of [...FORMATION_CONFLICT_VARIANTS_V1, ...FORMATION_CAPTURES_V1]) {
        const check = validateFormationDefinition(def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
        assert.equal(check.valid, true, `${def.definitionId} ${JSON.stringify(check.errors)}`);
    }
    assert.equal(new Set(TRUSTED_FORMATION_DEFINITIONS.map(d => d.definitionId)).size, TRUSTED_FORMATION_DEFINITIONS.length);
});

test('conflict variants: exactly one REVIEW_A and one REVIEW_B variant for each of the 9 CONFLICT research entries', () => {
    assert.equal(CONFLICTS.length, 9);
    assert.deepEqual([...new Set(FORMATION_CONFLICT_VARIANTS_V1.map(d => d.variantOf))].sort(), CONFLICTS);
    for (const combo of CONFLICTS) {
        const group = FORMATION_CONFLICT_VARIANTS_V1.filter(d => d.variantOf === combo);
        assert.deepEqual(group.map(d => d.attribution.reviewer).sort(), ['REVIEW_A', 'REVIEW_B'], combo);
        for (const def of group) {
            assert.equal(def.conflictHold.decided, false);
            const review = JSON.parse(readFileSync(resolve(ROOT, def.attribution.reviewRef), 'utf8'));
            assert.equal(review.model, def.attribution.model, def.definitionId);
            assert.equal(review.verdict, def.attribution.verdict, def.definitionId);
            // Every condition id the reviewer listed is accounted for, and nothing else.
            assert.deepEqual(Object.keys(def.decisionConditions).sort(), [...review.conditions].sort(), def.definitionId);
            assert.equal(SOURCES.get(def.definitionId).state, 'CONFLICT', def.definitionId);
        }
    }
});

test('conflict variants are UNRESOLVED on every engine chart, with the held structural status disclosed', () => {
    const ids = FORMATION_CONFLICT_VARIANTS_V1.map(d => d.definitionId);
    for (const [y, m, h, g] of [[1960, 1, 1, 0], [1973, 4, 9, 0], [1984, 4, 18, 1], [1991, 7, 17, 1], [2005, 10, 9, 0]]) {
        for (const r of evaluateFormationBatch(ids, prepEngine(y, m, h, g).prepared.handle, { sources: SOURCES }).results) {
            assert.equal(r.status, 'UNRESOLVED', r.definitionId);
            assert.equal(r.intrinsicResult, 'UNRESOLVED');
            assert.ok(r.reasonCodes.some(c => c.startsWith('VARIANT_CONFLICT_OPEN:combo_')), r.definitionId);
            assert.ok(['DOES_NOT_APPLY', 'UNRESOLVED', 'EXCLUDED', 'CONTESTED'].includes(r.variantHold.heldStructuralStatus));
            assert.equal(r.interpretationAllowed, false);
        }
    }
});

test('a conflict hold also keeps a matching geometry UNRESOLVED (Cự Nhật đồng cung at Mệnh)', () => {
    const chart = prepSynthetic({ menh: 3, stars: { 3: { major: ['Cự Môn', 'Thái Dương'] } }, castStarIds: ['cu_mon', 'thai_duong'] });
    for (const id of ['FD-V07A', 'FD-V07B']) {
        const r = evaluateFormation(id, chart.prepared.handle, { sources: SOURCES });
        assert.equal(r.readings[0].condition.status, 'MATCH');
        assert.equal(r.status, 'UNRESOLVED');
        assert.equal(r.variantHold.variantOf, 'combo_07');
    }
});

test('validator: a variant needs attribution and decided:false; a capture needs a pinned digest', () => {
    const v07 = structuredClone(FORMATION_CONFLICT_VARIANTS_V1.find(d => d.definitionId === 'FD-V07A'));
    assert.equal(validateFormationDefinition({ ...v07, conflictHold: { ...v07.conflictHold, decided: true } }, { conventions: TRUSTED_FORMATION_CONVENTIONS }).valid, false);
    const { attribution, ...noAttribution } = v07;
    assert.ok(attribution);
    assert.equal(validateFormationDefinition(noAttribution, { conventions: TRUSTED_FORMATION_CONVENTIONS }).valid, false);
    const c29 = structuredClone(FORMATION_CAPTURES_V1.find(d => d.definitionId === 'FD-C29'));
    assert.equal(validateFormationDefinition({ ...c29, sourceCapture: { ...c29.sourceCapture, excerptDigest: 'x' } }).valid, false);
});

test('captures: each pins a T1 excerpt of a PASSAGE_NOT_LOCATED entry; the digest verifies and evidence stays INCOMPLETE', () => {
    for (const def of FORMATION_CAPTURES_V1) {
        assert.equal(research.find(r => r.combinationId === def.researchRef).decision, 'PASSAGE_NOT_LOCATED');
        assert.equal(def.sourceCapture.witness, 'T1');
        const e = SOURCES.get(def.definitionId);
        assert.equal(e.state, 'INCOMPLETE', def.definitionId);
        assert.equal(e.digestVerified, true, def.definitionId);
        assert.ok(e.limitations.includes('CAPTURE_DIGEST_VERIFIED') && e.limitations.includes('CAPTURE_NOT_REVIEWED'));
    }
});

test('a tampered capture digest is reported as a mismatch', () => {
    const c29 = structuredClone(FORMATION_CAPTURES_V1.find(d => d.definitionId === 'FD-C29'));
    c29.sourceCapture.excerptDigest = '0'.repeat(64);
    const e = loadFormationSources(ROOT, [c29]).get('FD-C29');
    assert.equal(e.digestVerified, false);
    assert.ok(e.limitations.includes('CAPTURE_DIGEST_MISMATCH'));
});

test('FD-C29 Phong Lưu Thái Trượng: geometry matches but a capture can never be positive', () => {
    const chart = prepSynthetic({ menh: 3, stars: { 3: { major: ['Tham Lang'], bad: ['Đà La'] } }, castStarIds: ['tham_lang', 'da_la'] });
    const r = evaluateFormation('FD-C29', chart.prepared.handle, { sources: SOURCES });
    assert.equal(r.readings[0].condition.status, 'MATCH');
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.reasonCodes.includes('SOURCE_EVIDENCE_INCOMPLETE'));
    assert.equal(r.interpretationAllowed, false);
});

test('star_on_branch: every star on a listed branch; known absence is decisive', () => {
    const def = syntheticDefinition({ definitionId: 'SX-SOB', condition: { op: 'star_on_branch', starIds: ['thai_duong', 'thai_am'], branches: ['Tý', 'Hợi'] } });
    const run = spec => evaluateFormation('SX-SOB', prepSynthetic(spec).prepared.handle, { definitions: [def], sources: completeEvidence(['SX-SOB']) }).status;
    assert.equal(run({ menh: 2, stars: { 1: { major: ['Thái Dương'] }, 12: { major: ['Thái Âm'] } } }), 'APPLIES');
    assert.equal(run({ menh: 2, stars: { 1: { major: ['Thái Dương'] }, 6: { major: ['Thái Âm'] } } }), 'DOES_NOT_APPLY');
    assert.equal(run({ menh: 2, stars: { 1: { major: ['Thái Dương'] } }, castStarIds: ['thai_duong'] }), 'UNRESOLVED');
    assert.equal(validateFormationDefinition(syntheticDefinition({ definitionId: 'SX-SOB2', condition: { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['X'] } })).valid, false);
});

test('capture-bound evidence binds to its own capture: FD-C60A and FD-C60B (both combo_60) cannot swap disclosures', () => {
    const a = FORMATION_CAPTURES_V1.find(d => d.definitionId === 'FD-C60A');
    const b = FORMATION_CAPTURES_V1.find(d => d.definitionId === 'FD-C60B');
    assert.equal(a.researchRef, b.researchRef);
    const evA = SOURCES.get('FD-C60A'), evB = SOURCES.get('FD-C60B');
    assert.equal(normalizeEvidence(a, evA), evA, 'own evidence is kept');
    for (const [def, foreign] of [[a, evB], [b, evA]]) {
        const out = normalizeEvidence(def, foreign);
        assert.notEqual(out, foreign);
        assert.equal(out.passageDigest, null);
        assert.equal(out.digestVerified, false);
        assert.ok(!out.limitations.includes('CAPTURE_DIGEST_VERIFIED'));
    }
    // Same digest and locator but a different passage index is also refused.
    const moved = structuredClone(a);
    moved.sourceCapture.passageIndex = b.sourceCapture.passageIndex;
    assert.notEqual(normalizeEvidence(moved, evA), evA);
    // Evaluating one sibling with the other's evidence keyed under its id discloses nothing borrowed.
    const swapped = new Map([['FD-C60A', evB]]);
    const r = evaluateFormation('FD-C60A', prepEngine(1984, 4, 18, 1).prepared.handle, { sources: swapped });
    assert.equal(r.evidence.passageDigest, null);
    assert.equal(r.evidence.locator, null);
});

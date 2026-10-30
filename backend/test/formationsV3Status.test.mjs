import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyApplicability } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {
    FORMATION_STATUSES, kleeneAnd, kleeneOr, kleeneNot, mergeConventionOutcomes, mergeReadings, capBySource
} from '../src/knowledge/semantics/formationsV3/status.js';

const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';

test('FORMATION_STATUSES is the exact V3 vocabulary and is frozen', () => {
    assert.deepEqual([...FORMATION_STATUSES], ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'EXCLUDED', 'DOES_NOT_APPLY', 'NOT_EVALUABLE', 'CONTESTED']);
    assert.equal(Object.isFrozen(FORMATION_STATUSES), true);
});

test('L1: Kleene tables written out literally', () => {
    // rows and columns in order M, N, U
    const andTable = { 'M,M': M, 'M,N': N, 'M,U': U, 'N,M': N, 'N,N': N, 'N,U': N, 'U,M': U, 'U,N': N, 'U,U': U };
    const orTable = { 'M,M': M, 'M,N': M, 'M,U': M, 'N,M': M, 'N,N': N, 'N,U': U, 'U,M': M, 'U,N': U, 'U,U': U };
    // keys abbreviate the operands: M = MATCH, N = NO_MATCH, U = UNRESOLVED
    const full = { M, N, U };
    for (const [key, expected] of Object.entries(andTable)) assert.equal(kleeneAnd(key.split(',').map(k => full[k])), expected, `and ${key}`);
    for (const [key, expected] of Object.entries(orTable)) assert.equal(kleeneOr(key.split(',').map(k => full[k])), expected, `or ${key}`);
    assert.equal(kleeneNot(M), N);
    assert.equal(kleeneNot(N), M);
    assert.equal(kleeneNot(U), U);
    assert.equal(kleeneAnd([M, M, M]), M);
    assert.equal(kleeneAnd([M, U, N]), N);
    assert.equal(kleeneOr([N, N, N]), N);
    assert.equal(kleeneOr([N, U, M]), M);
});

test('L2: condition x exclusion (or none) through classifyApplicability, literal expectations from the order of 2.2', () => {
    const table = [
        // condition, exclusion, expected. Order: condition N -> DOES_NOT_APPLY; exclusion M -> EXCLUDED; any U -> UNRESOLVED; else APPLIES
        [N, M, 'DOES_NOT_APPLY'], [N, N, 'DOES_NOT_APPLY'], [N, U, 'DOES_NOT_APPLY'], [N, null, 'DOES_NOT_APPLY'],
        [M, M, 'EXCLUDED'], [M, N, 'APPLIES'], [M, U, 'UNRESOLVED'], [M, null, 'APPLIES'],
        [U, M, 'EXCLUDED'], [U, N, 'UNRESOLVED'], [U, U, 'UNRESOLVED'], [U, null, 'UNRESOLVED']
    ];
    for (const [condition, exclusion, expected] of table) assert.equal(classifyApplicability(condition, exclusion, false), expected, `${condition}/${exclusion}`);
});

test('convention merge: equal outcomes are non-decisive; differing unapproved is UNRESOLVED and keeps every alternative', () => {
    const conv = new Map([['C1', { id: 'C1', status: 'UNAPPROVED', alternatives: ['a', 'b'] }], ['C2', { id: 'C2', status: 'UNAPPROVED', alternatives: ['x', 'y'] }]]);
    const same = mergeConventionOutcomes([{ assignment: { C1: 'a' }, outcome: 'APPLIES' }, { assignment: { C1: 'b' }, outcome: 'APPLIES' }], conv);
    assert.deepEqual(same, { status: 'APPLIES', decisive: [], nonDecisive: ['C1'], unapproved: [], reasonCodes: [] });
    const differ = mergeConventionOutcomes([{ assignment: { C1: 'a' }, outcome: 'DOES_NOT_APPLY' }, { assignment: { C1: 'b' }, outcome: 'APPLIES' }], conv);
    assert.equal(differ.status, 'UNRESOLVED');
    assert.deepEqual(differ.unapproved, ['C1']);
    assert.deepEqual(differ.reasonCodes, ['CONVENTION_UNAPPROVED:C1']);
    // Only C1 matters; C2 is non-decisive even though it is enumerated.
    const two = mergeConventionOutcomes([
        { assignment: { C1: 'a', C2: 'x' }, outcome: 'DOES_NOT_APPLY' }, { assignment: { C1: 'a', C2: 'y' }, outcome: 'DOES_NOT_APPLY' },
        { assignment: { C1: 'b', C2: 'x' }, outcome: 'APPLIES' }, { assignment: { C1: 'b', C2: 'y' }, outcome: 'APPLIES' }], conv);
    assert.deepEqual([two.decisive, two.nonDecisive], [['C1'], ['C2']]);
});

test('convention merge: an approved decisive convention yields APPLIES_UNDER_CONVENTION; approval must name a real alternative', () => {
    const rows = [{ assignment: { C1: 'a' }, outcome: 'DOES_NOT_APPLY' }, { assignment: { C1: 'b' }, outcome: 'APPLIES' }];
    const approved = mergeConventionOutcomes(rows, new Map([['C1', { id: 'C1', status: 'APPROVED', approved: 'b', alternatives: ['a', 'b'] }]]));
    assert.equal(approved.status, 'APPLIES_UNDER_CONVENTION');
    const negative = mergeConventionOutcomes(rows, new Map([['C1', { id: 'C1', status: 'APPROVED', approved: 'a', alternatives: ['a', 'b'] }]]));
    assert.equal(negative.status, 'DOES_NOT_APPLY');
    const bogus = mergeConventionOutcomes(rows, new Map([['C1', { id: 'C1', status: 'APPROVED', approved: 'zzz', alternatives: ['a', 'b'] }]]));
    assert.equal(bogus.status, 'UNRESOLVED');
    const missing = mergeConventionOutcomes(rows, new Map());
    assert.equal(missing.status, 'UNRESOLVED');
});

test('reading merge never selects a winner: precedence UNRESOLVED_SOURCE_DISAGREEMENT, GENUINE_CONTRADICTION', () => {
    assert.deepEqual(mergeReadings(['APPLIES', 'APPLIES'], null), { status: 'APPLIES', reasonCodes: [] });
    assert.deepEqual(mergeReadings(['DOES_NOT_APPLY', 'DOES_NOT_APPLY'], 'GENUINE_CONTRADICTION'), { status: 'DOES_NOT_APPLY', reasonCodes: [] });
    assert.deepEqual(mergeReadings(['APPLIES', 'UNRESOLVED'], 'UNRESOLVED_SOURCE_DISAGREEMENT'), { status: 'UNRESOLVED', reasonCodes: ['SOURCE_DISAGREEMENT_OPEN'] });
    assert.deepEqual(mergeReadings(['APPLIES', 'DOES_NOT_APPLY'], 'GENUINE_CONTRADICTION'), { status: 'CONTESTED', reasonCodes: ['GENUINE_CONTRADICTION_READINGS'] });
    assert.equal(mergeReadings(['APPLIES', 'DOES_NOT_APPLY'], null).status, 'UNRESOLVED');
});

test('source cap: only positives degrade; negatives keep their value; unsourced negatives disclose geometry-only', () => {
    assert.deepEqual(capBySource('APPLIES', 'COMPLETE'), { status: 'APPLIES', reasonCodes: [] });
    assert.deepEqual(capBySource('APPLIES', 'INCOMPLETE'), { status: 'UNRESOLVED', reasonCodes: ['SOURCE_EVIDENCE_INCOMPLETE'] });
    assert.deepEqual(capBySource('APPLIES_UNDER_CONVENTION', 'CONFLICT'), { status: 'UNRESOLVED', reasonCodes: ['DEFINITION_DISPUTE'] });
    assert.deepEqual(capBySource('APPLIES', 'COMPLETE', 'unsourced_peer'), { status: 'UNRESOLVED', reasonCodes: ['SOURCE_EVIDENCE_INCOMPLETE'] }, 'an unsourced peer is never positive');
    assert.deepEqual(capBySource('APPLIES_UNDER_CONVENTION', 'COMPLETE', 'unsourced_peer').status, 'UNRESOLVED');
    assert.deepEqual(capBySource('APPLIES', 'COMPLETE', 'synthetic_test_fixture'), { status: 'APPLIES', reasonCodes: [] });
    assert.deepEqual(capBySource('DOES_NOT_APPLY', 'INCOMPLETE'), { status: 'DOES_NOT_APPLY', reasonCodes: [] });
    assert.deepEqual(capBySource('DOES_NOT_APPLY', 'INCOMPLETE', 'unsourced_peer'), { status: 'DOES_NOT_APPLY', reasonCodes: ['FORMULA_GEOMETRY_ONLY'] });
    assert.deepEqual(capBySource('EXCLUDED', 'INCOMPLETE', 'unsourced_peer'), { status: 'EXCLUDED', reasonCodes: ['FORMULA_GEOMETRY_ONLY'] });
    assert.deepEqual(capBySource('CONTESTED', 'INCOMPLETE'), { status: 'CONTESTED', reasonCodes: [] });
    assert.deepEqual(capBySource('UNRESOLVED', 'CONFLICT'), { status: 'UNRESOLVED', reasonCodes: [] });
});

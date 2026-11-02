import test from 'node:test';
import assert from 'node:assert/strict';
import { B19D19_RULES, matchB19D19NecessaryOperands as match } from '../src/knowledge/semantics/interpretationV3/b19d19RuleIdentities.mjs';

const facts = (branchId, overrides = {}) => ({
  hostStarId: 'thien_dong', palaceId: 'menh', branchId, birthStem: 'Canh', ...overrides,
});

test('B19D19 keeps original Chinese outcomes, distinct source layers and non-executable identities', () => {
  assert.equal(B19D19_RULES.PROSE_HOI_CANH.unitId, 'M3:menh:thien_dong:04a');
  assert.equal(B19D19_RULES.PROSE_HOI_CANH.outcome, '下局');
  assert.equal(B19D19_RULES.QA_DAU_CANH.candidateId, 'B19D19-QA-CANH-DAU');
  assert.equal(B19D19_RULES.QA_DAU_CANH.outcome, '終身不守');
  assert.equal(B19D19_RULES.PROSE_HOI_CANH.executable, false);
  assert.equal(B19D19_RULES.QA_DAU_CANH.executable, false);
});

test('Hợi + Canh matches prose only; Dậu + Canh matches Q&A context only', () => {
  assert.deepEqual([match(facts(12)).proseHoiCanh, match(facts(12)).qaDauCanhContext], [true, false]);
  assert.deepEqual([match(facts(10)).proseHoiCanh, match(facts(10)).qaDauCanhContext], [false, true]);
});

test('unrelated or incomplete facts do not match either clause', () => {
  for (const input of [facts(11), facts(12, { birthStem: 'Binh' }), facts(10, { birthStem: null }),
    facts(12, { hostStarId: 'thien_phu' }), facts(10, { palaceId: 'quan_loc' }),
    facts(undefined), {}, null]) {
    const result = match(input ?? undefined);
    assert.equal(result.proseHoiCanh, false);
    assert.equal(result.qaDauCanhContext, false);
  }
});

test('a necessary operand match never grants domain authority or publication', () => {
  for (const branchId of [12, 10, 1]) {
    const result = match(facts(branchId));
    assert.equal(result.authority, 'NONE');
    assert.equal(result.publication, 'WITHHELD');
    assert.equal(result.proseHoiCanh && result.qaDauCanhContext, false);
  }
});

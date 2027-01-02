import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizePotential } from './rankTet2027FormationDrafts.mjs';

const row = (hour, gender, hash, status = 'APPLIES') => ({
  inputId: '2027-01-30|h='+hour+'|g='+gender, groupKey: hash.repeat(64)+'|lateTy:'+(hour===23?1:0),
  iso: '2027-01-30', hour, gender, status, emptyMajor:true, emptyTier1:false, thanCuFunctionId:'menh',
  anchorHasThan:true, notEvaluableSlots:7, baselineTier1:{menh:true,tai_bach:false,quan_loc:false,phu_the:false,phuc_duc:true,tu_tuc:false}
});

test('counts reporting and canonical keys separately; raw-input partitions are not a published gain', () => {
  const result = summarizePotential([row(0, -1, 'a'), row(1, -1, 'b'), row(2, -1, 'b'), row(23, -1, 'a'),
    row(1, 1, 'c', 'UNKNOWN'), row(2, 1, 'c', 'UNKNOWN')]);
  assert.equal(result.inputs, 6);
  assert.equal(result.reportingGroups, 4);
  assert.equal(result.applicableInputs, 4);
  assert.equal(result.applicableReportingGroups, 3);
  assert.equal(result.applicableCanonicalKeys, 2);
  assert.equal(result.majorEmptyPotentialReportingGroups, 3);
  assert.equal(result.tier1EmptyPotentialReportingGroups, 0);
  assert.equal(result.statuses.UNKNOWN, 2);
  assert.equal(result.byGender.female.applicableReportingGroups, 3);
  assert.equal(result.byGender.male.applicableReportingGroups, 0);
  assert.equal(result.baselineNotEvaluableSlotsAmongApplicable, 28);
  assert.equal(result.baselineTier1AbsentByPalaceAmongAnchorMatches.quan_loc.applicableInputs, 4);
  assert.equal(result.actualPublishedGain, null);
});

test('rejects mismatched reporting-group evidence, duplicate input, invalid status and late Ty drift', () => {
  assert.throws(() => summarizePotential([row(1,1,'a'), row(2,1,'a','DOES_NOT_APPLY')]), /reporting group disagrees/);
  assert.throws(() => summarizePotential([row(1,1,'a'), row(1,1,'b')]), /duplicate\/missing identity/);
  assert.throws(() => summarizePotential([row(0,1,'a','BOGUS')]), /unexpected status/);
  assert.throws(() => summarizePotential([{...row(23,1,'a'),groupKey:'a'.repeat(64)+'|lateTy:0'}]));
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesStagedCorrection } from './editorial-resume.mjs';

const planned = {
  unitId: 'P2:vu_khuc:tu_tuc:1', starId: 'v3u-example',
  predecessorContentDigest: 'predecessor', predecessorSourceRevision: 'source',
  servedUnderDecisions: ['MDC-P2SETS/1#P2-J2-604'],
};
const staged = {
  candidateVersion: 'test+r2',
  editorial: { exclusionVi: 'Corrected disclosure' },
  sentenceMap: [{ field: 'exclusionVi', sourceIds: ['J2-604'] }],
  stagedRevisionPreview: { revision: 2, rationale: 'Correct disclosure', preservedAddedSourceRefs: [{ id: 'J2-604', sha256: 'source hash' }] },
};

test('resume recognizes the exact correction with the final allocated QA ID', () => {
  const record = {
    starId: planned.starId, definition: { unitId: planned.unitId }, sourceRevision: planned.predecessorSourceRevision,
    editorialDefinition: {
      candidateVersion: staged.candidateVersion, editorial: staged.editorial, sentenceMap: staged.sentenceMap,
      servedUnder: { decisions: planned.servedUnderDecisions },
      revision: { revision: 2, rationale: 'Correct disclosure', baseDigest: 'predecessor',
        motivatedBy: { kind: 'post_release_correction', findingId: 'V3-QA-174' },
        addedSourceRefs: staged.stagedRevisionPreview.preservedAddedSourceRefs },
    },
  };
  assert.equal(matchesStagedCorrection(record, planned, staged), true);
  for (const mutate of [
    (r) => { delete r.editorialDefinition.revision; },
    (r) => { r.editorialDefinition.revision.baseDigest = 'different predecessor'; },
    (r) => { r.editorialDefinition.revision.motivatedBy.kind = 'approved'; },
    (r) => { r.editorialDefinition.editorial.exclusionVi = 'different text'; },
    (r) => { r.editorialDefinition.sentenceMap[0].sourceIds = []; },
    (r) => { r.editorialDefinition.revision.addedSourceRefs[0].sha256 = 'different bytes'; },
    (r) => { r.editorialDefinition.servedUnder.decisions = []; },
    (r) => { r.sourceRevision = 'different source'; },
  ]) {
    const changed = structuredClone(record);
    mutate(changed);
    assert.equal(matchesStagedCorrection(changed, planned, staged), false);
  }
});

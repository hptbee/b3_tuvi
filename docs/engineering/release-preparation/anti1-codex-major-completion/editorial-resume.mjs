import { equal } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { V3_POST_RELEASE_KIND } from '../../../../backend/src/knowledge/v3Release/v3Revisions.js';

// The canonical loader has already validated the revision chain and QA report bytes.
export function matchesStagedCorrection(record, planned, staged) {
  const { editorialDefinition, sourceRevision } = record;
  const { revision } = editorialDefinition;
  const preview = staged.stagedRevisionPreview;
  return record.starId === planned.starId && record.definition.unitId === planned.unitId
    && sourceRevision === planned.predecessorSourceRevision
    && revision?.baseDigest === planned.predecessorContentDigest
    && revision.revision === preview.revision
    && revision.motivatedBy?.kind === V3_POST_RELEASE_KIND
    && revision.rationale === preview.rationale
    && editorialDefinition.candidateVersion === staged.candidateVersion
    && equal(editorialDefinition.servedUnder?.decisions ?? [], planned.servedUnderDecisions ?? [])
    && equal(editorialDefinition.editorial, staged.editorial)
    && equal(editorialDefinition.sentenceMap, staged.sentenceMap)
    && equal(revision.addedSourceRefs ?? [], preview.preservedAddedSourceRefs ?? []);
}

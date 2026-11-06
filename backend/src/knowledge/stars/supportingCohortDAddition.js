// Preserve the original D derivation through the shared bounded, pinned composer.
import {appendPreparedSupportingCohort} from './supportingPreparedCohort.js';
import {SUPPORTING_COHORT_D} from './supportingRegistrations.js';
export function appendPreparedCohortD(packet,read){
 return appendPreparedSupportingCohort(packet,read,{...SUPPORTING_COHORT_D,recordPrefix:'proposal.supporting-cohort-d.'});
}

// Campaign metadata only. Exact review prose remains in ignored bundles produced by prepare-ai-review.mjs.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {REPO_ROOT} from '../../backend/scripts/buildStarRelease.mjs';
import {auditSupportingRelease} from './audit-supporting-release.mjs';

export const HELD_IDS = Object.freeze(['thien_tai','giai_than','thai_tue','quan_phu_f9','thieu_am','tuong_quan','dau_quan','pha_toai','thien_quan','phuong_cac','long_tri','thien_phuc','thien_khong','dao_hoa']);
export const HANDOFF_PATH = 'docs/engineering/supporting-campaign/held-review/handoff.generated.json';
export function heldHandoff(audit) {
    const records = HELD_IDS.map(starId => {
        const matches = audit.records.filter(r => r.starId === starId && r.recordId === `supporting-stars-v1.${starId}`); // the star's primary record (OD-SUP-TQ-01)
        if (matches.length !== 1 || matches[0].release !== 'withheld') throw Error(`HELD_COHORT_STATE:${starId}`);
        const r = matches[0];
        return {starId, recordId:r.recordId, contentDigest:r.contentDigest, sourceRevision:r.sourceRevision,
            editorialVersion:r.editorialVersion, classification:r.classification, publication:r.release,
            blockers:r.blockers, source:r.source, regression:r.regression, review:r.review,
            currentDecisions:r.currentDecisions, defaultHandoff:r.handoff};
    });
    return {schema:'b3.supporting-held-review-handoff/1',
        notice:'Metadata only. Reproduce private bundles with the existing commands. Source readiness is not an editorial verdict, source authentication, rights clearance or publication.',
        policy:audit.policy, classifications:Object.fromEntries([...new Set(records.map(r=>r.classification))].sort().map(k=>[k,records.filter(r=>r.classification===k).length])),
        registeredReviewers:audit.registeredReviewers, reviewerExecution:'REVIEW_NOT_PERFORMED', records};
}
export function generateHeldHandoff({root=REPO_ROOT}={}) {return heldHandoff(auditSupportingRelease({root}));}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const args=process.argv.slice(2);
    if(args.length!==1 || !['--check','--write'].includes(args[0]))throw Error('Use --check or --write');
    const output=JSON.stringify(generateHeldHandoff(),null,2)+'\n',target=path.join(REPO_ROOT,HANDOFF_PATH);
    if(args[0]==='--check') {if(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==output)throw Error('STALE_SUPPORTING_HELD_HANDOFF');}
    else {fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,output);}
    console.log('Held metadata binds the14 baseline-held records at their current digests; not the full canonical census. No review or publication performed.');
}

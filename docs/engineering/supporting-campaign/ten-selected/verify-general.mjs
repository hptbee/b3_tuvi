// Existing preparation/release/runtime gates only; no reviewer decision or public artifact is written.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {runPrepare} from '../../../../scripts/release/prepare-ai-review.mjs';
import {defaultSupportingStarRelease} from '../../../../backend/src/knowledge/stars/supportingStarRelease.js';
export const IDS=Object.freeze(['dao_hoa','thien_khong','phuong_cac','long_tri','thien_quan','thien_phuc','thien_tai','giai_than','luu_ha','thai_tue']);
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const expected=JSON.parse(fs.readFileSync(new URL('general-verified.json',import.meta.url)));
const inventory=JSON.parse(fs.readFileSync(path.join(root,'docs/engineering/supporting-campaign/inventory.generated.json')));
assert.deepEqual(expected.records.map(r=>r.starId),IDS);
for(const row of expected.records){
 const i=inventory.rows.find(r=>r.starId===row.starId);
 assert.equal(i.general.contentDigest,row.contentDigest);
 const args=['--library','supporting','--star',row.starId];
 if(['thien_tai','giai_than','thai_tue'].includes(row.starId))args.push('--complete-source-context');
 const written=runPrepare(args,{root});
 const b=JSON.parse(fs.readFileSync(path.join(root,written)));
 for(const field of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(b[field],row[field]);
 assert.deepEqual(b.currentEvaluation.reasons,['AI_NO_DECISION']);
 assert.deepEqual(b.currentEvaluation.checks,{integrity:true,regression:true,aiVerification:false});
 assert.ok(b.citations.length>0);
 assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
 const projection=defaultSupportingStarRelease.entry(row.starId);
 assert.deepEqual(Object.keys(projection).sort(),['schema','starId','displayName','scope','publication'].sort());
 assert.deepEqual(projection.publication,{state:'withheld',audience:'public'});
 console.log(`${row.starId}: exact-current source/bundle checks PASS; public projection WITHHELD; REVIEW_NOT_PERFORMED`);
}

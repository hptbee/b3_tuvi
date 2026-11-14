// Exact current source-definition/content binding only; never an editorial report or release.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {deriveSupportingTueCaiTuongRecords,V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS as pins} from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../../../../backend/scripts/buildV3Release.mjs';
import {syncAiLedger,serialize} from '../../../../backend/scripts/buildStarRelease.mjs';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const records=deriveSupportingTueCaiTuongRecords(p=>fs.readFileSync(path.join(root,p),'utf8'));
const inputs=readV3Inputs(V3_LIBRARY,root);
if(inputs.revisionProblem)throw Error('SOURCE_INPUT_INVALID');
// Identity-only scaffold stays in memory; no canonical ledger or decision is written.
const evaluation=deriveV3Release({...inputs,aiLedger:serialize(syncAiLedger(V3_LIBRARY,inputs.packet,inputs.aiLedger))}).evaluation;
for(const record of records){const result=evaluation.records.find(r=>r.starId===record.starId);
 if(!result?.checks.integrity||!result.checks.regression||result.checks.aiVerification||JSON.stringify(result.reasons)!=='["AI_NO_DECISION"]')throw Error('NOT_CURRENT_UNREVIEWED_WITHHELD');}
const handoff={schema:'b3.v3-supporting-source-handoff/1',scope:'EXACT_SOURCE_AND_CONTENT_BINDING_NOT_REVIEW',
 canonicalPrerequisite:'Registered WITHHELD; parent must integrate the reviewed published-executor routing before future release; no review or release is granted here.',
 sourceFamilies:1,sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',editorialReview:'REVIEW_NOT_PERFORMED',publication:'WITHHELD',
 records:records.map(r=>({unitId:r.definition.unitId,starId:r.starId,recordId:r.recordId,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,
 contentDigest:r.contentDigest,anchors:r.definition.anchors,
 prepare:'node scripts/release/prepare-ai-review.mjs --library v3 --star '+r.starId})),
 sourceInputs:[...new Set(pins.flatMap(pin=>[pin.cohort,pin.units,...JSON.parse(fs.readFileSync(path.join(root,pin.cohort),'utf8')).sources.map(s=>s.path)]))]};
const text=JSON.stringify(handoff,null,2)+'\n',target=fileURLToPath(new URL('./handoff.json',import.meta.url));
if(process.argv[2]==='--write'&&process.argv.length===3)fs.writeFileSync(target,text);
else if(process.argv.length>2||fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==text)throw Error('STALE_SUPPORTING_V3_HANDOFF_OR_ARGUMENT');
console.log(JSON.stringify({records:records.length,review:handoff.editorialReview,publication:handoff.publication}));

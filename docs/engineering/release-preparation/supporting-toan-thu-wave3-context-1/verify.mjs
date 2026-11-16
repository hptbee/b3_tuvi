// Exact current source-definition/content binding only; never an editorial report or release.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {deriveSupportingToanThuWave3Records,V3_SUPPORTING_TOAN_THU_WAVE3_REGISTRATIONS as pins} from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import {equal,digestOf,rightsWordingIn} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {parseStrictJson} from '../../../../backend/src/knowledge/stars/starReleaseGates.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../../../../backend/scripts/buildV3Release.mjs';
import {syncAiLedger,serialize} from '../../../../backend/scripts/buildStarRelease.mjs';

const root=fileURLToPath(new URL('../../../../',import.meta.url));
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');
const records=deriveSupportingToanThuWave3Records(read);
// The 189 records of main 4ce19f31 (identity from its AI ledger), which this registration only appends to.
const baseline=parseStrictJson(read('docs/engineering/release-preparation/supporting-toan-thu-wave3-context-1/baseline.json'));
const inputs=readV3Inputs(V3_LIBRARY,root);
if(inputs.revisionProblem)throw Error('SOURCE_INPUT_INVALID');
const packet=parseStrictJson(inputs.packet);
if(packet.records.length!==baseline.records.length+records.length)throw Error('PACKET_COUNT_MISMATCH');
for(const [i,b]of baseline.records.entries()){
 const r=packet.records[i];
 if(!equal({starId:r.starId,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,contentDigest:r.contentDigest},b))throw Error('BASELINE_RECORD_CHANGED:'+b.starId);
}
// Identity-only check stays in memory; canonical ledger synchronization is driven separately by buildV3Release.mjs.
const evaluation=deriveV3Release({...inputs,aiLedger:serialize(syncAiLedger(V3_LIBRARY,inputs.packet,inputs.aiLedger))}).evaluation;
for(const record of records){
 if(rightsWordingIn(record.publicContent))throw Error('RIGHTS_WORDING_IN_PUBLIC_CONTENT:'+record.starId);
 if(/\p{Script=Han}/u.test(JSON.stringify(record.publicContent)))throw Error('HAN_IN_PUBLIC_CONTENT:'+record.starId);
 const result=evaluation.records.find(r=>r.starId===record.starId);
 if(!result?.checks.integrity||!result?.checks.regression||result.checks.aiVerification||JSON.stringify(result.reasons)!=='["AI_NO_DECISION"]')throw Error('NOT_CURRENT_UNREVIEWED_WITHHELD:'+record.starId);
}
const handoff={schema:'b3.v3-supporting-source-handoff/1',scope:'EXACT_SOURCE_AND_CONTENT_BINDING_NOT_REVIEW',
 canonicalPrerequisite:'Registered WITHHELD in shared V3 release inputs and published-executor routing; no editorial review or release is granted here.',
 sourceFamilies:1,sourceFamily:'SUPPORTING_TOAN_THU',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',editorialReview:'REVIEW_NOT_PERFORMED',publication:'WITHHELD',
 cohortPin:{cohort:pins[0].cohort,cohortSha256:pins[0].cohortSha256,units:pins[0].units,unitsSha256:pins[0].unitsSha256},
 records:records.map(r=>({unitId:r.definition.unitId,starId:r.starId,recordId:r.recordId,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,
  contentDigest:r.contentDigest,editorialDigest:digestOf(r.editorialDefinition.editorial),anchors:r.definition.anchors,
  prepare:'node scripts/release/prepare-ai-review.mjs --library v3 --star '+r.starId})),
 sourceInputs:[...new Set(pins.flatMap(pin=>[pin.cohort,pin.units,...parseStrictJson(read(pin.cohort)).sources.map(s=>s.path)]))]};
const text=JSON.stringify(handoff,null,2)+'\n',target=fileURLToPath(new URL('./handoff.json',import.meta.url));
if(process.argv[2]==='--write'&&process.argv.length===3)fs.writeFileSync(target,text);
else if(process.argv.length>2||fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==text)throw Error('STALE_SUPPORTING_V3_HANDOFF_OR_ARGUMENT');
console.log(JSON.stringify({records:records.length,baselineRecords:baseline.records.length,totalPacketRecords:packet.records.length,review:handoff.editorialReview,publication:handoff.publication}));

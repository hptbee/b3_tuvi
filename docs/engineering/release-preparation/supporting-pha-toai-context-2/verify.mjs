// Exact current successor source-definition/content binding only; never an editorial report or release.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {deriveSupportingLuuPhaRecords,deriveSupportingLuuPhaBaseRecords,V3_SUPPORTING_LUU_PHA_SUCCESSOR_REGISTRATIONS as pins} from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../../../../backend/scripts/buildV3Release.mjs';
const root=fileURLToPath(new URL('../../../../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const current=deriveSupportingLuuPhaRecords(read),base=deriveSupportingLuuPhaBaseRecords(read);
const inputs=readV3Inputs(V3_LIBRARY,root);
if(inputs.revisionProblem)throw Error('SOURCE_INPUT_INVALID');
const evaluation=deriveV3Release(inputs).evaluation;
const records=pins.map(pin=>{
 const record=current.find(r=>r.definition.unitId===pin.unitIds[0]),old=base.find(r=>r.definition.unitId===pin.unitIds[0]),result=evaluation.records.find(r=>r.starId===record.starId);
 if(record.contentDigest!==pin.contentDigest||old.contentDigest!==pin.baseDigest||!result?.checks.integrity||!result.checks.regression||result.checks.aiVerification||JSON.stringify(result.reasons)!=='["AI_NO_DECISION"]')throw Error('NOT_CURRENT_UNREVIEWED_WITHHELD_SUCCESSOR');
 return {unitId:record.definition.unitId,starId:record.starId,recordId:record.recordId,sourceRevision:record.sourceRevision,editorialVersion:record.editorialVersion,contentDigest:record.contentDigest,
  anchors:record.definition.anchors,supersedes:{contentDigest:old.contentDigest,sourceRevision:old.sourceRevision,editorialVersion:old.editorialVersion,unit:record.definition.lineage.unit.supersedes},
  prepare:'node scripts/release/prepare-ai-review.mjs --library v3 --star '+record.starId+' --complete-source-context'};
});
const handoff={schema:'b3.v3-supporting-source-handoff/1',scope:'EXACT_SOURCE_AND_CONTENT_BINDING_NOT_REVIEW',
 canonicalPrerequisite:'Successor registered WITHHELD in place of the never-reviewed base; the base record, packet and cohort stay unchanged and verified. No review or release is granted here.',
 sourceFamilies:1,sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',editorialReview:'REVIEW_NOT_PERFORMED',publication:'WITHHELD',records,
 sourceInputs:[...new Set(pins.flatMap(pin=>[pin.cohort,pin.units,...JSON.parse(read(pin.cohort)).sources.map(s=>s.path).filter(p=>typeof p==='string')]))],
 // Hash-only citations (OD-SRC-TB-01): no committed text; reviewers rebuild it locally into the Git-ignored private source context.
 externalSources:pins.flatMap(pin=>JSON.parse(read(pin.cohort)).sources.filter(s=>s.hashMethod==='EXTERNAL_PDF_TEXT_SHA256').map(({id,sourceUrl,pdfSha256,pdfPage1Based,section,physicalLines,transform,sha256})=>({id,sourceUrl,pdfSha256,pdfPage1Based,section,physicalLines,transform,sha256,
  rebuild:'python docs/knowledge/research/v3-p2-supporting-pha-toai-r2/capture-source.py --pdf <working PDF> --write-private'})))};
const text=JSON.stringify(handoff,null,2)+'\n',target=fileURLToPath(new URL('./handoff.json',import.meta.url));
if(process.argv[2]==='--write'&&process.argv.length===3)fs.writeFileSync(target,text);
else if(process.argv.length>2||fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==text)throw Error('STALE_SUPPORTING_V3_HANDOFF_OR_ARGUMENT');
console.log(JSON.stringify({records:records.length,review:handoff.editorialReview,publication:handoff.publication}));

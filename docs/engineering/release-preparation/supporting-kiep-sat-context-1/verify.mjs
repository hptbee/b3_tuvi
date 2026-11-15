// Exact current source-definition/content binding only; never an editorial report or release.
// Non-shared prep: derives and locally evaluates the 2 Kiếp Sát candidate records in memory without modifying shared v3Inputs.js/v3Content.js/v3Policy.js.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {V3_LIBRARY_ID,V3_PACKET_SCHEMA,V3_RECORD_IDS,V3_UNIT_IDS,PUBLIC_FIELDS,recordOf,exact,equal,EDITORIAL_FIELDS,digestOf,validPublicContent,servedTexts,rightsWordingIn} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {sha256Hex} from '../../../../backend/src/knowledge/stars/starContent.js';
import {parseStrictJson} from '../../../../backend/src/knowledge/stars/starReleaseGates.js';
import {createAiReleaseEvaluator,REASONS} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../../../../backend/scripts/buildV3Release.mjs';
import {syncAiLedger,serialize} from '../../../../backend/scripts/buildStarRelease.mjs';

const root=fileURLToPath(new URL('../../../../',import.meta.url));
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');
const cohortPath='docs/engineering/release-preparation/supporting-kiep-sat-context-1/kiep-sat.authored.json';
const unitsPath='docs/knowledge/research/v3-p2-supporting-kiep-sat/kiep-sat-units.json';
const relationsPath='docs/knowledge/research/v3-domain-rulings-p1/relations.json';
const successorFile='backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json';
const unitIds=['P2:kiep_sat:menh:1','P2:kiep_sat:tat_ach:1'];

const verifySpan=ref=>{
 const raw=read(ref.path);
 if(ref.hashMethod==='FULL_FILE_BYTES'){if(!exact(ref,['id','path','sha256','hashMethod','role'])||sha256Hex(raw)!==ref.sha256)throw Error('INVALID_FULL_FILE_SPAN:'+ref.id);}
 else if(ref.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){const lines=raw.split('\n');if(!Number.isInteger(ref.startLine)||!Number.isInteger(ref.endLine)||ref.startLine<1||ref.endLine<ref.startLine||ref.endLine>lines.length||sha256Hex(raw)!==ref.fullFileSha256||lines.slice(ref.startLine-1,ref.endLine).join('\n')!==ref.original||sha256Hex(ref.original)!==ref.sha256||ref.sourceAuthentication!=='UNRESOLVED'||ref.rights!=='UNRESOLVED')throw Error('INVALID_LF_SPAN:'+ref.id);}
 else throw Error('UNSUPPORTED_HASH_METHOD');
 return ref;
};

const semanticUnit=u=>Object.fromEntries(Object.entries(u).filter(([k])=>!['expected','witnesses','coverage'].includes(k)));
const namedStars=(nodes,out=new Set())=>{for(const n of nodes)if(n&&typeof n==='object'){if(n.starId)out.add(n.starId);if(n.item)namedStars([n.item],out);if(Array.isArray(n.items))namedStars(n.items,out);}return out;};

const cohort=parseStrictJson(read(cohortPath)),units=parseStrictJson(read(unitsPath));
const cohortSha=sha256Hex(read(cohortPath)),unitsSha=sha256Hex(read(unitsPath));
if(!exact(cohort,['schema','cohortId','about','author','unitsRef','sources','candidates'])||cohort.schema!=='b3.v3-wave-editorial-candidates/1'
 ||cohort.unitsRef?.path!==unitsPath||cohort.unitsRef?.sha256!==unitsSha||!Array.isArray(cohort.candidates)||cohort.candidates.length!==unitIds.length
 ||!Array.isArray(cohort.sources)||new Set(cohort.sources.map(s=>s?.id)).size!==cohort.sources.length)throw Error('COHORT_SHAPE_INVALID');

const sources=new Map(cohort.sources.map(s=>[s.id,verifySpan(s)]));
const relations=parseStrictJson(read(relationsPath)).relations??[];
const succText=read(successorFile),succSha=sha256Hex(succText),allSucc=parseStrictJson(succText).successors;

const records=unitIds.map((id,i)=>{
 const c=cohort.candidates[i],found=units.units.filter(u=>u.unitId===id);if(found.length!==1)throw Error('MISSING_UNIT:'+id);const u=found[0];
 if(!exact(c,['unitId','scope','anchors','editorialVersion','editorial','sentenceMap'])||c.unitId!==id||c.scope!=='STAR_PLACEMENT'
  ||u.encodeStatus!=='READY'||u.blockers.length||(u.status??{sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}).sourceAuthentication!=='UNRESOLVED'
  ||(u.status??{sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}).rights!=='UNRESOLVED'
  ||!exact(c.anchors,['hostStarId','functionPalaceId','cohostStarIds','cohostMode'])||c.anchors.hostStarId!==u.starId||c.anchors.functionPalaceId!==u.palace
  ||!Array.isArray(c.anchors.cohostStarIds)||c.anchors.cohostStarIds.length!==0||!namedStars([u.condition,u.exclusion]).has('kiep_sat')
  ||!Array.isArray(c.sentenceMap)||c.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(c.sentenceMap.map(m=>m?.field)).size!==EDITORIAL_FIELDS.length
  ||!c.sentenceMap.every(m=>exact(m,['field','sha256','sourceIds'])&&EDITORIAL_FIELDS.includes(m.field)&&m.sha256===digestOf(c.editorial?.[m.field])&&Array.isArray(m.sourceIds)&&m.sourceIds.length&&m.sourceIds.every(s=>sources.has(s))))throw Error('CANDIDATE_INVALID:'+id);
 const refs=[...new Set(c.sentenceMap.flatMap(m=>m.sourceIds))].sort().map(s=>sources.get(s));
 if(!['T1-KIEP-CLAUSE','T1-KIEP-CONTEXT','T1-KIEP-MAPPING','T1-KIEP-SOURCE-DESCRIPTOR','T1-KIEP-UNITS'].every(req=>refs.some(r=>r.id===req)))throw Error('V3_SUPPORTING_SOURCE_SCOPE');
 if(!refs.some(r=>r.path===u.locator.path&&r.startLine===u.locator.line&&r.endLine===u.locator.endLine&&r.sha256===u.locator.lfSpanSha256&&r.original===u.clause)
  ||!refs.some(r=>r.path===unitsPath&&r.sha256===unitsSha))throw Error('V3_SUPPORTING_LOCATOR_MISMATCH');
 const succ=allSucc.filter(r=>r.left===id||r.right===id);
 const definition={schema:'b3.v3-publication-definition/1',unitId:id,scope:c.scope,clause:u.clause,clauseSha256:sha256Hex(u.clause),anchors:c.anchors,
  condition:u.condition,exclusion:u.exclusion,conventions:u.conventions,alternatives:u.alternatives,
  attributes:{valence:u.valence,domains:u.domains,sourceTiming:u.timing,nature:u.nature??null},sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',
  lineage:{unit:semanticUnit(u),sourceRefs:refs,relations:relations.filter(r=>r.left===id||r.right===id),...(succ.length?{relationSuccessors:succ,relationSuccessorsFileSha256:succSha}:{})}};
 return recordOf(definition,{candidateVersion:c.editorialVersion,editorial:c.editorial,sentenceMap:c.sentenceMap});
});

const baseline=parseStrictJson(read('docs/engineering/release-preparation/supporting-kiep-sat-context-1/baseline.json'));
const inputs=readV3Inputs(V3_LIBRARY,root);
if(inputs.revisionProblem)throw Error('SOURCE_INPUT_INVALID');
const basePacket=parseStrictJson(inputs.packet);
if(basePacket.records.length!==baseline.records.length)throw Error('BASELINE_COUNT_MISMATCH');
for(const [i,b]of baseline.records.entries()){
 const r=basePacket.records[i];
 if(!equal({starId:r.starId,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,contentDigest:r.contentDigest},b))throw Error('BASELINE_RECORD_CHANGED:'+b.starId);
}
// Verify unmodified 168-record baseline release evaluates cleanly.
deriveV3Release(inputs);

// Local in-memory evaluation extending baseline + 2 Kiếp Sát candidates (no shared v3Content/v3Policy/ledger mutation).
const extendedStarIds=[...V3_RECORD_IDS,...records.map(r=>r.starId)];
const extendedUnitIds=[...V3_UNIT_IDS,...unitIds];
const expectedByStar=new Map([...basePacket.records,...records].map(r=>[r.starId,r.sourceRevision]));
const KIEP_PUBLIC_IDENTITIES={
 'P2:kiep_sat:menh:1':['kiep_sat','menh',[],'unfavourable'],
 'P2:kiep_sat:tat_ach:1':['kiep_sat','tat_ach',[],'unfavourable'],
};
const localValidPublicContent=(c,unitId)=>{
 if(Object.hasOwn(KIEP_PUBLIC_IDENTITIES,unitId)){
  const [star,palace,cohosts,polarity]=KIEP_PUBLIC_IDENTITIES[unitId];
  const nonEmpty=s=>typeof s==='string'&&s.trim().length>0;
  return exact(c,PUBLIC_FIELDS)&&c.starId===star&&c.palace===palace&&equal(c.cohostStarIds,cohosts)&&c.polarity===polarity
   &&Array.isArray(c.paragraphs)&&c.paragraphs.length>0&&c.paragraphs.length<=8&&c.paragraphs.every(nonEmpty)
   &&PUBLIC_FIELDS.filter(k=>k.endsWith('Vi')).every(k=>nonEmpty(c[k]));
 }
 return validPublicContent(c,unitId);
};
const localBase={
 libraryId:V3_LIBRARY_ID,
 starIds:extendedStarIds,
 readPacket(source){
  if(source==null)return {reason:REASONS.PACKET_MISSING};
  try{const p=parseStrictJson(source);
   if(!exact(p,['schema','libraryId','records'])||p.schema!==V3_PACKET_SCHEMA||p.libraryId!==V3_LIBRARY_ID||!Array.isArray(p.records)
    ||p.records.length!==extendedStarIds.length||!p.records.every((r,i)=>r?.starId===extendedStarIds[i]))throw Error();
   return {value:new Map(p.records.map(r=>[r.starId,r]))};
  }catch{return {reason:REASONS.PACKET_MALFORMED};}
 },
 recordProblem(r){
  if(!r)return REASONS.RECORD_MISSING;
  try{
   if(!exact(r,['recordId','starId','contentDigest','sourceRevision','editorialVersion','definition','editorialDefinition','publicContent'])
    ||!extendedStarIds.includes(r.starId)||r.definition.unitId!==extendedUnitIds[extendedStarIds.indexOf(r.starId)]||r.definition.schema!=='b3.v3-publication-definition/1'
    ||r.sourceRevision!==expectedByStar.get(r.starId)||r.definition.scope!=='STAR_PLACEMENT'||!localValidPublicContent(r.publicContent,r.definition.unitId))return REASONS.RECORD_MALFORMED;
   return equal(recordOf(r.definition,r.editorialDefinition),r)?null:REASONS.CONTENT_DIGEST_INVALID;
  }catch{return REASONS.RECORD_MALFORMED;}
 }
};
const combinedPacket=JSON.stringify({schema:V3_PACKET_SCHEMA,libraryId:V3_LIBRARY_ID,records:[...basePacket.records,...records]});
const localEvaluator=createAiReleaseEvaluator({base:localBase,servedTexts});
const localLib={...V3_LIBRARY,starIds:extendedStarIds,evaluator:localEvaluator};
const evaluation=localEvaluator.evaluate({...inputs,packet:combinedPacket,aiLedger:serialize(syncAiLedger(localLib,combinedPacket,inputs.aiLedger)),now:Date.now()});
for(const record of records){
 if(rightsWordingIn(record.publicContent))throw Error('RIGHTS_WORDING_IN_PUBLIC_CONTENT:'+record.starId);
 const result=evaluation.records.find(r=>r.starId===record.starId);
 if(!result?.checks.integrity||!result?.checks.regression||result.checks.aiVerification||JSON.stringify(result.reasons)!=='["AI_NO_DECISION"]')throw Error('NOT_CURRENT_UNREVIEWED_WITHHELD:'+record.starId);
}

const handoff={schema:'b3.v3-supporting-source-handoff/1',scope:'EXACT_SOURCE_AND_CONTENT_BINDING_NOT_REVIEW',
 canonicalPrerequisite:'Non-shared prep complete; @coordinator must integrate shared V3 release files (v3Content.js, v3Inputs.js, v3Policy.js, v3Execution.js, v3-release.v1.json, ai-release-ledger.json, v3CommittedRelease.mjs) sequentially after P0-C lands; no review or release is granted here.',
 sourceFamilies:1,sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',p0PdfReplay:'NOT_RUN',editorialReview:'REVIEW_NOT_PERFORMED',publication:'WITHHELD',
 cohortPin:{cohort:cohortPath,cohortSha256:cohortSha,units:unitsPath,unitsSha256:unitsSha},
 records:records.map(r=>({unitId:r.definition.unitId,starId:r.starId,recordId:r.recordId,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,
  contentDigest:r.contentDigest,editorialDigest:digestOf(r.editorialDefinition.editorial),anchors:r.definition.anchors,
  prepare:'node scripts/release/prepare-ai-review.mjs --library v3 --star '+r.starId})),
 sourceInputs:[...new Set([cohortPath,unitsPath,...cohort.sources.map(s=>s.path)])]};
const text=JSON.stringify(handoff,null,2)+'\n',target=fileURLToPath(new URL('./handoff.json',import.meta.url));
if(process.argv[2]==='--write'&&process.argv.length===3)fs.writeFileSync(target,text);
else if(process.argv.length>2||fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')!==text)throw Error('STALE_SUPPORTING_V3_HANDOFF_OR_ARGUMENT');
console.log(JSON.stringify({records:records.length,baselineRecords:baseline.records.length,review:handoff.editorialReview,publication:handoff.publication}));

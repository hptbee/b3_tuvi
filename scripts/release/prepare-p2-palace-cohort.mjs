// Engineering preparation only. Uses existing source preparation, cross-wave evaluation, digest and rubric.
// It never registers records, records reviews, changes authorization or writes a public release artifact.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {sha256Hex,canonicalJson,RELEASE_POLICY} from '../../backend/src/knowledge/stars/starContent.js';
import {recordOf,digestOf,validEditorial,V3_UNIT_IDS,EDITORIAL_FIELDS} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {loadP2EncodingInputs,compileP2Placement} from '../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {loadP2ExecutionCorpus} from '../../backend/src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {createP2IntegrationFromCorpus} from '../../backend/src/knowledge/semantics/interpretationV3/p2Integration.js';
import {evaluateP2CrossWaveCells} from '../../backend/src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart} from '../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../backend/src/engine/hourBranch.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release,V3_PATHS} from '../../backend/scripts/buildV3Release.mjs';
import {BUNDLE_SCHEMA,RUBRIC,checkAncestors} from './prepare-ai-review.mjs';
import {AI_REVIEW_REPORT_SCHEMA,DIMENSIONS} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
export const ROOT=fileURLToPath(new URL('../../',import.meta.url));
export const PREPARATION_DIR='docs/engineering/release-preparation/p2-palaces-cohort-1';
export const IDS=Object.freeze(['P2:thai_am:phu_mau:5','P2:cu_mon:dien_trach:3']);
// Explicit cohorts only: callers cannot load arbitrary research ids or paths.
export const TRAVEL_COHORT='p2-palaces-cohort-2';
const COHORTS=Object.freeze({
 'p2-palaces-cohort-1':{ids:IDS,lines:[828,776,768]},
 [TRAVEL_COHORT]:{ids:['P2:that_sat:thien_di:2','P2:that_sat:thien_di:5'],lines:[700,691,688]},
});
const config=id=>{if(!Object.hasOwn(COHORTS,id))throw Error('P2_COHORT_UNKNOWN_COHORT');return {...COHORTS[id],dir:'docs/engineering/release-preparation/'+id};};
const sourcePath='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const relationPath='docs/knowledge/research/v3-domain-rulings-p1/relations.json';
const rawRead=(root,p)=>{
 const base=fs.realpathSync(root),full=path.resolve(base,p);
 if(!full.startsWith(base+path.sep)||fs.realpathSync(full)!==full||!fs.lstatSync(full).isFile())throw Error('P2_COHORT_UNSAFE_SOURCE');
 return fs.readFileSync(full,'utf8');
};
const read=(root,p)=>rawRead(root,p).replaceAll('\r\n','\n');
const fail=message=>{throw Error('P2_COHORT_'+message);};
const serialized=value=>JSON.stringify(value,null,2)+'\n';
const semantic=u=>Object.fromEntries(Object.entries(u).filter(([k])=>!['expected','witnesses','coverage'].includes(k)));

export function preparePalaceCohort(root=ROOT,cohort='p2-palaces-cohort-1'){
 const selected=config(cohort);
 const c=parseStrictJson(read(root,selected.dir+'/candidates.authored.json')),{packet,...context}=loadP2EncodingInputs(root);
 if(c.schema!=='b3.v3-wave-editorial-candidates/1'||c.cohortId!==cohort||canonicalJson(c.candidates.map(x=>x.unitId))!==canonicalJson(selected.ids))fail('IDENTITY');
 if(c.unitsRef.path!=='docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json'||sha256Hex(read(root,c.unitsRef.path))!==c.unitsRef.sha256)fail('PACKET_PIN');
 if(new Set(c.sources.map(s=>s.id)).size!==c.sources.length)fail('DUPLICATE_SOURCE');
 const allowedSources={'P2-PACKET':c.unitsRef.path,'P1-RELATIONS':relationPath,
  'P1-CONVENTIONS':'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
  'P2-CONVENTIONS':'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
  'EDITORIAL-POLICY':'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md',
  'P6-PRESENTATION':'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json',
  ...Object.fromEntries(selected.lines.map(n=>['J2-'+n,sourcePath]))};
 if(c.sources.length!==Object.keys(allowedSources).length)fail('SOURCE_SCOPE');
 for(const ref of c.sources){
  if(!Object.hasOwn(allowedSources,ref.id)||allowedSources[ref.id]!==ref.path)fail('SOURCE_SCOPE');
  const raw=rawRead(root,ref.path);
  if(ref.hashMethod==='FULL_FILE_BYTES'){if(sha256Hex(raw)!==ref.sha256)fail('SOURCE_PIN');}
  else if(ref.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){
   const lf=raw.replaceAll('\r\n','\n'),lines=lf.split('\n');
   if(ref.path!==sourcePath||ref.startLine!==Number(ref.id.slice(3))||!Number.isInteger(ref.startLine)||ref.startLine<1||ref.endLine!==ref.startLine||sha256Hex(lf)!==ref.fullFileSha256||lines[ref.startLine-1]!==ref.original||sha256Hex(ref.original)!==ref.sha256||ref.sourceAuthentication!=='UNRESOLVED'||ref.rights!=='UNRESOLVED')fail('SOURCE_SPAN');
  }else fail('SOURCE_METHOD');
 }
 const relationRef=c.sources.find(s=>s.id==='P1-RELATIONS');if(relationRef?.path!==relationPath)fail('RELATION_PIN');
 const relations=parseStrictJson(read(root,relationPath));
 const records=c.candidates.map(candidate=>{
  const found=packet.units.filter(x=>x.unitId===candidate.unitId);if(found.length!==1)fail('SOURCE_IDENTITY');const u=found[0];
  const compiled=compileP2Placement({...context,raw:u});if(!compiled.valid||u.encodeStatus!=='READY'||u.blockers.length)fail('NOT_PREPARED');
  const pair=u.condition?.items?.find(n=>n.op==='same_palace');
  if(candidate.scope!=='STAR_PLACEMENT'||candidate.anchors.hostStarId!==u.starId||candidate.anchors.functionPalaceId!==u.palace||candidate.anchors.cohostMode!=='ALL_OF'||candidate.anchors.cohostStarIds.length!==1||!pair||pair.target!==u.palace||canonicalJson(pair.starIds)!==canonicalJson([u.starId,candidate.anchors.cohostStarIds[0]])||!validEditorial(candidate.editorial))fail('EDITORIAL_OR_ANCHOR');
  if(!Array.isArray(candidate.sentenceMap)||candidate.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(candidate.sentenceMap.map(s=>s.field)).size!==EDITORIAL_FIELDS.length)fail('SENTENCE_MAP');
  for(const map of candidate.sentenceMap)if(!EDITORIAL_FIELDS.includes(map.field)||map.sha256!==digestOf(candidate.editorial[map.field])||!map.sourceIds.length||map.sourceIds.some(id=>!c.sources.some(s=>s.id===id)))fail('SENTENCE_MAP');
  const ids=new Set(candidate.sentenceMap.flatMap(m=>m.sourceIds));
  const refs=c.sources.filter(s=>ids.has(s.id));
  if(!refs.some(s=>s.path===sourcePath&&s.startLine===u.locator.line&&s.sha256===u.locator.lfLineSha256&&s.original.includes(u.clause))||!refs.some(s=>s.id==='P2-PACKET'&&s.path===c.unitsRef.path&&s.sha256===c.unitsRef.sha256))fail('SOURCE_CLAUSE');
  // The only selected reciprocal signal is Cự/Dương; Liêm/Phủ belongs to another, deferred clause.
  const cellDisputes=u.unitId==='P2:cu_mon:dien_trach:3'?relations.cellDisputes.filter(d=>d.id==='CSI-D-061'):[];
  if(u.unitId==='P2:cu_mon:dien_trach:3'&&(cellDisputes.length!==1||cellDisputes[0].kind!=='reciprocal_divergence'||cellDisputes[0].severity!=='soft'))fail('DISPUTE_SIGNAL');
  const definition={schema:'b3.v3-publication-definition/1',unitId:u.unitId,scope:'STAR_PLACEMENT',clause:u.clause,clauseSha256:sha256Hex(u.clause),
   anchors:{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[candidate.anchors.cohostStarIds[0]],cohostMode:'ALL_OF'},
   condition:u.condition,exclusion:u.exclusion,conventions:u.conventions,alternatives:u.alternatives,
   attributes:{valence:u.valence,domains:u.domains,sourceTiming:u.timing,compiledTiming:compiled.unit.statement.timing,nature:compiled.unit.statement.nature},
   sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',lineage:{unit:semantic(u),sourceDescriptor:context.source,sourceRefs:refs,
    relations:relations.relations.filter(r=>r.left===u.unitId||r.right===u.unitId),cellDisputes}};
  const sentenceMap=candidate.sentenceMap;
  return recordOf(definition,{candidateVersion:candidate.editorialVersion,editorial:candidate.editorial,sentenceMap});
 });
 return {records,sourcePacketSha256:c.unitsRef.sha256,relationsSha256:relationRef.sha256};
}

/** Reuse the complete registered corpus and existing cross-wave evaluator, with all legacy/Ref001 peer context. */
export function cohortEvaluator(root=ROOT){
 const registry=createP2IntegrationFromCorpus(loadP2ExecutionCorpus(root));
 return (input,cells)=>{
  const cast=castLocalChart(input),prepared=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
  if(!prepared.valid)fail('CHART_PREPARATION');
  return {cast,result:evaluateP2CrossWaveCells([registry],prepared.handle,cells,{calendarCertainty:cast.calendar.certainty})};
 };
}
export function currentCoverage(root=ROOT){
 const {artifact}=deriveV3Release(readV3Inputs(V3_LIBRARY,root));
 if(canonicalJson(artifact)!==canonicalJson(parseStrictJson(read(root,V3_PATHS.artifact))))fail('STALE_CANONICAL_ARTIFACT');
 const released=artifact.candidates.filter(r=>r.publication==='released');
 const states=parseStrictJson(read(root,'docs/knowledge/research/v3-p2-cell-coverage-ledger-v7/summary.generated.json'));
 const cells=new Set(released.map(r=>`${r.publicContent.starId}:${r.publicContent.palace}`));
 const ledgerSnapshotMatches=cells.size===states.byState.RELEASED&&released.length===states.units.released;
 return {releasedCells:cells.size,totalCells:states.cells,registeredRecords:artifact.candidates.length,releasedRecords:released.length,byState:null,
  ledgerSnapshot:{path:'docs/knowledge/research/v3-p2-cell-coverage-ledger-v7/summary.generated.json',matchesCurrentRelease:ledgerSnapshotMatches}};
}
export function preparationSummary(root=ROOT,cohort='p2-palaces-cohort-1'){
 const {records,sourcePacketSha256,relationsSha256}=preparePalaceCohort(root,cohort);
 return {schema:'b3.v3-editorial-candidate-preparation/1',status:records.some(r=>V3_UNIT_IDS.includes(r.definition.unitId))?'PROPOSAL_ONLY_USE_CANONICAL_BUNDLE':'PROPOSED_NOT_REGISTERED',policy:RELEASE_POLICY,
  publication:'WITHHELD',releaseDecisionsWritten:0,baselineCoverage:currentCoverage(root),sourcePacketSha256,relationsSha256,
  candidates:records.map(r=>({unitId:r.definition.unitId,token:r.starId,recordId:r.recordId,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,
   editorialVersion:r.editorialVersion,registered:V3_UNIT_IDS.includes(r.definition.unitId),runtimePeerIds:r.definition.lineage.relations.map(x=>[x.left,x.right]),
   cellDisputeIds:r.definition.lineage.cellDisputes.map(d=>d.id)}))};
}

/** Bounded engineering acceptance for the two existing travel units; never publication permission. */
export function verifyTravelCohort(root=ROOT){
 const selected=config(TRAVEL_COHORT),prepared=preparePalaceCohort(root,TRAVEL_COHORT);
 const witnessPath=selected.dir+'/witnesses.authored.json',text=read(root,witnessPath),w=parseStrictJson(text);
 const expectedByRole={positive:'APPLIES',negative:'DOES_NOT_APPLY',excluded:'EXCLUDED',opposite:'APPLIES_UNDER_CONVENTION'};
 if(w.schema!=='b3.p2-engine-cast-witnesses/1'||w.cases?.length!==8||new Set(w.cases.map(c=>c.id)).size!==8)fail('WITNESS_SCOPE');
 for(const id of selected.ids){
  const rows=w.cases.filter(c=>c.unitId===id);
  if(canonicalJson(rows.map(c=>c.role).sort())!==canonicalJson(Object.keys(expectedByRole).sort()))fail('WITNESS_COVERAGE');
 }
 const evaluate=cohortEvaluator(root),cell={starId:'that_sat',palaceId:'thien_di'},observations=[];
 for(const c of w.cases){
  if(!selected.ids.includes(c.unitId)||c.expected!==expectedByRole[c.role])fail('WITNESS_EXPECTATION');
  const {cast,result}=evaluate(c.input,[cell]),host=cast.normalizedChart.palaces.find(p=>p.functionId==='thien_di');
  const opposite=cast.normalizedChart.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
  const facts={branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opposite.branchId,oppositeStars:opposite.stars.map(s=>s.starId)};
  if(cast.calendar.certainty!=='COMPUTED'||canonicalJson(facts)!==canonicalJson(c.facts)||!result.valid||result.state!=='evaluated')fail('WITNESS_FACTS');
  const actual=result.cells[0].units.find(u=>u.unitId===c.unitId)?.applicability;
  if(!actual||actual.result!==c.expected||(c.role==='positive'&&actual.conventions.length))fail('WITNESS_RESULT');
  observations.push({id:c.id,unitId:c.unitId,expected:c.expected,actual:actual.result,conventions:actual.conventions,
   peers:actual.peers.map(p=>({unitId:p.unitId,peerEffect:p.peerEffect,live:p.live,result:p.result}))});
 }
 const uncertain=evaluate({year:1967,month:7,day:20,hour:0,gender:1},[cell]);
 if(uncertain.cast.calendar.certainty!=='BOUNDARY_UNCERTAIN'||uncertain.result.state!=='not_evaluable')fail('UNCERTAIN_CALENDAR');
 return {schema:'b3.p2-cohort-engineering-verification/1',cohortId:TRAVEL_COHORT,publication:'WITHHELD',releasePermission:'NONE',
  sourcePacketSha256:prepared.sourcePacketSha256,relationsSha256:prepared.relationsSha256,witnessSha256:sha256Hex(text),
  evidenceClass:'ENGINE_CAST_SOURCE_COMPARISON_NOT_INDEPENDENT_GOLDEN',observations,
  uncertaintyGuard:'NOT_EVALUABLE',units:prepared.records.map(r=>({unitId:r.definition.unitId,sourceReady:true,engineeringVerification:'VERIFIED',
   contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,registered:false,
   nonComputableAlternatives:r.definition.lineage.unit.notComputable,sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'})),
  limitation:'Verified against the existing execution contract, not source authentication, complete agreement of all non-computable readings, editorial approval or public release.'};
}
export function proposedBundle(record){
 return {schema:BUNDLE_SCHEMA,notice:'DRAFT PROPOSAL ONLY. This preparation is not a canonical current-content review or publication permission. Before any registered review, use the canonical tool after registration and confirm identical digests; do not reuse a proposal approval.',
  policy:RELEASE_POLICY,libraryId:V3_LIBRARY.libraryId,starId:record.starId,recordId:record.recordId,contentDigest:record.contentDigest,
  sourceRevision:record.sourceRevision,editorialVersion:record.editorialVersion,publicContent:record.publicContent,definition:record.definition,editorialDefinition:record.editorialDefinition,
  citations:record.definition.lineage.sourceRefs,rubric:RUBRIC,currentEvaluation:{registered:V3_UNIT_IDS.includes(record.definition.unitId),canonicalEvaluation:null,releasePermission:'NONE'},
  blockers:['CANONICAL_REGISTRATION_PENDING','REGISTERED_EDITORIAL_REVIEWER_UNAVAILABLE'],
  reportTemplate:{schema:AI_REVIEW_REPORT_SCHEMA,libraryId:V3_LIBRARY.libraryId,starId:record.starId,reviewedDigest:record.contentDigest,
   profileId:'<actual registered reviewer>',model:'<actual registered model>',rubricVersion:RUBRIC.version,reviewedAt:'<actual review time>',decision:'<actual approved|rejected>',
   dimensions:Object.fromEntries(DIMENSIONS.map(k=>[k,{verdict:'<actual verdict>',findings:[]}])),summary:'<actual review>',provenanceEvidence:'<actual independent session evidence>',unresolved:{sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}},
  next:'Claude: register this exact source/editorial definition through the existing bounded registry; run canonical prepare-ai-review --library v3 for this token and compare every digest; only then obtain a genuine registered review. A changed definition requires a fresh review. No release decision is provided here.'};
}
export function writeDraftBundles(root,records,cohort='p2-palaces-cohort-1'){
 const selected=config(cohort);
 if(!Array.isArray(records)||canonicalJson(records.map(r=>r.definition?.unitId))!==canonicalJson(selected.ids))fail('BUNDLE_COHORT_IDENTITY');
 const dir=path.join(root,'.b3','ai-review-preparation',cohort);checkAncestors(dir);fs.mkdirSync(dir,{recursive:true,mode:0o700});checkAncestors(dir);
 for(const record of records){
  const target=path.join(dir,`${record.starId}-${record.contentDigest}.json`),data=serialized(proposedBundle(record));checkAncestors(dir);
  if(fs.existsSync(target)){const stat=fs.lstatSync(target);if(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1||fs.readFileSync(target,'utf8')!==data)fail('BUNDLE_DRIFT');}
  else fs.writeFileSync(target,data,{encoding:'utf8',flag:'wx',mode:0o600});
 }
 return dir;
}
export function run(args){
 if(args.length<1||args.length>2||!['--check','--write','--write-bundles','--check-verification','--write-verification'].includes(args[0])||(args[1]&&!args[1].startsWith('--cohort=')))fail('USE_CHECK_WRITE_OR_WRITE_BUNDLES');
 const cohort=args[1]?.slice('--cohort='.length)??'p2-palaces-cohort-1',selected=config(cohort);
 if(args[0].endsWith('-verification')){
  if(cohort!==TRAVEL_COHORT)fail('VERIFICATION_SCOPE');
  const result=verifyTravelCohort(ROOT),text=serialized(result),target=path.join(ROOT,selected.dir,'verification.generated.json');
  if(args[0]==='--check-verification'&&read(ROOT,selected.dir+'/verification.generated.json')!==text)fail('STALE_VERIFICATION');
  if(args[0]==='--write-verification'){
   checkAncestors(path.dirname(target));
   if(fs.existsSync(target)){const stat=fs.lstatSync(target);if(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1)fail('UNSAFE_GENERATED_OUTPUT');}
   fs.writeFileSync(target,text,{flag:'w',mode:0o600});
  }
  console.log(JSON.stringify(result));return result;
 }
 const root=ROOT,summary=preparationSummary(root,cohort),data=serialized(summary),target=path.join(root,selected.dir,'prepared-records.generated.json');
 if(args[0]==='--check'){if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==data)fail('STALE_PREPARATION');}
 if(args[0]==='--write'){checkAncestors(path.dirname(target));if(fs.existsSync(target)){const stat=fs.lstatSync(target);if(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1)fail('UNSAFE_GENERATED_OUTPUT');}fs.writeFileSync(target,data);}
 if(args[0]==='--write-bundles')console.log(writeDraftBundles(root,preparePalaceCohort(root,cohort).records,cohort));
 console.log(JSON.stringify(summary));return summary;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run(process.argv.slice(2));

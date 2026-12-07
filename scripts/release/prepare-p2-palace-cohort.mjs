// Engineering preparation only. Uses existing source preparation, cross-wave evaluation, digest and rubric.
// It never registers records, records reviews, changes authorization or writes a public release artifact.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {sha256Hex,canonicalJson,RELEASE_POLICY} from '../../backend/src/knowledge/stars/starContent.js';
import {V3_UNIT_IDS,TAI_BACH_BATCH1_UNIT_IDS,TAI_BACH_BATCH2_UNIT_IDS,TAI_BACH_BATCH4_UNIT_IDS,TAI_BACH_BATCH5_UNIT_IDS,THIEN_DI_BATCH1_UNIT_IDS,THIEN_DI_BATCH2_UNIT_IDS,NO_BOC_BATCH1_UNIT_IDS,NO_BOC_BATCH2_UNIT_IDS,PHUC_DUC_BATCH1_UNIT_IDS,PHU_THE_BATCH1_UNIT_IDS,PHUC_DUC_BATCH2_UNIT_IDS,DIEN_TRACH_BATCH1_UNIT_IDS,TU_TUC_BATCH1_UNIT_IDS,PHU_MAU_BATCH1_UNIT_IDS,PHU_MAU_BATCH2_UNIT_IDS,DIEN_TRACH_BATCH3_UNIT_IDS,PHU_THE_BATCH2_UNIT_IDS,QUAN_LOC_BATCH3_UNIT_IDS,HUYNH_DE_BATCH1_UNIT_IDS,HUYNH_DE_BATCH2_UNIT_IDS,DIEN_TRACH_BATCH4_UNIT_IDS,QUAN_LOC_BATCH1_UNIT_IDS,TAT_ACH_BATCH1_UNIT_IDS,DIEN_TRACH_D2_UNIT_IDS,HUYNH_DE_D2_UNIT_IDS,PHU_THE_D2_UNIT_IDS,PHUC_DUC_D2_UNIT_IDS,TAI_BACH_D2_UNIT_IDS,TAT_ACH_D2_UNIT_IDS,TU_TUC_D2_UNIT_IDS,TU_TUC_E_UNIT_IDS,NO_BOC_E_UNIT_IDS,DIEN_TRACH_E_UNIT_IDS,HUYNH_DE_E_UNIT_IDS,PHU_MAU_F_UNIT_IDS,PHUC_DUC_F_UNIT_IDS,TAI_BACH_F_UNIT_IDS,PHU_THE_F_UNIT_IDS,TU_TUC_F_UNIT_IDS,QUAN_LOC_G_UNIT_IDS,TU_TUC_G_UNIT_IDS,PHU_MAU_H_UNIT_IDS,TU_TUC_H_UNIT_IDS,TAT_ACH_G1_UNIT_IDS,HUYNH_DE_G2_UNIT_IDS,TAI_BACH_G2_UNIT_IDS,TAT_ACH_G2_UNIT_IDS,TU_TUC_G2_UNIT_IDS,DIEN_TRACH_G2_UNIT_IDS,NO_BOC_G3_UNIT_IDS,THIEN_DI_G3_UNIT_IDS,TAI_BACH_G3_UNIT_IDS,HUYNH_DE_G3_UNIT_IDS,PHUC_DUC_G3_UNIT_IDS,HUYNH_DE_BR1_UNIT_IDS,NO_BOC_BR1_UNIT_IDS,TAT_ACH_BR1_UNIT_IDS,PHU_MAU_WHB_UNIT_IDS,TU_TUC_WHB_UNIT_IDS,TAT_ACH_WHB_UNIT_IDS,TU_TUC_CM2_UNIT_IDS} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {derivePreparedPalaceCohort} from '../../backend/src/knowledge/v3Release/v3Inputs.js';
import {loadP2ExecutionCorpus} from '../../backend/src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {createP2IntegrationFromCorpus} from '../../backend/src/knowledge/semantics/interpretationV3/p2Integration.js';
import {evaluateP2CrossWaveCells} from '../../backend/src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart} from '../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../backend/src/engine/hourBranch.js';
import {getStarById} from '../../backend/src/engine/starCatalog.js';
import {getPalaceById} from '../../backend/src/engine/palaceCatalog.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release,V3_PATHS} from '../../backend/scripts/buildV3Release.mjs';
import {BUNDLE_SCHEMA,RUBRIC,checkAncestors} from './prepare-ai-review.mjs';
import {verify as verifyQuanLocWitnesses} from '../../docs/knowledge/research/v3-p2-quan-loc-units/tools/verify-witnesses.mjs';
import {verify as verifyQuanLocR2Witnesses} from '../../docs/knowledge/research/v3-p2-quan-loc-units-r2/tools/verify-witnesses.mjs';
import {AI_REVIEW_REPORT_SCHEMA,DIMENSIONS} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
export const ROOT=fileURLToPath(new URL('../../',import.meta.url));
export const PREPARATION_DIR='docs/engineering/release-preparation/p2-palaces-cohort-1';
export const IDS=Object.freeze(['P2:thai_am:phu_mau:5','P2:cu_mon:dien_trach:3']);
// Explicit cohorts only: callers cannot load arbitrary research ids or paths.
export const TRAVEL_COHORT='p2-palaces-cohort-2';
export const TAI_BACH_COHORT='tai-bach-batch1-cohort';
export const QUAN_LOC_COHORT='quan-loc-batch1-cohort';
export const QUAN_LOC_BATCH2_COHORT='quan-loc-batch2-cohort';
const COHORTS=Object.freeze({
 'p2-palaces-cohort-1':{ids:IDS,lines:[828,776,768]},
 [TRAVEL_COHORT]:{ids:['P2:that_sat:thien_di:2','P2:that_sat:thien_di:5'],lines:[700,691,688]},
 [TAI_BACH_COHORT]:{ids:TAI_BACH_BATCH1_UNIT_IDS,lines:[635,643]},
 [QUAN_LOC_COHORT]:{ids:QUAN_LOC_BATCH1_UNIT_IDS,lines:[753,744,746,740,738,742,743,745,747]},
 [QUAN_LOC_BATCH2_COHORT]:{ids:['P2:that_sat:quan_loc:2'],lines:[753,744,756,757,758,760,761,762,763]},
 'quan-loc-thai-duong-r2-cohort':{ids:['P2:thai_duong:quan_loc:1'],lines:[740,746,756,757,758,760,761,762,763]},
 'quan-loc-tu-vi-r2-cohort':{ids:['P2:tu_vi:quan_loc:1'],lines:[738,745,754,755,756,757,758,759,760,761,762,763]},
 'tai-bach-batch2-cohort':{ids:TAI_BACH_BATCH2_UNIT_IDS,lines:[634,636,640,646,647,653,654,655,656]},
 'tai-bach-batch4-cohort':{ids:TAI_BACH_BATCH4_UNIT_IDS,lines:[636,640,647,653,654,655,656]},
 'tai-bach-batch5-cohort':{ids:TAI_BACH_BATCH5_UNIT_IDS,lines:[643,653,654,655,656]},
 'thien-di-batch1-cohort':{ids:THIEN_DI_BATCH1_UNIT_IDS,lines:[688,690,692,694,698,702,706]},
 'no-boc-batch1-cohort':{ids:NO_BOC_BATCH1_UNIT_IDS,lines:[713,719,723,728,729,730,731]},
 'thien-di-batch2-cohort':{ids:THIEN_DI_BATCH2_UNIT_IDS,lines:[689,697,698,699,702,705,706,707,708]},
 'no-boc-batch2-cohort':{ids:NO_BOC_BATCH2_UNIT_IDS,lines:[725,728,729,730,731]},
 'phuc-duc-batch1-cohort':{ids:PHUC_DUC_BATCH1_UNIT_IDS,lines:[791,796,799,806,807,808,809,811,812,813,814]},
 'phu-the-batch1-cohort':{ids:PHU_THE_BATCH1_UNIT_IDS,lines:[578,583,589,590,592,593,594,595,596,597]},
 'phuc-duc-batch2-cohort':{ids:PHUC_DUC_BATCH2_UNIT_IDS,lines:[790,791,797,801,802,805,806,807,808,809,811,812,813,814]},
 'dien-trach-batch1-cohort':{ids:DIEN_TRACH_BATCH1_UNIT_IDS,lines:[772,777,780,781,782,783,784,785,786,787]},
 'tu-tuc-batch1-cohort':{ids:TU_TUC_BATCH1_UNIT_IDS,lines:[601,607,609,612,613,616,617,620,621,622,623,624,625,626,627,628]},
 'phu-mau-batch2-cohort':{ids:PHU_MAU_BATCH2_UNIT_IDS,lines:[818,824,834,835,836,839,840,841,843,845]},
 'phu-mau-batch1-cohort':{ids:PHU_MAU_BATCH1_UNIT_IDS,lines:[818,819,826,827,831,836,837,838,839,840,841,842,843,844]},
 'dien-trach-batch3-cohort':{ids:DIEN_TRACH_BATCH3_UNIT_IDS,lines:[766,777,780,781,782,783,784,785,786,787]},
 'quan-loc-batch3-cohort':{ids:QUAN_LOC_BATCH3_UNIT_IDS,lines:[738,754,756,757,758,760,761,762,763]},
 'huynh-de-batch1-cohort':{ids:HUYNH_DE_BATCH1_UNIT_IDS,lines:[554,560,568,569,570,571,572]},
 'huynh-de-batch2-cohort':{ids:HUYNH_DE_BATCH2_UNIT_IDS,lines:[566,568,569,570,571,572,573,574]},
 'tat-ach-batch1-cohort':{ids:TAT_ACH_BATCH1_UNIT_IDS,lines:[664,665,671,675,676,677,678,679,680,681,682,683,684,685]},
 'phu-the-batch2-cohort':{ids:PHU_THE_BATCH2_UNIT_IDS,lines:[577,587,588,592,593,594,595,596,597]},
 'dien-trach-batch4-cohort':{ids:DIEN_TRACH_BATCH4_UNIT_IDS,lines:[766,767,773,778,780,781,782,783,784,785,786,787]},
 'dien-trach-d2-cohort':{ids:DIEN_TRACH_D2_UNIT_IDS,lines:[771,779,780,781,782,783,784,785,786,787]},
 'huynh-de-d2-cohort':{ids:HUYNH_DE_D2_UNIT_IDS,lines:[564,568,569,570,571,572]},
 'phu-the-d2-cohort':{ids:PHU_THE_D2_UNIT_IDS,lines:[582,592,593,594,595,596,597]},
 'phu-the-d2-r2-cohort':{ids:PHU_THE_D2_UNIT_IDS,lines:[582,592,593,594,595,596,597]},
 'phuc-duc-d2-cohort':{ids:PHUC_DUC_D2_UNIT_IDS,lines:[792,793,798,806,807,808,809,811,812,813,814]},
 'tai-bach-d2-cohort':{ids:TAI_BACH_D2_UNIT_IDS,lines:[634,648,653,654,655,656]},
 'tat-ach-d2-cohort':{ids:TAT_ACH_D2_UNIT_IDS,lines:[664,674,678,679,680,681,682,683,684,685]},
 'tu-tuc-d2-cohort':{ids:TU_TUC_D2_UNIT_IDS,lines:[601,604,618,619,623,624,625,626,627,628,629,630]},
 'tu-tuc-e-cohort':{ids:TU_TUC_E_UNIT_IDS,lines:[601,604,605,621,623,624,625,626,627,628,629,630]},
 'no-boc-e-cohort':{ids:NO_BOC_E_UNIT_IDS,lines:[716,717,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735]},
 'dien-trach-e-cohort':{ids:DIEN_TRACH_E_UNIT_IDS,lines:[769,770,773,775,780,781,782,783,784,785,786,787]},
 'huynh-de-e-cohort':{ids:HUYNH_DE_E_UNIT_IDS,lines:[559,560,562,566,568,569,570,571,572,573,574]},
 'no-boc-e-r2-vk1-cohort':{ids:['P2:vu_khuc:no_boc:1'],lines:[716,717,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735]},
 'no-boc-e-r2-td2-cohort':{ids:['P2:thien_dong:no_boc:2'],lines:[716,717,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735]},
 'no-boc-e-r2-td3-cohort':{ids:['P2:thien_dong:no_boc:3'],lines:[716,717,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735]},
 'dien-trach-e-r2-vk3-cohort':{ids:['P2:vu_khuc:dien_trach:3'],lines:[769,770,773,775,780,781,782,783,784,785,786,787]},
 'huynh-de-e-r2-lt3-cohort':{ids:['P2:liem_trinh:huynh_de:3'],lines:[559,560,562,566,568,569,570,571,572,573,574]},
 'phu-mau-f-cohort':{ids:PHU_MAU_F_UNIT_IDS,lines:[818,825,828,832,833,836,837,838,839,840,841,842,843,844,845]},
 'phuc-duc-f-cohort':{ids:PHUC_DUC_F_UNIT_IDS,lines:[794,795,802,805,806,807,808,809,810,811,812,813,814]},
 'tai-bach-f-cohort':{ids:TAI_BACH_F_UNIT_IDS,lines:[638,639,645,653,654,655,656,657,658,659,660,661]},
 'phu-the-f-cohort':{ids:PHU_THE_F_UNIT_IDS,lines:[583,586,592,593,594,595,596,597,598]},
 'tu-tuc-f-cohort':{ids:TU_TUC_F_UNIT_IDS,lines:[601,604,605,606,612,622,623,624,625,626,627,628,629,630]},
 'quan-loc-g-cohort':{ids:QUAN_LOC_G_UNIT_IDS,lines:[738,739,743,745,752,755,756,757,758,759,760,761,762,763]},
 'tu-tuc-g-cohort':{ids:TU_TUC_G_UNIT_IDS,lines:[601,604,605,606,622,623,624,625,626,627,628,629,630]},
 'phu-mau-h-cohort':{ids:PHU_MAU_H_UNIT_IDS,lines:[818,825,828,836,837,838,839,840,841,842,843,844,845]},
 'tu-tuc-h-cohort':{ids:TU_TUC_H_UNIT_IDS,lines:[601,604,607,614,615,623,624,625,626,627,628,629,630]},
 'tat-ach-g1-cohort':{ids:TAT_ACH_G1_UNIT_IDS,lines:[663,664,669,674,678,679,680,681,682,683,684,685]},
 'wave-g2-br-huynh-de':{ids:HUYNH_DE_G2_UNIT_IDS,lines:[57,273,275,276,277,282,294,295,296,297,298,299,562,563,568,569,570,571,572,573,574]},
 'wave-g2-br-tai-bach':{ids:TAI_BACH_G2_UNIT_IDS,lines:[57,255,256,257,258,260,273,275,276,277,282,639,641,644,645,653,654,655,656,657,658,659,660,661]},
 'wave-g2-br-tat-ach':{ids:TAT_ACH_G2_UNIT_IDS,lines:[255,256,257,258,260,664,666,672,673,678,679,680,681,682,683,684,685]},
 'wave-g2-br-tu-tuc':{ids:TU_TUC_G2_UNIT_IDS,lines:[57,273,275,276,277,282,601,604,609,616,623,624,625,626,627,628,629,630]},
 'wave-g2-br-huynh-de-r4':{ids:HUYNH_DE_G2_UNIT_IDS,lines:[57,273,275,276,277,282,294,295,296,297,298,299,562,563,568,569,570,571,572,573,574]},
 'wave-g2-br-tu-tuc-r4':{ids:TU_TUC_G2_UNIT_IDS,lines:[57,273,275,276,277,282,601,604,609,616,623,624,625,626,627,628,629,630]},
 'wave-g2-br-dien-trach':{ids:DIEN_TRACH_G2_UNIT_IDS,lines:[57,273,275,276,277,282,770,772,775,780,781,782,783,784,785,786,787]},
 'no-boc-g3-cohort':{ids:NO_BOC_G3_UNIT_IDS,lines:[60,369,370,371,373,726,727,728,729,730,731,732,733,734,735]},
 'thien-di-g3-cohort':{ids:THIEN_DI_G3_UNIT_IDS,lines:[60,369,371,373,688,691,701,702,703,704,705,706]},
 'tai-bach-g3-cohort':{ids:TAI_BACH_G3_UNIT_IDS,lines:[369,370,371,649,650,651,652,653,654,655,656,657,658,659,660]},
 'huynh-de-g3-cohort':{ids:HUYNH_DE_G3_UNIT_IDS,lines:[59,334,335,336,337,338,341,565,567,568,569,570,571,572,573,574]},
 'phuc-duc-g3-cohort':{ids:PHUC_DUC_G3_UNIT_IDS,lines:[58,350,351,352,353,354,355,803,804,806,807,808,809,810,811,812,813,814]},
 'huynh-de-br1r2-cohort':{ids:HUYNH_DE_BR1_UNIT_IDS,lines:[59,148,151,153,553,555,568,569,570,571,572,573,574]},
 'huynh-de-br1r3-cohort':{ids:HUYNH_DE_BR1_UNIT_IDS,lines:[59,148,151,153,553,555,568,569,570,571,572,573,574]},
 'no-boc-br1r2-cohort':{ids:NO_BOC_BR1_UNIT_IDS,lines:[59,148,151,153,712,714,727,728,729,730,731,732,733,734,735]},
 'tat-ach-br1r2-cohort':{ids:TAT_ACH_BR1_UNIT_IDS,lines:[59,148,151,153,663,664,666,678,679,680,681,682,683,684,685]},
 'wave-h-br-phu-mau':{ids:PHU_MAU_WHB_UNIT_IDS,lines:[59,148,149,150,151,152,153,818,820,821,836,837,838,839,840,841,842,843,844,845]},
 'wave-h-br-tu-tuc':{ids:TU_TUC_WHB_UNIT_IDS,lines:[202,203,204,205,206,207,601,604,610,611,623,624,625,626,627,628,629,630]},
 'wave-h-br-tat-ach':{ids:TAT_ACH_WHB_UNIT_IDS,lines:[184,185,186,187,188,189,664,668,678,679,680,681,682,685]},
 'tu-tuc-cm2-cohort':{ids:TU_TUC_CM2_UNIT_IDS,lines:[601,604,607,617,623,624,625,626,627,628,629,630]},
 'tu-tuc-cm2-r2-cohort':{ids:TU_TUC_CM2_UNIT_IDS,lines:[601,604,607,617,623,624,625,626,627,628,629,630]},
});
const config=id=>{if(!Object.hasOwn(COHORTS,id))throw Error('P2_COHORT_UNKNOWN_COHORT');return {...COHORTS[id],dir:'docs/engineering/release-preparation/'+id};};
const rawRead=(root,p)=>{
 const base=fs.realpathSync(root),full=path.resolve(base,p);
 if(!full.startsWith(base+path.sep)||fs.realpathSync(full)!==full||!fs.lstatSync(full).isFile())throw Error('P2_COHORT_UNSAFE_SOURCE');
 return fs.readFileSync(full,'utf8');
};
const read=(root,p)=>rawRead(root,p).replaceAll('\r\n','\n');
const fail=message=>{throw Error('P2_COHORT_'+message);};
const serialized=value=>JSON.stringify(value,null,2)+'\n';

export function preparePalaceCohort(root=ROOT,cohort='p2-palaces-cohort-1'){
 return derivePreparedPalaceCohort(p=>read(root,p),cohort);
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
 const states=parseStrictJson(read(root,'docs/knowledge/research/v3-p2-cell-coverage-ledger-v7/summary.generated.json'));
 return coverageFromArtifact(artifact,states);
}
// Pure engineering metadata projection; synthetic fixtures never write a release.
export function coverageFromArtifact(artifact,states){
 const released=artifact.candidates.filter(r=>r.publication==='released');
 // The168-cell ledger covers14 major identities. Supporting releases belong
 // to their own79×12 inventory; global record counts below still include them.
 const majorReleased=released.filter(r=>{
  const star=getStarById(r.publicContent?.starId),palace=getPalaceById(r.publicContent?.palace);
  if(!star||star.category==='unknown'||palace?.kind!=='function')fail('INVALID_RELEASE_ANCHOR');
  return star.category==='chinh_tinh';
 });
 const cells=new Set(majorReleased.map(r=>`${r.publicContent.starId}:${r.publicContent.palace}`));
 const ledgerSnapshotMatches=cells.size===states.byState.RELEASED&&majorReleased.length===states.units.released;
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
   contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,registered:V3_UNIT_IDS.includes(r.definition.unitId),
   nonComputableAlternatives:r.definition.lineage.unit.notComputable,sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'})),
  limitation:'Verified against the existing execution contract, not source authentication, complete agreement of all non-computable readings, editorial approval or public release.'};
}
/** Bounded engineering acceptance for the seven Quan Lộc batch-1 units, over the existing packet witnesses; never publication permission. */
export function verifyQuanLocCohort(root=ROOT){
 const prepared=preparePalaceCohort(root,QUAN_LOC_COHORT);
 const {failures,doc}=verifyQuanLocWitnesses(root);
 if(failures.length||doc.counts.cases!==42||doc.counts.failures!==0)fail('WITNESS_VERIFICATION');
 const committed=read(root,'docs/knowledge/research/v3-p2-quan-loc-units/witness-verification.json');
 if(canonicalJson(parseStrictJson(committed))!==canonicalJson(doc))fail('WITNESS_VERIFICATION_STALE');
 const byUnit=id=>doc.observations.filter(o=>o.id.startsWith(id+'#'));
 return {schema:'b3.p2-cohort-engineering-verification/1',cohortId:QUAN_LOC_COHORT,publication:'WITHHELD',releasePermission:'NONE',
  sourcePacketSha256:prepared.sourcePacketSha256,relationsSha256:prepared.relationsSha256,witnessInputsSha256:doc.witnessInputsSha256,witnessVerificationSha256:sha256Hex(committed),
  evidenceClass:doc.evidenceClass,casesChecked:doc.counts.cases,uncertaintyGuard:'NOT_EVALUABLE',
  units:prepared.records.map(r=>({unitId:r.definition.unitId,sourceReady:true,engineeringVerification:'VERIFIED',
   contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,registered:V3_UNIT_IDS.includes(r.definition.unitId),
   witnessOutcomes:byUnit(r.definition.unitId).map(o=>({role:o.id.split('#')[1],expected:o.expected,actual:o.actual??o.state})),
   cellDisputeIds:r.definition.lineage.cellDisputes.map(d=>d.id),nonComputableAlternatives:r.definition.lineage.unit.notComputable,
   sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'})),
  limitation:'Verified against the existing execution contract on engine casts, not an independent golden placement table, source authentication, editorial approval or public release.'};
}
/** Bounded engineering acceptance for the r2 successor (quan-loc-batch2-cohort), over the r2 packet witnesses; never publication permission. */
export function verifyQuanLocBatch2Cohort(root=ROOT){
 const prepared=preparePalaceCohort(root,QUAN_LOC_BATCH2_COHORT);
 const {failures,doc}=verifyQuanLocR2Witnesses(root);
 if(failures.length||doc.counts.cases!==14||doc.counts.failures!==0)fail('WITNESS_VERIFICATION');
 const committed=read(root,'docs/knowledge/research/v3-p2-quan-loc-units-r2/witness-verification.json');
 if(canonicalJson(parseStrictJson(committed))!==canonicalJson(doc))fail('WITNESS_VERIFICATION_STALE');
 const byUnit=id=>doc.observations.filter(o=>o.id.startsWith(id+'#'));
 return {schema:'b3.p2-cohort-engineering-verification/1',cohortId:QUAN_LOC_BATCH2_COHORT,publication:'WITHHELD',releasePermission:'NONE',
  sourcePacketSha256:prepared.sourcePacketSha256,relationsSha256:prepared.relationsSha256,witnessInputsSha256:doc.witnessInputsSha256,witnessVerificationSha256:sha256Hex(committed),
  evidenceClass:doc.evidenceClass,casesChecked:doc.counts.cases,uncertaintyGuard:'NOT_EVALUABLE',
  units:prepared.records.map(r=>({unitId:r.definition.unitId,sourceReady:true,engineeringVerification:'VERIFIED',
   contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,registered:V3_UNIT_IDS.includes(r.definition.unitId),
   supersedes:r.definition.lineage.unit.supersedes.unitDigest,
   witnessOutcomes:byUnit(r.definition.unitId).map(o=>({role:o.id.split('#')[1],expected:o.expected,actual:o.actual??o.state,conventions:o.conventions??[]})),
   cellDisputeIds:r.definition.lineage.cellDisputes.map(d=>d.id),nonComputableAlternatives:r.definition.lineage.unit.notComputable,
   sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'})),
  limitation:'Verified against the existing execution contract on engine casts, not an independent golden placement table, source authentication, editorial approval or public release.'};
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
  if(![TRAVEL_COHORT,QUAN_LOC_COHORT,QUAN_LOC_BATCH2_COHORT].includes(cohort))fail('VERIFICATION_SCOPE');
  const result=cohort===QUAN_LOC_COHORT?verifyQuanLocCohort(ROOT):cohort===QUAN_LOC_BATCH2_COHORT?verifyQuanLocBatch2Cohort(ROOT):verifyTravelCohort(ROOT),text=serialized(result),target=path.join(ROOT,selected.dir,'verification.generated.json');
  if(args[0]==='--check-verification'&&read(ROOT,selected.dir+'/verification.generated.json')!==text)fail('STALE_VERIFICATION');
  if(args[0]==='--write-verification'){
   checkAncestors(path.dirname(target));
   if(fs.existsSync(target)){const stat=fs.lstatSync(target);if(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1)fail('UNSAFE_GENERATED_OUTPUT');}
   fs.writeFileSync(target,text,{flag:'w',mode:0o600});
  }
  console.log(JSON.stringify(result));return result;
 }
 const root=ROOT,summary=preparationSummary(root,cohort),data=serialized(summary),target=path.join(root,selected.dir,'prepared-records.generated.json');
 if(args[0]==='--check'){let current=null;try{current=read(root,selected.dir+'/prepared-records.generated.json');}catch{}if(current!==data)fail('STALE_PREPARATION');}
 if(args[0]==='--write'){checkAncestors(path.dirname(target));if(fs.existsSync(target)){const stat=fs.lstatSync(target);if(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1)fail('UNSAFE_GENERATED_OUTPUT');}fs.writeFileSync(target,data);}
 if(args[0]==='--write-bundles')console.log(writeDraftBundles(root,preparePalaceCohort(root,cohort).records,cohort));
 console.log(JSON.stringify(summary));return summary;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run(process.argv.slice(2));

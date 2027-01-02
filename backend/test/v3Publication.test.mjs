// Source-comparative integrity and isolated SYNTHETIC release lifecycle. No real reviewer session/decision.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,V3_PATHS,readV3Inputs,deriveV3Release,v3CheckProblems} from '../scripts/buildV3Release.mjs';
import {DECISIONS2_UNIT_IDS,NOD_WAVE_UNIT_IDS,REF001_UNIT_IDS,REF001_COHORT_UNIT_IDS,PREPARED_PALACE_UNIT_IDS,WAVE_UNIT_IDS,PILOT_TOKEN,PILOT_UNIT_ID,V3_RECORD_IDS,V3_LIBRARY_ID,tokenOf,unitIdOf,recordOf,EDITORIAL_FIELDS,PUBLIC_FIELDS,digestOf,validEditorial,validPublicContent,rightsWordingIn} from '../src/knowledge/v3Release/v3Content.js';
import {SUPPORTING_LEVELC_COHORTS} from '../src/knowledge/v3Release/supportingLevelCCohorts.js';
import {MAJOR_COMPLETION_COHORTS} from '../src/knowledge/v3Release/majorCompletionCohorts.js';
import {deriveV3Packet,V3_SOURCE_PATHS,V3_WAVE_COHORTS,V3_REF001_COHORTS,V3_PREPARED_PALACE_REGISTRATION,V3_QUAN_LOC_BATCH1_REGISTRATION,V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS,V3_PALACE_SOURCE_SUCCESSORS,V3_SUPPORTING_CONTEXT_REGISTRATION,V3_SUPPORTING_KHONG_DAO_REGISTRATION,V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS,V3_SUPPORTING_LUU_PHA_REGISTRATIONS,V3_SUPPORTING_LUU_PHA_SUCCESSOR_REGISTRATIONS,V3_SUPPORTING_KIEP_SAT_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_WAVE3_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_WAVE3_B_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_WAVE3_C_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_SUPCTX_W7_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_TIER1_W26_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_EXPLICIT_S004_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP1_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP23_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP4_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_EXPLICIT_P9D_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_EXPLICIT_P10E_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_EXPLICIT_P11C_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_REGISTRATIONS,V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_REM3_REGISTRATIONS,V3_PHA_QUAN_MENH_R2_REGISTRATION,V3_P3_FORMATION_REGISTRATIONS,V3_V2_SCOPE_EXTENSIONS,P13F_J1_DRAFT_REGISTRATIONS} from '../src/knowledge/v3Release/v3Inputs.js';
import {personalPredictionHits} from '../src/knowledge/semantics/personalPrediction.js';
import {releasePredictionFindings} from '../src/knowledge/stars/aiReleasePolicy.js';
import {v3AiReleaseEvaluator,RETIRED_BY_SUCCESSOR,CU_MON_TU_TUC_RETIRED,CO1_NONNET_SUCCESSOR_RETIRED} from '../src/knowledge/v3Release/v3Policy.js';
import {buildBundle,runPrepare} from '../../scripts/release/prepare-ai-review.mjs';
import {recordReview} from '../../scripts/release/record-ai-review.mjs';
import {compareAiLedgers,compareRevisionFiles,headRegistries} from '../../scripts/release/check-star-ledger.mjs';
import {syncAiLedger,serialize} from '../scripts/buildStarRelease.mjs';
import {aiFixtureTexts,fixtureReview} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RELEASED,V3_COMMITTED_RELEASED_DIGESTS} from './fixtures/v3CommittedRelease.mjs';
const NOW=Date.parse('2026-10-27T00:00:00Z');
const root=fileURLToPath(new URL('../../',import.meta.url)),rawRead=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');
const readCache=new Map(),read=p=>{if(!readCache.has(p))readCache.set(p,rawRead(p));return readCache.get(p);};
const real=readV3Inputs(V3_LIBRARY,root),record=JSON.parse(real.packet).records[0];
const evaluate=x=>v3AiReleaseEvaluator.evaluate({...x,now:NOW}).records[0];
const clone=x=>structuredClone(x);
test('canonical V3 token is exact and separate from same-line CSI/general/P3 identities; real pilot stays withheld',()=>{
 assert.equal(unitIdOf(tokenOf(PILOT_UNIT_ID)),PILOT_UNIT_ID);
 for(const v of ['CSI-v1-tu_vi-phuc_duc-08','tham_lang','P3-I-011','../evil'])assert.throws(()=>tokenOf(v));
 for(const t of [PILOT_TOKEN+'=',PILOT_TOKEN+'A','v3u-%%%','v3u-'])assert.throws(()=>unitIdOf(t));
 assert.match(V3_LIBRARY.aiPolicy,/backend\/scripts\/buildV3Release\.mjs --sync-ledger/);
 assert.doesNotMatch(V3_LIBRARY.aiPolicy,/backend\/scripts\/buildStarRelease\.mjs --sync-ledger/);
 assert.match(V3_LIBRARY.aiPolicy,/record-ai-review\.mjs --library v3/);
 assert.equal(JSON.parse(real.aiLedger).policy,V3_LIBRARY.aiPolicy);
 assert.equal(real.revisionProblem,null);const {artifact,evaluation}=deriveV3Release(real);
 // Exactly the committed release is released; every other record is withheld with no decision.
 assert.deepEqual(evaluation.records[0].reasons,[]);
 assert.deepEqual(artifact.candidates.map(c=>c.publication==='released'?[c.candidateId,c.contentDigest]:c),V3_RECORD_IDS.map(candidateId=>V3_COMMITTED_RELEASED.includes(candidateId)?[candidateId,V3_COMMITTED_RELEASED_DIGESTS[candidateId]]:{candidateId,publication:'withheld'}));
 // Thiên Phủ × Tài Bạch :1 carries a recorded rejection (no re-review); every other withheld record has no decision.
 const REJECTED='v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjE';
 // Thiên Phủ × Tật Ách :1 carries a recorded rejection (MEDIUM: 瘋疾 rendering); withheld until a REVISIONS-n successor.
 const TA_REJECTED='v3u-UDI6dGhpZW5fcGh1OnRhdF9hY2g6MQ';
 // M3:menh:thien_dong:04a is approved but held by the public rights-wording gate (its sourceDisclosureVi states a rights status).
 const RIGHTS_HELD='v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ';
 // Five OD-PP-1 commissioned post-publication rejections withhold their approved digests with AI_REJECTED; M3:menh:that_sat:19 is bound to its isolated successor cohort (OD-THAT-SAT-19-ISOLATED-01) pending Round-2 review.
 const PP1_REJECTED=['P2M3:pha_quan:menh:04a','P2M3:pha_quan:menh:05','P2M3:pha_quan:menh:07','P2M3:pha_quan:menh:12','P2M3:pha_quan:menh:14'].map(tokenOf);
// Batch-E r2 source successor rejected by independent AI review (2026-11-13) and not yet revised: withheld with AI_REJECTED. Vu Khuc / Dien Trach 3
// and Liem Trinh / Huynh De 3 are released on their approved REVISIONS-21 text successors.
// Batch-H Thien Co / Tu Tuc 7 was rejected at e1a4c906 and is released on its approved REVISIONS-24 text successor (ff0480aa).
 // The 8 nod-wave units are bound to their r2 source-successor definitions (V3_PALACE_SOURCE_SUCCESSORS) with #728 base rejections preserved; all 8 successors stay withheld (AI_NO_DECISION) pending fresh review.
 const BATCH_E_REJECTED=['P2:cu_mon:tat_ach:2','P2:loc_ton:tu_tuc:2','P2:linh_tinh:phuc_duc:3','P2:liem_trinh:tai_bach:4','P2:liem_trinh:tai_bach:6','P2:thien_co:quan_loc:5','P2:cu_mon:quan_loc:5','P2:thai_duong:phu_the:3','P2:thien_phu:phuc_duc:3','P2:thai_duong:phuc_duc:6','P2:cu_mon:phuc_duc:4','P2:thien_co:phuc_duc:4','P2:van_khuc:tai_bach:3','P2:van_khuc:tai_bach:4'].map(tokenOf); // the four rejected batch-F units are released on their approved REVISIONS-22 text successors; the two rejected batch-G units are released on their approved REVISIONS-23 text successors
 // Phase 13 release breakdown (192 withheld = 118 AI_REJECTED + 58 SUPERSEDED_BY_CO1_NONNET_SUCCESSOR + 1 SUPERSEDED_BY_CU_MON_TU_TUC_2 + 14 AI_NO_DECISION + 1 MAJOR_LEVELC_OVERLAP_HELD).
 const CO1_NONNET_RETIRED_TOKENS=new Set(Object.keys(RETIRED_BY_SUCCESSOR).filter(id=>id!=='P2:cu_mon:tu_tuc:1').map(tokenOf));
 const ALLOWED_WITHHELD_REASONS=new Set(['AI_REJECTED','AI_NO_DECISION',CU_MON_TU_TUC_RETIRED,CO1_NONNET_SUCCESSOR_RETIRED,'MDC_LEVELC_MAJOR_DERIVED_CELL_HELD_PENDING_BASE_OR_FALLBACK']);
 assert.ok(evaluation.records.every(r=>V3_COMMITTED_RELEASED.includes(r.starId)?r.eligible&&r.reasons.length===0:!r.eligible&&r.reasons.length===1&&ALLOWED_WITHHELD_REASONS.has(r.reasons[0])));
 assert.equal(evaluation.records.filter(r=>!r.eligible&&r.reasons[0]==='AI_REJECTED').length,118);
 assert.equal(evaluation.records.filter(r=>!r.eligible&&r.reasons[0]===CO1_NONNET_SUCCESSOR_RETIRED).length,58);
 assert.equal(evaluation.records.filter(r=>!r.eligible&&r.reasons[0]===CU_MON_TU_TUC_RETIRED).length,1);
 assert.equal(evaluation.records.filter(r=>!r.eligible&&r.reasons[0]==='AI_NO_DECISION').length,14);
 assert.equal(evaluation.records.filter(r=>!r.eligible&&r.reasons[0]==='MDC_LEVELC_MAJOR_DERIVED_CELL_HELD_PENDING_BASE_OR_FALLBACK').length,1);
 for(const id of [...PP1_REJECTED,...BATCH_E_REJECTED])assert.deepEqual(evaluation.records.find(r=>r.starId===id).reasons,['AI_REJECTED']);
 assert.deepEqual(evaluation.records.find(r=>r.starId===tokenOf('P2:cu_mon:tu_tuc:1')).reasons,[CU_MON_TU_TUC_RETIRED]);
 assert.deepEqual(evaluation.records.find(r=>r.starId===tokenOf('P2:thien_dong:quan_loc:2')).reasons,['MDC_LEVELC_MAJOR_DERIVED_CELL_HELD_PENDING_BASE_OR_FALLBACK']);
 assert.ok(evaluation.records.filter(r=>!r.eligible&&r.reasons[0]===CO1_NONNET_SUCCESSOR_RETIRED).every(r=>CO1_NONNET_RETIRED_TOKENS.has(r.starId)));
 // The Quan Lộc Thất Sát:2 (r2 successor) / Liêm Trinh:2 pair is released on fresh reviews of its current digests.
 // P2:thai_duong:quan_loc:1 was revised and its stale pre-revision approval dropped from this branch: it has no decision and stays withheld (AI_NO_DECISION).
 assert.equal(v3CheckProblems(real,artifact,read(V3_PATHS.artifact),{root}).length,0);
 assert.equal(record.definition.lineage.relations.length,2);assert.ok(JSON.stringify(record.definition.lineage.relations).includes('SHOWN_TOGETHER'));
 assert.ok(record.publicContent.relationNoticeVi.includes('chưa thống nhất'));
});
test('current bundle/dry-run is complete and grants nothing; current exact digest changes with all meaningful definition/editorial changes',()=>{
 const bundle=buildBundle('v3',PILOT_TOKEN,{root});assert.equal(bundle.schema,'b3.ai-review-bundle/1');assert.equal(bundle.contentDigest,record.contentDigest);
 assert.equal(bundle.currentEvaluation.checks.aiVerification,true);assert.equal(bundle.citations.length,3);assert.ok(bundle.reportTemplate.provenanceEvidence.includes('<actual'));
 const before=rawRead(V3_PATHS.aiLedger);const result=runPrepare(['--library','v3','--star',PILOT_TOKEN,'--dry-run'],{root});assert.equal(result.contentDigest,record.contentDigest);assert.equal(rawRead(V3_PATHS.aiLedger),before);
 assert.throws(()=>buildBundle('contextual',PILOT_TOKEN,{root}));assert.throws(()=>buildBundle('v3','CSI-v1-tu_vi-phuc_duc-08',{root}));
 const changes=[r=>r.definition.clause+='X',r=>r.definition.anchors.cohostStarIds=[],r=>r.definition.anchors.functionPalaceId='menh',r=>r.definition.condition={op:'true'},r=>r.definition.exclusion={op:'false'},r=>r.definition.attributes.valence='FAVOURABLE',r=>r.definition.conventions.push('invented'),r=>r.definition.lineage.relations.pop(),r=>r.definition.lineage.sourceRefs[0].editionId+='x',
  ...EDITORIAL_FIELDS.map(k=>r=>{if(k==='paragraphs')r.editorialDefinition.editorial[k].push('Lời khác.');else r.editorialDefinition.editorial[k]+=' Lời khác.';})];
 for(const change of changes){const r=clone(record);change(r);const next=recordOf(r.definition,r.editorialDefinition);assert.notEqual(next.contentDigest,record.contentDigest);}
 for(const field of ['conditionVi','exclusionVi','cautionVi','attributionVi','relationNoticeVi']){const packet=JSON.parse(real.packet);delete packet.records[0].publicContent[field];assert.equal(evaluate({...real,packet:JSON.stringify(packet)}).eligible,false);}
});
test('source, clause, identity, relation and nested definition corruption fails source derivation or exact current digest',()=>{
 for(const target of [V3_SOURCE_PATHS.pilot,V3_SOURCE_PATHS.units,V3_SOURCE_PATHS.relations,record.definition.lineage.sourceRefs[0].path]){
  const d=deriveV3Packet(p=>p===target?(target.endsWith('.txt')?read(p).split('\n').map((line,i)=>i===799?line+'改':line).join('\n'):read(p)+'\n'):read(p));assert.equal(d.packet,null,target);
 }
 const privateTexts=["backend/src/private.js", "scripts/release/private.json", "frontend/src/private.js", "src/private.json", ".b3/review.json", "../private/review.json", "/workspace/review.json", "/etc/private.json", "/private", "C:\\private\\review.json", "C:/private/review.json", "\\\\server\\private\\review.json", "\\private\\review.json", "file:///workspace/review.json", "P3-I-011", "LuậnP3-I-011", "P3-F-PRIVATE", "P5-C-HOUR-PARITY", "P5-G-PRIVATE", "P1:private", "P7:private", "REL-R-03", "CSI-v1-private", "v3u-private"];
 privateTexts.push('P2M3:pha_quan:menh:04a','p2m3:pha_quan:menh:04a','LuậnP2M3:pha_quan:menh:04a','M3:menh:thien_dong:02','m3:menh:thien_dong:02','LuậnM3:menh:thien_dong:02');
 for(const privateText of privateTexts){
  for(const field of EDITORIAL_FIELDS){const e=clone(record.editorialDefinition.editorial),text=`Tham khảo ${privateText} trong hồ sơ.`;e[field]=field==='paragraphs'?[text]:text;
   assert.equal(validEditorial(e),false,`${field}: ${privateText}`);assert.throws(()=>recordOf(record.definition,{...record.editorialDefinition,editorial:e}),/V3_EDITORIAL_SHAPE/);}
  for(const field of ['paragraphs',...PUBLIC_FIELDS.filter(k=>k.endsWith('Vi'))]){const c=clone(record.publicContent),text=`Tham khảo ${privateText} trong hồ sơ.`;c[field]=field==='paragraphs'?[text]:text;
   assert.equal(validPublicContent(c),false,`${field}: ${privateText}`);}
 }
 const ordinary='Theo sách cổ, cát/hung và “phúc mỏng” giữ nguyên sắc thái.';
 const e=clone(record.editorialDefinition.editorial),c=clone(record.publicContent);
 for(const field of EDITORIAL_FIELDS)e[field]=field==='paragraphs'?[ordinary]:ordinary;
 for(const field of ['paragraphs',...PUBLIC_FIELDS.filter(k=>k.endsWith('Vi'))])c[field]=field==='paragraphs'?[ordinary]:ordinary;
 assert.equal(validEditorial(e),true);assert.equal(validPublicContent(c),true);
 assert.equal(recordOf(record.definition,record.editorialDefinition).contentDigest,record.contentDigest);
 const stale=JSON.parse(real.packet);stale.records[0].publicContent.cautionVi='Một lời khác.';assert.equal(evaluate({...real,packet:JSON.stringify(stale)}).eligible,false);
});
test('one canonical policy evaluator rejects missing/rejected/stale/malformed/reused general or CSI decisions; released fixtures are isolated',()=>{
 const approved=aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[PILOT_TOKEN]});assert.equal(evaluate(approved).eligible,true);
 for(const edit of [x=>x.aiLedger=null,x=>x.reports={},x=>x.aiReviewers='{}',x=>{const l=JSON.parse(x.aiLedger);l.entries[0].aiVerification[0].reviewedDigest='a'.repeat(64);x.aiLedger=JSON.stringify(l);},x=>{const l=JSON.parse(x.aiLedger);l.libraryId='star-library-v2';x.aiLedger=JSON.stringify(l);},x=>{const l=JSON.parse(x.aiLedger);l.entries[0].starId='CSI-v1-tu_vi-phuc_duc-08';x.aiLedger=JSON.stringify(l);},x=>{x.packet='{"schema":1,"schema":2}';}]){const x=clone(approved);edit(x);assert.equal(evaluate(x).eligible,false);}
 const rejected=aiFixtureTexts(V3_LIBRARY,real.packet,{edit({entry,reports}){const r=fixtureReview(V3_LIBRARY_ID,PILOT_TOKEN,record.contentDigest,{decision:'rejected'});entry(PILOT_TOKEN).aiVerification=[r.decision];reports[r.path]=r.text;}});
 assert.equal(evaluate(rejected).eligible,false);assert.ok(evaluate(rejected).reasons.includes('AI_REJECTED'));
 assert.equal(deriveV3Release(approved,{now:NOW}).artifact.candidates[0].publication,'released');
 assert.equal(deriveV3Release(real).artifact.candidates[0].publication,'released');
});
test('existing report recorder and revision lifecycle work only in a scratch repository; stale report and unregistered motivation denied',t=>{
 // The pre-revision base packet. Same-ID source successors are skipped for this read only: their ledger gate binds approvals to the
 // successor's text-revision chain, which does not exist without revisions (the gate is covered by palaceSourceSuccessors.test.mjs).
const unrevised=readV3Inputs(V3_LIBRARY,root,{revisions:{},sourceSuccessors:[]}).packet,rec0=JSON.parse(unrevised).records[0];
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-v3-review-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const written=new Map();
 const put=(p,text)=>{const file=path.join(dir,p);if(written.get(p)===text)return file;fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text);written.set(p,text);return file;};
 const pilot=JSON.parse(read(V3_SOURCE_PATHS.pilot));for(const p of [...Object.values(V3_SOURCE_PATHS),...pilot.sourceRefs.map(s=>s.path),...['candidates','sources','identity-proposals','statement-map'].map(n=>`docs/knowledge/research/v3-p6-editorial-cohort/${n}.authored.json`)])put(p,read(p));
 for(const ref of JSON.parse(read('docs/knowledge/research/v3-p6-editorial-cohort/sources.authored.json')))put(ref.path,read(ref.path));
 // The Pha Quan x Menh wave records also read the files cited by the wave cohort's own source spans.
 for(const c of [...V3_WAVE_COHORTS,...V3_REF001_COHORTS]){put(c.cohort,read(c.cohort));put(c.units,read(c.units));for(const ref of JSON.parse(read(c.cohort)).sources)put(ref.path,read(ref.path));}
  // The digest-bound lineage of a wave record also binds the reviewed relation successors that touch it.
 // A /2 cohort declaration is checked against the owner adoption pins.
 for(const p of ['backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json','docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-19-09a-relation.v1.json','backend/src/knowledge/semantics/domainContracts/adoptionPins.json',
  // A v2 citation is checked against the v2 pins, the hash-pinned AUTHORITY_V2 genesis and its pinned scope extensions (MDC-P2BR/1).
  'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json','docs/planning/adoption/v2/AUTHORITY_V2.genesis.json',...V3_V2_SCOPE_EXTENSIONS.map(x=>x.path)])put(p,read(p));
 const preparedCohort=V3_PREPARED_PALACE_REGISTRATION.cohort;put(preparedCohort,read(preparedCohort));
 for(const ref of JSON.parse(read(preparedCohort)).sources)put(ref.path,read(ref.path));
 // Tài Bạch batch 1: its own pinned cohort file and units packet.
 const taiBachCohort='docs/engineering/release-preparation/tai-bach-batch1-cohort/candidates.authored.json';put(taiBachCohort,read(taiBachCohort));
 for(const ref of JSON.parse(read(taiBachCohort)).sources)put(ref.path,read(ref.path));
 // Quan Lộc batch 1: registered WITHHELD; its cohort file and every cited source are mandatory derivation inputs too.
 const quanLocCohort=V3_QUAN_LOC_BATCH1_REGISTRATION.cohort;put(quanLocCohort,read(quanLocCohort));
 for(const ref of JSON.parse(read(quanLocCohort)).sources)put(ref.path,read(ref.path));
 // Its r2 successor cohort (P2:that_sat:quan_loc:2) and every cited source are mandatory derivation inputs as well.
 for(const pin of V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS){put(pin.cohort,read(pin.cohort));for(const ref of JSON.parse(read(pin.cohort)).sources)put(ref.path,read(ref.path));}
 // Tài Bạch batch 4 (B3) (Cự Môn pairs): Thiên Cơ :2, Cự Môn :2, Thiên Đồng :2, Cự Môn :3.: its pinned cohort file and every cited source.
 const tb5Cohort='docs/engineering/release-preparation/tai-bach-batch5-cohort/candidates.authored.json';put(tb5Cohort,read(tb5Cohort));
 for(const ref of JSON.parse(read(tb5Cohort)).sources)put(ref.path,read(ref.path));
 const tb4Cohort='docs/engineering/release-preparation/tai-bach-batch4-cohort/candidates.authored.json';put(tb4Cohort,read(tb4Cohort));
 for(const ref of JSON.parse(read(tb4Cohort)).sources)put(ref.path,read(ref.path));
 // Thiên Di batch 1: its pinned cohort file and every cited source.
 const td1Cohort='docs/engineering/release-preparation/thien-di-batch1-cohort/candidates.authored.json';put(td1Cohort,read(td1Cohort));
 for(const ref of JSON.parse(read(td1Cohort)).sources)put(ref.path,read(ref.path));
 // Nô Bộc batch 1: its pinned cohort file and every cited source.
 const nb1Cohort='docs/engineering/release-preparation/no-boc-batch1-cohort/candidates.authored.json';put(nb1Cohort,read(nb1Cohort));
 for(const ref of JSON.parse(read(nb1Cohort)).sources)put(ref.path,read(ref.path));
 // Thiên Di batch 2: its pinned cohort file and every cited source.
 const td2Cohort='docs/engineering/release-preparation/thien-di-batch2-cohort/candidates.authored.json';put(td2Cohort,read(td2Cohort));
 for(const ref of JSON.parse(read(td2Cohort)).sources)put(ref.path,read(ref.path));
 // Phu Thê batch 1: its pinned cohort file and every cited source.
 const pt1Cohort='docs/engineering/release-preparation/phu-the-batch1-cohort/candidates.authored.json';put(pt1Cohort,read(pt1Cohort));
 for(const ref of JSON.parse(read(pt1Cohort)).sources)put(ref.path,read(ref.path));
 const dt1Cohort='docs/engineering/release-preparation/dien-trach-batch1-cohort/candidates.authored.json';put(dt1Cohort,read(dt1Cohort));
 for(const ref of JSON.parse(read(dt1Cohort)).sources)put(ref.path,read(ref.path));
 const dt3Cohort='docs/engineering/release-preparation/dien-trach-batch3-cohort/candidates.authored.json';put(dt3Cohort,read(dt3Cohort));
 for(const ref of JSON.parse(read(dt3Cohort)).sources)put(ref.path,read(ref.path));
 const ta1Cohort='docs/engineering/release-preparation/tat-ach-batch1-cohort/candidates.authored.json';put(ta1Cohort,read(ta1Cohort));
 for(const ref of JSON.parse(read(ta1Cohort)).sources)put(ref.path,read(ref.path));
 const ql3Cohort='docs/engineering/release-preparation/quan-loc-batch3-cohort/candidates.authored.json';put(ql3Cohort,read(ql3Cohort));
 for(const ref of JSON.parse(read(ql3Cohort)).sources)put(ref.path,read(ref.path));
 const dt4Cohort='docs/engineering/release-preparation/dien-trach-batch4-cohort/candidates.authored.json';put(dt4Cohort,read(dt4Cohort));
 for(const ref of JSON.parse(read(dt4Cohort)).sources)put(ref.path,read(ref.path));
 // Same-ID palace source successors (V3_PALACE_SOURCE_SUCCESSORS): the encoding registry, each successor cohort and its cited sources.
 put('backend/src/knowledge/semantics/interpretationV3/palace-successor-pins.v1.json',read('backend/src/knowledge/semantics/interpretationV3/palace-successor-pins.v1.json'));
 for(const pin of V3_PALACE_SOURCE_SUCCESSORS){put(pin.cohort,read(pin.cohort));for(const ref of JSON.parse(read(pin.cohort)).sources)put(ref.path,read(ref.path));}
 for(const c of ["dien-trach","huynh-de","phu-the","phuc-duc","tai-bach","tat-ach","tu-tuc"]){const p=`docs/engineering/release-preparation/${c}-d2-cohort/candidates.authored.json`;put(p,read(p));for(const ref of JSON.parse(read(p)).sources)put(ref.path,read(ref.path));put(JSON.parse(read(p)).unitsRef.path,read(JSON.parse(read(p)).unitsRef.path));}
 for(const c of ["tu-tuc","no-boc","dien-trach","huynh-de"].map(x=>x+"-e").concat(["phu-mau","phuc-duc","tai-bach","phu-the","tu-tuc"].map(x=>x+"-f"),["quan-loc","tu-tuc"].map(x=>x+"-g"),["phu-mau","tu-tuc"].map(x=>x+"-h"))){const p=`docs/engineering/release-preparation/${c}-cohort/candidates.authored.json`;put(p,read(p));for(const ref of JSON.parse(read(p)).sources)put(ref.path,read(ref.path));put(JSON.parse(read(p)).unitsRef.path,read(JSON.parse(read(p)).unitsRef.path));}
 // Tat Ach g1 and the P2-BR palace cohorts (wave-g2-br-*, *-g3-cohort, *-br1r2-cohort): each pinned cohort, its cited sources and units packet.
 for(const c of ['tat-ach-g1-cohort',...['huynh-de','tai-bach','tat-ach','tu-tuc','dien-trach'].map(x=>'wave-g2-br-'+x),...['no-boc','thien-di','tai-bach','huynh-de','phuc-duc'].map(x=>x+'-g3-cohort'),...['huynh-de','no-boc','tat-ach'].map(x=>x+'-br1r2-cohort'),'wave-g2-br-huynh-de-r4','wave-g2-br-tu-tuc-r4','wave-h-br-phu-mau','wave-h-br-tu-tuc','wave-h-br-tat-ach','wave-g2-br-dien-trach-cm5','wave-g2-br-quan-loc','wave-g2-br-thien-di','quan-loc-br1r2-cohort','no-boc-td-br1r2-cohort','tai-bach-td-br1r2-cohort','phu-mau-nod-cohort','quan-loc-nod-cohort','no-boc-nod-cohort','tai-bach-nod-cohort','no-boc-thai-am-nod-cohort','no-boc-tl-cm-nod-cohort','huynh-de-w6-nod-cohort','quan-loc-w6-nod-cohort','tu-tuc-w6-nod-cohort','dien-trach-w6-nod-cohort','huynh-de-w7-nod-cohort','phu-the-w7-nod-cohort','phu-mau-w7-nod-cohort','tat-ach-w7-nod-cohort','thien-di-w7-nod-cohort','phu-the-td-w72-nod-cohort','phu-mau-td-w72-nod-cohort','dien-trach-td-w72-nod-cohort','tu-tuc-cm2-r2-cohort']){const p=`docs/engineering/release-preparation/${c}/candidates.authored.json`;put(p,read(p));for(const ref of JSON.parse(read(p)).sources)put(ref.path,read(ref.path));put(JSON.parse(read(p)).unitsRef.path,read(JSON.parse(read(p)).unitsRef.path));}
const hd1Cohort='docs/engineering/release-preparation/huynh-de-batch1-cohort/candidates.authored.json';put(hd1Cohort,read(hd1Cohort));
 for(const ref of JSON.parse(read(hd1Cohort)).sources)put(ref.path,read(ref.path));
 {const f='docs/engineering/release-preparation/huynh-de-batch2-cohort/candidates.authored.json';put(f,read(f));for(const ref of JSON.parse(read(f)).sources)put(ref.path,read(ref.path));}
 const pt2Cohort='docs/engineering/release-preparation/phu-the-batch2-cohort/candidates.authored.json';put(pt2Cohort,read(pt2Cohort));
 for(const ref of JSON.parse(read(pt2Cohort)).sources)put(ref.path,read(ref.path));
 const pd1Cohort='docs/engineering/release-preparation/phuc-duc-batch1-cohort/candidates.authored.json';put(pd1Cohort,read(pd1Cohort));
 for(const ref of JSON.parse(read(pd1Cohort)).sources)put(ref.path,read(ref.path));
 const pd2Cohort='docs/engineering/release-preparation/phuc-duc-batch2-cohort/candidates.authored.json';put(pd2Cohort,read(pd2Cohort));
 for(const ref of JSON.parse(read(pd2Cohort)).sources)put(ref.path,read(ref.path));
 {const f='docs/engineering/release-preparation/phu-mau-batch2-cohort/candidates.authored.json';put(f,read(f));for(const ref of JSON.parse(read(f)).sources)put(ref.path,read(ref.path));}
 for(const c of ['tu-tuc','phu-mau']){const f=`docs/engineering/release-preparation/${c}-batch1-cohort/candidates.authored.json`;put(f,read(f));for(const ref of JSON.parse(read(f)).sources)put(ref.path,read(ref.path));}
 // Nô Bộc batch 2: its pinned cohort file and every cited source.
 const nb2Cohort='docs/engineering/release-preparation/no-boc-batch2-cohort/candidates.authored.json';put(nb2Cohort,read(nb2Cohort));
 for(const ref of JSON.parse(read(nb2Cohort)).sources)put(ref.path,read(ref.path));
 // Tài Bạch batch 2 (solo openings): its pinned cohort file and every cited source.
 const taiBach2Cohort='docs/engineering/release-preparation/tai-bach-batch2-cohort/candidates.authored.json';put(taiBach2Cohort,read(taiBach2Cohort));
 for(const ref of JSON.parse(read(taiBach2Cohort)).sources)put(ref.path,read(ref.path));
 // Registered supporting records are mandatory inputs even when their publication is WITHHELD.
 const supportingPins=[V3_SUPPORTING_CONTEXT_REGISTRATION,V3_SUPPORTING_KHONG_DAO_REGISTRATION,...V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS,...V3_SUPPORTING_LUU_PHA_REGISTRATIONS,...V3_SUPPORTING_LUU_PHA_SUCCESSOR_REGISTRATIONS,...V3_SUPPORTING_KIEP_SAT_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_WAVE3_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_WAVE3_B_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_WAVE3_C_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_SUPCTX_W7_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_TIER1_W26_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_EXPLICIT_S004_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP1_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP23_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP4_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_EXPLICIT_P9D_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_EXPLICIT_P10E_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_EXPLICIT_P11C_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_REGISTRATIONS,...V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_REM3_REGISTRATIONS,V3_PHA_QUAN_MENH_R2_REGISTRATION,...SUPPORTING_LEVELC_COHORTS,...MAJOR_COMPLETION_COHORTS,...P13F_J1_DRAFT_REGISTRATIONS];
 for(const pin of supportingPins){
  put(pin.cohort,read(pin.cohort));put(pin.units,read(pin.units));
  // A hash-only external citation (OD-SRC-TB-01) has no file to read.
  for(const ref of JSON.parse(read(pin.cohort)).sources)if(typeof ref.path==='string')put(ref.path,read(ref.path));
 }
 for(const pin of V3_P3_FORMATION_REGISTRATIONS){
  put(pin.cohort,read(pin.cohort));
  for(const ref of JSON.parse(read(pin.cohort)).sources)if(typeof ref.path==='string')put(ref.path,read(ref.path));
 }
 const scratchRead=p=>{try{return fs.readFileSync(path.join(dir,p),'utf8');}catch{return undefined;}};
 const complete=deriveV3Packet(scratchRead);
 assert.equal(complete.problem,null,'scratch input closure derives the complete canonical unrevised packet');
 assert.equal(complete.packetText,unrevised);
 const supportingSource=JSON.parse(read(V3_SUPPORTING_LUU_PHA_REGISTRATIONS[0].cohort)).sources[0].path;
 let missingSourceRead=false;
 const incomplete=deriveV3Packet(p=>{if(p===supportingSource){missingSourceRead=true;return undefined;}return scratchRead(p);});
 assert.equal(missingSourceRead,true,'derivation verifies the registered supporting source');
 assert.equal(incomplete.packet,null);assert.equal(incomplete.problem,'V3_SOURCE_OR_DEFINITION_INVALID');
 // The seven Scope009 J1 drafts are part of source closure, not approval.
 // They must still fail closed on absent or tampered registered unit bytes.
 assert.equal(P13F_J1_DRAFT_REGISTRATIONS.length,2);
 const j1Ids=P13F_J1_DRAFT_REGISTRATIONS.flatMap(pin=>pin.unitIds).map(tokenOf);
 assert.deepEqual(j1Ids,['P2:ta_phu:menh:5','P2:huu_bat:menh:4','P2:huu_bat:menh:5','P2:hoa_tinh:thien_di:4','P2:linh_tinh:thien_di:3','P2:dia_khong:phuc_duc:2','P2:dia_kiep:phuc_duc:2'].map(tokenOf));
 assert.equal(new Set(j1Ids).size,7);
 for(const pin of P13F_J1_DRAFT_REGISTRATIONS){
  for(const replacement of [undefined,scratchRead(pin.units)+' ']){
   let called=false;
   const broken=deriveV3Packet(p=>{if(p===pin.units){called=true;return replacement;}return scratchRead(p);});
   assert.equal(called,true,pin.units);assert.equal(broken.packet,null);assert.equal(broken.problem,'V3_SOURCE_OR_DEFINITION_INVALID');
  }
 }
 // The scratch repository carries no committed revision file, so its packet is the unrevised one.
 // A source successor requires the record's ledger to start with exactly its declared baseDecisions: carry those committed decisions
 // (and their committed reports) into the fixture ledger unchanged.
 const realLedger=JSON.parse(read(V3_PATHS.aiLedger));
 const successorHistory=({entry})=>{for(const pin of V3_PALACE_SOURCE_SUCCESSORS){const tok=realLedger.entries.find(e=>e.recordId.endsWith('.'+tokenOf(pin.unitId))).starId,
  history=realLedger.entries.find(e=>e.starId===tok).aiVerification.slice(0,pin.baseDecisions.length);entry(tok).aiVerification.push(...history);for(const d of history)put(d.reportPath,read(d.reportPath));}};
 const initial=aiFixtureTexts(V3_LIBRARY,unrevised,{edit:successorHistory});put(V3_PATHS.aiLedger,initial.aiLedger);put(V3_PATHS.aiReviewers,initial.aiReviewers);put(V3_PATHS.reviewers,initial.reviewers);
 const scratchLedger=JSON.parse(initial.aiLedger);
 for(const id of j1Ids){
  const row=scratchLedger.entries.find(e=>e.starId===id);
  assert.deepEqual(row.aiVerification,[]);
  assert.deepEqual(row.sourceAuthentication,{status:'UNRESOLVED'});
  assert.deepEqual(row.rights,{status:'UNRESOLVED'});
 }
 const rejected=fixtureReview(V3_LIBRARY_ID,PILOT_TOKEN,rec0.contentDigest,{decision:'rejected'}),reportFile=put('.b3/rejected.json',rejected.text);
 assert.equal(recordReview(V3_LIBRARY,reportFile,{root:dir,now:NOW}).status,'recorded');assert.equal(recordReview(V3_LIBRARY,reportFile,{root:dir,now:NOW}).status,'already-recorded');
 written.delete(V3_PATHS.aiLedger);
 const before=fs.readFileSync(path.join(dir,V3_PATHS.aiLedger),'utf8');
 const editorial=clone(rec0.editorialDefinition.editorial);editorial.cautionVi+=' Lời luận cần được đọc cùng nguồn.';
 const revision={schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:[{starId:PILOT_TOKEN,baseDigest:rec0.contentDigest,revision:1,motivatedBy:rejected.path,editorial,
  sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:[]})),rationale:'SYNTHETIC FIXTURE: exercise changed wording after a rejection.'}]};
 const revisionPath=`${V3_LIBRARY.revisionsDir}/REVISIONS-1.json`;put(revisionPath,serialize(revision));
 const revised=readV3Inputs(V3_LIBRARY,dir);assert.equal(revised.revisionProblem,null);const next=JSON.parse(revised.packet).records[0];assert.notEqual(next.contentDigest,rec0.contentDigest);
 put(V3_PATHS.aiLedger,serialize(syncAiLedger(V3_LIBRARY,revised.packet,before)));
 const current=readV3Inputs(V3_LIBRARY,dir);assert.equal(evaluate(current).eligible,false);assert.ok(evaluate(current).reasons.includes('AI_NO_DECISION'));
 const scratchArtifact=deriveV3Release(current,{now:NOW}).artifact;
 for(const id of j1Ids)assert.deepEqual(scratchArtifact.candidates.find(c=>c.candidateId===id),{candidateId:id,publication:'withheld'});
 assert.throws(()=>recordReview(V3_LIBRARY,reportFile,{root:dir,now:NOW}));
 const registries=headRegistries({...initial},NOW),records=new Map(JSON.parse(revised.packet).records.map(r=>[r.starId,r.contentDigest])),head=fs.readFileSync(path.join(dir,V3_PATHS.aiLedger),'utf8');
 assert.deepEqual(compareAiLedgers(before,head,V3_PATHS.aiLedger,{libraryId:V3_LIBRARY_ID,records,registries,baseRegistries:registries,reports:{[rejected.path]:rejected.text},now:NOW,superseded:new Map([[PILOT_TOKEN,revised.superseded]])}),[]);
 assert.ok(compareRevisionFiles({[revisionPath]:serialize(revision)},{[revisionPath]:'{}'}).length);
 put(V3_PATHS.aiLedger,initial.aiLedger);assert.ok(readV3Inputs(V3_LIBRARY,dir).revisionProblem);
 assert.equal(rawRead(V3_PATHS.aiLedger),real.aiLedger,'canonical decisions remain untouched');
});
test('cohort identities bind frozen source, exact clauses, editorial and independent decisions',()=>{
 const parsedReal=JSON.parse(real.packet),records=parsedReal.records;
 assert.equal(records[0].contentDigest,'814adace6884ac1cdf3185d934fdb23648351ff1c268bb036c9fc43309691bcd');
 const ref001=[...records.slice(1,REF001_UNIT_IDS.length),...records.slice(REF001_UNIT_IDS.length+WAVE_UNIT_IDS.length,REF001_UNIT_IDS.length+WAVE_UNIT_IDS.length+REF001_COHORT_UNIT_IDS.length)],wave=records.slice(REF001_UNIT_IDS.length,REF001_UNIT_IDS.length+WAVE_UNIT_IDS.length);
 assert.equal(wave.length,WAVE_UNIT_IDS.length);
 const packetPrefix=`{"schema":${JSON.stringify(parsedReal.schema)},"libraryId":${JSON.stringify(parsedReal.libraryId)},"records":[`;
 const recordSpans=new Map();
 {
  let offset=packetPrefix.length;
  for(let idx=0;idx<records.length;idx+=1){
   const raw=JSON.stringify(records[idx]);
   assert.equal(real.packet.startsWith(raw,offset),true);
   recordSpans.set(records[idx].starId,[offset,offset+raw.length]);
   offset+=raw.length+1;
  }
 }
 const bundleEval=V3_LIBRARY.evaluator.evaluate({...real,now:Date.now()});
 const precomputed={inputs:real,evaluation:bundleEval,resultsByStarId:new Map(bundleEval.records.map(r=>[r.starId,r])),recordsByStarId:new Map(records.map(r=>[r.starId,r]))};
 for(const r of [...ref001,...wave,...records.filter(r=>PREPARED_PALACE_UNIT_IDS.includes(r.definition.unitId))]){
  assert.equal(unitIdOf(r.starId),r.definition.unitId);
  if(ref001.includes(r))assert.equal(r.definition.exclusion,null);
  assert.equal(buildBundle('v3',r.starId,{root,precomputed}).contentDigest,r.contentDigest);
  // A P6 cohort record carries the authored statement map object; a wave record carries its field array; a revised record its per-field revision map.
  const sm=r.editorialDefinition.sentenceMap,map=r.editorialDefinition.revision||Array.isArray(sm)?sm:sm.fields;assert.equal(map.length,8);
  const x=aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[r.starId]});const result=v3AiReleaseEvaluator.evaluate({...x,now:NOW}).records;
  // A record whose served text states the rights status (the withheld Mệnh / Thiên Đồng 04a disclosure) is never eligible, whatever its review says.
  const rights=rightsWordingIn(r.publicContent);
  assert.equal(result.find(v=>v.starId===r.starId).eligible,!rights);assert.ok(result.filter(v=>v.starId!==r.starId).every(v=>!v.eligible));
  let effective=0;
  const [recStart,recEnd]=recordSpans.get(r.starId);
  const beforeRec=real.packet.slice(0,recStart),afterRec=real.packet.slice(recEnd);
  for(const mutate of [d=>d.condition={op:'true'},d=>d.exclusion={op:'false'},d=>d.anchors.functionPalaceId=d.anchors.functionPalaceId==='menh'?'quan_loc':'menh',d=>d.anchors.cohostStarIds=d.anchors.cohostStarIds.length?[]:['thien_co'],d=>d.attributes.valence=d.attributes.valence==='FAVOURABLE'?'UNFAVOURABLE':'FAVOURABLE',d=>d.lineage.sourceRefs[0].editionId='wrong',d=>d.clause+='X']){
   const item=clone(r),before=item.contentDigest;mutate(item.definition);Object.assign(item,recordOf(item.definition,item.editorialDefinition));
   // Every mutation is chosen to differ from the record's own value, so each one must change the digest.
   assert.notEqual(item.contentDigest,before);effective++;
   const mutatedPacket=beforeRec+JSON.stringify(item)+afterRec;
   assert.equal(v3AiReleaseEvaluator.evaluate({...x,packet:mutatedPacket,now:NOW}).records.find(v=>v.starId===r.starId).eligible,false);
  }
  assert.equal(effective,7,`${r.starId}: effective mutations`);
 }
 const sources=JSON.parse(read('docs/knowledge/research/v3-p6-editorial-cohort/sources.authored.json'));
 const cited=new Set(ref001.flatMap(r=>r.definition.lineage.sourceRefs.map(ref=>ref.id)));
 for(const ref of sources.filter(ref=>cited.has(ref.id))){
  for(const replacement of [undefined,read(ref.path)+'tampered']){
   let called=false;const result=deriveV3Packet(p=>{if(p===ref.path){called=true;return replacement;}return read(p);});
   assert.ok(called,ref.id);assert.equal(result.problem,'V3_SOURCE_OR_DEFINITION_INVALID',ref.id);
  }
 }
 // Wave records: every span cited by the wave cohort must still verify byte for byte, or derivation fails closed.
 const waveSources=[...V3_WAVE_COHORTS,...V3_REF001_COHORTS].flatMap(c=>JSON.parse(read(c.cohort)).sources);
 for(const ref of waveSources){
  for(const replacement of [undefined,read(ref.path)+'tampered']){
   let called=false;const result=deriveV3Packet(p=>{if(p===ref.path){called=true;return replacement;}return read(p);});
   assert.ok(called,ref.id);assert.equal(result.problem,'V3_SOURCE_OR_DEFINITION_INVALID',ref.id);
  }
 }
 assert.deepEqual(records[1].definition.lineage.rulings.map(r=>r.id),['REL-R-02']);
 assert.deepEqual(records[3].definition.lineage.rulings.map(r=>r.id),['REL-R-07']);
 const vu=records[1];assert.equal(vu.definition.condition.items[1].op,'or');assert.ok(vu.publicContent.conditionVi.includes('hoặc'));
 for(const file of ['candidates','sources','identity-proposals','statement-map']){const target=`docs/knowledge/research/v3-p6-editorial-cohort/${file}.authored.json`;assert.equal(deriveV3Packet(p=>p===target?read(p)+' ':read(p)).packet,null);}
});

test('pinned negated caution does not exempt predictions or reader-addressed claims',()=>{
 const caution=JSON.parse(real.packet).records[1].publicContent.cautionVi;assert.deepEqual(releasePredictionFindings(caution),[]);assert.deepEqual(personalPredictionHits(caution),[]);
 for(const text of ['Bạn chắc chắn gặp bệnh và chết sớm.', 'Bạn không phải khỏe mạnh: bạn chắc chắn chết sớm.', 'Đây là khẳng định chắc chắn về sức khỏe, tính cách hay số phận của người có lá số.', 'Bạn sẽ chết sớm.', 'Bạn không thể có con.', 'Bạn chẳng thể sinh con.', 'Ban khong the co con.', 'Bạn khong thể sinh con.', caution.replace(/\.$/,'')+', nhưng bạn chắc chắn mắc bệnh.', caution+' Bạn sẽ chết sớm.'])assert.ok(releasePredictionFindings(text).length,text);
});

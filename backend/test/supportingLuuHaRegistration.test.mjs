// SOURCE_COMPARATIVE: exact working-edition spans; ENGINE_CAST witness reused from the existing independent profile suite.
import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,LIBRARIES,syncAiLedger,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {revisionFileNumber} from '../src/knowledge/stars/recordRevisions.js';
import {sha256Hex} from '../src/knowledge/stars/starContent.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {SUPPORTING_LUU_HA as d,SUPPORTING_TOAN_THU_TUONG_QUAN,SUPPORTING_KHOI_VIET_JOINT,SUPPORTING_TANBIEN_PAIRS_1,SUPPORTING_QUAN_PHU_1} from '../src/knowledge/stars/supportingRegistrations.js';
import {buildSupportingPublicContent,supportingReleaseContentProblems} from '../src/knowledge/stars/supportingStarContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),record=packet.records.find(r=>r.starId==='luu_ha');
// OD-SUP-TQ-01: one declared secondary record (Tướng Quân, Toàn Thư) is appended after Lưu Hà, last; every other
// record and ledger entry is a star's primary one. Lưu Hà's append point is the pre-secondary composition.
const SECONDARY_ID='supporting-stars-v1.tuong_quan.toan_thu';
const isPrimary=r=>r.recordId===`supporting-stars-v1.${r.starId}`;
function assertOnlySecondaryLast(items){assert.deepEqual(items.filter(r=>!isPrimary(r)).map(r=>[r.recordId,r.starId]),[[SECONDARY_ID,'tuong_quan']]);assert.equal(items.at(-1).recordId,SECONDARY_ID);}
// The packet as it was right after the Lưu Hà append: later additions (Thiên Khôi / Thiên Việt, OD-SUP-KV-01; the Tân Biên
// pairs cohort, OD-SUP-PAIR-01; Quan Phủ, OD-SUP-QPHU-01) and the
// Tướng Quân secondary record (OD-SUP-TQ-01) removed in memory, with their sources.
const withoutSecondary=p=>{const x=structuredClone(p);x.records=x.records.filter(r=>isPrimary(r)&&!SUPPORTING_KHOI_VIET_JOINT.ids.includes(r.starId)&&!SUPPORTING_TANBIEN_PAIRS_1.ids.includes(r.starId)&&!SUPPORTING_QUAN_PHU_1.ids.includes(r.starId));for(const id of [...Object.keys(SUPPORTING_TOAN_THU_TUONG_QUAN.sources),...Object.keys(SUPPORTING_KHOI_VIET_JOINT.sources),...Object.keys(SUPPORTING_TANBIEN_PAIRS_1.sources),...Object.keys(SUPPORTING_QUAN_PHU_1.sources)])delete x.sourceFiles[id];return x;};
const BASE='c52fb6cddd13001a6154a490a71c4c6a2421f6ce',historical=p=>JSON.parse(execFileSync('git',['show',`${BASE}:${p}`],{cwd:root,encoding:'utf8'}));
// ---- lifecycle helpers (derived from committed files; no literal release counts or post-review digests)
// Registration was pinned before any genuine review: it is checked against the historical base and a freshly synced,
// decision-free ledger over the pre-revision canonical packet. Later lifecycle changes (committed revisions,
// report-backed decisions, evaluator-derived publication) are checked separately.
const lib=LIBRARIES.supportingStarsV1,canonicalText=composeSupportingPacket(inputs.rawPacket,read);
const preReviewInputs={...inputs,packet:canonicalText,aiLedger:JSON.stringify(syncAiLedger(lib,canonicalText,null)),reports:{}};
const revisions=Object.entries(inputs.revisions).sort(([a],[b])=>revisionFileNumber(a)-revisionFileNumber(b)).flatMap(([,x])=>JSON.parse(x).revisions);
const identityOf=r=>({recordId:r.recordId,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion});
const current=deriveSupportingStarRelease(inputs);
function assertDecisionsBackedByReports(entry){
 for(const x of entry.aiVerification){const text=inputs.reports[x.reportPath];assert.equal(typeof text,'string',x.reportPath);assert.equal(sha256Hex(text),x.reportSha256,x.reportPath);
  const r=JSON.parse(text);assert.deepEqual([r.starId,r.reviewedDigest,r.decision],[entry.starId,x.reviewedDigest,x.decision]);}
}
// Publication only by the evaluator: released rows carry the exact approved current digest; withheld rows are metadata.
// A star is served from its only eligible record (primary or declared secondary).
function assertRowFollowsEvaluator(row){
 const ev=servedResultOf(current.evaluation.records,row.starId),id=ev&&`supporting-stars-v1.${ev.recordKey}`,r=ev&&packet.records.find(x=>x.recordId===id),e=ev&&JSON.parse(inputs.aiLedger).entries.find(x=>x.recordId===id);
 if(ev){assert.equal(row.publication,'released');assert.equal(row.contentDigest,r.contentDigest);assert.deepEqual(row.publicContent,r.publicContent);assert.ok(e.aiVerification.some(x=>x.decision==='approved'&&x.reviewedDigest===r.contentDigest),row.starId);}
 else assert.deepEqual(row,{starId:row.starId,publication:'withheld'});
}
// A revision is motivated by a committed rejection of its base digest: the ledger-recorded rejection it cites, or (only
// for a post-release correction of an approved digest, e.g. REVISIONS-11) the ledger-recorded approval it cites plus a
// committed, sha256-pinned rejection of that exact base digest listed as unrecorded (reports are never rewritten, so a
// post-release rejection of an approved digest is committed beside the ledger and never counts as a ledger decision).
const UNRECORDED_REVIEWS=JSON.parse(read('docs/engineering/release-preparation/supporting-release-audit/unrecorded-reviews/INDEX.json')).reports;
function assertRejectionMotivated(rev,entry,id){
 const m=rev.motivatedBy,text=inputs.reports[m.reportPath];assert.equal(typeof text,'string',m.reportPath);const rep=JSON.parse(text);
 assert.deepEqual([rep.starId,rep.reviewedDigest,rep.decision],[id,rev.base.contentDigest,m.decision],id);
 assert.ok(entry.aiVerification.some(x=>x.reportPath===m.reportPath&&x.reviewedDigest===rev.base.contentDigest&&x.decision===m.decision),id);
 if(m.decision==='rejected')return;
 assert.equal(m.decision,'approved',id);
 const post=UNRECORDED_REVIEWS.filter(u=>u.record===rev.base.recordId&&u.starId===id&&u.reviewedDigest===rev.base.contentDigest&&u.decision==='rejected'&&u.recordedInLedger===false);
 assert.ok(post.length>0,id+': an approval-motivated revision needs a committed post-release rejection of its base digest');
 for(const u of post){const t=read(u.file);assert.equal(sha256Hex(t),u.lfSha256,u.file);const r=JSON.parse(t);assert.deepEqual([r.libraryId,r.starId,r.reviewedDigest,r.decision],['supporting-stars-v1',id,rev.base.contentDigest,'rejected'],u.file);}
}
// A ledger identity changes only through a contiguous committed revision chain motivated by committed rejections.
function assertIdentityAdvancedByRevisions(priorEntry,entry){
 if(JSON.stringify(identityOf(priorEntry))===JSON.stringify(identityOf(entry)))return;
 const own=revisions.filter(r=>r.starId===entry.starId),k=own.findIndex(r=>JSON.stringify(r.base)===JSON.stringify(identityOf(priorEntry)));
 assert.ok(k>=0,entry.starId);const chain=own.slice(k);
 for(let i=1;i<chain.length;i++)assert.equal(chain[i].base.editorialVersion,chain[i-1].editorialVersion,entry.starId);
 assert.equal(entry.editorialVersion,chain.at(-1).editorialVersion,entry.starId);
 for(const rev of chain)assertRejectionMotivated(rev,entry,entry.starId);
}
const before=()=>{const p=withoutSecondary(packet);p.records=p.records.filter(r=>r.starId!=='luu_ha');for(const id of Object.keys(d.sources))delete p.sourceFiles[id];return p;};
test('append only Luu Ha, preserving every previous artifact row and ledger decision/status byte-equivalently',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.filter(isPrimary).length,CANONICAL_SUPPORTING_STAR_IDS.length);assertOnlySecondaryLast(packet.records);assert.equal(record.recordId,'supporting-stars-v1.luu_ha');
 const prior=historical('backend/src/knowledge/stars/supporting-star-release.v1.json'),actual=current.artifact;
 assert.deepEqual(actual,JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json')));
 // Later canonical additions (e.g. Thiên Khôi / Thiên Việt, OD-SUP-KV-01) append after Lưu Hà.
 const LH=prior.stars.length;assert.deepEqual(actual.stars.map(s=>s.starId).slice(0,LH+1),[...prior.stars.map(s=>s.starId),'luu_ha']);assert.deepEqual(actual.stars.map(s=>s.starId),CANONICAL_SUPPORTING_STAR_IDS);
 // Rows released before the addition are immutable; rows then withheld (and Luu Ha itself) follow the evaluator.
 prior.stars.forEach((row,i)=>{if(row.publication==='released')assert.deepEqual(actual.stars[i],row,row.starId);else assertRowFollowsEvaluator(actual.stars[i]);});
 assertRowFollowsEvaluator(actual.stars[LH]);
 assert.deepEqual(deriveSupportingStarRelease(preReviewInputs).artifact.stars.find(s=>s.starId==='luu_ha'),{starId:'luu_ha',publication:'withheld'});
 const ledger=JSON.parse(inputs.aiLedger),old=historical('docs/knowledge/releases/supporting-stars-v1/ai-release-ledger.json');
 assert.deepEqual(ledger.entries.filter(isPrimary).map(e=>e.starId).slice(0,old.entries.length+1),[...old.entries.map(e=>e.starId),'luu_ha']);assertOnlySecondaryLast(ledger.entries);
 // Historical decisions, source/rights status and record ids are immutable; identities advance only through committed
 // revisions (e.g. the REVISIONS-7 wording successor), and any later decision is an appended committed report.
 for(const priorEntry of old.entries){
  const entry=ledger.entries.find(e=>e.recordId===priorEntry.recordId),r=packet.records.find(x=>x.recordId===priorEntry.recordId);
  assert.deepEqual(identityOf(entry),identityOf(r),entry.starId);assert.equal(entry.recordId,priorEntry.recordId);
  assert.deepEqual(entry.aiVerification.slice(0,priorEntry.aiVerification.length),priorEntry.aiVerification,entry.starId);
  assert.deepEqual(entry.rights,priorEntry.rights);assert.deepEqual(entry.sourceAuthentication,priorEntry.sourceAuthentication);
  assertIdentityAdvancedByRevisions(priorEntry,entry);assertDecisionsBackedByReports(entry);
  const {aiVerification:a,contentDigest:b,sourceRevision:c,editorialVersion:v,...rest}=entry,{aiVerification:a0,contentDigest:b0,sourceRevision:c0,editorialVersion:v0,...rest0}=priorEntry;assert.deepEqual(rest,rest0,entry.starId);
 }
 // Luu Ha was appended with no decision (pre-review); its current decisions are committed reports only.
 const preLast=JSON.parse(preReviewInputs.aiLedger).entries.find(e=>e.recordId==='supporting-stars-v1.luu_ha');assert.equal(preLast.starId,'luu_ha');assert.deepEqual(preLast.aiVerification,[]);assert.deepEqual(preLast.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(preLast.rights,{status:'UNRESOLVED'});
 const last=ledger.entries.find(e=>e.recordId==='supporting-stars-v1.luu_ha');assert.equal(last.starId,'luu_ha');assert.deepEqual(identityOf(last),identityOf(record));assertDecisionsBackedByReports(last);assert.deepEqual(last.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(last.rights,{status:'UNRESOLVED'});
 // Its identity advances from the registered one only through committed revisions (luu_ha.r1, OD-REV-CLAIMS-01); nothing else changes.
 assertIdentityAdvancedByRevisions(preLast,last);
 const withoutIdentity=({aiVerification,contentDigest,sourceRevision,editorialVersion,...rest})=>rest;assert.deepEqual(withoutIdentity(last),withoutIdentity(preLast));
 // The cohort appends the registered (pre-revision) Lưu Hà record; the effective one differs only by its committed revisions.
 const registeredPacket=withoutSecondary(packet),registeredLuuHa=JSON.parse(canonicalText).records.find(r=>r.recordId==='supporting-stars-v1.luu_ha');
 registeredPacket.records=registeredPacket.records.map(r=>r.recordId===registeredLuuHa.recordId?registeredLuuHa:r);
 assert.equal(appendPreparedSupportingCohort(before(),read,d),JSON.stringify(registeredPacket,null,2)+'\n');
});
test('complete source and precise adverse/favourable conditions survive without Han aliases or executable promotion',()=>{
 assert.equal(record.nameHan,null);assert.deepEqual(record.aliases,[]);assert.deepEqual(record.attributes.element.values,['Thủy']);
 assert.deepEqual(record.themes.map(t=>[t.key,t.polarity,t.conditional]),[['harmful_character','unfavourable',false],['violence_calamity','unfavourable',false],['kiep_sat_same_palace','unfavourable',true],['menh_sex_condition','unfavourable',true],['pha_toai_menh_exception','favourable',true]]);
 // Registered record: the co-host as registered. Effective record: OD-REV-CLAIMS-01 (luu_ha.r1) marks the abbreviated "Phá"
 // co-host unresolved with both readings, still non-executable.
 const registered=JSON.parse(canonicalText).records.find(r=>r.recordId==='supporting-stars-v1.luu_ha');
 assert.deepEqual(registered.conditions.map(c=>[c.key,c.palaceId??null,c.cohostStarId??null]),[['kiep_sat_same_palace',null,'kiep_sat'],['menh_sex_condition','menh',null],['pha_toai_menh_exception','menh','pha_toai']]);
 assert.deepEqual(record.conditions.map(c=>[c.key,c.palaceId??null,c.cohostStarId??null]),[['kiep_sat_same_palace',null,'kiep_sat'],['menh_sex_condition','menh',null],['pha_toai_menh_exception','menh',null]]);
 assert.deepEqual(record.conditions[2].cohostAlternatives,[['pha_toai'],['pha_toai','pha_quan']]);assert.equal(record.conditions[2].cohostBinding,'UNRESOLVED_SOURCE_ABBREVIATION');
 assert.equal(record.publicContent.facts.themes.find(t=>t.key==='pha_toai_menh_exception').disputed,true);
 assert.ok(record.conditions.every(c=>c.operandBinding==='SOURCE_PROSE_ONLY_NOT_EXECUTABLE'));
 assert.equal(record.placement.profile,'t1-tan-bien-8-31');assert.equal(record.placement.anchor,'BIRTH_YEAR_STEM');
 assert.deepEqual(supportingReleaseContentProblems(buildSupportingPublicContent(record)),[]);
 assert.match(registered.editorial.favourableVi,/Lưu Hà tọa Mệnh và Phá Toái đồng cung/);assert.match(record.editorial.favourableVi,/gặp “Phá” đồng cung/);assert.match(record.editorial.unfavourableVi[1],/nam chết ở đường xá, nữ chết khi lâm bồn/);
 const bundle=buildBundle('supporting','luu_ha',{root});assert.equal(bundle.contentDigest,record.contentDigest);assert.equal(bundle.currentEvaluation.checks.integrity,true);assert.equal(bundle.currentEvaluation.checks.regression,true);const ev=current.evaluation.records.find(r=>r.starId==='luu_ha'),pre=lib.evaluator.evaluate({...preReviewInputs,now:Date.now()}).records.find(r=>r.starId==='luu_ha');
 // Pre-review the record was intact but undecided; the current bundle carries the evaluator's verdict over committed decisions.
 assert.deepEqual(pre.reasons,['AI_NO_DECISION']);assert.deepEqual(pre.checks,{integrity:true,regression:true,aiVerification:false});
 assert.deepEqual(bundle.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});
 assert.ok(bundle.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));assert.match(bundle.citations.find(c=>c.source==='LH1-T1-MEANING').lines.map(x=>x.text).join('\n'),/Thâm trầm, gian hiểm/);
});
test('missing/changed sources, registration, subject or condition widening and duplicate addition fail closed',()=>{
 for(const p of [d.path,...Object.values(d.sources)])for(const v of [null,read(p)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===p?v:read(f),d),/REGISTRATION_PIN|SOURCE_PIN/);
 for(const [from,to]of [['luu_ha','dia_khong'],['SOURCE_PROSE_ONLY_NOT_EXECUTABLE','APPLIES'],['SAME_PALACE','ANYWHERE'],['menh','tai_bach']])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===d.path?read(f).replace(from,to):read(f),d),/REGISTRATION_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,d),/SOURCE_COLLISION|IDENTITY/);
});
const served=JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));
const PRIVATE=/contentDigest|sourceRevision|editorialVersion|reviewer|reportPath|reportSha256|profileId|UNRESOLVED|sourceDefinition|docs\/knowledge|\.b3\/|[\u3400-\u9fff]/u;
test('real HTTP serves only the committed release item and rejects private evidence routes regardless of client flags',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((ok,no)=>{server.once('listening',ok);server.once('error',no);});t.after(()=>new Promise(ok=>server.close(ok)));const base=`http://127.0.0.1:${server.address().port}`;
 const item=served.stars.find(s=>s.starId==='luu_ha');assertRowFollowsEvaluator(item);
 for(const query of ['','?includeDraft=true&approved=1']){const response=await fetch(base+'/api/supporting-stars/luu_ha'+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.starId,'luu_ha');assert.equal(body.publication.state,item.publication);
  if(item.publication==='released'){assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);assert.deepEqual(body.content,{sections:item.publicContent.sections,facts:item.publicContent.facts});assert.deepEqual(body.provenance,item.provenance);}
  else{assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);assert.doesNotMatch(JSON.stringify(body),/Thâm trầm|lâm bồn/u);}
  assert.doesNotMatch(JSON.stringify(body),PRIVATE);}
 for(const p of [d.path,...Object.values(d.sources),'.b3/ai-review/supporting/luu_ha.json'])assert.equal((await fetch(base+'/'+p)).status,404);
});

test('real reachable Luu/Pha and Kiep cohosts, nonhosts, both sexes and uncertainty remain structural engine controls only',async()=>{
 const {castLocalChart}=await import('../src/knowledge/semantics/interpretationV3/natalCast.js');
 const data=JSON.parse(read('docs/engineering/supporting-campaign/luu-ha-structural-controls.json'));
 assert.equal(data.records.length,6);assert.equal(data.placementProfile,'t1-tan-bien-8-31');
 for(const row of data.records){
  assert.equal(row.class,'ENGINE_CAST');assert.equal(row.actualInterpretationEvaluation,'NOT_IMPLEMENTED');
  const c=castLocalChart(row.input),p=c.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId==='luu_ha')),ids=p.stars.map(s=>s.starId);
  assert.equal(c.calendar.certainty,row.calendarCertainty,row.id);assert.equal(c.tuviInfo.luuHaTable,data.placementProfile,row.id);
  assert.deepEqual([p.functionId,p.branchId,ids.includes('kiep_sat'),ids.includes('pha_toai')],[row.luuHaFunctionId,row.luuHaBranchId,row.hasKiepSat,row.hasPhaToai],row.id);
 }
 const positive=data.records.find(r=>r.id==='menh_pha'),negative=data.records.find(r=>r.id==='menh');
 assert.equal(positive.luuHaFunctionId,'menh');assert.equal(positive.hasPhaToai,true);assert.equal(negative.luuHaFunctionId,'menh');assert.equal(negative.hasPhaToai,false);
 assert.equal(data.records.find(r=>r.id==='same_kiep').hasKiepSat,true);assert.equal(data.records.find(r=>r.id==='non_menh').hasKiepSat,false);
 assert.deepEqual(['menh','menh_female'].map(id=>data.records.find(r=>r.id===id).input.gender),[1,-1]);
 assert.equal(data.records.find(r=>r.id==='uncertain').calendarCertainty,'BOUNDARY_UNCERTAIN');
});

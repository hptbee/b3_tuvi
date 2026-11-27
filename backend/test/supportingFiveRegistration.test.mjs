import {withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
// Canonical registration is distinct from source authentication and publication.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_FIVE_CORE,SUPPORTING_TANBIEN_PAIRS_1} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {prepareSupportingFive} from '../../scripts/release/prepare-supporting-five.mjs';
import {createApp} from '../src/app.js';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {contentDigestOf} from '../src/knowledge/stars/supportingStarContent.js';
import {aiReportPath,reportSha256Of} from '../src/knowledge/stars/aiReleasePolicy.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
// OD-SUP-TQ-01: one declared secondary record (Tướng Quân, Toàn Thư) is appended last; every other record is a star's primary record.
const SECONDARY_ID='supporting-stars-v1.tuong_quan.toan_thu';
const isPrimary=r=>r.recordId===`supporting-stars-v1.${r.starId}`;
const primaryOf=p=>p.records.filter(isPrimary);
function assertOnlySecondaryLast(p){const others=p.records.filter(r=>!isPrimary(r));assert.deepEqual(others.map(r=>[r.recordId,r.starId]),[[SECONDARY_ID,'tuong_quan']]);assert.equal(p.records.at(-1).recordId,SECONDARY_ID);}
// packet = the EFFECTIVE packet (committed per-record revisions applied); base = the composed packet before any revision.
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),base=JSON.parse(composeSupportingPacket(inputs.rawPacket,read)),ids=['thien_hinh','thien_dieu','thien_hy'];
const proposal=JSON.parse(read(SUPPORTING_FIVE_CORE.path));
const before=()=>{const p=structuredClone(base);p.records=p.records.slice(0,23);for(const id of Object.keys(SUPPORTING_FIVE_CORE.sources))delete p.sourceFiles[id];return p;};
const NO_DECISION={reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}};
const CLAIM_KEYS=['nameVi','nameHan','aliases','classification','attributes','themes','conditions','limitationsVi','excludedScopes','gaps','sourceCorrections'];
const revisionChain=id=>Object.values(inputs.revisions).flatMap(t=>JSON.parse(t).revisions).filter(r=>r.starId===id);
// An effective record differs from its base only through its committed, report-motivated revision chain (wording only).
// Keyed by record (the star's primary record by default); revisions target primary records only.
function assertOnlyCommittedRevisions(id,b=base.records.find(r=>r.starId===id&&isPrimary(r))){
 const e=packet.records.find(r=>r.recordId===b.recordId),chain=isPrimary(b)?revisionChain(id):[];
 if(!chain.length)return assert.deepEqual(e,b,id);
 let current={recordId:b.recordId,contentDigest:b.contentDigest,sourceRevision:b.sourceRevision,editorialVersion:b.editorialVersion};
 for(const rev of chain){
  assert.equal(rev.base.recordId,current.recordId,id);assert.equal(rev.base.sourceRevision,current.sourceRevision,id);assert.equal(rev.base.editorialVersion,current.editorialVersion,id);
  assert.equal(rev.motivatedBy.reviewedDigest,rev.base.contentDigest,id);assert.equal(typeof inputs.reports[rev.motivatedBy.reportPath],'string',id);
  current={recordId:b.recordId,contentDigest:null,sourceRevision:sha256Hex(`${rev.base.sourceRevision}\n${sha256Hex(canonicalJson(rev))}`),editorialVersion:rev.editorialVersion};
 }
 assert.equal(chain[0].base.contentDigest,b.contentDigest,id);assert.equal(e.sourceRevision,current.sourceRevision,id);assert.equal(e.editorialVersion,current.editorialVersion,id);
 const patched=new Set(chain.flatMap(r=>Object.keys(r.patch)));
 const fixed=({editorial,editorialVersion,sourceRevision,publicContent,contentDigest,themes,...rest})=>({...rest,themes:patched.has('themeLabelsVi')?themes.map(({labelVi,...t})=>t):themes,editorial:Object.fromEntries(Object.entries(editorial).filter(([k])=>!patched.has(k)))});
 // OD-REV-CLAIMS-01: a committed claimsPatch may only add disclosure (dispute, disputed theme, unresolved co-host); everything else stays equal.
 const claimsFree=x=>withoutClaimsDisclosure(x,Object.values(inputs.revisions));
 assert.deepEqual(claimsFree(fixed(e)),claimsFree(fixed(b)),id);assert.equal(e.contentDigest,contentDigestOf(e.publicContent),id);
}
// The review bundle as it was built for the base record before any decision: binds historical intake digests exactly.
function historicalBundle(id){
 const b=buildBundle('supporting',id,{root}),r=base.records.find(r=>r.starId===id);
 // Historical placeholder from fd8d01185655b5b625f668c9ef069cb75a513089:scripts/release/prepare-ai-review.mjs; it grants no review or authorization.
 assert.equal(b.reportTemplate.profileId, '<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: gemini-4-carbon-high or gemini-4-hydrogen-high)>');
 return {...b,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,currentEvaluation:NO_DECISION,publicContent:r.publicContent,claims:Object.fromEntries(CLAIM_KEYS.filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]])),disputes:r.disputedReadings??[],reportPath:aiReportPath('supporting-stars-v1',id,r.contentDigest),reportTemplate:{...b.reportTemplate,reviewedDigest:r.contentDigest,profileId:'<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: claude-opus-5-5 or claude-sonnet-5-5)>'}};
}
test('three bounded original cores preserve all23 preceding records byte-equivalently and exclude limited Dao/Hong',()=>{
 assert.equal(inputs.revisionProblem,null);assert.deepEqual(primaryOf(packet).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(packet);assert.deepEqual(primaryOf(base).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(base);
 assert.equal(sha256Hex(canonicalJson(base.records.slice(0,23))),'29b6cf6d4ab2c966b9b9f857f1bf60898109b859ff6db4714ec970f8f702d403');
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,SUPPORTING_FIVE_CORE)).records,base.records.slice(0,26));
 for(const r of base.records)assertOnlyCommittedRevisions(r.starId,r);
 assert.deepEqual(packet.records.map(r=>r.recordId),base.records.map(r=>r.recordId));
 assert.deepEqual(proposal.records.map(r=>r.starId),ids);
 // The limited Hồng Loan reading stays outside this cohort; Hồng Loan is registered only later, by the Tân Biên pairs cohort.
 for(const id of ['hong_loan']){assert.ok(!base.records.slice(0,26).some(r=>r.starId===id));assert.ok(SUPPORTING_TANBIEN_PAIRS_1.ids.includes(id));}
 const originals=prepareSupportingFive().prepared;
 for(const id of ids){const r=base.records.find(r=>r.starId===id),p=originals.find(p=>p.record.starId===id).record;
  for(const key of ['identity','nameHan','aliases','attributes','themes','conditions','disputedReadings','excludedScopes','meaningEvidence'])assert.deepEqual(r[key],p[key],id+':'+key);
  assert.equal(r.recordId,'supporting-stars-v1.'+id);assert.equal(r.editorialVersion,'supporting-five-canonical.1');
  const e=packet.records.find(r=>r.starId===id);for(const key of ['identity','nameHan','aliases','attributes','conditions','disputedReadings','excludedScopes','meaningEvidence'])assert.deepEqual(e[key],p[key],id+':effective:'+key);
  assert.deepEqual(e.themes.map(({labelVi,...t})=>t),p.themes.map(({labelVi,...t})=>t),id+':effective:themes');
 }
});
test('old source-faithful adverse clauses survive the explicitly versioned disclaimer-only revision',()=>{
 const hb=base.records.find(r=>r.starId==='thien_hinh').editorial,db=base.records.find(r=>r.starId==='thien_dieu').editorial;
 assert.match(hb.unfavourableVi,/nếu không làm tăng hoặc đạo thì chủ cô hình, không yểu thì bần; cha mẹ anh em khó toàn/);
 assert.match(db.unfavourableVi,/âm độc.*phá gia bại sản.*thêm Hồng Loan càng dâm.*thêm Hình và Nhận nói yểu/);
 assert.match(db.favourableVi,/Tuất, Mão, Dậu và Song Ngư chưa giải/);assert.match(db.disputesVi,/六合重逢.*雙魚/);
 // Later committed wording revisions keep every adverse clause and scope limit (no softening).
 const h=packet.records.find(r=>r.starId==='thien_hinh').editorial,d=packet.records.find(r=>r.starId==='thien_dieu').editorial;
 assert.match(h.unfavourableVi,/nếu không làm tăng hoặc đạo/);assert.match(h.unfavourableVi,/cô độc/);assert.match(h.unfavourableVi,/hình khắc/);assert.match(h.unfavourableVi,/không yểu thì bần/);assert.match(h.unfavourableVi,/cha mẹ, anh em không được toàn vẹn/);
 assert.match(d.unfavourableVi,/âm độc.*phá gia bại sản.*thêm Hồng Loan càng dâm.*thêm Hình và Nhận.*yểu/s);
 // The base keeps the Han source phrases; the effective (served) wording is Han-free by design (release-boundary gate)
 // and carries the same phrases in Vietnamese, including the adverse "thiếu niên yểu chiết" clause.
 assert.match(db.disputesVi,/thiếu niên yểu chiết/);
 assert.match(d.favourableVi,/Tuất, Mão, Dậu/);assert.match(d.favourableVi,/song ngư/);assert.match(d.favourableVi,/không phải nghĩa chung rằng tửu sắc luôn vô hại/);assert.match(d.disputesVi,/lục hợp trùng phùng.*song ngư/s);assert.match(d.disputesVi,/thiếu niên yểu chiết/);
 for(const k of ['favourableVi','unfavourableVi','disputesVi'])assert.doesNotMatch(d[k],/[㐀-鿿]/u);
 for(const p of [base,packet]){const hy=p.records.find(r=>r.starId==='thien_hy');assert.ok(!hy.themes.some(t=>t.polarity==='unfavourable'));}
 assert.equal(proposal.sources['T1-OBS'].evidenceKind,'OBSERVATION_ONLY');
 for(const r of proposal.records)for(const claim of [...r.themes,...r.conditions])assert.ok(claim.evidence.every(e=>e.source!=='T1-OBS'));
});
test('missing, changed, swapped cohort or source bytes fail closed; duplicate identities cannot append twice',()=>{
 for(const bad of [null,read(SUPPORTING_FIVE_CORE.path)+' ',read(SUPPORTING_FIVE_CORE.path).replace('thien_hinh','dao_hoa')]){
  const seen=[];assert.throws(()=>appendPreparedSupportingCohort(before(),p=>{seen.push(p);return p===SUPPORTING_FIVE_CORE.path?bad:read(p);},SUPPORTING_FIVE_CORE),/REGISTRATION_PIN/);assert.deepEqual(seen,[SUPPORTING_FIVE_CORE.path]);
 }
 for(const sourcePath of new Set(Object.values(SUPPORTING_FIVE_CORE.sources)))for(const bad of [null,read(sourcePath)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===sourcePath?bad:read(p),SUPPORTING_FIVE_CORE),/SOURCE_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,SUPPORTING_FIVE_CORE),/SOURCE_COLLISION|IDENTITY/);
});
test('canonical evaluator and current-digest bundles verify integrity but grant no registered review',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-five-canonical/intake.json'));
 const derived=deriveSupportingStarRelease(inputs),ledger=JSON.parse(inputs.aiLedger);
 for(const id of ids){const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id),br=base.records.find(r=>r.starId===id),row=intake.records.find(r=>r.starId===id);
  assert.equal(b.contentDigest,r.contentDigest);assert.ok(b.citations.length);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  const result=derived.evaluation.records.find(x=>x.starId===id);assert.deepEqual(b.currentEvaluation,{reasons:result.reasons,checks:result.checks});
  // The historical intake still binds exactly the pre-review base record and its pre-decision bundle.
  assert.equal(row.contentDigest,br.contentDigest);assert.equal(row.sourceRevision,br.sourceRevision);assert.equal(row.editorialVersion,br.editorialVersion);
  assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(historicalBundle(id))));assert.deepEqual(row.currentEvaluation,NO_DECISION);
  // Every recorded decision is backed by a committed report with the same digest, decision and reviewer.
  const entry=ledger.entries.find(r=>r.starId===id);assert.equal(entry.contentDigest,r.contentDigest);
  for(const d of entry.aiVerification){const text=inputs.reports[d.reportPath];assert.equal(typeof text,'string',d.reportPath);assert.equal(reportSha256Of(text),d.reportSha256);const report=JSON.parse(text);
   assert.equal(report.starId,id);assert.equal(report.reviewedDigest,d.reviewedDigest);assert.equal(report.decision,d.decision);assert.equal(report.profileId,d.profileId);assert.equal(report.model,d.model);}
  assert.deepEqual(entry.rights,{status:'UNRESOLVED'});assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});
  if(result.eligible)assert.ok(entry.aiVerification.some(d=>d.decision==='approved'&&d.reviewedDigest===r.contentDigest),id);
 }
 const artifact=derived.artifact;assert.deepEqual(artifact.stars.map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);
 // A star is served from its only eligible record (primary or declared secondary).
 for(const s of artifact.stars){const result=servedResultOf(derived.evaluation.records,s.starId),r=result&&packet.records.find(x=>x.recordId===`supporting-stars-v1.${result.recordKey}`);
  assert.equal(s.publication,result?'released':'withheld',s.starId);
  if(result){assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);}else assert.equal(Object.hasOwn(s,'publicContent'),false,s.starId);}
});
test('real canonical HTTP only serves withheld metadata despite query toggles; private paths and aliases stay unavailable',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const host=`http://127.0.0.1:${server.address().port}`;
 const stars=JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json')).stars;
 for(const id of ids){const star=stars.find(s=>s.starId===id),bodies=[];
  for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(host+'/api/supporting-stars/'+id+query),body=await response.json();bodies.push(body);assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
   assert.doesNotMatch(JSON.stringify(body),/reviewer|reviewedDigest|reportPath|sourceRevision|contentDigest|editorialVersion|lfSha256|sourceFiles|UNRESOLVED|rights|Q-HINH|Q-YAO|T1-OBS/);
   if(star.publication==='released'){assert.equal(body.publication.state,'released');assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);assert.deepEqual(body.content,star.publicContent);assert.deepEqual(body.provenance,star.provenance);}
   else{assert.equal(body.publication.state,'withheld');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);assert.doesNotMatch(JSON.stringify(body),/âm độc|không yểu thì bần/);}}
  assert.deepEqual(bodies[1],bodies[0],'query toggles change nothing');}
 for(const target of ['/api/supporting-stars/thien_rieu','/'+SUPPORTING_FIVE_CORE.path,'/.b3/ai-review/supporting/thien_hinh.json'])assert.equal((await fetch(host+target)).status,404);
});

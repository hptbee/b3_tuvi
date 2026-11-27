import {withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_LOC_RING_2,SUPPORTING_LOC_RING_3,SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {contentDigestOf} from '../src/knowledge/stars/supportingStarContent.js';
import {aiReportPath,reportSha256Of} from '../src/knowledge/stars/aiReleasePolicy.js';
// OD-SUP-TQ-01: one declared secondary record (Tướng Quân, Toàn Thư) is appended last; every other record is a star's primary record.
const SECONDARY_ID='supporting-stars-v1.tuong_quan.toan_thu';
const isPrimary=r=>r.recordId===`supporting-stars-v1.${r.starId}`;
const primaryOf=p=>p.records.filter(isPrimary);
function assertOnlySecondaryLast(p){const others=p.records.filter(r=>!isPrimary(r));assert.deepEqual(others.map(r=>[r.recordId,r.starId]),[[SECONDARY_ID,'tuong_quan']]);assert.equal(p.records.at(-1).recordId,SECONDARY_ID);}
// packet = the EFFECTIVE packet (committed per-record revisions applied); base = the composed packet before any revision.
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),base=JSON.parse(composeSupportingPacket(inputs.rawPacket,read)),ids=['phi_liem','hi_than','phuc_binh','benh_phu'];
const before=()=>{const p=structuredClone(base);p.records=p.records.slice(0,30);for(const d of [SUPPORTING_LOC_RING_2,SUPPORTING_LOC_RING_3])for(const id of Object.keys(d.sources))delete p.sourceFiles[id];return p;};
const NO_DECISION={reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}};
const CLAIM_KEYS=['nameVi','nameHan','aliases','classification','attributes','themes','conditions','limitationsVi','excludedScopes','gaps','sourceCorrections'];
const revisionChain=id=>Object.values(inputs.revisions).flatMap(t=>JSON.parse(t).revisions).filter(r=>r.starId===id);
// An effective record differs from its base only through its committed, report-motivated revision chain (wording only).
// Keyed by record (the star's primary record by default); revisions target primary records only.
function assertOnlyCommittedRevisions(id,b=base.records.find(r=>r.starId===id&&isPrimary(r))){
 const e=packet.records.find(r=>r.recordId===b.recordId),chain=isPrimary(b)?revisionChain(id):[];
 if(!chain.length)return assert.deepEqual(e,b,id);
 let current={recordId:b.recordId,sourceRevision:b.sourceRevision,editorialVersion:b.editorialVersion};
 for(const rev of chain){
  assert.equal(rev.base.recordId,current.recordId,id);assert.equal(rev.base.sourceRevision,current.sourceRevision,id);assert.equal(rev.base.editorialVersion,current.editorialVersion,id);
  assert.equal(rev.motivatedBy.reviewedDigest,rev.base.contentDigest,id);assert.equal(typeof inputs.reports[rev.motivatedBy.reportPath],'string',id);
  current={recordId:b.recordId,sourceRevision:sha256Hex(`${rev.base.sourceRevision}\n${sha256Hex(canonicalJson(rev))}`),editorialVersion:rev.editorialVersion};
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
test('four exact individual clauses append after unchanged30 records with no source or permission transfer',()=>{
 assert.equal(inputs.revisionProblem,null);assert.deepEqual(primaryOf(packet).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(packet);assert.deepEqual(primaryOf(base).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(base);
 assert.equal(sha256Hex(canonicalJson(base.records.slice(0,30))),'9f7164468d4b83a641ccd5e38e3efa2e7bf669c2f8409e7bd0ee2d14c8e54003');
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(JSON.parse(appendPreparedSupportingCohort(before(),read,SUPPORTING_LOC_RING_2)),read,SUPPORTING_LOC_RING_3)).records,base.records.slice(0,34));
 for(const r of base.records)assertOnlyCommittedRevisions(r.starId,r);
 assert.deepEqual(packet.records.map(r=>r.recordId),base.records.map(r=>r.recordId));
 assert.equal(JSON.parse(read(SUPPORTING_LOC_RING_2.path)).records.find(r=>r.starId==='tuong_quan').status.meaning,'SOURCE_LIMITED');
 for(const p of [base,packet]){
  assert.deepEqual(p.records.slice(30,34).map(r=>[r.starId,r.sourceDefinition.clause]),[['phi_liem','飛廉屬火主孤'],['hi_than','喜神屬火主喜氣'],['phuc_binh','伏兵屬火主口舌'],['benh_phu','病符主病']]);
  // Loc ring 3 registered only Bệnh Phù; Quan Phủ is appended later by its own cohort (OD-SUP-QPHU-01), never by this ring.
  assert.ok(!p.records.slice(0,34).some(r=>r.starId==='quan_phu_1ee7'));
  assert.equal(p.records.find(r=>r.starId==='tuong_quan').sourceEvidence.section,'3.67');
  assert.deepEqual(p.records.find(r=>r.starId==='benh_phu').attributes,{});
  assert.deepEqual(p.records.slice(30,34).map(r=>r.themes[0].polarity),['unfavourable','favourable','unfavourable','unfavourable']);
 }
 for(const d of [SUPPORTING_LOC_RING_2,SUPPORTING_LOC_RING_3]){assert.ok(SUPPORTING_ADDITION_FILES.includes(d.path));for(const p of Object.values(d.sources))assert.ok(SUPPORTING_ADDITION_FILES.includes(p));}
 assert.throws(()=>appendPreparedSupportingCohort(before(),read,{...SUPPORTING_LOC_RING_2,registeredIds:['tuong_quan']}),/SOURCE_READINESS/);
 for(const registeredIds of [[],['phi_liem','phi_liem'],['not_catalogued']])assert.throws(()=>appendPreparedSupportingCohort(before(),read,{...SUPPORTING_LOC_RING_2,registeredIds}),/SELECTION/);

});
test('altered, missing and duplicate cohort/source inputs fail closed before any dynamic discovery',()=>{
 for(const bad of [null,read(SUPPORTING_LOC_RING_2.path)+' ',read(SUPPORTING_LOC_RING_2.path).replace('phi_liem','tuong_quan')]){
  const seen=[];assert.throws(()=>appendPreparedSupportingCohort(before(),p=>{seen.push(p);return p===SUPPORTING_LOC_RING_2.path?bad:read(p);},SUPPORTING_LOC_RING_2),/REGISTRATION_PIN/);assert.deepEqual(seen,[SUPPORTING_LOC_RING_2.path]);
 }
 for(const source of new Set(Object.values(SUPPORTING_LOC_RING_2.sources)))assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===source?read(p)+'changed':read(p),SUPPORTING_LOC_RING_2),/SOURCE_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,SUPPORTING_LOC_RING_2),/SOURCE_COLLISION|IDENTITY/);
});
test('independent natal sequence covers ten stem anchors and both sex/direction branches, not birth-hour placement',()=>{
 // Literal Tân Biên retained stem table (Tý1) and source order: Phi6 Hỉ7 Phục10 Bệnh8.
 // No production constants or observed chart positions are used as expected values.
 const anchors=[3,4,6,7,6,7,9,10,12,1],rows=[['Phi Liêm',6],['Hỉ Thần',7],['Phục Binh',10],['Bệnh Phù',8]];
 const wrap=n=>((n-1)%12+12)%12+1;
 for(let stem=0;stem<10;stem++)for(const sex of [1,-1])for(const [month,hour]of [[1,1],[12,12]]){
  const direction=(stem%2===0?1:-1)*sex,chart=calculateTuVi(stem,stem%2+1,15,month,hour,sex,false);
  for(const [name,ordinal]of rows)assert.deepEqual(findStarOnChart(chart.boxes,name).map(s=>s.index),[wrap(anchors[stem]+direction*ordinal)],`${name}:${stem}:${sex}:${month}:${hour}`);
 }
});
test('current-digest intake and release evaluator verify technical integrity but never invent a registered review',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-loc-ring-3/intake.json'));
 const derived=deriveSupportingStarRelease(inputs),ledger=JSON.parse(inputs.aiLedger);
 for(const id of ids){const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id),br=base.records.find(r=>r.starId===id),row=intake.records.find(r=>r.starId===id);
  // The historical intake still binds exactly the pre-review base record and its pre-decision bundle.
  assert.equal(row.contentDigest,br.contentDigest);assert.equal(row.sourceRevision,br.sourceRevision);assert.equal(row.editorialVersion,br.editorialVersion);assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(historicalBundle(id))));
  const result=derived.evaluation.records.find(x=>x.starId===id);assert.equal(b.contentDigest,r.contentDigest);
  assert.deepEqual(b.currentEvaluation,{reasons:result.reasons,checks:result.checks});assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  // Every recorded decision is backed by a committed report with the same digest, decision and reviewer.
  const entry=ledger.entries.find(r=>r.starId===id);assert.equal(entry.contentDigest,r.contentDigest);
  for(const d of entry.aiVerification){const text=inputs.reports[d.reportPath];assert.equal(typeof text,'string',d.reportPath);assert.equal(reportSha256Of(text),d.reportSha256);const report=JSON.parse(text);
   assert.equal(report.starId,id);assert.equal(report.reviewedDigest,d.reviewedDigest);assert.equal(report.decision,d.decision);assert.equal(report.profileId,d.profileId);assert.equal(report.model,d.model);}
  assert.deepEqual(entry.rights,{status:'UNRESOLVED'});assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});
  if(result.eligible)assert.ok(entry.aiVerification.some(d=>d.decision==='approved'&&d.reviewedDigest===r.contentDigest),id);
 }
 // A star is served from its only eligible record (primary or declared secondary).
 for(const s of derived.artifact.stars){const result=servedResultOf(derived.evaluation.records,s.starId),r=result&&packet.records.find(x=>x.recordId===`supporting-stars-v1.${result.recordKey}`);
  assert.equal(s.publication,result?'released':'withheld',s.starId);
  if(result){assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);}else assert.equal(Object.hasOwn(s,'publicContent'),false,s.starId);}
});
test('real HTTP never leaks current private meanings, source paths or reviewer provenance via flags',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const host=`http://127.0.0.1:${server.address().port}`;
 const stars=JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json')).stars;
 for(const id of ids){const star=stars.find(s=>s.starId===id),bodies=[];
  for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(host+'/api/supporting-stars/'+id+query),body=await response.json();bodies.push(body);assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
   assert.doesNotMatch(JSON.stringify(body),/Q-phi|reviewer|reviewedDigest|reportPath|sourceRevision|contentDigest|editorialVersion|lfSha256|sourceFiles|UNRESOLVED|rights/);
   if(star.publication==='released'){assert.equal(body.publication.state,'released');assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);assert.deepEqual(body.content,star.publicContent);assert.deepEqual(body.provenance,star.provenance);}
   else{assert.equal(body.publication.state,'withheld');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);assert.doesNotMatch(JSON.stringify(body),/主孤|chủ khẩu thiệt/);}}
  assert.deepEqual(bodies[1],bodies[0],'query toggles change nothing');}
 for(const target of ['/api/supporting-stars/khong_co_sao','/'+SUPPORTING_LOC_RING_2.path,'/.b3/ai-review/supporting/benh_phu.json'])assert.equal((await fetch(host+target)).status,404);
});

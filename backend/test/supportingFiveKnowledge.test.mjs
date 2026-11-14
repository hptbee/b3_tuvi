// Private source/data proposals only. No canonical approval or publication fixture.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {ROOT,DIR,IDS,prepareSupportingFive} from '../../scripts/release/prepare-supporting-five.mjs';
import {supportingPublicContentProblems,contentDigestOf,SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import {defaultSupportingStarRelease} from '../src/knowledge/stars/supportingStarRelease.js';
import {SUPPORTING_TANBIEN_PAIRS_1} from '../src/knowledge/stars/supportingRegistrations.js';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
const p=prepareSupportingFive(),candidate=DIR+'/candidates.authored.json';
function copied(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'supporting-five-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));for(const f of new Set([candidate,'backend/test/fixtures/supportingFiveSourcePins.json',...Object.values(p.proposal.sources).map(s=>s.path)])){const to=path.join(root,f);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(ROOT,f),to);}return root;}
function change(root,mutate){const file=path.join(root,candidate),data=JSON.parse(fs.readFileSync(file));mutate(data);fs.writeFileSync(file,JSON.stringify(data));}
test('exactly five deterministic proposals reuse canonical content derivation; metadata grants no authority',()=>{
 assert.deepEqual(prepareSupportingFive(),p);assert.deepEqual(p.handoff,JSON.parse(fs.readFileSync(path.join(ROOT,DIR,'handoff.generated.json'))));assert.deepEqual(p.handoff.cohort,IDS);
 for(const {record,publicContent,handoff} of p.prepared){assert.deepEqual(supportingPublicContentProblems(publicContent),[]);assert.equal(contentDigestOf(publicContent),handoff.contentDigest);assert.equal(record.editorial.sourceTextVisibleToAuthor,true);assert.equal(handoff.registered,false);assert.equal(handoff.publicationIdentity,null);assert.equal(handoff.state,'AUTHORED');assert.equal(handoff.publication,'WITHHELD');assert.equal(handoff.editorialReview,'NOT_PERFORMED');assert.equal(handoff.releasePermission,'NONE');}
});
test('wrong identity, alias, source path/hash/span and forged source-class promotion are rejected',t=>{
 const cases=[d=>d.records[1].starId='thien_y',d=>d.records[0].nameHan='天喜',d=>d.records[1].aliases[0].name='Thiên Y',d=>d.sources['Q-YAO'].lfSha256='0'.repeat(64),d=>d.sources['Q-HINH'].path='../../etc/passwd',d=>d.sources['Q-HINH'].startLine=2,d=>d.sources['T1-OBS'].evidenceKind='ORIGINAL_RETAINED_TEXT',d=>d.sources['T1-OBS'].sourceClass='AUTHENTICATED_ORIGINAL'];
 for(const mutate of cases){const root=copied(t);change(root,mutate);assert.throws(()=>prepareSupportingFive(root),undefined,mutate.toString());}
 const root=copied(t),file=path.join(root,p.proposal.sources['Q-HINH'].path);fs.appendFileSync(file,'changed');assert.throws(()=>prepareSupportingFive(root));
});
test('missing/malformed or valid-but-unrelated claim citations cannot substitute for original meaning evidence',t=>{
 const cases=[d=>d.records[0].themes[0].evidence=[],d=>d.records[0].identity.evidence=[{}],d=>d.records[0].themes[0].evidence=[null],d=>d.records[0].conditions[0].evidence=['Q-HINH'],d=>d.records[0].themes[0].evidence=[d.records[1].themes[0].evidence[0]],d=>d.records[0].meaningEvidence=['YEAR-HONG-HY'],d=>d.records[2].meaningEvidence=['Q-HINH']];
 for(const mutate of cases){const root=copied(t);change(root,mutate);assert.throws(()=>prepareSupportingFive(root),undefined,mutate.toString());}
});
test('observation-derived Đào/Hồng remain source limited, shared and OR; Hỷ has no fabricated adverse theme',t=>{
 for(const id of ['dao_hoa','hong_loan']){const {record:r,handoff:h}=p.prepared.find(x=>x.record.starId===id);assert.equal(h.meaningCoverage,'SOURCE_LIMITED_OBSERVATIONS_ONLY');assert.equal(h.unresolvedOriginalComparisons,true);assert.ok(r.conditions.every(c=>c.kind==='SHARED_SOURCE_SCOPE'));assert.match(r.conditions.find(c=>c.key==='dao_or_hong').summaryEn,/Đào OR Hồng/);assert.match(r.editorial.unfavourableVi,/HOẶC/);}
 assert.equal(p.prepared.find(x=>x.record.starId==='dao_hoa').record.nameHan,null);
 const cases=[d=>d.records[2].nameHan='桃花',d=>d.records[2].gaps=[],d=>d.records[3].conditions[0].kind='SOURCE_PROSE_ONLY',d=>d.records[4].themes.push({...d.records[4].themes[0],key:'invented',polarity:'unfavourable'})];
 for(const mutate of cases){const root=copied(t);change(root,mutate);assert.throws(()=>prepareSupportingFive(root));}
});
test('editorial and source revisions invalidate handoffs without inheriting approval',t=>{
 const root=copied(t);change(root,d=>{d.records[4].editorial.limitationsVi.push('Bản nháp này chưa được đăng ký vào thư viện phát hành.');d.records[4].editorial.version='supporting-five-proposal/2';});const q=prepareSupportingFive(root);assert.notEqual(q.prepared[4].handoff.contentDigest,p.prepared[4].handoff.contentDigest);assert.notEqual(q.prepared[4].handoff.proposalDigest,p.prepared[4].handoff.proposalDigest);assert.equal(q.prepared[4].handoff.sourceRevision,p.prepared[4].handoff.sourceRevision);assert.equal(q.prepared[4].handoff.releasePermission,'NONE');
 const other=copied(t);change(other,d=>d.records[0].conditions[0].summaryEn+=' Source-specific limitation.');assert.notEqual(prepareSupportingFive(other).prepared[0].handoff.sourceRevision,p.prepared[0].handoff.sourceRevision);
});
test('unadopted conditions cannot become executable, reviewed, registered or public through proposal fields',t=>{
 for(const mutate of [d=>d.publicationIdentity='supporting-stars-v1.thien_hinh',d=>d.records[0].condition={op:'true'},d=>d.records[0].conditions[0].op='true',d=>d.records[0].status.publication='RELEASED',d=>d.records[0].status.editorialReview='APPROVED',d=>d.records[0].classification.value='sat_tinh',d=>d.records[0].attributes={element:{values:['Hỏa'],evidence:[d.records[0].identity.evidence[0]]}}]){const root=copied(t);change(root,mutate);assert.throws(()=>prepareSupportingFive(root));}
 // Publication comes only from the canonical release path (evaluator over committed decisions), never from proposal fields.
 const derived=deriveSupportingStarRelease(readSupportingInputs(ROOT)),stars=JSON.parse(fs.readFileSync(path.join(ROOT,'backend/src/knowledge/stars/supporting-star-release.v1.json'),'utf8')).stars;
 const servedOnlyFromRelease=id=>{const e=defaultSupportingStarRelease.entry(id),star=stars.find(s=>s.starId===id),result=derived.evaluation.records.find(r=>r.starId===id);
  assert.equal(star.publication,result.eligible?'released':'withheld',id);
  if(star.publication==='released'){assert.equal(e.publication.state,'released');assert.deepEqual(e.content,star.publicContent);assert.equal(contentDigestOf(e.content),star.contentDigest);assert.doesNotMatch(JSON.stringify(e),/proposalDigest|sourceRevision|releasePermission|reviewer|lfSha256|candidates\.authored/);}
  else{assert.equal(e.publication.state,'withheld');assert.equal(Object.hasOwn(e,'content'),false);}};
 assert.equal(SUPPORTING_STAR_IDS.length,12);// Hồng Loan's limited proposal was never registered; its canonical record comes only from the later Tân Biên pairs cohort.
 assert.deepEqual(IDS.filter(id=>!['thien_hinh','thien_dieu','thien_hy','dao_hoa'].includes(id)),['hong_loan']);assert.ok(SUPPORTING_TANBIEN_PAIRS_1.ids.includes('hong_loan'));
 for(const id of IDS)servedOnlyFromRelease(id);for(const id of SUPPORTING_STAR_IDS)servedOnlyFromRelease(id);assert.equal(p.handoff.newCanonicalVerified,0);assert.equal(p.handoff.newReleased,0);
 // A released Hình/Diêu/Hỷ serves the reviewed canonical digest, not the private proposal's own digest.
 for(const x of p.prepared.filter(x=>['thien_hinh','thien_dieu','thien_hy','hong_loan'].includes(x.record.starId))){const star=stars.find(s=>s.starId===x.record.starId);if(star.publication==='released')assert.notEqual(star.contentDigest,x.handoff.contentDigest);}
});


test('Qing adverse exception and favourable branch scopes survive Vietnamese editing',()=>{
 const h=p.prepared.find(x=>x.record.starId==='thien_hinh').record.editorial;assert.match(h.unfavourableVi,/nếu không làm tăng hoặc đạo/);assert.match(h.unfavourableVi,/không yểu thì bần/);
 const y=p.prepared.find(x=>x.record.starId==='thien_dieu').record.editorial;assert.match(y.favourableVi,/Tuất, Mão, Dậu và Song Ngư chưa giải/);assert.match(y.favourableVi,/không diễn thành tửu sắc luôn vô hại/);assert.match(y.unfavourableVi,/thêm Hồng Loan càng dâm/);assert.match(y.disputesVi,/thiếu niên yểu chiết/);
});

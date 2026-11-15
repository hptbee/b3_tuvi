// Real source/bundle/API boundary; no review or approval fixtures are written.
import {withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_ADDITION_PATH,SUPPORTING_ADDITION_SOURCE} from '../src/knowledge/stars/supportingRegistrations.js';
import {CANONICAL_SUPPORTING_STAR_IDS,SUPPORTING_STAR_IDS,SECTION_FIELDS} from '../src/knowledge/stars/supportingStarContent.js';
import {readSupportingInputs,deriveSupportingStarRelease,effectivePacket,LIBRARIES} from '../scripts/buildStarRelease.mjs';
import {buildBundle,writeBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {createApp} from '../src/app.js';
import {defaultSupportingStarRelease} from '../src/knowledge/stars/supportingStarRelease.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const frozenPath='docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';
const frozen=JSON.parse(read(frozenPath)),inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet);
const record=packet.records.find(r=>r.starId==='quoc_an');
// Pre-revision composed packet; committed per-record revisions are the only permitted difference from it.
const rawPacket=JSON.parse(composeSupportingPacket(read(frozenPath),read)),rawRecord=rawPacket.records.find(r=>r.starId==='quoc_an');
const revisionChain=id=>Object.values(inputs.revisions).flatMap(t=>JSON.parse(t).revisions).filter(r=>r.starId===id);
const identityOf=r=>({recordId:r.recordId,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion});
const wordingFree=r=>{const c=structuredClone(r);for(const k of ['editorialVersion','sourceRevision','contentDigest','publicContent'])delete c[k];for(const f of Object.values(SECTION_FIELDS))delete c.editorial[f];c.themes=c.themes.map(({labelVi,...t})=>t);return withoutClaimsDisclosure(c,Object.values(inputs.revisions));}; // OD-REV-CLAIMS-01 add-only disclosure excluded on both sides
function assertOnlyRevised(effective,raw){
 const chain=revisionChain(raw.starId);
 if(!chain.length)return assert.deepEqual(effective,raw,raw.starId);
 assert.deepEqual(chain[0].base,identityOf(raw),raw.starId);
 for(let i=1;i<chain.length;i++)assert.equal(chain[i].base.editorialVersion,chain[i-1].editorialVersion,raw.starId);
 assert.equal(effective.editorialVersion,chain.at(-1).editorialVersion,raw.starId);
 assert.deepEqual(wordingFree(effective),wordingFree(raw),raw.starId);
}

test('one additive canonical record preserves all frozen records and source definitions exactly',()=>{
 assert.equal(SUPPORTING_STAR_IDS.length,12);
 assert.deepEqual(CANONICAL_SUPPORTING_STAR_IDS,[...SUPPORTING_STAR_IDS,'quoc_an','thien_thuong','thien_su','thien_tru','thien_tho','dai_hao','duong_phu','hoa_cai','thieu_duong','tue_pha','dieu_khach','thien_hinh','thien_dieu','thien_hy','bac_si','luc_si','thanh_long','tau_thu','phi_liem','hi_than','phuc_binh','benh_phu','thien_y','kiep_sat','van_tinh','thien_tai','giai_than','thai_tue','quan_phu_f9','thieu_am','tuong_quan','dau_quan','pha_toai','thien_quan','phuong_cac','long_tri','thien_phuc','thien_khong','dao_hoa','luu_ha','thien_khoi','thien_viet','tieu_hao','tang_mon','bach_ho','thien_khoc','thien_hu','tam_thai','bat_toa','an_quang','thien_quy','hong_loan','thai_phu','phong_cao','thien_giai','dia_giai','thien_duc','nguyet_duc','co_than','qua_tu','thien_la','dia_vong','tu_phu','truc_phu','long_duc','phuc_duc','quan_phu_1ee7']);
 assert.deepEqual(rawPacket.records.slice(0,12),frozen.records);
 assert.equal(packet.records.length,rawPacket.records.length);packet.records.forEach((r,i)=>assertOnlyRevised(r,rawPacket.records[i]));
 for(const [key,value] of Object.entries(frozen.sourceFiles))assert.deepEqual(packet.sourceFiles[key],value);
 assert.equal(record.recordId,'supporting-stars-v1.quoc_an');
 assert.equal(record.nameHan,null);assert.deepEqual(record.aliases,[]);
 assert.equal(record.classification.value,'unclassified');
 assert.deepEqual(record.attributes.element.values,['Thổ']);
 assert.deepEqual(record.themes.map(t=>t.polarity),['favourable','unfavourable']);
 assert.equal(record.conditions[0].kind,'SOURCE_PROSE_ONLY');
 assert.match(record.editorial.unfavourableVi,/bãi miễn/);
 assert.equal(effectivePacket(LIBRARIES.supportingStarsV1,composeSupportingPacket(read(frozenPath),read),inputs.revisions,inputs.reports).packet,inputs.packet);
});

test('missing, altered, cross-record and unsafe registration/source inputs fail closed',()=>{
 for(const change of [()=>null,s=>s+' ',s=>s.replace('quoc_an','loc_ton'),s=>s.replace('quoc_an','thien_quan'),s=>s.replace(SUPPORTING_ADDITION_SOURCE,'../../secret')]){
  const requested=[];
  assert.throws(()=>composeSupportingPacket(read(frozenPath),p=>{requested.push(p);return p===SUPPORTING_ADDITION_PATH?change(read(p)):read(p);}),/REGISTRATION_PIN/);
  assert.deepEqual(requested,[SUPPORTING_ADDITION_PATH]);
 }
 for(const bad of [null,'altered source'])assert.throws(()=>composeSupportingPacket(read(frozenPath),p=>p===SUPPORTING_ADDITION_SOURCE?bad:read(p)),/SOURCE_PIN/);
 const replaced=structuredClone(frozen);replaced.records.push(record);
 assert.throws(()=>composeSupportingPacket(JSON.stringify(replaced),read),/BASE_COHORT/);
});

test('canonical review bundle has actual current digest, cited text; decisions only from committed reports; release only by the evaluator',()=>{
 const b=buildBundle('supporting','quoc_an',{root});
 assert.equal(b.contentDigest,record.contentDigest);
 assert.equal(b.sourceRevision,record.sourceRevision);
 assert.equal(b.editorialVersion,record.editorialVersion);
 assert.ok(b.citations.length>0);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
 const {artifact,evaluation}=deriveSupportingStarRelease(inputs),ev=evaluation.records.find(r=>r.starId==='quoc_an');
 assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});
 assert.equal(b.currentEvaluation.checks.integrity,true);assert.equal(b.currentEvaluation.checks.regression,true);
 assert.match(b.reportTemplate.decision,/^</);
 const ledger=JSON.parse(inputs.aiLedger),entry=ledger.entries.find(e=>e.starId==='quoc_an');
 assert.equal(entry.starId,'quoc_an');
 // Every recorded decision is backed by a committed report with the pinned sha256 and matching identity.
 for(const d of entry.aiVerification){const text=inputs.reports[d.reportPath];assert.equal(typeof text,'string',d.reportPath);assert.equal(sha256Hex(text),d.reportSha256,d.reportPath);const r=JSON.parse(text);for(const k of ['reviewedDigest','decision','profileId','model','rubricVersion','reviewedAt'])assert.equal(r[k],d[k],k);assert.equal(r.starId,'quoc_an');}
 if(ev.eligible){const last=entry.aiVerification.at(-1);assert.equal(last.decision,'approved');assert.equal(last.reviewedDigest,record.contentDigest);}
 assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 assert.deepEqual(artifact.stars.map(s=>s.starId),CANONICAL_SUPPORTING_STAR_IDS);
 const eligible=new Set(evaluation.records.filter(r=>r.eligible).map(r=>r.starId));
 for(const s of artifact.stars)assert.equal(s.publication,eligible.has(s.starId)?'released':'withheld',s.starId);
 assert.ok(artifact.stars.filter(s=>s.publication==='withheld').every(s=>!Object.hasOwn(s,'publicContent')));
 // The historical handoff binds the pre-revision record and cannot stand in for the current review input.
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-blessing-1/handoff.json'));
 assert.deepEqual({recordId:intake.recordId,contentDigest:intake.contentDigest,sourceRevision:intake.sourceRevision,editorialVersion:intake.editorialVersion},identityOf(rawRecord));
 if(record.contentDigest===rawRecord.contentDigest)assert.equal(intake.contentDigest,b.contentDigest);else{assert.notEqual(intake.contentDigest,b.contentDigest);assert.notEqual(intake.canonicalBundleSha256,sha256Hex(canonicalJson(b)));}
});

test('canonical reader refuses a source reached through a symlink', {skip:process.platform==='win32'}, t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'supporting-addition-'));
 t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
 for(const p of [frozenPath,SUPPORTING_ADDITION_PATH]){
  fs.mkdirSync(path.dirname(path.join(tmp,p)),{recursive:true});fs.writeFileSync(path.join(tmp,p),read(p));
 }
 fs.mkdirSync(path.dirname(path.join(tmp,SUPPORTING_ADDITION_SOURCE)),{recursive:true});
 fs.symlinkSync(root+SUPPORTING_ADDITION_SOURCE,path.join(tmp,SUPPORTING_ADDITION_SOURCE));
 const result=readSupportingInputs(tmp);
 assert.equal(result.packet,'{}');assert.match(result.revisionProblem,/SOURCE_PIN/);
});

test('actual HTTP with generated private bundle serves only the committed publication state and keeps private data private',async t=>{
 const b=buildBundle('supporting','quoc_an',{root});writeBundle(root,'supporting','quoc_an',b);
 const server=createApp({publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}`;
 // Writing the private bundle and passing draft/approval flags cannot change what is served: exactly the committed artifact's entry.
 const expected=defaultSupportingStarRelease.entry('quoc_an'),released=expected.publication.state==='released';
 for(const url of ['/api/supporting-stars/quoc_an','/api/supporting-stars/quoc_an?approved=true&includeDraft=1']){
  const r=await fetch(base+url),body=await r.json();assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
  assert.deepEqual(body,expected);assert.equal(body.displayName,'Quốc Ấn');
  assert.deepEqual(Object.keys(body).sort(),released?['content','contentVersion','displayName','provenance','publication','schema','scope','starId']:['displayName','publication','schema','scope','starId']);
  const text=JSON.stringify(body);
  assert.doesNotMatch(text,/sourceRevision|editorialVersion|reviewer|reviewedDigest|reportPath|UNRESOLVED|supporting-stars-v1\.|[㐀-鿿]/u);
  assert.ok(!text.includes(record.contentDigest)&&!text.includes(record.sourceRevision));
  // A released record keeps its unfavourable reading; a withheld one exposes none of its draft.
  if(released)assert.match(text,/bãi miễn/);else assert.doesNotMatch(text,/bãi miễn/);
 }
 const hidden=await fetch(base+'/.b3/ai-review/supporting/quoc_an.json');assert.equal(hidden.status,404);
 assert.ok(!(await hidden.text()).includes(record.contentDigest));
 // An identity outside every star catalog stays absent from the public API (every catalog supporting identity is now registered).
 for(const id of ['khong_co_sao'])assert.equal((await fetch(base+'/api/supporting-stars/'+id)).status,404);
});

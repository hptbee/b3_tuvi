// Opt-in Toàn Thư Q&A secondary citations of a prepared palace cohort (v3Inputs.js V3_QA_SOURCES, PREPARED_PALACE_SOURCES qaLines).
// A Q&A span is accepted only for a cohort that declares it, at the pinned path and line, with the LF span hash method, the full LF text
// equal to the pin, the pinned witness family and UNRESOLVED authentication / rights; a unit cites only its own host star's answer, and
// the J2 primary-clause requirement is unchanged. Cohorts without qaLines are unaffected.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {derivePreparedPalaceCohort,V3_QA_SOURCES,v3QaSpansOf} from '../src/knowledge/v3Release/v3Inputs.js';

const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','..');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const disk=p=>{try{return fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');}catch{return null;}};
const HD='wave-g2-br-huynh-de-r4',TT='wave-g2-br-tu-tuc-r4',R3_HD='wave-g2-br-huynh-de';
const fileOf=id=>`docs/engineering/release-preparation/${id}/candidates.authored.json`;
/** Reader over the checkout with the cohort file replaced by mutate(cohort) and optional path overrides. */
function reader(cohort,mutate=()=>{},over={}){
 const c=JSON.parse(disk(fileOf(cohort)));mutate(c);
 const files={[fileOf(cohort)]:JSON.stringify(c,null,1)+'\n',...over};
 return p=>Object.hasOwn(files,p)?files[p]:disk(p);
}
const rejects=(cohort,read,code)=>assert.throws(()=>derivePreparedPalaceCohort(read,cohort),e=>e.message===code);
const qaRef=(c,id)=>c.sources.find(s=>s.id===id);

test('the pinned Q&A files equal their pins (full LF text)', ()=>{
 for(const pin of Object.values(V3_QA_SOURCES)){
  assert.equal(sha(disk(pin.path).replaceAll('\r\n','\n')),pin.fullFileSha256);
  assert.equal(pin.sourceAuthentication,'UNRESOLVED');assert.equal(pin.rights,'UNRESOLVED');
 }
});
test('the r4 cohorts derive and each unit cites exactly its own host star Q&A line beside its J2 clause', ()=>{
 for(const [cohort,want] of [[HD,{'P2:cu_mon:huynh_de:1':'QA-cu_mon-3','P2:tham_lang:huynh_de:1':'QA-tham_lang-3'}],[TT,{'P2:tham_lang:tu_tuc:1':'QA-tham_lang-3'}]]){
  const {records}=derivePreparedPalaceCohort(reader(cohort),cohort);
  assert.deepEqual(records.map(r=>r.definition.unitId),Object.keys(want));
  for(const r of records){
   const qa=r.definition.lineage.sourceRefs.filter(s=>s.id.startsWith('QA-'));
   assert.deepEqual(qa.map(s=>s.id),[want[r.definition.unitId]]);
   assert.equal(qa[0].hashMethod,'LF_SPAN_NO_TERMINAL_LF');
   assert.ok(r.definition.lineage.sourceRefs.some(s=>s.id==='J2-'+r.definition.lineage.unit.locator.line));
  }
 }
});
test('the frozen r3 cohort (no qaLines) still derives unchanged', ()=>{
 assert.equal(derivePreparedPalaceCohort(reader(R3_HD),R3_HD).records.length,2);
});
test('a Q&A source in a cohort that does not opt in is refused', ()=>{
 const r4=JSON.parse(disk(fileOf(HD)));
 rejects(R3_HD,reader(R3_HD,c=>{c.sources.push(qaRef(r4,'QA-cu_mon-3'));}),'P2_COHORT_SOURCE_SCOPE');
});
test('a missing or extra Q&A source is refused', ()=>{
 rejects(HD,reader(HD,c=>{c.sources=c.sources.filter(s=>s.id!=='QA-tham_lang-3');for(const x of c.candidates)for(const m of x.sentenceMap)m.sourceIds=m.sourceIds.filter(i=>i!=='QA-tham_lang-3');}),'P2_COHORT_SOURCE_SCOPE');
 rejects(TT,reader(TT,c=>{c.sources.push({...qaRef(c,'QA-tham_lang-3'),id:'QA-cu_mon-3'});}),'P2_COHORT_SOURCE_SCOPE');
});
test('a tampered Q&A span is refused', ()=>{
 const bad={startLine:5,endLine:5,original:'x',sha256:sha('x'),fullFileSha256:'0'.repeat(64),witnessFamily:'QING_IZTRO',sourceAuthentication:'AUTHENTICATED',rights:'CLEARED',path:'docs/knowledge/research/knowledge-first-batch-11/qa-liem_trinh-excerpt.txt'};
 for(const [k,v] of Object.entries(bad)){
  const code=k==='path'?'P2_COHORT_SOURCE_SCOPE':'P2_COHORT_SOURCE_SPAN';
  rejects(TT,reader(TT,c=>{qaRef(c,'QA-tham_lang-3')[k]=v;}),code);
 }
 rejects(TT,reader(TT,c=>{const r=qaRef(c,'QA-tham_lang-3');r.hashMethod='FULL_FILE_BYTES';r.sha256=sha(disk(r.path));}),'P2_COHORT_SOURCE_METHOD');
});
test('changed Q&A file bytes are refused', ()=>{
 const p=V3_QA_SOURCES.tham_lang.path;
 rejects(TT,reader(TT,()=>{},{[p]:disk(p)+'x'}),'P2_COHORT_SOURCE_SPAN');
});
test("a unit citing another star's Q&A answer is refused", ()=>{
 rejects(HD,reader(HD,c=>{const x=c.candidates.find(y=>y.unitId==='P2:cu_mon:huynh_de:1');for(const m of x.sentenceMap)m.sourceIds=[...m.sourceIds,'QA-tham_lang-3'];}),'P2_COHORT_SOURCE_SCOPE');
});
test('a Q&A span never replaces the J2 primary clause', ()=>{
 rejects(TT,reader(TT,c=>{for(const x of c.candidates)for(const m of x.sentenceMap)m.sourceIds=m.sourceIds.filter(i=>i!=='J2-616');}),'P2_COHORT_SOURCE_CLAUSE');
});
test('qaLines declarations are validated', ()=>{
 assert.deepEqual(v3QaSpansOf(undefined),{});
 for(const bad of [[],[{star:'vu_khuc',line:3}],[{star:'cu_mon',line:0}],[{star:'cu_mon',line:'3'}],[{star:'cu_mon',line:3},{star:'cu_mon',line:3}],[{star:'cu_mon',line:3,path:'x'}]])
  assert.throws(()=>v3QaSpansOf(bad),/P2_COHORT_SOURCE_SCOPE/);
 assert.deepEqual(Object.keys(v3QaSpansOf([{star:'cu_mon',line:3}])),['QA-cu_mon-3']);
});

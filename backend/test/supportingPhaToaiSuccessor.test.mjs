// Successor r2 of P2:pha_toai:menh:1 (base never reviewed; successor released on its recorded approvals). ENGINE_CAST witnesses and
// private/HTTP controls only; no review, approval or
// natal-oracle authority. The base packet, descriptor and record stay registered and verified; the successor replaces the record in place.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {loadP2SupportingLuuHaPhaToaiContext,loadP2SupportingPhaToaiR2Context,loadSupportingPhaToaiR2Sources,loadPublishedP2SupportingPhaToaiR2Context} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {chartRefForCast} from '../src/knowledge/semantics/interpretationV3/calculationIdentity.js';
import {prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWaveCells} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {calculationIdentityFromProducer} from '../src/knowledge/semantics/interpretationV3/calculationIdentity.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {deriveSupportingLuuPhaRecords,deriveSupportingLuuPhaBaseRecords,verifyV3CohortSource,V3_SUPPORTING_LUU_PHA_SUCCESSOR_REGISTRATIONS as successorPins} from '../src/knowledge/v3Release/v3Inputs.js';
import {tokenOf,validPublicContent,servedTexts} from '../src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {createV3ReleaseRuntime} from '../src/knowledge/v3Release/v3Runtime.js';
import {buildV3Bundle,withV3ExternalSourceContext} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {HAN,INTERNALS} from './fixtures/supportingContextualRelease.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const ID='P2:pha_toai:menh:1',TOKEN=tokenOf(ID),BASE_DIGEST='1ae38750dc0cd3658cd327defa6c4c5a3fe656e7caff7dd2868ceb86d8c53ae7';
const SUCCESSOR_DIGEST='6480518a0c0d5bcf80a9d1b1f991927852ba5f15ae3749db63fdffd13c78d2b3';
const BASE_UNIT_DIGEST='e294d4e85b646c17dfa8cd391b4260115c41c9f0e7fef76b384b9922ffbe81d1';
const R2='docs/knowledge/research/v3-p2-supporting-pha-toai-r2/';
// Real casts (castLocalChart, current engine). Expected outcome of the successor predicate on each, with the Mệnh content that decides it.
const WITNESSES=Object.freeze([
 {id:'all-three-dau-male',input:{year:2004,month:3,day:15,hour:12,gender:1},menh:[true,true,true],expected:'APPLIES'},
 {id:'all-three-dau-female',input:{year:2004,month:3,day:15,hour:12,gender:-1},menh:[true,true,true],expected:'APPLIES'},
 {id:'all-three-dau-1974',input:{year:1974,month:5,day:10,hour:16,gender:1},menh:[true,true,true],expected:'APPLIES'},
 {id:'all-three-ty-2008',input:{year:2008,month:9,day:15,hour:8,gender:1},menh:[true,true,true],expected:'APPLIES'},
 {id:'pair-no-pha-quan-2004',input:{year:2004,month:3,day:10,hour:12,gender:1},menh:[true,true,false],expected:'UNRESOLVED'},
 {id:'pair-no-pha-quan-2004-female',input:{year:2004,month:3,day:10,hour:12,gender:-1},menh:[true,true,false],expected:'UNRESOLVED'},
 {id:'pair-no-pha-quan-1974',input:{year:1974,month:3,day:10,hour:12,gender:1},menh:[true,true,false],expected:'UNRESOLVED'},
 {id:'pair-no-pha-quan-1978',input:{year:1978,month:3,day:10,hour:20,gender:1},menh:[true,true,false],expected:'UNRESOLVED'},
 {id:'pair-no-pha-quan-2008',input:{year:2008,month:3,day:10,hour:20,gender:1},menh:[true,true,false],expected:'UNRESOLVED'},
 {id:'pha-toai-without-luu-ha',input:{year:1984,month:3,day:10,hour:20,gender:1},menh:[false,true,false],expected:'DOES_NOT_APPLY'},
 {id:'luu-ha-pha-quan-without-pha-toai',input:{year:1984,month:8,day:15,hour:22,gender:1},menh:[true,false,true],expected:'DOES_NOT_APPLY'},
 {id:'pha-toai-pha-quan-without-luu-ha',input:{year:1982,month:9,day:15,hour:14,gender:1},menh:[false,true,true],expected:'DOES_NOT_APPLY'},
 {id:'luu-ha-alone',input:{year:1984,month:3,day:10,hour:12,gender:1},menh:[true,false,false],expected:'DOES_NOT_APPLY'},
 {id:'boundary-uncertain-1967',input:{year:1967,month:7,day:20,hour:6,gender:1},menh:[true,false,false],expected:'NOT_EVALUABLE',certainty:'BOUNDARY_UNCERTAIN'}
]);
const menhOf=cast=>{const ids=cast.normalizedChart.palaces.find(p=>p.functionId==='menh').stars.map(s=>s.starId);return ['luu_ha','pha_toai','pha_quan'].map(s=>ids.includes(s));};
const raw=readV3Inputs();assert.equal(raw.revisionProblem,null);
const {artifact,evaluation}=deriveV3Release(raw);
const record=deriveSupportingLuuPhaRecords(read).find(r=>r.definition.unitId===ID);

test('successor packet: base unit and descriptor unchanged, successor bound to the exact base digest with the three-star predicate',()=>{
 const base=loadP2SupportingLuuHaPhaToaiContext(root),r2=loadP2SupportingPhaToaiR2Context(root);
 assert.deepEqual(base.inventory.map(r=>r.unitId),['P2:luu_ha:menh:1','P2:luu_ha:menh:2',ID],'base descriptor still compiles the base unit');
 const baseRaw=base.sources.contexts[1].packet.units[0];assert.equal(reviewedDigest(baseRaw),BASE_UNIT_DIGEST);
 assert.deepEqual(r2.inventory.map(r=>[r.unitId,r.publication,r.interpretationAllowed]),[[ID,'WITHHELD',false]]);
 const [entry]=r2.sources.contexts,[u]=entry.packet.units;
 assert.deepEqual(u.supersedes,{packetRef:'docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json',packetFileSha256:sha(read('docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json').replaceAll('\r\n','\n')),unitId:ID,unitDigest:BASE_UNIT_DIGEST});
 assert.notEqual(reviewedDigest(u),BASE_UNIT_DIGEST);assert.equal(u.clause,baseRaw.clause);assert.deepEqual(u.locator,baseRaw.locator);assert.equal(u.valence,'FAVOURABLE');
 const compiled=compileP2Placement({...entry.context,raw:u});assert.equal(compiled.valid,true);assert.equal(compiled.sourceFamily,'SUPPORTING_T1');
 const c=compiled.unit.condition;
 assert.deepEqual(c.items.map(n=>[n.op,n.starId??null,n.origin]),[['star_present','pha_toai','SOURCE_STATED'],['star_present','luu_ha','SOURCE_STATED'],['or',null,'RESEARCH_UNRESOLVED']]);
 assert.deepEqual(c.items[2].items.map(n=>[n.op,n.starId??null,n.origin]),[['star_present','pha_quan','RESEARCH_UNRESOLVED'],['unresolved',null,'RESEARCH_UNRESOLVED']]);
 assert.equal(c.items[2].items[1].operand.reasonCode,'READING_OPEN');assert.equal(compiled.unit.exclusion,null);
 assert.deepEqual(compiled.dependencies,[{unitId:ID,kind:'CALCULATION_IDENTITY',key:'luuHaTable',required:'t1-tan-bien-8-31'}]);
 // The base bytes still resolve to the base registration (matched by id AND digest), never to the successor's.
 const baseCtx=base.sources.contexts[1],baseCompiled=compileP2Placement({...baseCtx.context,raw:baseRaw});assert.equal(baseCompiled.valid,true);
 assert.equal(baseCompiled.unit.provenance.unitDigest,BASE_UNIT_DIGEST);assert.equal(compiled.unit.provenance.unitDigest,reviewedDigest(u));
 assert.equal(compiled.unit.provenance.packetRef,'docs/knowledge/research/v3-p2-supporting-pha-toai-r2/pha-toai-units-r2.json');
 for(const mutate of [x=>x.condition.items.pop(),x=>x.condition.items[2].items.pop(),x=>x.condition.items[2].items[0].starId='thien_luong',x=>x.supersedes.unitDigest='0'.repeat(64),x=>delete x.requiredCalculationIdentity,x=>x.valence='NEUTRAL']){
  const changed=structuredClone(u);mutate(changed);assert.equal(compileP2Placement({...entry.context,raw:changed}).valid,false);
 }
 const scope=u.sourceScopeEvidence;
 assert.deepEqual(scope.scopedOperandBindings.filter(b=>b.token==='Phá').map(b=>b.starId??b.starIds),['pha_toai',['pha_toai','pha_quan']]);
 assert.ok(scope.unresolvedTerms.some(t=>t.term==='toán quân lưỡng phá'&&t.handling==='RETAIN_LABEL_QUOTED_NOT_A_FORMATION'));
 assert.ok(scope.knownNonClaims.some(t=>/without Phá Toái is not covered/u.test(t)));
 assert.equal(loadSupportingPhaToaiR2Sources(root).contexts.length,1);
});

test('§8.44 is cited by locator and hash only (OD-SRC-TB-01): no committed text, bound to the descriptor and the unit evidence',()=>{
 const descriptor=JSON.parse(read(R2+'sources.json')),s=descriptor.sources['T1-LUONG-PHA-QUAN-LOC'];
 assert.equal(descriptor.workingPdf.sha256,'941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458');
 assert.equal(descriptor.workingPdf.url,'https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf');
 assert.deepEqual([s.section,s.originalPdfPage1Based,s.originalPhysicalLines,s.textLfSha256,s.chapter.name],['8.44',166,[30,32],'c54b473dd4e2f6d231edd270e7b7529f5c2a1cf6def034b3f686d01e1c5a5dc9','Quan Lộc']);
 assert.equal(descriptor.sourceAuthentication,'UNRESOLVED');assert.equal(descriptor.rights,'UNRESOLVED');
 // No new Tân Biên text in the repository: no evidence file, no `original`, no path on the citation, no §8.44 wording in the descriptor.
 assert.equal(fs.existsSync(path.join(root,R2,'evidence')),false);assert.equal(Object.hasOwn(s,'path'),false);
 // Where a reviewer has rebuilt the private text locally, none of its lines occurs in any committed successor file.
 const privateText=path.join(root,'.b3/ai-review/source-context',s.textLfSha256+'.txt');
 for(const f of [R2+'sources.json',R2+'pha-toai-units-r2.json',successorPins[0].cohort,'docs/engineering/release-preparation/supporting-pha-toai-context-2/handoff.json']){
  assert.ok(!JSON.parse(read(f)).sources?.some?.(x=>Object.hasOwn(x,'original')&&x.id==='T1-LUONG-PHA-QUAN-LOC'),f);
  if(fs.existsSync(privateText))for(const line of fs.readFileSync(privateText,'utf8').split('\n'))assert.ok(!read(f).includes(line.trim()),f);
 }
 const cite=record.definition.lineage.sourceRefs.find(r=>r.id==='T1-LUONG-PHA-QUAN-LOC');
 assert.deepEqual(cite,{id:'T1-LUONG-PHA-QUAN-LOC',hashMethod:'EXTERNAL_PDF_TEXT_SHA256',role:'external_source_span',sourceUrl:descriptor.workingPdf.url,pdfSha256:descriptor.workingPdf.sha256,
  pdfPage1Based:166,section:'8.44',physicalLines:[30,32],transform:s.transform,sha256:s.textLfSha256,sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',
  sourceId:'thai-thu-lang-tan-bien',editionId:'tan-bien-retypeset-277-cover-1956',sourceFamily:'VN_TAN_BIEN_SINGLE_WORKING_EDITION'});
 for(const m of record.editorialDefinition.sentenceMap)assert.ok(m.sourceIds.includes('T1-LUONG-PHA-QUAN-LOC'),m.field);
 // The descriptor is a hash-verified citation; changing it, or disagreeing with the external citation, fails closed.
 const cohortPath=successorPins[0].cohort,cohort=JSON.parse(read(cohortPath));
 assert.throws(()=>deriveSupportingLuuPhaRecords(p=>p===R2+'sources.json'?read(p).replace('"originalPdfPage1Based": 166','"originalPdfPage1Based": 165'):read(p)));
 assert.ok(cohort.sources.some(x=>x.hashMethod==='EXTERNAL_PDF_TEXT_SHA256'));
});

test('hash-only external citations are a bounded, fail-closed extension: allowed only where declared, never read from disk',()=>{
 const cite=record.definition.lineage.sourceRefs.find(r=>r.id==='T1-LUONG-PHA-QUAN-LOC'),noRead=()=>{throw Error('must not read');};
 assert.deepEqual(verifyV3CohortSource(noRead,cite,{external:true}),cite);
 assert.throws(()=>verifyV3CohortSource(noRead,cite),/V3_EXTERNAL_SOURCE_NOT_ALLOWED/u,'other cohorts cannot use it');
 const bad=[c=>{c.original='text';},c=>{c.path='docs/x.txt';},c=>{delete c.transform;},c=>{c.sourceAuthentication='AUTHENTICATED';},c=>{c.rights='CLEARED';},
  c=>{c.sha256='abc';},c=>{c.pdfSha256='0'.repeat(63);},c=>{c.physicalLines=[32,30];},c=>{c.physicalLines=[1,40];},c=>{c.pdfPage1Based=0;},c=>{c.sourceUrl='http://x/y.pdf';},c=>{c.role='source_units';},c=>{c.section='';}];
 for(const mutate of bad){const c=structuredClone(cite);mutate(c);assert.throws(()=>verifyV3CohortSource(noRead,c,{external:true}),/V3_EXTERNAL_SOURCE_INVALID/u,JSON.stringify(c).slice(0,60));}
 // Base registrations do not declare external sources; only the successor pin does.
 assert.equal(successorPins[0].externalSources,true);
 // Review bundles: blocked by default; completed only from the Git-ignored private text whose sha256 equals the citation.
 const bundle=buildV3Bundle(TOKEN,{root});assert.equal(bundle.reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-pha-toai-ext-'));
 try{
  assert.throws(()=>withV3ExternalSourceContext(bundle,{root:tmp}),'missing private text');
  fs.mkdirSync(path.join(tmp,'.b3/ai-review/source-context'),{recursive:true});
  const target=path.join(tmp,'.b3/ai-review/source-context',cite.sha256+'.txt');
  fs.writeFileSync(target,'a\nb\nc');assert.throws(()=>withV3ExternalSourceContext(bundle,{root:tmp}),/SOURCE_CONTEXT_HASH/u,'wrong text');
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
 assert.throws(()=>withV3ExternalSourceContext({...bundle,reviewInputReadiness:undefined},{root}),/SOURCE_CONTEXT_SELECTION/u);
 const local=path.join(root,'.b3/ai-review/source-context',cite.sha256+'.txt');
 if(fs.existsSync(local)){const done=withV3ExternalSourceContext(bundle,{root});assert.equal(done.reviewInputReadiness,'COMPLETE_EXTERNAL_SOURCE_CONTEXT');
  assert.deepEqual(done.sourceContexts.map(c=>[c.section,c.pdfPage1Based,c.lines.map(l=>l.line)]),[['8.44',166,[30,31,32]]]);assert.equal(sha(done.sourceContexts[0].lines.map(l=>l.text).join('\n')),cite.sha256);}
});

test('registration: successor replaces the never-reviewed base in place and is released only on approvals of its own digest; Lưu Hà records unchanged',()=>{
 const base=deriveSupportingLuuPhaBaseRecords(read),current=deriveSupportingLuuPhaRecords(read);
 assert.equal(base[2].contentDigest,BASE_DIGEST);assert.deepEqual(current.slice(0,2),base.slice(0,2),'Lưu Hà :1/:2 records are byte-identical');
 assert.equal(record.contentDigest,SUCCESSOR_DIGEST);assert.equal(successorPins[0].contentDigest,SUCCESSOR_DIGEST);assert.equal(successorPins[0].baseDigest,BASE_DIGEST);
 assert.equal(record.definition.lineage.unit.supersedes.unitDigest,BASE_UNIT_DIGEST);assert.equal(validPublicContent(record.publicContent,ID),true);
 assert.deepEqual(record.definition.anchors.cohostStarIds,['luu_ha','pha_quan']);assert.deepEqual(record.definition.requiredCalculationIdentity,{luuHaTable:'t1-tan-bien-8-31'});
 const packetRecord=JSON.parse(raw.packet).records.find(r=>r.starId===TOKEN);assert.equal(packetRecord.contentDigest,SUCCESSOR_DIGEST);
 const ledger=JSON.parse(raw.aiLedger).entries.find(e=>e.starId===TOKEN);
 assert.deepEqual([ledger.contentDigest,ledger.sourceRevision,ledger.editorialVersion],[record.contentDigest,record.sourceRevision,record.editorialVersion]);
 // Recorded approvals bind exactly the successor digest; nothing on the base digest was decided or transferred.
 assert.ok(ledger.aiVerification.length>0);
 for(const d of ledger.aiVerification){assert.equal(d.decision,'approved');assert.equal(d.reviewedDigest,SUCCESSOR_DIGEST);assert.notEqual(d.reviewedDigest,BASE_DIGEST);}
 const candidate=artifact.candidates.find(c=>c.candidateId===TOKEN);
 assert.deepEqual([candidate.publication,candidate.contentDigest],['released',SUCCESSOR_DIGEST]);assert.deepEqual(candidate.publicContent,record.publicContent);
 const result=evaluation.records.find(r=>r.starId===TOKEN);assert.deepEqual(result.reasons,[]);assert.equal(result.eligible,true);assert.equal(result.checks.integrity,true);assert.equal(result.checks.regression,true);
 assert.deepEqual(JSON.parse(read(V3_LIBRARY.paths.artifact)),artifact,'committed artifact is current');
 for(const f of [successorPins[0].cohort,successorPins[0].units,R2+'sources.json'])for(const changed of [null,read(f)+'changed'])assert.throws(()=>deriveSupportingLuuPhaRecords(p=>p===f?changed:read(p)));
 const bundle=buildV3Bundle(TOKEN,{root});
 assert.equal(bundle.contentDigest,SUCCESSOR_DIGEST);assert.deepEqual(bundle.definition,record.definition);assert.deepEqual(bundle.currentEvaluation.reasons,[]);
 assert.ok(bundle.citations.some(c=>c.id==='T1-LUONG-PHA-QUAN-LOC'));
});

test('public text: both readings visible without adopting one, label quoted, adverse clauses at full strength, omitted case disclosed, plain Vietnamese',()=>{
 const c=record.publicContent,all=servedTexts(c).join('\n');
 assert.doesNotMatch(all,HAN);assert.doesNotMatch(all,INTERNALS);
 assert.doesNotMatch(all,/kích hoạt|WITHHELD|UNRESOLVED|APPLIES|predicate|digest|chưa phát hành|chưa được duyệt|đang chờ/iu);
 assert.doesNotMatch(all,/in sai|in nhầm|sai chính tả|nhầm thành|có lẽ là chữ|lẽ ra là/iu,'no misprint conjecture');
 assert.match(c.paragraphs[0],/dũng mãnh, hiển đạt về võ nghiệp, có uy danh lừng lẫy/u);assert.match(c.paragraphs[0],/sách gọi là “toán quân lưỡng phá”/u);
 assert.match(c.conditionVi,/^Lưu Hà, Phá Toái và Phá Quân cùng tọa thủ cung Mệnh\./u);assert.match(c.conditionVi,/không có Phá Quân thì chưa kết luận/u);
 assert.match(c.sourceExplanationVi,/theo tiêu đề mục 3\.55, Phá là Phá Toái/u);
 assert.match(c.sourceExplanationVi,/mục 8\.44 chương Quan Lộc, nơi sách chú chữ Phá đứng một mình bằng tên của cả hai sao Phá Toái và Phá Quân/u);assert.match(c.sourceExplanationVi,/cần cả Phá Toái và Phá Quân/u);
 assert.match(c.sourceExplanationVi,/Sách không nói mục 3\.55 theo cách đọc nào/u);assert.match(c.sourceExplanationVi,/đối chiếu của người biên soạn, không phải lời của sách/u);
 assert.doesNotMatch(c.sourceExplanationVi,/được hiểu là Phá Toái/u,'the base single reading is gone');
 assert.match(c.cautionVi,/“Toán quân lưỡng phá” là chữ của sách/u);assert.match(c.cautionVi,/không xem đó là tên của một cách cục/u);
 for(const adverse of ['chết ở giữa nơi đường xá','chết khi lâm bồn','tác họa một cách khủng khiếp','táo bạo, chóng chán, phá ngang, hao tán'])assert.ok(c.relationNoticeVi.includes(adverse),adverse);
 assert.match(c.relationNoticeVi,/không phải dự đoán cá nhân hay kết luận y khoa/u);
 assert.match(c.sourceDisclosureVi,/Lưu Hà gặp Phá Quân mà không có Phá Toái không thuộc lời luận về Phá Toái này/u);
 assert.match(c.sourceDisclosureVi,/Mục 8\.44 thuộc chương Quan Lộc/u);assert.match(c.attributionVi,/mục 8\.44 chương Quan Lộc \(trang 166\)/u);
});

test('ENGINE_CAST witnesses through the published executor: APPLIES only with all three stars, UNRESOLVED on the pair, closed otherwise',()=>{
 const execute=createPublishedP2Executor(root),r2Registry=loadPublishedP2SupportingPhaToaiR2Context(root).registry;
 for(const w of WITNESSES){
  const cast=castLocalChart(w.input);assert.equal(cast.calendar.certainty,w.certainty??'COMPUTED',w.id);assert.deepEqual(menhOf(cast),w.menh,w.id+': Mệnh content');
  const identity=calculationIdentityFromProducer(cast.tuviInfo);assert.equal(identity.luuHaTable,'t1-tan-bien-8-31');
  if(w.certainty){
   // The published executor yields no row for an uncertain calendar (the runtime refuses such charts first); the successor's own
   // registry evaluates NOT_EVALUABLE under the same cross-wave calendar gate.
   assert.equal(execute(cast.normalizedChart,ID,cast.calendar.certainty,{calculationIdentity:identity}),null,w.id);
   const prepared=prepareV3Chart(cast.normalizedChart,chartRefForCast(cast));assert.equal(prepared.valid,true);
   const out=evaluateP2CrossWaveCells([r2Registry],prepared.handle,[{starId:'pha_toai',palaceId:'menh'}],{calendarCertainty:cast.calendar.certainty});
   assert.equal(out.cells[0].units.find(u=>u.unitId===ID).applicability.result,w.expected,w.id);continue;
  }
  const actual=execute(cast.normalizedChart,ID,cast.calendar.certainty,{calculationIdentity:identity});
  assert.equal(actual.unitId,ID,w.id);assert.equal(actual.result,w.expected,w.id);
  if(w.expected==='APPLIES')assert.deepEqual(actual.conventions,[],w.id+': convention-free');
  if(w.expected==='UNRESOLVED')assert.ok(actual.unresolved.some(u=>u.op==='unresolved'&&u.path==='$.items[2].items[1]'),w.id);
  for(const blocked of [undefined,{},{luuHaTable:'b3-legacy-initial'}]){const out=execute(cast.normalizedChart,ID,'COMPUTED',{calculationIdentity:blocked});assert.equal(out.result,'NOT_EVALUABLE',w.id);}
  assert.equal(execute(cast.normalizedChart,ID,'COMPUTED',{underDecision:true,calculationIdentity:identity}),null);
 }
 // Both sexes give the same result: the successor has no sex condition.
 for(const [a,b] of [['all-three-dau-male','all-three-dau-female'],['pair-no-pha-quan-2004','pair-no-pha-quan-2004-female']])assert.equal(WITNESSES.find(w=>w.id===a).expected,WITNESSES.find(w=>w.id===b).expected);
 // The released Lưu Hà units still execute from the unchanged base descriptor on the same charts.
 const cast=castLocalChart(WITNESSES[0].input),identity=calculationIdentityFromProducer(cast.tuviInfo);
 assert.equal(execute(cast.normalizedChart,'P2:luu_ha:menh:1',cast.calendar.certainty,{calculationIdentity:identity}).result,'APPLIES');
 assert.equal(execute(cast.normalizedChart,'P2:luu_ha:menh:2',cast.calendar.certainty,{calculationIdentity:identity}).result,'DOES_NOT_APPLY');
});

const listen=async(t,runtime)=>{const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));return 'http://127.0.0.1:'+server.address().port;};
const post=(url,input,starId,query='')=>fetch(url+'/api/released-interpretations/v3'+query,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input,selection:{starId,palaceId:'menh'}})});
const privateText=/contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|sourceScopeEvidence|lineage|docs\/|P2:|v3u-|luuHaTable|CALCULATION_IDENTITY|pha_reading/u;

test('canonical HTTP (committed release): the successor is served only where all three stars sit in Mệnh, never on the pair or without Lưu Hà',async t=>{
 const execute=createPublishedP2Executor(root),executed=new Set();
 const runtime=createV3ReleaseRuntime(raw,read(V3_LIBRARY.paths.artifact),{root,executorFactory:()=>(chart,unitId,...rest)=>{executed.add(unitId);return execute(chart,unitId,...rest);}});
 const url=await listen(t,runtime),texts=[...record.publicContent.paragraphs,record.publicContent.conditionVi,record.publicContent.sourceExplanationVi,record.publicContent.cautionVi];
 const expected={APPLIES:'released',UNRESOLVED:'not_evaluable',DOES_NOT_APPLY:'no_applicable',NOT_EVALUABLE:'not_evaluable'};
 for(const w of WITNESSES)for(const starId of ['pha_toai','pha_quan','luu_ha']){
  const response=await post(url,w.input,starId,'?approved=1&includeDraft=1&source=1');assert.equal(response.status,200);
  const body=await response.json(),text=JSON.stringify(body);assert.doesNotMatch(text,privateText);assert.doesNotMatch(text,INTERNALS);
  if(starId==='pha_toai'){
   assert.equal(body.availability,expected[w.expected],w.id);
   if(w.expected==='APPLIES'){assert.equal(body.interpretations.length,1);assert.deepEqual(body.interpretations[0].paragraphs,record.publicContent.paragraphs);}
   else assert.ok(texts.every(s=>!text.includes(s)),w.id+': no successor prose off the all-three charts');
  }else assert.ok(texts.every(s=>!text.includes(s)),w.id+':'+starId+': the successor is served only under its host Phá Toái');
 }
 assert.equal(executed.has(ID),true,'the released successor is evaluated');
});

test('SYNTHETIC in-memory approval of the successor: served only where all three stars sit in Mệnh, never on the pair alone',async t=>{
 const fake=aiFixtureTexts(V3_LIBRARY,raw.packet,{approve:[TOKEN]}),derived=deriveV3Release(fake);
 assert.ok(derived.evaluation.eligibleStarIds.includes(TOKEN));
 const runtime=createV3ReleaseRuntime(fake,JSON.stringify(derived.artifact,null,2)+'\n',{root,executorFactory:()=>createPublishedP2Executor(root)});
 const url=await listen(t,runtime);
 const expected={APPLIES:'released',UNRESOLVED:'not_evaluable',DOES_NOT_APPLY:'no_applicable',NOT_EVALUABLE:'not_evaluable'};
 for(const w of WITNESSES){
  const body=await (await post(url,w.input,'pha_toai')).json(),text=JSON.stringify(body);
  assert.equal(body.availability,expected[w.expected],w.id);assert.doesNotMatch(text,privateText);
  if(w.expected==='APPLIES'){
   assert.equal(body.interpretations.length,1);const [item]=body.interpretations;
   assert.deepEqual([item.starId,item.palace,item.cohostStarIds,item.paragraphs],['pha_toai','menh',['luu_ha','pha_quan'],record.publicContent.paragraphs]);
   assert.doesNotMatch(item.paragraphs.join(' '),HAN);
  }else assert.ok(!text.includes(record.publicContent.paragraphs[0]),w.id+': no successor prose off the all-three charts');
 }
});

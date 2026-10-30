import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareTemporalNatal } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import { prepareTemporalCanonicalProposal, validateTemporalCanonicalProposal, buildTemporalCanonicalBinding, validateTemporalCanonicalBinding } from '../src/knowledge/semantics/interpretationV3/temporalCanonicalProposal.js';
import { canonicalJson, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { classifyApplicability } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { resolveRuleE } from '../src/knowledge/semantics/interpretationV3/peers.js';
const fixtures = JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p7-temporal-domain/fixtures.authored.json', import.meta.url)));
const handle = id => { const f = fixtures.natal.find(x => x.id === id), [year,month,day] = f.solar.split('-').map(Number);
 const input = { year,month,day,hour:f.hourIndex*2,gender:f.sex==='female'?-1:1 };
 return prepareTemporalNatal({input,chartDigest:chartDigest(castLocalChart(input).normalizedChart),profile:LOCAL_PROFILE}).handle; };
const req = date => ({schemaVersion:'b3.temporal-context-request/1',periodKind:'luu_thai_tue',calculationProfileId:'quanshu-ming-qing-year-branch-palace-v1',sourceProfileId:'P7-C-TAISUI',view:{timezone:'Asia/Ho_Chi_Minh',...(date ? {date} : {})},conventions:{ageConvention:'caller_supplied_nominal_age',yearBoundary:'lunar_new_year',leapMonth:'not_applied'}});
const date = (year,month=7,day=1) => ({year,month,day});
test('exact source-bound definition remains unadopted and rejects tampering', () => {
 const p = prepareTemporalCanonicalProposal('P7-T01'); assert.equal(validateTemporalCanonicalProposal(p).valid,true);
 assert.equal(p.contentDigest,'ac68227f898c03a6e73c7c36e349452959f443a326b58f5685dce7bc808c20e9');
 assert.equal(p.sourceDefinition.contentDigest,'fb9bf287737c3600265adf992b491cf8027b5cf6d56e22a95beae25788ec0d6e');
 assert.equal(p.sourceDefinition.evidenceRevision,'d356d38604560685f50feb09dd8745b2d4eb314ad832005813aee85170a806c1');
 assert.deepEqual(p.sourceBinding.sourceRecords.map(r=>r.id),['Q-TAISUI','W1-TAISUI','Q-HEADINGS','Q-ANNUAL']);
 assert.equal(p.sourceDefinition.condition.op,'same_branch'); assert.equal(p.sourceDefinition.condition.left.kind,'PERIOD_POINTER_BRANCH'); assert.equal(p.sourceDefinition.condition.right.kind,'NATAL_MENH_BRANCH');
 assert.equal(p.mapping.sourceOperandLayer,p.sourceBinding.predicate.left.originLayer); assert.equal(p.mapping.preparationOperandLayer,p.sourceDefinition.condition.left.originLayer); assert.equal(p.mapping.technicalPointerLayer,'LUU_THAI_TUE_POINTER');
 assert.equal(p.editorial.status,'PROPOSED_NOT_ADOPTED'); assert.equal(p.executionAuthorization,'NONE'); assert.equal(p.publication,'WITHHELD');
 for (const edit of [x=>x.sourceBinding.qualifications.attachmentUncertainty='resolved',x=>x.editorial.editorial.cautionVi='changed',x=>x.sourceDefinition.condition.origin='PROJECT_CONVENTION',x=>x.contentDigest='0'.repeat(64),x=>x.executionAuthorization='APPROVED']) {
  const x=structuredClone(p);edit(x);assert.equal(validateTemporalCanonicalProposal(x).valid,false);
 }
 const forged=structuredClone(p); forged.editorial.editorial.cautionVi='changed'; const {contentDigest: ignored, ...content}=forged; forged.contentDigest=sha256Hex(canonicalJson(content)); assert.equal(validateTemporalCanonicalProposal(forged).valid,false);
 assert.throws(()=>prepareTemporalCanonicalProposal('P7-T05'),/UNSUPPORTED/); assert.equal(validateTemporalCanonicalProposal(new Proxy({},{})).valid,false); const cyclic={}; cyclic.self=cyclic; assert.equal(validateTemporalCanonicalProposal(cyclic).valid,false); let called=false; const getter=Object.defineProperty({},'x',{enumerable:true,get(){called=true;return 1;}}); assert.equal(validateTemporalCanonicalProposal(getter).valid,false); assert.equal(called,false);
});
test('four independent source expectations compare typed operands only, without temporal evaluation', () => {
 for(const [id,year,menh,pointer,expected] of [['REF001',2029,9,9,'MATCH'],['REF001',2024,9,4,'NO_MATCH'],['F02-F03-PT',2022,2,2,'MATCH'],['F02-F03-PT',2023,2,3,'NO_MATCH']]) {
  const h=handle(id), r=req(date(year)), b=buildTemporalCanonicalBinding(h,r);
  assert.equal(b.availability,'AVAILABLE'); assert.equal(validateTemporalCanonicalBinding(b,h,r).valid,true);
  assert.deepEqual(b.operands.map(o=>[o.kind,o.value]),[['PERIOD_POINTER_BRANCH',pointer],['NATAL_MENH_BRANCH',menh]]);
  assert.equal(pointer===menh?'MATCH':'NO_MATCH',expected); // source expectation, not evaluator output
  assert.equal(b.interpretation,null); assert.equal(b.executionAuthorization,'NONE'); assert.equal(b.publication,'WITHHELD');
 }
});
test('trusted binding separates unavailable inputs from tampered, stale and cross-chart bindings', () => {
 const h=handle('REF001'), r=req(date(2024)), b=buildTemporalCanonicalBinding(h,r);
 for(const edit of [x=>x.operands[0].value++,x=>x.operands[1].value++,x=>x.operands[0].layer='NATAL',x=>x.identity.natal.revision='other',x=>x.identity.period.viewingLunarYear=2025,x=>x.identity.researchProfileId='P7-C-IZTRO',x=>x.identity.definitionDigest='bad',x=>x.natalFunctionMapping.functionId='menh',x=>x.publication='RELEASED']) {
  const x=structuredClone(b); edit(x); assert.equal(validateTemporalCanonicalBinding(x,h,r).valid,false);
 }
 assert.equal(validateTemporalCanonicalBinding(b,h,req(date(2029))).valid,false); assert.equal(validateTemporalCanonicalBinding(buildTemporalCanonicalBinding(h,req(date(2029))),h,req(date(2041))).valid,false); assert.equal(validateTemporalCanonicalBinding(b,handle('F02-F03-PT'),r).valid,false);
 const missing=buildTemporalCanonicalBinding(h,req(null)); assert.equal(missing.availability,'NOT_EVALUABLE'); assert.deepEqual(missing.operands,[]);
 const wrong=req(date(2024)); wrong.sourceProfileId='P7-C-IZTRO'; assert.throws(()=>buildTemporalCanonicalBinding(h,wrong),/UNSUPPORTED_TEMPORAL_CANONICAL_BINDING/); assert.equal(validateTemporalCanonicalBinding(b,h,wrong).valid,false);
 assert.equal(validateTemporalCanonicalBinding(b,{},r).valid,false);
});
test('Tết boundary preserves distinct validated viewing years and pointer branches', () => {
 const h=handle('REF001'); for(const [d,y,p] of [[date(2024,2,9),2023,3],[date(2024,2,10),2024,4]]) {
  const b=buildTemporalCanonicalBinding(h,req(d)); assert.equal(b.identity.period.viewingLunarYear,y); assert.equal(b.operands[0].value,p);
 }
});
test('synthetic status and Rule E contract delegates to existing V3 primitives', () => {
 for(const [condition,exclusion,missing,expected] of [['MATCH','NO_MATCH',true,'NOT_EVALUABLE'],['NO_MATCH','MATCH',false,'DOES_NOT_APPLY'],['UNRESOLVED','MATCH',false,'EXCLUDED'],['UNRESOLVED','NO_MATCH',false,'UNRESOLVED'],['MATCH','UNRESOLVED',false,'UNRESOLVED'],['MATCH','NO_MATCH',false,'APPLIES']]) assert.equal(classifyApplicability(condition,exclusion,missing),expected);
 assert.equal(resolveRuleE('APPLIES',[{peerEffect:'LIVE_PEER',result:'UNRESOLVED'}]),'CONTESTED');
 assert.equal(resolveRuleE('APPLIES_UNDER_CONVENTION',[{peerEffect:'LIVE_PEER',result:'APPLIES'}]),'CONTESTED');
 assert.equal(resolveRuleE('APPLIES',[{peerEffect:'NONE',result:'APPLIES'}]),'APPLIES');
});
test('isolated source and retained span drift or deletion fails closed on every rederivation', async () => {
 const { mkdtempSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, rmSync } = await import('node:fs');
 const { tmpdir } = await import('node:os'); const { join, dirname } = await import('node:path'); const { fileURLToPath, pathToFileURL } = await import('node:url');
 const root=fileURLToPath(new URL('../../',import.meta.url)), tmp=mkdtempSync(join(tmpdir(),'aa-source-'));
 const module='backend/src/knowledge/semantics/interpretationV3/temporalCanonicalProposal.js';
 try {
  mkdirSync(dirname(join(tmp,module)),{recursive:true}); writeFileSync(join(tmp,'package.json'),'{"type":"module"}');
  const url=pathToFileURL(join(root,module)); let source=readFileSync(url,'utf8');
  for(const rel of ['../../stars/starContent.js','../plainSnapshot.js','./temporalClauseContract.js','./temporalContext.js']) source=source.replace(`'${rel}'`,`'${new URL(rel,url).href}'`);
  writeFileSync(join(tmp,module),source);
  const p=prepareTemporalCanonicalProposal('P7-T01'); const paths=[...Object.keys(p.sourcePins),...p.sourceBinding.sourceRecords.map(r=>r.path)];
  for(const path of new Set(paths)) {mkdirSync(dirname(join(tmp,path)),{recursive:true});writeFileSync(join(tmp,path),readFileSync(join(root,path)));}
  const isolated=await import(pathToFileURL(join(tmp,module)).href); assert.equal(isolated.validateTemporalCanonicalProposal(isolated.prepareTemporalCanonicalProposal('P7-T01')).valid,true);
  for(const path of new Set(paths)) {const target=join(tmp,path), original=readFileSync(target); writeFileSync(target,Buffer.concat([original,Buffer.from('tampered')])); assert.throws(()=>isolated.prepareTemporalCanonicalProposal('P7-T01')); unlinkSync(target); assert.throws(()=>isolated.prepareTemporalCanonicalProposal('P7-T01')); writeFileSync(target,original);}
 } finally {rmSync(tmp,{recursive:true,force:true});}
});

test('W1 repeated phrase cannot replace the exact source-bound occurrence', async () => {
 const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import('node:fs');
 const { tmpdir } = await import('node:os'); const { join, dirname } = await import('node:path'); const { fileURLToPath, pathToFileURL } = await import('node:url');
 const root=fileURLToPath(new URL('../../',import.meta.url)), tmp=mkdtempSync(join(tmpdir(),'aa-w1-identity-'));
 const module='backend/src/knowledge/semantics/interpretationV3/temporalCanonicalProposal.js';
 const bindingPath='docs/knowledge/research/v3-p7-t01-editorial-candidate/source-binding.authored.json';
 try {
  const proposal=prepareTemporalCanonicalProposal('P7-T01'), w1=proposal.sourceBinding.sourceRecords.find(r=>r.id==='W1-TAISUI');
  assert.deepEqual([w1.path,w1.startLine,w1.endLine,w1.locator,w1.lfSha256,w1.fileSha256], ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',154,157,'冊2 frame35L cols5–8; local L154–157','f5ce7ca215265b9f711b17abb8028843911f862e313fff1def4e9ce4ff923475','5d76db4cf5f4bd57b6dcb47d9dcdbbe94c35691d7af7c70c07e5e75841b26198']);
  const raw=readFileSync(join(root,w1.path),'utf8'), lines=raw.replace(/\r\n/g,'\n').split('\n');
  assert.deepEqual(lines.flatMap((line,i)=>line.includes('禍福尤緊')?[i+1]:[]),[145,156]);
  assert.equal(sha256Hex(raw),w1.fileSha256); assert.equal(lines.slice(153,157).join('\n'),w1.retainedText); assert.equal(sha256Hex(w1.retainedText),w1.lfSha256);
  const alternate=lines.slice(141,146).join('\n'); assert.match(alternate,/禍福尤緊/); assert.match(w1.retainedText,/禍福尤緊/);
  for(const path of new Set([...Object.keys(proposal.sourcePins),...proposal.sourceBinding.sourceRecords.map(r=>r.path)])) {mkdirSync(dirname(join(tmp,path)),{recursive:true});writeFileSync(join(tmp,path),readFileSync(join(root,path)));}
  mkdirSync(dirname(join(tmp,module)),{recursive:true}); writeFileSync(join(tmp,'package.json'),' {"type":"module"}');
  const url=pathToFileURL(join(root,module)); let source=readFileSync(url,'utf8');
  for(const rel of ['../../stars/starContent.js','../plainSnapshot.js','./temporalClauseContract.js','./temporalContext.js']) source=source.replace(`'${rel}'`,`'${new URL(rel,url).href}'`);
  const originalBinding=readFileSync(join(root,bindingPath),'utf8');
  async function rederive(edit, suffix) {
   const binding=JSON.parse(originalBinding), record=binding.sourceRecords.find(r=>r.id==='W1-TAISUI'); edit(record);
   const serialized=JSON.stringify(binding,null,2)+'\n'; writeFileSync(join(tmp,bindingPath),serialized);
   // Re-pin only the private test copy so the source-identity checks themselves are exercised.
   writeFileSync(join(tmp,module),source.replace(proposal.sourcePins[bindingPath],sha256Hex(serialized)));
   return import(`${pathToFileURL(join(tmp,module)).href}?case=${suffix}`);
  }
  const baseline=await rederive(()=>{},'baseline'); const p=baseline.prepareTemporalCanonicalProposal('P7-T01'); assert.equal(baseline.validateTemporalCanonicalProposal(p).valid,true);
  for(const [label,edit] of [
   ['moved',r=>{r.startLine=142;r.endLine=146;}],
   ['substituted',r=>{r.retainedText=alternate;r.lfSha256=sha256Hex(alternate);}],
   // All local span fields agree with the earlier occurrence; inherited W1-TAISUI identity still differs.
   ['coherent alternate',r=>{r.startLine=142;r.endLine=146;r.locator='冊2 frame35R cols5–9; local L142–146';r.retainedText=alternate;r.lfSha256=sha256Hex(alternate);}]
  ]) {
   const isolated=await rederive(edit,label);
   assert.throws(()=>isolated.prepareTemporalCanonicalProposal('P7-T01'),/TEMPORAL_CANONICAL_SOURCE_PIN_MISMATCH/,label);
   assert.equal(isolated.validateTemporalCanonicalProposal(p).valid,false,label);
  }
 } finally {rmSync(tmp,{recursive:true,force:true});}
});

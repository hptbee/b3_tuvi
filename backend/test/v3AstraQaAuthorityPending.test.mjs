// OD-REV-ASTRA-QA-01: test-only listed reports, never a real QA registration, decision or revision.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {qaFindingProblem,qaFindingReportPath,RECORDED_V3_QA_FINDINGS} from '../src/knowledge/v3Release/v3Revisions.js';

const sourceUrl=new URL('../src/knowledge/v3Release/v3Revisions.js',import.meta.url);
const LIBRARY='v3-interpretation-units';
const STAR='v3u-TEST-ONLY-NEVER-REGISTER';
const DIGEST='a'.repeat(64);
const MARKER='export const RECORDED_V3_QA_FINDINGS=Object.freeze({';
const sha=t=>createHash('sha256').update(t.replaceAll('\r\n','\n'),'utf8').digest('hex');
const exactAstra=['gpt-6.2-astra','gpt-6.3-astra','gpt-6-astra'];
const legacy=['claude-opus-5-5','claude-fable-5-1','gemini-4-carbon-high','gemini-4-hydrogen-high','gemini-4-carbon-medium'];

function report(model,extraReviewer={},extra={}){
 return {schema:'b3.v3-qa-finding/1',libraryId:LIBRARY,starId:STAR,reviewedDigest:DIGEST,verdict:'defect_confirmed',
  findings:[{defect:'SYNTHETIC test fixture only',evidence:'No real evidence: test-only',severity:'MEDIUM'}],
  reviewer:{kind:'ai-agent',agentId:'fixture-independent-not-a-real-agent',model,...extraReviewer},
  reviewedAt:'2026-12-30T00:00:00Z',...extra};
}

// The real registry is frozen and private to the production validator. To test its model gate *after* the
// report SHA/path/identity checks, load one disposable copy of the actual production module with extra synthetic
// registry entries only. The validator, real imports and legacy registry remain unchanged. Nothing is written
// to the checkout, canonical QA registry, real reports, ledger, artifact or source file.
async function withTestRegistry(cases,check){
 const entries={},texts={};
 for(const [id,r] of cases){
  const star='v3u-'+Buffer.from('SYNTHETIC-NEVER-REGISTER:'+id).toString('base64url');
  const text=(typeof r==='string'?r:JSON.stringify(r)+'\n').replaceAll(STAR,star);
  const reportPath=qaFindingReportPath(star,DIGEST);
  entries[id]={starId:star,reviewedDigest:DIGEST,reportPath,reportSha256:sha(text)};
  texts[reportPath]=text;
 }
 let source=fs.readFileSync(sourceUrl,'utf8');
 assert.equal(source.split(MARKER).length,2,'must insert only at the existing frozen registry declaration');
 // Keep module dependencies real: resolving relative specifiers from the production file's directory.
 let imports=0;
 source=source.replace(/^(import\s+[^\n]+?\s+from\s+')((?:\.\.\/|\.\/)[^']+)(';\s*)$/gm,
  (_m,prefix,spec,suffix)=>{imports++;return prefix+new URL(spec,sourceUrl).href+suffix;});
 assert.equal(imports,4,'verify all four original relative imports were redirected to their real files');
 source=source.replace(MARKER,MARKER+'\n'+Object.entries(entries).map(([id,e])=>JSON.stringify(id)+':Object.freeze('+JSON.stringify(e)+'),').join('\n')+'\n');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-qa-synthetic-'));
 try{
  const modulePath=path.join(dir,'qa-test-only.mjs');
  fs.writeFileSync(modulePath,source);
  const isolated=await import(pathToFileURL(modulePath).href);
  await check(isolated.qaFindingProblem,entries,texts);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}

test('Astra QA owner record names precisely three pending models; exact SHA synthetic reports cannot activate them',async()=>{
 const decision=fs.readFileSync(new URL('../../docs/planning/adoption/OD-REV-ASTRA-QA-01.decision.md',import.meta.url),'utf8');
 assert.match(decision,/NOT an active QA registration or a QA finding/);
 const rows=[...decision.matchAll(/^\| `(gpt-[^`]+)` \|.*Pending \/ not registered \/ not operational \|$/gm)].map(m=>m[1]);
 assert.deepEqual(rows,exactAstra);
 const cases=[];
 for(const model of exactAstra){
  cases.push([model+'-no-receipt',report(model)]);
  cases.push([model+'-domain-role',report(model,{role:'AI_DELEGATED_DOMAIN_DECISION',receipt:'synthetic domain receipt'})]);
  cases.push([model+'-editorial-role',report(model,{role:'ai_editorial_verification',receipt:'synthetic editorial receipt'})]);
  // Even plausible strings in a manufactured receipt cannot activate pending models.
  cases.push([model+'-self-claimed-qa',report(model,{role:'qa',receipt:{taskId:'fixture',state:'completed',executedModel:model}})]);
 }
 for(const model of ['gpt-6.4-astra','gpt-6.*-astra','gpt-6.3-astra-high','gpt-6.3-astra ','Astra']){
  cases.push([model,report(model)]);
 }
 for(const model of legacy)cases.push([model,report(model)]);
 await withTestRegistry(cases,(validate,entries,texts)=>{
  for(const [id] of cases){
   assert.equal(qaFindingProblem(id,texts),'V3_QA_FINDING_UNKNOWN','synthetic entry is never in the real registry');
   assert.equal(sha(texts[entries[id].reportPath]),entries[id].reportSha256);
   assert.equal(validate(id,texts),legacy.includes(id)?null:'V3_QA_FINDING_REPORT_MISMATCH',id);
  }
 });
});

test('legacy SHA-bound QA report controls still reject missing, changed, misbound, non-confirming and future data',async()=>{
 const m='gemini-4-carbon-high';
 const cases=[
  ['positive',report(m)],['digest-other',report(m,{},{reviewedDigest:'b'.repeat(64)})],
  ['star-other',report(m,{},{starId:'v3u-OTHER'})],['library-other',report(m,{},{libraryId:'other-library'})],
  ['empty-findings',report(m,{},{findings:[]})],['not-confirmed',report(m,{},{verdict:'defect_not_confirmed'})],
  ['future',report(m,{},{reviewedAt:'2999-01-01T00:00:00Z'})],['not-agent',report(m,{kind:'human'})],
  ['missing-agent',report(m,{agentId:''})],['missing-model',report(undefined)],
  ['duplicate-key',JSON.stringify(report(m)).replace('{"schema":','{"schema":"b3.v3-qa-finding/1","schema":')],
 ];
 await withTestRegistry(cases,(validate,entries,texts)=>{
  assert.equal(validate('positive',texts),null);
  assert.equal(validate('positive',{}),'V3_QA_FINDING_REPORT_MISSING');
  const p=entries.positive.reportPath;
  assert.equal(validate('positive',{...texts,[p]:texts[p]+' '}),'V3_QA_FINDING_REPORT_MISMATCH','changing even whitespace changes bound bytes');
  for(const [id] of cases.slice(1))assert.equal(validate(id,texts),'V3_QA_FINDING_REPORT_MISMATCH',id);
 });
});

test('an actual historical Carbon High QA report remains accepted by the unchanged real registry',()=>{
 const id='V3-QA-1562',e=RECORDED_V3_QA_FINDINGS[id];
 const reportText=fs.readFileSync(new URL('../../'+e.reportPath,import.meta.url),'utf8');
 assert.equal(JSON.parse(reportText).reviewer.model,'gemini-4-carbon-high');
 assert.equal(sha(reportText),e.reportSha256);
 assert.equal(qaFindingProblem(id,{[e.reportPath]:reportText}),null);
});

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {HERE,read,fixtures,compare} from './derive.mjs';
const ROOT=resolve(HERE,'../../../..'),sha=b=>createHash('sha256').update(b).digest('hex');
export function audit({contract=read('contract.json'),sources=read('sources.json'),expected=read('fixtures.json'),observed=read('evidence/engine-observed.json'),pins=read('input-pins.json')}={}){
 assert.equal(contract.classification,'UNRESOLVED_SOURCE_AUTHORITY');
 assert.equal(contract.legacyAuthority,'UNRECOVERED');
 for(const k of ['confirmedUniversalImplementationDefect','authenticatedLegacySchool','defaultChanged','releaseAuthorized','ownerDecisionMade','issueClosureRecommended'])assert.equal(contract[k],false,k);
 assert.deepEqual(contract.sourceTable,[9,10,7,4,5,6,8,3,11,2]);assert.deepEqual(contract.legacyTable,[9,10,7,8,5,6,3,4,11,2]);assert.deepEqual(contract.disputedStemIndices,[3,6,7]);assert.equal(contract.indexing,'TY_ZERO_BASED');
 for(const p of pins)assert.equal(sha(readFileSync(resolve(ROOT,p.path))),p.sha256,p.path);
 assert.deepEqual(expected,fixtures());assert.equal(new Set(expected.map(x=>x.stem)).size,10);
 const t1=sources.find(x=>x.id==='T1');assert(t1);const lines=readFileSync(resolve(ROOT,t1.path),'utf8').trimEnd().split('\n');assert.equal(sha(Buffer.from(lines.slice(t1.startLine-1,t1.endLine).join('\n'))),t1.lfSha256);
 assert(lines.includes('Cung Dậu Tuất Mùi Thìn Tỵ Ngọ Thân Mão Hợi Dần'));
 assert.equal(sources.length,8);assert.equal(new Set(sources.map(x=>x.id)).size,8);
 for(const s of sources){
  assert.equal(s.authentication,'UNRESOLVED');
  if(s.table)assert.deepEqual(s.table,contract.sourceTable,s.id);
  if(s.excerpt){const b=readFileSync(HERE+s.excerpt);assert.equal(sha(b),s.excerptSha256);if(s.table){const terms=b.toString().split(/\s+/).filter(x=>contract.branchOrder.includes(x));assert.deepEqual(terms.slice(0,10).map(x=>contract.branchOrder.indexOf(x)),contract.sourceTable);}}
  if(/^WS[123]$/.test(s.id)){assert.equal(s.table,null);assert.equal(s.searchTerms['流霞'],0);assert.equal(s.conclusion,'NO_LUU_HA_TABLE_LOCATED_IN_THIS_BOUNDED_TRANSCRIPTION');}
 }
 const lineage=read('lineage.json');for(const [c,files] of Object.entries(lineage.commits))for(const f of files)assert.equal(sha(execFileSync('git',['show',c+':'+f.path],{cwd:ROOT})),f.sha256);
 const initial=execFileSync('git',['show','aae34c8e9357475bdbe567a8507a1b06dd1e99bd:backend/src/engine/tuviRules.mjs'],{cwd:ROOT,encoding:'utf8'});assert(initial.includes('{ 0: 10, 1: 11, 2: 8, 3: 9, 4: 6, 5: 7, 6: 4, 7: 5, 8: 12, 9: 3 }'));
 assert.equal(observed.evidenceClass,'ENGINE_CAST');assert.equal(observed.baseline,contract.baseline);assert.equal(observed.expectationFileSha256,sha(readFileSync(HERE+'fixtures.json')));
 for(const p of observed.enginePins)assert.equal(sha(readFileSync(resolve(ROOT,p.path))),p.sha256,p.path);
 assert.equal(observed.fixtures.length,10);assert.equal(new Set(observed.fixtures.map(o=>o.fixtureId)).size,10);
 const results=expected.map(f=>{const o=observed.fixtures.find(o=>o.fixtureId===f.id);assert(o);const r=compare(f,o);assert.notEqual(r.status,'INPUT_NOT_EVALUABLE');assert.equal(o.branch,contract.legacyTable[f.stem]);return r;});
 assert.deepEqual(results.filter(r=>r.status==='SOURCE_PROFILE_DISCREPANCY').map(r=>r.stem),[3,6,7]);return results;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){const rows=audit();console.log(JSON.stringify({fixtures:rows.length,matches:rows.filter(x=>x.status==='MATCH').length,discrepancies:rows.filter(x=>x.status==='SOURCE_PROFILE_DISCREPANCY'),classification:'UNRESOLVED_SOURCE_AUTHORITY'}));}

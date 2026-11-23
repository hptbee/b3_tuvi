// Current-head successor-aware source regression; frozen checkpoint tests remain unchanged.
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {getStarById} from '../../backend/src/engine/starCatalog.js';
const root=new URL('../../',import.meta.url),read=p=>JSON.parse(fs.readFileSync(new URL(p,root),'utf8'));
const basePath='docs/knowledge/research/chinhtinh-remaining-cells/remaining-cells.json';
const base=read(basePath),successor=read('docs/knowledge/research/chinhtinh-remaining-cells-2/successor-rows.json');
const artifact=read('backend/src/knowledge/v3Release/v3-release.v1.json');
const j2=fs.readFileSync(new URL('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',root),'utf8').split(/\r?\n/);
const cellOf=id=>{const p=id.split(':');return p[0]==='M3'?`${p[1]}:${p[2]}`:`${p[2]}:${p[1]}`;};
function effective(s){
 assert.equal(s.schema,'b3.chinhtinh-remaining-cells-successor/1');assert.equal(s.scope,'RESEARCH_ONLY');assert.equal(s.supersedes,basePath);
 const released=new Map(artifact.candidates.filter(c=>c.publication==='released').map(c=>[Buffer.from(c.candidateId.slice(4),'base64url').toString(),c]));
 const rows=new Map(base.cells.map(r=>[r.cell,r])),seen=new Set();
 assert(s.cells.some(r=>r.cell==='huynh_de:that_sat'),'missing registered source successor');
 for(const r of s.cells){
  assert(!seen.has(r.cell),'duplicate successor');seen.add(r.cell);
  const old=rows.get(r.cell);assert(old,'unknown predecessor');
  assert.equal(r.previousOutcome,old.outcome);assert(old.blockers.some(b=>b.type===r.previousBlocker),'wrong predecessor blocker');
  assert.equal(r.outcome,'RELEASED');assert.deepEqual(r.blockers,[]);
  assert(released.has(r.unitId),'successor is not canonically released');assert.equal(cellOf(r.unitId),r.cell,'wrong-record successor');
  assert(Number.isInteger(r.j2Line)&&typeof r.verbatim==='string'&&r.verbatim.length>0);
  const norm=x=>x.replace(/[…\s]/g,'');assert(norm(j2[r.j2Line-1]??'').includes(norm(r.verbatim)),'source span mismatch');
  rows.set(r.cell,r);
 }
 for(const r of rows.values()){
  if(r.outcome==='RELEASED')assert(released.has(r.unitId),`${r.cell}: released identity mismatch`);
  // A later governed artifact can release a historical BLOCKED row (e.g. the R15 correction).
  // Publication comes from that artifact, never from this historical source disposition.
 }
 return [...rows.values()];
}
test('current source matrix applies validated successors without changing frozen history',()=>{
 for(const file of ['chinhtinh-remaining-cells/validate-remaining-cells.mjs','chinhtinh-remaining-cells-2/validate-successor-rows.mjs'])execFileSync(process.execPath,[fileURLToPath(new URL('docs/knowledge/research/'+file,root))],{stdio:'pipe'});
 const rows=effective(successor);
 const releasedCells=new Set(artifact.candidates
  .filter(c=>c.publication==='released'&&getStarById(c.publicContent.starId)?.category==='chinh_tinh')
  .map(c=>`${c.publicContent.palace}:${c.publicContent.starId}`));
 assert.equal(rows.filter(r=>!releasedCells.has(r.cell)).length,168-releasedCells.size);
 assert.equal(rows.find(r=>r.cell==='huynh_de:that_sat').outcome,'RELEASED');
 assert.equal(base.cells.find(r=>r.cell==='huynh_de:that_sat').outcome,'BLOCKED');
});
test('missing, forged, cross-record and source-corrupted successors fail closed',()=>{
 for(const change of [s=>s.cells=[],s=>s.cells.push(structuredClone(s.cells[0])),s=>s.cells[0].previousBlocker='D-3',s=>s.cells[0].unitId='P2:tu_vi:dien_trach:1',s=>s.cells[0].verbatim+='偽',s=>s.scope='RELEASED']){
  const s=structuredClone(successor);change(s);assert.throws(()=>effective(s));
 }
});

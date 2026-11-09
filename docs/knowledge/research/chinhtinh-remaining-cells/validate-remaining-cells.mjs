// Validates the remaining-cells blocker table: schema, one row per uncovered cell, verbatim J2 quotes, allowed blocker types.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const here=dirname(fileURLToPath(import.meta.url));
const src=readFileSync(join(here,'../juan2-palace/foundational-family-packet/derived-juan2.txt'),'utf8');
assert.equal(createHash('sha256').update(src).digest('hex'),'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
const L=src.split(/\r?\n/);
const t=JSON.parse(readFileSync(join(here,'remaining-cells.json'),'utf8'));
assert.equal(t.schema,'b3.chinhtinh-remaining-cells/1');
assert.equal(t.scope,'RESEARCH_ONLY');
const TYPES=new Set(['D-1','D-3','HAO_KHONGVONG_IDENTITY','UNDEFINED_SET','KIEN_ZONE','MID_ENTRY_TAIL','H5_J2_604','TAT_ACH_J2_664','RECIPROCAL_CONTRADICTION','NO_ENTRY']);
const seen=new Set();const norm=(s)=>s.replace(/[…\s]/g,'');
for(const r of t.cells){
  assert.match(r.cell,/^[a-z_]+:[a-z_]+$/);assert(!seen.has(r.cell),`dup ${r.cell}`);seen.add(r.cell);
  assert(['RELEASED','BLOCKED'].includes(r.outcome),r.cell);
  if(r.outcome==='RELEASED'){assert(r.unitId,r.cell);continue;}
  assert(r.blockers.length>0,`${r.cell} has no blocker`);
  for(const b of r.blockers){
    assert(TYPES.has(b.type)||/^OTHER:[A-Z0-9_-]+$/.test(b.type),`${r.cell} type ${b.type}`);
    if(b.j2Line&&b.verbatim&&!b.verbatim.startsWith('(')){
      for(const part of b.verbatim.split('…').map(norm).filter(Boolean))assert(norm(L[b.j2Line-1]).includes(part),`${r.cell} J2:${b.j2Line} ${part}`);
    }
  }
}
console.log(`remaining-cells PASS (${t.cells.length} cells)`);

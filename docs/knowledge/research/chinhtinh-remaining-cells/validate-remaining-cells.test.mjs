// Runs the remaining-cells validator and cross-checks RELEASED rows and BLOCKED rows against the release artifact.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const out=execFileSync(process.execPath,[join(here,'validate-remaining-cells.mjs')],{encoding:'utf8'});
assert.match(out,/remaining-cells PASS/);
const t=JSON.parse(readFileSync(join(here,'remaining-cells.json'),'utf8'));
const art=JSON.parse(readFileSync(join(here,'../../../../backend/src/knowledge/v3Release/v3-release.v1.json'),'utf8'));
const released=new Set(art.candidates.filter((c)=>c.publication==='released').map((c)=>Buffer.from(c.candidateId.slice(4),'base64url').toString()));
const cellOf=(u)=>{const p=u.split(':');return p[0]==='M3'?`${p[1]}:${p[2]}`:`${p[2]}:${p[1]}`;};
const relCells=new Set([...released].map(cellOf));
for(const r of t.cells){
  if(r.outcome==='RELEASED')assert(released.has(r.unitId),`${r.cell} unit ${r.unitId} not released`);
  else assert(!relCells.has(r.cell),`${r.cell} is released in the artifact but marked BLOCKED`);
}
console.log('remaining-cells test PASS');

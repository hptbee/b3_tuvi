#!/usr/bin/env node
// Validates the successor rows: each replaces an existing frozen row, quotes J2 verbatim, and a RELEASED row names a unit that is
// RELEASED in backend/src/knowledge/v3Release/v3-release.v1.json.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const json=p=>JSON.parse(readFileSync(ROOT+p,'utf8'));
const s=json('docs/knowledge/research/chinhtinh-remaining-cells-2/successor-rows.json'),base=json(s.supersedes);
const j2=readFileSync(ROOT+'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt','utf8').replaceAll('\r\n','\n').split('\n');
const rel=JSON.stringify(json('backend/src/knowledge/v3Release/v3-release.v1.json'));
const tok=id=>'v3u-'+Buffer.from(id).toString('base64url');
const problems=[];
for(const r of s.cells){
 const old=base.cells.find(c=>c.cell===r.cell);
 if(!old||old.outcome!==r.previousOutcome)problems.push(`${r.cell}: no matching frozen row`);
 if(!j2[r.j2Line-1]?.includes(r.verbatim))problems.push(`${r.cell}: verbatim not in J2:${r.j2Line}`);
 if(r.outcome==='RELEASED'&&!new RegExp(`"candidateId":"${tok(r.unitId)}"[^}]*"publication":"released"`).test(rel))problems.push(`${r.cell}: ${r.unitId} not released`);
}
for(const p of problems)console.error(p);
if(problems.length)process.exit(1);
console.log(`chinhtinh-remaining-cells-2: OK (${s.cells.length} successor rows)`);

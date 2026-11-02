#!/usr/bin/env node
// Validates the J2:219 relation and witness successors against the frozen Wave 2B packet. Read-only.
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..','..','..','..');
const read=p=>readFileSync(resolve(ROOT,p),'utf8').replaceAll('\r\n','\n');
const {applyWave2RelationSuccessors,applyWave2WitnessSuccessors}=await import(pathToFileURL(resolve(ROOT,'backend/src/knowledge/semantics/interpretationV3/wave2Sources.js')).href);
export function validateSuccessor(){
    const doc=JSON.parse(read('docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json'));
    const rel=JSON.parse(read('backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json'));
    const wit=JSON.parse(read('backend/src/knowledge/semantics/interpretationV3/wave2-witness-successors.v1.json'));
    const problems=[];
    if(rel.reviewState!=='PROPOSED_NOT_REVIEWED'&&!rel.review)problems.push('reviewState');
    if(rel.source.startLine!==219||rel.source.lfSha256!=='85c192f7b7ce6c6fd4ff713362c3891c02f701e8e4cfd381c6968b796e0731d5')problems.push('J2:219 span');
    const ids=new Set(doc.units.map(u=>u.unitId));
    const merged=applyWave2RelationSuccessors({relations:doc.relations},rel,ids);
    for(const s of rel.successors)if(s.peerEffect!=='LIVE_PEER'||s.relationStatus!=='UNRESOLVED')problems.push(`not an unresolved peer: ${s.id}`);
    const pairs=rel.successors.map(s=>`${s.left.split(':').pop()}~${s.right.split(':').pop()}`);
    for(const must of ['15b~09','15b~05','15b~13','14b~05','14b~13'])if(!pairs.includes(must))problems.push(`missing ${must}`);
    if(pairs.includes('14b~09'))problems.push('14b~09 is an open review question, not recorded');
    applyWave2WitnessSuccessors([doc],wit);
    const add=wit.successors.find(s=>s.op==='add'&&s.unitId==='M3:menh:liem_trinh:09');
    if(!add||!['Mão','Dậu'].includes(add.witness.requiredFacts.palaces[0].branch)||add.witness.expected!=='APPLIES')problems.push('09 Mão/Dậu positive witness');
    return {ok:problems.length===0,problems,relations:merged.relations.length,successors:rel.successors.length,witnessSuccessors:wit.successors.length};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const r=validateSuccessor();console.log(JSON.stringify(r));if(!r.ok)process.exit(1);}

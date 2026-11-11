// Read-only diagnosis of one immutable historical edge; never an authority loader or correction.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {parseAdoptionPins,ADOPTION_PINS_PATH} from '../../backend/src/knowledge/semantics/domainContracts/authority.js';
export const EDGE=Object.freeze({before:'a308a979199c185172c22283c2a78bf894998516',after:'4bff42f06779692a8271aeeeec254842f983ba50',record:'docs/planning/adoption/M3-D1-D6.ai-delegated.json'});
const hash=text=>createHash('sha256').update(text.replaceAll('\r\n','\n')).digest('hex');
export function diagnoseEdge({beforePins,afterPins,beforeRecord,afterRecord}){
 const before=parseAdoptionPins(beforePins),after=parseAdoptionPins(afterPins);
 assert(before&&after,'pin evidence must be strict unique SHA-256 arrays');
 assert(typeof beforeRecord==='string'&&beforeRecord.length&&typeof afterRecord==='string'&&afterRecord.length,'both record versions are required');
 for(const raw of [beforeRecord,afterRecord]){const value=parseStrictJson(raw);assert(value&&typeof value==='object'&&!Array.isArray(value),'record evidence must be a JSON object');}
 const removed=before.filter(pin=>!after.includes(pin)),added=after.filter(pin=>!before.includes(pin));
 const beforeSha256=hash(beforeRecord),afterSha256=hash(afterRecord);
 return {scope:'READ_ONLY_DIAGNOSTIC_NO_AUTHORITY',edge:EDGE,removedPins:removed,addedPins:added,record:{beforeSha256,afterSha256,changed:beforeSha256!==afterSha256},appendOnly:removed.length===0};
}
export function auditHistory(root=fileURLToPath(new URL('../../',import.meta.url))){
 const read=(sha,path)=>execFileSync('git',['-C',root,'show',`${sha}:${path}`],{encoding:'utf8',maxBuffer:2**20});
 return diagnoseEdge({beforePins:read(EDGE.before,ADOPTION_PINS_PATH),afterPins:read(EDGE.after,ADOPTION_PINS_PATH),beforeRecord:read(EDGE.before,EDGE.record),afterRecord:read(EDGE.after,EDGE.record)});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const report=auditHistory();console.log(JSON.stringify(report,null,2));
 if(!report.appendOnly||report.record.changed)process.exitCode=1;
}

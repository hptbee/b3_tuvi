// Validates the P5 input re-binding: the successor differs from the frozen predecessor only in the declared pins,
// every pin matches the current file, and Reference Chart 001's Lưu Hà cell is the same in both tables.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DIR,OUTPUT,currentHash,rebind,serialize,spec,text} from './build.mjs';

const PREDECESSOR='docs/knowledge/research/v3-p5-ref001-whole-chart/chart-synthesis.json';
function leafDiff(a,b,path='',out=[]){
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
  for(const k of new Set([...Object.keys(a),...Object.keys(b)]))leafDiff(a[k],b[k],`${path}/${k}`,out);
 }else if(a!==b)out.push(path);
 return out;
}
const pointer=(value,ptr)=>ptr.split('/').slice(1).reduce((v,k)=>{if(!v||!Object.hasOwn(v,k))throw Error('POINTER_MISSING '+ptr);return v[k];},value);
export function validate({committed,s,predecessor,hashOf=currentHash,readJson=path=>JSON.parse(text(path))}){
 if(s.schemaVersion!=='b3.v3-p5-input-rebind/1'||s.decision!=='OD-CALC-LH-01/v1'||s.hashMethod!=='LF_TEXT_UTF8')throw Error('SPEC_IDENTITY');
 if(s.predecessor.path!==PREDECESSOR)throw Error('PREDECESSOR_PATH');
 if(JSON.stringify(s.reboundFields)!==JSON.stringify(['inputs[].sha256','calculationAudit[].sha256']))throw Error('REBOUND_FIELDS');
 if(!s.rebound.length||s.rebound.some(r=>typeof r.reason!=='string'||!r.reason.trim()))throw Error('REBOUND_REASON');
 const expected=rebind(predecessor,s,hashOf);
 if(committed!==serialize(expected))throw Error('STALE_OR_EDITED_SUCCESSOR');
 const before=JSON.parse(predecessor),after=JSON.parse(committed),paths=new Set(s.rebound.map(r=>r.path));
 const allowed=['inputs','calculationAudit'].flatMap(k=>before[k].flatMap((row,i)=>paths.has(row.path)?[`/${k}/${i}/sha256`]:[]));
 if(JSON.stringify(leafDiff(before,after).sort())!==JSON.stringify(allowed.sort()))throw Error('UNDECLARED_DIFFERENCE');
 for(const pin of after.inputs)if(hashOf(pin.path)!==pin.sha256)throw Error('INPUT_PIN_MISMATCH '+pin.path);
 const stem=pointer(readJson(s.ref001Invariance.reference),s.ref001Invariance.stemPointer),table=readJson(s.ref001Invariance.tableContract);
 if(!Number.isInteger(stem)||stem<0||stem>9)throw Error('REF001_STEM');
 if(table.sourceTable[stem]!==table.legacyTable[stem]||table.disputedStemIndices.includes(stem))throw Error('REF001_CELL_CHANGED');
 return {rebound:s.rebound.length,changedFields:allowed.length,ref001Stem:stem};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const s=spec();
 console.log(JSON.stringify(validate({committed:text(DIR+'/'+OUTPUT),s,predecessor:text(s.predecessor.path)})));
}

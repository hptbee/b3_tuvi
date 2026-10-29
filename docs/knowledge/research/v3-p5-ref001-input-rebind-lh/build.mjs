// Successor of the frozen P5 packet: copies its chart synthesis and re-binds only the declared input pins.
// The frozen predecessor is read, never rewritten.
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export const HERE=dirname(fileURLToPath(import.meta.url));
export const ROOT=resolve(HERE,'../../../..');
export const DIR=relative(ROOT,HERE).replaceAll('\\','/');
export const OUTPUT='chart-synthesis.json';
export const sha=text=>createHash('sha256').update(text).digest('hex');
export const serialize=x=>JSON.stringify(x,null,2)+'\n';
export const text=path=>readFileSync(resolve(ROOT,path),'utf8').replaceAll('\r\n','\n');
export const spec=()=>JSON.parse(text(DIR+'/rebind.json'));
export const currentHash=path=>sha(text(path));
/** Returns the predecessor document with exactly the declared pins replaced by the current file hashes. */
export function rebind(predecessorText,s=spec(),hashOf=currentHash){
 if(sha(predecessorText)!==s.predecessor.sha256)throw Error('PREDECESSOR_PIN_MISMATCH');
 const doc=JSON.parse(predecessorText),seen=new Set();
 for(const r of s.rebound){
  if(seen.has(r.path))throw Error('DUPLICATE_REBOUND_PATH '+r.path);seen.add(r.path);
  const pin=doc.inputs.find(p=>p.path===r.path);
  if(!pin||pin.sha256!==r.previousSha256)throw Error('PREVIOUS_PIN_MISMATCH '+r.path);
  const next=hashOf(r.path);if(next===r.previousSha256)throw Error('REBOUND_FILE_UNCHANGED '+r.path);
  for(const row of [...doc.inputs,...doc.calculationAudit])if(row.path===r.path)row.sha256=next;
 }
 return doc;
}
export const build=(s=spec())=>rebind(text(s.predecessor.path),s);
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const content=serialize(build());
 if(process.argv.includes('--check')){if(text(DIR+'/'+OUTPUT)!==content)throw Error('Stale '+OUTPUT);}
 else writeFileSync(resolve(HERE,OUTPUT),content);
}

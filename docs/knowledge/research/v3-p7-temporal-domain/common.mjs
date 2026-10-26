import {readFileSync} from 'node:fs';
import {dirname, resolve, relative, isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
export const HERE=dirname(fileURLToPath(import.meta.url)), ROOT=resolve(HERE,'../../../..');
export const sha=s=>createHash('sha256').update(s).digest('hex');
export const json=v=>JSON.stringify(v,null,2)+'\n';
export function file(path){const p=resolve(ROOT,path),r=relative(ROOT,p);if(r.startsWith('..')||isAbsolute(r))throw Error('unsafe path');return readFileSync(p,'utf8').replace(/\r\n/g,'\n');}
export const read=p=>JSON.parse(file(p));
export const local=n=>JSON.parse(readFileSync(resolve(HERE,n),'utf8'));
export function pointer(value,p){if(p==='')return value;if(!p.startsWith('/'))throw Error('pointer');for(const raw of p.slice(1).split('/')){if(/~(?![01])/u.test(raw))throw Error('pointer escape');const k=raw.replace(/~1/g,'/').replace(/~0/g,'~');if(['__proto__','prototype','constructor'].includes(k)||value===null||typeof value!=='object'||!Object.hasOwn(value,k))throw Error('pointer key');value=value[k];}return value;}
export function checkPins(pins=local('input-pins.json')){if(!pins.length||new Set(pins.map(p=>p.path)).size!==pins.length)throw Error('pin identity');for(const p of pins)if(sha(file(p.path))!==p.lfSha256)throw Error('pin mismatch '+p.path);}
export function sourceText(s){if(!Number.isInteger(s.startLine)||!Number.isInteger(s.endLine)||s.startLine<1||s.endLine<s.startLine)throw Error('source bounds');const lines=file(s.path).split('\n');if(s.endLine>lines.length)throw Error('source bounds');return lines.slice(s.startLine-1,s.endLine).join('\n');}
export function checkSources(sources=local('sources.authored.json')){if(new Set(sources.map(s=>s.id)).size!==sources.length)throw Error('source identity');for(const s of sources)if(sha(sourceText(s))!==s.lfSha256)throw Error('source span '+s.id);}

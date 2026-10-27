import {readFileSync} from 'node:fs';
import {dirname, resolve, relative, isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
export const HERE=dirname(fileURLToPath(import.meta.url)), ROOT=resolve(HERE,'../../../..');
export const sha=value=>createHash('sha256').update(value).digest('hex');
export const json=value=>JSON.stringify(value,null,2)+'\n';
export function file(path){const p=resolve(ROOT,path),r=relative(ROOT,p);if(r.startsWith('..')||isAbsolute(r))throw Error('UNSAFE_PATH');return readFileSync(p,'utf8').replace(/\r\n/g,'\n');}
export function bytes(path){const p=resolve(ROOT,path),r=relative(ROOT,p);if(r.startsWith('..')||isAbsolute(r))throw Error('UNSAFE_PATH');return readFileSync(p);}
export const read=path=>JSON.parse(file(path));
export const local=name=>JSON.parse(readFileSync(resolve(HERE,name),'utf8'));
export function verifyPins(pins){if(!Array.isArray(pins)||!pins.length||new Set(pins.map(p=>p.path)).size!==pins.length)throw Error('PIN_IDENTITIES');for(const p of pins)if(sha(file(p.path))!==p.sha256)throw Error('PIN_MISMATCH:'+p.path);}
export function pointer(value,p){if(p==='')return value;if(typeof p!=='string'||!p.startsWith('/'))throw Error('POINTER');for(const raw of p.slice(1).split('/')){if(/~(?![01])/u.test(raw))throw Error('POINTER');const key=raw.replace(/~1/g,'/').replace(/~0/g,'~');if(['__proto__','prototype','constructor'].includes(key)||value===null||typeof value!=='object'||!Object.hasOwn(value,key))throw Error('POINTER');value=value[key];}return value;}

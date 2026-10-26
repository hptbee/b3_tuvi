import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{dirname,resolve,relative}from'node:path';import{fileURLToPath}from'node:url';
export const HERE=dirname(fileURLToPath(import.meta.url)),ROOT=resolve(HERE,'../../../..'),DIR=relative(ROOT,HERE),PRIOR='docs/knowledge/research/v3-p3-source-fixture-verification';
export const sha=x=>createHash('sha256').update(x).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n';
export function file(path){if(typeof path!=='string'||!['docs/','backend/'].some(p=>path.startsWith(p))||path.includes('\\')||path.split('/').some(p=>!p||p==='.'||p==='..'))throw Error('Unsafe evidence path');return readFileSync(resolve(ROOT,path),'utf8').replaceAll('\r\n','\n');}
export const read=p=>JSON.parse(file(p));
export function checkPins(pins){if(!Array.isArray(pins)||!pins.length||new Set(pins.map(p=>p.path)).size!==pins.length)throw Error('Invalid pin inventory');for(const p of pins)if(sha(file(p.path))!==p.sha256)throw Error('Stale pin: '+p.path);}
export function checkSpans(sources){for(const s of sources){const lines=file(s.path).split('\n');if(!Number.isInteger(s.startLine)||!Number.isInteger(s.endLine)||s.startLine<1||s.endLine<s.startLine||s.endLine>lines.length)throw Error('Bad span');if(sha(lines.slice(s.startLine-1,s.endLine).join('\n')+'\n')!==s.sha256)throw Error('Span digest: '+s.id);}}

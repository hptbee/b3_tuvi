// Private source preparation only. Never imported by the public release gateway.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {compileNatalRelation,prepareNatalRelationUnit,NATAL_RELATION_IDS} from './natalRelationUnit.js';
const pins=JSON.parse(readFileSync(new URL('./natal-relation-pins.v1.json',import.meta.url),'utf8'));
export function loadNatalRelationCorpus(root){
 const read=path=>{if(!/^docs\/(knowledge|tuvi)\/[A-Za-z0-9_./-]+$/.test(path)||path.split('/').some(p=>['.','..',''].includes(p)))throw Error('NATAL_UNSAFE_PATH');
  const data=readFileSync(resolve(root,path));if(data.length>4*1024*1024)throw Error('NATAL_SOURCE_LIMIT');return data.toString('utf8').replaceAll('\r\n','\n');};
 const documents=Object.fromEntries(Object.keys(pins.inputs).map(p=>[p,read(p)]));
 const refs=JSON.parse(documents['docs/knowledge/research/v3-p5-domain-completeness/sources.authored.json']);
 const resolvedSources=refs.map(ref=>{
  if(!ref.pointer)return ref;
  let value=JSON.parse(read(ref.path));for(const token of ref.pointer.slice(1).split('/'))value=value?.[token.replaceAll('~1','/').replaceAll('~0','~')];
  if(createHash('sha256').update(JSON.stringify(value)).digest('hex')!==ref.targetSha256)throw Error('NATAL_SOURCE_POINTER');return value;
 });
 const rows=JSON.parse(documents['docs/knowledge/research/v3-p5-domain-completeness/units.authored.json']);
 const ids=new Set(rows.filter(r=>NATAL_RELATION_IDS.includes(r.proposedId)).flatMap(r=>r.binding.sourceRefs));
 const materials=Object.fromEntries([...new Set(resolvedSources.filter(s=>ids.has(s.id)).map(s=>s.path))].map(path=>[path,read(path)]));
 const context={documents,resolvedSources,materials};
 const entries=NATAL_RELATION_IDS.map(id=>{const unit=compileNatalRelation(id,context),result=prepareNatalRelationUnit(unit,context);if(!result.valid)throw Error('NATAL_PREPARATION_FAILED');return Object.freeze({id,unit,handle:result.handle});});
 return Object.freeze({entries:Object.freeze(entries),context});
}

#!/usr/bin/env node
// Evidence projection only: no chart casting, evaluator invocation or predictions.
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname, resolve, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
export const HERE=dirname(fileURLToPath(import.meta.url));
export const ROOT=resolve(HERE,'../../../..');
export const DIR=relative(ROOT,HERE);
export const P2='docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json';
export const P3='docs/knowledge/research/v3-p3-ref001-interactions/';
export const P4='docs/knowledge/research/v3-p4-ref001-palace-dossiers/';
export const sha=x=>createHash('sha256').update(x).digest('hex');
export const serialize=x=>JSON.stringify(x,null,2)+'\n';
export function file(path){
 if(typeof path!=='string'||!(path.startsWith('docs/')||path.startsWith('backend/src/'))||path.includes('\\')||path.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('Unsafe evidence path');
 return readFileSync(resolve(ROOT,path),'utf8').replaceAll('\r\n','\n');
}
export const read=path=>JSON.parse(file(path));
export function pointer(value,path){
 if(path==='')return value;
 if(typeof path!=='string'||!path.startsWith('/'))throw Error('Invalid pointer');
 for(const part of path.slice(1).split('/')){
  if(/~(?![01])/u.test(part))throw Error('Invalid pointer escape');
  const key=part.replaceAll('~1','/').replaceAll('~0','~');
  if(['__proto__','prototype','constructor'].includes(key)||value===null||typeof value!=='object'||!Object.hasOwn(value,key))throw Error('Unresolved own-property pointer');
  value=value[key];
 }
 return value;
}
export function pinned(path,ptr){const value=pointer(read(path),ptr);return {kind:'P5_PINNED_JSON',path,pointer:ptr,sha256:sha(serialize(value))};}
export function resolveRef(ref,inputs){
 const pin=inputs.find(x=>x.path===ref.path);if(!pin||sha(file(ref.path))!==pin.sha256)throw Error('Missing or stale input pin');
 const v=pointer(read(ref.path),ref.pointer);if(sha(serialize(v))!==ref.sha256)throw Error('Wrong target hash');return v;
}
export function authored(){return read(DIR+'/research.authored.json');}
export function build(a=authored()){
 const p2=read(P2),p4=read(P4+'palaces.authored.json'),formations=read(P3+'formations.authored.json'),methods=read(P4+'methods.authored.json');
 const units=Object.fromEntries(p2.units.map((u,i)=>[u.unitId,{unitId:u.unitId,source:pinned(P2,`/units/${i}`)}]));
 const paths=[DIR+'/research.authored.json',P2,P3+'formations.authored.json',P3+'interactions.authored.json',P3+'research-index.json',P4+'palaces.authored.json',P4+'palace-dossiers.json',P4+'methods.authored.json',P4+'reconciliation.authored.json',P4+'counterexamples.authored.json','docs/knowledge/research/v3-domain-rulings-p1/relations.json','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','docs/knowledge/research/v3-domain-rulings-p1/node-origins.json','docs/tuvi/REFERENCE_CHART_001.md','docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md','docs/tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md','docs/tuvi/TU_VI_SCHOOL_VARIANTS.md','docs/knowledge/research/knowledge-wave-2/INTERPRETATION_METHOD_COMPARISON.md',...a.sources.map(s=>s.path),...a.calculationAudit.map(s=>s.path)];
 const sections=['favourable','unfavourable','mixed','conditions','contested','unresolved','not_applicable','context'].flatMap(kind=>{
  const citedUnits=p4.palaces.flatMap(p=>p.sections.filter(s=>s.kind===kind).flatMap(s=>s.citedUnits));
  return citedUnits.length?[{kind,citedUnits}]:[];
 });
 return {schemaVersion:'b3.v3-p5-chart-synthesis/1',scope:'CHART_SYNTHESIS',synthesisId:'P5-REF001-EVIDENCE',anchor:'Reference Chart 001',method:a.method,publication:a.publication,traditionalValidation:a.traditionalValidation,sourceAuthentication:a.sourceAuthentication,rights:a.rights,evidenceClass:'INHERITED_RESEARCH_EXPECTATIONS_NOT_RUNTIME_OUTPUT',chartRef:{fixtureId:'Reference Chart 001',snapshot:pinned(P2,'/chart'),engineVersion:'UNVERIFIED_HISTORICAL_SNAPSHOT',schoolId:'vn-tam-hop-default',calendarConvention:'b3-vietnamese-utc7/v1',brightnessProfile:'NONE_APPROVED_D1',tuHoaTable:'INHERITED_ENGINE_SNAPSHOT_NOT_AUTHORIZATION',chuMenhBy:'yearChi',hourBranch:'Ngọ'},facts:a.facts,calculationAudit:a.calculationAudit,candidates:a.candidates,sources:a.sources,gaps:a.gaps,fixtures:a.fixtures,sections,unitRefs:Object.values(units),palaces:p4.palaces.map((p,i)=>({palaceId:p.palaceId,dossier:pinned(P4+'palace-dossiers.json',`/dossiers/${i}`),crossRefs:pinned(P4+'palace-dossiers.json',`/dossiers/${i}/crossRefs`),unitIds:p.unitIds})),methodComparison:{selection:'NONE',ownerDecision:'D-4',candidates:methods.methods.map((m,i)=>({methodId:m.id,source:pinned(P4+'methods.authored.json',`/methods/${i}`)})),dimensionFindings:pinned(P4+'methods.authored.json','/dimensionFindings'),surveyGaps:pinned(P4+'methods.authored.json','/surveyGaps')},formations:formations.rules.map((f,i)=>({ruleId:f.id,source:pinned(P3+'formations.authored.json',`/rules/${i}`),expected:f.expected.result,usage:'RESEARCH_CONTEXT_ONLY_NOT_CITED_INTERPRETATION'})),lineage:{p1Relations:pinned('docs/knowledge/research/v3-domain-rulings-p1/relations.json',''),p3Interactions:pinned(P3+'interactions.authored.json',''),p3Inventory:pinned(P3+'formations.authored.json','/inventory'),p4Corrections:pinned(P4+'reconciliation.authored.json',''),p4Counterexamples:pinned(P4+'counterexamples.authored.json','')},searchLimits:a.searchLimits,inputs:[...new Set(paths)].sort().map(path=>({path,sha256:sha(file(path))}))};
}
export function materialize(doc){
 const visit=x=>{
  if(!x||typeof x!=='object')return x;
  if(x.kind==='P5_PINNED_JSON')return {reference:x,value:resolveRef(x,doc.inputs)};
  if(Array.isArray(x))return x.map(visit);
  return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,visit(v)]));
 };
 for(const pin of doc.inputs)if(sha(file(pin.path))!==pin.sha256)throw Error('Stale input');
 return visit(doc);
}
export function matrix(doc){return '# Reference Chart 001 — P5 evidence matrix\n\nGenerated by `build.mjs`; inherited research expectations, not runtime evaluation. No overall verdict.\n\n| Fact | Value | factStatus | Interpretation state |\n|---|---|---|---|\n'+doc.facts.map(f=>`| ${f.factId} | ${typeof f.value==='object'?JSON.stringify(f.value):f.value} | ${f.factStatus} | ${f.meaningStatus} |`).join('\n')+'\n\n| Candidate | Scope | Ref001 research expectation |\n|---|---|---|\n'+doc.candidates.map(c=>`| ${c.candidateId} | ${c.scope} | ${c.ref001ResearchExpectation.result}: ${c.ref001ResearchExpectation.structuralObservation} |`).join('\n')+'\n\n| Palace | Existing units |\n|---|---|\n'+doc.palaces.map(p=>`| ${p.palaceId} | ${p.unitIds.length} |`).join('\n')+'\n\nAll source-specific conditions, exclusions, original clauses, disputes, conventions and witnesses remain at hash-pinned references. Formation research is separate from cited interpretation sections. Display order conveys no interpretive precedence.\n';}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const doc=build();
 if(process.argv.includes('--expanded'))process.stdout.write(serialize(materialize(doc)));
 else for(const [name,content]of [['chart-synthesis.json',serialize(doc)],['REF001_MATRIX.md',matrix(doc)]]){
  if(process.argv.includes('--check')){if(readFileSync(resolve(HERE,name),'utf8')!==content)throw Error('Stale '+name);}
  else writeFileSync(resolve(HERE,name),content);
 }
}

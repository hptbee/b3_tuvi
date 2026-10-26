// Status-only reproducible report. Never saves source clauses or private preview responses.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadPalaceDossierRuntime,buildPalaceDossiers,validatePalaceDossiers,selectPalaceDossier} from '../src/knowledge/semantics/interpretationV3/palaceDossiers.js';
import {castApplicabilityChart} from '../src/knowledge/semantics/interpretationV3/applicabilityReport.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),runtime=loadPalaceDossierRuntime(root),chart=castApplicabilityChart().handle;
const bundle=buildPalaceDossiers(runtime,chart);if(!validatePalaceDossiers(bundle,runtime,chart).valid)throw Error('INVALID_DOSSIER_REPORT');
const report={schemaVersion:'b3.palace-dossier-acceptance/1',method:'NONE',publication:'WITHHELD',registeredUnits:Object.keys(bundle.units).length,
 dispositions:Object.values(bundle.units).reduce((out,u)=>{out[u.disposition]=(out[u.disposition]??0)+1;return out;},{}),
 palaces:bundle.dossiers.map(d=>({palaceId:d.palaceId,registeredUnits:d.unitIds.length,isVcd:d.vcd.isVcd,borrowing:d.vcd.borrowing,
  statuses:d.unitIds.reduce((out,id)=>{const result=bundle.units[id].applicability.result;out[result]=(out[result]??0)+1;return out;},{}),
  units:d.unitIds.map(id=>({id,result:bundle.units[id].applicability.result})),
  sectionCounts:Object.fromEntries(d.sections.map(s=>[s.kind,s.citedUnits.length])),absentSections:d.absentSections,
  sourceBoundCrossReferenceGroups:d.crossRefs.length,formationRefs:d.formationRefs,
  selectedResponseBytes:Buffer.byteLength(JSON.stringify(selectPalaceDossier(bundle,{kind:'palace',chartId:'ref001-report',palaceId:d.palaceId}))),
  gapStatuses:[...new Set(d.gaps.map(g=>g.status))]}))};
const path=new URL('../../docs/engineering/quality/V3_P4_DOSSIERS_REF001.json',import.meta.url),text=JSON.stringify(report,null,2)+'\n';
if(process.argv.includes('--check')){if(readFileSync(path,'utf8')!==text)throw Error('STALE_P4_DOSSIER_REPORT');}else writeFileSync(path,text);
console.log(JSON.stringify(report.palaces.map(p=>({palace:p.palaceId,units:p.registeredUnits,statuses:p.statuses}))));

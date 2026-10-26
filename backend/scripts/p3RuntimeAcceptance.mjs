import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadP2ExecutionCorpus } from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import { loadP3Runtime, evaluateP3Runtime } from '../src/knowledge/semantics/interpretationV3/p3Runtime.js';
import { castApplicabilityChart } from '../src/knowledge/semantics/interpretationV3/applicabilityReport.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const r=evaluateP3Runtime(loadP3Runtime(root,loadP2ExecutionCorpus(root)),castApplicabilityChart().handle);
const report={schemaVersion:'b3.p3-runtime-acceptance/1',publication:'WITHHELD',inventoryCount:r.inventoryCount,projectionsReused:r.interactions.length,
    guardedVariants:r.formations.filter(f=>f.execution==='GUARDED_SOURCE_VARIANT').length,positiveInterpretationGrants:r.formations.filter(f=>['APPLIES','APPLIES_UNDER_CONVENTION'].includes(f.applicability.result)).length,
    interactions:r.interactions.map(i=>({projectionId:i.projectionId,sourceUnitId:i.sourceUnitId,result:i.applicability.result,conventions:i.applicability.conventions??[],
        researchExpected:i.specification.expected.result,difference:i.applicability.result===i.specification.expected.result?null:'EXISTING_P2_BLOCKER_PRESERVED'})),
    formations:r.formations.map(f=>({id:f.id,geometry:f.geometry.status,legacyRecognition:f.legacyRecognition,definition:f.definition.completeness,result:f.applicability.result,
        researchExpected:f.specification.expected.result,blockers:f.definition.blockers,execution:f.execution,publication:f.publication}))};
const path=new URL('../../docs/engineering/quality/V3_P3_RUNTIME_REF001.json',import.meta.url),text=JSON.stringify(report,null,2)+'\n';
if(process.argv.includes('--check')){if(readFileSync(path,'utf8')!==text)throw Error('STALE_P3_RUNTIME_REPORT');}else writeFileSync(path,text);
console.log(JSON.stringify({projectionsReused:report.projectionsReused,guardedVariants:report.guardedVariants,positiveInterpretationGrants:report.positiveInterpretationGrants}));

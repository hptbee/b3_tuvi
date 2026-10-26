// Safe status-only engineering report; never writes research packets or release state.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildP2ExecutionReport } from '../src/knowledge/semantics/interpretationV3/p2Report.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const target=new URL('../../docs/engineering/quality/V3_P2_EXECUTION_REF001.json',import.meta.url);
const report=buildP2ExecutionReport(root), text=JSON.stringify(report,null,2)+'\n';
if(process.argv.includes('--check')) {if(readFileSync(target,'utf8')!==text)throw Error('STALE_P2_EXECUTION_REPORT');}
else writeFileSync(target,text);
console.log(JSON.stringify({units:report.rows.length,dispositions:report.dispositions,statuses:report.statuses,parity:report.parity,
    witnesses:{total:report.witnesses.total,byKind:report.witnesses.byKind,parity:report.witnesses.parity}}));

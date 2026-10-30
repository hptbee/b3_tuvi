// Read-only Wave 2 existing-content reconciliation check. Prints the report JSON; exit 1 on any failed check; blocked research items are printed, never hidden. Writes nothing.
import { fileURLToPath } from 'node:url';
import { buildWave2Reconciliation } from '../src/knowledge/semantics/interpretationV3/wave2Reconciliation.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
try {
    const report = buildWave2Reconciliation(root);
    console.log(JSON.stringify(report, null, 2));
    for (const b of report.blockedItems) console.error(`BLOCKED ${b.code} ${JSON.stringify(b.detail)}`);
    if (!['PASS', 'PASS_WITH_BLOCKED_ITEMS'].includes(report.status)) {
        console.error(`FAIL ${report.status}: ${report.failures.length} failed check(s)`);
        for (const f of report.failures) console.error(`  ${f.code}${f.detail ? ` ${JSON.stringify(f.detail)}` : ''}`);
        process.exit(1);
    }
} catch (error) {
    console.error(`FAIL ${error.message}`);
    process.exit(1);
}

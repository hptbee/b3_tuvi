// Read-only Wave 2 existing-content reconciliation check. Prints the report JSON; exit 1 on any failed check; blocked research items are printed, never hidden. Writes nothing.
import { fileURLToPath } from 'node:url';
import { buildWave2Reconciliation } from '../src/knowledge/semantics/interpretationV3/wave2Reconciliation.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
try {
    const report = buildWave2Reconciliation(root);
    console.log(JSON.stringify(report, null, 2));
    for (const b of report.blockedItems) console.error(`BLOCKED ${b.code} ${JSON.stringify(b.detail)}`);
    // UNKNOWN_INCOMPLETE (blocked research items, nothing failed) exits 2; any failed check exits 1.
    if (report.status === 'UNKNOWN_INCOMPLETE') process.exit(2);
    if (report.status !== 'PASS') {
        console.error(`FAIL ${report.status}: ${report.failures.length} failed check(s)`);
        for (const f of report.failures) console.error(`  ${f.code}${f.detail ? ` ${JSON.stringify(f.detail)}` : ''}`);
        process.exit(1);
    }
} catch (error) {
    console.error(`FAIL ${error.message}`);
    process.exit(1);
}

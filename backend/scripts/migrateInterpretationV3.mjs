// Deterministic offline staging. Output is deliberately outside public and release artifacts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { loadMigrationInputs, buildMigration, digest } from '../src/knowledge/semantics/interpretationV3/migration.js';
import { compileMigrationUnit } from '../src/knowledge/semantics/interpretationV3/contextualMigration.js';
const args = process.argv.slice(2);
if (args.some(a => !['--check', '--write-report'].includes(a)) || args.length > 1) throw Error('Usage: node backend/scripts/migrateInterpretationV3.mjs [--check|--write-report]');
const root = fileURLToPath(new URL('../../', import.meta.url));
const dataset = buildMigration(loadMigrationInputs(root), { compileUnit: compileMigrationUnit });
const serialized = JSON.stringify(dataset) + '\n';
const report = { schema: 'b3.interpretation-v3-migration-report/1', baseline: '1577830bb6c42d7671c57f447c11ad8f5929f086',
    datasetDigest: digest(serialized), inputManifest: dataset.inputManifest,
    ...dataset.report, rows: dataset.report.rows.map(({ mapped, ...row }) => row),
    cellDisputes: dataset.report.cellDisputes.map(d => d.id),
    ref001: { matches: dataset.sourceDocuments.ref001.matches.map(({ unit, baseline, decisiveConventions, notComputable }) => ({ unit, baseline, decisiveConventions, notComputable })),
        allResults: dataset.sourceDocuments.ref001.allResults },
};
const reportPath = resolve(root, 'docs/engineering/quality/V3_MIGRATION_RECONCILIATION.json');
const reportText = JSON.stringify(report, null, 2) + '\n';
if (args[0] === '--check') {
    if (readFileSync(reportPath, 'utf8').replace(/\r\n/g, '\n') !== reportText) throw Error('MIGRATION_REPORT_STALE: regenerate with --write-report');
} else if (args[0] === '--write-report') writeFileSync(reportPath, reportText);
else {
    const folder = resolve(root, '.b3/autodev/v3-migration');
    mkdirSync(folder, { recursive: true });
    writeFileSync(resolve(folder, 'migration.v1.json'), serialized);
}
console.log(JSON.stringify({ ...dataset.report.counts, datasetDigest: report.datasetDigest, reportCheck: args[0] === '--check' ? 'PASS' : 'NOT_RUN' }));

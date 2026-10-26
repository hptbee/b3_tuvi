// Local developer report only. Never loaded by the server.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { buildApplicabilityReport } from '../src/knowledge/semantics/interpretationV3/applicabilityReport.js';
const args = process.argv.slice(2);
if (args.length > 1 || args.some(a => !['--write', '--check'].includes(a))) throw Error('Usage: node backend/scripts/v3Applicability.mjs [--write|--check]');
const root = fileURLToPath(new URL('../../', import.meta.url)), report = buildApplicabilityReport(root);
const path = resolve(root, 'docs/engineering/quality/V3_APPLICABILITY_REF001.json'), text = JSON.stringify(report, null, 2) + '\n';
if (args[0] === '--write') writeFileSync(path, text);
if (args[0] === '--check' && readFileSync(path, 'utf8').replace(/\r\n/g, '\n') !== text) throw Error('V3_APPLICABILITY_REPORT_STALE');
console.log(JSON.stringify({ p1: report.p1, results: report.counts, p2: report.p2.counts, publication: report.publication }));
if (report.rows.some(r => r.difference === 'INVESTIGATE_ENGINEERING_OR_SOURCE_DIFFERENCE') || report.p2.rows.some(r => r.difference === 'INVESTIGATE_ENGINEERING_OR_SOURCE_DIFFERENCE')) process.exitCode = 1;

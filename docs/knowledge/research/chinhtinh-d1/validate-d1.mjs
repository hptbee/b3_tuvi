// Validator for the chinhtinh D-1 research packet (read-only).
// 1. The real-chart check must exit 0: the committed (unadopted) state decides no grade leaf.
// 2. If a palace matrix path is given, d1-options output must equal the committed d1-options.generated.json.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
execFileSync(process.execPath, [path.join(here, 'd1-real-charts.mjs')], { stdio: 'ignore' });
const generated = JSON.parse(readFileSync(path.join(here, 'd1-options.generated.json'), 'utf8'));
if (generated.status !== 'RESEARCH_ONLY_AWAITING_OWNER') throw new Error('generated status changed');
const matrix = process.argv[2];
if (matrix) {
    const out = JSON.parse(execFileSync(process.execPath, [path.join(here, 'd1-options.mjs'), matrix], { encoding: 'utf8' }));
    if (JSON.stringify(out.summary) !== JSON.stringify(generated.summary)) throw new Error('d1-options summary differs from committed JSON');
}
console.log('chinhtinh-d1 packet OK');

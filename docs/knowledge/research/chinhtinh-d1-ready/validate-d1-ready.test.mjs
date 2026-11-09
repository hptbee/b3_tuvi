import test from 'node:test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
test('D-1-ready packet: committed state never decides; generated files are current', () => {
    execFileSync(process.execPath, [path.join(here, 'validate-d1-ready.mjs')], { stdio: 'ignore' });
});

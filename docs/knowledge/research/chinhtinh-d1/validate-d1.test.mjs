import test from 'node:test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
test('committed state decides no D-1 grade leaf on real charts', () => {
    execFileSync(process.execPath, [path.join(here, 'validate-d1.mjs')], { stdio: 'ignore' });
});

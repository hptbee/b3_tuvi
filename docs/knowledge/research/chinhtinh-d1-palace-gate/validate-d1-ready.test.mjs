import test from 'node:test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
test('D-1 palace-gate packet: no palace brightness leaf is decided (PALACE_BRIGHTNESS_NOT_DECIDED); generated files are current', () => {
    execFileSync(process.execPath, [path.join(here, 'validate-d1-ready.mjs')], { stdio: 'ignore' });
});

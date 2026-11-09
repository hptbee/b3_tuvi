import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
test('delegated records bind their evidence and are pinned', () => { execFileSync(process.execPath, [fileURLToPath(new URL('./validate-records.mjs', import.meta.url))]); });

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runtimeAvailable } from '../v3-m7-t01-contract-readiness/observe-runtime.mjs';
import { validateStatic, validateRuntime } from './validate.mjs';
const data = () => JSON.parse(readFileSync(new URL('./observations.json', import.meta.url)));
test('current static pins and coverage validate', () => assert.deepEqual(validateStatic(), []));
test('LF pins tolerate CRLF checkout but detect substantive edits', () => {
 const root = fileURLToPath(new URL('../../../../', import.meta.url));
 const readCRLF = p => Buffer.from(readFileSync(resolve(root, p), 'utf8').replace(/\r?\n/g, '\r\n'));
 assert.deepEqual(validateStatic(data(), readCRLF), []);
 const target = 'backend/src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js';
 assert.match(validateStatic(data(), p => p === target ? Buffer.concat([readCRLF(p), Buffer.from('changed')]) : readCRLF(p)).join('\n'), /pin drift:.*temporalClauseReadiness/);
});
test('changed and omitted pins fail static checks', () => {
 const p = data(); p.pins[Object.keys(p.pins)[0]] = '0'.repeat(64);
 assert.match(validateStatic(p).join('\n'), /pin drift/);
 const omitted = data(); delete omitted.pins[Object.keys(omitted.pins)[0]];
 assert.match(validateStatic(omitted).join('\n'), /pin coverage drift/);
 const missing = data(); missing.observations.pop();
 assert.match(validateStatic(missing).join('\n'), /scenario coverage drift/);
});
test('all runtime observations validate and mutation fails closed', async t => {
 if (!runtimeAvailable()) { t.skip('UNKNOWN / INCOMPLETE: backend dependencies unavailable; runtime observations not checked'); return; }
 assert.deepEqual(await validateRuntime(), []);
 const d = data(); d.observations.find(x => x.id === 'S-U06').observed.readinessCalculationReadiness = 'READY';
 assert.match((await validateRuntime(d)).join('\n'), /observation drift: S-U06/);
});

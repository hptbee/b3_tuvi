// Engineering observations only; the historical packet and proposed outcomes remain immutable.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { observe, runtimeAvailable } from '../v3-m7-t01-contract-readiness/observe-runtime.mjs';
const root = fileURLToPath(new URL('../../../../', import.meta.url));
const here = fileURLToPath(new URL('.', import.meta.url));
const read = p => readFileSync(resolve(root, p));
const json = p => JSON.parse(readFileSync(resolve(here, p)));
export function validateStatic(data = json('observations.json'), reader = read) {
 const problems = [];
 const historical = 'docs/knowledge/research/v3-m7-t01-contract-readiness/';
 if (data.historicalPacket !== historical) return ['historical packet identity drift'];
 const historicalPins = JSON.parse(reader(`${historical}source-pins.json`));
 const paths = [`${historical}scenarios.json`, `${historical}observe-runtime.mjs`, `${historical}source-pins.json`, ...historicalPins.upstream.map(x => x.path)];
 if (JSON.stringify(Object.keys(data.pins)) !== JSON.stringify(paths)) problems.push('pin coverage drift');
 if (data.pins[`${historical}source-pins.json`] !== '4c8cc24589c0a6732996cc842afb530c193df29401f5380a75552d82132f1b4c') problems.push('historical pin identity drift');
 for (const [path, pin] of Object.entries(data.pins)) {
  try { if (createHash('sha256').update(reader(path).toString('utf8').replace(/\r\n/g, '\n')).digest('hex') !== pin) problems.push(`pin drift: ${path}`); }
  catch { problems.push(`missing pin: ${path}`); }
 }
 const old = JSON.parse(reader(`${data.historicalPacket}scenarios.json`));
 const observedScenarios = old.scenarios.filter(s => s.observationKind !== 'CODE_INSPECTION');
 if (JSON.stringify(data.observations.map(x => x.id)) !== JSON.stringify(observedScenarios.map(s => s.id))) problems.push('scenario coverage drift');
 return problems;
}
export async function validateRuntime(data = json('observations.json'), reader = read) {
 const problems = validateStatic(data, reader);
 if (problems.length) return problems;
 if (!runtimeAvailable()) throw Error('UNKNOWN / INCOMPLETE: backend dependencies unavailable');
 const old = JSON.parse(reader(`${data.historicalPacket}scenarios.json`));
 const observedScenarios = old.scenarios.filter(s => s.observationKind !== 'CODE_INSPECTION');
 for (const [index, s] of observedScenarios.entries()) {
  const now = await observe(s), recorded = data.observations[index]?.observed;
  if (JSON.stringify(now) !== JSON.stringify(recorded)) problems.push(`observation drift: ${s.id}`);
  if (now.governance && JSON.stringify(now.governance) !== JSON.stringify({executionAuthorization:'NONE',interpretation:null,publication:'WITHHELD',method:'NONE'})) problems.push(`governance drift: ${s.id}`);
 }
 return problems;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 const problems = validateStatic();
 if (problems.length) { console.log(problems.join('\n')); process.exitCode = 1; }
 else {
  console.log('Static pins and scenario coverage verified');
  if (!runtimeAvailable()) console.log('UNKNOWN / INCOMPLETE: backend dependencies unavailable; runtime observations not checked');
  else {
   const runtimeProblems = await validateRuntime();
   console.log(runtimeProblems.length ? runtimeProblems.join('\n') : 'All runtime observations verified');
   if (runtimeProblems.length) process.exitCode = 1;
  }
 }
}

// Validator for the chinhtinh D-1-ready research packet (read-only).
// Both generators re-run in --check mode: the committed (unadopted) state must decide no grade leaf, and the generated
// simulation and witness files must equal their committed bytes. Nothing is adopted, registered or served.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
for (const s of ['simulate-d1b.mjs', 'candidate-witnesses.mjs']) execFileSync(process.execPath, [path.join(here, s), '--check'], { stdio: 'ignore' });
const sim = JSON.parse(readFileSync(path.join(here, 'simulation.generated.json'), 'utf8'));
if (sim.status !== 'RESEARCH_ONLY_SIMULATED_NOT_ADOPTED' || sim.rows.length !== 30) throw new Error('simulation scope changed');
const cand = JSON.parse(readFileSync(path.join(here, 'candidate-units.json'), 'utf8'));
if (cand.status !== 'RESEARCH_ONLY_NOT_REGISTERED_NOT_REVIEWED_NOT_ADOPTED') throw new Error('candidate status changed');
for (const c of cand.candidates) if (!sim.pass.includes(c.cell)) throw new Error(`candidate ${c.cell} did not pass the simulation`);
console.log('chinhtinh-d1-ready packet OK');

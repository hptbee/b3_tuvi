// SUCCESSOR of the frozen packet ../chinhtinh-d1-ready/ (its bytes are frozen in scripts/research/frozen-research-manifest.json and are
// not rewritten). Same grid, same cells, same candidate, re-run against the production D-1 hook after the D-1 palace gate (PR #560).
// Validator for the chinhtinh D-1 palace-gate successor packet (read-only).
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
const cand = JSON.parse(readFileSync(path.join(here, '../chinhtinh-d1-ready/candidate-units.json'), 'utf8'));
if (cand.status !== 'RESEARCH_ONLY_NOT_REGISTERED_NOT_REVIEWED_NOT_ADOPTED') throw new Error('candidate status changed');
// D-1 palace gate (2026-11-13, PR #560): no palace cell can pass, because the production hook refuses every non-menh brightness leaf
// (PALACE_BRIGHTNESS_NOT_DECIDED). The candidate is therefore expected NOT to pass any more; a pass would mean the gate was bypassed.
for (const r of sim.rows) if (!r.cell.startsWith('menh:') && r.gradeDecidedEverywhereUnderD1B) throw new Error(`palace cell ${r.cell} decided despite the D-1 palace gate`);
for (const c of cand.candidates) if (sim.pass.includes(c.cell)) throw new Error(`candidate ${c.cell} passed despite the D-1 palace gate`);
const wit = JSON.parse(readFileSync(path.join(here, 'witnesses.generated.json'), 'utf8'));
if (!wit.witnesses.length || wit.witnesses.some((w) => w.today.reasons.join() !== 'PALACE_BRIGHTNESS_NOT_DECIDED' || w.simulatedD1B.unit !== 'UNRESOLVED')) throw new Error('witnesses do not reflect the D-1 palace gate');
console.log('chinhtinh-d1-palace-gate packet OK');

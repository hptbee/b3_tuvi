#!/usr/bin/env node
// Engine verification of every ENGINE_CAST witness in wave2b-units.json (evidence tool; see eval-lib.mjs for the
// semantics). Re-casts each birth input with the production engine, checks its requiredFacts and calendar certainty,
// evaluates the unit and compares result and decisive set. Output: ../witness-verification.json. No network; writes
// only that file. Not an implementation of the V3 executor.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyWitnesses } from './eval-lib.mjs';

const PACKET = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const text = readFileSync(join(PACKET, 'wave2b-units.json'), 'utf8').replace(/\r\n/g, '\n');
const { summary, rows } = verifyWitnesses(JSON.parse(text));
summary.unitsSha256 = createHash('sha256').update(text, 'utf8').digest('hex');
summary.evaluatedWith = 'evaluateContextualEntry per tree + D-3 transformed-operand guard + contract §7.1 (incl. row 3) + anchor invariant + packet relations (LIVE_PEER) + every recorded alternative (§7.2) + per-profile D-3 Tứ Hóa results (tuHoaProfileResults, every registered profile)';
writeFileSync(join(PACKET, 'witness-verification.json'), `${JSON.stringify({ schema: 'b3.v3-m3-wave2b-witness-verification/1', about: 'Engine verification of the ENGINE_CAST witnesses of wave2b-units.json (incl. per-D-3-profile results). Evidence for the research packet; not normative, not a release, not an independent golden (placements are production-engine output, F-01 open).', summary, rows }, null, 1)}\n`);
console.log(JSON.stringify(summary));
for (const r of rows) for (const w of r.witnesses) if (!w.ok) console.log('WITNESS', r.unitId, w.id, 'expected', w.expected, w.expectedDecisive.join('/'), 'observed', w.observed, w.decisive.join('/'), w.factProblems.join('; '));
if (summary.failures) process.exit(1);

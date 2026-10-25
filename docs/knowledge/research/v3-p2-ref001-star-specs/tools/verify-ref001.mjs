#!/usr/bin/env node
// Engine verification of star-specs.json on Reference Chart 001 and its witnesses (P2). See verify-lib.mjs for the
// semantics. Output: ../ref001-verification.json. No network; writes only that file. Evidence, not an implementation of
// H-P1-4.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verify } from './verify-lib.mjs';

const PACKET = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = resolve(PACKET, '..', '..', '..', '..');
const specsText = readFileSync(join(PACKET, 'star-specs.json'), 'utf8').replace(/\r\n/g, '\n');
const relations = JSON.parse(readFileSync(join(ROOT, 'docs/knowledge/research/v3-domain-rulings-p1/relations.json'), 'utf8')).relations;
const { summary, rows } = verify(JSON.parse(specsText), relations, specsText);
writeFileSync(join(PACKET, 'ref001-verification.json'), `${JSON.stringify({ schema: 'b3.v3-p2-ref001-verification/2', about: 'Engine verification of star-specs.json on Reference Chart 001 and its witnesses (synthetic mutations and engine-cast charts). Evidence for the P2 specification; not normative and not a release.', summary, rows }, null, 1)}\n`);
console.log(JSON.stringify(summary));
for (const r of rows) {
    if (!r.ok) console.log('MISMATCH', r.unitId, 'expected', JSON.stringify(r.expected), 'observed', JSON.stringify(r.observed));
    for (const w of r.witnesses) if (!w.ok) console.log('WITNESS', r.unitId, w.id, 'expected', w.expected, 'observed', w.observed, w.decisive.join('/'), w.factProblems.join('; '));
}

#!/usr/bin/env node
// Checks that both AI_DELEGATED records bind these evidence files by LF sha256, name distinct agents, and are pinned.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const lf = (s) => s.replace(/\r\n/g, '\n');
const sha = (t) => crypto.createHash('sha256').update(lf(t)).digest('hex');
const pins = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend/src/knowledge/semantics/domainContracts/adoptionPins.json'), 'utf8'));
const problems = [];
for (const n of ['P2-SETS', 'M3-D3']) {
    const t = fs.readFileSync(path.join(ROOT, `docs/planning/adoption/${n}.ai-delegated.json`), 'utf8');
    const r = JSON.parse(t);
    if (!pins.includes(sha(t))) problems.push(`${n}: not pinned`);
    if (r.analyses.primary.agentId === r.analyses.adversarial.agentId) problems.push(`${n}: agents not distinct`);
    for (const a of Object.values(r.analyses)) if (sha(fs.readFileSync(path.join(ROOT, a.path), 'utf8')) !== a.sha256) problems.push(`${n}: ${a.path} digest`);
    if (r.delegation.signature !== null || r.effectiveness !== 'ONLY_AFTER_OWNER_MERGE_TO_MAIN') problems.push(`${n}: delegation/effectiveness`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('decisions-2-records PASS');

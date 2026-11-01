#!/usr/bin/env node
// Research CI validator for the 168-cell coverage ledger v3: input pins, regeneration, canonical identity, state vocabulary,
// per-cell count consistency, and the content hash of the pinned Mệnh runtime observation. Inputs are read from the Git
// blobs named by the input pins (a point-in-time snapshot), never from the live files.
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { check, pinnedInputs, readJson, LEDGER, SUMMARY, METHOD, MAJOR_STARS, PALACES, STATE_ORDER } from './build-ledger.mjs';

export function validateLedger(ledger, summary, method) {
    const problems = [];
    if (MAJOR_STARS.length !== 14 || PALACES.length !== 12) problems.push('catalog is not 14 major stars x 12 palaces');
    const want = PALACES.flatMap((p) => MAJOR_STARS.map((s) => `${p}:${s}`));
    if (JSON.stringify(ledger.cells.map((c) => c.cellId)) !== JSON.stringify(want)) problems.push('ledger cells are not the 168 canonical cells in canonical order');
    for (const [k, v] of [['scope', 'RESEARCH_ONLY'], ['releaseAuthority', 'NONE'], ['method', 'NONE'], ['meaningAuthored', false]])
        if (ledger[k] !== v || method[k] !== v) problems.push(`${k} must be ${JSON.stringify(v)}`);
    if (JSON.stringify(Object.keys(method.states).sort()) !== JSON.stringify([...STATE_ORDER].sort())) problems.push('method state vocabulary differs from STATE_ORDER');
    for (const c of ledger.cells) {
        if (!STATE_ORDER.includes(c.state)) { problems.push(`${c.cellId}: unknown state ${c.state}`); continue; }
        const n = { authored: c.units.length, compiled: c.units.filter((u) => u.compiled).length, verified: c.units.filter((u) => u.verified).length, released: c.units.filter((u) => u.released).length };
        if (JSON.stringify(n) !== JSON.stringify(c.counts)) problems.push(`${c.cellId}: counts do not match units`);
        if (c.units.some((u) => u.verified && !u.compiled)) problems.push(`${c.cellId}: a verified unit is not compiled`);
        const expected = n.released ? 'RELEASED' : n.verified ? 'VERIFIED' : n.compiled ? 'COMPILED' : n.authored ? 'AUTHORED' : c.sourceLocated === 'NOT_LOCATED' ? 'SOURCE_LIMITED' : 'NO_UNIT';
        if (c.state !== expected) problems.push(`${c.cellId}: state ${c.state} is not ${expected}`);
    }
    const byState = Object.fromEntries(STATE_ORDER.map((s) => [s, ledger.cells.filter((c) => c.state === s).length]));
    if (JSON.stringify(byState) !== JSON.stringify(summary.byState)) problems.push('summary byState differs from the ledger');
    return problems;
}

export function validateObservation(menh) {
    const { contentSha256, ...body } = menh, problems = [];
    if (createHash('sha256').update(JSON.stringify(body)).digest('hex') !== contentSha256) problems.push('Mệnh observation content hash mismatch');
    if (menh.adopts !== false || menh.readOnly !== true) problems.push('Mệnh observation must be read-only and adopt nothing');
    return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const method = readJson(METHOD);
    const { inputs } = pinnedInputs();
    const problems = [...check(), ...validateLedger(readJson(LEDGER), readJson(SUMMARY), method),
        ...(inputs ? validateObservation(inputs.menh) : ['pinned Mệnh observation is unavailable'])];
    for (const p of problems) console.error(p);
    if (problems.length) process.exit(1);
    console.log('v3-p2-cell-coverage-ledger-v6: OK');
}

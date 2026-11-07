#!/usr/bin/env node
// Builds pp1-successor-units.json from the two frozen packets (read only), units.src.mjs and witness-inputs.json.
// Static: no engine call (the engine checks are tools/verify-witnesses.mjs and tools/sweep.mjs).
//   node build-units.mjs           write
//   node build-units.mjs --check   exit 1 when the committed JSON differs from a rebuild
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { BASES, J2_PATH, SUCCESSORS, NEW_RELATIONS_W1A, NEW_RELATIONS_W2B, armTree, armNodes, ARM_DEFS, DECISIONS, SUCCESSOR_DECISIONS,
    RELEASED_AT_AUTHORING, OPENINGS, GENERAL_VERDICT, POLARITY, PACKET } from './units.src.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..', '..');
export const OUT = join(HERE, 'pp1-successor-units.json');
const INPUTS = join(HERE, 'witness-inputs.json');
const lf = (t) => t.replace(/\r\n/g, '\n');
const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');
const read = (p) => lf(readFileSync(join(ROOT, p), 'utf8'));
const json = (p) => JSON.parse(read(p));
export const J2_FILE_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const PINS = { wave1a: 'backend/src/knowledge/semantics/interpretationV3/wave1-registry-pins.v1.json', wave2b: 'backend/src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json' };

export function build({ inputs = existsSync(INPUTS) ? JSON.parse(lf(readFileSync(INPUTS, 'utf8'))) : { witnesses: {} } } = {}) {
    const errors = [];
    const j2 = read(J2_PATH);
    if (sha(j2) !== J2_FILE_SHA256) errors.push(`J2 hash ${sha(j2)} differs from the pin`);
    const J2 = j2.split('\n');
    const bases = Object.fromEntries(Object.entries(BASES).map(([k, b]) => [k, { ...b, text: read(b.packetRef) }]));
    const units = [];
    for (const s of SUCCESSORS) {
        const base = bases[s.base], doc = JSON.parse(base.text);
        const found = doc.units.filter((u) => u.unitId === s.unitId);
        if (found.length !== 1) { errors.push(`${s.unitId}: not exactly one unit in ${base.packetRef}`); continue; }
        const old = found[0], digest = reviewedDigest(old);
        const pins = json(PINS[s.base]), fam = pins.families.find((f) => Object.hasOwn(f.units, s.unitId));
        if (!fam || fam.units[s.unitId] !== digest) errors.push(`${s.unitId}: frozen digest ${digest} is not the registered pin`);
        const review = json(s.rejection);
        if (review.decision !== 'rejected' || review.reviewedDigest.slice(0, 12) !== s.rejection.match(/-([0-9a-f]{12})-pp1\.json$/)[1]) errors.push(`${s.unitId}: rejection report does not match`);
        const line = J2[old.locator.line - 1];
        if (sha(line) !== old.locator.lfLineSha256 || !line.includes(old.clause)) errors.push(`${s.unitId}: clause no longer on its pinned J2 line`);
        // Witnesses: one recorded engine cast per slot (found by tools/search-witnesses.mjs).
        const recorded = inputs.witnesses[s.unitId] ?? [];
        const witnesses = [];
        for (const slot of s.slots) {
            const w = recorded.find((x) => x.id === slot.id);
            if (!w) { errors.push(`${s.unitId}/${slot.id}: no recorded witness`); continue; }
            if (slot.former) {
                const fw = old.witnesses.find((x) => x.id === slot.former);
                if (!fw || JSON.stringify(fw.cast) !== JSON.stringify(w.cast)) errors.push(`${s.unitId}/${slot.id}: former positive cast differs from the frozen witness ${slot.former}`);
            }
            witnesses.push({ id: slot.id, role: slot.role, kind: 'ENGINE_CAST', cast: w.cast, calendarCertainty: w.calendarCertainty,
                ...(slot.former ? { formerWitness: { packetRef: base.packetRef, id: slot.former, formerExpected: (old.witnesses.find((x) => x.id === slot.former) ?? {}).expected ?? null } } : { requiredFacts: slot.req }),
                observed: w.observed, expected: slot.expect, decisive: [...(slot.decisive ?? [])].sort(), livePeersRequired: [...(slot.livePeers ?? [])].sort(),
                ...(slot.withoutArms ? { expectedWithoutArms: slot.withoutArms } : {}), why: slot.why });
        }
        for (const w of recorded) if (!s.slots.some((x) => x.id === w.id)) errors.push(`${s.unitId}/${w.id}: recorded witness without a slot`);
        const relations = (s.base === 'wave1a' ? NEW_RELATIONS_W1A : NEW_RELATIONS_W2B).filter((r) => r.left === s.unitId || r.right === s.unitId);
        const successor = {
            id: 'PP1', decision: 'docs/planning/adoption/OD-PP-1.decision.md',
            rejection: { reportPath: s.rejection, reviewedDigest: review.reviewedDigest, reportSha256: sha(read(s.rejection)) },
            defects: s.defects, extraFindings: s.extraFindings,
            status: 'BLOCKED', decisionsNeeded: SUCCESSOR_DECISIONS[s.unitId].map((k) => ({ key: k, text: DECISIONS[k] })),
            servableToday: 'NONE: no chart gives a convention-free APPLIES (see witness-verification.json and reachability.json).',
            relationsAdded: relations.map((r) => ({ with: r.left === s.unitId ? r.right : r.left, type: r.type, peerEffect: r.peerEffect })),
            exclusionArms: s.arms.map((k) => ({ arm: k, line: ARM_DEFS[k].line, openingUnit: ARM_DEFS[k].unitId, clause: ARM_DEFS[k].clause, released: RELEASED_AT_AUTHORING.includes(ARM_DEFS[k].unitId) })),
        };
        let u = { ...old };
        delete u.witnesses;
        if (s.arms.length) {
            if (old.exclusion !== null) errors.push(`${s.unitId}: the frozen unit already has an exclusion`);
            const { nodes, conventions, lines } = armNodes(s.arms);
            for (const l of lines) if (!J2[l - 1].includes(ARM_DEFS[s.arms.find((k) => ARM_DEFS[k].line === l)].clause)) errors.push(`${s.unitId}: arm clause not on J2:${l}`);
            const research = 'research RU.READING_OPEN (open-bearing arm: trigger-less opening of the same section, SCOPE-1 territory, owner D-8)';
            u = { ...u, exclusion: armTree(s.arms), exclusionSourceLines: lines.map((l) => ({ line: l, lfLineSha256: sha(J2[l - 1]) })),
                conventions: [...old.conventions, ...conventions], nodes: [...old.nodes, ...nodes],
                encodeStatus: 'ENCODABLE_PENDING_RESEARCH', encodeStatusBefore: old.encodeStatus, blockers: [...new Set([...old.blockers, research])].sort() };
        }
        if (s.base === 'wave2b') u.relations = [...(old.relations ?? []), ...relations.map((r) => ({ with: r.left === s.unitId ? r.right : r.left, peerEffect: r.peerEffect, relationStatus: r.relationStatus }))];
        u.notes = `${old.notes ?? ''} PP1 successor (OD-PP-1): ${s.arms.length ? `open-bearing exclusion arm(s) ${s.arms.join(', ')}; ` : ''}${relations.length} relation(s) added under R-PP1 (PROPOSED_PP1, unruled). Status BLOCKED: ${SUCCESSOR_DECISIONS[s.unitId].join('; ')}.`.trim();
        u.expected = { slots: Object.fromEntries(witnesses.map((w) => [w.id, w.expected])) };
        u.supersedes = { unitId: s.unitId, packetRef: base.packetRef, packetSha256: sha(base.text), unitDigest: digest };
        u.successor = successor;
        u.witnesses = witnesses;
        u.publication = 'WITHHELD';
        units.push(u);
    }
    const tally = (xs) => Object.fromEntries([...xs.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort());
    const all = units.flatMap((u) => u.witnesses);
    const doc = {
        schema: 'b3.v3-m3-menh-pp1-successors/1',
        about: 'Successor encodings of the six V3 Mệnh records withheld under OD-PP-1 (commissioned post-publication rejections). AI domain research by Claude; not a human, expert or owner decision; not a release (every successor WITHHELD); no public text. Built by build-units.mjs.',
        method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY', packet: PACKET,
        inputs: { j2: { path: J2_PATH, fileLfSha256: J2_FILE_SHA256 }, bases: Object.fromEntries(Object.entries(bases).map(([k, b]) => [k, { packetRef: b.packetRef, sha256: sha(b.text) }])),
            registryPins: Object.fromEntries(Object.entries(PINS).map(([k, p]) => [k, { path: p, sha256: sha(read(p)) }])) },
        rule: { id: 'R-PP1', status: 'PROPOSED_PP1', releasedAtAuthoring: RELEASED_AT_AUTHORING, openings: OPENINGS, generalVerdicts: GENERAL_VERDICT, mixedPolarity: POLARITY },
        decisions: DECISIONS,
        counts: { successors: units.length, witnesses: all.length, witnessesByRole: tally(all.map((w) => w.role)), witnessesByExpected: tally(all.map((w) => w.expected)),
            relationsAdded: { wave1a: NEW_RELATIONS_W1A.length, wave2b: NEW_RELATIONS_W2B.length }, byStatus: tally(units.map((u) => u.successor.status)) },
        units, relations: { wave1a: NEW_RELATIONS_W1A, wave2b: NEW_RELATIONS_W2B },
    };
    return { doc, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { doc, errors } = build();
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    const text = JSON.stringify(doc, null, 1) + '\n';
    if (process.argv.includes('--check')) {
        if (!existsSync(OUT) || lf(readFileSync(OUT, 'utf8')) !== text) { console.error('pp1-successor-units.json is stale: run node build-units.mjs'); process.exit(1); }
        console.log(JSON.stringify({ ok: true, ...doc.counts }));
    } else { writeFileSync(OUT, text); console.log(JSON.stringify(doc.counts)); }
}

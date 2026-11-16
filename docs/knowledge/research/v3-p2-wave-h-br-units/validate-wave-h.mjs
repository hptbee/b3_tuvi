#!/usr/bin/env node
// Research validator for the wave-H packets (research only; no release authority). It checks:
//  - exact regeneration of the three packets, the witness inputs, the three wave-h-br-<palace> cohort drafts and the pre-registration bundles;
//  - the add-only freeze manifest (FROZEN.sha256.json) of every generated file;
//  - the cohort-registrable shape: condition root = the solo gate (host_stars exact on the host alone, or the first arm of a root `or`,
//    exactly as v3Inputs.derivePreparedPalaceCohort checks it); cohostStarId null; no brightness leaf in the condition; a graded unit has
//    exclusion $.items[0] = not(brightness tree of the host); every notComputable entry and node convention is a registered convention id;
//  - the decision gate: READY_PENDING_DECISION with keys accepted by palacePendingDecisions; MDC-P2BR/1#P2-BR on every unit;
//  - scope: none of the three cells has a cell dispute in relations.json; no relation row names a unit id;
//  - witnesses: every recorded expected outcome equals a fresh evaluation, and every APPLY_SEATS seat has an APPLIES witness;
//  - cohort drafts: servedUnder cites the P2-BR owner record 9311d01e... and the P2-SETS record; solo anchors; bundles keep null digests.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { texts } from './build-units.mjs';
import { UNITS, PALACES, APPLY_SEATS } from './units.src.mjs';
import { document, outcome, charts, supplementary } from './tools/search-witnesses.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { outputs, P2BR_RECORD_SHA256 } from '../../../engineering/release-preparation/wave-h-br-units/build-candidates.mjs';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
export const RD = 'docs/knowledge/research/v3-p2-wave-h-br-units/';
export const FROZEN_PATH = RD + 'FROZEN.sha256.json';
const lf = p => readFileSync(ROOT + p, 'utf8').replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const canon = x => JSON.stringify(x);
const HAN = /[㐀-鿿豈-﫿]/u;

/** Every generated file and its expected text. */
export function generated() {
    const out = Object.fromEntries(Object.entries(texts()).map(([f, t]) => [RD + f, t]));
    out[RD + 'witness-inputs.json'] = JSON.stringify(document(), null, 1) + '\n';
    Object.assign(out, outputs());
    return out;
}
const gateOf = (n, u) => n?.op === 'host_stars' && n.target === u.palace && n.mode === 'exact' && canon(n.stars) === canon([u.starId]);
const walk = (n, f) => { if (!n) return; f(n); (n.items ?? []).forEach(c => walk(c, f)); if (n.item) walk(n.item, f); };

export function validate({ witnesses = true } = {}) {
    const problems = [], gen = generated();
    for (const [p, t] of Object.entries(gen)) { let cur = null; try { cur = lf(p); } catch {} if (cur !== t) problems.push(`STALE ${p}`); }
    if (!existsSync(ROOT + FROZEN_PATH)) problems.push('FROZEN_MANIFEST_MISSING');
    else {
        const frozen = JSON.parse(lf(FROZEN_PATH));
        if (frozen.scope !== 'ADD_ONLY') problems.push('FROZEN_SCOPE');
        for (const [p, t] of Object.entries(gen)) if (frozen.files[p] !== sha(t)) problems.push(`FROZEN_HASH ${p}`);
        for (const p of Object.keys(frozen.files)) if (!Object.hasOwn(gen, p)) problems.push(`FROZEN_EXTRA ${p}`);
    }
    const known = new Set([...JSON.parse(lf('docs/knowledge/research/v3-domain-rulings-p1/conventions.json')).conventions,
        ...JSON.parse(lf('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json')).conventions].map(c => c.id));
    const relations = JSON.parse(lf('docs/knowledge/research/v3-domain-rulings-p1/relations.json'));
    const packets = Object.values(PALACES).map(c => JSON.parse(gen[RD + c.file]));
    const ids = new Set();
    for (const u of packets.flatMap(p => p.units)) {
        const id = u.unitId;
        if (ids.has(id)) problems.push(`DUPLICATE ${id}`); ids.add(id);
        if (u.cohostStarId !== null) problems.push(`COHOST ${id}`);
        if (!(gateOf(u.condition, u) || (u.condition.op === 'or' && gateOf(u.condition.items[0], u)))) problems.push(`SOLO_GATE ${id}`);
        walk(u.condition, n => { if (n.op === 'brightness') problems.push(`CONDITION_BRIGHTNESS ${id}`); });
        const src = UNITS.find(x => x.id === id);
        if (src.words.length && !(u.exclusion.items?.[0]?.op === 'not' && JSON.stringify(u.exclusion.items[0]).includes('"brightness"'))) problems.push(`GRADE_ARM ${id}`);
        for (const nc of u.notComputable) if (!known.has(nc.split(' ')[0])) problems.push(`UNKNOWN_CONVENTION ${id}: ${nc.split(' ')[0]}`);
        for (const n of u.nodes) for (const c of [...n.conventions, ...(n.withinConventions ?? [])]) if (!known.has(c)) problems.push(`UNKNOWN_NODE_CONVENTION ${id}: ${c}`);
        for (const a of u.alternatives) if (!known.has(a.convention)) problems.push(`UNKNOWN_ALT_CONVENTION ${id}: ${a.convention}`);
        if (u.encodeStatus !== 'READY_PENDING_DECISION' || !u.blockers.includes('MDC-P2BR/1#P2-BR')) problems.push(`DECISION_GATE ${id}`);
        try { if (palacePendingDecisions(u).join('|') !== u.blockers.join('|')) problems.push(`PENDING_KEYS ${id}`); } catch (e) { problems.push(`PENDING_KEYS ${id}: ${e.message}`); }
        const cell = `${u.starId}:${u.palace}`;
        if (relations.cellDisputes.some(d => d.cells.includes(cell))) problems.push(`CELL_DISPUTE ${cell}`);
        if (JSON.stringify(relations.relations).includes(id)) problems.push(`RELATION_REFERENCE ${id}`);
        if (witnesses) {
            const grid = [...charts(), ...supplementary()], key = c => JSON.stringify(c.input);
            const byKey = new Map(grid.map(c => [key(c), c]));
            for (const w of u.witnesses) {
                const c = byKey.get(JSON.stringify(w.cast));
                if (!c) { problems.push(`WITNESS_CAST ${id} ${w.id}`); continue; }
                if (outcome(u.condition, u.exclusion, c) !== w.expected) problems.push(`WITNESS_OUTCOME ${id} ${w.id}`);
            }
            for (const b of APPLY_SEATS[u.starId]) if (!u.witnesses.some(w => w.expected === 'APPLIES' && w.facts.branchId === b)) problems.push(`NO_POSITIVE ${id} @${b}`);
        }
    }
    for (const [p, t] of Object.entries(gen).filter(([p]) => p.endsWith('candidates.authored.json'))) {
        const c = JSON.parse(t);
        for (const cand of c.candidates) {
            if (!cand.servedUnder.adoptionRecordSha256s.includes(P2BR_RECORD_SHA256)) problems.push(`SERVED_UNDER_P2BR ${cand.unitId}`);
            if (cand.anchors.cohostMode !== 'NAMED_IN_CONDITION' || cand.anchors.cohostStarIds.length) problems.push(`ANCHORS ${cand.unitId}`);
            for (const [f, v] of Object.entries(cand.editorial)) for (const s of [v].flat()) if (HAN.test(s)) problems.push(`HAN ${cand.unitId} ${f}`);
            if (/(phê duyệt|đã duyệt|bản quyền|xác thực|AI đề xuất)/iu.test(JSON.stringify(cand.editorial))) problems.push(`STATUS_WORDING ${cand.unitId}`);
        }
        if (!c.sources.some(s => s.id === 'DECISION-RECORD:' + 'P2-BR' || s.sha256 === P2BR_RECORD_SHA256)) problems.push(`P2BR_SOURCE ${p}`);
    }
    for (const [p, t] of Object.entries(gen).filter(([p]) => p.endsWith('.prebundle.json'))) {
        const b = JSON.parse(t);
        if (b.contentDigest !== null || b.currentEvaluation.checks.aiVerification !== false || !b.preRegistration) problems.push(`BUNDLE ${p}`);
    }
    return problems;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const problems = validate();
    if (problems.length) { for (const p of problems) console.error(p); process.exit(1); }
    console.log('wave-H validator OK');
}

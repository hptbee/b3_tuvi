#!/usr/bin/env node
// Static validator for the PP1 successor packet. No engine cast: it reads the committed engine evidence (witness-verification.json,
// reachability.json); the engine checks themselves are tools/verify-witnesses.mjs --check and tools/sweep.mjs --check.
//   node validate-pp1-successors.mjs     prints "OK ..." or the error list (exit 1)
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { build } from './build-units.mjs';
import { BASES, SUCCESSORS, NEW_RELATIONS_W1A, NEW_RELATIONS_W2B, ARM_DEFS, OPENINGS, GENERAL_VERDICT, POLARITY, RELEASED_AT_AUTHORING } from './units.src.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..', '..');
const lf = (t) => t.replace(/\r\n/g, '\n');
const read = (p) => lf(readFileSync(join(ROOT, p), 'utf8'));
const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');
// The only fields a successor may change, and add, relative to the frozen unit it supersedes.
export const REPLACED = ['exclusion', 'conventions', 'nodes', 'notes', 'witnesses', 'expected', 'encodeStatus', 'blockers', 'relations', 'publication'];
export const ADDED = ['exclusionSourceLines', 'encodeStatusBefore', 'supersedes', 'successor'];
const PUBLIC_KEYS = /publicContent|editorial|sentenceMap|paragraphs|conditionVi|cautionVi|relationNoticeVi/;

const FAV = 'FAVOURABLE', UNF = 'UNFAVOURABLE';
/** Per-domain polarity (rule R-PP1). */
export function polarity(u) {
    if (u.valence === 'MIXED') { const m = POLARITY[u.unitId]; if (!m) return null; return Object.entries(m).filter(([k]) => k !== 'note'); }
    if (u.valence === FAV || u.valence === UNF) return u.domains.map((d) => [d, u.valence === FAV ? 'FAV' : 'UNF']);
    return [];
}
const generalDomain = (u, d) => d === 'FORTUNE' || Object.hasOwn(GENERAL_VERDICT, u.unitId);
/** Rule R-PP1: opposite polarity on a shared domain, or with either side's verdict general. */
export function contrary(s, p) {
    const ps = polarity(s), pp = polarity(p);
    if (ps === null || pp === null) return null;
    return ps.some(([ds, xs]) => pp.some(([dp, xp]) => xs !== xp && (ds === dp || generalDomain(s, ds) || generalDomain(p, dp))));
}
const releasedIds = (artifact) => new Set(artifact.candidates.filter((c) => (c.publication?.state ?? c.publication) === 'released')
    .map((c) => Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8')));

export function validate({ packet = JSON.parse(read('docs/knowledge/research/v3-m3-menh-pp1-successors/pp1-successor-units.json')),
    verification = JSON.parse(read('docs/knowledge/research/v3-m3-menh-pp1-successors/witness-verification.json')),
    reachability = JSON.parse(read('docs/knowledge/research/v3-m3-menh-pp1-successors/reachability.json')),
    artifact = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json')) } = {}) {
    const errors = [];
    const err = (m) => errors.push(m);
    // 1. Rebuild.
    const { doc, errors: be } = build();
    be.forEach((e) => err(`build: ${e}`));
    if (JSON.stringify(doc) !== JSON.stringify(packet)) err('pp1-successor-units.json differs from a rebuild');
    const frozen = Object.fromEntries(Object.entries(BASES).map(([k, b]) => [k, JSON.parse(read(b.packetRef))]));
    const released = releasedIds(artifact);
    const relationsOf = { wave1a: [...frozen.wave1a.relations, ...NEW_RELATIONS_W1A], wave2b: [...frozen.wave2b.relations, ...NEW_RELATIONS_W2B] };
    const newRel = { wave1a: NEW_RELATIONS_W1A, wave2b: NEW_RELATIONS_W2B };
    // 2. Relations never touch a released record (a symmetric relation would change its digest and its served result).
    for (const [k, rs] of Object.entries(newRel)) for (const r of rs) {
        for (const id of [r.left, r.right]) {
            if (!frozen[k].units.some((u) => u.unitId === id)) err(`relation ${r.left}↔${r.right}: unknown unit ${id}`);
            if (released.has(id)) err(`relation ${r.left}↔${r.right} touches the released record ${id}`);
        }
        if (!/^(PROPOSED_PP1)$/.test(r.status ?? 'PROPOSED_PP1')) err(`relation ${r.left}↔${r.right}: status ${r.status}`);
        if (r.peerEffect === 'LIVE_PEER' && !SUCCESSORS.some((s) => s.unitId === r.left)) err(`relation ${r.left}↔${r.right}: left side is not a successor`);
    }
    for (const id of RELEASED_AT_AUTHORING) if (!released.has(id)) err(`RELEASED_AT_AUTHORING lists ${id}, which the release artifact no longer releases: re-check rule (b)`);
    if (packet.units.length !== SUCCESSORS.length) err('successor count');
    for (const s of SUCCESSORS) {
        const u = packet.units.find((x) => x.unitId === s.unitId);
        if (!u) { err(`${s.unitId}: missing`); continue; }
        const old = frozen[s.base].units.find((x) => x.unitId === s.unitId);
        // 3. Same id, exact frozen digest, only the permitted fields change.
        if (u.supersedes.unitDigest !== reviewedDigest(old) || u.supersedes.packetSha256 !== sha(read(BASES[s.base].packetRef))) err(`${s.unitId}: supersedes does not bind the frozen unit`);
        for (const k of new Set([...Object.keys(old), ...Object.keys(u)])) {
            if (ADDED.includes(k)) { if (Object.hasOwn(old, k)) err(`${s.unitId}: ${k} already in the frozen unit`); continue; }
            if (!Object.hasOwn(u, k)) { err(`${s.unitId}: field ${k} dropped`); continue; }
            if (!REPLACED.includes(k) && JSON.stringify(u[k]) !== JSON.stringify(old[k])) err(`${s.unitId}: field ${k} changed`);
        }
        if (JSON.stringify(u.condition) !== JSON.stringify(old.condition) || JSON.stringify(u.alternatives) !== JSON.stringify(old.alternatives)) err(`${s.unitId}: condition side changed`);
        if (JSON.stringify(u.nodes.filter((n) => n.side === 'condition')) !== JSON.stringify(old.nodes.filter((n) => n.side === 'condition'))) err(`${s.unitId}: condition nodes changed`);
        if (JSON.stringify(u.conventions.filter((c) => c.side === 'condition')) !== JSON.stringify(old.conventions.filter((c) => c.side === 'condition'))) err(`${s.unitId}: condition conventions changed`);
        if (PUBLIC_KEYS.test(JSON.stringify(Object.keys(u))) || PUBLIC_KEYS.test(JSON.stringify(Object.keys(u.successor)))) err(`${s.unitId}: public-text field present`);
        if (u.publication !== 'WITHHELD' || u.successor.status !== 'BLOCKED' && u.successor.status !== 'READY') err(`${s.unitId}: publication/status`);
        // 4. Arms: every arm holds an unresolved conjunct, so the exclusion can never MATCH (never EXCLUDED, only UNRESOLVED).
        const armsOf = (t) => (t.op === 'or' ? t.items : [t]);
        if (s.arms.length) {
            const arms = armsOf(u.exclusion);
            if (arms.length !== s.arms.length) err(`${s.unitId}: arm count`);
            for (const a of arms) if (!(a.op === 'unresolved' || (a.op === 'and' && a.items.some((x) => x.op === 'unresolved')))) err(`${s.unitId}: an arm can MATCH`);
            const ruNodes = u.nodes.filter((n) => n.side === 'exclusion' && n.op === 'unresolved');
            if (ruNodes.length !== s.arms.length || ruNodes.some((n) => n.origin !== 'RESEARCH_UNRESOLVED' || !n.conventions.includes('RU.READING_OPEN'))) err(`${s.unitId}: arm nodes`);
            if (u.encodeStatus === 'READY') err(`${s.unitId}: READY with an open arm`);
            for (const k of s.arms) if (!OPENINGS.includes(ARM_DEFS[k].unitId) && !released.has(ARM_DEFS[k].unitId)) err(`${s.unitId}: arm ${k} is neither an opening nor a released record (rule (a) applies)`);
        } else if (u.exclusion !== old.exclusion) err(`${s.unitId}: exclusion changed without an arm`);
        // 5. R-PP1 completeness against the sweep; 6. no dead or unjustified new relation.
        const r = reachability.perSuccessor[s.unitId];
        if (!r || r.conditionMatch < 1) { err(`${s.unitId}: no sweep chart meets the condition`); continue; }
        if (r.results.APPLIES || r.withoutArms.APPLIES) err(`${s.unitId}: a sweep chart gives a convention-free APPLIES (servable): ${JSON.stringify(r)}`);
        const section = frozen[s.base].units.filter((x) => x.starId === BASES[s.base].star && x.unitId !== s.unitId);
        const peers = new Set(relationsOf[s.base].filter((x) => x.peerEffect === 'LIVE_PEER' && (x.left === s.unitId || x.right === s.unitId)).map((x) => (x.left === s.unitId ? x.right : x.left)));
        const armUnits = new Set(s.arms.map((k) => ARM_DEFS[k].unitId));
        for (const p of section) {
            const c = contrary(old, p);
            if (c === null) { err(`${s.unitId} vs ${p.unitId}: MIXED unit without a polarity map`); continue; }
            const coLive = r.coLive[p.unitId] ?? 0;
            if (c && coLive > 0 && !peers.has(p.unitId) && !armUnits.has(p.unitId)) err(`${s.unitId}: contrary clause ${p.unitId} is live on ${coLive} sweep chart(s) but neither related nor an arm`);
            if (c && coLive > 0 && released.has(p.unitId) && !armUnits.has(p.unitId)) err(`${s.unitId}: contrary released record ${p.unitId} must be an arm`);
            if (c && coLive > 0 && OPENINGS.includes(p.unitId) && !OPENINGS.includes(s.unitId) && !armUnits.has(p.unitId)) err(`${s.unitId}: contrary opening ${p.unitId} against a specific line must be an arm`);
        }
        for (const x of newRel[s.base].filter((x) => x.peerEffect === 'LIVE_PEER' && x.left === s.unitId)) {
            const p = frozen[s.base].units.find((y) => y.unitId === x.right);
            if (!(r.coLive[x.right] > 0)) err(`${s.unitId}↔${x.right}: dead relation (0 co-live sweep charts)`);
            if (!contrary(old, p) && x.type !== 'qualifies') err(`${s.unitId}↔${x.right}: not contrary under R-PP1 and not a qualifier`);
        }
        for (const k of s.arms) if (!(r.coLive[ARM_DEFS[k].unitId] > 0)) err(`${s.unitId}: arm ${k} opening is never live with the condition`);
        // 7. Witness coverage: a positive (or former positive), two negatives, and every live peer required on some witness.
        const roles = u.witnesses.map((w) => w.role);
        if (!roles.some((x) => x === 'positive' || x === 'former_positive') || roles.filter((x) => x === 'negative').length < 2 || !roles.includes('former_positive')) err(`${s.unitId}: witness roles ${roles}`);
        const required = new Set(u.witnesses.flatMap((w) => w.livePeersRequired));
        for (const p of peers) if ((r.coLive[p] ?? 0) > 0 && !required.has(p)) err(`${s.unitId}: live peer ${p} has no witness requiring it`);
        // 8. Engine evidence: every witness of this successor verified, with the recorded outcome.
        for (const w of u.witnesses) {
            const o = verification.observations.find((x) => x.id === `${s.unitId}#${w.id}`);
            if (!o || o.actual !== w.expected) err(`${s.unitId}#${w.id}: no matching verified observation`);
            if (o && s.arms.length && ['positive', 'former_positive'].includes(w.role) && o.exclusion !== 'UNRESOLVED') err(`${s.unitId}#${w.id}: arm not UNRESOLVED on a positive`);
        }
    }
    if (verification.counts.failures !== 0) err('witness verification has failures');
    if (verification.unitsSha256 !== sha(read('docs/knowledge/research/v3-m3-menh-pp1-successors/pp1-successor-units.json'))) err('witness-verification.json is not bound to the current units file');
    return errors;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const errors = validate();
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    console.log(`OK pp1 successors: ${SUCCESSORS.length} successors, ${NEW_RELATIONS_W1A.length + NEW_RELATIONS_W2B.length} relations, R-PP1 complete against the sweep, no servable chart`);
}

#!/usr/bin/env node
// Static validator for the Mệnh next-cohort assessment. Read-only: it checks every claim against the frozen
// packets, the B19D19 disposition and the committed coverage observation. It never evaluates or adopts anything.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
export const ASSESSMENT = 'docs/knowledge/research/v3-m3-menh-next-cohort-assessment/assessment.json';
export const WAVE2_PINS = 'backend/src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json';
const CLASSES = ['SOURCE_DISPUTE', 'RULE_E_LIVE_PEER', 'INTEGRATION_REVIEW_WITHHELD'];
export const readJson = (p) => JSON.parse(fs.readFileSync(resolve(ROOT, p), 'utf8'));

export function loadInputs(a) {
    const packets = Object.fromEntries(Object.entries(a.inputs.packets).map(([k, p]) => [k, readJson(p)]));
    return { packets, coverage: readJson(a.inputs.coverage), dispositions: readJson(a.inputs.dispositions), wave2Pins: readJson(WAVE2_PINS) };
}

const unitIn = (packet, id) => packet?.units.find((u) => u.unitId === id) ?? null;
const livePeers = (packet, id) => [...new Set([
    ...(packet.relations ?? []).filter((r) => r.peerEffect === 'LIVE_PEER' && (r.left === id || r.right === id)).map((r) => (r.left === id ? r.right : r.left)),
    ...(unitIn(packet, id)?.relations ?? []).filter((r) => r.peerEffect === 'LIVE_PEER').map((r) => r.with),
].filter(Boolean))];
const relationOf = (packet, left, right) => {
    const pair = (r) => (r.left === left && r.right === right) || (r.left === right && r.right === left);
    const top = (packet.relations ?? []).find(pair);
    if (top) return top.peerEffect;
    const inline = unitIn(packet, left)?.relations?.find((r) => r.with === right);
    return inline?.peerEffect ?? null;
};

export function validateAssessment(a, { packets, coverage, dispositions, wave2Pins }) {
    const p = [];
    if (a.schema !== 'b3.menh-next-cohort-assessment/1') p.push('schema');
    if (a.method !== 'NONE' || a.releaseAuthority !== 'NONE' || a.scope !== 'RESEARCH_ONLY' || a.adopts !== false || a.changesUnits !== false) p.push('authority fields');
    const cov = new Map(coverage.units.map((u) => [u.unitId, u]));
    const verified = coverage.units.filter((u) => u.closed.verified).length;
    const partial = coverage.units.filter((u) => u.closed.eligible && !u.closed.verified).length;
    if (a.verifiedBaseline.verified !== verified || a.verifiedBaseline.partial !== partial) p.push(`baseline ${verified}/${partial}`);
    if (a.verifiedBaseline.newlyVerifiedByThisPacket !== 0) p.push('this packet verifies nothing');
    const ranks = a.candidates.map((c) => c.rank);
    if (!isDeepStrictEqual(ranks, ranks.map((_, i) => i + 1))) p.push('ranks');
    const requestIds = new Set(a.decisionRequests.map((d) => d.id));
    for (const c of a.candidates) {
        const u = unitIn(packets[c.packet], c.unitId);
        if (!u) { p.push(`${c.unitId}: not in ${c.packet}`); continue; }
        if (u.encodeStatus !== c.encodeStatus) p.push(`${c.unitId}: encodeStatus ${u.encodeStatus}`);
        if (!isDeepStrictEqual(u.blockers, c.blockers)) p.push(`${c.unitId}: blockers differ`);
        if (c.researchOnlyUnlock !== false) p.push(`${c.unitId}: no candidate is research-only unlockable`);
        if (cov.get(c.unitId)?.closed.verified !== false) p.push(`${c.unitId}: must be closed-not-verified`);
        if (!CLASSES.includes(c.blockerClass)) p.push(`${c.unitId}: unknown blockerClass ${c.blockerClass}`);
        for (const ref of c.cheapestUnlock) for (const id of ref.match(/DR-[A-Z0-9-]+/g) ?? []) if (!requestIds.has(id)) p.push(`${c.unitId}: unknown request ${id}`);
        if (c.blockerClass === 'INTEGRATION_REVIEW_WITHHELD') {
            const reason = wave2Pins.families.map((f) => f.withheldReady[c.unitId]).find(Boolean);
            if (reason !== c.withheldReason) p.push(`${c.unitId}: withheld reason differs from the registration`);
        }
        if (c.blockerClass === 'SOURCE_DISPUTE') {
            const d = dispositions.dispositions.find((x) => x.dispositionId === c.disposition.id);
            if (!d || d.disposition !== c.disposition.expected || d.resolutionClaim !== false) p.push(`${c.unitId}: disposition ${c.disposition.id} changed`);
            if (!(u.disputes ?? []).includes(c.disposition.id)) p.push(`${c.unitId}: unit does not carry ${c.disposition.id}`);
        }
        if (c.blockerClass === 'RULE_E_LIVE_PEER') {
            if (relationOf(packets[c.packet], c.unitId, c.peer.unitId) !== c.peer.peerEffect) p.push(`${c.unitId}: peer relation is not ${c.peer.peerEffect}`);
            const live = livePeers(packets[c.packet], c.unitId);
            if (live.length !== 1 || live[0] !== c.peer.unitId) p.push(`${c.unitId}: live peers are ${live}`);
            const peer = unitIn(packets[c.packet], c.peer.unitId);
            if (!peer || !isDeepStrictEqual(peer.blockers, c.peer.peerBlockers)) p.push(`${c.unitId}: peer blockers differ`);
            if (cov.get(c.unitId).closed.positiveWitnessLiteral !== false) p.push(`${c.unitId}: expected no positive literal`);
            for (const m of ['SIMULATED_ALL', 'SIMULATED_ALL_PROFILE_APPROVED']) if (cov.get(c.unitId).simulated[m].verified !== false) p.push(`${c.unitId}: ${m} verifies it`);
        }
    }
    for (const r of a.researchOpenNotCheap) {
        const u = unitIn(packets[r.packet], r.unitId);
        if (!u) p.push(`${r.unitId}: not in ${r.packet}`);
        else if (u.encodeStatus !== r.encodeStatus) p.push(`${r.unitId}: encodeStatus ${u.encodeStatus}`);
        else if (!isDeepStrictEqual(u.blockers, r.blockers)) p.push(`${r.unitId}: blockers differ`);
    }
    // Screen completeness: every non-verified Mệnh unit with no D-* blocker group is assessed exactly once.
    const screen = coverage.units.filter((u) => !u.closed.verified && !(u.blockerGroups ?? []).some((g) => /^D/.test(g))).map((u) => u.unitId).sort();
    const assessed = [...a.candidates, ...a.researchOpenNotCheap].map((x) => x.unitId).sort();
    if (!isDeepStrictEqual(screen, assessed)) p.push(`screen incomplete: missing ${screen.filter((x) => !assessed.includes(x))}; extra ${assessed.filter((x) => !screen.includes(x))}`);
    // Decision unlock lists equal the simulated-verified units of exactly that lifting combination.
    const labels = { 'D8A-SOLO': 'MDC-D8A/1#D8A-SOLO', 'D8-REG': 'MDC-D8/1#D8-REG', 'D8-L-AGREE/2': 'MDC-D8/1#D8-L-AGREE/2', 'L-10': 'MDC-D3/1#L-10', 'DN-COMBINED': 'MDC-D1-D6/1#DN-COMBINED' };
    const listed = new Set();
    for (const [key, ids] of Object.entries(a.decisionUnlocks)) {
        if (key === 'source') continue;
        const want = key.split(' + ').map((k) => labels[k.split(' ')[0]]).sort();
        if (want.some((x) => !x)) { p.push(`unknown decision key ${key}`); continue; }
        const actual = coverage.units.filter((u) => !u.closed.verified && u.simulated.SIMULATED_ALL.verified && isDeepStrictEqual([...(u.simulated.SIMULATED_ALL.lifted ?? [])].sort(), want)).map((u) => u.unitId).sort();
        if (!isDeepStrictEqual([...ids].sort(), actual)) p.push(`decisionUnlocks ${key} differs from coverage`);
        ids.forEach((id) => listed.add(id));
    }
    const allSim = coverage.units.filter((u) => !u.closed.verified && u.simulated.SIMULATED_ALL.verified).map((u) => u.unitId);
    if (allSim.some((id) => !listed.has(id))) p.push('decisionUnlocks incomplete');
    for (const d of a.decisionRequests) {
        if (d.adopted !== false) p.push(`${d.id}: must not be adopted`);
        if (!d.statement?.trim()) p.push(`${d.id}: statement`);
        for (const id of d.unlocks) if (!a.candidates.some((c) => c.unitId === id)) p.push(`${d.id}: unlocks unknown ${id}`);
    }
    if (fs.existsSync(resolve(ROOT, 'docs/planning/adoption'))) {
        // The simulation framing holds only while no domain decision is adopted: no DR-* record, no non-proposed adoption record.
        const recs = fs.readdirSync(resolve(ROOT, 'docs/planning/adoption')).filter((f) => /^DR-/i.test(f) || /\.adoption\.json$/.test(f));
        if (recs.length) p.push(`unexpected adoption records ${recs}`);
    }
    return p;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const a = readJson(ASSESSMENT), problems = validateAssessment(a, loadInputs(a));
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log(`Mệnh next-cohort assessment valid: ${a.candidates.length} candidates, ${a.decisionRequests.length} decision requests (none adopted), 0 units changed.`);
}

#!/usr/bin/env node
// Static validator for the cohort-A Mệnh decision packet (Thiên Đồng, Tham Lang, Thiên Lương, Thất Sát). Read-only: every
// claim is checked against the frozen J2 file, the frozen wave packets, the committed coverage observation, the committed
// simulation excerpt and the committed gate-closed cell scan. It never adopts, verifies or releases anything.
//   node docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/validate-decision-packet.mjs [--recompute]
// --recompute also re-runs tools/cell-scan.mjs on the production engine and requires byte-equal JSON.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
export const PACKET = 'docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/decision-packet.json';
export const WAVE2_PINS = 'backend/src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json';
const ADOPTION_DIR = 'docs/planning/adoption';
const STARS = ['thien_dong', 'tham_lang', 'thien_luong', 'that_sat'];
const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);
const PUNCT = /[，。、；：\s 　​]/g;
const lf = (p) => fs.readFileSync(resolve(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const sha = (s) => createHash('sha256').update(s).digest('hex');
export const readJson = (p) => JSON.parse(lf(p));
const bodySha = (o) => { const { contentSha256, ...body } = o; return sha(JSON.stringify(body)); };

export function loadInputs(d) {
    const packets = Object.fromEntries(Object.entries(d.inputs.packets).map(([k, p]) => [k, readJson(p)]));
    return {
        packets, j2Text: lf(d.inputs.j2.path), coverage: readJson(d.inputs.coverage), assessment: readJson(d.inputs.assessment),
        simulation: readJson(d.inputs.simulation), cellScan: readJson(d.inputs.cellScan), wave2Pins: readJson(WAVE2_PINS),
        proposals: Object.fromEntries(Object.entries(d.inputs.proposals ?? {}).map(([k, p]) => [k, readJson(p)])),
        fileSha: (p) => (fs.existsSync(resolve(ROOT, p)) ? sha(lf(p)) : null),
        adoptionFiles: fs.existsSync(resolve(ROOT, ADOPTION_DIR)) ? fs.readdirSync(resolve(ROOT, ADOPTION_DIR)) : [],
    };
}

// Characters of a J2 line not covered by any own-entry unit's encoded clause string or the STAR_IDENTITY clause. Plan
// segments are deliberately not used: they span whole sentences and would hide a clause no unit encodes.
export function uncovered(line, units, identity) {
    const mask = [...line].map(() => false);
    const mark = (t) => { const i = t ? line.indexOf(t) : -1; if (i >= 0) for (let k = i; k < i + t.length; k++) mask[k] = true; return i >= 0; };
    const missing = [];
    for (const u of units) if (!mark(u.clause)) missing.push(u.unitId);
    for (const c of identity) mark(c.clause);
    return { rest: [...line].filter((_, i) => !mask[i]).join('').replace(PUNCT, ''), missing };
}

export function validateDecisionPacket(d, inp) {
    const p = [];
    const { packets, coverage, simulation, cellScan } = inp;
    if (d.schema !== 'b3.menh-cohort-a-decision-packet/1') p.push('schema');
    if (d.method !== 'NONE' || d.releaseAuthority !== 'NONE' || d.scope !== 'RESEARCH_ONLY' || d.adopts !== false || d.changesUnits !== false
        || !Array.isArray(d.releases) || d.releases.length) p.push('authority fields');
    if (!/^[0-9a-f]{40}$/.test(d.base) || simulation.base !== d.base) p.push('base');
    if (sha(inp.j2Text) !== d.inputs.j2.fileLfSha256) p.push('j2 hash');
    for (const [k, c] of Object.entries(d.inputs.contracts)) if (inp.fileSha(c.path) !== c.lfSha256) p.push(`contract ${k} hash`);
    for (const s of d.nonJ2Sources) {
        if (s.path !== null && inp.fileSha(s.path) !== s.lfSha256) p.push(`nonJ2 ${s.source} hash`);
        if (s.alsoPinned && inp.fileSha(s.alsoPinned.path) !== s.alsoPinned.lfSha256) p.push(`nonJ2 ${s.source} text hash`);
    }
    if (bodySha(simulation) !== simulation.contentSha256) p.push('simulation contentSha256');
    if (bodySha(cellScan) !== cellScan.contentSha256 || cellScan.gate !== 'CLOSED') p.push('cell scan contentSha256 / gate');
    if (!isDeepStrictEqual(simulation.stars, STARS) || simulation.simulation?.startsWith('SIMULATED_ADOPTION_TEST_ONLY') !== true) p.push('simulation scope');

    // Source sweep: every natal character of the four J2 entries is already encoded.
    const lines = inp.j2Text.split('\n');
    if (!isDeepStrictEqual(d.sourceSweep.entries.map((e) => e.starId), STARS)) p.push('sweep stars');
    for (const e of d.sourceSweep.entries) {
        const pk = packets[e.packet], own = pk.units.filter((u) => u.starId === e.starId && u.palace === 'menh');
        const identity = (pk.identityClauses ?? []).filter((c) => c.host === e.starId);
        const left = [], natal = [];
        for (let n = e.startLine; n <= e.endLine; n++) {
            const here = own.filter((u) => u.locator.line === n), r = uncovered(lines[n - 1], here, identity.filter((c) => c.line === n));
            if (r.missing.length) p.push(`${e.starId} J2:${n}: clause not in line (${r.missing})`);
            // A row's shared seat / co-host context, carried by the plan clause of each named unit on that line, is not a clause.
            const ctx = (e.contextResiduals ?? []).find((c) => c.line === n);
            if (ctx) {
                const strip = (t) => t.replace(PUNCT, '');
                if (r.rest !== strip(ctx.text)) p.push(`${e.starId} J2:${n}: residual ${r.rest}`);
                for (const id of ctx.carriedBy) { const u = here.find((x) => x.unitId === id); if (!u || !strip(u.planClause?.text ?? '').includes(strip(ctx.text))) p.push(`${e.starId} J2:${n}: ${id} does not carry the context`); }
                natal.push(n);
            } else (r.rest ? left : natal).push(n);
        }
        if (!isDeepStrictEqual(left, [...e.headingLines, ...e.temporalLines].sort((a, b) => a - b))) p.push(`${e.starId}: uncovered lines ${left}`);
        if (!isDeepStrictEqual(natal, e.natalLines)) p.push(`${e.starId}: natal lines ${natal}`);
        for (const n of e.temporalLines) if (!(pk.notAuthored ?? []).some((x) => x.cell === `menh:${e.starId}` && x.startLine <= n && n <= x.endLine)) p.push(`${e.starId} J2:${n}: not a recorded notAuthored span`);
        for (const n of e.headingLines) if (!/^(天同|貪狼|天梁|七殺)(入(男|女)命吉兇訣|入限吉兇訣)?$/.test(lines[n - 1].trim())) p.push(`${e.starId} J2:${n}: not a heading`);
        if (own.some((u) => u.locator.line < e.startLine || u.locator.line > e.endLine)) p.push(`${e.starId}: a unit lies outside its entry (cross-entry units are not swept here)`);
    }

    // Per-star status against the packets, the allowlist and the coverage observation.
    const cov = new Map(coverage.units.map((u) => [u.unitId, u]));
    if (!(inp.wave2Pins.families ?? []).every((f) => Array.isArray(f.positiveUnitIds) && f.withheldReady && typeof f.withheldReady === 'object')) p.push('wave2 pins shape');
    const allowlisted = new Set((inp.wave2Pins.families ?? []).flatMap((f) => [...(f.positiveUnitIds ?? []), ...Object.keys(f.withheldReady ?? {})]));
    if (!isDeepStrictEqual(d.stars.map((s) => s.starId), STARS)) p.push('stars');
    for (const s of d.stars) {
        const own = packets[s.packet].units.filter((u) => u.starId === s.starId && u.palace === 'menh');
        if (own.length !== s.unitCount) p.push(`${s.starId}: unitCount ${own.length}`);
        const verified = own.filter((u) => cov.get(u.unitId)?.closed.verified === true).length;
        if (own.some((u) => !cov.has(u.unitId))) p.push(`${s.starId}: unit missing from coverage`);
        if (verified !== s.verifiedGateClosed || verified !== 0) p.push(`${s.starId}: verified ${verified}`);
        if (!/^BLOCKED_PENDING_OWNER_(DECISION|RULING)$/.test(s.status)) p.push(`${s.starId}: status`);
        const positiveAllowlisted = own.filter((u) => (inp.wave2Pins.families ?? []).some((f) => (f.positiveUnitIds ?? []).includes(u.unitId)));
        if (positiveAllowlisted.length) p.push(`${s.starId}: positive-allowlisted ${positiveAllowlisted.map((u) => u.unitId)}`);
        const ready = own.filter((u) => u.encodeStatus === 'READY').map((u) => u.unitId);
        for (const id of ready) if (!allowlisted.has(id) && !s.nearestUnits.some((n) => n.unitId === id)) p.push(`${s.starId}: READY ${id} not assessed`);
        for (const n of s.nearestUnits) {
            const u = own.find((x) => x.unitId === n.unitId);
            if (!u) { p.push(`${n.unitId}: not in ${s.packet}`); continue; }
            if (u.encodeStatus !== n.encodeStatus) p.push(`${n.unitId}: encodeStatus ${u.encodeStatus}`);
            if (!isDeepStrictEqual(u.blockers, n.blockers)) p.push(`${n.unitId}: blockers differ`);
        }
        // Completeness: every unit with at most one blocker is assessed.
        for (const u of own.filter((x) => x.blockers.length <= 1)) if (!s.nearestUnits.some((n) => n.unitId === u.unitId)) p.push(`${s.starId}: single-blocker unit ${u.unitId} not assessed`);
        for (const id of s.decisionRequestIds) if (!d.decisionRequests.some((r) => r.id === id)) p.push(`${s.starId}: unknown request ${id}`);
    }

    // Decision requests: unlocks equal the simulation excerpt; witnesses equal the frozen literals.
    const obs = (id, w) => simulation.observations.find((o) => o.unitId === id && o.witnessId === w);
    const simVerified = (id) => simulation.observations.some((o) => o.unitId === id && POSITIVE.has(o.expected) && POSITIVE.has(o.actual))
        && simulation.observations.some((o) => o.unitId === id && o.expected === 'DOES_NOT_APPLY' && o.actual === 'DOES_NOT_APPLY');
    for (const r of d.decisionRequests) {
        if (r.adopted !== false) p.push(`${r.id}: must not be adopted`);
        if (!r.statement?.trim() || !r.risks?.length || !r.afterAdoptionEngineering?.length) p.push(`${r.id}: statement / risks / engineering`);
        for (const x of r.unlocks) {
            const u = packets[x.packet]?.units.find((v) => v.unitId === x.unitId);
            if (!u) { p.push(`${x.unitId}: not in ${x.packet}`); continue; }
            if (u.valence !== x.valence || u.clause !== x.clause || u.locator.line !== x.line) p.push(`${x.unitId}: unit facts differ`);
            for (const w of x.witnesses) {
                const fw = u.witnesses.find((v) => v.id === w.witnessId);
                if (!fw || !isDeepStrictEqual(fw.cast, w.cast) || (fw.expected?.result ?? fw.expected) !== w.literal) p.push(`${x.unitId}/${w.witnessId}: witness differs from the frozen packet`);
                if (r.kind === 'EXISTING_CONTRACT_ADOPTION' && obs(x.unitId, w.witnessId)?.actual !== w.simulatedActual) p.push(`${x.unitId}/${w.witnessId}: simulatedActual`);
            }
            if (r.kind === 'EXISTING_CONTRACT_ADOPTION') {
                if (!isDeepStrictEqual(simulation.lifted[x.unitId], [r.decisionKey])) p.push(`${x.unitId}: not lifted by ${r.decisionKey} alone`);
                if (simVerified(x.unitId) !== x.simulatedVerified) p.push(`${x.unitId}: simulatedVerified`);
                const c = cov.get(x.unitId)?.simulated?.SIMULATED_ALL;
                if (!isDeepStrictEqual(c?.lifted, [r.decisionKey]) || c?.verified !== x.simulatedVerified) p.push(`${x.unitId}: committed coverage disagrees`);
            }
        }
        if (r.kind === 'EXISTING_CONTRACT_ADOPTION') {
            const prop = inp.proposals?.[r.contract];
            const wantText = prop ? r.statementsAdopted.map((id) => prop.statements.find((x) => x.startsWith(`${id}`) && /^S\d+[ :(]/.test(x) && x.split(/[ :(]/)[0] === id)).join(' ') : null;
            if (!prop || prop.decisionRef?.decisionId !== r.decisionId || r.statement !== wantText) p.push(`${r.id}: statement text differs from the proposal`);
            if (!r.ownerInstructionForm.startsWith(`ADOPT ${r.decisionId} at <full reviewedCommit>: ${r.statementsAdopted.join(', ')}.`)) p.push(`${r.id}: instruction form`);
            const want = Object.entries(simulation.lifted).filter(([, v]) => isDeepStrictEqual(v, [r.decisionKey])).map(([k]) => k).sort();
            if (!isDeepStrictEqual(r.unlocks.map((x) => x.unitId).sort(), want)) p.push(`${r.id}: unlock list differs from the simulation (${want})`);
        } else if (r.kind === 'OWNER_DOMAIN_RULING') {
            const def = inp.assessment.decisionRequests.find((x) => x.id === r.id);
            if (!def || def.adopted !== false || !isDeepStrictEqual(def.unlocks, r.unlocks.map((x) => x.unitId))) p.push(`${r.id}: differs from its definition`);
            for (const x of r.unlocks) if (simulation.lifted[x.unitId] || x.simulatedVerified !== null) p.push(`${x.unitId}: wave 2e is never simulated`);
        } else if (r.kind === 'PROPOSED_OWNER_RULING') {
            if (inp.assessment.decisionRequests.some((x) => x.id === r.id)) p.push(`${r.id}: already defined in the assessment`);
            for (const x of r.unlocks) if (simulation.lifted[x.unitId] || x.simulatedVerified !== null || x.witnesses.some((w) => w.simulatedActual !== null)) p.push(`${x.unitId}: a proposed ruling is never simulated`);
        } else p.push(`${r.id}: kind`);
    }
    // The fresh simulation reproduces the committed coverage observation for every unit of the four cells.
    for (const u of coverage.units.filter((x) => STARS.some((s) => x.unitId.startsWith(`M3:menh:${s}:`))))
        if (!isDeepStrictEqual(u.simulated?.SIMULATED_ALL?.lifted ?? null, simulation.lifted[u.unitId] ?? null)) p.push(`${u.unitId}: simulation differs from committed coverage`);
    const covered = new Set(d.decisionRequests.flatMap((r) => r.unlocks.map((x) => x.unitId)));
    for (const id of Object.keys(simulation.lifted)) if (!covered.has(id)) p.push(`simulated lift ${id} not in any request`);
    if (Object.keys(simulation.lifted).some((id) => id.includes(':thien_dong:'))) p.push('a Thiên Đồng unit is simulated');

    // Cell scan: targets equal the committed scan, sit on each unit's positive witness, and list every adverse peer left open.
    const valence = new Map(Object.values(packets).flatMap((pk) => pk.units.map((u) => [u.unitId, u.valence])));
    if (cellScan.scans.length !== d.cellScanTargets.length) p.push('cell scan count');
    d.cellScanTargets.forEach((t, i) => {
        const s = cellScan.scans[i];
        if (!s || s.forUnit !== t.forUnit || s.starId !== t.starId || !isDeepStrictEqual(s.cast, t.cast) || s.state !== 'evaluated' || s.calendarCertainty !== 'COMPUTED') { p.push(`cell scan ${t.forUnit}`); return; }
        const unlock = d.decisionRequests.flatMap((r) => r.unlocks).find((x) => x.unitId === t.forUnit);
        const pos = unlock?.witnesses.find((w) => POSITIVE.has(w.literal));
        if (!pos || !isDeepStrictEqual(pos.cast, t.cast)) p.push(`${t.forUnit}: scan cast is not its positive witness`);
        const open = Object.entries(s.byResult).filter(([k]) => !['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED'].includes(k)).flatMap(([, ids]) => ids).filter((id) => id !== t.forUnit && ['UNFAVOURABLE', 'MIXED'].includes(valence.get(id))).sort();
        if (!isDeepStrictEqual([...(t.adverseNotDeterminable ?? [])].sort(), open)) p.push(`${t.forUnit}: adverseNotDeterminable should be ${open}`);
        const fav = Object.entries(s.byResult).filter(([k]) => !['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED'].includes(k)).flatMap(([, ids]) => ids).filter((id) => id !== t.forUnit && valence.get(id) === 'FAVOURABLE').sort();
        if (!isDeepStrictEqual([...(t.favourableNotDeterminable ?? [])].sort(), fav)) p.push(`${t.forUnit}: favourableNotDeterminable should be ${fav}`);
    });
    for (const x of d.decisionRequests.flatMap((r) => r.unlocks)) {
        if (x.simulatedVerified === false) continue;
        const pos = x.witnesses.find((w) => POSITIVE.has(w.literal));
        if (!d.cellScanTargets.some((t) => t.starId === x.unitId.split(':')[2] && isDeepStrictEqual(t.cast, pos?.cast))) p.push(`${x.unitId}: no cell scan on its positive witness`);
    }

    // The simulation framing holds only while nothing is adopted.
    const records = inp.adoptionFiles.filter((f) => /\.adoption\.json$/.test(f) && !/\.proposed\.json$/.test(f));
    if (records.length) p.push(`adoption records exist (${records}): re-derive this packet`);
    return p;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const d = readJson(PACKET), inp = loadInputs(d), problems = validateDecisionPacket(d, inp);
    if (process.argv.includes('--recompute')) {
        const { scan } = await import('./tools/cell-scan.mjs');
        if (!isDeepStrictEqual(await scan(d), inp.cellScan)) problems.push('cell-scan.json does not reproduce on this tree');
    }
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log(`Cohort-A Mệnh decision packet valid: ${d.stars.length} stars blocked, ${d.decisionRequests.length} decision requests (none adopted), 0 units changed, 0 released.`);
}

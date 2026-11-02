#!/usr/bin/env node
// Read-only Mệnh 14-star coverage audit. Writes NO file (JSON on stdout), adopts NOTHING, publishes NOTHING.
//
//   node backend/scripts/menhCoverageAudit.mjs closed            > closed.json   (gate closed: production authority, ~2-4 min)
//   node backend/scripts/menhCoverageAudit.mjs simulate <MODE>   > sim.json      (SIMULATED_ADOPTION_TEST_ONLY, ~5 min per mode)
//   node backend/scripts/menhCoverageAudit.mjs combine closed.json [sim.json ...] > MENH_14_STAR_COVERAGE.json
//
// MODE is SIMULATED_ALL (every decision, real unapproved brightness profile) or SIMULATED_ALL_PROFILE_APPROVED.
// The oracle is each research packet's literal witness.expected; evaluator output is never an oracle.
// "verified" uses the definition of backend/scripts/m3DomainContractMetrics.mjs: positive-eligible unit with a premise-clean
// witness whose literal and actual are both positive AND a premise-clean witness whose literal and actual are both DOES_NOT_APPLY.
// Simulated counts are hypothetical: they are never adoption, production or release.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../../', import.meta.url));
const [mode, ...args] = process.argv.slice(2);
const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);
const castKey = (cast) => JSON.stringify(Object.entries(cast).sort());
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
const bump = (m, k, n = 1) => { m[k] = (m[k] ?? 0) + n; };
const log = (...a) => console.error(...a);

async function loadWaves() {
    const { loadP2Wave1 } = await import('../src/knowledge/semantics/interpretationV3/p2Wave1.js');
    const { loadP2Wave2 } = await import('../src/knowledge/semantics/interpretationV3/p2Wave2.js');
    const wave1 = loadP2Wave1(root), wave2 = loadP2Wave2(root, wave1);
    return { wave1, wave2 };
}
function witnessList(wave1, wave2) {
    const out = [];
    for (const { packet } of wave1.sources.contexts) for (const u of packet.units) for (const w of u.witnesses) out.push({ wave: 'w1', unitId: u.unitId, id: w.id, expected: w.expected, cast: w.cast });
    for (const { packet } of wave2.sources.contexts) for (const u of packet.units) for (const w of wave2.sources.effectiveWitnesses.get(u.unitId)) if (w.kind === 'ENGINE_CAST') out.push({ wave: 'w2', unitId: u.unitId, id: w.id, expected: w.expected, cast: w.cast });
    return out;
}

async function closed() {
    const { wave1, wave2 } = await loadWaves();
    const { verifyP2Wave1 } = await import('../src/knowledge/semantics/interpretationV3/p2Wave1Verification.js');
    const { verifyP2Wave2 } = await import('../src/knowledge/semantics/interpretationV3/p2Wave2Verification.js');
    const { inspectPreparedP2Unit } = await import('../src/knowledge/semantics/interpretationV3/applicability.js');
    const { classifyBlocker } = await import('../src/knowledge/semantics/domainContracts/blockerGroups.js');
    log('verifying Wave 1'); const v1 = verifyP2Wave1(wave1);
    log('verifying Wave 2'); const v2 = verifyP2Wave2(wave2);
    const observations = [...v1.observations.map((o) => ({ wave: 'w1', ...o })), ...v2.observations.map((o) => ({ wave: 'w2', ...o }))]
        .map((o) => ({ wave: o.wave, unitId: o.unitId, witnessId: o.witnessId, expected: o.sourceExpected ?? o.expected, actual: o.actual, premiseClean: o.premiseProblems.length === 0, passed: o.passed }));
    const units = [...wave1.inventory.map((r) => ({ ...r, wave: 'W1' })), ...wave2.inventory.map((r) => ({ ...r, wave: 'W2' }))].map((r) => ({
        unitId: r.unitId, layer: r.wave, family: r.family ?? null, starId: r.starId, palaceId: r.palaceId, encodeStatus: r.encodeStatus,
        authority: r.authority ?? (r.interpretationAllowed ? 'READY_PRIVATE_ONLY' : r.encodeStatus), withheldReason: r.withheldReason ?? null,
        compiled: r.compiled, interpretationAllowed: r.interpretationAllowed, blockers: r.blockers,
        blockerGroups: [...new Set(r.blockers.map(classifyBlocker))].sort(), predicateNeeds: [...new Set(r.predicateNeeds)].sort(),
        engineCastWitnesses: observations.filter((o) => o.unitId === r.unitId).length, publication: r.publication }));
    // Ref001 packet units and legacy migrated candidates at Mệnh (the pinned P2 corpus); no engine-cast witness oracle exists for them here.
    const corpus = wave1.corpus, packetIds = new Set(corpus.packet.units.map((u) => u.unitId));
    const legacy = [];
    for (const e of corpus.entries) {
        const u = inspectPreparedP2Unit(e.handle).unit, hosts = u.anchors.stars.filter((s) => s.role === 'host').map((s) => s.starId);
        if (u.anchors.palace.functionPalaceId !== 'menh') continue;
        legacy.push({ unitId: e.id, layer: packetIds.has(e.id) ? 'REF001_PACKET' : 'LEGACY_MIGRATED_CONTEXT', starId: hosts.length === 1 ? hosts[0] : hosts.join('+'),
            palaceId: 'menh', compiled: true, disposition: e.disposition, interpretationAllowed: null, publication: 'WITHHELD' });
    }
    for (const a of corpus.authored.filter((x) => !x.handle && x.raw.palace === 'menh'))
        legacy.push({ unitId: a.id, layer: 'REF001_PACKET', starId: a.raw.starId, palaceId: 'menh', compiled: false, disposition: a.disposition, interpretationAllowed: null, publication: 'WITHHELD' });
    // Every Ref001 packet unit (all palaces) and every legacy migrated candidate, for the 168-cell ledger.
    const dispositions = new Map([...corpus.entries.map((e) => [e.id, e.disposition]), ...corpus.authored.filter((a) => !a.handle).map((a) => [a.id, a.disposition])]);
    const ref001Packet = corpus.packet.units.map((u) => ({ unitId: u.unitId, starId: u.starId, palaceId: u.palace, encodeStatus: u.encodeStatus ?? null,
        disposition: dispositions.get(u.unitId) ?? 'MISSING', compiled: !!corpus.entries.find((e) => e.id === u.unitId)?.handle }));
    const legacyAll = corpus.entries.filter((e) => !packetIds.has(e.id)).map((e) => {
        const u = inspectPreparedP2Unit(e.handle).unit, hosts = u.anchors.stars.filter((s) => s.role === 'host').map((s) => s.starId);
        return { unitId: e.id, starId: hosts.length === 1 ? hosts[0] : null, palaceId: u.anchors.palace?.functionPalaceId ?? null, disposition: e.disposition };
    });
    return { schema: 'b3.menh-coverage-closed/1', authority: 'GATE_CLOSED (no adoption record; production)', units, legacy, ref001Packet, legacyAll, observations,
        verificationPassed: { w1: v1.passed, w2: v2.passed }, castCount: { w1: v1.castCount, w2: v2.castCount } };
}

async function simulate(label) {
    const { wave1, wave2 } = await loadWaves();
    const { prepareV3Chart } = await import('../src/knowledge/semantics/interpretationV3/applicability.js');
    const { castLocalChart, LOCAL_PROFILE } = await import('../src/knowledge/semantics/interpretationV3/natalCast.js');
    const { evaluateV3BatchUnderDomainContractsForSimulation } = await import('../src/knowledge/semantics/interpretationV3/domainContractBatch.js');
    const { createSimulatedAdoption } = await import('../src/knowledge/semantics/domainContracts/simulation.js');
    const { inspectAuthority } = await import('../src/knowledge/semantics/domainContracts/index.js');
    const { hourBranchIndex } = await import('../src/engine/hourBranch.js');
    const make = { SIMULATED_ALL: () => createSimulatedAdoption(), SIMULATED_ALL_PROFILE_APPROVED: () => createSimulatedAdoption({ profileApproval: true }) }[label];
    if (!make) throw Error(`unknown simulation mode ${label}`);
    const capability = make(), authority = inspectAuthority(capability);
    if (authority.mode !== 'SIMULATED_ADOPTION_TEST_ONLY') throw Error('not a simulation capability');
    const witnesses = witnessList(wave1, wave2), waves = { w1: [...wave1.corpus.entries.map((e) => e.handle), ...wave1.handles], w2: wave2.handles };
    const groups = new Map();
    for (const w of witnesses) { const k = `${w.wave}|${castKey(w.cast)}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(w); }
    const observations = [], lifted = {};
    let n = 0;
    for (const group of groups.values()) {
        const cast = group[0].cast, { normalizedChart, calendar } = castLocalChart(cast);
        const prepared = prepareV3Chart(normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) });
        if (!prepared.valid) throw Error('WITNESS_CHART_INVALID');
        const batch = evaluateV3BatchUnderDomainContractsForSimulation(waves[group[0].wave], prepared.handle, capability, { calendarCertainty: calendar.certainty });
        if (!batch.valid) throw Error('BATCH_INVALID');
        const rows = new Map(batch.results.map((r) => [r.unitId, r]));
        for (const r of batch.results) if (r.domainContracts?.lifted === true) for (const d of r.domainContracts.decisions) (lifted[r.unitId] ??= new Set()).add(d);
        for (const w of group) {
            const row = rows.get(w.unitId);
            observations.push({ wave: w.wave, unitId: w.unitId, witnessId: w.id, expected: w.expected, actual: row?.result ?? 'NOT_EVALUABLE', lifted: row?.domainContracts?.lifted === true });
        }
        if (++n % 100 === 0) log(label, n, '/', groups.size);
    }
    return { schema: 'b3.menh-coverage-simulation/1', label, simulation: 'SIMULATED_ADOPTION_TEST_ONLY (never adoption, production or release)',
        activeDecisions: authority.decisions, lifted: sortObj(Object.fromEntries(Object.entries(lifted).map(([k, v]) => [k, [...v].sort()]))), observations };
}

function verifiedSet(units, observations, premise, liftedIds = new Set()) {
    const byUnit = new Map();
    for (const o of observations) { if (!byUnit.has(o.unitId)) byUnit.set(o.unitId, []); byUnit.get(o.unitId).push(o); }
    const eligible = new Set(), verified = new Set();
    for (const u of units) {
        if (!u.compiled) continue;
        if (!(u.interpretationAllowed === true || liftedIds.has(u.unitId))) continue;
        eligible.add(u.unitId);
        const obs = (byUnit.get(u.unitId) ?? []).filter((o) => premise.get(`${o.wave}|${o.unitId}|${o.witnessId}`) === true);
        const pos = obs.some((o) => POSITIVE.has(o.expected) && POSITIVE.has(o.actual)), neg = obs.some((o) => o.expected === 'DOES_NOT_APPLY' && o.actual === 'DOES_NOT_APPLY');
        if (pos && neg) verified.add(u.unitId);
    }
    return { eligible, verified };
}

function combine(closedPath, simPaths) {
    const c = JSON.parse(readFileSync(closedPath, 'utf8')), sims = simPaths.map((p) => JSON.parse(readFileSync(p, 'utf8')));
    const premise = new Map(c.observations.map((o) => [`${o.wave}|${o.unitId}|${o.witnessId}`, o.premiseClean]));
    const closedSets = verifiedSet(c.units, c.observations, premise);
    const simSets = Object.fromEntries(sims.map((s) => [s.label, { ...verifiedSet(c.units, s.observations, premise, new Set(Object.keys(s.lifted))), lifted: s.lifted }]));
    const release = JSON.parse(readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8'));
    const contextual = JSON.parse(readFileSync(new URL('../src/knowledge/contextualRelease/contextual-release.v1.json', import.meta.url), 'utf8'));
    const decode = (id) => { try { return Buffer.from(id.replace(/^v3u-/, ''), 'base64url').toString('utf8'); } catch { return id; } };
    const released = new Set([...release.candidates.filter((x) => x.publication === 'released').map((x) => decode(x.candidateId)),
        ...contextual.candidates.filter((x) => x.publication === 'released').map((x) => x.candidateId)]);
    const { listCatalogStars } = globalThis.__catalog;
    const stars = listCatalogStars().filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
    const unitRows = c.units.map((u) => {
        const sim = Object.fromEntries(Object.entries(simSets).map(([k, s]) => [k, { lifted: s.lifted[u.unitId] ?? null, eligible: s.eligible.has(u.unitId), verified: s.verified.has(u.unitId) }]));
        const obs = c.observations.filter((o) => o.unitId === u.unitId);
        return { ...u, closed: { eligible: closedSets.eligible.has(u.unitId), verified: closedSets.verified.has(u.unitId),
            passingWitnesses: obs.filter((o) => o.passed).length, failingWitnesses: obs.filter((o) => !o.passed).length,
            positiveWitnessLiteral: obs.some((o) => POSITIVE.has(o.expected)), negativeWitnessLiteral: obs.some((o) => o.expected === 'DOES_NOT_APPLY') },
        simulated: sim, released: released.has(u.unitId) };
    });
    const perStar = {};
    for (const star of stars) {
        const rows = unitRows.filter((u) => u.starId === star), leg = c.legacy.filter((u) => u.starId === star);
        const groupCounts = {}, encode = {}, predicate = {};
        for (const u of rows) { for (const g of u.blockerGroups) bump(groupCounts, g); bump(encode, u.encodeStatus); for (const p of u.predicateNeeds) bump(predicate, p); }
        const simSummary = Object.fromEntries(Object.keys(simSets).map((k) => {
            const byCombination = {};
            for (const u of rows) if (u.simulated[k].lifted) bump(byCombination, u.simulated[k].lifted.join(' + '));
            return [k, { lifted: rows.filter((u) => u.simulated[k].lifted).length, eligible: rows.filter((u) => u.simulated[k].eligible).length,
                verified: rows.filter((u) => u.simulated[k].verified).length, byCombination: sortObj(byCombination) }];
        }));
        perStar[star] = {
            m3Units: { authored: rows.length, compiled: rows.filter((u) => u.compiled).length, archived: rows.filter((u) => !u.compiled).length,
                encodeStatus: sortObj(encode), allowlistedReady: rows.filter((u) => u.interpretationAllowed).length,
                withheldReady: rows.filter((u) => u.encodeStatus === 'READY' && u.compiled && !u.interpretationAllowed).map((u) => u.unitId),
                engineCastWitnesses: rows.reduce((n, u) => n + u.engineCastWitnesses, 0),
                verifiedGateClosed: rows.filter((u) => u.closed.verified).map((u) => u.unitId),
                partialGateClosed: rows.filter((u) => u.closed.eligible && !u.closed.verified).map((u) => u.unitId),
                blockerGroups: sortObj(groupCounts), predicateNeeds: sortObj(predicate), simulated: simSummary },
            ref001AndLegacy: { ref001PacketUnits: leg.filter((u) => u.layer === 'REF001_PACKET').length,
                legacyMigratedContext: leg.filter((u) => u.layer === 'LEGACY_MIGRATED_CONTEXT').length,
                dispositions: sortObj(leg.reduce((m, u) => (bump(m, u.disposition), m), {})), engineCastVerified: 0 },
            released: rows.filter((u) => u.released).length + leg.filter((u) => released.has(u.unitId)).length,
        };
    }
    const decisionAlone = Object.fromEntries(Object.keys(simSets).map((k) => {
        const alone = {}, any = {};
        for (const u of unitRows) { const l = u.simulated[k].lifted; if (!l) continue; for (const d of l) bump(any, d); if (l.length === 1) bump(alone, l[0]); }
        return [k, { anyCombination: sortObj(any), alone: sortObj(alone) }];
    }));
    const body = { schema: 'b3.menh-14-star-coverage/1', readOnly: true, adopts: false, publication: 'NONE_RELEASED_BY_THIS_AUDIT',
        oracle: 'research literal witness.expected', authority: c.authority, verificationPassed: c.verificationPassed, castCount: c.castCount,
        totals: { m3Registered: c.units.length, m3Compiled: c.units.filter((u) => u.compiled).length, allowlistedReady: c.units.filter((u) => u.interpretationAllowed).length,
            verifiedGateClosed: closedSets.verified.size, partialGateClosed: closedSets.eligible.size - closedSets.verified.size,
            engineCastObservations: c.observations.length, failingObservations: c.observations.filter((o) => !o.passed).length,
            simulated: Object.fromEntries(Object.entries(simSets).map(([k, s]) => [k, { lifted: Object.keys(s.lifted).length, eligible: s.eligible.size, verified: s.verified.size }])),
            released: unitRows.filter((u) => u.released).length },
        decisionLifts: decisionAlone, perStar, units: unitRows, ref001AndLegacyUnits: c.legacy,
        ref001PacketAllPalaces: c.ref001Packet.map((u) => ({ ...u, released: released.has(u.unitId) })),
        legacyMigratedAllPalaces: c.legacyAll.map((u) => ({ ...u, released: released.has(u.unitId) })) };
    return { ...body, contentSha256: createHash('sha256').update(JSON.stringify(body)).digest('hex') };
}

let out;
if (mode === 'closed') out = await closed();
else if (mode === 'simulate') out = await simulate(args[0]);
else if (mode === 'combine') { globalThis.__catalog = await import('../src/engine/starCatalog.js'); out = combine(args[0], args.slice(1)); }
else { console.error('usage: menhCoverageAudit.mjs closed | simulate <MODE> | combine closed.json [sim.json...]'); process.exit(2); }
process.stdout.write(`${JSON.stringify(out, null, 2)}\n`);

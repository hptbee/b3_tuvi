#!/usr/bin/env node
// Read-only before/after metrics of the authority-gated M3 domain-contract runtime. Prints JSON to stdout, writes NO file, adopts NOTHING.
//
//   node backend/scripts/m3DomainContractMetrics.mjs            (about 15 minutes: every distinct ENGINE_CAST witness chart of Wave 1 + Wave 2, four modes)
//
// Modes
//   GATE_CLOSED                                the real loadDomainContractAuthority (no adoption record exists): must equal the existing
//                                              verifyP2Wave1 / verifyP2Wave2 outcomes per (unit, witness) exactly
//   SIMULATED_ALL                              SIMULATED_ADOPTION_TEST_ONLY, every decision, the real (unapproved) w2-iztro-juan2 profile
//   SIMULATED_ALL_PROFILE_APPROVED             as above + simulated R6 approval covering INF-W2-FOLD-01 (separately labelled tier)
//   SIMULATED_NO_DN_COMBINED_PROFILE_APPROVED  as above without the DN-COMBINED decision (Thai Duong grade leaves stay DN_GRADE_OPEN)
// Oracle: the research packets' literal witness.expected. Evaluator output is never used as an oracle.
import { fileURLToPath } from 'node:url';
import { loadP2Wave1 } from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import { loadP2Wave2 } from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import { verifyP2Wave1 } from '../src/knowledge/semantics/interpretationV3/p2Wave1Verification.js';
import { verifyP2Wave2 } from '../src/knowledge/semantics/interpretationV3/p2Wave2Verification.js';
import { prepareV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateV3BatchUnderDomainContractsForSimulation } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { loadDomainContractAuthority, loadM3Units, inspectAuthority, ALL_DECISION_KEYS, DK } from '../src/knowledge/semantics/domainContracts/index.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const started = Date.now();
const log = (...a) => console.error(`[${((Date.now() - started) / 1000).toFixed(0)}s]`, ...a);
const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);
const DETERMINATE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED']);
const OPEN = new Set(['UNRESOLVED', 'CONTESTED']);
const castKey = (cast) => JSON.stringify(Object.entries(cast).sort());
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const bump = (m, k, n = 1) => { m[k] = (m[k] ?? 0) + n; };

log('loading Wave 1 and Wave 2');
const wave1 = loadP2Wave1(root), wave2 = loadP2Wave2(root, wave1);
const m3 = loadM3Units(root);
const WAVES = [
    { key: 'w1', wave: wave1, handles: [...wave1.corpus.entries.map((e) => e.handle), ...wave1.handles] },
    { key: 'w2', wave: wave2, handles: wave2.handles },
];
// witnesses exactly as verifyP2Wave1 (all) / verifyP2Wave2 (ENGINE_CAST) enumerate them
const witnesses = [];
for (const { packet } of wave1.sources.contexts) for (const u of packet.units) for (const w of u.witnesses) witnesses.push({ wave: 'w1', unitId: u.unitId, id: w.id, expected: w.expected, cast: w.cast, key: castKey(w.cast) });
for (const { packet } of wave2.sources.contexts) for (const u of packet.units) for (const w of wave2.sources.effectiveWitnesses.get(u.unitId)) if (w.kind === 'ENGINE_CAST') witnesses.push({ wave: 'w2', unitId: u.unitId, id: w.id, expected: w.expected, cast: w.cast, key: castKey(w.cast) });
const castsOf = (wave) => { const m = new Map(); for (const w of witnesses) if (w.wave === wave) m.set(w.key, w.cast); return [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1)); };
const CASTS = { w1: castsOf('w1'), w2: castsOf('w2') };
const inventory = new Map();
for (const w of WAVES) for (const r of w.wave.inventory) inventory.set(r.unitId, { ...r, wave: w.key });

// Existing verification (the "before" reference): premise problems and actual outcomes per (unit, witness)
log('running the existing verifyP2Wave1 / verifyP2Wave2 reference');
const verify = { w1: verifyP2Wave1(wave1), w2: verifyP2Wave2(wave2) };
const verifyIndex = new Map();
for (const key of ['w1', 'w2']) for (const o of verify[key].observations) verifyIndex.set(`${key}|${o.unitId}|${o.witnessId}`, o);

const charts = new Map();
const chartFor = (key, cast) => {
    const k = `${key}|${castKey(cast)}`;
    if (!charts.has(k)) {
        const prepared = prepareV3Chart(castLocalChart(cast).normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) });
        if (!prepared.valid) throw new Error('WITNESS_CHART_INVALID');
        charts.set(k, prepared.handle);
    }
    return charts.get(k);
};

function runMode(label, capability) {
    const t0 = Date.now();
    const observations = [];
    const lifted = new Map(); // unitId -> { charts, decisions:Set, contracts:Set }
    const byWitnessCast = new Map();
    for (const w of witnesses) { const k = `${w.wave}|${w.key}`; if (!byWitnessCast.has(k)) byWitnessCast.set(k, []); byWitnessCast.get(k).push(w); }
    let publicationFields = 0, batches = 0;
    for (const { key, handles } of WAVES) {
        for (const [ck, cast] of CASTS[key]) {
            // the witness conversion's own calendar certainty (unknown certainty keeps every contract-shaped result UNRESOLVED)
            const batch = evaluateV3BatchUnderDomainContractsForSimulation(handles, chartFor(key, cast), capability, { calendarCertainty: castLocalChart(cast).calendar.certainty });
            if (!batch.valid) throw new Error(`BATCH_INVALID:${label}`);
            batches += 1;
            const rows = new Map(batch.results.map((r) => [r.unitId, r]));
            for (const r of batch.results) {
                if ('publication' in r && r.publication !== 'WITHHELD') publicationFields += 1;
                if (r.domainContracts?.lifted === true) {
                    const e = lifted.get(r.unitId) ?? { charts: 0, decisions: new Set(), contracts: new Set() };
                    e.charts += 1;
                    for (const d of r.domainContracts.decisions) e.decisions.add(d);
                    for (const c of r.domainContracts.contracts) e.contracts.add(c);
                    lifted.set(r.unitId, e);
                }
            }
            for (const w of byWitnessCast.get(`${key}|${ck}`) ?? []) {
                const row = rows.get(w.unitId);
                observations.push({ wave: key, unitId: w.unitId, witnessId: w.id, expected: w.expected, actual: row?.result ?? 'NOT_EVALUABLE', lifted: row?.domainContracts?.lifted === true,
                    decisions: row?.domainContracts?.decisions ?? [], reasons: row?.domainContracts?.reasons ?? [] });
            }
        }
        log(label, key, 'done');
    }
    return { label, observations, lifted, publicationFields, batches, ms: Date.now() - t0 };
}

function summarize(run, closedByKey) {
    const { observations, lifted } = run;
    const byUnit = new Map();
    for (const o of observations) { if (!byUnit.has(o.unitId)) byUnit.set(o.unitId, []); byUnit.get(o.unitId).push(o); }
    const premiseOk = (o) => (verifyIndex.get(`${o.wave}|${o.unitId}|${o.witnessId}`)?.premiseProblems ?? []).length === 0;
    const compiled = [...inventory.values()].filter((r) => r.compiled && m3.units.has(r.unitId));
    const eligible = [], verified = [], partial = [], unresolved = [], noWitness = [];
    const perWave = { w1: { eligible: 0, verified: 0, partial: 0 }, w2: { eligible: 0, verified: 0, partial: 0 } };
    for (const r of compiled) {
        const obs = byUnit.get(r.unitId) ?? [];
        if (!obs.length) noWitness.push(r.unitId);
        else if (obs.every((o) => OPEN.has(o.actual))) unresolved.push(r.unitId);
        const isEligible = r.interpretationAllowed === true || lifted.has(r.unitId);
        if (!isEligible) continue;
        eligible.push(r.unitId); perWave[r.wave].eligible += 1;
        const positive = obs.some((o) => premiseOk(o) && POSITIVE.has(o.expected) && POSITIVE.has(o.actual));
        const negative = obs.some((o) => premiseOk(o) && o.expected === 'DOES_NOT_APPLY' && o.actual === 'DOES_NOT_APPLY');
        if (positive && negative) { verified.push(r.unitId); perWave[r.wave].verified += 1; } else { partial.push(r.unitId); perWave[r.wave].partial += 1; }
    }
    const counts = {};
    for (const o of observations) bump(counts, o.actual);
    // research literal vs actual
    const conservative = {}, nonConservative = [], archive = { count: 0, units: new Set() };
    let conservativeTotal = 0, agree = 0;
    for (const o of observations) {
        if (o.actual === o.expected) { agree += 1; continue; }
        const row = inventory.get(o.unitId);
        if (row && !row.compiled && o.actual === 'NOT_EVALUABLE') { archive.count += 1; archive.units.add(o.unitId); continue; }
        if (OPEN.has(o.actual) && DETERMINATE.has(o.expected)) { conservativeTotal += 1; bump(conservative, `${o.expected}>${o.actual}`); continue; }
        const kind = DETERMINATE.has(o.actual) && !DETERMINATE.has(o.expected) ? 'DETERMINATE_WHERE_LITERAL_IS_OPEN'
            : DETERMINATE.has(o.actual) && DETERMINATE.has(o.expected) ? 'DETERMINATE_DIFFERS_FROM_LITERAL' : 'OPEN_VS_OPEN_DIFFERENT_CLASS';
        nonConservative.push({ unit: o.unitId, witness: o.witnessId, literalExpected: o.expected, actual: o.actual, kind, lifted: o.lifted, decisions: o.decisions, reasons: o.reasons });
    }
    const transitions = {};
    if (closedByKey) for (const o of observations) { const before = closedByKey.get(`${o.wave}|${o.unitId}|${o.witnessId}`); if (before !== o.actual) bump(transitions, `${before}>${o.actual}`); }
    // attribution of lifts: which active decisions each lifted unit relied on
    const byDecision = {}, byCombination = {}, byContract = {};
    for (const [unitId, e] of lifted) {
        for (const d of e.decisions) bump(byDecision, d);
        for (const c of e.contracts) bump(byContract, c);
        const k = [...e.decisions].sort().join(' + ') || '(none recorded)';
        (byCombination[k] ??= []).push(unitId);
    }
    for (const k of Object.keys(byCombination)) byCombination[k].sort();
    const liftedObservations = observations.filter((o) => o.lifted).length;
    return {
        authority: run.label, ms: run.ms, batches: run.batches,
        table: { registered: m3.units.size, compiled: compiled.length, positiveEligible: eligible.length, verified: verified.length, partial: partial.length, unresolved: unresolved.length, publication: 0 },
        perWave,
        liftedUnits: lifted.size, liftedObservations,
        allowlistedEligible: eligible.filter((id) => inventory.get(id).interpretationAllowed).length,
        publication: { recordsWithheld: [...inventory.values()].every((r) => r.publication === 'WITHHELD'), nonWithheldRowFields: run.publicationFields },
        observations: { total: observations.length, byActual: sorted(counts), agreeWithLiteral: agree, differFromLiteral: observations.length - agree },
        mismatches: {
            archiveNotEvaluable: { observations: archive.count, units: archive.units.size },
            conservative: { total: conservativeTotal, byPair: sorted(conservative) },
            nonConservative: { total: nonConservative.length, list: nonConservative },
        },
        unitsWithoutAnyEngineCastWitness: noWitness.length,
        transitionsFromGateClosed: sorted(transitions),
        liftAttribution: { byDecision: sorted(byDecision), byContract: sorted(byContract), byCombination: sorted(byCombination) },
        lists: { verified: verified.sort(), partial: partial.sort(), unresolved: unresolved.sort(), lifted: [...lifted.keys()].sort() },
    };
}

const assertions = [];
const assertThat = (name, ok, detail = null) => { assertions.push({ name, ok: !!ok, ...(detail === null ? {} : { detail }) }); if (!ok) process.exitCode = 1; };

const MODES = [
    ['GATE_CLOSED', () => loadDomainContractAuthority(root).capability],
    ['SIMULATED_ALL', () => createSimulatedAdoption()],
    ['SIMULATED_ALL_PROFILE_APPROVED', () => createSimulatedAdoption({ profileApproval: true })],
    ['SIMULATED_NO_DN_COMBINED_PROFILE_APPROVED', () => createSimulatedAdoption({ decisions: ALL_DECISION_KEYS.filter((k) => k !== DK.DN_COMBINED), profileApproval: true })],
];

const report = { schema: 'b3.m3-domain-contract-metrics/1', readOnly: true, writesFiles: false, adopts: false, oracle: 'research literal witness.expected (never evaluator output)',
    definitions: {
        registered: 'M3 units in the six frozen packets', compiled: 'registered units with an evaluation handle (not archived / migration-pending)',
        positiveEligible: 'allowlisted READY (interpretationAllowed) OR lifted to APPLIES_UNDER_CONVENTION on >=1 canonical chart of its wave',
        verified: 'eligible AND >=1 witness with literal expected APPLIES/APPLIES_UNDER_CONVENTION whose actual is APPLIES/APPLIES_UNDER_CONVENTION AND >=1 witness with literal DOES_NOT_APPLY and actual DOES_NOT_APPLY (premise-clean witnesses only)',
        partial: 'eligible and not verified', unresolved: 'compiled units with >=1 witness and every witness actual UNRESOLVED or CONTESTED', publication: 'always 0: every record WITHHELD',
        conservative: 'actual UNRESOLVED/CONTESTED where the literal expectation is determinate', nonConservative: 'every other mismatch with the literal expectation (listed in full)',
    },
    inputs: { witnesses: { w1: witnesses.filter((w) => w.wave === 'w1').length, w2: witnesses.filter((w) => w.wave === 'w2').length }, distinctCasts: { w1: CASTS.w1.length, w2: CASTS.w2.length }, registered: m3.units.size },
    modes: {} };

let closedByKey = null;
for (const [label, make] of MODES) {
    const cap = make();
    const authority = inspectAuthority(cap);
    log('mode', label, authority.mode, 'decisions', authority.decisions.length);
    const run = runMode(label, cap);
    if (label === 'GATE_CLOSED') {
        closedByKey = new Map(run.observations.map((o) => [`${o.wave}|${o.unitId}|${o.witnessId}`, o.actual]));
        // "before" parity: the gate-closed runtime equals the existing verification outcomes per (unit, witness) exactly
        let compared = 0, differing = [];
        for (const key of ['w1', 'w2']) for (const o of verify[key].observations) {
            compared += 1;
            const mine = closedByKey.get(`${key}|${o.unitId}|${o.witnessId}`);
            if (mine !== o.actual) differing.push([key, o.unitId, o.witnessId, o.actual, mine]);
        }
        assertThat('gate-closed outcomes equal verifyP2Wave1/verifyP2Wave2 per (unit, witness)', differing.length === 0 && compared === 386 + 1229 && run.observations.length === compared, { compared, differing: differing.slice(0, 10) });
        assertThat('existing verification passes (Wave 1 and Wave 2)', verify.w1.passed && verify.w2.passed);
    }
    const s = summarize(run, label === 'GATE_CLOSED' ? null : closedByKey);
    if (label === 'GATE_CLOSED') {
        assertThat('gate-closed eligible/verified/partial are 20/17/3', s.table.positiveEligible === 20 && s.table.verified === 17 && s.table.partial === 3, s.table);
        assertThat('gate-closed per wave eligible/verified/partial are 15/13/2 and 5/4/1', JSON.stringify(s.perWave) === JSON.stringify({ w1: { eligible: 15, verified: 13, partial: 2 }, w2: { eligible: 5, verified: 4, partial: 1 } }), s.perWave);
        assertThat('gate-closed lifts nothing', s.liftedUnits === 0);
        assertThat('gate-closed coverage equals the existing coverage statuses', (() => {
            const ready = (key) => verify[key].coverage.filter((r) => r.interpretationAllowed);
            const v1 = ready('w1').filter((r) => r.status === 'VERIFIED_POSITIVE_NEGATIVE').length, v2 = ready('w2').filter((r) => r.status === 'VERIFIED').length;
            return v1 === 13 && v2 === 4;
        })());
    }
    assertThat(`${label}: every observation is WITHHELD / no publication field`, s.publication.recordsWithheld && s.publication.nonWithheldRowFields === 0);
    assertThat(`${label}: registered is 313`, s.table.registered === 313);
    assertThat(`${label}: authority label`, label === 'GATE_CLOSED' ? authority.mode === 'OWNER_ADOPTION' && authority.adopted === false : authority.mode === 'SIMULATED_ADOPTION_TEST_ONLY' && authority.adopted === false && authority.simulated === true);
    assertThat(`${label}: no lift is plain APPLIES`, run.observations.filter((o) => o.lifted).every((o) => o.actual === 'APPLIES_UNDER_CONVENTION' || OPEN.has(o.actual)));
    assertThat(`${label}: no archived/migration unit is evaluated`, [...inventory.values()].filter((r) => !r.compiled).every((r) => run.observations.filter((o) => o.unitId === r.unitId).every((o) => o.actual === 'NOT_EVALUABLE')));
    report.modes[label] = { authorityMode: authority.mode, adopted: authority.adopted, activeDecisions: authority.decisions, ...s };
    log('mode', label, JSON.stringify(s.table), 'nonConservative', s.mismatches.nonConservative.total);
}
report.assertions = assertions;
report.passed = assertions.every((a) => a.ok);
report.totalMs = Date.now() - started;
console.log(JSON.stringify(report, null, 2));

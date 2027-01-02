// Real ENGINE_CAST witness charts (Wave 1 + Wave 2) through the authority-gated M3 domain-contract batch.
// Oracles: gate closed => byte-identical to evaluateV3Batch; simulated regression cases are LITERALS from the final decision spec
// (M3-DFR/1 regressionCases) with every knowing deviation pinned below as a documented, conservative policy difference.
// Simulated adoption (SIMULATED_ADOPTION_TEST_ONLY) lives only here and in backend/scripts/m3DomainContractMetrics.mjs.
// Scope/time: closed-gate byte equivalence covers EVERY distinct witness cast of both waves (124 + 473; Wave 2 includes the 60 wave 2e Thiên Đồng casts and the 40 new casts of the 51 wave 2f Tử Vi/Thiên Phủ witnesses). The simulated invariants
// cover every Wave 1 cast and a deterministic stride-3 sample of Wave 2 (the metrics script covers all casts in every mode).
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { resolveRuleE } from '../src/knowledge/semantics/interpretationV3/peers.js';
import { loadP2Wave1 } from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import { loadP2Wave2 } from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import { prepareV3Chart, evaluateV3Batch, inspectV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateV3BatchUnderDomainContracts, evaluateV3BatchUnderDomainContractsForSimulation } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { loadDomainContractAuthority, loadM3Units, inspectAuthority, activeDecisions, hoaSlotsUsed } from '../src/knowledge/semantics/domainContracts/index.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { loadPublishedDomainAuthority, PUBLISHED_DOMAIN_AUTHORITY_BASE, PUBLISHED_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const wave1 = loadP2Wave1(root), wave2 = loadP2Wave2(root, wave1);
const m3 = loadM3Units(root);
const HANDLES = { w1: [...wave1.corpus.entries.map((e) => e.handle), ...wave1.handles], w2: wave2.handles };
const castKey = (cast) => JSON.stringify(Object.entries(cast).sort());

// witnesses per wave exactly as verifyP2Wave1 (all) / verifyP2Wave2 (ENGINE_CAST only) enumerate them
const witnesses = [];
for (const { packet } of wave1.sources.contexts) for (const u of packet.units) for (const w of u.witnesses) witnesses.push({ wave: 'w1', unitId: u.unitId, id: w.id, expected: w.expected, cast: w.cast });
for (const { packet } of wave2.sources.contexts) for (const u of packet.units) for (const w of wave2.sources.effectiveWitnesses.get(u.unitId)) if (w.kind === 'ENGINE_CAST') witnesses.push({ wave: 'w2', unitId: u.unitId, id: w.id, expected: w.expected, cast: w.cast });
const castsOf = (wave) => { const m = new Map(); for (const w of witnesses) if (w.wave === wave) m.set(castKey(w.cast), w.cast); return [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, c]) => c); };
const CASTS = { w1: castsOf('w1'), w2: castsOf('w2') };

const localCharts = new Map();
const localChartFor = (cast) => {
    const k = castKey(cast);
    if (!localCharts.has(k)) localCharts.set(k, castLocalChart(cast));
    return localCharts.get(k);
};

const charts = new Map();
const chartFor = (cast) => {
    const k = castKey(cast);
    if (!charts.has(k)) {
        const prepared = prepareV3Chart(localChartFor(cast).normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) });
        assert.equal(prepared.valid, true);
        charts.set(k, prepared.handle);
    }
    return charts.get(k);
};

const CLOSED = loadDomainContractAuthority(root).capability;
// This suite's original M3-DFR/1 simulation (6cb144af) predates later
// authority lanes. Pin its exact eight decisions rather than the expanding
// ALL_DECISION_KEYS default, which now also simulates non-M3 settlements.
const M3_SIM_DECISIONS = Object.freeze([
    'MDC-D8/1#D8-REG', 'MDC-D8/1#D8-L-AGREE/2',
    'MDC-D1-D6/1#D1', 'MDC-D1-D6/1#DN-COMBINED', 'MDC-D1-D6/1#D6',
    'MDC-D3/1#L-10', 'MDC-D3/1#D3-HUA-AGREE', 'MDC-D8A/1#D8A-SOLO',
]);
const SIM = createSimulatedAdoption({ decisions: M3_SIM_DECISIONS }); // real (unapproved) profile
const SIM_APPROVED = createSimulatedAdoption({ decisions: M3_SIM_DECISIONS, profileApproval: true }); // simulated R6 approval covering INF-W2-FOLD-01
// Preserve the historical M3-only lanes, but test Scope-008's two explicit
// negative settlements in separate, exactly scoped capability lanes.
const SCOPE008_NEGATIVE_KEYS = Object.freeze({
    'SCOPE-1': 'MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG',
    'EX-1': 'MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL',
});
const M3_PLUS_SCOPE008_NEGATIVE_DECISIONS = Object.freeze([...M3_SIM_DECISIONS, ...Object.values(SCOPE008_NEGATIVE_KEYS)]);
const SIM_SCOPE008 = createSimulatedAdoption({ decisions: M3_PLUS_SCOPE008_NEGATIVE_DECISIONS });
const SIM_APPROVED_SCOPE008 = createSimulatedAdoption({ decisions: M3_PLUS_SCOPE008_NEGATIVE_DECISIONS, profileApproval: true });
const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);

// The calendar certainty of each witness conversion (b3Calendar), passed to the open gate (unknown certainty => nothing determinate).
const certainties = new Map();
const certaintyFor = (cast) => { const k = castKey(cast); if (!certainties.has(k)) certainties.set(k, localChartFor(cast).calendar.certainty); return certainties.get(k); };
const cache = new Map();
const batchAt = (wave, cast, label, cap) => {
    const k = `${wave}|${castKey(cast)}|${label}`;
    if (!cache.has(k)) cache.set(k, evaluateV3BatchUnderDomainContractsForSimulation(HANDLES[wave], chartFor(cast), cap, { calendarCertainty: certaintyFor(cast) }));
    return cache.get(k);
};
const witness = (unitId, id) => { const w = witnesses.find((x) => x.unitId === unitId && x.id === id); assert.ok(w, `${unitId}@${id}`); return w; };
const row = (unitId, id, label = 'SIM', cap = SIM) => { const w = witness(unitId, id); return batchAt(w.wave, w.cast, label, cap).results.find((r) => r.unitId === unitId); };
const closedRow = (unitId, id) => { const w = witness(unitId, id); return batchAt(w.wave, w.cast, 'CLOSED', CLOSED).results.find((r) => r.unitId === unitId); };

test('witness inventory: 386 Wave 1 + 1242 Wave 2 ENGINE_CAST witnesses over 124 + 473 canonical charts', () => {
    assert.equal(witnesses.filter((w) => w.wave === 'w1').length, 386);
    assert.equal(witnesses.filter((w) => w.wave === 'w2').length, 1242);
    assert.equal(CASTS.w1.length, 124);
    assert.equal(CASTS.w2.length, 473);
    // The 25 wave 2e units are not M3 domain-contract units: the open gate leaves them at their evaluateV3Batch result.
    assert.equal(m3.units.size, 313);
});

test('gate closed (real adoption authority): byte-identical to evaluateV3Batch on EVERY distinct witness cast of both waves', () => {
    assert.equal(inspectAuthority(CLOSED).adopted, false);
    for (const cap of [SIM, SIM_APPROVED]) {
        assert.deepEqual([...activeDecisions(cap)].sort(), [...M3_SIM_DECISIONS].sort());
        assert.equal(inspectAuthority(cap).mode, 'SIMULATED_ADOPTION_TEST_ONLY');
        assert.equal(inspectAuthority(cap).adopted, false);
    }
    let compared = 0;
    for (const wave of ['w1', 'w2']) {
        for (let idx = 0; idx < CASTS[wave].length; idx += 1) {
            const cast = CASTS[wave][idx];
            const chart = chartFor(cast);
            const base = evaluateV3Batch(HANDLES[wave], chart);
            const closed = evaluateV3BatchUnderDomainContracts(HANDLES[wave], chart, CLOSED); // production entry, owner capability
            assert.equal(base.valid, true);
            assert.equal(JSON.stringify(closed), JSON.stringify(base), `${wave} ${castKey(cast)}`);
            assert.ok(closed.results.every((r) => !('domainContracts' in r)), 'gate closed adds no field');
            if (wave === 'w1' || idx % 3 === 0) cache.set(`${wave}|${castKey(cast)}|CLOSED`, closed);
            compared += 1;
        }
    }
    assert.equal(compared, 124 + 473);
    // a simulated capability with no active decision is the same closed gate
    const none = createSimulatedAdoption({ decisions: [] });
    const cast = CASTS.w1[0], chart = chartFor(cast);
    assert.equal(JSON.stringify(evaluateV3BatchUnderDomainContractsForSimulation(HANDLES.w1, chart, none)), JSON.stringify(evaluateV3Batch(HANDLES.w1, chart)));
    // forged capabilities fail the batch (both entries)
    for (const entry of [evaluateV3BatchUnderDomainContracts, evaluateV3BatchUnderDomainContractsForSimulation]) {
        const forged = entry(HANDLES.w1, chart, { kind: 'b3-domain-contract-authority' });
        assert.deepEqual([forged.valid, forged.errors[0].code, forged.results.length], [false, 'CONTRACT_AUTHORITY_INVALID', 0]);
    }
    // the production entry refuses every simulated capability (even one with no active decision): only the test entry accepts them
    for (const cap of [SIM, SIM_APPROVED, none]) {
        const refused = evaluateV3BatchUnderDomainContracts(HANDLES.w1, chart, cap);
        assert.deepEqual([refused.valid, refused.errors[0].code, refused.results.length], [false, 'SIMULATED_CAPABILITY_REQUIRES_TEST_ENTRY', 0]);
    }
});

test('simulated regression cases (spec regressionCases literals): D-8', () => {
    const lifted = (r) => r.domainContracts.lifted === true;
    // thien_tuong:17 positive: APPLIES_UNDER_CONVENTION, decisive [DSP-64]; negative_host_absent DOES_NOT_APPLY
    let r = row('M3:menh:thien_tuong:17', 'positive');
    assert.deepEqual([r.result, r.conventions, lifted(r)], ['APPLIES_UNDER_CONVENTION', ['DSP-64'], true]);
    assert.equal(closedRow('M3:menh:thien_tuong:17', 'positive').result, 'UNRESOLVED', 'today it stays WAVE2_AUTHORITY_PENDING');
    assert.equal(row('M3:menh:thien_tuong:17', 'negative_host_absent').result, 'DOES_NOT_APPLY');
    // thien_tuong:03 positive: decisive [DSP-59], flag DSP-12/PAIR_CONJUNCTIVE unconditionally
    r = row('M3:menh:thien_tuong:03', 'positive');
    assert.deepEqual([r.result, r.conventions, r.domainContracts.flags], ['APPLIES_UNDER_CONVENTION', ['DSP-59'], ['ALTERNATIVE_NOT_COMPUTABLE:DSP-12/PAIR_CONJUNCTIVE']]);
    // vu_khuc:04a (READY, allowlisted): unchanged result; EX-1 flags when EX-1 is decisive
    r = row('P2M3:vu_khuc:menh:04a', 'pos');
    assert.equal(r.result, closedRow('P2M3:vu_khuc:menh:04a', 'pos').result);
    assert.equal(r.result, 'APPLIES');
    assert.equal(r.domainContracts.lifted, false);
    r = row('P2M3:vu_khuc:menh:04a', 'excl_stem');
    assert.equal(r.result, closedRow('P2M3:vu_khuc:menh:04a', 'excl_stem').result);
    assert.deepEqual(r.conventions, ['EX-1']);
    assert.deepEqual(r.domainContracts.flags, ['ALTERNATIVE_NOT_COMPUTABLE:EX-1/ENTRY_LEVEL', 'ALTERNATIVE_NOT_COMPUTABLE:EX-1/PAIR_LEVEL']);
    // liem_trinh:06: PVE is not adopted; positive UNRESOLVED; negative_host_absent stays DOES_NOT_APPLY (the PVE node cannot change it)
    r = row('M3:menh:liem_trinh:06', 'positive');
    assert.equal(r.result, 'UNRESOLVED');
    assert.ok(r.domainContracts.reasons.includes('CONVENTION_NOT_ADOPTED:PVE'));
    assert.equal(r.domainContracts.lifted, false);
    assert.equal(row('M3:menh:liem_trinh:06', 'negative_host_absent').result, 'DOES_NOT_APPLY');
    // liem_trinh:11a positive: DSP-12/ALL_MEMBERS disagrees
    r = row('M3:menh:liem_trinh:11a', 'positive');
    assert.equal(r.result, 'UNRESOLVED');
    assert.ok(r.domainContracts.reasons.includes('CONVENTION_ALTERNATIVES_DISAGREE'));
    // cu_mon:03 positive: an unresolved formation arm in the chosen form, never positive
    assert.equal(row('M3:menh:cu_mon:03', 'positive').result, 'UNRESOLVED');
    // thien_co:17 positive_0: ENTAILED_AS_ARM uncomputable
    r = row('M3:menh:thien_co:17', 'positive_0');
    assert.equal(r.result, 'UNRESOLVED');
    assert.ok(r.domainContracts.reasons.includes('CONVENTION_ALTERNATIVE_UNCOMPUTABLE'));
});

test('simulated regression cases (spec regressionCases literals): D-8a, D-3, D-1 attribution', () => {
    // pha_quan:02 (D-8a): solo => lifted (spec: APPLIES with SCOPE-1 non-decisive; the runtime never emits plain APPLIES for a lifted unit)
    let r = row('P2M3:pha_quan:menh:02', 'pos_solo');
    assert.equal(r.result, 'APPLIES_UNDER_CONVENTION');
    assert.deepEqual(r.conventions, []);
    assert.equal(r.domainContracts.details.scope1, 'SOLO_HOST_NON_DECISIVE');
    r = row('P2M3:pha_quan:menh:02', 'unres_cohost');
    assert.equal(r.result, 'UNRESOLVED');
    assert.deepEqual(r.conventions, ['SCOPE-1']);
    assert.equal(row('P2M3:pha_quan:menh:02', 'neg_absent').result, 'DOES_NOT_APPLY');
    // pha_quan:21a pos_solo: CONTESTED by Rule E (live peer P2M3:pha_quan:menh:19 is UNRESOLVED), not APPLIES
    r = row('P2M3:pha_quan:menh:21a', 'pos_solo');
    assert.equal(r.result, 'CONTESTED');
    assert.equal(r.intrinsicResult, 'APPLIES_UNDER_CONVENTION');
    assert.equal(r.peers.find((p) => p.unitId === 'P2M3:pha_quan:menh:19').live, true);
    // With the SIMULATED profile approval the brightness of that peer becomes determinate (DOES_NOT_APPLY): the peer is no longer live
    // and Rule E (unchanged) no longer contests the unit. This is mode-dependent evidence, listed as a literal-expectation mismatch in the metrics.
    const approved = row('P2M3:pha_quan:menh:21a', 'pos_solo', 'APPR', SIM_APPROVED);
    assert.equal(approved.peers.find((p) => p.unitId === 'P2M3:pha_quan:menh:19').result, 'DOES_NOT_APPLY');
    assert.equal(approved.result, 'APPLIES_UNDER_CONVENTION');
    // pha_quan:21b pos_hoa: guarded 化…祿 subtree is UNRESOLVED, never APPLIES
    r = row('P2M3:pha_quan:menh:21b', 'pos_hoa');
    assert.equal(r.result, 'UNRESOLVED');
    assert.ok(r.domainContracts.reasons.includes('TU_HOA_TEMPORAL_READING_OPEN'));
    // POLICY DIFFERENCE (documented, conservative): spec regressionCase pha_quan:21b neg_stem expects DOES_NOT_APPLY ("the stem or host
    // gate NO_MATCH dominates the guarded subtree"). The runtime forces the guarded subtree UNRESOLVED, and a Kleene OR with an UNRESOLVED
    // arm cannot be NO_MATCH, so the actual outcome is UNRESOLVED. UNRESOLVED never collapses into DOES_NOT_APPLY; the other direction is
    // the safe one. neg_stem is closed-gate DOES_NOT_APPLY today.
    r = row('P2M3:pha_quan:menh:21b', 'neg_stem');
    assert.equal(closedRow('P2M3:pha_quan:menh:21b', 'neg_stem').result, 'DOES_NOT_APPLY');
    assert.equal(r.result, 'UNRESOLVED');
    assert.ok(r.domainContracts.reasons.includes('TU_HOA_TEMPORAL_READING_OPEN'));
    // tham_lang:03 positive: 化X lexical reading stays UNRESOLVED
    r = row('M3:menh:tham_lang:03', 'positive');
    assert.equal(r.result, 'UNRESOLVED');
    assert.ok(r.domainContracts.reasons.includes('TU_HOA_LEXICAL_HUA_X_OPEN'));
    // BR-ATTRIBUTION/1 on a lifted positive that rests on a source-bound brightness leaf: J2 evaluated grade, displayed grade apart
    const attributed = [];
    for (const w of witnesses) {
        if (w.wave !== 'w2' || attributed.length >= 3) continue;
        const x = row(w.unitId, w.id, 'APPR', SIM_APPROVED);
        if (x.domainContracts?.lifted && x.domainContracts.attribution?.leaves?.length) attributed.push(x);
    }
    assert.ok(attributed.length > 0, 'at least one lifted positive carries a J2 attribution under the simulated profile approval');
    for (const x of attributed) for (const leaf of x.domainContracts.attribution.leaves) {
        assert.equal(leaf.evaluatedGrade.source, 'J2');
        assert.equal(leaf.evaluatedGrade.profileId, 'w2-iztro-juan2');
        assert.equal(leaf.displayedGrade.note, 'theo Tân Biên');
        assert.match(leaf.displayedGrade.source, /not used for evaluation/);
    }
});

test('simulated invariants over real charts: no plain APPLIES lift, labelled SIMULATED, legacy and withheld units untouched, publication WITHHELD', () => {
    const REVIEW_WITHHELD = ['M3:menh:thien_luong:06b', 'M3:menh:liem_trinh:05'];
    const allowlisted = new Set([...wave1.inventory, ...wave2.inventory].filter((r) => r.interpretationAllowed).map((r) => r.unitId));
    const migration = new Set([...wave1.inventory, ...wave2.inventory].filter((r) => r.encodeStatus === 'MIGRATION_PENDING').map((r) => r.unitId));
    const withheldRows = [...wave1.inventory, ...wave2.inventory].filter((r) => r.withheldReason);
    assert.deepEqual(withheldRows.map((r) => r.unitId).sort(), [...REVIEW_WITHHELD].sort());
    assert.ok([...wave1.inventory, ...wave2.inventory].every((r) => r.publication === 'WITHHELD'));
    const sample = [...CASTS.w1.map((c) => ['w1', c]), ...CASTS.w2.filter((_, i) => i % 3 === 0).map((c) => ['w2', c])];
    const hasOp = (t, op) => !!t && (t.op === op || (t.items ?? []).some((n) => hasOp(n, op)) || (t.item ? hasOp(t.item, op) : false));
    let legacyWithM3Peers = 0, legacySettled = 0, rows = 0, lifted = 0, legacy = 0, tallyWithheld = 0, negativesFromHooks = 0, exclusionChecked = 0, unresolvedToExcluded = 0, exclusionRefused = 0;
    const laneSettlements = new Map();
    for (const [label, cap, expectedKeys, expectsSettlement] of [
        ['SIM', SIM, M3_SIM_DECISIONS, false],
        ['APPR', SIM_APPROVED, M3_SIM_DECISIONS, false],
        ['SIM-SCOPE008', SIM_SCOPE008, M3_PLUS_SCOPE008_NEGATIVE_DECISIONS, true],
        ['APPR-SCOPE008', SIM_APPROVED_SCOPE008, M3_PLUS_SCOPE008_NEGATIVE_DECISIONS, true],
    ]) {
        assert.deepEqual([...activeDecisions(cap)].sort(), [...expectedKeys].sort());
        assert.equal(inspectAuthority(cap).mode, 'SIMULATED_ADOPTION_TEST_ONLY');
        assert.equal(inspectAuthority(cap).adopted, false);
        const laneStart = legacySettled;
        for (const [wave, cast] of sample) {
            const closed = batchAt(wave, cast, 'CLOSED', CLOSED), open = batchAt(wave, cast, label, cap);
            assert.equal(open.valid, true);
            assert.equal(open.results.length, closed.results.length);
            for (let i = 0; i < open.results.length; i++) {
                const o = open.results[i], c = closed.results[i];
                assert.equal(o.unitId, c.unitId);
                rows += 1;
                const view = m3.units.get(o.unitId);
                if (!view) { // legacy (non-M3) unit: unchanged unless an explicit Scope-008 negative settlement applies
                    legacy += 1;
                    const settlement = o.domainContracts?.details?.p2ConventionSettlement;
                    let comparable = o;
                    if (settlement) {
                        assert.ok(expectsSettlement, 'historical M3-only capability cannot settle Scope-008: ' + o.unitId);
                        legacySettled += 1;
                        assert.deepEqual(Object.keys(o.domainContracts.details), ['p2ConventionSettlement']);
                        const allowedKeys = SCOPE008_NEGATIVE_KEYS;
                        assert.equal(o.domainContracts.authorityMode, 'SIMULATED_ADOPTION_TEST_ONLY');
                        assert.equal(o.domainContracts.simulated, true);
                        assert.equal(o.domainContracts.adopted, false);
                        assert.equal(o.domainContracts.lifted, false);
                        assert.ok(!POSITIVE.has(o.intrinsicResult), o.unitId);
                        assert.ok(settlement.cleared.length > 0 && settlement.cleared.every(x => Object.hasOwn(allowedKeys, x) && c.conventions.includes(x)), o.unitId);
                        assert.deepEqual([...settlement.keys].sort(), settlement.cleared.map(x => allowedKeys[x]).sort(), o.unitId);
                        assert.ok(settlement.keys.every(key => activeDecisions(cap).has(key)), o.unitId);
                        assert.deepEqual(o.conventions, c.conventions.filter(x => !settlement.cleared.includes(x)), o.unitId);
                        const { domainContracts, ...rest } = o;
                        comparable = { ...rest, conventions: c.conventions };
                    }
                    const m3Peer = (peer) => m3.units.has(peer.unitId);
                    if (!(o.peers ?? []).some(m3Peer)) {
                        assert.equal(JSON.stringify(comparable), JSON.stringify(c), o.unitId);
                        continue;
                    }
                    // A wave 2f unit is not a domain-contract unit but has wave 2d domain-contract units as LIVE_PEERs: it is untouched
                    // except through those peers, whose open-gate results (and so Rule E) may differ. Everything else must be identical.
                    legacyWithM3Peers += 1;
                    assert.equal(o.intrinsicResult, c.intrinsicResult, o.unitId);
                    assert.deepEqual(o.peers.map((x) => [x.relationId, x.unitId]), c.peers.map((x) => [x.relationId, x.unitId]), o.unitId);
                    o.peers.forEach((x, k) => { if (!m3Peer(x)) assert.equal(JSON.stringify(x), JSON.stringify(c.peers[k]), o.unitId); else assert.equal(JSON.stringify(x.relation), JSON.stringify(c.peers[k].relation), o.unitId); });
                    assert.equal(o.result, resolveRuleE(o.intrinsicResult, o.peers), o.unitId);
                    assert.equal(c.result, resolveRuleE(c.intrinsicResult, c.peers), o.unitId);
                    const rest = ({ peers, result, ...others }) => JSON.stringify(others);
                    assert.equal(rest(comparable), rest(c), o.unitId);
                    continue;
                }
                const meta = o.domainContracts;
                assert.ok(meta, `${o.unitId} carries the contract record`);
                assert.equal(meta.authorityMode, 'SIMULATED_ADOPTION_TEST_ONLY');
                assert.equal(meta.adopted, false);
                assert.equal(meta.simulated, true);
                assert.equal(meta.decisionSpec, 'M3-DFR/1');
                // a lift is APPLIES_UNDER_CONVENTION, never plain APPLIES; plain APPLIES stays exclusive to allowlisted READY units
                if (meta.lifted) {
                    lifted += 1;
                    assert.equal(o.result === 'APPLIES_UNDER_CONVENTION' || o.intrinsicResult === 'APPLIES_UNDER_CONVENTION', true, o.unitId);
                    assert.equal(o.intrinsicResult, 'APPLIES_UNDER_CONVENTION');
                    assert.ok(meta.decisions.length > 0 && meta.contracts.length > 0 && meta.decisionIds.length > 0, 'a lift names the decisions it relied on');
                    assert.ok(!allowlisted.has(o.unitId), 'allowlisted units are never "lifted"');
                }
                if (!allowlisted.has(o.unitId)) {
                    assert.notEqual(o.intrinsicResult, 'APPLIES', `${o.unitId}: non-READY units never reach plain APPLIES`);
                    assert.notEqual(o.result, 'APPLIES', o.unitId);
                } else {
                    // allowlisted READY units keep today's result and intrinsic result
                    assert.equal(o.intrinsicResult, c.intrinsicResult, o.unitId);
                    assert.equal(meta.lifted, false);
                }
                // review-withheld READY positives are never lifted (and never positive)
                if (REVIEW_WITHHELD.includes(o.unitId)) {
                    tallyWithheld += 1;
                    assert.equal(meta.lifted, false);
                    assert.ok(!POSITIVE.has(o.result), `${o.unitId} stays withheld`);
                }
                // migration units stay as they are today
                if (migration.has(o.unitId)) assert.equal(o.result, c.result, o.unitId);
                // An UNRESOLVED / CONTESTED intrinsic result is only ever replaced by a determinate NO_MATCH where an ACTIVE leaf decision (the D-1
                // brightness hook or the D-3 per-profile Hóa hook) answered a leaf the default path leaves UNRESOLVED, never by a convention rule.
                if (['UNRESOLVED', 'CONTESTED'].includes(c.intrinsicResult) && o.intrinsicResult === 'DOES_NOT_APPLY') {
                    assert.ok(hoaSlotsUsed(view.condition, view.exclusion).length > 0 || hasOp(view.condition, 'brightness') || hasOp(view.exclusion, 'brightness'), `${o.unitId}: negative without a hooked leaf`);
                    negativesFromHooks += 1;
                }
                // A determinate EXCLUDED of a pending unit passed the exclusion-side policy (D-8): it never rests on a disagreeing / uncomputable
                // convention input, an uncovered blocker group or a not-adopted convention node it depends on.
                if (o.intrinsicResult === 'EXCLUDED' && !allowlisted.has(o.unitId) && !migration.has(o.unitId) && meta.details.exclusionPolicy) {
                    exclusionChecked += 1;
                    assert.deepEqual(meta.details.exclusionPolicy, { checked: true, reasons: [] }, o.unitId);
                    assert.ok(!(o.alternativeChecks ?? []).some((a) => (a.side === 'exclusion' || a.side === 'relation') && ['UNCOMPUTABLE', 'NOT_GENERATED'].includes(a.status)), `${o.unitId}: uncomputable exclusion alternative under EXCLUDED`);
                    assert.ok((meta.groups ?? []).every((g) => g.covered), `${o.unitId}: uncovered blocker group under EXCLUDED`);
                    if (['UNRESOLVED', 'CONTESTED'].includes(c.intrinsicResult)) {
                        unresolvedToExcluded += 1; // only by an ACTIVE leaf hook (D-1 brightness / D-3 Hoa) that answered a leaf the default path leaves UNRESOLVED
                        assert.ok(hoaSlotsUsed(view.condition, view.exclusion).length > 0 || hasOp(view.condition, 'brightness') || hasOp(view.exclusion, 'brightness'), `${o.unitId}: closed ${c.intrinsicResult} became EXCLUDED without a hooked leaf`);
                    }
                }
                // a policy-refused EXCLUDED is UNRESOLVED with the specific reason recorded
                if (c.intrinsicResult !== 'UNRESOLVED' && o.intrinsicResult === 'UNRESOLVED' && meta.details.exclusionPolicy?.reasons?.length) {
                    exclusionRefused += 1;
                    assert.ok(meta.reasons.some((r) => /^(CONVENTION_|DOMAIN_CONTRACT_GROUP_NOT_COVERED|FORCE_PATH_MISSING)/.test(r)), o.unitId);
                }
                // publication fields unchanged (rows carry none, or WITHHELD)
                assert.ok(!('publication' in o) || o.publication === 'WITHHELD');
            }
        }
        const laneCount = legacySettled - laneStart;
        laneSettlements.set(label, laneCount);
        if (expectsSettlement) assert.ok(laneCount > 0, `${label}: positive coverage of actual negative settlement`);
        else assert.equal(laneCount, 0, `${label}: historical M3-only isolation`);
        // Preserve the original M3 coverage floor before extra lanes can contribute.
        if (label === 'APPR') assert.ok(rows > 10000 && lifted > 0 && legacy > 0 && legacyWithM3Peers > 0 &&
            tallyWithheld > 0 && negativesFromHooks > 0 && exclusionRefused > 0 && legacySettled === 0,
            JSON.stringify({ rows, lifted, legacy, legacyWithM3Peers, tallyWithheld, negativesFromHooks, exclusionChecked, unresolvedToExcluded, exclusionRefused, legacySettled }));
        // Extra Scope-008 lane results are never consumed by subsequent tests.
        // Release them before the next lane to keep the existing cache budget.
        if (expectsSettlement) for (const key of cache.keys()) if (key.endsWith(`|${label}`)) cache.delete(key);
    }
    assert.equal(laneSettlements.size, 4);
    assert.ok(rows > 10000 && lifted > 0 && legacy > 0 && legacyWithM3Peers > 0 && legacySettled > 0 && tallyWithheld > 0 && negativesFromHooks > 0 && exclusionRefused > 0, JSON.stringify({ rows, lifted, legacy, legacySettled, tallyWithheld, negativesFromHooks, exclusionChecked, unresolvedToExcluded, exclusionRefused }));
    const keepW1Sim = new Set(CASTS.w1.slice(0, 40).map((c) => `w1|${castKey(c)}|SIM`));
    for (const ck of [...cache.keys()]) if (!keepW1Sim.has(ck)) cache.delete(ck);
});

test('Scope-008 EX-1 settlement is separately keyed, exact-negative-only, and cannot grant publication or simulate production', () => {
    // Frozen Wave 1 engine cast from the original exhaustive sample: J2:750
    // Tử Vi + Thiên Tướng in Quan Lộc, with Kình Dương in the same palace.
    const cast = { day: 10, month: 12, year: 2001, hour: 10, gender: -1 };
    assert.ok(CASTS.w1.some(w => castKey(w) === castKey(cast)));
    assert.equal(certaintyFor(cast), 'COMPUTED');
    const palace = localChartFor(cast).normalizedChart.palaces.find(p => p.functionId === 'quan_loc');
    assert.equal(palace.branchId, 11);
    assert.ok(['tu_vi', 'thien_tuong', 'kinh_duong'].every(s => palace.stars.some(st => st.starId === s)));
    const unitId = 'P2:thien_tuong:quan_loc:3';
    assert.ok(!m3.units.has(unitId));
    const unit = wave1.corpus.entries.find(e => e.id === unitId);
    assert.ok(unit);
    const handles = [unit.handle], chart = chartFor(cast);
    const opts = { calendarCertainty: 'COMPUTED' };
    const base = evaluateV3Batch(handles, chart);
    assert.equal(base.valid, true);
    assert.equal(base.results.length, 1);
    const original = base.results[0];
    assert.equal(original.unitId, unitId);
    assert.equal(original.result, 'EXCLUDED');
    assert.equal(original.intrinsicResult, 'EXCLUDED');
    assert.deepEqual(original.conventions, ['EX-1']);
    assert.deepEqual(original.nonDecisiveConventions, ['B3-ADJ-v1-016']);
    assert.deepEqual(original.determiningNodes.map(n => [n.side, n.path, n.op]), [['exclusion', '$', 'or'], ['exclusion', '$.items[0]', 'star_present']]);
    for (const node of original.determiningNodes) {
        assert.deepEqual(node.evidence, [{
            file: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
            startLine: 750, endLine: 750,
            hash: '24a17458b6667a0527230099fa65d565b2ca85e3c3baa308480fa5bfe8112e26', hashMethod: 'LF_SPAN_SHA256',
        }]);
    }
    assert.ok(!('domainContracts' in original));
    assert.ok(!('publication' in original));
    for (const cap of [CLOSED, SIM, SIM_APPROVED]) {
        const unchanged = evaluateV3BatchUnderDomainContractsForSimulation(handles, chart, cap, opts);
        assert.equal(JSON.stringify(unchanged), JSON.stringify(base));
    }

    const EX1 = 'MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL';
    const scope008Sim = createSimulatedAdoption({ decisions: [EX1] });
    assert.deepEqual([...activeDecisions(scope008Sim)], [EX1]);
    const expected = (authorityMode, adopted, simulated) => ({
        ...original, conventions: [],
        domainContracts: {
            authorityMode, adopted, simulated, decisionSpec: 'M3-DFR/1',
            decisionIds: [], lifted: false, contracts: [], decisions: [], flags: [], reasons: [],
            groups: [], attribution: null, disputes: [],
            details: { p2ConventionSettlement: { cleared: ['EX-1'], keys: [EX1] } },
        },
    });
    const simulated = evaluateV3BatchUnderDomainContractsForSimulation(handles, chart, scope008Sim, opts);
    assert.equal(simulated.valid, true);
    assert.deepEqual(simulated.results, [expected('SIMULATED_ADOPTION_TEST_ONLY', false, true)]);
    const productionRefused = evaluateV3BatchUnderDomainContracts(handles, chart, scope008Sim, opts);
    assert.deepEqual([productionRefused.valid, productionRefused.errors[0].code, productionRefused.results.length],
        [false, 'SIMULATED_CAPABILITY_REQUIRES_TEST_ENTRY', 0]);
    const uncertainSim = evaluateV3BatchUnderDomainContractsForSimulation(handles, chart, scope008Sim, { calendarCertainty: 'BOUNDARY_UNCERTAIN' });
    assert.equal(JSON.stringify(uncertainSim), JSON.stringify(base));

    // The authentic pre-Scope-008 and current accepted bases exercise the
    // same witness via the production entry. No simulated decision becomes
    // adopted, and settlement of EXCLUDED does not manufacture APPLIES.
    const PRE_SCOPE008_BASE = 'cef7ab004cc4688c225f8e1d76e8c8da6d89ff17';
    const now = Date.now();
    const before = loadPublishedDomainAuthority(root, now, PUBLISHED_DOMAIN_AUTHORITY_BASE, PRE_SCOPE008_BASE);
    const live = loadPublishedDomainAuthority(root, now);
    for (const [cap, revision, count] of [[before, PRE_SCOPE008_BASE, 71], [live, PUBLISHED_DOMAIN_AUTHORITY_V2_BASE, 86]]) {
        const report = inspectAuthority(cap);
        assert.deepEqual([report.mode, report.adopted, report.simulated, report.trustedBaseRevisionV2],
            ['OWNER_ADOPTION_V1_V2', true, false, revision]);
        assert.equal(activeDecisions(cap).size, count);
    }
    assert.ok(!activeDecisions(before).has(EX1));
    assert.ok(activeDecisions(live).has(EX1));
    const pre = evaluateV3BatchUnderDomainContracts(handles, chart, before, opts);
    assert.equal(JSON.stringify(pre), JSON.stringify(base));
    const adopted = evaluateV3BatchUnderDomainContracts(handles, chart, live, opts);
    assert.equal(adopted.valid, true);
    assert.deepEqual(adopted.results, [expected('OWNER_ADOPTION_V1_V2', true, false)]);
    assert.ok(!('publication' in adopted.results[0]));
    const uncertainLive = evaluateV3BatchUnderDomainContracts(handles, chart, live, { calendarCertainty: 'BOUNDARY_UNCERTAIN' });
    assert.equal(JSON.stringify(uncertainLive), JSON.stringify(base));
});

test('wrong-profile / source mismatch: a tampered chartRef is refused by prepareV3Chart (PROFILE_MISMATCH) and never evaluated', () => {
    const cast = CASTS.w1[0];
    const { normalizedChart } = castLocalChart(cast);
    const hourBranch = hourBranchIndex(cast.hour);
    for (const tamper of [{ tuHoaTable: 'quanshu-ming-w1-ai' }, { tuHoaTable: 'iztro-nanpai-2f00e2ab' }, { tuHoaTable: 't1-tan-bien-8-23' }, { brightnessProfile: 'w2-iztro-juan2' }]) {
        const prepared = prepareV3Chart(normalizedChart, { ...LOCAL_PROFILE, hourBranch, ...tamper });
        assert.equal(prepared.valid, false, JSON.stringify(tamper));
        assert.deepEqual(prepared.errors.map((e) => e.code), ['PROFILE_MISMATCH']);
        assert.equal(inspectV3Chart(prepared.handle), null);
        for (const cap of [SIM, SIM_APPROVED, CLOSED]) {
            const batch = evaluateV3BatchUnderDomainContractsForSimulation(HANDLES.w1, prepared.handle, cap);
            assert.equal(batch.valid, false);
            assert.equal(batch.results.length, 0);
            assert.equal(batch.errors[0].code, 'UNPREPARED_CHART');
        }
    }
    // the genuine chart records RUNTIME_ENGINE casting and no brightness profile
    const good = inspectV3Chart(chartFor(cast));
    assert.equal(good.chartRef.tuHoaTable, 'RUNTIME_ENGINE');
    assert.equal(good.chartRef.brightnessProfile, null);
});

test('Tu Hoa runtime casting guard at batch level: a chart whose Hoa carrier differs from the RUNTIME_ENGINE row lifts nothing under L-10', () => {
    // tamper the cast BEFORE preparation (prepareV3Chart accepts it: association.sourceStarId is a chart fact, not re-derived)
    let tested = 0;
    for (const cast of CASTS.w1.slice(0, 40)) {
        const good = batchAt('w1', cast, 'SIM', SIM);
        const l10 = good.results.filter((r) => r.domainContracts?.decisions?.includes('MDC-D3/1#L-10'));
        if (!l10.length) continue;
        const chart = structuredClone(castLocalChart(cast).normalizedChart);
        let swapped = false;
        for (const p of chart.palaces) for (const s of p.stars) if (s.starId === 'hoa_loc' && s.association) { s.association = { ...s.association, sourceStarId: s.association.sourceStarId === 'tu_vi' ? 'pha_quan' : 'tu_vi' }; swapped = true; }
        assert.ok(swapped);
        const prepared = prepareV3Chart(chart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) });
        assert.equal(prepared.valid, true);
        const bad = evaluateV3BatchUnderDomainContractsForSimulation(HANDLES.w1, prepared.handle, SIM, { calendarCertainty: 'COMPUTED' });
        const byId = new Map(bad.results.map((r) => [r.unitId, r]));
        for (const r of l10) {
            const b = byId.get(r.unitId);
            assert.notEqual(b.domainContracts?.lifted, true, r.unitId);
            if (b.domainContracts?.details?.chartGuards) { assert.deepEqual(b.domainContracts.details.chartGuards, ['TU_HOA_RUNTIME_CASTING_INCONSISTENT']); assert.equal(b.result, 'UNRESOLVED'); tested += 1; }
        }
        // the closed gate does not look at it (byte-identical to evaluateV3Batch on the same tampered chart)
        assert.equal(JSON.stringify(evaluateV3BatchUnderDomainContracts(HANDLES.w1, prepared.handle, CLOSED, { calendarCertainty: 'COMPUTED' })), JSON.stringify(evaluateV3Batch(HANDLES.w1, prepared.handle)));
    }
    assert.ok(tested > 0, 'the casting guard fired on real L-10 units');
});

test('calendar certainty (open gate only): unknown or non-COMPUTED certainty leaves no contract-shaped determinate result; closed gate ignores it', () => {
    let sawLift = 0, sawGuard = 0;
    const KEEP = new Set(['UNRESOLVED', 'NOT_EVALUABLE', 'CONTESTED']);
    for (const cast of CASTS.w1.slice(0, 40)) {
        const chart = chartFor(cast);
        assert.equal(certaintyFor(cast), 'COMPUTED');
        const ok = batchAt('w1', cast, 'SIM', SIM);
        const byId = new Map(ok.results.map((r) => [r.unitId, r]));
        sawLift += ok.results.filter((r) => r.domainContracts?.lifted).length;
        // every real witness chart has a consistent RUNTIME_ENGINE Hoa casting and a complete inventory: no guard fires with COMPUTED
        for (const r of ok.results) assert.equal(r.domainContracts?.details?.chartGuards, undefined, r.unitId);
        for (const [opts, reason] of [[undefined, 'CALENDAR_CERTAINTY_UNKNOWN'], [{}, 'CALENDAR_CERTAINTY_UNKNOWN'], [{ calendarCertainty: 'BOUNDARY_UNCERTAIN' }, 'CALENDAR_CERTAINTY_NOT_COMPUTED']]) {
            const un = evaluateV3BatchUnderDomainContractsForSimulation(HANDLES.w1, chart, SIM, opts);
            assert.equal(un.valid, true);
            for (const r of un.results) {
                assert.notEqual(r.domainContracts?.lifted, true, `${r.unitId} lifted without a COMPUTED calendar`);
                const was = byId.get(r.unitId);
                if (r.domainContracts?.details?.chartGuards) {
                    // a pending M3 result the open gate kept determinate becomes UNRESOLVED with the calendar reason
                    assert.equal(r.result, 'UNRESOLVED');
                    assert.deepEqual(r.domainContracts.details.chartGuards, [reason]);
                    sawGuard += 1;
                } else {
                    // unguarded rows keep their intrinsic result; Rule E peers see the guarded peer, so a row may only become MORE conservative
                    assert.ok(r.result === was.result || KEEP.has(r.result), `${r.unitId}: ${was.result} -> ${r.result}`);
                    assert.equal(r.intrinsicResult ?? null, was.intrinsicResult ?? null, r.unitId);
                }
            }
        }
        // the closed gate is byte-identical to evaluateV3Batch whatever certainty is passed
        for (const opts of [undefined, { calendarCertainty: 'BOUNDARY_UNCERTAIN' }]) assert.equal(JSON.stringify(evaluateV3BatchUnderDomainContracts(HANDLES.w1, chart, CLOSED, opts)), JSON.stringify(evaluateV3Batch(HANDLES.w1, chart)));
    }
    assert.ok(sawLift > 0, 'with a COMPUTED calendar some units are lifted (the guard is what blocks them)');
    assert.ok(sawGuard > 0, 'the guard fired on real charts');
});

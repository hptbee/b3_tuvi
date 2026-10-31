// Real ENGINE_CAST witness charts (Wave 1 + Wave 2) through the authority-gated M3 domain-contract batch.
// Oracles: gate closed => byte-identical to evaluateV3Batch; simulated regression cases are LITERALS from the final decision spec
// (M3-DFR/1 regressionCases) with every knowing deviation pinned below as a documented, conservative policy difference.
// Simulated adoption (SIMULATED_ADOPTION_TEST_ONLY) lives only here and in backend/scripts/m3DomainContractMetrics.mjs.
// Scope/time: closed-gate byte equivalence covers EVERY distinct witness cast of both waves (124 + 372). The simulated invariants
// cover every Wave 1 cast and a deterministic stride-3 sample of Wave 2 (the metrics script covers all casts in every mode).
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadP2Wave1 } from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import { loadP2Wave2 } from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import { prepareV3Chart, evaluateV3Batch, inspectV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateV3BatchUnderDomainContracts, evaluateV3BatchUnderDomainContractsForSimulation } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { loadDomainContractAuthority, loadM3Units, inspectAuthority, hoaSlotsUsed } from '../src/knowledge/semantics/domainContracts/index.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const wave1 = loadP2Wave1(root), wave2 = loadP2Wave2(root, wave1);
const m3 = loadM3Units(root);
const HANDLES = { w1: [...wave1.corpus.entries.map((e) => e.handle), ...wave1.handles], w2: wave2.handles };
const castKey = (cast) => JSON.stringify(Object.entries(cast).sort());

// witnesses per wave exactly as verifyP2Wave1 (all) / verifyP2Wave2 (ENGINE_CAST only) enumerate them
const witnesses = [];
for (const { packet } of wave1.sources.contexts) for (const u of packet.units) for (const w of u.witnesses) witnesses.push({ wave: 'w1', unitId: u.unitId, id: w.id, expected: w.expected, cast: w.cast });
for (const { packet } of wave2.sources.contexts) for (const u of packet.units) for (const w of u.witnesses) if (w.kind === 'ENGINE_CAST') witnesses.push({ wave: 'w2', unitId: u.unitId, id: w.id, expected: w.expected, cast: w.cast });
const castsOf = (wave) => { const m = new Map(); for (const w of witnesses) if (w.wave === wave) m.set(castKey(w.cast), w.cast); return [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, c]) => c); };
const CASTS = { w1: castsOf('w1'), w2: castsOf('w2') };

const charts = new Map();
const chartFor = (cast) => {
    const k = castKey(cast);
    if (!charts.has(k)) {
        const prepared = prepareV3Chart(castLocalChart(cast).normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) });
        assert.equal(prepared.valid, true);
        charts.set(k, prepared.handle);
    }
    return charts.get(k);
};

const CLOSED = loadDomainContractAuthority(root).capability;
const SIM = createSimulatedAdoption();                          // all decisions, real (unapproved) profile
const SIM_APPROVED = createSimulatedAdoption({ profileApproval: true }); // simulated R6 approval covering INF-W2-FOLD-01
const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);

const cache = new Map();
const batchAt = (wave, cast, label, cap) => {
    const k = `${wave}|${castKey(cast)}|${label}`;
    if (!cache.has(k)) cache.set(k, evaluateV3BatchUnderDomainContractsForSimulation(HANDLES[wave], chartFor(cast), cap));
    return cache.get(k);
};
const witness = (unitId, id) => { const w = witnesses.find((x) => x.unitId === unitId && x.id === id); assert.ok(w, `${unitId}@${id}`); return w; };
const row = (unitId, id, label = 'SIM', cap = SIM) => { const w = witness(unitId, id); return batchAt(w.wave, w.cast, label, cap).results.find((r) => r.unitId === unitId); };
const closedRow = (unitId, id) => { const w = witness(unitId, id); return batchAt(w.wave, w.cast, 'CLOSED', CLOSED).results.find((r) => r.unitId === unitId); };

test('witness inventory: 386 Wave 1 + 1051 Wave 2 ENGINE_CAST witnesses over 124 + 372 canonical charts', () => {
    assert.equal(witnesses.filter((w) => w.wave === 'w1').length, 386);
    assert.equal(witnesses.filter((w) => w.wave === 'w2').length, 1051);
    assert.equal(CASTS.w1.length, 124);
    assert.equal(CASTS.w2.length, 372);
    assert.equal(m3.units.size, 313);
});

test('gate closed (real adoption authority): byte-identical to evaluateV3Batch on EVERY distinct witness cast of both waves', () => {
    assert.equal(inspectAuthority(CLOSED).adopted, false);
    let compared = 0;
    for (const wave of ['w1', 'w2']) {
        for (const cast of CASTS[wave]) {
            const chart = chartFor(cast);
            const base = evaluateV3Batch(HANDLES[wave], chart);
            const closed = evaluateV3BatchUnderDomainContracts(HANDLES[wave], chart, CLOSED); // production entry, owner capability
            assert.equal(base.valid, true);
            assert.equal(JSON.stringify(closed), JSON.stringify(base), `${wave} ${castKey(cast)}`);
            assert.ok(closed.results.every((r) => !('domainContracts' in r)), 'gate closed adds no field');
            compared += 1;
        }
    }
    assert.equal(compared, 124 + 372);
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
    let rows = 0, lifted = 0, legacy = 0, tallyWithheld = 0, negativesFromHooks = 0, exclusionChecked = 0, unresolvedToExcluded = 0, exclusionRefused = 0;
    for (const [label, cap] of [['SIM', SIM], ['APPR', SIM_APPROVED]]) {
        for (const [wave, cast] of sample) {
            const closed = batchAt(wave, cast, 'CLOSED', CLOSED), open = batchAt(wave, cast, label, cap);
            assert.equal(open.valid, true);
            assert.equal(open.results.length, closed.results.length);
            for (let i = 0; i < open.results.length; i++) {
                const o = open.results[i], c = closed.results[i];
                assert.equal(o.unitId, c.unitId);
                rows += 1;
                const view = m3.units.get(o.unitId);
                if (!view) { // legacy (non-M3) unit: identical row, no contract field
                    legacy += 1;
                    assert.equal(JSON.stringify(o), JSON.stringify(c), o.unitId);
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
    }
    assert.ok(rows > 10000 && lifted > 0 && legacy > 0 && tallyWithheld > 0 && negativesFromHooks > 0 && exclusionRefused > 0, JSON.stringify({ rows, lifted, legacy, tallyWithheld, negativesFromHooks, exclusionChecked, unresolvedToExcluded, exclusionRefused }));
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

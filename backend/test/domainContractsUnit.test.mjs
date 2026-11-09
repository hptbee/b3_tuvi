// Fast unit tests of the authority-gated M3 domain-contract runtime (M3-DFR/1). No Wave 1/Wave 2 loading.
// Oracles are literals typed from the final decision spec regressionCases, the blocker-decision package section 2 table, the
// pinned profile data (disputed Tu Hoa cells) and the research packets' own recorded alternatives; nothing here is computed by
// the code under test. Simulated adoption exists ONLY in this file and the metrics script; it never writes a record.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    CONTRACTS, DECISION_SPEC, ALL_DECISION_KEYS, DK, TRUSTED_ADOPTION_RECORD_SHA256, ADOPTION_PROBLEM, adoptionRecordProblems, decisionsForStatements,
    resolveDomainContractAuthority, loadDomainContractAuthority, fileReader, inspectAuthority, activeDecisions, authorityMode, contractById, adoptionPathFor,
    classifyBlocker, blockerCoverage, unitBlockerCoverage, groupDecision, notComputableFlags, jointAgreement, classifyUnitConventions, evaluateConventionPolicy,
    isRegistryAlternative, PRODUCT_LIMIT, loadM3Units, M3_UNIT_COUNT, combinedThaiDuongLeaf, dnAgree, createD1Hook, createProfileNotBoundHook, evaluateSeatLabel,
    profileSetIdentity, profilePinsProblem, lexicalGuardKinds, hoaGuardPaths, unassignedCellGuard, createD3Hook, profileCells, evaluateScope1, soloGateShape,
    mainStarInventory, D3_PROFILE_ORDER, agreementOverInputs, nodeAt, parseNotComputable, exclusionConventionPolicy,
} from '../src/knowledge/semantics/domainContracts/index.js';
import * as publicApi from '../src/knowledge/semantics/domainContracts/index.js';
import { createSimulatedAdoption, simulatedApprovedProfiles, SIMULATED_LABEL } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { hoaGuardReasons } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { withRegistryHash } from '../src/knowledge/semantics/domainContracts/m3Units.js';
import { evaluateV3BatchUnderDomainContracts, evaluateV3BatchUnderDomainContractsForSimulation } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import * as applicability from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { BOOTSTRAP_OWNER } from '../src/knowledge/stars/starReleaseGates.js';
import { DEFAULT_CHART_CASTING_PROFILE_ID, verifyRuntimeEngineProfile } from '../src/knowledge/tuHoa/tuHoaProfiles.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const NOW = Date.parse('2026-10-31T00:00:00.000Z');
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const lfText = (s) => s.replaceAll('\r\n', '\n');
const ALL = new Set(ALL_DECISION_KEYS);
const codes = (r) => r.problems.map((p) => p.code).sort();

// ------------------------------------------------------------------------------------------------------------------
// Gate
// ------------------------------------------------------------------------------------------------------------------
const D8 = contractById('MDC-D8/1');
const docText = readFileSync(join(root, D8.docPath), 'utf8');
const goodRecord = (over = {}) => ({
    id: 'M3-D8.adoption', schema: 'b3.owner-adoption/1', status: 'ADOPTED',
    decisionRef: { spec: DECISION_SPEC.path, specSha256: DECISION_SPEC.sha256, decisionId: 'M3-DFR-D8/1', reviewedContract: D8.docPath },
    decision: 'ADOPT', statementsAdopted: ['S1', 'S2', 'S3'], owner: { kind: 'owner', login: BOOTSTRAP_OWNER }, adoptedAt: '2026-06-01T00:00:00.000Z',
    reviewedCommit: 'a'.repeat(40), ownerStatement: { kind: 'github-pull-request', url: 'https://github.com/hptbee/b3_tuvi/pull/322' }, answers: {}, ...over,
});
const check = (rec, ctx = {}) => adoptionRecordProblems(D8, typeof rec === 'string' ? rec : JSON.stringify(rec), { docText, specText: null, now: NOW, ...ctx });

test('gate: no adoption records => every contract closed with ADOPTION_RECORD_ABSENT; no decision active', () => {
    const none = resolveDomainContractAuthority({ readText: () => null, now: NOW });
    assert.equal(none.report.adopted, false);
    assert.equal(none.report.mode, 'OWNER_ADOPTION');
    assert.deepEqual(none.report.decisions, []);
    assert.equal(activeDecisions(none.capability).size, 0);
    for (const c of CONTRACTS) {
        const r = none.report.contracts[c.id];
        assert.equal(r.adopted, false);
        assert.deepEqual(r.decisions, []);
        assert.deepEqual(r.problems.map((p) => p.code), [ADOPTION_PROBLEM.ADOPTION_RECORD_ABSENT]);
    }
    // the same on the real repository (no record exists on this branch)
    const real = loadDomainContractAuthority(root, NOW);
    assert.equal(real.report.adopted, false);
    assert.deepEqual(real.report.decisions, []);
    assert.equal(activeDecisions(real.capability).size, 0);
    for (const c of CONTRACTS) assert.equal(real.report.contracts[c.id].adopted, false, c.id);
    assert.deepEqual(adoptionPathFor('MDC-D8/1'), 'docs/planning/adoption/M3-D8.adoption.json');
    // a reader that throws fails closed too
    const boom = resolveDomainContractAuthority({ readText: () => { throw new Error('x'); }, now: NOW });
    assert.equal(boom.report.adopted, false);
});

test('gate: the decision spec pin (077a0803...) and an absent spec file close the gate with DECISION_SPEC_MISSING', () => {
    assert.equal(DECISION_SPEC.sha256, '077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a');
    assert.equal(DECISION_SPEC.id, 'M3-DFR/1');
    assert.equal(DECISION_SPEC.path, 'docs/planning/m3-domain-decisions.v1.json');
    const r = check(goodRecord());
    assert.ok(codes(r).includes('DECISION_SPEC_MISSING'));
    assert.deepEqual(r.decisions, []);
    // spec present but not the pinned bytes
    assert.ok(codes(check(goodRecord(), { specText: '{"not":"the spec"}' })).includes('DECISION_SPEC_CHANGED'));
    // record naming a different spec hash
    const other = goodRecord(); other.decisionRef = { ...other.decisionRef, specSha256: '0'.repeat(64) };
    assert.ok(codes(check(other, { specText: '{}' })).includes('DECISION_SPEC_CHANGED'));
});

test('gate: TRUSTED_ADOPTION_RECORD_SHA256 holds only the owner D-8a and D-8 record pins and is frozen; a well-formed but unpinned record is not adopted', () => {
    assert.ok(Array.isArray(TRUSTED_ADOPTION_RECORD_SHA256));
    // The pins are the owner's M3-D8A adoption record (owner-written decision of 2026-11-05) and, appended after it,
    // the owner's M3-D8 adoption record (owner-written decision of 2026-11-07).
    assert.deepEqual([...TRUSTED_ADOPTION_RECORD_SHA256], ['b00cd033e9d4902738f9ec75039814543cb68f480bded20842f685ff95405d21', '6508046bcb5d804df1484e788991f0a24b8a4e1dca6e4ae2ab1a93356c6b97e3']);
    assert.ok(Object.isFrozen(TRUSTED_ADOPTION_RECORD_SHA256));
    assert.throws(() => TRUSTED_ADOPTION_RECORD_SHA256.push('x'), TypeError);
    // every field valid, spec missing and not hash-pinned: exactly those two problems
    const text = JSON.stringify(goodRecord());
    assert.deepEqual(codes(check(text)), ['ADOPTION_RECORD_NOT_TRUSTED', 'DECISION_SPEC_MISSING']);
    assert.deepEqual(check(text).decisions, []);
    // even if a caller pinned the hash, a missing spec keeps it closed; pinned-but-wrong-spec stays closed too
    const pinned = { trusted: [sha(lfText(text))] };
    assert.deepEqual(codes(check(text, pinned)), ['DECISION_SPEC_MISSING']);
    assert.deepEqual(check(text, pinned).decisions, []);
    // resolve() with such a record on disk is not adopted and activates nothing
    const resolved = resolveDomainContractAuthority({ readText: (p) => (p === adoptionPathFor('MDC-D8/1') ? text : p === D8.docPath ? docText : null), now: NOW });
    assert.equal(resolved.report.contracts['MDC-D8/1'].adopted, false);
    assert.deepEqual(resolved.report.contracts['MDC-D8/1'].problems.map((p) => p.code).sort(), ['ADOPTION_RECORD_NOT_TRUSTED', 'DECISION_SPEC_MISSING', 'TRUSTED_BASE_UNAVAILABLE']);
    assert.equal(activeDecisions(resolved.capability).size, 0);
    // CRLF is normalised before hashing: the pin is over LF text
    assert.deepEqual(codes(check(text.replaceAll(',', ',\r\n'), pinned)).includes('ADOPTION_RECORD_NOT_TRUSTED'), true);
});

test('gate: proposal, wrong owner, placeholder, future date, ADOPT_WITH_CHANGES, partial statements and a changed contract doc are each not adopted', () => {
    const proposalSchema = goodRecord({ schema: 'b3.owner-adoption-proposal/1' });
    assert.deepEqual(codes(check(proposalSchema)), ['ADOPTION_PROPOSAL_NOT_RECORD']);
    // a .adoption.proposed.json-shaped file: PROPOSED_NOT_ADOPTED status, proposal schema, extra proposal keys
    const proposed = { id: 'M3-D8.adoption.proposed', schema: 'b3.owner-adoption-proposal/1', status: 'PROPOSED_NOT_ADOPTED', decisionRef: goodRecord().decisionRef, decision: 'OWNER_TO_FILL', statementsAdopted: [], owner: '<owner>', adoptedAt: '<iso>' };
    assert.deepEqual(codes(check(proposed)), ['ADOPTION_PROPOSAL_NOT_RECORD']);
    assert.deepEqual(codes(check(goodRecord({ status: 'PROPOSED_NOT_ADOPTED' }))), ['ADOPTION_PROPOSAL_NOT_RECORD']);
    const notOwner = goodRecord({ owner: { kind: 'owner', login: 'someone-else' } });
    assert.ok(codes(check(notOwner)).includes('ADOPTION_NOT_OWNER'));
    assert.ok(codes(check(goodRecord({ answers: { q: '<owner fills>' } }))).includes('ADOPTION_PLACEHOLDER'));
    assert.ok(codes(check(goodRecord({ answers: { q: 'TBD' } }))).includes('ADOPTION_PLACEHOLDER'));
    assert.ok(codes(check(goodRecord({ adoptedAt: '2027-01-01T00:00:00.000Z' }))).includes('ADOPTION_TIMESTAMP_IN_FUTURE'));
    assert.ok(codes(check(goodRecord(), { now: undefined })).includes('ADOPTION_TIMESTAMP_IN_FUTURE'), 'no clock => cannot prove not future');
    assert.ok(codes(check(goodRecord({ decision: 'ADOPT_WITH_CHANGES' }))).includes('ADOPTION_NOT_PLAIN_ADOPT'));
    assert.ok(codes(check(goodRecord({ decision: 'DECLINE' }))).includes('ADOPTION_NOT_PLAIN_ADOPT'));
    assert.ok(codes(check(goodRecord({ decision: 'ADOPT_PLEASE' }))).includes('ADOPTION_MALFORMED'));
    assert.ok(codes(check(goodRecord({ ownerStatement: { kind: 'github-pull-request', url: 'https://example.com/pull/1' } }))).includes('ADOPTION_STATEMENT_INVALID'));
    assert.ok(codes(check(goodRecord({ statementsAdopted: ['S1', 'S9'] }))).includes('ADOPTION_STATEMENTS_INVALID'));
    assert.ok(codes(check(goodRecord({ statementsAdopted: ['S1'] }))).includes('ADOPTION_STATEMENTS_INVALID'), 'D8 S1 without S2 activates nothing');
    assert.deepEqual(check(goodRecord({ statementsAdopted: ['S1'] })).decisions, []);
    assert.ok(codes(check(goodRecord(), { docText: `${docText}\nchanged` })).includes('CONTRACT_TEXT_CHANGED'));
    assert.ok(codes(check(goodRecord(), { docText: null })).includes('CONTRACT_TEXT_CHANGED'));
    assert.ok(codes(check(goodRecord({ schema: 'b3.owner-adoption/2' }))).includes('ADOPTION_SCHEMA_UNKNOWN'));
    assert.ok(codes(check({ ...goodRecord(), extra: 1 })).includes('ADOPTION_MALFORMED'));
    assert.ok(codes(check('not json')).includes('ADOPTION_MALFORMED'));
    assert.deepEqual(codes(adoptionRecordProblems(D8, null, { now: NOW })), ['ADOPTION_RECORD_ABSENT']);
    // none of them yields a decision
    for (const bad of [notOwner, proposed, goodRecord({ decision: 'ADOPT_WITH_CHANGES' })]) assert.deepEqual(check(bad).decisions, []);
});

test('gate: statement -> decision mapping needs the listed statements TOGETHER', () => {
    const d8 = contractById('MDC-D8/1'), d1 = contractById('MDC-D1-D6/1'), d3 = contractById('MDC-D3/1'), d8a = contractById('MDC-D8A/1');
    assert.deepEqual(decisionsForStatements(d8, ['S1']), []);
    assert.deepEqual(decisionsForStatements(d8, ['S2']), []);
    assert.deepEqual(decisionsForStatements(d8, ['S1', 'S2']), ['D8-REG']);
    assert.deepEqual(decisionsForStatements(d8, ['S1', 'S3']), ['D8-L-AGREE/2'], 'S1 without S2 does not adopt D8-REG');
    assert.deepEqual(decisionsForStatements(d8, ['S1', 'S2', 'S3']).sort(), ['D8-L-AGREE/2', 'D8-REG']);
    assert.deepEqual(decisionsForStatements(d1, ['S1', 'S4']), ['D1']);
    assert.deepEqual(decisionsForStatements(d1, ['S1', 'S2']), ['DN-COMBINED']);
    assert.deepEqual(decisionsForStatements(d1, ['S3']), ['D6']);
    assert.deepEqual(decisionsForStatements(d3, ['S1', 'S2']), []);
    assert.deepEqual(decisionsForStatements(d3, ['S1', 'S2', 'S4']), ['L-10']);
    assert.deepEqual(decisionsForStatements(d3, ['S3']), ['D3-HUA-AGREE']);
    assert.deepEqual(decisionsForStatements(d8a, ['S1']), []);
    assert.deepEqual(decisionsForStatements(d8a, ['S1', 'S2']), ['D8A-SOLO']);
});

test('gate: no environment variable influences anything', () => {
    const names = ['B3_DOMAIN_CONTRACTS', 'B3_DOMAIN_CONTRACTS_ENABLE', 'B3_DOMAIN_CONTRACTS_OPEN', 'B3_M3_DOMAIN_CONTRACTS', 'B3_SIMULATE_ADOPTION', 'B3_ADOPT_ALL', 'DOMAIN_CONTRACTS', 'NODE_ENV'];
    const saved = Object.fromEntries(names.map((n) => [n, process.env[n]]));
    try {
        for (const n of names) process.env[n] = n === 'NODE_ENV' ? 'test' : '1';
        const a = loadDomainContractAuthority(root, NOW);
        assert.equal(a.report.adopted, false);
        assert.equal(activeDecisions(a.capability).size, 0);
        assert.deepEqual(a.report.decisions, []);
        const b = resolveDomainContractAuthority({ readText: () => null, now: NOW });
        assert.equal(b.report.adopted, false);
        assert.equal(authorityMode(a.capability), 'OWNER_ADOPTION');
    } finally {
        for (const n of names) { if (saved[n] === undefined) delete process.env[n]; else process.env[n] = saved[n]; }
    }
});

test('gate: forged capability objects are rejected everywhere', () => {
    const real = loadDomainContractAuthority(root, NOW).capability;
    const sim = createSimulatedAdoption();
    const forged = [{ kind: 'b3-domain-contract-authority' }, { ...real }, { ...sim }, Object.freeze({ kind: 'b3-domain-contract-authority' }), Object.create(sim), null, undefined, 'cap', 1, []];
    for (const f of forged) {
        assert.equal(inspectAuthority(f), null);
        assert.equal(activeDecisions(f).size, 0);
        assert.equal(authorityMode(f), null);
        const batch = evaluateV3BatchUnderDomainContracts([], null, f);
        assert.equal(batch.valid, false);
        assert.equal(batch.errors[0].code, 'CONTRACT_AUTHORITY_INVALID');
    }
    // LOW-1: the production entry refuses a simulated capability (even with [] handles / no chart); only the test entry accepts it
    for (const cap of [sim, createSimulatedAdoption({ profileApproval: true }), createSimulatedAdoption({ decisions: [] })]) {
        const refused = evaluateV3BatchUnderDomainContracts([], null, cap);
        assert.deepEqual([refused.valid, refused.errors[0].code, refused.results.length], [false, 'SIMULATED_CAPABILITY_REQUIRES_TEST_ENTRY', 0]);
        assert.notEqual(evaluateV3BatchUnderDomainContractsForSimulation([], null, cap).errors[0].code, 'SIMULATED_CAPABILITY_REQUIRES_TEST_ENTRY');
    }
    assert.equal(evaluateV3BatchUnderDomainContractsForSimulation([], null, { kind: 'b3-domain-contract-authority' }).errors[0].code, 'CONTRACT_AUTHORITY_INVALID');
    assert.notEqual(inspectAuthority(real), null);
    assert.notEqual(inspectAuthority(sim), null);
    assert.ok(Object.isFrozen(real) && Object.isFrozen(sim));
    assert.throws(() => { 'use strict'; real.kind = 'x'; }, TypeError);
});

test('simulated capability is labelled SIMULATED_ADOPTION_TEST_ONLY, adopted:false, and activates exactly the closed decision set', () => {
    assert.equal(SIMULATED_LABEL, 'SIMULATED_ADOPTION_TEST_ONLY');
    const sim = createSimulatedAdoption();
    const rep = inspectAuthority(sim);
    assert.equal(rep.mode, 'SIMULATED_ADOPTION_TEST_ONLY');
    assert.equal(rep.adopted, false);
    assert.equal(rep.simulated, true);
    assert.equal(authorityMode(sim), 'SIMULATED_ADOPTION_TEST_ONLY');
    assert.deepEqual([...activeDecisions(sim)].sort(), [...ALL_DECISION_KEYS].sort());
    // 8 M3 decision keys plus the 9 MDC-P2SETS/1 keys (P2-DFR/1, additive)
    assert.equal(ALL_DECISION_KEYS.length, 17);
    for (const c of CONTRACTS) { assert.equal(rep.contracts[c.id].adopted, false); assert.ok(rep.contracts[c.id].problems.some((p) => p.code === 'SIMULATED_ADOPTION_TEST_ONLY')); }
    // dependencies close: DN-COMBINED needs D1, D3-HUA-AGREE needs L-10 and D8-L-AGREE/2
    assert.equal(activeDecisions(createSimulatedAdoption({ decisions: [DK.DN_COMBINED] })).size, 0);
    assert.equal(activeDecisions(createSimulatedAdoption({ decisions: [DK.D3_HUA_AGREE, DK.L10] })).has(DK.D3_HUA_AGREE), false);
    assert.deepEqual([...activeDecisions(createSimulatedAdoption({ decisions: [DK.D3_HUA_AGREE, DK.L10, DK.D8_L_AGREE] }))].sort(), [DK.D3_HUA_AGREE, DK.D8_L_AGREE, DK.L10].sort());
    assert.throws(() => createSimulatedAdoption({ decisions: ['MDC-NOPE/1#X'] }), /SIMULATION_UNKNOWN_DECISION/);
    // the simulated report never claims to be a record
    assert.equal(inspectAuthority(createSimulatedAdoption({ profileApproval: true })).profileApproval, true);
});

// ------------------------------------------------------------------------------------------------------------------
// D-8
// ------------------------------------------------------------------------------------------------------------------
const m3 = loadM3Units(root);
const ACTIVE_ALL = ALL;
const ACTIVE_NO_AGREE = new Set([DK.D8_REG]);

test('D-8: blocker groups follow the package section 2 first-match table (literal strings)', () => {
    const table = [
        ['existing SPECS candidate CSI-v2-tu_vi-menh-01 (SAME_LOCATOR_NARROWER): migrate, do not encode twice', 'MIG'],
        ['D-8 (which entry governs the pair)', 'MIG'],
        ['H-P2-1 day_night_birth', 'DN'],
        ['OWNER_DECISION_REQUIRED (M3W2C-DN-GRADE: birth-time grade against the seat table)', 'DN'],
        ['D-1 (seat label) day_night_birth', 'DN'],
        ['Q-BR-01 part A (閑)', 'BR_READ'],
        ['B4D03 / HWF-10', 'BR_READ'],
        ['D-8 (M3W2A-341-READING HWF-10)', 'D8_ATT'],
        ['D-1', 'D1'],
        ['D-1 (SCH.BRIGHTNESS)', 'D1'],
        ['D-3', 'D3'],
        ['D-3 (SCH.TU_HOA)', 'D3'],
        ['D-8a', 'D8A'],
        ['D-8a (SCOPE-1)', 'D8A'],
        ['D-8 (M3W1B-EX-DOMAIN arm selection)', 'D8_EX'],
        ['D-8 (M3W2A-EX-DOMAIN clause c via LIVE_PEER thien_co:08)', 'D8_EX'],
        ['EX-QUATRAIN', 'D8_EX'],
        ['DSP-59', 'D8_REG'], ['DSP-64 x', 'D8_REG'], ['DSP-11', 'D8_REG'], ['DSP-12', 'D8_REG'], ['DSP-58', 'D8_REG'], ['DSP-65', 'D8_REG'], ['B3-ADJ-v1-016', 'D8_REG'],
        ['D-8', 'D8_ATT'], ['D-8 (M3W1B-ATT-SCOPE)', 'D8_ATT'], ['M3W1B-ROW-SEAT-1', 'D8_ATT'], ['DSP-40 attachments', 'D8_ATT'],
        ['H-P2-1 predicate body_palace (exclusion arm)', 'BODY'],
        ['H-P2-1 solo_host', 'SOLO'],
        ['research RU.UNDEFINED_SET (殺)', 'SET'],
        ['H-P2-1 birth_year_branch', 'YB'],
        ['H-P2-1 birthplace_region', 'REGION'],
        ['research RU.READING_OPEN (relation of 天梁天府 to Phá Quân)', 'OPEN'],
        ['research RU.MARKER x', 'OPEN'],
        ['research blocker RB-W1A-01', 'OPEN'],
        ['research blocker RB-W1A-02', 'OPEN'],
        ['something nobody classified', 'UNCLASSIFIED'],
        ['', 'UNCLASSIFIED'],
    ];
    for (const [s, g] of table) assert.equal(classifyBlocker(s), g, s);
    assert.equal(classifyBlocker(null), 'UNCLASSIFIED');
    // coverage by active decisions
    const only = (...keys) => new Set(keys);
    assert.equal(blockerCoverage('D-1', only(), {}).covered, false);
    assert.equal(blockerCoverage('D-1', only(DK.D1), {}).covered, true);
    assert.equal(blockerCoverage('D-3', only(DK.L10), {}).covered, true);
    assert.equal(blockerCoverage('D-8a', only(DK.D8A), {}).covered, true);
    assert.equal(blockerCoverage('DSP-59', only(DK.D8_REG), {}).covered, true);
    assert.equal(blockerCoverage('DSP-59', only(DK.D8_L_AGREE), {}).covered, false);
    assert.equal(blockerCoverage('D-8 (ATT)', only(DK.D8_L_AGREE), {}).covered, true);
    assert.equal(blockerCoverage('D-8 (ATT)', only(DK.D8_REG), {}).covered, false);
    for (const g of ['SOLO', 'BODY', 'SET', 'YB', 'REGION', 'OPEN', 'MIG', 'BR_READ', 'UNCLASSIFIED']) assert.equal(groupDecision(g), null, g);
    assert.equal(blockerCoverage('research RU.READING_OPEN (x)', ACTIVE_ALL, {}).covered, false, 'OPEN is never covered');
    assert.equal(blockerCoverage('H-P2-1 solo_host', ACTIVE_ALL, {}).covered, false);
    // Thai Duong grade blockers also need DN-COMBINED (A2)
    assert.equal(blockerCoverage('D-1', only(DK.D1), { starId: 'thai_duong' }).covered, false);
    assert.equal(blockerCoverage('D-1', only(DK.D1, DK.DN_COMBINED), { starId: 'thai_duong' }).covered, true);
    assert.equal(blockerCoverage('H-P2-1 day_night_birth', only(DK.D1), {}).covered, false);
    assert.equal(blockerCoverage('H-P2-1 day_night_birth', only(DK.D1, DK.DN_COMBINED), {}).covered, true);
    // withheld named sub-questions are never covered, even with D8-L-AGREE/2 active
    for (const w of ['OQ-3', 'OQ-4', 'F1', 'F4', 'W1A-YEAR-PILLAR', 'M3W2B-STEM-BRANCH-LIST', 'OQ-5']) {
        const row = blockerCoverage(`D-8 (${w} something)`, ACTIVE_ALL, {});
        assert.equal(row.covered, false, w);
        assert.equal(row.reason, `WITHHELD_SUB_QUESTION:${w}`);
    }
    assert.equal(blockerCoverage('D-8 (OQ-30 x)', ACTIVE_ALL, {}).covered, true, 'a longer id is not the named sub-question');
    // a whole unit
    assert.equal(unitBlockerCoverage([], ACTIVE_ALL).covered, false, 'a unit with no blockers has nothing to lift');
    assert.deepEqual(unitBlockerCoverage(['D-1', 'DSP-59'], ACTIVE_ALL).uncovered, []);
    assert.deepEqual(unitBlockerCoverage(['D-1', 'H-P2-1 solo_host'], ACTIVE_ALL).uncovered, ['SOLO']);
    assert.equal(unitBlockerCoverage(['D-1', 'D-3'], only(DK.D1)).covered, false);
});

test('D-8: notComputableFlags are derived from the unit data (a mutation adds a flag without code change)', () => {
    const tt03 = m3.units.get('M3:menh:thien_tuong:03');
    const flags = (view, opts) => notComputableFlags(view, { registry: m3.registry, ...opts });
    // literal oracle (spec regressionCases): thien_tuong:03 carries the DSP-12/PAIR_CONJUNCTIVE flag unconditionally
    assert.deepEqual(flags(tt03, { decisiveIds: new Set(['DSP-59']) }).filter((f) => f.startsWith('ALTERNATIVE_NOT_COMPUTABLE:DSP-12')), ['ALTERNATIVE_NOT_COMPUTABLE:DSP-12/PAIR_CONJUNCTIVE']);
    const base = { treeIds: [], notComputable: [] };
    assert.deepEqual(notComputableFlags(base), []);
    const mutated = { ...base, notComputable: ['DSP-58/NEW_ALT (NOT_COMPUTABLE_YET)'] };
    assert.deepEqual(notComputableFlags(mutated), ['ALTERNATIVE_NOT_COMPUTABLE:DSP-58/NEW_ALT'], 'no node for the id: flag attached unconditionally');
    // an id with a node is flagged only when decisive
    const withNode = { treeIds: ['DSP-58'], notComputable: ['DSP-58/NEW_ALT (NOT_COMPUTABLE_YET)'] };
    assert.deepEqual(notComputableFlags(withNode), []);
    assert.deepEqual(notComputableFlags(withNode, { decisiveIds: new Set(['DSP-58']) }), ['ALTERNATIVE_NOT_COMPUTABLE:DSP-58/NEW_ALT']);
    // an entry that says it WAS computed raises no flag
    assert.deepEqual(notComputableFlags({ treeIds: [], notComputable: ['EX-1/PAIR_LEVEL (written as two computed alternatives here)'] }), []);
    // an id outside the active registry set raises no flag
    assert.deepEqual(notComputableFlags({ treeIds: [], notComputable: ['PVE/X (NOT_COMPUTABLE_YET)'] }), []);
    assert.deepEqual(notComputableFlags({ treeIds: [], notComputable: ['M3W2B-LOCAL/X (NOT_COMPUTABLE_YET)'] }), []);
    // against the registry: an alternative the registry does not list is a D8-L-AGREE/2 input, not a flag
    assert.deepEqual(notComputableFlags({ treeIds: [], notComputable: ['DSP-58/NOT_IN_REGISTRY (NOT_COMPUTABLE_YET)'] }, { registry: m3.registry }), []);
    // vu_khuc:04a (spec): EX-1 flags when decisive
    const vk = m3.units.get('P2M3:vu_khuc:menh:04a');
    assert.deepEqual(flags(vk, { decisiveIds: new Set(['EX-1']) }), ['ALTERNATIVE_NOT_COMPUTABLE:EX-1/ENTRY_LEVEL', 'ALTERNATIVE_NOT_COMPUTABLE:EX-1/PAIR_LEVEL']);
    assert.deepEqual(flags(vk, { decisiveIds: new Set() }), []);
});

test('D-8: jointAgreement is the full Cartesian product, capped at 64, uncomputable => UNRESOLVED', () => {
    assert.equal(PRODUCT_LIMIT, 64);
    const two = [{ id: 'A', options: ['a0', 'a1'] }, { id: 'B', options: ['b0', 'b1'] }];
    // each convention varied ONE AT A TIME agrees with the chosen result; only the joint combination (a1,b1) disagrees
    const evaluate = (c) => (c.A === 'a1' && c.B === 'b1' ? 'DOES_NOT_APPLY' : 'APPLIES_UNDER_CONVENTION');
    assert.equal(evaluate({ A: 'a1', B: 'b0' }), 'APPLIES_UNDER_CONVENTION');
    assert.equal(evaluate({ A: 'a0', B: 'b1' }), 'APPLIES_UNDER_CONVENTION');
    const joint = jointAgreement({ conventions: two, evaluate });
    assert.equal(joint.status, 'UNRESOLVED');
    assert.equal(joint.reason, 'CONVENTION_ALTERNATIVES_DISAGREE');
    assert.deepEqual(joint.combination, { A: 'a1', B: 'b1' });
    assert.equal(joint.product, 4);
    // all agree
    const agree = jointAgreement({ conventions: two, evaluate: () => 'APPLIES_UNDER_CONVENTION' });
    assert.deepEqual([agree.status, agree.result, agree.product], ['AGREE', 'APPLIES_UNDER_CONVENTION', 4]);
    // 64 passes, 65 is refused before evaluating anything
    const opts = (n) => Array.from({ length: n }, (_, i) => `o${i}`);
    let evaluated = 0;
    const count = () => { evaluated += 1; return 'X'; };
    assert.equal(jointAgreement({ conventions: [{ id: 'A', options: opts(8) }, { id: 'B', options: opts(8) }], evaluate: count }).status, 'AGREE');
    assert.equal(evaluated, 64);
    evaluated = 0;
    const over = jointAgreement({ conventions: [{ id: 'A', options: opts(5) }, { id: 'B', options: opts(13) }], evaluate: count });
    assert.deepEqual([over.status, over.reason, over.product, evaluated], ['UNRESOLVED', 'CONVENTION_PRODUCT_LIMIT', 65, 0]);
    // uncomputable
    for (const bad of ['NOT_COMPUTABLE', 'UNCOMPUTABLE', 'NOT_EVALUABLE']) {
        const r = jointAgreement({ conventions: two, evaluate: (c) => (c.A === 'a1' ? bad : 'APPLIES') });
        assert.deepEqual([r.status, r.reason], ['UNRESOLVED', 'CONVENTION_ALTERNATIVE_UNCOMPUTABLE'], bad);
    }
});

test('D-8: registry-alternative classification equals the spec D8-AM2 unitsWithUnregisteredAlternatives list (literal oracle)', () => {
    // Literal ids from the final decision spec (D8-AM2.unitsWithUnregisteredAlternatives). Each lists the alternatives a unit records
    // under an adopted registry id that conventions.json does not list: they are D8-L-AGREE/2 inputs, never registry alternatives.
    const oracle = {
        'M3:menh:cu_mon:03': ['DSP-59/LIKED_NOT_A_CONDITION'],
        'M3:menh:cu_mon:07a': ['EX-2/ANY_SINGLE'],
        'M3:menh:thien_tuong:06': ['EX-2/ANY_SINGLE'],
        'M3:menh:thien_tuong:09': ['EX-2/ANY_SINGLE', 'EX-4/WHICH_ENTRY_TU_VI'],
        'M3:menh:thien_tuong:10': ['EX-2/ANY_SINGLE'],
        'M3:menh:thien_tuong:11': ['EX-2/ANY_SINGLE'],
        'M3:menh:thien_tuong:16': ['EX-2/ANY_SINGLE'],
        'M3:menh:thien_co:06': ['DSP-64/ZONE_TAM_PHUONG'],
        'M3:menh:thien_co:07': ['DSP-64/ZONE_TAM_PHUONG'],
        'M3:menh:thien_co:08': ['DSP-64/ZONE_TAM_PHUONG'],
        'M3:menh:thien_co:09': ['DSP-64/ZONE_TAM_PHUONG'],
        'M3:menh:thien_co:12': ['DSP-64/ZONE_TAM_PHUONG'],
        'M3:menh:thien_co:13': ['DSP-64/ZONE_TAM_PHUONG'],
        'M3:menh:thien_luong:13': ['EX-4/WHICH_ENTRY_THIEN_DONG'],
        'M3:menh:liem_trinh:03b': ['DSP-12/ALL_MEMBERS'],
        'M3:menh:liem_trinh:06': ['DSP-12/ANY_MEMBER', 'DSP-12/ALL_MEMBERS'],
        'M3:menh:liem_trinh:11a': ['DSP-12/ALL_MEMBERS', 'DSP-12/PAIR_THEN_KY'],
        'M3:menh:liem_trinh:16': ['EX-2/ANY_SINGLE'],
        'M3:menh:liem_trinh:18': ['EX-2/ANY_SINGLE'],
        'M3:menh:liem_trinh:19': ['EX-2/ANY_SINGLE'],
        'M3:menh:liem_trinh:20': ['EX-2/ANY_SINGLE'],
        'M3:menh:liem_trinh:22': ['EX-2/ANY_SINGLE', 'EX-4/WHICH_ENTRY_THIEN_PHU'],
        'M3:menh:liem_trinh:23': ['EX-2/ANY_SINGLE'],
        'M3:menh:liem_trinh:24': ['EX-2/ANY_SINGLE'],
        'M3:menh:liem_trinh:27': ['EX-2/ANY_SINGLE'],
        'M3:menh:that_sat:10': ['EX-2/ANY_SINGLE'],
        'M3:menh:that_sat:11': ['EX-2/ANY_SINGLE'],
        'M3:menh:that_sat:12': ['EX-2/ANY_SINGLE'],
        'M3:menh:that_sat:13': ['EX-2/ANY_SINGLE'],
        'M3:menh:that_sat:14': ['EX-2/ANY_SINGLE'],
        'M3:menh:that_sat:15': ['EX-2/ANY_SINGLE', 'EX-4/WHICH_ENTRY_TU_VI'],
        'M3:menh:tham_lang:08a': ['EX-4/WHICH_ENTRY_TU_VI'],
        'M3:menh:tham_lang:08b': ['EX-4/WHICH_ENTRY_TU_VI'],
        'M3W2:menh:tu_vi:18a': ['EX-2/ANY_SINGLE'],
    };
    assert.equal(Object.keys(oracle).length, 34);
    const actual = {};
    for (const [id, view] of m3.units) {
        const c = classifyUnitConventions(view, m3.registry, ACTIVE_ALL);
        const unreg = [...new Set(c.inputs.filter((i) => i.kind === 'UNREGISTERED_ALTERNATIVE').map((i) => `${i.convention}/${i.name}`))].sort();
        if (unreg.length) actual[id] = unreg;
    }
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(oracle).sort());
    for (const [id, alts] of Object.entries(oracle)) assert.deepEqual(actual[id], [...alts].sort(), id);
    // listed registry alternatives and the D8-AM2 instantiations stay registry alternatives
    for (const [id, alt] of [['DSP-11', 'RULED_ZONE_COUNTS'], ['DSP-11', 'RULED_ZONE_EXCLUDES'], ['EX-4', 'NOT_EXCLUSION'], ['EX-1', 'NO_TAIL'], ['DSP-65', 'LOC_AS_LOC_TON']]) {
        assert.equal(isRegistryAlternative(m3.registry, id, alt), true, `${id}/${alt}`);
    }
    for (const [id, alt] of [['EX-2', 'ANY_SINGLE'], ['DSP-12', 'ALL_MEMBERS'], ['DSP-12', 'ANY_MEMBER'], ['DSP-64', 'ZONE_TAM_PHUONG'], ['DSP-59', 'LIKED_NOT_A_CONDITION'], ['EX-4', 'WHICH_ENTRY_TU_VI']]) {
        assert.equal(isRegistryAlternative(m3.registry, id, alt), false, `${id}/${alt}`);
    }
    assert.equal(isRegistryAlternative(m3.registry, 'NOT-A-REGISTRY-ID', 'X'), false);
});

test('D-8: PVE is not adopted; CONVENTION-NOT-ADOPTED covers routed, deferred and unregistered ids', () => {
    const lt06 = m3.units.get('M3:menh:liem_trinh:06');
    const c = classifyUnitConventions(lt06, m3.registry, ACTIVE_ALL);
    assert.ok(c.notAdopted.includes('PVE'));
    assert.ok(!c.regIds.has('PVE'));
    assert.equal(c.regIds.size, 11);
    assert.deepEqual([...c.regIds].sort(), ['B3-ADJ-v1-016', 'DSP-11', 'DSP-12', 'DSP-58', 'DSP-59', 'DSP-64', 'DSP-65', 'EX-1', 'EX-2', 'EX-4', 'RD-10']);
    const core = { conventions: [], alternativeChecks: [], extraVariantResults: [] };
    const policy = evaluateConventionPolicy({ view: lt06, core, active: ACTIVE_ALL, registry: m3.registry });
    assert.ok(policy.reasons.includes('CONVENTION_NOT_ADOPTED:PVE'));
    // without D8-REG every registry id used by a unit is not adopted
    const noReg = classifyUnitConventions(m3.units.get('M3:menh:thien_tuong:17'), m3.registry, new Set([DK.D8_L_AGREE]));
    assert.ok(noReg.notAdopted.includes('DSP-64'));
    // SCOPE-1 needs D8A-SOLO, SCH.BRIGHTNESS needs D1, SCH.TU_HOA needs L-10
    const synthetic = { unitId: 'S', usedIds: ['SCOPE-1', 'SCH.BRIGHTNESS', 'SCH.TU_HOA'], treeIds: [], alternatives: [], readingAlternatives: [], notComputable: [], conventions: [], blockers: [] };
    assert.deepEqual(classifyUnitConventions(synthetic, m3.registry, new Set([DK.D8_REG])).notAdopted, ['SCH.BRIGHTNESS', 'SCH.TU_HOA', 'SCOPE-1']);
    assert.deepEqual(classifyUnitConventions(synthetic, m3.registry, ACTIVE_ALL).notAdopted, []);
    // a convention id that is in no registry is packet-local, an input of D8-L-AGREE/2 and not adopted without it
    const local = { ...synthetic, usedIds: ['M3W9-MADE-UP'] };
    assert.deepEqual(classifyUnitConventions(local, m3.registry, ACTIVE_ALL).localIds, ['M3W9-MADE-UP']);
    const noAgree = evaluateConventionPolicy({ view: local, core, active: ACTIVE_NO_AGREE, registry: m3.registry });
    assert.ok(noAgree.reasons.includes('CONVENTION_NOT_ADOPTED:M3W9-MADE-UP'));
});

test('D-8: a mutated p1 registry hash makes every convention-dependent result UNRESOLVED (REGISTRY_HASH_MISMATCH)', () => {
    assert.equal(m3.registry.ok, true);
    const core = { conventions: [], alternativeChecks: [], extraVariantResults: [] };
    const view = m3.units.get('M3:menh:thien_tuong:17');
    assert.ok(!evaluateConventionPolicy({ view, core, active: ACTIVE_ALL, registry: m3.registry }).reasons.includes('REGISTRY_HASH_MISMATCH'));
    const bad = withRegistryHash(m3, 'f'.repeat(64));
    assert.equal(bad.registry.ok, false);
    assert.ok(evaluateConventionPolicy({ view, core, active: ACTIVE_ALL, registry: bad.registry }).reasons.includes('REGISTRY_HASH_MISMATCH'));
});

test('D-8 AM5 / agreement over unit inputs: condition-side uncomputable input forces UNRESOLVED, exclusion-side one does not block a negative', () => {
    const core = { conventions: [], alternativeChecks: [], extraVariantResults: [] };
    const mk = (side) => ({ unitId: 'S', usedIds: ['M3W9-LOCAL'], treeIds: ['M3W9-LOCAL'], conventions: [{ id: 'M3W9-LOCAL', side, path: '$' }], blockers: [], readingAlternatives: [],
        alternatives: [{ convention: 'M3W9-LOCAL', alternative: 'ALT', side, path: '$', dropsRelations: false, tree: null }], notComputable: ['M3W9-LOCAL/ALT (NOT_COMPUTABLE_YET)'] });
    const pos = evaluateConventionPolicy({ view: mk('condition'), core, active: ACTIVE_ALL, registry: m3.registry });
    assert.ok(pos.reasons.includes('CONVENTION_ALTERNATIVE_UNCOMPUTABLE'), 'a packet-local convention with a NOT_COMPUTABLE_YET alternative gets no waiver');
});

test('D-8 (MEDIUM-1): the joint-composition refusal applies to negatives too (two inputs on different nodes, each one-at-a-time agrees)', () => {
    // condition and(A,B): chosen result NO_MATCH on both; alternative X rewrites A, alternative Y rewrites B; each one-at-a-time still agrees
    // with the chosen result, the joint (X,Y) is not computed by the engine (whole-tree rewrites) => UNRESOLVED either way.
    const input = (conv, path, idx) => ({ convention: conv, alternative: conv, side: 'condition', path, source: 'ALTERNATIVE', idx, kind: 'PACKET_LOCAL', name: conv });
    const inputs = [input('LOCAL-X', '$.items[0]', 0), input('LOCAL-Y', '$.items[1]', 1)];
    const check = (c, path, result) => ({ convention: c, alternative: c, side: 'condition', path, status: 'ADMISSIBLE', results: [result] });
    for (const [negative, result] of [[true, 'DOES_NOT_APPLY'], [false, 'APPLIES']]) {
        const core = { alternativeChecks: [check('LOCAL-X', '$.items[0]', result), check('LOCAL-Y', '$.items[1]', result)] };
        const r = agreementOverInputs({ inputs, core, negative });
        assert.equal(r.reason, 'CONVENTION_JOINT_NOT_COMPUTABLE', `negative=${negative}`);
        // the same two inputs on ONE node are mutually exclusive options of that node: no joint is needed
        const same = [input('LOCAL-X', '$.items[0]', 0), input('LOCAL-Y', '$.items[0]', 1)];
        const coreSame = { alternativeChecks: [check('LOCAL-X', '$.items[0]', result), check('LOCAL-Y', '$.items[0]', result)] };
        assert.equal(agreementOverInputs({ inputs: same, core: coreSame, negative }).reason, null);
    }
    // an exclusion-side uncomputable alternative still does not block a negative with ONE computed node (D8-AM5 row 2)
    const one = { alternativeChecks: [check('LOCAL-X', '$.items[0]', 'DOES_NOT_APPLY'), { convention: 'LOCAL-Y', alternative: 'LOCAL-Y', side: 'exclusion', path: '$', status: 'UNCOMPUTABLE', results: [] }] };
    assert.equal(agreementOverInputs({ inputs: [input('LOCAL-X', '$.items[0]', 0), { ...input('LOCAL-Y', '$', 1), side: 'exclusion' }], core: one, negative: true }).reason, null);
    // an EXCLUDED claim: disagreeing / uncomputable / joint inputs each give a specific reason
    const ex = (results) => ({ alternativeChecks: [check('LOCAL-X', '$.items[0]', results[0]), check('LOCAL-Y', '$.items[1]', results[1])] });
    assert.equal(agreementOverInputs({ inputs, core: ex(['EXCLUDED', 'DOES_NOT_APPLY']), negative: false, expected: 'EXCLUDED' }).reason, 'CONVENTION_ALTERNATIVES_DISAGREE');
    assert.equal(agreementOverInputs({ inputs, core: ex(['EXCLUDED', 'EXCLUDED']), negative: false, expected: 'EXCLUDED' }).reason, 'CONVENTION_JOINT_NOT_COMPUTABLE');
    assert.equal(agreementOverInputs({ inputs: inputs.slice(0, 1), core: ex(['EXCLUDED', 'EXCLUDED']), negative: false, expected: 'EXCLUDED' }).reason, null);
    const unc = { alternativeChecks: [{ ...check('LOCAL-X', '$.items[0]', 'EXCLUDED'), status: 'UNCOMPUTABLE', results: [] }] };
    assert.equal(agreementOverInputs({ inputs: inputs.slice(0, 1), core: unc, negative: false, expected: 'EXCLUDED' }).reason, 'CONVENTION_ALTERNATIVE_UNCOMPUTABLE');
});

test('D-8 (cross-review MEDIUM): one computed input on node A + an uncomputable condition-side input on node B refuses a negative', () => {
    // Counterexample (synthetic): condition OR(AND(A,B), AND(NOT A, D)); chosen A=N, D=N => NO_MATCH. A's alternative (A=M) with B=N
    // agrees (NO_MATCH); B forced UNRESOLVED under the CHOSEN tree still gives NO_MATCH; but A's alternative with B=U gives UNRESOLVED.
    // One-at-a-time evidence cannot prove the product, so the negative must not be kept.
    const ev = (A, B, D) => { const and = (x, y) => x === 'N' || y === 'N' ? 'N' : x === 'U' || y === 'U' ? 'U' : 'M';
        const or = (x, y) => x === 'M' || y === 'M' ? 'M' : x === 'U' || y === 'U' ? 'U' : 'N'; const not = (x) => x === 'M' ? 'N' : x === 'N' ? 'M' : 'U';
        return or(and(A, B), and(not(A), D)); };
    // literal truth-table oracle for the counterexample itself
    assert.equal(ev('N', 'N', 'N'), 'N'); assert.equal(ev('M', 'N', 'N'), 'N'); assert.equal(ev('N', 'U', 'N'), 'N'); assert.equal(ev('M', 'U', 'N'), 'U');
    const inputs = [
        { convention: 'LOCAL-A', alternative: 'A_ALT', side: 'condition', path: '$.items[0].items[0]', source: 'ALTERNATIVE', idx: 0, kind: 'PACKET_LOCAL', name: 'A_ALT' },
        { convention: 'LOCAL-B', alternative: 'B_ALT', side: 'condition', path: '$.items[0].items[1]', source: 'ALTERNATIVE', idx: 1, kind: 'PACKET_LOCAL', name: 'B_ALT' },
    ];
    const core = { alternativeChecks: [
        { convention: 'LOCAL-A', alternative: 'A_ALT', side: 'condition', path: '$.items[0].items[0]', status: 'ADMISSIBLE', results: ['DOES_NOT_APPLY'] },
        { convention: 'LOCAL-B', alternative: 'B_ALT', side: 'condition', path: '$.items[0].items[1]', status: 'UNCOMPUTABLE', results: [] },
    ] };
    const r = agreementOverInputs({ inputs, core, negative: true });
    assert.equal(r.reason, 'CONVENTION_JOINT_NOT_COMPUTABLE');
    assert.equal(r.softNodes, undefined, 'no soft-node pass-through');
    // the uncomputable input on the SAME node as the single computed input is still covered by forced-UNRESOLVED re-evaluation
    const sameNode = inputs.map((i) => ({ ...i, path: '$.items[0].items[0]' }));
    const coreSame = { alternativeChecks: core.alternativeChecks.map((c) => ({ ...c, path: '$.items[0].items[0]' })) };
    const s = agreementOverInputs({ inputs: sameNode, core: coreSame, negative: true });
    assert.equal(s.reason, null); assert.equal(s.softNodes.length, 1);
});

test('D-8 (HIGH-1): exclusionConventionPolicy treats EXCLUDED like a determinate claim', () => {
    const mk = (over = {}) => ({ unitId: 'S', usedIds: ['M3W9-LOCAL'], treeIds: ['M3W9-LOCAL'], conventions: [{ id: 'M3W9-LOCAL', side: 'exclusion', path: '$.items[0]' }], blockers: [], readingAlternatives: [],
        alternatives: [{ convention: 'M3W9-LOCAL', alternative: 'ALT', side: 'exclusion', path: '$.items[0]', dropsRelations: false, tree: null }], notComputable: [], ...over });
    const core = (result) => ({ conventions: [], alternativeChecks: [{ convention: 'M3W9-LOCAL', alternative: 'ALT', side: 'exclusion', path: '$.items[0]', status: 'ADMISSIBLE', results: [result] }], extraVariantResults: [] });
    const run = (view, c, active = ACTIVE_ALL) => exclusionConventionPolicy({ view, core: c, active, registry: m3.registry });
    assert.deepEqual(run(mk(), core('EXCLUDED')).reasons, []);
    assert.deepEqual(run(mk(), core('UNRESOLVED')).reasons, ['CONVENTION_ALTERNATIVES_DISAGREE']);
    assert.deepEqual(run(mk(), core('DOES_NOT_APPLY')).reasons, ['CONVENTION_ALTERNATIVES_DISAGREE']);
    // not computed by the engine, on the exclusion side or as a relation drop: still blocks an EXCLUDED
    assert.deepEqual(run(mk(), { alternativeChecks: [], extraVariantResults: [] }).reasons, ['CONVENTION_ALTERNATIVE_UNCOMPUTABLE']);
    assert.deepEqual(run(mk({ alternatives: [{ ...mk().alternatives[0], side: 'relation', dropsRelations: true }] }), { alternativeChecks: [], extraVariantResults: [] }).reasons, ['CONVENTION_ALTERNATIVE_UNCOMPUTABLE']);
    // D8-L-AGREE/2 not adopted: nothing proves the agreement
    assert.ok(run(mk(), core('EXCLUDED'), new Set([DK.D8_REG])).reasons.includes('CONVENTION_NOT_ADOPTED:M3W9-LOCAL/ALT'));
    // exclusion-side nodes tagged with a not-adopted id are handed to the caller's dependency test; condition-side ones are not
    const pve = (side) => mk({ usedIds: ['PVE'], treeIds: ['PVE'], conventions: [{ id: 'PVE', side, path: '$.items[1]' }], alternatives: [] });
    assert.deepEqual(run(pve('exclusion'), { alternativeChecks: [] }).forceNodes, [{ side: 'exclusion', path: '$.items[1]', id: 'PVE' }]);
    assert.deepEqual(run(pve('condition'), { alternativeChecks: [] }).forceNodes, []);
});

test('D-8 (LOW-3): nodeAt resolves trace paths and refuses paths that are not in the tree (the caller then fails closed with FORCE_PATH_MISSING)', () => {
    const tree = { op: 'and', items: [{ op: 'x' }, { op: 'not', item: { op: 'or', items: [{ op: 'y' }] } }] };
    assert.equal(nodeAt(tree, '$'), tree);
    assert.equal(nodeAt(tree, '$.items[0]').op, 'x');
    assert.equal(nodeAt(tree, '$.items[1].item.items[0]').op, 'y');
    for (const bad of ['$.items[2]', '$.item', '$.items[1].items[0]', '$.items[0].item', 'items[0]', '$.items[x]', '$.items[1].item.items[1]', '', null, undefined, 5]) assert.equal(nodeAt(tree, bad), undefined, String(bad));
    assert.equal(nodeAt(null, '$'), undefined);
    // every convention node the M3 units record resolves in its own raw tree (so a force never silently misses on current data)
    for (const v of m3.units.values()) for (const c of v.conventions) if (c.side === 'condition' || c.side === 'exclusion') assert.ok(nodeAt(v[c.side], c.path), `${v.unitId} ${c.id} ${c.side} ${c.path}`);
});

test('D-8 (LOW-4): pinned data facts the convention heuristics rely on', () => {
    // (1) only thai_duong:19b DSP-65/INTERSECTION is a notComputable entry that claims to be computed
    const computed = [];
    for (const v of m3.units.values()) for (const e of v.notComputable) if (!parseNotComputable(e).notComputable) computed.push(`${v.unitId}|${parseNotComputable(e).id}/${parseNotComputable(e).alt}`);
    assert.deepEqual(computed, ['M3:menh:thai_duong:19b|DSP-65/INTERSECTION']);
    // (2) every RU.* convention node is an `unresolved` op
    let ru = 0;
    for (const v of m3.units.values()) for (const c of v.conventions) if (c.id.startsWith('RU.')) { ru += 1; assert.equal(nodeAt(v[c.side], c.path)?.op, 'unresolved', `${v.unitId} ${c.id} ${c.side} ${c.path}`); }
    assert.ok(ru > 100);
    // (3) a packet-local id without a recorded alternative exists only as a NOT_COMPUTABLE disclosure of the unit (already an uncomputable input)
    const ids = new Set();
    for (const v of m3.units.values()) {
        const cls = classifyUnitConventions(v, m3.registry, ACTIVE_ALL);
        for (const id of cls.localIds) {
            const recorded = v.alternatives.some((a) => a.convention === id) || v.readingAlternatives.some((a) => a.convention === id);
            if (recorded) continue;
            ids.add(id);
            assert.ok(v.notComputable.some((e) => { const p = parseNotComputable(e); return p.id === id && p.notComputable; }), `${v.unitId} ${id}: unrecorded local id without a NOT_COMPUTABLE entry`);
            assert.ok(cls.uncomputable.some((u) => u.id === id), `${v.unitId} ${id}`);
        }
    }
    assert.deepEqual([...ids].sort(), ['M3W1B-EX-DOMAIN', 'M3W2A-EX-DOMAIN', 'M3W2B-EX-DOMAIN', 'M3W2D-EX-QUATRAIN', 'M3W2D-SHEN-HOST']);
    // ... and if the fact were false the agreement fails closed: a local id with no recorded alternative and no disclosure is uncomputable
    const view = { unitId: 'S', usedIds: ['M3W9-LOCAL'], treeIds: ['M3W9-LOCAL'], conventions: [{ id: 'M3W9-LOCAL', side: 'condition', path: '$' }], blockers: [], readingAlternatives: [], alternatives: [], notComputable: [] };
    const cls = classifyUnitConventions(view, m3.registry, ACTIVE_ALL);
    assert.deepEqual(cls.uncomputable.map((u) => u.id), ['M3W9-LOCAL']);
    assert.ok(evaluateConventionPolicy({ view, core: { conventions: [], alternativeChecks: [], extraVariantResults: [] }, active: ACTIVE_ALL, registry: m3.registry }).reasons.includes('CONVENTION_ALTERNATIVE_UNCOMPUTABLE'));
});

test('applicability overlay primitives are not exported; the one-shot channel can be registered only once', () => {
    for (const name of ['__evaluateV3ApplicabilityWithOverlay', '__evaluateV3BatchWithIntrinsic', '__evaluateV3LeafForDomainContracts']) assert.equal(name in applicability, false, name);
    assert.equal(typeof applicability.__registerDomainContractChannel, 'function');
    // domainContractBatch.js registered at import: any further registration throws and receives nothing
    let received = false;
    assert.throws(() => applicability.__registerDomainContractChannel(() => { received = true; }), /DOMAIN_CONTRACT_CHANNEL_ALREADY_REGISTERED/);
    assert.equal(received, false);
    assert.throws(() => applicability.__registerDomainContractChannel(null), /ALREADY_REGISTERED|RECEIVER_REQUIRED/);
});

// ------------------------------------------------------------------------------------------------------------------
// D-1 / D-6
// ------------------------------------------------------------------------------------------------------------------
const APPROVED = simulatedApprovedProfiles(true);
const APPROVED_NO_FOLD = simulatedApprovedProfiles(false);
const leaf = (star, grades, target = 'menh') => ({ op: 'brightness', target, star, grades });
const envFor = (star, branch, { hour = 7, displayed = {} } = {}) => ({ normalized: { palaces: [{ functionId: 'menh', branchId: branch, stars: [{ starId: star, ...displayed }] }] }, chartRef: { hourBranch: hour }, inputMissing: false });
const run = (star, grades, branch, { hook, hour, displayed } = {}) => {
    const h = hook ?? createD1Hook({ profiles: APPROVED, dnCombined: true });
    const r = h(leaf(star, grades), 'condition', '$', envFor(star, branch, { hour, displayed }));
    return { status: r.status, state: r.detail.state, reasons: r.detail.reasons ?? [], detail: r.detail };
};

test('D-1: BR-CONTEST/1 leaf agreement over the candidate grades (literal spec cells)', () => {
    // letters: M = 入廟/廟, V = 旺, Đ = 得地, B = 平和, H = 陷
    const cases = [
        ['thai_am', ['H'], 10, 'NO_MATCH', 'NO_MATCH', []],            // synthetic Thái Âm 陷 at 酉: 入廟 and 得地 agree
        ['thien_luong', ['H'], 9, 'UNRESOLVED', 'CONTESTED', ['CROSS_LINE_GRADE_CONTEST']], // Thiên Lương 陷 at 申: 陷地 (338) vs 入廟 (341)
        ['thai_am', ['M'], 10, 'UNRESOLVED', 'CONTESTED', ['CROSS_LINE_GRADE_CONTEST']],    // Thái Âm 入廟 at 酉: 入廟 (258) vs 得地 (260)
        ['tham_lang', ['M'], 5, 'UNRESOLVED', 'CONTESTED', ['CROSS_LINE_GRADE_CONTEST']],  // Tham Lang 入廟 at 辰 (tham_lang:04a solo)
        ['thien_luong', ['M'], 12, 'UNRESOLVED', 'UNRESOLVED', ['UNKNOWN_CELL']],       // Thiên Lương Hợi: NOT_LISTED
    ];
    for (const [star, grades, branch, status, state, reasons] of cases) {
        const r = run(star, grades, branch);
        assert.equal(r.status, status, `${star} ${grades} @${branch}`);
        assert.equal(r.state, state, `${star} ${grades} @${branch}`);
        for (const reason of reasons) assert.ok(r.reasons.includes(reason), `${star}@${branch} ${r.reasons}`);
    }
    // Thiên Lương 得地 at 申: both candidate grades give NO_MATCH => NO_MATCH
    assert.equal(run('thien_luong', ['Đ'], 9).status, 'NO_MATCH');
    // CONTESTED is never MATCH or NO_MATCH
    for (const [star, grades, branch] of [['thien_luong', ['H'], 9], ['thai_am', ['M'], 10], ['thai_am', ['M'], 11], ['thai_am', ['M'], 12], ['tham_lang', ['M'], 5]]) {
        const r = run(star, grades, branch);
        assert.equal(r.status, 'UNRESOLVED');
        assert.equal(r.state, 'CONTESTED');
        assert.ok(r.detail.contest && r.detail.contest.agreed === false);
        assert.ok(/^hai câu trong cùng nguồn \(J2:[^,]+, J2:[^)]+\) có thể ghi khác nhau$/.test(r.detail.attribution.evaluatedGrade.label), r.detail.attribution.evaluatedGrade.label);
    }
});

test('D-1: spec deviation (documented, conservative): Thiên Lương 旺 at 申 is UNRESOLVED NO_REFERENT where the spec table says NO_MATCH', () => {
    // Spec regressionCase: "synthetic Thiên Lương leaf 旺, Mệnh 申 => NO_MATCH (陷地 and 入廟 agree)".
    // The implementation applies R13 first: the word 旺 has no seat in Thiên Lương's own J2 table, so the leaf has no referent.
    const r = run('thien_luong', ['V'], 9);
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.reasons.includes('NO_REFERENT'));
    assert.notEqual(r.status, 'MATCH');
});

test('D-1: profile binding, approval, fold, overlay and hash guards', () => {
    // unapproved real profile (hook with profiles=null)
    const real = run('thai_am', ['H'], 3, { hook: createD1Hook({ profiles: null, dnCombined: true }) });
    assert.equal(real.status, 'UNRESOLVED');
    assert.ok(real.reasons.includes('PROFILE_NOT_APPROVED'));
    // approved but not covering INF-W2-FOLD-01: a folded cell (tu_vi at 寅 is 旺地 -> 旺) is FOLD_NOT_APPROVED
    const noFold = run('tu_vi', ['V'], 3, { hook: createD1Hook({ profiles: APPROVED_NO_FOLD, dnCombined: true }) });
    assert.equal(noFold.status, 'UNRESOLVED');
    assert.ok(noFold.reasons.includes('FOLD_NOT_APPROVED'), noFold.reasons.join());
    // fold coverage simulated (tier profileApproval:true) => determinate
    assert.equal(run('tu_vi', ['V'], 3).status, 'MATCH');
    assert.equal(run('tu_vi', ['M'], 3).status, 'NO_MATCH');
    // 閑 overlay on thien_co at 巳 (和平, overlay 閑)
    const overlay = run('thien_co', ['B'], 6);
    assert.equal(overlay.status, 'UNRESOLVED');
    assert.ok(overlay.reasons.includes('OVERLAY_PENDING_QBR01A'), overlay.reasons.join());
    // profile hash mismatch: stored hash tampered, then cell tampered with the stored hash left intact
    const tamperedHash = { ...APPROVED, 'w2-iztro-juan2': { ...structuredClone(APPROVED['w2-iztro-juan2']), contentSha256: '0'.repeat(64) } };
    const h1 = run('thai_am', ['H'], 3, { hook: createD1Hook({ profiles: tamperedHash, dnCombined: true }) });
    assert.equal(h1.status, 'UNRESOLVED');
    assert.ok(h1.reasons.includes('PROFILE_HASH_MISMATCH'));
    const tamperedCell = structuredClone(APPROVED['w2-iztro-juan2']);
    tamperedCell.cells.tu_vi['3'].grade = '陷';
    const h2 = run('tu_vi', ['V'], 3, { hook: createD1Hook({ profiles: { ...APPROVED, 'w2-iztro-juan2': tamperedCell }, dnCombined: true }) });
    assert.equal(h2.status, 'UNRESOLVED');
    assert.ok(h2.reasons.includes('PROFILE_HASH_MISMATCH'));
    // a non-J2 (T1 / Tân Biên) clause: no crosswalk
    const notBound = createProfileNotBoundHook();
    const nb = notBound(leaf('thai_am', ['H']), 'condition', '$', envFor('thai_am', 3));
    assert.equal(nb.status, 'UNRESOLVED');
    assert.deepEqual(nb.detail.reasons, ['PROFILE_NOT_BOUND']);
    assert.equal(notBound({ op: 'star_present', target: 'menh', starId: 'thai_am' }, 'condition', '$', {}), undefined);
    // the hook answers brightness leaves only
    assert.equal(createD1Hook({ profiles: APPROVED })({ op: 'star_present', target: 'menh', starId: 'thai_am' }, 'condition', '$', envFor('thai_am', 3)), undefined);
    // star not at the target / missing palace is UNRESOLVED, never NO_MATCH
    const off = createD1Hook({ profiles: APPROVED })(leaf('thai_am', ['H']), 'condition', '$', { normalized: { palaces: [{ functionId: 'menh', branchId: 3, stars: [] }] }, chartRef: { hourBranch: 7 } });
    assert.equal(off.status, 'UNRESOLVED');
    assert.deepEqual(off.detail.reasons, ['STAR_NOT_AT_TARGET']);
});

test('D-1: DN-AGREE/1 hour branch rule and the COMBINED rule', () => {
    assert.deepEqual(dnAgree({ hourBranch: 1 }), { birth: 'NIGHT', reason: null });
    assert.deepEqual(dnAgree({ hourBranch: 7 }), { birth: 'DAY', reason: null });
    for (const h of [4, 10, 5, 2, 3, 6, 8, 9, 11, 12]) assert.deepEqual(dnAgree({ hourBranch: h }), { birth: null, reason: 'DN_BOUNDARY_OPEN' }, String(h));
    for (const h of [null, undefined, 0, 13, 'x', 1.5, NaN]) assert.deepEqual(dnAgree({ hourBranch: h }), { birth: null, reason: 'HOUR_UNKNOWN' }, String(h));
    assert.deepEqual(dnAgree({ hourBranch: 7, inputMissing: true }), { birth: null, reason: 'HOUR_UNKNOWN' });
    // pure COMBINED (MDC-D1-D6 section 1.1): B = {廟, 旺} by day, {陷} by night
    const under = (leafWords) => (g) => (leafWords.includes(g) ? 'MATCH' : 'NO_MATCH');
    assert.deepEqual(combinedThaiDuongLeaf({ seatGrade: '陷', birth: 'NIGHT', evaluateUnder: under(['陷']) }), { result: 'MATCH', reason: null });
    assert.deepEqual(combinedThaiDuongLeaf({ seatGrade: '廟', birth: 'DAY', evaluateUnder: under(['陷']) }), { result: 'NO_MATCH', reason: null });
    assert.deepEqual(combinedThaiDuongLeaf({ seatGrade: '旺', birth: 'DAY', evaluateUnder: under(['廟']) }), { result: 'UNRESOLVED', reason: 'DN_GRADE_DISAGREE' }, '入廟 leaf at 旺 by day: 廟 and 旺 disagree');
    assert.deepEqual(combinedThaiDuongLeaf({ seatGrade: '得地', birth: 'DAY', evaluateUnder: under(['得地']) }), { result: 'UNRESOLVED', reason: 'DN_GRADE_DISAGREE' }, 'seat grade outside B');
    assert.deepEqual(combinedThaiDuongLeaf({ seatGrade: '陷', birth: null, evaluateUnder: () => 'MATCH' }), { result: 'UNRESOLVED', reason: 'DN_BIRTH_UNKNOWN' });
});

test('D-1: Thái Dương leaves follow DN-AGREE/1 + COMBINED (spec cases) and are DN_GRADE_OPEN without DN-COMBINED', () => {
    const td = (grades, branch, hour, o = {}) => run('thai_duong', grades, branch, { hour, ...o });
    // synthetic Thái Dương 陷: hour 子 / Mệnh Tý => MATCH; hour 午 / Mệnh Ngọ => NO_MATCH
    assert.equal(td(['H'], 1, 1).status, 'MATCH');
    assert.equal(td(['H'], 7, 7).status, 'NO_MATCH');
    assert.equal(td(['H'], 4, 7).status, 'NO_MATCH', 'hour 午, Mệnh Mão (廟): 陷 leaf agrees NO_MATCH under 廟 and 旺');
    // hour 卯 / 酉 / 辰 => DN_BOUNDARY_OPEN
    for (const hour of [4, 10, 5]) { const r = td(['H'], 7, hour); assert.equal(r.status, 'UNRESOLVED'); assert.ok(r.reasons.includes('DN_BOUNDARY_OPEN'), `hour ${hour}`); }
    // unknown hour
    assert.ok(td(['H'], 7, null).reasons.includes('HOUR_UNKNOWN'));
    assert.ok(createD1Hook({ profiles: APPROVED, dnCombined: true })(leaf('thai_duong', ['H']), 'condition', '$', { ...envFor('thai_duong', 7), chartRef: {} }).detail.reasons.includes('HOUR_UNKNOWN'));
    assert.ok(createD1Hook({ profiles: APPROVED, dnCombined: true })(leaf('thai_duong', ['H']), 'condition', '$', { ...envFor('thai_duong', 7, { hour: 7 }), inputMissing: true }).detail.reasons.includes('HOUR_UNKNOWN'));
    // Mệnh Mùi / Thân / Dậu by day: the seat grade is not in B => DN_GRADE_DISAGREE
    for (const branch of [8, 9, 10]) { const r = td(['H'], branch, 7); assert.equal(r.status, 'UNRESOLVED'); assert.ok(r.reasons.includes('DN_GRADE_DISAGREE'), `branch ${branch}`); }
    // thai_duong:02a (spec): hour 午, Mệnh Ngọ (旺): the 入廟 leaf disagrees between 廟 and 旺
    const t02a = td(['M'], 7, 7);
    assert.equal(t02a.status, 'UNRESOLVED');
    assert.ok(t02a.reasons.includes('DN_GRADE_DISAGREE'));
    // without DN-COMBINED the grade is DN_GRADE_OPEN whatever the hour
    const open = td(['H'], 1, 1, { hook: createD1Hook({ profiles: APPROVED, dnCombined: false }) });
    assert.equal(open.status, 'UNRESOLVED');
    assert.deepEqual(open.reasons, ['DN_GRADE_OPEN']);
    // and with the real unapproved profile and DN-COMBINED: still never determinate
    const unapproved = td(['H'], 1, 1, { hook: createD1Hook({ profiles: null, dnCombined: true }) });
    assert.equal(unapproved.status, 'UNRESOLVED');
    // attribution carries the DN rule
    assert.equal(td(['H'], 1, 1).detail.attribution.evaluatedGrade.dn.birth, 'NIGHT');
});

test('D-1: attribution never uses the displayed grade (BR-ATTRIBUTION/1)', () => {
    // tu_vi at 寅 is J2 旺地 (folded 旺). The chart's DISPLAYED grade is deliberately different.
    const shown = (brightness, brightnessLabel) => run('tu_vi', ['V'], 3, { displayed: { brightness, brightnessLabel } });
    const a = shown('H', 'Hãm'), b = shown('V', 'Vượng'), c = shown(undefined, undefined);
    for (const r of [a, b, c]) assert.equal(r.status, 'MATCH', 'evaluated on J2, whatever is displayed');
    const ev = (r) => r.detail.attribution.evaluatedGrade;
    assert.deepEqual(ev(a), ev(b));
    assert.deepEqual(ev(a), ev(c));
    assert.equal(ev(a).source, 'J2');
    assert.equal(ev(a).profileId, 'w2-iztro-juan2');
    assert.equal(ev(a).contentSha256, 'f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555');
    assert.equal(ev(a).printedLabel, '旺地');
    assert.equal(ev(a).grade, '旺');
    assert.equal(ev(a).foldedGrade, '旺');
    assert.equal(a.detail.attribution.displayedGrade.grade, 'H');
    assert.equal(a.detail.attribution.displayedGrade.label, 'Hãm');
    assert.equal(b.detail.attribution.displayedGrade.grade, 'V');
    assert.equal(a.detail.attribution.displayedGrade.note, 'theo Tân Biên');
    assert.match(a.detail.attribution.displayedGrade.source, /display only; not used for evaluation/);
    assert.equal(c.detail.attribution.displayedGrade.grade, null);
    // a displayed grade that differs from J2 cannot flip the leaf: display 'M' while J2 says 旺 => leaf 入廟 is still NO_MATCH
    const flip = run('tu_vi', ['M'], 3, { displayed: { brightness: 'M' } });
    assert.equal(flip.status, 'NO_MATCH');
});

test('D-1: seat-label units are supported only by the bound W2 cell(s); Thái Dương needs DN-COMBINED', () => {
    const view = m3.units.get('M3:menh:cu_mon:16');
    assert.equal(view.seatLabel, '和平');
    const out = evaluateSeatLabel({ view, normalized: { palaces: [] }, profiles: APPROVED });
    assert.equal(typeof out.supported, 'boolean');
    // a Thái Dương seat label without DN-COMBINED never decides
    const td = [...m3.units.values()].find((v) => v.starId === 'thai_duong' && v.seatLabel);
    assert.ok(td, 'a Thai Duong seat-label unit exists');
    const tdOut = evaluateSeatLabel({ view: td, normalized: { palaces: [] }, profiles: APPROVED, dnCombined: false });
    assert.equal(tdOut.supported, false);
    assert.deepEqual(tdOut.reasons, ['DN_GRADE_OPEN']);
    // unapproved real profile: seat labels bound to it are not supported either
    const unapproved = evaluateSeatLabel({ view, normalized: { palaces: [] }, profiles: null });
    assert.equal(unapproved.supported, false);
});

// ------------------------------------------------------------------------------------------------------------------
// D-3
// ------------------------------------------------------------------------------------------------------------------
test('D-3: carriers per profile equal the literal disputed cells of the spec (typed here, never computed by the code under test)', () => {
    // stem index: Giáp 0 ... Canh 6, Tân 7, Nhâm 8, Quý 9. D3_PROFILE_ORDER = [ming, qing, t1, iztro, RUNTIME_ENGINE]
    assert.deepEqual([...D3_PROFILE_ORDER], ['quanshu-ming-w1-ai', 'quanshu-qing-ws2', 't1-tan-bien-8-23', 'iztro-nanpai-2f00e2ab', 'RUNTIME_ENGINE']);
    const by = (m, q, t, i, r) => ({ 'quanshu-ming-w1-ai': m, 'quanshu-qing-ws2': q, 't1-tan-bien-8-23': t, 'iztro-nanpai-2f00e2ab': i, RUNTIME_ENGINE: r });
    const expected = [
        [6, 'hoa_khoa', by('thien_dong', 'thai_am', 'thai_am', 'thai_am', 'thai_am')],       // Canh hoa_khoa: Ming thien_dong vs others thai_am
        [6, 'hoa_ky', by('thien_tuong', 'thien_dong', 'thien_dong', 'thien_dong', 'thien_dong')], // Canh hoa_ky: Ming thien_tuong vs thien_dong
        [7, 'hoa_quyen', by('thai_duong', 'thai_duong', 'thien_luong', 'thai_duong', 'thai_duong')], // Tân hoa_quyen: T1 thien_luong vs thai_duong
        [8, 'hoa_khoa', by('thien_phu', 'thien_phu', 'ta_phu', 'ta_phu', 'ta_phu')],           // Nhâm hoa_khoa: Ming/Qing thien_phu vs ta_phu
    ];
    for (const [stem, slot, literal] of expected) {
        const cell = profileCells(stem, [slot])[0];
        assert.deepEqual(cell.byProfile, literal, `${stem} ${slot}`);
        assert.equal(cell.disputed, true);
        const guard = unassignedCellGuard({ stemIndex: stem, slot });
        assert.equal(guard.assigned, true);
        assert.deepEqual(guard.byProfile, literal);
    }
    // an agreeing cell (Giáp hoa_loc is Liêm Trinh in every profile): not disputed
    const giap = profileCells(0, ['hoa_loc'])[0];
    assert.equal(giap.disputed, false);
    assert.deepEqual(Object.values(giap.byProfile), Array(5).fill('liem_trinh'));
    // exactly 4 of the 40 cells are disputed
    let disputed = 0;
    for (let s = 0; s < 10; s++) for (const cell of profileCells(s, ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'])) if (cell.disputed) disputed += 1;
    assert.equal(disputed, 4);
    assert.deepEqual(profileCells(10, ['hoa_loc']), [], 'an invalid stem yields no cells');
});

test('D-3: the per-profile hook returns the profile\'s own carrier (carrier leaves and marker operands)', () => {
    const stub = (calls) => ({ natal: { canIndex: 6 }, evalLeaf: (n) => { calls.push(n); return { status: 'MATCH' }; } });
    // carrier leaf: Canh hoa_khoa is Thiên Đồng only under the Ming profile
    const carrierLeaf = { op: 'tu_hoa', target: 'menh', star: 'thai_am', hoa: 'hoa_khoa' };
    const ming = createD3Hook('quanshu-ming-w1-ai')(carrierLeaf, 'condition', '$', stub([]));
    assert.equal(ming.status, 'NO_MATCH');
    assert.equal(ming.detail.carrier, 'thien_dong');
    for (const p of ['quanshu-qing-ws2', 't1-tan-bien-8-23', 'iztro-nanpai-2f00e2ab', 'RUNTIME_ENGINE']) {
        const calls = [];
        const r = createD3Hook(p)(carrierLeaf, 'condition', '$', stub(calls));
        assert.equal(r.status, 'MATCH', p);
        assert.equal(r.detail.carrier, 'thai_am');
        assert.deepEqual(calls, [{ op: 'star_present', target: 'menh', starId: 'thai_am' }]);
    }
    // marker operand: hoa_khoa inside star_present is replaced by the profile's carrier
    const marker = { op: 'star_present', target: 'menh', starId: 'hoa_khoa' };
    const calls = [];
    createD3Hook('quanshu-ming-w1-ai')(marker, 'condition', '$', stub(calls));
    createD3Hook('RUNTIME_ENGINE')(marker, 'condition', '$', stub(calls));
    assert.deepEqual(calls.map((c) => c.starId), ['thien_dong', 'thai_am']);
    // non-Hóa leaves, composites and brightness leaves are not handled by the D3 hook
    assert.equal(createD3Hook('RUNTIME_ENGINE')({ op: 'star_present', target: 'menh', starId: 'thai_am' }, 'condition', '$', stub([])), undefined);
    assert.equal(createD3Hook('RUNTIME_ENGINE')({ op: 'and', items: [marker] }, 'condition', '$', stub([])), undefined);
    // unknown stem => UNRESOLVED BIRTH_STEM_UNKNOWN, never NO_MATCH
    const unknown = createD3Hook('RUNTIME_ENGINE')(carrierLeaf, 'condition', '$', { natal: { canIndex: null }, evalLeaf: () => ({ status: 'MATCH' }) });
    assert.equal(unknown.status, 'UNRESOLVED');
    assert.deepEqual(unknown.detail.reasons, ['BIRTH_STEM_UNKNOWN']);
    // decadal layer is out of scope
    const decadal = createD3Hook('RUNTIME_ENGINE', { layer: 'DECADAL' })(carrierLeaf, 'condition', '$', stub([]));
    assert.equal(decadal.status, 'UNRESOLVED');
    assert.deepEqual(decadal.detail.reasons, ['TU_HOA_DECADAL_OUT_OF_SCOPE']);
});

test('D-3: unassigned-cell guard (synthetic 太陽在戌化科: a slot no profile assigns is UNRESOLVED, not NO_MATCH)', () => {
    for (const bad of [{ stemIndex: 10, slot: 'hoa_loc' }, { stemIndex: -1, slot: 'hoa_loc' }, { stemIndex: 3, slot: 'hoa_nope' }, { stemIndex: null, slot: 'hoa_ky' }]) {
        const g = unassignedCellGuard(bad);
        assert.equal(g.assigned, false);
        assert.equal(g.result, 'UNRESOLVED');
        assert.equal(g.reason, 'TU_HOA_UNASSIGNED_CELL');
    }
    const leafBad = createD3Hook('RUNTIME_ENGINE')({ op: 'tu_hoa', target: 'menh', star: 'thai_duong', hoa: 'hoa_nope' }, 'condition', '$', { natal: { canIndex: 3 }, evalLeaf: () => ({ status: 'MATCH' }) });
    assert.equal(leafBad.status, 'UNRESOLVED');
    assert.deepEqual(leafBad.detail.reasons, ['TU_HOA_UNASSIGNED_CELL']);
});

test('D-3: profileSet identity shape (D3-AM1), pins, lexical guard unit set (D3-AM2), runtime casting stays RUNTIME_ENGINE', () => {
    assert.equal(profilePinsProblem(), null);
    const id = profileSetIdentity();
    assert.deepEqual(id.profileSet.map((p) => p.profileId), ['RUNTIME_ENGINE', 'iztro-nanpai-2f00e2ab', 'quanshu-ming-w1-ai', 'quanshu-qing-ws2', 't1-tan-bien-8-23']);
    assert.ok(id.profileSet.every((p) => /^[a-f0-9]{64}$/.test(p.contentSha256) && Object.keys(p).length === 2));
    assert.equal(id.distinctContents, 4, 'RUNTIME_ENGINE and iztro share one content');
    assert.equal(id.profileSet.find((p) => p.profileId === 'RUNTIME_ENGINE').contentSha256, id.profileSet.find((p) => p.profileId === 'iztro-nanpai-2f00e2ab').contentSha256);
    const recomputed = sha(JSON.stringify(id.profileSet.map((p) => [p.profileId, p.contentSha256])));
    assert.equal(id.profileSetSha256, recomputed);
    // casting stays RUNTIME_ENGINE and the runtime profile verifies
    assert.equal(DEFAULT_CHART_CASTING_PROFILE_ID, 'RUNTIME_ENGINE');
    assert.equal(verifyRuntimeEngineProfile().ok, true);
    // lexical guard: oracle = the 8 units of the spec (D3-AM2.units). Defined on data, not a fixed id list in the runtime.
    const SPEC_UNITS = ['P2M3:pha_quan:menh:21b', 'M3:menh:cu_mon:18', 'M3:menh:liem_trinh:12', 'M3:menh:liem_trinh:14c', 'M3:menh:thai_duong:21b', 'M3:menh:thai_am:03b', 'M3:menh:thai_am:05e', 'M3:menh:tham_lang:15b'];
    const phrase = [], guarded = [];
    for (const [uid, view] of m3.units) {
        const k = lexicalGuardKinds(view.clause);
        if (!k.generic && !k.temporal) continue;
        phrase.push(uid);
        if (hoaGuardReasons(view, { generic: k.generic, temporal: k.temporal, temporalSlots: k.temporalSlots }).length) guarded.push(uid);
    }
    // every spec unit carries the lexical phrase on the raw clause
    for (const uid of SPEC_UNITS) assert.ok(phrase.includes(uid), uid);
    // Every spec unit is guarded. thai_duong:21b (化祿 phrase, only a hoa_ky marker in its tree) is guarded by the fail-closed
    // extension: a 化…祿 phrase without a hoa_loc leaf guards every Hóa leaf.
    assert.deepEqual(SPEC_UNITS.filter((u) => !guarded.includes(u)), []);
    assert.deepEqual(guarded.filter((u) => !SPEC_UNITS.includes(u)), [], 'the runtime never guards a unit the spec does not list');
    // other units carrying the phrase but no Hóa leaf are not guarded
    assert.deepEqual(phrase.filter((u) => !guarded.includes(u) && !SPEC_UNITS.includes(u)).sort(), ['M3:menh:thai_duong:06b', 'M3:menh:thien_co:03b', 'P2M3:vu_khuc:menh:04a']);
    // lexical regex (literal strings)
    assert.deepEqual(lexicalGuardKinds('化吉'), { generic: true, temporal: false, temporalSlots: [] });
    assert.equal(lexicalGuardKinds('命強化祿也無益').temporal, true);
    assert.deepEqual(lexicalGuardKinds('化科權祿').temporalSlots, ['hoa_khoa', 'hoa_loc', 'hoa_quyen']);
    assert.deepEqual(lexicalGuardKinds('祿存同宮'), { generic: false, temporal: false, temporalSlots: [] });
    // guard paths: smallest subtree containing the Hóa leaves
    const tree = { op: 'and', items: [{ op: 'native_sex', sex: 'male' }, { op: 'or', items: [{ op: 'star_present', target: 'menh', starId: 'hoa_loc' }, { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' }] }] };
    assert.deepEqual(hoaGuardPaths(tree, 'condition', { temporal: true }), [{ side: 'condition', path: '$.items[1]', reason: 'TU_HOA_TEMPORAL_READING_OPEN' }]);
    assert.deepEqual(hoaGuardPaths(tree, 'condition', { huaX: true }), [{ side: 'condition', path: '$.items[1]', reason: 'TU_HOA_LEXICAL_HUA_X_OPEN' }]);
    assert.deepEqual(hoaGuardPaths({ op: 'star_present', target: 'menh', starId: 'thai_am' }, 'condition', { temporal: true }), []);
});

// ------------------------------------------------------------------------------------------------------------------
// D-8a
// ------------------------------------------------------------------------------------------------------------------
test('D-8a: SCOPE-1 exact shape accepted; SOLO-DEF NO_OTHER_STAR shape refused; incomplete inventory => INSUFFICIENT_FACTS', () => {
    const host = 'pha_quan';
    const solo = { op: 'host_stars', target: 'menh', stars: [host], mode: 'exact' };
    const gate = { op: 'or', items: [solo, { op: 'unresolved', operand: 'SOLO-DEF' }] };
    assert.equal(soloGateShape(gate, host), true);
    const view = { conventions: [{ id: 'SCOPE-1', side: 'condition', path: '$' }] };
    const evalWith = (result) => (leafNode) => (leafNode.op === 'host_stars' ? result : 'UNRESOLVED');
    const complete = { palaces: ['tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan']
        .reduce((acc, s, i) => { acc[i % 12].stars.push({ starId: s, category: 'chinh_tinh' }); return acc; }, Array.from({ length: 12 }, (_, i) => ({ branchId: i + 1, functionId: `f${i}`, stars: [] }))) };
    const solved = evaluateScope1({ view, unit: { condition: gate }, host, evalLeaf: evalWith('MATCH'), normalized: complete });
    assert.deepEqual([solved.covered, solved.scope1, solved.reasons], [true, 'SOLO_HOST_NON_DECISIVE', []]);
    const co = evaluateScope1({ view, unit: { condition: gate }, host, evalLeaf: evalWith('NO_MATCH'), normalized: complete });
    assert.deepEqual([co.covered, co.scope1, co.reasons], [true, 'DECISIVE', ['CONVENTION_OPEN']]);
    const unknown = evaluateScope1({ view, unit: { condition: gate }, host, evalLeaf: evalWith('UNRESOLVED'), normalized: complete });
    assert.deepEqual([unknown.scope1, unknown.reasons], ['DECISIVE', ['CONVENTION_OPEN']]);
    // mutation: SOLO-DEF NO_OTHER_STAR shape (a different node) is refused
    for (const mutated of [
        { op: 'or', items: [{ op: 'host_stars', target: 'menh', stars: [host], mode: 'NO_OTHER_STAR' }, { op: 'unresolved' }] },
        { op: 'or', items: [{ op: 'no_other_star', target: 'menh', host }, { op: 'unresolved' }] },
        { op: 'or', items: [solo, { op: 'star_present', target: 'menh', starId: host }] },
        { op: 'and', items: [solo, { op: 'unresolved' }] },
        { op: 'or', items: [{ ...solo, stars: [host, 'tu_vi'] }, { op: 'unresolved' }] },
        { op: 'or', items: [{ ...solo, target: 'quan_loc' }, { op: 'unresolved' }] },
        { op: 'or', items: [solo, { op: 'unresolved' }, { op: 'unresolved' }] },
        solo, null,
    ]) {
        assert.equal(soloGateShape(mutated, host), false, JSON.stringify(mutated));
        const r = evaluateScope1({ view, unit: { condition: mutated }, host, evalLeaf: evalWith('MATCH'), normalized: complete });
        assert.deepEqual([r.covered, r.reasons], [false, ['SCOPE1_ENCODING_UNEXPECTED']]);
    }
    // an exclusion-side SCOPE-1 node is not covered; a unit without any SCOPE-1 entry is not covered
    assert.equal(evaluateScope1({ view: { conventions: [{ id: 'SCOPE-1', side: 'exclusion', path: '$' }] }, unit: { exclusion: gate }, host, evalLeaf: evalWith('MATCH') }).covered, false);
    assert.equal(evaluateScope1({ view: { conventions: [] }, unit: { condition: gate }, host, evalLeaf: evalWith('MATCH') }).covered, false);
    // HOST-STARS-EXACT/2: a solo MATCH needs a complete 14-star inventory
    const inv = mainStarInventory(complete);
    assert.deepEqual([inv.complete, inv.missing, inv.duplicated], [true, [], []]);
    const missing = { palaces: complete.palaces.map((p) => ({ ...p, stars: p.stars.filter((s) => s.starId !== 'cu_mon') })) };
    assert.deepEqual(mainStarInventory(missing).missing, ['cu_mon']);
    const partial = evaluateScope1({ view, unit: { condition: gate }, host, evalLeaf: evalWith('MATCH'), normalized: missing });
    assert.deepEqual([partial.covered, partial.scope1, partial.reasons], [true, 'DECISIVE', ['INSUFFICIENT_FACTS']]);
    const dup = { palaces: complete.palaces.map((p, i) => (i === 0 ? { ...p, stars: [...p.stars, { starId: 'tu_vi', category: 'chinh_tinh' }, { starId: 'tu_vi', category: 'chinh_tinh' }] } : p)) };
    assert.deepEqual(mainStarInventory(dup).duplicated, ['tu_vi']);
    assert.deepEqual(evaluateScope1({ view, unit: { condition: gate }, host, evalLeaf: evalWith('MATCH'), normalized: dup }).reasons, ['INSUFFICIENT_FACTS']);
    assert.equal(mainStarInventory({ palaces: complete.palaces.slice(0, 11) }).complete, false);
    // fail-open fix: no chart facts is never a complete inventory (it used to default to complete)
    assert.equal(mainStarInventory(null).complete, false);
    assert.deepEqual(evaluateScope1({ view, unit: { condition: gate }, host, evalLeaf: evalWith('MATCH') }).reasons, ['INSUFFICIENT_FACTS']);
    assert.deepEqual(evaluateScope1({ view, unit: { condition: gate }, host, evalLeaf: evalWith('MATCH'), normalized: null }).reasons, ['INSUFFICIENT_FACTS']);
    // category / catalog disagreement (hostStars() in condition.js trusts the category): a forged main star or a demoted one => unknown
    const forged = { palaces: complete.palaces.map((p, i) => (i === 0 ? { ...p, stars: [...p.stars, { starId: 'ta_phu', category: 'chinh_tinh' }] } : p)) };
    assert.deepEqual([mainStarInventory(forged).complete, mainStarInventory(forged).inconsistent], [false, ['ta_phu']]);
    const demoted = { palaces: complete.palaces.map((p, i) => (i === 0 ? { ...p, stars: p.stars.map((s) => ({ ...s, category: 'phu_tinh' })) } : p)) };
    assert.equal(mainStarInventory(demoted).complete, false);
    assert.deepEqual(evaluateScope1({ view, unit: { condition: gate }, host, evalLeaf: evalWith('MATCH'), normalized: forged }).reasons, ['INSUFFICIENT_FACTS']);
    // two palaces with one function id (or a missing one) is not a complete 12-palace inventory
    assert.equal(mainStarInventory({ palaces: complete.palaces.map((p) => ({ ...p, functionId: 'menh' })) }).complete, false);
});

test('D-8a: only SCOPE-1 gets the NOT_COMPUTABLE_YET waiver; a non-SCOPE-1 convention with such an alternative does not', () => {
    const core = { conventions: [], alternativeChecks: [], extraVariantResults: [] };
    const scope = { unitId: 'S', usedIds: ['SCOPE-1'], treeIds: ['SCOPE-1'], conventions: [{ id: 'SCOPE-1', side: 'condition', path: '$' }], blockers: [], readingAlternatives: [],
        alternatives: [{ convention: 'SCOPE-1', alternative: 'DIRECTIONAL', side: 'condition', path: '$', dropsRelations: false, tree: null }], notComputable: ['SCOPE-1/DIRECTIONAL (NOT_COMPUTABLE_YET)'] };
    const other = { ...scope, usedIds: ['M3W9-LOCAL'], treeIds: ['M3W9-LOCAL'], conventions: [{ id: 'M3W9-LOCAL', side: 'condition', path: '$' }],
        alternatives: [{ convention: 'M3W9-LOCAL', alternative: 'DIRECTIONAL', side: 'condition', path: '$', dropsRelations: false, tree: null }], notComputable: ['M3W9-LOCAL/DIRECTIONAL (NOT_COMPUTABLE_YET)'] };
    const s = evaluateConventionPolicy({ view: scope, core, active: ACTIVE_ALL, registry: m3.registry });
    assert.deepEqual(s.reasons, [], 'SCOPE-1 alternatives never enter D8-L-AGREE/2');
    const o = evaluateConventionPolicy({ view: other, core, active: ACTIVE_ALL, registry: m3.registry });
    assert.ok(o.reasons.includes('CONVENTION_ALTERNATIVE_UNCOMPUTABLE'));
    // a registry id (D8-REG) with a NOT_COMPUTABLE_YET registry alternative is a flag only, no waiver needed (thien_tuong:03, spec)
    const tt03 = evaluateConventionPolicy({ view: m3.units.get('M3:menh:thien_tuong:03'), core: { conventions: ['DSP-59'], alternativeChecks: [], extraVariantResults: [] }, active: ACTIVE_ALL, registry: m3.registry });
    assert.deepEqual(tt03.flags.filter((f) => f.includes('DSP-12')), ['ALTERNATIVE_NOT_COMPUTABLE:DSP-12/PAIR_CONJUNCTIVE']);
});

test('M3 unit loader: 313 pinned units and an intact registry', () => {
    assert.equal(M3_UNIT_COUNT, 313);
    assert.equal(m3.units.size, 313);
    assert.equal(m3.registry.ok, true);
    assert.equal(m3.registry.sha256, '87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe');
    assert.ok(Object.isFrozen(m3.units.get('M3:menh:thien_tuong:17')));
});

// ------------------------------------------------------------------------------------------------------------------
// Static isolation
// ------------------------------------------------------------------------------------------------------------------
const srcRoot = join(root, 'backend', 'src');
function walk(dir, out = []) {
    for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) walk(full, out);
        else if (/\.(js|mjs)$/.test(name)) out.push(full);
    }
    return out;
}
const srcFiles = walk(srcRoot);
const rel = (f) => relative(root, f).split(sep).join('/');

test('static isolation: no module under backend/src imports simulation.js or the simulated minting function', async () => {
    assert.ok(srcFiles.length > 100);
    const importRe = /(?:from\s*|import\s*\(\s*|import\s+|require\s*\(\s*)['"][^'"]*\/simulation(?:\.js)?['"]/;
    const offenders = [], mintUsers = [];
    for (const f of srcFiles) {
        const text = readFileSync(f, 'utf8');
        if (importRe.test(text)) offenders.push(rel(f));
        if (text.includes('__claimSimulationMinter') || text.includes('MintSimulatedAuthority') || text.includes('createSimulatedAdoption') || text.includes('simulatedApprovedProfiles')) mintUsers.push(rel(f));
    }
    assert.deepEqual(offenders, []);
    // the simulated minter is not exported; only the one-shot claim is, and simulation.js has already claimed it
    const authorityApi = await import('../src/knowledge/semantics/domainContracts/authority.js');
    assert.equal(authorityApi.__mintSimulatedAuthorityForTestsOnly, undefined);
    await import('../src/knowledge/semantics/domainContracts/simulation.js');
    assert.throws(() => authorityApi.__claimSimulationMinter(), /SIMULATION_MINTER_ALREADY_CLAIMED/);
    // the server entry and the frontend never reference simulation or the domain-contract runtime
    const extra = [];
    if (existsSync(join(root, 'backend', 'server.js'))) extra.push(join(root, 'backend', 'server.js'));
    const fe = join(root, 'frontend', 'src');
    const walkAny = (dir, out = []) => { for (const n of readdirSync(dir)) { const full = join(dir, n); if (statSync(full).isDirectory()) { if (n !== 'node_modules') walkAny(full, out); } else if (/\.(js|mjs|jsx|ts|tsx)$/.test(n)) out.push(full); } return out; };
    if (existsSync(fe)) walkAny(fe, extra);
    assert.ok(extra.length > 0);
    for (const f of extra) {
        const t = readFileSync(f, 'utf8');
        assert.ok(!/domainContracts|domainContractBatch|simulation\.js|createSimulatedAdoption|__claimSimulationMinter|ForSimulation/.test(t), `${rel(f)} must not reference the domain-contract runtime or simulation`);
    }
    // LOW-1: nothing under backend/src imports the simulation test entry or simulation.js, in any import form (static, dynamic, require, string-built)
    const BATCH = 'backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js';
    const entryUsers = srcFiles.filter((f) => readFileSync(f, 'utf8').includes('evaluateV3BatchUnderDomainContractsForSimulation')).map(rel);
    assert.deepEqual(entryUsers, [BATCH], 'the simulation entry is referenced only where it is defined');
    const anySimulationRef = /(?:import\s*\(|require\s*\(|from\s*|import\s+)\s*['"`][^'"`]*simulation[^'"`]*['"`]/i;
    const dynamicNonLiteral = /import\s*\(\s*[^'"\s)]/;
    for (const f of srcFiles) {
        const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1').replace(/evaluateV3BatchUnderDomainContractsForSimulation/g, '');
        assert.ok(!anySimulationRef.test(code), `${rel(f)} must not import simulation`);
        assert.ok(!/['"`][^'"`\n]*simulation(?:\.js)?['"`]/i.test(code), `${rel(f)} must not name simulation.js as a string`);
        assert.ok(!dynamicNonLiteral.test(code), `${rel(f)} must not use a computed dynamic import`);
    }
    // the overlay channel is registered by exactly one module (and defined by applicability.js)
    const channelUsers = srcFiles.filter((f) => readFileSync(f, 'utf8').includes('__registerDomainContractChannel')).map(rel).sort();
    assert.deepEqual(channelUsers, ['backend/src/knowledge/semantics/interpretationV3/applicability.js', BATCH]);
    assert.deepEqual(mintUsers.sort(), ['backend/src/knowledge/semantics/domainContracts/authority.js', 'backend/src/knowledge/semantics/domainContracts/simulation.js']);
    // the public index never re-exports simulation
    const index = readFileSync(join(srcRoot, 'knowledge/semantics/domainContracts/index.js'), 'utf8');
    assert.ok(!/simulation/.test(index.replace(/\/\/.*$/gm, '')), 'index.js has no non-comment reference to simulation');
    assert.ok(!Object.keys(publicApi).some((k) => /simulat/i.test(k)));
});

test('static isolation: no domain-contract module reads process.env, writes a file or spawns anything', () => {
    const files = [...walk(join(srcRoot, 'knowledge/semantics/domainContracts')), join(srcRoot, 'knowledge/semantics/interpretationV3/domainContractBatch.js')];
    assert.ok(files.length >= 12);
    for (const f of files) {
        const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
        assert.ok(!/process\s*\.\s*env|import\.meta\.env|\bDeno\.env\b/.test(code), `${rel(f)} must not read the environment`);
        assert.ok(!/writeFile|appendFile|mkdirSync|mkdir\(|unlinkSync|rmSync|renameSync|copyFile|createWriteStream|child_process|\bspawn(?:Sync)?\(|(?<![.\w])exec(?:Sync|File)?\(/.test(code), `${rel(f)} must not write or spawn`);
    }
    // only the two thin loaders touch fs, read-only
    const fsUsers = files.filter((f) => /from\s+['"]node:fs['"]/.test(readFileSync(f, 'utf8'))).map(rel).sort();
    assert.deepEqual(fsUsers, ['backend/src/knowledge/semantics/domainContracts/loadAuthority.js', 'backend/src/knowledge/semantics/domainContracts/m3Units.js']);
    // authority.js is pure: no fs, no clock
    const authority = readFileSync(join(srcRoot, 'knowledge/semantics/domainContracts/authority.js'), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!/node:fs|Date\.now\(|new Date\(\)/.test(authority));
    // the applicability overlay hooks check the capability
    const app = readFileSync(join(srcRoot, 'knowledge/semantics/interpretationV3/applicability.js'), 'utf8');
    assert.ok(/authorised\(capability\)/.test(app));
});

test('static isolation: the only adoption records are the owner D-8a and D-8 records, and they are the pinned ones', () => {
    const adoptionDir = join(root, 'docs', 'planning', 'adoption');
    const records = readdirSync(adoptionDir).filter((n) => /\.adoption\.json$/.test(n));
    assert.deepEqual(records.sort(), ['M3-D8.adoption.json', 'M3-D8A.adoption.json'], 'an owner adoption record opens the gate only with a code-pinned hash on an accepted base');
    assert.equal(sha(lfText(readFileSync(join(adoptionDir, 'M3-D8A.adoption.json'), 'utf8'))), 'b00cd033e9d4902738f9ec75039814543cb68f480bded20842f685ff95405d21');
    assert.equal(sha(lfText(readFileSync(join(adoptionDir, 'M3-D8.adoption.json'), 'utf8'))), '6508046bcb5d804df1484e788991f0a24b8a4e1dca6e4ae2ab1a93356c6b97e3');
    const policyDir = join(root, 'docs', 'knowledge', 'releases', 'policy-adoptions');
    if (existsSync(policyDir)) assert.deepEqual(readdirSync(policyDir).filter((n) => /domain|M3|MDC/i.test(n)), []);
    for (const c of CONTRACTS) assert.equal(existsSync(join(root, adoptionPathFor(c.id))), ['MDC-D8A/1', 'MDC-D8/1'].includes(c.id), c.id);
    // the real decision spec pinned in the gate is not present on this branch
    if (!existsSync(join(root, DECISION_SPEC.path))) assert.equal(loadDomainContractAuthority(root, NOW).report.adopted, false);
});

// Records served under an owner-adopted domain decision (INTERPRETATION_F_PUBLIC_GATEWAY.md, "Served under an owner-adopted
// decision"). Real engine casts, the real owner capability from the pinned accepted base, and SYNTHETIC in-memory approvals of the
// declared records (the eleven D-8a ones and Thien Co 03a under D-8; never written). Undeclared records must keep strict parity except the exact adopted negative settlement and contested diagnostic cases below.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import {NEW_UNIT_IDS, NEW_CANDIDATE_IDS, assertWithheldOnlySuccessor, assertSourceDigestBindings} from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import {readV3Inputs, readV3Text, deriveV3Release, V3_LIBRARY} from '../scripts/buildV3Release.mjs';
import {servedUnderOf, V3_DECISION_FOR_BLOCKER} from '../src/knowledge/v3Release/v3Inputs.js';
import {createV3ReleaseRuntime, createV3Interpreter, defaultV3Release, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE} from '../src/knowledge/v3Release/v3Runtime.js';
import {SUPPORTING_LEVELC_BASIS_SOURCE} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {tokenOf, DECISIONS2_UNIT_IDS, BATCH_E_DECISION_UNIT_IDS, BATCH_F_DECISION_UNIT_IDS, BATCH_G_DECISION_UNIT_IDS, BATCH_H_DECISION_UNIT_IDS, TAT_ACH_G1_DECISION_UNIT_IDS, P2BR_G2_UNIT_IDS, P2BR_G3_UNIT_IDS, P2BR_BR1_UNIT_IDS, P2BR_WHB_UNIT_IDS, P2BR_DISPUTED_COHORTS_UNIT_IDS, NOD_WAVE_UNIT_IDS, TAT_ACH_WHB_UNIT_IDS, SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS, SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS, SUPPORTING_LEVELC_UNIT_IDS, TU_TUC_CM2_UNIT_IDS, P3_FORMATION_UNIT_IDS, MAJOR_COMPLETION_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';
import {inspectAuthority, activeDecisions, COMBINED_AUTHORITY_MODE} from '../src/knowledge/semantics/domainContracts/authority.js';
import {createSimulatedAdoption} from '../src/knowledge/semantics/domainContracts/simulation.js';
import {normalizedChartOf, normalizedChartCastOf} from '../src/routes/contextualRoutes.js';
import {convertB3} from '../src/calendar/b3Calendar.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_UNSERVED, V3_COMMITTED_V2_CITED, V3_PHASE13_WITHHELD_V2_CITED} from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const D8A = 'MDC-D8A/1#D8A-SOLO';
const D8REG = 'MDC-D8/1#D8-REG';
const DECLARED = ['M3:menh:tham_lang:05a', 'M3:menh:thien_luong:02', 'M3:menh:thien_luong:07a', 'M3:menh:that_sat:19',
    'P2M3:pha_quan:menh:02', 'P2M3:pha_quan:menh:03', 'P2M3:pha_quan:menh:24a', 'P2M3:vu_khuc:menh:02', 'M3:menh:cu_mon:08d', 'M3:menh:thien_tuong:02', 'M3:menh:thai_am:02',
    'M3:menh:thien_co:03a'];
// Each declared record's decision and adoption record come from its cohort (index into adoptionPins.json).
const COHORT = {'M3:menh:thien_co:03a': {decision: D8REG, pin: 1}};
const cohortOf = id => COHORT[id] ?? {decision: D8A, pin: 0};
const AUTHORIZED = DECLARED; // the real pinned base (merge of #430) carries both D-8a and D-8 S1/S2, so every declared cohort is authorized
const wave = p => JSON.parse(fs.readFileSync(new URL(`../../docs/knowledge/research/${p}`, import.meta.url), 'utf8'));
const UNITS = {'M3:menh:tham_lang:05a': 'v3-m3-menh-wave2c-units/wave2c-units.json', 'M3:menh:thien_luong:02': 'v3-m3-menh-wave2a-units/wave2a-units.json',
    'M3:menh:thien_luong:07a': 'v3-m3-menh-wave2a-units/wave2a-units.json', 'M3:menh:that_sat:19': 'v3-m3-menh-wave2b-units/wave2b-units.json',
    // The seven Menh records of the D-8a cohort 2: their literal ENGINE_CAST witnesses (solo-host positive, co-hosted UNRESOLVED/CONTESTED, negatives) come from their source units.
    'P2M3:pha_quan:menh:02': 'v3-m3-menh-wave1a-units/menh-wave1a-units.json', 'P2M3:pha_quan:menh:03': 'v3-m3-menh-wave1a-units/menh-wave1a-units.json',
    'P2M3:pha_quan:menh:24a': 'v3-m3-menh-wave1a-units/menh-wave1a-units.json', 'P2M3:vu_khuc:menh:02': 'v3-m3-menh-wave1a-units/menh-wave1a-units.json',
    'M3:menh:cu_mon:08d': 'v3-m3-menh-wave1b-units/wave1b-units.json', 'M3:menh:thien_tuong:02': 'v3-m3-menh-wave1b-units/wave1b-units.json',
    'M3:menh:thai_am:02': 'v3-m3-menh-wave2c-units/wave2c-units.json', 'M3:menh:thien_co:03a': 'v3-m3-menh-wave2a-units/wave2a-units.json'};
// Literal ENGINE_CAST witnesses of each declared unit, with their source expectation.
const witnesses = id => wave(UNITS[id]).units.find(u => u.unitId === id).witnesses.filter(w => w.kind === 'ENGINE_CAST');
// Unit ids are P2M3:<star>:menh:<n> or M3:menh:<star>:<n>.
const starOf = id => id.startsWith('P2M3:') ? id.split(':')[1] : id.split(':')[2];
// The production capability (v1 at V3_DOMAIN_AUTHORITY_BASE combined with the AUTHORITY_V2 lane at V3_DOMAIN_AUTHORITY_V2_BASE), and the
// v1 lane alone (explicit null v2 base) as the lane-off control.
const capability = loadPublishedDomainAuthority(root);
const v1Capability = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);
const V2_DECISIONS = ['MDC-D1-D6/1#D1', 'MDC-D1-D6/1#DN-COMBINED', 'MDC-D3/1#L-10',
    ...['P2-HAO', 'P2-J2-604', 'P2-JI', 'P2-KIAN', 'P2-KONG', 'P2-RECIPROCAL', 'P2-SHA', 'P2-SISHA', 'P2-XIANGSHENG-ZHI'].map(d => `MDC-P2SETS/1#${d}`),
    // one-off MDC-P2BR/1 (#606), MDC-SUPCTX/1 S1-S3 (#854), Tier-1 OD-SUP-TIER1-01 (#1027), Scope-004 (#1052), Scope-005 (#1066), Scope-006 (#1150), Scope-007 (#1157), Scope-008 (#1184), and Scope-009 (#1200, active at 74af4ae8)
    ...['P2-BR', 'P2-BR-DN', 'P2-D6-LABELS'].map(d => `MDC-P2BR/1#${d}`),
    ...['SUP-EX1', 'SUP-SOLO', 'SUP-ZONE'].map(d => `MDC-SUPCTX/1#${d}`),
    'MDC-SUPBR/1#SUP-BR',
    ...['SUP-JI', 'SUP-SHA', 'SUP-SISHA'].map(d => `MDC-SUPSET/1#${d}`),
    'MDC-SUPGRP/1#SUP-GRP',
    'MDC-P2-HAO/1#OD-P2-HAO-01', 'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05',
    'MDC-COSTAR/1#OD-COSTAR-PAIRING-01', 'MDC-COSTAR/1#OD-P3-COSTARS', 'MDC-COSTAR/1#OD-Q1-COSTAR-01',
    'MDC-COSTAR/1#OD-SUP-VERB-HAO-01', 'MDC-COSTAR/1#GEOMETRIC-DIA-KIEP-INVARIANT', 'MDC-COSTAR/1#OD-SUP-THAN-01',
    'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01', 'MDC-SPEC-AUX-VAR/1#OD-SPEC-AUX-VAR-01',
    'MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT', 'MDC-D4/1#D4-A', 'MDC-D7/1#D7-LN1',
    'MDC-LEVELC/1#OD-SUP-DERIVED-01',
    'MDC-D2P3/1#D2P-3', 'MDC-D5/1#D5-1A',
    'MDC-SUPCTX-S4/1#SUP-XIANGSHENG', 'MDC-SUPCTX-S4/1#PRE553-MENH',
    'MDC-CT13/1#OD-CT13-01', 'MDC-CT13/1#OD-CT13-02', 'MDC-CT13/1#OD-CT13-04', 'MDC-CT13/1#CO1-REPORT-BOTH', 'MDC-CT13/1#OPENING-BEARING',
    'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01', 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1',
    'MDC-D3-TUHOA/1#OD-D3-TUHOA-AB', 'MDC-TINHHE-DERIVED/1#OD-TINHHE-DERIVED-01',
    'MDC-LEVELC/2#OD-SUP-FALLBACK-01', 'MDC-LEVELC/2#OD-SUP-FALLBACK-PEER-01', 'MDC-LEVELC/2#OD-SUP-FALLBACK-CLEANROOM-01', 'MDC-LEVELC/2#OD-SUP-FALLBACK-NEGCTRL-01',
    'MDC-SCOPE006-FORM/2#S6-D2P3-EXT', 'MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
    'MDC-SCOPE006-FORM/2#S6-D1-MENH', 'MDC-SCOPE006-FORM/2#S6-D3-NATAL', 'MDC-SCOPE006-FORM/2#S6-SP01-KONG', 'MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET',
    'MDC-D4-SUMMARY/1#D4-SUMMARY-V1', 'MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1', 'MDC-D7-ASSESS/1#D7-ASSESS-V1',
    'MDC-BR-COMPLETE/1#BR-MV-PAIR', 'MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62',
    'MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG', 'MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL', 'MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET',
    'MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC', 'MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS', 'MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON',
    'MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED', 'MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01', 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-PEER-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-CLEANROOM-01', 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-NEGCTRL-01',
    'MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01',
    'MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01',
    'MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01'];
const inputs = readV3Inputs();
const packet = JSON.parse(inputs.packet);
const newUnitIds = new Set(NEW_UNIT_IDS);
const newCandidateIds = new Set(NEW_CANDIDATE_IDS);
const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const PHASE13_J1_IDS = ['P2:ta_phu:menh:5','P2:huu_bat:menh:4','P2:huu_bat:menh:5','P2:hoa_tinh:thien_di:4','P2:linh_tinh:thien_di:3','P2:dia_khong:phuc_duc:2','P2:dia_kiep:phuc_duc:2'];
const synthetic = () => {
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, {approve: DECLARED.map(tokenOf)});
    const {artifact} = deriveV3Release(texts);
    return {texts, artifactText: JSON.stringify(artifact)};
};

test('authority: the pinned accepted bases yield exactly the owner D-8a and D-8 (D8-REG) decisions plus the 84 AUTHORITY_V2 ones; every failure is a null capability', () => {
    const report = inspectAuthority(v1Capability);
    assert.equal(report.mode, 'OWNER_ADOPTION');
    assert.equal(report.adopted, true);
    assert.equal(report.trustedBaseRevision, V3_DOMAIN_AUTHORITY_BASE);
    assert.deepEqual([...activeDecisions(v1Capability)].sort(), [D8REG, D8A].sort());
    const combined = inspectAuthority(capability);
    assert.equal(combined.mode, COMBINED_AUTHORITY_MODE); assert.equal(combined.adopted, true); assert.equal(combined.simulated, false);
    assert.equal(combined.trustedBaseRevision, V3_DOMAIN_AUTHORITY_BASE); assert.equal(combined.trustedBaseRevisionV2, V3_DOMAIN_AUTHORITY_V2_BASE);
    assert.deepEqual([...activeDecisions(capability)].sort(), [D8REG, D8A, ...V2_DECISIONS].sort());
    const outside = fs.mkdtempSync(fileURLToPath(new URL('../../.b3/', import.meta.url)) + 'no-repo-');
    try {
        assert.equal(loadPublishedDomainAuthority(outside), null, 'not a repository');
    } finally { fs.rmSync(outside, {recursive: true, force: true}); }
    assert.equal(loadPublishedDomainAuthority(root, Date.now(), '0'.repeat(40)), null, 'unknown base revision');
    assert.equal(loadPublishedDomainAuthority(root, Date.now(), 'HEAD'), null, 'a symbolic base is refused');
    // An earlier accepted base that does not carry the adoption record: no decision, so no capability.
    assert.equal(loadPublishedDomainAuthority(root, Date.now(), '7957930652239e5a18b902e44f3afea771c46c8d'), null);
    // The previous pin (D-8a only, before #430) still yields D-8a alone: D8-REG is honoured only from a base that carries its record.
    assert.deepEqual([...activeDecisions(loadPublishedDomainAuthority(root, Date.now(), 'b2fe16ff473ddc32d0e680a6d1e5101077cd2efb', null))], [D8A]);
});

test('declaration: each declared record carries exactly its own cohort decision in its digest-bound editorial definition', () => {
    const pins = JSON.parse(fs.readFileSync(new URL('../src/knowledge/semantics/domainContracts/adoptionPins.json', import.meta.url), 'utf8'));
    for (const id of DECLARED) {
        const r = packet.records.find(x => x.starId === tokenOf(id)), {decision, pin} = cohortOf(id);
        assert.deepEqual(r.editorialDefinition.servedUnder, {decisions: [decision], adoptionRecordSha256: pins[pin]}, id);
    }
    assert.equal(cohortOf('M3:menh:thien_co:03a').decision, D8REG, 'Thien Co 03a is declared under D-8 (D8-REG), not D8A-SOLO');
    assert.equal(pins[1], '6508046bcb5d804df1484e788991f0a24b8a4e1dca6e4ae2ab1a93356c6b97e3');
    // No other historical record declares anything; the exact 224 new records are held, not released.
    const OTHER_DECLARED = new Set([
        ...DECISIONS2_UNIT_IDS, ...BATCH_E_DECISION_UNIT_IDS, ...BATCH_F_DECISION_UNIT_IDS,
        ...BATCH_G_DECISION_UNIT_IDS, ...BATCH_H_DECISION_UNIT_IDS, ...TAT_ACH_G1_DECISION_UNIT_IDS,
        ...P2BR_G2_UNIT_IDS, ...P2BR_G3_UNIT_IDS, ...P2BR_BR1_UNIT_IDS, ...P2BR_WHB_UNIT_IDS,
        ...P2BR_DISPUTED_COHORTS_UNIT_IDS, ...NOD_WAVE_UNIT_IDS, ...SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS, ...SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS, ...SUPPORTING_LEVELC_UNIT_IDS, ...TU_TUC_CM2_UNIT_IDS, ...P3_FORMATION_UNIT_IDS, ...MAJOR_COMPLETION_UNIT_IDS, 'P2:tu_vi:quan_loc:1', 'P2:that_sat:quan_loc:1', 'P2:thai_am:quan_loc:1', 'P2:liem_trinh:quan_loc:1', 'M3:menh:that_sat:02', 'M3:menh:thai_duong:02a', 'M3:menh:thai_duong:06a',
    ]);
    const artifact = JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8'));
    const ledger = JSON.parse(inputs.aiLedger);
    assertWithheldOnlySuccessor(artifact, ledger);
    assertSourceDigestBindings(ledger, packet.records);
    const newDeclarations = packet.records.filter(r => newUnitIds.has(r.definition.unitId) && r.editorialDefinition.servedUnder);
    assert.deepEqual(newDeclarations.map(r => r.definition.unitId).sort(), [...NEW_UNIT_IDS].sort());
    assert.equal(hash(newDeclarations.map(r => [r.definition.unitId, r.editorialDefinition.servedUnder.decisions]).sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0)), '60b8933c28be292b617ca0532c58351676eb3b5d1e61448b3f1780b87a541c9c');
    assert.deepEqual(newDeclarations.filter(r => !OTHER_DECLARED.has(r.definition.unitId)).map(r => r.definition.unitId).sort(), [...PHASE13_J1_IDS].sort());
    assert.deepEqual(packet.records.filter(r => !newUnitIds.has(r.definition.unitId) && r.editorialDefinition.servedUnder && !OTHER_DECLARED.has(r.definition.unitId)).map(r => r.definition.unitId).sort(), [...DECLARED].sort()); // decisions-2 palace units: p2Decisions2Served.integration.test.mjs; batch E: p2BatchEServed.integration.test.mjs; batch F: p2BatchFServed.integration.test.mjs
});

test('declaration: the cohort pin and the declaration rules refuse every missing, extra, wrong or uncited declaration', () => {
    const cohort = 'docs/knowledge/research/v3-m3-menh-tham-lang-d8a-editorial/candidates.authored.json';
    const read = p => readV3Text(root, p), text = read(cohort);
    // First line of defence: any change to a pinned cohort file withholds the whole library.
    assert.equal(readV3Inputs(V3_LIBRARY, root, {read: p => p === cohort ? text.replace('D8A-SOLO', 'D8A-SOLX') : read(p)}).derivation.problem, 'V3_SOURCE_OR_DEFINITION_INVALID');
    // The content rules themselves (servedUnderOf), on the real unit, candidate and cited sources.
    const c = JSON.parse(text).candidates[0], u = wave(UNITS[DECLARED[0]]).units.find(x => x.unitId === DECLARED[0]);
    const sources = new Map(JSON.parse(text).sources.map(s => [s.id, s]));
    assert.deepEqual(servedUnderOf(read, c, u, sources), {decisions: [D8A], adoptionRecordSha256: c.servedUnder.adoptionRecordSha256});
    const bad = [
        ['missing', {...c, servedUnder: undefined}, u, sources], ['extra key', {...c, servedUnder: {...c.servedUnder, conventions: []}}, u, sources],
        ['other decision', {...c, servedUnder: {...c.servedUnder, decisions: ['MDC-D8/1#D8-REG']}}, u, sources],
        ['extra decision', {...c, servedUnder: {...c.servedUnder, decisions: [D8A, 'MDC-D8/1#D8-REG']}}, u, sources],
        ['unpinned adoption', {...c, servedUnder: {...c.servedUnder, adoptionRecordSha256: 'a'.repeat(64)}}, u, sources],
        ['adoption not cited', c, u, new Map([...sources].filter(([id]) => id !== 'D8A-ADOPTION'))],
        ['READY unit', c, {...u, encodeStatus: 'READY'}, sources], ['no blocker', c, {...u, blockers: []}, sources],
        ['unmapped blocker', c, {...u, blockers: ['D-8 (DSP-64)']}, sources], ['extra blocker', c, {...u, blockers: [...u.blockers, 'D-1 (SEAT)']}, sources]];
    // The D-8 cohort (Thien Co 03a) declares D8-REG and its own adoption record, through the same rules.
    const dc = JSON.parse(read('docs/knowledge/research/v3-m3-menh-thien-co-d8-editorial/candidates.authored.json')), du = wave(UNITS['M3:menh:thien_co:03a']).units.find(x => x.unitId === 'M3:menh:thien_co:03a');
    assert.deepEqual(servedUnderOf(read, dc.candidates[0], du, new Map(dc.sources.map(s => [s.id, s]))).decisions, [D8REG]);
    for (const [label, cand, unit, src] of bad) assert.throws(() => servedUnderOf(read, cand, unit, src), undefined, label);
});

test('committed runtime: declared records are authorized only with an owner capability carrying their own decision', () => {
    const artifactText = fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8');
    const on = createV3ReleaseRuntime(inputs, artifactText, {root}), off = createV3ReleaseRuntime(inputs, artifactText, {root, domainAuthority: () => null});
    const laneOff = createV3ReleaseRuntime(inputs, artifactText, {root, domainAuthority: () => v1Capability});
    const cards = JSON.parse(artifactText).candidates;
    const releasedRows = cards.filter(c => c.publication === 'released'), released = releasedRows.length;
    // All twelve declared records are released (M3:menh:that_sat:19 via its isolated r2 successor under OD-THAT-SAT-19-ISOLATED-01).
    const releasedDeclared = DECLARED.filter(id => releasedRows.some(c => c.candidateId === tokenOf(id)));
    assert.deepEqual(DECLARED.filter(id => !releasedDeclared.includes(id)), []);
    // The real pinned base (merge of #430) carries D-8a and D-8 S1/S2: every released declared record, Thien Co 03a (D8-REG) included, is authorized.
    assert.deepEqual([...activeDecisions(v1Capability)].sort(), [D8REG, D8A].sort());
    // Released records citing AUTHORITY_V2 decisions are served at the reviewed V3_DOMAIN_AUTHORITY_V2_BASE: nothing released is unserved.
    assert.deepEqual([...V3_COMMITTED_UNSERVED], []);
    // Historical accepted main 0f96d3ff, independently replayed from its
    // frozen test fixture and then-current source cohort registry.
    assert.equal(V3_COMMITTED_V2_CITED.length, 1457);
    assert.equal(hash(V3_COMMITTED_V2_CITED), '39e050c2a242ab7ffbef15f763a14a306a118606120840d0d1d43443507fdef4');
    assert.equal(V3_PHASE13_WITHHELD_V2_CITED.length, 217);
    assert.equal(hash(V3_PHASE13_WITHHELD_V2_CITED), '757fe0fa1b95ac5c5d8ccb102fe68ceae7143310d9684ff2d2d09dbdbb54c6e1');
    assert.deepEqual([...V3_PHASE13_WITHHELD_V2_CITED].sort(), NEW_CANDIDATE_IDS.filter(id => !PHASE13_J1_IDS.map(tokenOf).includes(id)).sort());
    const heldAdditions = cards.filter(c => newCandidateIds.has(c.candidateId));
    assert.deepEqual(heldAdditions.map(c => c.candidateId).sort(), [...NEW_CANDIDATE_IDS].sort());
    for (const row of heldAdditions) assert.deepEqual(row, {candidateId:row.candidateId,publication:'withheld'});
    const v2Cited = V3_COMMITTED_V2_CITED.filter(id => releasedRows.some(c => c.candidateId === id));
    assert.deepEqual(v2Cited, [...V3_COMMITTED_V2_CITED], 'every listed AUTHORITY_V2-cited record is released in the artifact');
    assert.deepEqual(releasedRows.filter(c => packet.records.find(r => r.starId === c.candidateId)?.editorialDefinition.servedUnder?.decisions.some(d => V2_DECISIONS.includes(d))).map(c => c.candidateId).sort(),
        [...V3_COMMITTED_V2_CITED].sort(), 'the AUTHORITY_V2-cited list is exactly the released records citing v2 records');
    assert.equal(on.releasedCount(), released);
    // Lane-off control: with the v1 lane alone the AUTHORITY_V2-cited records are dropped again.
    assert.equal(laneOff.releasedCount(), released - v2Cited.length);
    // The previous v1 pin (D-8a only) still drops the D8-REG record: it is honoured only from a base that carries its adoption record.
    const prior = createV3ReleaseRuntime(inputs, artifactText, {root, domainAuthority: (r, n) => loadPublishedDomainAuthority(r, n, 'b2fe16ff473ddc32d0e680a6d1e5101077cd2efb', null)});
    assert.equal(prior.releasedCount(), released - v2Cited.length - 1);
    // Without the capability all declared records (v2Cited + DECLARED + later v1-only declared releases like That Sat 02) are dropped.
    const extraV1Declared = releasedRows.filter(c => !v2Cited.includes(c.candidateId) && !releasedDeclared.map(tokenOf).includes(c.candidateId) && packet.records.find(r => r.starId === c.candidateId)?.editorialDefinition.servedUnder);
    assert.equal(off.releasedCount(), released - v2Cited.length - releasedDeclared.length - extraV1Declared.length);
    // Thien Co 03a (D8-REG) is served on the real base exactly on its literal APPLIES witness; its UNRESOLVED and negative witnesses never serve it.
    const co = releasedRows.find(c => c.candidateId === tokenOf('M3:menh:thien_co:03a'));
    assert.ok(co);
    const coWitnesses = witnesses('M3:menh:thien_co:03a');
    assert.deepEqual(coWitnesses.map(w => w.expected), ['APPLIES', 'UNRESOLVED', 'DOES_NOT_APPLY', 'DOES_NOT_APPLY']);
    for (const w of coWitnesses) {
        const dto = on.interpret({...w.cast, name: ''}, {starId: 'thien_co', palaceId: 'menh'});
        const mine = d => d.interpretations.filter(i => i.paragraphs[0] === co.publicContent.paragraphs[0]).length;
        assert.equal(mine(dto), w.expected === 'APPLIES' ? 1 : 0, `03a ${w.id} on the real base`);
        if (w.expected === 'APPLIES') assert.equal(dto.availability, 'released', `03a ${w.id}`);
        assert.equal(mine(prior.interpret({...w.cast, name: ''}, {starId: 'thien_co', palaceId: 'menh'})), 0, `03a ${w.id} not served on the prior base`);
    }
    for (const id of DECLARED) for (const w of witnesses(id)) {
        const dto = off.interpret({...w.cast, name: ''}, {starId: starOf(id), palaceId: 'menh'});
        const record = packet.records.find(r => r.starId === tokenOf(id));
        assert.equal(dto.interpretations.filter(i => i.paragraphs[0] === record.publicContent.paragraphs[0]).length, 0, `${id} ${w.id}: the declared record is not served`);
        // The four first declared records are the only released units of their star on these witnesses; the D-8a cohort 2 stars also carry other released units.
        if (DECLARED.indexOf(id) < 4) assert.equal(dto.availability, 'no_applicable', `${id} ${w.id}`);
    }
});

test('SYNTHETIC approval: D-8a records serve only on their literal solo-host positive; negatives and co-hosted charts do not; the D8-REG record serves on the real base exactly like them', () => {
    const {texts, artifactText} = synthetic();
    const runtime = createV3ReleaseRuntime(texts, artifactText, {root});
    const off = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => null});
    const simulated = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => createSimulatedAdoption()});
    for (const id of DECLARED) {
        const record = packet.records.find(r => r.starId === tokenOf(id)), selection = {starId: starOf(id), palaceId: 'menh'};
        for (const w of witnesses(id)) {
            const input = {...w.cast, name: ''}, mine = dto => dto.interpretations.filter(i => i.paragraphs[0] === record.publicContent.paragraphs[0]);
            const served = mine(runtime.interpret(input, selection));
            if (w.expected === 'APPLIES' && AUTHORIZED.includes(id)) {
                assert.equal(served.length, 1, `${id} ${w.id} served`);
                const {applicability, provenance, ...content} = served[0];
                assert.equal(applicability, 'APPLIES'); assert.ok(provenance); assert.deepEqual(content, record.publicContent);
            } else assert.equal(served.length, 0, `${id} ${w.id} (${w.expected}) not served`);
            // Without the owner capability, or with a simulated one, a declared record is never served.
            assert.equal(mine(off.interpret(input, selection)).length, 0, `${id} ${w.id} off`);
            assert.equal(mine(simulated.interpret(input, selection)).length, 0, `${id} ${w.id} simulated`);
        }
    }
});

test('gateway clauses: only an exact owner lift is served; every other row on a declared record is undetermined or negative', () => {
    const record = packet.records.find(r => r.starId === tokenOf(DECLARED[0]));
    const declared = {candidateId: record.starId, publication: 'released', contentDigest: record.contentDigest, publicContent: record.publicContent,
        provenance: {sourceAuthentication: 'unverified', noteVi: 'x'}, servedUnder: record.editorialDefinition.servedUnder};
    const {input} = {input: {...witnesses(DECLARED[0]).find(w => w.expected === 'APPLIES').cast, name: ''}};
    const selection = {starId: 'tham_lang', palaceId: 'menh'};
    const meta = {authorityMode: 'OWNER_ADOPTION', adopted: true, simulated: false, lifted: true, flags: [], reasons: [], decisions: [D8A]};
    const good = {unitId: DECLARED[0], result: 'APPLIES_UNDER_CONVENTION', conventions: [], domainContracts: meta};
    const run = (row, cap = v1Capability) => createV3Interpreter([declared], {root, capability: cap, executorFactory: () => (chart, unitId, cert, opts) => {
        assert.equal(opts.underDecision, true, 'a declared record is evaluated under its decision');
        return typeof row === 'function' ? row() : row;
    }}).interpret(input, selection);
    assert.equal(run(good).availability, 'released');
    for (const [label, row] of [
        ['plain APPLIES', {...good, result: 'APPLIES', domainContracts: {...meta, lifted: false}}],
        ['not lifted', {...good, domainContracts: {...meta, lifted: false}}],
        ['other decision', {...good, domainContracts: {...meta, decisions: ['MDC-D8/1#D8-REG']}}],
        ['extra decision', {...good, domainContracts: {...meta, decisions: [D8A, 'MDC-D8/1#D8-REG']}}],
        ['flagged', {...good, domainContracts: {...meta, flags: ['X']}}],
        ['reasons', {...good, domainContracts: {...meta, reasons: ['X']}}],
        ['simulated meta', {...good, domainContracts: {...meta, simulated: true, authorityMode: 'SIMULATED_ADOPTION_TEST_ONLY'}}],
        ['decisive convention', {...good, conventions: ['SCOPE-1']}],
        ['wrong unit', {...good, unitId: DECLARED[1]}],
        ['UNRESOLVED', {...good, result: 'UNRESOLVED', conventions: ['SCOPE-1'], domainContracts: {...meta, lifted: false}}],
        ['CONTESTED', {...good, result: 'CONTESTED', domainContracts: {...meta, lifted: false}}],
        ['null', null], ['throws', () => { throw Error('x'); }]
    ]) assert.equal(run(row).availability, 'not_evaluable', label);
    // Under the production combined capability a lift is accepted only when its authorityMode is the combined mode.
    assert.equal(run(good, capability).availability, 'not_evaluable', 'v1-mode lift under the combined capability');
    assert.equal(run({...good, domainContracts: {...meta, authorityMode: COMBINED_AUTHORITY_MODE}}, capability).availability, 'released', 'combined-mode lift');
    assert.equal(run({...good, domainContracts: {...meta, authorityMode: COMBINED_AUTHORITY_MODE}}).availability, 'not_evaluable', 'combined-mode lift under v1 alone');
    assert.equal(run(good, null).availability, 'not_evaluable', 'no capability');
    assert.equal(run(good, createSimulatedAdoption()).availability, 'not_evaluable', 'simulated capability');
    assert.equal(run({...good, result: 'DOES_NOT_APPLY', domainContracts: {...meta, lifted: false}}).availability, 'no_applicable');
});

test('identity: undeclared released records are byte-identical under V1-only and never lift under combined capability (only Scope-008 negative settlement and exact C4 contested peer diagnostics)', () => {
    const plain = createPublishedP2Executor(root), v1Owned = createPublishedP2Executor(root, {capability: v1Capability}), owned = createPublishedP2Executor(root, {capability});
    const released = JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8')).candidates.filter(c => c.publication === 'released');
    const ALLOWED_NEG_RESULTS = new Set(['DOES_NOT_APPLY', 'EXCLUDED']);
    const ALLOWED_NEG_CONVENTIONS = new Set(['SCOPE-1', 'EX-1']);
    const ALLOWED_NEG_KEYS = new Set(['MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG', 'MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL']);
    // Scope009 C4 contract I1 requires uniform actual authority evaluation of
    // contested Mệnh WAVE/Pha Quan R2 rows. The full literal witness corpus
    // has exactly these three references to the same chart, with one raw peer
    // result change only. I2-I5 still require transitive clean co-release.
    const c4Keys = new Set(['P2M3:pha_quan:menh:02#pos_solo','P2M3:pha_quan:menh:03#pos_solo','P2M3:pha_quan:menh:24a#pos_contested']);
    const c4Seen = new Set();
    const C4_UNIT = 'P2M3:pha_quan:menh:26', C4_PEER = 'P2M3:pha_quan:menh:24a';
    assert.ok(activeDecisions(capability).has('MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01'));
    let compared = 0, scope008Settled = 0, directCompared = 0;
    assert.equal(released.length, 1593);
    assert.equal(DECLARED.reduce((sum, id) => sum + witnesses(id).length, 0), 52);
    for (const id of DECLARED) for (const w of witnesses(id)) {
        const chart = normalizedChartOf({...w.cast, name: ''});
        // Preparation is chart-only and does not grant authority. Use independent
        // opaque prepared contexts for the three real executors, scoped to this
        // exact witness (no cross-chart or cross-authority reused handles).
        const preparedPlain = plain.prepare(chart), preparedV1 = v1Owned.prepare(chart), preparedOwned = owned.prepare(chart);
        for (const prepared of [preparedPlain, preparedV1, preparedOwned]) assert.equal(prepared.valid, true);
        assert.equal(new Set([preparedPlain.handle, preparedV1.handle, preparedOwned.handle]).size, 3);
        const directParityWitness = compared === 0;
        for (const c of released) {
            const unitId = Buffer.from(c.candidateId.slice(4), 'base64url').toString();
            const plainRow = plain(chart, unitId, 'COMPUTED', {preparedChart: preparedPlain});
            const v1Row = v1Owned(chart, unitId, 'COMPUTED', {preparedChart: preparedV1});
            const ownedRow = owned(chart, unitId, 'COMPUTED', {preparedChart: preparedOwned});
            // One complete real witness covers every released identity and every
            // named executor family on the original independent unprepared path.
            // This is additional, not a sample substituted for the cross product.
            if (directParityWitness) {
                assert.deepEqual(plainRow, plain(chart, unitId, 'COMPUTED'), `prepared plain parity: ${unitId}`);
                assert.deepEqual(v1Row, v1Owned(chart, unitId, 'COMPUTED'), `prepared v1 parity: ${unitId}`);
                assert.deepEqual(ownedRow, owned(chart, unitId, 'COMPUTED'), `prepared combined parity: ${unitId}`);
                directCompared++;
            }
            assert.deepEqual(v1Row, plainRow, `v1-only ${unitId} on ${id} ${w.id}`);
            const settlement = ownedRow?.domainContracts?.details?.p2ConventionSettlement;
            if (settlement) {
                // Scope-008 negative-only settlement on undeclared non-Menh P2 units: never lifts APPLIES/UNRESOLVED, only clears SCOPE-1/EX-1 on DOES_NOT_APPLY/EXCLUDED
                assert.ok(ALLOWED_NEG_RESULTS.has(plainRow.result), `${unitId} plain result must be negative`);
                assert.equal(ownedRow.result, plainRow.result, `${unitId} result must not change`);
                assert.equal(ownedRow.domainContracts.lifted, false, `${unitId} must never lift undeclared unit`);
                assert.ok(Array.isArray(settlement.cleared) && settlement.cleared.length > 0, `${unitId} cleared conventions non-empty`);
                assert.ok(settlement.cleared.every(cv => ALLOWED_NEG_CONVENTIONS.has(cv)), `${unitId} only SCOPE-1/EX-1 cleared`);
                assert.ok(Array.isArray(settlement.keys) && settlement.keys.length > 0 && settlement.keys.every(k => ALLOWED_NEG_KEYS.has(k)), `${unitId} only Scope-008 neg keys`);
                const clearedSet = new Set(settlement.cleared);
                assert.deepEqual(ownedRow.conventions, plainRow.conventions.filter(cv => !clearedSet.has(cv)), `${unitId} remaining conventions exact`);
                const {domainContracts: _dc, conventions: _oc, ...ownedRest} = ownedRow;
                const {conventions: _pc, ...plainRest} = plainRow;
                assert.deepEqual(ownedRest, plainRest, `${unitId} all other fields byte-identical`);
                scope008Settled++;
            } else if (unitId === C4_UNIT && c4Keys.has(`${id}#${w.id}`)) {
                assert.deepEqual(w.cast, {day:3,month:6,year:1964,hour:22,gender:-1});
                assert.equal(plainRow.result, 'CONTESTED');
                assert.equal(ownedRow.result, 'CONTESTED', 'authority reevaluation must not itself lift the unit');
                assert.equal(plainRow.intrinsicResult, 'APPLIES');
                assert.equal(ownedRow.intrinsicResult, 'APPLIES');
                const actualPeer = ownedRow.peers[3], originalPeer = plainRow.peers[3];
                assert.equal(actualPeer.relationId, 'W1-1-008');
                assert.equal(actualPeer.unitId, C4_PEER);
                assert.equal(actualPeer.peerEffect, 'LIVE_PEER');
                assert.equal(actualPeer.availability, 'EVALUATED');
                assert.equal(actualPeer.live, true);
                assert.equal(actualPeer.relationType, 'contradicts');
                assert.equal(originalPeer.result, 'UNRESOLVED');
                assert.equal(actualPeer.result, 'APPLIES_UNDER_CONVENTION');
                const normalizedDiagnostic = structuredClone(ownedRow);
                normalizedDiagnostic.peers[3].result = 'UNRESOLVED';
                assert.deepEqual(normalizedDiagnostic, plainRow, 'exact single raw peer leaf; all other fields remain identical');
                assert.deepEqual(ownedRow, owned(chart,unitId,'COMPUTED',{underDecision:true,preparedChart:preparedOwned}), 'same genuine authority path under explicit decision evaluation');
                if (c4Seen.size === 0) {
                    const trace = defaultV3Release.interpretIdentified({...w.cast,name:''},{starId:'pha_quan',palaceId:'menh'});
                    assert.equal(trace.traceStatus,'COMPLETE');
                    assert.ok(trace.undetermined.some(x=>x.unitId===C4_UNIT),'exact contested witness remains undetermined at the real committed gateway');
                    assert.ok(!trace.served.some(x=>x.unitId===C4_UNIT),'raw peer authority must not create one-sided public serving');
                    assert.ok(!trace.served.some(x=>x.unitId===C4_PEER),'opposing peer also remains blocked on this chart');
                }
                c4Seen.add(`${id}#${w.id}`);
            } else {
                assert.deepEqual(ownedRow, plainRow, `${unitId} on ${id} ${w.id}`);
            }
            compared++;
        }
        // underDecision without a capability fails closed on both routes.
        assert.equal(plain(chart, id, 'COMPUTED', {underDecision: true}), null);
        assert.equal(plain(chart, id, 'COMPUTED', {underDecision: true, preparedChart: preparedPlain}), null);
        // An invalid prepared context cannot yield a row. A fabricated opaque
        // handle is rejected by the cross-wave inspector, not interpreted.
        // Genuine internal handles deliberately carry their own chart snapshot;
        // the API does not claim to reject a different genuine chart's handle.
        for (const executor of [plain, v1Owned, owned]) {
            assert.equal(executor(chart, id, 'COMPUTED', {preparedChart: {valid: false, handle: null}}), null);
            assert.throws(() => executor(chart, id, 'COMPUTED', {preparedChart: {valid: true, handle: {kind: 'v3-chart-context'}}}), /P2_UNPREPARED_INTEGRATION/);
        }
    }
    assert.equal(compared, 52 * 1593);
    assert.equal(directCompared, 1593);
    assert.deepEqual([...c4Seen].sort(), [...c4Keys].sort());
    assert.ok(compared > 400);
    assert.ok(scope008Settled > 0, 'at least one undeclared non-Menh witness settles under Scope-008');
});

test('committed runtime: every AUTHORITY_V2-cited released record is served exactly on its APPLIES engine-cast witnesses at the reviewed v2 base, never with the lane off', () => {
    const artifactText = fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8');
    // The default runtime (both production pins) and the lane-off control on the same committed inputs and artifact.
    const on = createV3ReleaseRuntime(inputs, artifactText, {root});
    const laneOff = createV3ReleaseRuntime(inputs, artifactText, {root, domainAuthority: () => v1Capability});
    const releasedRows = JSON.parse(artifactText).candidates.filter(c => c.publication === 'released');
    // P2 AUTHORITY_V2 units use witness-inputs.json; M3:menh:thai_duong:02a is exercised by v3DualAuthorityThaiDuong.test.mjs;
    // P2BR G2 / disputed / NOD units without research/*/witness-inputs.json are exercised by v3WaveABCServed.integration.test.mjs;
    // TAT_ACH_WHB_UNIT_IDS (P2:vu_khuc:tat_ach:1): v3-p2-wave-h-br-units/witness-inputs.json was generated by raw Kleene search-witnesses.mjs
    // (using role instead of id) and at Thin/Tuat carries overlay ["閑"] (OVERLAY_PENDING_QBR01A in maskedUnresolved), so runtime fail-closed
    // withholding holds until Q-BR-01a or EX-1 masked-unresolved handling is adopted.
    // SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS: Wave 7.1 supporting witnesses are exercised in supportingToanThuSupCtxW7.test.mjs.
    // SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS: Tier-1 W26 supporting witnesses are exercised in tier1W26.test.mjs & regimeAndHttpAcceptance.test.mjs.
    const NO_WITNESS_INPUTS_P2 = new Set([...P2BR_G2_UNIT_IDS, ...P2BR_DISPUTED_COHORTS_UNIT_IDS, ...NOD_WAVE_UNIT_IDS, ...TAT_ACH_WHB_UNIT_IDS, ...SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS, ...SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS, ...SUPPORTING_LEVELC_UNIT_IDS, ...TU_TUC_CM2_UNIT_IDS, ...MAJOR_COMPLETION_UNIT_IDS, 'P2:tu_vi:quan_loc:1', 'P2:that_sat:quan_loc:1', 'P2:thai_am:quan_loc:1']);
    const ids = V3_COMMITTED_V2_CITED.map(t => Buffer.from(t.slice(4), 'base64url').toString()).filter(id => id.startsWith('P2:') && !NO_WITNESS_INPUTS_P2.has(id));
    assert.equal(ids.length, 47, 'all existing legacy witness-packet units retained');
    const CONVENTION_DECIDED = new Set(['P2:thien_tuong:tai_bach:2#opposite_only_tail_star', 'P2:thien_tuong:tai_bach:3#opposite_only_tail_star']);
    // Witnesses from each unit's research packet; the latest source successor packet (*-r2) replaces its base packet's cases for that unit.
    const research = fileURLToPath(new URL('../../docs/knowledge/research/', import.meta.url));
    const byUnit = new Map(ids.map(id => [id, new Map()]));
    for (const d of fs.readdirSync(research).sort()) {
        const f = `${research}${d}/witness-inputs.json`;
        if (!fs.existsSync(f)) continue;
        for (const c of JSON.parse(fs.readFileSync(f, 'utf8')).cases ?? []) {
            if (!byUnit.has(c.unitId) || !c.input) continue;
            const packets = byUnit.get(c.unitId);
            if (!packets.has(d)) packets.set(d, []);
            packets.get(d).push(c);
        }
    }
    let positives = 0, negatives = 0;
    for (const id of ids) {
        const packets = byUnit.get(id), names = [...packets.keys()];
        const chosen = names.filter(n => /-r\d+$/.test(n)).at(-1) ?? (names.length === 1 ? names[0] : null);
        assert.ok(chosen, `${id}: one witness packet (${names.join(', ')})`);
        const row = releasedRows.find(c => c.candidateId === tokenOf(id));
        assert.ok(row, `${id} released`);
        const [, starId, palaceId] = id.split(':'), selection = {starId, palaceId};
        const mine = dto => dto.interpretations.filter(i => i.paragraphs[0] === row.publicContent.paragraphs[0]);
        let unitPositives = 0;
        for (const c of packets.get(chosen)) {
            const input = {...c.input, name: ''};
            // The two Thien Tuong / Tai Bach positives that hold only under the opposite-palace convention are a decisive convention:
            // never served (fail closed), as in p2Decisions2Served.integration.test.mjs CONVENTION_DECIDED.
            const expectServed = c.expected === 'APPLIES' && !CONVENTION_DECIDED.has(c.id);
            const got = mine(on.interpret(input, selection));
            assert.equal(got.length, expectServed ? 1 : 0, `${c.id} (${c.expected}) on the committed runtime`);
            if (expectServed) { assert.equal(got[0].applicability, 'APPLIES'); unitPositives++; positives++; } else negatives++;
            assert.equal(mine(laneOff.interpret(input, selection)).length, 0, `${c.id} not served with the v2 lane off`);
        }
        assert.ok(unitPositives >= 1, `${id} served on at least one APPLIES witness`);
    }
    assert.equal(positives + negatives, 369, 'all legacy witness-packet cases retained');
    assert.ok(positives >= ids.length && negatives > positives, `${positives} positives, ${negatives} negatives`);
    // Gate 1 Stage 1A Quan Lộc r2 successors: witnesses live under docs/engineering/release-preparation/quan-loc-*-1-r2-units/.
    for (const [uid, relFile] of [
        ['P2:that_sat:quan_loc:1', 'docs/engineering/release-preparation/quan-loc-that-sat-1-r2-units/quan-loc-that-sat-1-units-r2.json'],
        ['P2:thai_am:quan_loc:1', 'docs/engineering/release-preparation/quan-loc-thai-am-1-r2-units/quan-loc-thai-am-1-units-r2.json'],
    ]) {
        const row = releasedRows.find(c => c.candidateId === tokenOf(uid));
        assert.ok(row, `${uid} released`);
        const [, starId, palaceId] = uid.split(':');
        const selection = {starId, palaceId};
        const unit = JSON.parse(fs.readFileSync(new URL(`../../${relFile}`, import.meta.url), 'utf8')).units[0];
        let servedPos = 0;
        for (const w of unit.witnesses) {
            const input = {...w.cast, name: ''};
            const expectServed = w.expected === 'APPLIES_UNDER_CONVENTION';
            const gotOn = on.interpret(input, selection).interpretations.filter(i => i.paragraphs[0] === row.publicContent.paragraphs[0]);
            const gotOff = laneOff.interpret(input, selection).interpretations.filter(i => i.paragraphs[0] === row.publicContent.paragraphs[0]);
            assert.equal(gotOn.length, expectServed ? 1 : 0, `${uid} ${w.role} (${w.expected}) on committed runtime`);
            assert.equal(gotOff.length, 0, `${uid} ${w.role} must not serve with v2 lane off`);
            if (expectServed) servedPos += 1;
        }
        assert.ok(servedPos >= 1, `${uid} served on at least one r2 positive witness`);
    }
    // W11-3 Stage 1B EXP-4 explicit supporting-star units: positive witnesses live in exp4-review-packet.v1.json.
    const exp4Packet = JSON.parse(fs.readFileSync(new URL('../../docs/engineering/release-preparation/supporting-toan-thu-explicit-exp4-context-1/exp4-review-packet.v1.json', import.meta.url), 'utf8'));
    for (const cand of exp4Packet.candidates) {
        const uid = cand.unitId;
        const row = releasedRows.find(c => c.candidateId === tokenOf(uid));
        assert.ok(row, `${uid} released`);
        const [, starId, palaceId] = uid.split(':');
        const selection = {starId, palaceId};
        let servedPos = 0;
        for (const [label, w] of Object.entries(cand.witnesses)) {
            const input = {...w.birth, name: ''};
            // P2:ta_phu:no_boc:2 positiveKy carries maskedUnresolved reason OPPOSITE_ONLY in domainContracts.reasons,
            // so servedUnderDecision intentionally fails closed (undetermined / not_evaluable).
            const isMaskedReasonHold = uid === 'P2:ta_phu:no_boc:2' && label === 'positiveKy';
            const expectServed = w.expectedDecision === 'APPLIES_UNDER_CONVENTION' && !isMaskedReasonHold;
            const gotOn = on.interpret(input, selection).interpretations.filter(i => i.paragraphs[0] === row.publicContent.paragraphs[0]);
            const gotOff = laneOff.interpret(input, selection).interpretations.filter(i => i.paragraphs[0] === row.publicContent.paragraphs[0]);
            assert.equal(gotOn.length, expectServed ? 1 : 0, `${uid} ${label} (${w.expectedDecision}) on committed runtime`);
            assert.equal(gotOff.length, 0, `${uid} ${label} must not serve with v2 lane off`);
            if (expectServed) servedPos += 1;
        }
        assert.ok(servedPos >= 1, `${uid} served on at least one EXP-4 positive witness`);
    }
    // Phase 10E/11C/12C later supporting registrations use source-backed
    // literal witnesses and a deterministic ENGINE_CAST corpus rather than
    // the older witness-inputs.json format. Keep the exact 56 separately
    // released IDs in this test and check their real lane-off counterparts.
    const laterHeld = new Set(['P2:loc_ton:tu_tuc:2', 'P2:linh_tinh:phuc_duc:3', 'P2:van_khuc:tai_bach:3', 'P2:van_khuc:tai_bach:4']);
    const laterIds = [...SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,
        ...SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS];
    assert.equal(laterIds.length, 60);
    assert.equal(new Set(laterIds).size, 60);
    const laterReleased = laterIds.filter(id => !laterHeld.has(id));
    assert.equal(laterReleased.length, 56);
    const laterSet = new Set(laterReleased);
    for (const id of laterIds) {
        const token = tokenOf(id), declared = packet.records.find(r => r.starId === token);
        assert.ok(declared?.editorialDefinition.servedUnder?.decisions.length, id);
        assert.equal(releasedRows.some(c => c.candidateId === token), !laterHeld.has(id), id);
        assert.equal(V3_COMMITTED_V2_CITED.includes(token), !laterHeld.has(id), id);
    }
    // Literal real positive controls in phase10eM2SupRev83.test.mjs and
    // phase12cCombo58AndSupTail.test.mjs; preserve the latter's negative and
    // UNRESOLVED controls with the same lane-off comparisons.
    const birth = (day, month, year, hour, gender = 1) => ({day, month, year, hour, gender});
    const laterPositive = new Map([
        ['P2:ta_phu:tai_bach:3', birth(5, 5, 1970, 12)],
        ['P2:huu_bat:tai_bach:3', birth(5, 5, 1970, 12)],
        ['P2:huu_bat:phuc_duc:2', birth(9, 2, 1970, 12)],
        ['P2:huu_bat:phuc_duc:3', birth(1, 1, 1970, 4)],
        ['P2:van_xuong:thien_di:2', birth(9, 4, 1970, 2)],
        ['P2:van_khuc:thien_di:2', birth(5, 6, 1970, 8)],
        ['P2:van_khuc:thien_di:3', birth(1, 1, 1970, 2)],
        ['P2:ta_phu:thien_di:2', birth(1, 1, 1970, 8)],
        ['P2:huu_bat:thien_di:2', birth(9, 3, 1970, 0)],
        ['P2:ta_phu:tu_tuc:4', birth(24, 6, 1972, 14)],
        ['P2:ta_phu:tu_tuc:5', birth(18, 2, 1970, 14)],
        ['P2:loc_ton:tu_tuc:3', birth(6, 2, 1970, 6)],
        ['P2:van_xuong:tat_ach:3', birth(8, 3, 1970, 4)],
        ['P2:linh_tinh:phuc_duc:4', birth(3, 2, 1991, 18)],
    ]);
    const selectionOf = id => {
        const [, starId, palaceId] = id.split(':');
        return {starId, palaceId};
    };
    const laterNegative = new Map();
    const need = new Set(laterReleased.filter(id => !laterPositive.has(id)));
    assert.equal(need.size, 42);
    // Same exact deterministic cast corpus as phase11cSupportingJ2.test.mjs,
    // skipping uncertain civil dates rather than falsely claiming COMPUTED.
    // For each unit discover one real positive and one host-absent negative.
    for (let year = 1970; year <= 1981 && (need.size || laterNegative.size < laterSet.size); year++) {
        for (let month = 1; month <= 12 && (need.size || laterNegative.size < laterSet.size); month++) {
            for (let hour = 0; hour < 24 && (need.size || laterNegative.size < laterSet.size); hour += 2) {
                const input = birth(((year * 7 + month * 5 + (hour / 2) * 3) % 28) + 1, month, year, hour);
                if (convertB3(input).calendar?.certainty !== 'COMPUTED') continue;
                const cast = normalizedChartCastOf({...input, name: ''});
                if (!cast?.chart?.ok) continue;
                const placements = new Set(cast.chart.palaces.flatMap(p => p.stars.map(s => s.starId + ':' + p.functionId)));
                const groups = new Map();
                for (const id of laterReleased) {
                    const selection = selectionOf(id), cell = selection.starId + ':' + selection.palaceId;
                    if (!placements.has(cell)) {
                        if (!laterNegative.has(id)) laterNegative.set(id, input);
                    } else if (need.has(id)) groups.set(cell, selection);
                }
                if (!groups.size) continue;
                const prepared = on.prepareCast(cast);
                for (const selection of groups.values()) {
                    const trace = on.interpretCastIdentified(cast, 'COMPUTED', selection, prepared);
                    assert.equal(trace.traceStatus, 'COMPLETE');
                    for (const served of trace.served) {
                        if (!need.has(served.unitId)) continue;
                        const row = releasedRows.find(c => c.candidateId === tokenOf(served.unitId));
                        assert.equal(served.contentDigest, row.contentDigest);
                        laterPositive.set(served.unitId, input);
                        need.delete(served.unitId);
                    }
                }
            }
        }
    }
    assert.deepEqual([...need], [], 'every P11C released unit requires a real positive cast');
    assert.deepEqual([...laterPositive.keys()].sort(), [...laterSet].sort());
    assert.deepEqual([...laterNegative.keys()].sort(), [...laterSet].sort());
    const compareLater = (id, input, expectServed) => {
        assert.equal(convertB3(input).calendar?.certainty, 'COMPUTED', id);
        const selection = selectionOf(id), row = releasedRows.find(c => c.candidateId === tokenOf(id));
        const gotOn = on.interpretIdentified({...input, name: ''}, selection);
        const gotOff = laneOff.interpretIdentified({...input, name: ''}, selection);
        assert.equal(gotOn.traceStatus, 'COMPLETE', id);
        assert.equal(gotOff.traceStatus, 'COMPLETE', id);
        const matches = gotOn.served.filter(r => r.unitId === id);
        assert.equal(matches.length, expectServed ? 1 : 0, `${id} on`);
        if (expectServed) {
            assert.equal(gotOn.response.availability, 'released', id);
            assert.equal(matches[0].contentDigest, row.contentDigest, id);
            assert.ok(gotOn.response.interpretations.some(item => {
                const {applicability, provenance, ...content} = item;
                return applicability === 'APPLIES' && isDeepStrictEqual(content, row.publicContent)
                    && isDeepStrictEqual(provenance, row.provenance);
            }), `${id} full exact served DTO`);
        }
        assert.equal(gotOff.served.filter(r => r.unitId === id).length, 0, `${id} lane off`);
        assert.ok(gotOff.response.interpretations.every(item => item.paragraphs[0] !== row.publicContent.paragraphs[0]), `${id} lane-off prose`);
    };
    for (const id of laterReleased) {
        compareLater(id, laterPositive.get(id), true);
        compareLater(id, laterNegative.get(id), false);
    }
    for (const id of SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS.filter(id => !laterHeld.has(id))) {
        compareLater(id, birth(20, 1, 1970, 0), false);
    }
    compareLater('P2:ta_phu:tu_tuc:4', birth(28, 11, 1973, 14), false);
    console.log('56 later P10E/11C/12C supporting units: exact positive and negative on/off runtime witnesses');
    console.log(`AUTHORITY_V2-cited records served on the committed runtime: ${ids.length} units, ${positives} APPLIES witnesses served, ${negatives} non-APPLIES witnesses not served`);
});

test('OD-QBR01A-01 narrowed Option B: P2:vu_khuc:tat_ach:1 serves live at Thin/Tuat without sisha and stays not_evaluable with sisha', () => {
    const sel = {starId: 'vu_khuc', palaceId: 'tat_ach'};
    for (const [inp, branchId] of [
        [{day: 15, month: 12, year: 1989, hour: 6, gender: -1}, 5],
        [{day: 3, month: 12, year: 1984, hour: 18, gender: -1}, 11],
    ]) {
        const chart = normalizedChartOf({...inp, name: ''});
        assert.equal(chart.palaces.find(p => p.functionId === 'tat_ach').branchId, branchId);
        const out = defaultV3Release.interpret(inp, sel);
        assert.equal(out.availability, 'released');
        assert.equal(out.interpretations.length, 1);
        assert.equal(Object.keys(out.interpretations[0]).length, 14, 'explicit_rule DTO stays 14-key');
        assert.equal(Object.hasOwn(out.interpretations[0], 'regime'), false);
    }
    for (const [inp, branchId] of [
        [{year: 1983, month: 4, day: 25, hour: 14, gender: -1}, 5],
        [{year: 1980, month: 3, day: 25, hour: 0, gender: -1}, 11],
    ]) {
        const chart = normalizedChartOf({...inp, name: ''});
        assert.equal(chart.palaces.find(p => p.functionId === 'tat_ach').branchId, branchId);
        const out = defaultV3Release.interpret(inp, sel);
        assert.equal(out.availability, 'not_evaluable');
        assert.deepEqual(out.interpretations, []);
    }
});

test('v3Runtime canonical cell precedence & regime=derived_rule: explicit_rule suppresses derived_rule across APPLIES, EXCLUDED/DOES_NOT_APPLY, and UNRESOLVED; derived-only cell serves regime=derived_rule', () => {
    const artifact = JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8'));
    const template = artifact.candidates.find(c => c.publication === 'released');
    const birth = {day: 15, month: 12, year: 1989, hour: 6, gender: -1};
    const chart = normalizedChartOf({...birth, name: ''});
    const hostPalace = chart.palaces.find(p => p.functionId === 'tat_ach');
    assert.ok(hostPalace.stars.some(s => s.starId === 'vu_khuc'));

    const explicitUnitId = 'P2:vu_khuc:tat_ach:90';
    const derivedUnitId = 'P2:vu_khuc:tat_ach:91';
    const derivedDecision = 'MDC-LEVELC/1#OD-SUP-DERIVED-01';
    const baseContent = {
        ...template.publicContent,
        starId: 'vu_khuc',
        palace: 'tat_ach',
        cohostStarIds: [],
    };
    const explicitRecord = {
        candidateId: tokenOf(explicitUnitId),
        publication: 'released',
        contentDigest: 'a'.repeat(64),
        publicContent: {...baseContent, paragraphs: ['SYN_EXPLICIT_RULE_PARAGRAPH']},
        provenance: template.provenance,
    };
    const derivedRecord = {
        candidateId: tokenOf(derivedUnitId),
        publication: 'released',
        contentDigest: 'b'.repeat(64),
        publicContent: {...baseContent, paragraphs: ['SYN_DERIVED_RULE_PARAGRAPH']},
        provenance: template.provenance,
        servedUnder: {decisions: [derivedDecision], adoptionRecordSha256: 'c'.repeat(64)},
    };
    const liftedDerivedRow = {
        unitId: derivedUnitId,
        result: 'APPLIES_UNDER_CONVENTION',
        conventions: [],
        domainContracts: {
            authorityMode: COMBINED_AUTHORITY_MODE,
            adopted: true,
            simulated: false,
            lifted: true,
            flags: [],
            reasons: [],
            decisions: [derivedDecision],
        },
    };

    // 1a. Historical MDC-LEVELC/1 negative control (genuine pre-Scope-006 v2 base fd6c5e1a):
    // APPLIES, DOES_NOT_APPLY, EXCLUDED, and UNRESOLVED all suppress derived_rule.
    const v1OnlyCap = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759');
    assert.equal(activeDecisions(v1OnlyCap).has('MDC-LEVELC/1#OD-SUP-DERIVED-01'), true);
    assert.equal(activeDecisions(v1OnlyCap).has('MDC-LEVELC/2#OD-SUP-FALLBACK-01'), false);
    for (const [explicitResult, expectedAvailability, expectedParagraphs] of [
        ['APPLIES', 'released', ['SYN_EXPLICIT_RULE_PARAGRAPH']],
        ['DOES_NOT_APPLY', 'no_applicable', []],
        ['EXCLUDED', 'no_applicable', []],
        ['UNRESOLVED', 'not_evaluable', []],
    ]) {
        let derivedEvaluated = false;
        const interp = createV3Interpreter([explicitRecord, derivedRecord], {
            root,
            capability: v1OnlyCap,
            executorFactory: () => (_c, uid) => {
                if (uid === derivedUnitId) {
                    derivedEvaluated = true;
                    return liftedDerivedRow;
                }
                return {unitId: explicitUnitId, result: explicitResult, conventions: []};
            },
        });
        const res = interp.interpret(birth, {starId: 'vu_khuc', palaceId: 'tat_ach'});
        assert.equal(derivedEvaluated, false, `derived_rule must not evaluate under MDC-LEVELC/1 when explicit_rule exists (${explicitResult})`);
        assert.equal(res.availability, expectedAvailability);
        assert.deepEqual(res.interpretations.map(x => x.paragraphs[0]), expectedParagraphs);
        if (res.interpretations.length === 1) {
            assert.equal(Object.keys(res.interpretations[0]).length, 14);
            assert.equal(Object.hasOwn(res.interpretations[0], 'regime'), false);
        }
    }

    // 1b. Active MDC-LEVELC/2 mixed cell: APPLIES, EXCLUDED, and UNRESOLVED suppress derived fallback; convention-free DOES_NOT_APPLY serves derived_fallback
    for (const [explicitResult, expectDerivedEval, expectedAvailability, expectedParagraphs, expectedRegime] of [
        ['APPLIES', false, 'released', ['SYN_EXPLICIT_RULE_PARAGRAPH'], undefined],
        ['DOES_NOT_APPLY', true, 'released', ['SYN_DERIVED_RULE_PARAGRAPH'], 'derived_fallback'],
        ['EXCLUDED', false, 'no_applicable', [], undefined],
        ['UNRESOLVED', false, 'not_evaluable', [], undefined],
    ]) {
        let derivedEvaluated = false;
        const interp = createV3Interpreter([explicitRecord, derivedRecord], {
            root,
            capability,
            executorFactory: () => (_c, uid) => {
                if (uid === derivedUnitId) {
                    derivedEvaluated = true;
                    return liftedDerivedRow;
                }
                return {unitId: explicitUnitId, result: explicitResult, conventions: []};
            },
        });
        const res = interp.interpret(birth, {starId: 'vu_khuc', palaceId: 'tat_ach'});
        assert.equal(derivedEvaluated, expectDerivedEval, `MDC-LEVELC/2 derivedEvaluated mismatch for (${explicitResult})`);
        assert.equal(res.availability, expectedAvailability);
        assert.deepEqual(res.interpretations.map(x => x.paragraphs[0]), expectedParagraphs);
        if (res.interpretations.length === 1) {
            assert.equal(res.interpretations[0].regime, expectedRegime);
            assert.equal(Object.keys(res.interpretations[0]).length, expectedRegime ? 15 : 14);
        }
    }

    // 2. Derived-only cell: serves 15-key DTO with regime === 'derived_rule' when lifted, no_applicable on DOES_NOT_APPLY, not_evaluable on UNRESOLVED
    for (const [row, expectedAvailability] of [
        [liftedDerivedRow, 'released'],
        [{unitId: derivedUnitId, result: 'DOES_NOT_APPLY', conventions: []}, 'no_applicable'],
        [{unitId: derivedUnitId, result: 'UNRESOLVED', conventions: []}, 'not_evaluable'],
    ]) {
        const derivedOnly = createV3Interpreter([derivedRecord], {
            root,
            capability,
            executorFactory: () => () => row,
        });
        const res = derivedOnly.interpret(birth, {starId: 'vu_khuc', palaceId: 'tat_ach'});
        assert.equal(res.availability, expectedAvailability);
        if (expectedAvailability === 'released') {
            assert.equal(res.interpretations.length, 1);
            assert.equal(Object.keys(res.interpretations[0]).length, 15);
            assert.equal(res.interpretations[0].regime, 'derived_rule');
            assert.equal(res.interpretations[0].paragraphs[0], 'SYN_DERIVED_RULE_PARAGRAPH');
        } else {
            assert.deepEqual(res.interpretations, []);
        }
    }

    // 3. Level-C basis source constant & extended supporting V3_DECISION_FOR_BLOCKER pins
    const basisRaw = fs.readFileSync(new URL(`../../${SUPPORTING_LEVELC_BASIS_SOURCE.path}`, import.meta.url), 'utf8');
    assert.equal(basisRaw.includes('\r'), false);
    assert.equal(basisRaw.trimEnd().split('\n').length, 79);
    assert.equal(V3_DECISION_FOR_BLOCKER['MDC-D3/1#L-10'].adoptionRecord, 'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json');
    assert.equal(V3_DECISION_FOR_BLOCKER['MDC-P2SETS/1#P2-HAO'].adoptionRecord, 'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json');
    assert.equal(V3_DECISION_FOR_BLOCKER['MDC-P2SETS/1#P2-KONG'].adoptionRecord, 'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json');
});

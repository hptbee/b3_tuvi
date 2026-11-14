// Records served under an owner-adopted domain decision (INTERPRETATION_F_PUBLIC_GATEWAY.md, "Served under an owner-adopted
// decision"). Real engine casts, the real owner capability from the pinned accepted base, and SYNTHETIC in-memory approvals of the
// declared records (the eleven D-8a ones and Thien Co 03a under D-8; never written). Undeclared records must behave exactly as before.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readV3Inputs, readV3Text, deriveV3Release, V3_LIBRARY} from '../scripts/buildV3Release.mjs';
import {servedUnderOf} from '../src/knowledge/v3Release/v3Inputs.js';
import {createV3ReleaseRuntime, createV3Interpreter, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE} from '../src/knowledge/v3Release/v3Runtime.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {tokenOf, DECISIONS2_UNIT_IDS, BATCH_E_DECISION_UNIT_IDS, BATCH_F_DECISION_UNIT_IDS, BATCH_G_DECISION_UNIT_IDS, BATCH_H_DECISION_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';
import {inspectAuthority, activeDecisions} from '../src/knowledge/semantics/domainContracts/authority.js';
import {createSimulatedAdoption} from '../src/knowledge/semantics/domainContracts/simulation.js';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_UNSERVED} from './fixtures/v3CommittedRelease.mjs';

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
const capability = loadPublishedDomainAuthority(root);
const inputs = readV3Inputs();
const packet = JSON.parse(inputs.packet);
const synthetic = () => {
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, {approve: DECLARED.map(tokenOf)});
    const {artifact} = deriveV3Release(texts);
    return {texts, artifactText: JSON.stringify(artifact)};
};

test('authority: the pinned accepted base yields exactly the owner D-8a and D-8 (D8-REG) decisions; every failure is a null capability', () => {
    const report = inspectAuthority(capability);
    assert.equal(report.mode, 'OWNER_ADOPTION');
    assert.equal(report.adopted, true);
    assert.equal(report.trustedBaseRevision, V3_DOMAIN_AUTHORITY_BASE);
    assert.deepEqual([...activeDecisions(capability)].sort(), [D8REG, D8A].sort());
    const outside = fs.mkdtempSync(fileURLToPath(new URL('../../.b3/', import.meta.url)) + 'no-repo-');
    try {
        assert.equal(loadPublishedDomainAuthority(outside), null, 'not a repository');
    } finally { fs.rmSync(outside, {recursive: true, force: true}); }
    assert.equal(loadPublishedDomainAuthority(root, Date.now(), '0'.repeat(40)), null, 'unknown base revision');
    assert.equal(loadPublishedDomainAuthority(root, Date.now(), 'HEAD'), null, 'a symbolic base is refused');
    // An earlier accepted base that does not carry the adoption record: no decision, so no capability.
    assert.equal(loadPublishedDomainAuthority(root, Date.now(), '7957930652239e5a18b902e44f3afea771c46c8d'), null);
    // The previous pin (D-8a only, before #430) still yields D-8a alone: D8-REG is honoured only from a base that carries its record.
    assert.deepEqual([...activeDecisions(loadPublishedDomainAuthority(root, Date.now(), 'b2fe16ff473ddc32d0e680a6d1e5101077cd2efb'))], [D8A]);
});

test('declaration: each declared record carries exactly its own cohort decision in its digest-bound editorial definition', () => {
    const pins = JSON.parse(fs.readFileSync(new URL('../src/knowledge/semantics/domainContracts/adoptionPins.json', import.meta.url), 'utf8'));
    for (const id of DECLARED) {
        const r = packet.records.find(x => x.starId === tokenOf(id)), {decision, pin} = cohortOf(id);
        assert.deepEqual(r.editorialDefinition.servedUnder, {decisions: [decision], adoptionRecordSha256: pins[pin]}, id);
    }
    assert.equal(cohortOf('M3:menh:thien_co:03a').decision, D8REG, 'Thien Co 03a is declared under D-8 (D8-REG), not D8A-SOLO');
    assert.equal(pins[1], '6508046bcb5d804df1484e788991f0a24b8a4e1dca6e4ae2ab1a93356c6b97e3');
    // No other record declares anything.
    assert.deepEqual(packet.records.filter(r => r.editorialDefinition.servedUnder && !DECISIONS2_UNIT_IDS.includes(r.definition.unitId) && !BATCH_E_DECISION_UNIT_IDS.includes(r.definition.unitId) && !BATCH_F_DECISION_UNIT_IDS.includes(r.definition.unitId) && !BATCH_G_DECISION_UNIT_IDS.includes(r.definition.unitId) && !BATCH_H_DECISION_UNIT_IDS.includes(r.definition.unitId)).map(r => r.definition.unitId).sort(), [...DECLARED].sort()); // decisions-2 palace units: p2Decisions2Served.integration.test.mjs; batch E: p2BatchEServed.integration.test.mjs; batch F: p2BatchFServed.integration.test.mjs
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
    const releasedRows = JSON.parse(artifactText).candidates.filter(c => c.publication === 'released'), released = releasedRows.length;
    // Eleven of the twelve declared records are released; M3:menh:that_sat:19 is withheld by its OD-PP-1 commissioned rejection.
    const releasedDeclared = DECLARED.filter(id => releasedRows.some(c => c.candidateId === tokenOf(id)));
    assert.deepEqual(DECLARED.filter(id => !releasedDeclared.includes(id)), ['M3:menh:that_sat:19']);
    // The real pinned base (merge of #430) carries D-8a and D-8 S1/S2: every released declared record, Thien Co 03a (D8-REG) included, is authorized.
    assert.deepEqual([...activeDecisions(capability)].sort(), [D8REG, D8A].sort());
    // Released records citing AUTHORITY_V2 decisions are never served while V3_DOMAIN_AUTHORITY_V2_BASE is null.
    const unservedV2 = V3_COMMITTED_UNSERVED.filter(id => releasedRows.some(c => c.candidateId === id));
    assert.deepEqual(unservedV2, [...V3_COMMITTED_UNSERVED], 'every listed unserved record is released in the artifact');
    assert.equal(on.releasedCount(), released - unservedV2.length);
    // The previous pin (D-8a only) still drops the D8-REG record: it is honoured only from a base that carries its adoption record.
    const prior = createV3ReleaseRuntime(inputs, artifactText, {root, domainAuthority: (r, n) => loadPublishedDomainAuthority(r, n, 'b2fe16ff473ddc32d0e680a6d1e5101077cd2efb')});
    assert.equal(prior.releasedCount(), released - unservedV2.length - 1);
    // Without the capability the declared records are dropped, so no selection becomes undetermined because of them.
    assert.equal(off.releasedCount(), released - unservedV2.length - releasedDeclared.length);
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
    const run = (row, cap = capability) => createV3Interpreter([declared], {root, capability: cap, executorFactory: () => (chart, unitId, cert, opts) => {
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
    assert.equal(run(good, null).availability, 'not_evaluable', 'no capability');
    assert.equal(run(good, createSimulatedAdoption()).availability, 'not_evaluable', 'simulated capability');
    assert.equal(run({...good, result: 'DOES_NOT_APPLY', domainContracts: {...meta, lifted: false}}).availability, 'no_applicable');
});

test('identity: undeclared released records give byte-identical rows with and without the owner capability on every declared witness cast', () => {
    const plain = createPublishedP2Executor(root), owned = createPublishedP2Executor(root, {capability});
    const released = JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8')).candidates.filter(c => c.publication === 'released');
    let compared = 0;
    for (const id of DECLARED) for (const w of witnesses(id)) {
        const chart = normalizedChartOf({...w.cast, name: ''});
        for (const c of released) {
            const unitId = Buffer.from(c.candidateId.slice(4), 'base64url').toString();
            assert.deepEqual(owned(chart, unitId, 'COMPUTED'), plain(chart, unitId, 'COMPUTED'), `${unitId} on ${id} ${w.id}`);
            compared++;
        }
        // underDecision without a capability fails closed.
        assert.equal(plain(chart, id, 'COMPUTED', {underDecision: true}), null);
    }
    assert.ok(compared > 400);
});

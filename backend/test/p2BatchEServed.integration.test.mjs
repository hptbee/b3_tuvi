// Batch E palace cohorts (*-e-cohort, research packets docs/knowledge/research/v3-p2-batch-e-units): end to end on real engine casts.
// Same SIMULATED main base as p2Decisions2Served.integration.test.mjs: a local clone with refs/remotes/origin/main moved to HEAD, the real
// trusted-base adapters, v1 at the production pin and the AUTHORITY_V2 lane at HEAD (V3_DOMAIN_AUTHORITY_V2_BASE stays null in production).
// SYNTHETIC in-memory approvals of the batch-E records stand in for reviews (never written).
//  - READY_PENDING_DECISION units (servedUnder the v2 P2-SETS record) serve exactly on their intrinsic APPLIES witnesses under the combined
//    capability, and never with no capability or with the v2 lane off.
//  - The four presence-only READY units serve exactly on their APPLIES witnesses whatever the capability.
// This proves nothing about the committed artifact: there eleven batch-E digests are RELEASED on recorded AI reviews (the eight
// decision-gated ones unserved while the v2 lane is off); the five rejected digests are replaced by their r2 same-ID source successors:
// two approved and released (Vu Khuc No Boc:1 served, Thien Dong No Boc:3 unserved while the v2 lane is off), three rejected (AI_REJECTED).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readV3Inputs, deriveV3Release, V3_LIBRARY} from '../scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE} from '../src/knowledge/v3Release/v3Runtime.js';
import {BATCH_E_UNIT_IDS, BATCH_E_DECISION_UNIT_IDS, tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {activeDecisions} from '../src/knowledge/semantics/domainContracts/authority.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RELEASED} from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const KEYS = ['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-JI', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-RECIPROCAL'];

function simulatedMain(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-batch-e-main-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], {stdio: 'pipe'});
    const head = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: dir, encoding: 'utf8'}).trim();
    execFileSync('git', ['update-ref', 'refs/remotes/origin/main', head], {cwd: dir});
    return {v1Only: loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE), combined: loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, head)};
}

test('batch E: every unit serves exactly on its APPLIES engine-cast witnesses; decision-gated units only under the v2 lane', (t) => {
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, null, 'production keeps the v2 lane off');
    const sim = simulatedMain(t);
    assert.ok(sim.combined && sim.v1Only);
    for (const k of KEYS) { assert.ok(activeDecisions(sim.combined).has(k), k); assert.ok(!activeDecisions(sim.v1Only).has(k), `${k} off with the v2 lane off`); }
    const inputs = readV3Inputs(), packet = JSON.parse(inputs.packet);
    for (const id of BATCH_E_UNIT_IDS) {
        const r = packet.records.find(x => x.starId === tokenOf(id));
        assert.equal(Boolean(r.editorialDefinition.servedUnder), BATCH_E_DECISION_UNIT_IDS.includes(id), `${id} servedUnder`);
    }
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, {approve: BATCH_E_UNIT_IDS.map(tokenOf)});
    const artifactText = JSON.stringify(deriveV3Release(texts).artifact);
    const on = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => sim.combined});
    const off = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => null});
    const v1Lane = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => sim.v1Only});
    // Witnesses: the batch-E packet, with the five same-ID source successors (r2) replacing their superseded base units' witnesses.
    const load = p => JSON.parse(fs.readFileSync(`${root}docs/knowledge/research/${p}/witness-inputs.json`, 'utf8')).cases;
    const r2 = load('v3-p2-batch-e-units-r2'), replaced = new Set(r2.map(c => c.unitId));
    assert.deepEqual([...replaced].sort(), ['P2:liem_trinh:huynh_de:3', 'P2:thien_dong:no_boc:2', 'P2:thien_dong:no_boc:3', 'P2:vu_khuc:dien_trach:3', 'P2:vu_khuc:no_boc:1']);
    const w = {cases: [...load('v3-p2-batch-e-units').filter(c => !replaced.has(c.unitId)), ...r2]};
    const served = new Set();
    let positives = 0, negatives = 0;
    for (const c of w.cases) {
        assert.ok(BATCH_E_UNIT_IDS.includes(c.unitId), c.id);
        const record = packet.records.find(r => r.starId === tokenOf(c.unitId));
        const [, starId, palaceId] = c.unitId.split(':');
        const mine = dto => dto.interpretations.filter(i => i.paragraphs[0] === record.publicContent.paragraphs[0]);
        const input = {...c.input, name: ''}, selection = {starId, palaceId};
        const gated = BATCH_E_DECISION_UNIT_IDS.includes(c.unitId);
        const got = mine(on.interpret(input, selection));
        if (c.expected === 'APPLIES') {
            assert.equal(got.length, 1, `${c.id} served`);
            const {applicability, provenance, ...content} = got[0];
            assert.equal(applicability, 'APPLIES'); assert.ok(provenance); assert.deepEqual(content, record.publicContent);
            served.add(c.unitId); positives++;
        } else { assert.equal(got.length, 0, `${c.id} (${c.expected}) not served`); negatives++; }
        const expectOff = !gated && c.expected === 'APPLIES' ? 1 : 0;
        assert.equal(mine(off.interpret(input, selection)).length, expectOff, `${c.id} with no capability`);
        assert.equal(mine(v1Lane.interpret(input, selection)).length, expectOff, `${c.id} with the v2 lane off`);
    }
    assert.deepEqual([...served].sort(), [...BATCH_E_UNIT_IDS].sort());
    assert.equal(positives, BATCH_E_UNIT_IDS.length);
    assert.ok(negatives > positives * 4);
});

test('batch E: the committed artifact releases exactly the approved batch-E digests; the others are withheld (rejected, or a REVISIONS-20 text successor with no decision)', () => {
    const {artifact, evaluation} = deriveV3Release(readV3Inputs());
    const REVISED = ['P2:vu_khuc:dien_trach:3', 'P2:liem_trinh:huynh_de:3']; // REVISIONS-20 text successors of rejected digests, no decision yet
    for (const id of BATCH_E_UNIT_IDS) {
        const c = artifact.candidates.find(x => x.candidateId === tokenOf(id)), reasons = evaluation.records.find(r => r.starId === tokenOf(id)).reasons;
        if (V3_COMMITTED_RELEASED.includes(tokenOf(id))) { assert.equal(c.publication, 'released', id); assert.deepEqual(reasons, [], id); }
        else { assert.equal(c.publication, 'withheld', id); assert.deepEqual(reasons, [REVISED.includes(id) ? 'AI_NO_DECISION' : 'AI_REJECTED'], id); }
    }
    assert.equal(BATCH_E_UNIT_IDS.filter(id => V3_COMMITTED_RELEASED.includes(tokenOf(id))).length, 13);
});

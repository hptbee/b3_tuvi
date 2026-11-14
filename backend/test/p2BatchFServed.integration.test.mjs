// Batch F palace cohorts (*-f-cohort, research packets docs/knowledge/research/v3-p2-batch-f-units): end to end on real engine casts.
// Same SIMULATED main base as p2BatchEServed.integration.test.mjs: a local clone with refs/remotes/origin/main moved to HEAD, the real
// trusted-base adapters, v1 at the production pin and the AUTHORITY_V2 lane at HEAD (V3_DOMAIN_AUTHORITY_V2_BASE stays null in production).
// SYNTHETIC in-memory approvals of the batch-F records stand in for reviews (never written).
//  - READY_PENDING_DECISION units (servedUnder the v2 P2-SETS record) serve exactly on their intrinsic APPLIES witnesses under the combined
//    capability, and never with no capability or with the v2 lane off.
//  - The two presence-only READY units (Tham Lang / Phu The) serve exactly on their APPLIES witnesses whatever the capability.
// This proves nothing about the committed artifact: there the six approved batch-F digests are RELEASED on recorded AI reviews (all
// decision-gated, so unserved while the v2 lane is off) and the four rejected ones are released on their approved REVISIONS-22 text successors (the Tham Lang / Phu The pair served, the
// Pha Quan / Tu Tuc pair unserved while the v2 lane is off).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readV3Inputs, deriveV3Release, V3_LIBRARY} from '../scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE} from '../src/knowledge/v3Release/v3Runtime.js';
import {BATCH_F_UNIT_IDS, BATCH_F_DECISION_UNIT_IDS, tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {activeDecisions} from '../src/knowledge/semantics/domainContracts/authority.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RELEASED} from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const KEYS = ['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA'];

function simulatedMain(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-batch-f-main-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], {stdio: 'pipe'});
    const head = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: dir, encoding: 'utf8'}).trim();
    execFileSync('git', ['update-ref', 'refs/remotes/origin/main', head], {cwd: dir});
    return {v1Only: loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE), combined: loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, head)};
}

test('batch F: every unit serves exactly on its APPLIES engine-cast witnesses; decision-gated units only under the v2 lane', (t) => {
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, null, 'production keeps the v2 lane off');
    const sim = simulatedMain(t);
    assert.ok(sim.combined && sim.v1Only);
    for (const k of KEYS) { assert.ok(activeDecisions(sim.combined).has(k), k); assert.ok(!activeDecisions(sim.v1Only).has(k), `${k} off with the v2 lane off`); }
    const inputs = readV3Inputs(), packet = JSON.parse(inputs.packet);
    for (const id of BATCH_F_UNIT_IDS) {
        const r = packet.records.find(x => x.starId === tokenOf(id));
        assert.equal(Boolean(r.editorialDefinition.servedUnder), BATCH_F_DECISION_UNIT_IDS.includes(id), `${id} servedUnder`);
    }
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, {approve: BATCH_F_UNIT_IDS.map(tokenOf)});
    const artifactText = JSON.stringify(deriveV3Release(texts).artifact);
    const on = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => sim.combined});
    const off = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => null});
    const v1Lane = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => sim.v1Only});
    const w = JSON.parse(fs.readFileSync(`${root}docs/knowledge/research/v3-p2-batch-f-units/witness-inputs.json`, 'utf8'));
    const served = new Set();
    let positives = 0, negatives = 0;
    for (const c of w.cases) {
        assert.ok(BATCH_F_UNIT_IDS.includes(c.unitId), c.id);
        const record = packet.records.find(r => r.starId === tokenOf(c.unitId));
        const [, starId, palaceId] = c.unitId.split(':');
        const mine = dto => dto.interpretations.filter(i => i.paragraphs[0] === record.publicContent.paragraphs[0]);
        const input = {...c.input, name: ''}, selection = {starId, palaceId};
        const gated = BATCH_F_DECISION_UNIT_IDS.includes(c.unitId);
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
    assert.deepEqual([...served].sort(), [...BATCH_F_UNIT_IDS].sort());
    assert.ok(positives >= BATCH_F_UNIT_IDS.length);
    assert.ok(negatives > positives * 3);
});

// Main landing stage 1: the REVISIONS-22 text successors of the four rejected batch-F units land in stage 2, so those four units sit at
// their rejected first digests (WITHHELD, AI_REJECTED) here.
const STAGE_2_TEXT_SUCCESSORS = ['P2:tham_lang:phu_the:1', 'P2:tham_lang:phu_the:2', 'P2:pha_quan:tu_tuc:1', 'P2:pha_quan:tu_tuc:2'];
test('batch F: the committed artifact releases the six approved first digests; the four rejected units are withheld until their text successors land', () => {
    const {artifact, evaluation} = deriveV3Release(readV3Inputs());
    for (const id of BATCH_F_UNIT_IDS) {
        const c = artifact.candidates.find(x => x.candidateId === tokenOf(id)), reasons = evaluation.records.find(r => r.starId === tokenOf(id)).reasons;
        if (STAGE_2_TEXT_SUCCESSORS.includes(id)) { assert.equal(c.publication, 'withheld', id); assert.deepEqual(reasons, ['AI_REJECTED'], id); assert.ok(!V3_COMMITTED_RELEASED.includes(tokenOf(id)), id); continue; }
        assert.equal(c.publication, 'released', id); assert.deepEqual(reasons, [], id); assert.ok(V3_COMMITTED_RELEASED.includes(tokenOf(id)), id);
    }
    assert.ok(STAGE_2_TEXT_SUCCESSORS.every(id => BATCH_F_UNIT_IDS.includes(id)));
    assert.deepEqual(artifact.candidates.filter(c => c.publication === 'released').map(c => c.candidateId), [...V3_COMMITTED_RELEASED]);
});

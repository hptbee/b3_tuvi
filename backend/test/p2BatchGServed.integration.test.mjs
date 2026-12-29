// Batch G palace cohorts (*-g-cohort, research packets docs/knowledge/research/v3-p2-batch-g-units): end to end on real engine casts.
// Same SIMULATED main base as p2BatchFServed.integration.test.mjs: a local clone with refs/remotes/origin/main moved to HEAD, the real
// trusted-base adapters, v1 and the AUTHORITY_V2 lane at their production pins (V3_DOMAIN_AUTHORITY_V2_BASE, merge 048371b3 of #854; earlier d539bf6e #606, 8bb26890 #530).
// SYNTHETIC in-memory approvals of the batch-G records stand in for reviews (never written).
//  - The two READY_PENDING_DECISION units (Thiên Phủ / Quan Lộc, Tử Vi / Tử Tức; servedUnder the v2 P2-SETS record) serve exactly on
//    their intrinsic APPLIES witnesses under the combined capability, and never with no capability or with the v2 lane off.
//  - The two presence-only READY units (Thiên Lương / Quan Lộc) serve exactly on their APPLIES witnesses whatever the capability.
// This proves nothing about the committed artifact: there the two Thiên Lương digests are RELEASED on recorded AI approvals (presence-only,
// served) and the Thiên Phủ / Quan Lộc and Tử Vi / Tử Tức units, rejected at their first digests, are RELEASED on their approved REVISIONS-23
// text successors (AUTHORITY_V2-cited, unserved while the v2 lane is off).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readV3Inputs, deriveV3Release, V3_LIBRARY} from '../scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE} from '../src/knowledge/v3Release/v3Runtime.js';
import {SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS} from './fixtures/supportingContextualRelease.mjs';
import {BATCH_G_UNIT_IDS, BATCH_G_DECISION_UNIT_IDS, tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {activeDecisions} from '../src/knowledge/semantics/domainContracts/authority.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RELEASED, V3_COMMITTED_UNSERVED, V3_COMMITTED_V2_CITED} from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const KEYS = ['MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-KONG'];

function simulatedMain(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-batch-g-main-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], {stdio: 'pipe'});
    const head = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: dir, encoding: 'utf8'}).trim();
    execFileSync('git', ['update-ref', 'refs/remotes/origin/main', head], {cwd: dir});
    // v1Only: the lane-off control (explicit null v2 base); combined: the production pins, v2 at the reviewed V3_DOMAIN_AUTHORITY_V2_BASE.
    return {v1Only: loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null), combined: loadPublishedDomainAuthority(dir, Date.now())};
}

test('batch G: every unit serves exactly on its APPLIES engine-cast witnesses; decision-gated units only under the v2 lane', (t) => {
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, 'a4d1dd919f99771bd0484d9f01517e79edc9de9e', 'production v2 lane at the reviewed base');
    const sim = simulatedMain(t);
    assert.ok(sim.combined && sim.v1Only);
    for (const k of KEYS) { assert.ok(activeDecisions(sim.combined).has(k), k); assert.ok(!activeDecisions(sim.v1Only).has(k), `${k} off with the v2 lane off`); }
    const inputs = readV3Inputs(), packet = JSON.parse(inputs.packet);
    for (const id of BATCH_G_UNIT_IDS) {
        const r = packet.records.find(x => x.starId === tokenOf(id));
        assert.equal(Boolean(r.editorialDefinition.servedUnder), BATCH_G_DECISION_UNIT_IDS.includes(id), `${id} servedUnder`);
    }
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, {approve: BATCH_G_UNIT_IDS.map(tokenOf)});
    const artifactText = JSON.stringify(deriveV3Release(texts).artifact);
    const on = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => sim.combined});
    const off = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => null});
    const v1Lane = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => sim.v1Only});
    const w = JSON.parse(fs.readFileSync(`${root}docs/knowledge/research/v3-p2-batch-g-units/witness-inputs.json`, 'utf8'));
    const served = new Set();
    let positives = 0, negatives = 0;
    for (const c of w.cases) {
        assert.ok(BATCH_G_UNIT_IDS.includes(c.unitId), c.id);
        const record = packet.records.find(r => r.starId === tokenOf(c.unitId));
        const [, starId, palaceId] = c.unitId.split(':');
        const mine = dto => dto.interpretations.filter(i => i.paragraphs[0] === record.publicContent.paragraphs[0]);
        const input = {...c.input, name: ''}, selection = {starId, palaceId};
        const gated = BATCH_G_DECISION_UNIT_IDS.includes(c.unitId);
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
    assert.deepEqual([...served].sort(), [...BATCH_G_UNIT_IDS].sort());
    assert.equal(positives, BATCH_G_UNIT_IDS.length * 2, 'both seats of every pair');
    assert.ok(negatives > positives * 2);
});

test('batch G: the committed artifact releases all four batch-G units: the two Thiên Lương units and the two REVISIONS-23 text successors', () => {
    const {artifact, evaluation} = deriveV3Release(readV3Inputs());
    for (const id of BATCH_G_UNIT_IDS) {
        const c = artifact.candidates.find(x => x.candidateId === tokenOf(id)), reasons = evaluation.records.find(r => r.starId === tokenOf(id)).reasons;
        assert.equal(c.publication, 'released', id); assert.deepEqual(reasons, [], id); assert.ok(V3_COMMITTED_RELEASED.includes(tokenOf(id)), id);
        // Decision-gated units (servedUnder AUTHORITY_V2) are served only through the v2 lane (unserved with it off); presence-only units
        // are always served. At the reviewed v2 base no batch-G unit is unserved.
        assert.equal(V3_COMMITTED_V2_CITED.includes(tokenOf(id)), BATCH_G_DECISION_UNIT_IDS.includes(id), `${id} v2-cited iff decision-gated`);
        assert.ok(!V3_COMMITTED_UNSERVED.includes(tokenOf(id)), `${id} served at the reviewed v2 base`);
    }
    assert.deepEqual([...BATCH_G_DECISION_UNIT_IDS].sort(), ['P2:thien_phu:quan_loc:1', 'P2:tu_vi:tu_tuc:1']);
    assert.deepEqual(artifact.candidates.filter(c => c.publication === 'released').map(c => c.candidateId), [...V3_COMMITTED_RELEASED]);
    assert.equal(V3_COMMITTED_RELEASED.length, 646 + SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.length, 'includes Wave A/B/C, Wave 5-7.2, isolated that_sat:19, tu_tuc:cu_mon:2, Phase B1-B3, Phase 4 P3/EXP-1/EXP-23, W10-C/W11-3/W12-1/W12-3/W13-1, Phase 8B (+14), Phase 9C-K1 (+21), Phase 9C-K2 (+46), Phase 9D+9E-04 (+5 P3 +2 supporting), Phase 10E-M1+10F (+46 major +2 P3), Phase 10E-M2+10E-02 (+53 major +9 supporting), Phase 11C (+42 supporting), Phase 11B (+33 major), Phase 12B (+48 major) promotions, and all committed supporting contextual units');
});

// Batch H palace cohorts (*-h-cohort, research packets docs/knowledge/research/v3-p2-batch-h-units): end to end on real engine casts.
// Same SIMULATED main base as p2BatchGServed.integration.test.mjs: a local clone with refs/remotes/origin/main moved to HEAD, the real
// trusted-base adapters, v1 at the production pin and the AUTHORITY_V2 lane at HEAD (V3_DOMAIN_AUTHORITY_V2_BASE stays null in production).
// SYNTHETIC in-memory approvals of the batch-H records stand in for reviews (never written).
//  - Both units are READY_PENDING_DECISION (servedUnder the v2 P2-SETS record: P2-SISHA for Thái Âm / Phụ Mẫu, P2-J2-604 for
//    Thiên Cơ / Tử Tức). They serve exactly on their intrinsic APPLIES witnesses under the combined capability, and never with no
//    capability or with the v2 lane off. The Dần seat of Thiên Cơ / Thái Âm (R-GRADE gate) is never served.
//  - Thiên Cơ / Tử Tức :7 is registered with its cell dispute CSI-D-032 (structural_impossible_branch, disclosure only) admitted by the
//    published palace dispute closure (p2Palaces.js; PUBLISHED_PALACES_CLOSURE_RECEIPT.md).
// The committed artifact RELEASES Thái Âm / Phụ Mẫu :6 on its recorded AI approval; it cites AUTHORITY_V2 and stays unserved while the v2
// lane is off (V3_COMMITTED_UNSERVED). Thiên Cơ / Tử Tức :7 (rejected at e1a4c906; REVISIONS-24 text successor) is WITHHELD (AI_NO_DECISION). The frozen REF001 units of the same clauses
// stay unregistered.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readV3Inputs, deriveV3Release, V3_LIBRARY} from '../scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE} from '../src/knowledge/v3Release/v3Runtime.js';
import {BATCH_H_UNIT_IDS, BATCH_H_DECISION_UNIT_IDS, V3_UNIT_IDS, tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {activeDecisions} from '../src/knowledge/semantics/domainContracts/authority.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RELEASED, V3_COMMITTED_UNSERVED} from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const KEYS = ['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-SISHA'];

function simulatedMain(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-batch-h-main-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], {stdio: 'pipe'});
    const head = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: dir, encoding: 'utf8'}).trim();
    execFileSync('git', ['update-ref', 'refs/remotes/origin/main', head], {cwd: dir});
    return {v1Only: loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE), combined: loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, head)};
}

test('batch H: every unit serves exactly on its APPLIES engine-cast witnesses, only under the v2 lane', (t) => {
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, null, 'production keeps the v2 lane off');
    const sim = simulatedMain(t);
    assert.ok(sim.combined && sim.v1Only);
    for (const k of KEYS) { assert.ok(activeDecisions(sim.combined).has(k), k); assert.ok(!activeDecisions(sim.v1Only).has(k), `${k} off with the v2 lane off`); }
    const inputs = readV3Inputs(), packet = JSON.parse(inputs.packet);
    assert.deepEqual([...BATCH_H_DECISION_UNIT_IDS], [...BATCH_H_UNIT_IDS]);
    for (const id of BATCH_H_UNIT_IDS) assert.ok(packet.records.find(x => x.starId === tokenOf(id)).editorialDefinition.servedUnder, `${id} servedUnder`);
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, {approve: BATCH_H_UNIT_IDS.map(tokenOf)});
    const artifactText = JSON.stringify(deriveV3Release(texts).artifact);
    const on = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => sim.combined});
    const off = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => null});
    const v1Lane = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => sim.v1Only});
    const w = JSON.parse(fs.readFileSync(`${root}docs/knowledge/research/v3-p2-batch-h-units/witness-inputs.json`, 'utf8'));
    const served = new Set();
    let positives = 0, negatives = 0;
    for (const c of w.cases) {
        assert.ok(BATCH_H_UNIT_IDS.includes(c.unitId), c.id);
        const record = packet.records.find(r => r.starId === tokenOf(c.unitId));
        const [, starId, palaceId] = c.unitId.split(':');
        const mine = dto => dto.interpretations.filter(i => i.paragraphs[0] === record.publicContent.paragraphs[0]);
        const input = {...c.input, name: ''}, selection = {starId, palaceId};
        const got = mine(on.interpret(input, selection));
        if (c.expected === 'APPLIES') {
            assert.equal(got.length, 1, `${c.id} served`);
            const {applicability, provenance, ...content} = got[0];
            assert.equal(applicability, 'APPLIES'); assert.ok(provenance); assert.deepEqual(content, record.publicContent);
            served.add(c.unitId); positives++;
        } else { assert.equal(got.length, 0, `${c.id} (${c.expected}) not served`); negatives++; }
        assert.equal(mine(off.interpret(input, selection)).length, 0, `${c.id} with no capability`);
        assert.equal(mine(v1Lane.interpret(input, selection)).length, 0, `${c.id} with the v2 lane off`);
    }
    assert.deepEqual([...served].sort(), [...BATCH_H_UNIT_IDS].sort());
    assert.equal(positives, 3, 'both Phụ Mẫu seats and the ungated Tử Tức seat (Thân)');
    assert.ok(w.cases.some(c => c.role === 'grade_seat' && c.facts.branchId === 3 && c.expected === 'UNRESOLVED'), 'the gated Dần seat is a witness');
    assert.ok(negatives > positives * 2);
});

test('batch H: the committed artifact releases Phụ Mẫu :6 (unserved while the v2 lane is off) and holds Tử Tức :7 (REVISIONS-24 text successor of its rejected digest) WITHHELD with no decision; the REF001 units are not registered', () => {
    const {artifact, evaluation} = deriveV3Release(readV3Inputs());
    assert.deepEqual([...BATCH_H_UNIT_IDS], ['P2:thai_am:phu_mau:6', 'P2:thien_co:tu_tuc:7']);
    const released = 'P2:thai_am:phu_mau:6', withheld = 'P2:thien_co:tu_tuc:7';
    {
        const c = artifact.candidates.find(x => x.candidateId === tokenOf(released)), reasons = evaluation.records.find(r => r.starId === tokenOf(released)).reasons;
        assert.equal(c.publication, 'released', released); assert.deepEqual(reasons, [], released); assert.ok(V3_COMMITTED_RELEASED.includes(tokenOf(released)), released);
        assert.ok(V3_COMMITTED_UNSERVED.includes(tokenOf(released)), `${released} unserved while the v2 lane is off`);
    }
    {
        const c = artifact.candidates.find(x => x.candidateId === tokenOf(withheld)), reasons = evaluation.records.find(r => r.starId === tokenOf(withheld)).reasons;
        assert.equal(c.publication, 'withheld', withheld); assert.deepEqual(reasons, ['AI_NO_DECISION'], withheld); assert.ok(!V3_COMMITTED_RELEASED.includes(tokenOf(withheld)), withheld);
    }
    for (const id of ['P2:thai_am:phu_mau:5', 'P2:thien_co:tu_tuc:5']) assert.ok(!V3_UNIT_IDS.includes(id), id);
    assert.deepEqual(artifact.candidates.filter(c => c.publication === 'released').map(c => c.candidateId), [...V3_COMMITTED_RELEASED]);
});

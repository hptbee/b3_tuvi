// Bounded source/identity tests and real ENGINE_CAST HTTP. Synthetic review
// permission is in memory only; unlike proposal tests, dispatch is the REAL published executor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readV3Inputs, V3_LIBRARY, deriveV3Release, readV3Text} from '../scripts/buildV3Release.mjs';
import {deriveV3Packet, derivePreparedPalaceCohort} from '../src/knowledge/v3Release/v3Inputs.js';
import {V3_UNIT_IDS, PREPARED_PALACE_UNIT_IDS, tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {defaultV3Release, createV3ReleaseRuntime} from '../src/knowledge/v3Release/v3Runtime.js';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {createApp} from '../src/app.js';
import {buildV3Bundle} from '../../scripts/release/prepare-ai-review.mjs';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RELEASED_DIGESTS} from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const id = 'P2:that_sat:thien_di:5', token = tokenOf(id);
const inputs = readV3Inputs(), records = JSON.parse(inputs.packet).records;
const record = records.find(r => r.starId === token);
const witnesses = JSON.parse(fs.readFileSync(root + 'docs/engineering/release-preparation/p2-palaces-cohort-2/witnesses.authored.json')).cases.filter(c => c.unitId === id);
// The prepared (base) digest was rejected; REVISIONS-7 revised its text to the released digest.
const digest = '0e0ee7bbf792b2a03c7a81b823ec72954d5b44a1ed9a94d87a78c3198b69f67b';
const releasedDigest = 'd708352c83f481145c62b9ee1a6b403e2852ebc3d5333da2f48699f1ef76707e';

test('exactly one prepared record registers; all four prepared digests and existing releases are preserved', () => {
    assert.equal(inputs.revisionProblem, null);
    assert.deepEqual(PREPARED_PALACE_UNIT_IDS, [id]);
    const prepared = ['p2-palaces-cohort-1', 'p2-palaces-cohort-2'].flatMap(c => derivePreparedPalaceCohort(p => readV3Text(root, p), c).records);
    assert.deepEqual(prepared.map(r => r.contentDigest), [
        '9512372165d9ac8985fe969dc60467e33ceec3cf0048af1a7267b815c8b284dc',
        '4103cbdeef4af8ba5065183fda98912a36c05e3f1889f784574494cec321a1a5',
        '38cbf3b4193d4a57f1f764024c376e5978714df7a29e2a59463ac649b7893407', digest
    ]);
    // Only the Vietnamese editorial text and its derived identity differ from the prepared record.
    assert.deepEqual(record.definition, prepared[3].definition);
    assert.equal(record.contentDigest, releasedDigest);
    assert.equal(record.sourceRevision, prepared[3].sourceRevision);
    assert.equal(prepared[3].sourceRevision, '747dc7fb497bc3e639efe81e75b57383314281a3ed1edf94a09f9bf6f08ee460');
    assert.deepEqual(prepared.slice(0, 3).map(r => V3_UNIT_IDS.includes(r.definition.unitId)), [false, false, false]);
    const {artifact, evaluation} = deriveV3Release(inputs);
    assert.equal(artifact.candidates.length, 157); // +4 batch-G palace units (all WITHHELD); +10 batch-F palace units (all WITHHELD); +16 batch-E palace units (all WITHHELD); +10 decisions-2 palace units (all WITHHELD); plus the Huynh De batch-2 That Sat unit; plus the five Tat Ach batch-1 units; plus the No Boc batch-2 unit; plus the two Quan Loc batch-3 pair units; // plus the four Thien Di batch-2 solo openings; plus the two Huynh De batch-1 units; plus the Dien Trach batch-3 unit; plus the five Tu Tuc and four Phu Mau batch-1 units; plus the two Dien Trach batch-1 units; plus the four Phuc Duc batch-2 units; plus the four Phu The batch-1 units; plus Thien Co 03a (D8-REG), Thien Phu / Tai Bach 2, the four Thien Di and the four No Boc batch-1 units
    assert.deepEqual(Object.fromEntries(artifact.candidates.filter(c => c.publication === 'released').map(c => [c.candidateId, c.contentDigest])), V3_COMMITTED_RELEASED_DIGESTS);
    assert.deepEqual(evaluation.records.find(r => r.starId === token).reasons, []);
    assert.deepEqual(JSON.parse(inputs.aiLedger).entries.find(e => e.starId === token).aiVerification.map(d => [d.decision, d.profileId, d.reviewedDigest]),
        [['rejected', 'claude-opus-editorial', digest], ['approved', 'claude-opus-editorial', releasedDigest]]);
});

test('canonical bundle is exact, intact and approved at the released digest; siblings and tampered sources cannot register', () => {
    const b = buildV3Bundle(token, {root});
    assert.equal(b.contentDigest, releasedDigest);
    assert.deepEqual(b.definition, record.definition);
    assert.ok(b.citations.every(c => !c.unavailable));
    assert.equal(b.currentEvaluation.checks.integrity, true);
    assert.equal(b.currentEvaluation.checks.aiVerification, true);
    assert.deepEqual(b.currentEvaluation.reasons, []);
    for (const other of ['P2:thai_am:phu_mau:5', 'P2:cu_mon:dien_trach:3', 'P2:that_sat:thien_di:2']) assert.throws(() => buildV3Bundle(tokenOf(other), {root}), /not intact/);
    const cohort = 'docs/engineering/release-preparation/p2-palaces-cohort-2/candidates.authored.json';
    for (const file of [cohort, 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json']) {
        const changed = deriveV3Packet(p => p === file ? readV3Text(root, p) + ' ' : readV3Text(root, p));
        assert.equal(changed.packet, null, file);
    }
    let unsafeRead = false;
    assert.throws(() => derivePreparedPalaceCohort(p => {
        if (p === '/etc/passwd') {unsafeRead = true; throw Error('outside source scope');}
        if (p === 'docs/knowledge/research/contextual-stars-v2/SPECS.json') {
            const data = JSON.parse(readV3Text(root, p)); data.sources.J2.path = '/etc/passwd'; return JSON.stringify(data);
        }
        return readV3Text(root, p);
    }, 'p2-palaces-cohort-2'));
    assert.equal(unsafeRead, false);
});

test('real canonical executor preserves source positive, negative, exclusion and convention outcomes', () => {
    const execute = createPublishedP2Executor(root);
    assert.equal(witnesses.length, 4);
    for (const c of witnesses) assert.equal(execute(normalizedChartOf(c.input), id, 'COMPUTED').result, c.expected, c.id);
    assert.deepEqual(record.definition.lineage.relations, [], 'no natural CONTESTED peer is fabricated');
    assert.ok(record.definition.exclusion);
    assert.ok(record.definition.conventions.length);
    assert.ok(record.definition.lineage.unit.notComputable.length);
});

async function host(t, runtime) {
    const server = createApp({v3Release: runtime, publicRateLimit: {maxRequests: 1000}}).listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {server.once('listening', resolve); server.once('error', reject);});
    t.after(() => new Promise(resolve => server.close(resolve)));
    return async input => {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`, {
            method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({input: {...input, name: 'PRIVATE_REGISTRATION_SENTINEL'}, selection: {starId: 'that_sat', palaceId: 'thien_di'}})
        });
        assert.equal(response.status, 200);
        assert.equal(response.headers.get('cache-control'), 'no-store');
        const dto = await response.json();
        assert.doesNotMatch(JSON.stringify(dto), /PRIVATE_REGISTRATION_SENTINEL|P2:|v3u-|docs\/|reviewer|sourceRevision|"op"|紫微同|武曲同/u);
        return dto;
    };
}

test('actual public API serves the approved record only for the positive cast; synthetic permission exercises real dispatch', async t => {
    const canonical = await host(t, defaultV3Release);
    for (const c of witnesses) {
        const dto = await canonical(c.input);
        if (c.role === 'positive') {
            assert.equal(dto.availability, 'released', c.id);
            const {applicability, provenance, ...content} = dto.interpretations[0];
            assert.equal(applicability, 'APPLIES'); assert.ok(provenance);
            assert.deepEqual(content, record.publicContent);
        } else assert.deepEqual(dto.interpretations, [], c.id);
    }
    const synthetic = aiFixtureTexts(V3_LIBRARY, inputs.packet, {approve: [token]});
    const {artifact} = deriveV3Release(synthetic);
    const runtime = createV3ReleaseRuntime(synthetic, JSON.stringify(artifact), {root});
    assert.equal(runtime.releasedCount(), 1, 'SYNTHETIC review only, no custom executor or file writes');
    const post = await host(t, runtime);
    for (const c of witnesses) {
        const dto = await post(c.input);
        const expected = c.role === 'positive' ? 'released' : c.role === 'negative' ? 'no_applicable' : 'not_evaluable';
        assert.equal(dto.availability, expected, c.id);
        if (expected === 'released') {
            const {applicability, provenance, ...content} = dto.interpretations[0];
            assert.equal(applicability, 'APPLIES'); assert.ok(provenance);
            assert.deepEqual(content, record.publicContent);
        } else assert.deepEqual(dto.interpretations, []);
    }
    assert.equal((await post({year: 1967, month: 7, day: 20, hour: 0, gender: 1})).availability, 'not_evaluable');
});

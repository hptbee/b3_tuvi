// Decisions-2 palace cohorts (*-d2-cohort): end to end on a SIMULATED main base. A full local clone of this checkout has
// refs/remotes/origin/main moved to HEAD (as if the pinned MDC-D3/1 L-10 and MDC-P2SETS/1 AI-delegated records were merged), and
// the real trusted-base adapter builds the capability from it. SYNTHETIC in-memory approvals of the d2 records stand in for reviews.
// Every engine-cast witness of the d2 packets is served exactly when its intrinsic result is APPLIES (Hóa Kỵ / Hao / malefic EXCLUDED
// cases are not served); without the capability nothing is served. This proves nothing about the committed artifact, where these
// records stay WITHHELD on this branch.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readV3Inputs, deriveV3Release, V3_LIBRARY} from '../scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE} from '../src/knowledge/v3Release/v3Runtime.js';
import {DECISIONS2_UNIT_IDS, tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {activeDecisions} from '../src/knowledge/semantics/domainContracts/authority.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const PACKETS = ['dien-trach', 'huynh-de', 'phu-the', 'phuc-duc', 'tai-bach', 'tat-ach', 'tu-tuc'];
// Withheld by the regression gate (certain-with-topic wording in its J2:604 notice) even when approved.
const REGRESSION_WITHHELD = ['P2:thien_tuong:tu_tuc:1'];
// Intrinsically APPLIES only under the opposite-palace convention (a decisive convention): the runtime never serves it (fail closed).
const CONVENTION_DECIDED = new Set(['P2:thien_tuong:tai_bach:2#opposite_only_tail_star', 'P2:thien_tuong:tai_bach:3#opposite_only_tail_star']);

function simulatedMainCapability(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-d2-main-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], {stdio: 'pipe'});
    const head = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: dir, encoding: 'utf8'}).trim();
    execFileSync('git', ['update-ref', 'refs/remotes/origin/main', head], {cwd: dir});
    return loadPublishedDomainAuthority(dir, Date.now(), head);
}

test('simulated main: the d2 records serve exactly on their APPLIES witnesses, never without the capability', (t) => {
    const capability = simulatedMainCapability(t);
    assert.ok(capability, 'capability on the simulated main base');
    const active = activeDecisions(capability);
    for (const k of ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']) assert.ok(active.has(k), k);
    const inputs = readV3Inputs(), packet = JSON.parse(inputs.packet);
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, {approve: DECISIONS2_UNIT_IDS.map(tokenOf)});
    const artifactText = JSON.stringify(deriveV3Release(texts).artifact);
    const on = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => capability});
    const off = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => null});
    let positives = 0, negatives = 0;
    const servedUnits = new Set();
    for (const p of PACKETS) {
        const w = JSON.parse(fs.readFileSync(`${root}docs/knowledge/research/v3-p2-${p}-units-d2/witness-inputs.json`, 'utf8'));
        for (const c of w.cases) {
            if (!DECISIONS2_UNIT_IDS.includes(c.unitId) || !c.input) continue;
            const record = packet.records.find(r => r.starId === tokenOf(c.unitId));
            const [, starId, palaceId] = c.unitId.split(':');
            const mine = dto => dto.interpretations.filter(i => i.paragraphs[0] === record.publicContent.paragraphs[0]);
            const input = {...c.input, name: ''}, selection = {starId, palaceId};
            const served = mine(on.interpret(input, selection));
            if (c.expected === 'APPLIES' && !REGRESSION_WITHHELD.includes(c.unitId) && !CONVENTION_DECIDED.has(c.id)) {
                assert.equal(served.length, 1, `${c.id} served`);
                const {applicability, provenance, ...content} = served[0];
                assert.equal(applicability, 'APPLIES'); assert.ok(provenance); assert.deepEqual(content, record.publicContent);
                positives++; servedUnits.add(c.unitId);
            } else { assert.equal(served.length, 0, `${c.id} (${c.expected}) not served`); negatives++; }
            assert.equal(mine(off.interpret(input, selection)).length, 0, `${c.id} off`);
        }
    }
    assert.deepEqual([...servedUnits].sort(), DECISIONS2_UNIT_IDS.filter(id => !REGRESSION_WITHHELD.includes(id)).sort());
    assert.ok(positives >= 9 && negatives > positives);
});


test('committed d2 cohort: accepted main pin serves the nine approved units, and older pin cannot', (t) => {
    // Unlike the synthetic-approval test above, this exercises the committed artifact and exact trusted main base.
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-d2-committed-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], {stdio: 'pipe'});
    execFileSync('git', ['update-ref', 'refs/remotes/origin/main', V3_DOMAIN_AUTHORITY_BASE], {cwd: dir});

    const authority = loadPublishedDomainAuthority(dir, Date.now());
    assert.ok(authority, 'reviewed accepted main base must grant domain capability');
    const active = activeDecisions(authority);
    for (const key of [
        'MDC-D8/1#D8-REG', 'MDC-D8A/1#D8A-SOLO',
        'MDC-D1-D6/1#D1', 'MDC-D3/1#L-10',
        'MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-KONG',
        'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-SISHA'
    ]) assert.ok(active.has(key), 'missing adopted decision ' + key);

    const inputs = readV3Inputs(V3_LIBRARY, dir);
    const artifactText = fs.readFileSync(path.join(dir, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8');
    const artifact = JSON.parse(artifactText);
    const runtime = createV3ReleaseRuntime(inputs, artifactText, {root: dir});
    const expected = DECISIONS2_UNIT_IDS.filter(id => !REGRESSION_WITHHELD.includes(id));
    const releasedTokens = new Set(artifact.candidates.filter(x => x.publication === 'released').map(x => x.candidateId));
    assert.equal(expected.length, 9);
    for (const id of expected) assert.ok(releasedTokens.has(tokenOf(id)), id + ' must be in the canonical released artifact');
    assert.equal(runtime.releasedCount(), 115, 'all 115 committed approvals must be runtime-authorized');

    // The previously accepted D-8 base excludes delegated records: no new decision can activate there.
    const prior = loadPublishedDomainAuthority(dir, Date.now(), '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
    assert.ok(prior, 'the original D-8 accepted base should still be valid');
    assert.ok(!activeDecisions(prior).has('MDC-D3/1#L-10'));
    assert.ok(!activeDecisions(prior).has('MDC-P2SETS/1#P2-HAO'));

    const approved = new Set(expected);
    const packet = JSON.parse(inputs.packet);
    let positive = 0, negative = 0;
    const witnessed = new Set();
    for (const palace of PACKETS) {
        const witnesses = JSON.parse(fs.readFileSync(path.join(dir, 'docs/knowledge/research/v3-p2-' + palace + '-units-d2/witness-inputs.json'), 'utf8'));
        for (const w of witnesses.cases) {
            if (!approved.has(w.unitId) || !w.input) continue;
            const record = packet.records.find(x => x.starId === tokenOf(w.unitId));
            assert.ok(record, 'missing committed record ' + w.unitId);
            const parts = w.unitId.split(':');
            const output = runtime.interpret({...w.input, name: ''}, {starId: parts[1], palaceId: parts[2]});
            const matching = output.interpretations.filter(x => x.paragraphs[0] === record.publicContent.paragraphs[0]);
            if (w.expected === 'APPLIES' && !CONVENTION_DECIDED.has(w.id)) {
                assert.equal(matching.length, 1, w.id + ' published only on matching chart');
                assert.equal(matching[0].applicability, 'APPLIES');
                witnessed.add(w.unitId); positive++;
            } else {
                assert.equal(matching.length, 0, w.id + ' must remain unavailable');
                negative++;
            }
        }
    }
    assert.deepEqual([...witnessed].sort(), expected.sort(), 'every new released unit needs a real-chart positive');
    assert.ok(positive >= 9 && negative > 0, 'positive and exclusion witnesses must be exercised');
});

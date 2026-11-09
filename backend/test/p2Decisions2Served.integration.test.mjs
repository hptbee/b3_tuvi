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
import {createV3ReleaseRuntime, loadPublishedDomainAuthority} from '../src/knowledge/v3Release/v3Runtime.js';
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

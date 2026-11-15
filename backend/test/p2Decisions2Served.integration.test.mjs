// Decisions-2 palace cohorts (*-d2-cohort): end to end on a SIMULATED main base. A full local clone of this checkout has
// refs/remotes/origin/main moved to HEAD (as if this branch were merged), and the real trusted-base adapters build the capability
// from it: v1 at the production pin V3_DOMAIN_AUTHORITY_BASE and the AUTHORITY_V2 lane at the production pin V3_DOMAIN_AUTHORITY_V2_BASE
// (merge 8bb26890 of #530, which carries the v2 records). The d2 records' servedUnder cites the v2 re-records of
// MDC-D3/1 L-10 and MDC-P2SETS/1 (docs/planning/adoption/v2/); the v1 lane cannot carry them: on any base that contains the
// rewritten D-1 pin edge (scripts/trust/audit-domain-history.mjs) v1 pin history is invalid and every v1 contract closes, so a v1-only
// load at HEAD yields no capability. SYNTHETIC in-memory approvals of the d2 records stand in for reviews.
// Every engine-cast witness of the d2 packets is served exactly when its intrinsic result is APPLIES (Hóa Kỵ / Hao / malefic EXCLUDED
// cases are not served); without the capability, or with the v2 lane off, nothing is served. This proves nothing about the committed
// artifact: there some d2 records are RELEASED and runtime-served through the v2 lane (fixtures/v3CommittedRelease.mjs
// V3_COMMITTED_V2_CITED; v3DomainServed.integration.test.mjs checks them on the committed runtime) and the others stay WITHHELD.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readV3Inputs, deriveV3Release, V3_LIBRARY} from '../scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE} from '../src/knowledge/v3Release/v3Runtime.js';
import {DECISIONS2_UNIT_IDS, tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {activeDecisions, decisionLanes, inspectAuthority, COMBINED_AUTHORITY_MODE, DECISION_LANES} from '../src/knowledge/semantics/domainContracts/authority.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const PACKETS = ['dien-trach', 'huynh-de', 'phu-the', 'phuc-duc', 'tai-bach', 'tat-ach', 'tu-tuc'];
// Withheld by the regression gate even when approved.
const REGRESSION_WITHHELD = []; // none: P2:thien_tuong:tu_tuc:1 is served on its REVISIONS-18 text (released; the J2:604 wording no longer trips the regression gate)
// Intrinsically APPLIES only under the opposite-palace convention (a decisive convention): the runtime never serves it (fail closed).
const CONVENTION_DECIDED = new Set(['P2:thien_tuong:tai_bach:2#opposite_only_tail_star', 'P2:thien_tuong:tai_bach:3#opposite_only_tail_star']);

function simulatedMainCapability(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-d2-main-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], {stdio: 'pipe'});
    const head = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: dir, encoding: 'utf8'}).trim();
    execFileSync('git', ['update-ref', 'refs/remotes/origin/main', head], {cwd: dir});
    return {
        // lane-off control (explicit null v2 base) on the simulated base
        v1Only: loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null),
        // v1 history read at HEAD: refused as a whole (rewritten pin history), so no capability at all
        v1AtHead: loadPublishedDomainAuthority(dir, Date.now(), head, null),
        // the production pins: v1 at V3_DOMAIN_AUTHORITY_BASE, v2 at the reviewed V3_DOMAIN_AUTHORITY_V2_BASE
        combined: loadPublishedDomainAuthority(dir, Date.now()),
        // the same v2 lane read at HEAD (same record bytes as the reviewed base)
        combinedAtHead: loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, head),
        head,
    };
}
const D2_KEYS = ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA'];

test('simulated main: the d2 records serve exactly on their APPLIES witnesses, never without the capability', (t) => {
    const sim = simulatedMainCapability(t);
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, 'd539bf6e1f1c0464b448273265ad5457e93b8864', 'production v2 lane at the reviewed base');
    assert.equal(sim.v1AtHead, null, 'v1 alone at HEAD yields no capability (rewritten v1 pin history)');
    assert.ok(sim.v1Only, 'v1 capability at the production pin on the simulated main base');
    for (const k of D2_KEYS) assert.ok(!activeDecisions(sim.v1Only).has(k), `${k} not active with the v2 lane off`);
    const capability = sim.combined;
    assert.ok(capability, 'capability on the simulated main base (v1 and v2 at their production pins)');
    const report = inspectAuthority(capability);
    assert.equal(report.mode, COMBINED_AUTHORITY_MODE); assert.equal(report.simulated, false);
    assert.equal(report.trustedBaseRevision, V3_DOMAIN_AUTHORITY_BASE); assert.equal(report.trustedBaseRevisionV2, V3_DOMAIN_AUTHORITY_V2_BASE);
    assert.equal(inspectAuthority(sim.combinedAtHead).trustedBaseRevisionV2, sim.head);
    assert.deepEqual([...activeDecisions(sim.combinedAtHead)].sort(), [...activeDecisions(capability)].sort(), 'same decisions at HEAD and at the reviewed base');
    const active = activeDecisions(capability), lanes = decisionLanes(capability);
    for (const k of D2_KEYS) { assert.ok(active.has(k), k); assert.equal(lanes[k], DECISION_LANES.V2, `${k} carried by AUTHORITY_V2`); }
    const inputs = readV3Inputs(), packet = JSON.parse(inputs.packet);
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, {approve: DECISIONS2_UNIT_IDS.map(tokenOf)});
    const artifactText = JSON.stringify(deriveV3Release(texts).artifact);
    const on = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => capability});
    const off = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => null});
    const v1Lane = createV3ReleaseRuntime(texts, artifactText, {root, domainAuthority: () => sim.v1Only});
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
            assert.equal(mine(v1Lane.interpret(input, selection)).length, 0, `${c.id} not served with the v2 lane off`);
        }
    }
    assert.deepEqual([...servedUnits].sort(), DECISIONS2_UNIT_IDS.filter(id => !REGRESSION_WITHHELD.includes(id)).sort());
    assert.ok(positives >= 9 && negatives > positives);
});

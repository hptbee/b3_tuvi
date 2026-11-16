import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readV3Text, readV3Inputs, V3_LIBRARY } from '../scripts/buildV3Release.mjs';
import { servedUnderOf } from '../src/knowledge/v3Release/v3Inputs.js';
import { createV3Interpreter, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions, inspectAuthority } from '../src/knowledge/semantics/domainContracts/authority.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = p => readV3Text(root, p);

test('M3:menh:thai_duong:02a dual-record servedUnderOf requires BOTH D-1 and D-8a', () => {
    const cohortPath = 'docs/engineering/release-preparation/menh-thai-duong-02a-cohort/candidates.authored.json';
    const cohort = JSON.parse(read(cohortPath));
    const units = JSON.parse(read('docs/knowledge/research/v3-m3-menh-wave2c-units/wave2c-units.json'));
    const u = units.units.find(x => x.unitId === 'M3:menh:thai_duong:02a');
    const c = cohort.candidates[0];
    const sources = new Map(cohort.sources.map(s => [s.id, s]));

    const resolved = servedUnderOf(read, c, u, sources);
    assert.deepEqual(resolved.decisions, ['MDC-D1-D6/1#D1', 'MDC-D8A/1#D8A-SOLO']);
    assert.equal(resolved.adoptionRecordSha256s.length, 2);

    assert.throws(() => servedUnderOf(read, { ...c, servedUnder: { ...c.servedUnder, decisions: ['MDC-D8A/1#D8A-SOLO'] } }, u, sources));
    assert.throws(() => servedUnderOf(read, { ...c, servedUnder: { ...c.servedUnder, decisions: ['MDC-D1-D6/1#D1'] } }, u, sources));
    assert.throws(() => servedUnderOf(read, { ...c, servedUnder: { ...c.servedUnder, adoptionRecordSha256s: [c.servedUnder.adoptionRecordSha256s[0], 'a'.repeat(64)] } }, u, sources));
    assert.throws(() => servedUnderOf(read, c, u, new Map([...sources].filter(([id]) => id !== 'D1-ADOPTION'))));
    assert.throws(() => servedUnderOf(read, c, u, new Map([...sources].filter(([id]) => id !== 'D8A-ADOPTION'))));
});

test('M3:menh:thai_duong:02a runtime authorization requires combined V1+V2 capability', () => {
    const { packet } = readV3Inputs(V3_LIBRARY, root);
    const rec = JSON.parse(packet).records.find(r => r.definition.unitId === 'M3:menh:thai_duong:02a');
    assert.ok(rec, 'M3:menh:thai_duong:02a present in derived packet');
    const w2c = JSON.parse(read('docs/knowledge/research/v3-m3-menh-wave2c-units/wave2c-units.json'));
    const unit = w2c.units.find(x => x.unitId === 'M3:menh:thai_duong:02a');
    const posWitness = unit.witnesses.find(w => w.kind === 'ENGINE_CAST' && w.role === 'POSITIVE');
    assert.ok(posWitness, 'POSITIVE ENGINE_CAST witness exists');

    const capBoth = loadPublishedDomainAuthority(root);
    const capV1Only = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);
    assert.equal(inspectAuthority(capBoth).mode, 'OWNER_ADOPTION_V1_V2');
    assert.ok(activeDecisions(capBoth).has('MDC-D1-D6/1#D1'));
    assert.ok(activeDecisions(capBoth).has('MDC-D8A/1#D8A-SOLO'));
    assert.equal(inspectAuthority(capV1Only).mode, 'OWNER_ADOPTION');
    assert.ok(!activeDecisions(capV1Only).has('MDC-D1-D6/1#D1'));
    assert.ok(activeDecisions(capV1Only).has('MDC-D8A/1#D8A-SOLO'));

    const authorizedRecord = { ...rec, candidateId: tokenOf('M3:menh:thai_duong:02a'), servedUnder: rec.editorialDefinition.servedUnder };
    const interpBoth = createV3Interpreter([authorizedRecord], { root, executorFactory: createPublishedP2Executor, capability: capBoth });
    const interpNone = createV3Interpreter([authorizedRecord], { root, executorFactory: createPublishedP2Executor, capability: null });

    const input = { ...posWitness.cast, name: '' };
    const sel = { starId: 'thai_duong', palaceId: 'menh' };
    const outBoth = interpBoth.interpret(input, sel);
    // Combined V1+V2 capability evaluates M3:menh:thai_duong:02a deterministically (co-hosted Thái Dương + Thiên Lương at Mão is outside D8A-SOLO).
    assert.equal(outBoth.availability, 'not_evaluable');
    assert.equal(outBoth.interpretations.length, 0);
    assert.equal(interpNone.interpret(input, sel).availability, 'not_evaluable');
});

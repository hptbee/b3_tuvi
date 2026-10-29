import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {buildM2VuKhucFixtures, M2_FIXTURE_PATH} from '../scripts/buildM2VuKhucFixtures.mjs';
import {M2_ROOT, M2_UNIT_ID, m2VuKhucCases, castM2Evidence} from './fixtures/m2VuKhucFixtures.mjs';
import {readV3Inputs, V3_LIBRARY, deriveV3Release, printV3ReleaseStatus} from '../scripts/buildV3Release.mjs';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';

test('real engine-cast positive OR arms, host-present negative and uncertain nominal positive regenerate deterministically', () => {
    const committed = fs.readFileSync(new URL('../../' + M2_FIXTURE_PATH, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
    const first = buildM2VuKhucFixtures();
    assert.equal(first, committed);
    assert.equal(buildM2VuKhucFixtures(), first);
    const result = JSON.parse(first);
    assert.equal(result.unitId, M2_UNIT_ID);
    assert.deepEqual(result.fixtures.map(r => r.id), m2VuKhucCases.map(r => r.id));
    for (const item of result.inputHashes) {
        assert.equal(item.hashMethod, 'LF_TEXT_UTF8');
        assert.equal(createHash('sha256').update(fs.readFileSync(M2_ROOT + item.path, 'utf8').replaceAll('\r\n', '\n')).digest('hex'), item.sha256);
    }
    const unknown = result.fixtures.find(f => f.id === 'unknown-natal-calendar');
    assert.equal(unknown.observed.unitResult, 'APPLIES', 'calendar safety must mask a genuine nominal match');
    assert.equal(unknown.expected.availabilityAfterSyntheticAuthorization, 'not_evaluable');
    assert.ok(result.fixtures.every(f => f.evidenceClass === 'ENGINE_CAST'));
});

test('future V3 publication output names only the eligible record and its exact review; current withholding has no release warning', () => {
    const real = readV3Inputs(), token = tokenOf(M2_UNIT_ID), now = Date.parse('2026-10-29T00:00:00Z');
    for (const inputs of [real, aiFixtureTexts(V3_LIBRARY, real.packet, {approve: [token]})]) {
        const {evaluation} = deriveV3Release(inputs, {now}), lines = [], warnings = [];
        printV3ReleaseStatus(inputs, evaluation, {log: value => lines.push(value), warn: value => warnings.push(value)});
        const released = evaluation.records.filter(r => r.eligible);
        assert.equal(warnings.length, released.length);
        assert.equal(JSON.parse(lines[0]).records.filter(r => r.publication === 'RELEASED').length, released.length);
        if (released.length) {
            assert.equal(released.length, 1); assert.equal(released[0].starId, token);
            const decision = JSON.parse(inputs.aiLedger).entries.find(e => e.starId === token).aiVerification.at(-1);
            for (const value of [`WARNING ${V3_LIBRARY.libraryId}.${token} is RELEASED`, decision.profileId, decision.model, decision.reportPath]) assert.ok(warnings[0].includes(value));
        }
    }
});

test('candidate remains source-bound, disjunctive, adverse and independent of brightness/Hóa or opening/tail conventions', () => {
    const packet = JSON.parse(fs.readFileSync(M2_ROOT + 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json'));
    const unit = packet.units.find(u => u.unitId === M2_UNIT_ID);
    assert.equal(unit.clause, '七殺破軍同身心不得靜守');
    const raw = fs.readFileSync(M2_ROOT + unit.locator.path, 'utf8').replaceAll('\r\n', '\n');
    const line = raw.split('\n')[unit.locator.line - 1];
    assert.equal(createHash('sha256').update(line).digest('hex'), unit.locator.lfLineSha256);
    assert.ok(line.includes(unit.clause));
    assert.equal(unit.condition.items[1].op, 'or');
    assert.deepEqual(unit.condition.items[1].items.map(n => n.starIds), [['vu_khuc','that_sat'],['vu_khuc','pha_quan']]);
    assert.equal(unit.exclusion, null); assert.deepEqual(unit.conventions, []); assert.deepEqual(unit.alternatives, []);
    assert.equal(unit.valence, 'UNFAVOURABLE');
    const observed = castM2Evidence();
    for (const f of observed.filter(r => r.observed.unitResult === 'APPLIES')) {
        assert.ok(f.observed.mainStarIds.includes('vu_khuc'));
        assert.equal(f.observed.mainStarIds.filter(s => ['that_sat','pha_quan'].includes(s)).length, 1);
    }
});

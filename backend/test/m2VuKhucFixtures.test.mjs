import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {buildM2VuKhucFixtures, M2_FIXTURE_PATH, authenticateHistoricalM2Fixture, verifyM2FixtureSuccessor, verifyM2FixtureWrite} from '../scripts/buildM2VuKhucFixtures.mjs';
import {M2_ROOT, M2_UNIT_ID, m2VuKhucCases, castM2Evidence} from './fixtures/m2VuKhucFixtures.mjs';
import {readV3Inputs, V3_LIBRARY, deriveV3Release, printV3ReleaseStatus} from '../scripts/buildV3Release.mjs';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';

// Preserve the historical W13-4 (fd2e436a) ENGINE_CAST evidence unchanged.
const historicalFixture = fs.readFileSync(new URL('../../' + M2_FIXTURE_PATH, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const EXECUTOR_PATH = 'backend/src/knowledge/v3Release/v3Execution.js';
const HISTORICAL_EXECUTOR_DIGEST = 'e0afdc825730772978f83337ef9366cd644719db55140d1ff063253687be01de';
// Accepted Phase 13H/K (ebeee2c1), identical executor bytes at accepted main 0f96d3ff.
// Later supporting/formation wiring changed this one of the seven input pins;
// the four literal M2 cases and their fixture generator were not changed.
const ACCEPTED_EXECUTOR_DIGEST = '48ba2a46cda0d2145cb14bd30051c537798b57410f00aaa5cbda1d1f88974d18';
// Exact private Phase13 draft at 36cb2160; the current generated observations
// match the historical four literal cases in every field.
const CURRENT_EXECUTOR_DIGEST = 'e0ba6b4c3d1f6c4fe083d25cc96c25e8f1e6cb62203fdd240f0257f904efa6f0';

test('authenticates the historical ENGINE_CAST fixture separately from live regeneration', () => {
    assert.equal(createHash('sha256').update(historicalFixture).digest('hex'),
        '7b7858250066215f3956c85e16fe5940fa61a97174b5147e561e2b80c9d4abfd');
    assert.deepEqual(JSON.parse(historicalFixture).inputHashes.filter(item => item.path === EXECUTOR_PATH),
        [{path: EXECUTOR_PATH, hashMethod: 'LF_TEXT_UTF8', sha256: HISTORICAL_EXECUTOR_DIGEST}]);
    assert.equal(historicalFixture.split(HISTORICAL_EXECUTOR_DIGEST).length, 2);
    authenticateHistoricalM2Fixture(historicalFixture);
});

test('real engine-cast positive OR arms, host-present negative and uncertain nominal positive regenerate deterministically', () => {
    // Compare the entire generated text after exactly one audited input-pin
    // successor. No other input hash, observation, expected result or limitation
    // may drift, and all live input hashes are still checked against source bytes.
    const expectedCurrent = historicalFixture.replace(HISTORICAL_EXECUTOR_DIGEST, CURRENT_EXECUTOR_DIGEST);
    const first = buildM2VuKhucFixtures();
    assert.equal(first, expectedCurrent);
    assert.equal(createHash('sha256').update(first).digest('hex'),
        'b84c04af99c63aef00570635c2247503975837fb5fbf7899059cfe2001b3c567');
    verifyM2FixtureSuccessor(historicalFixture, first);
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

test('CLI successor proof rejects historical mutation, source pin drift, changed evidence and historical overwrite', () => {
    const acceptedLive = historicalFixture.replace(HISTORICAL_EXECUTOR_DIGEST, ACCEPTED_EXECUTOR_DIGEST);
    const currentLive = historicalFixture.replace(HISTORICAL_EXECUTOR_DIGEST, CURRENT_EXECUTOR_DIGEST);
    assert.equal(createHash('sha256').update(acceptedLive).digest('hex'),
        '5788b3128eb673b5f138cfa05870b873a311544aff1bd840a402cfc33d3bed15');
    assert.equal(createHash('sha256').update(currentLive).digest('hex'),
        'b84c04af99c63aef00570635c2247503975837fb5fbf7899059cfe2001b3c567');
    verifyM2FixtureWrite(historicalFixture, historicalFixture);
    for (const [successor, executorDigest] of [[acceptedLive, ACCEPTED_EXECUTOR_DIGEST], [currentLive, CURRENT_EXECUTOR_DIGEST]]) {
        verifyM2FixtureSuccessor(historicalFixture, successor);
        assert.throws(() => verifyM2FixtureWrite(historicalFixture, successor), /HISTORICAL_WRITE_REFUSED/);
        assert.throws(() => verifyM2FixtureWrite(successor, successor), /HISTORICAL_FIXTURE_CHANGED/);
        assert.throws(() => verifyM2FixtureSuccessor(successor, successor), /HISTORICAL_FIXTURE_CHANGED/);
        assert.throws(() => verifyM2FixtureSuccessor(historicalFixture + ' ', successor), /HISTORICAL_FIXTURE_CHANGED/);
        const altered = JSON.parse(successor);
        // Change only a non-executor input pin, or only an observed case/limitation.
        const pin = altered.inputHashes.find(item => item.path !== EXECUTOR_PATH);
        for (const invalid of [
            historicalFixture,
            successor.replace(executorDigest, '0'.repeat(64)),
            successor.replace(pin.sha256, '1'.repeat(64)),
            successor.replace('"evidenceClass": "ENGINE_CAST"', '"evidenceClass": "INDEPENDENT"'),
            successor.replace('NO_PUBLICATION_AUTHORITY', 'PUBLICATION_AUTHORITY'),
            successor + ' ',
        ]) assert.throws(() => verifyM2FixtureSuccessor(historicalFixture, invalid), /FIXTURE_STALE/);
    }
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

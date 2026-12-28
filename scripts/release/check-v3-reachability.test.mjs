import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { tokenOf } from '../../backend/src/knowledge/v3Release/v3Content.js';
import {
    DEAD_MAJOR_UNIT_ALLOWLIST,
    DEFAULT_RELEASE_PATH,
    EXPECTED_DUAL_MAJOR_PAIR_COUNT,
    EXPECTED_LAYOUT_COUNT,
    MAX_DEAD_MAJOR_ALLOWLIST,
    MAX_RULE_E_CONTESTED_HELD_MAJOR_UNITS,
    RULE_E_CONTESTED_HELD_MAJOR_UNITS,
    classifyCoHostSymmetry,
    evaluateDeadUnitGate,
    extractReleasedMajorUnits,
    loadStratifiedWitnessInputs,
    parseArgs,
    runReachabilityCheck
} from './check-v3-reachability.mjs';

const CLI_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'check-v3-reachability.mjs');

function runCli(args) {
    return spawnSync(process.execPath, [CLI_PATH, ...args], {
        encoding: 'utf8'
    });
}

function makeSyntheticReleaseWithDeadMajor(baseDoc, deadUnitId = 'P2:tu_vi:menh:999') {
    const synthetic = {
        candidateId: tokenOf(deadUnitId),
        publication: 'released',
        publicContent: {
            starId: 'tu_vi',
            palace: 'menh',
            cohostStarIds: []
        }
    };
    return {
        ...baseDoc,
        candidates: [...baseDoc.candidates, synthetic]
    };
}

test('gate scripts are LF-clean with no CR bytes', () => {
    for (const filePath of [CLI_PATH, fileURLToPath(import.meta.url)]) {
        const raw = fs.readFileSync(filePath);
        assert.equal(raw.includes(0x0d), false, `${path.basename(filePath)} must not contain CR bytes`);
        assert.equal(raw.at(-1), 0x0a, `${path.basename(filePath)} must end with LF`);
    }
});

test('evaluateDeadUnitGate rejects 0-hit non-allowlisted major unit in check and strict modes', () => {
    const hitCounts = new Map([
        ['M3:menh:thai_duong:02a', 0],
        ['M3:menh:that_sat:02', 0],
        ['P2:tu_vi:menh:999', 0],
        ['P2:tu_vi:tai_bach:1', 5]
    ]);

    const checkRes = evaluateDeadUnitGate({ hitCounts, strict: false });
    assert.equal(checkRes.ok, false);
    assert.equal(checkRes.exitCode, 1);
    assert.deepEqual(checkRes.deadNonAllowlisted, ['P2:tu_vi:menh:999']);
    assert.deepEqual(checkRes.deadAllowlisted, ['M3:menh:thai_duong:02a', 'M3:menh:that_sat:02']);

    const strictRes = evaluateDeadUnitGate({ hitCounts, strict: true });
    assert.equal(strictRes.ok, false);
    assert.equal(strictRes.exitCode, 1);
    assert.deepEqual(strictRes.deadNonAllowlisted, ['P2:tu_vi:menh:999']);
});

test('evaluateDeadUnitGate fails closed on allowlist expansion beyond MAX_DEAD_MAJOR_ALLOWLIST and duplicates', () => {
    assert.equal(MAX_DEAD_MAJOR_ALLOWLIST, 2);
    assert.equal(DEAD_MAJOR_UNIT_ALLOWLIST.length, 2);

    const hitCounts = new Map([
        ['M3:menh:thai_duong:02a', 0],
        ['M3:menh:that_sat:02', 0],
        ['P2:tu_vi:menh:999', 0]
    ]);

    const expanded = evaluateDeadUnitGate({
        hitCounts,
        allowlist: [...DEAD_MAJOR_UNIT_ALLOWLIST, 'P2:tu_vi:menh:999'],
        strict: false
    });
    assert.equal(expanded.ok, false);
    assert.equal(expanded.exitCode, 1);
    assert.equal(expanded.allowlistOverflow, true);
    assert.ok(expanded.violations.some((v) => v.startsWith('ALLOWLIST_EXPANDED:')));

    const duped = evaluateDeadUnitGate({
        hitCounts,
        allowlist: ['M3:menh:thai_duong:02a', 'M3:menh:thai_duong:02a'],
        strict: false
    });
    assert.equal(duped.ok, false);
    assert.equal(duped.exitCode, 1);
    assert.deepEqual(duped.duplicateAllowlistEntries, ['M3:menh:thai_duong:02a']);
});

test('evaluateDeadUnitGate flags stale allowlist entry when an allowlisted unit becomes reachable', () => {
    const hitCounts = new Map([
        ['M3:menh:thai_duong:02a', 3],
        ['M3:menh:that_sat:02', 0]
    ]);

    const checkRes = evaluateDeadUnitGate({ hitCounts, strict: false });
    assert.equal(checkRes.ok, true);
    assert.equal(checkRes.exitCode, 0);
    assert.deepEqual(checkRes.staleAllowlist, ['M3:menh:thai_duong:02a']);

    const strictRes = evaluateDeadUnitGate({ hitCounts, strict: true });
    assert.equal(strictRes.ok, false);
    assert.equal(strictRes.exitCode, 1);
    assert.deepEqual(strictRes.staleAllowlist, ['M3:menh:thai_duong:02a']);
    assert.ok(strictRes.violations.some((v) => v.startsWith('STALE_ALLOWLIST_REACHABLE:')));
});

test('classifyCoHostSymmetry distinguishes symmetric, asymmetric, and unreleased pairs', () => {
    const releasedMajors = [
        { unitId: 'u1', starId: 'tu_vi', palace: 'menh', cohostStarIds: ['thien_phu'], isFormation: false },
        { unitId: 'u2', starId: 'thien_phu', palace: 'menh', cohostStarIds: ['tu_vi'], isFormation: false },
        { unitId: 'u3', starId: 'tu_vi', palace: 'tai_bach', cohostStarIds: ['that_sat'], isFormation: false },
        // Formation record must not alter base co-host symmetry counts
        { unitId: 'f1', starId: 'thai_duong', palace: 'dien_trach', cohostStarIds: ['thien_luong'], isFormation: true }
    ];
    const hitCounts = new Map([
        ['u1', 4],
        ['u2', 2],
        ['u3', 1]
    ]);

    const result = classifyCoHostSymmetry({
        canonicalPairs: [
            'thien_phu+tu_vi',
            ['that_sat', 'tu_vi'],
            'thai_duong+thien_luong'
        ],
        releasedMajors,
        hitCounts
    });

    assert.equal(result.totalPairs, 3);
    assert.deepEqual(result.counts, { symmetric: 1, asymmetric: 1, unreleased: 1 });

    const byKey = Object.fromEntries(result.pairs.map((p) => [p.pairKey, p]));
    assert.equal(byKey['thien_phu+tu_vi'].status, 'symmetric');
    assert.equal(byKey['thien_phu+tu_vi'].releasedA, 1);
    assert.equal(byKey['thien_phu+tu_vi'].releasedB, 1);
    assert.equal(byKey['thien_phu+tu_vi'].hitA, 2);
    assert.equal(byKey['thien_phu+tu_vi'].hitB, 4);

    assert.equal(byKey['that_sat+tu_vi'].status, 'asymmetric');
    assert.equal(byKey['that_sat+tu_vi'].releasedA, 0);
    assert.equal(byKey['that_sat+tu_vi'].releasedB, 1);

    assert.equal(byKey['thai_duong+thien_luong'].status, 'unreleased');
    assert.equal(byKey['thai_duong+thien_luong'].releasedA, 0);
    assert.equal(byKey['thai_duong+thien_luong'].releasedB, 0);
});

test('loadStratifiedWitnessInputs extracts real witnesses without executing node:test', () => {
    const witnesses = loadStratifiedWitnessInputs();
    assert.equal(witnesses.length, 23);
    assert.ok(witnesses.some((w) => w.id === 'quad_duong_nam' && w.year === 1984));
    assert.ok(witnesses.some((w) => w.id === 'hr_ty_23' && w.hour === 23));
});

test('parseArgs handles --check, --strict, --json, and rejects unknown flags', () => {
    assert.deepEqual(parseArgs(['--check', '--json']), {
        mode: 'check',
        strict: false,
        json: true,
        releasePath: DEFAULT_RELEASE_PATH
    });
    assert.equal(parseArgs(['--strict']).strict, true);
    assert.throws(() => parseArgs(['--bogus']), /Unknown argument/);
    assert.throws(() => parseArgs(['--release']), /Missing value for --release/);
});

test('live runReachabilityCheck covers 144/144 layouts and 24/24 pairs (eval < 30s, total incl. cold V3 warm < 60s) with only allowlisted dead units', async () => {
    const result = await runReachabilityCheck({ strict: false });
    assert.equal(result.ok, true, JSON.stringify(result.deadUnitGate));
    assert.equal(result.exitCode, 0);
    assert.equal(result.warmed, true);
    assert.equal(result.layoutCoverage.covered, EXPECTED_LAYOUT_COUNT);
    assert.equal(result.layoutCoverage.expected, 144);
    assert.equal(result.dualMajorSymmetry.totalPairs, EXPECTED_DUAL_MAJOR_PAIR_COUNT);
    assert.equal(result.dualMajorSymmetry.expectedPairs, 24);
    assert.equal(result.palaceStats.length, 12);
    assert.deepEqual(result.deadUnitGate.deadNonAllowlisted, []);
    assert.deepEqual(result.deadUnitGate.deadAllowlisted, ['M3:menh:thai_duong:02a', 'M3:menh:that_sat:02']);
    assert.deepEqual(result.deadUnitGate.contestedHeldVerified, [...RULE_E_CONTESTED_HELD_MAJOR_UNITS]);
    assert.deepEqual(result.deadUnitGate.staleAllowlist, []);
    assert.deepEqual(result.deadUnitGate.staleContestedHeld, []);
    assert.ok(result.timing.evalMs < 30000, `Expected evalMs < 30000ms, got ${result.timing.evalMs}ms`);
    assert.ok(result.timing.elapsedMs < 60000, `Expected elapsedMs < 60000ms, got ${result.timing.elapsedMs}ms`);
});

test('evaluateDeadUnitGate verifies Rule-E CONTESTED-held units empirically and rejects 0-hit, overflow, and overlap', () => {
    assert.equal(MAX_RULE_E_CONTESTED_HELD_MAJOR_UNITS, 4);
    assert.equal(RULE_E_CONTESTED_HELD_MAJOR_UNITS.length, 4);

    const hitCounts = new Map([
        ['M3:menh:thai_duong:02a', 0],
        ['M3:menh:that_sat:02', 0],
        ['P2M3:pha_quan:menh:25', 0],
        ['P2M3:pha_quan:menh:26', 0],
        ['P2M3:pha_quan:menh:27', 0],
        ['P2M3:pha_quan:menh:28', 0]
    ]);
    const okUndet = new Map([
        ['P2M3:pha_quan:menh:25', 3],
        ['P2M3:pha_quan:menh:26', 2],
        ['P2M3:pha_quan:menh:27', 1],
        ['P2M3:pha_quan:menh:28', 4]
    ]);

    const passed = evaluateDeadUnitGate({
        hitCounts,
        contestedHeldList: RULE_E_CONTESTED_HELD_MAJOR_UNITS,
        undeterminedHitCounts: okUndet,
        strict: true
    });
    assert.equal(passed.ok, true);
    assert.deepEqual(passed.contestedHeldVerified, [...RULE_E_CONTESTED_HELD_MAJOR_UNITS]);
    assert.deepEqual(passed.deadNonAllowlisted, []);

    const zeroUndet = new Map([...okUndet, ['P2M3:pha_quan:menh:28', 0]]);
    const failedZero = evaluateDeadUnitGate({
        hitCounts,
        contestedHeldList: RULE_E_CONTESTED_HELD_MAJOR_UNITS,
        undeterminedHitCounts: zeroUndet,
        strict: false
    });
    assert.equal(failedZero.ok, false);
    assert.deepEqual(failedZero.deadNonAllowlisted, ['P2M3:pha_quan:menh:28']);

    const expanded = evaluateDeadUnitGate({
        hitCounts: new Map([...hitCounts, ['P2:tu_vi:menh:999', 0]]),
        contestedHeldList: [...RULE_E_CONTESTED_HELD_MAJOR_UNITS, 'P2:tu_vi:menh:999'],
        undeterminedHitCounts: new Map([...okUndet, ['P2:tu_vi:menh:999', 1]]),
        strict: false
    });
    assert.equal(expanded.ok, false);
    assert.equal(expanded.contestedHeldOverflow, true);
    assert.ok(expanded.violations.some((v) => v.startsWith('CONTESTED_HELD_EXPANDED:')));

    const overlap = evaluateDeadUnitGate({
        hitCounts,
        contestedHeldList: ['M3:menh:that_sat:02'],
        undeterminedHitCounts: new Map([['M3:menh:that_sat:02', 1]]),
        strict: false
    });
    assert.equal(overlap.ok, false);
    assert.deepEqual(overlap.allowlistContestedOverlap, ['M3:menh:that_sat:02']);

    const becameServed = new Map([...hitCounts, ['P2M3:pha_quan:menh:25', 2]]);
    const staleStrict = evaluateDeadUnitGate({
        hitCounts: becameServed,
        contestedHeldList: RULE_E_CONTESTED_HELD_MAJOR_UNITS,
        undeterminedHitCounts: okUndet,
        strict: true
    });
    assert.equal(staleStrict.ok, false);
    assert.deepEqual(staleStrict.staleContestedHeld, ['P2M3:pha_quan:menh:25']);
    assert.ok(staleStrict.violations.some((v) => v.startsWith('STALE_CONTESTED_HELD_REACHABLE:')));
});

test('CLI exits 1 when a synthetic 0-hit non-allowlisted released major unit is added', () => {
    const baseDoc = JSON.parse(fs.readFileSync(DEFAULT_RELEASE_PATH, 'utf8'));
    const tempDoc = makeSyntheticReleaseWithDeadMajor(baseDoc, 'P2:tu_vi:menh:999');
    const extracted = extractReleasedMajorUnits(tempDoc);
    assert.ok(extracted.baseMajorUnits.some((u) => u.unitId === 'P2:tu_vi:menh:999'));

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-reachability-'));
    const tmpRelease = path.join(tmpDir, 'release-dead.json');
    fs.writeFileSync(tmpRelease, JSON.stringify(tempDoc), 'utf8');
    try {
        const res = runCli(['--check', '--json', '--release', tmpRelease]);
        assert.equal(res.status, 1, res.stderr || res.stdout);
        const parsed = JSON.parse(res.stdout);
        assert.equal(parsed.ok, false);
        assert.deepEqual(parsed.deadUnitGate.deadNonAllowlisted, ['P2:tu_vi:menh:999']);
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
});

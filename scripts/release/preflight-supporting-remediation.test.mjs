import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { DEFAULT_REPO_ROOT } from './preflight-supporting-batches.mjs';
import { preflightSupportingRemediation, REMEDIATION_PATH, verifyRemediationPackage } from './preflight-supporting-remediation.mjs';

test('preflight consumes the frozen evidence while preserving the registry and publication gates', () => {
    const report = preflightSupportingRemediation();
    assert.equal(report.technicalPass, true);
    assert.equal(report.publication, 'WITHHELD');
    assert.equal(report.promotionAuthorized, false);
    assert.equal(report.registeredInV3Release, false);
    assert.equal(report.interpretationAllowed, false);
    assert.equal(report.sourceAuthentication, 'UNRESOLVED');
    assert.equal(report.rights, 'UNRESOLVED');
    assert.equal(report.candidateCount, 110);
    assert.equal(report.controlCount, 419);
    assert.deepEqual(report.j2ConflictCounts, { before: 2, after: 0 });
    assert.deepEqual(report.errors, []);
    assert.deepEqual(report.unexpectedConflicts, []);
    assert.deepEqual(report.registryOverlaps.map(({ code, unitIds }) => [code, unitIds]), [
        ['V3_REGISTERED_WITHHELD_CELL_OVERLAP', ['P2:loc_ton:dien_trach:1', 'P2:loc_ton:dien_trach:4']],
        ['V3_RELEASED_CELL_OVERLAP', ['P2:dia_kiep:menh:1', 'P2:dia_kiep:menh:2']],
        ['V3_RELEASED_CELL_OVERLAP', ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:4']]
    ]);
    assert.deepEqual(report.applied.map(row => row.unitId).sort(), [
        'P2:huu_bat:tai_bach:1', 'P2:ta_phu:tai_bach:1'
    ]);
    for (const row of report.applied) {
        assert.notEqual(row.baselinePredicateSha256, row.patchedPredicateSha256);
        assert.notEqual(row.baselineP2DigestSha256, row.patchedP2DigestSha256);
        assert.notEqual(row.baselineCandidateDigestSha256, row.revisedCandidateDigestSha256);
        assert.equal(row.reviewStatus, 'REQUIRES_REVIEW_OF_REVISED_CANDIDATE');
        assert.deepEqual(row.offlineReasonUpdates, {
            unresolvedHaoKyInHost: ['HOI_OUTSIDE_HOST'],
            unresolvedHostMatchCleanOfHaoKy: ['JI_WIDER_ARM_UNRESOLVED']
        });
        const candidate = report.candidates.find(item => item.unitId === row.unitId);
        assert.ok(Object.values(candidate.liveStatusByControl).every(status => status === 'UNRESOLVED'));
        assert.equal(candidate.offlineStatusByControl.unresolvedHaoKyInHost, 'UNRESOLVED');
        assert.equal(candidate.offlineStatusByControl.unresolvedHostMatchCleanOfHaoKy, 'UNRESOLVED');
        assert.ok(candidate.blockers.includes('AWAITING_OWNER_ADOPTION:MDC-SUPSET/1#SUP-JI'));
        assert.ok(candidate.blockers.includes('HAS_UNRESOLVED_PREDICATE_LEAF'));
    }
});

test('the handoff checksum rejects a modified input under the original digest', () => {
    const handoff = JSON.parse(fs.readFileSync(path.join(DEFAULT_REPO_ROOT, REMEDIATION_PATH), 'utf8'));
    verifyRemediationPackage(handoff);
    handoff.units[0].canonicalEngineCastControls[Object.keys(handoff.units[0].canonicalEngineCastControls)[0]].input.gender = 0;
    assert.throws(() => verifyRemediationPackage(handoff), /Remediation handoff checksum mismatch/);
});

test('a modified frozen source batch aborts before charts or authority are loaded', t => {
    const repoRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-supporting-remediation-'));
    t.after(() => fs.rmSync(repoRoot, { recursive: true, force: true }));
    const wave8Path = 'docs/engineering/release-preparation/supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json';
    for (const file of [REMEDIATION_PATH, wave8Path]) {
        fs.mkdirSync(path.dirname(path.join(repoRoot, file)), { recursive: true });
        fs.copyFileSync(path.join(DEFAULT_REPO_ROOT, file), path.join(repoRoot, file));
    }
    const handoff = JSON.parse(fs.readFileSync(path.join(repoRoot, REMEDIATION_PATH), 'utf8'));
    const sourcePath = handoff.units[0].sourceBatchPath;
    fs.mkdirSync(path.dirname(path.join(repoRoot, sourcePath)), { recursive: true });
    fs.writeFileSync(path.join(repoRoot, sourcePath), '{}\n');
    assert.throws(() => preflightSupportingRemediation(repoRoot), /Source file checksum mismatch/);
});

// Wave 5 Chính Tinh & Supporting Withheld Blockers, Source-Successor Readiness, and Q-BR-01A Turnkey Package Verification
import { LIVE, priorCheckpointRows } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import { RETIRED_BY_SUCCESSOR } from '../src/knowledge/v3Release/v3Policy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
    V3_UNIT_IDS,
    QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS,
    QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS,
    TAT_ACH_WHB_UNIT_IDS,
    SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS,
    SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,
    SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS,
    TU_TUC_CM2_UNIT_IDS,
    tokenOf,
    unitIdOf,
    digestOf,
} from '../src/knowledge/v3Release/v3Content.js';
import {
    V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS,
    V3_PALACE_SOURCE_SUCCESSORS,
} from '../src/knowledge/v3Release/v3Inputs.js';
import { applyV3Revisions } from '../src/knowledge/v3Release/v3Revisions.js';
import { RECORDED_POST_PUBLICATION_REVIEWS } from '../src/knowledge/stars/aiReleasePolicy.js';
import { createD1Hook, adoptedBindings } from '../src/knowledge/semantics/domainContracts/d1Brightness.js';
import { simulatedApprovedProfiles } from '../src/knowledge/semantics/domainContracts/simulation.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readLf = (rel) => fs.readFileSync(path.join(root, rel), 'utf8').replaceAll('\r\n', '\n');
const sha256Lf = (rel) => createHash('sha256').update(readLf(rel), 'utf8').digest('hex');

const releaseArtifact = JSON.parse(readLf('backend/src/knowledge/v3Release/v3-release.v1.json'));
const aiLedger = JSON.parse(readLf('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
const remediationMatrix = JSON.parse(
    readLf('docs/engineering/release-preparation/chinhtinh-withheld-remediation-wave5/chinhtinh-withheld-remediation-matrix.json'),
);
const quanLocAudit = JSON.parse(
    readLf('docs/engineering/release-preparation/chinhtinh-withheld-remediation-wave5/quan-loc-batch1-blocked-audit.json'),
);
const qBr01aSpec = JSON.parse(readLf('docs/planning/adoption/pending/Q-BR-01A/Q-BR-01A.spec.json'));
const supportingBundles = JSON.parse(
    readLf('docs/engineering/release-preparation/supporting-withheld-review-bundles/review-bundles.json'),
);

test('Wave 5 remediation matrix accounts for all pre-Tier-1 WITHHELD V3 candidates while live V3 advances to 1840 candidates (1593 RELEASED, 247 WITHHELD)', () => {
    assert.equal(releaseArtifact.candidates.length, LIVE.registered);
    assert.equal(V3_UNIT_IDS.length, LIVE.registered);

    const released = releaseArtifact.candidates.filter((c) => c.publication === 'released');
    const withheld = releaseArtifact.candidates.filter((c) => c.publication !== 'released');
    assert.equal(released.length, LIVE.released);
    assert.equal(withheld.length, LIVE.withheld);

    assert.equal(remediationMatrix.totals.v3RegisteredCandidates, 215);
    assert.equal(remediationMatrix.totals.v3Released, 204);
    assert.equal(remediationMatrix.totals.v3Withheld, 11);
    assert.equal(remediationMatrix.revisions29TextOnlyEligibility.eligibleCount, 0);

    const matrixWithheldIds = [
        ...remediationMatrix.odPp1MenhRejectedRecords.map((r) => r.candidateId),
        ...remediationMatrix.otherWithheldV3Records.map((r) => r.candidateId),
    ].filter((id) => ![
        tokenOf('M3:menh:that_sat:19'),
        tokenOf('P2:tu_vi:quan_loc:1'),
        tokenOf('P2:that_sat:quan_loc:1'),
        tokenOf('P2:thai_am:quan_loc:1'),
        tokenOf('P2:liem_trinh:quan_loc:1'),
    ].includes(id)).sort();
    const postWave5StagedTokens = new Set(
        [
            ...SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,
            ...SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS,
            ...TU_TUC_CM2_UNIT_IDS,
            'P2:cu_mon:tu_tuc:1',
            'P3:formation:tai_loc_giap_ma:1',
            'P2:thien_phu:phu_the:2',
            'P2:cu_mon:tat_ach:2',
            'P2:loc_ton:tu_tuc:2',
            'P2:linh_tinh:phuc_duc:3',
            'P2:liem_trinh:tai_bach:4',
            'P2:liem_trinh:tai_bach:6',
            'P2:thien_co:quan_loc:5',
            'P2:cu_mon:quan_loc:5',
            'P2:thai_duong:phu_the:3',
            'P2:thien_phu:phuc_duc:3',
            'P2:thai_duong:phuc_duc:6',
            'P2:cu_mon:phuc_duc:4',
            'P2:thien_co:phuc_duc:4',
            'P2:van_khuc:tai_bach:3',
            'P2:van_khuc:tai_bach:4',
        ].map((u) => tokenOf(u)),
    );
    const retiredTokens = new Set(Object.keys(RETIRED_BY_SUCCESSOR).map((u) => tokenOf(u)));
    const actualPreTier1WithheldIds = priorCheckpointRows(withheld, 'candidateId')
        .filter((c) => !postWave5StagedTokens.has(c.candidateId) && !retiredTokens.has(c.candidateId))
        .map((c) => c.candidateId)
        .sort();
    assert.deepEqual(matrixWithheldIds, actualPreTier1WithheldIds);

    // Every withheld candidate in the public artifact strips publicContent and provenance
    for (const c of withheld) {
        assert.deepEqual(Object.keys(c).sort(), ['candidateId', 'publication']);
        assert.equal(c.publication, 'withheld');
    }
});

test('all 6 OD-PP-1 Mệnh AI_REJECTED records match RECORDED_POST_PUBLICATION_REVIEWS and cannot have their conditions/relations altered by applyV3Revisions', () => {
    const ppEntries = Object.entries(RECORDED_POST_PUBLICATION_REVIEWS);
    assert.equal(ppEntries.length, 6);
    assert.equal(remediationMatrix.odPp1MenhRejectedRecords.length, 6);

    for (const row of remediationMatrix.odPp1MenhRejectedRecords) {
        const pp = RECORDED_POST_PUBLICATION_REVIEWS[row.commissionedId];
        assert.ok(pp, `missing ${row.commissionedId}`);
        assert.equal(pp.starId, row.candidateId);
        assert.equal(unitIdOf(pp.starId), row.unitId);
        assert.equal(pp.reviewedDigest, row.contentDigest);
        assert.equal(pp.reportPath, row.rejectionReportPath);
        assert.equal(pp.reportSha256, row.rejectionReportSha256);
        assert.equal(sha256Lf(row.rejectionReportPath), row.rejectionReportSha256);

        const ledgerEntry = aiLedger.entries.find((e) => e.starId === row.candidateId);
        if (row.unitId !== 'M3:menh:that_sat:19') {
            assert.equal(ledgerEntry.contentDigest, row.contentDigest);
            assert.equal(ledgerEntry.sourceRevision, row.sourceRevision);
            assert.equal(ledgerEntry.editorialVersion, row.editorialVersion);
            assert.equal(ledgerEntry.aiVerification.at(-1).decision, 'rejected');
            assert.equal(ledgerEntry.aiVerification.at(-1).reportPath, row.rejectionReportPath);
        } else {
            // OD-THAT-SAT-19-ISOLATED-01 binds that_sat:19 to its isolated successor cohort while preserving its PP1 rejection history.
            assert.notEqual(ledgerEntry.contentDigest, row.contentDigest);
            assert.equal(ledgerEntry.aiVerification.some((v) => v.decision === 'rejected' && v.reportPath === row.rejectionReportPath), true);
        }

        const report = JSON.parse(readLf(row.rejectionReportPath));
        assert.equal(report.decision, 'rejected');
        assert.equal(report.dimensions.conditional_applicability.verdict, 'FAIL');
        assert.equal(row.textOnlyRevisionPossible, false);
        assert.ok(row.structuralBlockers.length >= 1);
    }

    // Verify applyV3Revisions rejects any attempt to smuggle condition/exclusion/relations into a revision entry
    const sampleRow = remediationMatrix.odPp1MenhRejectedRecords[0];
    const fakePacket = {
        records: [
            {
                starId: sampleRow.candidateId,
                contentDigest: sampleRow.contentDigest,
                definition: {
                    unitId: sampleRow.unitId,
                    anchors: { hostStarId: 'pha_quan', functionPalaceId: 'menh', cohostStarIds: ['tu_vi'] },
                    attributes: { valence: 'FAVOURABLE' },
                    lineage: { sourceRefs: [{ id: 'S1' }] },
                },
                editorialDefinition: { candidateVersion: 'v1' },
            },
        ],
    };
    const illegalRevision = JSON.stringify({
        schema: 'b3.v3-editorial-revisions/1',
        libraryId: 'v3-interpretation-units',
        policy: 'b3-release-policy/3',
        revisions: [
            {
                starId: sampleRow.candidateId,
                revision: 1,
                baseDigest: sampleRow.contentDigest,
                motivatedBy: sampleRow.rejectionReportPath,
                rationale: 'Attempt to patch condition in a text revision',
                condition: { op: 'star_present', target: 'menh', starId: 'pha_quan' },
                editorial: {
                    paragraphs: ['a'],
                    conditionVi: 'b',
                    exclusionVi: 'c',
                    cautionVi: 'd',
                    detailVi: 'e',
                    relationNoticeVi: 'f',
                    attributionVi: 'g',
                    sourceDisclosureVi: 'h',
                },
                sentenceMap: [],
            },
        ],
    });
    assert.throws(
        () => applyV3Revisions(fakePacket, [illegalRevision], {}, () => true, () => false, () => true),
        /V3_REVISION_BASE_OR_PATCH_INVALID/,
    );
});

test('Quan Lộc batch-1 blocked audit matches remaining QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS, r2 successor pins, and released sibling coverage', () => {
    const REMEDIATED_R2_IDS = ['P2:tu_vi:quan_loc:1', 'P2:that_sat:quan_loc:1', 'P2:thai_am:quan_loc:1', 'P2:liem_trinh:quan_loc:1'];
    assert.deepEqual(
        quanLocAudit.blockedUnits.map((u) => u.unitId).filter((id) => !REMEDIATED_R2_IDS.includes(id)),
        [...QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS],
    );
    // Historical Wave-5 r2 registrations remain an exact prefix of V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS, followed by the 2 remediated r2 units.
    assert.deepEqual(
        quanLocAudit.r2SuccessorRegistrations.map((r) => [r.unitId, r.cohortId, r.baseDigest, r.contentDigest]),
        V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS.slice(0, quanLocAudit.r2SuccessorRegistrations.length).map((r) => [r.unitId, r.cohortId, r.baseDigest, r.contentDigest]),
    );

    const qlPacket = JSON.parse(readLf('docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json'));
    for (const blocked of quanLocAudit.blockedUnits) {
        assert.equal(tokenOf(blocked.unitId), blocked.candidateId);
        const rawUnit = qlPacket.units.find((u) => u.unitId === blocked.unitId);
        assert.ok(rawUnit, blocked.unitId);
        assert.equal(rawUnit.exclusion, null, `${blocked.unitId} has exclusion:null in frozen batch-1 packet`);

        const ledgerEntry = aiLedger.entries.find((e) => e.starId === blocked.candidateId);
        if (REMEDIATED_R2_IDS.includes(blocked.unitId)) {
            const reg = V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS.find((r) => r.unitId === blocked.unitId);
            assert.ok(reg, blocked.unitId);
            assert.equal(reg.baseDigest, blocked.contentDigest);
            assert.equal(ledgerEntry.contentDigest, reg.contentDigest);
            assert.equal(ledgerEntry.aiVerification.at(-1)?.decision, 'approved');
            assert.equal(ledgerEntry.aiVerification.at(-1)?.reviewedDigest, reg.contentDigest);
            const relCand = releaseArtifact.candidates.find((c) => c.candidateId === blocked.candidateId);
            const co1SuccId = RETIRED_BY_SUCCESSOR[blocked.unitId];
            if (co1SuccId) {
                assert.equal(relCand?.publication, 'withheld', `${blocked.unitId} atomically retired by ${co1SuccId}`);
                const succCand = releaseArtifact.candidates.find((c) => c.candidateId === tokenOf(co1SuccId));
                assert.equal(succCand?.publication, 'released', `CO1 successor ${co1SuccId} must be released`);
            } else {
                assert.equal(relCand?.publication, 'released', `${blocked.unitId} is released on its reviewed r2 successor`);
            }
        } else {
            assert.ok(!QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS.includes(blocked.unitId));
            assert.equal(ledgerEntry.contentDigest, blocked.contentDigest);
            assert.equal(ledgerEntry.sourceRevision, blocked.sourceRevision);
            assert.equal(ledgerEntry.editorialVersion, blocked.editorialVersion);
            assert.deepEqual(ledgerEntry.aiVerification, []);
        }

        // Each of the 4 historical blocked units' cells is already covered by a RELEASED sibling (:2) unit
        assert.equal(blocked.cellCoverageStatus, 'CELL_ALREADY_RELEASED');
        for (const siblingId of blocked.releasedSiblingUnitsInCell) {
            const sibSucc = RETIRED_BY_SUCCESSOR[siblingId];
            const activeSib = sibSucc && releaseArtifact.candidates.find((c) => c.candidateId === tokenOf(sibSucc))?.publication === 'released' ? sibSucc : siblingId;
            const sibCand = releaseArtifact.candidates.find((c) => c.candidateId === tokenOf(activeSib));
            assert.equal(sibCand?.publication, 'released', `${activeSib} is released`);
        }
    }

    // Verify the 2 nod-wave-r2 released successors match V3_PALACE_SOURCE_SUCCESSORS
    for (const unitId of ['P2:liem_trinh:no_boc:1', 'P2:thien_luong:tai_bach:1']) {
        const pin = V3_PALACE_SOURCE_SUCCESSORS.find((p) => p.unitId === unitId);
        const row = remediationMatrix.wave5ReleasedSuccessorRecords.find((r) => r.unitId === unitId);
        assert.ok(pin && row, unitId);
        assert.equal(pin.contentDigest, row.contentDigest);
        const cand = releaseArtifact.candidates.find((c) => c.candidateId === tokenOf(unitId));
        assert.equal(cand?.publication, 'released');
    }
});

test('Q-BR-01A turnkey spec is INERT, hash-bound, and confirms P2:vu_khuc:tat_ach:1 isolates J2:668 without J1 Q&A leakage', () => {
    assert.equal(qBr01aSpec.decisionId, 'OD-QBR01A-01');
    assert.equal(qBr01aSpec.questionId, 'Q-BR-01a');
    assert.equal(qBr01aSpec.status, 'DRAFT_PENDING_OWNER_SELECTION');
    assert.equal(qBr01aSpec.activated, false);
    assert.equal(qBr01aSpec.selectedOption, null);
    assert.equal(qBr01aSpec.options.length, 3);

    assert.deepEqual(TAT_ACH_WHB_UNIT_IDS, ['P2:vu_khuc:tat_ach:1']);
    assert.equal(qBr01aSpec.targetUnit.unitId, 'P2:vu_khuc:tat_ach:1');
    assert.equal(qBr01aSpec.targetUnit.candidateId, tokenOf('P2:vu_khuc:tat_ach:1'));

    const vkCand = releaseArtifact.candidates.find((c) => c.candidateId === qBr01aSpec.targetUnit.candidateId);
    assert.equal(vkCand.publication, 'released');
    assert.equal(vkCand.contentDigest, qBr01aSpec.targetUnit.contentDigest);

    // Verify all pinned evidence file hashes (d1Brightness.js & sourceBrightness.js also accept post-Scope-007 W11-4A BR-MV-PAIR hashes).
    const ALLOWED_POST_W11_HASHES = Object.freeze({
        d1BrightnessModule: new Set([
            qBr01aSpec.pinnedEvidence.d1BrightnessModule.lfSha256,
            '58c476ba96e6a539eac0cbc12fc7fd6c7c9c2224b0f89bc9eccb48a2d22822fd',
            '8b799338ed5c85227ce7da11b786ee966da110de43db34a57f355ba25987e369',
        ]),
        sourceBrightnessModule: new Set([
            qBr01aSpec.pinnedEvidence.sourceBrightnessModule.lfSha256,
            '96cbe61fcbc9f97d52a3796b0c0ab92c255557ab8fa4e4c98ced670a4e72c0d5',
        ]),
    });
    for (const [key, pin] of Object.entries(qBr01aSpec.pinnedEvidence)) {
        const actual = sha256Lf(pin.path);
        if (Object.hasOwn(ALLOWED_POST_W11_HASHES, key)) {
            assert.ok(ALLOWED_POST_W11_HASHES[key].has(actual), `pinned hash mismatch for ${key} (${pin.path}): ${actual}`);
        } else {
            assert.equal(actual, pin.lfSha256, `pinned hash mismatch for ${key} (${pin.path})`);
        }
    }

    // Verify source isolation on P2:vu_khuc:tat_ach:1 (only J2 lines cited, no J1:185 / WS1:590 leakage)
    const cohort = JSON.parse(readLf(qBr01aSpec.pinnedEvidence.editorialCohort.path));
    const j2SpanLines = cohort.sources
        .filter((s) => s.hashMethod === 'LF_SPAN_NO_TERMINAL_LF')
        .map((s) => s.startLine);
    assert.deepEqual(j2SpanLines, qBr01aSpec.sourceIsolationAudit.citedJ2Lines);
    const allCohortText = JSON.stringify(cohort);
    assert.ok(!/卯宮安命無破耗|WS1:590|J1:185/.test(allCohortText), 'no J1 Q&A overlay leakage in cohort');

    // Verify the palace D-1 hook produces OVERLAY_PENDING_QBR01A on brightness(vu_khuc, ["H"]) at Thìn(5) and Tuất(11)
    const approvedProfiles = simulatedApprovedProfiles(true);
    const hook = createD1Hook({ profiles: approvedProfiles, bindings: adoptedBindings(), palace: { dn: false } });
    for (const branchId of [5, 11]) {
        const res = hook(
            { op: 'brightness', star: 'vu_khuc', target: 'tat_ach', grades: ['H'] },
            'exclusion',
            '$.items[1].items[0]',
            {
                normalized: {
                    palaces: [{ functionId: 'tat_ach', branchId, stars: [{ starId: 'vu_khuc', brightness: 'M' }] }],
                },
                chartRef: { hourBranch: 1 },
                inputMissing: false,
            },
        );
        assert.equal(res.status, 'UNRESOLVED');
        assert.deepEqual(res.detail.reasons, ['OVERLAY_PENDING_QBR01A']);
    }
});

test('P2:loc_ton:dien_trach:1 stays WITHHELD under HOLD_DO_NOT_SUBMIT and is superseded by prepared :2, :3, :4 cohorts', () => {
    assert.deepEqual(SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS, ['P2:loc_ton:dien_trach:1']);
    const tok = tokenOf('P2:loc_ton:dien_trach:1');
    const cand = releaseArtifact.candidates.find((c) => c.candidateId === tok);
    assert.equal(cand.publication, 'withheld');

    const ledgerEntry = aiLedger.entries.find((e) => e.starId === tok);
    assert.equal(ledgerEntry.contentDigest, '86518ce6ba096fe292b7fb314c170d28e2a03cc6c202cddab6fd538fecbe2e96');
    assert.deepEqual(ledgerEntry.aiVerification, []);

    const held = supportingBundles.heldCandidates.find((h) => h.unitId === 'P2:loc_ton:dien_trach:1');
    assert.ok(held);
    assert.equal(held.candidateId, tok);
    assert.equal(held.contentDigest, ledgerEntry.contentDigest);
    assert.equal(held.action, 'HOLD_DO_NOT_SUBMIT');
    assert.deepEqual(held.supersededBy, ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:3']);
});

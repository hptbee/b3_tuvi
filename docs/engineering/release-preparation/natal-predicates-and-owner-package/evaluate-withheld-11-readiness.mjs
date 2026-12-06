// Deterministic readiness & blocker audit for the 11 remaining WITHHELD V3 candidates on origin/main 73987577.
// Read-only: emits no release grants, editorial approvals, or authority mutations.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readV3Inputs, deriveV3Release, V3_PATHS } from '../../../../backend/scripts/buildV3Release.mjs';

const DEFAULT_ROOT = path.resolve(fileURLToPath(new URL('../../../../', import.meta.url)));

const sha256Lf = (text) => createHash('sha256').update(String(text).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

const BLOCKER_CATEGORIES = Object.freeze([
    'natal_fact_contract',
    'domain_key',
    'authoring',
    'editorial',
    'disputed_qa'
]);

/**
 * Exact blocker taxonomy for each of the 11 WITHHELD units.
 * Primary category is first; secondary categories record all co-blocking gaps verified in repo artifacts.
 */
const WITHHELD_CLASSIFICATION = Object.freeze({
    'P2M3:pha_quan:menh:04a': Object.freeze({
        primaryBlocker: 'editorial',
        blockerCategories: ['editorial', 'authoring', 'natal_fact_contract', 'domain_key'],
        disposition: 'AI_REJECTED_OD_PP_1_NEEDS_REVISION',
        requiredPredicates: ['than_cu_palace'],
        requiredDecisions: ['MDC-D8/1#D8-REG (DSP-61)', 'MDC-D8A/1#D8A-SOLO (SCOPE-1 J2:382)'],
        summary: 'Post-publication rejection (-pp1): omitted J2:367 Van Khuc continuation, J2:379 Than Cu Menh (than_cu_palace -> :22), and J2:382 female verse.'
    }),
    'P2M3:pha_quan:menh:05': Object.freeze({
        primaryBlocker: 'editorial',
        blockerCategories: ['editorial', 'authoring', 'natal_fact_contract'],
        disposition: 'AI_REJECTED_OD_PP_1_NEEDS_REVISION',
        requiredPredicates: ['than_cu_palace'],
        requiredDecisions: ['MDC-D8A/1#D8A-SOLO (SCOPE-1 J2:382)'],
        summary: 'Post-publication rejection (-pp1): omitted J2:379 Than Cu Menh (than_cu_palace -> :22), J2:367 Van Khuc full severity, and J2:378/382 disclosures.'
    }),
    'P2M3:pha_quan:menh:07': Object.freeze({
        primaryBlocker: 'editorial',
        blockerCategories: ['editorial', 'authoring', 'natal_fact_contract'],
        disposition: 'AI_REJECTED_OD_PP_1_NEEDS_REVISION',
        requiredPredicates: ['than_cu_palace'],
        requiredDecisions: ['MDC-D8A/1#D8A-SOLO (SCOPE-1 J2:382)'],
        summary: 'Post-publication rejection (-pp1): omitted J2:379 Than Cu Menh (than_cu_palace -> :22), J2:367 Van Khuc, and J2:378/382 open disclosures.'
    }),
    'P2M3:pha_quan:menh:12': Object.freeze({
        primaryBlocker: 'editorial',
        blockerCategories: ['editorial', 'authoring'],
        disposition: 'AI_REJECTED_OD_PP_1_NEEDS_REVISION',
        requiredPredicates: [],
        requiredDecisions: ['MDC-D8A/1#D8A-SOLO (SCOPE-1 J2:382)'],
        summary: 'Post-publication rejection (-pp1): omitted J2:378/382 male & female adverse disclosures and Bính/Mậu (寅) vs stem-only scope.'
    }),
    'P2M3:pha_quan:menh:14': Object.freeze({
        primaryBlocker: 'editorial',
        blockerCategories: ['editorial', 'authoring'],
        disposition: 'AI_REJECTED_OD_PP_1_NEEDS_REVISION',
        requiredPredicates: [],
        requiredDecisions: ['MDC-D8A/1#D8A-SOLO (SCOPE-1 J2:382)'],
        summary: 'Post-publication rejection (-pp1): omitted contrary favourable/adverse section clauses (J2:370/378/382) and Liêm Trinh co-host note.'
    }),
    'M3:menh:that_sat:19': Object.freeze({
        primaryBlocker: 'editorial',
        blockerCategories: ['editorial', 'domain_key', 'authoring'],
        disposition: 'STAGED_ISOLATED_SUCCESSOR_AWAITING_PROMOTION_AND_REVIEW',
        requiredPredicates: [],
        requiredDecisions: ['MDC-D8A/1#D8A-SOLO (isolated wave2ThatSat19IsolatedSuccessor promotion)'],
        stagedSuccessorArtifact: 'docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-19-revisions-32-candidate.v1.json',
        summary: 'Base digest rejected (-pp1); PR #931 staged PATH_A successor (2fff637e...) + wave2ThatSat19IsolatedSuccessor.js awaiting Owner promotion + Round-2 Carbon High review.'
    }),
    'P2:that_sat:quan_loc:1': Object.freeze({
        primaryBlocker: 'domain_key',
        blockerCategories: ['domain_key', 'authoring', 'editorial'],
        disposition: 'BLOCKED_SOURCE_LIMITED_DO_NOT_SUBMIT',
        requiredPredicates: [],
        requiredDecisions: ['MDC-D3/1#D3-HUA-AGREE (忌, alongside active L-10)', 'CO-1/EX-1', 'r2 same-ID successor authoring + fresh editorial review (cell covered by P2:that_sat:quan_loc:2)'],
        summary: 'AI_NO_DECISION: J2:742 Vũ Khúc tail carries 陷宮及陀鈴劫忌功名無分 (D3-HUA-AGREE / CO-1 / EX-1 + r2 authoring unresolved; P2-BR/D1/L-10 already active; cell covered by P2:that_sat:quan_loc:2).'
    }),
    'P2:liem_trinh:quan_loc:1': Object.freeze({
        primaryBlocker: 'domain_key',
        blockerCategories: ['domain_key', 'authoring', 'editorial'],
        disposition: 'BLOCKED_SOURCE_LIMITED_DO_NOT_SUBMIT',
        requiredPredicates: [],
        requiredDecisions: ['Reciprocal pair relation ruling (SHOWN_TOGETHER / qualifies)', 'CO-1/EX-1', 'r2 same-ID successor authoring + fresh editorial review (cell covered by P2:liem_trinh:quan_loc:2)'],
        summary: 'AI_NO_DECISION: J2:747 Tham Lang entry carries 陷宮貪汙之官，加羊陀空劫平常 at Tỵ/Hợi (reciprocal pair relation + CO-1/EX-1 + r2 authoring unresolved; P2-BR/D1 already active; cell covered by P2:liem_trinh:quan_loc:2).'
    }),
    'P2:thai_am:quan_loc:1': Object.freeze({
        primaryBlocker: 'domain_key',
        blockerCategories: ['domain_key', 'authoring', 'editorial', 'disputed_qa'],
        disposition: 'BLOCKED_SOURCE_LIMITED_DO_NOT_SUBMIT',
        requiredPredicates: [],
        requiredDecisions: ['CSI-D-052 resolution (v3Inputs.js:208, J2:743 太陰同，陷宮胥更論)', 'CO-1/EX-1', 'r2 same-ID successor authoring + fresh editorial review (cell covered by P2:thai_am:quan_loc:2)'],
        summary: 'AI_NO_DECISION: J2:746 Thái Âm 陷地 and J2:743 天同/太陰同陷宮 (dispute CSI-D-052, plus CO-1/EX-1 + r2 authoring; D1/P2-BR already active; cell covered by P2:thai_am:quan_loc:2).'
    }),
    'P2:tu_vi:quan_loc:1': Object.freeze({
        primaryBlocker: 'domain_key',
        blockerCategories: ['domain_key', 'authoring', 'editorial', 'disputed_qa'],
        disposition: 'BLOCKED_SOURCE_LIMITED_DO_NOT_SUBMIT',
        requiredPredicates: [],
        requiredDecisions: ['CSI-D-053 resolution (v3Inputs.js:208, J2:738 vs J2:745 羊陀火鈴 contradiction)', 'OD-P2-HAO-01 (耗)', 'CO-1/EX-1', 'r2 same-ID successor authoring + fresh editorial review (cell covered by P2:tu_vi:quan_loc:2)'],
        summary: 'AI_NO_DECISION: J2:738 vs J2:745 羊陀火鈴 contradiction (dispute CSI-D-053) and J2:745 無羊陀火鈴空耗全美 (OD-P2-HAO-01 + CO-1/EX-1 + r2 authoring; D1/P2-BR already active; cell covered by P2:tu_vi:quan_loc:2).'
    }),
    'P2:loc_ton:dien_trach:1': Object.freeze({
        primaryBlocker: 'authoring',
        blockerCategories: ['authoring', 'disputed_qa', 'editorial'],
        disposition: 'HOLD_DO_NOT_SUBMIT_SUPERSEDED_BY_R2',
        requiredPredicates: [],
        requiredDecisions: ['NONE_KEEP_WITHHELD_SUPERSEDED_BY_P2:loc_ton:dien_trach:2'],
        summary: 'AI_NO_DECISION: omitted adverse J2:783 clause 加羊陀火鈴空劫田宅少 under exclusion:null; superseded by released P2:loc_ton:dien_trach:2.'
    })
});

export function evaluateWithheld11Readiness(root = DEFAULT_ROOT) {
    const absArtifact = path.join(root, V3_PATHS.artifact);
    const committedText = fs.readFileSync(absArtifact, 'utf8');
    const committedArtifact = JSON.parse(committedText);
    const v3ReleaseLfSha256 = sha256Lf(committedText);

    const inputs = readV3Inputs(undefined, root);
    const { evaluation } = deriveV3Release(inputs);
    const packet = JSON.parse(inputs.packet);
    const ledger = JSON.parse(inputs.aiLedger);
    const ledgerByStar = new Map((ledger.entries ?? []).map((e) => [e.starId, e]));

    const committedWithheld = committedArtifact.candidates.filter((c) => c.publication !== 'released');
    const evaluatedWithheld = evaluation.records.filter((r) => !r.eligible);

    if (committedWithheld.length !== 11 || evaluatedWithheld.length !== 11) {
        throw new Error(`EXPECTED_11_WITHHELD_GOT:${committedWithheld.length}/${evaluatedWithheld.length}`);
    }

    const items = evaluatedWithheld.map((ev) => {
        const rec = packet.records.find((r) => r.starId === ev.starId);
        const unitId = rec.definition.unitId;
        const meta = WITHHELD_CLASSIFICATION[unitId];
        if (!meta) throw new Error(`UNCLASSIFIED_WITHHELD_UNIT:${unitId}`);
        for (const cat of meta.blockerCategories) {
            if (!BLOCKER_CATEGORIES.includes(cat)) throw new Error(`INVALID_BLOCKER_CATEGORY:${cat}`);
        }
        const ledgerEntry = ledgerByStar.get(ev.starId);
        const decisions = ledgerEntry?.aiVerification ?? [];
        const latestDecision = decisions.at(-1) ?? null;

        let stagedSuccessorSha256 = null;
        if (meta.stagedSuccessorArtifact) {
            const p = path.join(root, meta.stagedSuccessorArtifact);
            if (fs.existsSync(p)) stagedSuccessorSha256 = sha256Lf(fs.readFileSync(p, 'utf8'));
        }

        return {
            unitId,
            starId: ev.starId,
            publication: 'withheld',
            reasons: ev.reasons,
            contentDigest: ev.contentDigest,
            sourceRevision: rec.sourceRevision,
            encodeStatus: rec.definition.lineage?.unit?.encodeStatus ?? null,
            unitBlockers: rec.definition.lineage?.unit?.blockers ?? [],
            primaryBlocker: meta.primaryBlocker,
            blockerCategories: meta.blockerCategories,
            disposition: meta.disposition,
            requiredPredicates: meta.requiredPredicates,
            requiredDecisions: meta.requiredDecisions,
            latestLedgerDecision: latestDecision
                ? {
                    decision: latestDecision.decision,
                    reviewedDigest: latestDecision.reviewedDigest,
                    reportPath: latestDecision.reportPath,
                    reportSha256: latestDecision.reportSha256
                }
                : null,
            stagedSuccessorArtifact: meta.stagedSuccessorArtifact ?? null,
            stagedSuccessorSha256,
            summary: meta.summary
        };
    });

    const byPrimaryBlocker = Object.fromEntries(BLOCKER_CATEGORIES.map((c) => [c, 0]));
    const byAnyBlocker = Object.fromEntries(BLOCKER_CATEGORIES.map((c) => [c, 0]));
    for (const item of items) {
        byPrimaryBlocker[item.primaryBlocker] += 1;
        for (const c of item.blockerCategories) byAnyBlocker[c] += 1;
    }

    return {
        schema: 'b3.withheld-11-readiness/1',
        v3ReleaseArtifact: V3_PATHS.artifact,
        v3ReleaseLfSha256,
        totalCandidates: evaluation.records.length,
        releasedCount: evaluation.eligibleStarIds.length,
        withheldCount: items.length,
        countsByPrimaryBlocker: byPrimaryBlocker,
        countsByAnyBlocker: byAnyBlocker,
        w25EditorialRemediations: {
            'W25-D-01': 'REMEDIATED_AND_RELEASED (P2:loc_ton:thien_di:1 via V3-QA-102 / REVISIONS-34)',
            'W25-D-02': 'REMEDIATED_AND_RELEASED (P2:da_la:quan_loc:1 via V3-QA-103 / REVISIONS-34)',
            'W25-D-03': 'OPEN_POST_RELEASE_AUDIT (P2:tham_lang:phuc_duc:2 empty sentenceMap sourceIds; released record)',
            'W25-D-04': 'OPEN_POST_RELEASE_AUDIT (P2:thien_luong:no_boc:2 non-canonical sentenceMap schema; released record)'
        },
        items
    };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const report = evaluateWithheld11Readiness();
    console.log(JSON.stringify(report, null, 2));
}

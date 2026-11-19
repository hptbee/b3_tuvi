import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { checkMarkdownFile } from "../../scripts/check-doc-links.mjs";
import {
  createChartCastCache,
  preflightSupportingBatches,
  preflightSupportingBatches as runSupportingBatchPreflight,
  resolvePreflightAuthority
} from "../../scripts/release/preflight-supporting-batches.mjs";
import { makeTrustedBaseV2 } from "../../scripts/trust/authority-v2-adapter.mjs";
import { makeTrustedBase } from "../../scripts/trust/oa1-adapter.mjs";
import {
  activeDecisions,
  COMBINED_AUTHORITY_MODE,
  inspectAuthority
} from "../src/knowledge/semantics/domainContracts/authority.js";
import { combineDomainAuthority } from "../src/knowledge/semantics/domainContracts/authorityCombined.js";
import {
  closeDecisions,
  SUPPORTING_REACHABLE_DECISION_KEYS
} from "../src/knowledge/semantics/domainContracts/contracts.js";
import { loadDomainContractAuthority } from "../src/knowledge/semantics/domainContracts/loadAuthority.js";
import { loadDomainContractAuthorityV2 } from "../src/knowledge/semantics/domainContracts/loadAuthorityV2.js";
import { evaluateSupportingPendingUnit } from "../src/knowledge/semantics/domainContracts/supportingPendingEval.js";
import { digestOf } from "../src/knowledge/v3Release/v3Content.js";
import { normalizedChartCastOf } from "../src/routes/contextualRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "../..");

const SA05_DIR_REL =
  "docs/engineering/release-preparation/supporting-wave6-expansion/sa05-ext-batch-fg";
const SA05_JSON_REL = `${SA05_DIR_REL}/ext-batch-fg-ast-resolutions.v1.json`;
const SA05_MD_REL = `${SA05_DIR_REL}/EXT_BATCH_FG_REMEDIATION.md`;
const BATCH_F_REL =
  "docs/engineering/release-preparation/supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json";
const BATCH_G_REL =
  "docs/engineering/release-preparation/supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json";
const SUPBR_MATRIX_REL =
  "docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json";
const VERB_HAO_REL =
  "docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json";
const J2_REL =
  "docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt";

function loadGenuineLiveAuthority(root) {
  const rtSrc = fs.readFileSync(
    path.join(root, "backend/src/knowledge/v3Release/v3Runtime.js"),
    "utf8"
  );
  const revV1 = rtSrc.match(/V3_DOMAIN_AUTHORITY_BASE='([0-9a-f]{40})'/)?.[1];
  const revV2 = rtSrc.match(
    /V3_DOMAIN_AUTHORITY_V2_BASE='([0-9a-f]{40})'/
  )?.[1];
  assert.ok(
    revV1 && revV2,
    "Pinned V1/V2 authority bases must exist in v3Runtime.js"
  );
  const now = Date.parse("2026-11-18T00:00:00.000Z");
  const v1 = loadDomainContractAuthority(root, now, {
    trustedBase: makeTrustedBase({ repoRoot: root, revision: revV1 })
  });
  const v2 = loadDomainContractAuthorityV2(root, now, {
    trustedBase: makeTrustedBaseV2({ repoRoot: root, revision: revV2 }),
    v1Capability: v1.capability
  });
  const combined = combineDomainAuthority(v1.capability, v2.capability, {
    expectedRevisionV2: revV2
  });
  const report = inspectAuthority(combined);
  assert.equal(report?.mode, COMBINED_AUTHORITY_MODE);
  assert.equal(report?.adopted, true);
  assert.equal(report?.simulated, false);
  return combined;
}

const LIVE_AUTHORITY_CAP = loadGenuineLiveAuthority(ROOT);
const LIVE_ACTIVE_DECISIONS = activeDecisions(LIVE_AUTHORITY_CAP);
const SIM_ALL_SUPPORTING_DECISIONS = new Set(
  SUPPORTING_REACHABLE_DECISION_KEYS
);

const FORBIDDEN_BRIGHTNESS_5 = new Set([
  "hoa_tinh",
  "linh_tinh",
  "ta_phu",
  "huu_bat",
  "van_xuong"
]);

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), "utf8"));
}

function sha256Hex(text) {
  return createHash("sha256").update(Buffer.from(text, "utf8")).digest("hex");
}

function collectOps(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (typeof node.op === "string") out.push(node);
  if (Array.isArray(node.items)) {
    for (const child of node.items) collectOps(child, out);
  }
  if (node.item && typeof node.item === "object") {
    collectOps(node.item, out);
  }
  return out;
}

const CHART_CACHE = new Map();
function castChart(input) {
  const key = JSON.stringify(input);
  if (!CHART_CACHE.has(key)) {
    const res = normalizedChartCastOf(input);
    assert.ok(res?.chart, `normalizedChartCastOf failed for ${key}`);
    CHART_CACHE.set(key, res.chart);
  }
  return CHART_CACHE.get(key);
}

describe("SA-05 Wave 6 Extended Batch F/G Semantic Blocker & AST Resolutions", () => {
  const sa05 = readJson(SA05_JSON_REL);
  const batchF = readJson(BATCH_F_REL);
  const batchG = readJson(BATCH_G_REL);
  const supbrMatrix = readJson(SUPBR_MATRIX_REL);
  const verbHaoMatrix = readJson(VERB_HAO_REL);
  const j2Lines = fs
    .readFileSync(path.join(ROOT, J2_REL), "utf8")
    .replace(/\r\n/g, "\n")
    .split("\n");

  const batchFById = new Map(batchF.candidates.map((c) => [c.unitId, c]));
  const batchGById = new Map(batchG.candidates.map((c) => [c.unitId, c]));
  const allBatchById = new Map([...batchFById, ...batchGById]);
  const supbrCellByIndex = new Map(
    supbrMatrix.targetedCells.map((c) => [c.index, c])
  );
  const verbHaoById = new Map(
    verbHaoMatrix.clauses.map((c) => [c.blockerId, c])
  );

  test("SA-05 owned files use LF-only line endings and valid Markdown relative links", () => {
    for (const rel of [
      SA05_JSON_REL,
      SA05_MD_REL,
      "backend/test/supportingWave6Sa05ExtBatchFg.test.mjs"
    ]) {
      const raw = fs.readFileSync(path.join(ROOT, rel), "utf8");
      assert.equal(raw.includes("\r"), false, `CR byte found in ${rel}`);
    }

    const brokenLinks = checkMarkdownFile(path.join(ROOT, SA05_MD_REL), ROOT);
    assert.deepEqual(brokenLinks, []);
  });

  test("ext-batch-fg-ast-resolutions.v1.json has exact schema, governance posture, and 17-cohort partition (3 partial-match + 14 all-host fail-closed)", () => {
    assert.equal(sa05.schema, "b3.wave6-sa05-ext-fg-resolutions/1");
    assert.equal(sa05.workstreamId, "SA-05");
    assert.equal(sa05.wave, "wave6");
    assert.equal(sa05.status, "PREPARED_EXT_BLOCKER_GATED_INERT");
    assert.equal(sa05.publication, "WITHHELD");
    assert.equal(sa05.registeredInV3Release, false);
    assert.equal(sa05.interpretationAllowed, false);

    assert.equal(sa05.governance.sourceAuthentication, "UNRESOLVED");
    assert.equal(sa05.governance.rights, "UNRESOLVED");
    assert.equal(sa05.governance.editorialRelease, "WITHHELD");
    assert.equal(sa05.governance.expertVerified, false);
    assert.equal(sa05.governance.failClosedUnresolvedLeavesPreserved, true);
    assert.equal(sa05.governance.forbiddenBrightness5Enforced, true);
    assert.equal(sa05.governance.modernCopyrightedTextExcluded, true);

    assert.equal(sa05.summary.totalAuditedCohorts, 17);
    assert.equal(sa05.summary.totalDistinctCells, 17);
    assert.equal(sa05.summary.batchFCohortCount, 10);
    assert.equal(sa05.summary.batchGCohortCount, 7);
    assert.equal(sa05.summary.orBranchingPartialMatchCohortCount, 3);
    assert.equal(sa05.summary.orBranchingPartialMatchBatchFCount, 1);
    assert.equal(sa05.summary.orBranchingPartialMatchBatchGCount, 2);
    assert.equal(sa05.summary.allHostFailClosedCohortCount, 14);
    assert.equal(sa05.summary.allHostFailClosedBatchFCount, 9);
    assert.equal(sa05.summary.allHostFailClosedBatchGCount, 5);
    assert.equal(sa05.summary.totalEngineCastControls, 67);
    assert.equal(sa05.summary.batchFEngineCastControls, 34);
    assert.equal(sa05.summary.batchGEngineCastControls, 33);
    assert.equal(sa05.summary.all17PreserveUnresolvedLeaf, true);
    assert.equal(sa05.summary.zeroUnresolvedLeavesWeakenedOrRemoved, true);

    assert.equal(sa05.orBranchingPartialMatchCohorts.length, 3);
    assert.equal(sa05.allHostFailClosedCohorts.length, 14);

    assert.deepEqual(
      sa05.orBranchingPartialMatchCohorts.map((c) => c.unitId),
      [
        "P2:linh_tinh:huynh_de:1",
        "P2:van_khuc:quan_loc:1",
        "P2:van_khuc:tat_ach:1"
      ]
    );

    const allSa05Ids = [
      ...sa05.orBranchingPartialMatchCohorts.map((c) => c.unitId),
      ...sa05.allHostFailClosedCohorts.map((c) => c.unitId)
    ];
    assert.equal(new Set(allSa05Ids).size, 17);
    assert.deepEqual(
      [...allSa05Ids].sort(),
      [...allBatchById.keys()].sort()
    );
  });

  test("All 17 SA-05 cohort records reconcile 1:1 with Batch F, Batch G, derived-juan2.txt SHA-256 spans, and canonical candidate digests", () => {
    const combinedCohorts = [
      ...sa05.orBranchingPartialMatchCohorts,
      ...sa05.allHostFailClosedCohorts
    ];

    for (const entry of combinedCohorts) {
      const upstream = allBatchById.get(entry.unitId);
      assert.ok(upstream, `Missing upstream candidate ${entry.unitId}`);

      const expectedBatchId = batchFById.has(entry.unitId)
        ? "batch-f-supctx-ext-gated"
        : "batch-g-supbr-ext-gated";
      assert.equal(entry.batchId, expectedBatchId);
      assert.equal(entry.starId, upstream.starId);
      assert.equal(entry.palace, upstream.palace);
      assert.equal(entry.cell, upstream.cell);
      assert.equal(entry.j2Line, upstream.sourceProvenance.line);
      assert.equal(entry.j2EndLine, upstream.sourceProvenance.endLine);
      assert.equal(entry.lfSpanSha256, upstream.sourceProvenance.lfSpanSha256);
      assert.equal(entry.verbatimClause, upstream.sourceProvenance.clause);

      const spanText = j2Lines
        .slice(entry.j2Line - 1, entry.j2EndLine)
        .join("\n");
      assert.equal(
        spanText,
        entry.verbatimClause,
        `J2 text mismatch on ${entry.unitId}`
      );
      assert.equal(
        sha256Hex(spanText),
        entry.lfSpanSha256,
        `J2 LF span SHA-256 mismatch on ${entry.unitId}`
      );

      assert.equal(
        entry.candidateDigestSha256,
        upstream.releaseEligibility.candidateDigestSha256,
        `candidateDigestSha256 mismatch on ${entry.unitId}`
      );
      const { releaseEligibility: _omitted, ...coreCandidate } = upstream;
      assert.equal(
        digestOf(coreCandidate),
        entry.candidateDigestSha256,
        `digestOf(coreCandidate) mismatch on ${entry.unitId}`
      );

      const expectedContracts = [
        ...new Set(
          upstream.releaseEligibility.requiredDecisions.map(
            (k) => k.split("#")[0]
          )
        )
      ].sort();
      assert.deepEqual(entry.requiredContracts, expectedContracts);
      assert.deepEqual(
        entry.requiredDecisions,
        upstream.releaseEligibility.requiredDecisions
      );
      assert.deepEqual(
        entry.extraBlockerIds,
        upstream.releaseEligibility.extraBlockerIds
      );
    }
  });

  test("All 3 or-branching partial-match cohorts evaluate to MATCH on their clean limb and UNRESOLVED on their contested limb while preserving their fail-closed unresolved leaf", () => {
    for (const cohort of sa05.orBranchingPartialMatchCohorts) {
      const upstream = allBatchById.get(cohort.unitId);
      const p2Unit = upstream.conditionsAndExceptions.p2Unit;
      const controls = upstream.witnesses.engineCastControls;
      const expectedStatuses =
        upstream.witnesses.expectedStatusesUnderRequiredDecisions;

      // 1. Verify preserved unresolved leaf still exists in p2Unit.predicate
      const fullOps = collectOps(p2Unit.predicate);
      const unresolvedOps = fullOps.filter((n) => n.op === "unresolved");
      assert.ok(
        unresolvedOps.length >= 1,
        `Expected preserved unresolved leaf in ${cohort.unitId}`
      );
      assert.ok(
        unresolvedOps.some(
          (n) =>
            n.key === cohort.preservedUnresolvedLeaf.key &&
            n.reason === cohort.preservedUnresolvedLeaf.reason
        ),
        `Missing expected unresolved leaf ${cohort.preservedUnresolvedLeaf.key} in ${cohort.unitId}`
      );

      // 2. Verify cleanMatchLimb.astPredicate has zero unresolved leaves
      const cleanLimbOps = collectOps(cohort.cleanMatchLimb.astPredicate);
      assert.equal(
        cleanLimbOps.filter((n) => n.op === "unresolved").length,
        0,
        `Clean limb of ${cohort.unitId} must not contain op: unresolved`
      );

      // 3. Under live AUTHORITY_V2, all controls fail closed to UNRESOLVED
      for (const [ctrlKey, ctrl] of Object.entries(controls)) {
        const chart = castChart(ctrl.input);
        const liveEval = evaluateSupportingPendingUnit({
          p2Unit,
          chart,
          active: LIVE_ACTIVE_DECISIONS
        });
        assert.equal(
          liveEval.status,
          "UNRESOLVED",
          `${cohort.unitId}:${ctrlKey} must fail closed under AUTHORITY_V2`
        );
      }

      // 4. Under requiredDecisions (and all supporting decisions), verify clean MATCH vs contested UNRESOLVED
      const reqClosed = closeDecisions(cohort.requiredDecisions);

      const cleanLimbStandaloneP2Unit = {
        ...p2Unit,
        predicate: cohort.cleanMatchLimb.astPredicate
      };

      for (const posKey of cohort.cleanMatchLimb.positiveWitnessKeys) {
        assert.equal(
          expectedStatuses[posKey],
          "MATCH",
          `Expected ${cohort.unitId}:${posKey} to be MATCH`
        );
        const chart = castChart(controls[posKey].input);

        for (const active of [reqClosed, SIM_ALL_SUPPORTING_DECISIONS]) {
          const fullEval = evaluateSupportingPendingUnit({
            p2Unit,
            chart,
            active
          });
          assert.equal(
            fullEval.status,
            "MATCH",
            `${cohort.unitId}:${posKey} must evaluate to MATCH on full p2Unit`
          );

          const cleanEval = evaluateSupportingPendingUnit({
            p2Unit: cleanLimbStandaloneP2Unit,
            chart,
            active
          });
          assert.equal(
            cleanEval.status,
            "MATCH",
            `${cohort.unitId}:${posKey} must evaluate to MATCH on extracted cleanMatchLimb.astPredicate`
          );
        }
      }

      for (const contestedKey of cohort.contestedUnresolvedLimb
        .contestedWitnessKeys) {
        assert.equal(
          expectedStatuses[contestedKey],
          "UNRESOLVED",
          `Expected ${cohort.unitId}:${contestedKey} to be UNRESOLVED`
        );
        const chart = castChart(controls[contestedKey].input);

        for (const active of [reqClosed, SIM_ALL_SUPPORTING_DECISIONS]) {
          const fullEval = evaluateSupportingPendingUnit({
            p2Unit,
            chart,
            active
          });
          assert.equal(
            fullEval.status,
            "UNRESOLVED",
            `${cohort.unitId}:${contestedKey} must stay fail-closed UNRESOLVED`
          );
        }
      }

      for (const negKey of cohort.negativeWitnessKeys) {
        const expected = expectedStatuses[negKey];
        assert.ok(
          expected === "NO_MATCH" || expected === "EXCLUDED",
          `Expected ${cohort.unitId}:${negKey} to be NO_MATCH or EXCLUDED`
        );
        const chart = castChart(controls[negKey].input);
        const fullEval = evaluateSupportingPendingUnit({
          p2Unit,
          chart,
          active: reqClosed
        });
        assert.equal(fullEval.status, expected);
      }
    }
  });

  test("All 14 all-host fail-closed cohorts preserve their op: unresolved leaf, never evaluate to MATCH, and evaluate to UNRESOLVED on every host-matching non-excluded witness", () => {
    for (const cohort of sa05.allHostFailClosedCohorts) {
      const upstream = allBatchById.get(cohort.unitId);
      const p2Unit = upstream.conditionsAndExceptions.p2Unit;
      const controls = upstream.witnesses.engineCastControls;
      const expectedStatuses =
        upstream.witnesses.expectedStatusesUnderRequiredDecisions;

      // 1. Exact AST equality and preserved unresolved leaf
      assert.deepEqual(
        cohort.minimalSourceBoundAstResolution.currentFailClosedAst,
        p2Unit.predicate,
        `currentFailClosedAst mismatch on ${cohort.unitId}`
      );

      const ops = collectOps(p2Unit.predicate);
      const unresolvedOps = ops.filter((n) => n.op === "unresolved");
      assert.ok(
        unresolvedOps.length >= 1,
        `${cohort.unitId} must contain at least one op: unresolved leaf`
      );
      assert.ok(
        unresolvedOps.some(
          (n) =>
            n.key === cohort.preservedUnresolvedLeaf.key &&
            n.reason === cohort.preservedUnresolvedLeaf.reason
        ),
        `Preserved unresolved leaf mismatch on ${cohort.unitId}`
      );

      // 2. FORBIDDEN_BRIGHTNESS_5 stars never emit op: brightness or require MDC-SUPBR/1#SUP-BR
      if (FORBIDDEN_BRIGHTNESS_5.has(cohort.starId)) {
        assert.equal(
          ops.filter((n) => n.op === "brightness").length,
          0,
          `${cohort.unitId} (${cohort.starId}) must not contain op: brightness`
        );
        assert.equal(
          cohort.requiredDecisions.includes("MDC-SUPBR/1#SUP-BR"),
          false,
          `${cohort.unitId} (${cohort.starId}) must not depend on MDC-SUPBR/1#SUP-BR`
        );
      }

      // 3. Reconcile decisionDependencies against supbr-ext-primary-witness-matrix.v1.json and verb-hao-18-clause-decomposition.v1.json
      const brDep = cohort.decisionDependencies.odSupBrExt01;
      if (brDep && brDep.matrixCellIndex !== null) {
        const matrixCell = supbrCellByIndex.get(brDep.matrixCellIndex);
        assert.ok(
          matrixCell,
          `Missing supbr matrix cell #${brDep.matrixCellIndex} for ${cohort.unitId}`
        );
        assert.equal(matrixCell.starId, cohort.starId);
        assert.equal(matrixCell.palace, cohort.palace);
        assert.equal(matrixCell.j2Line, cohort.j2Line);
        assert.equal(
          brDep.statusUnderOptionA,
          matrixCell.statusUnderOptionA
        );
      }

      const vhDep = cohort.decisionDependencies.odSupVerbHao01;
      if (vhDep) {
        const vhClause = verbHaoById.get(vhDep.blockerId);
        assert.ok(
          vhClause,
          `Missing verb-hao clause ${vhDep.blockerId} for ${cohort.unitId}`
        );
        assert.equal(vhDep.subQuestionId, vhClause.subQuestionId);
        assert.equal(
          vhClause.preparedUnitIds.includes(cohort.unitId),
          true,
          `${vhDep.blockerId} must include ${cohort.unitId}`
        );
      }

      // 4. Verify witness controls cover 100% of upstream controls and zero controls evaluate to MATCH
      const allExpectedKeys = Object.keys(expectedStatuses).sort();
      const partitionedKeys = [
        ...cohort.hostUnresolvedWitnessKeys,
        ...cohort.negativeAndExcludedWitnessKeys
      ].sort();
      assert.deepEqual(
        partitionedKeys,
        allExpectedKeys,
        `Witness key partition mismatch on ${cohort.unitId}`
      );
      assert.ok(
        cohort.hostUnresolvedWitnessKeys.length >= 1,
        `${cohort.unitId} must have at least one hostUnresolvedWitnessKey`
      );

      const reqClosed = closeDecisions(cohort.requiredDecisions);

      for (const hostKey of cohort.hostUnresolvedWitnessKeys) {
        assert.equal(
          expectedStatuses[hostKey],
          "UNRESOLVED",
          `${cohort.unitId}:${hostKey} must be expected UNRESOLVED`
        );
        const chart = castChart(controls[hostKey].input);

        for (const active of [
          LIVE_ACTIVE_DECISIONS,
          reqClosed,
          SIM_ALL_SUPPORTING_DECISIONS
        ]) {
          const evalRes = evaluateSupportingPendingUnit({
            p2Unit,
            chart,
            active
          });
          assert.notEqual(
            evalRes.status,
            "MATCH",
            `${cohort.unitId}:${hostKey} must NEVER evaluate to MATCH`
          );
          assert.equal(
            evalRes.status,
            "UNRESOLVED",
            `${cohort.unitId}:${hostKey} must evaluate to UNRESOLVED`
          );
        }
      }

      for (const negKey of cohort.negativeAndExcludedWitnessKeys) {
        const expected = expectedStatuses[negKey];
        assert.ok(
          expected === "NO_MATCH" || expected === "EXCLUDED",
          `${cohort.unitId}:${negKey} must be expected NO_MATCH or EXCLUDED`
        );
        const chart = castChart(controls[negKey].input);
        const evalRes = evaluateSupportingPendingUnit({
          p2Unit,
          chart,
          active: reqClosed
        });
        assert.equal(evalRes.status, expected);
      }
    }
  });

  test("runSupportingBatchPreflight (preflightSupportingBatches) passes on Batch F and Batch G with 0 errors and promotionAuthorized: false", () => {
    assert.equal(runSupportingBatchPreflight, preflightSupportingBatches);
    const realAuth = resolvePreflightAuthority(ROOT);
    const cache = createChartCastCache();
    const report = runSupportingBatchPreflight({
      repoRoot: ROOT,
      authority: realAuth.capability,
      inputs: [BATCH_F_REL, BATCH_G_REL],
      chartCache: cache
    });

    assert.equal(
      report.validationOk,
      true,
      `Validation errors: ${JSON.stringify(report.errors)}`
    );
    assert.equal(
      report.hasConflicts,
      false,
      `Conflicts: ${JSON.stringify(report.conflicts)}`
    );
    assert.equal(report.preflightValid, true);
    assert.equal(report.promotionAuthorized, false);
    assert.equal(report.summary.candidateCount, 17);
    assert.equal(report.summary.distinctCellCount, 17);
    assert.deepEqual(report.conflicts, []);
    assert.deepEqual(report.errors, []);
  });
});


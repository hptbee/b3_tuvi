import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../src/engine/chartInput.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson, sha256Hex } from '../src/knowledge/stars/starContent.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { preflightSupportingBatches } from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  PRE_859_V2_AUTHORITY_BASE,
  decodeV3RecordCell,
} from '../../docs/engineering/release-preparation/supporting-wave9-supctx-evidence/build-wave9-supctx-evidence.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

const WAVE9_DIR = path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave9-supctx-evidence');
const BUILDER_PATH = path.join(WAVE9_DIR, 'build-wave9-supctx-evidence.mjs');
const EVIDENCE_PATH = path.join(WAVE9_DIR, 'wave9-supctx-evidence.v1.json');
const HANDOFF_MD_PATH = path.join(WAVE9_DIR, 'WAVE9_SUPCTX_RELEASE_EVIDENCE_HANDOFF.md');
const TEST_PATH = __filename;

const SUPCTX_V2_COMMIT = '048371b397227c5c585fb26be3c106e1a71eddd7';
const SUPCTX_ACTIVE_KEYS = [
  'MDC-SUPCTX/1#SUP-EX1',
  'MDC-SUPCTX/1#SUP-SOLO',
  'MDC-SUPCTX/1#SUP-ZONE',
];

function readJson(absPath) {
  return JSON.parse(fs.readFileSync(absPath, 'utf8'));
}

describe('Wave 9 MDC-SUPCTX/1 (S1-S3) release-evidence & canonical witness package', () => {
  let pkg;
  let pre859Cap;
  let liveCap;
  let supctxCap;
  let pre859Active;
  let liveActive;
  let supctxActive;
  let batchByUnit;

  before(() => {
    pkg = readJson(EVIDENCE_PATH);

    const now = Date.now();
    pre859Cap = loadPublishedDomainAuthority(REPO_ROOT, now, V3_DOMAIN_AUTHORITY_BASE, PRE_859_V2_AUTHORITY_BASE);
    assert.ok(pre859Cap, 'Pinned pre-#859 domain authority must load cleanly in git worktree');
    pre859Active = activeDecisions(pre859Cap);

    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759', 'Live V3_DOMAIN_AUTHORITY_V2_BASE reflects merged #1066 Scope-005 transition (descendant of #854)');
    liveCap = loadPublishedDomainAuthority(REPO_ROOT, now);
    assert.ok(liveCap, 'Live post-#859 domain authority must load cleanly');
    liveActive = activeDecisions(liveCap);

    supctxCap = loadPublishedDomainAuthority(REPO_ROOT, now, V3_DOMAIN_AUTHORITY_BASE, SUPCTX_V2_COMMIT);
    assert.ok(supctxCap, 'Merged PR #854 MDC-SUPCTX/1 authority should load cleanly');
    supctxActive = activeDecisions(supctxCap);
    for (const key of SUPCTX_ACTIVE_KEYS) {
      assert.equal(pre859Active.has(key), false, `Pre-#859 authority must keep ${key} inactive`);
      assert.equal(liveActive.has(key), true, `Live post-#859 authority must activate ${key}`);
      assert.equal(supctxActive.has(key), true, `PR #854 authority must activate ${key}`);
    }
    assert.equal(liveActive.has('MDC-SUPCTX/1#SUP-XIANGSHENG'), false);
    assert.equal(supctxActive.has('MDC-SUPCTX/1#SUP-XIANGSHENG'), false);

    const batchA = readJson(path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json'));
    const batchB = readJson(path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json'));
    const batchM = readJson(path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json'));
    batchByUnit = new Map([
      ...batchA.candidates.map((c) => [c.unitId, c]),
      ...batchB.candidates.map((c) => [c.unitId, c]),
      ...batchM.candidates
        .filter((c) => c.unitId === 'P2:loc_ton:dien_trach:2' || c.unitId === 'P2:loc_ton:dien_trach:3')
        .map((c) => [c.unitId, c]),
    ]);
    assert.equal(batchByUnit.size, 20);
  });

  it('uses pure LF line endings and a single trailing newline on all 4 Wave 9 files', () => {
    for (const filePath of [BUILDER_PATH, EVIDENCE_PATH, HANDOFF_MD_PATH, TEST_PATH]) {
      const raw = fs.readFileSync(filePath);
      assert.equal(raw.includes(0x0d), false, `CRLF byte found in ${path.relative(REPO_ROOT, filePath)}`);
      assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, filePath)}`);
      assert.notEqual(raw.at(-2), 0x0a, `Extra blank trailing LF in ${path.relative(REPO_ROOT, filePath)}`);
    }
  });

  it('passes checkMarkdownFile with zero broken links on WAVE9_SUPCTX_RELEASE_EVIDENCE_HANDOFF.md', () => {
    const broken = checkMarkdownFile(HANDOFF_MD_PATH, REPO_ROOT);
    assert.deepEqual(broken, []);
  });

  it('passes build-wave9-supctx-evidence.mjs --check deterministically', () => {
    const stdout = execFileSync(process.execPath, [BUILDER_PATH, '--check'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.match(stdout, /^PASS wave9-supctx-evidence check:/);
  });

  it('enforces packageSha256 digest integrity and INERT / UNRESOLVED governance locks', () => {
    assert.equal(pkg.schema, 'b3.anti2-wave9-supctx-release-evidence/1');
    assert.equal(pkg.status, 'INERT_EVIDENCE_HANDOFF_NO_REGISTRATION_NO_REVIEW_NO_RELEASE');
    assert.equal(pkg.publication, 'WITHHELD');
    assert.equal(pkg.registeredInV3Release, false);
    assert.equal(pkg.interpretationAllowed, false);
    assert.equal(pkg.sourceAuthentication, 'UNRESOLVED');
    assert.equal(pkg.rights, 'UNRESOLVED');
    assert.equal(pkg.corpusVerification.derivedJuan2.authenticated, false);
    assert.equal(pkg.corpusVerification.derivedJuan2.originalEditionAuthenticated, false);
    assert.equal(pkg.corpusVerification.derivedJuan2.rights, 'UNRESOLVED');
    assert.equal(pkg.corpusVerification.derivedJuan2.publicRelease, false);

    const { packageSha256, ...rest } = pkg;
    assert.match(packageSha256, /^[a-f0-9]{64}$/);
    assert.equal(sha256Hex(canonicalJson(rest)), packageSha256);
  });

  it('matches derived-juan2.txt exact line numbers, UTF-8 byte offsets/lengths, and SHA-256 digests for all 20 cohorts', () => {
    const j2Path = path.join(REPO_ROOT, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt');
    const rawBuf = fs.readFileSync(j2Path);
    assert.equal(rawBuf.includes(0x0d), false);
    const text = rawBuf.toString('utf8');
    assert.equal(sha256Hex(text), pkg.corpusVerification.derivedJuan2.fileLfSha256);

    const lines = text.split('\n');
    if (lines.at(-1) === '') lines.pop();

    assert.equal(pkg.candidatesVerification.length, 20);
    for (const entry of pkg.candidatesVerification) {
      const span = entry.sourceSpan;
      const actualLine = lines[span.line - 1];
      assert.equal(actualLine, span.clause, `Line mismatch on ${entry.unitId}`);
      assert.equal(sha256Hex(actualLine), span.lfSpanSha256, `Span SHA mismatch on ${entry.unitId}`);
      assert.equal(span.fileLfSha256, pkg.corpusVerification.derivedJuan2.fileLfSha256);
      assert.equal(span.batchSourceShaMatches, true);
      assert.equal(span.originSourceShaMatches, true);

      const byteSlice = rawBuf.subarray(span.utf8ByteOffset, span.utf8ByteOffset + span.utf8ByteLength).toString('utf8');
      assert.equal(byteSlice, span.clause, `UTF-8 byte slice mismatch on ${entry.unitId}`);
      assert.equal(text.slice(span.charStart, span.charEnd), span.clause, `Char span mismatch on ${entry.unitId}`);
    }
  });

  it('reconciles Wave 9 cohorts against post-Wave-7.6 v3-release.v1.json (19 released units across 19 cells + P2:loc_ton:dien_trach:1 withheld, :3 excluded) and 6 released general stars', () => {
    const v3Release = readJson(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'));
    const v3ByCell = new Map();
    for (const rec of v3Release.candidates ?? []) {
      const decoded = decodeV3RecordCell(rec);
      if (!v3ByCell.has(decoded.cell)) v3ByCell.set(decoded.cell, []);
      v3ByCell.get(decoded.cell).push({
        candidateId: rec.candidateId,
        unitId: decoded.unitId,
        publication: rec.publication,
        palace: decoded.palace,
        starId: decoded.starId,
      });
    }

    const distinctCells = new Set();
    for (const entry of pkg.candidatesVerification) {
      distinctCells.add(entry.cell);
      const records = v3ByCell.get(entry.cell) ?? [];
      assert.equal(entry.v3Overlap.cellInV3, true);
      if (entry.cell === 'loc_ton:dien_trach') {
        assert.equal(records.length, 2);
        const withheld1 = records.find((r) => r.unitId === 'P2:loc_ton:dien_trach:1');
        const released2 = records.find((r) => r.unitId === 'P2:loc_ton:dien_trach:2');
        assert.equal(withheld1?.publication, 'withheld');
        assert.equal(released2?.publication, 'released');
        assert.deepEqual(entry.v3Overlap.existingRecords, records);
      } else {
        assert.equal(records.length, 1, `Expected Wave 7.6 released record for ${entry.cell}`);
        assert.equal(records[0].unitId, entry.unitId);
        assert.equal(records[0].publication, 'released');
        assert.deepEqual(entry.v3Overlap.existingRecords, records);
      }
    }
    assert.equal(distinctCells.size, 19);

    const suppStars = readJson(path.join(REPO_ROOT, 'backend/src/knowledge/stars/supporting-star-release.v1.json'));
    const starMap = new Map((suppStars.stars ?? []).map((s) => [s.starId, s.publication]));
    for (const starId of ['da_la', 'huu_bat', 'loc_ton', 'ta_phu', 'van_khuc', 'van_xuong']) {
      assert.equal(starMap.get(starId), 'released', `Supporting star ${starId} must be released`);
    }
  });

  it('replays the 42 legacy "gender": "nam" controls and proves the 4 positive witness flips under canonical gender=1', () => {
    assert.equal(pkg.legacyGenderAuditSummary.totalLegacyControlsAudited, 42);
    assert.equal(pkg.legacyGenderAuditSummary.validateChartInputRawRejected, 42);
    assert.equal(pkg.legacyGenderAuditSummary.shiftedPositiveWitnessesCount, 4);

    const shiftedPairs = pkg.legacyGenderAuditSummary.shiftedPositiveWitnesses;
    assert.deepEqual(
      shiftedPairs.map((s) => `${s.unitId}.${s.controlKey}`),
      [
        'P2:huu_bat:tu_tuc:1.positive',
        'P2:loc_ton:thien_di:1.positive',
        'P2:ta_phu:phu_mau:1.positive',
        'P2:loc_ton:dien_trach:2.positive',
      ],
    );

    for (const item of shiftedPairs) {
      const cand = batchByUnit.get(item.unitId);
      assert.ok(cand);
      const p2Unit = cand.conditionsAndExceptions.p2Unit;
      const rawVal = validateChartInput(item.rawInput);
      assert.equal(rawVal.ok, false, `Legacy string gender must fail validateChartInput on ${item.unitId}`);

      const numInput = { ...item.rawInput, gender: 1 };
      const numVal = validateChartInput(numInput);
      assert.equal(numVal.ok, true);

      const rawCast = normalizedChartCastOf(item.rawInput);
      const numCast = normalizedChartCastOf(numVal.value);
      const rawEval = evaluateSupportingPendingUnit({ p2Unit, chart: rawCast.chart, active: supctxActive });
      const numEval = evaluateSupportingPendingUnit({ p2Unit, chart: numCast.chart, active: supctxActive });

      assert.equal(rawEval.status, 'MATCH');
      assert.equal(numEval.status, item.activeStatusNumericGender1);
      assert.deepEqual([...numEval.reasons], item.activeReasonsNumericGender1);
      assert.notEqual(rawEval.status, numEval.status);
    }
  });

  it('replays EVERY canonical (gender: 1 / -1) ENGINE_CAST witness across all 20 cohorts under pre-#859, live #859, and PR #854 authorities', () => {
    let totalReplayed = 0;
    for (const entry of pkg.candidatesVerification) {
      const cand = batchByUnit.get(entry.unitId);
      const p2Unit = cand.conditionsAndExceptions.p2Unit;
      for (const [branchKey, w] of Object.entries(entry.canonicalWitnesses)) {
        totalReplayed += 1;
        assert.ok(w.input.gender === 1 || w.input.gender === -1, `Non-numeric gender in ${entry.unitId}.${branchKey}`);
        const val = validateChartInput(w.input);
        assert.equal(val.ok, true, `validateChartInput failed for ${entry.unitId}.${branchKey}`);

        const cast = normalizedChartCastOf(val.value);
        assert.ok(cast?.chart?.ok, `normalizedChartCastOf failed for ${entry.unitId}.${branchKey}`);
        const pal = cast.chart.palaces.find((p) => p.functionId === entry.palace);
        assert.ok(pal);
        assert.equal(pal.branchId, w.hostBranch);
        assert.equal((pal.stars ?? []).some((s) => s.starId === entry.starId), w.hostPresent);

        const pre859Res = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: pre859Active });
        assert.equal(pre859Res.status, 'UNRESOLVED', `Pre-#859 authority must stay fail-closed UNRESOLVED on ${entry.unitId}.${branchKey}`);
        assert.deepEqual([...pre859Res.reasons], w.livePre859Authority.reasons);

        const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: liveActive });
        assert.equal(liveRes.status, w.activeSupctxAuthority.status, `Live post-#859 status mismatch on ${entry.unitId}.${branchKey}`);
        assert.deepEqual([...liveRes.reasons], w.activeSupctxAuthority.reasons, `Live post-#859 reasons mismatch on ${entry.unitId}.${branchKey}`);

        const activeRes = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: supctxActive });
        assert.equal(activeRes.status, w.activeSupctxAuthority.status, `Active status mismatch on ${entry.unitId}.${branchKey}`);
        assert.deepEqual([...activeRes.reasons], w.activeSupctxAuthority.reasons, `Active reasons mismatch on ${entry.unitId}.${branchKey}`);
      }
    }
    assert.equal(totalReplayed, pkg.canonicalWitnessCoverageSummary.totalCanonicalWitnesses);
    assert.equal(totalReplayed, 146);
  });

  it('accounts for all 110 remaining prepared/authored units with 0 additional unlocks under MDC-SUPCTX/1 S1-S3 alone', () => {
    assert.equal(pkg.remaining110Accounting.totalPreparedAndAuthoredPool, 130);
    assert.equal(pkg.remaining110Accounting.wave9TargetUnits, 20);
    assert.equal(pkg.remaining110Accounting.totalRemainingUnits, 110);
    assert.equal(pkg.remaining110Accounting.breakdownByPool.batchCtoNRemaining, 85);
    assert.equal(pkg.remaining110Accounting.breakdownByPool.batchOQ1bAuthored, 2);
    assert.equal(pkg.remaining110Accounting.breakdownByPool.batchP1ToP4, 23);
    assert.equal(pkg.remaining110Accounting.unlockableUnderSupctxS1S3Alone, 0);
  });

  it('replays conflictFree18NewCells, variantA_exclusion19Cells, and variantB_adverseOnly19Cells through preflightSupportingBatches against post-Wave-7.6 v3-release.v1.json', () => {
    const r18 = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      inlineBatches: pkg.anti1PatchHandoff.conflictFree18NewCells.batchSlices,
    });
    assert.equal(r18.validationOk, true);
    assert.deepEqual(r18.errors, []);
    assert.equal(r18.hasConflicts, true);
    assert.equal(r18.conflicts.length, 18);
    assert.deepEqual([...new Set(r18.conflicts.map((c) => c.code))], ['V3_RELEASE_UNIT_ID_COLLISION']);
    assert.equal(r18.preflightValid, false);
    assert.equal(r18.summary.contractDecisionsUnlockedCount, 18);
    assert.equal(r18.summary.releaseEligiblePostAuthorityCount, 18);

    const rVarA = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      inlineBatches: pkg.anti1PatchHandoff.variantA_exclusion19Cells.batchSlices,
    });
    assert.equal(rVarA.validationOk, true);
    assert.deepEqual(rVarA.errors, []);
    assert.equal(rVarA.hasConflicts, true);
    assert.equal(rVarA.summary.contractDecisionsUnlockedCount, 19);
    assert.equal(rVarA.summary.releaseEligiblePostAuthorityCount, 19);
    assert.equal(rVarA.conflicts.filter((c) => c.code === 'V3_RELEASE_UNIT_ID_COLLISION').length, 19);
    const varAWithheld = rVarA.conflicts.filter((c) => c.code === 'V3_REGISTERED_WITHHELD_CELL_OVERLAP');
    assert.equal(varAWithheld.length, 1);
    assert.equal(varAWithheld[0].cell, 'loc_ton:dien_trach');
    assert.match(varAWithheld[0].detail, /P2:loc_ton:dien_trach:1/);
    assert.match(varAWithheld[0].detail, /declared supersedes/);

    const rVarB = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      inlineBatches: pkg.anti1PatchHandoff.variantB_adverseOnly19Cells.batchSlices,
    });
    assert.equal(rVarB.validationOk, true);
    assert.deepEqual(rVarB.errors, []);
    assert.equal(rVarB.hasConflicts, true);
    assert.equal(rVarB.summary.contractDecisionsUnlockedCount, 19);
    assert.equal(rVarB.summary.releaseEligiblePostAuthorityCount, 19);
    assert.equal(rVarB.conflicts.filter((c) => c.code === 'V3_RELEASE_UNIT_ID_COLLISION').length, 18);
    const varBWithheld = rVarB.conflicts.filter((c) => c.code === 'V3_REGISTERED_WITHHELD_CELL_OVERLAP');
    assert.equal(varBWithheld.length, 1);
    assert.equal(varBWithheld[0].cell, 'loc_ton:dien_trach');
    const varBReleasedCell = rVarB.conflicts.filter((c) => c.code === 'V3_RELEASED_CELL_OVERLAP');
    assert.equal(varBReleasedCell.length, 1);
    assert.equal(varBReleasedCell[0].cell, 'loc_ton:dien_trach');
    assert.match(varBReleasedCell[0].detail, /P2:loc_ton:dien_trach:2/);
  });
});

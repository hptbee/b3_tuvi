#!/usr/bin/env node
/**
 * Deterministic generator for Wave 18 Workstream E2:
 * Converts the exact 49 Wave 3 classical non-Tan-Bien SOURCE_RESEARCHED cells
 * not currently in the 241-cell pipeline (6 W3_SOURCE_READY + 43 W3_SOURCE_LIMITED)
 * into strictly INERT / WITHHELD candidate records (241 -> 290 / 948).
 *
 * Governance locks:
 *   ownerAuthorized: false
 *   releaseAuthorized: false
 *   isPermissionToPublish: false
 *   interpretationAllowed: false
 *   claimedReleasedDelta: 0
 *   sourceAuthentication: "UNRESOLVED"
 *   rights: "UNRESOLVED"
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {
  classifyEvidenceReadiness,
  computeProofReceiptSha256,
  verifyEvidenceRecord,
} from '../docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidenceReadinessContract.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..');

export const OUT_DIR = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave18-wave3-expansion',
);
export const OUT_JSON_PATH = path.join(OUT_DIR, 'supporting-wave18-wave3-expansion.v1.json');

const WAVE3_CELLS_REL = 'docs/knowledge/research/phutinh-sources-wave3/cells.generated.json';
const WAVE2_CELLS_REL = 'docs/engineering/supporting-campaign/contextual-wave-2/cells.generated.json';
const WAVE2_CANDIDATES_REL = 'docs/engineering/supporting-campaign/contextual-wave-2/candidates.authored.json';
const WAVE2_PINS_REL = 'docs/engineering/supporting-campaign/contextual-wave-2/pins.generated.json';
const CENSUS_REL = 'docs/engineering/supporting-campaign/palace-source-index/census.generated.json';
const LEDGER_241_REL = 'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json';

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const readLf = (relPath) => lf(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
const readJson = (relPath) => JSON.parse(readLf(relPath));
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');

const fileHashCache = new Map();
function getFileLfSha256(relPath) {
  if (!fileHashCache.has(relPath)) {
    fileHashCache.set(relPath, sha256Lf(readLf(relPath)));
  }
  return fileHashCache.get(relPath);
}

function spanLfSha256(relPath, startLine, endLine) {
  const lines = readLf(relPath).split('\n');
  const slice = lines.slice(startLine - 1, endLine).join('\n');
  return sha256Lf(slice);
}

function discoverLiveWitnesses(targetKeys) {
  const needed = new Set(targetKeys);
  const posWitness = new Map();
  const negWitness = new Map();

  outer:
  for (let year = 1984; year <= 1995; year++) {
    for (let month = 1; month <= 12; month++) {
      for (const hour of [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23]) {
        const cast = { year, month, day: 15, hour, gender: 1 };
        const { normalizedChart, calendar } = castLocalChart(cast);
        if (calendar.certainty !== 'COMPUTED') continue;
        const starPalace = new Map();
        for (const p of normalizedChart.palaces) {
          for (const s of p.stars) {
            if (!starPalace.has(s.starId)) starPalace.set(s.starId, new Set());
            starPalace.get(s.starId).add(p.functionId);
          }
        }
        for (const key of needed) {
          const [starId, palaceId] = key.split(':');
          const palaces = starPalace.get(starId);
          if (!palaces || palaces.size === 0) continue;
          if (palaces.has(palaceId)) {
            if (!posWitness.has(key)) {
              posWitness.set(key, {
                cast,
                calendarCertainty: calendar.certainty,
                starId,
                expectedPalace: palaceId,
                actualPalaces: [...palaces].sort(),
                matchedTargetPalace: true,
              });
            }
          } else if (!negWitness.has(key)) {
            negWitness.set(key, {
              cast,
              calendarCertainty: calendar.certainty,
              starId,
              expectedPalace: palaceId,
              actualPalaces: [...palaces].sort(),
              matchedTargetPalace: false,
            });
          }
        }
        if (posWitness.size === needed.size && negWitness.size === needed.size) break outer;
      }
    }
  }

  if (posWitness.size !== needed.size || negWitness.size !== needed.size) {
    throw new Error(
      `Witness discovery incomplete: pos=${posWitness.size}/${needed.size}, neg=${negWitness.size}/${needed.size}`,
    );
  }
  return { posWitness, negWitness };
}

function buildSourceRefsForCell(cellObj, baseCell, wave2CandidatesById, wave2Pins) {
  const refs = [];
  const sourceId = 'T1_WORKING_TRANSCRIPTION';

  if (Array.isArray(baseCell.existingPrivateProposals) && baseCell.existingPrivateProposals.length > 0) {
    for (const prop of baseCell.existingPrivateProposals) {
      const propDoc = readJson(prop.file);
      const idxMatch = /^\/records\/(\d+)$/.exec(prop.pointer);
      const rec = idxMatch ? propDoc.records[Number(idxMatch[1])] : null;
      const ev = rec?.sourceEvidence;
      const propDir = path.posix.dirname(prop.file);
      if (ev?.source) {
        const evPath = `${propDir}/evidence/${ev.source}`;
        const locator = ev.startLine && ev.endLine
          ? `L${ev.startLine}-L${ev.endLine}`
          : 'FULL_FILE';
        refs.push({
          sourceId,
          edition: 'CLASSICAL_SECONDARY_WORKING_TRANSCRIPTION',
          filePath: evPath,
          locator,
          spanLfSha256: ev.startLine && ev.endLine
            ? spanLfSha256(evPath, ev.startLine, ev.endLine)
            : getFileLfSha256(evPath),
          fileLfSha256: getFileLfSha256(evPath),
          proposalPath: prop.file,
          proposalPointer: prop.pointer,
          contextLimit: prop.limit ?? null,
        });
      }
    }
  }

  if (Array.isArray(baseCell.wave2ProposalIds) && baseCell.wave2ProposalIds.length > 0) {
    const seen = new Set();
    for (const pid of baseCell.wave2ProposalIds) {
      const rec = wave2CandidatesById.get(pid);
      if (!rec?.clause?.source) continue;
      const pin = wave2Pins.sources?.[rec.clause.source];
      if (!pin?.path) continue;
      const locator = `L${rec.clause.startLine}-L${rec.clause.endLine}`;
      const dedupeKey = `${pin.path}#${locator}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      refs.push({
        sourceId,
        edition: 'CLASSICAL_SECONDARY_WORKING_TRANSCRIPTION',
        filePath: pin.path,
        locator,
        spanLfSha256: spanLfSha256(pin.path, rec.clause.startLine, rec.clause.endLine),
        fileLfSha256: getFileLfSha256(pin.path),
        wave2ProposalId: pid,
      });
    }
  }

  if (Array.isArray(baseCell.capturedLimited) && baseCell.capturedLimited.length > 0) {
    for (const cap of baseCell.capturedLimited) {
      const locator = cap.line ? `L${cap.line}-L${cap.line}` : 'FULL_FILE';
      refs.push({
        sourceId,
        edition: 'CLASSICAL_SECONDARY_WORKING_TRANSCRIPTION',
        filePath: cap.evidence,
        locator,
        spanLfSha256: cap.line
          ? spanLfSha256(cap.evidence, cap.line, cap.line)
          : getFileLfSha256(cap.evidence),
        fileLfSha256: getFileLfSha256(cap.evidence),
        captureLimitReason: cap.reason ?? null,
      });
    }
  }

  const indHeadings = baseCell.censusHeadings?.individualHeadingIds ?? [];
  const grpHeadings = baseCell.censusHeadings?.groupHeadingIds ?? [];
  const allHeadings = [...indHeadings, ...grpHeadings];
  if (refs.length === 0 && allHeadings.length > 0) {
    refs.push({
      sourceId,
      edition: 'CLASSICAL_SECONDARY_HEADING_CENSUS_ONLY',
      filePath: CENSUS_REL,
      locator: allHeadings.join(','),
      spanLfSha256: null,
      fileLfSha256: getFileLfSha256(CENSUS_REL),
      individualHeadingIds: indHeadings,
      groupHeadingIds: grpHeadings,
    });
  }

  if (refs.length === 0) {
    throw new Error(`No source references resolved for ${cellObj.starId}:${cellObj.palaceId}`);
  }
  return { sourceId, refs };
}

export function buildWave18SupportingExpansionPackage() {
  const wave3 = readJson(WAVE3_CELLS_REL);
  const wave2Cells = readJson(WAVE2_CELLS_REL);
  const wave2Candidates = readJson(WAVE2_CANDIDATES_REL);
  const wave2Pins = readJson(WAVE2_PINS_REL);
  const ledger241 = readJson(LEDGER_241_REL);

  const in241 = new Set(ledger241.cells241.map((c) => c.identifiers.cell));
  if (in241.size !== 241) {
    throw new Error(`Expected 241 unique cells in Wave 16 ledger, got ${in241.size}`);
  }

  const baseByKey = new Map(wave2Cells.cells.map((c) => [`${c.starId}:${c.palaceId}`, c]));
  const wave2CandidatesById = new Map(wave2Candidates.records.map((r) => [r.proposalId, r]));

  const targetCells = wave3.cells
    .filter((c) => {
      const key = `${c.starId}:${c.palaceId}`;
      return !in241.has(key) && (c.wave3Status === 'SOURCE_READY' || c.wave3Status === 'SOURCE_LIMITED');
    })
    .sort((a, b) => `${a.starId}:${a.palaceId}`.localeCompare(`${b.starId}:${b.palaceId}`));

  const readyCount = targetCells.filter((c) => c.wave3Status === 'SOURCE_READY').length;
  const limitedCount = targetCells.filter((c) => c.wave3Status === 'SOURCE_LIMITED').length;
  if (targetCells.length !== 49 || readyCount !== 6 || limitedCount !== 43) {
    throw new Error(
      `Expected 49 cells (6 SOURCE_READY + 43 SOURCE_LIMITED), got total=${targetCells.length} (ready=${readyCount}, limited=${limitedCount})`,
    );
  }

  const barredCount = wave3.cells.filter(
    (c) => !in241.has(`${c.starId}:${c.palaceId}`) && c.wave3Status === 'SOURCE_CAPTURED_BARRED_OD_SUP_KV_01',
  ).length;
  const noSourceCount = wave3.cells.filter(
    (c) => !in241.has(`${c.starId}:${c.palaceId}`) && c.wave3Status === 'NO_SOURCE',
  ).length;
  if (241 + targetCells.length + barredCount + noSourceCount !== 948) {
    throw new Error(
      `948-cell partition mismatch: 241 + ${targetCells.length} + ${barredCount} + ${noSourceCount} !== 948`,
    );
  }

  const { posWitness, negWitness } = discoverLiveWitnesses(
    targetCells.map((c) => `${c.starId}:${c.palaceId}`),
  );

  const inputArtifactPins = [
    WAVE3_CELLS_REL,
    WAVE2_CELLS_REL,
    WAVE2_CANDIDATES_REL,
    WAVE2_PINS_REL,
    CENSUS_REL,
    LEDGER_241_REL,
  ].map((relPath) => ({
    path: relPath,
    lfSha256: getFileLfSha256(relPath),
  }));

  const candidates49 = targetCells.map((c) => {
    const cellKey = `${c.starId}:${c.palaceId}`;
    const baseCell = baseByKey.get(cellKey);
    if (!baseCell) throw new Error(`Missing baseline record for ${cellKey}`);

    const isReady = c.wave3Status === 'SOURCE_READY';
    const w3Status = isReady ? 'W3_SOURCE_READY' : 'W3_SOURCE_LIMITED';
    const { sourceId, refs } = buildSourceRefsForCell(c, baseCell, wave2CandidatesById, wave2Pins);
    const pos = posWitness.get(cellKey);
    const neg = negWitness.get(cellKey);

    const existingLimits = (baseCell.existingPrivateProposals ?? [])
      .map((p) => p.limit)
      .filter(Boolean);
    const wave2Limits = [];
    for (const pid of baseCell.wave2ProposalIds ?? []) {
      const rec = wave2CandidatesById.get(pid);
      if (rec?.predicateProposal) {
        const json = JSON.stringify(rec.predicateProposal);
        if (json.includes('THAN_SCOPE_MENH_COMMA_THAN')) wave2Limits.push('OD-SUP-THAN-01:THAN_SCOPE_MENH_COMMA_THAN');
      }
      if (c.palaceId === 'phu_the') wave2Limits.push('T1_PHU_THE_CH14_CONTEXT_UNRESOLVED');
    }

    const missingContractGates = isReady
      ? [...new Set([...existingLimits, ...wave2Limits])]
      : [c.baselineReason];

    const openOwnerDecisions = isReady
      ? [...new Set(['GATE-T1-CONTEXT-CONTRACT', ...missingContractGates])]
      : [`SOURCE_BODY_CAPTURE_REQUIRED:${c.baselineReason}`];

    const candidateId = `W18-SUP:${cellKey}`;
    const record = {
      recordKind: 'SUPPORTING_WAVE18_WAVE3_EXPANSION_CELL',
      candidateId,
      cell: cellKey,
      starId: c.starId,
      palace: c.palaceId,
      sourceId,
      w3Status,
      baselineReason: c.baselineReason,
      wave3Basis: c.wave3Basis,
      alreadyReleasedInV3: false,
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      ownerAuthorized: false,
      releaseAuthorized: false,
      isPermissionToPublish: false,
      sourceRefs: refs,
      identifiers: {
        cell: cellKey,
        starId: c.starId,
        palace: c.palaceId,
        candidateId,
        wave2ProposalIds: baseCell.wave2ProposalIds ?? [],
        existingPrivateProposalPaths: (baseCell.existingPrivateProposals ?? []).map((p) => `${p.file}#${p.pointer}`),
      },
      sources: refs.map((r) => ({
        sourceId: r.sourceId,
        edition: r.edition,
        filePath: r.filePath,
        locator: r.locator,
        spanLfSha256: r.spanLfSha256,
        fileLfSha256: r.fileLfSha256,
      })),
      evidenceProfile: {
        evidenceType: isReady
          ? 'CLASSICAL_SECONDARY_CAPTURED_CLAUSE_WITH_PRIVATE_PROPOSAL'
          : 'CLASSICAL_SECONDARY_HEADING_OR_TOKEN_LIMITED',
        schoolAttribution: 'T1_WORKING_TRANSCRIPTION_UNAUTHENTICATED',
        primaryVsSecondaryClass: 'SECONDARY_CLASSICAL_MONOGAPH_WORKING_TRANSCRIPTION',
      },
      sourceAuthentication: {
        status: 'UNRESOLVED',
        humanAuthenticated: false,
        blockerGate: null,
      },
      rightsClearance: {
        status: 'UNRESOLVED',
        legalCleared: false,
        rightsPolicyClass: 'T1_WORKING_TRANSCRIPTION_RIGHTS_UNRESOLVED',
        blockerGate: null,
      },
      semanticPredicate: {
        status: isReady ? 'PARTIAL_OR_UNBUILT' : 'NOT_AUTHORED',
        requiredDecisions: isReady ? ['MDC-SUPCTX/1#SUP-ZONE'] : [],
        missingContractGates,
      },
      witnesses: {
        positiveCount: 1,
        negativeCount: 1,
        unresolvedCount: 0,
        liveEngineCastVerified: true,
        witnessEngine: 'backend/src/knowledge/semantics/interpretationV3/natalCast.js#castLocalChart',
        positiveWitness: pos,
        negativeWitness: neg,
      },
      editorial: {
        editorialReadiness: isReady ? 'PRIVATE_PROPOSAL_AUTHORED' : 'NOT_AUTHORED',
        actualEditorialApproval: 'NOT_APPROVED',
        automatedPrecheckIsNotApproval: true,
      },
      openDecisionsAndDependencies: {
        openOwnerDecisions,
        domainDependencies: missingContractGates,
        singleNextUnmetGate: openOwnerDecisions[0],
      },
      immutableProvenance: {
        wave3CellsSha256: getFileLfSha256(WAVE3_CELLS_REL),
        wave2BaselineCellsSha256: getFileLfSha256(WAVE2_CELLS_REL),
        ledger241Sha256: getFileLfSha256(LEDGER_241_REL),
      },
    };

    const classified = classifyEvidenceReadiness(record);
    if (!classified.ok || !classified.outcome) {
      throw new Error(`Classification failed for ${cellKey}: ${JSON.stringify(classified)}`);
    }
    record.evidenceClassification = classified.outcome;
    record.immutableProvenance.proofReceiptSha256 = computeProofReceiptSha256(record);

    const verified = verifyEvidenceRecord(record);
    if (!verified.ok) {
      throw new Error(`verifyEvidenceRecord failed for ${cellKey}: ${verified.errors.join(', ')}`);
    }
    return record;
  });

  const classificationHistogram = {};
  const reasonHistogram = {};
  for (const r of candidates49) {
    classificationHistogram[r.evidenceClassification] = (classificationHistogram[r.evidenceClassification] ?? 0) + 1;
    reasonHistogram[r.baselineReason] = (reasonHistogram[r.baselineReason] ?? 0) + 1;
  }

  const distinctStarsAdded = [...new Set(candidates49.map((r) => r.starId))].sort();
  const distinctPalacesCovered = [...new Set(candidates49.map((r) => r.palace))].sort();

  const pkgWithoutSha = {
    schema: 'b3.supporting-wave18-wave3-expansion/1',
    wave: 'Wave 18',
    workstream: 'Workstream E2',
    status: 'INERT_CANDIDATE_EXPANSION_WITHHELD',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    governanceDisclaimer:
      'Strictly INERT / WITHHELD research-to-candidate expansion package. Adds 0 released V3 readings, grants 0 Owner or editorial approvals, and asserts neither source authentication nor legal rights clearance.',
    inputArtifactPins,
    accounting: {
      totalSupportingMatrixCells: 948,
      priorWave16PipelineCells: 241,
      wave18AddedCells: 49,
      overlapWithPrior241: 0,
      newStructuredPipelineCells: 290,
      w3SourceReadyCount: readyCount,
      w3SourceLimitedCount: limitedCount,
      remainingBarredOdSupKv01Count: barredCount,
      remainingNoSourceCount: noSourceCount,
      remainingOutsidePipelineTotal: barredCount + noSourceCount,
      distinctStarsIn49: distinctStarsAdded.length,
      distinctPalacesIn49: distinctPalacesCovered.length,
      liveEngineCastPositiveWitnesses: candidates49.length,
      liveEngineCastNegativeWitnesses: candidates49.length,
      evidenceClassificationHistogram: classificationHistogram,
      baselineReasonHistogram: reasonHistogram,
    },
    blockersTo300Plus: {
      currentStructuredPipeline: 290,
      cellsNeededFor300: 10,
      remainingOutsidePipeline: 658,
      breakdown: [
        {
          category: 'SOURCE_CAPTURED_BARRED_OD_SUP_KV_01',
          count: barredCount,
          blocker: 'Barred by Owner ruling OD-SUP-KV-01 (Khôi/Việt contextual readings excluded unless Owner rescinds or scopes).',
        },
        {
          category: 'NO_SOURCE',
          count: noSourceCount,
          blocker: 'No repository-captured classical source or bounded heading locator exists yet; requires external classical primary corpus acquisition (e.g. authenticated Quanshu/GuSui/T1 chapter captures) before authoring.',
        },
      ],
    },
    candidates49,
  };

  const packageSha256 = crypto
    .createHash('sha256')
    .update(canonicalJson(pkgWithoutSha), 'utf8')
    .digest('hex');

  return {
    pkg: { ...pkgWithoutSha, packageSha256 },
    packageSha256,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const { pkg, packageSha256 } = buildWave18SupportingExpansionPackage();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_JSON_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
  console.log(`Built ${path.relative(REPO_ROOT, OUT_JSON_PATH)} (49 cells: 241 -> 290/948)`);
  console.log(`packageSha256 = ${packageSha256}`);
}

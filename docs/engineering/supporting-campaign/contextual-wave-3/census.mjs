#!/usr/bin/env node
// Cross-source-family 948-cell operational census for Supporting Stars (Wave 2 + Wave 3 + V3 release/ledger).
// Read-only reporting tool; grants no publication or runtime authority.
// Usage: node docs/engineering/supporting-campaign/contextual-wave-3/census.mjs [--write | --check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const json = p => JSON.parse(read(p));

const w2Cells = json('docs/engineering/supporting-campaign/contextual-wave-2/cells.generated.json');
const w3Cells = json('docs/knowledge/research/phutinh-sources-wave3/cells.generated.json');
const w3Proposals = json('docs/engineering/supporting-campaign/contextual-wave-3/candidates.generated.json');
const v3 = json('backend/src/knowledge/v3Release/v3-release.v1.json');
const aiLedger = json('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');

const w2Map = new Map(w2Cells.cells.map(c => [`${c.starId}:${c.palaceId}`, c]));
const w3Map = new Map(w3Cells.cells.map(c => [`${c.starId}:${c.palaceId}`, c]));
const propMap = new Map();
for (const r of w3Proposals.records) {
  const k = `${r.starId}:${r.palaceId}`;
  if (!propMap.has(k)) propMap.set(k, []);
  propMap.get(k).push(r);
}

const decodeId = c => Buffer.from(c.replace(/^v3u-/, ''), 'base64url').toString('utf8');
const catalogSet = new Set(w2Cells.cells.map(c => c.starId));
const palaceSet = new Set(w2Cells.cells.map(c => c.palaceId));
const ledgerByStar = new Map((aiLedger.entries ?? []).map(e => [e.starId, e]));

// Committed backend tests exercise real ENGINE_CAST controls for all 11 currently released supporting cells.
const CHART_WITNESSED_CELLS = new Set([
  'thien_khong:menh', 'thai_tue:menh', 'tuong_quan:menh', 'luu_ha:menh', 'pha_toai:menh',
  'kiep_sat:menh', 'kiep_sat:tat_ach', 'da_la:phu_mau', 'linh_tinh:phu_mau',
  'giai_than:dien_trach', 'giai_than:tai_bach'
]);

// Wave-3 historical V3 supporting snapshot preserved unless `--live-v3` is passed so Waves 3–13 keep stable checkpoint provenance after PR #728.
const liveV3 = process.argv.includes('--live-v3');
const WAVE3_SNAPSHOT_WITHHELD_UNITS = new Set([
  'P2:da_la:tat_ach:1',
  'P2:hoa_tinh:phuc_duc:1',
  'P2:dia_kiep:menh:2',
]);

const v3ByCell = new Map();
for (const cand of v3.candidates) {
  const unitId = decodeId(cand.candidateId);
  const m = /^P2:([^:]+):([^:]+):/.exec(unitId);
  if (!m) continue;
  const starId = cand.publicContent?.starId ?? m[1];
  const palaceId = cand.publicContent?.palace ?? m[2];
  if (!catalogSet.has(starId) || !palaceSet.has(palaceId)) continue;
  const k = `${starId}:${palaceId}`;
  if (!v3ByCell.has(k)) v3ByCell.set(k, []);
  const isSnapWithheld = !liveV3 && WAVE3_SNAPSHOT_WITHHELD_UNITS.has(unitId);
  const le = ledgerByStar.get(cand.candidateId);
  const lastVer = le?.aiVerification?.at(-1) ?? null;
  const currentDecision = isSnapWithheld ? 'none' : (lastVer && lastVer.reviewedDigest === le?.contentDigest ? lastVer.decision : 'none');
  v3ByCell.get(k).push({
    unitId,
    candidateId: cand.candidateId,
    publication: isSnapWithheld ? 'withheld' : cand.publication,
    currentDecision
  });
}

const OP_KEYS = [
  'SOURCE_RESEARCHED', 'SOURCE_READY', 'AUTHORED', 'REGISTERED_WITHHELD',
  'REVIEW_PENDING', 'REVIEW_REJECTED', 'REVIEW_APPROVED', 'RELEASED',
  'RUNTIME_AUTHORIZED', 'CHART_WITNESSED', 'BLOCKED_WITH_EVIDENCE'
];
const counts = Object.fromEntries(OP_KEYS.map(k => [k, 0]));
const rows = [];

for (const w2 of w2Cells.cells) {
  const k = `${w2.starId}:${w2.palaceId}`;
  const w3 = w3Map.get(k);
  const props = propMap.get(k) ?? [];
  const units = v3ByCell.get(k) ?? [];

  const relUnits = units.filter(u => u.publication === 'released');
  const whUnits = units.filter(u => u.publication !== 'released');

  const isReleased = relUnits.length > 0;
  const isRuntimeAuthorized = isReleased; // All 12 released supporting units use active V1/V2 or unconditional scope.
  const isChartWitnessed = isReleased && CHART_WITNESSED_CELLS.has(k);
  const isRegisteredWithheld = !isReleased && whUnits.length > 0;
  const isReviewApproved = isRegisteredWithheld && whUnits.some(u => u.currentDecision === 'approved');
  const isReviewRejected = isRegisteredWithheld && !isReviewApproved && whUnits.some(u => u.currentDecision === 'rejected');
  const isReviewPending = isRegisteredWithheld && !isReviewApproved && !isReviewRejected;

  const isAuthored = !isReleased && !isRegisteredWithheld && (props.length > 0 || w2.wave2ProposalIds.length > 0 || w2.existingPrivateProposals.length > 0);
  const w3Status = w3?.wave3Status ?? w2.status;
  const isSourceReady = !isReleased && !isRegisteredWithheld && (w3Status === 'SOURCE_READY' || w2.status === 'SOURCE_READY');
  const isBlockedWithEvidence = !isReleased && !isRegisteredWithheld && !isSourceReady && (
    ['SOURCE_LIMITED', 'SOURCE_CAPTURED_DOMAIN_BLOCKED', 'SOURCE_CAPTURED_BARRED_OD_SUP_KV_01'].includes(w3Status) ||
    w2.status === 'SOURCE_LIMITED' ||
    k === 'loc_ton:tat_ach'
  );
  const isSourceResearched = isReleased || isRegisteredWithheld || isSourceReady || isAuthored || isBlockedWithEvidence;

  const flags = {
    SOURCE_RESEARCHED: isSourceResearched,
    SOURCE_READY: isSourceReady,
    AUTHORED: isAuthored,
    REGISTERED_WITHHELD: isRegisteredWithheld,
    REVIEW_PENDING: isReviewPending,
    REVIEW_REJECTED: isReviewRejected,
    REVIEW_APPROVED: isReviewApproved,
    RELEASED: isReleased,
    RUNTIME_AUTHORIZED: isRuntimeAuthorized,
    CHART_WITNESSED: isChartWitnessed,
    BLOCKED_WITH_EVIDENCE: isBlockedWithEvidence
  };
  for (const key of OP_KEYS) if (flags[key]) counts[key] += 1;
  rows.push({
    cell: k,
    starId: w2.starId,
    palaceId: w2.palaceId,
    wave2Status: w2.status,
    wave3Status: w3Status,
    v3Units: units,
    proposalCount: props.length,
    flags
  });
}

const outJson = {
  schema: 'b3.supporting-cross-family-census/1',
  totalCells: rows.length,
  counts,
  noSourceCells: rows.filter(r => !r.flags.SOURCE_RESEARCHED).length,
  registeredCells: counts.RELEASED + counts.REGISTERED_WITHHELD,
  registeredUnits: [...v3ByCell.values()].flat().length,
  releasedUnits: [...v3ByCell.values()].flat().filter(u => u.publication === 'released').length,
  withheldUnits: [...v3ByCell.values()].flat().filter(u => u.publication !== 'released').length,
  cells: rows
};

const mdLines = [
  '# Supporting Stars Cross-Source-Family 948-Cell Operational Census',
  '',
  '> GENERATED by `node docs/engineering/supporting-campaign/contextual-wave-3/census.mjs --write`. Reconciles Wave 2 (`T1`), Wave 3 (`J2`/`J3`), `v3-release.v1.json`, and `ai-release-ledger.json`. Candidate registrations are never counted as `RELEASED`.',
  '',
  '## Summary (948 Cells)',
  '',
  '| Operational Metric | Cells | Notes |',
  '|---|---:|---|',
  `| Total catalog cells (79 × 12) | ${outJson.totalCells} | |`,
  `| \`RELEASED\` | ${counts.RELEASED} | ${outJson.releasedUnits} released V3 supporting units |`,
  `| \`RUNTIME_AUTHORIZED\` | ${counts.RUNTIME_AUTHORIZED} | Static upper bound from active authority pins |`,
  `| \`CHART_WITNESSED\` | ${counts.CHART_WITNESSED} | Backed by committed real natal ENGINE_CAST controls |`,
  `| \`REGISTERED_WITHHELD\` | ${counts.REGISTERED_WITHHELD} | ${outJson.withheldUnits} withheld V3 units (\`da_la:tat_ach\`, \`hoa_tinh:phuc_duc\`, \`dia_kiep:menh\`) |`,
  `| \`REVIEW_PENDING\` | ${counts.REVIEW_PENDING} | Awaiting eligible \`claude-opus-5-5\` review (\`AI_NO_DECISION\`) |`,
  `| \`REVIEW_REJECTED\` | ${counts.REVIEW_REJECTED} | Latest current-digest decision is \`rejected\` |`,
  `| \`REVIEW_APPROVED\` | ${counts.REVIEW_APPROVED} | Approved on current digest, awaiting build/release |`,
  `| \`AUTHORED\` (unregistered) | ${counts.AUTHORED} | Private Wave 2/3 proposals not yet registered in V3 |`,
  `| \`SOURCE_READY\` (unregistered) | ${counts.SOURCE_READY} | \`SOURCE_READY\` cells without canonical V3 registration |`,
  `| \`BLOCKED_WITH_EVIDENCE\` | ${counts.BLOCKED_WITH_EVIDENCE} | \`SOURCE_LIMITED\`, joint-subject domain-blocked, Khôi–Việt barred, or odd token \`玫\` |`,
  `| \`SOURCE_RESEARCHED\` (total non-\`NO_SOURCE\`) | ${counts.SOURCE_RESEARCHED} | Remaining \`NO_SOURCE\`: ${outJson.noSourceCells} |`,
  ''
];

const jsonPath = 'docs/engineering/supporting-campaign/contextual-wave-3/census-wave3.generated.json';
const mdPath = 'docs/engineering/supporting-campaign/contextual-wave-3/COVERAGE_REPORT.md';
const jsonText = JSON.stringify(outJson, null, 2) + '\n';
const mdText = mdLines.join('\n') + '\n';

const mode = process.argv[2] ?? '--check';
if (mode === '--write') {
  fs.writeFileSync(path.join(ROOT, jsonPath), jsonText);
  fs.writeFileSync(path.join(ROOT, mdPath), mdText);
  console.log('Wrote Wave 3 cross-family census:', outJson.counts);
} else if (mode === '--check') {
  if (read(jsonPath) !== jsonText || read(mdPath) !== mdText) {
    console.error('STALE: run census.mjs --write');
    process.exit(1);
  }
  console.log('OK Wave 3 cross-family census:', outJson.counts);
} else {
  throw Error('Use --write or --check');
}

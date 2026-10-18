// Checkpoint 1 (evidence audit and source reconciliation) integrity checks.
// Research-only. No glyph, source, claim or runtime acceptance authority.
// Run from the repository root: node docs/knowledge/research/evidence-integration/validate-checkpoint1.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { derive, engineRingsAgree } from './structural-derivation.mjs';

const dir = 'docs/knowledge/research/evidence-integration';
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const lfText = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
// LF-normalised text hash so Windows checkouts with autocrlf agree with Linux CI.
export const textHash = (p) => sha(lfText(p));

export function checkIdentity(id) {
  assert.equal(id.physicalCopy.callNumber, '子060-0001');
  assert.equal(id.physicalCopy.catalogueVerifiedDirectly, true);
  assert.equal(id.independenceDecision.physicalWitnesses, 1);
  assert.equal(id.independenceDecision.countAsIndependentOfEachOther, false);
  assert.equal(id.independenceDecision.keepHistoricalIds, true);
  assert.equal(id.historicalPacketsEdited, false);
  assert.equal(id.edition.printYearVerified, false);
  const ia = id.digitalRoutes.find((r) => r.routeId.startsWith('IA-'));
  assert.equal(ia.existingProvisionalWitnessId, 'quanshu-naikaku-ia-20260506-1217');
  const b6 = read(ia.existingEvidence);
  assert.equal(b6.provisionalWitnessId, ia.existingProvisionalWitnessId);
  for (const leaf of ['n0', 'n140', 'n147']) {
    const n = Number(leaf.slice(1));
    assert.equal(b6.images.find((x) => x.digitalLeafZeroBased === n)?.observedJpegSha256, ia.leavesRehashedThisRun[leaf], `Batch 6 hash differs for ${leaf}`);
  }
  assert.ok(id.supersessions.length >= 5);
  for (const s of id.supersessions) {
    assert.match(s.id, /^EI-SUP-\d\d$/);
    assert.ok(Array.isArray(s.targets) && s.targets.length, `${s.id} lacks targets`);
    for (const t of s.targets) {
      assert.ok(fs.statSync(t.path).isFile(), `${s.id}: target is not a file: ${t.path}`);
      assert.ok(lfText(t.path).includes(t.quote), `${s.id}: quote not found in ${t.path}: ${t.quote}`);
    }
    assert.ok(s.correction.length > 20);
    assert.ok(s.firstCorrectedIn);
  }
}

export function checkReacquisition(r) {
  const manifest = read('docs/knowledge/research/independent-source-research-claude/witness-image-manifest.json');
  const extra = read('docs/knowledge/research/vietnamese-source-verification/EVIDENCE_MANIFEST.json').artifacts.filter((a) => /^W1-R3[23]$/.test(a.id));
  const expected = [
    ...manifest.map((m) => ({ id: m.id, sha256: m.sha256, url: m.iiifImageUrl, bytes: m.bytes })),
    ...extra.map((a) => ({ id: a.id, sha256: a.sha256, url: a.url, bytes: null })),
  ];
  assert.equal(r.regions.length, expected.length);
  r.regions.forEach((x, i) => {
    const e = expected[i];
    assert.equal(x.regionId, e.id);
    assert.equal(x.url, e.url, `URL differs: ${x.regionId}`);
    assert.equal(x.httpStatus, 200);
    assert.equal(x.reportedSha256, e.sha256);
    assert.equal(x.sha256, e.sha256, `Re-acquired image differs: ${x.regionId}`);
    if (e.bytes !== null) assert.equal(x.bytes, e.bytes, `Byte length differs: ${x.regionId}`);
    assert.equal(x.hashMatches, true);
  });
}

export function checkVietnamese(v, quoteAudit) {
  const sources = read('docs/knowledge/sources.json');
  const tanBien = sources.editions.find((e) => e.editionId === v.T1.matchesRegistry);
  assert.ok(tanBien, 'T1 registry edition missing');
  assert.equal(tanBien.contentSha256, v.T1.sha256, 'T1 hash no longer matches registry contentSha256');
  const pr81 = read('docs/knowledge/research/vietnamese-source-verification/EVIDENCE_MANIFEST.json').artifacts;
  assert.equal(pr81.find((a) => a.id === 'V1').sha256, v.V1.sha256);
  // H1 section comparison against the PR #81 copy is not reproducible from the repository; require the
  // repository-checkable substitute instead: H1 quotations from PR #81 were re-found in this fetch.
  assert.notEqual(v.H1.thienCoSection.identicalToPR81Fetch, true, 'Unreproducible comparison must not be asserted as a boolean');
  assert.ok(quoteAudit.results.some((r) => r.foundIn.includes('H1')), 'No H1 quotation re-found');
  assert.equal(v.V2.results.length, 6);
  assert.ok(v.V2.results.every((x) => x.allPartsVerbatimInV1), 'V2 sampled dependency not established');
  assert.deepEqual(v.V2.results.map((x) => String(x.v1Page)), ['56', '99-100', '109', '140', '154', '154']);
}

export function checkQuoteAudit(q) {
  assert.equal(q.results.length, q.checked);
  const unresolved = q.results.filter((r) => !r.foundIn.length).map((r) => r.quote);
  assert.equal(q.found, q.checked - unresolved.length);
  // Every quotation not found mechanically must be listed verbatim by exactly one manual resolution.
  const covered = q.manualResolution.flatMap((m) => m.coversQuotes ?? []);
  assert.equal(new Set(covered).size, covered.length, 'A quotation is covered by more than one resolution');
  assert.deepEqual([...covered].sort(), [...unresolved].sort(), 'Manual resolutions do not exactly cover the unfound quotations');
  for (const m of q.manualResolution) assert.ok(['VERIFIED_MANUALLY', 'QUOTE_SILENTLY_NORMALISED', 'EXTERNAL_SOURCE'].includes(m.status));
  assert.ok(q.manualResolution.some((m) => m.status === 'QUOTE_SILENTLY_NORMALISED'));
}

export function checkStructure(saved) {
  assert.deepEqual(engineRingsAgree(), saved.engineRings);
  assert.equal(saved.engineRings.offsetsAgree, true);
  assert.equal(saved.engineRings.mirrorAgrees, true);
  // The mirror formula is compared against the engine source text, not recomputed from a constant.
  assert.match(fs.readFileSync('backend/src/engine/tuviRules.mjs', 'utf8'), /thienPhuPos\s*=\s*fixChi\(18 - tuViPos\)/);
  assert.deepEqual(derive(), saved.derivation);
  const never = Object.entries(saved.derivation).filter(([, v]) => v.samePalace === 'NEVER').map(([k]) => k).sort();
  assert.deepEqual(never, ['Cự Môn + Thiên Lương', 'Cự Môn + Thái Âm', 'Thiên Đồng + Thái Dương', 'Tử Vi + Thiên Cơ', 'Tử Vi + Thiên Đồng'].sort());
}

export function checkPinnedFiles(evidence) {
  const pins = { ...evidence.pinnedEarlierClaudePackets, ...evidence.pinnedHistoricalInputs };
  assert.ok(Object.keys(evidence.pinnedHistoricalInputs).length >= 4);
  for (const [p, h] of Object.entries(pins)) assert.equal(textHash(p), h, `Pinned input changed: ${p}`);
}

export function validateCheckpoint1() {
  const q = read(`${dir}/vietnamese-quote-audit.json`);
  checkIdentity(read(`${dir}/source-identity.json`));
  checkReacquisition(read(`${dir}/naj-region-reacquisition.json`));
  checkVietnamese(read(`${dir}/vietnamese-reacquisition.json`), q);
  checkQuoteAudit(q);
  checkStructure(read(`${dir}/structural-derivation-output.json`));
  checkPinnedFiles(read(`${dir}/checkpoint1-evidence.json`));
  return { checkpoint: 1, physicalWitnesses: 1, regionsReacquired: 33, structuralConfigurations: 12, claimsChanged: 0 };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(validateCheckpoint1()));

// Phase 13I-06 & Phase 13J deterministic closure verification:
// - Verifies 847-card LEVEL_C quality audit (<= 599w, Dice <= 1,500, 0 raw Han, 0 major Tan Bien)
// - Verifies 100% reconciliation of historical 23 WITHHELD + 6 unservable + live 192 WITHHELD (0 publicContent leaks)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  P13I_JSON_PATH,
  P13I_MD_PATH,
  P13J_JSON_PATH,
  P13J_MD_PATH,
  P13C5_MD_PATH,
  buildAudits,
} from '../../scripts/evaluation/buildPhase13ClosureAudits.mjs';

test('P13I-06 847-card LEVEL_C audit: live canonical release meets all hard gates and committed Phase 13 snapshot stays intact', () => {
  const { p13iDoc } = buildAudits();
  assert.equal(p13iDoc.totalLevelCCards, 847);
  assert.equal(p13iDoc.wordCountStats.over599Count, 0);
  assert.ok(p13iDoc.wordCountStats.max <= 599);
  assert.equal(p13iDoc.hygieneCounts.rawHanHits, 0);
  assert.equal(p13iDoc.hygieneCounts.majorLevelCTanBienHits, 0);
  assert.ok(p13iDoc.levelCHighDicePairs <= 1500, `LEVEL_C high-Dice ${p13iDoc.levelCHighDicePairs} > 1500`);
  assert.equal(p13iDoc.hardGateMet, true);

  const committedRaw = fs.readFileSync(P13I_JSON_PATH, 'utf8');
  assert.equal(committedRaw.includes('\r\n'), false, 'P13I JSON must be LF-only');
  const committed = JSON.parse(committedRaw);
  assert.equal(committed.totalLevelCCards, 847);
  assert.equal(committed.hardGateMet, true);
  const mdRaw = fs.readFileSync(P13I_MD_PATH, 'utf8');
  assert.equal(mdRaw.includes('\r\n'), false, 'P13I MD must be LF-only');
  assert.ok(mdRaw.includes(committed.deterministicDigest));
});

test('P13J closure ledger: live WITHHELD set has 0 publicContent leaks and committed Phase 13 snapshot stays intact', () => {
  const { p13jDoc } = buildAudits();
  assert.equal(p13jDoc.liveInventory.leakedWithheldPublicContent, 0);
  assert.equal(p13jDoc.live192WithheldRows.every((r) => r.hasPublicContent === false), true);
  assert.equal(p13jDoc.live192WithheldRows.every((r) => r.sourceAuthentication === 'UNRESOLVED' && r.rights === 'UNRESOLVED'), true);
  assert.equal(p13jDoc.historical23WithheldSummary.total, 23);
  assert.equal(p13jDoc.historical6UnservableDisposition.length, 6);

  const committedRaw = fs.readFileSync(P13J_JSON_PATH, 'utf8');
  assert.equal(committedRaw.includes('\r\n'), false, 'P13J JSON must be LF-only');
  const committed = JSON.parse(committedRaw);
  assert.equal(committed.liveInventory.registered, 1847);
  assert.equal(committed.liveInventory.released, 1655);
  assert.equal(committed.liveInventory.withheld, 192);
  assert.equal(committed.liveInventory.leakedWithheldPublicContent, 0);
  assert.equal(committed.historical23WithheldSummary.total, 23);
  assert.equal(committed.historical23WithheldSummary.promotedReleasedInPhase13, 2);
  assert.equal(committed.historical23WithheldSummary.preservedWithheld, 21);
  assert.deepEqual(committed.historical23WithheldSummary.promotedUnits, [
    'P2:thien_phu:phu_the:2',
    'P3:formation:tai_loc_giap_ma:1',
  ]);
  assert.equal(committed.historical6UnservableDisposition.length, 6);
  assert.equal(committed.live192WithheldRows.length, 192);
  assert.equal(committed.live192WithheldRows.every((r) => r.hasPublicContent === false), true);
  assert.equal(committed.live192WithheldRows.every((r) => r.sourceAuthentication === 'UNRESOLVED' && r.rights === 'UNRESOLVED'), true);
  const mdRaw = fs.readFileSync(P13J_MD_PATH, 'utf8');
  assert.equal(mdRaw.includes('\r\n'), false, 'P13J MD must be LF-only');
  assert.ok(mdRaw.includes(committed.deterministicDigest));
  const c5Raw = fs.readFileSync(P13C5_MD_PATH, 'utf8');
  assert.equal(c5Raw.includes('\r\n'), false, 'P13C5 MD must be LF-only');
  assert.ok(c5Raw.includes('Q-BR-01a'));
});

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

test('P13I-06 847-card LEVEL_C audit JSON and report match live canonical release with LF hygiene and hard gate PASS', () => {
  const { p13iDoc } = buildAudits();
  const committedRaw = fs.readFileSync(P13I_JSON_PATH, 'utf8');
  assert.equal(committedRaw.includes('\r\n'), false, 'P13I JSON must be LF-only');
  const committed = JSON.parse(committedRaw);
  assert.equal(committed.deterministicDigest, p13iDoc.deterministicDigest);
  assert.equal(committed.totalLevelCCards, 847);
  assert.equal(committed.wordCountStats.over599Count, 0);
  assert.ok(committed.wordCountStats.max <= 599);
  assert.equal(committed.hygieneCounts.rawHanHits, 0);
  assert.equal(committed.hygieneCounts.majorLevelCTanBienHits, 0);
  assert.ok(committed.levelCHighDicePairs <= 1500, `LEVEL_C high-Dice ${committed.levelCHighDicePairs} > 1500`);
  assert.equal(committed.hardGateMet, true);
  const mdRaw = fs.readFileSync(P13I_MD_PATH, 'utf8');
  assert.equal(mdRaw.includes('\r\n'), false, 'P13I MD must be LF-only');
  assert.ok(mdRaw.includes(committed.deterministicDigest));
});

test('P13J closure ledger reconciles 100% of historical 23 WITHHELD, 6 unservable, and live 192 WITHHELD with 0 publicContent leaks', () => {
  const { p13jDoc } = buildAudits();
  const committedRaw = fs.readFileSync(P13J_JSON_PATH, 'utf8');
  assert.equal(committedRaw.includes('\r\n'), false, 'P13J JSON must be LF-only');
  const committed = JSON.parse(committedRaw);
  assert.equal(committed.deterministicDigest, p13jDoc.deterministicDigest);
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

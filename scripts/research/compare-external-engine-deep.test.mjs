import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ENGINE_MATRIX_REL,
  PATTERNS_AUDIT_REL,
  loadB3LiveData,
  parseUpstreamConstantsSiHua,
  parseUpstreamSchoolTables,
  runDeepVerification,
  validateQuarantineAndSchema,
  verifyClassicsEntryLines,
  verifyLiveB3EngineInvariants,
  verifyLiveB3FormationsCrosswalk,
  verifyLiveB3TuHoaAndBrightness,
  verifyZstAsset,
} from './compare-external-engine-deep.mjs';

const ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const readRepoJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));

test('clean-checkout offline verification passes without external checkout or zst assets', async () => {
  const report = await runDeepVerification({ root: ROOT });
  assert.equal(report.mode, 'offline-clean-checkout');
  assert.equal(report.engineCheck.statesChecked, 150);
  assert.equal(report.engineCheck.majorCellsChecked, 2100);
  assert.equal(report.engineCheck.hoaMatch, 168);
  assert.equal(report.engineCheck.linhMatch, 168);
  assert.equal(report.engineCheck.anQuangMatch, 360);
  assert.equal(report.engineCheck.thienQuyMatch, 60);
  assert.equal(report.tablesCheck.shbVariants, 16);
  assert.equal(report.tablesCheck.starStatusRows, 22);
  assert.equal(report.tablesCheck.datasetTotal, 26328);
  assert.equal(report.formationsCheck.rules, 91);
  assert.equal(report.formationsCheck.crosswalk, 63);
  assert.equal(report.formationsCheck.v3Definitions, 46);
  assert.equal(report.formationsCheck.classics, 75);
  assert.equal(report.formationsCheck.libFiles, 37);
});

test('quarantine and schema validator rejects tampered commit, governance flags, prose leak, or weakened nihai tier', () => {
  const em = readRepoJson(ENGINE_MATRIX_REL);
  const pa = readRepoJson(PATTERNS_AUDIT_REL);
  assert.equal(validateQuarantineAndSchema(em, pa), true);

  const badCommit = structuredClone(em);
  badCommit.upstream.commit = '0000000000000000000000000000000000000000';
  assert.throws(() => validateQuarantineAndSchema(badCommit, pa), /commit mismatch/);

  for (const [label, target, isEm] of [
    ['engine-comparison-matrix', em, true],
    ['patterns-and-classics-audit', pa, false],
  ]) {
    for (const [field, badVal, pattern] of [
      ['sourceAuthentication', 'AUTHENTICATED', /sourceAuthentication and rights must stay UNRESOLVED/],
      ['rights', 'CLEARED', /sourceAuthentication and rights must stay UNRESOLVED/],
      ['editorialRelease', 'RELEASED', /editorialRelease must stay WITHHELD/],
    ]) {
      const mutated = structuredClone(target);
      mutated[field] = badVal;
      assert.throws(() => validateQuarantineAndSchema(isEm ? mutated : em, isEm ? pa : mutated), pattern, `${label}.${field}=${badVal}`);
      const missing = structuredClone(target);
      delete missing[field];
      assert.throws(() => validateQuarantineAndSchema(isEm ? missing : em, isEm ? pa : missing), pattern, `missing ${label}.${field}`);
    }
  }

  const leakedNihai = structuredClone(pa);
  const nihaiRow = leakedNihai.licenseAndQuarantineLedger.boundaryTable.find((r) => r.path.startsWith('lib/nihai/'));
  nihaiRow.quarantineBoundary = 'MIT_CODE';
  assert.throws(() => validateQuarantineAndSchema(em, leakedNihai), /Quarantine boundary violation/);

  const leakedProse = structuredClone(pa);
  leakedProse.classicsScreening.entries[0].safeVerificationMarker = 'excerpt';
  assert.throws(() => validateQuarantineAndSchema(em, leakedProse), /must not embed passage prose/);

  const leakedDataset = structuredClone(em);
  leakedDataset.interpretations = {};
  assert.throws(() => validateQuarantineAndSchema(leakedDataset, pa), /Quarantined prose key/);
});

test('live B3 invariants detect mutated engine keys, Tứ Hóa, starStatus, and formation crosswalks', () => {
  const em = readRepoJson(ENGINE_MATRIX_REL);
  const pa = readRepoJson(PATTERNS_AUDIT_REL);
  const b3 = loadB3LiveData(ROOT);

  assert.equal(verifyLiveB3EngineInvariants(em, b3).statesChecked, 150);
  assert.equal(verifyLiveB3TuHoaAndBrightness(em, b3).starStatusRows, 22);
  assert.equal(verifyLiveB3FormationsCrosswalk(pa, b3).rules, 91);

  const badKeys = structuredClone(em);
  badKeys.schoolConfigsAndTables.b3ConfigSwitches.keys[0] = 'tamperedKey';
  assert.throws(() => verifyLiveB3EngineInvariants(badKeys, b3), /DEFAULT_SCHOOL keys diverge/);

  const badTuHoa = structuredClone(b3);
  badTuHoa.tuHoaMap['0'][0] = 'Thái Âm';
  assert.throws(() => verifyLiveB3TuHoaAndBrightness(em, badTuHoa), /tuHoaMap mismatch/);

  const badStarStatus = structuredClone(b3);
  badStarStatus.starStatus['Tử Vi'] = undefined;
  delete badStarStatus.starStatus['Tử Vi'];
  assert.throws(() => verifyLiveB3TuHoaAndBrightness(em, badStarStatus), /starStatus.json rows mismatch/);

  const badCrosswalk = structuredClone(pa);
  badCrosswalk.patternsAudit.b3InventoryCrosswalk[0].type = 'hung_bai_cach';
  assert.throws(() => verifyLiveB3FormationsCrosswalk(badCrosswalk, b3), /Crosswalk mismatch at combo_01/);
});

test('static upstream parsers handle positive fixtures and reject malformed tables or unsafe classics paths', () => {
  const rows = Array.from({ length: 10 }, (_, i) => `  ${i}: ['廉贞', '破军', '武曲', '太阳'],`).join('\n');
  const validSiHua = `export const SI_HUA_TABLE: Record<number, [string, string, string, string]> = {\n${rows}\n};`;
  assert.equal(parseUpstreamConstantsSiHua(validSiHua).length, 10);
  assert.throws(() => parseUpstreamConstantsSiHua(validSiHua.replace("'太阳'", "'未知'")), /Malformed SI_HUA_TABLE/);

  const sbRow = `[0,1,2,3,4,5,6,7,1,2,3,4,5]`;
  const matrix = `[${Array.from({ length: 15 }, () => sbRow).join(',')}]`;
  const tablesSrc = `  SHB_ARR_GYWTX: [0, 3, 4, 5, 11],\n  SB_QS: ${matrix},\n  SB_XD2: ${matrix},\n`;
  const parsed = parseUpstreamSchoolTables(tablesSrc);
  assert.deepEqual(parsed.shb.get('SHB_ARR_GYWTX'), [3, 4, 5, 11]);
  assert.equal(parsed.sbQs.length, 14);
  assert.throws(() => parseUpstreamSchoolTables('  SHB_ARR_BAD: [0, 1, 2],'), /Malformed SHB_ARR_BAD/);
  assert.throws(() => parseUpstreamSchoolTables('  SHB_ARR_GOOD: [0, 1, 2, 3, 4],'), /SB_QS not found/);

  const srcText = "header\n  id: 'qs-1-2',\n";
  const lfSha256 = createHash('sha256').update(srcText, 'utf8').digest('hex');
  const entry = { id: 'qs-1-2', file: 'lib/classics/data/quanshu.ts', idLine: 2, lfSha256 };
  assert.equal(verifyClassicsEntryLines([entry], () => srcText.replaceAll('\n', '\r\n')), 1);
  assert.throws(() => verifyClassicsEntryLines([{ ...entry, idLine: 1 }], () => srcText), /idLine mismatch/);
  assert.throws(() => verifyClassicsEntryLines([{ ...entry, file: '../escape.ts' }], () => srcText), /Unsafe classics path/);
});

test('refuses a .jsonl.zst asset with an unpinned hash before decompression', async () => {
  const em = readRepoJson(ENGINE_MATRIX_REL);
  const dir = mkdtempSync(join(tmpdir(), 'b3-deep-zst-'));
  try {
    const file = join(dir, 'year-1960.jsonl.zst');
    writeFileSync(file, 'not a pinned zst archive');
    await assert.rejects(verifyZstAsset(file, em), /hash mismatch/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

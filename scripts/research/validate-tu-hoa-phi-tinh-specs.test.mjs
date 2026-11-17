import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  METHODOLOGY_PATH,
  SPECS_PATH,
  README_PATH,
  UPSTREAM_AUDIT_FILES,
  FORBIDDEN_EVALUATIVE_TOKENS,
  checkFileCleanliness,
  validateReadmeContent,
  validateTuHoaPhiTinhPackage,
} from './validate-tu-hoa-phi-tinh-specs.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const readRepoText = (relPath) => fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
const loadMethodology = () => JSON.parse(readRepoText(METHODOLOGY_PATH));
const loadSpecs = () => JSON.parse(readRepoText(SPECS_PATH));
const loadReadme = () => readRepoText(README_PATH);

test('clean-checkout validation passes with 120 Ngu Ho Don states, 5 profiles, 10 Lai Nhan stems, 4 schemas, 5 pure functions, and INERT locks', () => {
  const result = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT });
  assert.equal(result.valid, true, `Expected clean validation pass, got errors: ${result.errors.join('; ')}`);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.summary, {
    mode: 'offline-clean-checkout',
    baselineCommit: 'fe40f2c88249b44b081346d83e4ba6065dc4ed43',
    nguHoDonStates: 120,
    tuHoaProfiles: 5,
    laiNhanStems: 10,
    schemas: 4,
    pureFunctions: 5,
    negativeCases: 5,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    editorialRelease: 'WITHHELD',
    temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
    expertVerified: false,
    upstreamFilesVerified: null,
  });
});

test('optional --upstream static LF SHA-256 verification works on fixture without executing code or reading lib/nihai/*', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-tuhoa-upstream-'));
  try {
    const methodology = loadMethodology();
    const hashes = {};
    for (const rel of UPSTREAM_AUDIT_FILES) {
      const abs = path.join(tmpDir, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      const lfBody = `// static fixture for ${rel}\nexport const marker = '${rel}';\n`;
      // Write with CRLF on disk to assert validator normalizes CRLF -> LF before SHA-256.
      fs.writeFileSync(abs, lfBody.replaceAll('\n', '\r\n'), 'utf8');
      hashes[rel] = createHash('sha256').update(lfBody, 'utf8').digest('hex');
    }
    // Create an invalid syntax file in lib/nihai/* to prove the validator neither executes nor reads it.
    const nihaiTrap = path.join(tmpDir, 'lib/nihai/trap.ts');
    fs.mkdirSync(path.dirname(nihaiTrap), { recursive: true });
    fs.writeFileSync(nihaiTrap, 'SYNTAX ERROR {{{ throw new Error("MUST NEVER RUN");', 'utf8');

    methodology.renhuai123StaticAudit.inspectedFilesLfSha256 = hashes;
    const passRes = validateTuHoaPhiTinhPackage({
      repoRoot: REPO_ROOT,
      upstreamDir: tmpDir,
      methodologyData: methodology,
    });
    assert.equal(passRes.valid, true, `Expected upstream fixture pass, got: ${passRes.errors.join('; ')}`);
    assert.equal(passRes.summary.mode, 'offline-plus-static-upstream');
    assert.deepEqual(passRes.summary.upstreamFilesVerified, hashes);

    // Mutating one upstream file triggers LF SHA-256 mismatch rejection.
    fs.writeFileSync(path.join(tmpDir, 'lib/ziwei/sihua.ts'), '// tampered\n', 'utf8');
    const failRes = validateTuHoaPhiTinhPackage({
      repoRoot: REPO_ROOT,
      upstreamDir: tmpDir,
      methodologyData: methodology,
    });
    assert.equal(failRes.valid, false);
    assert.ok(failRes.errors.some((e) => e.includes('Upstream LF SHA-256 mismatch for lib/ziwei/sihua.ts')));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('rejects temporalActivation != INERT_RESEARCH_SPEC_ONLY, editorialRelease != WITHHELD, expertVerified=true, or proseAllowed=true', () => {
  const badTemporal = loadSpecs();
  badTemporal.temporalActivation = 'ACTIVE_RUNTIME';
  const r1 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, specsData: badTemporal });
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('temporalActivation must remain INERT_RESEARCH_SPEC_ONLY')));

  const badSchemaRelease = loadSpecs();
  badSchemaRelease.schemas.threePlateTemporalOverlay.properties.editorialRelease.const = 'RELEASED';
  const r2 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, specsData: badSchemaRelease });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('editorialRelease must remain WITHHELD')));

  const badExpert = loadMethodology();
  badExpert.fourNonCollapsibleSystems.systemA_namPhaiCoDienToanThu.expertVerified = true;
  const r3 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, methodologyData: badExpert });
  assert.equal(r3.valid, false);
  assert.ok(r3.errors.some((e) => e.includes('expertVerified must remain false')));

  const badProse = loadSpecs();
  badProse.schemas.temporalFormationModulation.properties.proseAllowed.const = true;
  const r4 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, specsData: badProse });
  assert.equal(r4.valid, false);
  assert.ok(r4.errors.some((e) => e.includes('proseAllowed must remain false')));
});

test('rejects collapsed school mode or Nam Phai emitting Phi Hoa / Tu Hoa', () => {
  const namPhaiPhiHoa = loadMethodology();
  namPhaiPhiHoa.fourNonCollapsibleSystems.systemA_namPhaiCoDienToanThu.tuHoaScope.palaceStemPhiHoa = true;
  const r1 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, methodologyData: namPhaiPhiHoa });
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('System A (Nam Phái Cổ Điển) must forbid palaceStemPhiHoa')));

  const tamHopSelf = loadMethodology();
  tamHopSelf.fourNonCollapsibleSystems.systemB_vietNamTamHop.tuHoaScope.tuHoaSelfTransforms = true;
  const r2 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, methodologyData: tamHopSelf });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('System B (Việt Nam Tam Hợp) must forbid palaceStemPhiHoa')));

  const collapsedSchema = loadSpecs();
  collapsedSchema.schemas.palacePhiHoaGraph.properties.schoolMode.enum.push('NAM_PHAI');
  const r3 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, specsData: collapsedSchema });
  assert.equal(r3.valid, false);
  assert.ok(r3.errors.some((e) => e.includes('schoolMode enum must strictly exclude NAM_PHAI and TAM_HOP')));
});

test('rejects naive 12-branch Lai Nhan Cung collisions or Ty(1)/Suu(2) allowed in schema or table', () => {
  const allowTySchema = loadSpecs();
  allowTySchema.schemas.nguHoDonPalaceStems.properties.laiNhanCungBranchId.minimum = 1;
  const r1 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, specsData: allowTySchema });
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('must enforce minimum=3 and maximum=12')));

  const suuTanCollision = loadMethodology();
  const tanRow = suuTanCollision.fourNonCollapsibleSystems.systemD_bacPhaiKhamThienVaPhiTinh.laiNhanCungProof.laiNhanCungTable.find((r) => r.stemIndex === 7);
  tanRow.laiNhanBranchId = 2;
  tanRow.laiNhanBranchName = 'Sửu';
  const r2 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, methodologyData: suuTanCollision });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('Tý(1) and Sửu(2) are forbidden')));

  const hiddenCollision = loadMethodology();
  const nhamRow = hiddenCollision.fourNonCollapsibleSystems.systemD_bacPhaiKhamThienVaPhiTinh.laiNhanCungProof.laiNhanCungTable.find((r) => r.stemIndex === 8);
  nhamRow.naive12BranchHits = [3];
  const r3 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, methodologyData: hiddenCollision });
  assert.equal(r3.valid, false);
  assert.ok(r3.errors.some((e) => e.includes('laiNhanCungTable row mismatch at stemIndex=8')));
});

test('rejects tampered profileSetSha256, profile contentSha256, or 120-state Ngu Ho Don table', () => {
  const badSetSha = loadMethodology();
  badSetSha.liveB3Infrastructure.tuHoaProfilesRegistry.profileSetSha256 = '0'.repeat(64);
  const r1 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, methodologyData: badSetSha });
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.includes('tuHoaProfilesRegistry profileSetSha256 or profile count mismatch')));

  const badSpecsPin = loadSpecs();
  badSpecsPin.tuHoaProfilesParityInvariants.registeredProfileContentSha256['quanshu-ming-w1-ai'] = 'f'.repeat(64);
  const r2 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, specsData: badSpecsPin });
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.includes('specs registeredProfileContentSha256 mismatch for quanshu-ming-w1-ai')));

  const bad120 = loadMethodology();
  bad120.liveB3Infrastructure.nguHoDonParity.nguHoDonTable[9].palaces[11].canIndex = 0;
  const r3 = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, methodologyData: bad120 });
  assert.equal(r3.valid, false);
  assert.ok(r3.errors.some((e) => e.includes('nguHoDonTable mismatch at can=9, branch=12')));
});

test('rejects forbidden evaluative numeric keys and quarantined external paths or ni_quote tokens', () => {
  for (const key of ['score', 'weight', 'points', 'confidence', 'rank', 'percentage', 'ratio', 'schoolScore']) {
    const mutated = loadSpecs();
    mutated.pureFunctionSpecs[0][key] = 95;
    const res = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, specsData: mutated });
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes(`Forbidden evaluative key "${key}"`)), `Expected rejection for ${key}`);
  }
  assert.equal(FORBIDDEN_EVALUATIVE_TOKENS.has('score'), true);

  for (const badToken of ['lib/nihai/tianji.ts', 'docs/tianji-ziwei/entries.jsonl', 'ni_quote', 'shixingji', '心一堂', 'year-1960.jsonl.zst']) {
    const badMeth = loadMethodology();
    badMeth.constraints.quarantineScopeDescription = badToken;
    const res = validateTuHoaPhiTinhPackage({ repoRoot: REPO_ROOT, methodologyData: badMeth });
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes('Quarantined token/path')), `Expected quarantine rejection for ${badToken}`);
  }
});

test('rejects CRLF line endings, trailing whitespace, broken README links, out-of-range anchors, and file:// URIs', () => {
  const crlfErrors = [];
  checkFileCleanliness('{"a":1}\r\n', 'test.json', crlfErrors);
  assert.ok(crlfErrors.some((e) => e.includes('must use LF')));

  const trailingErrors = [];
  checkFileCleanliness('{"a":1}   \n', 'test.json', trailingErrors);
  assert.ok(trailingErrors.some((e) => e.includes('trailing whitespace')));

  const noEofLf = [];
  checkFileCleanliness('{"a":1}', 'test.json', noEofLf);
  assert.ok(noEofLf.some((e) => e.includes('exactly one trailing LF')));

  const baseReadme = loadReadme();
  const crlfReadme = baseReadme.replaceAll('\n', '\r\n');
  assert.ok(validateReadmeContent(crlfReadme, { repoRoot: REPO_ROOT }).some((e) => e.includes('must use LF')));

  const brokenLinkReadme = `${baseReadme}[broken](./does-not-exist.json)\n`;
  assert.ok(validateReadmeContent(brokenLinkReadme, { repoRoot: REPO_ROOT }).some((e) => e.includes('broken relative link')));

  const outOfRangeReadme = `${baseReadme}[bad-line](../../../../backend/src/engine/constants.js#L1-L99999)\n`;
  assert.ok(validateReadmeContent(outOfRangeReadme, { repoRoot: REPO_ROOT }).some((e) => e.includes('line anchor out of range')));

  const fileUriReadme = `${baseReadme}[local](file:///C:/secret.md)\n`;
  assert.ok(validateReadmeContent(fileUriReadme, { repoRoot: REPO_ROOT }).some((e) => e.includes('forbidden machine-local file:// link')));
});

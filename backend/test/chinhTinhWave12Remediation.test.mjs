import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  EDITORIAL_FIELDS,
  digestOf,
  publicContentOf,
  validPublicEditorial,
  validPublicContent,
  rightsWordingIn,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
  tokenOf,
} from '../src/knowledge/v3Release/v3Content.js';
import { RECORDED_POST_PUBLICATION_REVIEWS } from '../src/knowledge/stars/aiReleasePolicy.js';
import { V3_LIBRARY, readV3Inputs } from '../scripts/buildV3Release.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const PREP_DIR = path.join(REPO_ROOT, 'docs/engineering/release-preparation/chinhtinh-wave12-remediation');
const BUILD_SCRIPT = path.join(PREP_DIR, 'build-and-verify.mjs');
const THAT_SAT_PREP_PATH = path.join(PREP_DIR, 'that-sat-19-revision-prep.v1.json');
const FINAL_13_PREP_PATH = path.join(PREP_DIR, 'final-13-technical-remediation.v1.json');
const README_PATH = path.join(PREP_DIR, 'README.md');

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const readLf = (absPath) => lf(fs.readFileSync(absPath, 'utf8'));
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

test('Track E build-and-verify.mjs --check passes and leaves v3-release/ledger untouched', () => {
  const beforeReleaseSha = sha256Lf(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json')));
  const beforeLedgerSha = sha256Lf(readLf(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json')));

  const stdout = execFileSync(process.execPath, [BUILD_SCRIPT, '--check'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  const result = JSON.parse(stdout);
  assert.equal(result.mode, 'check');
  assert.equal(result.status, 'UP_TO_DATE');
  assert.equal(result.thatSat19Sha256, sha256Lf(readLf(THAT_SAT_PREP_PATH)));
  assert.equal(result.final13Sha256, sha256Lf(readLf(FINAL_13_PREP_PATH)));

  for (const p of [BUILD_SCRIPT, THAT_SAT_PREP_PATH, FINAL_13_PREP_PATH, README_PATH]) {
    const raw = fs.readFileSync(p, 'utf8');
    assert.equal(/\r\n/.test(raw), false, `${path.basename(p)} must use LF line endings`);
  }

  assert.equal(sha256Lf(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'))), beforeReleaseSha);
  assert.equal(sha256Lf(readLf(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'))), beforeLedgerSha);
});

test('M3:menh:that_sat:19 revision prep resolves all 3 OD-PP-1 findings + LOW polish cleanly and stays WITHHELD', () => {
  const prep = JSON.parse(readLf(THAT_SAT_PREP_PATH));
  assert.equal(prep.schema, 'b3.that-sat-19-revision-prep/1');
  assert.equal(prep.publication, 'WITHHELD');
  assert.equal(prep.activationAuthorized, false);

  const unitId = 'M3:menh:that_sat:19';
  const starId = tokenOf(unitId);
  const pp1 = RECORDED_POST_PUBLICATION_REVIEWS['PP1-THAT-SAT-MENH-19'];
  assert.equal(prep.targetUnit.unitId, unitId);
  assert.equal(prep.targetUnit.starId, starId);
  assert.equal(prep.targetUnit.baseDigest, pp1.reviewedDigest);

  const rev = prep.revisionsEntry;
  assert.equal(rev.starId, starId);
  assert.equal(rev.baseDigest, pp1.reviewedDigest);
  assert.equal(rev.revision, 1);
  assert.equal(rev.motivatedBy, pp1.reportPath);

  const realInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT);
  const baseRec = JSON.parse(realInputs.packet).records.find((r) => r.starId === starId);
  assert.ok(baseRec);

  const ed = rev.editorial;
  assert.equal(validPublicEditorial(ed), true);
  const pub = publicContentOf(baseRec.definition, { editorial: ed });
  assert.equal(validPublicContent(pub, unitId), true);
  assert.equal(rightsWordingIn(pub), false);

  for (const field of EDITORIAL_FIELDS) {
    const vals = Array.isArray(ed[field]) ? ed[field] : [ed[field]];
    for (const v of vals) {
      assert.equal(PRIVATE_PUBLIC_TEXT.test(v), false, `PRIVATE_PUBLIC_TEXT in ${field}`);
      assert.equal(PUBLIC_MARKUP_CONTROL.test(v.replace(/[\t\n\r]/g, '')), false, `control char in ${field}`);
      assert.equal(/\p{Script=Han}/u.test(v), false, `Han script in ${field}`);
    }
  }

  // Specific OD-PP-1 finding checks:
  assert.equal(ed.paragraphs[0].includes('ngại gặp'), false);
  assert.equal(ed.paragraphs[0].includes('sợ gặp'), true);
  assert.equal(ed.paragraphs[0].includes('Theo sách, đây là lời có cả mặt tốt và mặt xấu'), false);
  assert.equal(ed.paragraphs[0].includes('Trang xếp lời này'), true);

  assert.equal(ed.exclusionVi.includes('Dần, Thân, Thìn, Tuất'), true);
  assert.equal(ed.exclusionVi.includes('vượng phu ích tử'), true);
  assert.equal(ed.exclusionVi.includes('thương khắc, hạ tiện'), true);

  assert.equal(ed.relationNoticeVi.includes('vượng phu ích tử'), true);
  assert.equal(ed.relationNoticeVi.includes('thương khắc, hạ tiện'), true);
  assert.equal(ed.relationNoticeVi.includes('để ngỏ'), true);
  assert.equal(ed.relationNoticeVi.includes('tì nữ, người hầu'), true);
  assert.equal(ed.relationNoticeVi.includes('tì thiếp'), false);

  // sentenceMap binding check:
  const citable = new Set(baseRec.definition.lineage.sourceRefs.map((s) => s.id));
  assert.equal(rev.sentenceMap.length, EDITORIAL_FIELDS.length);
  for (const entry of rev.sentenceMap) {
    assert.equal(entry.sha256, digestOf(ed[entry.field]));
    assert.ok(entry.sourceIds.every((id) => citable.has(id)));
  }

  // In-memory revision & live ENGINE_CAST witness checks:
  assert.equal(prep.verification.inMemoryRevisionCheck.revisionProblem, null);
  assert.equal(prep.verification.inMemoryRevisionCheck.sourceRevisionUnchanged, true);
  assert.equal(prep.verification.inMemoryRevisionCheck.supersededBaseTracked, true);
  assert.notEqual(prep.verification.inMemoryRevisionCheck.newContentDigest, pp1.reviewedDigest);

  const witnessIds = new Set(prep.verification.liveEngineCastWitnesses.map((w) => w.id));
  assert.equal(witnessIds.has('positive_female_solo_mieu_thin'), true);
  assert.equal(witnessIds.has('positive_female_solo_non_mieu_ngo'), true);
  assert.equal(witnessIds.has('negative_male_solo_thin'), true);
  assert.equal(witnessIds.has('negative_female_cohost_mao_scope1'), true);
});

test('Final 13 cells technical remediation covers exact 13 missing cells with WITHHELD validated ASTs and real witnesses', () => {
  const f13 = JSON.parse(readLf(FINAL_13_PREP_PATH));
  assert.equal(f13.schema, 'b3.chinhtinh-final-13-technical-remediation/1');
  assert.equal(f13.activationAuthorized, false);
  assert.equal(f13.currentHeadAudit.majorReleasedCells, 155);
  assert.equal(f13.currentHeadAudit.majorUnreleasedCells, 13);
  assert.equal(f13.currentHeadAudit.csiD055RegisteredInP2Palaces, true);
  assert.equal(f13.currentHeadAudit.totalReleasedReciprocalLinesOnAbsent5, 6);

  assert.equal(f13.nonAbsentTechnicalSuccessors.length, 8);
  assert.equal(f13.absentOwnEntryCells.length, 5);

  const v3Release = JSON.parse(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json')));
  const releasedMajorCells = new Set(
    v3Release.candidates
      .filter((c) => c.publication === 'released')
      .map((c) => `${c.publicContent.palace}:${c.publicContent.starId}`),
  );

  const j2Lines = readLf(path.join(REPO_ROOT, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt')).split('\n');
  const seenCells = new Set();

  for (const item of f13.nonAbsentTechnicalSuccessors) {
    assert.equal(releasedMajorCells.has(item.cell), false);
    assert.equal(item.publication, 'WITHHELD');
    assert.equal(item.stagedUnitAst.encodeStatus, 'READY_PENDING_DECISION');
    assert.equal(item.schemaValidation.valid, true);
    assert.ok(item.witnessResults.length >= 3);
    assert.ok(item.witnessResults.filter((w) => !w.simulated).every((w) => w.overallResult !== 'APPLIES'),
      `${item.cell} must fail closed (0 APPLIES under un-simulated default live authority)`);
    assert.ok(item.ownerDecisionAlternatives.length >= 2);
    assert.equal(item.j2Locator.lfLineSha256, sha256Lf(j2Lines[item.j2Locator.line - 1]));
    seenCells.add(item.cell);
  }

  for (const item of f13.absentOwnEntryCells) {
    assert.equal(releasedMajorCells.has(item.cell), false);
    assert.equal(item.publication, 'WITHHELD');
    assert.equal(item.publicationReadiness, 'NEUTRAL_UNAVAILABLE_UNDER_OD_UX_01');
    for (const ref of item.reciprocalJ2References) {
      assert.equal(ref.lfLineSha256, sha256Lf(j2Lines[ref.line - 1]));
    }
    seenCells.add(item.cell);
  }

  assert.equal(seenCells.size, 13);
  assert.deepEqual([...seenCells].sort(), [...f13.currentHeadAudit.missingMajorCells].sort());
});

test('Track E README.md has zero broken Markdown links', () => {
  assert.deepEqual(checkMarkdownFile(README_PATH, REPO_ROOT), []);
});

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../src/engine/chartInput.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { createChartCastCache } from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  DISCOVERIES_PATH,
  README_PATH,
  TRIAGE_MD_PATH,
  TRIAGE_PATH,
  buildWave13SourceExpansion,
  loadCanonicalExclusionSet,
} from '../../docs/engineering/release-preparation/supporting-wave13-source-expansion/build-and-verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const BUILDER_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave13-source-expansion/build-and-verify.mjs',
);
const EXCERPTS_TXT = path.join(
  REPO_ROOT,
  'docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt',
);
const EXCERPTS_README = path.join(
  REPO_ROOT,
  'docs/knowledge/research/supporting-wave13-classical-excerpts/README.md',
);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

describe('Anti 2 Wave 13 — Supporting-Star 25-Cell Classical Source Expansion & Rights Triage', () => {
  let cache;
  let diskDisc;
  let diskTriage;
  let built;

  before(() => {
    cache = createChartCastCache();
    diskDisc = JSON.parse(fs.readFileSync(DISCOVERIES_PATH, 'utf8'));
    diskTriage = JSON.parse(fs.readFileSync(TRIAGE_PATH, 'utf8'));
    built = buildWave13SourceExpansion({ chartCache: cache });
  });

  it('uses LF-only endings with single trailing newline and zero broken markdown links', () => {
    for (const filePath of [
      BUILDER_PATH,
      DISCOVERIES_PATH,
      TRIAGE_PATH,
      README_PATH,
      TRIAGE_MD_PATH,
      EXCERPTS_TXT,
      EXCERPTS_README,
      __filename,
    ]) {
      const raw = fs.readFileSync(filePath);
      assert.equal(raw.includes(0x0d), false, `CRLF found in ${path.relative(REPO_ROOT, filePath)}`);
      assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, filePath)}`);
      assert.notEqual(raw.at(-2), 0x0a, `Extra blank line at EOF in ${path.relative(REPO_ROOT, filePath)}`);
    }
    assert.deepEqual(checkMarkdownFile(README_PATH, REPO_ROOT), []);
    assert.deepEqual(checkMarkdownFile(TRIAGE_MD_PATH, REPO_ROOT), []);
    assert.deepEqual(checkMarkdownFile(EXCERPTS_README, REPO_ROOT), []);
  });

  it('matches deterministic builder output, verifies SHA-256 digests, and enforces strict WITHHELD/UNRESOLVED locks', () => {
    assert.deepEqual(diskDisc, built.discoveriesDoc);
    assert.deepEqual(diskTriage, built.triageDoc);

    const { packageSha256: dSha, ...dRest } = diskDisc;
    assert.equal(dSha, sha256Lf(canonicalJson(dRest)));
    const { packageSha256: tSha, ...tRest } = diskTriage;
    assert.equal(tSha, sha256Lf(canonicalJson(tRest)));
    assert.equal(diskTriage.discoveriesPackageSha256, dSha);

    assert.equal(diskDisc.publication, 'WITHHELD');
    assert.equal(diskDisc.registeredInV3Release, false);
    assert.equal(diskDisc.interpretationAllowed, false);
    assert.equal(diskDisc.sourceAuthentication, 'UNRESOLVED');
    assert.equal(diskDisc.rights, 'UNRESOLVED');
    assert.equal(diskTriage.authenticatedSourcesCount, 0);
    assert.equal(diskTriage.clearedRightsCount, 0);
    assert.equal(diskTriage.releasedCount, 0);
    assert.equal(diskDisc.discoveries.length, 25);
    assert.equal(diskDisc.accounting.previousCandidatePipelineCells, 216);
    assert.equal(diskDisc.accounting.projectedPipelineAfterWave13, 241);
    assert.equal(diskDisc.accounting.convertedFromUnbuiltWave12TrackA, 9);
    assert.equal(diskDisc.accounting.brandNewWave13Discoveries, 16);
  });

  it('verifies 0 overlap with 259 excluded cells, exact verbatim on-disk spans, and 25 live ENGINE_CAST witnesses', () => {
    const excl = loadCanonicalExclusionSet();
    const seen = new Set();
    for (const d of diskDisc.discoveries) {
      assert.equal(seen.has(d.cell), false, `Duplicate cell ${d.cell}`);
      assert.equal(excl.excluded.has(d.cell), false, `Excluded cell overlap ${d.cell}`);
      seen.add(d.cell);

      const src = lf(fs.readFileSync(path.join(REPO_ROOT, d.filePath), 'utf8'));
      assert.equal(d.fileLfSha256, sha256Lf(src));
      const span = src.split('\n').slice(d.startLine - 1, d.endLine).join('\n');
      assert.equal(d.lineSpanSha256, sha256Lf(span));
      assert.equal(d.clauseLfSha256, sha256Lf(d.verbatimClause));
      assert.equal(span.includes(d.verbatimClause), true);

      const w = d.natalReachabilityWitness;
      const val = validateChartInput(w.input);
      assert.equal(val.ok, true);
      const cast = cache.cast(val.value);
      assert.equal(cast?.chart?.ok, true);
      const pal = cast.chart.palaces.find((p) => p.functionId === d.palaceId);
      assert.ok(pal);
      assert.equal(pal.branchId, w.verifiedBranchId);
      assert.equal(pal.branchName, w.verifiedBranchName);
      assert.equal((pal.stars ?? []).some((s) => s.starId === d.starId), true);
    }
  });
});

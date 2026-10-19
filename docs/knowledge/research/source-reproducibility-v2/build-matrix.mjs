// Builds SOURCE_REPRODUCIBILITY_MATRIX.json deterministically from the worker outputs (Lead). Read-only inputs.
// Run from the repository root: node docs/knowledge/research/source-reproducibility-v2/build-matrix.mjs [--check]
// --check: exit 1 if the committed matrix differs from a fresh build. A match is reproducibility only;
// it is not source verification, authenticity, corroboration, expert approval or release permission.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/source-reproducibility-v2';
const V1 = 'docs/knowledge/research/source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const tally = (arr, f) => Object.fromEntries(Object.entries(arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {})).sort());

export function buildMatrix(dir = DIR) {
  const v1 = J(V1).rows;
  const b = J(path.join(dir, 't1-batch-1/T1_BATCH_1_VERIFICATION.json')).records;
  const c = J(path.join(dir, 't1-batch-2/T1_BATCH_2_VERIFICATION.json')).rows;
  const d = J(path.join(dir, 'wikisource-revisions/WS1_ROW_VERIFICATION.json')).rows;
  const t1 = new Map([...b.map((r) => [r.rowId, { ...r, batch: 't1-batch-1' }]), ...c.map((r) => [r.rowId, { ...r, batch: 't1-batch-2' }])]);
  const ws = new Map(d.map((r) => [r.rowId, r]));
  const rows = v1.map((r) => {
    const base = { rowId: r.rowId, witness: r.witness, citedLocator: r.citedLocator, quoteSha256: r.quoteSha256, v1State: r.state };
    if (r.witness === 'T1') {
      const x = t1.get(r.rowId);
      if (!x) return { ...base, v2Track: null, referenceAxis: 'NONE', v2Classification: 'NOT_ASSESSED', observation: 'none' };
      return { ...base, v2Track: x.batch, v2Classification: x.classification, quoteHashMatches: x.quoteHashMatches, pageAgrees: x.pageAgrees ?? (x.pageFromLayer === x.citedPage), humanReviewRequired: x.humanReviewRequired,
        referenceAxis: 'SOURCE_COPY_T1_TEXT_LAYER',
        observation: 'LOCAL_COPY_HASH_MATCH (pinned PDF and pypdf text layer); origin URL reachable, not re-downloaded', scope: 'pypdf text layer, not rendered glyphs' };
    }
    if (ws.has(r.rowId)) {
      const x = ws.get(r.rowId);
      return { ...base, v2Track: 'wikisource-revisions', v2Classification: x.classification, revision: x.revision, referenceAxis: 'SOURCE_COPY_WIKISOURCE_REVISION', observation: 'REVISION_REFETCHED (MediaWiki sha1 and sha256 match scratch copy)' };
    }
    return { ...base, v2Track: null, referenceAxis: r.state.startsWith('REPRODUCIBLE_IN_REPO') ? 'REPO_COPY' : 'NONE', v2Classification: r.state.startsWith('REPRODUCIBLE_IN_REPO') ? 'UNCHANGED_FROM_V1' : 'NOT_ASSESSED', observation: r.state.startsWith('REPRODUCIBLE_IN_REPO') ? 'repository copy (V1)' : 'none' };
  });
  const unmatchedT1 = [...t1.keys()].filter((id) => !v1.some((r) => r.rowId === id));
  const unmatchedWs = [...ws.keys()].filter((id) => !v1.some((r) => r.rowId === id));
  return {
    packet: 'source-reproducibility-v2', file: 'SOURCE_REPRODUCIBILITY_MATRIX.json', builtBy: 'build-matrix.mjs',
    rule: 'One row per Source Reproducibility V1 scratch row. v2Classification uses the CONTRACT.md vocabulary or UNCHANGED_FROM_V1 / NOT_ASSESSED. A match is textual reproducibility only. referenceAxis states what the classification was measured against.',
    rows,
    counts: {
      rows: rows.length, byWitness: tally(rows, (r) => r.witness), byV1State: tally(rows, (r) => r.v1State), byV2Classification: tally(rows, (r) => r.v2Classification),
      byReferenceAxis: tally(rows, (r) => r.referenceAxis), byObservation: tally(rows, (r) => r.observation), humanReviewRequired: rows.filter((r) => r.humanReviewRequired === true).length,
      t1HashMatches: rows.filter((r) => r.witness === 'T1' && r.quoteHashMatches === true).length, t1PageAgrees: rows.filter((r) => r.witness === 'T1' && r.pageAgrees === true).length,
      unmatchedWorkerRows: unmatchedT1.length + unmatchedWs.length,
    },
  };
}

export function buildSupportingInventory(dir = DIR) {
  const e = J(path.join(dir, 'supporting-scratch/SUPPORTING_SCRATCH_ROWS.json'));
  const state = (r) => r.repoReproducibility?.state || r.repoReproducibility;
  const rows = e.rows.map((r) => ({ rowId: r.rowId, file: r.file, jsonPath: r.jsonPath, kind: r.kind, identity: r.identity, witness: r.witness, family: r.family, citedLocator: r.citedLocator, referenceAxis: r.referenceAxis, state: state(r), quoteSha256: r.quoteSha256 ?? null, nextAction: r.nextAction }));
  return { packet: 'source-reproducibility-v2', file: 'SUPPORTING_SCRATCH_INVENTORY.json', builtBy: 'build-matrix.mjs', source: 'supporting-scratch/SUPPORTING_SCRATCH_ROWS.json',
    rule: 'Consolidated index of the Wave 3 supporting scratch audit (HWSR-09). state is measured against repository copies (referenceAxis REPO_COPY); MISSING_SOURCE means no repository copy, not no source.',
    rows, counts: { rows: rows.length, byState: tally(rows, (r) => r.state), byWitness: tally(rows, (r) => r.witness), byKind: tally(rows, (r) => r.kind) } };
}

export const serialize = (m) => JSON.stringify(m, null, 1) + '\n';

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outputs = [['SOURCE_REPRODUCIBILITY_MATRIX.json', buildMatrix], ['SUPPORTING_SCRATCH_INVENTORY.json', buildSupportingInventory]];
  if (process.argv.includes('--check')) {
    const bad = outputs.filter(([f, b]) => !fs.existsSync(path.join(DIR, f)) || fs.readFileSync(path.join(DIR, f), 'utf8') !== serialize(b()));
    console.log(bad.length ? `differs from a fresh build: ${bad.map(([f]) => f).join(', ')}` : 'matrix and inventory reproduce');
    process.exit(bad.length ? 1 : 0);
  }
  for (const [f, b] of outputs) fs.writeFileSync(path.join(DIR, f), serialize(b()));
  console.log(JSON.stringify({ matrix: buildMatrix().counts, supporting: buildSupportingInventory().counts }));
}

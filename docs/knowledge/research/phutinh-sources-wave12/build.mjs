#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');

const authoredText = fs.readFileSync(path.join(DIR, 'sources.authored.json'), 'utf8');
if (!/^[\x00-\x7f]+$/.test(authoredText)) {
  throw new Error('OD-SRC-TB-01 violation: non-ASCII characters in Wave 12 source manifest');
}
const authored = JSON.parse(authoredText);
const w11Census = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-11/census-wave11.generated.json'));
const w11Map = new Map(w11Census.cells.map((c) => [c.cell, c]));
const audit = JSON.parse(read('docs/knowledge/research/phutinh-wave9-10-audit/audit-matrix.json'));
const retracted = new Set(audit.summary.retractionsRequired);

const seen = new Set();
const cells = authored.records.map((r) => {
  if (seen.has(r.cell)) throw new Error(`Duplicate Wave 12 cell: ${r.cell}`);
  seen.add(r.cell);
  if (retracted.has(r.cell)) throw new Error(`Cannot add P0-retracted cell in Wave 12: ${r.cell}`);
  const base = w11Map.get(r.cell);
  if (!base) throw new Error(`Unknown catalog cell: ${r.cell}`);
  if (base.flags.SOURCE_RESEARCHED) throw new Error(`Cell already researched in Wave 11: ${r.cell}`);
  if (!/^[a-f0-9]{64}$/.test(r.headingSha256) || !/^[a-f0-9]{64}$/.test(r.bodySha256)) {
    throw new Error(`Invalid span hash for ${r.cell}`);
  }
  const digestSeed = r.sourceId === 'thai-thu-lang-tan-bien'
    ? `${r.cell}:${r.pdfSha256}:${r.page}:${r.bodyEndPage}:${r.section}:${r.headingSha256}:${r.bodySha256}`
    : `${r.cell}:${r.file}:${r.fileLfSha256}:${r.line}:${r.section}:${r.headingSha256}:${r.bodySha256}`;
  return {
    ...r,
    recordSha256: sha(digestSeed),
  };
});

const out = {
  schema: 'b3.phutinh-wave12-cells/1',
  count: cells.length,
  tanBienCount: cells.filter((c) => c.sourceId === 'thai-thu-lang-tan-bien').length,
  classicalCount: cells.filter((c) => c.sourceId !== 'thai-thu-lang-tan-bien').length,
  quarantinedOrRejectedCount: (authored.quarantinedOrRejectedCandidates || []).length,
  cells,
};
const outText = JSON.stringify(out, null, 2) + '\n';
const outPath = path.join(DIR, 'cells.generated.json');

if (process.argv.includes('--write')) {
  fs.writeFileSync(outPath, outText);
  console.log('Wrote Wave 12 cells:', out.count);
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(outPath, 'utf8').replaceAll('\r\n', '\n') !== outText) {
    console.error('Wave 12 cells.generated.json is stale');
    process.exit(1);
  }
  console.log('OK Wave 12 cells:', out.count);
} else {
  console.error('Pass --write or --check');
  process.exit(1);
}

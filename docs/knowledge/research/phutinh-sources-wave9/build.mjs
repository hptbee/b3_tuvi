#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const sha = x => crypto.createHash('sha256').update(x).digest('hex');

const authoredText = fs.readFileSync(path.join(DIR, 'sources.authored.json'), 'utf8');
if (!/^[\x00-\x7f]+$/.test(authoredText)) throw new Error('OD-SRC-TB-01 violation: non-ASCII characters in Tan Bien manifest');
const authored = JSON.parse(authoredText);
const w8Census = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-8/census-wave8.generated.json'));
const w8Map = new Map(w8Census.cells.map(c => [c.cell, c]));

const seen = new Set();
const cells = authored.records.map(r => {
  if (seen.has(r.cell)) throw new Error(`Duplicate Wave 9 cell: ${r.cell}`);
  seen.add(r.cell);
  const base = w8Map.get(r.cell);
  if (!base) throw new Error(`Unknown catalog cell: ${r.cell}`);
  if (base.flags.SOURCE_RESEARCHED) throw new Error(`Cell already researched in Wave 8: ${r.cell}`);
  if (!/^[a-f0-9]{64}$/.test(r.headingSha256) || !/^[a-f0-9]{64}$/.test(r.bodySha256)) {
    throw new Error(`Invalid span hash for ${r.cell}`);
  }
  return { ...r, recordSha256: sha(`${r.cell}:${r.pdfSha256}:${r.page}:${r.section}:${r.headingSha256}:${r.bodySha256}`) };
});

const out = { schema: 'b3.phutinh-wave9-cells/1', count: cells.length, cells };
const outText = JSON.stringify(out, null, 2) + '\n';
const outPath = path.join(DIR, 'cells.generated.json');

if (process.argv.includes('--write')) {
  fs.writeFileSync(outPath, outText);
  console.log('Wrote Wave 9 cells:', out.count);
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(outPath, 'utf8').replaceAll('\r\n', '\n') !== outText) process.exit(1);
  console.log('OK Wave 9 cells:', out.count);
}

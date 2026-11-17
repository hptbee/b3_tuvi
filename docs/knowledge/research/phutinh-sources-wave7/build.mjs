#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const sha = x => crypto.createHash('sha256').update(x).digest('hex');

const authored = JSON.parse(fs.readFileSync(path.join(DIR, 'sources.authored.json'), 'utf8'));
const w6Census = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-6/census-wave6.generated.json'));
const w6Map = new Map(w6Census.cells.map(c => [c.cell, c]));

const seen = new Set();
const cells = authored.records.map(r => {
  if (seen.has(r.cell)) throw new Error(`Duplicate Wave 7 cell: ${r.cell}`);
  seen.add(r.cell);
  const base = w6Map.get(r.cell);
  if (!base) throw new Error(`Unknown catalog cell: ${r.cell}`);
  if (base.flags.SOURCE_RESEARCHED) throw new Error(`Cell already researched in Wave 6: ${r.cell}`);
  const lines = read(r.repoPath).split('\n');
  const lineText = lines[r.line - 1];
  if (!lineText || !lineText.includes(r.quote.slice(0, 6))) {
    throw new Error(`Repo quote mismatch at ${r.repoPath}:${r.line} for ${r.cell}`);
  }
  return { ...r, quoteSha256: sha(r.quote), lineSha256: sha(lineText) };
});

const out = { schema: 'b3.phutinh-wave7-cells/1', count: cells.length, cells };
const outText = JSON.stringify(out, null, 2) + '\n';
const outPath = path.join(DIR, 'cells.generated.json');

if (process.argv.includes('--write')) {
  fs.writeFileSync(outPath, outText);
  console.log('Wrote Wave 7 cells:', out.count);
} else if (process.argv.includes('--check')) {
  if (fs.readFileSync(outPath, 'utf8').replaceAll('\r\n', '\n') !== outText) process.exit(1);
  console.log('OK Wave 7 cells:', out.count);
}

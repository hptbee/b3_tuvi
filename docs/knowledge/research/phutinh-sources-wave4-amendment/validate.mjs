#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const w4 = readJson('docs/knowledge/research/phutinh-sources-wave4/cells.generated.json');
const am = readJson('docs/knowledge/research/phutinh-sources-wave4-amendment/amendments.authored.json');
const retracted = new Set(am.retractedRecords.map((r) => r.cell));
const valid = new Set(am.verifiedValidRecords.map((r) => r.cell));
if (w4.count !== 17 || retracted.size !== 4 || valid.size !== 13) process.exit(1);
for (const c of w4.cells) {
  if (retracted.has(c.cell) === valid.has(c.cell)) process.exit(1);
}
console.log('OK phutinh-sources-wave4-amendment:', { totalAudited: 17, retracted: 4, valid: 13 });

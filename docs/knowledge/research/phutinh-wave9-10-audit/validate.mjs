#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../../../..');

const readAsciiJson = (rel) => {
  const full = path.isAbsolute(rel) ? rel : path.join(ROOT, rel);
  const raw = fs.readFileSync(full, 'utf8');
  if (!/^[\x00-\x7f]+$/.test(raw)) {
    throw new Error(`OD-SRC-TB-01 violation: non-ASCII characters found in ${rel}`);
  }
  return JSON.parse(raw);
};

const audit = readAsciiJson(path.join(DIR, 'audit-matrix.json'));
const w9 = readAsciiJson('docs/knowledge/research/phutinh-sources-wave9/sources.authored.json');
const w10 = readAsciiJson('docs/knowledge/research/phutinh-sources-wave10/sources.authored.json');

const expected = [
  ...w9.records.map((r) => [9, r]),
  ...w10.records.map((r) => [10, r]),
];

if (expected.length !== 126) throw new Error(`Expected 126 source records, found ${expected.length}`);
if (audit.records.length !== 126) throw new Error(`Expected 126 audit records, found ${audit.records.length}`);

const expectedByKey = new Map(expected.map(([w, r]) => [`${w}:${r.cell}`, r]));
const seenCells = new Set();
const counts = {
  VERIFIED_INDIVIDUAL: 0,
  VERIFIED_GROUP: 0,
  VERIFIED_CONDITIONAL: 0,
  REQUIRES_HUMAN_ADJUDICATION: 0,
  INSUFFICIENT_EVIDENCE: 0,
  MISATTRIBUTED: 0,
};

for (const row of audit.records) {
  if (seenCells.has(row.cell)) throw new Error(`Duplicate cell in audit-matrix.json: ${row.cell}`);
  seenCells.add(row.cell);
  const src = expectedByKey.get(`${row.wave}:${row.cell}`);
  if (!src) throw new Error(`Missing Wave ${row.wave} source for ${row.cell}`);
  for (const field of ['starId', 'palaceId', 'chapter', 'page', 'section', 'kind', 'attribution']) {
    if (row[field] !== src[field]) throw new Error(`Field ${field} mismatch for ${row.cell}`);
  }
  if (row.recordedHeadingSha256 !== src.headingSha256) throw new Error(`headingSha256 mismatch for ${row.cell}`);
  if (row.recordedBodySha256 !== src.bodySha256) throw new Error(`bodySha256 mismatch for ${row.cell}`);
  if (!/^[a-f0-9]{64}$/.test(row.exactSingleSpanBodySha256)) throw new Error(`Invalid exactSingleSpanBodySha256 for ${row.cell}`);
  if (!(row.auditCategory in counts)) throw new Error(`Invalid auditCategory ${row.auditCategory} for ${row.cell}`);
  counts[row.auditCategory] += 1;
}

if (JSON.stringify(audit.summary.countsByCategory) !== JSON.stringify(counts)) {
  throw new Error('audit.summary.countsByCategory does not match computed counts');
}
if (JSON.stringify(audit.summary.retractionsRequired) !== JSON.stringify(['hoa_cai:no_boc', 'hong_loan:no_boc'])) {
  throw new Error('Unexpected retractionsRequired in audit-matrix.json');
}

console.log('OK phutinh-wave9-10-audit:', audit.records.length, counts);

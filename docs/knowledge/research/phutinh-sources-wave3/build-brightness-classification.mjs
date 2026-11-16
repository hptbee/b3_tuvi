#!/usr/bin/env node
// Generates brightness-classification.generated.json for the 47 Wave-3 brightnessUnresolvedRowIds cells.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const cells = JSON.parse(read('docs/knowledge/research/phutinh-sources-wave3/cells.generated.json')).cells;
const rows = new Map(JSON.parse(read('docs/knowledge/research/phutinh-sources-wave3/rows.authored.json')).rows.map(r => [r.rowId, r]));

const J2_TABLE_CLASS = {
  van_khuc: 'J2_FULL_TABLE_JUSTIFIED',
  kinh_duong: 'J2_PARTIAL_8BRANCH_JUSTIFIED',
  da_la: 'J2_PARTIAL_8BRANCH_JUSTIFIED',
  van_xuong: 'J2_TABLE_MISSING_XIAN_WANG_LOW_YIELD',
  hoa_tinh: 'NO_J2_PALACE_TABLE',
  linh_tinh: 'NO_J2_PALACE_TABLE',
  ta_phu: 'NO_REPO_TABLE',
  huu_bat: 'NO_REPO_TABLE',
  loc_ton: 'NO_J2_TABLE_OR_FALSE_POSITIVE'
};

const flagged = cells.filter(c => (c.brightnessUnresolvedRowIds ?? []).length > 0).map(c => {
  const isFalsePositive = c.starId === 'loc_ton' && c.palaceId === 'dien_trach';
  return {
    cell: `${c.starId}:${c.palaceId}`,
    starId: c.starId,
    palaceId: c.palaceId,
    rowIds: c.brightnessUnresolvedRowIds,
    lines: c.brightnessUnresolvedRowIds.map(id => rows.get(id)?.line ?? null),
    falsePositive: isFalsePositive,
    classification: isFalsePositive ? 'FALSE_POSITIVE_HOST_ONLY' : J2_TABLE_CLASS[c.starId]
  };
});

const out = {
  schema: 'b3.supporting-brightness-classification/1',
  totalFlaggedCells: flagged.length,
  trueBrightnessCells: flagged.filter(x => !x.falsePositive).length,
  falsePositiveCells: flagged.filter(x => x.falsePositive).length,
  narrowContractCandidateCells: flagged.filter(x => ['J2_FULL_TABLE_JUSTIFIED', 'J2_PARTIAL_8BRANCH_JUSTIFIED'].includes(x.classification)).length,
  cells: flagged
};

const outPath = path.join(ROOT, 'docs/knowledge/research/phutinh-sources-wave3/brightness-classification.generated.json');
const text = JSON.stringify(out, null, 2) + '\n';
if (process.argv[2] === '--check') {
  if (fs.readFileSync(outPath, 'utf8').replaceAll('\r\n', '\n') !== text) process.exit(1);
  console.log('OK brightness classification:', out.totalFlaggedCells);
} else {
  fs.writeFileSync(outPath, text);
  console.log('Wrote brightness classification:', out.totalFlaggedCells);
}

// Read-only integrity checks for the source-reproducibility-v2 research addendum. Writes nothing.
// Run from the repository root: node docs/knowledge/research/source-reproducibility-v2/validate-source-reproducibility-v2.mjs
// These checks cover structure, identity, counts, licensing and status invariants. They do not verify any source.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildMatrix, buildSupportingInventory, serialize } from './build-matrix.mjs';

export const DIR = 'docs/knowledge/research/source-reproducibility-v2';
const V1 = 'docs/knowledge/research/source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json';
export const VOCAB = new Set(['EXACT', 'SCRIPT_VARIANT', 'MATERIAL_TEXT_DIFFERENCE', 'MISSING_SOURCE', 'SOURCE_REVISION_MISMATCH', 'UNVERIFIED_EDITION', 'LOCATOR_ERROR', 'HUMAN_REVIEW_REQUIRED']);
export const REQUIRED = ['README.md', 'CONTRACT.md', 'SOURCE_REPRODUCIBILITY_MATRIX.json', 'SUPPORTING_SCRATCH_INVENTORY.json', 'T1_VERIFICATION_REPORT.md', 'WIKISOURCE_REVISION_REPORT.md',
  'CROSS_SOURCE_CONFLICT_REGISTER.md', 'HUMAN_VERIFICATION_QUEUE.md', 'FINAL_ASSESSMENT.md', 'VALIDATION.md', 'build-matrix.mjs',
  't1-acquisition/T1_ACQUISITION.json', 't1-acquisition/PAGE_MODEL.json', 't1-batch-1/T1_BATCH_1_VERIFICATION.json', 't1-batch-2/T1_BATCH_2_VERIFICATION.json',
  'wikisource-revisions/WS1_ROW_VERIFICATION.json', 'wikisource-revisions/REVISION_EVIDENCE.json', 'wikisource-revisions/TRANSCLUSION_850734.json',
  'supporting-scratch/SUPPORTING_SCRATCH_ROWS.json', 'conflict-reassessment/CONFLICT_REASSESSMENT.json', 'conflict-reassessment/HUMAN_ADJUDICATION_QUESTIONS.json'];

export function listFiles(dir) {
  const out = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else out.push(f); } })(dir);
  return out;
}

export function checkFiles(dir, files) {
  const p = [];
  for (const r of REQUIRED) if (!fs.existsSync(path.join(dir, r))) p.push(`missing required file: ${r}`);
  for (const f of files) {
    const buf = fs.readFileSync(f), s = buf.toString('utf8');
    if (buf.includes(13)) p.push(`CR line ending: ${f}`);
    if (f.endsWith('.json')) { try { JSON.parse(s); } catch { p.push(`invalid JSON: ${f}`); } }
    if (!f.endsWith('.mjs') && /"SOURCE_VERIFIED"\s*:\s*(true|"YES")|:\s*"SOURCE_VERIFIED"|"(expert|human)Verified"\s*:\s*true/.test(s)) p.push(`verification claimed in ${f}`);
    const rel = path.relative(dir, f).replace(/\\/g, '/');
    if (rel.includes('/') && /(^|\/)(validate[\w-]*\.mjs|[\w-]+\.test\.mjs)$/.test(rel)) p.push(`validator-named file inside a worker directory: ${rel}`);
  }
  return p;
}

// Proper names that legitimately occur in both T1 and this packet: bibliographic metadata (author pen name)
// and formation identities used as record keys. They are removed before scanning; nothing else is exempt.
export const ALLOWED_NAMES = ['Vân Đằng Thái Thứ Lang', 'Nhật Nguyệt Tịnh Minh', 'Nhật Nguyệt Đồng Lâm', 'Nhật Nguyệt Tật Ách', 'Thạch Trung Ẩn Ngọc'];

// T1 copyright guard: no committed file may share a 16-character run with the T1 text layer (when available).
export function checkT1Leak(files, t1Text, allowed = ALLOWED_NAMES) {
  if (!t1Text) return [];
  const norm = (x) => x.normalize('NFC').replace(/\s+/g, '');
  const t = norm(t1Text), grams = new Set();
  for (let i = 0; i + 16 <= t.length; i += 1) grams.add(t.slice(i, i + 16));
  const p = [];
  for (const f of files) {
    let raw = fs.readFileSync(f, 'utf8').normalize('NFC');
    for (const a of allowed) raw = raw.split(a.normalize('NFC')).join(' ');
    const s = norm(raw);
    for (let i = 0; i + 16 <= s.length; i += 1) {
      const w = s.slice(i, i + 16);
      if (/[\p{L}]{8,}/u.test(w) && !/^[=\-\dPAGE]+$/.test(w) && grams.has(w)) { p.push(`T1 text run in ${f}: ${w.slice(0, 8)}…`); break; }
    }
  }
  return p;
}

export function checkT1Rows(b, c, v1Rows) {
  const p = [];
  const t1 = v1Rows.filter((r) => r.witness === 'T1').map((r) => r.rowId);
  const got = [...b.map((r) => r.rowId), ...c.map((r) => r.rowId)];
  if (b.length !== 36 || c.length !== 36) p.push(`T1 batches: expected 36 + 36 rows, got ${b.length} + ${c.length}`);
  if (JSON.stringify(got) !== JSON.stringify(t1)) p.push('T1 batches: row ids or order differ from the V1 inventory T1 sequence');
  for (const r of [...b, ...c]) {
    if (!VOCAB.has(r.classification)) p.push(`T1 ${r.rowId}: classification ${r.classification} not in the contract vocabulary`);
    if (r.classification === 'EXACT' && r.quoteHashMatches !== true) p.push(`T1 ${r.rowId}: EXACT without a matching quote hash`);
    if (typeof r.humanReviewRequired !== 'boolean') p.push(`T1 ${r.rowId}: humanReviewRequired must be boolean`);
  }
  return p;
}

export function checkWs1Rows(d, v1Rows) {
  const p = [];
  const want = v1Rows.filter((r) => r.witness === 'WS1' && r.state === 'SCRATCH_ONLY_HASHED').map((r) => r.rowId).sort();
  const got = d.rows.map((r) => r.rowId).sort();
  if (JSON.stringify(got) !== JSON.stringify(want)) p.push('WS1: rows differ from the V1 scratch-only WS1 rows');
  for (const r of d.rows) if (!VOCAB.has(r.classification)) p.push(`WS1 ${r.rowId}: classification ${r.classification} not in the contract vocabulary`);
  return p;
}

export function checkSupporting(e) {
  const p = [];
  const ids = e.rows.map((r) => r.rowId);
  if (new Set(ids).size !== ids.length) p.push('supporting: duplicate row ids');
  for (const r of e.rows) {
    const st = r.repoReproducibility?.state || r.repoReproducibility;
    if (!VOCAB.has(st)) p.push(`supporting ${r.rowId}: state ${st} not in the contract vocabulary`);
    if (r.referenceAxis !== 'REPO_COPY') p.push(`supporting ${r.rowId}: referenceAxis must be REPO_COPY`);
    if (r.witness === 'T1' && r.quote) p.push(`supporting ${r.rowId}: carries T1 quote text`);
  }
  return p;
}

export function checkConflicts(f, q) {
  const p = [];
  if (!/^OPEN/.test(String(f.statuses?.R10))) p.push('conflicts: R10 must stay OPEN');
  if (f.statuses?.RUNTIME_CHANGE_AUTHORIZED !== 'NO' || f.statuses?.PUBLIC_RELEASE_ALLOWED !== 'NO') p.push('conflicts: runtime and release must stay NO');
  const qids = q.questions.map((x) => x.id);
  if (new Set(qids).size !== qids.length) p.push('conflicts: duplicate HWF ids');
  for (const it of f.items) for (const id of it.readyForHumanAdjudication?.questions || []) if (!qids.includes(id)) p.push(`conflicts: ${it.id} references unknown question ${id}`);
  return p;
}

export function checkIndexInvariant(metrics) {
  const want = { persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 };
  return Object.entries(want).filter(([k, v]) => metrics[k] !== v).map(([k, v]) => `index metric ${k} is ${metrics[k]}, expected ${v} (this addendum adds no canonical records)`);
}

export function validateV2(dir = DIR, { t1TextPath = process.env.B3_T1_TEXT } = {}) {
  const J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const files = listFiles(dir);
  const problems = checkFiles(dir, files);
  if (problems.some((x) => x.startsWith('missing') || x.startsWith('invalid JSON'))) return problems;
  const v1Rows = JSON.parse(fs.readFileSync(V1, 'utf8')).rows;
  problems.push(...checkT1Rows(J('t1-batch-1/T1_BATCH_1_VERIFICATION.json').records, J('t1-batch-2/T1_BATCH_2_VERIFICATION.json').rows, v1Rows));
  problems.push(...checkWs1Rows(J('wikisource-revisions/WS1_ROW_VERIFICATION.json'), v1Rows));
  problems.push(...checkSupporting(J('supporting-scratch/SUPPORTING_SCRATCH_ROWS.json')));
  problems.push(...checkConflicts(J('conflict-reassessment/CONFLICT_REASSESSMENT.json'), J('conflict-reassessment/HUMAN_ADJUDICATION_QUESTIONS.json')));
  if (fs.readFileSync(path.join(dir, 'SOURCE_REPRODUCIBILITY_MATRIX.json'), 'utf8') !== serialize(buildMatrix(dir))) problems.push('SOURCE_REPRODUCIBILITY_MATRIX.json differs from a fresh build (build-matrix.mjs)');
  if (fs.readFileSync(path.join(dir, 'SUPPORTING_SCRATCH_INVENTORY.json'), 'utf8') !== serialize(buildSupportingInventory(dir))) problems.push('SUPPORTING_SCRATCH_INVENTORY.json differs from a fresh build (build-matrix.mjs)');
  const idx = 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json';
  if (!fs.existsSync(idx)) problems.push(`canonical index not found: ${idx}`); else problems.push(...checkIndexInvariant(JSON.parse(fs.readFileSync(idx, 'utf8')).metrics));
  if (t1TextPath && fs.existsSync(t1TextPath)) problems.push(...checkT1Leak(files, fs.readFileSync(t1TextPath, 'utf8')));
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateV2();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  console.log(`source-reproducibility-v2 checks PASSED${process.env.B3_T1_TEXT ? ' (including the T1 copyright guard)' : ' (T1 copyright guard skipped: B3_T1_TEXT not set)'}`);
}

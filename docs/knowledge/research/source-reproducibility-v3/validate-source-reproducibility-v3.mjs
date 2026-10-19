// Read-only integrity checks for the source-reproducibility-v3 research addendum. Writes nothing.
// Run from the repository root: node docs/knowledge/research/source-reproducibility-v3/validate-source-reproducibility-v3.mjs
// Covers structure, licensing guards, worker self-checks and invariants. A pass is not source verification.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/source-reproducibility-v3';
export const WORKERS = ['repin-850734', 'reading-conflicts', 'quotation-rights', 't1-reacquisition', 'qing-excerpts', 'source-review-update'];
export const SELF_CHECKS = ['repin-850734/counts.mjs', 'quotation-rights/counts.mjs', 'qing-excerpts/counts.mjs', 'source-review-update/counts.mjs'];
export const REQUIRED = ['README.md', 'CONTRACT.md', 'FINAL_ASSESSMENT.md', 'HUMAN_VERIFICATION_QUEUE.md', 'VALIDATION.md',
  'repin-850734/REPIN_MAP.json', 'reading-conflicts/ZHU_XIONG_ZHU_JI.json', 'reading-conflicts/STATUS_CONSISTENCY_AUDIT.json',
  'quotation-rights/QUOTATION_INVENTORY.json', 'quotation-rights/OPTIONS.md', 't1-reacquisition/REACQUISITION.json',
  'qing-excerpts/EXCERPT_INDEX.json', 'qing-excerpts/LICENSE_AND_ATTRIBUTION.md', 'source-review-update/CANDIDATE_REASSESSMENT.json',
  'source-review-update/COPYRIGHTED_ROW_REGISTRY.json', ...WORKERS.map((w) => `${w}/README.md`)];
// Proper names shared with T1 by necessity (bibliographic metadata and formation/star identities); removed before scanning.
// Star names are removed so that runs of adjacent identity labels ("Tử Vi, Kình Dương, Hỏa Tinh") are not
// mistaken for quoted passages; they are research identifiers, not quotation.
export const STAR_NAMES = ['Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân',
  'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Văn Xương', 'Văn Khúc', 'Tả Phù', 'Tả Phụ', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Thiên Mã', 'Địa Không', 'Địa Kiếp', 'Thiên Không', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
export const ALLOWED_NAMES = ['Vân Đằng Thái Thứ Lang', 'Nhật Nguyệt Tịnh Minh', 'Nhật Nguyệt Đồng Lâm', 'Nhật Nguyệt Tật Ách', 'Thạch Trung Ẩn Ngọc', 'Phủ Tướng Triều Viên', ...STAR_NAMES];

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
    if (buf.length && buf[buf.length - 1] !== 10) p.push(`no trailing newline: ${f}`);
    if (f.endsWith('.json')) { try { JSON.parse(s); } catch { p.push(`invalid JSON: ${f}`); } }
    if (!f.endsWith('.mjs') && /"SOURCE_VERIFIED"\s*:\s*(true|"YES")|:\s*"SOURCE_VERIFIED"|"(expert|human)Verified"\s*:\s*true/.test(s)) p.push(`verification claimed in ${f}`);
    if (/\.pdf$/i.test(f)) p.push(`PDF committed: ${f}`);
    const rel = path.relative(dir, f).replace(/\\/g, '/');
    if (rel.includes('/') && /(^|\/)(validate[\w-]*\.mjs|[\w-]+\.test\.mjs)$/.test(rel)) p.push(`validator-named file inside a worker directory: ${rel}`);
  }
  return p;
}

// Copyright guard: no committed file may share a 16-character run with a copyrighted source text layer.
export function checkLeak(files, sourceText, label, allowed = ALLOWED_NAMES) {
  if (!sourceText) return [];
  const norm = (x) => x.normalize('NFC').replace(/\s+/g, '');
  const t = norm(sourceText), grams = new Set();
  for (let i = 0; i + 16 <= t.length; i += 1) grams.add(t.slice(i, i + 16));
  const p = [];
  for (const f of files) {
    let raw = fs.readFileSync(f, 'utf8').normalize('NFC');
    for (const a of allowed) raw = raw.split(a.normalize('NFC')).join(' ');
    const s = norm(raw);
    for (let i = 0; i + 16 <= s.length; i += 1) {
      const w = s.slice(i, i + 16);
      if (/[\p{L}]{8,}/u.test(w) && grams.has(w)) { p.push(`${label} text run in ${f}: ${w.slice(0, 8)}…`); break; }
    }
  }
  return p;
}

// Qing excerpts: only the two pinned revisions, each range headed; no T1/V1/H1 file may appear.
export function checkExcerptFiles(dir) {
  const p = [];
  const ex = path.join(dir, 'qing-excerpts/excerpts');
  if (!fs.existsSync(ex)) return ['qing-excerpts/excerpts missing'];
  for (const f of fs.readdirSync(ex)) {
    if (!/^ws[123]-(7913704|1963110|2268626)\.txt$/.test(f)) { p.push(`unexpected excerpt file: ${f}`); continue; }
    const lines = fs.readFileSync(path.join(ex, f), 'utf8').split('\n');
    if (!/^@@ rev=\d+ lines=\d+-\d+ sha1=[0-9a-f]{40}/.test(lines[0] || '')) p.push(`${f}: first line must be a range header`);
  }
  return p;
}

export function checkStatuses(dir) {
  const J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const p = [];
  const cr = J('source-review-update/CANDIDATE_REASSESSMENT.json');
  const cands = cr.candidates || cr.rows || [];
  if (cands.length !== 19) p.push(`Source Review: expected 19 candidates, got ${cands.length}`);
  for (const c of cands) if (c.eligible === true) p.push(`Source Review: ${c.id || c.candidateId} marked eligible`);
  const re = J('t1-reacquisition/REACQUISITION.json');
  if (!JSON.stringify(re).includes('941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458')) p.push('T1 re-acquisition: pinned PDF hash not recorded');
  return p;
}

export function runSelfChecks(dir, run = (f) => spawnSync(process.execPath, [f], { encoding: 'utf8' })) {
  return SELF_CHECKS.filter((c) => fs.existsSync(path.join(dir, c))).flatMap((c) => { const r = run(path.join(dir, c)); return r.status === 0 ? [] : [`${c} failed (exit ${r.status}): ${(r.stderr || r.stdout || '').slice(0, 200)}`]; });
}

export function checkIndexInvariant(metrics) {
  const want = { persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 };
  return Object.entries(want).filter(([k, v]) => metrics[k] !== v).map(([k, v]) => `index metric ${k} is ${metrics[k]}, expected ${v} (this addendum adds no canonical records)`);
}

export function validateV3(dir = DIR, { t1TextPath = process.env.B3_T1_TEXT, v1TextPath = process.env.B3_V1_TEXT } = {}) {
  const files = listFiles(dir);
  const problems = checkFiles(dir, files);
  if (problems.some((x) => x.startsWith('missing') || x.startsWith('invalid JSON'))) return problems;
  problems.push(...checkExcerptFiles(dir), ...checkStatuses(dir), ...runSelfChecks(dir));
  const idx = 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json';
  if (!fs.existsSync(idx)) problems.push(`canonical index not found: ${idx}`); else problems.push(...checkIndexInvariant(JSON.parse(fs.readFileSync(idx, 'utf8')).metrics));
  if (t1TextPath && fs.existsSync(t1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(t1TextPath, 'utf8'), 'T1'));
  if (v1TextPath && fs.existsSync(v1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(v1TextPath, 'utf8'), 'V1'));
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateV3();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  const guards = [process.env.B3_T1_TEXT && 'T1', process.env.B3_V1_TEXT && 'V1'].filter(Boolean);
  console.log(`source-reproducibility-v3 checks PASSED${guards.length ? ` (copyright guards: ${guards.join(', ')})` : ' (copyright guards skipped: B3_T1_TEXT / B3_V1_TEXT not set)'}`);
}

// Read-only integrity checks for the citation-readiness-v1 research packet. Writes nothing.
// Run from the repository root: node docs/knowledge/research/citation-readiness-v1/validate-citation-readiness.mjs
// Structure, coverage, status and licensing guards only. A pass is not human review, source verification or release.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { OUTPUTS, serialize } from './build-matrices.mjs';

export const DIR = 'docs/knowledge/research/citation-readiness-v1';
export const WORKERS = ['repin-adjudication', 'textual-conflicts', 'semantic-adjudication', 'quotation-classification', 'rights-readiness', 'source-review-readiness'];
export const SELF_CHECKS = ['repin-adjudication/counts.mjs', 'quotation-classification/counts.mjs', 'source-review-readiness/counts.mjs'];
export const REQUIRED = ['README.md', 'CONTRACT.md', 'CITATION_READINESS_MATRIX.json', 'SOURCE_REVIEW_READINESS_MATRIX.json', 'HUMAN_DECISION_PACKET.md',
  'RIGHTS_DECISION_REGISTER.md', 'CROSS_TRACK_RECONCILIATION.md', 'FINAL_ASSESSMENT.md', 'VALIDATION.md', 'build-matrices.mjs', ...WORKERS.map((w) => `${w}/README.md`)];
const V3_INVENTORY = 'docs/knowledge/research/source-reproducibility-v3/quotation-rights/QUOTATION_INVENTORY.json';
const V3_REPIN = 'docs/knowledge/research/source-reproducibility-v3/repin-850734/REPIN_MAP.json';
// Names shared with copyrighted sources by necessity (bibliography, star and formation identities); removed before scanning.
export const ALLOWED_NAMES = ['Vân Đằng Thái Thứ Lang', 'Nguyễn Phát Lộc', 'Nhật Nguyệt Tịnh Minh', 'Nhật Nguyệt Đồng Lâm', 'Nhật Nguyệt Tật Ách', 'Thạch Trung Ẩn Ngọc', 'Phủ Tướng Triều Viên', 'Mã Lạc Không Vong',
  'Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân', 'Kình Dương', 'Đà La', 'Hỏa Tinh',
  'Linh Tinh', 'Văn Xương', 'Văn Khúc', 'Tả Phù', 'Tả Phụ', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Thiên Mã', 'Địa Không', 'Địa Kiếp', 'Thiên Không', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];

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
    if (!f.endsWith('.mjs') && /"SOURCE_VERIFIED"\s*:\s*(true|"YES")|:\s*"SOURCE_VERIFIED"|"(expert|human)(Verified|Approved)"\s*:\s*true/.test(s)) p.push(`verification claimed in ${f}`);
    if (!f.endsWith('.mjs') && /"RELEASE_AUTHORIZED"\s*:\s*(true|"YES")|"releaseAuthorized"\s*:\s*(true|"YES")/.test(s)) p.push(`release authorized in ${f}`);
    if (/\.(pdf|png|jpe?g|tiff?)$/i.test(f)) p.push(`binary source image or PDF committed: ${f}`);
    const rel = path.relative(dir, f).replace(/\\/g, '/');
    if (rel.includes('/') && /(^|\/)(validate[\w-]*\.mjs|[\w-]+\.test\.mjs)$/.test(rel)) p.push(`validator-named file inside a worker directory: ${rel}`);
  }
  return p;
}

// Coverage: every v3 quotation occurrence and every v3 re-pin entry has exactly one disposition.
export function checkCoverage(dir, inventory, repinMap) {
  const J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const p = [];
  const rows = J('quotation-classification/REMEDIATION_MATRIX.json').rows;
  const want = inventory.occurrences.map((o) => o.id).sort(), got = rows.map((r) => r.id).sort();
  if (new Set(got).size !== got.length) p.push('quotation classification: duplicate ids');
  if (JSON.stringify(got) !== JSON.stringify(want)) p.push(`quotation classification: ids differ from the v3 inventory (${got.length} vs ${want.length})`);
  for (const r of rows) if (!r.strategy || !r.rule) p.push(`quotation ${r.id}: missing strategy or rule`);
  const rep = J('repin-adjudication/REPIN_ADJUDICATION.json').entries;
  if (rep.length !== repinMap.entries.length) p.push(`re-pin adjudication: ${rep.length} entries vs ${repinMap.entries.length} in the v3 map`);
  if (rep.filter((e) => e.flaggedInRepinMap).length !== repinMap.entries.filter((e) => e.humanReviewRequired).length) p.push('re-pin adjudication: flagged count differs from the v3 map');
  return p;
}

export function checkStatuses(dir) {
  const J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const p = [];
  const sr = J('source-review-readiness/READINESS.json').candidates;
  if (sr.length !== 19) p.push(`Source Review: expected 19 candidates, got ${sr.length}`);
  for (const c of sr) { if (c.eligible === true) p.push(`Source Review: ${c.id} marked eligible`); for (const g of ['c7', 'c9']) if (c.gates?.[g]?.recorded === 'MET') p.push(`Source Review: ${c.id} ${g} recorded MET without a recorded human process`); }
  const qs = J('semantic-adjudication/ADJUDICATION_QUESTIONS.json').questions;
  for (const q of qs) for (const row of q.decisionTable?.rows || q.decisionTable || []) if (row && (row.selected === true || row.chosen === true)) p.push(`semantic adjudication: ${q.questionId} selects an outcome`);
  return p;
}

export function checkMatrices(dir) {
  return OUTPUTS.filter(([f, b]) => fs.readFileSync(path.join(dir, f), 'utf8') !== serialize(b(dir))).map(([f]) => `${f} differs from a fresh build (build-matrices.mjs)`);
}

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
    for (let i = 0; i + 16 <= s.length; i += 1) { const w = s.slice(i, i + 16); if (/[\p{L}]{8,}/u.test(w) && grams.has(w)) { p.push(`${label} text run in ${f}: ${w.slice(0, 8)}…`); break; } }
  }
  return p;
}

export function runSelfChecks(dir, run = (f) => spawnSync(process.execPath, [f], { encoding: 'utf8' })) {
  return SELF_CHECKS.filter((c) => fs.existsSync(path.join(dir, c))).flatMap((c) => { const r = run(path.join(dir, c)); return r.status === 0 ? [] : [`${c} failed (exit ${r.status})`]; });
}

export function checkIndexInvariant(metrics) {
  const want = { persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 };
  return Object.entries(want).filter(([k, v]) => metrics[k] !== v).map(([k, v]) => `index metric ${k} is ${metrics[k]}, expected ${v} (this packet adds no canonical records)`);
}

export function validateCitationReadiness(dir = DIR, { t1TextPath = process.env.B3_T1_TEXT, v1TextPath = process.env.B3_V1_TEXT } = {}) {
  const files = listFiles(dir);
  const problems = checkFiles(dir, files);
  if (problems.some((x) => x.startsWith('missing') || x.startsWith('invalid JSON'))) return problems;
  problems.push(...checkCoverage(dir, JSON.parse(fs.readFileSync(V3_INVENTORY, 'utf8')), JSON.parse(fs.readFileSync(V3_REPIN, 'utf8'))));
  problems.push(...checkStatuses(dir), ...checkMatrices(dir), ...runSelfChecks(dir));
  const idx = 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json';
  if (!fs.existsSync(idx)) problems.push(`canonical index not found: ${idx}`); else problems.push(...checkIndexInvariant(JSON.parse(fs.readFileSync(idx, 'utf8')).metrics));
  if (t1TextPath && fs.existsSync(t1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(t1TextPath, 'utf8'), 'T1'));
  if (v1TextPath && fs.existsSync(v1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(v1TextPath, 'utf8'), 'V1'));
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateCitationReadiness();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  const g = [process.env.B3_T1_TEXT && 'T1', process.env.B3_V1_TEXT && 'V1'].filter(Boolean);
  console.log(`citation-readiness-v1 checks PASSED${g.length ? ` (copyright guards: ${g.join(', ')})` : ' (copyright guards skipped: B3_T1_TEXT / B3_V1_TEXT not set)'}`);
}

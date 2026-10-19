// Read-only integrity checks for the human-review-preparation-v1 research packet. Writes nothing.
// Run from the repository root: node docs/knowledge/research/human-review-preparation-v1/validate-human-review-preparation.mjs
// Structure, status, cross-reference and licensing guards only. A pass is not human review, a panel decision or release.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { OUTPUTS, serialize, STATES } from './build-priority-matrix.mjs';

export const DIR = 'docs/knowledge/research/human-review-preparation-v1';
export const WORKERS = ['rights-policy', 'r10-adjudication', 'brightness-adjudication', 'repin-human-review', 'textual-variant-adjudication', 'tuhoa-profile', 'tuhoa-nham-review', 'nc01-review', 'human-review-protocol'];
export const REQUIRED = ['README.md', 'CONTRACT.md', 'HUMAN_REVIEW_PRIORITY_MATRIX.json', 'OWNER_DECISION_PACKET.md', 'DOMAIN_ADJUDICATION_PACKET.md', 'SOURCE_REVIEW_BATCH_1.md',
  'HUMAN_REVIEW_PROCESS.md', 'DEPENDENCY_GRAPH.md', 'CROSS_AGENT_RECONCILIATION.md', 'FINAL_ASSESSMENT.md', 'VALIDATION.md', 'build-priority-matrix.mjs', ...WORKERS.map((w) => `${w}/README.md`)];
const READINESS = 'docs/knowledge/research/citation-readiness-v1/source-review-readiness/READINESS.json';
export const DOSSIERS = [['tuhoa-nham-review/DOSSIER.json', 'tuhoa_nham'], ['nc01-review/DOSSIER.json', 'NC-01']];
// Names shared with copyrighted sources by necessity (bibliography, star and formation identities); removed before scanning.
export const ALLOWED_NAMES = ['Vân Đằng Thái Thứ Lang', 'Nguyễn Phát Lộc', 'Nhật Nguyệt Tịnh Minh', 'Nhật Nguyệt Đồng Lâm', 'Nhật Nguyệt Tật Ách', 'Thạch Trung Ẩn Ngọc', 'Phủ Tướng Triều Viên', 'Mã Lạc Không Vong',
  'Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân', 'Kình Dương', 'Đà La', 'Hỏa Tinh',
  'Linh Tinh', 'Văn Xương', 'Văn Khúc', 'Tả Phù', 'Tả Phụ', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Thiên Mã', 'Địa Không', 'Địa Kiếp', 'Thiên Không', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
// Claims this packet must never make (negations and vocabulary lists use other shapes and are not matched).
export const FORBIDDEN = [
  /"(selected|chosen|approved|verified|eligible|outcomeSelected|humanVerified|expertApproved|sourceVerified)"\s*:\s*true/,
  /"(SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED|releaseAuthorized)"\s*:\s*(true|"YES")/,
  /"(newStatus|newGateStatus|gateStatusAfter)"\s*:\s*"MET"/,
  /"selectedOutcome"\s*:\s*(?!null\b)[^\s,}\]]/,
];
// Lead Markdown: positive status claims, Han runs beyond the 4-character rule, and decision ids that must resolve.
const CLAIM = /\b(?:is|are|was|were|now|marked|becomes|recorded)\s+(?:as\s+)?(?:MET|SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED|eligible)\b|\bstatus\s*:\s*(?:MET|SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED)\b/i;
const NEGATION = /\b(?:no|not|never|nothing|none|unmet|without|stays|cannot|neither|nor)\b|NOT_MET|0 of/i;
export const HAN_ALLOWED = ['紫微斗數全書'];
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/g;
const DECISION_ID = /\b(?:RP-\d{2}|TP-(?:OP-|ENG-)?\d{2}|Q-BR-01\.[ABC]|TXV-\d{2}|R850734-\d{3}|NC01-[A-Z0-9-]*[A-Z0-9]|HW3-C-\d{2}|HW-\d{2}(?:\.[abc])?|R-\d|OD-\d)\b/g;

export function listFiles(dir) {
  const out = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else out.push(f); } })(dir);
  return out.sort();
}

export function checkFiles(dir, files) {
  const p = [];
  for (const r of REQUIRED) if (!fs.existsSync(path.join(dir, r))) p.push(`missing required file: ${r}`);
  for (const f of files) {
    const buf = fs.readFileSync(f), s = buf.toString('utf8');
    const rel = path.relative(dir, f).replace(/\\/g, '/');
    if (buf.includes(13)) p.push(`CR line ending: ${rel}`);
    if (buf.length && buf[buf.length - 1] !== 10) p.push(`no trailing newline: ${rel}`);
    if (f.endsWith('.json')) { try { JSON.parse(s); } catch { p.push(`invalid JSON: ${rel}`); } }
    if (!f.endsWith('.mjs')) for (const re of FORBIDDEN) if (re.test(s)) p.push(`forbidden claim ${re.exec(s)[0]} in ${rel}`);
    if (/\.(pdf|png|jpe?g|tiff?|gif|webp)$/i.test(f)) p.push(`binary source image or PDF committed: ${rel}`);
    if (rel.includes('/') && /(^|\/)(validate[\w-]*\.mjs|[\w-]+\.test\.mjs)$/.test(rel)) p.push(`validator-named file inside a worker directory: ${rel}`);
  }
  return p;
}

// Every state string used anywhere in worker JSON belongs to the contract vocabulary.
export function checkStateVocabulary(dir, files) {
  const p = [];
  for (const f of files.filter((x) => x.endsWith('.json'))) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/"([A-Z][A-Z_]*_PENDING)"/g)) if (!STATES.includes(m[1])) p.push(`unknown workflow state ${m[1]} in ${path.relative(dir, f).replace(/\\/g, '/')}`);
  }
  return [...new Set(p)];
}

// Dossier gate statuses are copies of the recorded Source Review readiness; nothing is promoted.
export function checkGates(dir, readiness) {
  const p = [];
  for (const [file, id] of DOSSIERS) {
    const d = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const rec = readiness.candidates.find((c) => c.id === id);
    if (!rec) { p.push(`${id}: not in READINESS.json`); continue; }
    if (d.identity?.candidateId !== id) p.push(`${file}: candidateId is ${d.identity?.candidateId}, expected ${id}`);
    for (let i = 1; i <= 10; i += 1) {
      const g = `c${i}`;
      if (d.gates?.[g]?.recorded !== rec.gates[g].recorded) p.push(`${file}: gate ${g} recorded ${d.gates?.[g]?.recorded}, READINESS.json has ${rec.gates[g].recorded}`);
      if (d.gates?.[g]?.recorded === 'MET') p.push(`${file}: gate ${g} is MET`);
    }
  }
  if (readiness.candidates.some((c) => c.eligible === true)) p.push('READINESS.json: a candidate is eligible');
  return p;
}

// Top-level (Lead) Markdown only; worker Markdown is covered by the worker self-checks and the reviews.
export function checkLeadMarkdown(dir, files, matrix) {
  const p = [];
  const known = new Set(matrix.rows.flatMap((r) => [r.id, ...r.aliases]));
  for (const f of files.filter((x) => x.endsWith('.md') && path.dirname(path.resolve(x)) === path.resolve(dir))) {
    const rel = path.basename(f);
    for (const [i, line] of fs.readFileSync(f, 'utf8').split('\n').entries()) {
      if (CLAIM.test(line) && !NEGATION.test(line)) p.push(`positive status claim in ${rel}:${i + 1}`);
      let han = line;
      for (const a of HAN_ALLOWED) han = han.split(a).join(' ');
      for (const m of han.matchAll(HAN_RUN)) p.push(`Han run of ${m[0].length} characters in ${rel}:${i + 1} (at most 4 outside committed excerpts)`);
      for (const m of line.matchAll(DECISION_ID)) if (!known.has(m[0]) && !known.has(m[0].replace(/\.[abc]$/, ''))) p.push(`unresolved decision id ${m[0]} in ${rel}:${i + 1}`);
    }
  }
  return p;
}

export function checkMatrix(dir) {
  const p = [];
  for (const [f, build] of OUTPUTS) {
    let fresh; try { fresh = build(dir); } catch (e) { p.push(`${f}: build failed: ${e.message}`); continue; }
    if (fs.readFileSync(path.join(dir, f), 'utf8') !== serialize(fresh)) p.push(`${f} differs from a fresh build (build-priority-matrix.mjs)`);
    if (fresh.counts.eligibleCandidates !== 0) p.push(`${f}: eligibleCandidates is not 0`);
  }
  return p;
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
  return WORKERS.map((w) => `${w}/counts.mjs`).filter((c) => fs.existsSync(path.join(dir, c)))
    .flatMap((c) => { const r = run(path.join(dir, c)); return r.status === 0 ? [] : [`${c} failed (exit ${r.status})`]; });
}

export function checkIndexInvariant(metrics) {
  const want = { persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 };
  return Object.entries(want).filter(([k, v]) => metrics[k] !== v).map(([k, v]) => `index metric ${k} is ${metrics[k]}, expected ${v} (this packet adds no canonical records)`);
}

export function validateHumanReviewPreparation(dir = DIR, { t1TextPath = process.env.B3_T1_TEXT, v1TextPath = process.env.B3_V1_TEXT } = {}) {
  const files = listFiles(dir);
  const problems = checkFiles(dir, files);
  if (problems.some((x) => x.startsWith('missing') || x.startsWith('invalid JSON'))) return problems;
  problems.push(...checkStateVocabulary(dir, files), ...checkGates(dir, JSON.parse(fs.readFileSync(READINESS, 'utf8'))), ...checkMatrix(dir), ...runSelfChecks(dir));
  problems.push(...checkLeadMarkdown(dir, files, JSON.parse(fs.readFileSync(path.join(dir, 'HUMAN_REVIEW_PRIORITY_MATRIX.json'), 'utf8'))));
  const idx = 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json';
  if (!fs.existsSync(idx)) problems.push(`canonical index not found: ${idx}`); else problems.push(...checkIndexInvariant(JSON.parse(fs.readFileSync(idx, 'utf8')).metrics));
  if (t1TextPath && fs.existsSync(t1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(t1TextPath, 'utf8'), 'T1'));
  if (v1TextPath && fs.existsSync(v1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(v1TextPath, 'utf8'), 'V1'));
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateHumanReviewPreparation();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  const g = [process.env.B3_T1_TEXT && 'T1', process.env.B3_V1_TEXT && 'V1'].filter(Boolean);
  console.log(`human-review-preparation-v1 checks PASSED${g.length ? ` (copyright guards: ${g.join(', ')})` : ' (copyright guards skipped: B3_T1_TEXT / B3_V1_TEXT not set)'}`);
}

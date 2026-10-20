// Read-only integrity checks for the vietnamese-editorial-adjudication-v1 research packet. Writes nothing.
// Run from the repository root: node docs/knowledge/research/vietnamese-editorial-adjudication-v1/validate-vn-editorial-adjudication.mjs
// Structure, provenance, status and licensing guards only. A pass is not human review, expert verification, a MET gate or release.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { OUTPUTS, serialize, WORKERS, STATES, loadWorkerRecords } from './build-integration.mjs';

export const DIR = 'docs/knowledge/research/vietnamese-editorial-adjudication-v1';
export const REQUIRED = ['README.md', 'CONTRACT.md', 'BACKLOG_ASSIGNMENT.json', 'DECISION_MATRIX.json', 'UNRESOLVED_AND_WITHHELD.json', 'RUNTIME_IMPACT_MATRIX.json',
  'SOURCE_VARIANT_RESOLUTIONS.json', 'VN_PROFILE_RECOMMENDATIONS.md', 'PRODUCT_DECISION_REPORT.md', 'INTERNAL_IMPLEMENTATION_PLAN.md', 'IMPLEMENTATION_REPORT.md',
  'CHATGPT_REVIEW_HANDOFF.md', 'MODEL_ORCHESTRATION_REPORT.md', 'FINAL_ASSESSMENT.md', 'VALIDATION.md', 'build-integration.mjs',
  'escalations/ESCALATION_RULINGS.json', 'reviews/V1_CLASSICAL_TEXTUAL.md', 'reviews/V2_VIETNAMESE_DOMAIN.md', 'reviews/V3_ENGINEERING.md', 'reviews/V4_EVIDENCE_INTEGRITY.md',
  ...WORKERS.map((w) => `${w}/README.md`), ...WORKERS.map((w) => `${w}/DECISIONS.json`)];
export const AI_CASE_FILES = ['a10-tuhoa-nham/AI_DESIGNED_CASES.json', 'a11-nc01/AI_DESIGNED_CASES.json'];
// Names shared with copyrighted sources by necessity (bibliography, star and formation identities); removed before scanning.
export const ALLOWED_NAMES = ['Vân Đằng Thái Thứ Lang', 'Nguyễn Phát Lộc', 'Nhật Nguyệt Tịnh Minh', 'Nhật Nguyệt Đồng Lâm', 'Nhật Nguyệt Tật Ách', 'Thạch Trung Ẩn Ngọc', 'Phủ Tướng Triều Viên', 'Mã Lạc Không Vong',
  'Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân', 'Kình Dương', 'Đà La', 'Hỏa Tinh',
  'Linh Tinh', 'Văn Xương', 'Văn Khúc', 'Tả Phù', 'Tả Phụ', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Thiên Mã', 'Địa Không', 'Địa Kiếp', 'Thiên Không', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ',
  'Thiên Giải', 'Địa Giải', 'Nhật Lệ Trung Thiên', 'Kình Dương Nhập Miếu', 'Tam Phương Tứ Chính', 'tam phương tứ chính', 'Tử Vi Đẩu Số Tân Biên', 'Tử Vi Đẩu Số Toàn Thư', 'Tân Biên', 'Toàn Thư',
  // palace and branch names
  'Mệnh', 'Phụ Mẫu', 'Phúc Đức', 'Điền Trạch', 'Quan Lộc', 'Nô Bộc', 'Thiên Di', 'Tật Ách', 'Tài Bạch', 'Tử Tức', 'Phu Thê', 'Huynh Đệ', 'Thân',
  'Tý', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Tị', 'Ngọ', 'Mùi', 'Dậu', 'Tuất', 'Hợi'];
// Claims this packet must never make. Negations and vocabulary lists use other shapes and are not matched.
export const FORBIDDEN = [
  /"(approved|verified|eligible|humanVerified|expertApproved|sourceVerified|humanDesigned|c9Compliant|appliedToCalculation)"\s*:\s*true/,
  /"(SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED|releaseAuthorized|publicRelease)"\s*:\s*(true|"YES"|"ALLOWED")/,
  /"(recorded|newStatus|gateStatus|gateStatusAfter)"\s*:\s*"MET"/,
  /"humanGateUnchanged"\s*:\s*false/,
];
const CLAIM = /\b(?:is|are|was|were|now|marked|becomes|recorded)\s+(?:as\s+)?(?:MET|SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED|human-designed|expert-verified)\b|\bstatus\s*:\s*(?:MET|SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED)\b/i;
const NEGATION = /\b(?:no|not|never|nothing|none|unmet|without|stays|cannot|neither|nor|không|chưa)\b|NOT_MET|0 of/i;
// A negation only clears the clause it sits in, so "c7 is MET; c9 stays NOT_MET" still fails.
const clauses = (line) => line.split(/[;.!?]|\bbut\b|\bwhile\b/i);
export const HAN_ALLOWED = ['紫微斗數全書'];
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/g;
const BACKLOG_ID = /\b(?:RP-\d{2}|TP-(?:OP-|ENG-)?\d{2}|Q-BR-01\.[ABC]|TXV-\d{2}|R850734-\d{3}|NC01-[A-Z0-9-]*[A-Z0-9]|HW3-C-\d{2}|HW-\d{2}(?:\.[abc])?|OD-1)\b/g;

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
    if (rel.includes('/') && /(^|\/)(validate[\w-]*\.mjs|[\w-]+\.test\.mjs)$/.test(rel)) p.push(`validator-named file inside a subdirectory: ${rel}`);
  }
  return p;
}

// Every worker record carries contract states and the contract's implementation-permission vocabulary.
export function checkRecords(records) {
  const p = [];
  for (const r of records) {
    const states = [].concat(r.states ?? []);
    if (!states.length) p.push(`${r.worker}/${r.id}: no states`);
    for (const s of states) if (!STATES.includes(s)) p.push(`${r.worker}/${r.id}: unknown state ${s}`);
    if (!['NONE', 'INTERNAL_OPT_IN_ONLY', 'SEPARATE_PR_REQUIRED'].includes(r.implementationPermittedNow)) p.push(`${r.worker}/${r.id}: implementationPermittedNow ${r.implementationPermittedNow}`);
    if (!r.strongestCounterargument) p.push(`${r.worker}/${r.id}: no strongest counterargument`);
    if (typeof r.confidence === 'number') p.push(`${r.worker}/${r.id}: numeric confidence`);
  }
  return p;
}

// AI-designed cases are labelled as such and never as c9 human-designed cases.
export function checkAiCases(dir) {
  const p = [];
  for (const f of AI_CASE_FILES) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const cases = Array.isArray(j) ? j : j.cases ?? [];
    if (!cases.length) p.push(`${f}: no cases`);
    for (const c of cases) if (c.label !== 'AI_DESIGNED_NOT_C9') p.push(`${f}: case ${c.caseId ?? c.id} not labelled AI_DESIGNED_NOT_C9`);
  }
  return p;
}

export function checkIntegration(dir) {
  const p = [];
  for (const [f, build] of OUTPUTS) {
    let fresh; try { fresh = build(dir); } catch (e) { p.push(`${f}: build failed: ${e.message}`); continue; }
    if (fs.readFileSync(path.join(dir, f), 'utf8') !== serialize(fresh)) p.push(`${f} differs from a fresh build (build-integration.mjs)`);
  }
  return p;
}

export function checkLeadMarkdown(dir, files, backlog) {
  const p = [];
  const known = new Set(backlog.rows.flatMap((r) => [r.id, ...(r.aliases || [])]));
  for (const f of files.filter((x) => x.endsWith('.md') && ['', 'reviews'].includes(path.relative(dir, path.dirname(x)).replace(/\\/g, '/')))) {
    const rel = path.relative(dir, f).replace(/\\/g, '/');
    for (const [i, line] of fs.readFileSync(f, 'utf8').split('\n').entries()) {
      if (clauses(line).some((c) => CLAIM.test(c) && !NEGATION.test(c))) p.push(`positive status claim in ${rel}:${i + 1}`);
      let han = line;
      for (const a of HAN_ALLOWED) han = han.split(a).join(' ');
      for (const m of han.matchAll(HAN_RUN)) p.push(`Han run of ${m[0].length} characters in ${rel}:${i + 1} (at most 4 outside committed excerpts)`);
      for (const m of line.matchAll(BACKLOG_ID)) if (!known.has(m[0]) && !known.has(m[0].replace(/\.[abc]$/, ''))) p.push(`unresolved decision id ${m[0]} in ${rel}:${i + 1}`);
    }
  }
  // The Lead's generated JSON indexes must not carry source text either.
  for (const f of files.filter((x) => x.endsWith('.json') && path.dirname(path.resolve(x)) === path.resolve(dir))) {
    let s = fs.readFileSync(f, 'utf8');
    for (const a of HAN_ALLOWED) s = s.split(a).join(' ');
    for (const m of s.matchAll(HAN_RUN)) p.push(`Han run of ${m[0].length} characters in ${path.basename(f)} (at most 4 outside committed excerpts)`);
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

export function validateVnEditorialAdjudication(dir = DIR, { t1TextPath = process.env.B3_T1_TEXT, v1TextPath = process.env.B3_V1_TEXT } = {}) {
  const files = listFiles(dir);
  const problems = checkFiles(dir, files);
  if (problems.some((x) => x.startsWith('missing') || x.startsWith('invalid JSON'))) return problems;
  problems.push(...checkRecords(loadWorkerRecords(dir)), ...checkAiCases(dir), ...checkIntegration(dir), ...runSelfChecks(dir));
  problems.push(...checkLeadMarkdown(dir, files, JSON.parse(fs.readFileSync(path.join(dir, 'BACKLOG_ASSIGNMENT.json'), 'utf8'))));
  const idx = 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json';
  if (!fs.existsSync(idx)) problems.push(`canonical index not found: ${idx}`); else problems.push(...checkIndexInvariant(JSON.parse(fs.readFileSync(idx, 'utf8')).metrics));
  if (t1TextPath && fs.existsSync(t1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(t1TextPath, 'utf8'), 'T1'));
  if (v1TextPath && fs.existsSync(v1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(v1TextPath, 'utf8'), 'V1'));
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateVnEditorialAdjudication();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  const g = [process.env.B3_T1_TEXT && 'T1', process.env.B3_V1_TEXT && 'V1'].filter(Boolean);
  console.log(`vietnamese-editorial-adjudication-v1 checks PASSED${g.length ? ` (copyright guards: ${g.join(', ')})` : ' (copyright guards skipped: B3_T1_TEXT / B3_V1_TEXT not set)'}`);
}

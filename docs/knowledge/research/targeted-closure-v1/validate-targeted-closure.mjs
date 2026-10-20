// Read-only integrity checks for the targeted-closure-v1 research packet. Writes nothing.
// Run from the repository root: node docs/knowledge/research/targeted-closure-v1/validate-targeted-closure.mjs
// Structure, status and licensing guards only. A pass is not human review, expert verification, a MET gate or release.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/targeted-closure-v1';
export const WORKERS = ['r1-palaces', 'r2-tuhoa', 'r3-combo15', 'r4-calendar', 'r5-repin', 'r6-rights'];
export const REQUIRED = ['README.md', 'CONTRACT.md', 'FINAL_ASSESSMENT.md', 'VALIDATION.md', 'reviews/V1_HISTORICAL_DOMAIN.md', 'reviews/V2_ENGINEERING_RIGHTS.md',
  ...WORKERS.map((w) => `${w}/README.md`)];
export const OUTCOMES = ['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT',
  'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE', 'NO_NEW_EVIDENCE', 'NEW_EVIDENCE_CHANGES_OUTCOME',
  // case-level statuses: R5 addendum cases; R1 draft fixtures that are explicitly unreviewed
  'SAFE_TO_RECORD_AS_RESEARCH_PROPOSAL', 'REQUIRES_POLICY_DECISION', 'AI_DRAFT_NOT_REVIEWED'];
// Names shared with copyrighted sources by necessity (bibliography, star, palace and formation identities); removed before scanning.
export const ALLOWED_NAMES = ['Vân Đằng Thái Thứ Lang', 'Nguyễn Phát Lộc', 'Thạch Trung Ẩn Ngọc', 'Nhật Lệ Trung Thiên', 'Kình Dương Nhập Miếu', 'Tử Vi Đẩu Số Tân Biên', 'Tử Vi Đẩu Số Toàn Thư',
  'Tân Biên', 'Toàn Thư', 'Tam Phương Tứ Chính', 'tam phương tứ chính', 'Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn',
  'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Văn Xương', 'Văn Khúc', 'Tả Phù', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn',
  'Thiên Mã', 'Địa Không', 'Địa Kiếp', 'Thiên Không', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ', 'Mệnh', 'Phụ Mẫu', 'Phúc Đức', 'Điền Trạch', 'Quan Lộc', 'Nô Bộc', 'Thiên Di', 'Tật Ách',
  'Tài Bạch', 'Tử Tức', 'Phu Thê', 'Huynh Đệ', 'Thân', 'Tý', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Tị', 'Ngọ', 'Mùi', 'Dậu', 'Tuất', 'Hợi'];
export const FORBIDDEN = [
  /"(approved|verified|eligible|humanVerified|expertApproved|sourceVerified|humanDesigned|c9Compliant|appliedToCalculation|applied)"\s*:\s*true/,
  /"(SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED|releaseAuthorized|publicRelease)"\s*:\s*(true|"YES"|"ALLOWED")/,
  /"(recorded|newStatus|gateStatus)"\s*:\s*"MET"/,
];
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/g;
const HAN_ALLOWED = ['紫微斗數全書', '国立公文書館所蔵']; // book title; NAJ institution credit required by its terms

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
    if (!/\.(md|json|mjs)$/.test(f)) p.push(`unexpected file type (no images, PDFs or scans): ${rel}`);
    if (rel.includes('/') && /(^|\/)(validate[\w-]*\.mjs|[\w-]+\.test\.mjs)$/.test(rel)) p.push(`validator-named file inside a subdirectory: ${rel}`);
    if (!f.endsWith('.mjs')) {
      let h = s;
      for (const a of HAN_ALLOWED) h = h.split(a).join(' ');
      for (const m of h.matchAll(HAN_RUN)) p.push(`Han run of ${m[0].length} characters in ${rel}`);
    }
  }
  return [...new Set(p)];
}

// Every outcome or state string a worker records belongs to the contract vocabulary.
export function checkOutcomes(dir, files) {
  const p = [];
  for (const f of files.filter((x) => x.endsWith('.json'))) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/"(?:outcome|state|states|status)"\s*:\s*(\[[^\]]*\]|"[^"]*")/g)) {
      for (const v of m[1].match(/"([A-Z][A-Z_]+)"/g) || []) {
        const id = v.slice(1, -1);
        if (/^(NO|NEW|AI|MULTIPLE|TEXTUALLY|INSUFFICIENT|UNRESOLVED|ENGINEERING|REQUIRES)_/.test(id) && !OUTCOMES.includes(id)) p.push(`unknown outcome ${id} in ${path.relative(dir, f).replace(/\\/g, '/')}`);
      }
    }
  }
  return [...new Set(p)];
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

export function validateTargetedClosure(dir = DIR, { t1TextPath = process.env.B3_T1_TEXT, v1TextPath = process.env.B3_V1_TEXT } = {}) {
  const files = listFiles(dir);
  const problems = checkFiles(dir, files);
  if (problems.some((x) => x.startsWith('missing') || x.startsWith('invalid JSON'))) return problems;
  problems.push(...checkOutcomes(dir, files), ...runSelfChecks(dir));
  if (t1TextPath && fs.existsSync(t1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(t1TextPath, 'utf8'), 'T1'));
  if (v1TextPath && fs.existsSync(v1TextPath)) problems.push(...checkLeak(files, fs.readFileSync(v1TextPath, 'utf8'), 'V1'));
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateTargetedClosure();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  const g = [process.env.B3_T1_TEXT && 'T1', process.env.B3_V1_TEXT && 'V1'].filter(Boolean);
  console.log(`targeted-closure-v1 checks PASSED${g.length ? ` (copyright guards: ${g.join(', ')})` : ' (copyright guards skipped: B3_T1_TEXT / B3_V1_TEXT not set)'}`);
}

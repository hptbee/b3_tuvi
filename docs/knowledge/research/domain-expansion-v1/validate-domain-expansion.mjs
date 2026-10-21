// Read-only integrity checks for the domain-expansion-v1 research packet. Writes nothing.
// Run from the repository root: node docs/knowledge/research/domain-expansion-v1/validate-domain-expansion.mjs
// Structure, status and licensing guards only. A pass is not human review, expert verification, a MET gate or release.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/domain-expansion-v1';
export const CLASSES = ['SAFE_TO_PREPARE', 'POLICY_BLOCKED', 'HARM_BLOCKED', 'INSUFFICIENT'];
export const PARTS = ['P1_missing_palace', 'P2_conditional', 'P3_modifier'];
export const PALACES = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach',
  'tu_tuc', 'phu_the', 'huynh_de', 'multi'];
// Operators a SAFE_TO_PREPARE condition may use: executable and not blocked (docs/engineering/CONDITIONAL_OPERATORS.md).
export const SAFE_OPS = ['and', 'or', 'not', 'star_present', 'star_absent', 'same_palace', 'branch', 'tam_phuong_tu_chinh', 'tam_hop', 'opposite', 'flank_split', 'nhi_hop'];
const BLOCKED_STARS = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
const FORBIDDEN = [
  /"(approved|verified|humanVerified|expertApproved|sourceVerified|applied|releaseAuthorized|publicRelease)"\s*:\s*true/,
  /"(recorded|gateStatus)"\s*:\s*"MET"/,
];
const HAN_RUN = /[㐀-鿿豈-﫿]{5,}/g;
const HAN_ALLOWED = ['紫微斗數全書'];

const treeProblems = (tree, where) => {
  const p = [];
  const visit = (e) => {
    if (!e || typeof e !== 'object') return p.push(`${where}: malformed node`);
    if (!SAFE_OPS.includes(e.op)) p.push(`${where}: operator ${e.op} not allowed for SAFE_TO_PREPARE`);
    for (const s of [e.star, ...(e.stars || [])]) if (BLOCKED_STARS.includes(s)) p.push(`${where}: tu_hoa operand ${s} not allowed for SAFE_TO_PREPARE`);
    (e.items || []).forEach(visit); if (e.item) visit(e.item);
  };
  visit(tree);
  return p;
};

export function checkPacket(dir = DIR) {
  const p = [];
  for (const f of ['README.md', 'CANDIDATES.json']) if (!fs.existsSync(path.join(dir, f))) p.push(`missing ${f}`);
  if (p.length) return p;
  for (const f of fs.readdirSync(dir)) {
    const buf = fs.readFileSync(path.join(dir, f)); const s = buf.toString('utf8');
    if (buf.includes(13)) p.push(`CR line ending: ${f}`);
    if (buf.length && buf[buf.length - 1] !== 10) p.push(`no trailing newline: ${f}`);
    if (!/\.(md|json|mjs)$/.test(f)) p.push(`unexpected file type: ${f}`);
    if (!f.endsWith('.mjs')) {
      for (const re of FORBIDDEN) if (re.test(s)) p.push(`forbidden claim in ${f}`);
      let h = s; for (const a of HAN_ALLOWED) h = h.split(a).join(' ');
      for (const m of h.matchAll(HAN_RUN)) p.push(`Han run of ${m[0].length} characters in ${f}`);
    }
  }
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(dir, 'CANDIDATES.json'), 'utf8')); } catch { return [...p, 'invalid JSON: CANDIDATES.json']; }
  const c = Array.isArray(d.candidates) ? d.candidates : [];
  if (!c.length) p.push('no candidates');
  const files = d.sourceFiles && typeof d.sourceFiles === 'object' ? d.sourceFiles : {};
  const ids = new Set();
  for (const x of c) {
    if (ids.has(x.candidateId)) p.push(`duplicate candidateId ${x.candidateId}`); ids.add(x.candidateId);
    if (!PALACES.includes(x.palace)) p.push(`unknown palace ${x.palace} in ${x.candidateId}`);
    if (!PARTS.includes(x.part)) p.push(`unknown part ${x.part} in ${x.candidateId}`);
    if (!CLASSES.includes(x.classification)) p.push(`unknown classification ${JSON.stringify(x.classification)} in ${x.candidateId}`);
    if (!Number.isInteger(x.line)) p.push(`non-integer line in ${x.candidateId}`);
    if (!Array.isArray(x.locators) || !x.locators.length) p.push(`no locators in ${x.candidateId}`);
    for (const l of x.locators || []) {
      if (!files[l.file]) p.push(`unknown source file ${l.file} in ${x.candidateId}`);
      if (!Number.isInteger(l.line) || !/^[a-f0-9]{64}$/.test(l.lfLineSha256 ?? '') || !Number.isInteger(l.lineChars)) p.push(`incomplete locator in ${x.candidateId}`);
    }
    if (x.conditionTree && typeof x.reachability?.gainVsCurrent !== 'number') p.push(`measured candidate without reachability: ${x.candidateId}`);
    if ((x.withinClaim || x.perClaim) && x.reachability?.gainVsCurrent !== 0) p.push(`modifier with non-zero gain: ${x.candidateId}`);
    if (x.classification === 'SAFE_TO_PREPARE') {
      const primary = x.locators?.[0];
      if (files[primary?.file]?.witness !== 'J2' || d.witnesses?.J2?.registered !== true) p.push(`SAFE candidate not on the registered edition: ${x.candidateId}`);
      if (!x.conditionTree) p.push(`SAFE candidate without a condition: ${x.candidateId}`);
      for (const t of [x.conditionTree, x.exclusionTree].filter(Boolean)) p.push(...treeProblems(t, x.candidateId));
      if ((x.operatorsNeeded || []).some((o) => /blocked|undefined/.test(o))) p.push(`SAFE candidate needs a blocked or undefined operand: ${x.candidateId}`);
    }
  }
  const counted = Object.fromEntries(CLASSES.map((k) => [k, c.filter((x) => x.classification === k).length]));
  if (JSON.stringify(counted) !== JSON.stringify(d.counts?.byClass)) p.push('counts.byClass does not match the candidates');
  if (d.counts?.candidates !== c.length) p.push('counts.candidates does not match');
  for (const l of d.leads || []) if (l.status !== 'LEAD_NOT_EVIDENCE') p.push(`lead ${l.leadId} not marked LEAD_NOT_EVIDENCE`);
  return [...new Set(p)];
}

export function runCounts(dir = DIR, run = (f) => spawnSync(process.execPath, [f], { encoding: 'utf8' })) {
  const f = path.join(dir, 'counts.mjs');
  if (!fs.existsSync(f)) return [];
  const r = run(f); return r.status === 0 ? [] : [`counts.mjs failed (exit ${r.status})`];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = [...checkPacket(), ...runCounts()];
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  console.log('domain-expansion-v1 checks PASSED');
}

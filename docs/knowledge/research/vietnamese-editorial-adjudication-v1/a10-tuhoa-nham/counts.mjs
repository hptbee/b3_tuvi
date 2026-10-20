// A10 tuhoa_nham pilot: read-only self-check. Exit 1 on a research mismatch.
// Backend reads are drift-guarded: strict while the recorded LF sha256 matches; otherwise WARN and skip (exit unaffected).
// Simulate drift with A10_BACKEND_ROOT=<dir containing backend/...>.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../../..');
const backendRoot = process.env.A10_BACKEND_ROOT ? path.resolve(process.env.A10_BACKEND_ROOT) : repo;
const lf = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const json = p => JSON.parse(lf(p));
const problems = [];
const warns = [];
const fail = m => problems.push(m);

const D = json(path.join(here, 'DECISIONS.json'));
const S = json(path.join(here, 'CANDIDATE_SPEC.json'));
const C = json(path.join(here, 'AI_DESIGNED_CASES.json'));
const E = json(path.join(here, 'ESCALATIONS.json'));
const B = json(path.join(here, '..', 'BACKLOG_ASSIGNMENT.json'));

// 1. Record fields and vocabularies (CONTRACT.md).
const FIELDS = ['id', 'topic', 'question', 'questionKind', 'selected', 'alternatives', 'evidence', 'sourceFamily', 'edition', 'whyFitsVietnameseUsage', 'strongestCounterargument', 'confidence', 'uncertainty', 'runtimeImpact', 'chartOutputImpact', 'compatibilityStrategy', 'implementationPermittedNow', 'states'];
const STATES = ['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT', 'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE'];
const KINDS = ['HISTORICAL_READING', 'VN_PRODUCT_CONVENTION', 'METHODOLOGY'];
const IMPL = ['NONE', 'INTERNAL_OPT_IN_ONLY', 'SEPARATE_PR_REQUIRED'];
const CLASSES = ['VN_EDITORIAL_CHOICE', 'SOURCE_SPECIFIC_CHOICE', 'VALID_ALTERNATIVE', 'UNRESOLVED_EVIDENCE', 'RIGHTS_OR_POLICY_BLOCKER', 'LOW_PRIORITY_NO_PRODUCT_IMPACT'];
const ids = new Set();
for (const r of D.records) {
  for (const f of FIELDS) if (!Object.hasOwn(r, f)) fail(`${r.id}: missing ${f}`);
  if (ids.has(r.id)) fail(`duplicate ${r.id}`); ids.add(r.id);
  if (!KINDS.includes(r.questionKind)) fail(`${r.id}: questionKind`);
  if (!IMPL.includes(r.implementationPermittedNow)) fail(`${r.id}: implementationPermittedNow`);
  if (!['HIGH', 'MEDIUM', 'LOW'].includes(r.confidence?.level) || typeof r.confidence?.prose !== 'string') fail(`${r.id}: confidence`);
  if (!r.states.length || r.states.some(s => !STATES.includes(s))) fail(`${r.id}: states`);
  if (r.selected === null && !r.states.some(s => ['INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT'].includes(s))) fail(`${r.id}: null selection needs INSUFFICIENT_EVIDENCE/UNRESOLVED_CONFLICT`);
}
if (D.counts.records !== D.records.length || D.counts.evidenceIndex !== D.evidenceIndex.length) fail('DECISIONS counts');

// 2. Disposition coverage against BACKLOG_ASSIGNMENT.json.
const mine = B.rows.filter(r => r.assignedTo === 'A10').map(r => r.id).sort();
const disp = D.dispositions.map(d => d.id).sort();
if (JSON.stringify(mine) !== JSON.stringify(disp)) fail(`dispositions ${disp} != assigned ${mine}`);
for (const d of D.dispositions) {
  if (!CLASSES.includes(d.class)) fail(`${d.id}: class`);
  if (d.states.some(s => !STATES.includes(s))) fail(`${d.id}: states`);
  if (d.humanGateUnchanged !== true) fail(`${d.id}: humanGateUnchanged`);
  if (d.gate?.c7 !== 'NOT_MET' || d.gate?.c9 !== 'NOT_MET' || d.gate?.scoresChanged !== false) fail(`${d.id}: gate`);
}

// 3. Forbidden claims in data files.
for (const [name, obj] of [['DECISIONS', D], ['CANDIDATE_SPEC', S], ['AI_DESIGNED_CASES', C], ['ESCALATIONS', E]]) {
  const t = JSON.stringify(obj);
  for (const w of ['SOURCE_VERIFIED', 'HUMAN_VERIFIED', 'EXPERT_APPROVED', 'RELEASE_AUTHORIZED', '"publicRelease":"allowed"']) if (t.includes(w)) fail(`${name}: forbidden claim ${w}`);
}

// 4. Qing line hashes: excerpt file vs EXCERPT_INDEX.json vs evidenceIndex.
const qdir = path.join(repo, 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts');
const qlines = lf(path.join(qdir, 'excerpts/ws2-1963110.txt')).split('\n');
const ranges = Object.fromEntries(json(path.join(qdir, 'EXCERPT_INDEX.json')).revisions.WS2.ranges.map(r => [r.lines, r.sha256]));
const QING = { 'E-WS2-76': ['76-76', [21]], 'E-WS2-82': ['82-82', [27]], 'E-WS2-84': ['84-84', [29]], 'E-WS2-80': ['80-80', [25]], 'E-WS2-46': ['46-46', [7]], 'E-WS2-33': ['33-34', [2, 3]], 'E-WS2-64': ['64-64', [15]] };
for (const [id, [range, lines]] of Object.entries(QING)) {
  const h = sha(lines.map(n => qlines[n - 1]).join('\n'));
  const ev = D.evidenceIndex.find(e => e.id === id);
  if (h !== ranges[range] || ev?.sha256 !== h) fail(`${id}: hash`);
}
for (const l of S.governingWitness.lines) if (!Object.values(ranges).includes(l.sha256)) fail(`spec line ${l.wikitextLine}: hash`);

// 5. Candidate spec shape.
if (!['AI_SELECTED_PROVISIONAL', 'INSUFFICIENT_EVIDENCE'].includes(S.status)) fail('spec status');
if (S.implementationPermittedNow !== 'INTERNAL_OPT_IN_ONLY' || S.internalOnly !== true) fail('spec permission');
if (S.profileIdentity.declared.editionId !== null || S.profileIdentity.declared.sourceId !== 'ziwei-quanshu-tradition') fail('spec identity');
if (S.profileDependency.notAChangeToVnDefault !== true) fail('spec profile dependency');
if (S.expression.canonicalForm.implementationPermittedNow !== 'SEPARATE_PR_REQUIRED' || S.newOperandProposal.implementationPermittedNow !== 'SEPARATE_PR_REQUIRED') fail('spec operand permission');
for (const p of S.expression.parts) if (p.expressibleNow === false && p.implementationPermittedNow !== 'SEPARATE_PR_REQUIRED') fail(`spec part ${p.part}`);
if (S.expression.loweredDiagnosticForm.bindable !== false) fail('lowered form must be non-bindable');
const reg = json(path.join(repo, 'docs/knowledge/sources.json'));
if (!reg.sources.some(s => s.sourceId === 'ziwei-quanshu-tradition')) fail('registry: source missing');
if (reg.editions.some(e => e.sourceId === 'ziwei-quanshu-tradition')) warns.push('registry now has a ziwei-quanshu-tradition edition: A10-R04 is stale');

// 6. Independent placement algebra (no backend) and case re-derivation.
const fix = x => { let r = x % 12; if (r <= 0) r += 12; return r; };
const BR = ['', '子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const FUNC = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const NAYIN = '金火木土金火水土金木水土火木水金火木土金火水土金木水土火木水';
const JU = { 水: 2, 木: 3, 金: 4, 土: 5, 火: 6 };
const STEMS_VN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
function alg(stem, pm, day, h) {
  const menh = fix(3 + pm - 1 - (h - 1));
  const ms = ([2, 4, 6, 8, 0][stem % 5] + fix(menh - 2) - 1) % 10;
  let n = 0; while (!(n % 10 === ms && n % 12 === menh - 1)) n++;
  const cuc = JU[NAYIN[Math.floor(n / 2)]];
  let k = 0; while ((day + k) % cuc) k++;
  const zw = fix(3 + (day + k) / cuc - 1 + (k % 2 ? -k : k));
  const tf = fix(6 - zw);
  const at = b => `${BR[b]}/${FUNC[fix(b - menh + 1) - 1]}`;
  return { menh, cuc, zw, tf, zf: fix(4 + pm), at };
}
let diff = 0, same = 0, fuM = 0, zuoM = 0, both = 0;
for (let m = 1; m <= 12; m++) for (let d = 1; d <= 29; d++) for (let h = 1; h <= 12; h++) {
  const a = alg(8, m, d, h);
  if (a.tf === a.zf) same += 6; else diff += 6;
  if (a.tf === a.menh && a.zf !== a.menh) fuM += 6;
  if (a.zf === a.menh && a.tf !== a.menh) zuoM += 6;
  if (a.zf === a.menh && a.tf === a.menh) both += 6;
}
if ([diff, same, fuM, zuoM, both].join() !== '22968,2088,1980,1908,180') fail(`algebra counts ${[diff, same, fuM, zuoM, both]}`);
const label = C.label;
if (label !== 'AI_DESIGNED_NOT_C9' || C.cases.length !== C.counts.cases || C.counts.humanDesigned !== 0) fail('cases header');
let rederived = 0;
for (const c of C.cases) {
  if (c.label !== 'AI_DESIGNED_NOT_C9' || c.golden !== false || c.sourceDefinesThisBoundary !== (c.caseId === 'A10-BND-4' ? 'FAMILY_TEXT_EXISTS_AI_UNVERIFIED' : 'NO')) fail(`${c.caseId}: labels`);
  const L = c.input.lunarForm;
  const stem = STEMS_VN.indexOf(L.yearStemBranch.split(' ')[0]);
  const a = alg(stem, L.placementMonth, L.day, BR.indexOf(L.hourBranch));
  const f = c.placementDerivation.facts;
  if (f.tianfu !== a.at(a.tf) || f.zuofu !== a.at(a.zf) || f.menh !== BR[a.menh] || f.cuc !== a.cuc) fail(`${c.caseId}: placement facts`);
  const k = c.expectedUnderSourceRow.hoaKhoa;
  if (k) {
    if (stem !== 8 || k.star !== '天府' || `${k.branch}/${k.functionPalace}` !== a.at(a.tf)) fail(`${c.caseId}: expected 化科`);
    const r = c.rivalRowOutcome.hoaKhoa;
    if (r && (r.star !== '左輔' || `${r.branch}/${r.functionPalace}` !== a.at(a.zf))) fail(`${c.caseId}: rival 化科`);
    if (Object.hasOwn(c.expectedUnderSourceRow, 'menhHoldsHoaKhoa') && c.expectedUnderSourceRow.menhHoldsHoaKhoa !== (a.tf === a.menh)) fail(`${c.caseId}: Mệnh`);
    rederived++;
  }
  if (c.expectedUnderSourceRow.rowApplies === false && stem === 8) fail(`${c.caseId}: 壬 stem but row not applied`);
}

// BND-4 partition C (23:xx = 亥 of the same date; 全書-family text, AI-read only).
{
  const c = C.cases.find(x => x.caseId === 'A10-BND-4');
  const a = alg(8, 4, 8, 12);
  const k = c?.expectedUnderSourceRow?.ifHaiSameDate_C?.hoaKhoa;
  const r = c?.rivalRowOutcome?.ifHaiSameDate_C?.hoaKhoa;
  if (!k || `${k.branch}/${k.functionPalace}` !== a.at(a.tf) || !r || `${r.branch}/${r.functionPalace}` !== a.at(a.zf) || c.placementDerivation.partitions.hourHaiSameDate_C.menh !== BR[a.menh]) fail('A10-BND-4: partition C');
  else rederived++;
}

// 7. Drift-guarded backend observations.
const guarded = [
  ['backend/src/data/tuHoaMap.json', '9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494', t => JSON.parse(t)['8'][2] === 'Tả Phù'],
  ['backend/src/knowledge/conditional/contract.js', '734aa075e8b2d1f8732ecddcd4b57f91a3c86fe7878d3ab47415dd5025ce1552', t => t.includes("['brightness', 'tu_hoa', 'formation', 'r10', 'xian_gong']") && !t.includes('tu_hoa_profile') && !t.includes('birth_stem')],
  ['backend/src/knowledge/conditional/chartFacts.js', '176577319bf7021f63e396904ddbb7deab88bb1091f22f1ad4b6ee8d02770240', t => t.includes('functionId: p.functionId, branchId: p.branchId, starIds:') && !/stem/i.test(t)],
  ['backend/src/knowledge/conditional/evidence.js', '27935fe4cfc2204673d48d8c189eaf9faf01f48ea314d4f24eed70511abb08e1', t => t.includes("reasons.push('CONDITION_EVIDENCE_BINDING_MISSING')")],
  ['backend/src/engine/tuviRules.mjs', '99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1', t => t.includes('let tuHoaList = tuHoaMap[canYearIndex];')]
];
let strict = 0;
for (const [rel, want, check] of guarded) {
  const p = path.join(backendRoot, rel);
  let t = null;
  try { t = lf(p); } catch { /* missing */ }
  const got = t === null ? 'MISSING' : sha(t);
  if (got !== want) { warns.push(`${rel}: recorded ${want.slice(0, 8)}…, current ${got === 'MISSING' ? 'MISSING' : got.slice(0, 8) + '…'}; check skipped`); continue; }
  strict++;
  if (!check(t)) fail(`${rel}: observation`);
}

for (const w of warns) console.log(`WARN: ${w}`);
if (problems.length) { for (const p of problems) console.log(`FAIL: ${p}`); process.exit(1); }
console.log(`OK: ${D.records.length} records, ${D.dispositions.length} disposition (${D.dispositions.map(d => `${d.id} ${d.class}`).join(', ')}), ${C.cases.length} cases (${rederived} 化科 expectations re-derived), ${E.escalations.length} escalations; Qing hashes ok; algebra counts ok; backend checks ${strict}/${guarded.length} strict.`);

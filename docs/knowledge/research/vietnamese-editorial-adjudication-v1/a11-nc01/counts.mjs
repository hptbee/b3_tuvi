// A11 (NC-01 pilot) read-only self-check. Edits nothing.
// Part 1 (always strict): governing-line hashes, recorded gate statuses vs READINESS.json, dispositions,
//   AI-designed case labels and source-derived expectations, registry facts.
// Part 2 (drift-guarded): backend measurements. Strict only while the recorded LF sha256 of every backend
//   input matches; otherwise warn, skip Part 2 and exit 0 (if Part 1 passed).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../..');
const R = 'docs/knowledge/research/';
const text = (p) => readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(text(p));
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };
const out = {};

// ---------- Part 1 ----------
const spec = json(R + 'vietnamese-editorial-adjudication-v1/a11-nc01/CANDIDATE_SPEC.json');
const dec = json(R + 'vietnamese-editorial-adjudication-v1/a11-nc01/DECISIONS.json');
const cases = json(R + 'vietnamese-editorial-adjudication-v1/a11-nc01/AI_DESIGNED_CASES.json');
const esc = json(R + 'vietnamese-editorial-adjudication-v1/a11-nc01/ESCALATIONS.json');

const ws2 = text(R + 'source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt').split('\n');
const gl = spec.profileIdentity.witness.governingLines;
check(sha(ws2[81]) === gl[0].sha256LF && [...ws2[81]].length === gl[0].codePoints && Buffer.byteLength(ws2[81]) === gl[0].utf8Bytes, 'L82 hash/length');
check(ws2[82] === '', 'L83 blank');
check(sha(ws2[83]) === gl[2].sha256LF && [...ws2[83]].length === gl[2].codePoints && Buffer.byteLength(ws2[83]) === gl[2].utf8Bytes, 'L84 hash/length');
check(sha(ws2.slice(81, 84).join('\n')) === spec.profileIdentity.witness.governingLinesSha256, 'L82-84 hash');
check(sha(ws2.slice(77, 84).join('\n')) === spec.profileIdentity.witness.rangeCitedLinesSha256, 'L78-84 range hash');
const probe = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '百', '岁', '歲', '年', 'age', '1', '2'];
const found = probe.filter((t) => ws2[81].includes(t) || ws2[83].includes(t));
check(found.length === 0 && probe.length === 17, 'age/step probe tokens');
check((ws2[83].match(/人/g) || []).length === 4, 'four triad clauses');
out.governing = { L82_84: 'hash ok', probeTokensFound: found.length, probeTokens: probe.length };

const readiness = json(R + 'citation-readiness-v1/source-review-readiness/READINESS.json');
const nc = readiness.candidates.find((c) => c.id === 'NC-01');
const recorded = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'].map((g) => nc.gates[g].recorded);
check(JSON.stringify(recorded) === JSON.stringify(dec.recordedGates.vector), 'DECISIONS gate vector equals READINESS.json');
check(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'].every((g, i) => spec.recordedGates[g] === recorded[i]), 'CANDIDATE_SPEC gates equal READINESS.json');
check(!recorded.includes('N_A') && !recorded.includes('MET'), 'no gate MET or N_A');
out.gates = recorded.join(',');

const backlog = json(R + 'vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json');
const mine = backlog.rows.filter((r) => r.assignedTo === 'A11').map((r) => r.id).sort();
const disp = dec.dispositions.map((d) => d.id).sort();
const CLASSES = ['VN_EDITORIAL_CHOICE', 'SOURCE_SPECIFIC_CHOICE', 'VALID_ALTERNATIVE', 'UNRESOLVED_EVIDENCE', 'RIGHTS_OR_POLICY_BLOCKER', 'LOW_PRIORITY_NO_PRODUCT_IMPACT'];
const STATES = ['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT', 'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE'];
check(JSON.stringify(mine) === JSON.stringify(disp) && mine.length === 6, 'one disposition per assigned row');
check(dec.dispositions.every((d) => CLASSES.includes(d.class) && d.states.length > 0 && d.states.every((s) => STATES.includes(s)) && d.humanGateUnchanged === true), 'disposition vocabulary');
check(dec.records.every((r) => r.states.every((s) => STATES.includes(s)) && ['NONE', 'INTERNAL_OPT_IN_ONLY', 'SEPARATE_PR_REQUIRED'].includes(r.implementationPermittedNow)), 'record vocabulary');
check(dec.humanGateUnchanged === true && Array.isArray(esc), 'humanGateUnchanged / escalations array');
check(dec.records.every((r) => r.selected === null || !r.states.some((s) => ['INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT'].includes(s))
  || (r.statesScope && r.states.every((s) => typeof r.statesScope[s] === 'string' || !['INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT'].includes(s)))), 'statesScope for selected + unresolved records');
// Committed-byte quotes from WS2 used in DECISIONS.json must occur verbatim in the cited excerpt line.
for (const [q, line] of [['从命前一宫起', 79], ['父母宫', 79], ['顺行', 79], ['申子辰人自戌宫', 83], ['不论阴阳', 81]]) check(ws2[line].includes(q), 'committed quote ' + q);
out.dispositions = disp.length;

const table = spec.outputs.startBranch.table;
const startFor = (chi) => table.find((t) => t.triadBranches.includes(chi));
check(new Set(table.flatMap((t) => t.triadBranches)).size === 12 && new Set(table.map((t) => t.startBranchId)).size === 4, 'triad table partitions 12 branches');
const dirFor = { male: '順', female: '逆' };
let expOk = 0;
for (const c of cases.cases) {
  check(c.label === 'AI_DESIGNED_NOT_C9', c.caseId + ' label');
  const chi = c.partialInput?.birthYearBranch;
  const sex = c.partialInput?.sex;
  if (c.expectedValue.startBranch === null) { expOk++; continue; }
  const t = startFor(chi);
  if (t && c.expectedValue.startBranch === t.startBranch && c.expectedValue.startBranchId === t.startBranchId && c.expectedValue.direction === dirFor[sex]) expOk++;
  else problems.push(c.caseId + ' expectation not derived from the WS2 table');
}
const byKind = (k) => cases.cases.filter((c) => c.kind === k).length;
check(cases.cases.length === 26 && byKind('positive') === 12 && byKind('negative') === 6 && byKind('boundary') === 8, 'case counts');
const posPairs = new Set(cases.cases.filter((c) => c.kind === 'positive').map((c) => startFor(c.partialInput.birthYearBranch).startBranch + '/' + c.partialInput.sex));
check(posPairs.size === 8, 'positives cover 4 triads x 2 sexes');
out.cases = { total: cases.cases.length, expectationsFromTable: expOk };

const sources = json('docs/knowledge/sources.json');
check(sources.sources.some((s) => s.sourceId === 'ziwei-quanshu-tradition'), 'sourceId registered');
check(sources.editions.length === 5 && !sources.editions.some((e) => /wikisource/i.test(JSON.stringify(e))), 'no Wikisource edition registered');
check(!text(R + 'juan2-palace/foundational-family-packet/derived-juan2.txt').includes('安小限'), 'iztro juan2 mirror lacks 安小限');
out.registry = { editions: sources.editions.length, wikisourceEdition: false };

// ---------- Part 2 (drift-guarded backend) ----------
const PINS = {
  'backend/src/engine/lunar.js': 'b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc',
  'backend/src/engine/hourBranch.js': 'c9e4c30c2939c64bdab3a98d378200f2be8ecbf801bb33446a74fc262827d625',
  'backend/src/engine/tuviRules.mjs': '99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1',
  'backend/src/engine/normalizeChart.js': '464bda45bc775357fcc13456a612603735767635c49abae847358f3107232a3b',
  'backend/src/engine/constants.js': '849e69d15a2709e7350f09b673fe558774db9eb3d02116a1b5c23a0d38da18ef',
  'backend/src/time/modernMinor.js': 'b02aecf753c0df8ce8653d9def38f7a0fede3b2fd490811c210e65d032394d85',
  'backend/src/time/thienDuc.js': '52f2f896a4af98bc8e751f46832e9edbcfb587cd5bf65de499ba0fa54310446c',
  'backend/src/knowledge/modernMinorBinding.js': 'e3509065270dfd2f17e3c37e9929109a3862cdf87050a7616459e344a806d58d',
  'backend/src/time/timeEngine.js': '7ca8e2e705c0d44f8d07c095043736fd1fedf8cb4ffc595ff9a9c65a137e0d3c',
  'backend/src/time/timeContext.js': '374e5eb539629bf8ddc6941a033121bc6f8467b98967f093470ef414b2d67405',
  'backend/src/knowledge/conditional/contract.js': '734aa075e8b2d1f8732ecddcd4b57f91a3c86fe7878d3ab47415dd5025ce1552',
  'backend/src/knowledge/conditional/chartFacts.js': '176577319bf7021f63e396904ddbb7deab88bb1091f22f1ad4b6ee8d02770240'
};
const drift = Object.entries(PINS).filter(([p, h]) => sha(text(p)) !== h).map(([p]) => p);
if (drift.length) {
  console.warn('WARN a11 counts.mjs: backend inputs changed since the recorded hashes (' + drift.join(', ') + '); backend measurement skipped.');
} else {
  const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
  const { solarToLunar } = await imp('backend/src/engine/lunar.js');
  const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
  const { calculateTuVi } = await imp('backend/src/engine/tuviRules.mjs');
  const { normalizeChart } = await imp('backend/src/engine/normalizeChart.js');
  const { DIA_CHI } = await imp('backend/src/engine/constants.js');
  const { modernMinorBranch } = await imp('backend/src/time/modernMinor.js');
  const { verifyModernMinorBinding } = await imp('backend/src/knowledge/modernMinorBinding.js');
  const { timeOverlay } = await imp('backend/src/time/timeEngine.js');
  const { validateInternalCondition } = await imp('backend/src/knowledge/conditional/contract.js');
  const { TIME_CALENDAR_RANGE } = await imp('backend/src/time/timeContext.js');

  let agree = 0, dir = 0;
  for (let b = 1; b <= 12; b++) for (const g of [1, -1]) {
    const s = startFor(DIA_CHI[b]);
    if (modernMinorBranch({ birthYearBranch: DIA_CHI[b], gender: g, nominalAge: 1 }) === s.startBranch) agree++;
    const a2 = DIA_CHI.indexOf(modernMinorBranch({ birthYearBranch: DIA_CHI[b], gender: g, nominalAge: 2 }));
    if ((a2 - s.startBranchId + 12) % 12 === (g === 1 ? 1 : 11)) dir++;
  }
  check(agree === 24 && dir === 24 && verifyModernMinorBinding().ok === true, 'modern profile vs WS2 at age 1');
  const mk = (d, m, y, hr, g) => { const l = solarToLunar(d, m, y); return normalizeChart({ lunarInfo: l, input: {}, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(hr), g, l.isLeapMonth) }); };
  let pm = 0; const seen = new Set(); let blocked = 0;
  for (let y = 1984; y < 1996; y++) for (const g of [1, -1]) {
    const c = mk(1, 7, y, 10, g); seen.add(c.lunar.chiName);
    const off = (f) => ((c.palaces.find((p) => p.functionId === f).branchId - c.palaces.find((p) => p.functionId === 'menh').branchId) % 12 + 12) % 12;
    if (off('phu_mau') === 1 && off('tai_bach') === 8 && off('tat_ach') === 7 && off('phu_the') === 10 && off('phuc_duc') === 2 && off('quan_loc') === 4) pm++;
    const o = timeOverlay(c, {});
    if (o.capabilities.tieu_han.status === 'blocked' && o.research.tieu_han === 'BLOCKED_SOURCE') blocked++;
  }
  check(pm === 24 && seen.size === 12 && blocked === 24, 'engine layout / reachability / classical blocked');
  let civil = 0, tri = 0, days = 0;
  const triIdx = (chi) => table.indexOf(startFor(chi));
  for (let y = 1900; y <= 2100; y++) for (let m = 1; m <= 3; m++) for (let d = 1; d <= 31; d++) {
    const dt = new Date(Date.UTC(y, m - 1, d)); if (dt.getUTCMonth() !== m - 1) continue;
    days++; const l = solarToLunar(d, m, y);
    if (l.lunarYear !== y) { civil++; if (triIdx(DIA_CHI[((y - 4) % 12 + 12) % 12 + 1]) !== triIdx(l.chiName)) tri++; }
  }
  check(days === 18139 && civil === 6963 && tri === 6963, 'civil-year vs Tết days');
  const base = { schemaVersion: 'b3.internal-condition/1', conditionId: 'nc01-probe', profile: { sourceId: 'ziwei-quanshu-tradition', editionId: 'none', schoolId: null }, evidenceRefs: ['NC-01'] };
  const pr = (e) => { const r = validateInternalCondition({ ...base, expression: e }); return r.ok ? (r.unsupported[0] || 'valid') : r.reasons[0]; };
  const probes = [pr({ op: 'branch', target: 'menh', branchIds: [5] }), pr({ op: 'tieu_han_start' }), pr({ op: 'tieu_han_start', birthYearBranch: 3, sex: 1 }), pr({ op: 'unresolved', operand: 'temporal' }), pr({ op: 'branch', target: 'tieu_han', branchIds: [5] })];
  check(JSON.stringify(probes) === JSON.stringify(['valid', 'UNKNOWN_OPERATOR', 'INVALID_CONDITION', 'INVALID_CONDITION', 'INVALID_CONDITION']), 'Sprint 3B probes');
  let conv = 0, rt = 0;
  for (const c of cases.cases) {
    const [y, m, d] = c.fullInput.solarDate.split('-').map(Number);
    const l = solarToLunar(d, m, y);
    if (l.lunarYear === c.derivedByExistingConverter.lunarYear && l.isLeapMonth === c.derivedByExistingConverter.lunarMonthIsLeap && (c.partialInput === null || l.chiName === c.partialInput.birthYearBranch)) conv++;
    if (c.expectedValue.startBranch && modernMinorBranch({ birthYearBranch: c.partialInput.birthYearBranch, gender: 1, nominalAge: 1 }) === c.expectedValue.startBranch) rt++;
  }
  check(conv === 26, 'case inputs reproduce through the converter');
  const edge = solarToLunar(30, 1, 1200);
  check(TIME_CALENDAR_RANGE.min === '1200-01-31' && edge.lunarYear === 0, 'converter lower edge (OBS-A11-3)');
  out.backend = { modernAgreeAge1: agree, modernDirection: dir, engineLayoutCharts: pm, birthYearBranches: seen.size, classicalBlocked: blocked,
    civilVsTet: { days, civil, triadDiffers: tri }, sprint3bProbes: probes, caseInputsReproduced: conv, caseStartEqualsModernAge1Observation: rt };
}

console.log(JSON.stringify(out, null, 1));
if (problems.length) { console.error('A11 counts.mjs problems:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('A11 counts.mjs: ok' + (drift.length ? ' (backend part skipped)' : ''));

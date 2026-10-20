// A2 read-only self-check. Paths come from import.meta.url. Exits 1 on any research-file mismatch.
// The one backend read (tuHoaMap.json) is drift-guarded: strict while its LF sha256 equals the recorded
// value; otherwise those checks are skipped with a WARN and the exit code is unaffected.
// A2_TUHOA_RUNTIME_PATH=<file> reads that file instead of the backend table (for drift simulation).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../../..');
const research = path.resolve(here, '../..');
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const readLf = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const fails = [];
const warns = [];
const check = (cond, msg) => { if (!cond) fails.push(msg); };

const D = json(path.join(here, 'DECISIONS.json'));
const P = json(path.join(here, 'PROFILE_ALTERNATIVES.json'));
const E = json(path.join(here, 'ESCALATIONS.json'));
const B = json(path.join(here, '../BACKLOG_ASSIGNMENT.json'));

// Vocabularies (CONTRACT.md).
const STATES = new Set(['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT', 'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE']);
const CLASSES = new Set(['VN_EDITORIAL_CHOICE', 'SOURCE_SPECIFIC_CHOICE', 'VALID_ALTERNATIVE', 'UNRESOLVED_EVIDENCE', 'RIGHTS_OR_POLICY_BLOCKER', 'LOW_PRIORITY_NO_PRODUCT_IMPACT']);
const KINDS = new Set(['HISTORICAL_READING', 'VN_PRODUCT_CONVENTION', 'METHODOLOGY']);
const IMPL = new Set(['NONE', 'INTERNAL_OPT_IN_ONLY', 'SEPARATE_PR_REQUIRED']);
const CONF = new Set(['HIGH', 'MEDIUM', 'LOW']);
const FIELDS = ['id', 'topic', 'question', 'questionKind', 'selected', 'alternatives', 'evidence', 'sourceFamily', 'edition', 'whyFitsVietnameseUsage', 'strongestCounterargument', 'confidence', 'uncertainty', 'runtimeImpact', 'chartOutputImpact', 'compatibilityStrategy', 'implementationPermittedNow', 'states'];
const FORBIDDEN = ['SOURCE_VERIFIED', 'HUMAN_VERIFIED', 'EXPERT_APPROVED', 'RELEASE_AUTHORIZED'];

// 1. Records.
const evIds = new Set(D.evidenceIndex.map((e) => e.id));
const recIds = new Set(D.records.map((r) => r.id));
for (const r of D.records) {
  for (const f of FIELDS) check(Object.hasOwn(r, f), `record ${r.id} lacks ${f}`);
  check(KINDS.has(r.questionKind), `record ${r.id} questionKind ${r.questionKind}`);
  check(IMPL.has(r.implementationPermittedNow), `record ${r.id} implementationPermittedNow ${r.implementationPermittedNow}`);
  check(CONF.has(r.confidence?.level) && typeof r.confidence?.prose === 'string', `record ${r.id} confidence`);
  check(!/\d+(\.\d+)?\s*%/.test(r.confidence?.prose || ''), `record ${r.id} confidence carries a number`);
  check(Array.isArray(r.states) && r.states.length > 0 && r.states.every((s) => STATES.has(s)), `record ${r.id} states`);
  // V4-10: a non-null selection alongside an unresolved state must scope every state.
  if (r.selected !== null && r.states.some((s) => s === 'INSUFFICIENT_EVIDENCE' || s === 'UNRESOLVED_CONFLICT')) {
    const sc = r.statesScope || {};
    check(r.states.every((s) => sc[s] === 'HISTORICAL_READING' || sc[s] === 'VN_PRODUCT_CONVENTION'), `record ${r.id} statesScope missing or invalid`);
    check(Object.keys(sc).every((s) => r.states.includes(s)), `record ${r.id} statesScope names a state not in states`);
  }
  if (r.selected === null) check(r.states.includes('INSUFFICIENT_EVIDENCE') || r.states.includes('UNRESOLVED_CONFLICT'), `record ${r.id} selected null without INSUFFICIENT_EVIDENCE/UNRESOLVED_CONFLICT`);
  for (const ev of r.evidence) check(evIds.has(ev) || recIds.has(ev), `record ${r.id} unknown evidence ${ev}`);
  check(Array.isArray(r.historicalReadings), `record ${r.id} lacks historicalReadings`);
  check(typeof r.vnConvention === 'string' && typeof r.runtime === 'string', `record ${r.id} lacks vnConvention/runtime`);
}
check(D.records.length === D.counts.records, `records ${D.records.length} != ${D.counts.records}`);

// 2. Dispositions cover exactly the A2 rows.
const a2 = B.rows.filter((r) => r.assignedTo === 'A2').map((r) => r.id).sort();
const disp = D.dispositions.map((d) => d.id).sort();
check(JSON.stringify(a2) === JSON.stringify(disp), `dispositions ${disp} != A2 rows ${a2}`);
check(a2.length === B.counts.byAssignee.A2, `A2 rows ${a2.length} != byAssignee ${B.counts.byAssignee.A2}`);
const byClass = {};
for (const d of D.dispositions) {
  check(CLASSES.has(d.class), `disposition ${d.id} class ${d.class}`);
  check(d.states.length > 0 && d.states.every((s) => STATES.has(s)), `disposition ${d.id} states`);
  check(d.humanGateUnchanged === true, `disposition ${d.id} humanGateUnchanged`);
  check(typeof d.rationale === 'string' && d.evidence.length > 0, `disposition ${d.id} rationale/evidence`);
  byClass[d.class] = (byClass[d.class] || 0) + 1;
}
for (const c of CLASSES) check((byClass[c] || 0) === (D.counts.dispositionsByClass[c] || 0), `class count ${c}`);

// 3. No forbidden claim used as a state anywhere.
const allStates = [...D.records.flatMap((r) => r.states), ...D.dispositions.flatMap((d) => d.states), ...E.escalations.map((e) => e.state)];
for (const s of allStates) check(!FORBIDDEN.includes(s), `forbidden state ${s}`);

// 4. Qing committed-excerpt line hashes (and agreement with EXCERPT_INDEX.json).
const ws2 = readLf(path.join(research, 'source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt')).split('\n');
const idx = json(path.join(research, 'source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json')).revisions.WS2.ranges;
const lineToRange = { 21: '76-76', 23: '78-78', 25: '80-80', 27: '82-82', 29: '84-84' };
for (const e of D.evidenceIndex.filter((x) => x.id.startsWith('E-QING-'))) {
  const n = Number(e.id.slice(7));
  check(sha(ws2[n - 1]) === e.lineSha256, `${e.id} line hash`);
  check(idx.find((r) => r.lines === lineToRange[n])?.sha256 === e.lineSha256, `${e.id} vs EXCERPT_INDEX`);
}

// 5. Profiles.
const STEMS = ['甲 Giáp', '乙 Ất', '丙 Bính', '丁 Đinh', '戊 Mậu', '己 Kỷ', '庚 Canh', '辛 Tân', '壬 Nhâm', '癸 Quý'];
const SLOTS = ['祿 Lộc', '權 Quyền', '科 Khoa', '忌 Kỵ'];
const asTable = (cells) => STEMS.map((s) => SLOTS.map((k) => cells[s][k]));
const prof = Object.fromEntries(P.profiles.map((p) => [p.profileId, p]));
const vn = asTable(prof['P-VN-EDITORIAL'].cells);
const diffN = (t, base) => t.reduce((a, r, s) => a + r.filter((v, k) => v !== base[s][k]).length, 0);
check(P.profiles.filter((p) => p.recommended).map((p) => p.profileId).join() === 'P-VN-EDITORIAL', 'exactly one recommended profile, P-VN-EDITORIAL');
check(P.profiles.filter((p) => p.labelledSynthesis).map((p) => p.profileId).join() === 'P-VN-EDITORIAL', 'only P-VN-EDITORIAL is a labelled synthesis');
const expectDiff = { 'P-VN-EDITORIAL': 0, 'P-IZTRO-NANPAI': 0, 'P-T1-TEXT-LAYER': 1, 'P-QING-QUANSHU': 1, 'P-MING-AI-READ': 3, 'P-SCOPED-QUANSHU': 0 };
for (const p of P.profiles) {
  check(p.differsFromRuntime === expectDiff[p.profileId], `${p.profileId} differsFromRuntime ${p.differsFromRuntime}`);
  if (!p.cells) continue;
  const t = asTable(p.cells);
  check(diffN(t, vn) === p.differsFromRuntime, `${p.profileId} diff vs P-VN-EDITORIAL`);
  const distinct = Object.fromEntries(SLOTS.map((k, i) => [k, new Set(t.map((r) => r[i])).size]));
  check(JSON.stringify(distinct) === JSON.stringify(p.distinctStarsPerSlot), `${p.profileId} distinctStarsPerSlot`);
  // SA-15: no profile produces 太陽 化科, 丁 天同 化忌, 辛 巨門 化忌.
  check(!t.some((r) => r[2] === 'Thái Dương'), `${p.profileId} has 太陽 化科`);
  check(t[3][3] !== 'Thiên Đồng' && t[7][3] !== 'Cự Môn', `${p.profileId} produces an SA-15 cell`);
  const c = p.chartImpact;
  if (c.starLevelChanged) check(c.palaceLevelChanged <= c.starLevelChanged && c.menhPalaceHoaSetChanged <= c.palaceLevelChanged, `${p.profileId} impact ordering`);
}

// 6. TP-OP-01 cross-family correspondence (Qing-row occurrences only; Ming-only 相 excluded).
const ZH = { 廉貞: 'Liêm Trinh', 破軍: 'Phá Quân', 武曲: 'Vũ Khúc', 太陽: 'Thái Dương', 天機: 'Thiên Cơ', 天梁: 'Thiên Lương', 紫微: 'Tử Vi', 太陰: 'Thái Âm', 天同: 'Thiên Đồng', 文昌: 'Văn Xương', 文曲: 'Văn Khúc', 巨門: 'Cự Môn', 貪狼: 'Tham Lang', 右弼: 'Hữu Bật', 天府: 'Thiên Phủ' };
const S = (st) => '甲乙丙丁戊己庚辛壬癸'.indexOf(st), K = (sl) => '祿權科忌'.indexOf(sl);
const OPS = [['廉', '廉貞', ['甲祿']], ['破', '破軍', ['甲權', '癸祿']], ['武', '武曲', ['甲科', '己祿', '庚權', '壬忌']], ['陽', '太陽', ['甲忌', '辛權']], ['日', '太陽', ['庚祿']], ['機', '天機', ['乙祿', '丙權', '丁科', '戊忌']], ['梁', '天梁', ['乙權', '己科', '壬祿']], ['紫', '紫微', ['乙科', '壬權']], ['月', '太陰', ['乙忌', '丁祿', '戊權']], ['陰', '太陰', ['庚科', '癸科']], ['同', '天同', ['丙祿', '丁權', '庚忌']], ['昌', '文昌', ['丙科', '辛忌']], ['曲', '文曲', ['己忌', '辛科']], ['巨', '巨門', ['辛祿', '癸權']], ['貪', '貪狼', ['戊祿', '己權']], ['弼', '右弼', ['戊科']], ['府', '天府', ['壬科']]];
const qing = asTable(prof['P-QING-QUANSHU'].cells);
const matchCount = (t) => OPS.filter(([, star, cells]) => cells.every((c) => t[S(c[0])][K(c[1])] === ZH[star])).length;
check(OPS.length === 17, 'TP-OP-01 Qing-used abbreviations = 17');
check(matchCount(qing) === 17, 'P-QING-QUANSHU cells equal every conventional expansion');
check(matchCount(asTable(prof['P-T1-TEXT-LAYER'].cells)) === 15, 'T1 full names match 15 of 17');
check(matchCount(asTable(prof['P-IZTRO-NANPAI'].cells)) === 16, 'iztro full names match 16 of 17');

// 7. Drift-guarded runtime comparison.
const RECORDED = P.runtimeTable.sha256Lf;
const rtPath = process.env.A2_TUHOA_RUNTIME_PATH || path.join(repo, 'backend/src/data/tuHoaMap.json');
let rtNote = 'runtime checks run';
if (!fs.existsSync(rtPath)) { warns.push(`WARN runtime table missing (${rtPath}); recorded ${RECORDED}, current MISSING; runtime checks skipped`); rtNote = 'runtime checks skipped'; }
else {
  const raw = readLf(rtPath); const cur = sha(raw);
  if (cur !== RECORDED) { warns.push(`WARN runtime table drift: recorded ${RECORDED}, current ${cur}; runtime checks skipped`); rtNote = 'runtime checks skipped'; }
  else {
    const rt = JSON.parse(raw); const t = STEMS.map((_, s) => rt[s]);
    for (const p of P.profiles) if (p.cells) check(diffN(asTable(p.cells), t) === p.differsFromRuntime, `${p.profileId} diff vs tuHoaMap.json`);
  }
}

for (const w of warns) console.log(w);
if (fails.length) { for (const f of fails) console.log('FAIL', f); process.exit(1); }
console.log(`OK: ${D.records.length} records, ${D.dispositions.length} dispositions (${Object.entries(byClass).map(([k, v]) => `${k} ${v}`).join(', ')}), ${P.profiles.length} profiles (differsFromRuntime ${P.profiles.map((p) => p.differsFromRuntime).join('/')}), ${E.escalations.length} escalations; Qing hashes ok; TP-OP-01 15/16/17 ok; ${rtNote}.`);

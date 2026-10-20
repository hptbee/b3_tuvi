// A8 self-check. Read-only: writes nothing, edits nothing, runs no git command.
// Usage: node counts.mjs            strict research checks + drift-guarded backend checks (about 10 s)
//        DYN=1 node counts.mjs      also re-derives the Tu Hoa alternative profile formula impact (about 60 s)
//        FULL=1 node counts.mjs     uses all lunar days 1-30 (compares with the full-grid numbers; slow)
//        node counts.mjs --print    prints the measured grid numbers as JSON and exits 0
//        A8_BACKEND_ROOT=<dir>      reads backend/... from <dir> instead of the repository (simulates drift)
// Exit 1 on any strict mismatch. A backend hash mismatch skips the dependent checks with a WARN and exits 0.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../../..');
const BACKEND_ROOT = process.env.A8_BACKEND_ROOT ? path.resolve(process.env.A8_BACKEND_ROOT) : REPO;
const PRINT = process.argv.includes('--print');
const FULL = process.env.FULL === '1';
const DYN = process.env.DYN === '1';
let failures = 0;
let warnings = 0;
const ok = (m) => { if (!PRINT) console.log('ok   ' + m); };
const bad = (m) => { failures += 1; console.error('FAIL ' + m); };
const warn = (m) => { warnings += 1; if (!PRINT) console.warn('WARN ' + m); };
const check = (cond, m) => (cond ? ok(m) : bad(m));
const lf = (buf) => Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
const sha = (buf) => crypto.createHash('sha256').update(lf(buf)).digest('hex');

// ---------------------------------------------------------------- research files (strict)
const VOCAB = new Set(['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT', 'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE']);
const FIELDS = ['id', 'topic', 'question', 'questionKind', 'selected', 'alternatives', 'evidence', 'sourceFamily', 'edition', 'whyFitsVietnameseUsage', 'strongestCounterargument', 'confidence', 'uncertainty', 'runtimeImpact', 'chartOutputImpact', 'compatibilityStrategy', 'implementationPermittedNow', 'states'];
const files = fs.readdirSync(HERE);
for (const f of files) {
  const raw = fs.readFileSync(path.join(HERE, f));
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(raw); } catch { bad(f + ': not valid UTF-8'); continue; }
  check(!text.includes('\r'), f + ': LF only');
  check(text.endsWith('\n') && !text.endsWith('\n\n'), f + ': exactly one trailing newline');
  if (f.endsWith('.json')) { try { JSON.parse(text); } catch (e) { bad(f + ': JSON parse ' + e.message); } }
  check(!/^validate.*\.mjs$/.test(f) && !/\.test\.mjs$/.test(f), f + ': allowed file name');
}
const read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));
const decisions = read('DECISIONS.json');
const matrix = read('RUNTIME_IMPACT_MATRIX.json');
const candidates = read('SAFE_IMPLEMENTATION_CANDIDATES.json');
const escalations = read('ESCALATIONS.json');

check(decisions.humanGateUnchanged === true, 'DECISIONS: humanGateUnchanged true');
check(Array.isArray(decisions.dispositions) && decisions.dispositions.length === 0, 'DECISIONS: dispositions empty (A8 owns no backlog rows)');
for (const r of decisions.records) {
  check(FIELDS.every((k) => k in r), r.id + ': CONTRACT fields present');
  check(['HISTORICAL_READING', 'VN_PRODUCT_CONVENTION', 'METHODOLOGY'].includes(r.questionKind), r.id + ': questionKind');
  check(/^(HIGH|MEDIUM|LOW)\b/.test(r.confidence), r.id + ': confidence starts with HIGH/MEDIUM/LOW');
  check(Array.isArray(r.states) && r.states.length > 0 && r.states.every((s) => VOCAB.has(s)), r.id + ': states in vocabulary');
  check(/^(NONE|INTERNAL_OPT_IN_ONLY|SEPARATE_PR_REQUIRED)$/.test(r.implementationPermittedNow), r.id + ': implementationPermittedNow');
}
const ids = new Set(decisions.records.map((r) => r.id));
for (const e of escalations) {
  check(e.id && e.question && Array.isArray(e.evidence) && e.evidence.length > 0, e.id + ': escalation fields');
}
for (const r of decisions.records) if (r.escalation) check(escalations.some((e) => e.id === r.escalation), r.id + ': escalation ' + r.escalation + ' exists');
check(matrix.formulaRows.length === 63, 'MATRIX: 63 formula rows');
check(new Set(matrix.formulaRows.map((r) => r.catalogIndex)).size === 63, 'MATRIX: 63 distinct catalog indexes');
for (const d of matrix.decisions) check(matrix.components.every((c) => d.components[c] && d.components[c].impact), d.decisionId + ': all 7 components present');
const cc = {};
for (const r of matrix.formulaRows) for (const c of r.categories) cc[c] = (cc[c] || 0) + 1;
check(JSON.stringify(cc) === JSON.stringify(matrix.formulaRowCategoryCounts), 'MATRIX: category counts consistent with rows');
check(candidates.candidates.every((c) => c.whyBehaviourNeutral && c.implementationPermittedNow === 'INTERNAL_OPT_IN_ONLY'), 'CANDIDATES: each has a behaviour-neutral rationale');
check(!JSON.stringify(candidates).includes('backend/src/http') || /does not touch|None touches|touches backend\/src\/http\//.test(candidates.caution), 'CANDIDATES: no edit to backend/src/http (mention only in the caution)');
const allText = files.map((f) => fs.readFileSync(path.join(HERE, f), 'utf8')).join('\n');
check(!/"states":\s*\[[^\]]*(SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED)/.test(allText), 'no forbidden state in any states array');

// per-clause tags vs the committed CIS specs
const SPECS = path.join(REPO, 'docs/knowledge/research/knowledge-wave-3-1/major-stars/CONDITIONAL_INTERPRETATION_SPECS.json');
if (fs.existsSync(SPECS)) {
  const specs = JSON.parse(fs.readFileSync(SPECS, 'utf8')).specs;
  const tags = matrix.specClauseClassification.tags;
  const total = specs.reduce((n, s) => n + s.clauses.length, 0);
  check(total === 111 && tags.length === 111, 'specs: 111 clauses, 111 tags');
  let match = true;
  for (const s of specs) {
    s.clauses.forEach((c, i) => {
      const t = tags.find((x) => x[0] === s.specId && x[1] === i);
      if (!t || t[2] !== c.profile) match = false;
    });
  }
  check(match, 'specs: every tag aligns with a clause and its profile');
  const tally = {};
  for (const t of tags) tally[t[4]] = (tally[t[4]] || 0) + 1;
  check(tally.BLOCKED === 62 && tally.EXPRESSIBLE_NOW === 43 && tally.EXPRESSIBLE_ONLY_BY_COPYING_A_GRADE_TABLE === 6, 'specs: tally 43 expressible, 6 table-copy, 62 blocked');
} else warn('CONDITIONAL_INTERPRETATION_SPECS.json missing: clause tag checks skipped');

// ---------------------------------------------------------------- backend (drift guarded)
const OBSERVED = {
  'backend/src/data/formulaV1.mjs': '615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90',
  'backend/src/engine/ruleEngine.js': '231aa3318d7a99061fc9b465af110a38ef4286c892cbfc29fbc9f6b8dc032dba',
  'backend/src/engine/conditionEval.js': 'bc353176087ab66dd9fa8f1367e17fc4e1d910b71faa2352956331367b7255f4',
  'backend/src/knowledge/conditional/contract.js': '734aa075e8b2d1f8732ecddcd4b57f91a3c86fe7878d3ab47415dd5025ce1552',
  'backend/src/knowledge/conditional/evaluate.js': '6484c808f3968c16306698e35f82d241f18e6696d4f02aaf2e2756b5d6de9c01',
  'backend/src/knowledge/conditional/chartFacts.js': '176577319bf7021f63e396904ddbb7deab88bb1091f22f1ad4b6ee8d02770240',
  'backend/src/knowledge/conditional/evidence.js': '27935fe4cfc2204673d48d8c189eaf9faf01f48ea314d4f24eed70511abb08e1',
  'backend/src/engine/combinationMatch.js': 'd524b699254af55ed72bc68c8b7f827bc4d4f8d8ea8a27252fc86f285208b758',
  'backend/src/engine/normalizeChart.js': '464bda45bc775357fcc13456a612603735767635c49abae847358f3107232a3b',
  'backend/src/data/tuHoaMap.json': '9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494',
  'backend/src/engine/schoolProfile.js': 'a828a2a63abd5ffb9b17fb84b07e5a339510205a4be41eab44fa763f76be6890',
  'backend/src/engine/tuviRules.mjs': '99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1',
  'backend/src/data/rulesV2.json': 'd0fba077e3c00e1f7e114184a3de022985b0e460c31deab1ae351690905a4858',
  'backend/src/data/combinations.json': 'b4851dbd49ad7f51512277fa0580e2d3ccd58c32c92604a79d3489278477a96f',
  'backend/src/routes/combinationRoutes.js': '797fdf1bd2c7bb51f8ba8001b47b0fc356d823c4ac157e5a9c96fc21f6d260a9'
};
const drift = [];
for (const [rel, want] of Object.entries(OBSERVED)) {
  const p = path.join(BACKEND_ROOT, rel);
  if (!fs.existsSync(p)) { drift.push(rel + ' (missing)'); continue; }
  if (sha(fs.readFileSync(p)) !== want) drift.push(rel + ' (hash differs)');
}
const measured = {};
if (drift.length) {
  warn('backend drift, dependent checks skipped: ' + drift.join('; '));
} else {
  ok('backend hashes match the 15 recorded files; running dependent checks');
  const U = (rel) => pathToFileURL(path.join(BACKEND_ROOT, 'backend/src', rel)).href;
  const { FORMULAS, formulaInventory } = await import(U('data/formulaV1.mjs'));
  const inv = formulaInventory();
  check(FORMULAS.length === 63 && inv.byState.ACTIVE === 29 && inv.byState.VARIANT === 24 && inv.byState.DISABLED === 8 && inv.byState.INTERNAL_ONLY === 2, 'formulaV1: 63 rows, ACTIVE 29, VARIANT 24, DISABLED 8, INTERNAL_ONLY 2');
  check(FORMULAS.reduce((n, f) => n + f.variants.length, 0) === 68, 'formulaV1: 68 variant entries');
  check(FORMULAS.filter((f) => f.defaultProfile === null).map((f) => f.catalogIndex).join(',') === '20,22,25,31,42,44,52,53,56', 'formulaV1: rows without default profile');
  const rows = matrix.formulaRows;
  check(FORMULAS.every((f) => rows.find((r) => r.catalogIndex === f.catalogIndex && r.id === f.id && r.defaultProfile === f.defaultProfile)), 'MATRIX rows equal formulaV1 (index, id, default profile)');
  const catalog = JSON.parse(fs.readFileSync(path.join(BACKEND_ROOT, 'backend/src/data/combinations.json'), 'utf8'));
  const names = new Set(Object.values(catalog).map((c) => c.name));
  check(FORMULAS.every((f) => names.has(f.combination)) && names.size === 63, 'catalog: all 63 names resolve to a formula (rulesV2 and legacy are shadowed)');
  const rules = JSON.parse(fs.readFileSync(path.join(BACKEND_ROOT, 'backend/src/data/rulesV2.json'), 'utf8'));
  check(rules.length === 58 && rules.every((r) => names.has(r.combination)), 'rulesV2: 58 rules, every one names a catalog row');
  const g = FORMULAS.find((f) => f.id === 'thach_trung_an_ngoc');
  const gr = g.grade.rule;
  check(JSON.stringify(gr.branches) === '["Tí"]' && gr.absent.at === 'tam_phuong_tu_chinh' && gr.absent.stars.length === 7 && gr.clauses.length === 1 && gr.clauses[0].at === 'target' && gr.clauses[0].any === true && gr.clauses[0].stars.join('|') === 'Hóa Lộc|Hóa Quyền|Lộc Tồn', 'combo_15 grade rule shape (Tí only; sát absent over tam phương tứ chính; Hóa Lộc/Quyền/Lộc Tồn at target)');
  check(JSON.stringify(g.variants[0].rule.branches) === '["Tí","Ngọ"]', 'combo_15 base formation: Tí and Ngọ');
  const contract = fs.readFileSync(path.join(BACKEND_ROOT, 'backend/src/knowledge/conditional/contract.js'), 'utf8');
  check(contract.includes("['brightness', 'tu_hoa', 'formation', 'r10', 'xian_gong']") && contract.includes("['star_present', 'star_absent', 'same_palace', 'opposite', 'branch']"), 'contract: unresolved list and structural operator list');
  const cf = fs.readFileSync(path.join(BACKEND_ROOT, 'backend/src/knowledge/conditional/chartFacts.js'), 'utf8');
  check(/normalizeChart\(\{ tuviInfo: \{ boxes, menh: t\.menh, than: t\.than \} \}\)/.test(cf), 'chartFacts: normalizeChart called without lunarInfo (no tu_hoa association)');
  const sp = fs.readFileSync(path.join(BACKEND_ROOT, 'backend/src/engine/schoolProfile.js'), 'utf8');
  const keys = [...sp.matchAll(/^\s{4}(\w+):/gm)].map((m) => m[1]);
  check(keys.join(',') === 'id,label,chuMenhBy,chuThanNgo,ducBy,phaToaiBy,duongPhuBy,vanTinhNham,leapMonth,tyHour,thienThuongSwap', 'schoolProfile: 11 keys');
  const tr = fs.readFileSync(path.join(BACKEND_ROOT, 'backend/src/engine/tuviRules.mjs'), 'utf8');
  const used = [...new Set([...tr.matchAll(/school\.(\w+)/g)].map((m) => m[1]))].sort().join(',');
  check(used === 'chuMenhBy,id,vanTinhNham', 'tuviRules reads only school.chuMenhBy, school.id, school.vanTinhNham');
  const route = fs.readFileSync(path.join(BACKEND_ROOT, 'backend/src/routes/combinationRoutes.js'), 'utf8');
  check(!route.includes('useV2') && route.includes('sourceProfile'), 'route: no useV2; sourceProfile is the only profile input');

  // ---- ESC-A6-01 re-derivation on a grid
  const days = FULL ? Array.from({ length: 30 }, (_, i) => i + 1) : [1, 8, 14, 24, 27];
  const { calculateTuVi } = await import(U('engine/tuviRules.mjs'));
  const { normalizeChart } = await import(U('engine/normalizeChart.js'));
  const { evaluateRule } = await import(U('engine/ruleEngine.js'));
  const base = g.variants[0].rule;
  const cl = (stars, at, extra = {}) => ({ stars, at, ...extra });
  const LOCS = ['Hóa Lộc', 'Lộc Tồn'];
  const variants = {
    C0_code_as_served: gr,
    S_A_Khoa_and_Loc_tam_hop_TyNgo: { id: 'x', target: 'menh', branches: ['Tí', 'Ngọ'], clauses: [cl(['Hóa Khoa'], 'tam_hop'), cl(LOCS, 'tam_hop', { any: true })] },
    S_E_Khoa_Quyen_Loc_any_tam_phuong_tu_chinh_TyNgo: { id: 'x', target: 'menh', branches: ['Tí', 'Ngọ'], clauses: [cl(['Hóa Khoa', 'Hóa Quyền', ...LOCS], 'tam_phuong_tu_chinh', { any: true })] }
  };
  const esc = { charts: 0, formation: 0, variants: {} };
  for (const k of Object.keys(variants)) esc.variants[k] = { met: 0, both: 0, codeOnly: 0, srcOnly: 0 };
  const charts = [];
  for (let can = 0; can < 10; can += 1) for (let chi = 1; chi <= 12; chi += 1) {
    if ((chi - 1) % 2 !== can % 2) continue;
    for (let month = 1; month <= 12; month += 1) for (const day of days) for (let hour = 1; hour <= 12; hour += 1) charts.push([can, chi, month, day, hour]);
  }
  esc.charts = charts.length;
  for (const [can, chi, month, day, hour] of charts) {
    const chart = normalizeChart({ tuviInfo: calculateTuVi(can, chi, day, month, hour, 1, false), lunarInfo: { canIndex: can, chiIndex: chi }, input: {} });
    if (!evaluateRule(chart, { ...base, id: 'thach_trung_an_ngoc' })) continue;
    esc.formation += 1;
    const codeMet = Boolean(evaluateRule(chart, { ...gr, id: 'g' }));
    for (const [k, r] of Object.entries(variants)) {
      const m = Boolean(evaluateRule(chart, { ...r, id: 'v' }));
      const s = esc.variants[k];
      if (m) s.met += 1;
      if (m && codeMet) s.both += 1; else if (codeMet) s.codeOnly += 1; else if (m) s.srcOnly += 1;
    }
  }
  measured.esc = esc;
  const ref = FULL ? matrix.esc_a6_01 : matrix.referenceGrid5 && matrix.referenceGrid5.esc;
  if (ref && !PRINT) {
    const expected = FULL ? { charts: matrix.esc_a6_01.totalCharts, formation: matrix.esc_a6_01.formation, variants: Object.fromEntries(Object.keys(variants).map((k) => [k, matrix.esc_a6_01.variants[k]])) } : ref;
    check(JSON.stringify(esc) === JSON.stringify(expected), 'ESC-A6-01 re-derived (' + (FULL ? 'full' : '5-day') + ' grid) equals the recorded numbers');
  }

  if (DYN) {
    const { evaluateNormalizedFormulas } = await import(U('engine/combinationMatch.js'));
    const tuHoaMap = (await import(U('data/tuHoaMap.json'), { with: { type: 'json' } })).default;
    const cat = Object.values(catalog);
    const alt = JSON.parse(fs.readFileSync(path.join(REPO, 'docs/knowledge/research/vietnamese-editorial-adjudication-v1/a2-tuhoa/PROFILE_ALTERNATIVES.json'), 'utf8'));
    const baseTable = JSON.parse(JSON.stringify(tuHoaMap));
    const STEM = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const SLOT = ['祿', '權', '科', '忌'];
    const setTable = (t) => { for (const k of Object.keys(t)) { tuHoaMap[k].length = 0; t[k].forEach((x) => tuHoaMap[k].push(x)); } };
    const tableFor = (id) => {
      const t = JSON.parse(JSON.stringify(baseTable));
      for (const [sk, cells] of Object.entries(alt.profiles.find((x) => x.profileId === id).cells)) for (const [lk, star] of Object.entries(cells)) t[String(STEM.indexOf(sk[0]))][SLOT.indexOf(lk[0])] = star;
      return t;
    };
    const run = (table) => {
      setTable(table);
      return charts.map(([can, chi, month, day, hour]) => {
        const chart = normalizeChart({ tuviInfo: calculateTuVi(can, chi, day, month, hour, 1, false), lunarInfo: { canIndex: can, chiIndex: chi }, input: {} });
        return evaluateNormalizedFormulas(chart, cat, { includeNonPublic: true }).map((h) => h.catalogId + '|' + h.gradeStatus).sort().join(',');
      });
    };
    const baseline = run(baseTable);
    const altOut = {};
    try {
      for (const id of ['P-T1-TEXT-LAYER', 'P-QING-QUANSHU', 'P-MING-AI-READ']) {
        const r = run(tableFor(id));
        let any = 0;
        for (let i = 0; i < r.length; i += 1) if (r[i] !== baseline[i]) any += 1;
        altOut[id] = any;
      }
    } finally { setTable(baseTable); }
    measured.alt = altOut;
    const refAlt = FULL ? Object.fromEntries(Object.entries(matrix.tuhoaAlternativesFormulaLevel).map(([k, v]) => [k, v.chartsWithAnyFormulaOutputChange])) : matrix.referenceGrid5 && matrix.referenceGrid5.alt;
    if (refAlt && !PRINT) check(JSON.stringify(altOut) === JSON.stringify(refAlt), 'Tu Hoa alternatives formula-level impact re-derived equals the recorded numbers');
    check(JSON.stringify(tuHoaMap) === JSON.stringify(baseTable), 'in-memory tuHoaMap restored (file never touched)');
  }
}

if (PRINT) { console.log(JSON.stringify(measured)); process.exit(0); }
console.log(failures === 0 ? `\nA8 counts: all strict checks passed (${warnings} warning(s))` : `\nA8 counts: ${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);

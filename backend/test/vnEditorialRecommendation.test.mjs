// The Vietnamese editorial recommendation is internal research data: it must never change chart output, become a
// default, approve anything or alter the conditional foundation's unsupported operands.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { evaluateRule } from '../src/engine/ruleEngine.js';
import { evaluateNormalizedFormulas } from '../src/engine/combinationMatch.js';
import catalog from '../src/data/combinations.json' with { type: 'json' };
import { FORMULAS } from '../src/data/formulaV1.mjs';
import { getStarById } from '../src/engine/starCatalog.js';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { evaluateInternalCondition } from '../src/knowledge/conditional/evaluate.js';
import { VN_EDITORIAL_RECOMMENDATION as REC, tuHoaTableForProfile, diagnoseEditorialCompatibility } from '../src/knowledge/editorial/vnEditorialRecommendation.js';
import { syntheticChart, condition, profile } from './fixtures/conditionalChart.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = (rel) => JSON.parse(readFileSync(path.join(root, rel), 'utf8'));
const tuHoaMap = json('src/data/tuHoaMap.json');
const starStatus = json('src/data/starStatus.json');
const diagnose = (over = {}) => diagnoseEditorialCompatibility({ tuHoaTable: tuHoaMap, school: DEFAULT_SCHOOL, starStatus, ...over });

// 1. A proposal, frozen, never applied or released.
assert.equal(REC.status, 'AI_PROPOSAL_NOT_APPLIED');
assert.equal(REC.appliedToCalculation, false);
assert.equal(REC.grantsRelease, false);
assert.ok(Object.isFrozen(REC) && Object.isFrozen(REC.tuHoa.recommendedTable[7]) && Object.isFrozen(REC.calendar.tyHour.states));
assert.throws(() => { REC.tuHoa.recommendedProfileId = 'P-QING-QUANSHU'; }, TypeError);

// 2. No production module or script imports it, so no route, engine path or interpretation can pick it up.
const self = path.join(root, 'src', 'knowledge', 'editorial', 'vnEditorialRecommendation.js');
const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = path.join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const importers = [...walk(path.join(root, 'src')), ...walk(path.join(root, 'scripts'))]
    .filter((f) => /\.(m?js|cjs)$/.test(f) && f !== self && /(?:from|import\(|require\()\s*['"][^'"]*editorial\/vnEditorialRecommendation/.test(readFileSync(f, 'utf8')));
assert.deepEqual(importers, []);
assert.equal(DEFAULT_SCHOOL.id, REC.calculation.baselineSchoolId);

// 3. The recommended Tứ Hóa table is stored absolutely and equals the runtime table cell by cell (40/40);
//    the alternatives stay separate and differ only where declared.
const differing = (diag, id) => diag.tuHoa.find((p) => p.profileId === id).differingCells.length;
assert.deepEqual(tuHoaTableForProfile('P-VN-EDITORIAL'), tuHoaMap);
assert.deepEqual(['P-VN-EDITORIAL', 'P-IZTRO-NANPAI', 'P-T1-TEXT-LAYER', 'P-QING-QUANSHU', 'P-MING-AI-READ'].map((id) => differing(diagnose(), id)), [0, 0, 1, 1, 3]);
assert.equal(differing(diagnose({ tuHoaTable: tuHoaTableForProfile('P-QING-QUANSHU') }), 'P-VN-EDITORIAL'), 1, 'a runtime table drifting from the recommendation is detected');
assert.equal(REC.tuHoa.profiles.filter((p) => p.recommended).length, 1);
assert.deepEqual(REC.tuHoa.profiles[0].cellCaveats.map((c) => [c.stemIndex, c.slot, c.states[0]]), [[7, 1, 'INSUFFICIENT_EVIDENCE']]);
const copy = tuHoaTableForProfile('P-QING-QUANSHU');
copy[8][2] = 'mutated';
assert.equal(tuHoaTableForProfile('P-QING-QUANSHU')[8][2], 'Thiên Phủ', 'every call returns a fresh copy');
assert.throws(() => tuHoaTableForProfile('P-UNKNOWN'), /unknown Tứ Hóa profile/);
assert.throws(() => tuHoaTableForProfile('P-SCOPED-QUANSHU'), /unknown Tứ Hóa profile/, 'the scoped mode is not a display table');

// 3b. Calendar conventions copy the research decision states exactly (A9 records), so they cannot drift.
const a9 = JSON.parse(readFileSync(path.join(root, '..', 'docs/knowledge/research/vietnamese-editorial-adjudication-v1/a9-fortune/DECISIONS.json'), 'utf8'));
for (const [key, entry] of Object.entries(REC.calendar)) {
    const record = a9.records.find((r) => r.id === entry.decisionRecord);
    assert.ok(record, `${key}: decision record ${entry.decisionRecord}`);
    assert.deepEqual([...entry.states].sort(), [...record.states].sort(), `${key} states`);
}

// 4. Display scale = runtime brightness codes; no source grade is crosswalked. Baseline means the whole profile, not its id.
assert.deepEqual(diagnose().brightness.outsideDisplayScale, []);
assert.equal(REC.brightness.sourceGradeCrosswalk, false);
assert.equal(diagnose().baselineKept, true);
assert.equal(diagnose().appliedToCalculation, false);
assert.equal(diagnose({ school: { ...DEFAULT_SCHOOL, vanTinhNham: 'dau' } }).baselineKept, false);
assert.equal(diagnose({ school: { id: 'other' } }).baselineKept, false);

// 5. Which school-profile keys actually change a chart (measured by research worker A1), over all 60 stem/branch pairs,
//    ordinary and leap months, so the descriptive/wired split cannot drift silently.
const sample = [];
for (let can = 0; can < 10; can += 1) for (let chi = 1; chi <= 12; chi += 1) {
    if ((chi - 1) % 2 !== can % 2) continue;
    for (const month of [1, 7]) for (const day of [1, 16]) for (const hour of [1, 7, 12]) for (const gender of [0, 1]) for (const leap of [false, true]) sample.push([can, chi, day, month, hour, gender, leap]);
}
const chartOf = ([can, chi, day, month, hour, gender, leap], school) => JSON.stringify(calculateTuVi(can, chi, day, month, hour, gender, leap, school));
const baseline = sample.map((args) => chartOf(args, DEFAULT_SCHOOL));
for (const key of REC.calculation.descriptiveSchoolKeys) {
    const variant = { ...DEFAULT_SCHOOL, [key]: `__variant_${key}` };
    assert.ok(sample.every((args, i) => chartOf(args, variant) === baseline[i]), `${key} is descriptive only`);
}
const wiredVariants = { vanTinhNham: 'dau', chuMenhBy: 'menhChi', luuHaTable: 'b3-legacy-initial' };
for (const key of REC.calculation.wiredSchoolKeys) {
    const variant = { ...DEFAULT_SCHOOL, [key]: wiredVariants[key] };
    assert.ok(sample.some((args, i) => chartOf(args, variant) !== baseline[i]), `${key} is wired`);
}
assert.deepEqual([...REC.calculation.wiredSchoolKeys, ...REC.calculation.descriptiveSchoolKeys].sort(), Object.keys(DEFAULT_SCHOOL).filter((k) => !['id', 'label'].includes(k)).sort());

// 6. Operands the recommendation leaves blocked stay unsupported in the conditional foundation, even behind a successful OR.
const facts = adaptChartFacts(syntheticChart());
for (const operand of [...REC.brightness.blockedOperands, 'tu_hoa', 'r10']) {
    const result = evaluateInternalCondition(condition({ op: 'unresolved', operand }), facts, { profile });
    assert.equal(result.evaluation, 'UNSUPPORTED');
    assert.equal(result.release.allowed, false);
}
const hidden = evaluateInternalCondition(condition({ op: 'or', items: [{ op: 'unresolved', operand: 'tu_hoa' }, { op: 'star_present', target: 'menh', starId: 'tu_vi' }] }), facts, { profile });
assert.equal(hidden.evaluation, 'UNSUPPORTED');

// 7. The catalog Tứ Hóa stars the recommendation lists as runtime-table-bound are real catalog ids.
for (const id of REC.runtimeTableBoundStarIds) assert.ok(getStarById(id), id);

// 8. Pins the served combo_15 grade: a labelled B3 editorial convention encoding the 108s info/227 quý sentence (modern article,
// identity unresolved). It is not a 紫微斗數全書 reading and must never be cited to 卷一 L663. A change in behaviour needs an
// owner decision and a deliberate edit of this pin.
const thachTrung = FORMULAS.find((f) => f.id === 'thach_trung_an_ngoc');
assert.deepEqual(thachTrung.grade, {
    complete: true,
    basis: 'B3_EDITORIAL_CONVENTION',
    sourceProfile: 'modern-108s',
    sourceRef: 'https://www.108s.tw/article/info/227 quý sentence (sprint-9c span sha256 490ffee1…3884)',
    interpretiveChoices: ['同宮加會 = Mệnh palace itself', '煞 = 6 sát incl. Địa Không/Địa Kiếp, plus Hóa Kỵ'],
    rule: { id: 'thach_trung_an_ngoc_grade', target: 'menh', branches: ['Tí'],
        absent: { at: 'tam_phuong_tu_chinh', stars: ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Hóa Kỵ'] },
        clauses: [{ stars: ['Hóa Lộc', 'Hóa Quyền', 'Lộc Tồn'], at: 'target', any: true }] }
});
const gradeOf = ([can, chi, day, month, hour]) => {
    const chart = normalizeChart({ tuviInfo: calculateTuVi(can, chi, day, month, hour, 1, false), lunarInfo: { canIndex: can, chiIndex: chi }, input: {} });
    return [Boolean(evaluateRule(chart, { ...thachTrung.variants[0].rule, id: 'formation' })), Boolean(evaluateRule(chart, { ...thachTrung.grade.rule, id: 'grade' }))];
};
// Full grid (stem × valid year branch × month × day 1–30 × hour, male): 3,600 formation charts, 36 graded met, all stem Quý.
const metInputs = [];
for (const chi of [2, 4, 6, 8, 10, 12]) for (const [month, hour] of [[3, 5], [11, 1]]) for (const day of [14, 24, 27]) metInputs.push([9, chi, day, month, hour]);
assert.equal(metInputs.length, 36);
for (const args of metInputs) assert.deepEqual(gradeOf(args), [true, true], `met at ${args}`);
// Quý charts where the formation holds but the grade does not (the grid has 396 such Quý charts).
for (const args of [[9, 2, 5, 1, 9], [9, 2, 14, 1, 3], [9, 2, 15, 1, 9], [9, 2, 24, 1, 3], [9, 2, 25, 1, 9], [9, 2, 27, 1, 3], [9, 2, 5, 2, 10], [9, 2, 14, 2, 4]]) {
    assert.deepEqual(gradeOf(args), [true, false], `formation without grade at ${args}`);
}
// SC-03 / SC-05 (R3 CORRECTION_PROPOSAL §2) pin the two structural exclusions: Tân by the sát gate, Hóa outside Mệnh.
assert.deepEqual(gradeOf([7, 2, 6, 3, 5]), [true, false], 'SC-03 Tân Tí: Hóa Lộc in Mệnh but Đà La/Hóa Kỵ in tam phương tứ chính');
assert.deepEqual(gradeOf([6, 1, 8, 7, 9]), [true, false], 'SC-05 Canh Tí: Hóa Lộc/Lộc Tồn only outside Mệnh');
// Served outcome unchanged by the label: the real matcher still reports met on all 36 pinned inputs and not_met on the negatives.
const servedGrade = ([can, chi, day, month, hour]) => {
    const chart = normalizeChart({ tuviInfo: calculateTuVi(can, chi, day, month, hour, 1, false), lunarInfo: { canIndex: can, chiIndex: chi }, input: {} });
    return evaluateNormalizedFormulas(chart, catalog, { includeNonPublic: true }).find((m) => m.name === 'Thạch Trung Ẩn Ngọc')?.gradeStatus;
};
for (const args of metInputs) assert.equal(servedGrade(args), 'met', `served met at ${args}`);
for (const args of [[9, 2, 5, 1, 9], [7, 2, 6, 3, 5], [6, 1, 8, 7, 9]]) assert.equal(servedGrade(args), 'not_met', `served not_met at ${args}`);

console.log('vnEditorialRecommendation tests passed');

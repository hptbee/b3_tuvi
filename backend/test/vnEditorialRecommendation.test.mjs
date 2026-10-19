// The Vietnamese editorial recommendation is internal research data: it must never change chart output, become a
// default, approve anything or alter the conditional foundation's unsupported operands.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { evaluateInternalCondition } from '../src/knowledge/conditional/evaluate.js';
import {
    VN_EDITORIAL_RECOMMENDATION as REC, tuHoaTableForProfile, findRuntimeTableBoundOperands, diagnoseEditorialCompatibility
} from '../src/knowledge/editorial/vnEditorialRecommendation.js';
import { syntheticChart, condition, profile } from './fixtures/conditionalChart.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = (rel) => JSON.parse(readFileSync(path.join(root, rel), 'utf8'));
const tuHoaMap = json('src/data/tuHoaMap.json');
const starStatus = json('src/data/starStatus.json');

// 1. A proposal, frozen, never applied or released.
assert.equal(REC.status, 'AI_PROPOSAL_NOT_APPLIED');
assert.equal(REC.appliedToCalculation, false);
assert.equal(REC.grantsRelease, false);
assert.ok(Object.isFrozen(REC) && Object.isFrozen(REC.tuHoa.profiles[0].overrides) && Object.isFrozen(REC.calendar.leapMonth));
assert.throws(() => { REC.tuHoa.recommendedProfileId = 'P-QING-QUANSHU'; }, TypeError);

// 2. No production module imports it, so no route, engine path or interpretation can pick it up as a default.
const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = path.join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const importers = walk(path.join(root, 'src')).filter((f) => /\.(m?js)$/.test(f) && !f.includes(`${path.sep}editorial${path.sep}`))
    .filter((f) => /editorial\/vnEditorialRecommendation/.test(readFileSync(f, 'utf8')));
assert.deepEqual(importers, []);
assert.equal(DEFAULT_SCHOOL.id, REC.calculation.baselineSchoolId);

// 3. Tứ Hóa profiles stay separate. The recommended profile equals the runtime table; alternatives differ only where declared.
const differing = (id) => diagnoseEditorialCompatibility({ tuHoaTable: tuHoaMap, school: DEFAULT_SCHOOL, starStatus })
    .tuHoa.find((p) => p.profileId === id).differingCells.length;
assert.deepEqual(tuHoaTableForProfile(tuHoaMap, REC.tuHoa.recommendedProfileId), tuHoaMap);
assert.deepEqual(['P-VN-EDITORIAL', 'P-IZTRO-NANPAI', 'P-T1-TEXT-LAYER', 'P-QING-QUANSHU', 'P-MING-AI-READ'].map(differing), [0, 0, 1, 1, 3]);
assert.equal(REC.tuHoa.profiles.filter((p) => p.recommended).length, 1);
const before = JSON.stringify(tuHoaMap);
const qing = tuHoaTableForProfile(tuHoaMap, 'P-QING-QUANSHU');
assert.equal(qing[8][2], 'Thiên Phủ');
assert.equal(JSON.stringify(tuHoaMap), before, 'the runtime table is never mutated');
assert.deepEqual(tuHoaTableForProfile(tuHoaMap, 'P-QING-QUANSHU'), qing, 'deterministic');
assert.throws(() => tuHoaTableForProfile(tuHoaMap, 'P-UNKNOWN'), /unknown Tứ Hóa profile/);

// 4. The display scale is exactly the runtime brightness codes; no source grade is crosswalked into it.
const diag = diagnoseEditorialCompatibility({ tuHoaTable: tuHoaMap, school: DEFAULT_SCHOOL, starStatus });
assert.deepEqual(diag.brightness.outsideDisplayScale, []);
assert.equal(diag.baselineKept, true);
assert.equal(diag.appliedToCalculation, false);
assert.equal(REC.brightness.sourceGradeCrosswalk, false);
assert.equal(diagnoseEditorialCompatibility({ tuHoaTable: tuHoaMap, school: { id: 'other' }, starStatus }).baselineKept, false);

// 5. Which school-profile keys actually change a chart (measured by research worker A1; pinned here so docs cannot drift).
const sample = [];
for (let can = 0; can < 10; can += 1) for (const month of [1, 6, 11]) for (const day of [1, 15, 29]) for (const hour of [1, 4, 7, 12]) for (const gender of [0, 1]) {
    sample.push([can, (can % 2) + 2 * (can % 6), day, month, hour, gender]);
}
const chartOf = (args, school) => JSON.stringify(calculateTuVi(...args, false, school));
for (const key of REC.calculation.descriptiveSchoolKeys) {
    const variant = { ...DEFAULT_SCHOOL, [key]: `__variant_${key}` };
    assert.ok(sample.every((args) => chartOf(args, variant) === chartOf(args, DEFAULT_SCHOOL)), `${key} is descriptive only`);
}
const wiredVariants = { vanTinhNham: 'dau', chuMenhBy: 'menhChi' };
for (const key of REC.calculation.wiredSchoolKeys) {
    const variant = { ...DEFAULT_SCHOOL, [key]: wiredVariants[key] };
    assert.ok(sample.some((args) => chartOf(args, variant) !== chartOf(args, DEFAULT_SCHOOL)), `${key} is wired`);
}
assert.deepEqual([...REC.calculation.wiredSchoolKeys, ...REC.calculation.descriptiveSchoolKeys].sort(), Object.keys(DEFAULT_SCHOOL).filter((k) => !['id', 'label'].includes(k)).sort());

// 6. Operands the recommendation leaves blocked stay unsupported in the conditional foundation.
const facts = adaptChartFacts(syntheticChart());
for (const operand of [...REC.brightness.blockedOperands, 'tu_hoa', 'r10']) {
    const result = evaluateInternalCondition(condition({ op: 'unresolved', operand }), facts, { profile });
    assert.equal(result.evaluation, 'UNSUPPORTED');
    assert.equal(result.release.allowed, false);
}

// 7. Catalog Tứ Hóa stars follow the runtime table, so a source-scoped candidate must not use them as operands.
const expr = { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: 'thien_phu' }, { op: 'not', item: { op: 'same_palace', target: 'menh', starIds: ['hoa_khoa', 'ta_phu'] } }] };
assert.deepEqual(findRuntimeTableBoundOperands(expr), [{ path: '$.items[1].item', op: 'same_palace', starId: 'hoa_khoa' }]);
assert.deepEqual(findRuntimeTableBoundOperands({ op: 'star_present', target: 'menh', starId: 'thien_phu' }), []);
assert.deepEqual(findRuntimeTableBoundOperands(null), []);

console.log('vnEditorialRecommendation tests passed');

// Contextual resolver leaves: birth_stem, tu_hoa (school-aware), brightness (blocked). Spec:
// docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §3. Expected Tu Hoa outcomes come from an independent oracle
// that reads the research matrix (docs/knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json) and the
// engine table directly; the module's committed tables are the code under test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THIEN_CAN } from '../src/engine/constants.js';
import { getStarById, resolveStar } from '../src/engine/starCatalog.js';
import { evaluateSemanticCondition, factsForChart } from '../src/knowledge/semantics/condition.js';
import {
    BRIGHTNESS_GRADES, CONTEXTUAL_LEAF_OPS, HOA_SLOTS, REGISTERED_TU_HOA_TABLES, chartContextOf, isValidContextualLeaf, makeLeafContext, validateSchoolTables
} from '../src/knowledge/semantics/contextualLeaves.js';
import { castChart } from '../scripts/semanticDiagnosticsReport.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('../', import.meta.url)), '..');
const readText = (rel) => readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n?/g, '\n');
const MATRIX_REL = 'docs/knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json';
const MATRIX = JSON.parse(readText(MATRIX_REL));
const ENGINE = JSON.parse(readText('backend/src/data/tuHoaMap.json'));
const TABLES_FILE = JSON.parse(readText('backend/src/knowledge/semantics/profiles/tu-hoa-school-tables.v1.json'));
const clone = (v) => JSON.parse(JSON.stringify(v));
const idOf = (name) => { const r = resolveStar(name); assert.equal(r.canonicalName, name); return r.starId; };

// Oracle: the carriers of (stem, slot) in every registered profile, read from the matrix and the engine table.
const ORACLE_PROFILES = ['MING_W1_AI', 'QING_WS2', 'T1_TANBIEN', 'IZTRO_DOC'];
function oracleCarriers(stemIndex, slot) {
    const row = MATRIX.rows.find((r) => r.vi === THIEN_CAN[stemIndex]);
    return [idOf(ENGINE[String(stemIndex)][slot]), ...ORACLE_PROFILES.map((p) => idOf(row.profiles[p].stars[slot]))];
}
function oracle(stemIndex, slot, starId, inTarget) {
    if (!inTarget) return 'NO_MATCH';
    const carriers = oracleCarriers(stemIndex, slot);
    if (carriers.every((c) => c === starId)) return 'MATCH';
    if (carriers.every((c) => c !== starId)) return 'NO_MATCH';
    return 'UNRESOLVED';
}

const CHART = castChart({ year: 1990, month: 3, day: 15, hour: 6, gender: 1 });
const FACTS = factsForChart(CHART);
const palaceOf = (chart, starId) => chart.palaces.find((p) => p.stars.some((s) => s.starId === starId))?.functionId ?? null;
const ctxFor = (stemIndex) => chartContextOf({ lunar: { canIndex: stemIndex, canName: THIEN_CAN[stemIndex] } });
function run(node, context, facts = FACTS) {
    const leaf = makeLeafContext(context);
    const r = evaluateSemanticCondition(node, facts, leaf.ctx);
    return { ...r, details: leaf.details };
}

test('registered tables: engine table first, then the four research profiles; data equals the matrix and the engine table', () => {
    assert.deepEqual(REGISTERED_TU_HOA_TABLES.map((t) => t.tableId), ['RUNTIME_ENGINE', ...ORACLE_PROFILES]);
    assert.ok(Object.isFrozen(REGISTERED_TU_HOA_TABLES) && Object.isFrozen(REGISTERED_TU_HOA_TABLES[1].rows.Canh));
    THIEN_CAN.forEach((stem, i) => {
        assert.deepEqual(REGISTERED_TU_HOA_TABLES[0].rows[stem], ENGINE[String(i)].map(idOf), `engine ${stem}`);
        const row = MATRIX.rows.find((r) => r.vi === stem);
        for (const [k, p] of ORACLE_PROFILES.entries()) assert.deepEqual(REGISTERED_TU_HOA_TABLES[k + 1].rows[stem], row.profiles[p].stars.map(idOf), `${p} ${stem}`);
    });
    // Provenance pins the matrix by LF sha256 and keeps every row locator.
    assert.equal(TABLES_FILE.matrixRef.file, MATRIX_REL);
    assert.equal(TABLES_FILE.matrixRef.lfSha256, createHash('sha256').update(readText(MATRIX_REL)).digest('hex'));
    for (const t of TABLES_FILE.tables) assert.deepEqual(t.provenance.locators, MATRIX.rows.map((r) => r.profiles[t.tableId].source.locator));
    assert.equal(TABLES_FILE.status, 'RESEARCH_TABLES_NO_PROFILE_CHOSEN');
    // The four disputed cells of the matrix are exactly the cells where the registered tables disagree.
    const disagree = [];
    THIEN_CAN.forEach((stem, i) => HOA_SLOTS.forEach((slot, s) => { if (new Set(REGISTERED_TU_HOA_TABLES.map((t) => t.rows[stem][s])).size > 1) disagree.push(`${stem}:${slot}`); }));
    assert.deepEqual(disagree, ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen', 'Nhâm:hoa_khoa']);
    assert.equal(MATRIX.differingCells.length, 4);
});

test('engine association agrees with the engine table on cohort charts (sanity of the stem fact)', () => {
    for (const input of [{ year: 1984, month: 2, day: 15, hour: 0, gender: 1 }, { year: 1990, month: 3, day: 15, hour: 6, gender: 1 }, { year: 1995, month: 11, day: 15, hour: 18, gender: -1 }]) {
        const chart = castChart(input);
        const ctx = chartContextOf(chart);
        assert.equal(ctx.stemStatus, 'KNOWN');
        const table = REGISTERED_TU_HOA_TABLES[0].rows[ctx.stem];
        for (const [s, hoa] of HOA_SLOTS.entries()) {
            const inst = chart.palaces.flatMap((p) => p.stars).find((x) => x.starId === hoa);
            assert.equal(inst.association.sourceStarId, table[s], `${input.year} ${hoa}`);
        }
    }
});

test('birth_stem: every stem matches itself and nothing else', () => {
    THIEN_CAN.forEach((stem, i) => {
        for (const other of THIEN_CAN) {
            const r = run({ op: 'birth_stem', stems: [other] }, ctxFor(i));
            assert.equal(r.status, other === stem ? 'MATCH' : 'NO_MATCH', `${stem} vs ${other}`);
            assert.equal(r.details[0].code, other === stem ? 'BIRTH_STEM_MATCH' : 'BIRTH_STEM_NOT_IN_SET');
        }
        assert.equal(run({ op: 'birth_stem', stems: [...THIEN_CAN] }, ctxFor(i)).status, 'MATCH');
    });
    // The real chart stem is read from lunar.canIndex.
    assert.equal(run({ op: 'birth_stem', stems: [THIEN_CAN[CHART.lunar.canIndex]] }, chartContextOf(CHART)).status, 'MATCH');
});

test('birth_stem: a missing or inconsistent stem is UNRESOLVED, never guessed', () => {
    const missing = [null, {}, { lunar: null }, { lunar: {} }, { lunar: { canIndex: null } }, { lunar: { canIndex: 10 } }, { lunar: { canIndex: -1 } }, { lunar: { canIndex: '3' } }, { lunar: { canIndex: 2.5 } }];
    for (const chart of missing) {
        const ctx = chartContextOf(chart);
        assert.equal(ctx.stemStatus, 'MISSING', JSON.stringify(chart));
        const r = run({ op: 'birth_stem', stems: [...THIEN_CAN] }, ctx);
        assert.equal(r.status, 'UNRESOLVED');
        assert.equal(r.details[0].code, 'BIRTH_STEM_MISSING');
    }
    const inconsistent = chartContextOf({ lunar: { canIndex: 0, canName: 'Ất' } });
    assert.equal(inconsistent.stemStatus, 'INCONSISTENT');
    assert.equal(run({ op: 'birth_stem', stems: ['Giáp', 'Ất'] }, inconsistent).details[0].code, 'BIRTH_STEM_INCONSISTENT');
    // A getter on lunar is never invoked.
    const getter = { get lunar() { throw new Error('getter invoked'); } };
    assert.equal(chartContextOf(getter).stemStatus, 'MISSING');
    assert.equal(run({ op: 'birth_stem', stems: ['Giáp'] }, undefined).status, 'UNRESOLVED');
});

test('tu_hoa: every stem x slot x hóa-capable star equals the independent oracle (MATCH / NO_MATCH / UNRESOLVED)', () => {
    const capable = [...new Set(REGISTERED_TU_HOA_TABLES.flatMap((t) => Object.values(t.rows).flat()))].sort();
    assert.equal(capable.length, 17, '14 main stars less That Sat, plus Xuong, Khuc, Ta, Huu');
    const counts = { MATCH: 0, NO_MATCH: 0, UNRESOLVED: 0 };
    THIEN_CAN.forEach((stem, i) => {
        for (const [s, hoa] of HOA_SLOTS.entries()) {
            for (const star of capable) {
                const home = palaceOf(CHART, star);
                assert.ok(home, `${star} placed`);
                for (const target of [home, home === 'menh' ? 'tai_bach' : 'menh']) {
                    const r = run({ op: 'tu_hoa', target, star, hoa }, ctxFor(i));
                    const want = oracle(i, s, star, target === home);
                    assert.equal(r.status, want, `${stem} ${hoa} ${star} @${target}`);
                    counts[want]++;
                    if (want === 'UNRESOLVED') {
                        assert.equal(r.details[0].code, 'TU_HOA_SCHOOL_VARIANT');
                        assert.deepEqual(r.reasons, ['RESOLVER_UNRESOLVED']);
                    }
                }
            }
        }
    });
    assert.equal(counts.MATCH, 36, 'one MATCH per cell on which every table agrees (40 - 4 disputed)');
    assert.equal(counts.UNRESOLVED, 8, 'each disputed cell gives a variant UNRESOLVED for both of its readings');
});

test('tu_hoa: the four disputed cells, by name', () => {
    const at = (stemName, hoa, star) => run({ op: 'tu_hoa', target: palaceOf(CHART, star), star, hoa }, ctxFor(THIEN_CAN.indexOf(stemName)));
    for (const [stemName, hoa, star] of [['Canh', 'hoa_khoa', 'thai_am'], ['Canh', 'hoa_khoa', 'thien_dong'], ['Canh', 'hoa_ky', 'thien_dong'], ['Canh', 'hoa_ky', 'thien_tuong'],
        ['Tân', 'hoa_quyen', 'thai_duong'], ['Tân', 'hoa_quyen', 'thien_luong'], ['Nhâm', 'hoa_khoa', 'ta_phu'], ['Nhâm', 'hoa_khoa', 'thien_phu']]) {
        const r = at(stemName, hoa, star);
        assert.equal(r.status, 'UNRESOLVED', `${stemName} ${hoa} ${star}`);
        assert.equal(r.details[0].code, 'TU_HOA_SCHOOL_VARIANT');
        assert.ok(Object.values(r.details[0].outcomes).includes('MATCH') && Object.values(r.details[0].outcomes).includes('NO_MATCH'));
    }
    // Agreed cells of the same stems stay determinate.
    assert.equal(at('Canh', 'hoa_loc', 'thai_duong').status, 'MATCH');
    assert.equal(at('Nhâm', 'hoa_quyen', 'tu_vi').status, 'MATCH');
    assert.equal(at('Giáp', 'hoa_loc', 'liem_trinh').status, 'MATCH');
    assert.equal(at('Giáp', 'hoa_loc', 'tu_vi').status, 'NO_MATCH');
    // A variant cell is never MATCH under negation either.
    assert.equal(run({ op: 'not', item: { op: 'tu_hoa', target: palaceOf(CHART, 'thai_am'), star: 'thai_am', hoa: 'hoa_khoa' } }, ctxFor(6)).status, 'UNRESOLVED');
});

test('tu_hoa: a missing stem, a missing star or forged facts are UNRESOLVED', () => {
    const node = { op: 'tu_hoa', target: palaceOf(CHART, 'liem_trinh'), star: 'liem_trinh', hoa: 'hoa_loc' };
    assert.equal(run(node, chartContextOf({})).details[0].code, 'BIRTH_STEM_MISSING');
    assert.equal(run(node, chartContextOf({})).status, 'UNRESOLVED');
    // Star removed from the chart: STAR_MISSING (the leaf never infers a placement).
    const without = clone(CHART);
    for (const p of without.palaces) p.stars = p.stars.filter((s) => s.starId !== 'van_xuong');
    const r = run({ op: 'tu_hoa', target: 'menh', star: 'van_xuong', hoa: 'hoa_khoa' }, ctxFor(2), factsForChart(without));
    assert.equal(r.status, 'UNRESOLVED');
    assert.equal(r.details[0].code, 'STAR_MISSING');
    // Forged or failure facts snapshots.
    const forged = { formatVersion: 'b3.chart-facts/1', ok: true, reasonCodes: [], palaces: FACTS.palaces };
    for (const facts of [forged, factsForChart({}), factsForChart(null)]) {
        const x = run(node, ctxFor(0), facts);
        assert.equal(x.status, 'UNRESOLVED');
    }
    assert.equal(run(node, ctxFor(0), forged).details[0].code, 'CHART_FACTS_MISSING');
});

test('brightness: always UNRESOLVED; the unapproved engine grade is named, never evaluated; Kleene stays bounded', () => {
    const tuViHome = palaceOf(CHART, 'tu_vi');
    const grade = CHART.palaces.find((p) => p.functionId === tuViHome).stars.find((s) => s.starId === 'tu_vi').brightness;
    for (const grades of [[grade], BRIGHTNESS_GRADES.filter((g) => g !== grade), [...BRIGHTNESS_GRADES]]) {
        const r = run({ op: 'brightness', target: tuViHome, star: 'tu_vi', grades }, ctxFor(0));
        assert.equal(r.status, 'UNRESOLVED');
        assert.equal(r.details[0].code, 'BRIGHTNESS_UNAPPROVED');
        assert.equal(r.details[0].unapprovedEngineGrade, grade);
    }
    const b = { op: 'brightness', target: tuViHome, star: 'tu_vi', grades: ['M'] };
    const absent = { op: 'star_present', target: tuViHome, starId: 'no_such' };
    assert.equal(run({ op: 'and', items: [{ op: 'star_absent', target: tuViHome, starId: 'tu_vi' }, b] }, ctxFor(0)).status, 'NO_MATCH');
    assert.equal(run({ op: 'or', items: [{ op: 'star_present', target: tuViHome, starId: 'tu_vi' }, b] }, ctxFor(0)).status, 'MATCH');
    assert.equal(run({ op: 'and', items: [{ op: 'star_present', target: tuViHome, starId: 'tu_vi' }, b] }, ctxFor(0)).status, 'UNRESOLVED');
    assert.equal(run(absent, ctxFor(0)).status, 'UNRESOLVED', 'an invalid built-in leaf fails the whole tree');
    // Without the contextual resolvers the engine still blocks brightness and tu_hoa (condition.js unchanged).
    assert.deepEqual(evaluateSemanticCondition(b, FACTS).unresolved.map((u) => u.reason), ['BLOCKED_OPERATOR']);
    assert.deepEqual(evaluateSemanticCondition({ op: 'birth_stem', stems: ['Giáp'] }, FACTS).unresolved.map((u) => u.reason), ['UNKNOWN_OPERATOR']);
});

test('malformed leaves: validators reject them and the resolvers answer UNRESOLVED INVALID_LEAF without throwing', () => {
    const home = palaceOf(CHART, 'tu_vi');
    const valid = [
        { op: 'birth_stem', stems: ['Giáp'] }, { op: 'birth_stem', stems: [...THIEN_CAN] },
        { op: 'tu_hoa', target: 'menh', star: 'tu_vi', hoa: 'hoa_khoa' }, { op: 'tu_hoa', target: 'tai_bach', star: 'ta_phu', hoa: 'hoa_khoa' },
        { op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['M', 'V'] }
    ];
    for (const n of valid) assert.equal(isValidContextualLeaf(n), true, JSON.stringify(n));
    const invalid = [
        { op: 'birth_stem', stems: [] }, { op: 'birth_stem', stems: ['Giap'] }, { op: 'birth_stem', stems: ['Giáp', 'Giáp'] }, { op: 'birth_stem', stems: 'Giáp' },
        { op: 'birth_stem', stems: [...THIEN_CAN, 'Giáp'] }, { op: 'birth_stem', stems: ['Giáp'], extra: 1 }, { op: 'birth_stem' },
        { op: 'tu_hoa', target: 'menh', star: 'tu_vi', hoa: 'loc' }, { op: 'tu_hoa', target: 'than', star: 'tu_vi', hoa: 'hoa_loc' },
        { op: 'tu_hoa', target: 'menh', star: 'thien_khoi', hoa: 'hoa_loc' }, { op: 'tu_hoa', target: 'menh', star: 'tuan', hoa: 'hoa_loc' },
        { op: 'tu_hoa', target: 'menh', star: 'Tử Vi', hoa: 'hoa_loc' }, { op: 'tu_hoa', target: 'menh', star: 'tu_vi' },
        { op: 'brightness', target: 'menh', star: 'tu_vi', grades: [] }, { op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['X'] },
        { op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['M', 'M'] }, { op: 'brightness', target: 'menh', star: 'tu_vi' },
        null, 'birth_stem', { op: 'marker' }
    ];
    for (const n of invalid) {
        assert.equal(isValidContextualLeaf(n), false, JSON.stringify(n));
        if (n && typeof n === 'object' && CONTEXTUAL_LEAF_OPS.includes(n.op)) {
            const r = run(n, ctxFor(0));
            assert.equal(r.status, 'UNRESOLVED', JSON.stringify(n));
            assert.equal(r.details[0].code, 'INVALID_LEAF');
        }
    }
    // Direct calls with hostile values never throw.
    const { ctx } = makeLeafContext(ctxFor(0));
    const hostile = { get op() { throw new Error('getter'); } };
    for (const op of CONTEXTUAL_LEAF_OPS) for (const n of [null, undefined, 7, hostile, new Proxy({}, {})]) {
        assert.doesNotThrow(() => assert.equal(ctx.resolvers[op](n, FACTS, { path: '$' }), 'UNRESOLVED'));
    }
    assert.ok(home);
    // Over-long lists are bounded by the validators (10 stems, 5 grades).
    assert.equal(isValidContextualLeaf({ op: 'brightness', target: 'menh', star: 'tu_vi', grades: [...BRIGHTNESS_GRADES, 'M'] }), false);
});

test('native_sex: input.gender (1 nam, -1 nữ) first, amDuong when the input has none; missing or conflicting is UNRESOLVED', () => {
    const sex = (chart) => { const c = chartContextOf(chart); return [c.sexStatus, c.sex, c.sexSource]; };
    const leaf = (s, chart) => { const r = run({ op: 'native_sex', sex: s }, chartContextOf(chart)); return [r.status, r.details[0].code]; };
    // The chart builder's two records of the gender.
    assert.deepEqual(sex({ input: { gender: 1 } }), ['KNOWN', 'male', 'input.gender']);
    assert.deepEqual(sex({ input: { gender: -1 }, amDuong: 'Dương Nữ' }), ['KNOWN', 'female', 'input.gender']);
    assert.deepEqual(sex({ input: { gender: null }, amDuong: 'Âm Nam' }), ['KNOWN', 'male', 'amDuong']);
    assert.deepEqual(sex({ input: {}, amDuong: 'Dương Nữ' }), ['KNOWN', 'female', 'amDuong']);
    // Missing, unrecognised or conflicting: never guessed.
    for (const chart of [null, {}, { input: {} }, { input: { gender: 0 } }, { input: { gender: '1' } }, { input: { gender: 'male' }, amDuong: 'Dương Nam' }, { amDuong: 'Dương' }, { amDuong: 'Nam' }, { amDuong: 7 }]) {
        assert.equal(chartContextOf(chart).sexStatus, 'MISSING', JSON.stringify(chart));
        assert.deepEqual(leaf('male', chart), ['UNRESOLVED', 'NATIVE_SEX_MISSING'], JSON.stringify(chart));
    }
    assert.deepEqual(sex({ input: { gender: 1 }, amDuong: 'Âm Nữ' }), ['INCONSISTENT', null, null]);
    assert.deepEqual(leaf('female', { input: { gender: 1 }, amDuong: 'Âm Nữ' }), ['UNRESOLVED', 'NATIVE_SEX_INCONSISTENT']);
    // MATCH for the native's own sex, NO_MATCH for the other.
    assert.deepEqual(leaf('male', { input: { gender: 1 } }), ['MATCH', 'NATIVE_SEX_MATCH']);
    assert.deepEqual(leaf('female', { input: { gender: 1 } }), ['NO_MATCH', 'NATIVE_SEX_OTHER']);
    // Real charts: the cohort path passes the gender to calculateTuVi only (input {}), so amDuong carries it.
    for (const gender of [1, -1]) {
        const chart = castChart({ year: 1990, month: 3, day: 15, hour: 6, gender });
        assert.equal(chart.input.gender, null);
        assert.deepEqual(sex(chart), ['KNOWN', gender === 1 ? 'male' : 'female', 'amDuong']);
        assert.equal(run({ op: 'native_sex', sex: gender === 1 ? 'male' : 'female' }, chartContextOf(chart)).status, 'MATCH');
    }
    // Strict grammar; a hostile chart never invokes a getter.
    for (const n of [{ op: 'native_sex', sex: 'Nam' }, { op: 'native_sex', sex: 1 }, { op: 'native_sex' }, { op: 'native_sex', sex: 'male', extra: 1 }]) assert.equal(isValidContextualLeaf(n), false, JSON.stringify(n));
    assert.equal(isValidContextualLeaf({ op: 'native_sex', sex: 'female' }), true);
    assert.equal(chartContextOf({ get input() { throw new Error('getter invoked'); } }).sexStatus, 'MISSING');
    // Kleene: a missing sex in an `and` with a failing branch is still NO_MATCH (a determinate conjunct decides).
    assert.equal(run({ op: 'and', items: [{ op: 'native_sex', sex: 'male' }, { op: 'birth_stem', stems: ['Ất'] }] }, chartContextOf({ lunar: { canIndex: 0, canName: 'Giáp' } })).status, 'NO_MATCH');
    // Without the contextual resolvers the engine rejects the leaf (the domain grammar is unchanged).
    assert.notEqual(evaluateSemanticCondition({ op: 'native_sex', sex: 'male' }, FACTS).status, 'MATCH');
});

test('school tables validator: strict and fail closed', () => {
    assert.equal(validateSchoolTables(TABLES_FILE).ok, true);
    const bad = [];
    const mut = (f) => { const d = clone(TABLES_FILE); f(d); bad.push(d); };
    mut((d) => { d.status = 'APPROVED'; });
    mut((d) => { d.schema = 'x'; });
    mut((d) => { delete d.tables[0].rows['Quý']; });
    mut((d) => { d.tables[0].rows['Giáp'][0] = 'no_such_star'; });
    mut((d) => { d.tables[0].rows['Giáp'] = d.tables[0].rows['Giáp'].slice(0, 3); });
    mut((d) => { d.tables[0].rows['Giáp'][1] = d.tables[0].rows['Giáp'][0]; });
    mut((d) => { d.tables[1].tableId = d.tables[0].tableId; });
    mut((d) => { d.tables[0].tableId = 'RUNTIME_ENGINE'; });
    mut((d) => { d.slots = ['hoa_loc', 'hoa_quyen', 'hoa_ky', 'hoa_khoa']; });
    mut((d) => { d.tables[0].provenance.locators.pop(); });
    mut((d) => { d.tables[0].extra = 1; });
    mut((d) => { d.matrixRef.file = '../../etc/passwd'; });
    mut((d) => { d.authority = 'approved'; });
    for (const d of bad) assert.equal(validateSchoolTables(d).ok, false, JSON.stringify(d).slice(0, 80));
    assert.equal(validateSchoolTables(new Proxy(clone(TABLES_FILE), {})).ok, false);
    assert.equal(validateSchoolTables(null).ok, false);
    // A supplied table list is honoured (two agreeing tables make a determinate answer).
    const engineOnly = [REGISTERED_TU_HOA_TABLES[0]];
    const leaf = makeLeafContext(ctxFor(6), { tables: engineOnly });
    const r = evaluateSemanticCondition({ op: 'tu_hoa', target: palaceOf(CHART, 'thai_am'), star: 'thai_am', hoa: 'hoa_khoa' }, FACTS, leaf.ctx);
    assert.equal(r.status, 'MATCH', 'the engine table alone has no variant');
    assert.ok(getStarById('thien_tuong'));
});

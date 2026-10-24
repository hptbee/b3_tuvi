// Contextual resolver leaves (internal only, not wired). Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §3
//
// Four leaves that the contextual star profile registers through `ctx.resolvers` of the Semantic Engine
// (condition.js core unchanged):
//   birth_stem { stems: [THIEN_CAN names] }      natal year stem in the set
//   tu_hoa     { target, star, hoa }             `star` carries `hoa` and sits in palace `target`, checked against
//                                                every registered Tu Hoa school table for the natal stem
//   brightness { target, star, grades }          always UNRESOLVED (no approved brightness profile, decision v1-018);
//                                                the detail may name the engine's unapproved grade
//   native_sex { sex: male | female }            the native's sex (男命 / 女命 verses); a missing or unrecognised
//                                                gender is UNRESOLVED, never guessed (chartContextOf)
// Every leaf is strict (exact keys, catalog ids, bounded lists) and fail-closed: a malformed leaf, a missing stem,
// a missing star, forged facts or a school-table disagreement are UNRESOLVED, never MATCH. A leaf answers with a
// status string only (the engine contract); its reason code and evidence go to a per-evaluation detail list.
//
// The school tables are the engine table (backend/src/data/tuHoaMap.json, read live) plus the research tables in
// profiles/tu-hoa-school-tables.v1.json (encoded from the wave-3 Tu Hoa variant matrix, with provenance). No table
// is chosen: where the tables disagree on the outcome, the leaf abstains (TU_HOA_SCHOOL_VARIANT).
import engineTuHoa from '../../data/tuHoaMap.json' with { type: 'json' };
import schoolTablesDoc from './profiles/tu-hoa-school-tables.v1.json' with { type: 'json' };
import { THIEN_CAN } from '../../engine/constants.js';
import { getStarById, resolveStar } from '../../engine/starCatalog.js';
import { getPalaceById } from '../../engine/palaceCatalog.js';
import { normalizedFacts } from '../conditional/chartFacts.js';
import { isPlainRecord, ownData, snapshotData } from './plainSnapshot.js';

export const CONTEXTUAL_LEAF_VERSION = 'contextual-leaves/v2';
export const SCHOOL_TABLES_SCHEMA = 'tu-hoa-school-tables/v1';
export const CONTEXTUAL_LEAF_OPS = Object.freeze(['birth_stem', 'tu_hoa', 'brightness', 'native_sex']);
export const HOA_SLOTS = Object.freeze(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
export const BRIGHTNESS_GRADES = Object.freeze(['M', 'V', 'Đ', 'B', 'H']);
/** The native's sex as the 男命 / 女命 verses name it (native_sex leaf). */
export const NATIVE_SEXES = Object.freeze(['male', 'female']);
/** Leaf detail codes (the engine itself only sees MATCH / NO_MATCH / UNRESOLVED). */
export const LEAF_CODES = Object.freeze(['BIRTH_STEM_MATCH', 'BIRTH_STEM_NOT_IN_SET', 'BIRTH_STEM_MISSING', 'BIRTH_STEM_INCONSISTENT',
    'TU_HOA_ALL_TABLES_AGREE', 'TU_HOA_SCHOOL_VARIANT', 'STAR_MISSING', 'CHART_FACTS_MISSING', 'BRIGHTNESS_UNAPPROVED',
    'NATIVE_SEX_MATCH', 'NATIVE_SEX_OTHER', 'NATIVE_SEX_MISSING', 'NATIVE_SEX_INCONSISTENT', 'INVALID_LEAF']);

const MATCH = 'MATCH';
const NO_MATCH = 'NO_MATCH';
const UNRESOLVED = 'UNRESOLVED';
const STAR_ID = /^[a-z][a-z0-9_]{1,47}$/;

const exactKeys = (v, keys) => isPlainRecord(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
const isStarId = (v) => typeof v === 'string' && STAR_ID.test(v) && getStarById(v) !== null && getStarById(v)?.category !== 'marker';
const isFunctionPalace = (v) => typeof v === 'string' && getPalaceById(v)?.kind === 'function';
const uniqueList = (v, min, max, ok) => Array.isArray(v) && v.length >= min && v.length <= max && new Set(v).size === v.length && v.every(ok);

function deepFreeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
}

// ---------------------------------------------------------------- school tables

/**
 * Validate a school-tables document (schema tu-hoa-school-tables/v1). Strict: exact keys, ten stems in THIEN_CAN order,
 * four catalog star ids per stem, unique table ids, a provenance record per table. Returns { ok, errors, tables }
 * where `tables` is a deep-frozen list [{ tableId, rows: { stemName: [4 star ids] } }] (research tables only).
 */
export function validateSchoolTables(raw) {
    const snap = snapshotData(raw, { nodes: 4096, depth: 8, string: 1024 });
    if (!snap.ok) return { ok: false, errors: ['tables must be bounded plain data'], tables: null };
    const d = snap.value;
    const errors = [];
    if (!exactKeys(d, ['schema', 'status', 'authority', 'matrixRef', 'slots', 'stems', 'engineTable', 'tables'])) return { ok: false, errors: ['unexpected top-level keys'], tables: null };
    if (d.schema !== SCHOOL_TABLES_SCHEMA) errors.push(`schema must be ${SCHOOL_TABLES_SCHEMA}`);
    if (d.status !== 'RESEARCH_TABLES_NO_PROFILE_CHOSEN') errors.push('status must be RESEARCH_TABLES_NO_PROFILE_CHOSEN (no table is chosen)');
    if (typeof d.authority !== 'string' || !/not an approval/i.test(d.authority) || !/publication or release grant/i.test(d.authority)) errors.push('authority must state it is not an approval nor a publication or release grant');
    if (!exactKeys(d.matrixRef, ['file', 'lfSha256']) || typeof d.matrixRef.file !== 'string' || !/^docs\/knowledge\/[A-Za-z0-9._\/-]+\.json$/.test(d.matrixRef.file) || !/^[0-9a-f]{64}$/.test(d.matrixRef.lfSha256 ?? '')) errors.push('matrixRef must be {file under docs/knowledge, lfSha256}');
    if (JSON.stringify(d.slots) !== JSON.stringify(HOA_SLOTS)) errors.push(`slots must be ${HOA_SLOTS.join(',')}`);
    if (JSON.stringify(d.stems) !== JSON.stringify(THIEN_CAN)) errors.push('stems must be THIEN_CAN in order');
    if (!exactKeys(d.engineTable, ['tableId', 'file', 'encoding']) || d.engineTable.tableId !== 'RUNTIME_ENGINE' || d.engineTable.file !== 'backend/src/data/tuHoaMap.json') errors.push('engineTable must name RUNTIME_ENGINE at backend/src/data/tuHoaMap.json');
    const ids = new Set();
    if (!Array.isArray(d.tables) || d.tables.length < 1 || d.tables.length > 16) errors.push('tables must be 1..16');
    else d.tables.forEach((t, i) => {
        const at = `tables[${i}]`;
        if (!exactKeys(t, ['tableId', 'provenance', 'rows'])) { errors.push(`${at}: keys must be tableId,provenance,rows`); return; }
        if (typeof t.tableId !== 'string' || !/^[A-Z][A-Z0-9_]{2,31}$/.test(t.tableId) || t.tableId === 'RUNTIME_ENGINE' || ids.has(t.tableId)) errors.push(`${at}: tableId must be a unique UPPER_CASE id`);
        ids.add(t.tableId);
        const p = t.provenance;
        // Row locators may repeat (one source line can carry several stems).
        if (!exactKeys(p, ['witness', 'description', 'verification', 'humanVerificationRef', 'matrixProfile', 'locators']) || typeof p.witness !== 'string' || typeof p.verification !== 'string'
            || p.matrixProfile !== t.tableId || !Array.isArray(p.locators) || p.locators.length !== 10 || !p.locators.every((l) => typeof l === 'string' && l.length > 0)) {
            errors.push(`${at}: provenance must name witness, verification, its matrix profile and ten row locators`);
        }
        if (!exactKeys(t.rows, THIEN_CAN)) { errors.push(`${at}: rows must have exactly the ten stems`); return; }
        for (const stem of THIEN_CAN) {
            if (!uniqueList(t.rows[stem], 4, 4, isStarId)) errors.push(`${at}.rows.${stem}: four distinct catalog star ids`);
        }
    });
    if (errors.length) return { ok: false, errors, tables: null };
    return { ok: true, errors: [], tables: deepFreeze(d.tables.map((t) => ({ tableId: t.tableId, rows: t.rows }))) };
}

/** The engine table as star ids. Throws at import if a name in tuHoaMap.json is not an exact catalog name. */
function engineTable() {
    const rows = {};
    THIEN_CAN.forEach((stem, i) => {
        const names = engineTuHoa[String(i)];
        if (!Array.isArray(names) || names.length !== 4) throw new Error(`tuHoaMap.json: stem ${i} missing`);
        rows[stem] = names.map((n) => {
            const r = resolveStar(n);
            if (r.status !== 'known' || r.canonicalName !== n) throw new Error(`tuHoaMap.json: unknown star ${n}`);
            return r.starId;
        });
    });
    return { tableId: 'RUNTIME_ENGINE', rows };
}

function registeredTables() {
    const v = validateSchoolTables(schoolTablesDoc);
    if (!v.ok) throw new Error(`invalid committed school tables: ${v.errors.join('; ')}`);
    return deepFreeze([engineTable(), ...v.tables]);
}

/** Engine table first, then the research tables in file order. Frozen. */
export const REGISTERED_TU_HOA_TABLES = registeredTables();
/** Every star id that carries some hóa in some registered table for some stem (the tu_hoa leaf accepts only these). */
const HOA_CAPABLE = new Set(REGISTERED_TU_HOA_TABLES.flatMap((t) => Object.values(t.rows).flat()));

// ---------------------------------------------------------------- leaf grammar

const VALIDATORS = Object.freeze({
    birth_stem: (n) => exactKeys(n, ['op', 'stems']) && n.op === 'birth_stem' && uniqueList(n.stems, 1, 10, (s) => typeof s === 'string' && THIEN_CAN.includes(s)),
    tu_hoa: (n) => exactKeys(n, ['op', 'target', 'star', 'hoa']) && n.op === 'tu_hoa' && isFunctionPalace(n.target) && isStarId(n.star) && HOA_CAPABLE.has(n.star) && HOA_SLOTS.includes(n.hoa),
    brightness: (n) => exactKeys(n, ['op', 'target', 'star', 'grades']) && n.op === 'brightness' && isFunctionPalace(n.target) && isStarId(n.star)
        && uniqueList(n.grades, 1, 5, (g) => BRIGHTNESS_GRADES.includes(g)),
    native_sex: (n) => exactKeys(n, ['op', 'sex']) && n.op === 'native_sex' && NATIVE_SEXES.includes(n.sex)
});

/** Map op -> validator(node) => boolean, for the shared tree validator (CANDIDATE_CORE.treeProblems). */
export const CONTEXTUAL_LEAF_VALIDATORS = new Map(Object.entries(VALIDATORS));
Object.freeze(CONTEXTUAL_LEAF_VALIDATORS);

/** Bounded plain copy of a leaf (no getters, Proxies or cycles), or null. Every leaf is read only through this copy. */
function leafCopy(node) {
    const s = snapshotData(node, { nodes: 64, depth: 3, keys: 16, string: 128 });
    return s.ok && isPlainRecord(s.value) ? s.value : null;
}

export function isValidContextualLeaf(node) {
    const n = leafCopy(node);
    if (!n || typeof n.op !== 'string' || !Object.hasOwn(VALIDATORS, n.op)) return false;
    try { return VALIDATORS[n.op](n) === true; } catch { return false; }
}

// ---------------------------------------------------------------- chart context

/**
 * Natal stem facts from a normalized chart that the caller has ALREADY snapshotted (plain data). The stem is
 * `lunar.canIndex` (0..9, the engine's own fact); `lunar.canName`, when present, must agree. Missing gives
 * MISSING, disagreement INCONSISTENT; neither is ever guessed.
 */
export function chartContextOf(chart) {
    return deepFreeze({ ...stemOf(chart), ...nativeSexOf(chart) });
}

function stemOf(chart) {
    const lunar = isPlainRecord(chart) ? ownData(chart, 'lunar').value : undefined;
    if (!isPlainRecord(lunar)) return { stem: null, stemStatus: 'MISSING' };
    const index = ownData(lunar, 'canIndex').value;
    const name = ownData(lunar, 'canName').value;
    if (!Number.isInteger(index) || index < 0 || index > 9) return { stem: null, stemStatus: 'MISSING' };
    if (name !== undefined && name !== null && name !== THIEN_CAN[index]) return { stem: null, stemStatus: 'INCONSISTENT' };
    return { stem: THIEN_CAN[index], stemStatus: 'KNOWN' };
}

/**
 * The native's sex from a normalized chart (already snapshotted). The chart builder records it twice:
 * `input.gender` (the request value: 1 nam, -1 nữ; chartInput.js) and `amDuong` ("Dương Nam" / "Âm Nữ", built by
 * calculateTuVi from the same gender). `input.gender` is authoritative when present; a chart cast without it (the
 * engineering cohort passes the gender to calculateTuVi only) falls back to `amDuong`. A value outside 1 / -1, an
 * unreadable amDuong, or the two disagreeing gives MISSING or INCONSISTENT: never guessed.
 */
function nativeSexOf(chart) {
    if (!isPlainRecord(chart)) return { sex: null, sexStatus: 'MISSING', sexSource: null };
    const input = ownData(chart, 'input').value;
    const gender = isPlainRecord(input) ? ownData(input, 'gender').value : undefined;
    const amDuong = ownData(chart, 'amDuong').value;
    const fromInput = gender === 1 ? 'male' : gender === -1 ? 'female' : null;
    const m = typeof amDuong === 'string' ? /^(?:Dương|Âm) (Nam|Nữ)$/u.exec(amDuong.normalize('NFC').trim()) : null;
    const fromAmDuong = m ? (m[1] === 'Nam' ? 'male' : 'female') : null;
    if (gender !== undefined && gender !== null && fromInput === null) return { sex: null, sexStatus: 'MISSING', sexSource: null };
    if (fromInput && fromAmDuong && fromInput !== fromAmDuong) return { sex: null, sexStatus: 'INCONSISTENT', sexSource: null };
    if (fromInput) return { sex: fromInput, sexStatus: 'KNOWN', sexSource: 'input.gender' };
    if (fromAmDuong) return { sex: fromAmDuong, sexStatus: 'KNOWN', sexSource: 'amDuong' };
    return { sex: null, sexStatus: 'MISSING', sexSource: null };
}

// ---------------------------------------------------------------- resolvers

/** Palace function id holding `starId` in the trusted normalized chart behind `facts`, or null / undefined (no facts). */
function placement(facts, starId) {
    const chart = facts && typeof facts === 'object' ? normalizedFacts(facts) : null;
    if (!chart) return { chart: null, functionId: undefined, instance: null };
    for (const p of chart.palaces) {
        const s = p.stars.find((x) => x.starId === starId);
        if (s) return { chart, functionId: p.functionId, instance: s };
    }
    return { chart, functionId: null, instance: null };
}

/**
 * Fresh resolver set for ONE condition evaluation. `context` comes from chartContextOf; `tables` defaults to the
 * registered tables (tests may pass another validated list). Returns { ctx, details } where ctx is passed to
 * evaluateSemanticCondition and `details` collects { path, op, status, code, ... } per leaf call, in call order.
 */
export function makeLeafContext(context, { tables = REGISTERED_TU_HOA_TABLES } = {}) {
    const details = [];
    const stem = context && context.stemStatus === 'KNOWN' ? context.stem : null;
    const stemStatus = context?.stemStatus === 'INCONSISTENT' ? 'INCONSISTENT' : stem ? 'KNOWN' : 'MISSING';
    const sex = context && context.sexStatus === 'KNOWN' && NATIVE_SEXES.includes(context.sex) ? context.sex : null;
    const sexStatus = context?.sexStatus === 'INCONSISTENT' ? 'INCONSISTENT' : sex ? 'KNOWN' : 'MISSING';
    const sexSource = sex ? context.sexSource ?? null : null;
    const note = (info, status, code, extra = {}) => {
        const path = ownData(info, 'path').value;
        details.push({ path: typeof path === 'string' ? path : null, status, code, ...extra });
        return status;
    };
    // Each resolver reads a bounded copy of its leaf; a malformed or hostile leaf is UNRESOLVED (INVALID_LEAF), never a throw.
    const guarded = (op, body) => (raw, facts, info) => {
        const node = leafCopy(raw);
        if (!node || !VALIDATORS[op](node)) return note(info, UNRESOLVED, 'INVALID_LEAF', { op });
        try { return body(node, facts, info); } catch { return note(info, UNRESOLVED, 'INVALID_LEAF', { op }); }
    };
    const resolvers = {
        birth_stem: guarded('birth_stem', (node, facts, info) => {
            if (stemStatus !== 'KNOWN') return note(info, UNRESOLVED, stemStatus === 'INCONSISTENT' ? 'BIRTH_STEM_INCONSISTENT' : 'BIRTH_STEM_MISSING', { op: 'birth_stem' });
            const hit = node.stems.includes(stem);
            return note(info, hit ? MATCH : NO_MATCH, hit ? 'BIRTH_STEM_MATCH' : 'BIRTH_STEM_NOT_IN_SET', { op: 'birth_stem', stem });
        }),
        tu_hoa: guarded('tu_hoa', (node, facts, info) => {
            const where = placement(facts, node.star);
            if (!where.chart) return note(info, UNRESOLVED, 'CHART_FACTS_MISSING', { op: 'tu_hoa' });
            if (stemStatus !== 'KNOWN') return note(info, UNRESOLVED, stemStatus === 'INCONSISTENT' ? 'BIRTH_STEM_INCONSISTENT' : 'BIRTH_STEM_MISSING', { op: 'tu_hoa' });
            if (where.functionId === null) return note(info, UNRESOLVED, 'STAR_MISSING', { op: 'tu_hoa', star: node.star });
            const slot = HOA_SLOTS.indexOf(node.hoa);
            const inTarget = where.functionId === node.target;
            // Outcome per table: the hóa attaches to the palace that holds the listed star (matrix calculationVsMeaning).
            const outcomes = {};
            for (const t of tables) outcomes[t.tableId] = t.rows[stem][slot] === node.star && inTarget ? MATCH : NO_MATCH;
            const values = new Set(Object.values(outcomes));
            const carriers = [...new Set(tables.map((t) => t.rows[stem][slot]))].sort();
            if (values.size !== 1) return note(info, UNRESOLVED, 'TU_HOA_SCHOOL_VARIANT', { op: 'tu_hoa', stem, hoa: node.hoa, outcomes, carriers });
            return note(info, [...values][0], 'TU_HOA_ALL_TABLES_AGREE', { op: 'tu_hoa', stem, hoa: node.hoa, tables: Object.keys(outcomes).length, carriers });
        }),
        brightness: guarded('brightness', (node, facts, info) => {
            const where = placement(facts, node.star);
            const grade = where.instance && where.functionId === node.target && typeof where.instance.brightness === 'string' ? where.instance.brightness : null;
            // Never evaluated: no brightness profile is approved. The engine grade is named as an unapproved fact only.
            return note(info, UNRESOLVED, 'BRIGHTNESS_UNAPPROVED', { op: 'brightness', unapprovedEngineGrade: grade });
        }),
        native_sex: guarded('native_sex', (node, facts, info) => {
            if (sexStatus !== 'KNOWN') return note(info, UNRESOLVED, sexStatus === 'INCONSISTENT' ? 'NATIVE_SEX_INCONSISTENT' : 'NATIVE_SEX_MISSING', { op: 'native_sex' });
            const hit = node.sex === sex;
            return note(info, hit ? MATCH : NO_MATCH, hit ? 'NATIVE_SEX_MATCH' : 'NATIVE_SEX_OTHER', { op: 'native_sex', sex, source: sexSource });
        })
    };
    return { ctx: Object.freeze({ resolvers: Object.freeze(resolvers) }), details };
}

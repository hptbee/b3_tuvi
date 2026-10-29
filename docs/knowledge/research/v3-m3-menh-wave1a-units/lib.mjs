// Evaluation library for the v3-m3-menh-wave1a-units packet. Pure functions over the units document plus a read-only
// engine cast. No file is written. Used by validate-menh-wave1a.mjs and its tests.
//
// - castChart: the production path (convertB3 -> calculateTuVi -> normalizeChart), read-only, as the Ref001 packet
//   tools/verify-lib.mjs does. Placements are engine output (F-01 open): an ENGINE_CAST witness is not an
//   independent golden.
// - Trees are evaluated with the resolver's per-entry evaluator (evaluateContextualEntry), three-valued.
// - Contract §7.1 is applied in full: row 2 (condition NO_MATCH), row 3 (an exclusion MATCH wins over an UNRESOLVED
//   condition), rows 4-5 (fail closed), the anchor invariant (the host must be in Mệnh), row 6 (a LIVE_PEER relation
//   of this packet whose peer is MATCH or UNRESOLVED gives CONTESTED), rows 7-8 (decisive convention, §7.2).
// - Decisive conventions come from every recorded alternative of the unit (generated or hand-written in units.mjs).
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);
const { convertB3 } = await imp('backend/src/calendar/b3Calendar.js');
const { calculateTuVi } = await imp('backend/src/engine/tuviRules.mjs');
const { normalizeChart } = await imp('backend/src/engine/normalizeChart.js');
const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
const { evaluateContextualEntry } = await imp('backend/src/knowledge/semantics/contextualProfile.js');
const { CANDIDATE_CORE } = await imp('backend/src/knowledge/semantics/candidateProfile.js');
const { chartContextOf } = await imp('backend/src/knowledge/semantics/contextualLeaves.js');

export const RESULTS = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'EXCLUDED', 'UNRESOLVED', 'DOES_NOT_APPLY'];
export const BRANCHES = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

export function castChart(I) {
    const conv = convertB3({ day: I.day, month: I.month, year: I.year });
    if (!conv.ok) throw new Error(`convertB3 rejected ${JSON.stringify(I)}`);
    const ld = conv.lunar;
    const chart = normalizeChart({ tuviInfo: calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(I.hour), I.gender, ld.isLeapMonth), lunarInfo: ld, input: { name: '', day: I.day, month: I.month, year: I.year, hour: I.hour, gender: I.gender } });
    return { chart, calendar: conv.calendar };
}

const palaceOf = (chart, fid) => chart.palaces.find((p) => p.functionId === fid);
const OPPOSITE = (b) => (b + 6) % 12;
const zoneBranches = (b) => [b, (b + 4) % 12, (b + 8) % 12, OPPOSITE(b)];
// Observed chart facts recorded with each witness (and re-derived by the validator). `stars` lists every star id of a
// palace, including the drawn Tứ Hóa stars (category tu_hoa), as the chart carries them.
export function chartFacts(chart, calendar, watch = []) {
    const menh = palaceOf(chart, 'menh');
    const bIdx = BRANCHES.indexOf(menh.branchName);
    const byBranch = (b) => chart.palaces.find((p) => p.branchName === BRANCHES[b]);
    const main = (p) => p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
    const where = (id) => chart.palaces.filter((p) => p.stars.some((s) => s.starId === id)).map((p) => p.functionId).sort();
    const zone = zoneBranches(bIdx).map(byBranch);
    return {
        calendarCertainty: calendar.certainty,
        lunar: { year: `${chart.lunar.canName} ${chart.lunar.chiName}`, month: chart.lunar.lunarMonth, day: chart.lunar.lunarDay, leap: chart.lunar.isLeapMonth },
        birthStem: chart.lunar.canName, yearBranch: chart.lunar.chiName, sex: chart.input.gender === 1 ? 'male' : chart.input.gender === -1 ? 'female' : null,
        menh: { branch: menh.branchName, main: main(menh), isBodyPalace: Boolean(menh.isThan) },
        opposite: { functionId: byBranch(OPPOSITE(bIdx)).functionId, branch: BRANCHES[OPPOSITE(bIdx)], main: main(byBranch(OPPOSITE(bIdx))) },
        watched: Object.fromEntries([...new Set(watch)].sort().map((id) => [id, { palaces: where(id), inMenh: menh.stars.some((s) => s.starId === id), inZone: zone.some((p) => p.stars.some((s) => s.starId === id)) }]))
    };
}

export function evaluator(chart) {
    const factsOf = CANDIDATE_CORE.chartFactsReader(chart);
    const context = chartContextOf(chart);
    return (tree) => {
        if (!tree) return null;
        const r = evaluateContextualEntry({ entryId: 'm3w1a', condition: tree, exclusion: null, enabled: true }, factsOf, context);
        if (!['MATCH', 'NO_MATCH', 'UNRESOLVED'].includes(r.result)) throw new Error(`evaluator returned ${r.result} for ${JSON.stringify(tree).slice(0, 200)}`);
        // A grammar or limit problem makes the evaluator fail closed (UNRESOLVED) without evaluating: never accept that.
        const bad = r.reasons.filter((x) => /TREE_LIMIT|INVALID_LEAF|INVALID_INPUT|MALFORMED_NODE|UNKNOWN_OPERATOR|BLOCKED_OPERATOR|CHART_UNREADABLE/.test(x));
        if (bad.length) throw new Error(`evaluator rejected the tree (${bad.join(', ')}): ${JSON.stringify(tree).slice(0, 200)}`);
        return r.result;
    };
}

// Contract §7.1 rows 2-5 and the anchor invariant. Returns MATCH for rows 6-8 (peers and conventions are applied later).
export function core(status, u, condition, exclusion) {
    const c = status(condition), x = status(exclusion);
    if (c === 'NO_MATCH') return 'DOES_NOT_APPLY';
    if (x === 'MATCH') return 'EXCLUDED';
    if (c === 'UNRESOLVED' || x === 'UNRESOLVED') return 'UNRESOLVED';
    if (status({ op: 'star_present', target: 'menh', starId: u.starId }) !== 'MATCH') return 'UNRESOLVED';
    return 'MATCH';
}
const live = (r) => r === 'MATCH' || r === 'UNRESOLVED';

// Evaluate every unit of `doc` on one chart. Returns a function unitId -> evaluation.
export function evaluateOnChart(doc, chart) {
    const status = evaluator(chart);
    const cores = new Map(doc.units.map((u) => [u.unitId, core(status, u, u.condition, u.exclusion)]));
    const peersOf = (id) => doc.relations.filter((r) => r.peerEffect === 'LIVE_PEER' && (r.left === id || r.right === id))
        .map((r) => (r.left === id ? r.right : r.left)).filter((p) => cores.has(p));
    const finish = (u, c, decisive) => (c !== 'MATCH' ? c : peersOf(u.unitId).some((p) => live(cores.get(p))) ? 'CONTESTED' : decisive.length ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES');
    return (u) => {
        const baseCore = cores.get(u.unitId);
        const alternatives = {};
        const decisive = new Set();
        for (const a of u.alternatives) {
            const altCore = core(status, u, Object.hasOwn(a, 'condition') ? a.condition : u.condition, Object.hasOwn(a, 'exclusion') ? a.exclusion : u.exclusion);
            const altResult = finish(u, altCore, []);
            alternatives[`${a.convention}/${a.alternative}@${a.side}:${a.path}`] = altResult;
            // A school-rule alternative (SCH.*: a D-1 / D-3 table switch) is recorded but is not a decisive convention (§7.2 covers PROJECT_CONVENTION nodes).
            if (altCore !== baseCore && !a.convention.startsWith('SCH.')) decisive.add(a.convention);
        }
        const dec = [...decisive].sort();
        return { result: finish(u, baseCore, dec), decisive: dec, condition: status(u.condition), exclusion: u.exclusion ? status(u.exclusion) : null,
            livePeers: peersOf(u.unitId).filter((p) => live(cores.get(p))).sort(), alternatives };
    };
}

// requiredFacts (declarative; every key is checked, an unknown key is an error):
//   palaces: [{ palace, branch?, branchIn?, branchNotIn?, main? (exact main-star set), mainHas?, mainLacks?, mainCountMin?,
//               has?, lacks?, lacksAny? (at least one of these absent) }]
//   sex, stemIn, yearBranch, yearBranchNot, bodyPalace ('menh' | 'not_menh'),
//   oppositeHas, oppositeLacks (the palace opposite Mệnh), zoneHas, zoneLacks, zoneHasAny, zoneLacksAny,
//   zoneCountMin / zoneCountMax { ids, n } (zone = Mệnh, its trines and its opposite palace), menhLacksAny.
const REQ_KEYS = new Set(['palaces', 'sex', 'stemIn', 'yearBranch', 'yearBranchNot', 'bodyPalace', 'oppositeHas', 'oppositeLacks', 'zoneHas', 'zoneLacks', 'zoneHasAny', 'zoneLacksAny', 'zoneCountMin', 'zoneCountMax', 'menhLacksAny']);
const PALACE_KEYS = new Set(['palace', 'branch', 'branchIn', 'branchNotIn', 'main', 'mainHas', 'mainLacks', 'mainCountMin', 'has', 'lacks', 'lacksAny']);
export function factProblems(chart, req = {}) {
    const out = [];
    for (const k of Object.keys(req)) if (!REQ_KEYS.has(k)) out.push(`unknown requiredFacts key ${k}`);
    const has = (p, s) => p.stars.some((x) => x.starId === s);
    for (const f of req.palaces || []) {
        for (const k of Object.keys(f)) if (!PALACE_KEYS.has(k)) out.push(`unknown palace requirement ${k}`);
        const p = palaceOf(chart, f.palace);
        if (!p) { out.push(`${f.palace}: no such palace`); continue; }
        if (f.branch && p.branchName !== f.branch) out.push(`${f.palace} at ${p.branchName}, expected ${f.branch}`);
        if (f.branchIn && !f.branchIn.includes(p.branchName)) out.push(`${f.palace} at ${p.branchName}, expected one of ${f.branchIn}`);
        if (f.branchNotIn && f.branchNotIn.includes(p.branchName)) out.push(`${f.palace} at ${p.branchName}, expected none of ${f.branchNotIn}`);
        const main = p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
        if (f.main && main.join() !== [...f.main].sort().join()) out.push(`${f.palace} main ${main}, expected ${f.main}`);
        for (const s of f.mainHas || []) if (!main.includes(s)) out.push(`${f.palace} main lacks ${s}`);
        for (const s of f.mainLacks || []) if (main.includes(s)) out.push(`${f.palace} main has ${s}`);
        if (f.mainCountMin && main.length < f.mainCountMin) out.push(`${f.palace} has ${main.length} main stars, expected at least ${f.mainCountMin}`);
        for (const s of f.has || []) if (!has(p, s)) out.push(`${f.palace} lacks ${s}`);
        for (const s of f.lacks || []) if (has(p, s)) out.push(`${f.palace} has ${s}`);
        if (f.lacksAny && f.lacksAny.every((s) => has(p, s))) out.push(`${f.palace} has all of ${f.lacksAny}`);
    }
    const menh = palaceOf(chart, 'menh');
    const b = BRANCHES.indexOf(menh.branchName);
    const opp = chart.palaces.find((p) => p.branchName === BRANCHES[OPPOSITE(b)]);
    const zone = zoneBranches(b).map((x) => chart.palaces.find((p) => p.branchName === BRANCHES[x]));
    const inZone = (s) => zone.some((p) => has(p, s));
    const sexOf = chart.input.gender === 1 ? 'male' : chart.input.gender === -1 ? 'female' : null;
    if (req.sex && req.sex !== sexOf) out.push(`sex ${sexOf}, expected ${req.sex}`);
    if (req.stemIn && !req.stemIn.includes(chart.lunar.canName)) out.push(`birth stem ${chart.lunar.canName}, expected one of ${req.stemIn}`);
    if (req.yearBranch && req.yearBranch !== chart.lunar.chiName) out.push(`year branch ${chart.lunar.chiName}, expected ${req.yearBranch}`);
    if (req.yearBranchNot && req.yearBranchNot === chart.lunar.chiName) out.push(`year branch ${chart.lunar.chiName}, expected another`);
    if (req.bodyPalace === 'menh' && !menh.isThan) out.push('the body palace is not Mệnh');
    if (req.bodyPalace === 'not_menh' && menh.isThan) out.push('the body palace is Mệnh');
    for (const s of req.oppositeHas || []) if (!has(opp, s)) out.push(`opposite lacks ${s}`);
    for (const s of req.oppositeLacks || []) if (has(opp, s)) out.push(`opposite has ${s}`);
    for (const s of req.zoneHas || []) if (!inZone(s)) out.push(`zone lacks ${s}`);
    for (const s of req.zoneLacks || []) if (inZone(s)) out.push(`zone has ${s}`);
    if (req.zoneHasAny && !req.zoneHasAny.some(inZone)) out.push(`zone has none of ${req.zoneHasAny}`);
    if (req.zoneLacksAny && req.zoneLacksAny.every(inZone)) out.push(`zone has all of ${req.zoneLacksAny}`);
    if (req.menhLacksAny && req.menhLacksAny.every((s) => has(menh, s))) out.push(`Mệnh has all of ${req.menhLacksAny}`);
    const count = (ids) => ids.filter(inZone).length;
    if (req.zoneCountMin && count(req.zoneCountMin.ids) < req.zoneCountMin.n) out.push(`zone holds ${count(req.zoneCountMin.ids)} of ${req.zoneCountMin.ids}, expected at least ${req.zoneCountMin.n}`);
    if (req.zoneCountMax && count(req.zoneCountMax.ids) > req.zoneCountMax.n) out.push(`zone holds ${count(req.zoneCountMax.ids)} of ${req.zoneCountMax.ids}, expected at most ${req.zoneCountMax.n}`);
    return out;
}

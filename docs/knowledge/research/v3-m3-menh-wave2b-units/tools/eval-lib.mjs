// Engine evaluation library for wave2b-units.json (M3 Mệnh wave 2b: Liêm Trinh, Thất Sát). Evidence tool, read-only:
// it imports the production calendar, chart engine and per-entry leaf evaluator and writes nothing itself.
//
// Semantics (contract §7.1 / §7.2, mirroring v3-p2-ref001-star-specs/tools/verify-lib.mjs):
//  - every condition and exclusion tree is evaluated with the resolver's per-entry evaluator (evaluateContextualEntry);
//  - the transformed-operand guard (D-3): a leaf whose operand is a Tứ Hóa star id (catalog category tu_hoa, e.g.
//    hoa_ky) is UNRESOLVED (TU_HOA_BINDING_UNRESOLVED), as in the V3 /3 executor (p2ExecutionPlan.transformedDependency);
//  - row 2 NO_MATCH -> DOES_NOT_APPLY; row 3 exclusion MATCH -> EXCLUDED (beats an UNRESOLVED condition); rows 4-5
//    UNRESOLVED; the anchor invariant (host star present) holds before any positive result;
//  - CONTESTED when a LIVE_PEER relation's other side is live (MATCH or UNRESOLVED core) on the same chart. Internal
//    peers are units of this packet; an external peer is a clause of another cell, evaluated through the literal
//    condition recorded in the relation (that cell has no unit yet);
//  - a decisive convention is one whose recorded alternative changes the core result (§7.2); the decisive set is
//    reported for every result.
// ENGINE_CAST witnesses: placements come from the production engine (not independently audited; F-01 open).
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..', '..');
const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);
const { convertB3 } = await imp('backend/src/calendar/b3Calendar.js');
const { calculateTuVi } = await imp('backend/src/engine/tuviRules.mjs');
const { normalizeChart } = await imp('backend/src/engine/normalizeChart.js');
const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
const { evaluateContextualEntry } = await imp('backend/src/knowledge/semantics/contextualProfile.js');
const { CANDIDATE_CORE } = await imp('backend/src/knowledge/semantics/candidateProfile.js');
const { chartContextOf } = await imp('backend/src/knowledge/semantics/contextualLeaves.js');
const { getStarById } = await imp('backend/src/engine/starCatalog.js');
const { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS, tuHoaCarrier } = await imp('backend/src/knowledge/tuHoa/tuHoaProfiles.js');

export const RESULTS = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'EXCLUDED', 'UNRESOLVED', 'DOES_NOT_APPLY'];

/** Cast a chart from a birth input {day, month, year, hour, gender (1 male, -1 female)}; returns { chart, certainty }. */
export function castChart(I) {
    const conv = convertB3({ day: I.day, month: I.month, year: I.year });
    if (!conv.ok) throw new Error(`calendar: ${conv.code}`);
    const ld = conv.lunar;
    const chart = normalizeChart({ tuviInfo: calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(I.hour), I.gender, ld.isLeapMonth), lunarInfo: ld, input: { name: '', day: I.day, month: I.month, year: I.year, hour: I.hour, gender: I.gender } });
    return { chart, certainty: conv.calendar.certainty };
}

const TAM_PHUONG = (fid, chart) => {
    const p = chart.palaces.find((x) => x.functionId === fid);
    const b = p.branchId; const at = (k) => chart.palaces.find((x) => x.branchId === ((b - 1 + k) % 12) + 1);
    return [p, at(4), at(8), at(6)];
};
/** Observed chart facts recorded with each witness (no interpretation). */
export function chartFacts(chart) {
    const menh = chart.palaces.find((p) => p.functionId === 'menh');
    const than = chart.palaces.find((p) => p.isThan);
    const ids = (p, cat) => p.stars.filter((s) => (cat ? s.category === cat : true)).map((s) => s.starId);
    const zone = TAM_PHUONG('menh', chart);
    return {
        birthStem: chart.lunar.canName, yearBranch: chart.lunar.chiName,
        sex: chart.input.gender === 1 ? 'male' : chart.input.gender === -1 ? 'female' : null,
        menhBranch: menh.branchName, menhMain: ids(menh, 'chinh_tinh').sort(),
        menhOther: menh.stars.filter((s) => s.category !== 'chinh_tinh').map((s) => s.starId).sort(),
        thanPalace: than ? than.functionId : null, thanBranch: than ? than.branchName : null,
        menhZone: zone.map((p) => ({ functionId: p.functionId, branch: p.branchName, stars: ids(p).sort() })),
    };
}

/** requiredFacts: [{ palace, branch?, main? (exact main-star set), has?, lacks? }], plus birthStem? and sex?. */
export function factProblems(chart, facts = {}) {
    const out = [];
    for (const f of facts.palaces || []) {
        const p = chart.palaces.find((x) => x.functionId === f.palace);
        if (!p) { out.push(`${f.palace}: no such palace`); continue; }
        if (f.branch && p.branchName !== f.branch) out.push(`${f.palace} at ${p.branchName}, expected ${f.branch}`);
        const main = p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
        if (f.main && main.join() !== [...f.main].sort().join()) out.push(`${f.palace} main ${main}, expected ${f.main}`);
        for (const s of f.has || []) if (!p.stars.some((x) => x.starId === s)) out.push(`${f.palace} lacks ${s}`);
        for (const s of f.lacks || []) if (p.stars.some((x) => x.starId === s)) out.push(`${f.palace} has ${s}`);
    }
    if (facts.zoneLacks) {
        const zone = TAM_PHUONG('menh', chart);
        for (const s of facts.zoneLacks) if (zone.some((p) => p.stars.some((x) => x.starId === s))) out.push(`menh zone has ${s}`);
    }
    if (facts.birthStem && chart.lunar.canName !== facts.birthStem) out.push(`birth stem ${chart.lunar.canName}, expected ${facts.birthStem}`);
    if (facts.sex) { const sex = chart.input.gender === 1 ? 'male' : 'female'; if (sex !== facts.sex) out.push(`sex ${sex}, expected ${facts.sex}`); }
    return out;
}

const META = new Set(['_o', '_c', '_alt', '_ev', '_note']);
/** The D-3 transformed-operand guard: a leaf naming a Tứ Hóa star id evaluates UNRESOLVED. */
export function guard(node) {
    if (!node || typeof node !== 'object') return node;
    if (node.items) return { ...node, items: node.items.map(guard) };
    if (node.item) return { ...node, item: guard(node.item) };
    const ids = [node.starId, node.star, ...(node.starIds ?? []), ...(node.stars ?? [])].filter(Boolean);
    if (node.op !== 'tu_hoa' && ids.some((id) => getStarById(id)?.category === 'tu_hoa')) return { op: 'unresolved', operand: 'tu_hoa' };
    return node;
}
const INVALID = new Set(['INVALID_LEAF', 'INVALID_INPUT', 'UNKNOWN_OPERATOR', 'BLOCKED_OPERATOR', 'MALFORMED_NODE', 'TREE_LIMIT', 'INVALID_NODE']);
export function evaluator(chart) {
    const factsOf = CANDIDATE_CORE.chartFactsReader(chart);
    const context = chartContextOf(chart);
    return (tree) => {
        if (!tree) return null;
        const r = evaluateContextualEntry({ entryId: 'wave2b', condition: guard(tree), exclusion: null, enabled: true }, factsOf, context);
        if (!['MATCH', 'NO_MATCH', 'UNRESOLVED'].includes(r.result)) throw new Error(`evaluator returned ${r.result}`);
        // A malformed tree is reported by the evaluator as UNRESOLVED (fail-closed). Here it is an error, so a bad
        // encoding can never pass for an open operand.
        const bad = (r.parts?.condition?.unresolved || []).filter((x) => INVALID.has(x.reason));
        if (bad.length) throw new Error(`invalid tree: ${bad.map((x) => `${x.path} ${x.reason}`).join('; ')}`);
        return r.result;
    };
}
/** Contract §7.1 rows 2-5 and the anchor invariant. */
export function core(status, u, condition, exclusion) {
    const c = status(condition), x = status(exclusion);
    if (c === 'NO_MATCH') return 'DOES_NOT_APPLY';
    if (x === 'MATCH') return 'EXCLUDED';
    if (c === 'UNRESOLVED' || x === 'UNRESOLVED') return 'UNRESOLVED';
    if (u.starId && status({ op: 'star_present', target: u.palace, starId: u.starId }) !== 'MATCH') return 'UNRESOLVED';
    return 'MATCH';
}
// ---- D-3 per-profile evaluation: each Tứ Hóa slot id (hoa_loc / hoa_quyen / hoa_khoa / hoa_ky) is replaced by the
// carrier star the profile names for the birth stem; the unit's core result is then evaluated on the substituted trees.
const SLOT_SET = new Set(TU_HOA_SLOTS);
export function subst(node, map) {
    if (!node || typeof node !== 'object') return node;
    if (node.items) return { ...node, items: node.items.map((c) => subst(c, map)) };
    if (node.item) return { ...node, item: subst(node.item, map) };
    const out = { ...node };
    if (SLOT_SET.has(out.starId)) out.starId = map[out.starId];
    if (SLOT_SET.has(out.star)) out.star = map[out.star];
    for (const k of ['starIds', 'stars']) {
        if (!Array.isArray(out[k])) continue;
        const ids = [...new Set(out[k].map((id) => (SLOT_SET.has(id) ? map[id] : id)))];
        out[k] = ids;
        if (k === 'starIds' && out.op === 'same_palace' && ids.length === 1) return { op: 'star_present', target: out.target, starId: ids[0] };
    }
    return out;
}
export function tuHoaProfileResults(status, u, stemName) {
    const stemIndex = TU_HOA_STEMS.indexOf(stemName);
    if (stemIndex < 0) throw new Error(`unknown birth stem ${stemName}`);
    const out = {};
    for (const pid of TU_HOA_PROFILE_IDS) {
        const map = Object.fromEntries(TU_HOA_SLOTS.map((slot) => [slot, tuHoaCarrier(pid, stemIndex, slot)]));
        out[pid] = core(status, u, subst(u.condition, map), subst(u.exclusion, map));
    }
    return out;
}
const sameObj = (a, b) => { const ka = Object.keys(a || {}).sort(), kb = Object.keys(b || {}).sort(); return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]); };
const live = (r) => ['MATCH', 'UNRESOLVED'].includes(r);

/** Evaluate every unit of a packet document on one chart. Returns Map unitId -> { result, decisive, core, livePeers }. */
export function evaluateAll(doc, chart) {
    const status = evaluator(chart);
    const cores = new Map(doc.units.map((u) => [u.unitId, core(status, u, u.condition, u.exclusion)]));
    const out = new Map();
    for (const u of doc.units) {
        const baseCore = cores.get(u.unitId);
        const decisive = new Set(), alternativeCores = {};
        for (const a of u.alternatives || []) {
            const alt = core(status, u, a.condition !== undefined ? a.condition : u.condition, a.exclusion !== undefined ? a.exclusion : u.exclusion);
            alternativeCores[`${a.convention}/${a.alternative.split(' ')[0]}@${a.side}:${a.path}`] = alt;
            // A school alternative (SCH.*: the D-1 seat-label profile) is recorded but never counted as a decisive
            // convention (wave 1a practice): D-1 is a school-table choice, not a PROJECT_CONVENTION.
            if (alt !== baseCore && !a.convention.startsWith('SCH.')) decisive.add(a.convention);
        }
        const livePeers = [];
        for (const r of doc.relations || []) {
            if (r.peerEffect !== 'LIVE_PEER') continue;
            if (r.left === u.unitId && r.right && cores.has(r.right) && live(cores.get(r.right))) livePeers.push(r.right);
            if (r.right === u.unitId && cores.has(r.left) && live(cores.get(r.left))) livePeers.push(r.left);
            if (r.left === u.unitId && r.external?.condition && live(status(r.external.condition))) livePeers.push(`${r.external.cellId}@J2:${r.external.line}`);
        }
        let result = baseCore;
        if (baseCore === 'MATCH') result = livePeers.length ? 'CONTESTED' : decisive.size ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES';
        // The contract result each alternative would give on this chart (peers applied the same way).
        const toResult = (c) => (c === 'MATCH' ? (livePeers.length ? 'CONTESTED' : 'APPLIES') : c);
        const alternativeResults = Object.fromEntries(Object.entries(alternativeCores).sort(([x], [y]) => x.localeCompare(y)).map(([k, c]) => [k, toResult(c)]));
        out.set(u.unitId, { result, decisive: [...decisive].sort(), core: baseCore, livePeers: livePeers.sort(), alternativeResults, ...(u.tuHoaDependent ? { tuHoaProfileResults: tuHoaProfileResults(status, u, chart.lunar.canName) } : {}) });
    }
    return out;
}
const same = (a, b) => [...a].sort().join() === [...b].sort().join();

/** Re-cast every ENGINE_CAST witness and compare it with its expected result and decisive set. */
export function verifyWitnesses(doc) {
    const rows = []; let failures = 0, total = 0, tuHoaMismatches = 0; const byRole = {};
    const cache = new Map();
    for (const u of doc.units) {
        const ws = (u.witnesses || []).map((w) => {
            total++; byRole[w.role] = (byRole[w.role] || 0) + 1;
            const key = JSON.stringify(w.cast);
            if (!cache.has(key)) { const { chart, certainty } = castChart(w.cast); cache.set(key, { chart, certainty, all: evaluateAll(doc, chart) }); }
            const { chart, certainty, all } = cache.get(key);
            const problems = factProblems(chart, w.requiredFacts);
            if (certainty !== 'COMPUTED') problems.push(`calendar certainty ${certainty}`);
            const r = all.get(u.unitId);
            const altOk = JSON.stringify(r.alternativeResults) === JSON.stringify(w.alternativeResults || {});
            let tuHoaOk = true;
            if (u.tuHoaDependent) {
                const vals = Object.values(r.tuHoaProfileResults);
                const agreement = vals.every((x) => x === vals[0]) ? 'ALL_PROFILES_AGREE' : 'PROFILES_DIFFER';
                tuHoaOk = sameObj(r.tuHoaProfileResults, w.tuHoaProfileResults) && agreement === w.tuHoaAgreement;
                if (!tuHoaOk) tuHoaMismatches++;
            }
            const ok = !problems.length && r.result === w.expected && same(r.decisive, w.decisive || []) && altOk && tuHoaOk;
            if (!ok) failures++;
            return { id: w.id, role: w.role, expected: w.expected, expectedDecisive: w.decisive || [], observed: r.result, decisive: r.decisive, livePeers: r.livePeers, alternativeResults: r.alternativeResults, alternativeResultsMatch: altOk, ...(u.tuHoaDependent ? { tuHoaProfileResults: r.tuHoaProfileResults, tuHoaProfileResultsMatch: tuHoaOk } : {}), factProblems: problems, ok };
        });
        rows.push({ unitId: u.unitId, witnesses: ws, ok: ws.every((w) => w.ok) });
    }
    return { summary: { units: rows.length, witnesses: total, witnessesByRole: byRole, failures, tuHoaMismatches }, rows };
}

// Engine evaluation library for wave2a-units.json (M3 Mệnh wave 2a: Thiên Cơ, Thiên Lương). Evidence tool, read-only:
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
import { readFileSync } from 'node:fs';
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
        const r = evaluateContextualEntry({ entryId: 'wave2a', condition: guard(tree), exclusion: null, enabled: true }, factsOf, context);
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
const live = (r) => ['MATCH', 'UNRESOLVED'].includes(r);

/** Evaluate every unit of a packet document on one chart. Returns Map unitId -> { result, decisive, core, livePeers }. */
export function evaluateAll(doc, chart) {
    const status = evaluator(chart);
    const cores = new Map(doc.units.map((u) => [u.unitId, core(status, u, u.condition, u.exclusion)]));
    const out = new Map();
    for (const u of doc.units) {
        const baseCore = cores.get(u.unitId);
        const livePeers = [];
        for (const r of doc.relations || []) {
            if (r.peerEffect !== 'LIVE_PEER') continue;
            if (r.left === u.unitId && r.right && cores.has(r.right) && live(cores.get(r.right))) livePeers.push(r.right);
            if (r.right === u.unitId && cores.has(r.left) && live(cores.get(r.left))) livePeers.push(r.left);
            if (r.left === u.unitId && r.external?.condition && live(status(r.external.condition))) livePeers.push(`${r.external.cellId}@J2:${r.external.line}`);
        }
        // The contract result a core gives with a given peer set. An alternative may drop relations (dropsRelations: the
        // M3W2A-EX-DOMAIN ENTAILED_AS_ARM reading, review H1), so a convention that creates a LIVE_PEER is decisive when
        // removing that peer changes the result.
        const toResult = (c, peers = livePeers) => (c === 'MATCH' ? (peers.length ? 'CONTESTED' : 'APPLIES') : c);
        const baseResult = toResult(baseCore);
        const decisive = new Set(), alternativeResultsRaw = {};
        for (const a of u.alternatives || []) {
            const altCore = core(status, u, a.condition !== undefined ? a.condition : u.condition, a.exclusion !== undefined ? a.exclusion : u.exclusion);
            const peers = a.dropsRelations ? livePeers.filter((p) => !a.dropsRelations.includes(p)) : livePeers;
            const altResult = toResult(altCore, peers);
            alternativeResultsRaw[`${a.convention}/${a.alternative.split(' ')[0]}@${a.side}:${a.path}`] = altResult;
            // A school alternative (SCH.*: the D-1 seat-label profile) is recorded but never counted as a decisive
            // convention (wave 1a practice): D-1 is a school-table choice, not a PROJECT_CONVENTION.
            if (altResult !== baseResult && !a.convention.startsWith('SCH.')) decisive.add(a.convention);
        }
        let result = baseCore;
        if (baseCore === 'MATCH') result = livePeers.length ? 'CONTESTED' : decisive.size ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES';
        const alternativeResults = Object.fromEntries(Object.entries(alternativeResultsRaw).sort(([x], [y]) => x.localeCompare(y)));
        out.set(u.unitId, { result, decisive: [...decisive].sort(), core: baseCore, livePeers: livePeers.sort(), alternativeResults });
    }
    return out;
}
const same = (a, b) => [...a].sort().join() === [...b].sort().join();

/** Re-cast every ENGINE_CAST witness and compare it with its expected result and decisive set. */
const SLOT_INDEX = { hoa_loc: 0, hoa_quyen: 1, hoa_khoa: 2, hoa_ky: 3 };
let PROFILES = null;
const profiles = () => (PROFILES ??= JSON.parse(readFileSync(join(ROOT, 'backend/src/knowledge/tuHoa/profiles.v1.json'), 'utf8')));
/** Recompute a witness's tuHoaProfiles from profiles.v1.json (read-only) and the cast chart; returns problem strings. */
export function tuHoaProblems(chart, w) {
    const out = [], rec = w.tuHoaProfiles;
    if (!rec) return out;
    const stem = chart.lunar.canName;
    const zone = TAM_PHUONG('menh', chart);
    const menh = zone[0];
    const branchOf = (star) => { const p = chart.palaces.find((x) => x.stars.some((s) => s.starId === star)); return p ? p.branchName : null; };
    const ids = Object.keys(rec.profiles || {});
    const want = profiles().profiles.map((p) => p.profileId);
    if (ids.join() !== want.join()) out.push(`tuHoaProfiles lists ${ids} , expected ${want}`);
    const slotsOf = (id) => Object.keys(rec.profiles[id] || {}).sort().join();
    for (const p of profiles().profiles) {
        const got = rec.profiles[p.profileId];
        if (!got) continue;
        for (const [slot, g] of Object.entries(got)) {
            if (!(slot in SLOT_INDEX)) { out.push(`${p.profileId}: unknown slot ${slot}`); continue; }
            const carrier = p.rows[stem][SLOT_INDEX[slot]], branch = branchOf(carrier);
            const inMenh = menh.stars.some((s) => s.starId === carrier), inZone = zone.some((z) => z.stars.some((s) => s.starId === carrier));
            if (g.carrier !== carrier) out.push(`${p.profileId} ${slot}: carrier ${g.carrier}, recomputed ${carrier}`);
            if (g.branch !== branch) out.push(`${p.profileId} ${slot}: branch ${g.branch}, recomputed ${branch}`);
            if (g.inMenh !== inMenh) out.push(`${p.profileId} ${slot}: inMenh ${g.inMenh}, recomputed ${inMenh}`);
            if (g.inZone !== inZone) out.push(`${p.profileId} ${slot}: inZone ${g.inZone}, recomputed ${inZone}`);
        }
    }
    if (new Set(ids.map(slotsOf)).size > 1) out.push('tuHoaProfiles: profiles list different slots');
    for (const slot of Object.keys(rec.agreeAcrossProfiles || {})) {
        const pairs = new Set(ids.map((id) => { const g = rec.profiles[id][slot]; return g ? `${g.inMenh}/${g.inZone}` : 'none'; }));
        if (rec.agreeAcrossProfiles[slot] !== (pairs.size === 1)) out.push(`agreeAcrossProfiles.${slot} is ${rec.agreeAcrossProfiles[slot]}, recomputed ${pairs.size === 1}`);
    }
    return out;
}
/** hoaStatement: every profile must give the star the stated slot at each stem; for thien_co:15 no other stem gives it hoa_ky. */
export function hoaStatementCheck(u) {
    const h = u.hoaStatement;
    if (!h) return null;
    const problems = [];
    for (const [stem, slot] of Object.entries(h.stems)) for (const p of profiles().profiles) if (p.rows[stem]?.[SLOT_INDEX[slot]] !== h.star) problems.push(`${p.profileId} ${stem} ${slot} is ${p.rows[stem]?.[SLOT_INDEX[slot]]}, not ${h.star}`);
    if (u.unitId === 'M3:menh:thien_co:15') {
        for (const p of profiles().profiles) for (const [stem, row] of Object.entries(p.rows)) if (row[SLOT_INDEX.hoa_ky] === 'thien_co' && !(stem in h.stems)) problems.push(`${p.profileId}: thien_co carries hoa_ky at ${stem} too`);
    }
    return { ok: problems.length === 0, problems };
}

export function verifyWitnesses(doc) {
    const rows = []; let failures = 0, total = 0; const byRole = {};
    const cache = new Map();
    for (const u of doc.units) {
        const ws = (u.witnesses || []).map((w) => {
            total++; byRole[w.role] = (byRole[w.role] || 0) + 1;
            const key = JSON.stringify(w.cast);
            if (!cache.has(key)) { const { chart, certainty } = castChart(w.cast); cache.set(key, { chart, certainty, all: evaluateAll(doc, chart) }); }
            const { chart, certainty, all } = cache.get(key);
            const problems = factProblems(chart, w.requiredFacts);
            if (certainty !== 'COMPUTED') problems.push(`calendar certainty ${certainty}`);
            problems.push(...tuHoaProblems(chart, w));
            const r = all.get(u.unitId);
            const altOk = JSON.stringify(r.alternativeResults) === JSON.stringify(w.alternativeResults || {});
            const ok = !problems.length && r.result === w.expected && same(r.decisive, w.decisive || []) && altOk;
            if (!ok) failures++;
            return { id: w.id, role: w.role, expected: w.expected, expectedDecisive: w.decisive || [], observed: r.result, decisive: r.decisive, livePeers: r.livePeers, alternativeResults: r.alternativeResults, alternativeResultsMatch: altOk, factProblems: problems, ok };
        });
        const hoa = hoaStatementCheck(u);
        if (hoa && !hoa.ok) failures++;
        rows.push({ unitId: u.unitId, witnesses: ws, ...(hoa ? { hoaStatementOk: hoa.ok, ...(hoa.ok ? {} : { hoaStatementProblems: hoa.problems }) } : {}), ok: ws.every((w) => w.ok) && (!hoa || hoa.ok) });
    }
    return { summary: { units: rows.length, witnesses: total, witnessesByRole: byRole, failures }, rows };
}

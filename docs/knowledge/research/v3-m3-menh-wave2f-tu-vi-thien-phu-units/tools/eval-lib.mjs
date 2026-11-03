// Engine evaluation library for wave2f-units.json (M3 Menh wave 2f, Tu Vi and Thien Phu). Evidence tool, read-only: imports the production
// calendar, chart engine and per-entry leaf evaluator; writes nothing. Copied from ../../v3-m3-menh-wave2e-thien-dong-units/tools/eval-lib.mjs. Changes for wave 2f:
//  - the evaluator entry id;
//  - an EXTERNAL LIVE_PEER is a contextual-stars-v2 SPECS candidate named by candidateId + specsPointer and carried with its literal
//    condition: live when that literal condition is MATCH or UNRESOLVED (production: wave2Relations absence guard, UNRESOLVED unless NO_MATCH);
//  - a relation right of the form M3W2:... is a wave 2d unit (../../v3-m3-menh-wave2-existing-reconciliation/gap-units.json): its intrinsic
//    result is evaluated with the same contract 7.1 core and is a live peer when MATCH or UNRESOLVED (production: the peer batch member).
// (contract 7.1 / 7.2 semantics, live peers, decisive conventions, SCH.* never decisive) with three additions:
//  (1) the D-3 guard also covers `tu_hoa` carrier leaves (primary = TU_HOA_BINDING_UNRESOLVED for every Hóa operand);
//  (2) per-profile D-3 results: the whole primary tree under each complete profile (markers -> that profile's carrier
//      for the chart's stem; carrier leaves -> carrier test), plus the L-10 cross-profile result;
//  (3) day/night per-set results: each `dayNight` node replaced by TRUE/FALSE from the hour under each alternative set.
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
const { tuHoaCarrier, TU_HOA_PROFILE_IDS, TU_HOA_STEMS } = await imp('backend/src/knowledge/tuHoa/tuHoaProfiles.js');

export const BRS = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export function castChart(I) {
    const conv = convertB3({ day: I.day, month: I.month, year: I.year });
    if (!conv.ok) throw new Error(`calendar: ${conv.code}`);
    const ld = conv.lunar;
    const chart = normalizeChart({ tuviInfo: calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(I.hour), I.gender, ld.isLeapMonth), lunarInfo: ld, input: { name: '', day: I.day, month: I.month, year: I.year, hour: I.hour, gender: I.gender } });
    return { chart, certainty: conv.calendar.certainty, hourBranch: BRS[hourBranchIndex(I.hour) - 1] };
}
const TAM_PHUONG = (fid, chart) => { const p = chart.palaces.find((x) => x.functionId === fid); const b = p.branchId; const at = (k) => chart.palaces.find((x) => x.branchId === ((b - 1 + k) % 12) + 1); return [p, at(4), at(8), at(6)]; };
export function chartFacts(chart, hourBranch) {
    const menh = chart.palaces.find((p) => p.functionId === 'menh');
    const than = chart.palaces.find((p) => p.isThan);
    const ids = (p, cat) => p.stars.filter((s) => (cat ? s.category === cat : true)).map((s) => s.starId);
    return {
        birthStem: chart.lunar.canName, yearBranch: chart.lunar.chiName, hour: chart.input.hour, hourBranch,
        sex: chart.input.gender === 1 ? 'male' : chart.input.gender === -1 ? 'female' : null,
        menhBranch: menh.branchName, menhMain: ids(menh, 'chinh_tinh').sort(),
        menhOther: menh.stars.filter((s) => s.category !== 'chinh_tinh').map((s) => s.starId).sort(),
        thanPalace: than ? than.functionId : null, thanBranch: than ? than.branchName : null,
        menhZone: TAM_PHUONG('menh', chart).map((p) => `${p.functionId}@${p.branchName}:${ids(p).sort().join('+')}`),
    };
}
export function factProblems(chart, facts = {}, hourBranch) {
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
    if (facts.birthStem && chart.lunar.canName !== facts.birthStem) out.push(`birth stem ${chart.lunar.canName}, expected ${facts.birthStem}`);
    if (facts.yearBranch && chart.lunar.chiName !== facts.yearBranch) out.push(`year branch ${chart.lunar.chiName}, expected ${facts.yearBranch}`);
    if (facts.hourBranch && hourBranch !== facts.hourBranch) out.push(`hour branch ${hourBranch}, expected ${facts.hourBranch}`);
    if (facts.sex) { const sex = chart.input.gender === 1 ? 'male' : 'female'; if (sex !== facts.sex) out.push(`sex ${sex}, expected ${facts.sex}`); }
    return out;
}
const isHoa = (id) => getStarById(id)?.category === 'tu_hoa';
export function guard(node) {
    if (!node || typeof node !== 'object') return node;
    if (node.items) return { ...node, items: node.items.map(guard) };
    if (node.item) return { ...node, item: guard(node.item) };
    const ids = [node.starId, node.star, ...(node.starIds ?? []), ...(node.stars ?? [])].filter(Boolean);
    if (node.op === 'tu_hoa' || ids.some(isHoa)) return { op: 'unresolved', operand: 'tu_hoa' };
    return node;
}
const TRUE_LEAF = (h) => ({ op: 'or', items: [{ op: 'star_present', target: 'menh', starId: h }, { op: 'not', item: { op: 'star_present', target: 'menh', starId: h } }] });
const FALSE_LEAF = (h) => ({ op: 'and', items: [{ op: 'star_present', target: 'menh', starId: h }, { op: 'not', item: { op: 'star_present', target: 'menh', starId: h } }] });
/** The whole tree under one complete D-3 profile for a stem (never one leaf under another profile). */
export function profileTree(node, profileId, stemIndex) {
    if (!node || typeof node !== 'object') return node;
    if (node.items) return { ...node, items: node.items.map((c) => profileTree(c, profileId, stemIndex)) };
    if (node.item) return { ...node, item: profileTree(node.item, profileId, stemIndex) };
    if (node.op === 'tu_hoa') return tuHoaCarrier(profileId, stemIndex, node.hoa) === node.star ? { op: 'star_present', target: node.target, starId: node.star } : FALSE_LEAF(node.star);
    const sub = (id) => (isHoa(id) ? tuHoaCarrier(profileId, stemIndex, id) : id);
    const out = { ...node };
    if (node.starId) out.starId = sub(node.starId);
    if (node.starIds) out.starIds = [...new Set(node.starIds.map(sub))];
    return out;
}
/** Tamper helper: the whole tree under profile p except the FIRST Hoa operand leaf, which is read under the next profile (never allowed: one profile per tree). */
export function mixedProfileTree(node, profileId, stemIndex) {
    const other = TU_HOA_PROFILE_IDS[(TU_HOA_PROFILE_IDS.indexOf(profileId) + 1) % TU_HOA_PROFILE_IDS.length];
    let first = true;
    const go = (n) => {
        if (!n || typeof n !== 'object') return n;
        if (n.items) return { ...n, items: n.items.map(go) };
        if (n.item) return { ...n, item: go(n.item) };
        if (n.op === 'tu_hoa' || [n.starId, ...(n.starIds ?? [])].some((id) => id && isHoa(id))) { if (first) { first = false; return profileTree(n, other, stemIndex); } }
        return profileTree(n, profileId, stemIndex);
    };
    return go(node);
}
const at = (tree, path, repl) => {
    if (path === '$') return repl;
    const copy = JSON.parse(JSON.stringify(tree)); let n = copy; const steps = [...path.slice(1).matchAll(/\.items\[(\d+)\]|\.item/g)];
    steps.slice(0, -1).forEach((m) => { n = m[1] !== undefined ? n.items[+m[1]] : n.item; });
    const last = steps.at(-1); if (last[1] !== undefined) n.items[+last[1]] = repl; else n.item = repl; return copy;
};
const INVALID = new Set(['INVALID_LEAF', 'INVALID_INPUT', 'UNKNOWN_OPERATOR', 'BLOCKED_OPERATOR', 'MALFORMED_NODE', 'TREE_LIMIT', 'INVALID_NODE']);
export function evaluator(chart, useGuard = true) {
    const factsOf = CANDIDATE_CORE.chartFactsReader(chart);
    const context = chartContextOf(chart);
    return (tree) => {
        if (!tree) return null;
        const r = evaluateContextualEntry({ entryId: 'wave2f', condition: useGuard ? guard(tree) : tree, exclusion: null, enabled: true }, factsOf, context);
        if (!['MATCH', 'NO_MATCH', 'UNRESOLVED'].includes(r.result)) throw new Error(`evaluator returned ${r.result}`);
        const bad = (r.parts?.condition?.unresolved || []).filter((x) => INVALID.has(x.reason));
        if (bad.length) throw new Error(`invalid tree: ${bad.map((x) => `${x.path} ${x.reason}`).join('; ')} :: ${JSON.stringify(tree).slice(0, 300)}`);
        return r.result;
    };
}
export function core(status, u, condition, exclusion) {
    const c = status(condition), x = status(exclusion);
    if (c === 'NO_MATCH') return 'DOES_NOT_APPLY';
    if (x === 'MATCH') return 'EXCLUDED';
    if (c === 'UNRESOLVED' || x === 'UNRESOLVED') return 'UNRESOLVED';
    if (u.starId && status({ op: 'star_present', target: u.palace, starId: u.starId }) !== 'MATCH') return 'UNRESOLVED';
    return 'MATCH';
}
const live = (r) => ['MATCH', 'UNRESOLVED'].includes(r);
const GAP = JSON.parse(readFileSync(join(ROOT, 'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/gap-units.json'), 'utf8').split('\r\n').join('\n'));
// A relation right of the form M3W2:... is a wave 2d unit; a right that is a full M3:menh:... id of another registered Wave 2 packet (wave 2a, 2b, 2c, 2e;
// Rule E co-host peers, R5) is evaluated the same way: its intrinsic result is a live peer when MATCH or UNRESOLVED.
const OTHER_WAVE2 = ['v3-m3-menh-wave2a-units/wave2a-units.json', 'v3-m3-menh-wave2b-units/wave2b-units.json', 'v3-m3-menh-wave2c-units/wave2c-units.json', 'v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json'];
const GAP_BY_ID = new Map([...GAP.units.map((u) => [u.unitId, u]), ...OTHER_WAVE2.flatMap((f) => JSON.parse(readFileSync(join(ROOT, 'docs/knowledge/research', f), 'utf8').split('\r\n').join('\n')).units.map((u) => [u.unitId, u]))]);
export const externalLabel = (e) => `${e.cellId}@${e.candidateId ?? `J2:${e.line}`}`;
export function inDay(set, hourBranch, hour) { return set.clock ? hour >= set.clock[0] && hour < set.clock[1] : set.day.includes(hourBranch); }

export function evaluateAll(doc, chart, hourBranch, only = null, treeFor = profileTree) {
    const status = evaluator(chart, true), raw = evaluator(chart, false);
    const units = only ? doc.units.filter((u) => only.has(u.unitId) || (doc.relations || []).some((r) => r.peerEffect === 'LIVE_PEER' && ((r.left === u.unitId && r.right && only.has(r.right)) || (r.right === u.unitId && only.has(r.left))))) : doc.units;
    const cores = new Map(units.map((u) => [u.unitId, core(status, u, u.condition, u.exclusion)]));
    for (const r of doc.relations || []) if (r.right && GAP_BY_ID.has(r.right) && !cores.has(r.right)) { const g = GAP_BY_ID.get(r.right); cores.set(g.unitId, core(status, g, g.condition, g.exclusion)); }
    const out = new Map();
    const stemIndex = TU_HOA_STEMS.indexOf(chart.lunar.canName);
    for (const u of units) {
        if (only && !only.has(u.unitId)) continue;
        const baseCore = cores.get(u.unitId);
        const decisive = new Set(), alternativeCores = {};
        for (const a of u.alternatives || []) {
            const alt = core(status, u, a.condition !== undefined ? a.condition : u.condition, a.exclusion !== undefined ? a.exclusion : u.exclusion);
            alternativeCores[`${a.convention}/${a.alternative.split(' ')[0]}@${a.side}:${a.path}`] = alt;
            if (alt !== baseCore && !a.convention.startsWith('SCH.')) decisive.add(a.convention);
        }
        const livePeers = [];
        for (const r of doc.relations || []) {
            if (r.peerEffect !== 'LIVE_PEER') continue;
            if (r.left === u.unitId && r.right && cores.has(r.right) && live(cores.get(r.right))) livePeers.push(r.right);
            if (r.right === u.unitId && cores.has(r.left) && live(cores.get(r.left))) livePeers.push(r.left);
            if (r.left === u.unitId && r.external?.condition && live(status(r.external.condition))) livePeers.push(externalLabel(r.external));
        }
        // An alternative may drop relations (dropsRelations: M3W2A-EX-DOMAIN/ENTAILED_AS_ARM, wave 2a practice): it is decisive
        // when removing that live peer changes the result.
        const toResult = (c, peers = livePeers) => (c === 'MATCH' ? (peers.length ? 'CONTESTED' : 'APPLIES') : c);
        for (const a of u.alternatives || []) {
            if (!a.dropsRelations) continue;
            const k = `${a.convention}/${a.alternative.split(' ')[0]}@${a.side}:${a.path}`;
            alternativeCores[k] = { core: alternativeCores[k], peers: livePeers.filter((p) => !a.dropsRelations.includes(p)) };
            if (toResult(alternativeCores[k].core, alternativeCores[k].peers) !== toResult(baseCore) && !a.convention.startsWith('SCH.')) decisive.add(a.convention);
        }
        let result = baseCore;
        if (baseCore === 'MATCH') result = livePeers.length ? 'CONTESTED' : decisive.size ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES';
        const alternativeResults = Object.fromEntries(Object.entries(alternativeCores).sort(([x], [y]) => x.localeCompare(y)).map(([k, c]) => [k, typeof c === 'object' ? toResult(c.core, c.peers) : toResult(c)]));
        const rec = { result, decisive: [...decisive].sort(), core: baseCore, livePeers: livePeers.sort(), alternativeResults };
        if (u.tuHoa) {
            const byProfile = {};
            for (const p of TU_HOA_PROFILE_IDS) byProfile[p] = toResult(core(raw, u, treeFor(u.condition, p, stemIndex), treeFor(u.exclusion, p, stemIndex)));
            const vals = new Set(Object.values(byProfile));
            rec.tuHoaProfileResults = byProfile;
            rec.tuHoaCrossProfile = vals.size === 1 ? [...vals][0] : 'UNRESOLVED';
            if (vals.size > 1) rec.tuHoaCrossProfileReason = 'TU_HOA_PROFILE_DEPENDENT';
        }
        if (u.dayNight) {
            const per = {};
            for (const set of doc.dayNightAlternatives) {
                if (set.notComputable) { per[set.id] = 'NOT_COMPUTABLE'; continue; }
                const day = inDay(set, hourBranch, chart.input.hour);
                let c = u.condition;
                for (const n of u.dayNight.nodes) c = at(c, n.path, (n.kind === 'DAY') === day ? TRUE_LEAF(u.starId) : FALSE_LEAF(u.starId));
                per[set.id] = toResult(core(status, u, c, u.exclusion));
            }
            rec.dayNightResults = per;
        }
        out.set(u.unitId, rec);
    }
    return out;
}
const same = (a, b) => [...a].sort().join() === [...b].sort().join();
/**
 * LIVE_PEER reachability (review M1): a live peer must be reachable with the D-3 guard lifted, i.e. on at least one
 * witness chart, under at least one complete profile (the whole tree of BOTH sides under that same profile), both sides
 * are live (core MATCH or UNRESOLVED). A conflict that only the guard produces is not a live peer.
 */
export function livePeerReachability(doc, treeFor = profileTree) {
    const byId = new Map([...GAP_BY_ID, ...doc.units.map((u) => [u.unitId, u])]);
    const casts = [...new Map(doc.units.flatMap((u) => u.witnesses || []).map((w) => [JSON.stringify(w.cast), w.cast])).values()];
    const rels = (doc.relations || []).filter((r) => r.peerEffect === 'LIVE_PEER');
    const found = new Map(rels.map((r) => [r, null]));
    for (const cast of casts) {
        if ([...found.values()].every(Boolean)) break;
        const { chart } = castChart(cast); const raw = evaluator(chart, false); const si = TU_HOA_STEMS.indexOf(chart.lunar.canName);
        for (const r of rels) {
            if (found.get(r)) continue;
            const L = byId.get(r.left);
            for (const p of TU_HOA_PROFILE_IDS) {
                if (!live(core(raw, L, treeFor(L.condition, p, si), treeFor(L.exclusion, p, si)))) continue;
                const other = r.right ? core(raw, byId.get(r.right), treeFor(byId.get(r.right).condition, p, si), treeFor(byId.get(r.right).exclusion, p, si)) : raw(treeFor(r.external.condition, p, si));
                if (live(other)) { found.set(r, { cast, profile: p }); break; }
            }
        }
    }
    return rels.map((r) => ({ left: r.left, right: r.right || externalLabel(r.external), reachable: !!found.get(r), ...(found.get(r) || {}) }));
}
export function verifyWitnesses(doc, treeFor = profileTree) {
    const rows = []; let failures = 0, total = 0; const byRole = {}; const cache = new Map();
    for (const u of doc.units) {
        const ws = (u.witnesses || []).map((w) => {
            total++; byRole[w.role] = (byRole[w.role] || 0) + 1;
            const key = JSON.stringify(w.cast);
            if (!cache.has(key)) { const { chart, certainty, hourBranch } = castChart(w.cast); cache.set(key, { chart, certainty, hourBranch, all: evaluateAll(doc, chart, hourBranch, null, treeFor) }); }
            const { chart, certainty, hourBranch, all } = cache.get(key);
            const problems = factProblems(chart, w.requiredFacts, hourBranch);
            if (certainty !== 'COMPUTED') problems.push(`calendar certainty ${certainty}`);
            const r = all.get(u.unitId);
            const altOk = JSON.stringify(r.alternativeResults) === JSON.stringify(w.alternativeResults || {});
            const d3Ok = JSON.stringify(r.tuHoaProfileResults || null) === JSON.stringify(w.tuHoaProfileResults || null) && (r.tuHoaCrossProfile || null) === (w.tuHoaCrossProfile || null);
            const dnOk = JSON.stringify(r.dayNightResults || null) === JSON.stringify(w.dayNightResults || null);
            // wave 2f: the authored live peers of a unit whose operands hold must equal the evaluated live peers.
            const peersOk = !['APPLIES', 'CONTESTED'].includes(w.expected) || same(r.livePeers, w.livePeers || []);
            const ok = !problems.length && r.result === w.expected && same(r.decisive, w.decisive || []) && altOk && d3Ok && dnOk && peersOk;
            if (!ok) failures++;
            return { id: w.id, role: w.role, expected: w.expected, expectedDecisive: w.decisive || [], observed: r.result, decisive: r.decisive, livePeers: r.livePeers, alternativeResults: r.alternativeResults, alternativeResultsMatch: altOk, livePeersMatch: peersOk, tuHoaMatch: d3Ok, dayNightMatch: dnOk, factProblems: problems, ok };
        });
        rows.push({ unitId: u.unitId, witnesses: ws, ok: ws.every((w) => w.ok) });
    }
    return { summary: { units: rows.length, witnesses: total, witnessesByRole: byRole, failures }, rows };
}

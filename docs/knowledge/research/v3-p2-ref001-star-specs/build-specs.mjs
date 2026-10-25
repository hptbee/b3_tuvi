#!/usr/bin/env node
// P2 build: derive star-specs.json and STAR_SPECS.md from units.mjs (authored P2 units), the SPECS candidates and the
// host claim that already exist for the Reference Chart 001 placements, and the P1 rulings packet. Static: no engine
// call (tools/verify-ref001.mjs is the engine run). `node build-specs.mjs` writes; `--check` fails if either output is stale.
//
// Checks, every one a build error (never a default):
//  - every clause is a literal substring of its cited J2 line; the line's LF sha256 is recorded;
//  - every convention id is in the P1 registry (conventions.json) or is SCH.* / RU.*;
//  - every node gets an origin from its conventions (an `unresolved` placeholder outside a convention is an error);
//  - tree limits of the current evaluator (64 nodes, depth 8, 8 children);
//  - every P2 unit id cited by the P1 rulings or REFERENCE_CHART_001 resolves here (directly or through ALIASES).
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { UNITS, SECTIONS, GAPS, HELPERS } from './units.mjs';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '..', '..', '..', '..');
const P1 = join(ROOT, 'docs/knowledge/research/v3-domain-rulings-p1');
const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const lf = (t) => t.replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const J2 = lf(readFileSync(join(ROOT, J2_PATH), 'utf8')).split('\n');
const lineSha = (n) => createHash('sha256').update(J2[n - 1], 'utf8').digest('hex');

// Reference Chart 001 (REFERENCE_CHART_001.md §2; engine capture, Codex baseline #199). Engine brightness is T1 and
// unapproved (D-1); it is shown for orientation only and is never an operand.
export const CHART = {
    input: { day: 10, month: 3, year: 1993, hour: 12, gender: 1, calendar: 'b3-vietnamese-utc7/v1' },
    palaces: {
        dien_trach: { branch: 'Tí', main: ['cu_mon'], supporting: ['loc_ton'], tuHoa: ['hoa_quyen (Cự Môn)'], markers: ['Triệt'] },
        quan_loc: { branch: 'Sửu', main: ['thien_tuong'], supporting: ['kinh_duong'], tuHoa: [], markers: ['Triệt'] },
        no_boc: { branch: 'Dần', main: ['thien_dong', 'thien_luong'], supporting: [], tuHoa: [], markers: [] },
        thien_di: { branch: 'Mão', main: ['vu_khuc', 'that_sat'], supporting: ['thien_khoi'], tuHoa: [], markers: [] },
        tat_ach: { branch: 'Thìn', main: ['thai_duong'], supporting: ['van_xuong', 'linh_tinh'], tuHoa: [], markers: [] },
        tai_bach: { branch: 'Tị', main: [], supporting: ['ta_phu', 'thien_viet', 'dia_khong', 'dia_kiep'], tuHoa: [], markers: [] },
        tu_tuc: { branch: 'Ngọ', main: ['thien_co'], supporting: [], tuHoa: [], markers: [] },
        phu_the: { branch: 'Mùi', main: ['tu_vi', 'pha_quan'], supporting: [], tuHoa: ['hoa_loc (Phá Quân)'], markers: [] },
        huynh_de: { branch: 'Thân', main: [], supporting: [], tuHoa: [], markers: [] },
        menh: { branch: 'Dậu', main: ['thien_phu'], supporting: ['huu_bat', 'hoa_tinh'], tuHoa: [], markers: [] },
        phu_mau: { branch: 'Tuất', main: ['thai_am'], supporting: ['van_khuc'], tuHoa: ['hoa_khoa (Thái Âm)'], markers: ['Tuần'] },
        phuc_duc: { branch: 'Hợi', main: ['tham_lang', 'liem_trinh'], supporting: ['da_la', 'thien_ma'], tuHoa: ['hoa_ky (Tham Lang)'], markers: ['Tuần'] }
    },
    engineBrightnessT1: { cu_mon: 'V', thien_tuong: 'Đ', thien_dong: 'M', thien_luong: 'V', vu_khuc: 'Đ', that_sat: 'H', thai_duong: 'V', thien_co: 'Đ', tu_vi: 'Đ', pha_quan: 'V', thien_phu: 'B', thai_am: 'M', tham_lang: 'H', liem_trinh: 'H' }
};
const OPPOSITE = { dien_trach: 'tu_tuc', quan_loc: 'phu_the', no_boc: 'huynh_de', thien_di: 'menh', tat_ach: 'phu_mau', tai_bach: 'phuc_duc' };
for (const [a, b] of Object.entries(OPPOSITE)) OPPOSITE[b] = a;
export const STAR_ORDER = ['tu_vi', 'pha_quan', 'thien_phu', 'cu_mon', 'thien_tuong', 'thien_dong', 'thien_luong', 'vu_khuc', 'that_sat', 'thai_duong', 'thien_co', 'thai_am', 'tham_lang', 'liem_trinh'];
const STAR_SECTION = { tu_vi: '4.1', pha_quan: '4.2', thien_phu: '4.3', cu_mon: '4.4', thien_tuong: '4.5', thien_dong: '4.6', thien_luong: '4.7', vu_khuc: '4.8', that_sat: '4.9', thai_duong: '4.10', thien_co: '4.11', thai_am: '4.12', tham_lang: '4.13', liem_trinh: '4.14' };
const NAMES = { tu_vi: 'Tử Vi', pha_quan: 'Phá Quân', thien_phu: 'Thiên Phủ', cu_mon: 'Cự Môn', thien_tuong: 'Thiên Tướng', thien_dong: 'Thiên Đồng', thien_luong: 'Thiên Lương', vu_khuc: 'Vũ Khúc', that_sat: 'Thất Sát', thai_duong: 'Thái Dương', thien_co: 'Thiên Cơ', thai_am: 'Thái Âm', tham_lang: 'Tham Lang', liem_trinh: 'Liêm Trinh' };
const PALACE_NAMES = { menh: 'Mệnh', phu_mau: 'Phụ Mẫu', phuc_duc: 'Phúc Đức', dien_trach: 'Điền Trạch', quan_loc: 'Quan Lộc', no_boc: 'Nô Bộc', thien_di: 'Thiên Di', tat_ach: 'Tật Ách', tai_bach: 'Tài Bạch', tu_tuc: 'Tử Tức', phu_the: 'Phu Thê', huynh_de: 'Huynh Đệ' };
// Old ids used in P1 documents and REFERENCE_CHART_001 §4, mapped to the units here.
export const ALIASES = { 'P2:thien_tuong:quan_loc:1': ['P2:thien_tuong:quan_loc:1a', 'P2:thien_tuong:quan_loc:1b'], 'P2:thien_dong:no_boc:base': ['CSI-v2-thien_dong-no_boc-01'], 'P2:pha_quan:phu_the:hoa_loc': ['GAP:phu_the'] };
// Expected contract results of the existing SPECS candidates on Reference Chart 001 (P1 consequences table and
// REFERENCE_CHART_001 §4, by hand). Every other SPECS candidate of these three placements: DOES_NOT_APPLY, none decisive.
export const SPECS_EXPECTED = {
    'CSI-v1-tu_vi-phu_the-01': { result: 'DOES_NOT_APPLY', decisive: ['SCOPE-1'] },
    'CSI-v1-tu_vi-phu_the-05': { result: 'CONTESTED', decisive: [] },
    'CSI-v1-tu_vi-phu_the-06': { result: 'CONTESTED', decisive: [] },
    'CSI-v1-tu_vi-phu_the-09': { result: 'DOES_NOT_APPLY', decisive: ['B3-ADJ-v1-016'] },
    'CSI-v1-thien_phu-menh-12': { result: 'APPLIES_UNDER_CONVENTION', decisive: ['DSP-59'] },
    'CSI-v2-thien_phu-menh-01': { result: 'APPLIES_UNDER_CONVENTION', decisive: ['DSP-59', 'DSP-64'] },
    'CSI-v1-thien_phu-menh-14': { result: 'UNRESOLVED', decisive: [] },
    'CSI-v2-thien_dong-no_boc-01': { result: 'DOES_NOT_APPLY', decisive: ['SCOPE-1'] },
    'CSI-v2-thien_dong-no_boc-04': { result: 'APPLIES', decisive: [] },
    'CSI-v2-thien_dong-no_boc-10': { result: 'APPLIES', decisive: [] }
};
const SPECS_PLACEMENTS = [['tu_vi', 'phu_the'], ['thien_phu', 'menh'], ['thien_dong', 'no_boc']];
const RESULTS = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED', 'UNRESOLVED', 'CONTESTED', 'NOT_EVALUABLE']);
const KINDS = new Set(['OPENING', 'SOLO', 'GRADE', 'CO_HOST_VARIANT', 'MINOR_VARIANT', 'TAIL', 'SECTION']);
const sp = (target, starId) => ({ op: 'star_present', target, starId });
// The SPECS evidence anchor is a literal substring of the cited line; the clause shown is the comma-delimited segment of
// that line containing it (derived, labelled clauseSource: SPECS_ANCHOR_SEGMENT).
// An anchor that occurs in more than one segment is resolved by the candidate's co-host stars (the segment naming
// one of them); otherwise the clause is left null. Either way it is reported (review: CSI-v1-tu_vi-phu_the-02, 諧老
// twice in J2:577).
const HAN = { tu_vi: '紫微', thien_co: '天機', thai_duong: '太陽', vu_khuc: '武曲', thien_dong: '天同', liem_trinh: '廉貞', thien_phu: '天府', thai_am: '太陰', tham_lang: '貪狼', cu_mon: '巨門', thien_tuong: '天相', thien_luong: '天梁', that_sat: '七殺', pha_quan: '破軍' };
export function anchorSegment(line, anchor, cand) {
    if (!anchor || !line.includes(anchor)) return { clause: null };
    const segs = line.split(/[，。]/).filter((s) => s.includes(anchor));
    if (segs.length === 1) return { clause: segs[0] };
    const cohosts = (cand.pairStars || []).filter((s) => s !== cand.starId).map((s) => HAN[s]).filter(Boolean);
    const named = segs.filter((s) => cohosts.some((h) => s.includes(h)));
    if (named.length === 1) return { clause: named[0], finding: `SPECS anchor ${anchor} occurs in ${segs.length} segments of J2:${cand.evidence.find((e) => e.role === 'primary').startLine}; the segment naming the co-host (${named[0]}) is shown` };
    return { clause: null, finding: `SPECS anchor ${anchor} occurs in ${segs.length} segments of its line and the co-host does not decide; no clause shown` };
}

const walk = (node, path = '$', out = []) => { if (!node) return out; out.push({ node, path }); if (Array.isArray(node.items)) node.items.forEach((c, i) => walk(c, `${path}.items[${i}]`, out)); if (node.item) walk(node.item, `${path}.item`, out); return out; };
const depthOf = (n) => (!n ? 0 : 1 + Math.max(0, ...(n.items || (n.item ? [n.item] : [])).map(depthOf)));
const clone = (x) => JSON.parse(JSON.stringify(x));
const under = (p, root) => p === root || p.startsWith(root + '.');
const getAt = (tree, path) => { let n = tree; for (const s of path.replace(/^\$/, '').match(/\.items\[\d+\]|\.item/g) || []) n = s === '.item' ? n.item : n.items[Number(s.match(/\d+/)[0])]; return n; };
const setAt = (tree, path, sub) => { if (path === '$') return sub; const t = clone(tree); const m = path.match(/^(.*)(\.items\[(\d+)\]|\.item)$/); const parent = getAt(t, m[1]); if (m[3] !== undefined) parent.items[Number(m[3])] = sub; else parent.item = sub; return t; };
// B3-ADJ-v1-016 alternative: every `or` of star_present leaves on one palace under the convention node becomes
// "host, or (opposite and UNRESOLVED)" (contract §7.2; P1 rewrite HOST_PLUS_OPPOSITE_UNRESOLVED).
// DSP-12 alternative: in every `or` holding both members of 左右 or 空劫, the pair is read conjunctively. null if none.
const PAIRS = [['ta_phu', 'huu_bat'], ['dia_khong', 'dia_kiep']];
function pairConjunctive(node) {
    let found = false;
    const map = (n) => {
        if (n.op === 'or') {
            const ids = n.items.filter((x) => x.op === 'star_present').map((x) => x.starId);
            const pr = PAIRS.find(([a, b]) => ids.includes(a) && ids.includes(b));
            if (pr) { found = true; const target = n.items.find((x) => x.op === 'star_present').target; return { op: 'or', items: [...n.items.filter((x) => !(x.op === 'star_present' && pr.includes(x.starId))).map(map), { op: 'same_palace', target, starIds: pr }] }; }
        }
        if (Array.isArray(n.items)) return { ...n, items: n.items.map(map) };
        if (n.item) return { ...n, item: map(n.item) };
        return n;
    };
    const out = map(node);
    return found ? out : null;
}
function hostPlusOpposite(node) {
    if (node.op === 'or' && node.items.every((x) => x.op === 'star_present') && new Set(node.items.map((x) => x.target)).size === 1) {
        return HELPERS.or(node, HELPERS.and(HELPERS.opp(node.items[0].target, node.items.map((x) => x.starId)), HELPERS.U));
    }
    if (Array.isArray(node.items)) return { ...node, items: node.items.map(hostPlusOpposite) };
    if (node.item) return { ...node, item: hostPlusOpposite(node.item) };
    return node;
}

export function build({ units: UNITS_IN = UNITS, sections: SECTIONS_IN = SECTIONS } = {}) {
    const errors = [];
    const conv = json(join(P1, 'conventions.json'));
    const p2conv = JSON.parse(readFileSync(join(HERE, 'p2-conventions.json'), 'utf8'));
    const convById = new Map([...conv.conventions, ...p2conv.conventions].map((c) => [c.id, c]));
    const known = (id) => convById.has(id) || id.startsWith('SCH.') || id.startsWith('RU.');
    const specs = json(join(ROOT, 'docs/knowledge/research/contextual-stars-v2/SPECS.json'));
    const p1 = json(join(P1, 'ref001-decisiveness.json'));
    const p1By = new Map(p1.allResults.map((r) => [r.unit, r]));
    const profileIds = new Set(json(join(ROOT, 'backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json')).entries.map((e) => e.entryId));

    const authored = [...UNITS_IN.map((u) => ({ ...u, coverage: 'RESEARCH_ONLY', source: 'P2_AUTHORED' })),
        ...SECTIONS_IN.map((u) => ({ ...u, kind: 'SECTION', starId: null, coverage: 'RESEARCH_ONLY', source: 'P2_AUTHORED' }))];
    // The host claim for Thiên Lương / Nô Bộc (claim #9), mirrored with its board reading (B3-ADJ-v1-003 9B).
    authored.push({ unitId: 'interp-quanshu-no-boc-thien-luong-host', starId: 'thien_luong', palace: 'no_boc', line: 724, clause: '天梁奴多旺主', kind: 'OPENING',
        valence: 'FAVOURABLE', domains: ['SERVANTS'], gloss: 'Many servants who make the master prosper.', coverage: 'ENCODED_CLAIM', source: 'CLAIM',
        condition: sp('no_boc', 'thien_luong'), exclusion: { op: 'same_palace', target: 'no_boc', starIds: ['thien_luong', 'thien_co'] },
        conventions: [{ id: 'SCOPE-1', side: 'condition', path: '$' }, { id: 'SCOPE-1', side: 'exclusion', path: '$' }],
        alternatives: [{ convention: 'SCOPE-1', alternative: 'REPLACE', condition: HELPERS.and(sp('no_boc', 'thien_luong'), { op: 'host_stars', target: 'no_boc', stars: ['thien_luong'], mode: 'exact' }), exclusion: null }],
        expected: { result: 'APPLIES_UNDER_CONVENTION', decisive: ['SCOPE-1'] },
        notes: 'Mirror of the encoded claim: a host gate (claims[].conditionTree star_present) with the 9B withholding by the opposite-direction Thiên Cơ clause (B3-ADJ-v1-003, DIRECTIONAL). The same-direction Thiên Đồng clause (天同同有衛家之奴, CSI-v2-thien_dong-no_boc-10) does not withhold it.',
        witnesses: [{ id: 'opposite_direction', mutation: [{ move: 'thien_co', to: 'no_boc' }], expected: 'EXCLUDED', why: 'With Thiên Cơ, the 9B reading withholds the opening.' },
                    { id: 'solo', mutation: [{ move: 'thien_dong', to: 'huynh_de' }], expected: 'APPLIES', why: 'Thiên Lương alone: every reading applies.' },
                    { id: 'cast_co_luong', kind: 'ENGINE_CAST', cast: { day: 17, month: 3, year: 1960, hour: 8, gender: 1 }, requiredFacts: [{ palace: 'no_boc', branch: 'Thìn', main: ['thien_co', 'thien_luong'] }], expected: 'EXCLUDED', decisive: ['SCOPE-1'], why: 'A cast chart with Thiên Lương and Thiên Cơ in Nô Bộc (Thìn): the 9B reading withholds the opening; under REPLACE it would not apply at all.' }] });

    const units = []; const specsFindings = [];
    for (const u of authored) {
        const where = u.unitId;
        if (!KINDS.has(u.kind)) errors.push(`${where}: unknown kind ${u.kind}`);
        if (!RESULTS.has(u.expected?.result)) errors.push(`${where}: unknown expected result`);
        const line = J2[u.line - 1] ?? '';
        if (!line.includes(u.clause)) errors.push(`${where}: clause is not a substring of J2:${u.line}`);
        for (const c of u.conventions) if (!known(c.id)) errors.push(`${where}: unknown convention ${c.id}`);
        for (const d of u.expected.decisive) if (!known(d)) errors.push(`${where}: unknown decisive convention ${d}`);
        const alternatives = [...(u.alternatives || [])];
        // Registry alternatives for every tagged convention node (review 2 P2, finding 2), as the P1 tool applies them:
        // generated where the rewrite is mechanical, taken from units.mjs where it needs a hand tree, and otherwise
        // recorded as not computable (never as "not decisive").
        const notComputable = [];
        const anchorStar = u.starId || 'tu_vi';
        const T = { op: 'or', items: [sp(u.palace, anchorStar), { op: 'not', item: sp(u.palace, anchorStar) }] };
        const F = { op: 'and', items: [sp(u.palace, anchorStar), { op: 'not', item: sp(u.palace, anchorStar) }] };
        for (const c of u.conventions) {
            let node; try { node = u[c.side] ? getAt(u[c.side], c.path) : undefined; } catch { node = undefined; }
            if (!node) { errors.push(`${where}: convention ${c.id} names no node at ${c.side} ${c.path}`); continue; }
            if (c.id.startsWith('SCH.')) { notComputable.push(`${c.id} (profile or table not approved: D-1 / D-3)`); continue; }
            if (c.id.startsWith('RU.')) continue;
            for (const alt of convById.get(c.id)?.alternatives || []) {
                const tag = `${c.id}/${alt.id}`;
                // A hand alternative covers the node it names (`path`), else the first node tagged with its convention, or every
                // node when it rewrites both trees. Every other tagged node gets its own generated alternative (review N2).
                const first = u.conventions.find((x) => x.id === c.id);
                const covered = (u.alternatives || []).some((a) => a.convention === c.id && a.alternative.startsWith(alt.id)
                    && (a.path ? a.path === c.path && (a.side ?? c.side) === c.side : (a.condition !== undefined && a.exclusion !== undefined) || first === c));
                if (covered) continue;
                const tree = u[c.side];
                if (alt.rewrite === 'NEUTRALIZE') {
                    // EX-1 on a tail's own condition: NO_TAIL would turn the unit into a tautology, so it is not a reading of
                    // that unit (admissibility A3; recorded in README, Method).
                    if (c.id === 'EX-1' && c.side === 'condition') continue;
                    // Side-aware, and a child of `not` is neutralised at the `not` (P1 rewriteTypes.NEUTRALIZE).
                    const up = (p) => p.replace(/(\.items\[\d+\]|\.item)$/, '');
                    let at = c.path;
                    while (at !== '$' && getAt(tree, up(at)).op === 'not') at = up(at);
                    let sub;
                    if (c.side === 'exclusion') sub = at === '$' ? null : F;
                    else { const parentOp = at === '$' ? null : getAt(tree, up(at)).op; sub = parentOp === 'or' ? F : T; }
                    alternatives.push({ convention: c.id, alternative: `${alt.id} (generated NEUTRALIZE)`, path: c.path, [c.side]: sub === null ? null : setAt(tree, at, sub) });
                } else if (alt.rewrite === 'HOST_PLUS_OPPOSITE_UNRESOLVED') {
                    const node = getAt(tree, c.path); const rewritten = hostPlusOpposite(node);
                    if (JSON.stringify(rewritten) === JSON.stringify(node)) { errors.push(`${where}: ${c.id} at ${c.side} ${c.path} has no host gate to rewrite`); continue; }
                    alternatives.push({ convention: c.id, alternative: `${alt.id} (generated)`, path: c.path, [c.side]: setAt(tree, c.path, rewritten) });
                } else if (alt.rewrite === 'PAIR_CONJUNCTIVE') {
                    if (c.side !== 'condition') continue; // inadmissible on the exclusion side (A2)
                    const node = getAt(tree, c.path); const rewritten = pairConjunctive(node);
                    if (!rewritten) continue; // no 左右 / 空劫 pair in this subtree: inadmissible (A2)
                    alternatives.push({ convention: c.id, alternative: `${alt.id} (generated)`, path: c.path, [c.side]: setAt(tree, c.path, rewritten) });
                } else notComputable.push(`${tag} (${alt.rewrite})`);
            }
        }
        for (const w of u.witnesses || []) if (w.expected === 'APPLIES_UNDER_CONVENTION' && !Array.isArray(w.decisive)) errors.push(`${where}/${w.id}: an APPLIES_UNDER_CONVENTION witness must state its decisive set`);
        const nodes = [];
        for (const side of ['condition', 'exclusion']) {
            const tree = u[side]; if (!tree) continue;
            const all = walk(tree);
            if (all.length > 64 || depthOf(tree) > 8 || all.some((x) => (x.node.items || []).length > 8)) errors.push(`${where}: ${side} exceeds the evaluator tree limits`);
            for (const { node, path } of all) {
                const roots = u.conventions.filter((c) => c.side === side && under(path, c.path));
                const own = roots.filter((c) => c.path === path).map((c) => c.id);
                let origin;
                if (node.op === 'brightness' || node.op === 'tu_hoa') origin = 'SCHOOL_RULE';
                else if (own.some((id) => id.startsWith('RU.'))) origin = 'RESEARCH_UNRESOLVED';
                else if (own.some((id) => !id.startsWith('SCH.'))) origin = 'PROJECT_CONVENTION';
                else if (node.op === 'unresolved') {
                    const inherited = roots.map((c) => c.id);
                    if (!inherited.length) { errors.push(`${where}: placeholder at ${side} ${path} outside any convention`); origin = 'MISSING'; }
                    else origin = inherited.some((id) => id.startsWith('RU.')) ? 'RESEARCH_UNRESOLVED' : 'PROJECT_CONVENTION';
                } else origin = 'SOURCE_STATED';
                const within = roots.filter((c) => c.path !== path).map((c) => c.id);
                nodes.push({ side, path, op: node.op, origin, conventions: [...own, ...(node.op === 'brightness' && !own.includes('SCH.BRIGHTNESS') ? ['SCH.BRIGHTNESS'] : []), ...(node.op === 'tu_hoa' && !own.includes('SCH.TU_HOA') ? ['SCH.TU_HOA'] : [])], ...(within.length ? { withinConventions: within } : {}) });
            }
        }
        units.push({ unitId: u.unitId, source: u.source, coverage: u.coverage, starId: u.starId, palace: u.palace, supporting: Boolean(u.supporting), kind: u.kind,
            locator: { source: 'J2', path: J2_PATH, line: u.line, lfLineSha256: lineSha(u.line) }, clause: u.clause, gloss: u.gloss, valence: u.valence, domains: u.domains,
            ...(u.kinRole ? { kinRole: u.kinRole } : {}), ...(u.healthStatus ? { healthStatus: u.healthStatus } : {}), timing: u.timing ?? 'NATAL',
            condition: u.condition, exclusion: u.exclusion ?? null, conventions: u.conventions, alternatives, notComputable, nodes, expected: u.expected, notes: u.notes ?? null, witnesses: u.witnesses ?? [],
            ...encoding(u) });
    }
    // Existing SPECS candidates for the three SPECS-covered placements (engine-verified in P1 for decisiveness).
    for (const c of specs.candidates.filter((c) => SPECS_PLACEMENTS.some(([s, p]) => c.starId === s && c.palaceRole === p))) {
        const p1r = p1By.get(c.id);
        if (!p1r) { errors.push(`${c.id}: missing from P1 ref001-decisiveness.json`); continue; }
        const ev = (c.evidence || []).find((e) => e.role === 'primary');
        const seg = ev ? anchorSegment(J2[ev.startLine - 1] ?? '', ev.anchor, c) : { clause: null };
        if (seg.finding) specsFindings.push({ unitId: c.id, finding: seg.finding });
        if (ev && ev.anchor && !(J2[ev.startLine - 1] ?? '').includes(ev.anchor)) specsFindings.push({ unitId: c.id, finding: `SPECS primary evidence anchor ${ev.anchor} does not occur in J2:${ev.startLine} (frozen SPECS data; the line hash verifies; not corrected here)` });
        const expected = SPECS_EXPECTED[c.id] ?? { result: 'DOES_NOT_APPLY', decisive: [] };
        if ([...expected.decisive].sort().join() !== [...p1r.decisiveConventions].sort().join()) errors.push(`${c.id}: expected decisive ${expected.decisive} differs from the P1 engine run ${p1r.decisiveConventions}`);
        const primary = (c.evidence || []).find((e) => e.role === 'primary') || (c.evidence || [])[0];
        units.push({ unitId: c.id, source: 'SPECS', coverage: profileIds.has(c.id) ? 'ENCODED' : 'SPEC_ONLY', starId: c.starId, palace: c.palaceRole, supporting: false, kind: 'SPECS_CANDIDATE',
            locator: primary ? { source: primary.source, line: primary.startLine, endLine: primary.endLine, lfSha256: primary.lfSha256, anchor: primary.anchor ?? null } : null,
            clause: seg.clause, clauseSource: 'SPECS_ANCHOR_SEGMENT',
            gloss: c.statement?.meaningSummary ?? null, valence: c.statement?.valence ?? null, domains: c.statement?.domain ? [c.statement.domain] : [],
            classification: c.classification ?? null, disputes: (c.disputes || []).map((d) => (typeof d === 'string' ? d : d.id)),
            condition: c.condition, exclusion: c.exclusion ?? null, nodeOriginsRef: '../v3-domain-rulings-p1/node-origins.json', p1Decisive: p1r.decisiveConventions, p1NotComputable: p1r.notComputable, decisiveSource: 'P1 engine run (v3-domain-rulings-p1/ref001-decisiveness.json); not re-derived here', expected, witnesses: [] });
    }
    const ids = new Set(units.map((u) => u.unitId));
    if (ids.size !== units.length) errors.push('duplicate unit id');
    // Every P2 id cited elsewhere resolves.
    const cited = new Set();
    for (const f of ['P2_RULINGS.md', 'R-P1-1_NODE_ORIGINS.md', 'R-P1-2_RELATIONS.md', 'OWNER_DECISION_OPTIONS.md', 'relation-rulings.json', 'conventions.json'])
        for (const m of readFileSync(join(P1, f), 'utf8').matchAll(/P2S?:[a-z_]+:[a-z_]+:[a-z0-9_]+/g)) cited.add(m[0]);
    for (const m of readFileSync(join(ROOT, 'docs/tuvi/REFERENCE_CHART_001.md'), 'utf8').matchAll(/P2S?:[a-z_]+:[a-z_]+:[a-z0-9_]+/g)) cited.add(m[0]);
    for (const id of [...cited].sort()) {
        const targets = ALIASES[id] ?? [id];
        for (const t of targets) if (!(t.startsWith('GAP:') ? GAPS.some((g) => g.palace === t.slice(4)) : ids.has(t))) errors.push(`cited unit ${id} does not resolve (${t})`);
    }
    const stars = STAR_ORDER.map((s) => {
        const palace = Object.entries(CHART.palaces).find(([, p]) => p.main.includes(s))[0];
        const p = CHART.palaces[palace];
        return { starId: s, name: NAMES[s], rc001Section: STAR_SECTION[s], palace, branch: p.branch, coHosts: p.main.filter((x) => x !== s), supportingInPalace: p.supporting, tuHoa: p.tuHoa, markers: p.markers,
            opposite: { palace: OPPOSITE[palace], main: CHART.palaces[OPPOSITE[palace]].main, supporting: CHART.palaces[OPPOSITE[palace]].supporting },
            engineBrightnessT1: CHART.engineBrightnessT1[s], brightnessStatus: 'SCHOOL_SPECIFIC_UNAPPROVED (D-1)',
            identity: { scope: 'STAR_IDENTITY', record: `star-library-v2:${s}`, note: s === 'tu_vi' ? 'the only released record (general, identity only)' : 'withheld' },
            units: units.filter((u) => u.starId === s && u.palace === palace).map((u) => u.unitId),
            crossRefs: units.filter((u) => u.palace === palace && u.starId !== s && !u.supporting && u.kind !== 'SECTION' && u.starId && (u.condition ? JSON.stringify(u.condition).includes(`"${s}"`) : false)).map((u) => u.unitId),
            gaps: GAPS.filter((g) => g.palace === palace).map((g) => g.topic) };
    });
    const counts = { units: units.length, bySource: tally(units, (u) => u.source), byExpected: tally(units, (u) => u.expected.result), witnesses: units.reduce((a, u) => a + u.witnesses.length, 0),
        witnessesByKind: tally(units.flatMap((u) => u.witnesses), (w) => w.kind || 'SYNTHETIC_MUTATION'), byEncodeStatus: tally(units.filter((u) => u.encodeStatus), (u) => u.encodeStatus) };
    const doc = { schema: 'b3.v3-p2-ref001-star-specs/1',
        about: 'P2 STAR_PLACEMENT specification for the 14 main stars of Reference Chart 001 (AI domain research by Claude, V3 domain owner; not a human, expert or owner decision; not a release). Derived by build-specs.mjs from units.mjs, SPECS and the P1 rulings. Trees are proposed inputs to H-P2-3, not encodings. Verified on the engine by tools/verify-ref001.mjs (ref001-verification.json).',
        inputs: { j2: J2_PATH, specs: 'docs/knowledge/research/contextual-stars-v2/SPECS.json', p1: 'docs/knowledge/research/v3-domain-rulings-p1/' },
        chart: CHART, counts, aliases: ALIASES, specsFindings, researchBlockers: RESEARCH_BLOCKERS, realChartFixtures: REAL_CHART_FIXTURES, stars, units, gaps: GAPS };
    return { doc, errors };
}
// Codex handoff classification. Blockers come from the unit's own conventions and from named predicate or research needs.
//  - READY: determinate today.
//  - READY_PENDING_DECISION: encodable now; some outcomes stay fail-closed until an owner decision (D-1, D-3, D-8a).
//  - ENCODABLE_PENDING_RESEARCH: encodable now with a placeholder that stays UNRESOLVED until a source definition exists.
//  - NEEDS_PREDICATE: the proposed tree is chart-specific; H-P2-1 must supply a predicate first.
//  - BLOCKED_RESEARCH: the condition as written cannot be met; a source question must be answered.
const DECISION = { 'SCH.BRIGHTNESS': 'D-1', 'SCH.TU_HOA': 'D-3', 'SCOPE-1': 'D-8a' };
const PREDICATE_NEEDS = {
    'P2:tu_tuc:section:day_night_birth': ['H-P2-1 day_night_birth'], 'P2:phu_mau:section:both_fallen': ['H-P2-1 day_night_birth', 'H-P2-1 brightness_any_palace'],
    'P2:phu_mau:section:night_moon': ['H-P2-1 day_night_birth'], 'P2:phu_mau:section:day_sun': ['H-P2-1 day_night_birth'], 'P2:phu_mau:section:sun_moon': ['H-P2-1 brightness_any_palace']
};
export function encoding(u) {
    const blockers = new Set();
    for (const c of u.conventions || []) {
        if (DECISION[c.id]) blockers.add(DECISION[c.id]);
        else if (c.id.startsWith('RU.')) blockers.add(`research ${c.id}`);
        else if (c.id === 'SOLO-DEF') blockers.add('H-P2-1 solo_host definition');
        else if (c.id === 'ZHAO-ZONE') blockers.add('definition of 照');
    }
    for (const p of PREDICATE_NEEDS[u.unitId] || []) blockers.add(p);
    if (u.blocker) blockers.add(`research blocker ${u.blocker}`);
    const b = [...blockers].sort();
    const encodeStatus = u.blocker ? 'BLOCKED_RESEARCH' : PREDICATE_NEEDS[u.unitId] ? 'NEEDS_PREDICATE' : b.some((x) => x.startsWith('research') || x.startsWith('definition') || x.startsWith('H-P2-1')) ? 'ENCODABLE_PENDING_RESEARCH' : b.length ? 'READY_PENDING_DECISION' : 'READY';
    return { encodeStatus, blockers: b, ...(u.blocker ? { researchBlocker: u.blocker } : {}) };
}
// Real-chart fixtures Codex needs (H-P2-4). No placement is fabricated: each names the chart facts required; an
// engine-cast example input is given only where one was found and is checked by the verifier.
export const REAL_CHART_FIXTURES = [
    { id: 'FX-DAY-NIGHT', need: 'A day/night birth predicate (H-P2-1) and charts born by day and by night, with Thái Âm (day) or Thái Dương (night) in Tử Tức; and with both luminaries fallen once D-1 is decided.', units: ['P2:tu_tuc:section:day_night_birth', 'P2:phu_mau:section:both_fallen', 'P2:phu_mau:section:night_moon', 'P2:phu_mau:section:day_sun'] },
    { id: 'FX-BRIGHTNESS', need: 'After D-1 only: for every GRADE unit, one chart with its star at a qualifying seat and one at a non-qualifying seat under the approved profile. Until then every grade leaf is UNRESOLVED (BRIGHTNESS_UNAPPROVED), so no positive real-chart witness exists.', units: 'every unit with kind GRADE, and P2:phu_mau:section:sun_moon' },
    { id: 'FX-ANY-PALACE', need: 'A brightness predicate for a luminary wherever it sits (J2:818 concerns the Sun and Moon in any palace), with charts placing each in several palaces.', units: ['P2:phu_mau:section:sun_moon', 'P2:phu_mau:section:both_fallen'] },
    { id: 'FX-SOLO', need: 'The solo_host definition (SOLO-DEF, main and supporting stars; NO_OTHER_STAR is not computable yet): for each unit, a chart with the host alone and one with only minor stars beside it.', units: ['P2:liem_trinh:phuc_duc:1', 'P2S:van_xuong:tat_ach:1', 'P2S:da_la:phuc_duc:1', 'P2S:van_khuc:phu_mau:1', 'P2:tu_tuc:section:borrow'] },
    { id: 'FX-SPECS-BRANCH', need: 'SPECS branch- or stem-gated candidates need cast charts at the gated branch/stem (the SPECS grid covers them). Example found by the engine (not independently audited, F-01): 17/1/1960, hour 22, male puts Tử Vi alone in Phu Thê at Tí (CSI-v1-tu_vi-phu_the-01 positive case).', units: ['CSI-v1-tu_vi-phu_the-01'] },
    { id: 'FX-RB-607', need: 'None can exist: Thiên Cơ and Thiên Lương never share a palace at Dần/Thân (research blocker RB-607). A source answer is needed, not a fixture.', units: ['P2:thien_co:tu_tuc:4a', 'P2:thien_co:tu_tuc:4b'] }
];
export const RESEARCH_BLOCKERS = [
    { id: 'RB-607', units: ['P2:thien_co:tu_tuc:4a', 'P2:thien_co:tu_tuc:4b'], status: 'DOES_NOT_APPLY (as written; unreachable)', question: 'J2:607 天梁同在寅宮…在申宮…: Thiên Cơ and Thiên Lương share a palace only at Thìn/Tuất, so the branch keys cannot hold. J2:610-611 (Thiên Đồng entry) has almost the same text. Transmission, attachment, or a different co-host?', evidence: 'Engine sample of 9,600 cast charts: the condition never holds; J2:610-611.' }
];
const tally = (xs, f) => xs.reduce((a, x) => { const k = f(x); a[k] = (a[k] || 0) + 1; return a; }, {});
export const serialize = (doc) => `${JSON.stringify(doc, null, 1)}\n`;

const RESULT_SHORT = { APPLIES: 'APPLIES', APPLIES_UNDER_CONVENTION: 'APPLIES_UNDER_CONVENTION', DOES_NOT_APPLY: 'DOES_NOT_APPLY', EXCLUDED: 'EXCLUDED', UNRESOLVED: 'UNRESOLVED', CONTESTED: 'CONTESTED' };
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
export function renderMarkdown(doc) {
    const by = new Map(doc.units.map((u) => [u.unitId, u]));
    const row = (u) => `| \`${u.unitId}\` | ${u.locator ? `J2:${u.locator.line}` : '—'} ${u.clause ? esc(u.clause) : ''} | ${esc(u.gloss)} | ${u.valence ?? '—'} | **${RESULT_SHORT[u.expected.result]}** | ${u.expected.decisive.length ? u.expected.decisive.join(', ') : '—'} | ${u.coverage} | ${esc(u.source === 'SPECS' ? [u.classification, u.disputes?.length ? `disputes ${u.disputes.join(', ')}` : '', u.p1NotComputable?.length ? `not computable: ${u.p1NotComputable.join(', ')}` : ''].filter(Boolean).join('; ') : (u.notes ?? ''))} |`;
    const head = '| Unit | Locator and clause | Gloss | Valence | Result | Decisive | Coverage | Notes |\n| --- | --- | --- | --- | --- | --- | --- | --- |';
    const wdesc = (w) => (w.kind === 'ENGINE_CAST' ? `engine-cast ${w.cast.day}/${w.cast.month}/${w.cast.year} h${w.cast.hour} ${w.cast.gender === 1 ? 'male' : 'female'} (${w.requiredFacts.map((f) => `${f.palace} ${f.branch ?? ''} ${f.main ? f.main.join('+') : ''}`.trim()).join('; ')})` : `synthetic: ${w.mutation.map((m) => `${m.move} → ${m.to}`).join('; ')}`);
    const out = [`# Reference Chart 001: star specifications (P2)`, '',
        '> **Generated** by `build-specs.mjs` from `units.mjs`, SPECS and the P1 rulings. Do not edit by hand. AI domain research by Claude (V3 domain owner): not a human, expert or product-owner decision, and not a release. Each result is checked on the engine (`ref001-verification.json`). For the authored units, that covers the result and the decisive set, computed from the registry alternatives. For witnesses it covers the result, plus the decisive set wherever one is stated. SPECS units take their decisive sets from the P1 engine run.', '',
        'This re-specifies [REFERENCE_CHART_001](../../../tuvi/REFERENCE_CHART_001.md) §4 unit by unit. Where §4 differs, this file governs (H-P2-3, H-P2-4).', '',
        `Chart: ${doc.chart.input.day}/${doc.chart.input.month}/${doc.chart.input.year}, hour ${doc.chart.input.hour} (Ngọ), male, ${doc.chart.input.calendar}. Engine brightness is T1 and unapproved (D-1): it is never an operand, so every grade-keyed clause is UNRESOLVED.`, '',
        `**Counts:** ${doc.counts.units} units (${Object.entries(doc.counts.bySource).map(([k, v]) => `${k} ${v}`).join(', ')}); ${doc.counts.witnesses} witnesses. Results: ${Object.entries(doc.counts.byExpected).map(([k, v]) => `${k} ${v}`).join(', ')}.`, ''];
    for (const s of doc.stars) {
        out.push(`## ${s.rc001Section} ${s.name} @ ${PALACE_NAMES[s.palace]} (${s.branch})`, '');
        out.push(`- **Co-hosts:** ${s.coHosts.map((x) => NAMES[x]).join(', ') || 'none'}. **Supporting in palace:** ${s.supportingInPalace.join(', ') || 'none'}. **Tứ Hóa:** ${s.tuHoa.join(', ') || 'none'}. **Markers:** ${s.markers.join(', ') || 'none'}.`);
        out.push(`- **Opposite palace:** ${PALACE_NAMES[s.opposite.palace]} (main: ${s.opposite.main.map((x) => NAMES[x]).join(', ') || 'none'}; supporting: ${s.opposite.supporting.join(', ') || 'none'}).`);
        out.push(`- **Brightness:** engine T1 ${s.engineBrightnessT1}, ${s.brightnessStatus}. **Identity:** ${s.identity.record} (${s.identity.note}).`);
        if (s.gaps.length) out.push(`- **Gaps (UNRESOLVED, nothing substituted):** ${s.gaps.join('; ')}.`);
        if (s.crossRefs.length) out.push(`- **Units of co-hosted stars that name this star:** ${s.crossRefs.map((x) => `\`${x}\``).join(', ')}.`);
        out.push('', head, ...s.units.map((id) => row(by.get(id))), '');
    }
    const sup = doc.units.filter((u) => u.supporting), sec = doc.units.filter((u) => u.kind === 'SECTION');
    out.push('## Supporting-star clauses in these palaces (RESEARCH_ONLY)', '', 'No supporting placement units exist (`supporting-stars-v1` excludes placement scopes). These clauses are specified so P2 does not lose them; they are not a release.', '', head, ...sup.map(row), '');
    out.push('## Section-wide units (R-P2-3)', '', head, ...sec.map(row), '');
    out.push('## Gaps', '', '| Palace | Topic | Status | Reason |', '| --- | --- | --- | --- |', ...doc.gaps.map((g) => `| ${PALACE_NAMES[g.palace]} | ${esc(g.topic)} | ${g.status} | ${esc(g.reason)} |`), '');
    out.push('## Witnesses', '', 'Two kinds:', '- **Synthetic** witnesses move stars on a copy of Reference Chart 001. They test rule behaviour, not a chart that can occur.', '- **Engine-cast** witnesses cast a chart from a birth input through the production path and check the required facts first. Placements come from the engine: not independently audited, and not source-verified expectations (F-01 is open).', '', 'Each states the result the rule implies, and the decisive set wherever one is stated. The verifier evaluates it on the engine.', '', `**Counts:** ${Object.entries(doc.counts.witnessesByKind).map(([k, v]) => `${k} ${v}`).join(', ')}.`, '', '| Unit | Witness | Kind and chart | Expected | Decisive | Why |', '| --- | --- | --- | --- | --- | --- |');
    for (const u of doc.units) for (const w of u.witnesses) out.push(`| \`${u.unitId}\` | ${w.id} | ${esc(wdesc(w))} | ${w.expected} | ${w.decisive ? (w.decisive.join(', ') || '—') : 'not stated'} | ${esc(w.why)} |`);
    out.push('', '## Codex handoff: encoding status', '', 'For the authored units. SPECS units are already encoded or SPEC_ONLY in the existing profile.', '', `**Counts:** ${Object.entries(doc.counts.byEncodeStatus).map(([k, v]) => `${k} ${v}`).join(', ')}.`, '', '| Status | Meaning | Units |', '| --- | --- | --- |',
        ...[['READY', 'Determinate today'], ['READY_PENDING_DECISION', 'Encodable now; some outcomes stay fail-closed until D-1 / D-3 / D-8a'], ['ENCODABLE_PENDING_RESEARCH', 'Encodable now with a placeholder that stays UNRESOLVED until a source definition exists'], ['NEEDS_PREDICATE', 'Needs an H-P2-1 predicate first; the tree here is chart-specific'], ['BLOCKED_RESEARCH', 'The condition as written cannot be met; a source question must be answered']].map(([k, m]) => `| ${k} | ${m} | ${doc.units.filter((u) => u.encodeStatus === k).map((u) => `\`${u.unitId}\``).join(', ') || '—'} |`), '');
    out.push('## Research blockers', '', ...doc.researchBlockers.map((b) => `- **${b.id}** (${b.units.map((x) => `\`${x}\``).join(', ')}; runtime status ${b.status}): ${b.question} Evidence: ${b.evidence}`), '');
    out.push('## Real-chart fixtures needed (H-P2-4)', '', '| Id | Need | Units |', '| --- | --- | --- |', ...doc.realChartFixtures.map((x) => `| ${x.id} | ${esc(x.need)} | ${Array.isArray(x.units) ? x.units.map((y) => `\`${y}\``).join(', ') : esc(x.units)} |`), '');
    out.push('', '## SPECS data findings (frozen packet; disclosed, not corrected)', '', ...(doc.specsFindings.length ? doc.specsFindings.map((x) => `- \`${x.unitId}\`: ${x.finding}.`) : ['- none']), '- SPECS `statement.meaningSummary` values are shown as recorded; some begin with a stray "undefined" (e.g. `CSI-v1-tu_vi-phu_the-08`).', '');
    out.push('', '## Old ids', '', ...Object.entries(doc.aliases).map(([k, v]) => `- \`${k}\` → ${v.map((x) => `\`${x}\``).join(', ')}`), '');
    return out.join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { doc, errors } = build();
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    const outputs = { 'star-specs.json': serialize(doc), 'STAR_SPECS.md': renderMarkdown(doc) };
    if (process.argv.includes('--check')) {
        for (const [f, text] of Object.entries(outputs)) if (lf(readFileSync(join(HERE, f), 'utf8')) !== text) { console.error(`${f} is stale; run node build-specs.mjs`); process.exit(1); }
        console.log('star-specs.json and STAR_SPECS.md up to date');
    } else {
        for (const [f, text] of Object.entries(outputs)) writeFileSync(join(HERE, f), text);
        console.log(JSON.stringify(doc.counts));
    }
}

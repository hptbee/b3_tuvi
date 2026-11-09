#!/usr/bin/env node
// Research-only generator for the chinhtinh-decisions-2 owner-decision packets.
// Reads J2 (derived-juan2.txt), remaining-cells.json and d1-options.generated.json; writes
// occurrences.generated.json (every J2 occurrence of each blocker term, with line and a short window)
// and unlocks.generated.json (which BLOCKED cells each option set makes fully source-ready).
// Nothing here decides, adopts, verifies or releases anything.
// Usage: node build.mjs [--write | --check]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, '..');
const J2_PATH = path.join(R, 'juan2-palace/foundational-family-packet/derived-juan2.txt');
const j2raw = fs.readFileSync(J2_PATH);
const J2 = j2raw.toString('utf8').split(/\r?\n/);
const cells = JSON.parse(fs.readFileSync(path.join(R, 'chinhtinh-remaining-cells/remaining-cells.json'), 'utf8'));
const d1 = JSON.parse(fs.readFileSync(path.join(R, 'chinhtinh-d1/d1-options.generated.json'), 'utf8'));

// ---------- J2 sections ----------
const SECTION_HEADS = { 125: 'menh', 553: 'huynh_de', 576: 'phu_the', 600: 'tu_tuc', 633: 'tai_bach', 663: 'tat_ach', 687: 'thien_di', 713: 'no_boc', 737: 'quan_loc', 765: 'dien_trach', 789: 'phuc_duc', 817: 'phu_mau' };
const heads = Object.keys(SECTION_HEADS).map(Number).sort((a, b) => a - b);
// The 奴僕 head is located from the text, not assumed.
const nb = J2.findIndex((l) => /^奴[僕仆]宮/.test(l.trim()));
if (nb >= 0) { delete SECTION_HEADS[713]; SECTION_HEADS[nb + 1] = 'no_boc'; }
const headList = Object.keys(SECTION_HEADS).map(Number).sort((a, b) => a - b);
const sectionOf = (n) => { let s = n < headList[0] ? 'general' : null; for (const h of headList) if (n >= h) s = SECTION_HEADS[h]; return s; };

// ---------- term scanners ----------
const win = (line, i, len) => line.slice(Math.max(0, i - 8), Math.min(line.length, i + len + 8));
function scan(re, tagger) {
    const out = [];
    J2.forEach((line, k) => {
        const n = k + 1;
        for (const m of line.matchAll(re)) out.push({ line: n, section: sectionOf(n), match: m[0], window: win(line, m.index, m[0].length), tag: tagger ? tagger(line, m.index, m[0]) : null });
    });
    return out;
}
const before = (line, i, k = 2) => line.slice(Math.max(0, i - k), i);
const after = (line, i, len, k = 1) => line.slice(i + len, i + len + k);

const JI_SET_AFTER = /[星曜拱聚多湊會照守]/;
const JI_SET_BEFORE = /(加|會|逢|遇|見|無|有|再|得|合|拱|兼|諸|眾|衆)$/;
function tagJi(line, i) {
    if (before(line, i, 1) === '化') return 'HUA_JI (化吉: Tứ Hóa / D-3)';
    if (JI_SET_AFTER.test(after(line, i, 1))) return 'SET (吉 + star/meeting noun)';
    if (JI_SET_BEFORE.test(before(line, i, 2)) || JI_SET_BEFORE.test(before(line, i, 1))) return 'SET (meeting/addition verb + 吉)';
    return 'OUTCOME_OR_OTHER (吉 as verdict, heuristic)';
}
function tagGui(line, i) {
    const a = after(line, i, 1);
    if (/[星人]/.test(a)) return 'SET (貴星 / 貴人)';
    if (/(遇|逢|會|見|加)$/.test(before(line, i, 1))) return 'SET (meeting verb + 貴)';
    return 'OUTCOME_OR_OTHER (貴 as rank/verdict, heuristic)';
}
function tagSha(line, i) {
    const b = before(line, i, 1);
    const named = { 七: 'STAR 七殺', 四: 'GROUP 四殺', 兇: 'COMPOUND 兇殺', 凶: 'COMPOUND 凶殺', 惡: 'COMPOUND 惡殺', 刑: 'COMPOUND 刑殺', 諸: 'COMPOUND 諸殺', 劫: 'STAR? 劫殺', 二: 'GROUP 二殺', 衆: 'COMPOUND 衆殺', 眾: 'COMPOUND 眾殺', 耗: 'COMPOUND 耗殺', 煞: 'COMPOUND' };
    if (named[b]) return named[b];
    if (b === '化') return 'HUA (北鬥化殺 element/transformation label)';
    if (/[星曜]/.test(after(line, i, 1))) return 'COMPOUND 殺星';
    return 'BARE 殺';
}
function tagHao(line, i) {
    const b = before(line, i, 1);
    if (b === '大') return 'NAMED 大耗';
    if (b === '小') return 'NAMED 小耗';
    if (b === '化') return 'HUA (破軍 化耗 label)';
    return 'BARE 耗';
}
function tagKian(line, i) {
    const s = sectionOf(J2.indexOf(line) + 1);
    return s && s !== 'general' && s !== 'menh' ? 'PALACE_SECTION 見' : 'OTHER 見';
}

const TERMS = {
    JI: { label: '吉 (吉星 / 加吉 / 會吉 / 化吉)', re: /吉/g, tag: tagJi },
    GUI: { label: '貴 (遇貴 / 貴星 / 貴人)', re: /貴/g, tag: tagGui },
    SISHA: { label: '四殺', re: /四殺/g },
    SHA: { label: '殺 (every occurrence, tagged; BARE 殺 is the blocker)', re: /殺/g, tag: tagSha },
    SHENGZHI: { label: '相生 / 製 / 製化 / 受製', re: /相生|製化|受製|有製|無製|製/g },
    HAO: { label: '耗 (大耗 / 小耗 / 化耗 / bare)', re: /耗/g, tag: tagHao },
    KONG: { label: '空亡 / 截路空亡 / 天空 / bare 空 (excluding 空劫)', re: /截路空亡|空亡|天空|地空|空(?!劫|亡)/g },
    KIAN: { label: '見 (palace-section tails)', re: /見/g, tag: (line, i) => null },
    TUHOA: { label: 'Tứ Hóa operands in palace sections (忌 / 化X / 科權祿)', re: /化忌|化祿|化權|化科|化吉|科權祿|權祿|科權|忌/g },
};
const occurrences = {};
for (const [k, t] of Object.entries(TERMS)) {
    let occ = scan(t.re, t.tag);
    if (k === 'KIAN' || k === 'TUHOA') occ = occ.filter((o) => o.section !== 'general' && o.section !== 'menh' || k === 'KIAN');
    if (k === 'KIAN') occ = occ.map((o) => ({ ...o, tag: o.section === 'general' || o.section === 'menh' ? 'OUTSIDE_PALACE_SECTIONS' : 'PALACE_SECTION' }));
    const byTag = {};
    for (const o of occ) byTag[o.tag ?? 'ALL'] = (byTag[o.tag ?? 'ALL'] ?? 0) + 1;
    occurrences[k] = { label: t.label, count: occ.length, byTag, occurrences: occ };
}

// ---------- blocker -> decision mapping ----------
// Decision ids (all AWAITING OWNER): D1B (existing D-1 package option D1-B), JI, GUI, SISHA, SHA, SHENGZHI, HAO, KONG, D3, KIAN, H5, RC.
function decisionsForBlocker(b) {
    const text = `${b.verbatim ?? ''} ${b.detail ?? ''}`;
    const d = new Set();
    switch (b.type) {
        case 'D-1': d.add('D1B'); break;
        case 'D-3': d.add('D3'); break;
        case 'KIEN_ZONE': d.add('KIAN'); break;
        case 'H5_J2_604': d.add('H5'); break;
        case 'RECIPROCAL_CONTRADICTION': d.add('RC'); break;
        case 'HAO_KHONGVONG_IDENTITY':
            if (/耗|ID-HAO/.test(text)) d.add('HAO');
            if (/空亡|ID-KHONGVONG|天空|bare 空|空劫 identity/.test(text)) d.add('KONG');
            if (!d.size) d.add('HAO');
            break;
        case 'UNDEFINED_SET':
            if (/吉/.test(text)) d.add('JI');
            if (/四殺/.test(text)) d.add('SISHA');
            if (/相生|製/.test(text)) d.add('SHENGZHI');
            if (/bare 殺|bare-殺|兇殺|見殺|有殺|無殺|加殺/.test(text)) d.add('SHA');
            if (/三方/.test(text)) d.add('KIAN');
            if (!d.size) d.add('UNMAPPED');
            break;
        case 'NO_ENTRY': d.add('NEVER:NO_ENTRY'); break;
        default: d.add(`NEVER:${b.type}`);
    }
    // Secondary operands named in the authored detail (conservative: each adds a requirement).
    if (/D-3|忌 operand|Hóa Kỵ|化忌|科權祿|科權|化吉/.test(b.detail ?? '') || (/忌/.test(b.verbatim ?? '') && b.type !== 'D-3')) d.add('D3');
    if (/四殺/.test(b.detail ?? '')) d.add('SISHA');
    if (/bare 殺|兇殺/.test(b.detail ?? '')) d.add('SHA');
    if (/吉星 undefined|吉 undefined|吉星 is undefined|D-8 set \(吉星\)/.test(b.detail ?? '')) d.add('JI');
    if (/耗 \(identity|耗 identity|names 耗/.test(b.detail ?? '')) d.add('HAO');
    if (/空亡|bare 空|空 operand/.test(b.detail ?? '')) d.add('KONG');
    if (/見 zone|見-zone|三方 zone/.test(b.detail ?? '')) d.add('KIAN');
    if (/兇殺/.test(`${b.verbatim ?? ''}`)) d.add('NEVER:XIONGSHA_UNENUMERATED');
    else if (/兇/.test(`${b.verbatim ?? ''} ${b.detail ?? ''}`)) d.add('NEVER:BARE_XIONG_UNDEFINED');
    if (/contradict/.test(b.detail ?? '') && b.type !== 'RECIPROCAL_CONTRADICTION') d.add('NEVER:UNMAPPED_CONTRADICTION');
    if (/SOLO-DEF/.test(b.detail ?? '') && b.type !== 'OTHER:SOLO-DEF') d.add('NEVER:SOLO-DEF');
    if (/EX-1/.test(b.detail ?? '')) d.add('NEVER:EX-1_CHANGE');
    if (/VARIANT/.test(b.detail ?? '')) d.add('NEVER:SOURCE_VARIANT');
    if (/R-PP1|DSP-65|CSI-D/.test(b.detail ?? '')) d.add('NEVER:OTHER_RULE');
    return d;
}

// D1-B per cell: every d1-options row whose host is the cell star, or whose j2Line is a blocker line of the cell,
// must be fully determinate under W2_FOLD. Palaces absent from the matrix (menh, tai_bach) are NOT_COMPUTED -> not ready.
const d1Palaces = new Set(d1.rows.map((r) => r.palace));
function d1bCovers(palace, star, lines, profile = 'W2_FOLD', partial = false) {
    if (profile === 'PERFECT') return { covers: true, reason: 'hypothetical: every grade word decided' };
    if (!d1Palaces.has(palace)) return { covers: false, reason: 'D1B_NOT_COMPUTED_FOR_PALACE' };
    const rows = d1.rows.filter((r) => r.palace === palace && (r.host === star || r.cohost === star || lines.has(r.j2Line)));
    if (!rows.length) return { covers: false, reason: 'NO_D1_ROW' };
    const bad = rows.filter((r) => (partial ? r.determinateSeats[profile] === 0 : r.determinateSeats[profile] !== r.seats.length) || (r.otherBlockers ?? []).length);
    return { covers: bad.length === 0, reason: bad.length ? `${profile} indeterminate on ${[...new Set(bad.map((r) => `J2:${r.j2Line}`))].join(',')}` : `${profile} ${partial ? 'determinate on some seats of every row' : 'fully determinate'}`, rows: rows.length };
}

const blocked = cells.cells.filter((c) => c.outcome === 'BLOCKED');
const released = 168 - blocked.length;
const buildPerCell = (profile, partial) => blocked.map((c) => {
    const [palace, star] = c.cell.split(':');
    const lines = new Set(c.blockers.map((b) => b.j2Line).filter(Boolean));
    const req = new Set();
    for (const b of c.blockers) for (const x of decisionsForBlocker(b)) req.add(x);
    const d1cov = req.has('D1B') ? d1bCovers(palace, star, lines, profile, partial) : null;
    if (d1cov && !d1cov.covers) req.add(`NEVER_UNDER_D1B:${d1cov.reason}`);
    return { cell: c.cell, blockerTypes: c.blockers.map((b) => b.type), requires: [...req].sort(), d1b: d1cov };
});
let perCell = buildPerCell('W2_FOLD', false);
const DECISIONS = ['D1B', 'JI', 'GUI', 'SISHA', 'SHA', 'SHENGZHI', 'HAO', 'KONG', 'D3', 'KIAN', 'H5', 'RC'];
const unlockable = (row, set) => row.requires.every((r) => set.has(r));
const count = (set) => perCell.filter((r) => unlockable(r, set)).map((r) => r.cell);

const alone = {}; const withD1 = {};
for (const d of DECISIONS) { alone[d] = count(new Set([d])); withD1[d] = count(new Set(['D1B', d])); }
const all = count(new Set(DECISIONS));
const touches = Object.fromEntries(DECISIONS.map((d) => [d, perCell.filter((r) => r.requires.includes(d)).map((r) => r.cell)]));
const neverCells = perCell.filter((r) => r.requires.some((x) => x.startsWith('NEVER'))).map((r) => ({ cell: r.cell, why: r.requires.filter((x) => x.startsWith('NEVER')) }));

// Greedy + exhaustive minimum set search over DECISIONS (2^12 subsets).
const subsets = [];
for (let m = 0; m < 1 << DECISIONS.length; m++) {
    const s = new Set(DECISIONS.filter((_, i) => m & (1 << i)));
    subsets.push({ set: [...s], n: count(s).length });
}
const minFor = (target) => {
    const need = target - released;
    const ok = subsets.filter((x) => x.n >= need).sort((a, b) => a.set.length - b.set.length || b.n - a.n);
    if (!ok.length) return { target, need, reachable: false, bestPossible: released + all.length };
    const k = ok[0].set.length;
    return { target, need, reachable: true, minimumDecisions: k, sets: ok.filter((x) => x.set.length === k).map((x) => ({ decisions: x.set, readyCells: x.n, total: released + x.n })) };
};
const frontier = [];
for (let k = 0; k <= DECISIONS.length; k++) {
    const best = subsets.filter((x) => x.set.length === k).sort((a, b) => b.n - a.n)[0];
    frontier.push({ decisions: k, best: best.set, readyCells: best.n, total: released + best.n, pct: +((100 * (released + best.n)) / 168).toFixed(1) });
}

// Sensitivity: the same search with (a) D1-B counted when some seats are determinate, (b) D-1 option T1 instead of D1-B.
const sensitivity = {};
const strictCells = perCell;
for (const [name, prof, part] of [['D1B_PARTIAL_SEATS', 'W2_FOLD', true], ['D1_T1_INSTEAD', 'T1', false], ['D1_HYPOTHETICAL_PERFECT', 'PERFECT', false]]) {
    perCell = buildPerCell(prof, part);
    const subs = [];
    for (let m = 0; m < 1 << DECISIONS.length; m++) { const st = new Set(DECISIONS.filter((_, i) => m & (1 << i))); subs.push({ set: [...st], n: count(st).length }); }
    const fr = [];
    for (let k = 0; k <= DECISIONS.length; k++) { const b = subs.filter((x) => x.set.length === k).sort((a, c) => c.n - a.n)[0]; fr.push({ decisions: k, best: b.set, total: released + b.n, pct: +((100 * (released + b.n)) / 168).toFixed(1) }); }
    const th = [143, 152].map((t) => { const ok = subs.filter((x) => released + x.n >= t).sort((a, c) => a.set.length - c.set.length || c.n - a.n); return ok.length ? { target: t, minimumDecisions: ok[0].set.length, sets: ok.filter((x) => x.set.length === ok[0].set.length).map((x) => ({ decisions: x.set, total: released + x.n })) } : { target: t, reachable: false }; });
    sensitivity[name] = { maxTotal: released + count(new Set(DECISIONS)).length, thresholds: th, frontier: fr };
}
perCell = strictCells;
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const out = {
    occurrences: { schema: 'b3.chinhtinh-decisions-2-occurrences/1', status: 'RESEARCH_ONLY_AWAITING_OWNER', j2: { path: path.relative(R, J2_PATH).replace(/\\/g, '/'), sha256: sha(j2raw), lines: J2.length }, note: 'Tags are lexical heuristics to sort occurrences for the owner; they are not readings.', terms: occurrences },
    unlocks: {
        schema: 'b3.chinhtinh-decisions-2-unlocks/1', status: 'RESEARCH_ONLY_AWAITING_OWNER',
        basis: { remainingCells: 'chinhtinh-remaining-cells/remaining-cells.json', recomputedAgainst: cells.recomputedAgainst, released, blocked: blocked.length, d1Matrix: 'chinhtinh-d1/d1-options.generated.json W2_FOLD (= D1-B)' },
        rule: 'A BLOCKED cell counts as fully source-ready under a decision set only if every requirement derived from every blocker row (type plus operands named in its verbatim/detail) is in the set, and, if D-1 is required, every relevant d1-options row is fully determinate under W2_FOLD. Requirements prefixed NEVER are not addressed by any packet here. Ready is not released: AI editorial verification and regression validation still apply.',
        decisions: DECISIONS, touches, alone, withD1B: withD1, allDecisions: all, neverCells, perCell,
        thresholds: [minFor(143), minFor(152)], frontier, sensitivity,
    },
};
const files = { 'occurrences.generated.json': out.occurrences, 'unlocks.generated.json': out.unlocks };
const mode = process.argv[2];
let stale = 0;
for (const [f, v] of Object.entries(files)) {
    const p = path.join(HERE, f); const s = `${JSON.stringify(v, null, 2)}\n`;
    if (mode === '--write') fs.writeFileSync(p, s);
    else if (mode === '--check') { if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) { console.error(`STALE ${f}`); stale++; } }
}
if (stale) process.exit(1);
const u = out.unlocks;
console.log(JSON.stringify({ released, blocked: blocked.length, all: all.length, never: neverCells.length, alone: Object.fromEntries(Object.entries(u.alone).map(([k, v]) => [k, v.length])), withD1B: Object.fromEntries(Object.entries(u.withD1B).map(([k, v]) => [k, v.length])), thresholds: u.thresholds, frontier: u.frontier.map((f) => `${f.decisions}:${f.total}(${f.pct}%) ${f.best.join('+')}`), sens: Object.fromEntries(Object.entries(u.sensitivity).map(([k, v]) => [k, { max: v.maxTotal, th: v.thresholds, fr: v.frontier.map((f) => `${f.decisions}:${f.total} ${f.best.join('+')}`) }])) }, null, 1));

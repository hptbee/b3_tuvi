#!/usr/bin/env node
// Research CI validator for the supplementary dispute packet of the 168-cell coverage ledger. Checks:
//  1. input pins and regeneration (build-disputes --check);
//  2. identity: 168 cells in the frozen ledger's order, equal to the engine catalogs (read-only import);
//  3. state vocabulary;
//  4. every JSON pointer resolves in its committed file to the asserted values, and every asserted line span
//     hash-verifies; every derived file pin matches;
//  5. an independent recount of every cell state from the raw inputs (own J2 attribution code, no builder helpers).
// Run from the repository root: node docs/knowledge/research/v3-p2-cell-coverage-ledger-disputes/validate-disputes.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { check, CELLS, SUMMARY, METHOD } from './build-disputes.mjs';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';

const root = new URL('../../../../', import.meta.url);
const textCache = new Map();
export const text = (p) => { if (!textCache.has(p)) textCache.set(p, readFileSync(new URL(p, root), 'utf8').replace(/\r\n/g, '\n')); return textCache.get(p); };
const jsonCache = new Map();
export const json = (p) => { if (!jsonCache.has(p)) jsonCache.set(p, JSON.parse(text(p))); return jsonCache.get(p); };
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const lineSpanSha = (p, a, b) => sha(text(p).split('\n').slice(a - 1, b).join('\n'));

/** RFC 6901 JSON pointer lookup; undefined when any segment is missing. */
export function resolvePointer(doc, pointer) {
    if (pointer === '') return doc;
    if (typeof pointer !== 'string' || !pointer.startsWith('/')) return undefined;
    let x = doc;
    for (const raw of pointer.slice(1).split('/')) {
        const k = raw.replace(/~1/g, '/').replace(/~0/g, '~');
        if (x === null || typeof x !== 'object' || !Object.prototype.hasOwnProperty.call(x, k)) return undefined;
        x = x[k];
    }
    return x;
}

function* pointersIn(x, where = '') {
    if (Array.isArray(x)) { for (let i = 0; i < x.length; i++) yield* pointersIn(x[i], `${where}/${i}`); return; }
    if (!x || typeof x !== 'object') return;
    if (typeof x.path === 'string' && typeof x.pointer === 'string') { yield [where, x]; return; }
    for (const [k, v] of Object.entries(x)) if (v && typeof v === 'object') yield* pointersIn(v, `${where}/${k}`);
}

/** Every pointer resolves and matches; asserted line spans hash-verify (SPECS spans through SPECS.sources). */
export function validatePointers(doc, read = json) {
    const problems = [];
    let count = 0, spans = 0;
    const specs = read(json(METHOD).inputs.contextualSpecs);
    for (const [where, e] of pointersIn(doc)) {
        count++;
        let d;
        try { d = read(e.path); } catch { problems.push(`${where}: unreadable ${e.path}`); continue; }
        const t = resolvePointer(d, e.pointer);
        if (t === undefined) { problems.push(`${where}: unresolved ${e.path}#${e.pointer}`); continue; }
        if ('equals' in e) { if (t !== e.equals) problems.push(`${where}: ${e.path}#${e.pointer} is not ${JSON.stringify(e.equals)}`); continue; }
        if (!e.assert || !Object.keys(e.assert).length) { problems.push(`${where}: pointer without assertion ${e.path}#${e.pointer}`); continue; }
        for (const [k, v] of Object.entries(e.assert)) if (t?.[k] !== v) problems.push(`${where}: ${e.path}#${e.pointer}/${k} is not ${JSON.stringify(v)}`);
        const a = e.assert;
        if (Number.isInteger(a.startLine) && Number.isInteger(a.endLine)) {
            const file = a.path ?? specs.sources[a.source]?.path, want = a.sha256 ?? a.lfSha256;
            if (!file || !want) { problems.push(`${where}: span without file or hash`); continue; }
            spans++;
            if (lineSpanSha(file, a.startLine, a.endLine) !== want) problems.push(`${where}: span hash mismatch ${file}:${a.startLine}-${a.endLine}`);
        }
    }
    for (const [p, h] of Object.entries(doc.derivedFilePins || {})) if (sha(text(p)) !== h) problems.push(`derived pin changed: ${p}`);
    return { problems, count, spans };
}

export function validateIdentity(doc, method, frozen) {
    const problems = [];
    const stars = listCatalogStars().filter((s) => s.category === 'chinh_tinh').map((s) => s.starId), palaces = [...PALACE_FUNCTION_ORDER];
    if (stars.length !== 14 || palaces.length !== 12) problems.push('catalog is not 14 major stars x 12 palaces');
    if (JSON.stringify(frozen.starOrder) !== JSON.stringify(stars) || JSON.stringify(frozen.palaceOrder) !== JSON.stringify(palaces)) problems.push('frozen ledger order differs from the engine catalogs');
    const want = palaces.flatMap((p) => stars.map((s) => `${p}:${s}`));
    if (JSON.stringify(doc.cells.map((c) => c.cellId)) !== JSON.stringify(want)) problems.push('cells are not the 168 canonical cells in canonical order');
    for (const c of doc.cells) if (c.cellId !== `${c.palaceId}:${c.starId}`) problems.push(`${c.cellId}: id mismatch`);
    for (const [k, v] of [['scope', 'RESEARCH_ONLY'], ['releaseAuthority', 'NONE'], ['method', 'NONE'], ['meaningAuthored', false]]) if (doc[k] !== v || method[k] !== v) problems.push(`${k} must be ${JSON.stringify(v)}`);
    for (const c of doc.cells) for (const [axis, { states }] of Object.entries(method.axes)) if (!states.includes(c[axis]?.state)) problems.push(`${c.cellId}: ${axis} state ${c[axis]?.state} not in vocabulary`);
    return problems;
}

// ---------- Independent recount ----------
/** Line -> {palace, entry} from the authored heading lines (not the heading regex), entry rules re-implemented. */
export function attributeJ2(method, j2) {
    const L = j2.split('\n'), out = [null];
    const heads = Object.entries(method.j2HeadingLines).sort((x, y) => x[1] - y[1]);
    const hz = method.j2StarOrder.map((s) => method.starTokens[s][0]);
    let palace = null, entry = null;
    for (let n = 1; n <= L.length; n++) {
        const t = L[n - 1];
        const h = heads.find(([, line]) => line === n);
        if (n >= method.j2FooterLine) { out.push({ palace: null }); continue; }
        if (h) { if (!t.startsWith(method.palaceSectionHanzi[h[0]])) throw Error(`J2 line ${n} is not the ${h[0]} heading`); palace = h[0]; entry = null; out.push({ palace, entry: 'INTRO' }); continue; }
        if (!palace) { out.push({ palace: null }); continue; }
        if (palace === 'menh') {
            const s = t.trim().replace(/​/g, '');
            if ([...s].length === 2 && /^\p{Script=Han}+$/u.test(s)) entry = hz.includes(s) ? method.j2StarOrder[hz.indexOf(s)] : 'NON_MAJOR';
        } else {
            const k = hz.findIndex((z) => t.startsWith(z));
            if (k >= 0 && !(entry !== null && t.slice(2, 3) === '同')) entry = method.j2StarOrder[k];
            else if (method.supportingEntryPrefixes.some((p) => t.startsWith(p))) entry = 'NON_MAJOR';
        }
        out.push({ palace, entry: entry ?? 'INTRO' });
    }
    for (const [s, line] of Object.entries(method.j2MenhMajorHeadingLines)) if (out[line]?.entry !== s || out[line - 1]?.entry === s) throw Error(`J2 Mệnh heading ${s} not at ${line}`);
    return out;
}

export function recount(method, read = json, readText = text) {
    const i = method.inputs, j2 = readText(i.j2), home = attributeJ2(method, j2);
    const kri = read(i.knowledgeRecordIndex), specs = read(i.contextualSpecs), ss = read(i.starSpecs), disp = read(i.dispositions), frozen = read(i.frozenLedger);
    const fileId = (p) => sha(readText(p)), J2ID = fileId(i.j2);
    const has = (t, toks) => toks.some((x) => t.includes(x));
    const verdict = (fid, file, n, palaceId, starId) => {
        const t = readText(file).split('\n')[n - 1] ?? '';
        if (fid === J2ID && home[n]?.palace) {
            if (home[n].palace !== palaceId) return 'REJ';
            if (home[n].entry === starId) return 'OWN';
            return has(t, method.starTokens[starId]) ? 'NAMED' : 'REJ';
        }
        return has(t, method.starTokens[starId]) && has(t, method.palaceTokens[palaceId]) ? 'NAMED' : 'REJ';
    };
    const tierOfSpan = (cellSpans, file, a, b, palaceId, starId) => {
        const fid = fileId(file);
        if (fid === J2ID) { const keys = new Set(); for (let n = a; n <= b; n++) keys.add(home[n]?.palace ? `${home[n].palace}/${home[n].entry}` : 'X'); if (keys.size > 1) return null; }
        let best = null;
        for (const s of cellSpans) {
            if (s.fid !== fid) continue;
            for (let n = Math.max(a, s.a); n <= Math.min(b, s.b); n++) {
                const v = verdict(fid, file, n, palaceId, starId);
                if (v === 'OWN') return 'OWN';
                if (v === 'NAMED') best = 'NAMED';
            }
        }
        return best;
    };
    const recCell = new Map();
    const out = {};
    for (const fc of frozen.cells) {
        const [palaceId, starId] = fc.cellId.split(':');
        const kc = kri.cells.find((c) => c.cellId === fc.cellId), spans = [];
        for (const id of kc?.recordIds ?? []) {
            recCell.set(id, fc.cellId);
            const r = kri.records.find((x) => x.recordId === id), rec = read(r.file).records.find((x) => x.recordId === id);
            for (const s of rec.sourceReferences ?? []) if (Number.isInteger(s.location?.startLine)) spans.push({ fid: fileId(s.location.path), a: s.location.startLine, b: s.location.endLine });
        }
        const own = [], named = [];
        for (const d of specs.disputes) {
            if (d.state !== 'OPEN') continue;
            let best = null;
            for (const e of d.evidence ?? []) { const t = tierOfSpan(spans, specs.sources[e.source].path, e.startLine, e.endLine, palaceId, starId); if (t === 'OWN') { best = 'OWN'; break; } if (t) best = t; }
            if (best === 'OWN') own.push(d.id); else if (best === 'NAMED') named.push(d.id);
        }
        const dOwn = [], dNamed = [];
        const scan = (list, prefix) => list.forEach((d, n) => {
            const id = d.dispositionId ?? `${prefix}/${n}`;
            if ((d.recordIds ?? []).some((r) => recCell.get(r) === fc.cellId)) { dOwn.push(id); return; }
            let best = null;
            for (const s of [...(d.exactSourceSpans ?? []), ...(Array.isArray(d.evidence) ? d.evidence : [])]) {
                if (!Number.isInteger(s?.startLine)) continue;
                const t = tierOfSpan(spans, s.path, s.startLine, s.endLine, palaceId, starId);
                if (t === 'OWN') { best = 'OWN'; break; } if (t) best = t;
            }
            if (best === 'OWN') dOwn.push(id); else if (best === 'NAMED') dNamed.push(id);
        });
        scan(disp.dispositions, 'dispositions');
        scan(disp.p1Followups ?? [], 'p1Followups');
        const units = ss.units.filter((u) => u.starId === starId && u.palace === palaceId);
        const unitIds = [...new Set(units.flatMap((u) => u.disputes ?? []))].sort();
        const candidates = specs.candidates.filter((c) => c.starId === starId && c.palaceRole === palaceId).length;
        const ownState = fc.DISPUTED.state === 'DISPUTED' || own.length || dOwn.length || unitIds.length;
        // Affects links: candidate id 'CSI-v<n>-' + starId + '-' + palaceId + '-<nn>' (matched by building the expected infix).
        const infix = `-${starId}-${palaceId}-`;
        const affects = [...new Set(specs.disputes.filter((d) => (d.affects ?? []).some((a) => /^CSI-v\d+-/.test(a) && a.replace(/^CSI-v\d+/, '').replace(/\d+$/, '') === infix)).map((d) => d.id))].sort();
        const affectsOnly = affects.filter((id) => !own.includes(id) && !unitIds.includes(id));
        out[fc.cellId] = { own: own.sort(), named: named.sort(), dispositions: dOwn, dispositionsNamed: dNamed, unitIds, candidates, affects, affectsOnly,
            affectsState: !affects.length ? 'NONE' : affectsOnly.length ? 'AFFECTS_LINK_ONLY' : 'CONFIRMED_BY_OVERLAP',
            state: ownState ? 'DISPUTED' : named.length || dNamed.length ? 'DISPUTED_NAMED_ONLY' : 'NONE_RECORDED' };
    }
    return out;
}

export function compareRecount(doc, counts) {
    const problems = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const c of doc.cells) {
        const r = counts[c.cellId];
        if (!r) { problems.push(`${c.cellId}: not recounted`); continue; }
        if (!same(c.SPECS_DISPUTE.disputeIds, r.own)) problems.push(`${c.cellId}: SPECS own-passage ids ${c.SPECS_DISPUTE.disputeIds} != recount ${r.own}`);
        if (!same(c.SPECS_DISPUTE.namedOnlyIds, r.named)) problems.push(`${c.cellId}: SPECS named ids differ from recount`);
        if (!same(c.DISPOSITION.ids, r.dispositions)) problems.push(`${c.cellId}: disposition ids ${c.DISPOSITION.ids} != recount ${r.dispositions}`);
        if (!same(c.DISPOSITION.namedOnlyIds, r.dispositionsNamed)) problems.push(`${c.cellId}: named disposition ids differ from recount`);
        if (!same(c.UNIT_DISPUTE_IDS.ids, r.unitIds)) problems.push(`${c.cellId}: unit dispute ids differ from recount`);
        if (!same(c.SPECS_AFFECTS.ids, r.affects) || !same(c.SPECS_AFFECTS.affectsOnlyIds, r.affectsOnly) || c.SPECS_AFFECTS.state !== r.affectsState) problems.push(`${c.cellId}: SPECS_AFFECTS differs from recount`);
        if (c.DISPUTED_CORRECTED.advisory !== (r.affectsState === 'AFFECTS_LINK_ONLY' ? 'AFFECTS_LINK_ONLY' : null) || !same(c.DISPUTED_CORRECTED.affectsOnlyIds, r.affectsOnly)) problems.push(`${c.cellId}: DISPUTED_CORRECTED advisory differs from recount`);
        if (c.CANDIDATE_SPECS.count !== r.candidates || c.CANDIDATE_SPECS.candidates.length !== r.candidates) problems.push(`${c.cellId}: candidate count differs from recount`);
        if (c.DISPUTED_CORRECTED.state !== r.state) problems.push(`${c.cellId}: DISPUTED_CORRECTED ${c.DISPUTED_CORRECTED.state} != recount ${r.state}`);
        if (c.DISPUTED_CORRECTED.changed !== (c.DISPUTED_CORRECTED.state !== c.frozenLedger.DISPUTED.state)) problems.push(`${c.cellId}: changed flag wrong`);
    }
    return problems;
}

export function validateSummary(doc, summary) {
    const problems = [];
    if (summary.cells !== 168) problems.push('summary is not over 168 cells');
    for (const [axis, t] of Object.entries(summary.perAxis)) {
        if (Object.values(t).reduce((a, b) => a + b, 0) !== 168) problems.push(`${axis}: counts do not sum to 168`);
        for (const [s, n] of Object.entries(t)) if (doc.cells.filter((c) => c[axis].state === s).length !== n) problems.push(`${axis}.${s}: summary count differs`);
    }
    const affOnly = doc.cells.filter((c) => c.SPECS_AFFECTS.state === 'AFFECTS_LINK_ONLY').map((c) => c.cellId);
    if (JSON.stringify(affOnly) !== JSON.stringify(summary.affectsLinks.affectsLinkOnlyCells.map((c) => c.cellId))) problems.push('affectsLinkOnlyCells differ from the cells');
    if (summary.affectsLinks.links !== doc.cells.reduce((n, c) => n + c.SPECS_AFFECTS.items.length, 0)) problems.push('affects link count differs from the cells');
    const changed = doc.cells.filter((c) => c.DISPUTED_CORRECTED.changed).map((c) => c.cellId);
    if (JSON.stringify(changed) !== JSON.stringify(summary.changedCells.map((c) => c.cellId))) problems.push('changedCells differ from the cells');
    return problems;
}

export function validate() {
    const problems = check();
    const doc = json(CELLS), summary = json(SUMMARY), method = json(METHOD);
    problems.push(...validateIdentity(doc, method, json(method.inputs.frozenLedger)));
    const { problems: p, count, spans } = validatePointers(doc);
    problems.push(...p);
    problems.push(...validatePointers(summary).problems);
    let counts;
    try { counts = recount(method); problems.push(...compareRecount(doc, counts)); } catch (e) { problems.push(`recount failed: ${e.message}`); }
    problems.push(...validateSummary(doc, summary));
    return { problems, pointers: count, spans };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { problems, pointers, spans } = validate();
    if (problems.length) { console.error(problems.slice(0, 50).join('\n')); process.exit(1); }
    console.log(`v3-p2-cell-coverage-ledger-disputes: PASSED (168 cells, ${pointers} pointers resolved, ${spans} line spans hash-verified, independent recount equal)`);
}

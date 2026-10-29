#!/usr/bin/env node
// Research CI validator for the 168-cell coverage ledger. Checks input pins, regeneration (build-ledger --check),
// canonical identity and that every evidence pointer resolves in its committed file to the asserted values.
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { check, readJson, LEDGER, SUMMARY, METHOD, MAJOR_STARS, PALACES } from './build-ledger.mjs';

/** RFC 6901 JSON pointer lookup; returns undefined when any segment is missing. */
export function resolvePointer(doc, pointer) {
    if (pointer === '') return doc;
    if (!pointer.startsWith('/')) return undefined;
    let x = doc;
    for (const raw of pointer.slice(1).split('/')) {
        const k = raw.replace(/~1/g, '/').replace(/~0/g, '~');
        if (x === null || typeof x !== 'object' || !Object.prototype.hasOwnProperty.call(x, k)) return undefined;
        x = x[k];
    }
    return x;
}

export function* pointersOf(cell) {
    for (const e of cell.SOURCE_LOCATED.evidence) yield e;
    for (const e of cell.NAVIGATION_LITERAL.evidence) yield e;
    for (const u of cell.UNIT_AUTHORED.units) yield u.evidence;
    for (const u of cell.EXECUTABLE.units) yield u.evidence;
    for (const s of cell.DISPUTED.signals) yield s.evidence;
    for (const s of cell.UNRESOLVED.items) yield s.evidence;
    for (const r of cell.RELEASED.candidatesDetail) yield r.evidence;
}

export function validatePointers(ledger, read = readJson) {
    const problems = [], cache = new Map();
    const doc = (p) => { if (!cache.has(p)) { try { cache.set(p, read(p)); } catch { cache.set(p, undefined); } } return cache.get(p); };
    let count = 0;
    for (const cell of ledger.cells) for (const e of pointersOf(cell)) {
        count++;
        const d = doc(e.path);
        if (d === undefined) { problems.push(`${cell.cellId}: unreadable ${e.path}`); continue; }
        const t = resolvePointer(d, e.pointer);
        if (t === undefined) { problems.push(`${cell.cellId}: unresolved ${e.path}#${e.pointer}`); continue; }
        if ('equals' in e) { if (t !== e.equals) problems.push(`${cell.cellId}: ${e.path}#${e.pointer} is not ${JSON.stringify(e.equals)}`); continue; }
        if (!e.assert || !Object.keys(e.assert).length) { problems.push(`${cell.cellId}: pointer without assertion ${e.path}#${e.pointer}`); continue; }
        for (const [k, v] of Object.entries(e.assert)) if (t?.[k] !== v) problems.push(`${cell.cellId}: ${e.path}#${e.pointer}/${k} is not ${JSON.stringify(v)}`);
    }
    return { problems, count };
}

export function validateIdentity(ledger, method, nav) {
    const problems = [];
    if (MAJOR_STARS.length !== 14 || PALACES.length !== 12) problems.push('catalog is not 14 major stars x 12 palaces');
    const navStars = nav.stars.map((s) => s.starId).sort(), navPalaces = nav.palaces.map((p) => p.palaceId).sort();
    if (JSON.stringify(navStars) !== JSON.stringify([...MAJOR_STARS].sort())) problems.push('catalog major stars differ from navigation index stars');
    if (JSON.stringify(navPalaces) !== JSON.stringify([...PALACES].sort())) problems.push('catalog palaces differ from navigation index palaces');
    const ids = ledger.cells.map((c) => c.cellId);
    const want = PALACES.flatMap((p) => MAJOR_STARS.map((s) => `${p}:${s}`));
    if (JSON.stringify(ids) !== JSON.stringify(want)) problems.push('ledger cells are not the 168 canonical cells in canonical order');
    for (const c of ledger.cells) if (c.cellId !== `${c.palaceId}:${c.starId}`) problems.push(`${c.cellId}: id mismatch`);
    for (const [k, v] of [['scope', 'RESEARCH_ONLY'], ['releaseAuthority', 'NONE'], ['method', 'NONE'], ['meaningAuthored', false]]) {
        if (ledger[k] !== v || method[k] !== v) problems.push(`${k} must be ${JSON.stringify(v)}`);
    }
    for (const c of ledger.cells) for (const [axis, { states }] of Object.entries(method.axes)) if (!states.includes(c[axis]?.state)) problems.push(`${c.cellId}: ${axis} state ${c[axis]?.state} not in vocabulary`);
    for (const c of ledger.cells) {
        const e = c.EXECUTABLE, counted = {};
        for (const u of e.units) counted[u.disposition] = (counted[u.disposition] || 0) + 1;
        const same = JSON.stringify(Object.entries(counted).sort()) === JSON.stringify(Object.entries(e.unitDispositions || {}).sort());
        if (!same || e.units.length !== c.UNIT_AUTHORED.unitCount) problems.push(`${c.cellId}: unitDispositions do not match its units`);
        if (e.aggregation !== 'ANY_UNIT') problems.push(`${c.cellId}: EXECUTABLE aggregation must be ANY_UNIT`);
        const want = !e.units.length ? 'NO_UNITS' : counted.EXECUTABLE ? 'ANY_UNIT_EXECUTABLE' : counted.EXECUTABLE_WITH_UNRESOLVED_OPERANDS ? 'ANY_UNIT_EXECUTABLE_WITH_UNRESOLVED_OPERANDS' : 'ALL_UNITS_BLOCKED';
        if (e.state !== want) problems.push(`${c.cellId}: EXECUTABLE state ${e.state} is not ${want}`);
    }
    return problems;
}

export function validate() {
    const problems = check();
    const ledger = readJson(LEDGER), method = readJson(METHOD);
    problems.push(...validateIdentity(ledger, method, readJson(method.inputs.navigationIndex)));
    const { problems: p, count } = validatePointers(ledger);
    problems.push(...p);
    if (readJson(SUMMARY).cells !== 168) problems.push('summary is not over 168 cells');
    return { problems, pointers: count };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { problems, pointers } = validate();
    if (problems.length) { console.error(problems.slice(0, 50).join('\n')); process.exit(1); }
    console.log(`v3-p2-cell-coverage-ledger: PASSED (168 cells, ${pointers} evidence pointers resolved)`);
}

#!/usr/bin/env node
// INTERNAL DEVELOPER PREVIEW of the contextual star resolver. Not a product feature, not an API, not a release.
// Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §8.
//
//   node backend/scripts/contextualPreview.mjs --solar YYYY-MM-DD --hour <1..12> --gender m|f [--preview]
//
// --hour is the engine's hour-branch index (1 = Tí ... 12 = Hợi), the value calculateTuVi receives. The chart is cast
// through the same path as the engineering cohort (castChart of semanticDiagnosticsReport.mjs: solarToLunar,
// calculateTuVi, normalizeChart). The resolver runs with enabled: true and asIfEnabled: true, so every contextual
// entry is evaluated although every committed entry stays disabled; every candidate is WITHHELD. The result JSON is
// printed to stdout. With --preview, the internal editorial file (contextual-stars-v2/inputs/editorial-vi.json, schema
// b3.contextual-editorial-vi/2), when present, is passed in and the resolver attaches its paragraphs to MATCH entries
// as INTERNAL_PREVIEW_NOT_RELEASED.
//
// Nothing in the runtime imports this file (isolation test). It opens no port, makes no network request, calls no
// model and writes no file.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';
import { EDITORIAL_SCHEMA_V2, editorialEntryProblems } from '../src/knowledge/semantics/contextualQuality.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { castChart } from './semanticDiagnosticsReport.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const EDITORIAL_PATH = 'docs/knowledge/research/contextual-stars-v2/inputs/editorial-vi.json';
export const EDITORIAL_SCHEMA = EDITORIAL_SCHEMA_V2;
const USAGE = 'usage: contextualPreview.mjs --solar YYYY-MM-DD --hour <1..12> --gender m|f [--preview]';

/** Parse the command line. Returns { ok, error, args: { year, month, day, hourBranch, gender, preview } }. */
export function parseArgs(argv) {
    const value = (flag) => { const i = argv.indexOf(flag); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : null; };
    const known = new Set(['--solar', '--hour', '--gender', '--preview']);
    for (let i = 0; i < argv.length; i++) {
        if (!known.has(argv[i])) return { ok: false, error: `unknown argument ${argv[i]}` };
        if (argv[i] !== '--preview') i++;
    }
    const solar = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value('--solar') ?? '');
    const hour = /^(\d{1,2})$/.exec(value('--hour') ?? '');
    const gender = value('--gender');
    if (!solar) return { ok: false, error: '--solar must be YYYY-MM-DD' };
    const [year, month, day] = solar.slice(1).map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day || year < 1900 || year > 2100) return { ok: false, error: '--solar must be a real date in 1900..2100' };
    if (!hour || Number(hour[1]) < 1 || Number(hour[1]) > 12) return { ok: false, error: '--hour must be an hour-branch index 1..12 (1 = Tí)' };
    if (gender !== 'm' && gender !== 'f') return { ok: false, error: '--gender must be m or f' };
    return { ok: true, error: null, args: { year, month, day, hourBranch: Number(hour[1]), gender: gender === 'm' ? 1 : -1, preview: argv.includes('--preview') } };
}

/**
 * The editorial entries of a b3.contextual-editorial-vi/2 document, validated: { "<candidateId>": {polarity,
 * paragraphs, conditionNote, cautionNote?, conflictNote?, attribution} } for the quality linter. Returns
 * { ok, error, entries }.
 */
export function editorialEntriesFromDocument(doc) {
    if (!doc || typeof doc !== 'object' || Array.isArray(doc) || doc.schema !== EDITORIAL_SCHEMA || !doc.entries || typeof doc.entries !== 'object' || Array.isArray(doc.entries)) {
        return { ok: false, error: `editorial file must be {schema: ${EDITORIAL_SCHEMA}, entries: {<candidateId>: {polarity, paragraphs, conditionNote, cautionNote?, conflictNote?, attribution}}}`, entries: null };
    }
    const entries = {};
    for (const [id, e] of Object.entries(doc.entries).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
        const problems = editorialEntryProblems(e, `editorial entry ${id}`);
        if (problems.length) return { ok: false, error: problems.join('; '), entries: null };
        entries[id] = e;
    }
    return { ok: true, error: null, entries };
}

/**
 * Editorial map for the resolver preview: { "<candidateId>": "<paragraphs joined by a blank line>" }. Returns
 * { ok, error, editorial }.
 */
export function editorialFromDocument(doc) {
    const read = editorialEntriesFromDocument(doc);
    if (!read.ok) return { ok: false, error: read.error, editorial: null };
    return { ok: true, error: null, editorial: Object.fromEntries(Object.entries(read.entries).map(([id, e]) => [id, e.paragraphs.join('\n\n')])) };
}

export function readEditorialDocument(root = ROOT) {
    const file = join(root, EDITORIAL_PATH);
    if (!existsSync(file)) return { ok: true, error: null, doc: null };
    try { return { ok: true, error: null, doc: JSON.parse(readFileSync(file, 'utf8')) }; } catch { return { ok: false, error: `${EDITORIAL_PATH}: not valid JSON`, doc: null }; }
}

export function loadEditorial(root = ROOT) {
    const read = readEditorialDocument(root);
    if (!read.ok || read.doc === null) return { ok: read.ok, error: read.error, editorial: null };
    return editorialFromDocument(read.doc);
}

/** Cast the chart on the cohort path and run the resolver as if every entry were enabled. Returns the resolver result. */
export function contextualPreview({ year, month, day, hourBranch, gender, preview }, { root = ROOT, editorial } = {}) {
    const clockHour = 2 * (hourBranch - 1);
    if (hourBranchIndex(clockHour) !== hourBranch) throw new Error('hour-branch mapping changed');
    const chart = castChart({ year, month, day, hour: clockHour, gender });
    const options = { enabled: true, asIfEnabled: true };
    if (preview) {
        const ed = editorial === undefined ? loadEditorial(root) : { ok: true, editorial };
        if (!ed.ok) throw new Error(ed.error);
        options.preview = true;
        if (ed.editorial) options.editorial = ed.editorial;
    }
    return resolveContextualInterpretation(chart, options);
}

function main(argv) {
    const parsed = parseArgs(argv);
    if (!parsed.ok) { console.error(`${parsed.error}\n${USAGE}`); return 2; }
    let result;
    try { result = contextualPreview(parsed.args); } catch (e) { console.error(e.message); return 1; }
    if (parsed.args.preview && !existsSync(join(ROOT, EDITORIAL_PATH))) console.error(`note: ${EDITORIAL_PATH} is absent; previews show EDITORIAL_UNAVAILABLE`);
    console.error('INTERNAL PREVIEW: every entry evaluated as if enabled; nothing is approved or released (eligibility WITHHELD).');
    console.log(JSON.stringify(result, null, 2));
    return result.ok ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main(process.argv.slice(2));
}

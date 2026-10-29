#!/usr/bin/env node
// Validator for the v3-m3-menh-wave1b-units packet (research CI). Deterministic and static: no engine, no network.
//  1. Rebuilds wave1b-units.json in memory (build-units.mjs checks J2 hashes, clauses, plan rows and coverage, node
//     origins, conventions, placeholders, tree limits, relations) and requires the committed file to be current.
//  2. Checks packet invariants on the document: status axes and publication WITHHELD, vocabularies, no evaluative
//     numbers, witness coverage per unit (>= 1 POSITIVE, >= 2 NEGATIVE, all ENGINE_CAST, birth input recorded).
//  3. Checks that the committed engine evidence (witness-verification.json, from tools/verify-witnesses.mjs) belongs to
//     the current units file and reports every witness verified.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, serialize, sha, HERE, RESULTS, ROLES } from './build-units.mjs';

const lf = (t) => t.replace(/\r\n/g, '\n');
const readHere = (f) => lf(readFileSync(join(HERE, f), 'utf8'));
const FORBIDDEN_KEYS = /^(score|scores|weight|weights|points|rank|ranking|probability|confidence|strength|percent|percentage|ratio)$/i;

export function checkDoc(doc) {
    const p = [];
    const walk = (v, path) => {
        if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
        else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (FORBIDDEN_KEYS.test(k)) p.push(`${path}.${k}: evaluative number field (contract §9)`); walk(x, `${path}.${k}`); }
    };
    walk(doc, '$');
    if (doc.method !== 'NONE' || doc.releaseAuthority !== 'NONE' || doc.scope !== 'RESEARCH_ONLY') p.push('packet must be method NONE, releaseAuthority NONE, scope RESEARCH_ONLY');
    for (const u of doc.units) {
        const at = u.unitId;
        if (u.publication !== 'WITHHELD' || u.status?.editorialRelease !== 'WITHHELD') p.push(`${at}: publication must be WITHHELD`);
        if (u.status?.sourceFidelity !== 'NOT_REVIEWED' || u.status?.traditionalValidation !== 'NONE' || u.status?.sourceAuthentication !== 'UNRESOLVED' || u.status?.rights !== 'UNRESOLVED') p.push(`${at}: status axes must stay NOT_REVIEWED / NONE / UNRESOLVED`);
        if (u.nature !== 'TRADITIONAL_SYMBOLIC') p.push(`${at}: nature`);
        if (u.nodes.some((n) => !n.origin)) p.push(`${at}: node without origin`);
        const ws = u.witnesses || [];
        if (ws.some((w) => w.kind !== 'ENGINE_CAST')) p.push(`${at}: every witness must be ENGINE_CAST`);
        if (new Set(ws.map((w) => w.id)).size !== ws.length) p.push(`${at}: duplicate witness id`);
        for (const w of ws) {
            if (!ROLES.includes(w.role) || !RESULTS.includes(w.expected)) p.push(`${at} ${w.id}: role/result vocabulary`);
            if (!w.cast || !w.requiredFacts || !w.observed) p.push(`${at} ${w.id}: birth input, requiredFacts and observed facts are required`);
            if (w.role === 'NEGATIVE' && w.expected !== 'DOES_NOT_APPLY') p.push(`${at} ${w.id}: a NEGATIVE witness must be DOES_NOT_APPLY`);
            if (w.role === 'POSITIVE' && ['DOES_NOT_APPLY', 'EXCLUDED'].includes(w.expected)) p.push(`${at} ${w.id}: a POSITIVE witness cannot be ${w.expected}`);
            if (['UNRESOLVED', 'EXCLUDED', 'CONTESTED'].includes(w.role) && w.expected !== w.role) p.push(`${at} ${w.id}: role ${w.role} with result ${w.expected}`);
        }
        if (ws.filter((w) => w.role === 'POSITIVE').length < 1) p.push(`${at}: no POSITIVE engine-cast witness`);
        if (ws.filter((w) => w.role === 'NEGATIVE').length < 2) p.push(`${at}: fewer than 2 NEGATIVE engine-cast witnesses`);
        const pos = ws.find((w) => w.role === 'POSITIVE');
        if (!u.expected || u.expected.result !== pos?.expected) p.push(`${at}: expected must be the POSITIVE witness result`);
        if (u.notComputable.length + u.alternatives.length > 0 && pos?.expected === 'APPLIES' && u.alternatives.some((a) => a.convention === 'SCOPE-1') && !ws.some((w) => w.expected === 'UNRESOLVED')) p.push(`${at}: SCOPE-1 unit needs an UNRESOLVED (co-hosted) witness`);
    }
    return p;
}

export function validate({ src, witnessInputs, doc: docOverride, verification } = {}) {
    const problems = [];
    const { doc: built, errors } = build({ ...(src ? { src } : {}), ...(witnessInputs ? { witnessInputs } : {}) });
    problems.push(...errors);
    if (errors.length) return problems;
    const doc = docOverride ?? built;
    const text = serialize(doc);
    if (!src && !witnessInputs && !docOverride && text !== readHere('wave1b-units.json')) problems.push('wave1b-units.json is stale (node build-units.mjs)');
    problems.push(...checkDoc(doc));
    const v = verification ?? JSON.parse(readHere('witness-verification.json'));
    if (v.summary?.unitsSha256 !== sha(text)) problems.push('witness-verification.json was produced for other units (node tools/verify-witnesses.mjs)');
    if (v.summary?.failures !== 0) problems.push(`${v.summary?.failures} witness(es) failed on the engine`);
    const ok = new Set((v.rows || []).filter((r) => r.ok && r.witnesses.length).map((r) => r.unitId));
    for (const u of doc.units) if (!ok.has(u.unitId)) problems.push(`${u.unitId}: witnesses not verified on the engine`);
    if (v.summary?.witnesses !== doc.counts.witnesses) problems.push('witness count differs from the verification');
    return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const problems = validate();
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log('v3-m3-menh-wave1b-units: valid');
}

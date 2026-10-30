#!/usr/bin/env node
// Validator for the v3-m3-menh-wave2b-units packet (research CI). Deterministic and static: no engine, no network.
//  1. Rebuilds wave2b-units.json in memory (build-units.mjs checks J2 hashes, clauses, plan rows and coverage, node
//     origins, conventions, placeholders, tree limits, relations) and requires the committed file to be current.
//  2. Checks packet invariants on the document: status axes and publication WITHHELD, vocabularies, no evaluative
//     numbers, witness coverage per unit (>= 1 POSITIVE, >= 2 NEGATIVE, all ENGINE_CAST, birth input recorded).
//  3. Checks that the committed engine evidence (witness-verification.json, from tools/verify-witnesses.mjs) belongs to
//     the current units file and reports every witness verified.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, serialize, sha, HERE, ROOT, RESULTS, ROLES } from './build-units.mjs';

const lf = (t) => t.replace(/\r\n/g, '\n');
const readHere = (f) => lf(readFileSync(join(HERE, f), 'utf8'));
const PROFILE_IDS = () => JSON.parse(lf(readFileSync(join(ROOT, 'backend/src/knowledge/tuHoa/profiles.v1.json'), 'utf8'))).profiles.map((p) => p.profileId);
const MIGRATION = { 'M3:menh:liem_trinh:22': ['CSI-v1-thien_phu-menh-11', 'EX-4/WHICH_ENTRY_THIEN_PHU'], 'M3:menh:that_sat:15': ['CSI-v1-tu_vi-menh-24', 'EX-4/WHICH_ENTRY_TU_VI'] };
const SB_UNRESOLVED = { 'M3:menh:that_sat:08b': 1, 'M3:menh:that_sat:17a': 1, 'M3:menh:that_sat:09b': 1, 'M3:menh:liem_trinh:26a': 1 };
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
    // MIGRATION_PENDING: exactly the two duplicate SPECS locators
    const mig = doc.units.filter((u) => u.encodeStatus === 'MIGRATION_PENDING').map((u) => u.unitId).sort();
    if (mig.join() !== Object.keys(MIGRATION).sort().join()) p.push(`MIGRATION_PENDING units are ${mig}, expected ${Object.keys(MIGRATION)}`);
    for (const [id, [cand, altKey]] of Object.entries(MIGRATION)) {
        const u = doc.units.find((x) => x.unitId === id);
        if (!u) continue;
        if (u.encodeStatus !== 'MIGRATION_PENDING') p.push(`${id}: must be MIGRATION_PENDING`);
        if (u.encodeStatusIfNew !== 'READY_PENDING_DECISION') p.push(`${id}: encodeStatusIfNew must be READY_PENDING_DECISION`);
        if (u.existingEncoding?.candidateId !== cand) p.push(`${id}: existingEncoding must name ${cand}`);
        if (!u.alternatives.some((a) => `${a.convention}/${a.alternative.split(' ')[0]}` === altKey)) p.push(`${id}: ${altKey} alternative missing`);
    }
    // D-1 source-bound alternatives
    const profileIds = PROFILE_IDS();
    for (const u of doc.units) {
        const at = u.unitId, ids = u.alternatives.map((a) => a.alternative.split(' ')[0]);
        if (ids.includes('SEAT_LABEL_OWN_TABLE')) p.push(`${at}: SEAT_LABEL_OWN_TABLE is the wave 1 id; wave 2b uses SEAT_LABEL_SOURCE_BOUND`);
        if (u.nodes.some((n) => n.op === 'brightness') !== ids.includes('SEAT_LABEL_SOURCE_BOUND')) p.push(`${at}: SEAT_LABEL_SOURCE_BOUND must be present exactly on units with a brightness node`);
        if (u.nodes.some((n) => n.op === 'brightness' && !n.sourceWord)) p.push(`${at}: brightness node without sourceWord`);
        if (!!u.seatWord !== ids.includes('GRADE_AS_CONDITION_SOURCE_BOUND')) p.push(`${at}: GRADE_AS_CONDITION_SOURCE_BOUND must be present exactly on units with a seatWord`);
        if (SB_UNRESOLVED[at]) {
            const alt = u.alternatives.find((x) => x.alternative.startsWith('SEAT_LABEL_SOURCE_BOUND'));
            const t = JSON.stringify(alt?.condition ?? null);
            if (!t.includes('{"op":"unresolved","operand":"brightness"}')) p.push(`${at}: source-bound alternative must keep an unresolved brightness placeholder`);
            if (t.includes('"op":"branch"')) p.push(`${at}: source-bound alternative must not replace a no-referent / out-of-vocabulary grade by a branch leaf`);
        }
        // D-3
        if (u.tuHoaDependent) for (const w of u.witnesses) {
            const r = w.tuHoaProfileResults;
            if (!r || Object.keys(r).sort().join() !== [...profileIds].sort().join()) p.push(`${at} ${w.id}: tuHoaProfileResults must have one key per registered profile`);
            else if (!w.tuHoaAgreement) p.push(`${at} ${w.id}: tuHoaAgreement missing`);
        }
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
    if (!src && !witnessInputs && !docOverride && text !== readHere('wave2b-units.json')) problems.push('wave2b-units.json is stale (node build-units.mjs)');
    problems.push(...checkDoc(doc));
    const v = verification ?? JSON.parse(readHere('witness-verification.json'));
    if (v.summary?.unitsSha256 !== sha(text)) problems.push('witness-verification.json was produced for other units (node tools/verify-witnesses.mjs)');
    if (v.summary?.tuHoaMismatches !== 0) problems.push(`${v.summary?.tuHoaMismatches} D-3 profile mismatch(es) in the verification`);
    if (v.summary?.failures !== 0) problems.push(`${v.summary?.failures} witness(es) failed on the engine`);
    const ok = new Set((v.rows || []).filter((r) => r.ok && r.witnesses.length).map((r) => r.unitId));
    for (const u of doc.units) if (!ok.has(u.unitId)) problems.push(`${u.unitId}: witnesses not verified on the engine`);
    if (v.summary?.witnesses !== doc.counts.witnesses) problems.push('witness count differs from the verification');
    return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const problems = validate();
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log('v3-m3-menh-wave2b-units: valid');
}

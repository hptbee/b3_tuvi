#!/usr/bin/env node
// Validator for the v3-m3-menh-wave2a-units packet (research CI). Deterministic and static: no engine, no network.
//  1. Rebuilds wave2a-units.json in memory (build-units.mjs checks J2 hashes, clauses, plan rows and coverage, node
//     origins, conventions, placeholders, tree limits, relations) and requires the committed file to be current and
//     the counts to be the reviewed ones.
//  2. Re-hashes J2, every locator, clause, identity clause, external relation clause and not-authored span with plain
//     fs and node:crypto (it does not import the builder's sha).
//  3. Checks packet invariants: status axes, vocabularies, no evaluative numbers, READY units, MIGRATION_PENDING
//     against SPECS, the source-bound seat-label alternative (table and profile equality), exclusion-rule arms and
//     entailed LIVE_PEERs, M3W2A-* conventions, witness coverage against witness-requirements.json.
//  4. Checks that the committed engine evidence (witness-verification.json, from tools/verify-witnesses.mjs) belongs to
//     the current units file and reports every witness verified.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, serialize, sha, HERE, ROOT, RESULTS, ROLES } from './build-units.mjs';
import * as SRC from './units.src.mjs';

const lf = (t) => t.replace(/\r\n/g, '\n');
const readHere = (f) => lf(readFileSync(join(HERE, f), 'utf8'));
const readRoot = (p) => lf(readFileSync(join(ROOT, p), 'utf8'));
const FORBIDDEN_KEYS = /^(score|scores|weight|weights|points|rank|ranking|probability|confidence|strength|percent|percentage|ratio)$/i;
const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const J2_SHA = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const CELLS = ['thien_co', 'thien_luong'];
const hash = (t) => createHash('sha256').update(t, 'utf8').digest('hex'); // independent of the builder's sha
const EXPECTED_COUNTS = {
    units: 44, byCell: { 'menh:thien_co': 21, 'menh:thien_luong': 23 },
    byEncodeStatus: { READY: 1, READY_PENDING_DECISION: 30, ENCODABLE_PENDING_RESEARCH: 12, MIGRATION_PENDING: 1 },
    byPositiveResult: { APPLIES: 14, APPLIES_UNDER_CONVENTION: 10, CONTESTED: 2, UNRESOLVED: 18 },
    witnesses: 197, witnessesByRole: { POSITIVE: 50, NEGATIVE: 101, UNRESOLVED: 39, CONTESTED: 4, EXCLUDED: 3 }, relations: 42, livePeers: 7,
};
// thien_co:17 is not READY (review H1): its result depends on the M3W2A-EX-DOMAIN clause (c) LIVE_PEER with thien_co:09.
const READY_UNITS = ['M3:menh:thien_luong:06b'];
const MIGRATION_HITS = { 338: 'CSI-v2-thien_dong-menh-24' };
const BRANCHES = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const WORDS = { 入廟: { _w: '入廟', grades: ['M'] }, 陷地: { _w: '陷地', grades: ['H'] }, 閑: { _w: '閑', grades: [] } };
// M MATCH, N NO_MATCH, U UNRESOLVED; seat order Tí Sửu Dần Mão Thìn Tị Ngọ Mùi Thân Dậu Tuất Hợi.
const SEAT_EXPECT = {
    thien_co: { 入廟: 'MNNNNNMNNNNN', 陷地: 'NMNNNUNMNNNN', 閑: 'UUUUUUUUUUUU' },
    thien_luong: { 入廟: 'MMMMMUMMUNMU', 陷地: 'NNNNNUNNUUNU', 閑: 'UUUUUUUUUUUU' },
};
const FOLD = { 入廟: '廟', 旺地: '旺', 陷地: '陷', 和平: '平和' };

// Key order is irrelevant for the count comparison.
const norm = (x) => (x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, norm(x[k])])) : x);
const sameCounts = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));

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
        for (const n of u.nodes) {
            if (n.op === 'unresolved' && !n.placeholderFor && !n.conventions?.length && !n.withinConventions?.length) p.push(`${at} ${n.side} ${n.path}: placeholder outside any convention without placeholderFor`);
            if (n.op === 'unresolved' && !n.placeholderFor && (n.predicateNeed || n.conventions?.some((c) => c.startsWith('RU.')))) p.push(`${at} ${n.side} ${n.path}: placeholder without placeholderFor`);
        }
        const ws = u.witnesses || [];
        if (ws.some((w) => w.kind !== 'ENGINE_CAST')) p.push(`${at}: every witness must be ENGINE_CAST`);
        if (new Set(ws.map((w) => w.id)).size !== ws.length) p.push(`${at}: duplicate witness id`);
        const altKeys = new Set((u.alternatives || []).map((a) => `${a.convention}/${a.alternative.split(' ')[0]}@${a.side}:${a.path}`));
        for (const w of ws) {
            if (!ROLES.includes(w.role) || !RESULTS.includes(w.expected)) p.push(`${at} ${w.id}: role/result vocabulary`);
            if (!w.cast || !w.requiredFacts || !w.observed) p.push(`${at} ${w.id}: birth input, requiredFacts and observed facts are required`);
            if (w.role === 'NEGATIVE' && w.expected !== 'DOES_NOT_APPLY') p.push(`${at} ${w.id}: a NEGATIVE witness must be DOES_NOT_APPLY`);
            if (w.role === 'POSITIVE' && ['DOES_NOT_APPLY', 'EXCLUDED'].includes(w.expected)) p.push(`${at} ${w.id}: a POSITIVE witness cannot be ${w.expected}`);
            if (['UNRESOLVED', 'EXCLUDED', 'CONTESTED'].includes(w.role) && w.expected !== w.role) p.push(`${at} ${w.id}: role ${w.role} with result ${w.expected}`);
            for (const k of Object.keys(w.alternativeResults || {})) if (!altKeys.has(k)) p.push(`${at} ${w.id}: alternative result ${k} has no alternative in the unit`);
        }
        const pos = ws.filter((w) => w.role === 'POSITIVE');
        if (pos.length < 1) p.push(`${at}: no POSITIVE engine-cast witness`);
        const neg = ws.filter((w) => w.role === 'NEGATIVE');
        if (neg.length < 2) p.push(`${at}: fewer than 2 NEGATIVE engine-cast witnesses`);
        if (!neg.some((w) => !(w.requiredFacts?.palaces?.[0]?.main || []).includes(u.starId))) p.push(`${at}: no NEGATIVE witness with the host absent from Mệnh`);
        if (!u.expected || u.expected.result !== pos[0]?.expected) p.push(`${at}: expected must be the POSITIVE witness result`);
        if (pos[0]?.expected === 'APPLIES' && u.alternatives.some((a) => a.convention === 'SCOPE-1') && !ws.some((w) => w.expected === 'UNRESOLVED')) p.push(`${at}: SCOPE-1 unit needs an UNRESOLVED (co-hosted) witness`);
        if (u.variantEvidence && !u.alternatives.some((a) => a.convention === 'M3W2A-WITNESS-VARIANT' && a.alternative.startsWith('SCAN_S90'))) p.push(`${at}: variantEvidence without the SCAN_S90 alternative`);
    }
    return p;
}

function rehash(doc) {
    const p = [];
    const j2 = readRoot(J2_PATH);
    if (hash(j2) !== J2_SHA) p.push(`J2 file hash ${hash(j2)} is not the pinned ${J2_SHA}`);
    const L = j2.split('\n');
    for (const u of doc.units) {
        const line = L[u.locator.line - 1];
        if (line === undefined) { p.push(`${u.unitId}: no J2 line ${u.locator.line}`); continue; }
        if (hash(line) !== u.locator.lfLineSha256) p.push(`${u.unitId}: lfLineSha256 does not re-hash J2:${u.locator.line}`);
        if (!line.includes(u.clause)) p.push(`${u.unitId}: clause is not a substring of J2:${u.locator.line}`);
        if (hash(u.clause) !== u.clauseSha256) p.push(`${u.unitId}: clauseSha256 does not re-hash the clause`);
    }
    for (const c of doc.identityClauses) {
        const line = L[c.line - 1] ?? '';
        if (hash(line) !== c.lfLineSha256) p.push(`identity ${c.plan}: lfLineSha256 does not re-hash J2:${c.line}`);
        if (!line.includes(c.clause)) p.push(`identity ${c.plan}: clause is not a substring of J2:${c.line}`);
        if (hash(c.clause) !== c.clauseSha256) p.push(`identity ${c.plan}: clauseSha256 does not re-hash the clause`);
    }
    for (const r of doc.relations) {
        if (!r.external) continue;
        const line = L[r.external.line - 1] ?? '';
        if (hash(line) !== r.external.lfLineSha256) p.push(`relation ${r.left}: external lfLineSha256 does not re-hash J2:${r.external.line}`);
        if (!line.includes(r.external.clause)) p.push(`relation ${r.left}: external clause is not a substring of J2:${r.external.line}`);
        if (hash(r.external.clause) !== r.external.clauseSha256) p.push(`relation ${r.left}: external clauseSha256 does not re-hash the clause`);
    }
    for (const n of doc.notAuthored) if (hash(L.slice(n.startLine - 1, n.endLine).join('\n')) !== n.lfSpanSha256) p.push(`notAuthored J2:${n.startLine}-${n.endLine}: lfSpanSha256 does not re-hash the span`);
    return p;
}

function planCoverage(doc) {
    const p = [];
    const plan = JSON.parse(readRoot('docs/knowledge/research/v3-m3-menh-batch-1/menh-batch.authored.json'));
    const rows = plan.cells.filter((c) => CELLS.includes(c.starId)).flatMap((c) => c.clauses.map((r) => r.clauseId));
    if (rows.length !== 34) p.push(`plan rows of the two cells: ${rows.length}, expected 34`);
    const covered = new Set([...doc.units.map((u) => u.planClauseId), ...doc.identityClauses.map((c) => c.plan)]);
    for (const id of rows) if (!covered.has(id)) p.push(`plan clause ${id} has no unit and no identity record`);
    return p;
}

function migration(doc) {
    const p = [];
    const specs = JSON.parse(readRoot('docs/knowledge/research/contextual-stars-v2/SPECS.json')).candidates;
    for (const u of doc.units) {
        const hits = specs.filter((c) => (c.evidence || []).some((e) => e.source === 'J2' && e.role === 'primary' && e.startLine === u.locator.line)).map((c) => c.id);
        if (hits.length) {
            if (u.encodeStatus !== 'MIGRATION_PENDING') p.push(`${u.unitId}: J2:${u.locator.line} is primary in SPECS candidate ${hits.join(',')} but the unit is ${u.encodeStatus}, not MIGRATION_PENDING`);
            if (!u.encodeStatusIfNew) p.push(`${u.unitId}: MIGRATION_PENDING without encodeStatusIfNew`);
            if (!hits.includes(u.existingEncoding?.candidateId)) p.push(`${u.unitId}: existingEncoding.candidateId ${u.existingEncoding?.candidateId} is not a SPECS hit (${hits})`);
            if (MIGRATION_HITS[u.locator.line] !== hits.join(',')) p.push(`${u.unitId}: unexpected SPECS migration hit ${hits}`);
        } else if (u.encodeStatus === 'MIGRATION_PENDING') p.push(`${u.unitId}: MIGRATION_PENDING but no SPECS candidate has J2:${u.locator.line} as a primary locator`);
    }
    return p;
}

function seatLabels(doc, src) {
    const p = [];
    const sv = src.seatValue ?? SRC.seatValue;
    for (const u of doc.units) {
        const all = u.alternatives.filter((a) => a.convention === 'SCH.BRIGHTNESS' && a.alternative.startsWith('SEAT_LABEL_OWN_TABLE'));
        const alts = all.filter((a) => a.alternative.startsWith('SEAT_LABEL_OWN_TABLE ')); // the base projection
        const variants = all.filter((a) => a.alternative.startsWith('SEAT_LABEL_OWN_TABLE×'));
        const bright = u.nodes.some((n) => n.op === 'brightness');
        if (bright && alts.length !== 1) p.push(`${u.unitId}: a brightness leaf needs exactly one SCH.BRIGHTNESS/SEAT_LABEL_OWN_TABLE alternative (has ${alts.length})`);
        if (!bright && all.length) p.push(`${u.unitId}: SEAT_LABEL_OWN_TABLE alternative without a brightness leaf`);
        // Review M3: every seat-label variant of the host (M3W2A-341-READING/SEAT_LIST for thien_luong) is generated once,
        // and the unit carries the matching D-8 / HWF-10 blocker.
        const want = bright ? (src.SEAT_LABEL_VARIANTS ?? SRC.SEAT_LABEL_VARIANTS)?.[u.starId] ?? [] : [];
        for (const v of want) {
            if (variants.filter((a) => a.alternative.startsWith(`SEAT_LABEL_OWN_TABLE×${v.id} `)).length !== 1) p.push(`${u.unitId}: needs exactly one SEAT_LABEL_OWN_TABLE×${v.id} alternative`);
            if (!u.blockers.some((b) => b.includes(v.id) && /HWF-10/.test(b))) p.push(`${u.unitId}: missing the ${v.id} / HWF-10 blocker`);
        }
        if (variants.length !== want.length) p.push(`${u.unitId}: ${variants.length} seat-label variant alternatives, expected ${want.length}`);
    }
    for (const host of CELLS) for (const [word, want] of Object.entries(SEAT_EXPECT[host])) {
        const got = BRANCHES.map((b) => ({ MATCH: 'M', NO_MATCH: 'N', UNRESOLVED: 'U' }[sv(host, WORDS[word], b)])).join('');
        if (got !== want) p.push(`seat values ${host} ${word}: ${got}, expected ${want}`);
    }
    // SEAT_LABELS equals the bound profile, except thien_luong Than (CONTESTED, B4D03).
    const prof = JSON.parse(readRoot('backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json')).cells;
    for (const host of CELLS) {
        BRANCHES.forEach((b, i) => {
            const pc = prof[host][String(i + 1)], sc = src.SEAT_LABELS?.[host]?.seats?.[b];
            if (!sc) { p.push(`SEAT_LABELS ${host} ${b}: missing`); return; }
            if (host === 'thien_luong' && b === 'Thân') {
                if (sc.status !== 'CONTESTED' || JSON.stringify(sc.grades) !== JSON.stringify(['陷', '廟'])) p.push('SEAT_LABELS thien_luong Thân must be CONTESTED with grades 陷/廟 (B4D03)');
                if ((pc.foldedGrade ?? pc.grade) !== '陷' && pc.grade !== '陷地') p.push(`profile thien_luong Thân prints ${pc.foldedGrade ?? pc.grade}, expected 陷地`);
                return;
            }
            const pg = pc.grade ? (pc.foldedGrade ?? FOLD[pc.grade] ?? pc.grade) : null;
            if ((sc.grade ?? null) !== pg) p.push(`SEAT_LABELS ${host} ${b}: grade ${sc.grade ?? null}, profile ${pg}`);
            if (JSON.stringify(sc.overlay ?? []) !== JSON.stringify(pc.overlay ?? [])) p.push(`SEAT_LABELS ${host} ${b}: overlay differs from the profile`);
        });
    }
    return p;
}

function exclusions(doc) {
    const p = [];
    const rel = (a, b, status) => doc.relations.some((r) => ((r.left === a && r.right === b) || (r.left === b && r.right === a)) && (status ? r.relationStatus === status : r.peerEffect === 'LIVE_PEER'));
    for (const u of doc.units) {
        for (const i of u.exclusionRule?.included || []) {
            const ref = typeof i === 'string' ? i : i.ref;
            if (!rel(u.unitId, ref, 'ENCODED_AS_EXCLUSION')) p.push(`${u.unitId}: included arm ${ref} has no ENCODED_AS_EXCLUSION relation`);
        }
        // Review H1: a relation created by a convention makes both units depend on it. Each side carries the computed
        // ENTAILED_AS_ARM alternative dropping that relation, and a 'clause c via LIVE_PEER' blocker.
        for (const r of doc.relations.filter((x) => x.convention && (x.left === u.unitId || x.right === u.unitId))) {
            const other = r.left === u.unitId ? r.right : r.left;
            if (r.peerEffect !== 'LIVE_PEER') p.push(`${u.unitId}: convention relation with ${other} is not a LIVE_PEER`);
            if (!u.alternatives.some((a) => a.convention === r.convention && a.alternative.startsWith('ENTAILED_AS_ARM') && (a.dropsRelations || []).includes(other))) p.push(`${u.unitId}: no ${r.convention}/ENTAILED_AS_ARM alternative dropping ${other}`);
            if (!u.blockers.some((b) => b.includes(`${r.convention} clause c via LIVE_PEER ${other.replace('M3:menh:', '')}`))) p.push(`${u.unitId}: no blocker for the ${r.convention} LIVE_PEER with ${other}`);
        }
        for (const e of u.entailedArms || []) {
            const ref = e.ref.startsWith('M3:') ? e.ref : `M3:menh:${e.ref}`;
            const ni = (u.exclusionRule?.notIncluded || []).find((x) => x.ref === ref);
            if (!ni || !/^ENTAILED/.test(ni.reason)) p.push(`${u.unitId}: entailed arm ${e.ref} is not in notIncluded with an ENTAILED reason`);
            if (!rel(u.unitId, ref)) p.push(`${u.unitId}: entailed arm ${e.ref} has no LIVE_PEER relation`);
        }
    }
    return p;
}

function conventionsUsed(doc, local) {
    const p = [];
    const reg = new Map(local.map((c) => [c.id, c]));
    const used = new Set();
    for (const u of doc.units) {
        for (const n of u.nodes) for (const c of [...n.conventions, ...(n.withinConventions || [])]) if (c.startsWith('M3W2A-')) used.add(c);
        for (const a of u.alternatives) if (a.convention.startsWith('M3W2A-')) used.add(a.convention);
    }
    for (const id of used) {
        if (!reg.has(id)) p.push(`convention ${id} is used but missing from conventions.local.json`);
        else if (reg.get(id).ownerDecision !== 'D-8') p.push(`convention ${id}: ownerDecision must be D-8`);
    }
    return p;
}

function readyUnits(doc) {
    const p = [];
    const ready = doc.units.filter((u) => u.encodeStatus === 'READY').map((u) => u.unitId).sort();
    if (ready.join() !== READY_UNITS.join()) p.push(`READY units are ${ready}, expected ${READY_UNITS}`);
    for (const u of doc.units.filter((x) => x.encodeStatus === 'READY')) {
        if (u.blockers.some((b) => /^D-/.test(b))) p.push(`${u.unitId}: READY with a D-* blocker`);
        if (u.nodes.some((n) => n.origin !== 'SOURCE_STATED' || n.conventions.length)) p.push(`${u.unitId}: READY unit must have only SOURCE_STATED nodes without conventions`);
        if (u.nodes.some((n) => n.op === 'brightness')) p.push(`${u.unitId}: READY unit with a brightness leaf`);
        // Review H1 invariant: no READY unit may have a convention-created live peer.
        if (doc.relations.some((r) => r.convention && (r.left === u.unitId || r.right === u.unitId))) p.push(`${u.unitId}: READY unit with a convention-created LIVE_PEER`);
    }
    return p;
}

function witnessRequirements(doc, req) {
    const p = [];
    for (const [unitId, list] of Object.entries(req.units)) {
        const u = doc.units.find((x) => x.unitId === unitId);
        if (!u) { p.push(`witness-requirements: unknown unit ${unitId}`); continue; }
        for (const r of list) {
            const m = u.witnesses.filter((w) => w.requirement === r.id);
            if (m.length !== 1) p.push(`${unitId}: requirement ${r.id} is met by ${m.length} witnesses (expected exactly 1)`);
            else if (m[0].expected !== r.expectedFromRule) p.push(`${unitId}: requirement ${r.id} expects ${r.expectedFromRule}, witness ${m[0].id} says ${m[0].expected}`);
        }
    }
    for (const u of doc.units) if (!req.units[u.unitId]) p.push(`${u.unitId}: no witness requirements`);
    return p;
}

export function validate({ src, witnessInputs, doc: docOverride, verification, localConventions } = {}) {
    const problems = [];
    const { doc: built, errors } = build({ ...(src ? { src } : {}), ...(witnessInputs ? { witnessInputs } : {}) });
    problems.push(...errors);
    if (errors.length) return problems;
    const doc = docOverride ?? built;
    const text = serialize(doc);
    if (!src && !witnessInputs && !docOverride && text !== readHere('wave2a-units.json')) problems.push('wave2a-units.json is stale (node build-units.mjs)');
    if (!sameCounts(doc.counts, EXPECTED_COUNTS)) problems.push(`counts differ from the reviewed ones: ${JSON.stringify(doc.counts)}`);
    problems.push(...checkDoc(doc), ...rehash(doc), ...planCoverage(doc), ...migration(doc), ...readyUnits(doc), ...exclusions(doc));
    problems.push(...seatLabels(doc, src ?? SRC));
    problems.push(...conventionsUsed(doc, localConventions ?? JSON.parse(readHere('conventions.local.json')).conventions));
    problems.push(...witnessRequirements(doc, JSON.parse(readHere('witness-requirements.json'))));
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
    console.log('v3-m3-menh-wave2a-units: valid');
}

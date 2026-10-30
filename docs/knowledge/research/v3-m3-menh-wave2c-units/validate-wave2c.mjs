#!/usr/bin/env node
// Validator for the v3-m3-menh-wave2c-units packet (research CI). Deterministic and static: no engine, no network.
//  1. Rebuilds wave2c-units.json in memory (build-units.mjs checks J2 hashes, clauses, plan rows and coverage, node
//     origins, conventions, placeholders, Tu Hoa operands, brightness source words, tree limits, relations) and requires
//     the committed file to be current.
//  2. Checks packet invariants on the document (checkDoc): status axes and publication WITHHELD, vocabularies, no
//     evaluative numbers, witness coverage, then the wave 2c static checks (checkWave2c): independent re-hashing with
//     plain fs and crypto, plan coverage and the two plan gaps, status rules, migrations, D-1 projection, day/night,
//     D-3, placeholders, expected counts.
//  3. Checks that the committed engine evidence (witness-verification.json, from tools/verify-witnesses.mjs) belongs to
//     the current units file (SHA-256 binding) and reports every witness verified.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, serialize, sha, HERE, ROOT, RESULTS, ROLES } from './build-units.mjs';

const lf = (t) => t.replace(/\r\n/g, '\n');
const readHere = (f) => lf(readFileSync(join(HERE, f), 'utf8'));
const readRepo = (p) => lf(readFileSync(join(ROOT, p), 'utf8'));
const h = (t) => createHash('sha256').update(t, 'utf8').digest('hex'); // independent of the builder's helper
const FORBIDDEN_KEYS = /^(score|scores|weight|weights|points|rank|ranking|probability|confidence|strength|percent|percentage|ratio)$/i;

export const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const J2_SHA = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const PLAN_PATH = 'docs/knowledge/research/v3-m3-menh-batch-1/menh-batch.authored.json';
const CELLS = ['thai_duong', 'thai_am', 'tham_lang'];
export const EXPECTED = {
    units: 98,
    byCell: { 'menh:thai_duong': 44, 'menh:thai_am': 27, 'menh:tham_lang': 27 },
    byEncodeStatus: { READY: 2, READY_PENDING_DECISION: 54, ENCODABLE_PENDING_RESEARCH: 29, NEEDS_PREDICATE: 11, MIGRATION_PENDING: 2 },
    byPositiveResult: { APPLIES: 13, APPLIES_UNDER_CONVENTION: 7, CONTESTED: 1, UNRESOLVED: 77 },
    witnesses: 547,
    witnessesByRole: { POSITIVE: 116, NEGATIVE: 216, UNRESOLVED: 203, EXCLUDED: 7, CONTESTED: 5 },
    relations: 116, livePeers: 5, identityClauses: 3, notAuthored: 3, planGaps: 2,
};
const READY_UNITS = ['M3:menh:thai_am:05a', 'M3:menh:thai_am:05b'];
const MIGRATIONS = { 'M3:menh:tham_lang:08a': 'CSI-v1-tu_vi-menh-22', 'M3:menh:tham_lang:08b': 'CSI-v1-tu_vi-menh-21' };
const DAY_NIGHT_UNITS = ['M3:menh:thai_duong:02b', 'M3:menh:thai_duong:02c', 'M3:menh:thai_duong:02d'];
const DAY_NIGHT_IDS = ['DN-A_MAO_THAN', 'DN-B_DAN_MUI', 'DN-C_THIN_DAU', 'DN-D_CLOCK_06_18', 'DN-E_SUNRISE_SUNSET'];
const DAY_BRANCHES = ['Tị', 'Ngọ', 'Mùi'], NIGHT_BRANCHES = ['Hợi', 'Tí', 'Sửu'];
const PROFILES = 5;
const FORBIDDEN_WORDS = ['失陷', '反背', '正照', '反照', '平常'];
const DEEP = ['陷', '陷地', '陷宮'];
// W2 source-bound seat sets (SONNET_BUILD_SPEC 2.8), keyed by host and the folded word set.
const W2_EXPECTED = {
    'thai_duong|陷': { match: ['Tí', 'Sửu', 'Tuất', 'Hợi'], pending: [] },
    'thai_am|入廟': { match: ['Tí', 'Sửu', 'Dần', 'Dậu', 'Tuất', 'Hợi'], pending: [] },
    'tham_lang|陷': { match: ['Tị', 'Hợi'], pending: ['Dần', 'Thìn'] },
    'tham_lang|入廟': { match: ['Sửu', 'Mùi', 'Tuất'], pending: ['Thìn'] },
};
const PLAN_GAPS = [
    { unitId: 'M3:menh:thai_am:10b', plan: 'M3B1-thai_am-10', kind: 'OUTSIDE', text: '吉星眾大貴', line: 258 },
    { unitId: 'M3:menh:tham_lang:08b', plan: 'M3B1-tham_lang-08', kind: 'EXTENDS', text: '，財官格', line: 274 },
];
const J2_RANGES = [[163, 181], [253, 270], [271, 290]];
const inRanges = (l) => J2_RANGES.some(([a, b]) => l >= a && l <= b);
const same = (a, b) => JSON.stringify([...a]) === JSON.stringify([...b]);
const tally = (xs) => xs.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});

/** Wave 2c static checks on a document (no engine). Re-hashes with plain fs and crypto. */
export function checkWave2c(doc) {
    const p = [];
    const j2 = readRepo(J2_PATH);
    if (h(j2) !== J2_SHA) p.push('J2 file does not match the pin');
    if (doc.inputs?.j2?.fileLfSha256 !== J2_SHA) p.push('inputs.j2 pin differs');
    const L = j2.split('\n');
    const plan = JSON.parse(readRepo(PLAN_PATH));
    const planRows = new Map();
    for (const c of plan.cells.filter((x) => CELLS.includes(x.starId))) for (const r of c.clauses) planRows.set(r.clauseId, r);

    // 1. Hashes ------------------------------------------------------------------------------------------------------
    for (const u of doc.units) {
        const at = u.unitId, line = L[u.locator.line - 1];
        if (line === undefined) { p.push(`${at}: no J2 line ${u.locator.line}`); continue; }
        if (h(line) !== u.locator.lfLineSha256) p.push(`${at}: locator lfLineSha256 does not re-hash`);
        if (!line.includes(u.clause)) p.push(`${at}: clause is not a literal substring of J2:${u.locator.line}`);
        if (h(u.clause) !== u.clauseSha256) p.push(`${at}: clauseSha256 does not re-hash`);
        if (!u.planClause) p.push(`${at}: no planClause`);
        else {
            if (h(u.planClause.text) !== u.planClause.clauseSha256) p.push(`${at}: planClause.clauseSha256 does not re-hash`);
            const row = planRows.get(u.planClauseId);
            if (!row) p.push(`${at}: unknown plan clause ${u.planClauseId}`);
            else if (row.clauseSha256 !== u.planClause.clauseSha256) p.push(`${at}: planClause.clauseSha256 differs from the plan row`);
        }
    }
    for (const c of doc.identityClauses) {
        const line = L[c.line - 1] ?? '';
        if (h(line) !== c.lfLineSha256) p.push(`identity ${c.plan}: lfLineSha256 does not re-hash`);
        if (h(c.clause) !== c.clauseSha256) p.push(`identity ${c.plan}: clauseSha256 does not re-hash`);
    }
    for (const n of doc.notAuthored) if (h(L.slice(n.startLine - 1, n.endLine).join('\n')) !== n.lfSpanSha256) p.push(`notAuthored J2:${n.startLine}-${n.endLine}: span hash does not re-hash`);
    for (const d of doc.packetDisputes || []) for (const l of d.lines) if (h(L[l.line - 1] ?? '') !== l.lfLineSha256) p.push(`packetDisputes ${d.id} J2:${l.line}: lfLineSha256 does not re-hash`);
    for (const r of doc.relations) if (r.external) {
        const t = L[r.external.line - 1] ?? '';
        if (h(t) !== r.external.lfLineSha256) p.push(`relation ${r.left}: external line hash does not re-hash`);
        if (!t.includes(r.external.clause) || h(r.external.clause) !== r.external.clauseSha256) p.push(`relation ${r.left}: external clause hash`);
    }

    // 2. No missing clause; the two plan gaps -------------------------------------------------------------------------
    const covered = new Set([...doc.units.map((u) => u.planClauseId), ...doc.identityClauses.map((c) => c.plan)]);
    for (const id of planRows.keys()) if (!covered.has(id)) p.push(`plan clause ${id} is neither a unit nor an identity record`);
    const gaps = doc.planGaps || [];
    if (gaps.length !== PLAN_GAPS.length) p.push(`planGaps must be exactly ${PLAN_GAPS.length} records`);
    for (const g of PLAN_GAPS) {
        const rec = gaps.find((x) => x.unitId === g.unitId);
        const u = doc.units.find((x) => x.unitId === g.unitId);
        if (!rec || rec.kind !== g.kind || rec.text !== g.text || rec.plan !== g.plan) p.push(`planGaps: missing or wrong record for J2:${g.line} ${g.text}`);
        if (!u || u.locator.line !== g.line || u.planRowGap !== g.kind) p.push(`planGaps: ${g.unitId} must be on J2:${g.line} with planRowGap ${g.kind}`);
        const row = planRows.get(g.plan), line = L[g.line - 1] ?? '';
        if (!line.includes(g.text.replace(/^，/, ''))) p.push(`planGaps: ${g.text} is not on J2:${g.line}`);
        if (row && row.line !== g.line) p.push(`planGaps: plan row ${g.plan} is not on J2:${g.line}`);
    }

    // Expected build counts (recomputed from the units, never from doc.counts) -----------------------------------------
    const got = {
        units: doc.units.length, byCell: tally(doc.units.map((u) => u.cellId)), byEncodeStatus: tally(doc.units.map((u) => u.encodeStatus)),
        byPositiveResult: tally(doc.units.map((u) => u.expected?.result ?? 'NO_WITNESS')), witnesses: doc.units.reduce((s, u) => s + u.witnesses.length, 0),
        witnessesByRole: tally(doc.units.flatMap((u) => u.witnesses.map((w) => w.role))), relations: doc.relations.length,
        livePeers: doc.relations.filter((r) => r.peerEffect === 'LIVE_PEER').length, identityClauses: doc.identityClauses.length,
        notAuthored: doc.notAuthored.length, planGaps: gaps.length,
    };
    for (const [k, v] of Object.entries(EXPECTED)) if (JSON.stringify(sortKeys(got[k])) !== JSON.stringify(sortKeys(v))) p.push(`count ${k}: ${JSON.stringify(got[k])}, expected ${JSON.stringify(v)}`);
    if (JSON.stringify(sortKeys(doc.counts?.byEncodeStatus)) !== JSON.stringify(sortKeys(got.byEncodeStatus))) p.push('doc.counts.byEncodeStatus differs from the units');

    // 3. Status rules --------------------------------------------------------------------------------------------------
    for (const u of doc.units) {
        if (u.encodeStatus === 'READY' && (u.blockers.length || u.nodes.some((n) => n.origin === 'PROJECT_CONVENTION'))) p.push(`${u.unitId}: READY with a blocker or a PROJECT_CONVENTION node`);
        if (u.encodeStatus === 'READY' && u.blockers.some((b) => /^D-/.test(b))) p.push(`${u.unitId}: READY with a D- blocker`);
        if (u.encodeStatus === 'NEEDS_PREDICATE' && !u.nodes.some((n) => n.predicateNeed && n.side === 'condition')) p.push(`${u.unitId}: NEEDS_PREDICATE without a condition-side predicate`);
    }
    if (!same(doc.units.filter((u) => u.encodeStatus === 'READY').map((u) => u.unitId).sort(), READY_UNITS)) p.push(`READY units must be exactly ${READY_UNITS.join(', ')}`);

    // 4. Migrations ----------------------------------------------------------------------------------------------------
    const mig = doc.units.filter((u) => u.encodeStatus === 'MIGRATION_PENDING');
    if (!same(mig.map((u) => u.unitId).sort(), Object.keys(MIGRATIONS).sort())) p.push('MIGRATION_PENDING units must be exactly tham_lang:08a and tham_lang:08b');
    const specs = JSON.parse(readRepo('docs/knowledge/research/contextual-stars-v2/SPECS.json'));
    const primaryLine = (c) => (c.evidence || []).filter((e) => e.source === 'J2' && e.role === 'primary').map((e) => e.startLine);
    for (const u of mig) {
        const cand = specs.candidates.find((c) => c.id === u.existingEncoding?.candidateId);
        if (u.existingEncoding?.candidateId !== MIGRATIONS[u.unitId]) p.push(`${u.unitId}: must migrate to ${MIGRATIONS[u.unitId]}`);
        if (u.encodeStatusIfNew !== 'READY_PENDING_DECISION') p.push(`${u.unitId}: encodeStatusIfNew must be READY_PENDING_DECISION`);
        if (!cand || !primaryLine(cand).includes(274)) p.push(`${u.unitId}: the SPECS candidate does not list J2:274 as primary`);
    }
    const inRange = specs.candidates.filter((c) => primaryLine(c).some(inRanges)).map((c) => c.id).sort();
    if (!same(inRange, Object.values(MIGRATIONS).sort())) p.push(`SPECS candidates with a primary locator in J2:163-181, 253-270, 271-290 must be exactly the two migrations, found ${inRange.join(', ')}`);
    const starSpecs = JSON.parse(readRepo('docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json'));
    const stars = starSpecs.units.filter((x) => x.locator?.source === 'J2' && inRanges(x.locator.line)).map((x) => x.unitId);
    if (stars.length) p.push(`star-specs units with a primary locator in the wave 2c ranges: ${stars.join(', ')}`);

    // 5. Brightness ----------------------------------------------------------------------------------------------------
    const seen = new Set();
    for (const u of doc.units) {
        const leaves = u.nodes.filter((n) => n.op === 'brightness');
        for (const n of leaves) {
            if (!Array.isArray(n.sourceWords) || !n.sourceWords.length) p.push(`${u.unitId} ${n.path}: brightness leaf without sourceWords`);
            for (const w of n.sourceWords || []) if (FORBIDDEN_WORDS.includes(w)) p.push(`${u.unitId} ${n.path}: forbidden source word ${w}`);
        }
        const hasW2 = u.alternatives.some((a) => a.convention === 'SCH.BRIGHTNESS' && a.alternative.startsWith('SOURCE_BOUND_W2 ('));
        if (leaves.length && !hasW2) p.push(`${u.unitId}: brightness unit without a SOURCE_BOUND_W2 alternative`);
        if (!leaves.length && hasW2) p.push(`${u.unitId}: SOURCE_BOUND_W2 alternative without a brightness leaf`);
        if (u.alternatives.some((a) => a.alternative.startsWith('SEAT_LABEL_OWN_TABLE') || a.alternative.includes('SEAT_LABEL_OWN_TABLE'))) p.push(`${u.unitId}: SEAT_LABEL_OWN_TABLE is forbidden (OD-D1-D6 R17)`);
        if (leaves.length && (u.brightnessProjection || []).length !== leaves.filter((n) => true).length) p.push(`${u.unitId}: brightnessProjection must cover every brightness leaf`);
        for (const pr of u.brightnessProjection || []) {
            const key = `${u.starId}|${pr.words.every((w) => DEEP.includes(w)) ? '陷' : pr.words.length === 1 ? pr.words[0] : pr.words.join('+')}`;
            const exp = W2_EXPECTED[key];
            if (!exp) continue;
            seen.add(key);
            if (!same(pr.match, exp.match)) p.push(`${u.unitId} ${pr.path}: W2 MATCH seats ${pr.match.join('/')}, expected ${exp.match.join('/')}`);
            if (!same(pr.pending.map((x) => x.split(':')[0]), exp.pending)) p.push(`${u.unitId} ${pr.path}: W2 pending seats differ from the expected set`);
        }
        const wAlt = u.alternatives.find((a) => a.alternative.startsWith('SOURCE_BOUND_W2 ('));
        if (wAlt && wAlt.alternative !== 'SOURCE_BOUND_W2 (D-1 projection: w2-iztro-juan2 v1 as if OD-D1-D6 were adopted; school rule, never decisive)') p.push(`${u.unitId}: W2 alternative label`);
        if (u.alternatives.some((a) => a.alternative.startsWith('SOURCE_BOUND_W2') && a.side !== 'both')) p.push(`${u.unitId}: W2 alternative must be side both`);
    }
    for (const k of Object.keys(W2_EXPECTED)) if (!seen.has(k)) p.push(`no unit exercises the W2 expectation ${k}`);
    if (doc.inputs?.brightnessProfile?.contentSha256 !== 'f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555' || doc.inputs.brightnessProfile.adopted !== false) p.push('inputs.brightnessProfile pin or adopted flag');
    const profile = JSON.parse(readRepo(doc.inputs.brightnessProfile.path));
    if (profile.contentSha256 !== doc.inputs.brightnessProfile.contentSha256) p.push('brightness profile file differs from its pin');

    // 6. Day/night -----------------------------------------------------------------------------------------------------
    const dn = doc.units.filter((u) => u.dayNight).map((u) => u.unitId).sort();
    if (!same(dn, DAY_NIGHT_UNITS)) p.push(`dayNight units must be exactly ${DAY_NIGHT_UNITS.join(', ')}`);
    if (!same((doc.dayNightAlternatives || []).map((d) => d.id), DAY_NIGHT_IDS)) p.push('dayNightAlternatives ids');
    for (const u of doc.units.filter((x) => x.dayNight)) {
        if (u.encodeStatus !== 'NEEDS_PREDICATE') p.push(`${u.unitId}: a dayNight unit must be NEEDS_PREDICATE`);
        if (u.dayNight.chosen !== null) p.push(`${u.unitId}: dayNight.chosen must be null (no boundary is ruled)`);
        if (!same(u.dayNight.alternatives, DAY_NIGHT_IDS)) p.push(`${u.unitId}: dayNight.alternatives`);
        if (!u.blockers.includes('H-P2-1 day_night_birth')) p.push(`${u.unitId}: blocker H-P2-1 day_night_birth`);
        const kinds = new Set(u.dayNight.nodes.map((n) => n.kind));
        for (const w of u.witnesses.filter((x) => x.role === 'POSITIVE')) {
            const hb = w.observed?.hourBranch;
            if (kinds.size !== 1) p.push(`${u.unitId}: mixed DAY/NIGHT nodes`);
            else if (kinds.has('DAY') && !DAY_BRANCHES.includes(hb)) p.push(`${u.unitId} ${w.id}: DAY POSITIVE witness hour branch ${hb} not in 巳午未`);
            else if (kinds.has('NIGHT') && !NIGHT_BRANCHES.includes(hb)) p.push(`${u.unitId} ${w.id}: NIGHT POSITIVE witness hour branch ${hb} not in 亥子丑`);
            if (!w.dayNightResults || !same(Object.keys(w.dayNightResults).sort(), [...DAY_NIGHT_IDS].sort())) p.push(`${u.unitId} ${w.id}: dayNightResults must cover the five alternatives`);
        }
    }

    // 7. D-3 -----------------------------------------------------------------------------------------------------------
    for (const u of doc.units) {
        const hasHoa = u.nodes.some((n) => [...n.conventions, ...(n.withinConventions || [])].includes('SCH.TU_HOA'));
        if (hasHoa && !u.tuHoa) p.push(`${u.unitId}: SCH.TU_HOA node without a tuHoa block`);
        if (!hasHoa && u.tuHoa) p.push(`${u.unitId}: tuHoa block without an SCH.TU_HOA node`);
        if (u.tuHoa) for (const w of u.witnesses) {
            if (Object.keys(w.tuHoaProfileResults || {}).length !== PROFILES) p.push(`${u.unitId} ${w.id}: tuHoaProfileResults must have ${PROFILES} profiles`);
            if (!w.tuHoaCrossProfile) p.push(`${u.unitId} ${w.id}: tuHoaCrossProfile`);
        }
    }
    const stems = (id) => doc.units.find((u) => u.unitId === id)?.tuHoa?.sensitiveStems;
    for (const id of ['M3:menh:thai_am:12', 'M3:menh:tham_lang:15b']) if (!Array.isArray(stems(id)) || stems(id).length) p.push(`${id}: sensitiveStems must be []`);
    if (!(stems('M3:menh:thai_am:03b') || []).includes('Canh')) p.push('M3:menh:thai_am:03b: sensitiveStems must contain Canh');

    // 8. Witnesses -----------------------------------------------------------------------------------------------------
    for (const u of doc.units) {
        const ws = u.witnesses;
        for (const w of ws) {
            const c = w.cast || {};
            if (w.kind !== 'ENGINE_CAST') p.push(`${u.unitId} ${w.id}: kind`);
            if (![c.day, c.month, c.year, c.hour].every(Number.isInteger) || ![1, -1].includes(c.gender)) p.push(`${u.unitId} ${w.id}: cast fields must be integers`);
        }
        const lacksHost = ws.some((w) => w.role === 'NEGATIVE' && (w.requiredFacts?.palaces || []).some((f) => f.palace === 'menh' && Array.isArray(f.main) && !f.main.includes(u.starId)));
        if (!lacksHost) p.push(`${u.unitId}: no NEGATIVE witness whose required Menh main set lacks the host`);
    }

    // 9. Placeholders (a CONVENTION_OPEN placeholder, origin PROJECT_CONVENTION, is named by its convention ids; as in wave 1b it carries no placeholderFor) --------------------------------------------------------------------------------------------------
    for (const u of doc.units) for (const n of u.nodes) if (n.op === 'unresolved') {
        if (!n.placeholderFor && n.origin !== 'PROJECT_CONVENTION') p.push(`${u.unitId} ${n.side} ${n.path}: unresolved node without placeholderFor`);
        if (n.predicateNeed && n.unresolvedReason !== 'PREDICATE_UNSUPPORTED') p.push(`${u.unitId} ${n.side} ${n.path}: NEED node without PREDICATE_UNSUPPORTED`);
    }
    return p;
}

function sortKeys(v) {
    if (!v || typeof v !== 'object') return v;
    return Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)));
}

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
    p.push(...checkWave2c(doc));
    return p;
}

export function validate({ src, witnessInputs, doc: docOverride, verification } = {}) {
    const problems = [];
    const { doc: built, errors } = build({ ...(src ? { src } : {}), ...(witnessInputs ? { witnessInputs } : {}) });
    problems.push(...errors);
    if (errors.length) return problems;
    const doc = docOverride ?? built;
    const text = serialize(doc);
    if (!src && !witnessInputs && !docOverride && text !== readHere('wave2c-units.json')) problems.push('wave2c-units.json is stale (node build-units.mjs)');
    problems.push(...checkDoc(doc));
    const v = verification ?? JSON.parse(readHere('witness-verification.json'));
    if (v.summary?.unitsSha256 !== sha(text)) problems.push('witness-verification.json was produced for other units (node tools/verify-witnesses.mjs)');
    if (v.summary?.failures !== 0) problems.push(`${v.summary?.failures} witness(es) failed on the engine`);
    const ok = new Set((v.rows || []).filter((r) => r.ok && r.witnesses.length).map((r) => r.unitId));
    for (const u of doc.units) if (!ok.has(u.unitId)) problems.push(`${u.unitId}: witnesses not verified on the engine`);
    if (v.summary?.witnesses !== doc.counts.witnesses) problems.push('witness count differs from the verification');
    // LIVE_PEER reachability (review M1): every live peer must be reachable on a witness chart under at least one complete
    // D-3 profile with the guard lifted; a conflict produced only by the D-3 guard is not a live peer.
    const reach = v.summary?.livePeerReachability || [];
    for (const r of doc.relations.filter((x) => x.peerEffect === 'LIVE_PEER')) {
        const other = r.right || `${r.external.cellId}@J2:${r.external.line}`;
        const e = reach.find((x) => x.left === r.left && x.right === other);
        if (!e || !e.reachable) problems.push(`LIVE_PEER ${r.left} / ${other} is not reachable under any D-3 profile on the witness charts`);
    }
    return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const problems = validate();
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log('v3-m3-menh-wave2c-units: valid');
}

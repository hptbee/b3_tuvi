#!/usr/bin/env node
// Validator for the v3-m3-menh-wave1a-units packet (research CI). Deterministic, no network. It:
//  1. rebuilds menh-wave1a-units.json in memory from units.mjs + witnesses.json and requires the committed file to match;
//  2. re-hashes the pinned J2 file, every cited line and every exclusion source line, and re-checks each clause;
//  3. checks node origins, convention ids, result vocabulary, publication (every unit WITHHELD) and forbidden numeric keys;
//  4. requires at least one positive and two negative ENGINE_CAST witnesses per unit;
//  5. re-casts every witness on the engine (read-only), rejects BOUNDARY_UNCERTAIN dates, re-checks the required facts,
//     the recorded observed facts and the recorded evaluation (result, decisive set, condition and exclusion status,
//     live peers, every alternative's result);
//  6. re-checks research blocker RB-W1A-01 on every witness chart (Thiên Phủ and Thiên Lương never in Phá Quân's
//     palace, opposite, trines or flanks), RB-W1A-02 (Thiên Lương and Thái Âm never in Vũ Khúc's palace, opposite or
//     trines), and that those charts cover all twelve Tử Vi seats.
// Run from the repository root: node docs/knowledge/research/v3-m3-menh-wave1a-units/validate-menh-wave1a.mjs
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';
import { build, HERE, ROOT, OUT, J2_FILE_SHA256, ORIGINS, ENCODE_STATUSES } from './build-units.mjs';
import { castChart, chartFacts, evaluateOnChart, factProblems, BRANCHES, RESULTS } from './lib.mjs';

const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');
const lf = (t) => t.replace(/\r\n/g, '\n');
const FORBIDDEN_KEYS = new Set(['score', 'weight', 'points', 'rank', 'probability', 'confidence', 'strength', 'percent', 'percentage']);
const ids = (t, out = new Set()) => { if (!t) return out; for (const k of ['starId', 'star']) if (t[k]) out.add(t[k]); for (const s of t.starIds || t.stars || []) out.add(s); (t.items || []).forEach((c) => ids(c, out)); if (t.item) ids(t.item, out); return out; };
export const watchOf = (u) => [...new Set([u.starId, ...ids(u.condition), ...ids(u.exclusion)])].sort();

export function validate(doc, { recast = true, only = null } = {}) {
    const problems = [];
    const J2 = lf(readFileSync(join(ROOT, doc.inputs.j2.path), 'utf8'));
    if (sha(J2) !== J2_FILE_SHA256 || doc.inputs.j2.fileLfSha256 !== J2_FILE_SHA256) problems.push('J2 file hash differs from the pin');
    const lines = J2.split('\n');
    const unitIds = new Set(doc.units.map((u) => u.unitId));
    const walkKeys = (o, path) => { if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (FORBIDDEN_KEYS.has(k)) problems.push(`${path}: forbidden evaluative key ${k}`); walkKeys(v, `${path}.${k}`); } };
    walkKeys(doc, '$');
    for (const r of doc.relations) for (const x of [r.left, r.right]) if (!unitIds.has(x)) problems.push(`relation names unknown unit ${x}`);
    const charts = [];
    for (const u of doc.units) {
        const at = u.unitId;
        const line = lines[u.locator.line - 1];
        if (line === undefined || sha(line) !== u.locator.lfLineSha256) problems.push(`${at}: line hash of J2:${u.locator.line} does not verify`);
        if (!line || !line.includes(u.clause)) problems.push(`${at}: clause is not a substring of J2:${u.locator.line}`);
        for (const s of u.clauseSegments) if (line?.slice(s.start, s.end) !== s.text) problems.push(`${at}: segment [${s.start},${s.end}) does not reproduce`);
        for (const x of u.exclusionSourceLines || []) if (sha(lines[x.line - 1] ?? '') !== x.lfLineSha256) problems.push(`${at}: exclusion source line J2:${x.line} hash does not verify`);
        if (u.publication !== 'WITHHELD' || u.status?.editorialRelease !== 'WITHHELD') problems.push(`${at}: publication must be WITHHELD`);
        if (u.status?.traditionalValidation !== 'NONE' || u.status?.sourceFidelity !== 'NOT_REVIEWED') problems.push(`${at}: status axes must stay NOT_REVIEWED / NONE`);
        if (!ENCODE_STATUSES.includes(u.encodeStatus)) problems.push(`${at}: unknown encodeStatus ${u.encodeStatus}`);
        for (const n of u.nodes) {
            if (!ORIGINS.includes(n.origin)) problems.push(`${at}: node ${n.side} ${n.path} has no valid origin`);
            if (n.op === 'unresolved' && !n.unresolvedReason) problems.push(`${at}: placeholder ${n.side} ${n.path} has no unresolvedReason`);
        }
        const pos = u.witnesses.filter((w) => w.slot === 'positive').length, neg = u.witnesses.filter((w) => w.slot === 'negative').length;
        if (pos < 1 || neg < 2) problems.push(`${at}: needs at least one positive and two negative witnesses (has ${pos} and ${neg})`);
        for (const w of u.witnesses) {
            if (w.kind !== 'ENGINE_CAST') problems.push(`${at}/${w.id}: witness kind must be ENGINE_CAST`);
            if (!RESULTS.includes(w.expected)) problems.push(`${at}/${w.id}: unknown result ${w.expected}`);
        }
    }
    if (recast) {
        const evalCache = new Map();
        for (const u of doc.units) {
            if (only && !only.includes(u.unitId)) continue;
            for (const w of u.witnesses) {
                const key = JSON.stringify(w.cast);
                let c = evalCache.get(key);
                if (!c) {
                    let cast;
                    try { cast = castChart(w.cast); } catch (e) { problems.push(`${u.unitId}/${w.id}: cast failed (${e.message})`); continue; }
                    c = { ...cast, run: evaluateOnChart(doc, cast.chart) };
                    evalCache.set(key, c); charts.push(cast.chart);
                }
                const where = `${u.unitId}/${w.id}`;
                if (c.calendar.certainty !== 'COMPUTED' || w.calendarCertainty !== 'COMPUTED') problems.push(`${where}: calendar certainty ${c.calendar.certainty} (BOUNDARY_UNCERTAIN dates are not used)`);
                const fp = factProblems(c.chart, w.requiredFacts);
                if (fp.length) problems.push(`${where}: required facts fail: ${fp.join('; ')}`);
                if (!isDeepStrictEqual(chartFacts(c.chart, c.calendar, watchOf(u)), w.observed)) problems.push(`${where}: observed chart facts do not reproduce`);
                const r = c.run(u);
                const got = { expected: r.result, decisive: r.decisive, conditionStatus: r.condition, exclusionStatus: r.exclusion, livePeers: r.livePeers, alternatives: r.alternatives };
                const rec = { expected: w.expected, decisive: w.decisive, conditionStatus: w.conditionStatus, exclusionStatus: w.exclusionStatus, livePeers: w.livePeers, alternatives: w.alternatives };
                if (!isDeepStrictEqual(got, rec)) problems.push(`${where}: evaluation does not reproduce (got ${r.result} [${r.decisive}], recorded ${w.expected} [${w.decisive}])`);
            }
        }
        if (!only) {
            // RB-W1A-01 on every distinct witness chart.
            const seats = new Set();
            for (const chart of charts) {
                const branchOf = (id) => chart.palaces.find((p) => p.stars.some((s) => s.starId === id && s.category === 'chinh_tinh'))?.branchName;
                seats.add(branchOf('tu_vi'));
                const b = BRANCHES.indexOf(branchOf('pha_quan'));
                const near = new Set([0, 4, 8, 6, 1, 11].map((d) => BRANCHES[(b + d) % 12]));
                for (const s of ['thien_phu', 'thien_luong']) if (near.has(branchOf(s))) problems.push(`RB-W1A-01: ${s} at ${branchOf(s)} is near Phá Quân at ${BRANCHES[b]}`);
                const vb = BRANCHES.indexOf(branchOf('vu_khuc'));
                const vzone = new Set([0, 4, 8, 6].map((d) => BRANCHES[(vb + d) % 12]));
                for (const s of ['thien_luong', 'thai_am']) if (vzone.has(branchOf(s))) problems.push(`RB-W1A-02: ${s} at ${branchOf(s)} is in the zone of Vũ Khúc at ${BRANCHES[vb]}`);
            }
            if (seats.size !== 12) problems.push(`RB-W1A-01: witness charts cover ${seats.size} of 12 Tử Vi seats`);
        }
    }
    return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { doc, errors } = build();
    const committed = lf(readFileSync(OUT, 'utf8'));
    const problems = [...errors];
    if (committed !== JSON.stringify(doc, null, 1) + '\n') problems.push('menh-wave1a-units.json is stale against units.mjs + witnesses.json (run build-units.mjs)');
    problems.push(...validate(JSON.parse(committed)));
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    const d = JSON.parse(committed);
    console.log(JSON.stringify({ ok: true, units: d.counts.units, witnesses: d.counts.witnesses, byEncodeStatus: d.counts.byEncodeStatus, packet: HERE.split(/[\\/]/).slice(-1)[0] }));
}

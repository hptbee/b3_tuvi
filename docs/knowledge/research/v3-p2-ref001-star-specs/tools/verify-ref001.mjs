#!/usr/bin/env node
// Engine verification of star-specs.json on Reference Chart 001 (P2). Casts the chart through the production path
// (convertB3 → calculateTuVi → normalizeChart). Each unit's condition and exclusion are evaluated separately with the
// resolver's per-entry evaluator (evaluateContextualEntry). The contract §7.1 table is then applied, including row 3:
// an exclusion MATCH wins over an UNRESOLVED condition, which the legacy entry evaluator does not do.
// Also applied: the anchor invariant (the host star must be present), live peers from the P1 relation registry, and
// decisiveness from each unit's recorded alternatives (§7.2).
// Witnesses are star moves on a copy of the normalized chart. SPECS units take their decisive set from the P1 engine
// run and are re-checked here only for the baseline result.
// Output: ../ref001-verification.json. No network; writes only that file. Evidence, not an implementation of H-P1-4.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PACKET = resolve(HERE, '..');
const ROOT = resolve(PACKET, '..', '..', '..', '..');
const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);
const { convertB3 } = await imp('backend/src/calendar/b3Calendar.js');
const { calculateTuVi } = await imp('backend/src/engine/tuviRules.mjs');
const { normalizeChart } = await imp('backend/src/engine/normalizeChart.js');
const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
const { evaluateContextualEntry } = await imp('backend/src/knowledge/semantics/contextualProfile.js');
const { CANDIDATE_CORE } = await imp('backend/src/knowledge/semantics/candidateProfile.js');
const { chartContextOf } = await imp('backend/src/knowledge/semantics/contextualLeaves.js');

const specsText = readFileSync(join(PACKET, 'star-specs.json'), 'utf8').replace(/\r\n/g, '\n');
const specs = JSON.parse(specsText);
const relations = JSON.parse(readFileSync(join(ROOT, 'docs/knowledge/research/v3-domain-rulings-p1/relations.json'), 'utf8')).relations;
const I = specs.chart.input;
const ld = convertB3({ day: I.day, month: I.month, year: I.year }).lunar;
const base = normalizeChart({ tuviInfo: calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(I.hour), I.gender, ld.isLeapMonth), lunarInfo: ld, input: { name: '', day: I.day, month: I.month, year: I.year, hour: I.hour, gender: I.gender } });

// The chart must still be the one the specs describe (main and listed supporting stars per palace).
const starsIn = (chart, fid) => chart.palaces.find((p) => p.functionId === fid).stars.map((s) => s.starId);
const drift = [];
for (const [fid, p] of Object.entries(specs.chart.palaces)) for (const s of [...p.main, ...p.supporting]) if (!starsIn(base, fid).includes(s)) drift.push(`${s} not in ${fid}`);

function mutate(chart, mutation) {
    const c = JSON.parse(JSON.stringify(chart));
    for (const m of mutation) {
        const from = c.palaces.find((p) => p.stars.some((s) => s.starId === m.move && s.category !== 'tu_hoa'));
        if (!from) throw new Error(`mutation: ${m.move} not on the chart`);
        const k = from.stars.findIndex((s) => s.starId === m.move && s.category !== 'tu_hoa');
        const [star] = from.stars.splice(k, 1);
        const to = c.palaces.find((p) => p.functionId === m.to);
        if (!to) throw new Error(`mutation: unknown palace ${m.to}`);
        to.stars.push({ ...star, palaceId: to.id });
    }
    return c;
}
function evaluator(chart) {
    const factsOf = CANDIDATE_CORE.chartFactsReader(chart);
    const context = chartContextOf(chart);
    const status = (tree) => {
        if (!tree) return null;
        const r = evaluateContextualEntry({ entryId: 'verify', condition: tree, exclusion: null, enabled: true }, factsOf, context);
        if (!['MATCH', 'NO_MATCH', 'UNRESOLVED'].includes(r.result)) throw new Error(`evaluator returned ${r.result}`);
        return r.result;
    };
    return status;
}
// Contract §7.1 rows 2–5 and the anchor invariant; peers and conventions are applied by the caller.
function core(status, u, condition, exclusion) {
    const c = status(condition), x = status(exclusion);
    if (c === 'NO_MATCH') return 'DOES_NOT_APPLY';
    if (x === 'MATCH') return 'EXCLUDED';
    if (c === 'UNRESOLVED' || x === 'UNRESOLVED') return 'UNRESOLVED';
    if (u.starId && status({ op: 'star_present', target: u.palace, starId: u.starId }) !== 'MATCH') return 'UNRESOLVED';
    return 'MATCH';
}
const live = (r) => ['MATCH', 'UNRESOLVED'].includes(r);
function contract(chart, u, peersOf) {
    const status = evaluator(chart);
    const baseCore = core(status, u, u.condition, u.exclusion);
    const decisive = new Set(u.source === 'SPECS' && chart === base ? u.p1Decisive : []);
    if (u.source !== 'SPECS') for (const a of u.alternatives || []) {
        const alt = core(status, u, a.condition !== undefined ? a.condition : u.condition, a.exclusion !== undefined ? a.exclusion : u.exclusion);
        if (alt !== baseCore) decisive.add(a.convention);
    }
    let result = baseCore;
    if (baseCore === 'MATCH') {
        const contested = peersOf(u.unitId).some((p) => p.core && live(p.core));
        result = contested ? 'CONTESTED' : decisive.size ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES';
    }
    return { core: baseCore, result, decisive: [...decisive].sort() };
}
const livePeerIds = (id) => relations.filter((r) => r.peerEffect === 'LIVE_PEER' && (r.left === id || r.right === id)).map((r) => (r.left === id ? r.right : r.left));
const byId = new Map(specs.units.map((u) => [u.unitId, u]));
function evaluateAll(chart) {
    const status = evaluator(chart);
    const cores = new Map(specs.units.map((u) => [u.unitId, core(status, u, u.condition, u.exclusion)]));
    const peersOf = (id) => livePeerIds(id).filter((p) => cores.has(p)).map((p) => ({ id: p, core: cores.get(p) }));
    return { peersOf, run: (u) => contract(chart, u, peersOf) };
}

const baseRun = evaluateAll(base);
const rows = []; let mismatches = 0, witnessFails = 0;
for (const u of specs.units) {
    const r = baseRun.run(u);
    const ok = r.result === u.expected.result && r.decisive.join() === [...u.expected.decisive].sort().join();
    if (!ok) mismatches++;
    const witnesses = u.witnesses.map((w) => {
        const chart = mutate(base, w.mutation);
        const wr = evaluateAll(chart).run(u);
        const wok = wr.result === w.expected && (!Array.isArray(w.decisive) || wr.decisive.join() === [...w.decisive].sort().join());
        if (!wok) witnessFails++;
        return { id: w.id, expected: w.expected, expectedDecisive: w.decisive ?? null, observed: wr.result, decisive: wr.decisive, ok: wok };
    });
    rows.push({ unitId: u.unitId, source: u.source, expected: u.expected, observed: { result: r.result, decisive: r.decisive }, ok, witnesses });
}
const summary = { input: I, chartDrift: drift, units: rows.length, mismatches, witnesses: rows.reduce((a, r) => a + r.witnesses.length, 0), witnessFailures: witnessFails,
    specsSha256: createHash('sha256').update(specsText, 'utf8').digest('hex'), evaluatedWith: 'evaluateContextualEntry per tree + contract §7.1 (incl. row 3) + anchor invariant + P1 relations.json live peers + recorded alternatives (§7.2)' };
writeFileSync(join(PACKET, 'ref001-verification.json'), `${JSON.stringify({ schema: 'b3.v3-p2-ref001-verification/1', about: 'Engine verification of star-specs.json on Reference Chart 001 and its witness mutations. Evidence for the P2 specification; not normative and not a release.', summary, rows }, null, 1)}\n`);
console.log(JSON.stringify(summary));
for (const r of rows) {
    if (!r.ok) console.log('MISMATCH', r.unitId, 'expected', JSON.stringify(r.expected), 'observed', JSON.stringify(r.observed));
    for (const w of r.witnesses) if (!w.ok) console.log('WITNESS', r.unitId, w.id, 'expected', w.expected, 'observed', w.observed, w.decisive.join('/'));
}

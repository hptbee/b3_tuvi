#!/usr/bin/env node
// Deterministic 168-cell coverage ledger (MASTER_ROADMAP M3 task 1). Research only: it copies recorded states and
// evidence pointers from committed artifacts; it never writes, infers or summarises a meaning.
// Run from anywhere:  node docs/knowledge/research/v3-p2-cell-coverage-ledger/build-ledger.mjs [--check]
//   (no flag)  regenerate cell-ledger.generated.json and summary.generated.json
//   --check    exit 1 when an input pin changed or a committed generated file differs from a fresh build
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';

export const ROOT = new URL('../../../../', import.meta.url);
export const HERE = new URL('./', import.meta.url);
export const PACKET = 'docs/knowledge/research/v3-p2-cell-coverage-ledger';
export const lfText = (p) => readFileSync(new URL(p, ROOT), 'utf8').replace(/\r\n/g, '\n');
export const readJson = (p) => JSON.parse(lfText(p));
export const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
export const serialize = (x) => JSON.stringify(x, null, 1) + '\n';
export const METHOD = `${PACKET}/ledger-method.authored.json`;
export const LEDGER = `${PACKET}/cell-ledger.generated.json`;
export const SUMMARY = `${PACKET}/summary.generated.json`;

export const MAJOR_STARS = Object.freeze(listCatalogStars().filter((s) => s.category === 'chinh_tinh').map((s) => s.starId));
export const PALACES = Object.freeze([...PALACE_FUNCTION_ORDER]);

const LOCATED_NAV = new Set(['PASSAGE_LOCATED', 'CONTEXT_MAPPED', 'COMPARED', 'CONFLICTING']);
const RANK = { EXECUTABLE: 3, EXECUTABLE_WITH_UNRESOLVED_OPERANDS: 2 };
const ptr = (path, pointer, assert) => ({ path, pointer, ...assert });
const at = (path, pointer, fields) => ptr(path, pointer, { assert: fields });
const eqv = (path, pointer, value) => ptr(path, pointer, { equals: value });

/** Reads every input named by the method; `read` is injectable so tests can tamper with copies. */
export function loadInputs(read = readJson) {
    const method = read(METHOD), i = method.inputs;
    const kri = read(i.knowledgeRecordIndex);
    const recordFiles = Object.fromEntries(kri.recordFiles.map((f) => [f, read(f)]));
    return { method, kri, recordFiles, nav: read(i.navigationIndex), specs: read(i.starSpecs), coverage: read(i.runtimeCoverage),
        rulings: read(i.relationRulings), v3: read(i.v3Release), ctx: read(i.contextualRelease) };
}

export function checkPins(method, text = lfText) {
    const problems = [];
    const want = Object.keys(method.inputs).sort(), have = Object.keys(method.inputSha256LF).sort();
    if (JSON.stringify(want) !== JSON.stringify(have)) problems.push('inputSha256LF keys differ from inputs');
    for (const [k, p] of Object.entries(method.inputs)) if (sha256(text(p)) !== method.inputSha256LF[k]) problems.push(`input pin changed: ${k} ${p}`);
    return problems;
}

const v3UnitId = (candidateId) => (candidateId.startsWith('v3u-') ? Buffer.from(candidateId.slice(4), 'base64url').toString('utf8') : null);
function csiCell(candidateId) {
    const m = /^CSI-v\d+-(.+)-(\d+)$/.exec(candidateId);
    if (!m) return null;
    for (const p of PALACES) if (m[1].endsWith(`-${p}`)) return `${p}:${m[1].slice(0, -p.length - 1)}`;
    return null;
}

export function buildLedger(inputs) {
    const { method, kri, recordFiles, nav, specs, coverage, rulings, v3, ctx } = inputs, i = method.inputs;
    const cells = new Map();
    for (const p of PALACES) for (const s of MAJOR_STARS) cells.set(`${p}:${s}`, { cellId: `${p}:${s}`, palaceId: p, starId: s,
        kri: [], records: [], nav: null, units: [], runtime: [], disputes: [], open: [], releases: [] });
    const cellOf = (p, s) => cells.get(`${p}:${s}`);

    // SOURCE_LOCATED: KRI cells and their records (index entry + record-file entry).
    const kriRecordIndex = new Map(kri.records.map((r, n) => [r.recordId, n]));
    kri.cells.forEach((c, n) => {
        const cell = cells.get(c.cellId);
        if (!cell) return;
        cell.kri.push({ researchStatesObserved: c.researchStatesObserved, evidence: at(i.knowledgeRecordIndex, `/cells/${n}`, { cellId: c.cellId }) });
        for (const id of c.recordIds) {
            const k = kriRecordIndex.get(id), r = kri.records[k];
            const j = recordFiles[r.file].records.findIndex((x) => x.recordId === id), full = recordFiles[r.file].records[j];
            cell.records.push({ recordId: id, researchStatus: r.researchStatus,
                evidence: [at(i.knowledgeRecordIndex, `/records/${k}`, { recordId: id, researchStatus: r.researchStatus }), at(r.file, `/records/${j}`, { recordId: id })] });
            if (r.researchStatus === 'CONFLICTING') cell.disputes.push({ kind: 'KRI_RESEARCH_STATUS', tag: 'CONFLICTING', evidence: at(i.knowledgeRecordIndex, `/records/${k}`, { recordId: id, researchStatus: 'CONFLICTING' }) });
            (full.contradicts || []).forEach((t, q) => cell.disputes.push({ kind: 'RECORD_CONTRADICTION_FLAG', tag: 'RECORD_CONTRADICTION_FLAG', recordId: id, evidence: eqv(r.file, `/records/${j}/contradicts/${q}`, t) }));
        }
    });
    nav.cells.forEach((c, n) => { const cell = cells.get(c.cellId); if (cell) cell.nav = { status: c.status, evidence: at(i.navigationIndex, `/cells/${n}`, { cellId: c.cellId, status: c.status }) }; });

    // UNIT_AUTHORED, UNRESOLVED and unit-level DISPUTED signals from Ref001 star specs.
    const covIndex = new Map(coverage.units.map((u, n) => [u.unitId, n]));
    const unitCell = new Map();
    let outside = 0;
    specs.units.forEach((u, n) => {
        const cell = u.starId ? cellOf(u.palace, u.starId) : null;
        if (!cell) { outside++; return; }
        unitCell.set(u.unitId, cell);
        const S = i.starSpecs, base = `/units/${n}`;
        cell.units.push({ unitId: u.unitId, source: u.source, encodeStatus: u.encodeStatus ?? null, expectedResult: u.expected.result,
            evidence: at(S, base, { unitId: u.unitId, starId: u.starId, palace: u.palace }) });
        if (['UNRESOLVED', 'CONTESTED'].includes(u.expected.result)) cell.open.push({ unitId: u.unitId, reason: `expected.result ${u.expected.result}`, evidence: at(S, `${base}/expected`, { result: u.expected.result }) });
        if (u.encodeStatus && u.encodeStatus !== 'READY') cell.open.push({ unitId: u.unitId, reason: `encodeStatus ${u.encodeStatus}`, evidence: at(S, base, { unitId: u.unitId, encodeStatus: u.encodeStatus }) });
        (u.blockers || []).forEach((b, q) => cell.open.push({ unitId: u.unitId, reason: `blocker ${b}`, evidence: eqv(S, `${base}/blockers/${q}`, b) }));
        (u.conventions || []).forEach((c, q) => { if (c.id === 'SCOPE-1') cell.disputes.push({ kind: 'UNIT_CONVENTION', tag: 'SCOPE-1', unitId: u.unitId, evidence: at(S, `${base}/conventions/${q}`, { id: 'SCOPE-1' }) }); });
        (u.blockers || []).forEach((b, q) => { if (b === 'D-8a') cell.disputes.push({ kind: 'UNIT_BLOCKER', tag: 'D-8a', unitId: u.unitId, evidence: eqv(S, `${base}/blockers/${q}`, 'D-8a') }); });
        if (u.expected.result === 'CONTESTED') cell.disputes.push({ kind: 'UNIT_EXPECTED', tag: 'CONTESTED', unitId: u.unitId, evidence: at(S, `${base}/expected`, { result: 'CONTESTED' }) });
        const k = covIndex.get(u.unitId);
        if (k === undefined) throw Error(`runtime coverage lacks ${u.unitId}`);
        const c = coverage.units[k];
        cell.runtime.push({ unitId: u.unitId, disposition: c.disposition, currentRuntimeResult: c.currentRuntimeResult,
            evidence: at(i.runtimeCoverage, `/units/${k}`, { unitId: u.unitId, disposition: c.disposition, currentRuntimeResult: c.currentRuntimeResult }) });
        if (c.disposition !== 'EXECUTABLE') cell.open.push({ unitId: u.unitId, reason: `runtime disposition ${c.disposition}`, evidence: at(i.runtimeCoverage, `/units/${k}`, { unitId: u.unitId, disposition: c.disposition }) });
    });
    specs.researchBlockers.forEach((b, n) => {
        if (b.id !== 'RB-607') return;
        for (const id of b.units) { const cell = unitCell.get(id); if (cell) cell.disputes.push({ kind: 'RESEARCH_BLOCKER', tag: 'RB-607', unitId: id, evidence: at(i.starSpecs, `/researchBlockers/${n}`, { id: 'RB-607' }) }); }
    });
    rulings.rulings.forEach((r, n) => {
        if (r.rulingRef !== 'R-P2-2') return;
        for (const s of r.anchors.stars) { const cell = cellOf(r.anchors.functionPalace, s); if (cell) cell.disputes.push({ kind: 'RELATION_RULING', tag: 'R-P2-2', rulingId: r.id, status: r.status, evidence: at(i.relationRulings, `/rulings/${n}`, { id: r.id, rulingRef: 'R-P2-2', status: r.status }) }); }
    });

    // RELEASED: per-cell candidates in the two cell-scoped release artifacts.
    v3.candidates.forEach((c, n) => { const cell = unitCell.get(v3UnitId(c.candidateId)); if (cell) cell.releases.push({ library: v3.libraryId, candidateId: c.candidateId, unitId: v3UnitId(c.candidateId), publication: c.publication, evidence: at(i.v3Release, `/candidates/${n}`, { candidateId: c.candidateId, publication: c.publication }) }); });
    ctx.candidates.forEach((c, n) => { const cell = cells.get(csiCell(c.candidateId)); if (cell) cell.releases.push({ library: ctx.libraryId, candidateId: c.candidateId, publication: c.publication, evidence: at(i.contextualRelease, `/candidates/${n}`, { candidateId: c.candidateId, publication: c.publication }) }); });
    const unmappedV3 = v3.candidates.filter((c) => !unitCell.has(v3UnitId(c.candidateId))).map((c) => c.candidateId);
    const unmappedCtx = ctx.candidates.filter((c) => !cells.has(csiCell(c.candidateId))).map((c) => c.candidateId);

    const rows = [...cells.values()].map((c) => {
        const best = c.runtime.reduce((m, r) => Math.max(m, RANK[r.disposition] ?? 1), 0);
        const located = c.kri.length > 0;
        return {
            cellId: c.cellId, palaceId: c.palaceId, starId: c.starId,
            SOURCE_LOCATED: { state: located ? 'LOCATED' : 'NOT_LOCATED', researchStatesObserved: c.kri[0]?.researchStatesObserved ?? [], recordCount: c.records.length,
                evidence: [...c.kri.map((k) => k.evidence), ...c.records.flatMap((r) => r.evidence)] },
            NAVIGATION_LITERAL: c.nav ? { state: c.nav.status, evidence: [c.nav.evidence] } : { state: 'NOT_RESEARCHED', evidence: [] },
            UNIT_AUTHORED: { state: c.units.length ? 'AUTHORED' : 'NONE', unitCount: c.units.length, readyEncodeUnits: c.units.filter((u) => u.encodeStatus === 'READY').length, units: c.units },
            EXECUTABLE: { state: !c.runtime.length ? 'NO_UNITS' : ['ALL_UNITS_BLOCKED', 'ALL_UNITS_BLOCKED', 'ANY_UNIT_EXECUTABLE_WITH_UNRESOLVED_OPERANDS', 'ANY_UNIT_EXECUTABLE'][best],
                aggregation: 'ANY_UNIT', unitDispositions: sortObj(c.runtime.reduce((o, r) => ((o[r.disposition] = (o[r.disposition] || 0) + 1), o), {})), units: c.runtime },
            DISPUTED: { state: c.disputes.length ? 'DISPUTED' : 'NONE_RECORDED', tags: [...new Set(c.disputes.map((d) => d.tag))].sort(), signals: c.disputes },
            NO_SOURCE: { state: located ? 'KRI_CONTEXTUAL_RECORD' : c.nav && LOCATED_NAV.has(c.nav.status) ? 'NAVIGATION_LITERAL_ONLY' : 'NO_SOURCE' },
            UNRESOLVED: { state: !c.units.length ? 'NOT_ASSESSED_NO_UNITS' : c.open.length ? 'OPEN_ITEMS' : 'NONE_RECORDED', items: c.open },
            RELEASED: { state: c.releases.some((r) => r.publication === 'released') ? 'RELEASED' : 'NOT_RELEASED',
                candidates: c.releases.length, released: c.releases.filter((r) => r.publication === 'released').length, candidatesDetail: c.releases },
        };
    });

    const ledger = { schema: 'b3.v3-p2-cell-coverage-ledger/1', scope: 'RESEARCH_ONLY', releaseAuthority: 'NONE', method: 'NONE', meaningAuthored: false,
        baselineCommit: method.baselineCommit, methodRef: METHOD, starOrder: MAJOR_STARS, palaceOrder: PALACES, cells: rows };
    return { ledger, summary: summarize(rows, { outsideUnits: outside, totalUnits: specs.units.length, unmappedV3, unmappedCtx, baselineCommit: method.baselineCommit }) };
}

const AXES = ['SOURCE_LOCATED', 'NAVIGATION_LITERAL', 'UNIT_AUTHORED', 'EXECUTABLE', 'DISPUTED', 'NO_SOURCE', 'UNRESOLVED', 'RELEASED'];
const unitDispositions = (rows) => sortObj(rows.reduce((o, r) => { for (const [k, v] of Object.entries(r.EXECUTABLE.unitDispositions)) o[k] = (o[k] || 0) + v; return o; }, {}));
const tally = (rows, axis) => rows.reduce((o, r) => ((o[r[axis].state] = (o[r[axis].state] || 0) + 1), o), {});
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
function group(rows, key, order) {
    return Object.fromEntries(order.map((id) => { const sub = rows.filter((r) => r[key] === id); return [id, { ...Object.fromEntries(AXES.map((a) => [a, sortObj(tally(sub, a))])), unitDispositions: unitDispositions(sub) }]; }));
}
export function summarize(rows, extra) {
    const tags = {};
    for (const r of rows) for (const t of r.DISPUTED.tags) tags[t] = (tags[t] || 0) + 1;
    return {
        schema: 'b3.v3-p2-cell-coverage-ledger.summary/1', scope: 'RESEARCH_ONLY', releaseAuthority: 'NONE', baselineCommit: extra.baselineCommit,
        cells: rows.length,
        perAxis: Object.fromEntries(AXES.map((a) => [a, sortObj(tally(rows, a))])),
        disputeTagCells: sortObj(tags),
        notLocatedCells: rows.filter((r) => r.SOURCE_LOCATED.state === 'NOT_LOCATED').map((r) => r.cellId),
        authoredCells: rows.filter((r) => r.UNIT_AUTHORED.state === 'AUTHORED').map((r) => r.cellId),
        releasedCells: rows.filter((r) => r.RELEASED.state === 'RELEASED').map((r) => r.cellId),
        units: { totalRef001Units: extra.totalUnits, inMajorCells: rows.reduce((n, r) => n + r.UNIT_AUTHORED.unitCount, 0), outsideMajorCells: extra.outsideUnits,
            readyEncodeInMajorCells: rows.reduce((n, r) => n + r.UNIT_AUTHORED.readyEncodeUnits, 0), dispositionsInMajorCells: unitDispositions(rows) },
        releaseCandidates: { inMajorCells: rows.reduce((n, r) => n + r.RELEASED.candidates, 0), released: rows.reduce((n, r) => n + r.RELEASED.released, 0),
            unmappedV3: extra.unmappedV3, unmappedContextual: extra.unmappedCtx },
        perStar: group(rows, 'starId', MAJOR_STARS),
        perPalace: group(rows, 'palaceId', PALACES),
    };
}

export function check() {
    const inputs = loadInputs(), problems = checkPins(inputs.method);
    const { ledger, summary } = buildLedger(inputs);
    if (serialize(ledger) !== lfText(LEDGER)) problems.push(`${LEDGER} is stale (node build-ledger.mjs)`);
    if (serialize(summary) !== lfText(SUMMARY)) problems.push(`${SUMMARY} is stale (node build-ledger.mjs)`);
    return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes('--check')) {
        const problems = check();
        if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
        console.log('cell coverage ledger: up to date');
    } else {
        const inputs = loadInputs(), problems = checkPins(inputs.method);
        if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
        const { ledger, summary } = buildLedger(inputs);
        writeFileSync(new URL(LEDGER, ROOT), serialize(ledger));
        writeFileSync(new URL(SUMMARY, ROOT), serialize(summary));
        console.log(JSON.stringify(summary.perAxis));
    }
}

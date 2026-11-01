#!/usr/bin/env node
// Deterministic 168-cell coverage ledger, version 4 (same builder as versions 2 and 3) (MASTER_ROADMAP M3 Stage 3 groundwork). Research only: it copies recorded
// states from committed artifacts and the committed runtime observation; it never writes, infers or summarises a meaning.
//   node docs/knowledge/research/v3-p2-cell-coverage-ledger-v4/build-ledger.mjs [--check]
//   (no flag)  regenerate cell-ledger.generated.json and summary.generated.json and refresh input pins
//   --check    exit 1 when an input pin changed or a committed generated file differs from a fresh build
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';

export const ROOT = new URL('../../../../', import.meta.url);
export const PACKET = 'docs/knowledge/research/v3-p2-cell-coverage-ledger-v4';
export const METHOD = `${PACKET}/method.authored.json`;
export const PINS = `${PACKET}/input-pins.generated.json`;
export const LEDGER = `${PACKET}/cell-ledger.generated.json`;
export const SUMMARY = `${PACKET}/summary.generated.json`;
export const lfText = (p) => readFileSync(new URL(p, ROOT), 'utf8').replace(/\r\n/g, '\n');
export const readJson = (p) => JSON.parse(lfText(p));
export const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
export const serialize = (x) => JSON.stringify(x, null, 1) + '\n';
export const MAJOR_STARS = Object.freeze(listCatalogStars().filter((s) => s.category === 'chinh_tinh').map((s) => s.starId));
export const PALACES = Object.freeze([...PALACE_FUNCTION_ORDER]);
export const STATE_ORDER = Object.freeze(['RELEASED', 'VERIFIED', 'COMPILED', 'AUTHORED', 'SOURCE_LIMITED', 'NO_UNIT']);
const bump = (m, k, n = 1) => { m[k] = (m[k] ?? 0) + n; };

export function loadInputs(read = readJson) {
    const method = read(METHOD), i = method.inputs;
    return { method, previous: read(i.previousLedger), menh: read(i.menhCoverageObservation), v3: read(i.v3Release), ctx: read(i.contextualRelease) };
}
export function inputPins(method, text = lfText) {
    return Object.fromEntries(Object.entries(method.inputs).map(([k, p]) => [k, { path: p, lfSha256: sha256(text(p)) }]));
}

export function build({ method, previous, menh, v3, ctx }) {
    const decode = (id) => Buffer.from(id.replace(/^v3u-/, ''), 'base64url').toString('utf8');
    const released = new Set([...v3.candidates.filter((c) => c.publication === 'released').map((c) => decode(c.candidateId)),
        ...ctx.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId)]);
    const prev = new Map(previous.cells.map((c) => [c.cellId, c]));
    const units = [
        ...menh.ref001PacketAllPalaces.filter((u) => MAJOR_STARS.includes(u.starId)).map((u) => ({ unitId: u.unitId, layer: 'REF001_PACKET', starId: u.starId, palaceId: u.palaceId,
            compiled: u.compiled && u.disposition.startsWith('EXECUTABLE'), verified: false, disposition: u.disposition })),
        ...menh.units.map((u) => ({ unitId: u.unitId, layer: `M3_${u.layer}`, starId: u.starId, palaceId: u.palaceId, compiled: u.compiled,
            verified: u.closed.verified === true, disposition: u.encodeStatus })),
    ];
    const legacy = menh.legacyMigratedAllPalaces.filter((u) => MAJOR_STARS.includes(u.starId));
    const cells = PALACES.flatMap((palaceId) => MAJOR_STARS.map((starId) => {
        const cellId = `${palaceId}:${starId}`, mine = units.filter((u) => u.palaceId === palaceId && u.starId === starId).sort((a, b) => (a.unitId < b.unitId ? -1 : 1));
        const old = prev.get(cellId);
        const counts = { authored: mine.length, compiled: mine.filter((u) => u.compiled).length, verified: mine.filter((u) => u.verified).length,
            released: mine.filter((u) => released.has(u.unitId)).length };
        const sourceLocated = old?.SOURCE_LOCATED?.state ?? 'NOT_RECORDED';
        const state = counts.released ? 'RELEASED' : counts.verified ? 'VERIFIED' : counts.compiled ? 'COMPILED' : counts.authored ? 'AUTHORED'
            : sourceLocated === 'NOT_LOCATED' ? 'SOURCE_LIMITED' : 'NO_UNIT';
        const layers = {}; for (const u of mine) bump(layers, u.layer);
        const legacyHere = legacy.filter((u) => u.palaceId === palaceId && u.starId === starId);
        return { cellId, palaceId, starId, state, counts, layers, sourceLocated, disputed: old?.DISPUTED?.state ?? 'NOT_RECORDED',
            legacyMigratedCandidates: { count: legacyHere.length, released: legacyHere.filter((u) => released.has(u.unitId)).length },
            units: mine.map((u) => ({ unitId: u.unitId, layer: u.layer, compiled: u.compiled, verified: u.verified, released: released.has(u.unitId), disposition: u.disposition })) };
    }));
    const ledger = { schema: 'b3.p2-cell-coverage-ledger/2', scope: method.scope, releaseAuthority: method.releaseAuthority, method: method.method,
        meaningAuthored: method.meaningAuthored, baselineCommit: method.baselineCommit, starOrder: MAJOR_STARS, palaceOrder: PALACES, cells };
    const byState = Object.fromEntries(STATE_ORDER.map((s) => [s, cells.filter((c) => c.state === s).length]));
    const atLeast = (s) => cells.filter((c) => STATE_ORDER.indexOf(c.state) <= STATE_ORDER.indexOf(s)).length;
    const perPalace = Object.fromEntries(PALACES.map((p) => [p, Object.fromEntries(STATE_ORDER.map((s) => [s, cells.filter((c) => c.palaceId === p && c.state === s).length]))]));
    const summary = { schema: 'b3.p2-cell-coverage-summary/2', cells: cells.length, byState,
        cumulative: { authoredOrBetter: atLeast('AUTHORED'), compiledOrBetter: atLeast('COMPILED'), verifiedOrBetter: atLeast('VERIFIED'), released: atLeast('RELEASED') },
        units: { counted: units.length, compiled: units.filter((u) => u.compiled).length, verified: units.filter((u) => u.verified).length,
            released: units.filter((u) => released.has(u.unitId)).length, byLayer: units.reduce((m, u) => (bump(m, u.layer), m), {}) },
        legacyMigratedCandidates: { count: legacy.length, cells: new Set(legacy.map((u) => `${u.palaceId}:${u.starId}`)).size, released: legacy.filter((u) => released.has(u.unitId)).length },
        perPalace, note: 'Separate axes and denominators; never a completion percentage. 168 tracked cells is not 168 readings.' };
    return { ledger, summary };
}

export function check(read = readJson, text = lfText) {
    const problems = [], inputs = loadInputs(read), pins = inputPins(inputs.method, text);
    let committed; try { committed = read(PINS); } catch { committed = null; }
    for (const [k, v] of Object.entries(pins)) if (committed?.[k]?.lfSha256 !== v.lfSha256) problems.push(`input pin changed: ${k} ${v.path}`);
    const { ledger, summary } = build(inputs);
    for (const [p, v] of [[LEDGER, ledger], [SUMMARY, summary]]) { let t; try { t = text(p); } catch { t = null; } if (t !== serialize(v)) problems.push(`stale generated file: ${p}`); }
    return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    if (process.argv.includes('--check')) {
        const problems = check();
        for (const p of problems) console.error(p);
        process.exit(problems.length ? 1 : 0);
    }
    const inputs = loadInputs(), { ledger, summary } = build(inputs);
    writeFileSync(new URL(PINS, ROOT), serialize(inputPins(inputs.method)));
    writeFileSync(new URL(LEDGER, ROOT), serialize(ledger));
    writeFileSync(new URL(SUMMARY, ROOT), serialize(summary));
    console.log(JSON.stringify(summary.byState), JSON.stringify(summary.cumulative));
}

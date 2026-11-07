#!/usr/bin/env node
// Deterministic 168-cell coverage ledger, version 14 (version 13 plus the Tài Bạch batch-2 packet (solo openings); same builder and inputs as version 12; version 12 is version 11 plus the Tài Bạch batch-1 packet as a sixth pinned input; same builder as version 10, version 9 and versions 2 to 7, with the wave 2f Tu Vi / Thien Phu packet as a fifth pinned input) (MASTER_ROADMAP M3 Stage 3 groundwork). Research only: it copies recorded
// states from committed artifacts and the committed runtime observation; it never writes, infers or summarises a meaning.
//   node docs/knowledge/research/v3-p2-cell-coverage-ledger-v15/build-ledger.mjs [--check]
//   (no flag)  build from the working-tree inputs, regenerate cell-ledger.generated.json and summary.generated.json and refresh
//              input pins (the Git blob id and LF SHA-256 of each input)
//   --check    rebuild from the pinned Git blobs, not the live inputs, and exit 1 when a pinned blob is missing, does not match
//              its LF SHA-256, is not stored at its path by the commit reachable from HEAD that wrote these pins,
//              or a committed generated file differs from the fresh build. The packet is a point-in-time snapshot: a later
//              change to a live input (a later release) does not make it stale, and a pin can only name the input as it was
//              committed together with the pins (commit the inputs with, or before, the pins).
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';

export const ROOT = new URL('../../../../', import.meta.url);
export const PACKET = 'docs/knowledge/research/v3-p2-cell-coverage-ledger-v15';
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
export const INPUT_KEYS = Object.freeze(['previousLedger', 'menhCoverageObservation', 'v3Release', 'contextualRelease', 'wave2fUnits', 'taiBachUnits', 'taiBachUnits2', 'taiBachUnits4']);
const OID = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
// Repository-selecting variables are dropped so Git always resolves the repository that contains this packet.
const GIT_ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) =>
    !/^GIT_(?:DIR|WORK_TREE|INDEX_FILE|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|COMMON_DIR|NAMESPACE|CEILING_DIRECTORIES|DISCOVERY_ACROSS_FILESYSTEM)$/i.test(k)));
const git = (args) => execFileSync('git', args, { cwd: fileURLToPath(ROOT), env: GIT_ENV, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
// The id of the blob Git stores for a working-tree file (clean filters applied); no object is written.
export const gitBlobOf = (p) => git(['hash-object', `--path=${p}`, '--', p]).toString('utf8').trim();
export const gitBlobText = (oid) => git(['cat-file', 'blob', oid]).toString('utf8').replace(/\r\n/g, '\n');
const treeBlobs = (commit, paths) => new Map(git(['ls-tree', '-z', commit, '--', ...paths]).toString('utf8').split('\0').filter(Boolean)
    .map((line) => { const tab = line.indexOf('\t'); return [line.slice(tab + 1), line.slice(0, tab).split(' ')[2]]; }));
// True when a commit reachable from HEAD that authored the committed pins file (it stores the pins exactly as in the working
// tree and none of its parents does) also stores exactly this blob at this path. The pin therefore names the input as it was
// when these pins were written, never an older, newer or reverted version, and never one that only met the pins in a merge.
export function committedWithPins(oid, p) {
    const pinsBlob = gitBlobOf(PINS);
    const commits = git(['rev-list', '--full-history', 'HEAD', '--', PINS]).toString('utf8').split('\n').filter(Boolean);
    // Real parents (rev-parse <c>^@), not the path-simplified parents rev-list would rewrite.
    const parentsOf = (c) => git(['rev-parse', `${c}^@`]).toString('utf8').split('\n').filter(Boolean);
    return commits.some((c) => {
        const t = treeBlobs(c, [PINS, p]);
        return t.get(PINS) === pinsBlob && t.get(p) === oid && parentsOf(c).every((q) => treeBlobs(q, [PINS]).get(PINS) !== pinsBlob);
    });
}

const fromTexts = (method, t) => ({ method, previous: JSON.parse(t.previousLedger), menh: JSON.parse(t.menhCoverageObservation),
    v3: JSON.parse(t.v3Release), ctx: JSON.parse(t.contextualRelease), w2f: JSON.parse(t.wave2fUnits), tb: JSON.parse(t.taiBachUnits), taiBachUnits2: JSON.parse(t.taiBachUnits2), taiBachUnits4: JSON.parse(t.taiBachUnits4) });
// Working-tree inputs: used only to build (regenerate) the packet.
export function loadInputs(read = readJson, text = lfText) {
    const method = read(METHOD);
    return fromTexts(method, Object.fromEntries(INPUT_KEYS.map((k) => [k, text(method.inputs[k])])));
}
export function inputPins(method, text = lfText, blobOf = gitBlobOf) {
    return Object.fromEntries(Object.entries(method.inputs).map(([k, p]) => [k, { path: p, gitBlob: blobOf(p), lfSha256: sha256(text(p)) }]));
}
// The pinned snapshot: each input read from the Git object named by its pin, checked against the pin and its commit history.
export function pinnedInputs({ read = readJson, blobText = gitBlobText, committed = committedWithPins } = {}) {
    const problems = [], method = read(METHOD), texts = {};
    let pins; try { pins = read(PINS); } catch { pins = null; }
    if (!pins || typeof pins !== 'object' || Array.isArray(pins)) return { problems: [`missing input pins: ${PINS}`] };
    if (JSON.stringify(Object.keys(method.inputs).sort()) !== JSON.stringify([...INPUT_KEYS].sort())) problems.push('method inputs are not the ledger input keys');
    if (JSON.stringify(Object.keys(pins).sort()) !== JSON.stringify(Object.keys(method.inputs).sort())) problems.push('input pins do not name exactly the method inputs');
    for (const [k, p] of Object.entries(method.inputs)) {
        const pin = pins[k];
        if (pin?.path !== p || !OID.test(pin?.gitBlob ?? '') || !/^[0-9a-f]{64}$/.test(pin?.lfSha256 ?? '')) { problems.push(`input pin malformed: ${k}`); continue; }
        let t; try { t = blobText(pin.gitBlob); } catch { problems.push(`pinned input blob is not in the repository: ${k} ${pin.gitBlob}`); continue; }
        if (sha256(t) !== pin.lfSha256) { problems.push(`input pin changed: ${k} ${p}`); continue; }
        let ok; try { ok = committed(pin.gitBlob, p); } catch { ok = false; }
        if (!ok) { problems.push(`pinned input blob is not stored with these pins in any commit reachable from HEAD: ${k} ${p}`); continue; }
        texts[k] = t;
    }
    return problems.length ? { problems } : { problems, inputs: fromTexts(method, texts) };
}

export function build({ method, previous, menh, v3, ctx, w2f, tb , taiBachUnits2, taiBachUnits4 }) {
    const decode = (id) => Buffer.from(id.replace(/^v3u-/, ''), 'base64url').toString('utf8');
    const released = new Set([...v3.candidates.filter((c) => c.publication === 'released').map((c) => decode(c.candidateId)),
        ...ctx.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId)]);
    const prev = new Map(previous.cells.map((c) => [c.cellId, c]));
    const units = [
        ...menh.ref001PacketAllPalaces.filter((u) => MAJOR_STARS.includes(u.starId)).map((u) => ({ unitId: u.unitId, layer: 'REF001_PACKET', starId: u.starId, palaceId: u.palaceId,
            compiled: u.compiled && u.disposition.startsWith('EXECUTABLE'), verified: false, disposition: u.disposition })),
        ...menh.units.map((u) => ({ unitId: u.unitId, layer: `M3_${u.layer}`, starId: u.starId, palaceId: u.palaceId, compiled: u.compiled,
            verified: u.closed.verified === true, disposition: u.encodeStatus })),
        // Wave 2f successor units (Tu Vi / Thien Phu x Menh) are not in the Menh runtime observation: counted from their own pinned packet.
        // compiled = READY (private-runtime handle); verified = READY with an ENGINE_CAST POSITIVE and an ENGINE_CAST NEGATIVE witness.
        ...w2f.units.filter((u) => MAJOR_STARS.includes(u.starId)).map((u) => ({ unitId: u.unitId, layer: 'M3_W2F', starId: u.starId, palaceId: u.palace,
            compiled: u.encodeStatus === 'READY',
            verified: u.encodeStatus === 'READY' && ['POSITIVE', 'NEGATIVE'].every((r) => u.witnesses.some((w) => w.kind === 'ENGINE_CAST' && w.role === r)),
            disposition: u.encodeStatus })),
        // Tài Bạch batch-1 P2 units (own pinned packet): compiled = READY; verified = READY with an ENGINE_CAST positive and negative witness.
        ...[tb, taiBachUnits2, taiBachUnits4].flatMap((p) => p.units).filter((u) => MAJOR_STARS.includes(u.starId)).map((u) => ({ unitId: u.unitId, layer: 'P2_TAI_BACH', starId: u.starId, palaceId: u.palace,
            compiled: u.encodeStatus === 'READY',
            verified: u.encodeStatus === 'READY' && ['positive', 'negative'].every((r) => u.witnesses.some((w) => w.kind === 'ENGINE_CAST' && w.role.startsWith(r))),
            disposition: u.encodeStatus })),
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

export function check({ read = readJson, text = lfText, blobText = gitBlobText, committed = committedWithPins } = {}) {
    const { problems, inputs } = pinnedInputs({ read, blobText, committed });
    if (!inputs) return problems;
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

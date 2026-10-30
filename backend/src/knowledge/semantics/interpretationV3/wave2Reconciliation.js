// Offline, read-only Wave 2 existing-content reconciliation (ENGINEERING_HANDOFF of
// v3-m3-menh-wave2-existing-reconciliation). Nothing here is imported by a runtime resolver or public route and nothing is written.
// Owner decisions D-8/D-8a, D-1, D-3 are not adopted: F1 and F4 stay PENDING overlays, F2/F3/F5 are verified inert overlays on
// BLOCKED candidates. The committed SPECS, node-origins and migration register are never modified: every patch is applied to a
// structuredClone, and every result is an in-memory overlay.
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { loadMigrationInputs } from './migration.js';
import { compileMigrationUnit } from './contextualMigration.js';
import { loadApplicabilityCorpus } from './applicabilityReport.js';
import { loadP2Wave2 } from './p2Wave2.js';
import { wave1Blocked } from './p2Encoding.js';
import { prepareV3Chart, evaluateV3Condition, classifyApplicability } from './applicability.js';
import { castLocalChart, LOCAL_PROFILE } from './natalCast.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';

export const RECONCILIATION_SCHEMA = 'b3.v3-m3-wave2-reconciliation-report/1';
const PACKET = 'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/';
export const INVENTORY_PATH = `${PACKET}migration-inventory.json`;
const LOCAL_CONVENTIONS_PATH = `${PACKET}conventions.local.json`;
const EXPECTED_CELLS = Object.freeze({ 'menh:tu_vi': { starId: 'tu_vi', count: 27 }, 'menh:thien_dong': { starId: 'thien_dong', count: 33 }, 'menh:thien_phu': { starId: 'thien_phu', count: 20 } });
const EXPECTED_BY_DISPOSITION = Object.freeze({ MIGRATE_AS_IS: 54, MIGRATE_WITH_CONDITION_FIX: 1, BLOCKED: 25 });
const GATES = Object.freeze({ F1: 'PENDING_D8', F4: 'PENDING_D8', F2: 'DECISION_FREE_INERT_BLOCKED', F3: 'DECISION_FREE_INERT_BLOCKED', F5: 'DECISION_FREE_INERT_BLOCKED' });
const EXPECTED_RESERVED = Object.freeze({
    'CSI-v1-tu_vi-menh-21': 'M3:menh:tham_lang:08b', 'CSI-v1-tu_vi-menh-22': 'M3:menh:tham_lang:08a', 'CSI-v1-tu_vi-menh-24': 'M3:menh:that_sat:15',
    'CSI-v1-thien_phu-menh-11': 'M3:menh:liem_trinh:22', 'CSI-v2-thien_dong-menh-24': 'M3:menh:thien_luong:13' });

const sha = text => createHash('sha256').update(text, 'utf8').digest('hex');
const lf = text => text.replace(/\r\n/g, '\n');
const same = isDeepStrictEqual;
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const canonical = v => Array.isArray(v) ? `[${v.map(canonical).join(',')}]`
    : v && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}` : JSON.stringify(v);
export const canonicalDigest = value => sha(canonical(value));

// ---- strict RFC 6902 / RFC 6901 ------------------------------------------------------------------------------------------------
const patchError = (code, detail = '') => Error(`${code}${detail ? `: ${detail}` : ''}`);
function tokens(pointer) {
    if (typeof pointer !== 'string' || (pointer !== '' && !pointer.startsWith('/'))) throw patchError('PATCH_BAD_POINTER', String(pointer));
    return pointer === '' ? [] : pointer.split('/').slice(1).map(t => {
        if (/~(?![01])/.test(t)) throw patchError('PATCH_BAD_POINTER', pointer);
        return t.replace(/~1/g, '/').replace(/~0/g, '~');
    });
}
function step(container, token, { forAdd = false } = {}) {
    if (Array.isArray(container)) {
        if (forAdd && token === '-') return container.length;
        if (!/^(0|[1-9]\d*)$/.test(token)) throw patchError('PATCH_BAD_INDEX', token);
        const index = Number(token);
        if (index > container.length || (!forAdd && index === container.length)) throw patchError('PATCH_PATH_MISSING', token);
        return index;
    }
    if (container && typeof container === 'object') return token;
    throw patchError('PATCH_PATH_MISSING', token);
}
function locate(doc, pointer) {
    const parts = tokens(pointer);
    let node = doc;
    for (const token of parts.slice(0, -1)) {
        const key = step(node, token);
        if (!Object.hasOwn(node, key)) throw patchError('PATCH_PATH_MISSING', pointer);
        node = node[key];
    }
    return { parent: node, last: parts.at(-1), parts };
}
export function getAtPointer(doc, pointer) {
    try {
        let node = doc;
        for (const token of tokens(pointer)) {
            if (node === null || typeof node !== 'object' || !Object.hasOwn(node, Array.isArray(node) ? token : token)) return { ok: false };
            node = node[token];
        }
        return { ok: true, value: node };
    } catch { return { ok: false }; }
}
const read = (doc, pointer) => {
    const r = getAtPointer(doc, pointer);
    if (!r.ok) throw patchError('PATCH_PATH_MISSING', pointer);
    return r.value;
};
function insert(doc, pointer, value) {
    const { parent, last, parts } = locate(doc, pointer);
    if (!parts.length) return structuredClone(value);
    const key = step(parent, last, { forAdd: true });
    if (Array.isArray(parent)) parent.splice(key, 0, value); else parent[key] = value;
    return doc;
}
function remove(doc, pointer) {
    const { parent, last, parts } = locate(doc, pointer);
    if (!parts.length) throw patchError('PATCH_REMOVE_ROOT');
    const key = step(parent, last);
    if (!Object.hasOwn(parent, key)) throw patchError('PATCH_PATH_MISSING', pointer);
    if (Array.isArray(parent)) parent.splice(key, 1); else delete parent[key];
    return doc;
}
/** Strict RFC 6902 on a structuredClone. Every `test` must pass; an unknown op or a missing target throws. Never mutates its input. */
export function applyJsonPatch(document, operations) {
    if (!Array.isArray(operations)) throw patchError('PATCH_NOT_AN_ARRAY');
    let doc = structuredClone(document);
    operations.forEach((operation, index) => {
        const at = `op ${index}`;
        if (!operation || typeof operation !== 'object' || typeof operation.path !== 'string') throw patchError('PATCH_MALFORMED_OP', at);
        const { op, path } = operation;
        switch (op) {
            case 'test':
                if (!Object.hasOwn(operation, 'value')) throw patchError('PATCH_MALFORMED_OP', at);
                if (!same(read(doc, path), operation.value)) throw patchError('PATCH_TEST_FAILED', `${at} ${path}`);
                break;
            case 'add':
                if (!Object.hasOwn(operation, 'value')) throw patchError('PATCH_MALFORMED_OP', at);
                doc = insert(doc, path, structuredClone(operation.value)); break;
            case 'replace': {
                if (!Object.hasOwn(operation, 'value')) throw patchError('PATCH_MALFORMED_OP', at);
                read(doc, path); // must exist
                if (path === '') { doc = structuredClone(operation.value); break; }
                const { parent, last } = locate(doc, path);
                parent[step(parent, last)] = structuredClone(operation.value); break;
            }
            case 'remove': read(doc, path); doc = remove(doc, path); break;
            case 'move': case 'copy': {
                if (typeof operation.from !== 'string') throw patchError('PATCH_MALFORMED_OP', at);
                const value = structuredClone(read(doc, operation.from));
                if (op === 'move') {
                    if (path === operation.from) break;
                    if (path.startsWith(`${operation.from}/`)) throw patchError('PATCH_MOVE_INTO_SELF', at);
                    doc = remove(doc, operation.from);
                }
                doc = insert(doc, path, value); break;
            }
            default: throw patchError('PATCH_UNKNOWN_OP', `${at} ${String(op)}`);
        }
    });
    return doc;
}

// ---- evidence helpers ----------------------------------------------------------------------------------------------------------
const STRUCTURAL = ['op', 'target', 'starId', 'starIds', 'branchIds', 'sex', 'operand', 'items', 'item'];
/** The condition shape without reviewed-origin annotations, for literal comparison. */
export function structuralShape(node) {
    if (!node || typeof node !== 'object') return node;
    const out = {};
    for (const key of STRUCTURAL) if (Object.hasOwn(node, key)) out[key] = key === 'items' ? node.items.map(structuralShape) : key === 'item' ? structuralShape(node.item) : node[key];
    return out;
}
function pointerObjects(value, out = []) {
    if (Array.isArray(value)) value.forEach(v => pointerObjects(v, out));
    else if (value && typeof value === 'object') {
        if (typeof value.path === 'string' && typeof value.pointer === 'string' && value.assert && typeof value.assert === 'object') out.push(value);
        Object.values(value).forEach(v => pointerObjects(v, out));
    }
    return out;
}
const safeRepoPath = path => typeof path === 'string' && path.startsWith('docs/') && !path.split('/').some(p => !p || p === '.' || p === '..');
const fileHashes = (root, path) => {
    const file = resolve(root, path);
    if (!safeRepoPath(path) || !existsSync(file)) return null;
    return lf(readFileSync(file, 'utf8'));
};

function coreOf(trees, chartHandle) {
    const condition = evaluateV3Condition(trees.condition, chartHandle), exclusion = trees.exclusion ? evaluateV3Condition(trees.exclusion, chartHandle) : null;
    const host = evaluateV3Condition({ op: 'star_present', target: trees.palace, starId: trees.host }, chartHandle);
    if (condition.invalid || exclusion?.invalid || host.invalid) return 'NOT_EVALUABLE';
    const c = host.status === 'NO_MATCH' || condition.status === 'NO_MATCH' ? 'NO_MATCH' : host.status === 'UNRESOLVED' || condition.status === 'UNRESOLVED' ? 'UNRESOLVED' : 'MATCH';
    const result = classifyApplicability(c, exclusion ? exclusion.status : null, false);
    return result === 'APPLIES' ? 'MATCH' : result;
}
function castWitness(cast) {
    const cast_ = castLocalChart({ name: '', day: cast.day, month: cast.month, year: cast.year, hour: cast.hour, gender: cast.gender });
    const prepared = prepareV3Chart(cast_.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) });
    if (!prepared.valid) throw Error(`WITNESS_CHART_PREPARE_FAILED:${JSON.stringify(prepared.errors)}`);
    const chart = cast_.normalizedChart, menh = chart.palaces.find(p => p.functionId === 'menh');
    const facts = { certainty: cast_.calendar.certainty, sex: chart.input.gender === 1 ? 'male' : chart.input.gender === -1 ? 'female' : null, birthStem: chart.lunar.canName,
        menh: `${menh.branchName}:${menh.stars.filter(s => s.category === 'chinh_tinh').map(s => s.starId).sort().join('+')} / ${menh.stars.filter(s => s.category !== 'chinh_tinh').map(s => s.starId).sort().join(',')}` };
    return { handle: prepared.handle, facts };
}

export function buildWave2Reconciliation(root, options = {}) {
    const failures = [], fail = (code, detail = null) => failures.push(detail === null ? { code } : { code, detail });
    const inventoryText = lf(readFileSync(resolve(root, INVENTORY_PATH), 'utf8')), inventory = JSON.parse(inventoryText);
    const corpus = options.corpus ?? loadApplicabilityCorpus(root);
    const wave2 = options.wave2 ?? loadP2Wave2(root);
    const documents = corpus.inputs.documents, specs = documents.specs;
    const byId = new Map(corpus.entries.map(e => [e.id, e]));

    // ---- 1. preconditions -------------------------------------------------------------------------------------------------------
    const inputChecks = Object.entries(inventory.inputs).map(([name, input]) => {
        const text = fileHashes(root, input.path), actual = text === null ? null : sha(text);
        const ok = actual === input.fileLfSha256;
        if (!ok) fail('INPUT_HASH_MISMATCH', { input: name, path: input.path, expected: input.fileLfSha256, actual });
        return { input: name, path: input.path, expected: input.fileLfSha256, actual, ok };
    });
    const docCache = new Map();
    const docAt = path => {
        if (!docCache.has(path)) {
            const text = path.endsWith('.json') ? fileHashes(root, path) : null;
            docCache.set(path, text === null ? null : JSON.parse(text));
        }
        return docCache.get(path);
    };
    const pointers = pointerObjects(inventory);
    let pointerFailures = 0;
    for (const p of pointers) {
        const doc = docAt(p.path);
        if (!doc) { pointerFailures++; fail('POINTER_DOCUMENT_UNAVAILABLE', { path: p.path, pointer: p.pointer }); continue; }
        const resolved = getAtPointer(doc, p.pointer);
        if (!resolved.ok) { pointerFailures++; fail('POINTER_UNRESOLVED', { path: p.path, pointer: p.pointer }); continue; }
        for (const [key, value] of Object.entries(p.assert)) {
            if (!same(resolved.value?.[key], value)) { pointerFailures++; fail('POINTER_ASSERT_FAILED', { path: p.path, pointer: p.pointer, field: key }); }
        }
    }
    const cellSets = inventory.cells.map(cell => {
        const expected = EXPECTED_CELLS[cell.cellId];
        const fromSpecs = specs.candidates.filter(c => c.palaceRole === 'menh' && c.starId === expected?.starId).map(c => c.id);
        const listed = cell.candidates.map(c => c.id);
        const ok = !!expected && fromSpecs.length === expected.count && listed.length === expected.count && same([...fromSpecs].sort(), [...listed].sort());
        if (!ok) fail('CANDIDATE_SET_MISMATCH', { cellId: cell.cellId, specs: fromSpecs.length, inventory: listed.length });
        return { cellId: cell.cellId, specsCandidates: fromSpecs.length, inventoryCandidates: listed.length, equal: ok };
    });
    if (inventory.cells.length !== 3 || !same(inventory.cells.map(c => c.cellId).sort(), Object.keys(EXPECTED_CELLS).sort())) fail('CELL_LIST_MISMATCH');
    const preconditions = { baselineCommit: inventory.baselineCommit, inputsChecked: inputChecks.length, inputs: inputChecks, drift: inputChecks.filter(i => !i.ok).map(({ input, path, expected, actual }) => ({ input, path, expected, actual })),
        pointersChecked: pointers.length, pointerFailures, cellSets };

    // ---- 2./3. per-candidate verification -------------------------------------------------------------------------------------
    const candidates = [], allCandidates = inventory.cells.flatMap(c => c.candidates);
    const dispositionCount = {};
    for (const rec of allCandidates) {
        const entry = byId.get(rec.id), migration = entry?.unit.provenance.migration;
        const row = documents.register.rows.find(r => r.unit === rec.id), source = specs.candidates.find(c => c.id === rec.id);
        const fresh = row && source ? compileMigrationUnit(structuredClone(row), structuredClone(source), corpus.inputs) : null;
        let verified, ok;
        if (rec.disposition === 'BLOCKED') {
            ok = !!migration && migration.disposition === 'BLOCKED_SOURCE_OR_DOMAIN' && migration.blockers.includes('SPEC_ONLY_NOT_EVALUABLE')
                && same(migration.blockers, rec.currentMigration.blockers) && same(migration.unresolvedFields, rec.currentMigration.unresolvedFields)
                && !!fresh && same(fresh.blockers, rec.currentMigration.blockers);
            verified = 'BLOCKED_CONFIRMED';
        } else {
            ok = !!migration && migration.disposition === 'MIGRATED_UNRESOLVED' && migration.blockers.length === 0
                && same(migration.unresolvedFields, rec.currentMigration.unresolvedFields)
                && rec.currentMigration.disposition === 'MIGRATED_UNRESOLVED' && !!fresh && fresh.blockers.length === 0 && fresh.validation?.valid === true
                && same(fresh.unresolvedFields, rec.currentMigration.unresolvedFields);
            verified = rec.disposition === 'MIGRATE_AS_IS' ? 'MIGRATED_UNRESOLVED_CONFIRMED' : 'MIGRATE_WITH_CONDITION_FIX_PENDING_D8';
        }
        if (!ok) fail('CANDIDATE_DISPOSITION_MISMATCH', { id: rec.id, inventory: rec.disposition, legacy: migration ? { disposition: migration.disposition, blockers: migration.blockers, unresolvedFields: migration.unresolvedFields } : null });
        const cell = rec.cellId;
        dispositionCount[verified] = (dispositionCount[verified] ?? 0) + (ok ? 1 : 0);
        candidates.push({ id: rec.id, cellId: cell, inventoryDisposition: rec.disposition, disposition: ok ? verified : 'MISMATCH',
            legacy: migration ? { disposition: migration.disposition, blockers: [...migration.blockers], unresolvedFields: [...migration.unresolvedFields] } : null,
            ...(rec.disposition === 'BLOCKED' ? { blockerCodes: [...(migration?.blockers ?? [])] } : {}) });
    }
    const inventoryCounts = {};
    for (const rec of allCandidates) inventoryCounts[rec.disposition] = (inventoryCounts[rec.disposition] ?? 0) + 1;
    if (!same(inventoryCounts, EXPECTED_BY_DISPOSITION)) fail('INVENTORY_DISPOSITION_COUNTS', inventoryCounts);
    if (new Set(allCandidates.map(c => c.id)).size !== allCandidates.length || allCandidates.length !== 80) fail('INVENTORY_CANDIDATE_COUNT', allCandidates.length);

    // ---- 4. fixes -------------------------------------------------------------------------------------------------------------
    // The reviewed-packet validator pins the digest of every committed node-origins unit and register row. A patched overlay can
    // therefore never validate through the existing adapter until a new, reviewed pin version exists (a runtime change this module
    // must not make). The check below accepts exactly that pin mismatch and nothing else.
    const PIN_CODES = new Set(['INVALID_REGISTRY', 'INVALID_NODE_MAPPING']);
    const localConventions = JSON.parse(lf(readFileSync(resolve(root, LOCAL_CONVENTIONS_PATH), 'utf8')));
    const attemptCompile = (docs, id) => {
        const row = docs.documents.register.rows.find(r => r.unit === id), source = docs.documents.specs.candidates.find(c => c.id === id);
        try {
            const result = compileMigrationUnit(structuredClone(row), structuredClone(source), docs), errors = result.validation?.errors ?? [];
            const validation = result.validation?.valid === true ? 'VALID'
                : errors.length && errors.every(e => e.path === '/reviewedPacket' && PIN_CODES.has(e.code)) ? 'PIN_MISMATCH_ONLY_STRUCTURAL_CHECKS_NOT_RUN' : 'INVALID';
            return { ok: true, result, validation, errorCodes: errors.map(e => e.code), blockers: [...result.blockers], row, source };
        } catch (e) { return { ok: false, error: e.code ?? e.message, row, source }; }
    };
    const treesOf = attempt => attempt.ok && attempt.result.unit
        ? { basis: 'COMPILED_UNIT', condition: attempt.result.unit.condition, exclusion: attempt.result.unit.exclusion,
            host: attempt.result.unit.anchors.stars.find(s => s.role === 'host').starId, palace: attempt.result.unit.anchors.palace.functionPalaceId }
        : { basis: 'SPECS_CANDIDATE_TREE', condition: attempt.source.condition, exclusion: attempt.source.exclusion ?? null, host: attempt.row.anchors.host, palace: attempt.row.anchors.functionPalaceId };
    const blockedItems = [];
    const fixes = inventory.fixes.map(fix => {
        const record = { fixId: fix.id, candidateId: fix.candidate, gate: GATES[fix.id] ?? 'UNKNOWN_GATE', patchesApply: false, testsPassed: 0 };
        const problems = [];
        try {
            const testsIn = ops => ops.filter(o => o.op === 'test').length;
            const patched = {
                specs: applyJsonPatch(documents.specs, fix.specsPatch), nodeOrigins: applyJsonPatch(documents.nodeOrigins, fix.nodeOriginsPatch),
                register: applyJsonPatch(documents.register, fix.registerPatch) };
            record.patchesApply = true;
            record.testsPassed = testsIn(fix.specsPatch) + testsIn(fix.nodeOriginsPatch) + testsIn(fix.registerPatch);
            // In-memory only: the packet-local convention registry (same format as P1/P2) is merged for the patched compile.
            const conventions = { ...documents.conventions, conventions: [...documents.conventions.conventions, ...localConventions.conventions.filter(c => !documents.conventions.conventions.some(b => b.id === c.id))] };
            const patchedInputs = { ...corpus.inputs, documents: { ...documents, specs: patched.specs, nodeOrigins: patched.nodeOrigins, register: patched.register, conventions } };
            const current = attemptCompile(corpus.inputs, fix.candidate), fixed = attemptCompile(patchedInputs, fix.candidate);
            record.compile = { current: current.ok ? current.validation : `THROWS:${current.error}`, patched: fixed.ok ? fixed.validation : `THROWS:${fixed.error}`,
                patchedErrorCodes: fixed.ok ? fixed.errorCodes : [] };
            record.pinnedOverlayRequired = fixed.ok && fixed.validation === 'PIN_MISMATCH_ONLY_STRUCTURAL_CHECKS_NOT_RUN';
            // validateReviewedPacket stops at the first pin mismatch, so packet-level structural checks of the
            // patched overlay were not executed. This is not a validation of the overlay.
            record.patchedPacketValidation = fixed.ok ? 'UNKNOWN_INCOMPLETE' : 'NOT_COMPILED';
            if (!current.ok || current.validation !== 'VALID') problems.push('CURRENT_COMPILE_NOT_VALID');
            if (!fixed.ok) problems.push(`PATCHED_COMPILE_FAILED:${fixed.error}`);
            else if (fixed.validation === 'INVALID') problems.push(`PATCHED_UNIT_INVALID:${fixed.errorCodes.join(',')}`);
            const blockedBefore = current.ok ? current.blockers.includes('SPEC_ONLY_NOT_EVALUABLE') : !current.row.inProfile;
            const blockedAfter = fixed.ok ? fixed.blockers.includes('SPEC_ONLY_NOT_EVALUABLE') : !fixed.row.inProfile;
            record.blockersCurrent = current.ok ? current.blockers : null; record.blockersPatched = fixed.ok ? fixed.blockers : null;
            if (fix.id === 'F4') {
                if (blockedBefore || blockedAfter || (fixed.ok && fixed.blockers.length)) problems.push('F4_UNEXPECTEDLY_BLOCKED');
                const u = fixed.ok ? fixed.result.unit : null;
                record.patchedAnchors = { host: u?.anchors.stars.find(s => s.role === 'host')?.starId ?? null, coHosts: (u?.anchors.stars ?? []).filter(s => s.role !== 'host').map(s => s.starId) };
                record.patchedCondition = structuralShape(u?.condition);
                if (record.patchedAnchors.host !== 'pha_quan' || record.patchedAnchors.coHosts.length) problems.push('F4_ANCHOR');
                const want = { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: 'pha_quan' }, { op: 'same_palace', target: 'menh', starIds: ['pha_quan', 'van_khuc'] }] };
                if (!same(record.patchedCondition, want)) problems.push('F4_CONDITION');
                record.satisfiesWave1 = 'P2M3:pha_quan:menh:04c';
            } else if (!blockedBefore || !blockedAfter) problems.push('INERT_OVERLAY_UNBLOCKS_CANDIDATE');
            record.stillBlocked = blockedAfter;
            if (fix.evidence?.witness) {
                const w = fix.evidence.witness, cast = castWitness(w.cast), before = treesOf(current), after = treesOf(fixed);
                if (cast.facts.certainty !== w.calendarCertainty) problems.push(`WITNESS_CALENDAR:${cast.facts.certainty}`);
                for (const key of ['sex', 'birthStem', 'menh']) if (cast.facts[key] !== w[key]) problems.push(`WITNESS_FACT_${key}:${cast.facts[key]}`);
                const cur = coreOf(before, cast.handle), fin = coreOf(after, cast.handle);
                record.parity = { current: cur, patched: fin, expectedCurrent: w.currentCore, expectedPatched: w.fixedCore, basis: after.basis, ok: cur === w.currentCore && fin === w.fixedCore };
                if (!record.parity.ok) problems.push(`PARITY:${cur}->${fin}`);
            } else record.parity = null;
            if (fix.id === 'F3') {
                const patchedCand = patched.specs.candidates.find(c => c.id === fix.candidate), patchedOrigin = patched.nodeOrigins.units.find(u => u.unit === fix.candidate);
                const heldBefore = id => specs.candidates.find(c => c.id === fix.candidate).evidence.some(e => `J2:${e.startLine}` === id);
                record.retiredLocators = fix.retiredLocators.map(r => {
                    const id = r.locator;
                    const ownedBy = r.ownedBy.map(candidateId => ({ candidateId, owns: !!specs.candidates.find(c => c.id === candidateId)?.evidence.some(e => `J2:${e.startLine}` === id && e.role === 'primary') }));
                    const retired = !patchedCand.evidence.some(e => `J2:${e.startLine}` === id) && !Object.hasOwn(patchedOrigin.evidence, id);
                    if (!ownedBy.every(o => o.owns) || !retired || !heldBefore(id)) problems.push(`F3_RETIRED_LOCATOR:${id}`);
                    return { locator: id, ownedBy, heldBeforeFix: heldBefore(id), retiredAfterFix: retired };
                });
                const original = specs.candidates.find(c => c.id === fix.candidate);
                record.conditionUnchanged = same(original.condition, patchedCand.condition) && same(original.exclusion ?? null, patchedCand.exclusion ?? null);
                if (!record.conditionUnchanged) problems.push('F3_CONDITION_CHANGED');
            }
        } catch (e) { problems.push(e.message); }
        record.problems = problems; record.ok = problems.length === 0 && record.patchesApply;
        record.overlayDigest = canonicalDigest({ fixId: fix.id, candidate: fix.candidate, specsPatch: fix.specsPatch, nodeOriginsPatch: fix.nodeOriginsPatch, registerPatch: fix.registerPatch });
        record.requiresDecision = fix.requiresDecision ?? [];
        // A decision-free overlay whose patched tree cites evidence the frozen packet never adds cannot be
        // stored as a verified fix. The candidate stays blocked (no runtime change); the defect is a research blocker.
        if (!record.ok && record.patchesApply && record.parity?.ok && problems.length === 1 && problems[0] === 'PATCHED_COMPILE_FAILED:MISSING_NODE_EVIDENCE' && record.stillBlocked === true) {
            record.gate = 'BLOCKED_RESEARCH_OVERLAY_EVIDENCE_GAP'; blockedItems.push({ code: 'FIX_OVERLAY_EVIDENCE_GAP', detail: { fixId: fix.id, candidateId: fix.candidate, problems } });
        } else if (!record.ok) fail('FIX_VERIFICATION_FAILED', { fixId: fix.id, problems });
        return record;
    });
    if (!same(fixes.map(f => f.fixId), ['F1', 'F2', 'F3', 'F4', 'F5'])) fail('FIX_SET_MISMATCH', fixes.map(f => f.fixId));

    // ---- 5. cross-cell guards -------------------------------------------------------------------------------------------------
    const anchors = inventory.crossCellAnchors, w1Units = new Map(wave2.sources.wave1Packets.flatMap(p => p.units).map(u => [u.unitId, u]));
    const w2Units = new Map(wave2.sources.contexts.flatMap(c => c.packet.units).map(u => [u.unitId, u]));
    const reserved = anchors.filter(a => a.state === 'RESERVE_FOR_WAVE2');
    const reservedRows = reserved.map(a => {
        const guard = wave2.guards.reserved.find(g => g.candidateId === a.candidateId), unit = guard ? w2Units.get(guard.unitId) : null;
        const ok = !!guard && guard.cell === a.otherCell && guard.line === a.line && unit?.encodeStatus === 'MIGRATION_PENDING' && unit.existingEncoding?.candidateId === a.candidateId
            && guard.unitId === EXPECTED_RESERVED[a.candidateId] && !wave2.inventory.find(r => r.unitId === guard.unitId)?.compiled;
        if (!ok) fail('RESERVED_ROW_VIOLATION', { candidateId: a.candidateId });
        return { candidateId: a.candidateId, cell: a.otherCell, line: a.line, unitId: guard?.unitId ?? null, encodeStatus: unit?.encodeStatus ?? null, ok };
    });
    if (reserved.length !== 5 || wave2.guards.reserved.length !== 5 || !same(reserved.map(a => a.candidateId).sort(), Object.keys(EXPECTED_RESERVED).sort())) fail('RESERVED_ROW_COUNT', { inventory: reserved.length, guards: wave2.guards.reserved.length });
    const wave1Rows = anchors.filter(a => a.state === 'WAVE1_MIGRATION_PENDING').map(a => {
        const unit = w1Units.get(a.wave1Unit);
        const ok = !!unit && unit.encodeStatus === 'MIGRATION_PENDING' && unit.existingEncoding?.candidateId === a.candidateId && wave1Blocked(unit) && byId.has(a.candidateId)
            && Number(String(a.line).replace(/^J2:/, '')) === unit.locator.line;
        if (!ok) fail('WAVE1_MIGRATION_PENDING_MISMATCH', { candidateId: a.candidateId, wave1Unit: a.wave1Unit });
        return { candidateId: a.candidateId, wave1Unit: a.wave1Unit, line: a.line, archived: !!unit && wave1Blocked(unit), encodeStatus: unit?.encodeStatus ?? null, ok };
    });
    if (wave1Rows.length !== 4) fail('WAVE1_PENDING_COUNT', wave1Rows.length);
    const hostOf = new Map(allCandidates.map(c => [c.id, c.cellId]));
    const pairIds = ['CSI-v1-tu_vi-menh-06', 'CSI-v1-thien_phu-menh-06', 'CSI-v2-thien_phu-menh-03'];
    const inScopePairs = pairIds.map(id => {
        const a = anchors.find(x => x.candidateId === id && x.state === 'IN_SCOPE_PAIR');
        const ok = !!a && hostOf.get(id) === a.hostCell && !!EXPECTED_CELLS[a.otherCell] && a.hostCell !== a.otherCell;
        if (!ok) fail('IN_SCOPE_PAIR_MISMATCH', { id });
        return { candidateId: id, cells: a ? [a.hostCell, a.otherCell].sort() : [], ok };
    });
    const inbound = inventory.inboundWave1Anchors.map(a => {
        const unit = w1Units.get(a.wave1Unit.unitId), line = Number(String(a.line).replace(/^J2:/, ''));
        const ok = !!unit && unit.encodeStatus === a.wave1Unit.assert.encodeStatus && unit.locator.line === line && !!EXPECTED_CELLS[a.cell];
        if (!ok) fail('INBOUND_WAVE1_ANCHOR_MISMATCH', { unitId: a.wave1Unit.unitId });
        return { unitId: a.wave1Unit.unitId, cell: a.cell, line: a.line, encodeStatus: unit?.encodeStatus ?? null, listedAsAnchor: a.wave1Unit.unitId !== 'P2M3:pha_quan:menh:04a', ok };
    });
    for (const id of ['P2M3:vu_khuc:menh:16a', 'P2M3:pha_quan:menh:07']) if (!inbound.some(i => i.unitId === id && i.listedAsAnchor)) fail('INBOUND_ANCHOR_MISSING', id);
    // Shared locator J2:367: declared AGREEMENT, report-only; a restating role is never corroboration.
    const dup4 = inventory.duplicates.find(d => d.id === 'DUP-4'), c25 = allCandidates.find(c => c.id === 'CSI-v1-tu_vi-menh-25'), p07 = w1Units.get('P2M3:pha_quan:menh:07');
    const restating = c25?.evidence.some(e => e.id === 'J2:367' && e.role === 'restating');
    const sharedOk = !!dup4 && /AGREEMENT/.test(dup4.resolution) && !!restating && p07?.locator.line === 367 && p07.encodeStatus === 'READY';
    if (!sharedOk) fail('SHARED_LOCATOR_J2_367');
    const sharedLocator = { locator: 'J2:367', relation: 'AGREEMENT', status: 'DECLARED_REPORT_ONLY', members: ['CSI-v1-tu_vi-menh-25', 'P2M3:pha_quan:menh:07'], restatingRoleCountedAsCorroboration: false, ok: sharedOk };

    // Cell anchors: a listing per cell, each identity once; an anchor is never a second unit.
    const cellAnchors = {}, listing = (cell, identity, kind, via = null) => {
        const list = (cellAnchors[cell] ??= []);
        if (list.some(x => x.identity === identity)) { if (list.find(x => x.identity === identity).kind !== kind) fail('CELL_ANCHOR_DUPLICATE_IDENTITY', { cell, identity }); return; }
        list.push({ identity, kind, ...(via ? { via } : {}) });
    };
    for (const rec of allCandidates) listing(rec.cellId, rec.id, 'HOSTED');
    for (const a of anchors) listing(a.otherCell, a.candidateId, a.state === 'IN_SCOPE_PAIR' ? 'ANCHOR_IN_SCOPE_PAIR' : a.state === 'RESERVE_FOR_WAVE2' ? 'ANCHOR_RESERVED_FOR_WAVE2' : 'ANCHOR_WAVE1_MIGRATION_PENDING', a.wave1Unit ?? null);
    for (const i of inbound.filter(x => x.listedAsAnchor)) listing(i.cell, i.unitId, 'INBOUND_WAVE1_ANCHOR');
    for (const cell of Object.keys(cellAnchors)) cellAnchors[cell].sort((a, b) => a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0);
    for (const cell of Object.keys(EXPECTED_CELLS)) {
        const hosted = cellAnchors[cell].filter(x => x.kind === 'HOSTED').length;
        if (hosted !== EXPECTED_CELLS[cell].count) fail('CELL_HOSTED_COUNT', { cell, hosted });
    }
    for (const a of anchors.filter(x => x.state === 'IN_SCOPE_PAIR')) for (const cell of [a.hostCell, a.otherCell]) if (!cellAnchors[cell]?.some(x => x.identity === a.candidateId)) fail('IN_SCOPE_PAIR_NOT_LISTED', { id: a.candidateId, cell });

    // No candidate id may be two active units: legacy units, Wave 1 and Wave 2 handles/units.
    const activeIds = [...corpus.entries.map(e => e.id), ...[...w1Units.values()].filter(u => !wave1Blocked(u)).map(u => u.unitId), ...wave2.inventory.filter(r => r.compiled).map(r => r.unitId)];
    const duplicateActive = activeIds.filter((id, i) => activeIds.indexOf(id) !== i);
    const candidateIdsAsUnits = [...w1Units.keys(), ...w2Units.keys()].filter(id => specs.candidates.some(c => c.id === id));
    if (duplicateActive.length) fail('DUPLICATE_ACTIVE_UNIT', [...new Set(duplicateActive)]);
    if (candidateIdsAsUnits.length) fail('CANDIDATE_ID_REUSED_AS_PACKET_UNIT', candidateIdsAsUnits);
    const identity = { activeUnits: activeIds.length, duplicateActiveUnitIds: [...new Set(duplicateActive)], candidateIdsReusedByPackets: candidateIdsAsUnits };

    const driftOnly = failures.some(f => f.code === 'INPUT_HASH_MISMATCH');
    const status = failures.length ? (driftOnly ? 'BLOCKED_INPUT_DRIFT' : 'FAIL') : blockedItems.length ? 'UNKNOWN_INCOMPLETE' : 'PASS';
    const fixesByGate = {};
    for (const f of fixes) fixesByGate[f.gate] = (fixesByGate[f.gate] ?? 0) + 1;
    const anchorCounts = { crossCellAnchors: anchors.length, reservedForWave2: reservedRows.length, wave1MigrationPending: wave1Rows.length, inScopePairs: inScopePairs.length,
        inboundWave1: inbound.filter(i => i.listedAsAnchor).length, inboundRecordedOnly: inbound.filter(i => !i.listedAsAnchor).length };
    return freeze({
        schema: RECONCILIATION_SCHEMA, status, method: 'NONE', publication: 'WITHHELD', releaseAuthority: 'NONE',
        baselineCommit: inventory.baselineCommit, inventorySha256: sha(inventoryText), runtimeChanges: [],
        ownerDecisions: { 'D-8/D-8a': 'NOT_ADOPTED', 'D-1': 'NOT_ADOPTED', 'D-3': 'NOT_ADOPTED' },
        preconditions, candidates,
        fixes, guards: { reservedRows, wave1MigrationPending: wave1Rows, inScopePairs, inboundWave1Anchors: inbound, sharedLocator, identity }, cellAnchors,
        summary: { candidates: allCandidates.length, byVerifiedDisposition: Object.fromEntries(Object.entries(dispositionCount).sort(([a], [b]) => a < b ? -1 : 1)),
            fixes: fixes.length, fixesByGate, anchors: anchorCounts, runtimeChanges: [], publication: 'WITHHELD' },
        failures, blockedItems,
    });
}

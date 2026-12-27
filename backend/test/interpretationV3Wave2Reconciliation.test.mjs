// Wave 2 existing-content reconciliation: the report is read-only evidence. Literal expectations below are the handoff's own
// statements (ENGINEERING_HANDOFF.md section 4, migration-inventory.json fixes[].evidence.witness), never recomputed from the code under test.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildWave2Reconciliation, applyJsonPatch, applyJsonPatchVerified, verifyPatchAnchors, loadSuccessors, canonicalDigest, INVENTORY_PATH } from '../src/knowledge/semantics/interpretationV3/wave2Reconciliation.js';
import { validateReviewedPacket, OFFLINE_NO_PINS } from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { loadApplicabilityCorpus } from '../src/knowledge/semantics/interpretationV3/applicabilityReport.js';
import { loadP2Wave2 } from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import { loadP2Wave1 } from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import { loadWave2F5S1OverlayReview, evaluateWave2F5S1Witness, OVERLAY_PINS_REL_PATH } from '../src/knowledge/semantics/interpretationV3/wave2OverlayReviewAdapter.js';
import { b3UncertainSpans } from '../src/calendar/b3Calendar.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const COMMITTED = ['docs/knowledge/research/contextual-stars-v2/SPECS.json', 'docs/knowledge/research/v3-domain-rulings-p1/node-origins.json',
    'docs/knowledge/research/v3-domain-rulings-p1/migration-register.json', INVENTORY_PATH];
const fileSha = rel => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, rel))).digest('hex');
const hashesBefore = Object.fromEntries(COMMITTED.map(f => [f, fileSha(f)]));

const wave1 = loadP2Wave1(root), wave2 = loadP2Wave2(root, wave1), corpus = wave1.corpus.legacy;
const legacySnapshot = () => JSON.stringify(corpus.entries.map(e => [e.id, e.unit.provenance.migration.disposition, e.unit.provenance.migration.blockers, e.unit.provenance.migration.unresolvedFields, e.unit.provenance.contentDigest]));
const legacyBefore = legacySnapshot();
const report = buildWave2Reconciliation(root, { corpus, wave2 });
const inventory = JSON.parse(fs.readFileSync(path.join(root, INVENTORY_PATH), 'utf8'));
const fix = id => report.fixes.find(f => f.fixId === id);

// F5's inventory overlay cites evidence J2:135, which neither the node-origins unit evidence map nor the SPECS candidate evidence
// holds and which no F5 patch adds. The existing compiler therefore refuses the patched candidate (MISSING_NODE_EVIDENCE). This is
// recorded as an open discrepancy, not hidden and not worked around; when the inventory adds the evidence record this test must flip.
const KNOWN_F5_DISCREPANCY = 'PATCHED_COMPILE_FAILED:MISSING_NODE_EVIDENCE';

test('preconditions: every input hash, every pointer and the per-cell candidate sets agree with the inventory', () => {
    assert.deepEqual(report.preconditions.drift, []);
    assert.equal(report.preconditions.inputsChecked, 18);
    assert.equal(report.preconditions.pointerFailures, 0);
    assert.ok(report.preconditions.pointersChecked > 600);
    assert.deepEqual(report.preconditions.cellSets.map(c => [c.cellId, c.specsCandidates, c.inventoryCandidates, c.equal]),
        [['menh:tu_vi', 27, 27, true], ['menh:thien_dong', 33, 33, true], ['menh:thien_phu', 20, 20, true]]);
});

test('54 MIGRATE_AS_IS confirmed MIGRATED_UNRESOLVED, 1 fix candidate pending D-8, 25 BLOCKED confirmed', () => {
    assert.equal(report.candidates.length, 80);
    assert.deepEqual(report.summary.byVerifiedDisposition, { BLOCKED_CONFIRMED: 25, MIGRATED_UNRESOLVED_CONFIRMED: 54, MIGRATE_WITH_CONDITION_FIX_PENDING_D8: 1 });
    const records = inventory.cells.flatMap(c => c.candidates);
    for (const row of report.candidates) {
        const rec = records.find(r => r.id === row.id);
        if (rec.disposition === 'MIGRATE_AS_IS') {
            assert.equal(row.disposition, 'MIGRATED_UNRESOLVED_CONFIRMED', row.id);
            assert.equal(row.legacy.disposition, 'MIGRATED_UNRESOLVED'); assert.deepEqual(row.legacy.blockers, []);
            assert.deepEqual(row.legacy.unresolvedFields, rec.currentMigration.unresolvedFields, row.id);
        } else if (rec.disposition === 'BLOCKED') {
            assert.equal(row.disposition, 'BLOCKED_CONFIRMED', row.id);
            assert.ok(row.blockerCodes.includes('SPEC_ONLY_NOT_EVALUABLE'), row.id);
        }
    }
    assert.equal(report.candidates.filter(c => c.inventoryDisposition === 'MIGRATE_AS_IS').length, 54);
    assert.equal(report.candidates.filter(c => c.inventoryDisposition === 'BLOCKED').length, 25);
    const f4 = report.candidates.find(c => c.id === 'CSI-v2-tu_vi-menh-01');
    assert.equal(f4.inventoryDisposition, 'MIGRATE_WITH_CONDITION_FIX'); assert.equal(f4.disposition, 'MIGRATE_WITH_CONDITION_FIX_PENDING_D8');
    assert.equal(f4.legacy.disposition, 'MIGRATED_UNRESOLVED');
    // Cells: 27 / 33 / 20.
    const perCell = {}; for (const c of report.candidates) perCell[c.cellId] = (perCell[c.cellId] ?? 0) + 1;
    assert.deepEqual(perCell, { 'menh:tu_vi': 27, 'menh:thien_dong': 33, 'menh:thien_phu': 20 });
});

test('F1-F5 patches apply strictly (every test op passes) with the handoff parity outcomes', () => {
    assert.deepEqual(report.fixes.map(f => [f.fixId, f.candidateId, f.gate]), [
        ['F1', 'CSI-v1-tu_vi-menh-13', 'PENDING_D8'], ['F2', 'CSI-v1-tu_vi-menh-15', 'DECISION_FREE_INERT_BLOCKED'],
        ['F3', 'CSI-v1-thien_phu-menh-16', 'DECISION_FREE_INERT_BLOCKED'], ['F4', 'CSI-v2-tu_vi-menh-01', 'PENDING_D8'],
        ['F5', 'CSI-v1-tu_vi-menh-17', 'BLOCKED_RESEARCH_OVERLAY_EVIDENCE_GAP']]);
    for (const f of report.fixes) { assert.equal(f.patchesApply, true, f.fixId); assert.ok(f.testsPassed >= 3, f.fixId); assert.match(f.overlayDigest, /^[0-9a-f]{64}$/); }
    const parity = id => fix(id).parity && [fix(id).parity.current, fix(id).parity.patched];
    assert.deepEqual(parity('F1'), ['UNRESOLVED', 'DOES_NOT_APPLY']);
    assert.deepEqual(parity('F2'), ['MATCH', 'UNRESOLVED']);
    assert.deepEqual(parity('F4'), ['DOES_NOT_APPLY', 'MATCH']);
    assert.deepEqual(parity('F5'), ['UNRESOLVED', 'DOES_NOT_APPLY']);
    assert.equal(fix('F3').parity, null);
    assert.equal(fix('F3').conditionUnchanged, true);
    for (const f of report.fixes) if (f.parity) assert.equal(f.parity.ok, true, f.fixId);
    // Overlays of BLOCKED candidates stay inert; only F4 would unblock, and F4 is pending D-8.
    for (const id of ['F1', 'F2', 'F3', 'F5']) assert.equal(fix(id).stillBlocked, true, id);
    assert.equal(fix('F4').stillBlocked, false);
    assert.deepEqual(fix('F4').patchedAnchors, { host: 'pha_quan', coHosts: [] });
    assert.deepEqual(fix('F4').patchedCondition, { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: 'pha_quan' }, { op: 'same_palace', target: 'menh', starIds: ['pha_quan', 'van_khuc'] }] });
    assert.equal(fix('F4').satisfiesWave1, 'P2M3:pha_quan:menh:04c');
    // Patched units cannot validate through the existing digest-pinned adapter: a new pin version is a (separate, gated) runtime change.
    for (const id of ['F1', 'F2', 'F3', 'F4']) { assert.equal(fix(id).compile.current, 'VALID'); assert.equal(fix(id).compile.patched, 'PIN_MISMATCH_ONLY_STRUCTURAL_CHECKS_NOT_RUN'); assert.equal(fix(id).patchedPacketValidation, 'STRUCTURALLY_VALID_PINS_NOT_ADOPTED'); assert.equal(fix(id).structuralValidation.pinsChecked, false); }
});

test('F3 retired locators are owned by the identities named in the handoff', () => {
    const owners = Object.fromEntries(fix('F3').retiredLocators.map(r => [r.locator, r.ownedBy.map(o => o.candidateId)]));
    assert.deepEqual(owners, { 'J2:237': ['CSI-v2-thien_phu-menh-02', 'CSI-v2-thien_phu-menh-03'], 'J2:249': ['CSI-v2-thien_phu-menh-04'] });
    for (const r of fix('F3').retiredLocators) { assert.ok(r.ownedBy.every(o => o.owns)); assert.equal(r.heldBeforeFix, true); assert.equal(r.retiredAfterFix, true); }
});

test('KNOWN DISCREPANCY: F5 overlay cites unbound evidence J2:135, so the compiler refuses the patched candidate', () => {
    assert.equal(fix('F5').ok, false);
    assert.deepEqual(fix('F5').problems, [KNOWN_F5_DISCREPANCY]);
    assert.equal(fix('F5').compile.patched, 'THROWS:MISSING_NODE_EVIDENCE');
    // Its tests pass and the parity (on the SPECS candidate tree) is the handoff statement; only the compile step is blocked.
    assert.equal(fix('F5').patchesApply, true); assert.equal(fix('F5').parity.ok, true);
    // Not a pass: F5 is reported as a blocked research item, its candidate stays blocked, no other check fails.
    assert.equal(report.status, 'UNKNOWN_INCOMPLETE');
    assert.equal(fix('F5').gate, 'BLOCKED_RESEARCH_OVERLAY_EVIDENCE_GAP'); assert.equal(fix('F5').stillBlocked, true);
    assert.deepEqual(report.failures, []);
    // The frozen overlay is never edited; a proposed (unreviewed) successor is verified and reported but never effective.
    assert.deepEqual(report.blockedItems, [{ code: 'FIX_OVERLAY_EVIDENCE_GAP', detail: { fixId: 'F5', candidateId: 'CSI-v1-tu_vi-menh-17', problems: [KNOWN_F5_DISCREPANCY],
        successor: { id: 'F5-S1', state: 'PENDING_REVIEW', structurallyValid: true, effective: false } } }]);
    assert.equal(fix('F5').patchedPacketValidation, 'NOT_COMPILED');
    assert.deepEqual(fix('F5').structuralValidation.packetErrors, ['MISSING_NODE_EVIDENCE']);
    const specsEvidence = inventory.fixes.find(f => f.id === 'F5').specsPatch.map(o => o.path).filter(p => p.includes('evidence'));
    const originPaths = inventory.fixes.find(f => f.id === 'F5').nodeOriginsPatch.map(o => o.path);
    assert.deepEqual(specsEvidence, []); assert.deepEqual(originPaths, ['/units/16/nodes', '/units/16/nodes']);
});

test('cross-cell guards: reserved rows, Wave 1 pending rows, in-scope pairs, inbound anchors, shared locator', () => {
    const reserved = Object.fromEntries(report.guards.reservedRows.map(r => [r.candidateId, r.unitId]));
    assert.deepEqual(reserved, { 'CSI-v1-tu_vi-menh-21': 'M3:menh:tham_lang:08b', 'CSI-v1-tu_vi-menh-22': 'M3:menh:tham_lang:08a', 'CSI-v1-tu_vi-menh-24': 'M3:menh:that_sat:15',
        'CSI-v1-thien_phu-menh-11': 'M3:menh:liem_trinh:22', 'CSI-v2-thien_dong-menh-24': 'M3:menh:thien_luong:13' });
    assert.ok(report.guards.reservedRows.every(r => r.encodeStatus === 'MIGRATION_PENDING' && r.ok));
    assert.deepEqual(Object.fromEntries(report.guards.wave1MigrationPending.map(r => [r.candidateId, r.wave1Unit])), {
        'CSI-v1-tu_vi-menh-23': 'M3:menh:thien_tuong:09', 'CSI-v1-tu_vi-menh-25': 'P2M3:pha_quan:menh:16',
        'CSI-v2-tu_vi-menh-01': 'P2M3:pha_quan:menh:04c', 'CSI-v1-thien_phu-menh-10': 'P2M3:vu_khuc:menh:08' });
    assert.ok(report.guards.wave1MigrationPending.every(r => r.archived && r.ok));
    assert.deepEqual(report.guards.inScopePairs.map(p => [p.candidateId, p.cells]), [
        ['CSI-v1-tu_vi-menh-06', ['menh:thien_phu', 'menh:tu_vi']], ['CSI-v1-thien_phu-menh-06', ['menh:thien_phu', 'menh:tu_vi']], ['CSI-v2-thien_phu-menh-03', ['menh:thien_phu', 'menh:tu_vi']]]);
    for (const p of report.guards.inScopePairs) for (const cell of ['menh:tu_vi', 'menh:thien_phu']) assert.ok(report.cellAnchors[cell].some(x => x.identity === p.candidateId), `${p.candidateId} in ${cell}`);
    assert.ok(report.cellAnchors['menh:thien_phu'].some(x => x.identity === 'P2M3:vu_khuc:menh:16a' && x.kind === 'INBOUND_WAVE1_ANCHOR'));
    assert.ok(report.cellAnchors['menh:tu_vi'].some(x => x.identity === 'P2M3:pha_quan:menh:07' && x.kind === 'INBOUND_WAVE1_ANCHOR'));
    assert.ok(!Object.values(report.cellAnchors).flat().some(x => x.identity === 'P2M3:pha_quan:menh:04a'), '04a is recorded only, never anchored');
    assert.deepEqual(report.guards.sharedLocator, { locator: 'J2:367', relation: 'AGREEMENT', status: 'DECLARED_REPORT_ONLY',
        members: ['CSI-v1-tu_vi-menh-25', 'P2M3:pha_quan:menh:07'], restatingRoleCountedAsCorroboration: false, ok: true });
});

test('anchors are listings: each identity once per cell, no candidate id is two active units', () => {
    for (const [cell, list] of Object.entries(report.cellAnchors)) assert.equal(new Set(list.map(x => x.identity)).size, list.length, cell);
    for (const [cell, n] of [['menh:tu_vi', 27], ['menh:thien_dong', 33], ['menh:thien_phu', 20]]) assert.equal(report.cellAnchors[cell].filter(x => x.kind === 'HOSTED').length, n, cell);
    assert.deepEqual(report.guards.identity.duplicateActiveUnitIds, []); assert.deepEqual(report.guards.identity.candidateIdsReusedByPackets, []);
    assert.deepEqual(report.summary.anchors, { crossCellAnchors: 12, reservedForWave2: 5, wave1MigrationPending: 4, inScopePairs: 3, inboundWave1: 2, inboundRecordedOnly: 1 });
});

test('summary: no runtime change, publication withheld, owner decisions not adopted', () => {
    assert.deepEqual(report.runtimeChanges, []); assert.deepEqual(report.summary.runtimeChanges, []);
    assert.equal(report.publication, 'WITHHELD'); assert.equal(report.summary.publication, 'WITHHELD'); assert.equal(report.method, 'NONE');
    assert.deepEqual(report.summary.fixesByGate, { PENDING_D8: 2, DECISION_FREE_INERT_BLOCKED: 2, BLOCKED_RESEARCH_OVERLAY_EVIDENCE_GAP: 1 });
    assert.deepEqual(report.ownerDecisions, { 'D-8/D-8a': 'NOT_ADOPTED', 'D-1': 'NOT_ADOPTED', 'D-3': 'NOT_ADOPTED' });
    assert.ok(Object.isFrozen(report) && Object.isFrozen(report.fixes[0]));
});

test('mutation controls: tampered test op, unknown op, bad target and in-place mutation are all rejected', () => {
    const doc = { a: [1, 2, { b: 'x' }], c: { d: 1 } };
    const frozenCopy = structuredClone(doc);
    assert.deepEqual(applyJsonPatch(doc, [{ op: 'test', path: '/a/2/b', value: 'x' }, { op: 'replace', path: '/c/d', value: 2 }, { op: 'add', path: '/a/-', value: 9 }, { op: 'remove', path: '/a/0' },
        { op: 'copy', from: '/c', path: '/e' }, { op: 'move', from: '/e/d', path: '/f' }]), { a: [2, { b: 'x' }, 9], c: { d: 2 }, e: {}, f: 2 });
    assert.deepEqual(doc, frozenCopy);
    assert.throws(() => applyJsonPatch(doc, [{ op: 'test', path: '/a/2/b', value: 'tampered' }]), /PATCH_TEST_FAILED/);
    assert.throws(() => applyJsonPatch(doc, [{ op: 'frobnicate', path: '/a' }]), /PATCH_UNKNOWN_OP/);
    assert.throws(() => applyJsonPatch(doc, [{ op: 'replace', path: '/missing', value: 1 }]), /PATCH_PATH_MISSING/);
    assert.throws(() => applyJsonPatch(doc, [{ op: 'remove', path: '/a/9' }]), /PATCH_PATH_MISSING/);
    assert.throws(() => applyJsonPatch(doc, [{ op: 'test', path: '/c/d' }]), /PATCH_MALFORMED_OP/);
    // A tampered committed-fix test op is fatal for the fix, not skipped.
    for (const f of inventory.fixes) {
        const tampered = structuredClone(f.specsPatch), i = tampered.findIndex(o => o.op === 'test');
        tampered[i] = { ...tampered[i], value: 'tampered' };
        const specs = JSON.parse(fs.readFileSync(path.join(root, 'docs/knowledge/research/contextual-stars-v2/SPECS.json'), 'utf8'));
        assert.throws(() => applyJsonPatch(specs, tampered), /PATCH_TEST_FAILED/, f.id);
    }
});

test('mutation control: a changed inventory input hash is reported as BLOCKED_INPUT_DRIFT naming the exact file', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w2recon-'));
    try {
        const paths = new Set([INVENTORY_PATH, 'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/conventions.local.json', ...Object.values(inventory.inputs).map(i => i.path)]);
        (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (typeof x.path === 'string' && typeof x.pointer === 'string') paths.add(x.path); Object.values(x).forEach(walk); } })(inventory);
        for (const rel of paths) { const dest = path.join(tmp, rel); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(path.join(root, rel), dest); }
        const clean = buildWave2Reconciliation(tmp, { corpus, wave2 });
        assert.deepEqual(clean.preconditions.drift, [], 'the copied tree reproduces the committed hashes');
        const mutated = structuredClone(inventory); mutated.inputs.tuhoa.fileLfSha256 = '0'.repeat(64);
        fs.writeFileSync(path.join(tmp, INVENTORY_PATH), JSON.stringify(mutated, null, 1));
        const drifted = buildWave2Reconciliation(tmp, { corpus, wave2 });
        assert.equal(drifted.status, 'BLOCKED_INPUT_DRIFT');
        assert.deepEqual(drifted.preconditions.drift.map(d => [d.input, d.path, d.expected]), [['tuhoa', inventory.inputs.tuhoa.path, '0'.repeat(64)]]);
        assert.equal(drifted.preconditions.drift[0].actual, inventory.inputs.tuhoa.fileLfSha256);
        assert.ok(drifted.failures.some(f => f.code === 'INPUT_HASH_MISMATCH'));
        // Mutating a pointer assertion is reported too.
        const bad = structuredClone(inventory); bad.cells[0].pointers.planCell.assert.cellId = 'menh:wrong';
        fs.writeFileSync(path.join(tmp, INVENTORY_PATH), JSON.stringify(bad, null, 1));
        assert.ok(buildWave2Reconciliation(tmp, { corpus, wave2 }).failures.some(f => f.code === 'POINTER_ASSERT_FAILED'));
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('read-only: committed SPECS, node-origins, register and inventory are byte-identical; legacy corpus unchanged; report deterministic', () => {
    const again = buildWave2Reconciliation(root, { corpus, wave2 });
    assert.equal(JSON.stringify(again), JSON.stringify(report));
    assert.equal(legacySnapshot(), legacyBefore);
    const fresh = loadApplicabilityCorpus(root);
    assert.deepEqual(fresh.entries.map(e => [e.id, e.unit.provenance.migration.disposition, e.unit.provenance.migration.blockers, e.unit.provenance.migration.unresolvedFields]),
        corpus.entries.map(e => [e.id, e.unit.provenance.migration.disposition, e.unit.provenance.migration.blockers, e.unit.provenance.migration.unresolvedFields]));
    for (const f of COMMITTED) assert.equal(fileSha(f), hashesBefore[f], f);
});

// ---- Hardening: complete structural validation, verified operations, anchors, identities, successor mechanism ----------------------
const docs = corpus.inputs.documents;
const packetOf = d => ({ nodeOrigins: d.nodeOrigins, conventions: d.conventions, relations: d.relations, specs: { sources: d.specs.sources }, migrationRegister: d.register });
const indexIn = (doc, collection, key, id) => doc[collection].findIndex(e => e[key] === id);
const mutatedTree = fn => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w2recon-h-'));
    const paths = new Set([INVENTORY_PATH, 'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/conventions.local.json', ...Object.values(inventory.inputs).map(i => i.path)]);
    (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (typeof x.path === 'string' && typeof x.pointer === 'string') paths.add(x.path); Object.values(x).forEach(walk); } })(inventory);
    for (const rel of paths) { const dest = path.join(tmp, rel); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(path.join(root, rel), dest); }
    const mutated = structuredClone(inventory); fn(mutated);
    fs.writeFileSync(path.join(tmp, INVENTORY_PATH), JSON.stringify(mutated, null, 1));
    return tmp;
};

test('every RFC 6902 operation of F1-F5 is verified after it runs, anchored to its own entry, with pre/post digests', () => {
    for (const f of inventory.fixes) {
        const rec = fix(f.id);
        const expected = { specs: f.specsPatch, nodeOrigins: f.nodeOriginsPatch, register: f.registerPatch };
        assert.equal(rec.patchOps.total, f.specsPatch.length + f.nodeOriginsPatch.length + f.registerPatch.length, f.id);
        for (const [name, ops] of Object.entries(expected)) {
            const doc = rec.patchOps.documents[name], steps = rec.patchOps.steps[name];
            assert.equal(doc.operations, ops.length, `${f.id}/${name}`); assert.equal(doc.verified, true);
            assert.deepEqual(steps.map(s => [s.index, s.op, s.path]), ops.map((o, i) => [i, o.op, o.path]));
            assert.ok(steps.every(s => s.verified === true));
            assert.ok(steps.filter(s => s.op === 'replace').every(s => /^[0-9a-f]{64}$/.test(s.preImageDigest) && /^[0-9a-f]{64}$/.test(s.postImageDigest)));
            // Independent guard computation: a mutation is guarded when an earlier test op covers its path or ancestor.
            const unguarded = ops.flatMap((o, i) => o.op === 'test' ? [] : ops.slice(0, i).some(t => t.op === 'test' && (o.path === t.path || o.path.startsWith(`${t.path}/`)
                || (o.op === 'add' && o.path.slice(0, o.path.lastIndexOf('/')) === t.path))) ? [] : [[i, o.op, o.path]]);
            assert.deepEqual(doc.unguardedMutations.map(m => [m.index, m.op, m.path]), unguarded, `${f.id}/${name}`);
            if (ops.length) assert.deepEqual(doc.changedEntries, [doc.entry]); else assert.deepEqual(doc.changedEntries, []);
        }
        const cid = f.candidate;
        assert.deepEqual([rec.patchOps.documents.specs.entry, rec.patchOps.documents.nodeOrigins.entry, rec.patchOps.documents.register.entry],
            [indexIn(docs.specs, 'candidates', 'id', cid), indexIn(docs.nodeOrigins, 'units', 'unit', cid), indexIn(docs.register, 'rows', 'unit', cid)]);
    }
});

test('verified patch engine: postconditions per operation, guard flags, no input mutation, malformed and failing ops throw', () => {
    const doc = { a: [1, 2, { b: 'x' }], c: { d: 1, e: [] } }, before = structuredClone(doc);
    const ops = [{ op: 'test', path: '/c', value: { d: 1, e: [] } }, { op: 'replace', path: '/c/d', value: 2 }, { op: 'add', path: '/a/-', value: 9 }, { op: 'add', path: '/a/1', value: 'ins' },
        { op: 'remove', path: '/a/0' }, { op: 'remove', path: '/c/e' }, { op: 'copy', from: '/c', path: '/k' }, { op: 'move', from: '/k/d', path: '/m' }, { op: 'replace', path: '/a/0', value: 'z' }];
    const out = applyJsonPatchVerified(doc, ops);
    assert.deepEqual(out.document, applyJsonPatch(doc, ops)); assert.deepEqual(doc, before);
    assert.deepEqual(out.steps.map(s => s.guarded), [true, true, false, false, false, true, false, false, false], 'only /c/d and /c/e are covered by the earlier test of /c');
    assert.ok(out.steps.every(s => s.verified));
    assert.equal(out.steps[4].postImageDigest, null); assert.equal(out.steps[2].preImageDigest, null);
    assert.throws(() => applyJsonPatchVerified(doc, [{ op: 'test', path: '/c/d', value: 7 }]), /PATCH_TEST_FAILED/);
    assert.throws(() => applyJsonPatchVerified(doc, [{ op: 'replace', path: '/nope', value: 1 }]), /PATCH_PATH_MISSING/);
    assert.throws(() => applyJsonPatchVerified(doc, [{ op: 'add', path: '/c/d' }]), /PATCH_MALFORMED_OP/);
    assert.throws(() => applyJsonPatchVerified(doc, [{ op: 'frob', path: '/c' }]), /PATCH_UNKNOWN_OP/);
    assert.throws(() => applyJsonPatchVerified(doc, [null]), /PATCH_MALFORMED_OP/);
    assert.throws(() => applyJsonPatchVerified(doc, 'x'), /PATCH_NOT_AN_ARRAY/);
});

test('patch anchors: an operation on another entry, a collateral edit, a length change or an empty effect is rejected', () => {
    const original = { candidates: [{ id: 'A', v: 1 }, { id: 'B', v: 1 }], note: 'n' };
    const run = (patch) => verifyPatchAnchors('specs', original, patch, applyJsonPatch(original, patch), 'A');
    assert.deepEqual(run([{ op: 'replace', path: '/candidates/0/v', value: 2 }]).problems, []);
    assert.deepEqual(run([{ op: 'replace', path: '/candidates/1/v', value: 2 }]).problems.sort(), ['ANCHOR_MISMATCH:specs:/candidates/1/v', 'COLLATERAL_CHANGE:specs:1', 'PATCH_HAS_NO_EFFECT:specs']);
    assert.ok(run([{ op: 'replace', path: '/candidates/0/v', value: 2 }, { op: 'replace', path: '/candidates/1/v', value: 3 }]).problems.includes('COLLATERAL_CHANGE:specs:0,1'));
    assert.ok(run([{ op: 'replace', path: '/note', value: 'x' }]).problems.includes('COLLATERAL_KEY:specs:note'));
    assert.ok(run([{ op: 'add', path: '/candidates/-', value: { id: 'C' } }]).problems.includes('ANCHOR_COLLECTION_LENGTH:specs'));
    assert.deepEqual(run([{ op: 'test', path: '/candidates/0/id', value: 'A' }]).problems, ['PATCH_HAS_NO_EFFECT:specs']);
    assert.deepEqual(verifyPatchAnchors('specs', original, [], original, 'Z').problems, ['ANCHOR_NOT_UNIQUE:specs:0']);
    assert.deepEqual(verifyPatchAnchors('specs', { candidates: [{ id: 'A' }, { id: 'A' }] }, [], { candidates: [{ id: 'A' }, { id: 'A' }] }, 'A').problems, ['ANCHOR_NOT_UNIQUE:specs:2']);
    assert.deepEqual(verifyPatchAnchors('register', { rows: [{ unit: 'A' }] }, [{ op: 'add', path: '/rows/0/x', value: 1 }], { rows: [{ unit: 'A', x: 1 }] }, 'A').problems, []);
});

test('patched overlays pass the complete structural validator; only the pin comparison is skipped and the default still pins', () => {
    assert.equal(validateReviewedPacket(packetOf(docs)).valid, true); assert.equal(validateReviewedPacket(packetOf(docs), { pins: OFFLINE_NO_PINS }).valid, true);
    assert.equal(report.preconditions.baselineStructure, 'VALID'); assert.equal(report.preconditions.baselinePins, 'VALID');
    for (const id of ['F1', 'F2', 'F3', 'F4']) {
        const f = fix(id);
        assert.deepEqual(f.structuralValidation, { packet: 'VALID', packetErrors: [], unit: 'VALID', unitErrors: [], pinsChecked: false }, id);
        assert.equal(f.proposedPins.adopted, false); assert.match(f.proposedPins.unit, /^[0-9a-f]{64}$/); assert.match(f.proposedPins.register, /^[0-9a-f]{64}$/);
    }
    // Mutants: a changed reviewed record fails the pinned check but passes the unpinned one only if it is structurally sound.
    const sound = structuredClone(packetOf(docs)); sound.nodeOrigins.units[0].extraReviewNote = 'x';
    assert.equal(validateReviewedPacket(sound).valid, false); assert.equal(validateReviewedPacket(sound, { pins: OFFLINE_NO_PINS }).valid, true);
    const broken = structuredClone(packetOf(docs)); broken.nodeOrigins.units[0].nodes[0].evidence = ['J2:99999'];
    assert.equal(validateReviewedPacket(broken).valid, false);
    assert.equal(validateReviewedPacket(broken, { pins: OFFLINE_NO_PINS }).errors[0].code, 'MISSING_NODE_EVIDENCE');
    const badPath = structuredClone(packetOf(docs)); badPath.nodeOrigins.units[0].nodes[0].path = '$.bad';
    assert.equal(validateReviewedPacket(badPath, { pins: OFFLINE_NO_PINS }).errors[0].code, 'INVALID_NODE_PATH');
    const unknownConvention = structuredClone(packetOf(docs)); unknownConvention.nodeOrigins.units[0].nodes[0].conventions = ['NO-SUCH'];
    assert.equal(validateReviewedPacket(unknownConvention, { pins: OFFLINE_NO_PINS }).errors[0].code, 'UNKNOWN_CONVENTION');
    const dupNode = structuredClone(packetOf(docs)); dupNode.nodeOrigins.units[0].nodes.push(structuredClone(dupNode.nodeOrigins.units[0].nodes[0]));
    assert.equal(validateReviewedPacket(dupNode, { pins: OFFLINE_NO_PINS }).errors[0].code, 'AMBIGUOUS_NODE_MAPPING');
    const badRelation = structuredClone(packetOf(docs)); badRelation.relations.relations[0].left = badRelation.relations.relations[0].right;
    assert.equal(validateReviewedPacket(badRelation, { pins: OFFLINE_NO_PINS }).errors[0].code, 'INVALID_RELATION_REFERENCE');
});

test('F5: the frozen overlay stays invalid; its reviewed-successor mechanism is verified, tamper-evident and never effective', () => {
    const f5 = fix('F5'), s = f5.successor;
    assert.equal(f5.ok, false); assert.equal(f5.structuralValidation.packet, 'INVALID');
    assert.deepEqual([s.id, s.supersedes, s.state, s.reviewState, s.structurallyValid, s.effective, s.stillBlocked], ['F5-S1', 'F5', 'PENDING_REVIEW', 'PROPOSED_NOT_REVIEWED', true, false, true]);
    assert.deepEqual(s.problems, []); assert.equal(s.sourceSpanVerified, true);
    assert.deepEqual(s.evidenceCopies.map(c => [c.document, c.record, c.identical]), [['specs', 'J2:135', true], ['nodeOrigins', 'J2:135', true]]);
    assert.deepEqual(s.structuralValidation, { packet: 'VALID', packetErrors: [], unit: 'VALID', unitErrors: [], pinsChecked: false });
    assert.deepEqual([s.parity.current, s.parity.patched, s.parity.ok], ['UNRESOLVED', 'DOES_NOT_APPLY', true]);
    assert.equal(s.baseOverlayDigest, f5.overlayDigest, 'bound to the frozen overlay');
    assert.equal(s.proposedPins.adopted, false);
    // Evidence only: the successor adds exactly the J2:135 record that the sibling unit already cites, nothing else.
    const file = JSON.parse(fs.readFileSync(path.join(root, 'backend/src/knowledge/semantics/interpretationV3/wave2-overlay-successors.v1.json'), 'utf8'));
    assert.deepEqual(file.successors[0].registerPatchAppend, []);
    assert.deepEqual(file.successors[0].nodeOriginsPatchAppend, [{ op: 'add', path: '/units/16/evidence/J2:135', value: docs.nodeOrigins.units[15].evidence['J2:135'] }]);
    assert.deepEqual(file.successors[0].specsPatchAppend.map(o => [o.op, o.path]), [['add', '/candidates/16/evidence/-']]);
    assert.equal(file.successors[0].review.registeredReviewer, null);
    assert.ok(loadSuccessors(m => { throw Error(m); }).every(x => x.reviewState === 'PROPOSED_NOT_REVIEWED'));
    // Nothing was applied to a runtime registry: the legacy unit for F5's candidate is the unmodified historical one.
    assert.equal(f5.activation, 'INACTIVE'); assert.equal(f5.stillBlocked, true);
});

test('successor tamper controls: digest, copy identity, review claims, base binding and unknown targets are all refused', () => {
    const file = JSON.parse(fs.readFileSync(path.join(root, 'backend/src/knowledge/semantics/interpretationV3/wave2-overlay-successors.v1.json'), 'utf8'));
    const seal = body => ({ ...body, successorDigest: canonicalDigest(body) });
    const { successorDigest, ...body } = file.successors[0];
    // 1. Edited body with the old digest, plus a successor naming a fix that does not exist.
    const a = buildWave2Reconciliation(root, { corpus, wave2, successors: { ...file, successors: [{ ...file.successors[0], reason: 'edited' }, seal({ ...body, id: 'F9-S1', supersedes: 'F9' })] } });
    assert.equal(a.status, 'FAIL');
    assert.deepEqual(a.failures.map(f => f.code).sort(), ['SUCCESSOR_DIGEST_MISMATCH', 'SUCCESSOR_TARGET_UNKNOWN']);
    // 2. Resealed successor that changes a copied record, claims a review and rebinds to another overlay: invalid, never effective.
    const forged = structuredClone(body);
    forged.reviewState = 'AI_EDITORIAL_VERIFIED'; forged.review = { registeredReviewer: 'claude-opus', boundDigest: 'x' }; forged.baseOverlayDigest = '0'.repeat(64);
    forged.nodeOriginsPatchAppend[0].value.role = 'primary';
    const b = buildWave2Reconciliation(root, { corpus, wave2, successors: { ...file, successors: [seal(forged)] } });
    const s = b.fixes.find(f => f.fixId === 'F5').successor;
    assert.deepEqual([b.status, s.state, s.structurallyValid, s.effective], ['UNKNOWN_INCOMPLETE', 'INVALID', false, false]);
    for (const code of ['SUCCESSOR_BASE_MISMATCH', 'SUCCESSOR_REVIEW_STATE_UNSUPPORTED', 'SUCCESSOR_REVIEW_CLAIM_UNVERIFIABLE', 'SUCCESSOR_COPY_NOT_IDENTICAL:nodeOrigins']) assert.ok(s.problems.includes(code), code);
    // 3. No successor at all: the F5 gap is still reported, with nothing attached.
    const c = buildWave2Reconciliation(root, { corpus, wave2, successors: { ...file, successors: [] } });
    assert.equal(c.status, 'UNKNOWN_INCOMPLETE'); assert.equal(Object.hasOwn(c.fixes.find(f => f.fixId === 'F5'), 'successor'), false);
    assert.deepEqual(c.blockedItems.map(i => i.detail.successor), [undefined]);
});

test('inventory mutants: cross-entry anchors, owner gates and an off-entry operation are refused', () => {
    const tmp = mutatedTree(m => {
        m.crossCellAnchors[0].hostCell = 'menh:thien_dong';                      // anchor no longer matches the hosted candidate
        m.crossCellAnchors[8].otherCell = m.crossCellAnchors[8].hostCell;       // an anchor to its own cell
        m.fixes.find(f => f.id === 'F2').requiresDecision = ['D-1'];             // decision-free gate claims an owner decision
        m.fixes.find(f => f.id === 'F1').requiresDecision = [];                  // owner-gated fix drops its decision
        const f3 = m.fixes.find(f => f.id === 'F3');                              // an operation that addresses the neighbouring entry
        f3.specsPatch.push({ op: 'test', path: '/candidates/105/id', value: 'CSI-v2-thien_phu-menh-01' }, { op: 'replace', path: '/candidates/105/id', value: 'CSI-v2-thien_phu-menh-01' });
    });
    try {
        const r = buildWave2Reconciliation(tmp, { corpus, wave2 });
        const anchor = r.failures.filter(f => f.code === 'CROSS_ENTRY_ANCHOR_INVALID');
        assert.ok(anchor.some(f => f.detail.candidateId === 'CSI-v1-tu_vi-menh-21' && f.detail.problems.includes('HOST_CELL_MISMATCH')));
        assert.ok(anchor.some(f => f.detail.problems.includes('CELL_INVALID')));
        assert.deepEqual(r.failures.filter(f => f.code === 'OWNER_GATE_INCONSISTENT').map(f => f.detail.fixId).sort(), ['F1', 'F2']);
        const verification = r.failures.find(f => f.code === 'FIX_VERIFICATION_FAILED' && f.detail.fixId === 'F3');
        assert.ok(verification.detail.problems.some(p => p.startsWith('ANCHOR_MISMATCH:specs:/candidates/105/id')));
        assert.equal(r.status, 'FAIL');
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('identity: a second active claim on a historical candidate is refused; historical and owner-gated units stay inert', () => {
    const claims = wave2.sources.contexts.flatMap(c => c.packet.units).filter(u => u.existingEncoding?.candidateId);
    assert.equal(claims.length, 5);
    const victim = wave2.sources.contexts.flatMap(c => c.packet.units).find(u => u.encodeStatus === 'READY');
    const mutate = c => ({ ...c, packet: { ...c.packet, units: c.packet.units.map(u => u.unitId === victim.unitId ? { ...u, existingEncoding: { candidateId: 'CSI-v1-tu_vi-menh-21' } } : u) } });
    const twice = buildWave2Reconciliation(root, { corpus, wave2: { ...wave2, sources: { ...wave2.sources, contexts: wave2.sources.contexts.map(mutate) } } });
    assert.equal(twice.status, 'FAIL');
    assert.ok(twice.failures.some(f => f.code === 'ACTIVE_IDENTITY_CLAIMED_TWICE' && f.detail.candidateId === 'CSI-v1-tu_vi-menh-21'));
    // The unmodified report: every one of the 80 historical units unchanged; the two owner-gated fixes inactive; 9 archived twins hold the claims.
    assert.deepEqual([report.guards.identity.historicalUnitsPreserved, report.guards.identity.ownerGatedInactive, report.guards.identity.migrationClaims], [80, 2, 9]);
    assert.equal(report.guards.identity.frozenDocumentsDigest, canonicalDigest({ specs: docs.specs, nodeOrigins: docs.nodeOrigins, register: docs.register, conventions: docs.conventions, relations: docs.relations }));
    assert.deepEqual(report.fixes.map(f => [f.fixId, f.activation, f.requiresDecision.length > 0]), [['F1', 'INACTIVE', true], ['F2', 'INACTIVE', false], ['F3', 'INACTIVE', false], ['F4', 'INACTIVE', true], ['F5', 'INACTIVE', false]]);
    for (const id of ['CSI-v1-tu_vi-menh-13', 'CSI-v2-tu_vi-menh-01']) {
        const entry = corpus.entries.find(e => e.id === id);
        assert.equal(entry.unit.provenance.migration.disposition, report.candidates.find(c => c.id === id).legacy.disposition, id);
        assert.ok(!wave2.inventory.some(r => r.compiled && r.migration?.candidateId === id) && !wave1.inventory.some(r => r.compiled && r.migration?.candidateId === id));
    }
});


test('L-4: pin comparison cannot be skipped by a boolean; only the offline capability token, which stays inside reconciliation and tests', () => {
    const docs = corpus.inputs.documents, packet = { nodeOrigins: docs.nodeOrigins, conventions: docs.conventions, relations: docs.relations, specs: { sources: docs.specs.sources }, migrationRegister: docs.register };
    for (const bad of [false, 0, null, 'no', {}]) assert.equal(validateReviewedPacket(packet, { pins: bad }).errors[0].code, 'PINS_BYPASS_NOT_PERMITTED');
    assert.equal(validateReviewedPacket(packet).valid, true);
    const users = [];
    const walk = dir => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p); } else if (/\.(m?js|cjs|ts)$/.test(e.name) && /OFFLINE_NO_PINS/.test(fs.readFileSync(p, 'utf8'))) users.push(path.relative(root, p).replaceAll('\\', '/')); } };
    walk(path.join(root, 'backend/src')); walk(path.join(root, 'backend/scripts')); walk(path.join(root, 'backend/test'));
    assert.deepEqual(users.sort(), ['backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js', 'backend/src/knowledge/semantics/interpretationV3/wave2Reconciliation.js', 'backend/test/interpretationV3Wave2Reconciliation.test.mjs']);
});

test('L-5: a compiled Wave 2 unit that reuses a legacy candidate id is DUPLICATE_ACTIVE_UNIT', () => {
    const row = wave2.inventory.find(r => r.compiled), legacyId = corpus.entries[0].id;
    const mutated = buildWave2Reconciliation(root, { corpus, wave2: { ...wave2, inventory: [...wave2.inventory, { ...row, unitId: legacyId }] } });
    assert.equal(mutated.status, 'FAIL');
    const f = mutated.failures.find(x => x.code === 'DUPLICATE_ACTIVE_UNIT');
    assert.ok(f && JSON.stringify(f.detail).includes(legacyId));
});

test('L-6: patch engine refuses prototype segments, verifies move sources are gone and binds successor copy paths', () => {
    for (const p of ['/__proto__/x', '/constructor/prototype', '/a/__proto__', '/prototype']) {
        assert.throws(() => applyJsonPatch({ a: {} }, [{ op: 'add', path: p, value: 1 }]), /PATCH_FORBIDDEN_SEGMENT|PATCH_PATH_MISSING/, p);
        assert.throws(() => applyJsonPatch({ a: {} }, [{ op: 'replace', path: p, value: 1 }]), /PATCH_FORBIDDEN_SEGMENT|PATCH_PATH_MISSING/, p);
    }
    assert.equal(({}).polluted, undefined);
    const doc = { a: { x: 1, y: 2 }, l: [1, 2, 3], m: [9] };
    const moved = applyJsonPatchVerified(doc, [{ op: 'move', from: '/a/x', path: '/b' }, { op: 'move', from: '/l/0', path: '/m/-' }, { op: 'move', from: '/l/0', path: '/l/1' }]);
    assert.deepEqual(moved.document, { a: { y: 2 }, b: 1, l: [3, 2], m: [9, 1] });
    assert.ok(moved.steps.every(s => s.verified));
    // Successor copy metadata: a resealed successor whose copyOf.path names another file is refused.
    const file = JSON.parse(fs.readFileSync(path.join(root, 'backend/src/knowledge/semantics/interpretationV3/wave2-overlay-successors.v1.json'), 'utf8'));
    const { successorDigest, ...body } = file.successors[0];
    const forged = structuredClone(body); forged.evidenceCopies[0].copyOf.path = 'docs/knowledge/research/v3-domain-rulings-p1/node-origins.json';
    const r = buildWave2Reconciliation(root, { corpus, wave2, successors: { ...file, successors: [{ ...forged, successorDigest: canonicalDigest(forged) }] } });
    const s = r.fixes.find(f => f.fixId === 'F5').successor;
    assert.deepEqual([s.state, s.structurallyValid, s.effective], ['INVALID', false, false]);
});

const WS2_F5S1_REVIEW_PATH = 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/ws2-wave2-f5-s1-review.v1.json';

test('F5-S1 overlay review adapter: non-promotion guard and all 6 canonical witnesses match WS2 expectations', () => {
    const overlay = loadWave2F5S1OverlayReview(root);
    const ws2 = JSON.parse(fs.readFileSync(path.join(root, WS2_F5S1_REVIEW_PATH), 'utf8'));
    assert.equal(ws2.witnesses.length, 6);

    assert.equal(overlay.overlayId, 'F5-S1');
    assert.equal(overlay.supersedes, 'F5');
    assert.equal(overlay.candidateId, 'CSI-v1-tu_vi-menh-17');
    assert.equal(overlay.pinsVerified, true);
    assert.equal(overlay.reviewReportVerified, true);
    assert.equal(overlay.frozenInputsUnchanged, true);
    assert.equal(overlay.activationAuthorized, false);
    assert.equal(overlay.status, 'INERT');
    assert.equal(overlay.publication, 'WITHHELD');
    assert.equal(overlay.editorialRelease, 'WITHHELD');
    assert.equal(overlay.claimedReleasedDelta, 0);
    assert.equal(overlay.compileSummary.baselinePinMismatchOnly, true);
    assert.equal(overlay.compileSummary.overlayStructureValid, true);

    const guard = overlay.nonPromotionGuard;
    assert.equal(guard.candidateId, 'CSI-v1-tu_vi-menh-17');
    assert.equal(guard.disposition, 'BLOCKED');
    assert.equal(guard.migrationDisposition, 'BLOCKED_SOURCE_OR_DOMAIN');
    assert.ok(guard.requiredBlockers.includes('SPEC_ONLY_NOT_EVALUABLE'));
    assert.equal(guard.inProfile, false);
    assert.equal(guard.stillBlocked, true);
    assert.equal(guard.editorialRelease, 'WITHHELD');
    assert.equal(guard.claimedReleasedDelta, 0);
    assert.equal(guard.activationAuthorized, false);
    assert.ok(guard.openDisputes.includes('DSP-10'));
    assert.ok(guard.openOperands.includes('RU.ERSHA'));
    assert.equal(overlay.patchedRow.inProfile, false);
    assert.equal(overlay.patchedUnit.status.editorialRelease.state, 'WITHHELD');
    assert.ok(overlay.patchedUnit.statement.domains.includes('DEATH'));
    assert.ok(overlay.patchedOrigin.nodes.some(n =>
        n.side === 'condition'
        && n.op === 'unresolved'
        && n.origin === 'RESEARCH_UNRESOLVED'
        && n.conventions.includes('RU.ERSHA')));

    const results = new Map();
    for (const w of ws2.witnesses) {
        const res = evaluateWave2F5S1Witness(w.cast, overlay);
        assert.deepEqual(res.cast, w.cast, w.id);
        assert.equal(res.calendarCertainty, w.calendarCertainty, w.id);
        assert.equal(res.frozenCore, w.expectedFrozenCore, w.id);
        assert.equal(res.f5s1Core, w.expectedF5S1Core, w.id);
        assert.deepEqual(res.observed, w.observed, w.id);
        assert.deepEqual(res.nonPromotionGuard, guard, w.id);
        results.set(w.id, { witness: w, result: res });
    }

    const negSex = results.get('W-F5S1-NEG-SEX-PARITY');
    const unrTwin = results.get('W-F5S1-UNR-MALE-PARITY-TWIN');
    assert.ok(negSex && unrTwin);
    assert.equal(negSex.witness.cast.gender, -1);
    assert.equal(unrTwin.witness.cast.gender, 1);
    assert.deepEqual({ ...negSex.witness.cast, gender: 1 }, unrTwin.witness.cast);
    assert.deepEqual(negSex.result.observed, unrTwin.result.observed);
    assert.equal(negSex.result.frozenCore, 'UNRESOLVED');
    assert.equal(negSex.result.f5s1Core, 'DOES_NOT_APPLY');
    assert.equal(unrTwin.result.frozenCore, 'UNRESOLVED');
    assert.equal(unrTwin.result.f5s1Core, 'UNRESOLVED');
});

test('F5-S1 overlay review adapter negative controls: forged bundle, tampered pinsDigest, and non-COMPUTED calendar downgrade', () => {
    const overlay = loadWave2F5S1OverlayReview(root);
    const ws2 = JSON.parse(fs.readFileSync(path.join(root, WS2_F5S1_REVIEW_PATH), 'utf8'));
    const negSexCast = ws2.witnesses.find(w => w.id === 'W-F5S1-NEG-SEX-PARITY').cast;

    // Plain-object clone bypasses the module-private WeakSet and must be rejected.
    const forgedBundle = structuredClone(overlay);
    assert.throws(() => evaluateWave2F5S1Witness(negSexCast, forgedBundle), /OVERLAY_UNVERIFIED_BUNDLE/);
    assert.throws(() => evaluateWave2F5S1Witness(negSexCast, {
        schema: overlay.schema,
        pinsVerified: true,
        nonPromotionGuard: { ...overlay.nonPromotionGuard },
    }), /OVERLAY_UNVERIFIED_BUNDLE/);

    // Tampered pinsDigest or mutated pins body must fail closed.
    const rawPins = JSON.parse(fs.readFileSync(path.join(root, OVERLAY_PINS_REL_PATH), 'utf8'));
    assert.throws(
        () => loadWave2F5S1OverlayReview(root, { pinsDoc: { ...structuredClone(rawPins), pinsDigest: '0'.repeat(64) } }),
        /OVERLAY_PINS_DIGEST_MISMATCH/,
    );
    const mutatedPins = structuredClone(rawPins);
    mutatedPins.overlays['F5-S1'].overlayPins.unit = 'f'.repeat(64);
    assert.throws(
        () => loadWave2F5S1OverlayReview(root, { pinsDoc: mutatedPins }),
        /OVERLAY_PINS_DIGEST_MISMATCH/,
    );

    // Caller may downgrade a COMPUTED witness, but can never upgrade a non-COMPUTED boundary date to COMPUTED.
    const downgraded = evaluateWave2F5S1Witness(negSexCast, overlay, { calendarCertainty: 'BOUNDARY_UNCERTAIN' });
    assert.equal(downgraded.calendarCertainty, 'BOUNDARY_UNCERTAIN');
    assert.equal(downgraded.frozenCore, 'NOT_EVALUABLE');
    assert.equal(downgraded.f5s1Core, 'NOT_EVALUABLE');
    assert.equal(downgraded.observed, null);
    assert.deepEqual(downgraded.tptcFourSat, []);
    assert.deepEqual(downgraded.tptcSixSat, []);

    const [uncertainYear, uncertainMonth, uncertainDay] = b3UncertainSpans()[0].from.split('-').map(Number);
    const uncertainCast = { year: uncertainYear, month: uncertainMonth, day: uncertainDay, hour: 12, gender: 1 };
    const noUpgrade = evaluateWave2F5S1Witness(uncertainCast, overlay, { calendarCertainty: 'COMPUTED' });
    assert.equal(noUpgrade.calendarCertainty, 'BOUNDARY_UNCERTAIN');
    assert.equal(noUpgrade.frozenCore, 'NOT_EVALUABLE');
    assert.equal(noUpgrade.f5s1Core, 'NOT_EVALUABLE');
    assert.equal(noUpgrade.observed, null);
    assert.deepEqual(noUpgrade.tptcFourSat, []);
    assert.deepEqual(noUpgrade.tptcSixSat, []);
});

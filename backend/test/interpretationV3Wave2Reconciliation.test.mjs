// Wave 2 existing-content reconciliation: the report is read-only evidence. Literal expectations below are the handoff's own
// statements (ENGINEERING_HANDOFF.md section 4, migration-inventory.json fixes[].evidence.witness), never recomputed from the code under test.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildWave2Reconciliation, applyJsonPatch, INVENTORY_PATH } from '../src/knowledge/semantics/interpretationV3/wave2Reconciliation.js';
import { loadApplicabilityCorpus } from '../src/knowledge/semantics/interpretationV3/applicabilityReport.js';
import { loadP2Wave2 } from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import { loadP2Wave1 } from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';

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
    for (const id of ['F1', 'F2', 'F3', 'F4']) { assert.equal(fix(id).compile.current, 'VALID'); assert.equal(fix(id).compile.patched, 'PIN_MISMATCH_ONLY_STRUCTURAL_CHECKS_NOT_RUN'); assert.equal(fix(id).patchedPacketValidation, 'UNKNOWN_INCOMPLETE'); }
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
    assert.deepEqual(report.blockedItems, [{ code: 'FIX_OVERLAY_EVIDENCE_GAP', detail: { fixId: 'F5', candidateId: 'CSI-v1-tu_vi-menh-17', problems: [KNOWN_F5_DISCREPANCY] } }]);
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

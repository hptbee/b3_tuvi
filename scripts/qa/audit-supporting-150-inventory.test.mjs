import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { auditSupporting150Inventory } from './audit-supporting-150-inventory.mjs';

const root = new URL('../../', import.meta.url);
function auditWithMutation(suffix, mutate) {
    return auditSupporting150Inventory({ read(file) {
        const text = readFileSync(new URL(file, root), 'utf8');
        if (!file.endsWith(suffix)) return text;
        const json = JSON.parse(text);
        mutate(json);
        return JSON.stringify(json);
    } });
}

test('recounts pipeline cells and excludes non-net-new Lộc Tồn successors', () => {
    const report = auditSupporting150Inventory();
    assert.deepEqual(report.errors, []);
    assert.equal(report.inventoryCells, 948);
    assert.equal(report.registryUnits, 462);
    assert.equal(report.releasedRegistryUnits, 451);
    assert.equal(report.registeredSupportingUnits, 248);
    assert.equal(report.registeredSupportingCells, 226);
    assert.equal(report.releasedSupportingUnits, 247);
    assert.equal(report.releasedCells, 226);
    assert.equal(report.anti2PreparedUnits, 72);
    assert.equal(report.anti2NetNewCells, 71);
    assert.equal(report.anti3NetNewCells, 40);
    assert.equal(report.pipelineCells, 324);
    assert.deepEqual(report.alternatives.map(row => row.status), ['withheld', 'released', 'excluded', 'prepared_sibling']);
    assert.ok(report.alternatives.every(row => row.netNewCells === 0));
    assert.deepEqual(report.projection.map(row => row.cumulativeCells), [226, 228, 228, 232, 286, 297, 297, 306, 316, 324]);
    const dauQuan = report.projection[5].units.find(row => row.unitId === 'P2:dau_quan:quan_loc:1');
    assert.ok(dauQuan.extendedBlockers.includes('OD-SRC-TB-01'));
});

test('flags stale digest and duplicated cells in a Q batch', () => {
    const report = auditWithMutation('batch-q1-khong-kiep-j2-cohost/batch.v1.json', doc => {
        doc.candidates.push(structuredClone(doc.candidates[0]));
    });
    assert.equal(report.ok, false);
    for (const code of ['PACKAGE_DIGEST_MISMATCH', 'DUPLICATE_PIPELINE_UNIT', 'DUPLICATE_Q_CELL']) {
        assert.ok(report.errors.some(error => error.code === code), code);
    }
});

test('flags status drift when the excluded Lộc Tồn alternative appears in registry', () => {
    const report = auditWithMutation('v3-release.v1.json', doc => {
        doc.candidates.push({
            candidateId: 'v3u-' + Buffer.from('P2:loc_ton:dien_trach:3').toString('base64url'),
            publication: 'withheld',
        });
    });
    assert.equal(report.ok, false);
    assert.ok(report.errors.some(error => error.code === 'EXCLUDED_SUCCESSOR_IN_REGISTRY'));
});

test('rejects a swapped Lộc Tồn publication even when cell coverage does not move', () => {
    const report = auditWithMutation('v3-release.v1.json', doc => {
        const alternative = n => doc.candidates.find(row =>
            row.candidateId === 'v3u-' + Buffer.from(`P2:loc_ton:dien_trach:${n}`).toString('base64url'));
        const held = alternative(1), released = alternative(2);
        held.publication = 'released';
        held.publicContent = released.publicContent;
        released.publication = 'withheld';
        released.publicContent = null;
    });
    assert.equal(report.releasedCells, 226);
    assert.equal(report.ok, false);
    assert.equal(report.errors.filter(error => error.code === 'LOC_TON_ALTERNATIVE_STATUS_MISMATCH').length, 2);
});

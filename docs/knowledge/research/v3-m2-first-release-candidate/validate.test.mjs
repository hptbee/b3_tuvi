// Packet tests: the committed packet validates, and each guarded property fails when corrupted in memory.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, checkSource, checkCandidate, checkScenarios, readHere, readRepo, J2, INTERNAL_VOCABULARY } from './validate.mjs';

const candidate = () => structuredClone(readHere('candidate.proposed.json'));
const scenarios = () => structuredClone(readHere('scenarios.json'));

test('committed packet validates with zero problems', () => {
    assert.deepEqual(validate(), []);
});

test('a changed source line fails the source check', () => {
    const read = (p) => (p === J2 ? readRepo(p).replace('七殺破軍同身心不得靜守', '七殺破軍同身心得靜守') : readRepo(p));
    assert.ok(checkSource(read).length > 0);
});

test('proposed text with internal vocabulary or a dropped disjunction fails', () => {
    for (const mutate of [
        (c) => { c.proposedEditorial.cautionVi = 'Hồ sơ giữ sắc thái MIXED của đơn vị nguồn.'; },
        (c) => { c.proposedEditorial.conditionVi = 'Vũ Khúc ở Thiên Di đồng cung Thất Sát.'; },
        (c) => { c.proposedEditorial.detailVi = 'Không có vế cuối.'; }
    ]) {
        const c = candidate(); mutate(c);
        assert.ok(checkCandidate(c).length > 0);
    }
    assert.ok(INTERNAL_VOCABULARY.test('đề xuất này ra xét'));
});

test('claiming review, authorization or canonical status fails', () => {
    for (const mutate of [(c) => { c.registeredReviewCompleted = true; }, (c) => { c.publicationAuthorized = true; }, (c) => { c.status = 'CANONICAL'; }, (c) => { c.source.rights = 'CLEARED'; }]) {
        const c = candidate(); mutate(c);
        assert.ok(checkCandidate(c).length > 0);
    }
});

test('a tampered would-be digest or sentence map fails', () => {
    const a = candidate(); a.wouldBeDigest.contentDigest = '0'.repeat(64); assert.ok(checkCandidate(a).length > 0);
    const b = candidate(); b.sentenceMap[0].textVi += ' Thêm.'; assert.ok(checkCandidate(b).length > 0);
    const d = candidate(); d.sentenceMap[0].sourceIds = ['INVENTED']; assert.ok(checkCandidate(d).length > 0);
});

test('an uncertain date expected to release, or a negative expected to release, fails', () => {
    const a = scenarios(); a.scenarios.find((x) => x.id === 'U1-1967-UNCERTAIN-POSITIVE').expectedGatewayAfterM2Prerequisite = 'released';
    assert.ok(checkScenarios(a).length > 0);
    const b = scenarios(); b.scenarios.find((x) => x.id === 'N3-VK-SOLO').expectedGatewayAfterM2Prerequisite = 'released';
    assert.ok(checkScenarios(b).length > 0);
    const c = scenarios(); c.scenarios = c.scenarios.filter((x) => !x.observedFacts?.thienDiMain.includes('pha_quan') || x.kind !== 'positive');
    assert.ok(checkScenarios(c).length > 0);
});

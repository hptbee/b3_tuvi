import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validate } from './validate-v3-rulings.mjs';
import { HERE } from './build.mjs';

const json = (f) => JSON.parse(readFileSync(join(HERE, f), 'utf8'));

test('the committed packet validates (registries current, references resolve, migration checks pass)', () => {
    assert.deepEqual(validate(), []);
});

test('an unknown convention in a rule class is refused (never a default)', () => {
    const rc = json('rule-classes.json');
    rc.classes[0].conventions = ['NO-SUCH-CONVENTION'];
    assert.match(validate({ ruleClassesDoc: rc }).join('\n'), /unknown convention NO-SUCH-CONVENTION/);
});

test('a convention citing a dispute that SPECS does not record is refused', () => {
    const cv = json('conventions.json');
    cv.conventions.find((c) => c.id === 'DSP-59').evidence.disputes.push('DSP-999');
    assert.match(validate({ conventionsDoc: cv }).join('\n'), /DSP-999 not in SPECS/);
});

test('an alternative with an undefined rewrite type is refused', () => {
    const cv = json('conventions.json');
    cv.conventions.find((c) => c.id === 'DSP-12').alternatives[0].rewrite = 'INVENTED_REWRITE';
    assert.match(validate({ conventionsDoc: cv }).join('\n'), /unknown rewrite INVENTED_REWRITE/);
});

test('Reference Chart 001 decisiveness evidence: DSP-59 for both Thiên Phủ/Mệnh matches, DSP-64 only for the zone-unstated one, none computable for the others', () => {
    const d = json('ref001-decisiveness.json');
    const by = Object.fromEntries(d.matches.map((m) => [m.unit, [...m.decisiveConventions].sort()]));
    assert.deepEqual(by['CSI-v1-thien_phu-menh-12'], ['DSP-59']);
    assert.deepEqual(by['CSI-v2-thien_phu-menh-01'], ['DSP-59', 'DSP-64']);
    for (const id of ['CSI-v1-tu_vi-phu_the-05', 'CSI-v1-tu_vi-phu_the-06', 'CSI-v2-thien_dong-no_boc-04', 'CSI-v2-thien_dong-no_boc-10']) assert.deepEqual(by[id], [], id);
    assert.equal(d.summary.candidates, 242);
    assert.deepEqual(d.summary.profileCrossCheckMismatches, []);
});

test('Reference Chart 001: SCOPE-1 decides the co-hosted solo openings, B3-ADJ-v1-016 the opposite-palace tail (review H2, H3)', () => {
    const d = json('ref001-decisiveness.json');
    const by = Object.fromEntries(d.allResults.map((r) => [r.unit, r]));
    for (const id of ['CSI-v1-tu_vi-phu_the-01', 'CSI-v2-thien_dong-no_boc-01']) assert.deepEqual([by[id].baseline, by[id].decisiveConventions], ['NO_MATCH', ['SCOPE-1']], id);
    assert.deepEqual([by['CSI-v1-tu_vi-phu_the-09'].baseline, by['CSI-v1-tu_vi-phu_the-09'].decisiveConventions], ['NO_MATCH', ['B3-ADJ-v1-016']]);
});

test('a brightness leaf without its school tag is refused', () => {
    const n = json('node-origins.json');
    const leaf = n.units.flatMap((u) => u.nodes).find((x) => x.op === 'brightness');
    assert.ok(leaf && leaf.origin === 'SCHOOL_RULE' && leaf.conventions.includes('SCH.BRIGHTNESS'));
});

test('no relation is asserted from valence alone: lint-driven pairs stay UNVERIFIED_LINT or disjoint', () => {
    const r = json('relations.json');
    for (const x of r.relations.filter((x) => x.source === 'conflictDisputes' && x.lintDriven !== undefined)) assert.notEqual(x.type, 'contradicts', `${x.left} | ${x.right}`);
    assert.ok(r.relations.filter((x) => x.status === 'UNVERIFIED_LINT').every((x) => x.peerEffect === 'LIVE_PEER'), 'unruled pairs stay fail-closed');
});

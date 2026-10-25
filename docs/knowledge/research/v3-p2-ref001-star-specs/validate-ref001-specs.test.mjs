import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validate } from './validate-ref001-specs.mjs';
import { HERE } from './build-specs.mjs';
import { UNITS, SECTIONS } from './units.mjs';

const json = (f) => JSON.parse(readFileSync(join(HERE, f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));

test('the committed packet validates: specs current, every unit and witness verified on the engine', () => {
    assert.deepEqual(validate(), []);
});

test('a clause that is not a literal substring of its J2 line is refused', () => {
    const units = clone(UNITS); units[0].clause = '破軍男女俱克別聚主生離不見';
    assert.match(validate({ buildOptions: { units, sections: SECTIONS } }).join('\n'), /clause is not a substring of J2:591/);
});

test('an unresolved placeholder outside any convention is refused (never a default origin)', () => {
    const units = clone(UNITS); const u = units.find((x) => x.unitId === 'P2:thai_duong:tat_ach:3'); u.conventions = [];
    assert.match(validate({ buildOptions: { units, sections: SECTIONS } }).join('\n'), /placeholder at condition \$\.items\[1\]\.items\[1\] outside any convention/);
});

test('an unknown convention id is refused', () => {
    const units = clone(UNITS); units[0].conventions = [{ id: 'NO-SUCH', side: 'condition', path: '$.items[1]' }];
    assert.match(validate({ buildOptions: { units, sections: SECTIONS } }).join('\n'), /unknown convention NO-SUCH/);
});

test('engine evidence for other specs, a mismatch or a failed witness is refused', () => {
    const v = json('ref001-verification.json');
    const stale = clone(v); stale.summary.specsSha256 = '0'.repeat(64);
    assert.match(validate({ verificationDoc: stale }).join('\n'), /produced for other specs/);
    const bad = clone(v); bad.summary.witnessFailures = 1; bad.rows[0].witnesses[0].ok = false;
    assert.match(validate({ verificationDoc: bad }).join('\n'), /witness\(es\) failed/);
});

test('Reference Chart 001: the escalated and convention-dependent results the P1 rulings state', () => {
    const v = new Map(json('ref001-verification.json').rows.map((r) => [r.unitId, r.observed]));
    assert.deepEqual(v.get('CSI-v1-tu_vi-phu_the-05'), { result: 'CONTESTED', decisive: [] });
    assert.deepEqual(v.get('P2:pha_quan:phu_the:1'), { result: 'UNRESOLVED', decisive: ['SCOPE-1'] });
    assert.deepEqual(v.get('P2:thien_tuong:quan_loc:1a'), { result: 'EXCLUDED', decisive: ['EX-1'] });
    assert.deepEqual(v.get('P2:that_sat:thien_di:2'), { result: 'APPLIES_UNDER_CONVENTION', decisive: ['B3-ADJ-v1-016'] });
    assert.deepEqual(v.get('P2:liem_trinh:phuc_duc:2'), { result: 'DOES_NOT_APPLY', decisive: ['EX-1'] }); // pair-level 再加 (J2:606, 608, 612)
    assert.deepEqual(v.get('P2S:thien_viet:tai_bach:1'), { result: 'APPLIES', decisive: [] }); // 魁鉞: either star (J2:598, 631)
    assert.deepEqual(v.get('P2:thien_co:tu_tuc:4a'), { result: 'DOES_NOT_APPLY', decisive: [] }); // RB-607: unreachable as written
    assert.deepEqual(v.get('interp-quanshu-no-boc-thien-luong-host'), { result: 'APPLIES_UNDER_CONVENTION', decisive: ['SCOPE-1'] });
});

test('registry alternatives are applied, not only hand-written ones (review: EX-1 NO_TAIL)', () => {
    const v = new Map(json('ref001-verification.json').rows.map((r) => [r.unitId, r.observed]));
    assert.deepEqual(v.get('P2S:van_xuong:tat_ach:3'), { result: 'EXCLUDED', decisive: ['EX-1'] });
    assert.deepEqual(v.get('P2S:ta_phu:tai_bach:1'), { result: 'EXCLUDED', decisive: ['DSP-12', 'EX-1'] });
    const s = json('star-specs.json').units.find((u) => u.unitId === 'P2S:van_xuong:tat_ach:3');
    assert.ok(s.alternatives.some((a) => a.convention === 'EX-1' && a.alternative.startsWith('NO_TAIL')));
});

test('an ambiguous SPECS anchor is resolved by the co-host and disclosed (final review M2); bare 耗 stays open (M1)', () => {
    const d = json('star-specs.json');
    assert.equal(d.units.find((u) => u.unitId === 'CSI-v1-tu_vi-phu_the-02').clause, '天府同諧老');
    assert.ok(d.specsFindings.some((f) => f.unitId === 'CSI-v1-tu_vi-phu_the-02'));
    assert.ok(!JSON.stringify(d.units.filter((u) => u.unitId.startsWith('P2S:ta_phu')).map((u) => [u.condition, u.exclusion])).includes('dai_hao'));
});

test('an APPLIES_UNDER_CONVENTION witness without a decisive set is refused', () => {
    const units = clone(UNITS); const u = units.find((x) => x.unitId === 'P2:that_sat:thien_di:4'); delete u.witnesses[0].decisive;
    assert.match(validate({ buildOptions: { units, sections: SECTIONS } }).join('\n'), /must state its decisive set/);
});

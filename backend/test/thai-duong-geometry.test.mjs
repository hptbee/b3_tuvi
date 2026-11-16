import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { cleanStarName } from '../src/engine/starNames.js';
import { castChart, chartFacts, verifyWitnesses } from '../../docs/knowledge/research/v3-m3-menh-wave2c-units/tools/eval-lib.mjs';

const packet = JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-m3-menh-wave2c-units/wave2c-units.json', import.meta.url), 'utf8'));
const unit = packet.units.find((u) => u.unitId === 'M3:menh:thai_duong:02a');

test('Thái Dương Mão is co-hosted across all twelve engine ring positions', () => {
    assert.deepEqual(unit.brightnessProjection[0].match, ['Mão']);
    assert.deepEqual(unit.brightnessProjection[0].pending, []);
    const positions = new Set();
    let sunAtMao = 0;
    // Mệnh is Mão for month 2, hour 1. Vary stem and lunar day to cover all
    // twelve possible Tử Vi ring positions, which determine both major-star rings.
    for (let stem = 0; stem < 10; stem++) for (let day = 1; day <= 30; day++) {
        const { menh, boxes } = calculateTuVi(stem, 1, day, 2, 1, 1);
        assert.equal(menh, 4);
        for (let pos = 1; pos <= 12; pos++) {
            if (boxes[pos].majorStars.map(cleanStarName).includes('Tử Vi')) positions.add(pos);
        }
        const hosts = boxes[4].majorStars.map(cleanStarName);
        if (hosts.includes('Thái Dương')) {
            sunAtMao++;
            assert.ok(hosts.includes('Thiên Lương'), `stem=${stem}, day=${day}`);
        }
    }
    assert.equal(positions.size, 12);
    assert.ok(sunAtMao > 0);
});

test('real cast remains unresolved on co-host scope, not a solo positive', () => {
    const input = { day: 19, month: 11, year: 2007, hour: 16, gender: 1 };
    const fixture = unit.witnesses.find((w) => w.id === 'positive');
    assert.ok(fixture);
    assert.deepEqual(fixture.cast, input);
    const { chart, hourBranch } = castChart(fixture.cast);
    const facts = chartFacts(chart, hourBranch);
    assert.equal(facts.menhBranch, 'Mão');
    assert.deepEqual(facts.menhMain, ['thai_duong', 'thien_luong']);
    const result = verifyWitnesses({ ...packet, units: [unit] });
    assert.equal(result.summary.failures, 0);
    const witness = result.rows[0].witnesses.find((w) => w.id === 'positive');
    assert.equal(witness.observed, 'UNRESOLVED');
    assert.deepEqual(witness.decisive, ['SCOPE-1']);
    assert.equal(witness.alternativeResults['SCOPE-1/REPLACE@condition:$.items[1]'], 'DOES_NOT_APPLY');
});

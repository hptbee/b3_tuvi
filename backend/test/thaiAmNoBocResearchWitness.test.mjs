// Intrinsic research witnesses only: this does not establish runtime authority or editorial readiness.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { castChart } from '../../docs/knowledge/research/v3-p2-ref001-star-specs/tools/verify-lib.mjs';
import { prepareP2Chart } from '../src/knowledge/semantics/interpretationV3/p2Report.js';
import { evaluateUnboundV3Condition } from '../src/knowledge/semantics/interpretationV3/applicability.js';

const packet = JSON.parse(readFileSync(new URL('../../docs/engineering/release-preparation/nod-wave-units/no-boc-thai-am-nod.json', import.meta.url), 'utf8'));
const unit = packet.units.find((item) => item.unitId === 'P2:thai_am:no_boc:1');

for (const [name, input, exclusion] of [
    ['masked formation uncertainty', { day: 15, month: 3, year: 1962, hour: 12, gender: 1 }, 'NO_MATCH'],
    ['decisive formation uncertainty', { day: 15, month: 1, year: 1960, hour: 8, gender: 1 }, 'UNRESOLVED'],
]) {
    test(`Thái Âm Nô Bộc engine cast: ${name}`, () => {
        const chart = prepareP2Chart(castChart(input));
        assert.equal(chart.valid, true);
        const condition = evaluateUnboundV3Condition(unit.condition, chart.handle, 'condition');
        const result = evaluateUnboundV3Condition(unit.exclusion, chart.handle, 'exclusion');
        assert.equal(condition.status, 'MATCH');
        assert.equal(result.status, exclusion);
        const status = (path) => result.trace.find((node) => node.path === path)?.status;
        assert.equal(status('$.items[0].items[1]'), 'UNRESOLVED');
        assert.equal(status('$.items[1].items[1]'), 'UNRESOLVED');
        if (exclusion === 'NO_MATCH') {
            assert.equal(status('$.items[0]'), 'NO_MATCH');
            assert.equal(status('$.items[1]'), 'NO_MATCH');
        } else {
            // The ninth marker in the source packet is Linh Tinh.
            assert.equal(unit.exclusion.items[0].items[0].items[8].starId, 'linh_tinh');
            assert.equal(status('$.items[0].items[0].items[8]'), 'MATCH');
            assert.equal(status('$.items[0]'), 'UNRESOLVED');
        }
    });
}

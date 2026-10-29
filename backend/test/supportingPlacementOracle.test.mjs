// Source-comparative fixtures: independently transcribed rules, not engine tables.
// Sources and qualifications: docs/engineering/TEST_FIXTURES.md, supporting placement entry.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import pins from './fixtures/supportingPlacementSourcePins.json' with { type: 'json' };
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { findStarOnChart } from '../src/engine/starNames.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';

const wrap = n => ((n - 1) % 12 + 12) % 12 + 1;
const chart = (stem, year, day = 1, month = 1, hour = 1, leap = false) =>
    calculateTuVi(stem, year, day, month, hour, 1, leap);
function at(c, name, expected, context) {
    assert.deepEqual(findStarOnChart(c.boxes, name).map(hit => hit.index), [wrap(expected)], `${name}: ${context}`);
}

test('source excerpts remain bound to the independently frozen line spans', () => {
    for (const pin of pins.pins) {
        const content = readFileSync(new URL(`../../${pin.path}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
        const excerpt = content.split('\n').slice(pin.lines[0] - 1, pin.lines[1]).join('\n');
        assert.equal(createHash('sha256').update(excerpt).digest('hex'), pin.lfSha256, pin.id);
    }
});

test('year-branch placements follow the cited source rules over all twelve branches', () => {
    const groups = [ [[12,1,2],3,11], [[3,4,5],6,2], [[6,7,8],9,5], [[9,10,11],12,8] ];
    for (let y = 1; y <= 12; y++) {
        const c = chart((y - 1) % 2, y);
        const [, co, qua] = groups.find(([years]) => years.includes(y));
        for (const [name, pos] of Object.entries({ 'Hồng Loan': 4-(y-1), 'Thiên Khốc': 7-(y-1),
            'Thiên Hư': 7+y-1, 'Giải Thần': 11-(y-1), 'Cô Thần': co, 'Quả Tú': qua })) at(c, name, pos, `year=${y}`);
    }
});

test('stem placements compare with separately transcribed source rows', () => {
    const quan = [8,5,6,3,4,10,12,10,11,7];
    const phuc = [10,9,1,12,4,3,7,6,7,6];
    const loc = [3,4,6,7,6,7,9,10,12,1];
    for (let stem = 0; stem < 10; stem++) {
        const c = chart(stem, stem % 2 + 1);
        at(c, 'Thiên Quan', quan[stem], `stem=${stem}`);
        at(c, 'Thiên Phúc', phuc[stem], `stem=${stem}`);
        at(c, 'Quốc Ấn', loc[stem] + 8, `stem=${stem}`);
    }
});

test('month, day and hour counts include wraparound and both ends', () => {
    for (let m = 1; m <= 12; m++) for (const d of [1,2,15,16,29,30]) for (let h = 1; h <= 12; h++) {
        const y = 1, c = chart(0, y, d, m, h);
        const desc = `month=${m} day=${d} hour=${h}`;
        at(c, 'Tam Thai', 5+m-1+d-1, desc);
        at(c, 'Bát Tọa', 11-(m-1)-(d-1), desc);
        at(c, 'Ân Quang', 11-(h-1)+d-2, desc);
        at(c, 'Đẩu Quân', y-(m-1)+(h-1), desc);
        // Month one begins at Dần; count hour backward for Mệnh, forward for Thân.
        const menh = 3+(m-1)-(h-1), than = 3+(m-1)+(h-1);
        at(c, 'Thiên Tài', menh+y-1, desc);
        at(c, 'Thiên Thọ', than+y-1, desc);
        at(c, 'Thiên Thương', menh+5, desc);
        at(c, 'Thiên Sứ', menh+7, desc);
    }
});

test('Tài and Thọ traverse every birth-year branch from Mệnh and Thân', () => {
    for (let y = 1; y <= 12; y++) {
        const c = chart((y-1)%2, y, 8, 5, 12);
        at(c, 'Thiên Tài', 3+4-11+y-1, `year=${y}`);
        at(c, 'Thiên Thọ', 3+4+11+y-1, `year=${y}`);
        at(c, 'Đẩu Quân', y-4+11, `year=${y} month=5 hour=12`);
    }
});

test('documented leap-month day 15 convention feeds month-dependent placements', () => {
    for (const [month, day, effective] of [[2,14,2],[2,15,3],[2,16,3],[12,14,12],[12,15,1],[12,16,1]]) {
        const c = chart(0, 1, day, month, 1, true);
        const desc = `leap month=${month} day=${day}`;
        at(c, 'Tam Thai', 5+effective-1+day-1, desc);
        at(c, 'Bát Tọa', 11-(effective-1)-(day-1), desc);
        at(c, 'Đẩu Quân', 1-(effective-1), desc);
    }
});

test('normalization preserves a source-derived placement and palace identities', () => {
    const c = chart(0, 1, 1, 1, 1);
    const normalized = normalizeChart({ tuviInfo: c, lunarInfo: { canIndex: 0, chiIndex: 1 } });
    for (const [id, branch, functionId] of [['hong_loan',4,null], ['thien_thuong',8,'no_boc'], ['thien_su',10,'tat_ach']]) {
        const matches = normalized.palaces.flatMap(p => p.stars.filter(s => s.starId === id).map(() => ({ branch: p.branchId, functionId: p.functionId })));
        assert.equal(matches.length, 1, id);
        assert.equal(matches[0].branch, branch, id);
        if (functionId) assert.equal(matches[0].functionId, functionId, id);
    }
});

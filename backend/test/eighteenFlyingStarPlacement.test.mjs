// Research-only structural comparison; no interpretation, authority or release.
// Source transcription, 卷一: 凶十八星於十二宮歌 / 起天杖例, lines 319–345:
// https://zh.wikisource.org/wiki/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8
// The transcription and historical edition have not been authenticated.
import test from 'node:test';
import assert from 'node:assert/strict';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';

// One-based branch IDs: 子=1, 丑=2, ..., 亥=12. Only ordinary months
// are covered; the source-to-B3 leap-month convention is unresolved.
const wrapBranch = (n) => ((n - 1 + 120) % 12) + 1;
const yaoExpected = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1];
const yiExpected = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

function transcriptionPlacements(ordinaryLunarMonth) {
    if (!Number.isInteger(ordinaryLunarMonth) || ordinaryLunarMonth < 1 || ordinaryLunarMonth > 12) {
        throw new RangeError('ordinary lunar month must be 1..12');
    }
    // 姚 begins at 丑 and proceeds forward. 杖 begins at 子 and proceeds
    // backward; 異 is placed one branch further backward from 杖.
    const yao = wrapBranch(2 + ordinaryLunarMonth - 1);
    const zhang = wrapBranch(1 - (ordinaryLunarMonth - 1));
    return Object.freeze({ yao, yi: wrapBranch(zhang - 1) });
}

test('transcription geometry has a twelve-month table with two coincidences only', () => {
    const coincidences = [];
    for (let month = 1; month <= 12; month++) {
        const { yao, yi } = transcriptionPlacements(month);
        assert.equal(yao, yaoExpected[month - 1], `Yao month ${month}`);
        assert.equal(yi, yiExpected[month - 1], `Yi month ${month}`);
        if (yao === yi) coincidences.push(month);
    }
    assert.deepEqual(coincidences, [6, 12]);
    for (const invalid of [0, 13, -1, 1.5, NaN, '1', null, undefined]) {
        assert.throws(() => transcriptionPlacements(invalid), RangeError);
    }
});

test('ordinary-month real casts compare B3 Thien Dieu branch with transcribed Yao', () => {
    for (let index = 0; index < 12; index++) {
        const date = new Date(Date.UTC(1984, index + 1, 15));
        for (const [hour, gender] of [[12, 1], [1, -1]]) {
            const birth = { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: 15, hour, gender };
            const { normalizedChart: chart, calendar } = castLocalChart(birth);
            assert.equal(calendar.certainty, 'COMPUTED');
            assert.equal(chart.lunar.isLeapMonth, false);
            assert.equal(chart.lunar.lunarMonth, index + 1);
            const matching = chart.palaces.filter((palace) => palace.stars.some((star) => star.starId === 'thien_dieu'));
            assert.equal(matching.length, 1);
            assert.equal(matching[0].branchId, yaoExpected[index]);
        }
    }
    const first = castLocalChart({ year: 1984, month: 2, day: 15, hour: 12, gender: 1 }).normalizedChart;
    assert.equal(first.palaces.find((p) => p.stars.some((s) => s.starId === 'thien_dieu')).functionId, 'no_boc');
    // This B3 witness does not establish that the historical palace system,
    // star identities, or the 姚異 text's conditions match the modern system.
    // In particular, historical 天異 is not assumed to be B3 天醫. School,
    // identity, palace equivalence, conditions, authentication and rights
    // remain unresolved; the research records remain WITHHELD.
});

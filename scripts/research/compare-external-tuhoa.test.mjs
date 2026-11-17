import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, parseUpstream } from './compare-external-tuhoa.mjs';

const row = (i) => `  ${i}: ['廉贞', '破军', '武曲', '太阳'], // stem`;
const table = (lines) => `export const SI_HUA_TABLE: Record<number, [string, string, string, string]> = {\n${lines.join('\n')}\n};`;
const stems = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const slots = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'];
const profile = () => ({ stems, slots, profiles: [{ profileId: 'RUNTIME_ENGINE', rows: Object.fromEntries(stems.map((stem) => [stem, ['liem_trinh', 'pha_quan', 'vu_khuc', 'thai_duong']])) }] });
const engine = () => Object.fromEntries(stems.map((_, i) => [i, ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương']]));

test('compares all forty entries and detects an engine discrepancy', () => {
    const rows = parseUpstream(table(stems.map((_, i) => row(i))));
    assert.deepEqual(compare(rows, profile(), engine()), { compared: 40, differences: [] });
    const changed = engine(); changed[6][2] = 'Thái Âm';
    assert.deepEqual(compare(rows, profile(), changed).differences, [{ stem: 'Canh', slot: 'hoa_khoa', upstream: 'vu_khuc', profile: 'vu_khuc', engine: 'thai_am' }]);
});

test('refuses malformed upstream and reordered B3 semantics', () => {
    assert.throws(() => parseUpstream(table([...stems.map((_, i) => row(i)), row(1)])), /Unexpected table row/);
    assert.throws(() => parseUpstream(table(stems.map((_, i) => i === 0 ? `0: ['未知', '破军', '武曲', '太阳'],` : row(i)))), /Unknown or malformed/);
    const changed = profile(); changed.slots = [...slots].reverse();
    assert.throws(() => compare(parseUpstream(table(stems.map((_, i) => row(i)))), changed, engine()), /slot order/);
});

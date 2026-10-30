import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import shipped from '../src/knowledge/tuHoa/profiles.v1.json' with { type: 'json' };
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS, tuHoaCarrier, validateTuHoaProfileSet } from '../src/knowledge/tuHoa/tuHoaProfiles.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const readLf = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replaceAll('\r\n', '\n');
const sha = (t) => createHash('sha256').update(t).digest('hex');
const PACKET_PATH = 'docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json';
const packet = JSON.parse(readLf(PACKET_PATH));
const WITNESS = {
    'quanshu-ming-w1-ai': 'MING_W1_AI',
    'quanshu-qing-ws2': 'QING_WS2',
    't1-tan-bien-8-23': 'T1_TANBIEN',
    'iztro-nanpai-2f00e2ab': 'IZTRO_DOC'
};
const RESEARCH = Object.keys(WITNESS);
const lineOf = (rel, n) => readLf(rel).split('\n')[n - 1];
const lineHash = (rel, n) => sha(lineOf(rel, n) + '\n');
const contentHash = (rows) => sha(JSON.stringify(TU_HOA_STEMS.map((st) => [st, rows[st]])));

test('packet is pinned and carries no adoption', () => {
    assert.equal(sha(readLf(PACKET_PATH)), shipped.evidencePacket.lfSha256);
    assert.equal(packet.status.decision, 'NO_ADOPTION');
    assert.equal(packet.cells.length, 40);
});

test('every witness line hash is recomputed from the docs bytes', () => {
    for (const cell of packet.cells) {
        for (const [witness, src] of Object.entries(cell.sources)) {
            assert.equal(lineHash(src.path, src.line), src.lineSha256, `${cell.cellId} ${witness} line hash`);
            assert.ok(lineOf(src.path, src.line).includes(src.raw), `${cell.cellId} ${witness} line contains raw ${src.raw}`);
        }
    }
    // Token position: within the stem's own row segment the four raw tokens appear in slot order.
    const HAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    for (const cell of packet.cells) {
        for (const [witness, src] of Object.entries(cell.sources)) {
            const line = lineOf(src.path, src.line);
            const marker = witness === 'T1_TANBIEN' ? (cell.stemVi === 'Quý' ? 'Qúy' : cell.stemVi) : cell.stemHan; // the T1 file prints Qúy
            const others = witness === 'T1_TANBIEN' ? TU_HOA_STEMS.map((x) => (x === 'Quý' ? 'Qúy' : x)).filter((x) => x !== marker) : HAN.filter((x) => x !== cell.stemHan);
            let start = line.indexOf(marker);
            let end = line.length;
            if (start >= 0) {
                for (const o of others) {
                    const j = line.indexOf(o, start + marker.length);
                    if (j >= 0 && j < end) end = j;
                }
            } else {
                assert.equal(witness, 'IZTRO_CODE', `${cell.cellId} ${witness} stem marker missing in line`);
                start = 0;
            }
            const segment = line.slice(start, end);
            const raws = TU_HOA_SLOTS.map((slot) => packet.cells.find((c) => c.stemVi === cell.stemVi && c.slot === slot).sources[witness].raw);
            let at = 0;
            for (const [k, raw] of raws.entries()) {
                const j = segment.indexOf(raw, at);
                assert.ok(j >= 0, `${cell.cellId} ${witness} slot ${TU_HOA_SLOTS[k]} token ${raw} not in order within row segment "${segment}"`);
                at = j + raw.length;
            }
        }
    }
    for (const p of shipped.profiles.filter((q) => q.profileId !== 'RUNTIME_ENGINE')) {
        for (const st of TU_HOA_STEMS) {
            const t = p.trace.rowLines[st];
            assert.equal(lineHash(t.path, t.line), t.lineSha256, `${p.profileId} ${st} trace line hash`);
        }
    }
});

test('every trace pins the packet and the engine table', () => {
    for (const p of shipped.profiles) {
        assert.equal(p.trace.lfSha256, p.profileId === 'RUNTIME_ENGINE' ? packet.inputs.find((i) => i.key === 'runtime').sha256 : shipped.evidencePacket.lfSha256, p.profileId);
    }
});

test('40 cells per research profile equal the packet witness column', () => {
    for (const id of RESEARCH) {
        for (const cell of packet.cells) {
            const expected = cell.sources[WITNESS[id]].starId;
            assert.equal(tuHoaCarrier(id, cell.stemIndex, cell.slot), expected, `${id} ${cell.cellId}`);
            if (id === 'iztro-nanpai-2f00e2ab') {
                assert.equal(cell.sources.IZTRO_CODE.starId, tuHoaCarrier(id, cell.stemIndex, cell.slot), `iztro code ${cell.cellId}`);
            }
        }
    }
});

test('independent literal anchors for the four disputed cells and two invariant rows', () => {
    const ORDER = ['quanshu-ming-w1-ai', 'quanshu-qing-ws2', 't1-tan-bien-8-23', 'iztro-nanpai-2f00e2ab', 'RUNTIME_ENGINE'];
    assert.deepEqual([...TU_HOA_PROFILE_IDS], ORDER);
    const anchors = [
        [6, 'hoa_khoa', ['thien_dong', 'thai_am', 'thai_am', 'thai_am', 'thai_am']],
        [6, 'hoa_ky', ['thien_tuong', 'thien_dong', 'thien_dong', 'thien_dong', 'thien_dong']],
        [7, 'hoa_quyen', ['thai_duong', 'thai_duong', 'thien_luong', 'thai_duong', 'thai_duong']],
        [8, 'hoa_khoa', ['thien_phu', 'thien_phu', 'ta_phu', 'ta_phu', 'ta_phu']]
    ];
    for (const [stem, slot, values] of anchors) {
        ORDER.forEach((id, i) => assert.equal(tuHoaCarrier(id, stem, slot), values[i], `${TU_HOA_STEMS[stem]}:${slot} ${id}`));
    }
    for (const id of ORDER) {
        assert.deepEqual(TU_HOA_SLOTS.map((s) => tuHoaCarrier(id, 0, s)), ['liem_trinh', 'pha_quan', 'vu_khuc', 'thai_duong'], id + ' Giáp');
        assert.deepEqual(TU_HOA_SLOTS.map((s) => tuHoaCarrier(id, 4, s)), ['tham_lang', 'thai_am', 'huu_bat', 'thien_co'], id + ' Mậu');
    }
});

test('agreement structure: exactly 4 differing cells, 7 invariant stems', () => {
    const differing = [];
    const variantStems = new Set();
    TU_HOA_STEMS.forEach((st, si) => TU_HOA_SLOTS.forEach((slot) => {
        const values = new Set(TU_HOA_PROFILE_IDS.map((id) => tuHoaCarrier(id, si, slot)));
        if (values.size > 1) { differing.push(`${st}:${slot}`); variantStems.add(st); }
    }));
    assert.deepEqual(differing.sort(), ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Nhâm:hoa_khoa', 'Tân:hoa_quyen']);
    const invariant = TU_HOA_STEMS.filter((st) => !variantStems.has(st));
    assert.deepEqual(invariant, ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Quý']);
});

test('no cross-profile contamination: every single-cell hybrid is rejected (stored hash unchanged, and hash recomputed)', () => {
    const registered = new Set(shipped.profiles.map((p) => p.contentSha256));
    for (const id of RESEARCH) {
        const base = shipped.profiles.find((p) => p.profileId === id);
        TU_HOA_STEMS.forEach((st, si) => TU_HOA_SLOTS.forEach((slot, ci) => {
            for (const other of TU_HOA_PROFILE_IDS) {
                const donor = tuHoaCarrier(other, si, slot);
                if (donor === base.rows[st][ci]) continue;
                const rows = structuredClone(base.rows);
                rows[st][ci] = donor;
                // A donor already present in the same row would be caught by ROW_DISTINCT first; the hash is still checked.
                // A swap can reproduce another registered complete profile (e.g. Qing with Nhâm Khoa = ta_phu is the iztro table).
                // That is then a whole registered profile, not a hybrid: the hash must match it cell for cell.
                const h = contentHash(rows);
                if (registered.has(h)) {
                    const twin = shipped.profiles.find((p) => p.contentSha256 === h);
                    assert.deepEqual(rows, twin.rows, `hash collision with ${twin.profileId} without equal rows`);
                    assert.notEqual(twin.profileId, id);
                }
                const data = structuredClone(shipped);
                data.profiles.find((p) => p.profileId === id).rows = rows;
                const r = validateTuHoaProfileSet(data);
                assert.equal(r.ok, false, `hybrid ${id} + ${other} ${st}:${slot} accepted`);
                assert.ok(r.errors.some((e) => e.startsWith('CONTENT_HASH')), `hybrid ${id} + ${other} ${st}:${slot} not rejected by hash`);
                // Recomputed hash: self-consistent, so only the pinned packet hash can reject it.
                const data2 = structuredClone(data);
                data2.profiles.find((p) => p.profileId === id).contentSha256 = h;
                const r2 = validateTuHoaProfileSet(data2);
                assert.equal(r2.ok, false, `hybrid ${id} + ${other} ${st}:${slot} with recomputed hash accepted`);
                assert.ok(r2.errors.some((e) => e.startsWith('PINNED_HASH')), `hybrid ${id} + ${other} ${st}:${slot} not rejected by pinned hash`);
            }
        }));
    }
});

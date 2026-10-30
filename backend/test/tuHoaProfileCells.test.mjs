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
    for (const p of shipped.profiles.filter((q) => q.profileId !== 'RUNTIME_ENGINE')) {
        for (const st of TU_HOA_STEMS) {
            const t = p.trace.rowLines[st];
            assert.equal(lineHash(t.path, t.line), t.lineSha256, `${p.profileId} ${st} trace line hash`);
        }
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

test('no cross-profile contamination: every hybrid has a new hash and is rejected', () => {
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
            }
        }));
    }
});

import { describe, it, expect } from 'vitest';
import {
  buildFormationLayerModel,
  formationPeerDedupeKey,
  resolveFormationLifecycle,
} from './readingLayers.js';

const CLEAN_LIFECYCLE = Object.freeze({
  thanhCach: 'SOURCE_BACKED',
  phaCach: 'UNRESOLVED',
  bienCach: 'UNRESOLVED',
  cuuGiai: 'UNRESOLVED',
});

function makePeerItem({
  starId,
  palace = 'menh',
  formationId,
  formationName,
  polarity = 'favourable',
  lifecycle = CLEAN_LIFECYCLE,
}) {
  return {
    regime: 'formation_peer',
    starId,
    palace,
    formationId,
    formationName,
    polarity,
    lifecycle,
    applicability: 'APPLIES',
    paragraphs: [`Synthetic released prose for ${formationId} (${polarity})`],
  };
}

describe('Wave 8C formationLayerModel determinism, contrary-polarity preservation, and 7-formation lifecycle badges', () => {
  it('formationPeerDedupeKey includes polarity when present without collapsing contrary readings and stays backward-compatible when omitted', () => {
    expect(formationPeerDedupeKey('menh', { formationId: 'cu-nhat-dong-cung' }))
      .toBe(JSON.stringify(['menh', 'id', 'cu-nhat-dong-cung']));

    const favKey = formationPeerDedupeKey('menh', {
      formationId: 'nhat-le-trung-thien',
      polarity: 'favourable',
    });
    const unfavKey = formationPeerDedupeKey('menh', {
      formationId: 'nhat-le-trung-thien',
      polarity: 'unfavourable',
    });
    expect(favKey).toBe(JSON.stringify(['menh', 'id', 'nhat-le-trung-thien', 'favourable']));
    expect(unfavKey).toBe(JSON.stringify(['menh', 'id', 'nhat-le-trung-thien', 'unfavourable']));
    expect(favKey).not.toBe(unfavKey);

    const legacyFav = formationPeerDedupeKey('menh', {
      formationName: 'Legacy Formation',
      polarity: 'favourable',
    });
    const legacyUnfav = formationPeerDedupeKey('menh', {
      formationName: 'Legacy Formation',
      polarity: 'unfavourable',
    });
    expect(legacyFav).not.toBe(legacyUnfav);
  });

  it('buildFormationLayerModel preserves contrary-polarity peers sharing (palaceId, formationId) without netting or scoring', () => {
    const chartReadings = {
      status: 'available',
      palaces: [
        {
          palaceId: 'menh',
          readings: [
            {
              availability: 'released',
              interpretations: [
                makePeerItem({
                  starId: 'thai_duong',
                  formationId: 'nhat-le-trung-thien',
                  formationName: 'Nhật Lệ Trung Thiên',
                  polarity: 'unfavourable',
                }),
                makePeerItem({
                  starId: 'thai_duong',
                  formationId: 'nhat-le-trung-thien',
                  formationName: 'Nhật Lệ Trung Thiên',
                  polarity: 'favourable',
                }),
              ],
            },
          ],
        },
      ],
    };

    const model = buildFormationLayerModel(chartReadings, []);
    expect(model.netting).toBe(false);
    expect(model.scoring).toBe('NONE');
    expect(model.releasedPeers).toHaveLength(2);
    expect(model.releasedPeers.map((p) => p.item.polarity)).toEqual(['favourable', 'unfavourable']);
  });

  it('buildFormationLayerModel is strictly invariant under order permutations of palaces, readings, and peer stars', () => {
    const peerA1 = makePeerItem({
      starId: 'vu_khuc',
      palace: 'menh',
      formationId: 'tai-du-tu-cuu',
      formationName: 'Tài Dữ Tù Cừu',
      polarity: 'unfavourable',
    });
    const peerA2 = makePeerItem({
      starId: 'liem_trinh',
      palace: 'menh',
      formationId: 'tai-du-tu-cuu',
      formationName: 'Tài Dữ Tù Cừu',
      polarity: 'unfavourable',
    });
    const peerB1 = makePeerItem({
      starId: 'loc_ton',
      palace: 'menh',
      formationId: 'luong-trung-hoa-cai',
      formationName: 'Lưỡng Trùng Hoa Cái',
      polarity: 'unfavourable',
    });
    const peerB2 = makePeerItem({
      starId: 'dia_khong',
      palace: 'menh',
      formationId: 'luong-trung-hoa-cai',
      formationName: 'Lưỡng Trùng Hoa Cái',
      polarity: 'unfavourable',
    });
    const peerC = makePeerItem({
      starId: 'thai_am',
      palace: 'dien_trach',
      formationId: 'nguyet-sinh-thuong-hai',
      formationName: 'Nguyệt Sinh Thương Hải',
      polarity: 'favourable',
    });

    const order1 = {
      status: 'available',
      palaces: [
        {
          palaceId: 'menh',
          readings: [
            { availability: 'released', interpretations: [peerA1, peerB1] },
            { availability: 'released', interpretations: [peerA2, peerB2] },
          ],
        },
        {
          palaceId: 'dien_trach',
          readings: [{ availability: 'released', interpretations: [peerC] }],
        },
      ],
    };

    const order2 = {
      status: 'available',
      palaces: [
        {
          palaceId: 'dien_trach',
          readings: [{ availability: 'released', interpretations: [peerC] }],
        },
        {
          palaceId: 'menh',
          readings: [
            { availability: 'released', interpretations: [peerB2, peerA2] },
            { availability: 'released', interpretations: [peerB1, peerA1] },
          ],
        },
      ],
    };

    const m1 = buildFormationLayerModel(order1, []);
    const m2 = buildFormationLayerModel(order2, []);

    expect(JSON.stringify(m1)).toBe(JSON.stringify(m2));
    expect(m1.releasedPeers.map((p) => `${p.palaceId}:${p.formationId}:${p.starId}`)).toEqual([
      'dien_trach:nguyet-sinh-thuong-hai:thai_am',
      'menh:luong-trung-hoa-cai:dia_khong',
      'menh:tai-du-tu-cuu:liem_trinh',
    ]);
    expect(m1.releasedPeers[1].peerStarIds).toEqual(['dia_khong', 'loc_ton']);
    expect(m1.releasedPeers[1].peerStarNames).toEqual([...m1.releasedPeers[1].peerStarNames].sort());
    expect(m1.releasedPeers[2].peerStarIds).toEqual(['liem_trinh', 'vu_khuc']);
    expect(m1.releasedPeers[2].peerStarNames).toEqual([...m1.releasedPeers[2].peerStarNames].sort());
  });

  it('resolves non-null Thành Cách lifecycle badges for all 7 newly wired Wave-12 formations', () => {
    const sevenNewlyWired = [
      { formationId: 'luong-trung-hoa-cai', formationName: 'Lưỡng Trùng Hoa Cái', starId: 'loc_ton', polarity: 'unfavourable' },
      { formationId: 'khoi-viet-giap-menh', formationName: 'Khôi Việt Giáp Mệnh', starId: 'thien_khoi', polarity: 'favourable' },
      { formationId: 'quyen-loc-sinh-phung', formationName: 'Quyền Lộc Sinh Phùng', starId: 'hoa_quyen', polarity: 'favourable' },
      { formationId: 'sinh-bat-phung-thoi', formationName: 'Sinh Bất Phùng Thời', starId: 'liem_trinh', polarity: 'unfavourable' },
      { formationId: 'tai-du-tu-cuu', formationName: 'Tài Dữ Tù Cừu', starId: 'vu_khuc', polarity: 'unfavourable' },
      { formationId: 'nhat-sinh-co-ban', formationName: 'Nhất Sinh Cô Bần', starId: 'pha_quan', polarity: 'unfavourable' },
      { formationId: 'loc-ma-boi-an', formationName: 'Lộc Mã Bội Ấn', starId: 'thien_ma', polarity: 'favourable' },
    ];

    const chartReadings = {
      status: 'available',
      palaces: [
        {
          palaceId: 'menh',
          readings: sevenNewlyWired.map((f) => ({
            availability: 'released',
            interpretations: [makePeerItem(f)],
          })),
        },
      ],
    };

    const model = buildFormationLayerModel(chartReadings, []);
    expect(model.releasedPeers).toHaveLength(7);

    for (const entry of model.releasedPeers) {
      expect(entry.lifecycle.id).toBe('thanh_cach');
      expect(entry.lifecycle.label).toBe('Thành Cách');
      expect(entry.lifecycle.activeAxes.map((a) => a.axis)).toEqual(['thanhCach']);
      expect(entry.lifecycle.heldAxes).toEqual([]);
      expect(entry.lifecycle.hasSimultaneousBreakAndRescue).toBe(false);
    }

    // Absent lifecycle still fails closed to unresolved
    expect(resolveFormationLifecycle({ regime: 'formation_peer', starId: 'loc_ton' }).id).toBe('unresolved');
  });
});

import { describe, expect, it } from 'vitest';
import starStatus from '../../../backend/src/data/starStatus.json';
import { BRIGHTNESS_LABELS } from './chartModel';
import {
  D6_LABELS_ACTIVE, D6_NO_SOURCE, D6_TAN_BIEN, D6_TAN_BIEN_STARS, D6_UNSOURCED_STARS, brightnessProvenance, brightnessText
} from './brightnessProvenance';

const star = (starId, name, brightness = 'M', extra = {}) => ({ starId, name, brightness, brightnessLabel: brightness ? BRIGHTNESS_LABELS[brightness] : null, ...extra });
const off = { active: false };

describe('D-6 brightness labels (D6-B), MDC-P2BR/1#P2-D6-LABELS', () => {
  it('is active under adopted D-6: defaults to "theo Tân Biên" / "chưa có nguồn" suffixes and keeps legacy form when active: false', () => {
    expect(D6_LABELS_ACTIVE).toBe(true);
    for (const [id, name] of Object.entries(D6_TAN_BIEN_STARS)) {
      expect(brightnessProvenance(star(id, name))).toBe(D6_TAN_BIEN);
      expect(brightnessText(star(id, name, 'H'))).toBe('Hãm (H) · theo Tân Biên');
      expect(brightnessProvenance(star(id, name), off)).toBeNull();
      expect(brightnessText(star(id, name, 'H'), off)).toBe('Hãm (H)');
    }
    for (const [id, name] of Object.entries(D6_UNSOURCED_STARS)) {
      expect(brightnessProvenance(star(id, name))).toBe(D6_NO_SOURCE);
      expect(brightnessText(star(id, name, 'H'))).toBe('Hãm (H) · chưa có nguồn');
      expect(brightnessProvenance(star(id, name), off)).toBeNull();
      expect(brightnessText(star(id, name, 'H'), off)).toBe('Hãm (H)');
    }
    expect(brightnessText(star('tu_vi', 'Tử Vi', null))).toBeNull();
  });

  it('the two groups are exactly the 22 displayed rows of starStatus.json (14 Chính Tinh + 8 unsourced)', () => {
    expect(Object.keys(D6_TAN_BIEN_STARS)).toHaveLength(14);
    expect(Object.keys(D6_UNSOURCED_STARS)).toHaveLength(8);
    expect([...Object.values(D6_TAN_BIEN_STARS), ...Object.values(D6_UNSOURCED_STARS)].sort()).toEqual(Object.keys(starStatus).sort());
  });

  it('active: each of the 14 Chính Tinh is labelled "theo Tân Biên"; the grade letter is unchanged', () => {
    for (const [id, name] of Object.entries(D6_TAN_BIEN_STARS)) {
      expect(brightnessProvenance(star(id, name))).toBe(D6_TAN_BIEN);
      expect(brightnessText(star(id, name, 'V'))).toBe('Vượng (V) · theo Tân Biên');
      // a legacy star without an id is matched by its exact name
      expect(brightnessProvenance(star(null, name))).toBe(D6_TAN_BIEN);
    }
  });

  it('active: Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Hóa show "chưa có nguồn"; the value is kept', () => {
    for (const [id, name] of Object.entries(D6_UNSOURCED_STARS)) {
      expect(brightnessProvenance(star(id, name))).toBe(D6_NO_SOURCE);
      expect(brightnessText(star(id, name, 'Đ'))).toBe('Đắc (Đ) · chưa có nguồn');
      expect(brightnessProvenance(star(null, name))).toBe(D6_NO_SOURCE);
    }
  });

  it('active: any other star, or a star with no displayed grade, gets no label', () => {
    expect(brightnessProvenance(star('kinh_duong', 'Kình Dương'))).toBeNull();
    expect(brightnessProvenance(star('ta_phu', 'Tả Phù'))).toBeNull();
    expect(brightnessProvenance(star('tu_vi', 'Tử Vi', null))).toBeNull();
    // identity is the id, never the display text
    expect(brightnessProvenance(star('kinh_duong', 'Tử Vi'))).toBeNull();
  });
});

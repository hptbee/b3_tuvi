// Structural reachability only: no interpretation unit, authority, review or release is created or implied.
// The proposed J2:592 limb (Văn Xương AND Địa Không/Địa Kiếp in Phu Thê, outside the 四殺 tail) needs a natal witness.
// In this engine all three stars are placed from the birth hour alone (backend/src/engine/tuviRules.mjs):
//   Văn Xương = fixChi(12 - h), Địa Không = fixChi(13 - h), Địa Kiếp = fixChi(11 + h)   (h = hour branch 1..12)
// Văn Xương and Địa Không are always adjacent; Văn Xương = Địa Kiếp would need 2h ≡ 1 (mod 12), which has no solution.
// So no chart can co-locate Văn Xương with Không/Kiếp in ANY palace, Phu Thê included. These tests pin that fact with
// real engine casts over every hour branch and fail if the placement rule ever changes, forcing a fresh witness search.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {castLocalChart} from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';

const RULES = new URL('../../../../backend/src/engine/tuviRules.mjs', import.meta.url);
const placements = [
    'let vanXuong = fixChi(11 - hour + 1);',
    'let diaKhong = fixChi(12 - hour + 1); let diaKiep = fixChi(12 + hour - 1);',
];
const fixChi = x => { let r = x % 12; if (r <= 0) r += 12; return r; };

test('engine placement rules for Văn Xương, Địa Không and Địa Kiếp are the ones this proof relies on', () => {
    const src = fs.readFileSync(RULES, 'utf8');
    for (const line of placements) assert(src.includes(line), `placement changed; re-run the witness search: ${line}`);
    for (let h = 1; h <= 12; h++) {
        const vx = fixChi(12 - h), kh = fixChi(13 - h), kp = fixChi(11 + h);
        assert.notEqual(vx, kh);
        assert.notEqual(vx, kp);
    }
});

test('real casts over every hour branch never place Văn Xương with Địa Không or Địa Kiếp', () => {
    const dates = [{day: 5, month: 1, year: 1962}, {day: 20, month: 7, year: 1985}, {day: 11, month: 10, year: 2003}];
    let casts = 0, phuTheVx = 0;
    for (const date of dates) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
        const cast = castLocalChart({...date, hour, gender});
        const palaces = cast.normalizedChart.palaces;
        const ids = p => p.stars.map(s => s.starId);
        const vx = palaces.filter(p => ids(p).includes('van_xuong'));
        assert.equal(vx.length, 1, 'exactly one palace holds Văn Xương');
        assert(!ids(vx[0]).includes('dia_khong') && !ids(vx[0]).includes('dia_kiep'),
            `witness found at ${JSON.stringify({...date, hour, gender})}: the limb is reachable, update the successor README`);
        assert(palaces.some(p => ids(p).includes('dia_khong')) && palaces.some(p => ids(p).includes('dia_kiep')), 'both malefics are cast');
        if (vx[0].functionId === 'phu_the') phuTheVx++;
        casts++;
    }
    assert.equal(casts, 72);
    assert(phuTheVx > 0, 'the sweep includes charts with Văn Xương in Phu Thê, so the Phu Thê case is exercised');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { STAR_COLORS } from '../src/engine/constants.js';
import { listCatalogStars, resolveStar } from '../src/engine/starCatalog.js';
import { CANONICAL_SUPPORTING_STAR_IDS } from '../src/knowledge/stars/supportingStarContent.js';
import { loadSupportingBrightnessProfile } from '../src/knowledge/semantics/domainContracts/supBr.js';
import { SUPGRP_ALLOWED_PAIRS, SUPGRP_NEVER_COHOST_PAIRS } from '../src/knowledge/semantics/domainContracts/supGrp.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import starStatus from '../src/data/starStatus.json' with { type: 'json' };
import { D6_LABELS_ACTIVE, D6_TAN_BIEN_STARS, D6_UNSOURCED_STARS } from '../../frontend/src/tuvi/brightnessProvenance.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

test('Supporting identity bijection, zero collisions, 73 unique digests (6 twin pairs), and Quan Phủ/Phù separation', () => {
    const audit = readJson('docs/engineering/supporting-campaign/supporting-identity-placement-audit-v1/identity-placement-audit.json');
    const catalog = listCatalogStars();
    const byCat = { chinh_tinh: 0, tu_hoa: 0, phu_tinh: 0, marker: 0 };
    for (const row of catalog) byCat[row.category] = (byCat[row.category] ?? 0) + 1;
    assert.deepEqual(byCat, { chinh_tinh: 14, tu_hoa: 4, phu_tinh: 79, marker: 2 });
    assert.equal(new Set(catalog.map((r) => r.starId)).size, 99);
    assert.equal(new Set(catalog.map((r) => r.displayName)).size, 99);

    const phuIds = new Set(catalog.filter((r) => r.category === 'phu_tinh').map((r) => r.starId));
    const canonIds = new Set(CANONICAL_SUPPORTING_STAR_IDS);
    assert.equal(phuIds.size, 79);
    assert.equal(canonIds.size, 79);
    for (const id of phuIds) assert.ok(canonIds.has(id), `Missing ${id} in CANONICAL_SUPPORTING_STAR_IDS`);

    const release = readJson('backend/src/knowledge/stars/supporting-star-release.v1.json');
    assert.equal(release.stars.length, 79);
    for (const star of release.stars) {
        assert.equal(star.publication, 'released', `${star.starId} should be released`);
        const text = JSON.stringify(star.content);
        assert.equal(/\p{Script=Han}/u.test(text), false, `Han leak in ${star.starId}`);
    }
    const digests = new Set(release.stars.map((s) => s.contentDigest));
    assert.equal(digests.size, 73);
    assert.equal(audit.identityAndHomonymRegistry.summaryCounts.supportingStarReleaseV1SharedTwinDigests.length, 6);

    assert.equal(resolveStar('Quan Phủ').starId, 'quan_phu_1ee7');
    assert.equal(resolveStar('Quan Phù').starId, 'quan_phu_f9');
    assert.equal(Object.hasOwn(STAR_COLORS, 'Thiên Trù'), false, 'Thiên Trù remains unseeded in STAR_COLORS on current main baseline');
});

test('supGrp.js pair reachability confirms 8 reachable co-host pairs, 2 barred pairs, and 2 fixed-trine 0-cohost pairs', () => {
    const normalizePair = (a, b) => (a < b ? `${a}:${b}` : `${b}:${a}`);
    const dist = (a, b) => {
        const d = Math.abs(a - b);
        return Math.min(d, 12 - d);
    };
    const minDist = new Map();
    const cohostCount = new Map();
    const trackedPairs = [...SUPGRP_ALLOWED_PAIRS, ...SUPGRP_NEVER_COHOST_PAIRS];
    for (const [a, b] of trackedPairs) {
        const k = normalizePair(a, b);
        minDist.set(k, Infinity);
        cohostCount.set(k, 0);
    }

    const nameToId = new Map(listCatalogStars().filter((r) => r.category === 'phu_tinh').map((r) => [r.displayName, r.starId]));
    for (let yChi = 1; yChi <= 12; yChi++) {
        const canIdx = (yChi - 1) % 10;
        for (let m = 1; m <= 12; m++) {
            for (let h = 1; h <= 12; h++) {
                const tuvi = calculateTuVi(canIdx, yChi, 15, m, h, 1, false);
                const pos = new Map();
                for (let b = 1; b <= 12; b++) {
                    for (const raw of [...tuvi.boxes[b].goodStars, ...tuvi.boxes[b].badStars]) {
                        const clean = String(raw).replace(/\s*\([^)]*\)\s*$/g, '').trim();
                        const id = nameToId.get(clean);
                        if (id) pos.set(id, b);
                    }
                }
                for (const [a, b] of trackedPairs) {
                    const k = normalizePair(a, b);
                    const d = dist(pos.get(a), pos.get(b));
                    if (d < minDist.get(k)) minDist.set(k, d);
                    if (d === 0) cohostCount.set(k, cohostCount.get(k) + 1);
                }
            }
        }
    }

    for (const pair of SUPGRP_NEVER_COHOST_PAIRS) {
        const k = normalizePair(pair[0], pair[1]);
        assert.equal(cohostCount.get(k), 0, `${k} must never co-host`);
        assert.ok(minDist.get(k) >= 2);
    }
    const zeroCohostAllowed = [];
    for (const pair of SUPGRP_ALLOWED_PAIRS) {
        const k = normalizePair(pair[0], pair[1]);
        if (cohostCount.get(k) === 0) zeroCohostAllowed.push([k, minDist.get(k)]);
        else assert.equal(minDist.get(k), 0);
    }
    assert.deepEqual(
        zeroCohostAllowed.sort(),
        [['co_than:qua_tu', 4], ['phong_cao:thai_phu', 4]].sort(),
        'Exact two fixed-trine pairs in SUPGRP_ALLOWED_PAIRS never co-host'
    );
});

test('Thiên Quý [2,8,14,20,26] and Hỏa/Linh per-star 168/288 vs joint 48/288 match invariants hold', () => {
    const fixChi = (idx) => ((idx - 1 + 1200) % 12) + 1;

    let anQuangMatches = 0;
    let thienQuyMatches = 0;
    const thienQuyMatchDays = new Set();
    for (let h = 1; h <= 12; h++) {
        const vanXuong = fixChi(11 - h + 1);
        const vanKhuc = fixChi(5 + h - 1);
        for (let day = 1; day <= 30; day++) {
            const b3AnQuang = fixChi(vanXuong + day - 2);
            const fwdAnQuang = fixChi(vanXuong + day - 2);
            if (b3AnQuang === fwdAnQuang) anQuangMatches++;

            const b3ThienQuy = fixChi(vanKhuc - day + 2);
            const fwdThienQuy = fixChi(vanKhuc + day - 2);
            if (b3ThienQuy === fwdThienQuy) {
                thienQuyMatches++;
                thienQuyMatchDays.add(day);
            }
        }
    }
    assert.equal(anQuangMatches, 360);
    assert.equal(thienQuyMatches, 60);
    assert.deepEqual([...thienQuyMatchDays].sort((a, b) => a - b), [2, 8, 14, 20, 26]);

    // Compare B3 Hỏa/Linh reverse-by-isThuan vs always-forward convention across 288 states
    const hoaStartMap = {
        3: 2, 7: 2, 11: 2,
        1: 3, 5: 3, 9: 3,
        6: 4, 10: 4, 2: 4,
        12: 10, 4: 10, 8: 10,
    };
    const linhStartMap = {
        3: 4, 7: 4, 11: 4,
        1: 11, 5: 11, 9: 11,
        6: 11, 10: 11, 2: 11,
        12: 11, 4: 11, 8: 11,
    };
    let hoaMatches = 0;
    let linhMatches = 0;
    let jointMatches = 0;
    for (let yChi = 1; yChi <= 12; yChi++) {
        for (let h = 1; h <= 12; h++) {
            const fwdHoa = fixChi(hoaStartMap[yChi] + (h - 1));
            const fwdLinh = fixChi(linhStartMap[yChi] + (h - 1));
            for (const isThuan of [true, false]) {
                const b3Hoa = fixChi(hoaStartMap[yChi] + (isThuan ? (h - 1) : -(h - 1)));
                const b3Linh = fixChi(linhStartMap[yChi] + (isThuan ? -(h - 1) : (h - 1)));
                if (b3Hoa === fwdHoa) hoaMatches++;
                if (b3Linh === fwdLinh) linhMatches++;
                if (b3Hoa === fwdHoa && b3Linh === fwdLinh) jointMatches++;
            }
        }
    }
    assert.equal(hoaMatches, 168);
    assert.equal(linhMatches, 168);
    assert.equal(jointMatches, 48);
});

test('Brightness isolation (D6 22 keys, Văn Khúc 9/12 supBr diffs, zero SB_ZZ runtime imports)', () => {
    assert.equal(D6_LABELS_ACTIVE, false);
    const allStatusKeys = Object.keys(starStatus);
    assert.equal(allStatusKeys.length, 22);
    const expectedD6Keys = [...Object.values(D6_TAN_BIEN_STARS), ...Object.values(D6_UNSOURCED_STARS)];
    assert.deepEqual(allStatusKeys.sort(), expectedD6Keys.sort());
    assert.equal(Object.hasOwn(starStatus, 'Kình Dương'), false);
    assert.equal(Object.hasOwn(starStatus, 'Đà La'), false);

    const profile = loadSupportingBrightnessProfile();
    const foldGrade = { 入廟: '廟', 廟: '廟', 旺地: '旺', 旺宮: '旺', 旺: '旺', 得地: '得地', 和平: '平和', 平和: '平和', 陷地: '陷', 陷宮: '陷', 陷: '陷' };
    const mapCode = { 廟: 'M', 旺: 'V', 得地: 'Đ', 平和: 'B', 陷: 'H' };
    const matchedBranches = [];
    for (let b = 1; b <= 12; b++) {
        const legacyCode = starStatus['Văn Khúc'][b];
        const cellEntry = profile.cells.van_khuc[String(b)];
        const folded = cellEntry.foldedGrade ?? foldGrade[cellEntry.grade] ?? cellEntry.grade;
        const supBrCode = mapCode[folded];
        if (legacyCode === supBrCode) matchedBranches.push(b);
    }
    assert.deepEqual(matchedBranches, [1, 7, 9]);

    const walkFiles = (dir, out = []) => {
        for (const name of fs.readdirSync(dir)) {
            const p = path.join(dir, name);
            if (fs.statSync(p).isDirectory()) walkFiles(p, out);
            else if (/\.(js|mjs|jsx|ts|tsx|json)$/.test(name)) out.push(p);
        }
        return out;
    };
    const runtimeFiles = [
        ...walkFiles(path.join(ROOT, 'backend/src')),
        ...walkFiles(path.join(ROOT, 'frontend/src')),
    ];
    for (const file of runtimeFiles) {
        const text = fs.readFileSync(file, 'utf8');
        const withoutQuarantineDeclarations = text.replace(/\bSB_ZZ\s+quarantined?\b/g, '');
        assert.equal(
            /Renhuai123|lib\/nihai|docs\/tianji-ziwei|\bSB_ZZ\b|\bSCHOOL_BRIGHTNESS_ZZ\b/.test(withoutQuarantineDeclarations),
            false,
            `Quarantined reference leaked in ${file}`,
        );
    }
});

test('Live 15 released supporting V3 units execute cleanly via ENGINE_CAST witness controls', () => {
    const crossAudit = readJson('docs/engineering/supporting-campaign/supporting-identity-placement-audit-v1/cross-school-and-witnesses.json');
    const released = crossAudit.engineCastWitnesses.supportingReleased15;
    assert.equal(released.length, 15);
    const distinctCells = new Set(released.map((r) => `${r.selection.starId}:${r.selection.palaceId}`));
    assert.equal(distinctCells.size, 14);

    for (const witness of released) {
        const out = defaultV3Release.interpretIdentified(witness.input, witness.selection);
        assert.equal(out.response.availability, 'released', `Expected released for ${witness.label}`);
        for (const expectedId of witness.servedUnitIds) {
            assert.ok(out.served.some((u) => u.unitId === expectedId), `Expected ${expectedId} in served units`);
        }
    }
});

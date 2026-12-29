import { readFileSync } from 'node:fs';

const birth = (day, month, year, hour, gender) => ({ day, month, year, hour, gender });
const readJson = (rel) => JSON.parse(readFileSync(new URL('../../../' + rel, import.meta.url), 'utf8'));

// Literal witnesses for the pre-Wave-9 releases, from the committed chart
// acceptance cases. Wave 9 supplies its own numeric canonical controls below.
export const legacySupportingInputs = Object.freeze([
    ['P2:giai_than:dien_trach:1', birth(1, 1, 1993, 4, 1)],
    ['P2:giai_than:tai_bach:1', birth(1, 1, 1993, 14, 1)],
    ['P2:thien_khong:menh:1', birth(10, 3, 1986, 0, 1)],
    ['P2:thai_tue:menh:1', birth(10, 3, 1985, 4, 1)],
    ['P2:tuong_quan:menh:1', birth(10, 3, 1985, 16, -1)],
    ['P2:luu_ha:menh:1', birth(10, 3, 1984, 12, 1)],
    ['P2:luu_ha:menh:2', birth(10, 3, 1984, 12, -1)],
    ['P2:pha_toai:menh:1', birth(15, 3, 2004, 12, 1)],
    ['P2:hoa_tinh:phuc_duc:1', birth(15, 1, 1990, 7, 1)],
    ['P2:kiep_sat:menh:1', birth(10, 3, 1975, 12, 1)],
    ['P2:linh_tinh:phu_mau:1', birth(15, 1, 1990, 3, 1)],
    ['P2:da_la:phu_mau:1', birth(22, 3, 2023, 10, 1)],
    ['P2:da_la:tat_ach:1', birth(15, 6, 1990, 12, 1)],
    ['P2:dia_kiep:menh:2', birth(3, 11, 1992, 0, -1)],
    ['P2:kiep_sat:tat_ach:1', birth(7, 7, 1990, 6, 1)],
]);

// Release status comes from the caller's committed artifact, since the evidence
// packet also describes a competing Lộc Tồn alternative that did not ship.
export const explicitS004SupportingInputs = Object.freeze([
    ['P2:dia_khong:tat_ach:1', birth(5, 5, 1991, 0, 1)],
    ['P2:dia_kiep:tat_ach:1', birth(5, 5, 1991, 0, 1)],
    ['P2:dia_khong:no_boc:1', birth(5, 7, 1991, 12, 1)],
    ['P2:dia_kiep:no_boc:1', birth(5, 7, 1991, 12, 1)],
    ['P2:dia_khong:quan_loc:1', birth(25, 7, 1986, 0, 1)],
    ['P2:dia_kiep:quan_loc:1', birth(25, 7, 1986, 0, 1)],
    ['P2:dia_khong:huynh_de:1', birth(18, 12, 1977, 12, 1)],
    ['P2:dia_kiep:huynh_de:1', birth(18, 12, 1977, 12, 1)],
    ['P2:dia_khong:thien_di:1', birth(28, 5, 1973, 0, 1)],
    ['P2:dia_kiep:thien_di:1', birth(28, 5, 1973, 0, 1)],
    ['P2:dia_khong:dien_trach:1', birth(8, 9, 1977, 12, 1)],
    ['P2:dia_kiep:dien_trach:1', birth(8, 9, 1977, 12, 1)],
    ['P2:dai_hao:dien_trach:1', birth(15, 7, 1984, 22, 1)],
    ['P2:tieu_hao:dien_trach:1', birth(1, 1, 1978, 0, 1)],
    ['P2:dai_hao:phu_the:1', birth(15, 1, 1984, 16, 1)],
    ['P2:tieu_hao:phu_the:1', birth(25, 1, 1984, 4, 1)],
    ['P2:dai_hao:phuc_duc:1', birth(5, 1, 1984, 0, 1)],
    ['P2:tieu_hao:phuc_duc:1', birth(5, 3, 1984, 0, 1)],
    ['P2:dai_hao:tai_bach:1', birth(8, 3, 1970, 12, 1)],
    ['P2:tieu_hao:tai_bach:1', birth(5, 3, 1984, 12, 1)],
    ['P2:kinh_duong:phu_the:1', birth(5, 3, 1991, 4, 1)],
    ['P2:kinh_duong:phu_the:2', birth(4, 8, 1978, 0, 1)],
    ['P2:kinh_duong:phu_the:3', birth(1, 1, 1978, 6, 1)],
    ['P2:da_la:phu_the:1', birth(9, 6, 1978, 0, 1)],
    ['P2:da_la:phu_the:2', birth(5, 1, 1984, 0, 1)],
    ['P2:da_la:phu_the:3', birth(9, 7, 1978, 2, 1)],
    ['P2:kinh_duong:phuc_duc:1', birth(5, 1, 1984, 4, 1)],
    ['P2:kinh_duong:phuc_duc:2', birth(9, 4, 1978, 0, 1)],
    ['P2:kinh_duong:phuc_duc:3', birth(9, 4, 1978, 0, 1)],
    ['P2:kinh_duong:phuc_duc:4', birth(25, 3, 1984, 4, 1)],
    ['P2:linh_tinh:thien_di:1', birth(1, 1, 1978, 8, 1)],
    ['P2:linh_tinh:thien_di:2', birth(5, 5, 1985, 12, 1)],
    ['P2:huu_bat:no_boc:1', birth(5, 3, 1992, 22, 1)],
    ['P2:loc_ton:no_boc:1', birth(9, 1, 1978, 0, 1)],
    ['P2:loc_ton:tai_bach:1', birth(5, 5, 1984, 22, 1)],
    ['P2:ta_phu:tai_bach:1', birth(25, 5, 1985, 12, 1)],
    ['P2:ta_phu:tai_bach:2', birth(25, 5, 1988, 12, 1)],
    ['P2:huu_bat:tai_bach:1', birth(25, 5, 1985, 12, 1)],
    ['P2:huu_bat:tai_bach:2', birth(25, 5, 1988, 12, 1)],
    ['P2:van_khuc:quan_loc:1', birth(13, 2, 1970, 2, 1)],
    ['P2:van_khuc:quan_loc:2', birth(25, 9, 1984, 22, 1)],
    // W11-3 Stage 1B EXP-4 explicit supporting-star promotion:
    ['P2:huu_bat:menh:2', birth(20, 11, 1971, 20, 1)],
    ['P2:huu_bat:menh:3', birth(8, 3, 1970, 12, 1)],
    ['P2:ta_phu:no_boc:2', birth(2, 1, 1970, 6, 1)],
    // Phase 11C: overrides stale unreleased wave9 draft witness for P2:loc_ton:dien_trach:3 (now released 會吉星承祖業榮昌)
    ['P2:loc_ton:dien_trach:3', birth(12, 4, 1970, 22, 1)],
]);

export function supportingPublishedWitnesses(artifact, wave9) {
    const released = new Set(artifact.candidates.filter(row => row.publication === 'released').map(row => row.candidateId));
    const map = new Map(legacySupportingInputs);
    for (const row of wave9.candidatesVerification) {
        if (released.has('v3u-' + Buffer.from(row.unitId).toString('base64url'))) {
            map.set(row.unitId, row.canonicalWitnesses.positive_MATCH.input);
        }
    }
    const w15 = readJson('docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json');
    const split = readJson('docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json');
    const splitParents = new Set(split.bundledCellsResolutionTable.map(c => c.replacesBundledUnitId));
    for (const c of [...w15.candidates.filter(x => !splitParents.has(x.unitId)), ...split.candidates]) {
        if (!released.has('v3u-' + Buffer.from(c.unitId).toString('base64url'))) continue;
        const ctrl = Object.values(c.witnesses?.engineCastControls ?? {}).find(x => x.expectedStatus === 'MATCH');
        if (!ctrl) continue;
        const { day, month, year, hour, gender } = ctrl.input;
        map.set(c.unitId, { day, month, year, hour, gender: gender === -1 || gender === 'nu' ? -1 : 1 });
    }
    for (const [unitId, witness] of explicitS004SupportingInputs) {
        if (released.has('v3u-' + Buffer.from(unitId).toString('base64url'))) {
            map.set(unitId, witness);
        }
    }
    return map;
}

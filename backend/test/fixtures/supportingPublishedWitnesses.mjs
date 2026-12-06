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
    return map;
}

// Tree helpers and packet builder for the Thiên Di (遷移宮) batch-2 P2 packet, copied from v3-p2-thien-di-units/lib.mjs (batch 1, frozen, not edited)
// with two additions: SAT4 (the four-malefic tails of J2:689/698) and ARM_KHONG_KIEP (J2:702/705 空劫 limbs not subsumed by a four-malefic exclusion). Research tooling only.
// Every packet built here is a NEW immutable packet; the batch-1 packet docs/knowledge/research/v3-p2-tai-bach-units is never edited.
// A tree is authored once with its node provenance attached (`m`); `strip` turns it into the clean condition/exclusion tree and the
// `nodes` list the P2 compiler checks (one record per path). Alternatives are full-tree replacements, as in the Quan Lộc r2 packet.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export const SOURCE_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const SOURCE_FILE_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
export const PALACE = 'thien_di';
export const MAIN = ['tu_vi', 'thien_phu', 'thien_tuong', 'vu_khuc', 'liem_trinh', 'tham_lang', 'that_sat', 'pha_quan', 'thien_co', 'thai_am', 'thai_duong', 'thien_dong', 'cu_mon', 'thien_luong'];
export const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
export const KHONG_KIEP = ['dia_khong', 'dia_kiep'];
export const SAT4 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');

/** Attach provenance. origin: SOURCE_STATED | PROJECT_CONVENTION | SCHOOL_RULE | RESEARCH_UNRESOLVED. */
export const m = (node, origin = 'SOURCE_STATED', conventions = [], within) => ({ ...node, m: { origin, conventions, ...(within ? { withinConventions: within } : {}) } });
export const sp = (starId, within) => m({ op: 'star_present', target: PALACE, starId }, 'SOURCE_STATED', [], within);
export const or = (items, origin, conventions, within) => m({ op: 'or', items }, origin, conventions, within);
export const and = (items, origin, conventions, within) => m({ op: 'and', items }, origin, conventions, within);
export const unresolved = (conventions, within) => m({ op: 'unresolved', operand: 'formation' }, 'RESEARCH_UNRESOLVED', conventions, within);
export const bright = (star, within) => m({ op: 'brightness', target: PALACE, star, grades: ['H'] }, 'SCHOOL_RULE', ['SCH.BRIGHTNESS'], within);

/** Clean tree (no provenance). */
export function clean(node) {
    if (node === null) return null;
    const { m: _m, ...rest } = node;
    if (rest.items) rest.items = rest.items.map(clean);
    return rest;
}
/** Node provenance records, sorted by path. */
export function nodesOf(node, side, path = '$', out = []) {
    if (node === null) return out;
    out.push({ side, path, op: node.op, origin: node.m.origin, conventions: node.m.conventions, ...(node.m.withinConventions ? { withinConventions: node.m.withinConventions } : {}) });
    (node.items ?? []).forEach((c, i) => nodesOf(c, side, `${path}.items[${i}]`, out));
    return out;
}
export function conventionsOf(nodes) {
    return nodes.flatMap(n => n.conventions.map(id => ({ id, side: n.side, path: n.path })));
}

// ---- CO-1 supporting-star lines of the same 遷移宮 section (J2:702-710), each re-read against the exact characters.
// Every malefic-triggered adverse clause there is subsumed by a unit whose exclusion is the six malefics in Thiên Di:
//   J2:702 文昌…加羊陀火鈴空劫在外欠安寧; J2:703 文曲…加羊陀火鈴少遂誌; J2:704 左輔…加羊陀火鈴下人不足多招是非;
//   J2:705 右弼…加羊陀火鈴空劫在外與人有爭競; J2:707 擎羊…陷地有成下人多不足 (Kình Dương in the host already excludes);
//   J2:708 陀羅…陷地加羊火鈴星空劫多招是非 (Đà La in the host already excludes); J2:709 火星獨守出外不安…加羊陀空劫招是非;
//   J2:710 鈴星…加羊火鈴空劫不足招是非. A grade-keyed or 獨守 clause of a malefic needs that malefic in the host, which already EXCLUDES.
// Not subsumed: J2:706 祿存出外衣祿遂心，會羊陀火鈴空劫與人多不足意. 會 is a meeting verb (EX-2): host presence of a malefic excludes
//   (subsumed), but a malefic elsewhere in tam phương tứ chính is UNRESOLVED. The zone is not encoded; the arm is the WIDER reading:
//   UNRESOLVED whenever Lộc Tồn is in Thiên Di (RU.READING_OPEN: zone not established; PVE: exclusions take the wider reading).
// Disclosed, not encoded: J2:702 文昌…小人不足 is an adverse limb of the Văn Xương opening about petty people; it does not run against
//   the travel readings here (the Tử Vi entry itself pairs 貴人見愛 with 小人不足, J2:688), the same treatment as Quan Lộc r2 J2:757.
//   J2:705 右弼…不宜靜守 agrees with, not against, the travel readings. J2:711 鬥君 is annual, out of natal scope.
const W = ['CO-1'];
export const ARM_LOC_TON = () => and([sp('loc_ton', W), unresolved(['RU.READING_OPEN'], ['CO-1', 'EX-2'])], 'SOURCE_STATED', [], W);
export const ARM_NOTE = 'CO-1 supporting-star arm J2:706 祿存 會羊陀火鈴空劫與人多不足意 (Lộc Tồn in Thiên Di; meeting verb 會, zone not encoded, wider reading: UNRESOLVED). J2:702-705 and 707-710 subsumed by the six-malefic exclusion; J2:702 小人不足 disclosed, not encoded.';
// Batch 2: a unit whose own tail names only 羊陀火鈴 (no 空劫) does not exclude on Địa Không / Địa Kiếp. Two CO-1 lines then stop being
// subsumed: J2:702 文昌…加羊陀火鈴空劫在外欠安寧 and J2:705 右弼…加羊陀火鈴空劫在外與人有爭競 (adverse when Văn Xương / Hữu Bật meets Không or
// Kiếp). Neither is reconciled with the host reading here (CO-1 REPORT_BOTH not adopted), so that co-presence is UNRESOLVED. J2:703/704
// (文曲, 左輔) name only 羊陀火鈴; J2:707-710 need a malefic of SAT4 in the host (excluded) — still subsumed.
export const ARM_KHONG_KIEP = () => and([or(KHONG_KIEP.map(s => sp(s, W)), 'SOURCE_STATED', [], W), or(['van_xuong', 'huu_bat'].map(s => sp(s, W)), 'SOURCE_STATED', [], W),
    unresolved(['RU.READING_OPEN'], W)], 'SOURCE_STATED', [], W);
export const ARM_KK_NOTE = 'CO-1 supporting-star arms J2:702 文昌 / J2:705 右弼 加羊陀火鈴空劫 (Văn Xương or Hữu Bật with Địa Không or Địa Kiếp in Thiên Di; not subsumed by a four-malefic exclusion; not reconciled: UNRESOLVED).';
// Batch 2: a unit with no exclusion-type own tail (J2:697 愈甚 intensifies, J2:699 has no tail). Every malefic CO-1 line is then live:
// J2:707 擎羊入廟…/陷地… and J2:708 陀羅…陷地 are grade-keyed (D-1, not adopted); J2:709 火星, J2:710 鈴星, J2:702/704/705 with a malefic are
// not reconciled with the host reading. Any of the six malefics in Thiên Di is therefore UNRESOLVED (fail closed), never EXCLUDED.
export const ARM_SAT6_OPEN = () => and([or(SAT6.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.READING_OPEN'], W)], 'PROJECT_CONVENTION', ['CO-1'], W);
export const ARM_SAT6_NOTE = 'CO-1 malefic lines J2:702-705, 707-710 live (no exclusion-type own tail): any of the six malefics in Thiên Di is UNRESOLVED (J2:707/708 陷地/入廟 grade-keyed, D-1 not adopted; the rest not reconciled).';
export const NOT_COMPUTABLE = ['RU.READING_OPEN (J2:706 會: tam phương tứ chính zone of the Lộc Tồn arm not encoded; the arm withholds on Lộc Tồn presence)'];

/** Opposite-palace rewrite of a host-gated malefic list (B3-ADJ-v1-016 HOST_PLUS_OPPOSITE). */
export const hostPlusOpposite = list => ({ op: 'or', items: [{ op: 'or', items: list.map(s => ({ op: 'star_present', target: PALACE, starId: s })) },
    { op: 'and', items: [{ op: 'or', items: list.map(s => ({ op: 'opposite', target: PALACE, starIds: [s] })) }, { op: 'unresolved', operand: 'formation' }] }] });
/** Replace or remove the child at `index` of a clean root `or`; a single remaining child replaces the root. */
export function withChild(root, index, replacement) {
    const items = root.items.flatMap((c, i) => i === index ? (replacement === null ? [] : [replacement]) : [c]);
    return items.length === 1 ? items[0] : { ...root, items };
}

export function loadSource(root) {
    const text = readFileSync(root + SOURCE_PATH, 'utf8').replaceAll('\r\n', '\n');
    if (sha(text) !== SOURCE_FILE_SHA256) throw Error('SOURCE_FILE_HASH_MISMATCH');
    return text.split('\n');
}

/**
 * Builds one packet. Each unit: { id, host, cohost|null, line, clause, gloss, valence, domains, condition, exclusion, alternatives,
 * notComputable, kind, branches, notes, arms }. Clause must occur exactly once in its pinned line.
 */
export function buildPacket({ root, schema, about, units, notAuthored, witnessCases }) {
    const lines = loadSource(root);
    for (const n of notAuthored) if (n.clause && lines[n.line - 1].split(n.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${n.clause}`);
    const out = units.map(u => {
        const line = lines[u.line - 1];
        if (!line || line.split(u.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${u.id}`);
        const nodes = [...nodesOf(u.condition, 'condition'), ...nodesOf(u.exclusion, 'exclusion')];
        const witnesses = witnessCases.filter(c => c.unitId === u.id).map(c => ({ id: c.role, kind: 'ENGINE_CAST', role: c.role, cast: c.input, facts: c.facts, expected: c.expected, why: c.why }));
        return {
            unitId: u.id, source: 'P2_AUTHORED', coverage: 'RESEARCH_ONLY', starId: u.host, palace: PALACE, supporting: false, kind: u.kind,
            locator: { source: 'J2', path: SOURCE_PATH, line: u.line, lfLineSha256: sha(line) },
            clause: u.clause, gloss: u.gloss, valence: u.valence, domains: u.domains, timing: 'NATAL',
            condition: clean(u.condition), exclusion: clean(u.exclusion), conventions: conventionsOf(nodes), alternatives: u.alternatives, notComputable: u.notComputable,
            nodes, cohostStarId: u.cohost, engineObservedBranchIds: u.branches, exclusionArms: u.arms,
            notes: u.notes, witnesses, encodeStatus: 'READY', blockers: [],
        };
    });
    return {
        schema, about, method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY',
        inputs: { source: { path: SOURCE_PATH, fileLfSha256: SOURCE_FILE_SHA256 }, witnessInputs: 'witness-inputs.json' },
        counts: { units: out.length, witnesses: out.reduce((n, u) => n + u.witnesses.length, 0), notAuthored: notAuthored.length },
        units: out, notAuthored,
    };
}

// Shared, frozen tree helpers and packet builder for the Tài Bạch successor packets (batch 2 onward). Research tooling only.
// Every packet built here is a NEW immutable packet; the batch-1 packet docs/knowledge/research/v3-p2-tai-bach-units is never edited.
// A tree is authored once with its node provenance attached (`m`); `strip` turns it into the clean condition/exclusion tree and the
// `nodes` list the P2 compiler checks (one record per path). Alternatives are full-tree replacements, as in the Quan Lộc r2 packet.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export const SOURCE_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const SOURCE_FILE_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
export const PALACE = 'tai_bach';
export const MAIN = ['tu_vi', 'thien_phu', 'thien_tuong', 'vu_khuc', 'liem_trinh', 'tham_lang', 'that_sat', 'pha_quan', 'thien_co', 'thai_am', 'thai_duong', 'thien_dong', 'cu_mon', 'thien_luong'];
export const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
export const KHONG_KIEP = ['dia_khong', 'dia_kiep'];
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

// ---- CO-1 supporting-star arms of the same 財帛宮 section (J2:653-660). Each arm fires only when that supporting star is in Tài Bạch.
// A: J2:653 文昌…陷地將同陀火鈴空敗寒儒輩 -> Văn Xương in the host with a 陷地 grade: brightness leaf, UNRESOLVED (D-1 open; R-GRADE).
// B: J2:654 文曲…加羊陀火鈴空劫家忌，東來西去成敗不遂 -> Văn Khúc in the host: 家忌 is an open reading (忌 = Hóa Kỵ, D-3), UNRESOLVED.
// C: J2:655 左輔右弼…加羊陀火鈴空劫耗忌，主成敗而不聚 -> Tả Phù or Hữu Bật in the host: 耗 and 忌 are open, UNRESOLVED.
// D: J2:656 祿存…羊陀火鈴空劫耗忌先無後有 -> Lộc Tồn in the host: 耗 and 忌 are open, UNRESOLVED.
// E-H (only where the unit's own exclusion does not already list the star): J2:657 擎羊…陷地破祖不聚; J2:658 陀羅…陷宮辛勤求財度日;
//   J2:659 火星獨守…陷宮辛勤 (獨守 is not met beside a main star; the 陷宮 arm remains); J2:660 鈴星…陷地孤寒辛苦度日 -> brightness leaves.
// With a SAT6 exclusion, the malefic halves of B-D and the whole of E-H are subsumed by the unit's own exclusion (any of the six in the
// host already excludes). Where a malefic co-occurs with a supporting star the exclusion fires (EXCLUDED wins over the UNRESOLVED arm).
const W = ['CO-1'];
export const ARM_A = () => and([sp('van_xuong', W), bright('van_xuong', ['CO-1', 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W);
export const ARM_B = (malefics = []) => and([sp('van_khuc', W), malefics.length ? or([...malefics.map(s => sp(s, W)), unresolved(['RU.READING_OPEN'], W)], 'SOURCE_STATED', [], W) : unresolved(['RU.READING_OPEN'], W)], 'SOURCE_STATED', [], W);
export const ARM_C = (malefics = []) => and([or([sp('ta_phu', W), sp('huu_bat', W)], 'SOURCE_STATED', [], W), malefics.length ? or([...malefics.map(s => sp(s, W)), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W) : unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W);
export const ARM_D = (malefics = []) => and([sp('loc_ton', W), malefics.length ? or([...malefics.map(s => sp(s, W)), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W) : unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W);
export const ARM_GRADE = star => and([sp(star, W), bright(star, ['CO-1', 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W);
export const ARM_NOTES = {
    A: 'J2:653 文昌 陷地將同陀火鈴空敗寒儒輩 (Văn Xương, brightness leaf, R-GRADE)',
    B: 'J2:654 文曲 加羊陀火鈴空劫家忌 (Văn Khúc; 家忌 open reading, UNRESOLVED)',
    C: 'J2:655 左輔右弼 加羊陀火鈴空劫耗忌 (Tả Phù / Hữu Bật; 耗 and 忌 open, UNRESOLVED)',
    D: 'J2:656 祿存 羊陀火鈴空劫耗忌先無後有 (Lộc Tồn; 耗 and 忌 open, UNRESOLVED)',
    kinh_duong: 'J2:657 擎羊 陷地破祖不聚 (brightness leaf, R-GRADE)', da_la: 'J2:658 陀羅 陷宮辛勤求財度日 (brightness leaf, R-GRADE; 加空劫 subsumed)',
    hoa_tinh: 'J2:659 火星 陷宮辛勤 (獨守 not met; brightness leaf, R-GRADE)', linh_tinh: 'J2:660 鈴星 陷地孤寒辛苦度日 (brightness leaf, R-GRADE)',
};
export const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (profile or table not approved: D-1)', 'RU.READING_OPEN (家忌, J2:654: open reading; 忌 = Hóa Kỵ needs D-3)', 'RU.UNDEFINED_SET (耗 / 忌, J2:655-656: 耗 has no fixed referent; 忌 needs D-3)'];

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

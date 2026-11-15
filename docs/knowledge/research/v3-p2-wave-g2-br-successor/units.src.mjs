// Wave-G2 SUCCESSOR packets (research only; no release authority). AI domain research by Claude (claude-opus-5-5); not a human, expert or
// owner decision; not a review; not a release. The frozen original packets in ../v3-p2-wave-g2-br-units are NOT edited.
//
// Why. The prepared-cohort loader (backend/src/knowledge/v3Release/v3Inputs.js derivePreparedPalaceCohort) admits a solo unit only when
// the condition root is the host_stars exact gate, or the first arm of a root `or`. The original units have condition
// and([gate, grade]). This successor moves the grade requirement into the exclusion, unchanged in meaning:
//   original:  condition and([gate, G])           exclusion E = or([e1..en]) (or the single arm e1)
//   successor: condition gate                     exclusion or([not(G), e1..en])
// where G is the original brightness tree (陷 = H; 廟旺 = or(M, V)), answered only by MDC-P2BR/1#P2-BR. Kleene logic gives the same
// APPLIES set: gate MATCH and G MATCH and every e NO_MATCH. A seat where G is NO_MATCH moves from DOES_NOT_APPLY to EXCLUDED; a seat where G
// is UNRESOLVED (閑, BR-CONTEST, unknown) stays withheld. tools/equivalence.mjs checks this on engine-cast charts with the palace hook.
// `not` is used because the Wave 1 letter encoding has no negated 陷 or negated 廟旺 form (only negated 廟, sourceBrightness.js).
import { createHash } from 'node:crypto';
import { m, SAT6, SOURCE_PATH, SOURCE_FILE_SHA256, loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS as ORIGINAL } from '../v3-p2-wave-g2-br-units/units.src.mjs';

const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
export const BR_CONV = 'SCH.BRIGHTNESS';

// Packets. CLEAN units are the registration targets; RESEARCH_ONLY units carry an open blocker and must not be registered as they are.
export const PACKETS = {
    'huynh-de-units-g2s.json': { palace: 'huynh_de', ids: ['P2:cu_mon:huynh_de:1', 'P2:tham_lang:huynh_de:1'], clean: true },
    'tai-bach-units-g2s.json': { palace: 'tai_bach', ids: ['P2:thai_am:tai_bach:3', 'P2:tham_lang:tai_bach:2'], clean: true },
    'tat-ach-units-g2s.json': { palace: 'tat_ach', ids: ['P2:thai_am:tat_ach:1'], clean: true },
    'tu-tuc-units-g2s.json': { palace: 'tu_tuc', ids: ['P2:tham_lang:tu_tuc:1'], clean: true },
    'dien-trach-units-g2s.json': { palace: 'dien_trach', ids: ['P2:tham_lang:dien_trach:1'], clean: true },
    'dien-trach-cu-mon-units-g2s.research.json': { palace: 'dien_trach', ids: ['P2:cu_mon:dien_trach:5'], clean: false,
        blocker: 'Cell dispute CSI-D-061 (Dương Cự, reciprocal_divergence) is not in the published palace dispute closure (p2Palaces.js publishedDisputeIds): registering this packet would make the published palace family fail closed until that closure is reviewed.' },
    'quan-loc-units-g2s.research.json': { palace: 'quan_loc', ids: ['P2:thai_am:quan_loc:2'], clean: false,
        blocker: 'Cell dispute CSI-D-052 (Cơ Âm) is not in the published palace dispute closure.' },
    'thien-di-units-g2s.research.json': { palace: 'thien_di', ids: ['P2:thai_am:thien_di:1'], clean: false,
        blocker: 'Cell disputes CSI-D-043 (Đồng Âm) and CSI-D-045 (textual corruption) are not in the published palace dispute closure.' },
};
// Left out of the successor: their open operand (UNRESOLVED leaf at the top of the condition) applies on every chart.
export const LEFT_OUT = {
    'P2:thai_am:huynh_de:1': 'Q-G2-KQ: the J2:561 科權同 operand is UNRESOLVED on every chart; nothing to register until it is decided.',
    'P2:thai_am:no_boc:1': 'Q-G2-ORDER: the J2:720 clause-order operand is UNRESOLVED on every chart; nothing to register until it is decided.',
};

const wrap = items => m({ op: 'or', items });
const notArm = g => m({ op: 'not', item: g }, 'SCHOOL_RULE', [BR_CONV]);
/** The original exclusion as an arm list (one arm per exclusionArms entry). */
const armsOf = (tree, n) => n === 0 ? [] : n === 1 ? [tree] : tree.items;
const shift = p => p === '$' ? '$.items[1]' : p.replace(/^\$\.items\[(\d+)\]/, (_, k) => `$.items[${Number(k) + 1}]`);

/** Clean tree (provenance removed), with `item` support. */
export function cleanTree(node) {
    if (node === null || node === undefined) return null;
    const { m: meta, ...rest } = node;
    if (rest.items) rest.items = rest.items.map(c => (c.m ? cleanTree(c) : c));
    if (rest.item) rest.item = rest.item.m ? cleanTree(rest.item) : rest.item;
    return rest;
}
/** Node provenance records, with `item` support (same rules as lib.mjs nodesOf). */
export function nodesOf(node, side, path = '$', out = [], inherited = null) {
    if (node === null) return out;
    const meta = node.m ?? inherited;
    out.push({ side, path, op: node.op, origin: meta.origin, conventions: node.m ? meta.conventions : [], ...(meta.withinConventions ? { withinConventions: meta.withinConventions } : {}) });
    const pass = node.m ? { origin: meta.origin, conventions: [], withinConventions: meta.withinConventions ?? meta.conventions } : inherited;
    (node.items ?? []).forEach((c, i) => nodesOf(c, side, `${path}.items[${i}]`, out, pass));
    if (node.item) nodesOf(node.item, side, `${path}.item`, out, pass);
    return out;
}
const conventionsOf = ns => ns.flatMap(n => n.conventions.map(id => ({ id, side: n.side, path: n.path })));

/** Successor of one original unit. */
export function successorOf(o) {
    if (o.condition.op !== 'and' || o.condition.items.length !== 2) throw Error('G2S_SHAPE ' + o.id);
    const [gate, grade] = o.condition.items;
    const arms = armsOf(o.exclusion, o.arms.length);
    const exclusion = wrap([notArm(grade), ...arms]);
    const alternatives = o.alternatives.map(a => {
        if (a.convention === 'SCOPE-1') return { convention: 'SCOPE-1', alternative: a.alternative, path: '$',
            condition: { op: 'star_present', target: o.palace, starId: o.id.split(':')[1] } };
        if (!Object.hasOwn(a, 'exclusion')) throw Error('G2S_ALTERNATIVE ' + o.id);
        const left = o.arms.length - 1, altArms = a.exclusion === null ? [] : armsOf(a.exclusion, left);
        const cleanGate = cleanTree(notArm(grade));
        return { convention: a.convention, alternative: a.alternative, path: shift(a.path),
            exclusion: altArms.length ? { op: 'or', items: [cleanGate, ...altArms] } : cleanGate };
    });
    const exclusionArms = [
        { path: '$.items[0]', lines: [o.line], rule: 'Grade gate (MDC-P2BR/1#P2-BR, moved from the original condition): not(' + (o.words.length === 1 ? 'brightness ' + o.words[0] : 'brightness 廟 or 旺') + ') at the branch of the function palace holding the star (W2 own table, BR-CONTEST/1 agreement-only, strict 閑). A decided non-matching grade EXCLUDES; an undecided grade (閑, contested, unknown, no referent) is UNRESOLVED and withholds.' },
        ...o.arms.map(a => ({ ...a, path: shift(a.path) })),
    ];
    return { ...o, condition: gate, exclusion, alternatives, arms: exclusionArms,
        notComputable: [...o.notComputable, 'SCH.BRIGHTNESS (successor layout: the grade requirement of the original condition is the exclusion arm $.items[0] = not(grade); same APPLIES set (tools/equivalence.mjs); a decided non-matching seat reports EXCLUDED instead of DOES_NOT_APPLY)'],
        notes: `${o.notes} Successor of the frozen unit of the same id in ../v3-p2-wave-g2-br-units (unregistered, not edited): the condition root is the solo gate and the grade requirement is the exclusion arm $.items[0].` };
}

export const UNITS = Object.values(PACKETS).flatMap(p => p.ids).map(id => {
    const o = ORIGINAL.find(u => u.id === id);
    if (!o) throw Error('G2S_UNKNOWN ' + id);
    return successorOf(o);
});

/** Builds one packet (buildPacket of lib.mjs, with `item`-aware provenance). */
export function buildPacket({ root, file, about }) {
    const cfg = PACKETS[file], lines = loadSource(root);
    const out = cfg.ids.map(id => {
        const u = UNITS.find(x => x.id === id), line = lines[u.line - 1];
        if (!line || line.split(u.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${u.id}`);
        const nodes = [...nodesOf(u.condition, 'condition'), ...nodesOf(u.exclusion, 'exclusion')];
        return {
            unitId: u.id, source: 'P2_AUTHORED', coverage: 'RESEARCH_ONLY', starId: u.host, palace: u.palace, supporting: false, kind: u.kind,
            locator: { source: 'J2', path: SOURCE_PATH, line: u.line, lfLineSha256: sha(line) },
            clause: u.clause, gloss: u.gloss, valence: u.valence, domains: u.domains, timing: 'NATAL',
            condition: cleanTree(u.condition), exclusion: cleanTree(u.exclusion), conventions: conventionsOf(nodes), alternatives: u.alternatives, notComputable: u.notComputable,
            nodes, cohostStarId: null, engineObservedBranchIds: u.branches,
            exclusionArms: u.arms.map(a => ({ ...a, lines: a.lines.map(n => ({ line: n, lfLineSha256: sha(lines[n - 1]) })) })),
            notes: u.notes, witnesses: [], encodeStatus: 'READY_PENDING_DECISION', blockers: [...u.keys].sort(),
        };
    });
    return { schema: 'b3.p2-palace-units/1', about, method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY',
        inputs: { source: { path: SOURCE_PATH, fileLfSha256: SOURCE_FILE_SHA256 }, witnessInputs: null, supersedesPacketDir: 'docs/knowledge/research/v3-p2-wave-g2-br-units' },
        counts: { units: out.length, witnesses: 0, notAuthored: 0 }, units: out, notAuthored: [] };
}
export { SAT6 };

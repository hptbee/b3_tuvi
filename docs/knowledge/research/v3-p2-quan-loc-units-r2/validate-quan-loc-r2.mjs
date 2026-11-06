// Static validator for the Quan Lộc successor packet r2. No engine cast: the engine-dependent checks are tools/verify-witnesses.mjs.
//   node validate-quan-loc-r2.mjs        prints "OK ..." or the error list (exit 1)
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { literalExpected, EVIDENCE_CLASS } from './tools/search-witnesses.mjs';
import { REQUIRED_ROLES } from './tools/verify-witnesses.mjs';
import { SOURCE_PATH, SOURCE_FILE_SHA256, PALACE, BASE_PACKET, BASE_PACKET_SHA256, MALEFICS, MINORS } from './units.src.mjs';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const HERE = fileURLToPath(new URL('./', import.meta.url));
const lf = p => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const R2_PINS = 'backend/src/knowledge/semantics/interpretationV3/quan-loc-r2-registry-pins.v1.json';
const BASE_PINS = 'backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json';
const RELEASE_ARTIFACT = 'backend/src/knowledge/v3Release/v3-release.v1.json';
// The only fields a successor may change, and the only fields it may add, relative to the unit it supersedes.
export const REPLACED = ['exclusion', 'conventions', 'alternatives', 'notComputable', 'nodes', 'notes', 'witnesses'];
export const ADDED = ['exclusionSourceLines', 'exclusionArms', 'supersedes'];
// Independent reading of each CO-1 arm from the literal source line: the minor star's Chinese name and the wording that keys the arm.
const CN = { hoa_tinh: '火星', van_khuc: '文曲', ta_phu: '左輔', huu_bat: '右弼', kinh_duong: '擎羊', da_la: '陀羅', linh_tinh: '鈴星' };
const ARMS = [
    { line: [762], star: 'hoa_tinh', key: '早年成敗', kind: 'determinate' },
    { line: [756, 757, 758], star: null, key: '火鈴空劫', kind: 'minor_malefic' },
    { line: [758], star: 'huu_bat', key: '陷宮', kind: 'brightness' },
    { line: [760], star: 'kinh_duong', key: '陷地', kind: 'brightness' },
    { line: [761], star: 'da_la', key: '加吉星', kind: 'set' },
    { line: [763], star: 'linh_tinh', key: '陷地', kind: 'brightness' },
];
const tokenOf = id => 'v3u-' + Buffer.from(id, 'utf8').toString('base64url');
const sp = starId => ({ op: 'star_present', target: PALACE, starId });

export function validate({ packet = JSON.parse(lf(HERE + 'quan-loc-units-r2.json')), pins = JSON.parse(lf(ROOT + R2_PINS)), root = ROOT } = {}) {
    const errors = [], err = (where, code, detail) => errors.push({ where, code, ...(detail === undefined ? {} : { detail }) });
    const text = lf(root + SOURCE_PATH);
    if (sha(text) !== SOURCE_FILE_SHA256) err('source', 'SOURCE_FILE_HASH');
    const lines = text.split('\n');
    if (packet.schema !== 'b3.p2-quan-loc-r2-units/1' || packet.method !== 'NONE' || packet.releaseAuthority !== 'NONE' || packet.scope !== 'RESEARCH_ONLY') err('packet', 'PACKET_HEADER');
    if (packet.counts.units !== packet.units.length || packet.counts.blocked !== packet.blocked.length || packet.counts.witnesses !== packet.units.reduce((n, u) => n + u.witnesses.length, 0)) err('packet', 'COUNTS');
    const baseText = lf(root + BASE_PACKET);
    if (sha(baseText) !== BASE_PACKET_SHA256) err('base', 'BASE_PACKET_HASH');
    const base = JSON.parse(baseText), basePins = JSON.parse(lf(root + BASE_PINS));
    const baseDigests = Object.assign({}, ...basePins.families.map(f => f.units));
    const release = JSON.parse(lf(root + RELEASE_ARTIFACT)), releaseIds = new Set(release.candidates.map(c => c.candidateId));
    for (const u of packet.units) {
        const w = u.unitId, original = base.units.find(x => x.unitId === w);
        if (!original) { err(w, 'SUCCESSOR_BASE_MISSING'); continue; }
        // Scope: everything outside REPLACED/ADDED is the superseded unit, byte for byte.
        const keys = Object.keys(u), baseKeys = Object.keys(original);
        if (JSON.stringify(keys) !== JSON.stringify([...baseKeys, ...ADDED])) err(w, 'SUCCESSOR_FIELDS', keys);
        for (const k of baseKeys) if (!REPLACED.includes(k) && JSON.stringify(u[k]) !== JSON.stringify(original[k])) err(w, 'SUCCESSOR_SCOPE', k);
        if (original.exclusion !== null) err(w, 'BASE_NOT_PLAIN');
        // Binding to the exact superseded bytes, as both registrations pin them.
        const s = u.supersedes ?? {};
        if (s.packetRef !== BASE_PACKET || s.packetFileSha256 !== BASE_PACKET_SHA256 || s.unitId !== w || s.unitDigest !== reviewedDigest(original) || baseDigests[w] !== s.unitDigest) err(w, 'SUPERSEDES_BINDING');
        const fam = pins.families.find(f => Object.hasOwn(f.units, w));
        if (!fam || fam.units[w] !== reviewedDigest(u) || fam.supersedes?.[w]?.unitDigest !== s.unitDigest) err(w, 'REGISTRY_PIN_DIGEST');
        if (u.encodeStatus !== 'READY' || u.blockers.length || u.palace !== PALACE) err(w, 'STATUS');
        // Exclusion: the six CO-1 arms, each read against its literal source line.
        const want = { op: 'or', items: [sp('hoa_tinh'), { op: 'and', items: [{ op: 'or', items: MINORS.map(sp) }, { op: 'or', items: MALEFICS.map(sp) }] },
            ...['huu_bat', 'kinh_duong'].map(st => ({ op: 'and', items: [sp(st), { op: 'brightness', target: PALACE, star: st, grades: ['H'] }] })),
            { op: 'and', items: [sp('da_la'), { op: 'unresolved', operand: 'formation' }] },
            { op: 'and', items: [sp('linh_tinh'), { op: 'brightness', target: PALACE, star: 'linh_tinh', grades: ['H'] }] }] };
        if (JSON.stringify(u.exclusion) !== JSON.stringify(want)) err(w, 'EXCLUSION_SHAPE');
        ARMS.forEach((a, i) => {
            const arm = u.exclusionArms?.[i];
            if (!arm || arm.path !== `$.items[${i}]` || JSON.stringify(arm.lines) !== JSON.stringify(a.line)) err(w, 'ARM_LINES', i);
            for (const n of a.line) {
                const line = lines[n - 1] ?? '';
                if (n < 755 || n > 763) err(w, 'ARM_OUTSIDE_SUPPORTING_ENTRIES', n);
                const starName = a.star ? CN[a.star] : CN[MINORS[a.line.indexOf(n)]];
                if (!line.startsWith(starName) || !line.includes(a.kind === 'minor_malefic' ? (n === 757 || n === 758 ? '陀火鈴空劫' : a.key) : a.key)) err(w, 'ARM_NOT_IN_SOURCE', n);
            }
        });
        const lineRefs = u.exclusionSourceLines ?? [];
        if (JSON.stringify(lineRefs.map(r => r.line)) !== JSON.stringify([756, 757, 758, 760, 761, 762, 763])) err(w, 'EXCLUSION_LINES');
        for (const r of lineRefs) if (sha(lines[r.line - 1] ?? '') !== r.lfLineSha256) err(w, 'EXCLUSION_LINE_HASH', r.line);
        // Provenance: CO-1 on the union; host gate, R-GRADE, brightness and undefined-set leaves where they belong.
        const node = p => u.nodes.find(n => n.side === 'exclusion' && n.path === p);
        const expectTags = { '$': ['CO-1'], '$.items[1].items[1]': ['B3-ADJ-v1-016'], '$.items[2]': ['R-GRADE'], '$.items[3]': ['R-GRADE'], '$.items[5]': ['R-GRADE'],
            '$.items[2].items[1]': ['SCH.BRIGHTNESS'], '$.items[3].items[1]': ['SCH.BRIGHTNESS'], '$.items[5].items[1]': ['SCH.BRIGHTNESS'], '$.items[4].items[1]': ['RU.UNDEFINED_SET'] };
        for (const [p, tags] of Object.entries(expectTags)) if (JSON.stringify(node(p)?.conventions) !== JSON.stringify(tags)) err(w, 'NODE_CONVENTIONS', p);
        if (u.nodes.filter(n => n.side === 'exclusion').some(n => n.path !== '$' && !n.withinConventions?.includes('CO-1'))) err(w, 'NODE_WITHIN_CO1');
        if (JSON.stringify(u.nodes.filter(n => n.side === 'condition')) !== JSON.stringify(original.nodes)) err(w, 'CONDITION_NODES');
        if (!u.alternatives.some(a => a.convention === 'CO-1' && a.exclusion === null)) err(w, 'CO1_ALTERNATIVE');
        // Witnesses: literal expectations on the recorded facts, every required role.
        const roles = u.witnesses.map(x => x.role);
        if (JSON.stringify([...roles].sort()) !== JSON.stringify([...REQUIRED_ROLES].sort())) err(w, 'WITNESS_ROLES', roles);
        for (const x of u.witnesses) {
            const id = `${w}#${x.role}`;
            if (x.kind !== 'ENGINE_CAST' || x.evidenceClass !== EVIDENCE_CLASS) err(id, 'WITNESS_LABEL');
            if (x.role === 'uncertain') { if (x.expected !== 'NOT_EVALUABLE') err(id, 'UNCERTAIN_EXPECTED'); continue; }
            const lit = literalExpected(x.facts, u.starId, u.cohostStarId);
            if (x.expected !== lit) err(id, 'EXPECTED_NOT_LITERAL', { literal: lit });
            const roleWant = { positive_a: 'APPLIES', positive_b: 'APPLIES', excluded_hoa_tinh: 'EXCLUDED', excluded_minor_malefic: 'EXCLUDED', unresolved_kinh_duong: 'UNRESOLVED',
                unresolved_linh_tinh: 'UNRESOLVED', unresolved_da_la: 'UNRESOLVED', unresolved_huu_bat: 'UNRESOLVED', under_convention_opposite: 'APPLIES_UNDER_CONVENTION',
                former_positive_b: 'EXCLUDED', negative_host_only: 'DOES_NOT_APPLY', negative_cohost_opposite: 'DOES_NOT_APPLY', negative_host_absent: 'DOES_NOT_APPLY' }[x.role];
            if (x.expected !== roleWant) err(id, 'WITNESS_SHAPE');
            if ((x.facts.branchId + 5) % 12 + 1 !== x.facts.oppositeBranchId) err(id, 'OPPOSITE_BRANCH');
        }
        if (JSON.stringify(u.witnesses.find(x => x.role === 'former_positive_b')?.cast) !== JSON.stringify(original.witnesses.find(x => x.role === 'positive_b')?.cast)) err(w, 'FORMER_POSITIVE_B');
    }
    for (const b of packet.blocked) {
        const w = b.unitId, line = lines[b.locator?.line - 1] ?? '';
        if (b.encodeStatus === 'READY' || b.registered !== false || b.releaseCandidate !== false || !b.blockers?.length) err(w, 'BLOCKED_STATUS');
        if (pins.families.some(f => Object.hasOwn(f.units, w)) || Object.hasOwn(baseDigests, w)) err(w, 'BLOCKED_REGISTERED');
        if (releaseIds.has(tokenOf(w))) err(w, 'BLOCKED_IN_RELEASE_ARTIFACT');
        if (sha(line) !== b.locator.lfLineSha256 || line.split(b.clause).length !== 2) err(w, 'BLOCKED_SOURCE');
        for (const k of ['R1', 'R2', 'R3', 'R4']) if (typeof b.readings?.[k] !== 'string' || !b.readings[k]) err(w, 'BLOCKED_READING', k);
    }
    if (pins.families.length !== 1 || pins.families[0].packet !== reviewedDigest(packet) || Object.keys(pins.families[0].units).length !== packet.units.length) err('pins', 'PACKET_PIN');
    for (const [p, digest] of Object.entries(pins.files)) if (sha(lf(root + p)) !== digest) err('pins', 'PINNED_FILE_HASH', p);
    if (sha(lf(root + BASE_PINS)) !== pins.base?.fileSha256) err('pins', 'BASE_PINS_CHANGED');
    // Frozen inputs are untouched: the Ref001 packet still has the digest the existing registry pins.
    const ref = JSON.parse(lf(root + 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json'));
    const refPins = JSON.parse(lf(root + 'backend/src/knowledge/semantics/interpretationV3/p2-registry-pins.v1.json'));
    if (reviewedDigest(ref) !== refPins.packet) err('frozen', 'REF001_PACKET_CHANGED');
    return errors;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const errors = validate();
    if (errors.length) { console.log(JSON.stringify(errors, null, 2)); process.exit(1); }
    const p = JSON.parse(lf(HERE + 'quan-loc-units-r2.json'));
    console.log(`OK: ${p.units.length} successor unit(s), ${p.counts.witnesses} witnesses, ${p.blocked.length} blocked (not registered); pins, bindings, arms and literal expectations verified.`);
}

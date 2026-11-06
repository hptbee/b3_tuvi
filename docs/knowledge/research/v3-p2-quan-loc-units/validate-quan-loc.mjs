// Static validator for the Quan Lộc batch-1 packet. No engine cast: the engine-dependent checks are tools/verify-witnesses.mjs.
//   node validate-quan-loc.mjs        prints "OK ..." or the error list (exit 1)
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { literalExpected, EVIDENCE_CLASS } from './tools/search-witnesses.mjs';
import { SOURCE_PATH, SOURCE_FILE_SHA256, PALACE } from './units.src.mjs';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const HERE = fileURLToPath(new URL('./', import.meta.url));
const lf = p => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
// Independent derivation of host and co-host from the literal clause: Chinese star names (not the ids the units carry).
const CN = { that_sat: '七殺', vu_khuc: '武曲', liem_trinh: '廉貞', tham_lang: '貪狼', thai_am: '太陰', thien_dong: '天同', thai_duong: '太陽', tu_vi: '紫微', thien_phu: '天府' };
const MAIN = new Set(Object.keys(CN));
const ROLES = ['positive_a', 'positive_b', 'negative_host_only', 'negative_cohost_opposite', 'negative_host_absent', 'uncertain'];
export const LINE_RANGE = [737, 764];
const REGISTRY_PINS = 'backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json';
const RELEASE_ARTIFACT = 'backend/src/knowledge/v3Release/v3-release.v1.json';

export function validate({ packet = JSON.parse(lf(HERE + 'quan-loc-units.json')), pins = JSON.parse(lf(ROOT + REGISTRY_PINS)), root = ROOT } = {}) {
    const errors = [], err = (where, code, detail) => errors.push({ where, code, ...(detail === undefined ? {} : { detail }) });
    const text = lf(root + SOURCE_PATH);
    if (sha(text) !== SOURCE_FILE_SHA256) err('source', 'SOURCE_FILE_HASH');
    const lines = text.split('\n');
    if (packet.schema !== 'b3.p2-quan-loc-units/1' || packet.method !== 'NONE' || packet.releaseAuthority !== 'NONE' || packet.scope !== 'RESEARCH_ONLY') err('packet', 'PACKET_HEADER');
    if (packet.counts.units !== packet.units.length || packet.counts.witnesses !== packet.units.reduce((n, u) => n + u.witnesses.length, 0)) err('packet', 'COUNTS');
    const ids = new Set(), keys = new Set(), notAuthored = new Set((packet.notAuthored ?? []).map(n => `${n.line}:${n.clause}`));
    const ref = JSON.parse(lf(root + 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json'));
    const refKeys = new Set(ref.units.filter(u => u.locator).map(u => `${u.locator.line}:${u.clause}`)), refIds = new Set(ref.units.map(u => u.unitId));
    const release = lf(root + RELEASE_ARTIFACT);
    for (const u of packet.units) {
        const w = u.unitId;
        if (ids.has(w)) err(w, 'DUPLICATE_ID');
        ids.add(w);
        if (!/^P2:[a-z_]+:quan_loc:\d+$/.test(w) || refIds.has(w)) err(w, 'ID');
        if (u.palace !== PALACE || u.supporting !== false || u.source !== 'P2_AUTHORED' || u.coverage !== 'RESEARCH_ONLY' || u.kind !== 'CO_HOST_VARIANT') err(w, 'ANCHOR_OR_KIND');
        if (u.encodeStatus !== 'READY' || u.blockers.length || u.timing !== 'NATAL') err(w, 'STATUS');
        if (!MAIN.has(u.starId) || !MAIN.has(u.cohostStarId) || u.starId === u.cohostStarId) err(w, 'STARS');
        if (u.exclusion !== null || u.conventions.length || u.alternatives.length || u.notComputable.length) err(w, 'EXCLUSION_OR_CONVENTION');
        if (!['FAVOURABLE', 'UNFAVOURABLE', 'MIXED', 'NEUTRAL'].includes(u.valence) || !u.domains.length || !u.gloss) err(w, 'STATEMENT');
        // Source: exact line, hash, unique clause, inside 官祿宮, entry of the host, clause of the co-host.
        const L = u.locator;
        if (L.source !== 'J2' || L.path !== SOURCE_PATH || L.line < LINE_RANGE[0] || L.line > LINE_RANGE[1]) err(w, 'LOCATOR');
        const line = lines[L.line - 1] ?? '';
        if (sha(line) !== L.lfLineSha256) err(w, 'LINE_HASH');
        if (line.split(u.clause).length !== 2) err(w, 'CLAUSE_NOT_UNIQUE_IN_LINE');
        if (!line.startsWith(CN[u.starId] ?? 'NO_SUCH_STAR')) err(w, 'HOST_ENTRY');
        if (!u.clause.startsWith(CN[u.cohostStarId] + '同')) err(w, 'COHOST_NOT_IN_CLAUSE');
        const key = `${L.line}:${u.clause}`;
        if (keys.has(key)) err(w, 'DUPLICATE_SOURCE_IDENTITY');
        keys.add(key);
        if (refKeys.has(key)) err(w, 'ALREADY_AUTHORED_IN_REF001');
        if (notAuthored.has(key)) err(w, 'CLAUSE_IS_NOT_AUTHORED_RECORD');
        // Condition: exactly host present AND host+cohost in the same Quan Lộc, all SOURCE_STATED.
        const want = { op: 'and', items: [{ op: 'star_present', target: PALACE, starId: u.starId }, { op: 'same_palace', target: PALACE, starIds: [u.starId, u.cohostStarId] }] };
        if (JSON.stringify(u.condition) !== JSON.stringify(want)) err(w, 'CONDITION_SHAPE');
        const paths = ['$', '$.items[0]', '$.items[1]'], ops = ['and', 'star_present', 'same_palace'];
        if (u.nodes.length !== 3 || !u.nodes.every((n, i) => n.side === 'condition' && n.path === paths[i] && n.op === ops[i] && n.origin === 'SOURCE_STATED' && n.conventions.length === 0)) err(w, 'NODES');
        // Witnesses.
        const roles = u.witnesses.map(x => x.role);
        if (roles.slice().sort().join() !== ROLES.slice().sort().join()) err(w, 'WITNESS_ROLES', roles);
        for (const x of u.witnesses) {
            const id = `${w}#${x.role}`;
            if (x.kind !== 'ENGINE_CAST' || x.evidenceClass !== EVIDENCE_CLASS) err(id, 'WITNESS_LABEL');
            if (x.role === 'uncertain') { if (x.expected !== 'NOT_EVALUABLE') err(id, 'UNCERTAIN_EXPECTED'); continue; }
            const f = x.facts, lit = literalExpected(f, u.starId, u.cohostStarId);
            if (x.expected !== lit) err(id, 'EXPECTED_NOT_LITERAL', { literal: lit });
            const h = f.stars.includes(u.starId), c = f.stars.includes(u.cohostStarId), o = f.oppositeStars.includes(u.cohostStarId);
            const shape = { positive_a: h && c, positive_b: h && c, negative_host_only: h && !c && !o, negative_cohost_opposite: h && !c && o, negative_host_absent: !h && c }[x.role];
            if (!shape) err(id, 'WITNESS_SHAPE');
            if (x.role === 'positive_a' && f.branchId !== u.engineObservedQuanLocBranchIds[0]) err(id, 'POSITIVE_BRANCH');
            if (x.role === 'positive_b' && f.branchId !== u.engineObservedQuanLocBranchIds[1]) err(id, 'POSITIVE_BRANCH');
            if ((f.branchId + 5) % 12 + 1 !== f.oppositeBranchId) err(id, 'OPPOSITE_BRANCH');
        }
        if (!u.witnesses.some(x => x.expected === 'APPLIES') || !u.witnesses.some(x => x.expected === 'DOES_NOT_APPLY')) err(w, 'WITNESS_OUTCOMES');
        // Registration pin.
        const fam = pins.families.find(f => Object.hasOwn(f.units, w));
        if (!fam || fam.units[w] !== reviewedDigest(u)) err(w, 'REGISTRY_PIN_DIGEST');
        // Not registered for release.
        if (release.includes(w)) err(w, 'UNIT_IN_RELEASE_ARTIFACT');
    }
    const fam = pins.families[0];
    if (!fam || pins.families.length !== 1 || fam.packet !== reviewedDigest(packet) || Object.keys(fam.units).length !== packet.units.length) err('pins', 'PACKET_PIN');
    if (fam && JSON.stringify(fam.stars) !== JSON.stringify([...new Set(packet.units.map(u => u.starId))].sort())) err('pins', 'STAR_SET');
    for (const [p, digest] of Object.entries(pins.files)) if (sha(lf(root + p)) !== digest) err('pins', 'PINNED_FILE_HASH', p);
    // Frozen inputs are untouched: the Ref001 packet still has the digest the existing registry pins.
    const refPins = JSON.parse(lf(root + 'backend/src/knowledge/semantics/interpretationV3/p2-registry-pins.v1.json'));
    if (reviewedDigest(ref) !== refPins.packet) err('frozen', 'REF001_PACKET_CHANGED');
    return errors;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const errors = validate();
    if (errors.length) { console.log(JSON.stringify(errors, null, 2)); process.exit(1); }
    const p = JSON.parse(lf(HERE + 'quan-loc-units.json'));
    console.log(`OK: ${p.units.length} units, ${p.counts.witnesses} witnesses, ${p.notAuthored.length} not authored; pins, hashes, shapes and literal expectations verified.`);
}

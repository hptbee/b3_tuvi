// Pinned loader of the raw M3 units (six frozen research packets) for domain-contract decisions.
// Reads blockers[], notComputable[], conventions[], nodes[], seatLabel, locator of each unit by unitId. Research bytes are never edited.
// Every file is verified by its LF sha256 against the existing wave1/wave2 registration pins; a mismatch throws (fail closed).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { P1_REGISTRY } from './contracts.js';
import { repositoryRoot } from './loadAuthority.js';

const R = 'docs/knowledge/research/';
export const M3_PACKETS = Object.freeze([
    { tag: 'W1A', path: `${R}v3-m3-menh-wave1a-units/menh-wave1a-units.json`, pins: 'wave1' },
    { tag: 'W1B', path: `${R}v3-m3-menh-wave1b-units/wave1b-units.json`, pins: 'wave1' },
    { tag: 'W2A', path: `${R}v3-m3-menh-wave2a-units/wave2a-units.json`, pins: 'wave2' },
    { tag: 'W2B', path: `${R}v3-m3-menh-wave2b-units/wave2b-units.json`, pins: 'wave2' },
    { tag: 'W2C', path: `${R}v3-m3-menh-wave2c-units/wave2c-units.json`, pins: 'wave2' },
    { tag: 'GAP', path: `${R}v3-m3-menh-wave2-existing-reconciliation/gap-units.json`, pins: 'wave2' },
]);
const PIN_FILES = Object.freeze({
    wave1: 'backend/src/knowledge/semantics/interpretationV3/wave1-registry-pins.v1.json',
    wave2: 'backend/src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json',
});
export const M3_UNIT_COUNT = 313;

const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };
const fail = (code) => { throw new Error(code); };

function readLf(root, rel) {
    const bytes = readFileSync(resolve(root, rel));
    if (bytes.length > 8 << 20) fail('M3_SOURCE_LIMIT');
    return bytes.toString('utf8').replaceAll('\r\n', '\n');
}

/** The full replacement tree(s) a recorded alternative carries ({condition?, exclusion?}), or null when it carries none. */
const treeOf = (a) => {
    const tree = {};
    for (const side of ['condition', 'exclusion']) if (Object.hasOwn(a, side)) tree[side] = a[side];
    return Object.keys(tree).length ? tree : null;
};

const TRUSTED_M3_VIEWS = new WeakSet();
const TRUSTED_M3_REGISTRIES = new WeakSet();
export const isTrustedM3View = (v) => v !== null && typeof v === 'object' && TRUSTED_M3_VIEWS.has(v);
export const isTrustedM3Registry = (r) => r !== null && typeof r === 'object' && TRUSTED_M3_REGISTRIES.has(r);

export function m3UnitViewFromRaw(raw, packetTag = 'W2B') {
    const conventionEntries = (raw.conventions ?? []).map((c) => ({ id: c.id, side: c.side, path: c.path }));
    const treeIds = new Set([...conventionEntries.map((c) => c.id), ...(raw.nodes ?? []).flatMap((n) => [...(n.conventions ?? []), ...(n.withinConventions ?? [])])]);
    const usedIds = new Set([...conventionEntries.map((c) => c.id), ...(raw.nodes ?? []).flatMap((n) => n.conventions ?? [])]);
    const view = deepFreeze({
        unitId: raw.unitId, packet: packetTag, encodeStatus: raw.encodeStatus, blockers: [...(raw.blockers ?? [])],
        notComputable: [...(raw.notComputable ?? [])], conventions: conventionEntries, treeIds: [...treeIds].sort(), usedIds: [...usedIds].sort(),
        alternatives: (raw.alternatives ?? []).map((a) => ({ convention: a.convention, alternative: a.alternative, side: a.side ?? null, path: a.path ?? null, dropsRelations: a.dropsRelations === true, tree: treeOf(a) })),
        // GAP units record RU.READING_OPEN readings in readingAlternatives[] (not executed by the engine plan): D8-AM3 inputs.
        readingAlternatives: (raw.readingAlternatives ?? []).map((a) => { const [convention, alternative] = String(a.reading ?? '').split('/'); return { convention, alternative: alternative ?? null, side: a.side ?? null, path: a.path ?? null, dropsRelations: a.dropsRelations === true, tree: treeOf(a) }; }),
        clause: typeof raw.clause === 'string' ? raw.clause : '',
        seatLabel: typeof raw.seatLabel === 'string' ? raw.seatLabel : null, starId: raw.starId, locatorSource: raw.locator?.source ?? null,
        timing: raw.timing ?? null, condition: raw.condition ?? null, exclusion: raw.exclusion ?? null,
    });
    TRUSTED_M3_VIEWS.add(view);
    return view;
}

const cache = new Map();
/**
 * { units: Map<unitId, view>, registry: { ok, sha256, conventions: Map<id, {id, origin, alternatives:[ids]}> } }.
 * Cached per root. Throws M3_PACKET_HASH_MISMATCH / M3_PACKET_UNPINNED / M3_UNIT_SET_MISMATCH on any integrity problem.
 */
export function loadM3Units(root = repositoryRoot()) {
    const key = resolve(root);
    if (cache.has(key)) return cache.get(key);
    const pins = { wave1: JSON.parse(readLf(key, PIN_FILES.wave1)).files, wave2: JSON.parse(readLf(key, PIN_FILES.wave2)).files };
    const units = new Map();
    for (const packet of M3_PACKETS) {
        const text = readLf(key, packet.path);
        const pinned = pins[packet.pins][packet.path];
        if (typeof pinned !== 'string') fail('M3_PACKET_UNPINNED');
        if (sha(text) !== pinned) fail('M3_PACKET_HASH_MISMATCH');
        for (const raw of JSON.parse(text).units) {
            if (units.has(raw.unitId)) fail('M3_UNIT_SET_MISMATCH');
            units.set(raw.unitId, m3UnitViewFromRaw(raw, packet.tag));
        }
    }
    if (units.size !== M3_UNIT_COUNT) fail('M3_UNIT_SET_MISMATCH');
    // The p1 convention registry: a changed registry never throws here; it makes every convention-dependent result UNRESOLVED.
    const p1Text = readLf(key, P1_REGISTRY.path);
    const p1Sha = sha(p1Text);
    const p1 = JSON.parse(p1Text);
    const conventions = new Map(p1.conventions.map((c) => [c.id, deepFreeze({ id: c.id, origin: c.origin, alternatives: (c.alternatives ?? []).map((a) => a.id) })]));
    const roThrow = () => { throw new TypeError('M3 conventions registry is read-only'); };
    Object.defineProperties(conventions, {
        set: { value: roThrow },
        delete: { value: roThrow },
        clear: { value: roThrow },
    });
    const registry = deepFreeze({ ok: p1Sha === P1_REGISTRY.sha256 && pins.wave1[P1_REGISTRY.path] === p1Sha && pins.wave2[P1_REGISTRY.path] === p1Sha, sha256: p1Sha, conventions });
    TRUSTED_M3_REGISTRIES.add(registry);
    const loaded = deepFreeze({ units, registry });
    cache.set(key, loaded);
    return loaded;
}

/** Test seam: build a loaded structure with a different registry hash flag (a mutated registry). Never used by production code. */
export function withRegistryHash(loaded, sha256) {
    return { units: loaded.units, registry: { ...loaded.registry, ok: sha256 === P1_REGISTRY.sha256, sha256 } };
}

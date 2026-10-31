// PURE identity mapping. Equal canonical ids across namespaces are only CANDIDATES (a string collision). A pair is
// VERIFIED only on pinned-corpus evidence from the successor's corpus-binding inspector; display names, star names and
// labels are never read. Nothing is merged: both subjects stay, the mapping is a reported relation.
import {fail, freeze, compare, sortedUnique} from './bounds.js';

const sameList = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]);
const isStr = x => typeof x === 'string' && x.length > 0;

function pairStatus(a, b, binding) {
    const spaces = [a.namespace, b.namespace].sort(compare).join('+');
    if (spaces === 'LEGACY_P2_V1+M3_P2_V1') {
        const legacy = a.namespace === 'LEGACY_P2_V1' ? a : b, m3 = legacy === a ? b : a, reasons = [];
        const m3Digest = binding.m3?.corpusUnitsDigest ?? null;
        if (!isStr(binding.legacyUnitsDigest) || !isStr(m3Digest)) reasons.push('CORPUS_BINDING_MISSING');
        else if (binding.legacyUnitsDigest !== m3Digest) reasons.push('UNIFIED_CORPUS_MISMATCH');
        if (!(binding.m3?.corpusHandleUnitIds ?? []).includes(m3.canonicalId)) reasons.push('M3_MEMBER_NOT_PINNED_CORPUS_HANDLE');
        if (!sameList(legacy.palaceIds, m3.palaceIds)) reasons.push('PALACE_ANCHOR_MISMATCH');
        return reasons.length ? {status: 'NOT_INTEGRATED', reasonCodes: sortedUnique(reasons)} : {status: 'VERIFIED_SAME_PINNED_CORPUS_CONTENT', reasonCodes: []};
    }
    if (a.namespace === 'M3_ARCHIVE_V1' || b.namespace === 'M3_ARCHIVE_V1') return {status: 'NOT_INTEGRATED', reasonCodes: ['ARCHIVE_ONLY_NOT_EVALUABLE']};
    if (spaces === 'LEGACY_FORMATION_V1+M5_DEFINITION_V1') return {status: 'NOT_INTEGRATED', reasonCodes: ['M5_P3_FORMATION_ALIAS_UNVERIFIED']};
    if (a.domain !== b.domain) return {status: 'NOT_INTEGRATED', reasonCodes: ['DOMAIN_MISMATCH']};
    return {status: 'NOT_INTEGRATED', reasonCodes: ['NO_REGISTERED_MAPPING_VERIFIER']};
}

/**
 * subjects: [{key, namespace, domain, canonicalId, palaceIds}]; corpusBinding: {legacyUnitsDigest, m3: {corpusUnitsDigest, corpusHandleUnitIds}|null}
 * Returns frozen {mappings: [{canonicalId, members, pairs: [{left, right, status, reasonCodes}]}], corpusMatch}.
 */
export function deriveIdentityMappings({subjects, corpusBinding} = {}) {
    if (!Array.isArray(subjects) || !corpusBinding || typeof corpusBinding !== 'object') fail('UNIFIED_V2_INVALID_MAPPING_INPUT');
    const byKey = new Map();
    for (const s of subjects) {
        if (!isStr(s?.key) || !isStr(s.namespace) || !isStr(s.canonicalId) || !isStr(s.domain) || !Array.isArray(s.palaceIds)) fail('UNIFIED_V2_INVALID_MAPPING_INPUT');
        if (!byKey.has(s.key)) byKey.set(s.key, s);
    }
    const groups = new Map();
    for (const s of byKey.values()) groups.set(s.canonicalId, [...(groups.get(s.canonicalId) ?? []), s]);
    const mappings = [];
    for (const [canonicalId, rows] of [...groups].sort(([a], [b]) => compare(a, b))) {
        if (new Set(rows.map(r => r.namespace)).size < 2) continue;
        const members = rows.slice().sort((a, b) => compare(a.key, b.key)), pairs = [];
        for (let i = 0; i < members.length; i++) for (let j = i + 1; j < members.length; j++) {
            if (members[i].namespace === members[j].namespace) continue;
            pairs.push({left: members[i].key, right: members[j].key, ...pairStatus(members[i], members[j], corpusBinding)});
        }
        mappings.push({canonicalId, members: members.map(m => m.key), pairs});
    }
    const m3Digest = corpusBinding.m3?.corpusUnitsDigest ?? null;
    return freeze({mappings, corpusMatch: isStr(corpusBinding.legacyUnitsDigest) && isStr(m3Digest) && corpusBinding.legacyUnitsDigest === m3Digest});
}

/** Per-subject view: VERIFIED if any pair is verified, else NOT_INTEGRATED if the subject sits in a group, else NO_COUNTERPART. */
export function subjectMappings(derived, keys) {
    const out = new Map(keys.map(k => [k, {status: 'NO_COUNTERPART', counterpartKeys: [], reasonCodes: []}]));
    const seen = new Map(keys.map(k => [k, {reasons: [], verified: [], grouped: false}]));
    for (const m of derived.mappings) {
        for (const k of m.members) if (seen.has(k)) seen.get(k).grouped = true;
        for (const p of m.pairs) for (const [self, other] of [[p.left, p.right], [p.right, p.left]]) {
            const g = seen.get(self); if (!g) continue;
            if (p.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT') g.verified.push(other); else g.reasons.push(...p.reasonCodes);
        }
    }
    for (const [k, g] of seen) {
        if (g.verified.length) out.set(k, {status: 'VERIFIED_SAME_PINNED_CORPUS_CONTENT', counterpartKeys: sortedUnique(g.verified), reasonCodes: []});
        else if (g.grouped) out.set(k, {status: 'NOT_INTEGRATED', counterpartKeys: [], reasonCodes: sortedUnique(g.reasons)});
    }
    return out;
}

/** Source-declared archive migration links only; a link is never a merge and is never activated here. */
export function deriveMigrations({archives, subjects} = {}) {
    if (!Array.isArray(archives) || !Array.isArray(subjects)) fail('UNIFIED_V2_INVALID_MAPPING_INPUT');
    return freeze(archives.filter(a => isStr(a?.declaredTarget)).map(a => ({key: a.key, declaredTarget: a.declaredTarget,
        targetKeys: sortedUnique(subjects.filter(s => s.canonicalId === a.declaredTarget && s.key !== a.key).map(s => s.key)),
        status: 'MIGRATION_NOT_ACTIVATED'})).sort((a, b) => compare(a.key, b.key)));
}

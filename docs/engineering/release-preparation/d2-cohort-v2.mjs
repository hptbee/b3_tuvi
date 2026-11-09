// Shared final step for the decisions-2 palace cohorts (*-d2-cohort): emits schema b3.v3-wave-editorial-candidates/2.
// - keeps only the cohort source ids v3Inputs.derivePreparedPalaceCohort allows (decision documents are cited in prose only);
// - adds one DECISION-RECORD:<adoptionName> source per contract the units wait on (the pinned AI_DELEGATED records);
// - adds servedUnder { decisions, adoptionRecordSha256s } per candidate from the packet unit's blockers (CONTRACTS order).
// It grants nothing: the records are inactive until they are on origin/main.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const sha = (b) => createHash('sha256').update(b).digest('hex');
const RECORDS = [ // CONTRACTS order: MDC-D3/1 precedes MDC-P2SETS/1
    { prefix: 'MDC-D3/1#', id: 'DECISION-RECORD:M3-D3', path: 'docs/planning/adoption/M3-D3.ai-delegated.json' },
    { prefix: 'MDC-P2SETS/1#', id: 'DECISION-RECORD:P2-SETS', path: 'docs/planning/adoption/P2-SETS.ai-delegated.json' },
];
const FIXED = new Set(['P2-PACKET', 'P1-RELATIONS', 'P1-CONVENTIONS', 'P2-CONVENTIONS', 'EDITORIAL-POLICY', 'P6-PRESENTATION']);
export function toV2(c) {
    const packet = JSON.parse(readFileSync(ROOT + c.unitsRef.path, 'utf8'));
    const keysOf = (id) => [...packet.units.find((u) => u.unitId === id).blockers].sort();
    const used = RECORDS.filter((r) => c.candidates.some((x) => keysOf(x.unitId).some((k) => k.startsWith(r.prefix))));
    const keep = c.sources.filter((s) => FIXED.has(s.id) || /^J2-\d+$/.test(s.id));
    const recSources = used.map((r) => ({ id: r.id, path: r.path, sha256: sha(readFileSync(ROOT + r.path)), hashMethod: 'FULL_FILE_BYTES',
        role: 'AI_DELEGATED_DOMAIN_DECISION record (pinned; inactive until on origin/main)' }));
    const ids = new Set([...keep, ...recSources].map((s) => s.id));
    const candidates = c.candidates.map((x) => {
        const keys = keysOf(x.unitId);
        const recs = RECORDS.filter((r) => keys.some((k) => k.startsWith(r.prefix)));
        const sentenceMap = x.sentenceMap.map((m) => { const s = m.sourceIds.filter((i) => ids.has(i)); return { ...m, sourceIds: s.length ? s : ['P2-PACKET'] }; });
        return { ...x, sentenceMap, servedUnder: { decisions: keys, adoptionRecordSha256s: recs.map((r) => recSources.find((s) => s.id === r.id).sha256) } };
    });
    return { ...c, schema: 'b3.v3-wave-editorial-candidates/2', sources: [...keep, ...recSources], candidates };
}
export const cohortLines = (c) => c.sources.filter((s) => /^J2-\d+$/.test(s.id)).map((s) => Number(s.id.slice(3))).sort((a, b) => a - b);

#!/usr/bin/env node
// R-P1-2 build: derive relations.json (the relation registry Codex consumes in H-P1-5) from the contextual-stars-v2
// packet (mutual-exclusion and agreement groups, conflictDisputes, the lint-driven dispute list, overlaps, the profile's
// own disputes, the CSI-D cell disputes) and apply relation-rulings.json. Never infers a relation from valence: a
// valence-only (lint-driven) pair is UNVERIFIED_LINT, not contradicts. `--check` fails if the committed file is stale.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HERE, ROOT, SPECS_PATH, PROFILE_PATH } from './build.mjs';

const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const lf = (t) => t.replace(/\r\n/g, '\n');
export const OUT = 'relations.json';
const COVERAGE_PATH = 'docs/knowledge/research/contextual-stars-v1/COVERAGE_MATRIX.json';
const CLAIMS_PATH = 'docs/knowledge/interpretation-claims.json';
const DOMAIN_PATH = 'backend/src/knowledge/semantics/profiles/b3-domain-candidates.v1.json';
const key = (a, b) => [a, b].sort().join(' | ');
// How a relation acts in the generalized Rule E (contract §6.3, §7.1). LIVE_PEER: a live peer makes both CONTESTED.
export const PEER_EFFECT = { contradicts: 'LIVE_PEER', qualifies: 'SHOWN_TOGETHER', supports: 'SHOWN_TOGETHER', variant_of: 'SHOWN_TOGETHER', supersedes: 'REPLACES_RIGHT' };

export function buildRelations() {
    const specs = read(SPECS_PATH); const profile = read(PROFILE_PATH); const coverage = read(COVERAGE_PATH);
    const rulings = JSON.parse(readFileSync(join(HERE, 'relation-rulings.json'), 'utf8')).rulings;
    const cand = new Map(specs.candidates.map((c) => [c.id, c]));
    const claims = new Set((read(CLAIMS_PATH).claims || read(CLAIMS_PATH)).map((c) => c.claimId));
    const domain = read(DOMAIN_PATH); const domainIds = new Set((domain.entries || domain.candidates || []).map((e) => e.entryId || e.id));
    const duplicates = new Set((specs.duplicates || []).map((d) => d.id));
    const anchors = (ids) => {
        const cs = ids.map((i) => cand.get(i)).filter(Boolean);
        const palaces = [...new Set(cs.map((c) => c.palaceRole))];
        return { functionPalace: palaces.length === 1 ? palaces[0] : palaces, stars: [...new Set(cs.flatMap((c) => [c.starId, ...(c.pairStars || [])]))].sort() };
    };
    const ev = (c) => (c?.evidence || []).filter((e) => e.role === 'primary').map((e) => ({ source: e.source, startLine: e.startLine, endLine: e.endLine, lfSha256: e.lfSha256 }));
    const rel = new Map(); const errors = [];
    const put = (r) => { const k = key(r.left, r.right); if (!rel.has(k)) rel.set(k, r); else rel.get(k).alsoFrom = [...(rel.get(k).alsoFrom || []), r.source]; };

    for (const g of specs.groups) {
        if (g.kind === 'DISSOLVED_RECORD') continue;
        const m = (g.members || []).map((x) => (typeof x === 'string' ? x : x.id || x.entryId)).filter(Boolean);
        for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) {
            const type = g.kind === 'MUTUAL_EXCLUSION' ? 'contradicts' : 'supports';
            put({ left: m[i], right: m[j], type, status: 'PACKET_RULED', peerEffect: PEER_EFFECT[type], anchors: anchors([m[i], m[j]]), scope: 'CONDITIONAL: where both conditions hold.',
                source: g.id, rationale: `${g.kind} ${g.id}: ${g.title}${g.conflictAxis ? ` (axis: ${g.conflictAxis})` : ''}${g.precedence ? `; precedence ${g.precedence}` : ''}.`, evidence: (g.evidence || []).map(({ source, startLine, endLine, lfSha256 }) => ({ source, startLine, endLine, lfSha256 })),
                witnessIndependence: type === 'supports' ? 'SAME_FAMILY' : undefined });
        }
    }
    const lint = new Set((specs.counts.lintDrivenDisputes || []).map((x) => key(x.from, x.against)));
    for (const c of specs.candidates) for (const d of c.conflictDisputes || []) {
        const k = key(c.id, d.against);
        if (rel.has(k)) { rel.get(k).alsoFrom = [...new Set([...(rel.get(k).alsoFrom || []), 'conflictDisputes'])]; continue; }
        const base = { left: c.id, right: d.against, anchors: anchors([c.id, d.against]), evidence: [...ev(c), ...ev(cand.get(d.against))], source: 'conflictDisputes', packetNote: d.note, coMatch: d.coMatch };
        if (d.coMatch === 'NEVER_ON_GRID') put({ ...base, type: null, status: 'DISJOINT_NO_RELATION', peerEffect: 'NONE', rationale: 'Never co-match on the packet grid; declared for the linter only (neither side disputed by it).', lintDriven: lint.has(k) });
        else if (lint.has(k)) put({ ...base, type: null, status: 'UNVERIFIED_LINT', peerEffect: 'LIVE_PEER', rationale: 'Opposite-valence pair the linter could not prove non-co-matching (SPECS rules LINT-DISPUTE). Valence alone is not a contradiction: needs a domain ruling. Fail-closed as a live peer until ruled.' });
        else {
            const shared = (c.disputes || []).filter((x) => (cand.get(d.against)?.disputes || []).includes(x));
            put({ ...base, type: 'contradicts', status: 'PACKET_RULED', peerEffect: 'LIVE_PEER', disputeRefs: shared, rationale: `Declared SOURCE_CONFLICT on both sides (co-match POSSIBLE)${shared.length ? `; shared disputes ${shared.join(', ')}` : ''}.` });
        }
    }
    for (const c of specs.candidates) for (const o of c.overlaps || []) {
        if (o.kind === 'provisional_decision') continue; // decision refinements are R-P1-3 provenance, not unit relations
        if (o.kind === 'claim' && o.relation === 'REFINES') put({ left: c.id, right: o.target, type: 'qualifies', status: 'PACKET_RULED', peerEffect: 'SHOWN_TOGETHER', anchors: anchors([c.id]), source: 'overlaps', rationale: o.note, evidence: ev(c) });
        else if (o.relation === 'DISJOINT') put({ left: c.id, right: o.target, type: null, status: 'DISJOINT_NO_RELATION', peerEffect: 'NONE', anchors: anchors([c.id]), source: 'overlaps', rationale: o.note, evidence: ev(c) });
        else errors.push(`${c.id}: unmapped overlap ${o.kind}/${o.relation}`);
    }
    // Profile-level declared disputes not carried by conflictDisputes (e.g. the DSP-66 SOURCE_CONFLICT set).
    for (const e of profile.entries) for (const d of e.disputes || []) {
        if (!d.against || rel.has(key(e.entryId, d.against))) continue;
        const c = cand.get(e.entryId); const shared = (c?.disputes || []).filter((x) => (cand.get(d.against)?.disputes || []).includes(x));
        const k = key(e.entryId, d.against);
        if (d.code === 'SOURCE_CONFLICT') put({ left: e.entryId, right: d.against, type: lint.has(k) ? null : 'contradicts', status: lint.has(k) ? 'UNVERIFIED_LINT' : 'PACKET_RULED', peerEffect: 'LIVE_PEER', anchors: anchors([e.entryId, d.against]), evidence: [...ev(c), ...ev(cand.get(d.against))], source: 'profile.disputes', disputeRefs: shared, rationale: `Profile-declared SOURCE_CONFLICT${shared.length ? ` (${shared.join(', ')})` : ''}: reported both, no winner.` });
        else errors.push(`${e.entryId}: unmapped profile dispute code ${d.code} against ${d.against}`);
    }
    // Authored rulings override derived ones for the same pair.
    for (const r of rulings) {
        const k = key(r.left, r.right);
        const prior = rel.get(k);
        rel.set(k, { ...r, source: r.id, supersedesDerived: prior ? { type: prior.type, status: prior.status, source: prior.source } : null });
        for (const e of r.evidence) {
            const src = specs.sources[e.source]; const line = src && lf(readFileSync(join(ROOT, src.path), 'utf8')).split('\n').slice(e.startLine - 1, e.endLine).join('\n');
            if (!line || !line.includes(e.quote)) errors.push(`${r.id}: quote not found at ${e.source}:${e.startLine}: ${e.quote}`);
        }
    }
    // Lossless check: every profile dispute with an `against` is represented.
    for (const e of profile.entries) for (const d of e.disputes || []) if (d.against && !rel.has(key(e.entryId, d.against))) errors.push(`${e.entryId}: profile dispute against ${d.against} has no relation`);
    // Cell-level disputes (CSI-D) map to unit relations only through rulings or encoded units; listed for the P2 queue.
    const cellDisputes = coverage.disputes.map((d) => ({ id: d.id, kind: d.kind, severity: d.severity, cells: d.cells, summary: d.summary, locators: d.locators,
        proposedHandling: /contradiction/.test(d.kind) ? 'CONTRADICTS_CANDIDATE: rule per unit when both cells are encoded' : /divergence|mismatch|variant/.test(d.kind) ? 'UNRESOLVED: rule per unit (never contradicts by default)' : 'EVIDENCE_NOTE: not a unit relation' }));
    const relations = [...rel.values()].map((r, i) => ({ ...r })).sort((a, b) => key(a.left, a.right).localeCompare(key(b.left, b.right)));
    const counts = { relations: relations.length, byStatus: {}, byType: {}, crossStar: relations.filter((r) => Array.isArray(r.anchors?.stars) && r.anchors.stars.length > 1).length };
    for (const r of relations) { counts.byStatus[r.status] = (counts.byStatus[r.status] || 0) + 1; counts.byType[String(r.type)] = (counts.byType[String(r.type)] || 0) + 1; }
    for (const r of relations) for (const id of [r.left, r.right]) if (!cand.has(id) && !claims.has(id) && !domainIds.has(id) && !duplicates.has(id) && !id.startsWith('P2:')) errors.push(`relation ${r.left} | ${r.right}: unknown unit ${id}`);
    return { doc: { schema: 'b3.v3-relation-registry/1', about: 'R-P1-2 relation registry for H-P1-5 (generalized Rule E). Derived by build-relations.mjs from the contextual-stars-v2 packet plus relation-rulings.json. peerEffect: LIVE_PEER (contract §7.1 row 6 applies), SHOWN_TOGETHER, NONE, REPLACES_RIGHT. UNRESOLVED and UNVERIFIED_LINT are LIVE_PEER until ruled (fail-closed). Rationale: R-P1-2_RELATIONS.md.', counts, relations, cellDisputes }, errors };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { doc, errors } = buildRelations();
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    const text = JSON.stringify(doc, null, 1) + '\n';
    if (process.argv.includes('--check')) {
        if (lf(readFileSync(join(HERE, OUT), 'utf8')) !== text) { console.error(`${OUT} is stale`); process.exit(1); }
        console.log(`${OUT} up to date`);
    } else { writeFileSync(join(HERE, OUT), text); console.log(JSON.stringify(doc.counts, null, 1)); }
}

#!/usr/bin/env node
// R-P1-3 build: apply migration-rulings.json to every existing record and write migration-register.json (one row per
// record: proposed V3 scope, anchors, binding, valence, domains, research status, disputes, node-origin summary from
// R-P1-1, owner decisions it depends on, lossless flag) plus the automated domain checks M1–M8. Deterministic.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HERE, ROOT, SPECS_PATH, PROFILE_PATH } from './build.mjs';

const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const lf = (t) => t.replace(/\r\n/g, '\n');
export const OUT = 'migration-register.json';
const OWNER_OF = { 'SCH.BRIGHTNESS': 'D-1', 'SCH.TU_HOA': 'D-3' };
// Function palaces in ring order; tam hợp at ±4 and the opposite palace at +6 (contract geometry).
const RING = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const ZONE_OF = (p) => { const i = RING.indexOf(p); return [4, 8, 6].map((d) => RING[(i + d) % 12]); };
const ZONE_CONVENTIONS = ['DSP-59', 'DSP-64', 'DSP-65', 'DSP-11', 'FDEF', 'EX-2'];
const listOf = (x, ...keys) => (Array.isArray(x) ? x : keys.map((k) => x[k]).find(Array.isArray) || Object.values(x).find(Array.isArray) || []);
function leaves(n, out = []) { if (!n || typeof n !== 'object') return out; if (Array.isArray(n.items)) n.items.forEach((c) => leaves(c, out)); else if (n.item) leaves(n.item, out); else out.push(n); return out; }

export function buildMigration() {
    const rulings = JSON.parse(readFileSync(join(HERE, 'migration-rulings.json'), 'utf8'));
    const origins = JSON.parse(readFileSync(join(HERE, 'node-origins.json'), 'utf8'));
    const relations = JSON.parse(readFileSync(join(HERE, 'relations.json'), 'utf8')).relations;
    const specs = read(SPECS_PATH); const profile = read(PROFILE_PATH);
    const claims = listOf(read('docs/knowledge/interpretation-claims.json'), 'claims');
    const stars = listOf(read('docs/knowledge/research/star-library-v2/STAR_LIBRARY.json'), 'records', 'stars');
    const supporting = listOf(read('docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json'), 'records', 'stars');
    const formations = listOf(read('docs/knowledge/combination-research.json'), 'combinations', 'formations');
    const inProfile = new Set(profile.entries.map((e) => e.entryId));
    const unitsByOrigin = new Map(origins.units.map((u) => [u.unit, u]));
    const relCount = (id) => relations.filter((r) => r.left === id || r.right === id).length;
    const dm = rulings.valueMaps.domain; const checks = { M1: [], M2: [], M3: [], M4: [], M5: [], M6: [], M7: [], M8: [] };
    const rows = [];

    for (const c of specs.candidates) {
        const u = unitsByOrigin.get(c.id);
        const summary = {}; const conv = new Set();
        for (const n of u?.nodes || []) { summary[n.origin] = (summary[n.origin] || 0) + 1; n.conventions.forEach((x) => conv.add(x)); }
        const owner = [...new Set([...conv].map((x) => OWNER_OF[x] || (/^(DSP-|B3-ADJ|EX-|CO-1|SI-1|RD-10|R-GRADE)/.test(x) ? 'D-8' : null)).filter(Boolean))].sort();
        const domains = dm[c.statement.domain];
        if (!domains) checks.M8.push(`${c.id}: unmapped domain ${c.statement.domain}`);
        // M1: every condition leaf with a target addresses the unit's own function palace.
        // A target in the unit's own tam phương tứ chính is allowed only on a node carrying a zone convention (the source names a meeting zone).
        const zoneOk = new Set(ZONE_OF(c.palaceRole));
        const zoneNodes = (u?.nodes || []).filter((n) => n.side === 'condition' && n.conventions.some((x) => ZONE_CONVENTIONS.includes(x))).map((n) => n.path);
        const off = [];
        (function walk(n, p) {
            if (!n || typeof n !== 'object') return;
            if (n.target && n.target !== c.palaceRole && !(zoneOk.has(n.target) && zoneNodes.some((zp) => p === zp || p.startsWith(`${zp}.`)))) off.push(n.target);
            (n.items || []).forEach((x, i) => walk(x, `${p}.items[${i}]`));
            if (n.item) walk(n.item, `${p}.item`);
        })(c.condition, '$');
        if (off.length) checks.M1.push(`${c.id}: condition leaf targets ${[...new Set(off)].join(',')} outside a declared zone (palaceRole ${c.palaceRole})`);
        // M2: a co-host clause names its pair in the condition.
        if (c.pairStars) {
            const named = new Set(leaves(c.condition).flatMap((l) => [l.starId, ...(l.starIds || []), ...(l.stars || [])].filter(Boolean)));
            const missing = c.pairStars.filter((s) => !named.has(s));
            if (missing.length) checks.M2.push(`${c.id}: pair star(s) ${missing.join(',')} not named in the condition`);
        }
        // M3: no node reads a `governs` fact.
        if (JSON.stringify([c.condition, c.exclusion]).includes('governs')) checks.M3.push(`${c.id}: a node mentions governs`);
        // M7: valence and polarity agree.
        if (rulings.valueMaps.polarityCrossCheck[c.polarity] && rulings.valueMaps.polarityCrossCheck[c.polarity] !== c.statement.valence) checks.M7.push(`${c.id}: polarity ${c.polarity} vs valence ${c.statement.valence}`);
        const kinRole = c.statement.domain === 'KIN_COUNT' && c.palaceRole === 'huynh_de' ? 'SIBLINGS' : undefined;
        rows.push({ unit: c.id, family: 'contextual', inProfile: inProfile.has(c.id), v3Scope: 'STAR_PLACEMENT', scopeRule: c.pairStars ? 'S2' : 'S1',
            anchors: { functionPalaceId: c.palaceRole, host: c.starId, coHosts: c.pairStars || [] }, binding: { school: c.schoolProfile, sourceProfile: c.sourceProfile, edition: c.sourceEdition?.editionId ?? null },
            valence: c.statement.valence, domains: domains || null, ...(kinRole ? { kinRole } : {}), timing: c.statement.timing, researchStatus: rulings.valueMaps.classification[c.classification] || c.classification,
            disputes: c.disputes || [], relations: relCount(c.id), nodeOrigins: summary, conventions: [...conv].sort(), ownerDecisions: owner,
            historicalRestriction: c.publicationRestriction ? c.publicationRestriction.code : null, lossless: true });
    }
    for (const d of specs.duplicates || []) rows.push({ unit: d.id, family: 'duplicate', v3Scope: null, scopeRule: 'S7', anchors: { functionPalaceId: d.palaceRole, host: d.starId }, lossless: true, note: 'provenance of the canonical unit (M-D15)' });
    for (const cl of claims) {
        const formation = Boolean(cl.formulaCatalogId) && /dong_cung|cach|_cuc/.test(cl.formulaCatalogId);
        rows.push({ unit: cl.claimId, family: 'claim', v3Scope: formation ? 'FORMATION' : 'STAR_PLACEMENT', scopeRule: formation ? 'S3' : 'S4', anchors: { functionPalaceId: cl.relatedPalaces, section: cl.section },
            binding: { source: cl.sourceId, edition: cl.editionId, school: cl.schoolId }, researchStatus: `${cl.sourceReviewStatus}; ${cl.interpretationStatus}`, editorialRelease: cl.releasePermission, traditionalValidation: cl.expertVerified ? 'EXPERT_REVIEWED' : 'NONE',
            yearStem: cl.yearStem ?? null, ...(cl.claimId === 'interp-tu-phu-dong-cung-giap-menh' ? { decision: 'M-D3 (certainty wording quarantined by B3-ADJ-v1-020)' } : {}), relations: relCount(cl.claimId), lossless: true });
    }
    for (const [family, recs] of [['star-library-v2', stars], ['supporting-stars-v1', supporting]]) for (const r of recs) {
        const mệnh = (r.themes || []).filter((t) => /Mệnh/.test(t.labelVi || '')).map((t) => t.key);
        if (r.personalized === true) checks.M5.push(`${r.recordId}: personalized true`);
        rows.push({ unit: r.recordId, family, v3Scope: 'STAR_IDENTITY', scopeRule: 'S5', anchors: { host: r.starId }, governs: r.attributes?.governs ? 'STAR_IDENTITY fact (never a placement operand)' : null,
            menhDerivedThemes: mệnh, themeStrengthMapping: 'evidenceExplicitness (M-D1)', status: r.status ?? null, contentDigest: r.contentDigest ?? null, lossless: true });
    }
    for (const f of formations) {
        const blocked = ['PASSAGE_NOT_LOCATED', 'UNRESOLVED'].includes(f.decision) || ['CONFLICT', 'PARTIAL', 'NOT_IMPLEMENTED'].includes(f.formulaComparison);
        rows.push({ unit: f.combinationId, family: 'formation', name: f.combinationName, v3Scope: 'FORMATION', scopeRule: 'S6', decision: f.decision, formulaComparison: f.formulaComparison, sourceStatus: f.sourceStatus,
            neverApplies: blocked, disputeKind: f.formulaComparison === 'CONFLICT' ? 'CODING' : ['PASSAGE_NOT_LOCATED', 'UNRESOLVED'].includes(f.decision) ? 'IDENTITY' : null, ownerDecisions: blocked ? ['D-2'] : [], lossless: true });
    }
    // M4: brightness nodes preserved (every SCH.BRIGHTNESS node in R-P1-1 belongs to a migrated contextual unit).
    const bright = origins.units.flatMap((u) => u.nodes.filter((n) => n.conventions.includes('SCH.BRIGHTNESS')).map(() => u.unit));
    if (bright.some((id) => !rows.some((r) => r.unit === id))) checks.M4.push('a brightness node belongs to an unmigrated unit');
    // M6: no research-confidence value is mapped into a statement or public field (field dispositions).
    for (const [fam, map] of Object.entries(rulings.fieldDispositions)) for (const [field, to] of Object.entries(map)) if (/confidence|evidenceScore/i.test(field) && !/provenance/.test(to)) checks.M6.push(`${fam}.${field} → ${to}`);
    const counts = { rows: rows.length, byFamily: {}, byScope: {} };
    for (const r of rows) { counts.byFamily[r.family] = (counts.byFamily[r.family] || 0) + 1; counts.byScope[String(r.v3Scope)] = (counts.byScope[String(r.v3Scope)] || 0) + 1; }
    const checkSummary = Object.fromEntries(Object.entries(checks).map(([k, v]) => [k, v.length ? { pass: false, findings: v } : { pass: true }]));
    return { schema: 'b3.v3-migration-register/1', about: 'R-P1-3 migration register (derived by build-migration.mjs). One row per existing record with its proposed V3 scope and mapping; checks M1–M8 (R-P1-3_MIGRATION_DECISIONS.md §4). Not a migration: Codex performs H-P1-3.', counts, checks: checkSummary, rows };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const doc = buildMigration();
    const text = JSON.stringify(doc, null, 1) + '\n';
    if (process.argv.includes('--check')) {
        if (lf(readFileSync(join(HERE, OUT), 'utf8')) !== text) { console.error(`${OUT} is stale`); process.exit(1); }
        console.log(`${OUT} up to date`);
    } else { writeFileSync(join(HERE, OUT), text); console.log(JSON.stringify({ counts: doc.counts, checks: doc.checks }, null, 1).slice(0, 4000)); }
}

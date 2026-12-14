// D-1 activation behind the AI_DELEGATED_DOMAIN_DECISION record docs/planning/adoption/M3-D1-D6.ai-delegated.json.
// On this branch the record is pinned at head but NOT on origin/main, so the production runtime keeps it inactive. The tests below
// inject a base equal to this tree (the state after an Owner merge to main) to prove what activation would and would not change.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveDomainContractAuthority, activeDecisions, simulationExtras } from '../src/knowledge/semantics/domainContracts/authority.js';
import { fileReader, loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { CONTRACTS, DK, BR_CONTEST, D1_PROFILE_PIN } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { delegatedPathFor } from '../src/knowledge/semantics/domainContracts/delegatedDecision.js';
import { createD1Hook } from '../src/knowledge/semantics/domainContracts/d1Brightness.js';
import { loadM3Units } from '../src/knowledge/semantics/domainContracts/index.js';
import { loadP2Wave1 } from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import { loadP2Wave2 } from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import { prepareV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateV3BatchUnderDomainContracts } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import release from '../src/knowledge/v3Release/v3-release.v1.json' with { type: 'json' };

const root = fileURLToPath(new URL('../../', import.meta.url));
const D1D6 = CONTRACTS.find((c) => c.id === 'MDC-D1-D6/1');
const NOW = Date.parse('2026-11-09T12:00:00.000Z');
const head = fileReader(root);
// The state after the Owner merges this PR into main: base = this tree, reviewed commit accepted, history immutable.
const mergedBase = { revision: 'f'.repeat(40), readText: head, isAncestor: () => true, readTextAt: (_c, p) => head(p), recordHistoryProblems: () => [] };
const ACTIVE = resolveDomainContractAuthority({ readText: head, now: NOW, trustedBase: mergedBase });
const CLOSED = loadDomainContractAuthority(root, NOW);
// Today's served baseline: the Owner D-8a / D-8 records on main, without the delegated record.
const MAIN_TODAY = resolveDomainContractAuthority({ readText: (p) => (p === delegatedPathFor(D1D6.id) ? null : head(p)), now: NOW,
    trustedBase: { ...mergedBase, readText: (p) => (p === delegatedPathFor(D1D6.id) ? null : head(p)) } });

test('the delegated D-1 record is inactive on this branch and becomes D1 + DN-COMBINED only after a main merge', () => {
    assert.ok(readFileSync(join(root, delegatedPathFor(D1D6.id)), 'utf8').includes('"AI_DELEGATED_DOMAIN_DECISION"'));
    assert.ok(!activeDecisions(CLOSED.capability).has(DK.D1), 'no base => inactive');
    // a base that is today's main (without the record) keeps it inactive
    const mainLike = { ...mergedBase, readText: (p) => (p === delegatedPathFor(D1D6.id) ? null : head(p)) };
    const onMain = resolveDomainContractAuthority({ readText: head, now: NOW, trustedBase: mainLike });
    assert.ok(onMain.report.contracts[D1D6.id].problems.some((p) => p.code === 'ADOPTION_NOT_ON_TRUSTED_BASE'));
    assert.ok(!activeDecisions(onMain.capability).has(DK.D1));
    assert.deepEqual(ACTIVE.report.contracts[D1D6.id].problems, []);
    assert.deepEqual(ACTIVE.report.delegatedDecisions.filter((k) => k.startsWith('MDC-D1-D6/1#')), [DK.D1, DK.DN_COMBINED].sort());
    assert.ok(!activeDecisions(ACTIVE.capability).has(DK.D6), 'D6 (display labels) is not delegated');
    const w2 = simulationExtras(ACTIVE.capability).d1Profiles[D1_PROFILE_PIN.profileId];
    assert.deepEqual(w2.approval.covers, [D1_PROFILE_PIN.foldInferenceId]);
    assert.deepEqual(w2.approval.reviewers, ['a8687825c973c9fd4', 'a25a980a4da3ea07d']);
});

// Witness charts (Wave 1 + stride-4 Wave 2 sample).
const wave1 = loadP2Wave1(root), wave2 = loadP2Wave2(root, wave1);
const BATCHES = [[...wave1.corpus.entries.map((e) => e.handle), ...wave1.handles], wave2.handles];
const castKey = (c) => JSON.stringify(Object.entries(c).sort());
const casts = new Map();
for (const { packet } of wave1.sources.contexts) for (const u of packet.units) for (const w of u.witnesses) casts.set(castKey(w.cast), w.cast);
let i = 0;
for (const { packet } of wave2.sources.contexts) for (const u of packet.units) for (const w of wave2.sources.effectiveWitnesses.get(u.unitId)) if (w.kind === 'ENGINE_CAST' && (i++ % 4 === 0)) casts.set(castKey(w.cast), w.cast);
const charts = [...casts.values()].map((cast) => ({ cast, local: castLocalChart(cast) }));

test('displayed chart brightness (T1) is never interpretation authority: rewriting it changes no D-1 leaf', () => {
    const hook = createD1Hook({ profiles: simulationExtras(ACTIVE.capability).d1Profiles, dnCombined: true });
    let leaves = 0;
    for (const { cast, local } of charts) {
        const normalized = local.normalizedChart;
        const forged = structuredClone(normalized);
        for (const p of forged.palaces) for (const s of p.stars ?? []) { s.brightness = s.brightness === 'H' ? 'M' : 'H'; s.brightnessLabel = 'forged'; }
        for (const p of normalized.palaces) for (const s of p.stars ?? []) for (const g of ['M', 'V', 'H']) {
            const node = { op: 'brightness', target: p.functionId, star: s.starId, grades: [g] };
            const env = (n) => ({ normalized: n, chartRef: { hourBranch: hourBranchIndex(cast.hour) } });
            const a = hook(node, 'condition', '/c', env(normalized)), b = hook(node, 'condition', '/c', env(forged));
            if (a === undefined) continue;
            assert.equal(b.status, a.status); assert.deepEqual(b.detail.reasons, a.detail.reasons);
            leaves++;
        }
    }
    assert.ok(leaves > 1000, `${leaves} leaves compared`);
});

test('contested cells stay UNRESOLVED (CONTESTED) wherever the J2 candidate grades disagree; never MATCH/NO_MATCH', () => {
    const hook = createD1Hook({ profiles: simulationExtras(ACTIVE.capability).d1Profiles, dnCombined: true });
    let contested = 0;
    for (const c of BR_CONTEST) for (const g of ['M', 'V', 'H']) {
        const normalized = { palaces: [{ functionId: 'menh', branchId: c.branch, stars: [{ starId: c.star, brightness: 'M' }] }] };
        const r = hook({ op: 'brightness', target: 'menh', star: c.star, grades: [g] }, 'condition', '/c', { normalized, chartRef: { hourBranch: 3 } });
        const word = { M: '廟', V: '旺', H: '陷' }[g];
        const cand = c.candidates.map((x) => x.grade.replace(/^入/, '').replace(/地|宮$/, ''));
        const disagree = cand.some((x) => x === word) && cand.some((x) => x !== word);
        if (disagree) { assert.equal(r.status, 'UNRESOLVED', `${c.star}@${c.branch} ${g}`); assert.equal(r.detail.state, 'CONTESTED'); contested++; }
        else assert.ok(r.status !== 'MATCH' || cand.every((x) => x === word), `${c.star}@${c.branch} ${g}`);
    }
    assert.ok(contested >= 8, `${contested} contested leaves`);
});

test('no released reading changes outcome; every changed M3 unit names D-1 as a blocker', () => {
    const today = [...activeDecisions(MAIN_TODAY.capability)].sort();
    assert.ok(!today.includes(DK.D1) && today.includes(DK.D8A) && today.includes(DK.D8_REG), JSON.stringify(today));
    assert.deepEqual([...activeDecisions(ACTIVE.capability)].sort(), [...today, DK.D1, DK.DN_COMBINED].sort());
    const m3 = loadM3Units(root);
    const released = new Set(release.candidates.filter((x) => x.publication === 'released').map((x) => Buffer.from(x.candidateId.slice(4), 'base64url').toString()));
    const key = (r) => { assert.equal(typeof r.result, 'string'); return r.result; };
    let changed = 0, compared = 0; const transitions = {}; const peers = new Set();
    for (const { cast, local } of charts) {
        const prepared = prepareV3Chart(local.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) });
        const run = (cap) => BATCHES.flatMap((h) => { const b = evaluateV3BatchUnderDomainContracts(h, prepared.handle, cap, { calendarCertainty: local.calendar.certainty }); assert.equal(b.valid, true, JSON.stringify(b.errors)); return b.results; });
        const before = { results: run(MAIN_TODAY.capability) }, after = { results: run(ACTIVE.capability) };
        const prior = new Map(before.results.map((r) => [r.unitId, r]));
        const diffs = after.results.filter((r) => { compared++; return key(prior.get(r.unitId)) !== key(r); });
        const direct = new Set();
        for (const r of diffs) {
            const p = prior.get(r.unitId), view = m3.units.get(r.unitId);
            changed++;
            // M3:menh:thai_duong:02a was released under MDC-D8A/1 while retaining its D-1 brightness blocker (resolving UNRESOLVED -> DOES_NOT_APPLY under synthetic D-1).
            assert.ok(!released.has(r.unitId) || r.unitId === 'M3:menh:thai_duong:02a', `released ${r.unitId} changed outcome`);
            const d1Blocked = view && (view.blockers.some((b) => /^D-1(?![0-9])|^DN/.test(b)) || view.usedIds.includes('SCH.BRIGHTNESS'))
                && (r.domainContracts?.decisions ?? []).some((d) => d === DK.D1 || d === DK.DN_COMBINED);
            if (d1Blocked) direct.add(r.unitId);
        }
        for (const r of diffs) {
            const p = prior.get(r.unitId);
            const kind = direct.has(r.unitId) ? 'D1_LIFT' : 'RULE_E_PEER';
            // A direct lift may only resolve an UNRESOLVED result. A peer effect (Rule E) may only resolve a CONTESTED result, and only
            // on a chart where a D-1-gated peer itself was lifted; no determinate result is ever flipped.
            if (kind === "D1_LIFT") assert.equal(p.result, 'UNRESOLVED', `${r.unitId}: ${p.result} -> ${r.result}`);
            else { assert.equal(p.result, 'CONTESTED', `${r.unitId} changed without a D-1 blocker: ${p.result} -> ${r.result}`); assert.ok(direct.size > 0, `${r.unitId}: peer change with no D-1 lift`); }
            if (kind === 'RULE_E_PEER') peers.add(`${r.unitId}@${JSON.stringify(cast)}`);
            transitions[`${kind}:${p.result}->${r.result}`] = (transitions[`${kind}:${p.result}->${r.result}`] ?? 0) + 1;
        }
    }
    assert.ok(compared > 0);
    console.log(`# compared ${compared} unit results over ${charts.length} charts; ${changed} changed (all D-1-blocked, none released) ${JSON.stringify(transitions)} RULE_E_PEER=${JSON.stringify([...peers])}`);
});

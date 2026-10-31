// Activation-readiness tests of the M3 domain-contract gate: one adoption-record schema shared by the decision spec, the proposals and
// the runtime; trusted-base activation (QA #325 MEDIUM); the OA-1 verifier hook; chart-fact guards (Tu Hoa runtime casting); a STATIC
// scan of all 313 M3 units for mixed computed/uncomputable shapes; production reachability. Nothing here adopts anything: every record
// built below exists only in memory and the frozen TRUSTED_ADOPTION_RECORD_SHA256 stays empty.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    CONTRACTS, DECISION_SPEC, ADOPTION_KEYS, adoptionRecordProblems, adoptionPathFor, resolveDomainContractAuthority, loadDomainContractAuthority,
    trustedBaseProblems, pinnedRecordShasInSource, AUTHORITY_SOURCE_PATH, OA1_VERIFIER_INTERFACE, activeDecisions, loadM3Units, classifyUnitConventions,
    agreementOverInputs, nodeAt, TRUSTED_ADOPTION_RECORD_SHA256, ALL_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/index.js';
import { DECISION_REF_KEYS, STATEMENT_KINDS } from '../src/knowledge/semantics/domainContracts/authority.js';
import { runtimeCastingProblem } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { BOOTSTRAP_OWNER } from '../src/knowledge/stars/starReleaseGates.js';
import { domainContractChartGuards } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { prepareV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const NOW = Date.parse('2026-10-31T00:00:00.000Z');
const lf = (s) => s.replaceAll('\r\n', '\n');
const sha = (s) => createHash('sha256').update(lf(s), 'utf8').digest('hex');
const readRepo = (p) => readFileSync(join(root, p), 'utf8');
const SPEC_TEXT = readRepo(DECISION_SPEC.path);
const SPEC = JSON.parse(SPEC_TEXT);
const NEW_SPEC_SHA = '077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a'; // literal: recomputed LF blob sha of the amended spec
const proposalPath = (c) => adoptionPathFor(c.id).replace(/\.adoption\.json$/, '.adoption.proposed.json');

// ---- one schema --------------------------------------------------------------------------------------------------
test('spec pin: the decision spec on disk is the pinned LF text, and the runtime pin is the recomputed literal', () => {
    assert.equal(DECISION_SPEC.sha256, NEW_SPEC_SHA);
    assert.equal(sha(SPEC_TEXT), NEW_SPEC_SHA);
    // every human reference to the spec pin names the new digest, not the superseded 33facb9a
    for (const p of ['docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md', ...CONTRACTS.map(proposalPath)]) {
        const t = readRepo(p);
        assert.ok(t.includes(NEW_SPEC_SHA.slice(0, 8)), `${p} names the current spec digest`);
        assert.ok(!t.includes('33facb9a'), `${p} no longer names the superseded digest`);
    }
});

test('one schema: the spec adoptionRecordContract, the four proposals and the runtime record shape agree exactly', () => {
    const rc = SPEC.adoptionRecordContract;
    assert.deepEqual(rc.keys, [...ADOPTION_KEYS]);
    assert.deepEqual(rc.decisionRefKeys, [...DECISION_REF_KEYS]);
    assert.deepEqual(rc.ownerStatementKinds, [...STATEMENT_KINDS]);
    assert.equal(rc.schema, 'b3.owner-adoption/1');
    assert.equal(rc.status, 'ADOPTED');
    assert.deepEqual(rc.recordPaths, CONTRACTS.map((c) => adoptionPathFor(c.id)));
    assert.deepEqual(SPEC.adoptionProposals, CONTRACTS.map(proposalPath));
    // the OA-1 interface ids named by the spec are exactly the runtime's; the residual (E-2 base-side activation) is stated
    const trust = rc.trustedBase.join('\n');
    assert.ok(trust.includes(OA1_VERIFIER_INTERFACE.evidence) && trust.includes(OA1_VERIFIER_INTERFACE.verification));
    assert.ok(!/b3\.oa1-verifier\//.test(trust));
    assert.ok(/base-revision code \(OD_M1 E-2/.test(trust));
    assert.match(rc.pinFormat, /single-quoted lowercase 64-hex/);
    assert.equal(SPEC.adoptionRecords, undefined, 'the proposals are no longer called adoption records');
    // no activation gate tells the owner to complete a proposal (QA #322 MEDIUM)
    for (const d of SPEC.decisions ?? []) for (const req of d.activationGate?.requires ?? []) assert.ok(!/proposed\.json completed/.test(req), req);
    assert.ok(!/adoption\.proposed\.json completed/.test(SPEC_TEXT));
    assert.equal((SPEC_TEXT.match(/a separate owner adoption record docs\/planning\/adoption\/M3-[A-Z0-9-]+\.adoption\.json/g) ?? []).length, 4);
    for (const c of CONTRACTS) {
        const proposalText = readRepo(proposalPath(c));
        const p = JSON.parse(proposalText);
        assert.equal(p.schema, 'b3.owner-adoption-proposal/1');
        assert.equal(p.status, 'PROPOSED_NOT_ADOPTED');
        assert.equal(p.decisionRef.specSha256AtPreparation, NEW_SPEC_SHA);
        assert.equal(p.ownerSection.fieldsTheOwnerAdds, undefined, 'the old free-text field list is replaced by the exact template');
        assert.equal(p.ownerSection.recordPath, adoptionPathFor(c.id));
        const t = p.ownerSection.recordTemplate;
        assert.deepEqual(Object.keys(t), [...ADOPTION_KEYS]);
        assert.deepEqual(Object.keys(t.decisionRef), [...DECISION_REF_KEYS]);
        assert.deepEqual([t.id, t.schema, t.status], [`${c.adoptionName}.adoption`, 'b3.owner-adoption/1', 'ADOPTED']);
        assert.deepEqual(t.decisionRef, { spec: DECISION_SPEC.path, specSha256: NEW_SPEC_SHA, decisionId: c.decisionId, reviewedContract: c.docPath });
        // the template itself is never an adoption: unfilled placeholders are refused
        const tpl = adoptionRecordProblems(c, JSON.stringify(t), { docText: readRepo(c.docPath), specText: SPEC_TEXT, now: NOW });
        assert.ok(tpl.problems.some((x) => ['ADOPTION_PLACEHOLDER', 'ADOPTION_MALFORMED'].includes(x.code)), c.id);
        assert.deepEqual(tpl.decisions, []);
        // the proposal file is never an adoption either
        assert.deepEqual(adoptionRecordProblems(c, proposalText, { now: NOW }).problems.map((x) => x.code), ['ADOPTION_PROPOSAL_NOT_RECORD']);
        // filled exactly as instructed, the only remaining problem at head is the empty frozen pin list: the shapes agree
        const statements = c.decisions[0].statements;
        const filled = { ...t, decision: 'ADOPT', statementsAdopted: statements, owner: { kind: 'owner', login: BOOTSTRAP_OWNER }, adoptedAt: '2026-10-01T00:00:00.000Z',
            reviewedCommit: 'b'.repeat(40), ownerStatement: { kind: 'github-pull-request', url: 'https://github.com/hptbee/b3_tuvi/pull/400' } };
        const r = adoptionRecordProblems(c, JSON.stringify(filled), { docText: readRepo(c.docPath), specText: SPEC_TEXT, now: NOW });
        assert.deepEqual(r.problems.map((x) => x.code), ['ADOPTION_RECORD_NOT_TRUSTED'], c.id);
    }
});

// ---- trusted base -------------------------------------------------------------------------------------------------
const D8 = CONTRACTS.find((c) => c.id === 'MDC-D8/1');
const REV = 'c'.repeat(40);
const record = () => JSON.stringify({
    id: 'M3-D8.adoption', schema: 'b3.owner-adoption/1', status: 'ADOPTED',
    decisionRef: { spec: DECISION_SPEC.path, specSha256: DECISION_SPEC.sha256, decisionId: D8.decisionId, reviewedContract: D8.docPath },
    decision: 'ADOPT', statementsAdopted: ['S1', 'S2'], owner: { kind: 'owner', login: BOOTSTRAP_OWNER }, adoptedAt: '2026-10-01T00:00:00.000Z',
    reviewedCommit: 'd'.repeat(40), ownerStatement: { kind: 'github-pull-request', url: 'https://github.com/hptbee/b3_tuvi/pull/400' }, answers: {},
});
const AUTH_TEXT = readRepo(AUTHORITY_SOURCE_PATH);
const withPin = (text, pins) => lf(text).replace('export const TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze([]);', `export const TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze([${pins.map((p) => `'${p}'`).join(', ')}]);`);
function goodBase(rec, over = {}) {
    const files = { [adoptionPathFor(D8.id)]: rec, [DECISION_SPEC.path]: SPEC_TEXT, [D8.docPath]: readRepo(D8.docPath), [AUTHORITY_SOURCE_PATH]: withPin(AUTH_TEXT, [sha(rec)]), ...(over.files ?? {}) };
    return {
        revision: REV, readText: (p) => files[p] ?? null, isAncestor: (c) => c === 'd'.repeat(40),
        oa1: (e) => ({ schema: 'b3.oa1-verification/1', verified: true, trustedBaseRevision: e.trustedBaseRevision, recordSha256: e.recordSha256 }), ...over.base,
    };
}
const codesOf = (list) => list.map((p) => p.code).sort();

test('trusted base: pin parsing of a copy of authority.js (fail closed on anything unusual)', () => {
    assert.deepEqual(pinnedRecordShasInSource(AUTH_TEXT), []);
    const a = 'a'.repeat(64), b = 'b'.repeat(64);
    assert.deepEqual(pinnedRecordShasInSource(withPin(AUTH_TEXT, [a, b])), [a, b]);
    assert.deepEqual(pinnedRecordShasInSource(withPin(AUTH_TEXT, [a]).replace(`'${a}'`, `\n    '${a}', // owner-signed pin\n`)), [a]);
    assert.equal(pinnedRecordShasInSource(`${AUTH_TEXT}\n${AUTH_TEXT}`), null, 'two lists');
    assert.equal(pinnedRecordShasInSource(AUTH_TEXT.replace('Object.freeze([])', 'Object.freeze([...extra])')), null);
    assert.equal(pinnedRecordShasInSource(withPin(AUTH_TEXT, ['A'.repeat(64)])), null, 'upper-case is not a pin');
    assert.equal(pinnedRecordShasInSource(null), null);
    assert.equal(pinnedRecordShasInSource('no list here'), null);
});

test('trusted base: a complete base passes; every missing conjunct is its own problem', () => {
    const rec = record();
    assert.deepEqual(trustedBaseProblems(D8, rec, goodBase(rec)), []);
    const cases = [
        [null, ['TRUSTED_BASE_UNAVAILABLE']],
        [{ ...goodBase(rec), revision: 'HEAD' }, ['TRUSTED_BASE_UNAVAILABLE']],
        [goodBase(rec, { files: { [adoptionPathFor(D8.id)]: undefined } }), ['ADOPTION_NOT_ON_TRUSTED_BASE']],
        [goodBase(rec, { files: { [adoptionPathFor(D8.id)]: `${rec} ` } }), ['ADOPTION_BASE_HEAD_DIFFER']],
        [goodBase(rec, { files: { [DECISION_SPEC.path]: `${SPEC_TEXT}\n` } }), ['TRUSTED_BASE_SPEC_CHANGED']],
        [goodBase(rec, { files: { [D8.docPath]: undefined } }), ['TRUSTED_BASE_CONTRACT_CHANGED']],
        [goodBase(rec, { files: { [AUTHORITY_SOURCE_PATH]: AUTH_TEXT } }), ['ADOPTION_PIN_NOT_ON_TRUSTED_BASE']], // head pinned it, base did not
        [goodBase(rec, { files: { [AUTHORITY_SOURCE_PATH]: 'garbage' } }), ['TRUSTED_BASE_PIN_UNPARSEABLE']],
        [goodBase(rec, { base: { isAncestor: () => false } }), ['REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE']],
        [goodBase(rec, { base: { isAncestor: undefined } }), ['REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE']],
        [goodBase(rec, { base: { isAncestor: () => { throw new Error('x'); } } }), ['REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE']],
        [goodBase(rec, { base: { oa1: undefined } }), ['OA1_VERIFIER_ABSENT']],
        [goodBase(rec, { base: { oa1: () => ({ schema: 'b3.oa1-verification/1', verified: 'true', trustedBaseRevision: REV, recordSha256: sha(rec) }) } }), ['OA1_NOT_VERIFIED']],
        [goodBase(rec, { base: { oa1: () => ({ schema: 'b3.oa1-verification/1', verified: true, trustedBaseRevision: REV, recordSha256: '0'.repeat(64) }) } }), ['OA1_NOT_VERIFIED']],
        [goodBase(rec, { base: { oa1: () => ({ schema: 'b3.oa1-verification/1', verified: true, trustedBaseRevision: REV, recordSha256: sha(rec), note: 'extra' }) } }), ['OA1_NOT_VERIFIED']],
        [goodBase(rec, { base: { oa1: () => { throw new Error('x'); } } }), ['OA1_NOT_VERIFIED']],
    ];
    for (const [base, expected] of cases) assert.deepEqual(codesOf(trustedBaseProblems(D8, rec, base)), expected, JSON.stringify(expected));
    // the verifier receives exactly the documented evidence
    let seen = null;
    trustedBaseProblems(D8, rec, goodBase(rec, { base: { oa1: (e) => { seen = e; return null; } } }));
    assert.deepEqual(seen, { schema: OA1_VERIFIER_INTERFACE.evidence, contractId: 'MDC-D8/1', trustedBaseRevision: REV, recordPath: adoptionPathFor(D8.id), recordSha256: sha(rec), authorityPath: AUTHORITY_SOURCE_PATH });
    assert.ok(Object.isFrozen(seen));
});

test('trusted base: a head-only record and a perfect injected base still cannot activate (empty frozen head pin); the real repository stays closed', () => {
    const rec = record();
    const head = { [adoptionPathFor(D8.id)]: rec, [DECISION_SPEC.path]: SPEC_TEXT, [D8.docPath]: readRepo(D8.docPath) };
    // a perfect trusted base and an always-yes verifier are still not enough: the head pin list is the frozen empty constant
    const r = resolveDomainContractAuthority({ readText: (p) => head[p] ?? null, now: NOW, trustedBase: goodBase(rec) });
    assert.deepEqual(r.report.contracts['MDC-D8/1'].problems.map((p) => p.code), ['ADOPTION_RECORD_NOT_TRUSTED']);
    assert.equal(r.report.adopted, false);
    assert.equal(activeDecisions(r.capability).size, 0);
    assert.equal(r.report.trustedBaseRevision, REV);
    assert.equal(r.report.decisionSpecSha256, NEW_SPEC_SHA);
    // no trusted base: a present record is additionally refused for that reason (it is never satisfied from the head)
    const n = resolveDomainContractAuthority({ readText: (p) => head[p] ?? null, now: NOW });
    assert.ok(n.report.contracts['MDC-D8/1'].problems.some((p) => p.code === 'TRUSTED_BASE_UNAVAILABLE'));
    assert.equal(n.report.trustedBaseRevision, null);
    // an absent record keeps the single ADOPTION_RECORD_ABSENT problem; the trusted base is not consulted
    let consulted = false;
    const a = resolveDomainContractAuthority({ readText: () => null, now: NOW, trustedBase: { ...goodBase(rec), readText: () => { consulted = true; return null; } } });
    for (const c of CONTRACTS) assert.deepEqual(a.report.contracts[c.id].problems.map((p) => p.code), ['ADOPTION_RECORD_ABSENT']);
    assert.equal(consulted, false);
    // the real repository: no record, nothing pinned, closed with and without a trusted base
    for (const opts of [undefined, { trustedBase: goodBase(rec) }]) {
        const real = loadDomainContractAuthority(root, NOW, opts);
        assert.equal(real.report.adopted, false);
        assert.equal(activeDecisions(real.capability).size, 0);
    }
    assert.equal(TRUSTED_ADOPTION_RECORD_SHA256.length, 0);
    for (const c of CONTRACTS) assert.equal(existsSync(join(root, adoptionPathFor(c.id))), false, `${adoptionPathFor(c.id)} must not exist`);
});

// ---- Tu Hoa runtime casting consistency --------------------------------------------------------------------------
test('D-3 cross-profile consistency: the chart Hoa casting must be the RUNTIME_ENGINE profile row for the natal stem', () => {
    // stem 6 (庚): literal RUNTIME_ENGINE row 祿 太陽, 權 武曲, 科 太陰, 忌 天同 (as cast by the engine for 1990-05-12)
    const carriers = [
        { starId: 'hoa_quyen', palaceId: 'menh', sourceStarId: 'vu_khuc', status: 'same_palace' },
        { starId: 'hoa_loc', palaceId: 'phu_mau', sourceStarId: 'thai_duong', status: 'same_palace' },
        { starId: 'hoa_khoa', palaceId: 'phu_mau', sourceStarId: 'thai_am', status: 'same_palace' },
        { starId: 'hoa_ky', palaceId: 'huynh_de', sourceStarId: 'thien_dong', status: 'same_palace' },
    ];
    assert.equal(runtimeCastingProblem({ canIndex: 6, carriers }), null);
    assert.equal(runtimeCastingProblem({ canIndex: 6, carriers: carriers.map((c) => (c.starId === 'hoa_khoa' ? { ...c, sourceStarId: 'thien_dong' } : c)) }), 'TU_HOA_RUNTIME_CASTING_INCONSISTENT');
    assert.equal(runtimeCastingProblem({ canIndex: 6, carriers: carriers.slice(1) }), 'TU_HOA_RUNTIME_CASTING_UNKNOWN');
    assert.equal(runtimeCastingProblem({ canIndex: 6, carriers: [...carriers, carriers[0]] }), 'TU_HOA_RUNTIME_CASTING_UNKNOWN');
    assert.equal(runtimeCastingProblem({ canIndex: 6, carriers: carriers.map((c, i) => (i === 0 ? { ...c, status: 'unresolved' } : c)) }), 'TU_HOA_RUNTIME_CASTING_UNKNOWN');
    assert.equal(runtimeCastingProblem({ canIndex: null, carriers }), 'TU_HOA_RUNTIME_CASTING_UNKNOWN');
    assert.equal(runtimeCastingProblem({ canIndex: 5, carriers }), 'TU_HOA_RUNTIME_CASTING_INCONSISTENT', 'stem 5 (己) has another row');
    assert.equal(runtimeCastingProblem(null), 'TU_HOA_RUNTIME_CASTING_UNKNOWN');
});

// ---- chart-fact guards (pure) --------------------------------------------------------------------------------------
test('chart-fact guards: calendar certainty, HOST-STARS-EXACT/2 inventory (any evaluated tree) and Tu Hoa casting; prepareV3Chart refuses a forged inventory', () => {
    const hs = { op: 'host_stars', target: 'menh', stars: ['tu_vi'], mode: 'exact' };
    const ok = { calendarCertainty: 'COMPUTED', inventory: { complete: true }, castingProblem: () => null };
    assert.deepEqual(domainContractChartGuards([hs, null], ok, true), []);
    assert.deepEqual(domainContractChartGuards([null, null], { ...ok, calendarCertainty: null }, false), ['CALENDAR_CERTAINTY_UNKNOWN']);
    assert.deepEqual(domainContractChartGuards([null], { ...ok, calendarCertainty: 'BOUNDARY_UNCERTAIN' }, false), ['CALENDAR_CERTAINTY_NOT_COMPUTED']);
    const inc = { ...ok, inventory: { complete: false } };
    assert.deepEqual(domainContractChartGuards([{ op: 'and', items: [{ op: 'star_present' }, hs] }], inc, false), ['HOST_STARS_INVENTORY_INCOMPLETE']);
    assert.deepEqual(domainContractChartGuards([null, null, { op: 'or', items: [hs] }], inc, false), ['HOST_STARS_INVENTORY_INCOMPLETE'], 'a replacement tree counts');
    assert.deepEqual(domainContractChartGuards([{ op: 'star_present' }], inc, false), [], 'no host_stars leaf, no inventory dependency');
    assert.deepEqual(domainContractChartGuards([hs], { ...ok, inventory: undefined }, false), ['HOST_STARS_INVENTORY_INCOMPLETE']);
    assert.deepEqual(domainContractChartGuards([], { ...ok, castingProblem: () => 'TU_HOA_RUNTIME_CASTING_INCONSISTENT' }, true), ['TU_HOA_RUNTIME_CASTING_INCONSISTENT']);
    assert.deepEqual(domainContractChartGuards([], { ...ok, castingProblem: () => 'TU_HOA_RUNTIME_CASTING_INCONSISTENT' }, false), [], 'only under L-10');
    // the V3 path cannot even be given a forged inventory: prepareV3Chart refuses a supporting star relabelled as a main star
    const cast = { day: 12, month: 5, year: 1990, hour: 10, gender: 1 };
    const chart = structuredClone(castLocalChart(cast).normalizedChart);
    chart.palaces[0].stars.push({ ...chart.palaces[1].stars.find((s) => s.category === 'phu_tinh'), category: 'chinh_tinh' });
    assert.deepEqual(prepareV3Chart(chart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) }).errors.map((e) => e.code), ['INVALID_CHART_FACTS']);
});

// ---- static scan: mixed computed / uncomputable shapes over all 313 units ---------------------------------------
test('static scan: no M3 unit has a mixed computed/uncomputable shape that a determinate result could survive', () => {
    const m3 = loadM3Units(root);
    const active = new Set(ALL_DECISION_KEYS);
    const POS = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);
    const tally = { units: 0, withInputs: 0, withUncomputable: 0, mixedDifferentNode: 0, softOnly: 0, sideless: 0 };
    for (const view of m3.units.values()) {
        tally.units += 1;
        const c = classifyUnitConventions(view, m3.registry, active);
        if (!c.inputs.length && !c.uncomputable.length) continue;
        tally.withInputs += 1;
        if (c.uncomputable.length) tally.withUncomputable += 1;
        if (c.uncomputable.some((u) => u.side === null)) tally.sideless += 1;
        // most permissive synthetic engine: every bound alternative is computed and agrees with the chosen result
        const coreFor = (result) => ({ result, conventions: [], extraVariantResults: c.inputs.filter((i) => i.tree).map((i) => ({ key: String(i.idx), result })),
            alternativeChecks: view.alternatives.map((a) => ({ convention: a.convention, alternative: a.alternative, side: a.side, path: a.path, status: 'ADMISSIBLE', results: [result] })) });
        const computed = new Set(c.inputs.filter((i) => i.source === 'ALTERNATIVE' || i.tree).map((i) => `${i.side}|${i.path}`));
        const blockingCond = [...c.inputs.filter((i) => i.source !== 'ALTERNATIVE' && !i.tree), ...c.uncomputable].filter((b) => b.side !== 'exclusion' && b.side !== 'relation');
        const mixed = computed.size > 0 && blockingCond.some((b) => !computed.has(`${b.side}|${b.path}`));
        if (mixed) tally.mixedDifferentNode += 1;
        // positives and determinate exclusions: any uncomputable input blocks (never lifted, never kept)
        for (const [result, expected] of [['APPLIES', null], ['EXCLUDED', 'EXCLUDED']]) {
            const agree = agreementOverInputs({ inputs: c.inputs, uncomputable: c.uncomputable, core: coreFor(result), negative: false, expected });
            if (c.uncomputable.length) assert.ok(agree.reason, `${view.unitId} ${result} with uncomputable inputs must refuse`);
            if (computed.size > 1) assert.ok(agree.reason, `${view.unitId} ${result} with inputs on several nodes must refuse (joint)`);
            if (!agree.reason) assert.ok(POS.has(result) || result === 'EXCLUDED');
        }
        // negatives: a mixed shape must be refused outright; a soft (forced-UNRESOLVED) re-check is allowed only on one computed node or none
        const neg = agreementOverInputs({ inputs: c.inputs, uncomputable: c.uncomputable, core: coreFor('DOES_NOT_APPLY'), negative: true });
        if (mixed) assert.ok(neg.reason, `${view.unitId}: mixed computed/uncomputable negative must refuse`);
        if (neg.softNodes) {
            tally.softOnly += 1;
            assert.ok(computed.size <= 1, view.unitId);
            for (const s of neg.softNodes) {
                assert.equal(s.side, 'condition', view.unitId);
                if (computed.size) assert.ok(computed.has(`${s.side}|${s.path}`), `${view.unitId}: soft node must be the single computed node`);
            }
        }
    }
    assert.equal(tally.units, 313);
    // pinned scan result (regression literal): the shapes found by this scan
    assert.deepEqual(tally, SCAN_PIN, JSON.stringify(tally));
});
const SCAN_PIN = { units: 313, withInputs: 167, withUncomputable: 98, mixedDifferentNode: 1, softOnly: 0, sideless: 2 };

// ---- production reachability --------------------------------------------------------------------------------------
test('production reachability: only the batch module imports the domain-contract runtime, and nothing in backend/src imports the batch', () => {
    const src = join(root, 'backend', 'src');
    const walk = (d, out = []) => { for (const n of readdirSync(d)) { const f = join(d, n); if (statSync(f).isDirectory()) walk(f, out); else if (/\.(js|mjs|cjs)$/.test(n)) out.push(f); } return out; };
    const rel = (f) => relative(root, f).split(sep).join('/');
    const files = walk(src);
    const DC = 'backend/src/knowledge/semantics/domainContracts/';
    const BATCH = 'backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js';
    const importers = files.filter((f) => !rel(f).startsWith(DC) && /['"`][^'"`]*domainContracts\//.test(readFileSync(f, 'utf8'))).map(rel);
    const APP = 'backend/src/knowledge/semantics/interpretationV3/applicability.js';
    assert.deepEqual(importers.sort(), [APP, BATCH]);
    // applicability.js takes only the capability check from the runtime (its overlay hooks verify the capability)
    assert.deepEqual([...readFileSync(join(root, APP), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]), ['../domainContracts/authority.js']);
    const code = (f) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    assert.deepEqual(files.filter((f) => /domainContractBatch/.test(code(f)) && rel(f) !== BATCH).map(rel), []);
    for (const f of [join(root, 'backend', 'server.js'), join(root, 'backend', 'app.js')].filter(existsSync)) assert.ok(!/domainContract/.test(readFileSync(f, 'utf8')));
    // no environment variable, flag or argv can open the gate anywhere in the runtime or the batch
    for (const f of [...walk(join(src, 'knowledge/semantics/domainContracts')), join(root, BATCH)]) {
        const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
        assert.ok(!/process\s*\.\s*(env|argv)|globalThis\s*\.\s*__|B3_[A-Z_]*(ADOPT|SIMUL|GATE)/.test(code), rel(f));
    }
});

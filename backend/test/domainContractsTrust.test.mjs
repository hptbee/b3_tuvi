// Activation-readiness tests of the M3 domain-contract gate: one adoption-record schema shared by the decision spec, the proposals and
// the runtime; trusted-base activation (QA #325 MEDIUM); accepted decision history; chart-fact guards (Tu Hoa runtime casting); a STATIC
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
    trustedBaseProblems, parseAdoptionPins, ADOPTION_PINS_PATH, activeDecisions, loadM3Units, classifyUnitConventions,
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
// The M3 spec (M3-DFR/1) governs the four M3 contracts; MDC-P2SETS/1 binds its own spec (P2-DFR/1) and has no proposal file.
const M3_CONTRACTS = CONTRACTS.filter((c) => c.spec === DECISION_SPEC);
const proposalPath = (c) => adoptionPathFor(c.id).replace(/\.adoption\.json$/, '.adoption.proposed.json');

// ---- one schema --------------------------------------------------------------------------------------------------
test('spec pin: the decision spec on disk is the pinned LF text, and the runtime pin is the recomputed literal', () => {
    assert.equal(DECISION_SPEC.sha256, NEW_SPEC_SHA);
    assert.equal(sha(SPEC_TEXT), NEW_SPEC_SHA);
    // every human reference to the spec pin names the new digest, not the superseded 33facb9a
    for (const p of ['docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md', ...M3_CONTRACTS.map(proposalPath)]) {
        const t = readRepo(p);
        assert.ok(t.includes(NEW_SPEC_SHA.slice(0, 8)), `${p} names the current spec digest`);
        assert.ok(!t.includes('33facb9a'), `${p} no longer names the superseded digest`);
    }
});

test('one schema: the spec adoptionRecordContract, the four proposals and the runtime record shape agree exactly', () => {
    const rc = SPEC.adoptionRecordContract;
    assert.deepEqual(rc.keys, [...ADOPTION_KEYS]);
    assert.deepEqual(rc.decisionRefKeys, [...DECISION_REF_KEYS]);
    assert.ok(rc.ownerStatementKinds.every(k => STATEMENT_KINDS.includes(k)), 'legacy GitHub forms remain accepted; #340 adds issue/written evidence');
    assert.equal(rc.schema, 'b3.owner-adoption/1');
    assert.equal(rc.status, 'ADOPTED');
    assert.deepEqual(rc.recordPaths, M3_CONTRACTS.map((c) => adoptionPathFor(c.id)));
    assert.deepEqual(SPEC.adoptionProposals, M3_CONTRACTS.map(proposalPath));
    // The pinned historical spec retains its original transport notes; #340 supersedes signing, not its domain statements.
    assert.match(rc.pinFormat, /single-quoted lowercase 64-hex/);
    assert.equal(SPEC.adoptionRecords, undefined, 'the proposals are no longer called adoption records');
    // no activation gate tells the owner to complete a proposal (QA #322 MEDIUM)
    for (const d of SPEC.decisions ?? []) for (const req of d.activationGate?.requires ?? []) assert.ok(!/proposed\.json completed/.test(req), req);
    assert.ok(!/adoption\.proposed\.json completed/.test(SPEC_TEXT));
    assert.equal((SPEC_TEXT.match(/a separate owner adoption record docs\/planning\/adoption\/M3-[A-Z0-9-]+\.adoption\.json/g) ?? []).length, 4);
    assert.equal(M3_CONTRACTS.length, 4);
    for (const c of M3_CONTRACTS) {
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
const AUTH_TEXT = readRepo(ADOPTION_PINS_PATH);
const withPin = (_text, pins) => JSON.stringify(pins);
function goodBase(rec, over = {}) {
    const files = { [adoptionPathFor(D8.id)]: rec, [DECISION_SPEC.path]: SPEC_TEXT, [D8.docPath]: readRepo(D8.docPath), [ADOPTION_PINS_PATH]: withPin(AUTH_TEXT, [sha(rec)]), ...(over.files ?? {}) };
    return {
        revision: REV, readText: (p) => files[p] ?? null, isAncestor: (c) => c === 'd'.repeat(40),
        readTextAt: (_rev, p) => ({[D8.docPath]: readRepo(D8.docPath), [DECISION_SPEC.path]: SPEC_TEXT})[p] ?? null,
        recordHistoryProblems: () => [], ...over.base,
    };
}
const codesOf = (list) => list.map((p) => p.code).sort();

test('trusted base: strict JSON pins reject JS/comment/string decoys, duplicates and expressions', () => {
    assert.deepEqual(parseAdoptionPins(AUTH_TEXT), ['b00cd033e9d4902738f9ec75039814543cb68f480bded20842f685ff95405d21', '6508046bcb5d804df1484e788991f0a24b8a4e1dca6e4ae2ab1a93356c6b97e3', '9ff8acfc8cbc70735b631333bd35c37d9642f9c5fa3866b3a92cdf7da99d29eb', 'f6ed211f13a1fa787e1f0ba5141440a7e843bdcb622f85fa16633fb1e071f0e2', '77007cff8a4465b34e863a0d296c10d5c60df397e9c4ec803126e5a5bcfdda51']); // the owner D-8a and D-8 record pins, append-only
    const a = 'a'.repeat(64), b = 'b'.repeat(64);
    assert.deepEqual(parseAdoptionPins(JSON.stringify([a,b])), [a,b]);
    for (const text of [null,'{}','[1]',JSON.stringify([a,a]),JSON.stringify(['A'.repeat(64)]),
        `export const TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze( [] );\n// export const TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze(['${a}']);`,
        `/* ['${a}'] */ []`, `"['${a}']"`, `["${a}",]`, '[...extra]']) assert.equal(parseAdoptionPins(text), null);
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
        [goodBase(rec, { files: { [ADOPTION_PINS_PATH]: AUTH_TEXT } }), ['ADOPTION_PIN_NOT_ON_TRUSTED_BASE']], // head pinned it, base did not
        [goodBase(rec, { files: { [ADOPTION_PINS_PATH]: 'garbage' } }), ['TRUSTED_BASE_PIN_UNPARSEABLE']],
        [goodBase(rec, { base: { isAncestor: () => false } }), ['REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE', 'REVIEWED_CONTENT_CHANGED']],
        [goodBase(rec, { base: { isAncestor: undefined } }), ['REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE', 'REVIEWED_CONTENT_CHANGED']],
        [goodBase(rec, { base: { isAncestor: () => { throw new Error('x'); } } }), ['REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE', 'REVIEWED_CONTENT_CHANGED']],
        [goodBase(rec, { base: { readTextAt: undefined } }), ['REVIEWED_CONTENT_CHANGED']],
        [goodBase(rec, { base: { readTextAt: () => 'modified' } }), ['REVIEWED_CONTENT_CHANGED']],
        [goodBase(rec, { base: { recordHistoryProblems: undefined } }), ['ADOPTION_HISTORY_INVALID']],
        [goodBase(rec, { base: { recordHistoryProblems: () => ['changed'] } }), ['ADOPTION_HISTORY_INVALID']],
        [goodBase(rec, { base: { recordHistoryProblems: () => { throw new Error('bad history'); } } }), ['ADOPTION_HISTORY_INVALID']],
    ];
    for (const [base, expected] of cases) assert.deepEqual(codesOf(trustedBaseProblems(D8, rec, base)), expected, JSON.stringify(expected));
    // A legacy always-yes signature hook is ignored and cannot replace history checks.
    assert.ok(codesOf(trustedBaseProblems(D8, rec, goodBase(rec, {base: {recordHistoryProblems: undefined, oa1: () => ({verified: true})}}))).includes('ADOPTION_HISTORY_INVALID'));

});

test('trusted base: a head-only unpinned record and a perfect injected base still cannot activate; the real repository stays closed until the D-8a / D-8 records are on an accepted base', () => {
    const rec = record();
    const head = { [adoptionPathFor(D8.id)]: rec, [DECISION_SPEC.path]: SPEC_TEXT, [D8.docPath]: readRepo(D8.docPath) };
    // a perfect trusted base and an accepted immutable history are still not enough: this D-8 record is not in the frozen head pin list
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
    // the real repository: only the pinned D-8a and D-8 records exist. They stay closed without a trusted base, and with a base
    // that does not carry them (the injected synthetic D-8 base here); each can activate only from an accepted base that contains it.
    for (const opts of [undefined, { trustedBase: goodBase(rec) }]) {
        const real = loadDomainContractAuthority(root, NOW, opts);
        assert.equal(real.report.adopted, false);
        assert.equal(activeDecisions(real.capability).size, 0);
        assert.equal(real.report.contracts['MDC-D8A/1'].adopted, false);
        assert.equal(real.report.contracts['MDC-D8/1'].adopted, false);
        assert.equal(real.report.contracts['MDC-D1-D6/1'].adopted, false, 'the AI_DELEGATED D-1 record is closed without main');
    }
    assert.deepEqual([...TRUSTED_ADOPTION_RECORD_SHA256], ['b00cd033e9d4902738f9ec75039814543cb68f480bded20842f685ff95405d21', '6508046bcb5d804df1484e788991f0a24b8a4e1dca6e4ae2ab1a93356c6b97e3', '9ff8acfc8cbc70735b631333bd35c37d9642f9c5fa3866b3a92cdf7da99d29eb', 'f6ed211f13a1fa787e1f0ba5141440a7e843bdcb622f85fa16633fb1e071f0e2', '77007cff8a4465b34e863a0d296c10d5c60df397e9c4ec803126e5a5bcfdda51']);
    for (const c of CONTRACTS) assert.equal(existsSync(join(root, adoptionPathFor(c.id))), ['MDC-D8A/1', 'MDC-D8/1'].includes(c.id), adoptionPathFor(c.id));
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
test('production reachability: exactly the reviewed edges reach the domain-contract runtime and the batch (gateway amendment 2026-11-05)', () => {
    const src = join(root, 'backend', 'src');
    const walk = (d, out = []) => { for (const n of readdirSync(d)) { const f = join(d, n); if (statSync(f).isDirectory()) walk(f, out); else if (/\.(js|mjs|cjs)$/.test(n)) out.push(f); } return out; };
    const rel = (f) => relative(root, f).split(sep).join('/');
    const files = walk(src);
    const DC = 'backend/src/knowledge/semantics/domainContracts/';
    const BATCH = 'backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js';
    const importers = files.filter((f) => !rel(f).startsWith(DC) && /['"`][^'"`]*domainContracts\//.test(readFileSync(f, 'utf8'))).map(rel);
    const APP = 'backend/src/knowledge/semantics/interpretationV3/applicability.js';
    // The public release runtime loads the owner capability from the pinned accepted base (INTERPRETATION_F_PUBLIC_GATEWAY.md,
    // "Served under an owner-adopted decision"); it takes only the loader and the capability inspectors.
    const RUNTIME = 'backend/src/knowledge/v3Release/v3Runtime.js', CROSS = 'backend/src/knowledge/semantics/interpretationV3/crossWave.js';
    // v3Execution.js (PR #1064 P3 formation executor) imports only pure D-2 formation helpers and read-only authority inspectors.
    const EXEC = 'backend/src/knowledge/v3Release/v3Execution.js';
    // v3Inputs.js reads adoptionPins.json as build-time data for the cohort declaration check; it imports no domain-contract code.
    const INPUTS = 'backend/src/knowledge/v3Release/v3Inputs.js';
    // p2Encoding.js (palace pending-decision keys) and v3Inputs.js (palace cohort /2 declaration) import only the pure contracts.js data.
    const P2ENC = 'backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
    // palaceSuccessors.js (#530) & quanLocSuccessors.js (#1069) read only P2_REACHABLE_DECISION_KEYS from pure contracts.js data.
    const PSUCC = 'backend/src/knowledge/semantics/interpretationV3/palaceSuccessors.js';
    const QSUCC = 'backend/src/knowledge/semantics/interpretationV3/quanLocSuccessors.js';
    // releasedSynthesis.js & releasedSynthesisSections.js read pure contract key constants from contracts.js; no authority code.
    const SYNTH = 'backend/src/interpretation/releasedSynthesis.js';
    const SYNTH_SEC = 'backend/src/interpretation/releasedSynthesisSections.js';
    // temporalEvaluation.js (#728 Layer 3) and temporalClauseReadiness.js query pure d7ConventionAdoption from d7Temporal.js; no authority code.
    const TEMPORAL = 'backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
    const TEMPORAL_READINESS = 'backend/src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js';
    // Authenticated private preview adapters (Phase 3 H1) load only the pinned combined published capability for calculation-only MDC-D7/1#D7-LN1.
    const TEMPORAL_PREVIEW = 'backend/src/knowledge/semantics/interpretationV3/preview/temporalEvaluation.js';
    const TEMPORAL_OVERLAY_PREVIEW = 'backend/src/knowledge/semantics/interpretationV3/preview/temporalNatalOverlay.js';
    // Phase D, G & H shared structural runtimes (Scope-004/005 MDC-TINHHE-DERIVED/1, MDC-D3-TUHOA/1 & MDC-D7/1): read-only inspectors/constants + server-only publishedAuthority helper.
    const SHARED_TINH_HE = 'backend/src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js';
    const SHARED_TU_HOA = 'backend/src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
    const SHARED_ADV_STRUCT = 'backend/src/knowledge/semantics/advancedStructural/index.js';
    const SHARED_TEMPORAL_DISPLAY = 'backend/src/time/sharedTemporalDisplay.js';
    // p3FormationPilotReadiness.js (#769) imports only pure contracts.js data, d245Authority, and pure D-2 eligibility/digest helpers; no authority loader.
    const P3PILOT = 'backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';
    // Unrouted autonomousAuthority/* reads pure contracts.js constants and non-minter authorityV2.js constants/parsers only.
    const AUTH_ADAPTERS = 'backend/src/knowledge/semantics/autonomousAuthority/adapters.js';
    const AUTH_EXEC = 'backend/src/knowledge/semantics/autonomousAuthority/executor.js';
    const AUTH_POLICY = 'backend/src/knowledge/semantics/autonomousAuthority/policyEngine.js';
    const AUTH_SCHEMA = 'backend/src/knowledge/semantics/autonomousAuthority/schema.js';
    // Public structural synthesis route (W11-1 / P6E-T007): reads only the D5 Mệnh structural evaluator and the published authority loader.
    const STRUCT_ROUTE = 'backend/src/routes/structuralSynthesisRoutes.js';
    // catalogW1Ext.js reads only pure D3_PROFILE_ORDER and read-only D3_CONTRACT/tuHoa pins (no authority loader/minter).
    const CATALOG_W1_EXT = 'backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js';
    assert.deepEqual(importers.sort(), [APP, AUTH_ADAPTERS, AUTH_EXEC, AUTH_POLICY, AUTH_SCHEMA, BATCH, CATALOG_W1_EXT, EXEC, INPUTS, P2ENC, P3PILOT, PSUCC, QSUCC, RUNTIME, SHARED_ADV_STRUCT, SHARED_TEMPORAL_DISPLAY, SHARED_TINH_HE, SHARED_TU_HOA, STRUCT_ROUTE, SYNTH, SYNTH_SEC, TEMPORAL, TEMPORAL_OVERLAY_PREVIEW, TEMPORAL_PREVIEW, TEMPORAL_READINESS].sort());
    assert.deepEqual([...readFileSync(join(root, STRUCT_ROUTE), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../knowledge/semantics/domainContracts/d5VoChinhDieu.js', '../knowledge/semantics/domainContracts/publishedAuthority.js'], STRUCT_ROUTE);
    assert.deepEqual([...readFileSync(join(root, STRUCT_ROUTE), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d5VoChinhDieu\.js['"]/g)].map((m) => m[1].trim()),
        ['evaluateD5MenhStructuralGeometry'], STRUCT_ROUTE);
    assert.deepEqual([...readFileSync(join(root, STRUCT_ROUTE), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/publishedAuthority\.js['"]/g)].map((m) => m[1].trim()),
        ['getCachedPublishedDomainAuthority'], STRUCT_ROUTE);
    assert.deepEqual([...readFileSync(join(root, SHARED_TINH_HE), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../domainContracts/authority.js', '../domainContracts/contracts.js'], SHARED_TINH_HE);
    assert.deepEqual([...readFileSync(join(root, SHARED_TINH_HE), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/authority\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['COMBINED_AUTHORITY_MODE', 'activeDecisions', 'inspectAuthority']], SHARED_TINH_HE);
    assert.deepEqual([...readFileSync(join(root, SHARED_TINH_HE), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['DK'], SHARED_TINH_HE);
    assert.deepEqual([...readFileSync(join(root, SHARED_TU_HOA), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../domainContracts/authority.js', '../domainContracts/contracts.js'], SHARED_TU_HOA);
    assert.deepEqual([...readFileSync(join(root, SHARED_TU_HOA), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/authority\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['COMBINED_AUTHORITY_MODE', 'activeDecisions', 'inspectAuthority']], SHARED_TU_HOA);
    assert.deepEqual([...readFileSync(join(root, SHARED_TU_HOA), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['D3_PROFILE_ORDER', 'DK']], SHARED_TU_HOA);
    assert.deepEqual([...readFileSync(join(root, SHARED_ADV_STRUCT), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../domainContracts/publishedAuthority.js'], SHARED_ADV_STRUCT);
    assert.deepEqual([...readFileSync(join(root, SHARED_ADV_STRUCT), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/publishedAuthority\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['getCachedPublishedDomainAuthority', 'loadPublishedDomainAuthority']], SHARED_ADV_STRUCT);
    assert.deepEqual([...readFileSync(join(root, SHARED_TEMPORAL_DISPLAY), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../knowledge/semantics/domainContracts/authority.js', '../knowledge/semantics/domainContracts/contracts.js', '../knowledge/semantics/domainContracts/d7Temporal.js'], SHARED_TEMPORAL_DISPLAY);
    assert.deepEqual([...readFileSync(join(root, SHARED_TEMPORAL_DISPLAY), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/authority\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean).sort()),
        [['COMBINED_AUTHORITY_MODE', 'DECISION_LANES', 'activeDecisions', 'decisionLanes', 'inspectAuthority']], SHARED_TEMPORAL_DISPLAY);
    assert.deepEqual([...readFileSync(join(root, SHARED_TEMPORAL_DISPLAY), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['DK'], SHARED_TEMPORAL_DISPLAY);
    assert.deepEqual([...readFileSync(join(root, SHARED_TEMPORAL_DISPLAY), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d7Temporal\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean).sort()),
        [['D7_DAU_QUAN_BOUNDARY_LOCK', 'D7_WAVE2_BOUNDARY_LOCKS', 'd7ConventionAdoption']], SHARED_TEMPORAL_DISPLAY);
    assert.deepEqual([...readFileSync(join(root, EXEC), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../semantics/domainContracts/d2FormationAuthority.js', '../semantics/domainContracts/authority.js', '../semantics/domainContracts/contracts.js', '../semantics/domainContracts/d1Brightness.js'], EXEC);
    assert.deepEqual([...readFileSync(join(root, EXEC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d2FormationAuthority\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['SCOPE009_DEFINITION_PROFILES', 'applyD2Policy', 'attachFormationToPalace', 'd2UnitEligibility', 'definitionDigestV1', 'formationStarPeers', 'isScope006CapabilityAuthorized', 'isScope007FormationAuthorized', 'isScope009FormationAuthorized']], EXEC);
    assert.deepEqual([...readFileSync(join(root, EXEC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/authority\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['COMBINED_AUTHORITY_MODE', 'DECISION_LANES', 'activeDecisions', 'decisionLanes', 'inspectAuthority', 'simulationExtras']], EXEC);
    assert.deepEqual([...readFileSync(join(root, EXEC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['DK']], EXEC);
    assert.deepEqual([...readFileSync(join(root, EXEC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d1Brightness\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['createD1Hook']], EXEC);
    for (const [f, only] of [[INPUTS, '../semantics/domainContracts/contracts.js'], [P2ENC, '../domainContracts/contracts.js'], [PSUCC, '../domainContracts/contracts.js'], [QSUCC, '../domainContracts/contracts.js'], [TEMPORAL, '../domainContracts/d7Temporal.js'], [TEMPORAL_READINESS, '../domainContracts/d7Temporal.js'], [TEMPORAL_PREVIEW, '../../domainContracts/publishedAuthority.js'], [TEMPORAL_OVERLAY_PREVIEW, '../../domainContracts/publishedAuthority.js'], [AUTH_SCHEMA, '../domainContracts/contracts.js']])
        assert.deepEqual([...readFileSync(join(root, f), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]), [only], f);
    assert.deepEqual([...readFileSync(join(root, SYNTH), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../knowledge/semantics/domainContracts/contracts.js', '../knowledge/semantics/domainContracts/d5VoChinhDieu.js', '../knowledge/semantics/domainContracts/publishedAuthority.js'], SYNTH);
    assert.deepEqual([...readFileSync(join(root, SYNTH_SEC), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../knowledge/semantics/domainContracts/contracts.js', '../knowledge/semantics/domainContracts/d245Contracts.js', '../knowledge/semantics/domainContracts/d4Synthesis.js'], SYNTH_SEC);
    assert.deepEqual([...readFileSync(join(root, P3PILOT), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../domainContracts/contracts.js', '../domainContracts/d245Contracts.js', '../domainContracts/d2FormationAuthority.js'], P3PILOT);
    assert.deepEqual([...readFileSync(join(root, AUTH_EXEC), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../domainContracts/authorityV2.js', '../domainContracts/contracts.js'], AUTH_EXEC);
    assert.deepEqual([...readFileSync(join(root, AUTH_POLICY), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../domainContracts/authorityV2.js', '../domainContracts/contracts.js'], AUTH_POLICY);
    assert.equal([...readFileSync(join(root, AUTH_ADAPTERS), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].length, 0, AUTH_ADAPTERS);
    // Exact named binding for the successor, synthesis, temporal, P3 pilot and unrouted autonomousAuthority edges.
    assert.deepEqual([...readFileSync(join(root, PSUCC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['P2_REACHABLE_DECISION_KEYS'], PSUCC);
    assert.deepEqual([...readFileSync(join(root, QSUCC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['QUAN_LOC_R2_REACHABLE_DECISION_KEYS'], QSUCC);
    assert.deepEqual([...readFileSync(join(root, SYNTH), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['DK, P2BR_DN_PALACES'], SYNTH);
    assert.deepEqual([...readFileSync(join(root, SYNTH), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d5VoChinhDieu\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['R_SECTION_CANDIDATE_ROSTER', 'evaluateSharedVcdD51A']], SYNTH);
    assert.deepEqual([...readFileSync(join(root, SYNTH), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/publishedAuthority\.js['"]/g)].map((m) => m[1].trim()),
        ['getCachedPublishedDomainAuthority, grantedAuthorityKeys, decisionLanes'], SYNTH);
    assert.deepEqual([...readFileSync(join(root, SYNTH_SEC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['DK'], SYNTH_SEC);
    assert.deepEqual([...readFileSync(join(root, SYNTH_SEC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d245Contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['v2ActiveStagedKeys'], SYNTH_SEC);
    assert.deepEqual([...readFileSync(join(root, SYNTH_SEC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d4Synthesis\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean).sort()),
        [['ATTRIBUTION_FIELDS', 'DETERMINATE_STATES', 'UNKNOWN_STATES', 'declaredContradictions', 'makeClaim', 'reviewBinding', 'synthesisTextPrerequisites', 'synthesize as d4Synthesize']], SYNTH_SEC);
    for (const f of [TEMPORAL, TEMPORAL_READINESS]) {
        assert.deepEqual([...readFileSync(join(root, f), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d7Temporal\.js['"]/g)].map((m) => m[1].trim()),
            ['d7ConventionAdoption'], f);
    }
    for (const f of [TEMPORAL_PREVIEW, TEMPORAL_OVERLAY_PREVIEW]) {
        assert.deepEqual([...readFileSync(join(root, f), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/publishedAuthority\.js['"]/g)].map((m) => m[1].trim()),
            ['getCachedPublishedDomainAuthority'], f);
    }
    assert.deepEqual([...readFileSync(join(root, P3PILOT), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['DK'], P3PILOT);
    assert.deepEqual([...readFileSync(join(root, P3PILOT), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d245Contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['d245Authority'], P3PILOT);
    assert.deepEqual([...readFileSync(join(root, P3PILOT), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d2FormationAuthority\.js['"]/g)].map((m) => m[1].trim()),
        ['applyD2Policy, d2UnitEligibility, definitionDigestV1'], P3PILOT);
    assert.deepEqual([...readFileSync(join(root, CATALOG_W1_EXT), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../domainContracts/contracts.js', '../domainContracts/d3TuHoa.js'], CATALOG_W1_EXT);
    assert.deepEqual([...readFileSync(join(root, CATALOG_W1_EXT), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/contracts\.js['"]/g)].map((m) => m[1].trim()),
        ['D3_PROFILE_ORDER'], CATALOG_W1_EXT);
    assert.deepEqual([...readFileSync(join(root, CATALOG_W1_EXT), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/d3TuHoa\.js['"]/g)].map((m) => m[1].split(',').map((s) => s.trim()).sort()),
        [['D3_CONTRACT', 'carriersByProfile', 'profilePinsProblem']], CATALOG_W1_EXT);
    assert.deepEqual([...readFileSync(join(root, AUTH_EXEC), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/authorityV2\.js['"]/g)].map((m) => m[1].trim()),
        ['V2_GENESIS_SHA256, V2_GENESIS_PATH, V2_PINS_PATH'], AUTH_EXEC);
    assert.deepEqual([...readFileSync(join(root, AUTH_POLICY), 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/authorityV2\.js['"]/g)].map((m) => m[1].trim()),
        ['V2_GENESIS_SHA256, parseV2Genesis, parseV2ScopeExtension'], AUTH_POLICY);
    for (const f of [INPUTS, P2ENC, P3PILOT, PSUCC, QSUCC, SYNTH, SYNTH_SEC, TEMPORAL, TEMPORAL_READINESS, AUTH_ADAPTERS, AUTH_EXEC, AUTH_POLICY, AUTH_SCHEMA, CATALOG_W1_EXT]) assert.ok(!/domainContracts\/(authority|loadAuthority|loadAuthorityV2|authorityCombined|simulation|delegatedDecision)\.js/.test(readFileSync(join(root, f), 'utf8')), `${f} takes no authority code`);
    // Neither routes, app.js, nor server.js may import autonomousAuthority/.
    for (const f of files) {
        const r = rel(f);
        if (!r.startsWith('backend/src/knowledge/semantics/autonomousAuthority/')) assert.ok(!/autonomousAuthority/.test(readFileSync(f, 'utf8')), `${r} references autonomousAuthority`);
    }
    const code = (f) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    // The runtime also takes the AUTHORITY_V2 lane (#548, switched on at the reviewed V3_DOMAIN_AUTHORITY_V2_BASE): only the v2 loader and the
    // combiner, never authorityV2.js internals, the trusted-base registry (whose minter only scripts/trust/authority-v2-adapter.mjs claims)
    // or a minter. Exact module list and exact named bindings, so a new authority edge is a test change, not a silent one.
    assert.deepEqual([...readFileSync(join(root, RUNTIME), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]),
        ['../semantics/domainContracts/loadAuthority.js', '../semantics/domainContracts/authority.js',
            '../semantics/domainContracts/contracts.js', '../semantics/domainContracts/loadAuthorityV2.js', '../semantics/domainContracts/authorityCombined.js']);
    assert.deepEqual([...code(join(root, RUNTIME)).matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]*domainContracts\/([^'"]*)['"]/g)].map((m) => [m[2], m[1].split(',').map((s) => s.trim()).sort()]), [
        ['loadAuthority.js', ['loadDomainContractAuthority']],
        ['authority.js', ['COMBINED_AUTHORITY_MODE', 'DECISION_LANES', 'activeDecisions', 'decisionLanes', 'inspectAuthority']],
        ['contracts.js', ['DK']],
        ['loadAuthorityV2.js', ['loadDomainContractAuthorityV2']],
        ['authorityCombined.js', ['combineDomainAuthority']],
    ]);
    // The only dynamic imports in the runtime are the two optional trust adapters, each taking only its trusted-base builder.
    assert.deepEqual([...code(join(root, RUNTIME)).matchAll(/\(\s*\{([^}]*)\}\s*=\s*await\s+import\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => [m[2], m[1].trim()]), [
        ['../../../../scripts/trust/oa1-adapter.mjs', 'makeTrustedBase'],
        ['../../../../scripts/trust/authority-v2-adapter.mjs', 'makeTrustedBaseV2'],
    ]);
    assert.equal([...code(join(root, RUNTIME)).matchAll(/\bimport\s*\(/g)].length, 2, 'no other dynamic import in the runtime');
    // The same count on the raw text: comment stripping is a regex, so a string holding '//' or '/*' could hide code from code(); the
    // raw text has nowhere to hide it (a comment naming import( would only make this stricter).
    assert.equal([...readFileSync(join(root, RUNTIME), 'utf8').matchAll(/\bimport\s*\(/g)].length, 2, 'no other dynamic import in the runtime (raw text)');
    // No production module outside domainContracts/ names a minter or the v2 trusted-base registry (unrouted autonomousAuthority/{executor,policyEngine}.js are exempted ONLY for non-minter authorityV2.js constants/parsers checked above).
    const AUTH_V2_EXEMPT = new Set([AUTH_EXEC, AUTH_POLICY]);
    assert.deepEqual(files.filter((f) => !rel(f).startsWith(DC) && (/__claim[A-Za-z]*Minter|trustedBaseV2Registry/.test(code(f)) || (!AUTH_V2_EXEMPT.has(rel(f)) && /authorityV2\.js/.test(code(f))))).map(rel), [],
        'no production module outside domainContracts/ reaches a minter, the v2 registry or the v2 internals');
    // Raw-text variant (nothing stripped): a minter or registry name anywhere, or authorityV2.js as a quoted module specifier (matched
    // case-insensitively: a case-folding file system such as Windows/macOS resolves 'AuthorityV2.JS' to the same module). A prose
    // mention of authorityV2.js in a comment (v3Inputs.js documents the v2 citation identity) is not a specifier and stays allowed.
    const raw = (f) => readFileSync(f, 'utf8');
    assert.deepEqual(files.filter((f) => !rel(f).startsWith(DC) && (/__claim[A-Za-z]*Minter|trustedBaseV2Registry/.test(raw(f)) || (!AUTH_V2_EXEMPT.has(rel(f)) && /['"`](?:[^'"`\n]*[/\\])?authorityV2\.[cm]?js['"`]/i.test(raw(f))))).map(rel), [],
        'no production module outside domainContracts/ names a minter, the v2 registry or the v2 internals (raw text)');
    // Within domainContracts/, the v2 registry is imported only by authorityV2.js, and only for the membership check (never the minter).
    assert.deepEqual(walk(join(src, 'knowledge/semantics/domainContracts')).filter((f) => /trustedBaseV2Registry/.test(code(f)) && !/trustedBaseV2Registry\.js$/.test(f)).map(rel),
        [`${DC}authorityV2.js`]);
    assert.deepEqual([...code(join(root, `${DC}authorityV2.js`)).matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\/trustedBaseV2Registry\.js['"]/g)].map((m) => m[1].trim()), ['isMintedTrustedBaseV2']);
    // (That only scripts/trust/authority-v2-adapter.mjs claims the v2 trusted-base minter is the repo-wide static guard in
    // domainAuthorityV2.test.mjs; it is not restated here so this file does not name the claim.)
    // The production lane is on only at the reviewed base: the pin is exactly the literal reviewed SHA (merge 74af4ae8, #1200; earlier a4d1dd91, #1184; cef7ab00, #1157; 53879db4, #1150; fd6c5e1a, #1066; e66d483b, #1052; 84b94e33, #1027; 048371b3, #854; d539bf6e, #606; 8bb26890, #530), never a
    // computed value, another SHA or an expression.
    assert.deepEqual([...code(join(root, RUNTIME)).matchAll(/\bV3_DOMAIN_AUTHORITY_V2_BASE\s*=\s*([^;]*);/g)].map((m) => m[1].trim()),
        ["'74af4ae876120e995cf869c94bcddac5d2725d35'"]);
    // applicability.js takes only the capability check from the runtime (its overlay hooks verify the capability)
    assert.deepEqual([...readFileSync(join(root, APP), 'utf8').matchAll(/from\s+['"]([^'"]*domainContracts\/[^'"]*)['"]/g)].map((m) => m[1]), ['../domainContracts/authority.js']);
    // Only the cross-wave evaluator imports the batch, and only its owner-only entry (never the simulation entry).
    assert.deepEqual(files.filter((f) => /domainContractBatch/.test(code(f)) && rel(f) !== BATCH).map(rel), [CROSS]);
    assert.deepEqual([...code(join(root, CROSS)).matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\/domainContractBatch\.js['"]/g)].map((m) => m[1].trim()), ['evaluateV3BatchUnderDomainContracts']);
    assert.deepEqual(files.filter((f) => rel(f) !== BATCH && !rel(f).startsWith(DC) && /evaluateV3BatchUnderDomainContractsForSimulation|createSimulatedAdoption|simulation\.js/.test(code(f))).map(rel), [], 'no production module reaches a simulation entry');
    assert.deepEqual(files.filter((f) => rel(f) !== BATCH && !rel(f).startsWith(DC) && (/evaluateV3BatchUnderDomainContractsForSimulation|createSimulatedAdoption/.test(raw(f)) || /['"`](?:[^'"`\n]*[/\\])?simulation\.[cm]?js['"`]/i.test(raw(f)))).map(rel), [],
        'no production module reaches a simulation entry (raw text)');
    for (const f of [join(root, 'backend', 'server.js'), join(root, 'backend', 'app.js')].filter(existsSync)) assert.ok(!/domainContract/.test(readFileSync(f, 'utf8')));
    // no environment variable, flag or argv can open the gate anywhere in the runtime or the batch
    for (const f of [...walk(join(src, 'knowledge/semantics/domainContracts')), join(root, BATCH)]) {
        const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
        assert.ok(!/process\s*\.\s*(env|argv)|globalThis\s*\.\s*__|B3_[A-Z_]*(ADOPT|SIMUL|GATE)/.test(code), rel(f));
    }
});

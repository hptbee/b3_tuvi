// Internal-only contract tests for docs/engineering/CLAIM_SEMANTICS_CONTRACT.md (`claim-semantics-contract/v1`, design only).
// They activate no semantics: no claim, decision, binding or runtime path is changed.
// Expected values come from committed claims, decision records, span files and the contract
// document; the function under test is never re-called to produce its own expected value.
//   (a) source-to-predicate traceability for all 14 claims
//   (b) withheld/unresolved semantics cannot surface through publicAnalysis (1152 cohort charts)
//   (c) no claim carries reserved contradiction/qualifier/ambiguity metadata; predicates use the
//       non-exclusion operator subset; host classes equal the contract table
//   (d) every §7 contradiction-candidate tuple re-casts to the documented facts
//   (e) regression for the opt-in interpretation-claim link check in validateKnowledge
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import pilot from '../../docs/knowledge/pilotClaims.json' with { type: 'json' };
import sourcesDoc from '../../docs/knowledge/sources.json' with { type: 'json' };
import matrixDoc from '../../docs/knowledge/combination-source-matrix.json' with { type: 'json' };
import contract from '../../docs/knowledge/provenance-contract.json' with { type: 'json' };
import combinations from '../src/data/combinations.json' with { type: 'json' };
import { FORMULAS } from '../src/data/formulaV1.mjs';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { evaluateNormalizedFormulas } from '../src/engine/combinationMatch.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { publicAnalysis } from '../src/interpretation/publicAnalysis.js';
import { validateKnowledgeBundle } from '../src/knowledge/validateKnowledge.js';
import { fixedCoverageInputs } from '../scripts/interpretationApplicability.mjs';

const ROOT = new URL('../../', import.meta.url);
const readText = (ref) => readFileSync(new URL(ref, ROOT), 'utf8');
const readJson = (ref) => JSON.parse(readText(ref));
const sha = (value) => createHash('sha256').update(value).digest('hex');
const CLAIMS = claimsDoc.claims;
const CONTRACT_DOC = readText('docs/engineering/CLAIM_SEMANTICS_CONTRACT.md');

function machineBlock(name) {
    const marker = `<!-- machine:${name} -->`;
    const at = CONTRACT_DOC.indexOf(marker);
    assert.notEqual(at, -1, `contract block ${name} missing`);
    const match = /```json\r?\n([\s\S]*?)\r?\n```/.exec(CONTRACT_DOC.slice(at));
    assert.ok(match, `contract block ${name} has no json fence`);
    return JSON.parse(match[1]);
}

function cast([year, month, day, hour, gender]) {
    const l = solarToLunar(day, month, year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth) });
}

// Fixed traditional name tables (Juan2 locators are Han; claim operands are Vietnamese).
const HAN_PALACE = {
    '財帛宮': 'tai_bach', '福德宮': 'phuc_duc', '官祿宮': 'quan_loc', '遷移宮': 'thien_di',
    '奴仆宮': 'no_boc', '田宅宮': 'dien_trach', '兄弟宮': 'huynh_de', '夫妻宮': 'phu_the'
};
const STARS = {
    'Tử Vi': { id: 'tu_vi', han: ['紫微'] },
    'Thiên Phủ': { id: 'thien_phu', han: ['天府'] },
    'Thiên Đồng': { id: 'thien_dong', han: ['天同'] },
    'Thiên Lương': { id: 'thien_luong', han: ['天梁'] },
    'Thiên Cơ': { id: 'thien_co', han: ['天機'] },
    'Cự Môn': { id: 'cu_mon', han: ['巨門'] },
    'Phá Quân': { id: 'pha_quan', han: ['破軍'] },
    'Thiên Tướng': { id: 'thien_tuong', han: ['天相'] },
    // Adverse stars are cited in the abbreviated list form (one character each) in the spans.
    'Kình Dương': { id: 'kinh_duong', han: ['擎羊', '羊'] },
    'Đà La': { id: 'da_la', han: ['陀羅', '陀'] },
    'Hỏa Tinh': { id: 'hoa_tinh', han: ['火星', '火'] },
    'Linh Tinh': { id: 'linh_tinh', han: ['鈴星', '鈴'] }
};
const HAN_TO_STAR = Object.fromEntries(Object.entries(STARS).map(([name, s]) => [s.han[0], name]));
const BRANCHES = { 'Dậu': { han: '酉', id: 'dau' }, 'Mão': { han: '卯', id: 'mao' } };

function leaves(node, out = [], underOr = false) {
    if (!node) return out;
    if (node.op === 'and') node.items.forEach((item) => leaves(item, out, underOr));
    else if (node.op === 'or') node.items.forEach((item) => leaves(item, out, true));
    else if (node.op === 'not') leaves(node.item, out, true);
    else out.push({ ...node, required: !underOr });
    return out;
}
const operandStars = (leaf) => leaf.op === 'star_present' || leaf.op === 'star_absent' ? [leaf.star] : (leaf.stars || []);
function allOps(node, out = new Set()) {
    if (!node || typeof node !== 'object') return out;
    out.add(node.op);
    (node.items || []).forEach((item) => allOps(item, out));
    if (node.item) allOps(node.item, out);
    return out;
}

// ---------------------------------------------------------------- (a) traceability
test('(a) #2–#14: every predicate operand traces to the locator, the host and the cited span', () => {
    const sourcePalace = CLAIMS.filter((c) => c.interpretationKind === 'source_palace_interpretation');
    assert.equal(sourcePalace.length, 13);
    for (const claim of sourcePalace) {
        const id = claim.claimId;
        const decision = readJson(claim.interpretationDecisionRef);
        const span = readText(decision.spanFile);
        const context = readText(decision.contextFile);
        const host = claim.relatedPalaces[0];
        assert.equal(claim.relatedPalaces.length, 1, id);
        // Locator: juan2/<palace Han>/<star Han>[+<star Han>]
        const [book, palaceHan, starPart, ...rest] = claim.section.split('/');
        assert.equal(book, 'juan2', id);
        assert.equal(rest.length, 0, id);
        assert.equal(HAN_PALACE[palaceHan], host, `${id}: locator palace`);
        const locatorStars = starPart.split('+').map((han) => HAN_TO_STAR[han]);
        assert.ok(locatorStars.every(Boolean), `${id}: unknown locator star`);
        const ls = leaves(claim.conditionTree);
        for (const leaf of ls) assert.equal(leaf.target, host, `${id}: leaf leaves the host`);
        const required = new Set(ls.filter((l) => l.required).flatMap(operandStars));
        for (const star of locatorStars) assert.ok(required.has(star), `${id}: locator star ${star} is not a required operand`);
        for (const star of ls.flatMap(operandStars)) {
            assert.ok(STARS[star], `${id}: unmapped operand ${star}`);
            assert.ok(STARS[star].han.some((form) => span.includes(form)), `${id}: operand ${star} not in span`);
        }
        const branchLeaves = ls.filter((l) => l.op === 'branch');
        for (const leaf of branchLeaves) for (const b of leaf.branches) {
            assert.ok(span.includes(BRANCHES[b].han), `${id}: branch ${b} not in span`);
        }
        // conditionIds name exactly what the tree encodes, and equal the decision's conditions.
        const ids = new Set(claim.conditionIds);
        assert.ok(ids.has(`palace_${host}`) && ids.has('direct_host_only'), id);
        for (const star of required) assert.ok(ids.has(`${STARS[star].id}_in_host`), `${id}: ${star}`);
        for (const leaf of branchLeaves) for (const b of leaf.branches) assert.ok(ids.has(`host_branch_${BRANCHES[b].id}`), id);
        assert.deepEqual([...claim.conditionIds].sort(), [...decision.conditions].sort(), `${id}: conditions`);
        // Decision record identity and digests.
        for (const key of ['sourceId', 'editionId', 'schoolId', 'sourceProfile']) assert.equal(decision[key], claim[key], `${id}: ${key}`);
        assert.equal(decision.claimId, id);
        assert.equal(decision.subjectId, id);
        assert.equal(decision.locator, claim.section);
        assert.equal(decision.target, host);
        assert.equal(sha(span), decision.sourceDigest, `${id}: span digest`);
        assert.equal(sha(context), decision.contextDigest, `${id}: context digest`);
        assert.equal(sha(claim.approvedWording), decision.wordingDigest, `${id}: wording digest`);
        assert.equal(sha(JSON.stringify(claim.conditionTree)), decision.conditionTreeDigest, `${id}: tree digest`);
        assert.ok(decision.requiredAnchors.length > 0, id);
        for (const anchor of decision.requiredAnchors) assert.ok(span.includes(anchor), `${id}: anchor not in span`);
    }
});

test('(a) #1: locator, span digest, verbatim sentence and bound formula trace to committed files', () => {
    const claim = CLAIMS.find((c) => c.claimId === 'interp-tu-phu-dong-cung-giap-menh');
    assert.equal(Object.hasOwn(claim, 'conditionTree'), false);
    const decision = readJson(claim.interpretationDecisionRef);
    assert.equal(decision.subjectId, claim.claimId);
    assert.equal(decision.locator, claim.section);
    for (const key of ['sourceId', 'editionId', 'schoolId']) assert.equal(decision[key], claim[key], key);
    const span = readText(decision.spanFile);
    const formulaDecision = readJson('docs/knowledge/decisions/tu-phu-dong-cung.json');
    assert.equal(formulaDecision.decisionId, decision.formulaDecisionId);
    assert.equal(formulaDecision.locator, claim.section);
    assert.equal(sha(span.replace(/\n$/, '')), formulaDecision.sourceDigest);
    const caveat = ' Đây là lời sách truyền thống, không phải sự kiện đời đã kiểm chứng.';
    assert.ok(claim.approvedWording.endsWith(caveat));
    assert.ok(span.includes(claim.approvedWording.slice(0, -caveat.length)), 'approved sentence is verbatim in the span');
    // The #1 span is Vietnamese: the pair is named "Tử Phủ"; branch and stem operands are named too.
    for (const operand of ['Tử Phủ', 'Dần', 'Thân', 'Giáp']) assert.ok(span.includes(operand), `${operand} in span`);
    const formula = FORMULAS.find((f) => f.id === claim.formulaCatalogId);
    const variant = formula.variants.find((v) => v.profile === claim.sourceProfile);
    assert.ok(variant, 'formula variant for the claim profile');
    assert.equal(variant.rule.target, claim.relatedPalaces[0]);
    assert.deepEqual(variant.rule.branches, ['Dần', 'Thân']);
    assert.deepEqual(variant.rule.samePalace, ['Tử Vi', 'Thiên Phủ']);
    assert.equal(claim.yearStem, 'Giáp');
});

// ---------------------------------------------------------------- (c) activation pins
const RESERVED = machineBlock('reserved-keys');
const ALLOWED_OPS = new Set(['and', 'or', 'star_present', 'same_palace', 'branch']);

function hostClass(claim) {
    const tree = claim.conditionTree;
    if (!tree) return claim.formulaCatalogId ? 'FORMULA_BOUND' : 'UNKNOWN';
    if (tree.op === 'star_present') return 'SINGLE_STAR_HOST';
    if (tree.op === 'same_palace' && tree.stars.length >= 2) return 'MULTI_STAR_HOST';
    if (tree.op === 'and' && tree.items.length === 2) {
        const [a, b] = tree.items;
        if (a.op === 'same_palace' && a.stars.length >= 2 && b.op === 'branch') return 'MULTI_STAR_HOST_BRANCH';
        if (a.op === 'star_present' && b.op === 'or' && b.items.every((i) => i.op === 'star_present')) {
            return 'SINGLE_STAR_HOST_WITH_REQUIRED_MODIFIER';
        }
    }
    return 'UNKNOWN';
}

test('(c) no claim or interpretation decision carries reserved semantics metadata', () => {
    assert.ok(RESERVED.includes('contradicts') && RESERVED.includes('semanticQualifiers') && RESERVED.includes('ambiguityMarkers'));
    assert.equal(CLAIMS.length, 14);
    for (const claim of [...CLAIMS, ...pilot.claims]) {
        for (const key of RESERVED) assert.equal(Object.hasOwn(claim, key), false, `${claim.claimId}: ${key}`);
    }
    const dir = 'docs/knowledge/interpretation-decisions/';
    const files = readdirSync(new URL(dir, ROOT)).filter((f) => f.endsWith('.json'));
    // 14 claim decisions plus two other committed records; every one is checked.
    for (const claim of CLAIMS) assert.ok(files.includes(claim.interpretationDecisionRef.slice(dir.length)), claim.claimId);
    assert.equal(files.length, 16);
    for (const file of files) {
        const record = readJson(dir + file);
        for (const key of RESERVED) assert.equal(Object.hasOwn(record, key), false, `${file}: ${key}`);
    }
});

test('(c) predicates encode no exclusion, alternative case or ambiguity; host classes equal the contract table', () => {
    for (const claim of CLAIMS) {
        if (!claim.conditionTree) continue;
        for (const op of allOps(claim.conditionTree)) assert.ok(ALLOWED_OPS.has(op), `${claim.claimId}: ${op}`);
    }
    const rows = [...CONTRACT_DOC.matchAll(/^\| (\d+) \| `([^`]+)` \| `([A-Z_]+)` \|/gm)];
    assert.equal(rows.length, 14);
    assert.deepEqual(rows.map((r) => r[2]), CLAIMS.map((c) => c.claimId), 'table order follows claim numbering');
    for (const [, n, id, cls] of rows) {
        const claim = CLAIMS[Number(n) - 1];
        assert.equal(claim.claimId, id);
        assert.equal(hostClass(claim), cls, `#${n} ${id}`);
    }
});

// ---------------------------------------------------------------- (b) public surface + (d) co-fire
const CLAIM_IDS = [...CLAIMS, ...pilot.claims].map((c) => c.claimId);
const PUBLIC_STATEMENT_KEYS = new Set(['statementId', 'palaceId', 'functionId', 'topic', 'thanOverlay', 'schoolId', 'stars',
    'coLocatedStarIds', 'markers', 'relations', 'formulaEvaluations', 'runtimeMatchStatus', 'formationConditions',
    'breakingConditions', 'claimIds', 'claimApplicability', 'ruleEvidence', 'sourceReferences', 'supportingEvidence',
    'contradictoryEvidence', 'availabilityStatus', 'limitations', 'prose', 'publicInterpretationReleased', 'usage']);
const WITHHELD = { claimIds: [], claimApplicability: [], ruleEvidence: [], sourceReferences: [], supportingEvidence: [],
    contradictoryEvidence: [], availabilityStatus: 'insufficient_evidence', limitations: ['public_interpretation_withheld'],
    prose: null, publicInterpretationReleased: false, usage: 'structured_analysis' };

function forbiddenTokens() {
    const tokens = new Set(['interp-', '"contradiction"', '"contradictionResolution"', '"internalProse"', '"conditionTrace"']);
    for (const id of CLAIM_IDS) tokens.add(id);
    for (const key of RESERVED) tokens.add(`"${key}"`);
    for (const claim of CLAIMS) {
        tokens.add(claim.approvedWording);
        tokens.add(claim.sourceId);
        for (const code of [...claim.limitations, ...(claim.conditionIds || [])]) tokens.add(`"${code}"`);
        const decision = readJson(claim.interpretationDecisionRef);
        for (const anchor of decision.requiredAnchors || []) tokens.add(anchor);
    }
    return [...tokens];
}

function assertWithheld(pub, label) {
    const text = JSON.stringify(pub);
    for (const token of forbiddenTokens.cache) assert.equal(text.includes(token), false, `${label}: ${token}`);
    for (const s of pub.statements) {
        for (const key of Object.keys(s)) assert.ok(PUBLIC_STATEMENT_KEYS.has(key), `${label}: public key ${key}`);
        for (const [key, value] of Object.entries(WITHHELD)) assert.deepEqual(s[key], value, `${label}: ${key}`);
    }
    for (const topic of pub.wholeChart.topics) {
        assert.equal(topic.availabilityStatus, 'insufficient_evidence', `${label}: ${topic.topicId}`);
        assert.equal(topic.prose, null);
    }
}

test('(b)+(d) cohort: no withheld semantics surface publicly; internal eligibility and co-fire match the audits', () => {
    forbiddenTokens.cache = forbiddenTokens();
    const cofire = machineBlock('cofire');
    const cofireSeen = cofire.map(() => 0);
    let charts = 0, internalEligible = 0, internalProse = 0;
    for (const input of fixedCoverageInputs()) {
        const internal = interpretChart(cast([input.year, input.month, input.day, input.hour, input.gender]), { includeInternal: true });
        assert.equal(internal.ok, true);
        const eligible = new Set(internal.statements.filter((s) => !s.thanOverlay)
            .flatMap((s) => s.claimApplicability.filter((g) => g.eligible).map((g) => g.claimId)));
        if (eligible.size) internalEligible++;
        if (internal.statements.some((s) => typeof s.internalProse === 'string')) internalProse++;
        cofire.forEach((row, i) => { if (row.pair.every((id) => eligible.has(id))) cofireSeen[i]++; });
        assertWithheld(publicAnalysis(internal), JSON.stringify(input));
        charts++;
    }
    assert.equal(charts, 1152);
    // CLAIM_QUALITY_AUDIT §0: 647 charts with any claim (non-vacuity of the public check).
    assert.equal(internalEligible, 647);
    assert.equal(internalProse, 647);
    assert.deepEqual(cofireSeen, cofire.map((row) => row.charts));
});

test('(b) a declared contradiction with reserved metadata stays internal', () => {
    forbiddenTokens.cache ??= forbiddenTokens();
    const chart = cast([1988, 8, 15, 6, -1]);
    const meta = { semanticQualifiers: [{ qualifierId: 'q1', kind: 'EXCLUSION', status: 'proposed' }],
        ambiguityMarkers: [{ markerId: 'A3', axis: 'clause_scope' }], wordingPerspective: { ownerSex: 'male' } };
    const claims = [
        { claimId: 'synthetic-sem-a', usage: 'synthetic_test_fixture', relatedPalaces: ['tai_bach'], contradicts: ['synthetic-sem-b'], ...meta },
        { claimId: 'synthetic-sem-b', usage: 'synthetic_test_fixture', relatedPalaces: ['tai_bach'] }
    ];
    const internal = interpretChart(chart, { includeInternal: true, claims });
    const tai = internal.statements.find((s) => !s.thanOverlay && s.functionId === 'tai_bach');
    assert.equal(tai.availabilityStatus, 'contradiction');
    const pub = publicAnalysis(internal);
    assertWithheld(pub, 'synthetic');
    assert.equal(JSON.stringify(pub).includes('synthetic-sem'), false);
});

// ---------------------------------------------------------------- (d) §7 tuples
test('(d) every §7 contradiction-candidate tuple re-casts to its documented facts', () => {
    const LABELS = new Set(['COMPLEMENTARY', 'DIFFERENT_CONTEXT', 'GENUINE_CONTRADICTION', 'SOURCE_PROFILE_DISAGREEMENT', 'UNRESOLVED']);
    const rows = machineBlock('pair-evidence');
    assert.equal(rows.length, 18);
    const byClass = {};
    for (const row of rows) {
        assert.ok(LABELS.has(row.class), row.id);
        byClass[row.class] = (byClass[row.class] || 0) + 1;
        assert.ok(CONTRACT_DOC.includes(`| ${row.id} |`) && CONTRACT_DOC.includes(`\`${JSON.stringify(row.tuple)}\``), `${row.id} in table`);
        const chart = cast(row.tuple);
        const palace = chart.palaces.find((p) => p.functionId === row.palace);
        const s = interpretChart(chart, { includeInternal: true }).statements.find((x) => !x.thanOverlay && x.functionId === row.palace);
        const eligible = s.claimApplicability.filter((g) => g.eligible && g.claimId.startsWith('interp-')).map((g) => g.claimId).sort();
        assert.deepEqual(eligible, [...row.eligible].sort(), `${row.id}: eligible`);
        const stars = new Set(palace.stars.map((x) => x.starId));
        for (const star of row.stars) assert.ok(stars.has(star), `${row.id}: ${star}`);
        if (row.branch) assert.equal(palace.branchName, row.branch, `${row.id}: branch`);
        const formulas = new Set(s.formulaEvaluations.map((f) => f.catalogId));
        const QUARANTINED_D7_FORMULA_IDS = new Set([
            'linh_xuong_da_vu',
            'ban_khong_chiet_xi',
            'tai_an_giao_tri',
            'hoa_cai_cu_phu_the',
            'luong_trung_thien_ma',
        ]);
        const internalNonPublicFormulas = new Set(
            evaluateNormalizedFormulas(chart, combinations, { includeNonPublic: true })
                .filter((m) => String(m.evidence?.palaceId) === String(palace.id))
                .map((m) => m.catalogId)
        );
        for (const f of row.formulas) {
            if (QUARANTINED_D7_FORMULA_IDS.has(f)) {
                assert.equal(formulas.has(f), false, `${row.id}: ${f} must remain quarantined from default formulaEvaluations`);
                assert.ok(internalNonPublicFormulas.has(f), `${row.id}: ${f} (includeNonPublic)`);
            } else {
                assert.ok(formulas.has(f), `${row.id}: ${f}`);
            }
        }
        assert.equal(s.availabilityStatus, 'eligible_claims_present', `${row.id}: no runtime contradiction`);
    }
    // The table's text agrees with the block, and no row is a declared contradiction.
    assert.deepEqual(byClass, { COMPLEMENTARY: 6, DIFFERENT_CONTEXT: 4, UNRESOLVED: 8 });
    // C2: #1 and the flank formation share the tan-bien profile, so it is not a profile disagreement.
    const c2 = FORMULAS.find((f) => f.id === 'kinh_da_giap_menh');
    assert.ok(c2.variants.some((v) => v.profile === CLAIMS[0].sourceProfile));
    // C17/C18: the Hoa Cái formation is in another profile.
    assert.ok(FORMULAS.find((f) => f.id === 'hoa_cai_cu_phu_the').variants.every((v) => v.profile !== CLAIMS[13].sourceProfile));
});

// ---------------------------------------------------------------- (e) validator regression
const BASE = { sources: sourcesDoc, matrix: matrixDoc, pilot, contract, combinationNames: combinations.map((c) => c.name) };

test('(e) option absent: live-bundle output equals the fixed pre-change result (measured on main 1e82fb9)', () => {
    const out = validateKnowledgeBundle(BASE);
    assert.equal(out.ok, true);
    assert.deepEqual(out.errors, []);
    assert.deepEqual(out.levels, { schemaValid: true, sourceLinked: true, bibliographicallyVerified: false,
        formulaVerified: false, approvedForInterpretation: false });
    assert.equal(out.gaps.length, 39);
    assert.ok(out.gaps.every((g) => g.code === 'missing_citation' && g.sourceVerificationStatus === 'passage_not_located_in_edition'));
    assert.equal(sha(JSON.stringify(out.gaps)), '9fca5d66286c5c9686091b1f7a1a7c2655846d5370c2fefb09c4779dc4b05a0b');
    assert.equal(sha(JSON.stringify(out)), 'd7ef211550a3351c6ef3c5e9d56fd29e64ebe65d500d250bd5363411187038e0');
});

test('(e) opt-in interpretation-claim link check: unchanged without the option, passes on live data', () => {
    const without = validateKnowledgeBundle(BASE);
    assert.equal(without.ok, true);
    for (const input of [claimsDoc, CLAIMS]) {
        const withLive = validateKnowledgeBundle({ ...BASE, interpretationClaims: input });
        assert.deepEqual(withLive, without);
    }
});

test('(e) opt-in interpretation-claim link check rejects dangling, self and malformed links', () => {
    const [first, second] = CLAIMS;
    const run = (claims) => validateKnowledgeBundle({ ...BASE, interpretationClaims: { claims } });
    const codes = (result, subject) => result.errors.filter((e) => e.subject === subject).map((e) => e.code);
    const dangling = run([{ ...first, contradicts: ['synthetic-missing-target'] }, second]);
    assert.equal(dangling.ok, false);
    assert.deepEqual(codes(dangling, first.claimId), ['broken_reference']);
    // Self links get their own code (the pilot path does not reject them; this path is stricter).
    const self = run([{ ...first, supports: [first.claimId] }, second]);
    assert.equal(self.ok, false);
    assert.deepEqual(codes(self, first.claimId), ['self_link']);
    // Non-object entries are reported, not silently dropped (as the pilot path reports them).
    for (const junk of [null, 'interp-x', 7, []]) {
        const bad = run([first, junk, second]);
        assert.equal(bad.ok, false, JSON.stringify(junk));
        assert.ok(bad.errors.some((e) => e.code === 'malformed_json' && e.subject === null), JSON.stringify(junk));
    }
    // A string would otherwise be iterated character by character.
    assert.deepEqual(codes(run([{ ...first, contradicts: second.claimId }, second]), first.claimId), ['malformed_json']);
    assert.deepEqual(codes(run([{ ...first, contradicts: [''] }, second]), first.claimId), ['malformed_json']);
    // Structure only: a well-formed link to a known interpretation or pilot claim passes (no class is checked here).
    assert.equal(run([{ ...first, contradicts: [second.claimId] }, second]).ok, true);
    assert.equal(run([{ ...first, supports: [pilot.claims[0].claimId] }, second]).ok, true);
    const notArray = validateKnowledgeBundle({ ...BASE, interpretationClaims: { claims: 'x' } });
    assert.ok(notArray.errors.some((e) => e.code === 'malformed_json' && e.subject === null));
});

#!/usr/bin/env node
/**
 * Deterministic verifier (--check) for Phase 5C Domain & Editorial Remediation Package:
 *   - Pure LF, zero trailing whitespace, single trailing LF, zero local path leaks, valid markdown links
 *   - Hygiene across all Phase 5C, v2 contract, staged Scope-006, synchronized Phase 5A / Scope-006 proposal, and CURRENT_STATUS files
 *   - F01: semantic validation against authority.js (adoptionRecordProblems, decisionsForStatements, ADOPTION_KEYS) and authorityV2.js
 *   - F02: immutable 2026-12-13 digests + 3-way set-equality & Category-B vs Category-C scope boundaries across MDC-SCOPE006-FORM/2
 *   - F03: exhaustive verification of all 46/46 observedChartFacts (17 keys, rejecting unknown keys) + all 25/25 baseEvalStatusUnderClosedScope005 via evaluateFormationTree & evaluateDynamicFormationLifecycle
 *   - F04: FD-P57, FD-P58, and FREL-01 (LIVE_PEER of FD-01) backward-compatibility preservation in NEON-P5C-05 & lifecycle specs
 *   - F05: NEON-P5C-08 (real D4/D5/D7 paths, no v3Synthesis.js) vs NEON-P5C-10 (immediately executable EXP-4 under active Scope-005)
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { rightsWordingIn } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { checkAntiImpersonationGuards } from '../../../../backend/src/knowledge/semantics/autonomousAuthority/evidenceGuards.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { formationChartRecord, prepareFormationChart } from '../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js';
import {
    FORMATION_DEFINITIONS_V1,
    FORMATION_RELATIONS_V1,
    FORMATION_DEFINITIONS_CATALOG_V1,
    FORMATION_DEFINITIONS_CATALOG_V2,
    FORMATION_DEFINITIONS_W1_EXT_33,
    evaluateFormationTree,
    evaluateDynamicFormationLifecycle,
    LIFECYCLE_GOVERNANCE_LOCKS,
} from '../../../../backend/src/knowledge/semantics/formationsV3/index.js';
import {
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    evaluateW1ExtFormation,
} from '../../../../backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import { CONTRACTS } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import {
    SCOPE006_DEFINITION_PROFILES,
    SCOPE006_V2_KEY_ALLOWLISTS,
    SCOPE006_V2_SUBSTANTIVE_OWNER_GATED,
    definitionDigestV1,
} from '../../../../backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    ADOPTION_KEYS,
    DECISION_REF_KEYS,
    adoptionRecordProblems,
    decisionsForStatements,
} from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import {
    V2_GENESIS_SHA256,
    parseV2ScopeExtension,
} from '../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');

const HAN_RE = /\p{Script=Han}/u;
const LOCAL_PATH_LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;
const PREDICTION_PATTERNS = [
    /chắc chắn\s+(sẽ\s+)?(chết|tử vong|chết yểu|yểu thọ|mắc bệnh|bệnh nặng|vô sinh|hiếm muộn|ly hôn|phá sản|tù tội)/iu,
    /\b(100%|guaranteed|certainly will die|definitely infertile|cancer diagnosis)\b/iu,
];

const IMMUTABLE_V1_CONTRACT_SHAS = Object.freeze({
    'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_SCOPE006_DELEGATED.md':
        'ac0d1e8a6acb1676f3e7c2df4962cf62b2fb7cfda7ededa0dc996880ede336e9',
    'docs/planning/adoption/contracts-2026-12-13/scope006-formation-decisions.v1.json':
        '6ecce1f06be58d01bda2ef55ed33bfa8dc6ee46416ccddcefe0524fd419115eb',
});

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const shaLfText = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const digestOf = (v) => crypto.createHash('sha256').update(canonicalJson(v), 'utf8').digest('hex');

const exactKeySet = (obj, keys) => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    const actual = Object.keys(obj);
    return actual.length === keys.length && keys.every((k) => Object.hasOwn(obj, k));
};

const setsEqual = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

function assertFileHygiene(rel) {
    const abs = path.join(REPO_ROOT, rel);
    const buf = fs.readFileSync(abs);
    if (buf.includes(0x0d)) throw new Error(`CRLF detected in ${rel}`);
    if (buf.length === 0 || buf[buf.length - 1] !== 0x0a) throw new Error(`Missing trailing LF in ${rel}`);
    if (buf.length >= 2 && buf[buf.length - 2] === 0x0a) throw new Error(`Double trailing LF in ${rel}`);
    const text = buf.toString('utf8');
    for (const [idx, line] of text.split('\n').entries()) {
        if (/[ \t]+$/.test(line)) throw new Error(`Trailing whitespace at ${rel}:${idx + 1}`);
    }
    if (LOCAL_PATH_LEAK_RE.test(text)) throw new Error(`Local path leak in ${rel}`);
    if (rel.endsWith('.md')) {
        const broken = checkMarkdownFile(abs, REPO_ROOT);
        if (broken.length > 0) throw new Error(`Broken markdown links in ${rel}: ${JSON.stringify(broken)}`);
    }
}

function assertSourcePins(pkg, slug) {
    for (const s of pkg.sources ?? []) {
        const abs = path.join(REPO_ROOT, s.path);
        if (!fs.existsSync(abs)) throw new Error(`${slug} missing source ${s.path}`);
        const raw = lf(fs.readFileSync(abs, 'utf8'));
        const fullSha = shaLfText(raw);
        if (s.hashMethod === 'FULL_FILE_BYTES') {
            if (s.sha256 !== fullSha) throw new Error(`${slug} FULL_FILE_BYTES mismatch on ${s.id}`);
        } else if (s.hashMethod === 'LF_SPAN_NO_TERMINAL_LF') {
            if (s.fullFileSha256 !== fullSha) throw new Error(`${slug} file hash mismatch on ${s.id}`);
            const span = raw.split('\n').slice(s.startLine - 1, s.endLine).join('\n');
            if (shaLfText(span) !== s.sha256) throw new Error(`${slug} span hash mismatch on ${s.id}`);
            if (span !== s.original) throw new Error(`${slug} original span mismatch on ${s.id}`);
            if (s.sourceAuthentication !== 'UNRESOLVED' || s.rights !== 'UNRESOLVED') {
                throw new Error(`${slug} unresolved sourceAuthentication/rights broken on ${s.id}`);
            }
        } else {
            throw new Error(`${slug} unsupported hashMethod ${s.hashMethod}`);
        }
    }
}

function assertEditorialMapClean(label, ed) {
    if (rightsWordingIn({ ...ed, sourceExplanationVi: [ed.sourceExplanationVi, ed.detailVi].filter(Boolean).join('\n') })) {
        throw new Error(`rightsWordingIn hit on ${label}`);
    }
    for (const [k, val] of Object.entries(ed)) {
        const text = Array.isArray(val) ? val.join('\n') : String(val ?? '');
        if (!text.trim()) throw new Error(`Empty field ${label}.${k}`);
        if (HAN_RE.test(text)) throw new Error(`Han char in ${label}.${k}`);
        for (const rx of PREDICTION_PATTERNS) {
            if (rx.test(text)) throw new Error(`PREDICTION_PATTERNS hit in ${label}.${k}`);
        }
        const ph = personalPredictionHits(text);
        if (ph.length > 0) throw new Error(`personalPredictionHits on ${label}.${k}: ${JSON.stringify(ph)}`);
    }
}

const palaceOf = (ch, fid) => ch.palaces.find((p) => p.functionId === fid);
const thanPalaceOf = (ch) => ch.palaces.find((p) => p.isThan || (ch.thanPalaceId != null && String(p.branchId) === String(ch.thanPalaceId)));
const hasStar = (p, sid) => (p?.stars || []).some((s) => s.starId === sid);
const canonicalCatalogDigest = (def) => {
    const { definitionDigestV1: _omit, ...core } = def;
    return definitionDigestV1(core);
};

const FACT_VERIFIERS = Object.freeze({
    menhBranch: (ch, expected) => palaceOf(ch, 'menh')?.branchName === expected,
    menhId: (ch, expected) => Number(ch.menhPalaceId) === expected && palaceOf(ch, 'menh')?.branchId === expected,
    tatAchBranch: (ch, expected) => palaceOf(ch, 'tat_ach')?.branchName === expected,
    taiBachBranch: (ch, expected) => palaceOf(ch, 'tai_bach')?.branchName === expected,
    thanBranch: (ch, expected) => thanPalaceOf(ch)?.branchName === expected,
    thienMaAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_ma') === expected,
    locTonAtThienDi: (ch, expected) => hasStar(palaceOf(ch, 'thien_di'), 'loc_ton') === expected,
    locTonAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'loc_ton') === expected,
    tuViAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'tu_vi') === expected,
    cuMonAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'cu_mon') === expected,
    cuMonAtThan: (ch, expected) => hasStar(thanPalaceOf(ch), 'cu_mon') === expected,
    thienPhuAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_phu') === expected,
    vuKhucAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'vu_khuc') === expected,
    thienCoAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_co') === expected,
    phuThiMaHinhAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'thien_hinh') === expected,
    diaKhongAtMenh: (ch, expected) => hasStar(palaceOf(ch, 'menh'), 'dia_khong') === expected,
    diaKhongAtTatAch: (ch, expected) => hasStar(palaceOf(ch, 'tat_ach'), 'dia_khong') === expected,
    hasSunOrMoonAtTatAch: (ch, expected) =>
        (hasStar(palaceOf(ch, 'tat_ach'), 'thai_duong') || hasStar(palaceOf(ch, 'tat_ach'), 'thai_am')) === expected,
    hasSunOrMoonAtMenh: (ch, expected) =>
        (hasStar(palaceOf(ch, 'menh'), 'thai_duong') || hasStar(palaceOf(ch, 'menh'), 'thai_am')) === expected,
    tuMaMarkerAtMenh: (ch, expected) => {
        const m = palaceOf(ch, 'menh');
        return Boolean(m?.isTuan || m?.isTriet) === expected;
    },
    tuMaTrietAtMenh: (ch, expected) => Boolean(palaceOf(ch, 'menh')?.isTriet) === expected,
    trietAtMenh: (ch, expected) => Boolean(palaceOf(ch, 'menh')?.isTriet) === expected,
    tuanAtMenh: (ch, expected) => Boolean(palaceOf(ch, 'menh')?.isTuan) === expected,
});

const ALL_FORMATION_DEFS = new Map([
    ...FORMATION_DEFINITIONS_V1.map((d) => [d.definitionId, d]),
    ...FORMATION_DEFINITIONS_CATALOG_V1.map((d) => [d.definitionId, d]),
    ...FORMATION_DEFINITIONS_CATALOG_V2.map((d) => [d.definitionId, d]),
    ...FORMATION_DEFINITIONS_W1_EXT_33.map((d) => [d.definitionId, d]),
    ...FORMATION_DEFINITIONS_PHASE5B_MING_W1.map((d) => [d.definitionId, d]),
]);

export function verifyPhase5cPackage({ overrides = {} } = {}) {
    const readText = (rel) => {
        if (Object.hasOwn(overrides, rel)) {
            const v = overrides[rel];
            return typeof v === 'string' ? lf(v) : `${JSON.stringify(v, null, 2)}\n`;
        }
        return lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    };
    const readJson = (rel) => JSON.parse(readText(rel));
    const shaLfFile = (rel) => shaLfText(readText(rel));

    const p5cFiles = [
        'docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md',
        'docs/planning/adoption/contracts-2026-12-16/scope006-formation-decisions.v2.json',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/README.md',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/OWNER_DECISION_DELTA_PHASE5C.md',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/LIFECYCLE_DEEP_SEMANTICS.md',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/v3-withheld-11-reassessment.v1.json',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/phase5c-neon-handoff-and-prereview.v1.json',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/verify.mjs',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/verify.test.mjs',
        'docs/planning/adoption/staged-scope-006/README.md',
        'docs/planning/adoption/staged-scope-006/SCOPE006-FORM.adoption.v2.staged.json',
        'docs/planning/adoption/staged-scope-006/D4-SUMMARY.adoption.v2.staged.json',
        'docs/planning/adoption/staged-scope-006/D5-MENH-STRUCT.adoption.v2.staged.json',
        'docs/planning/adoption/staged-scope-006/D7-ASSESS.adoption.v2.staged.json',
        'docs/planning/adoption/staged-scope-006/AUTHORITY_V2.scope-006.staged.json',
        'docs/planning/CURRENT_STATUS.md',
        'docs/engineering/release-preparation/formation-completion-2026-12/scope-006-proposal/scope-006-proposal.v1.json',
        'docs/engineering/release-preparation/formation-completion-2026-12/scope-006-proposal/README.md',
        'docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/phase5a-decision-and-handoff.v1.json',
        'docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/README.md',
    ];
    for (const rel of p5cFiles) assertFileHygiene(rel);

    // Ensure immutable 2026-12-13 contract baseline files were NOT modified
    for (const [rel, expectedSha] of Object.entries(IMMUTABLE_V1_CONTRACT_SHAS)) {
        if (shaLfFile(rel) !== expectedSha) {
            throw new Error(`Immutable 2026-12-13 contract file modified: ${rel}`);
        }
    }

    const handoff = readJson('docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/phase5c-neon-handoff-and-prereview.v1.json');
    if (handoff.governance.publication !== 'WITHHELD' || handoff.governance.officialReleaseApproval !== false) {
        throw new Error('Governance lock broken on phase5c handoff');
    }
    const guard = checkAntiImpersonationGuards(handoff);
    if (!guard.ok) {
        throw new Error(`checkAntiImpersonationGuards failed on handoff JSON: ${guard.violations.join(', ')}`);
    }
    if (handoff.withheld11SummaryRef.sha256 !== shaLfFile(handoff.withheld11SummaryRef.path)) {
        throw new Error('withheld11SummaryRef sha256 mismatch');
    }
    if (handoff.lifecycle12SummaryRef.sha256 !== shaLfFile(handoff.lifecycle12SummaryRef.path)) {
        throw new Error('lifecycle12SummaryRef sha256 mismatch');
    }

    const prop = readJson('docs/engineering/release-preparation/formation-completion-2026-12/scope-006-proposal/scope-006-proposal.v1.json');
    const p5a = readJson('docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/phase5a-decision-and-handoff.v1.json');
    if (p5a.formationsDispositionSummary.dispositionCounts.REQUIRES_EDITORIAL_REVISION !== 0 || p5a.formationsDispositionSummary.dispositionCounts.SOURCE_BLOCKED !== 0) {
        throw new Error('Phase 5A disposition counts must reflect 0 editorial/source blockers');
    }

    const seenRemediated = new Set();
    if (handoff.remediatedCandidates.length !== 11) {
        throw new Error(`Expected 11 remediatedCandidates, got ${handoff.remediatedCandidates.length}`);
    }
    for (const rc of handoff.remediatedCandidates) {
        if (seenRemediated.has(rc.formationId)) throw new Error(`Duplicate remediated formationId ${rc.formationId}`);
        seenRemediated.add(rc.formationId);
        assertFileHygiene(rc.packagePath);
        const pkg = readJson(rc.packagePath);
        assertSourcePins(pkg, rc.formationId);
        const cand = pkg.candidates[0];
        if (cand.sentenceMap.length !== 8) throw new Error(`${rc.formationId} sentenceMap length !== 8`);
        const smFields = new Set(cand.sentenceMap.map((s) => s.field));
        if (smFields.size !== 8) throw new Error(`${rc.formationId} duplicate sentenceMap fields`);
        assertEditorialMapClean(rc.formationId, cand.editorial);
        for (const sm of cand.sentenceMap) {
            if (digestOf(cand.editorial[sm.field]) !== sm.sha256) throw new Error(`${rc.formationId}.${sm.field} digest mismatch`);
        }
        const liveDef = ALL_FORMATION_DEFS.get(rc.definitionId);
        if (!liveDef || canonicalCatalogDigest(liveDef) !== rc.definitionDigestV1) {
            throw new Error(`Live catalog definitionDigestV1 mismatch for ${rc.formationId} (${rc.definitionId})`);
        }
        const computedCandDigest = digestOf(cand);
        const computedPkgSha = shaLfFile(rc.packagePath);
        if (computedCandDigest !== rc.afterCandidateDigest || computedPkgSha !== rc.candidatePackageSha256) {
            throw new Error(`Handoff digest mismatch for ${rc.formationId}`);
        }
        const pEntry = prop.candidates.find((x) => x.formationId === rc.formationId);
        if (!pEntry || pEntry.candidateDigest !== computedCandDigest || pEntry.candidatePackageSha256 !== computedPkgSha) {
            throw new Error(`scope-006-proposal out of sync for ${rc.formationId}`);
        }
        const fEntry = p5a.formations.find((x) => x.formationId === rc.formationId);
        if (!fEntry || fEntry.candidateDigest !== computedCandDigest || fEntry.disposition !== rc.newPhase5CDisposition) {
            throw new Error(`phase5a-decision-and-handoff out of sync for ${rc.formationId}`);
        }
    }
    const wave4Additive = handoff.remediatedWave4AdditiveCandidates ?? [];
    if (wave4Additive.length !== 2) {
        throw new Error(`Expected 2 remediatedWave4AdditiveCandidates, got ${wave4Additive.length}`);
    }
    for (const rc of wave4Additive) {
        assertFileHygiene(rc.packagePath);
        const pkg = readJson(rc.packagePath);
        assertSourcePins(pkg, rc.formationId);
        const cand = pkg.candidates[0];
        if (cand.sentenceMap.length !== 8 || new Set(cand.sentenceMap.map((s) => s.field)).size !== 8) {
            throw new Error(`Wave-4 ${rc.formationId} invalid sentenceMap`);
        }
        assertEditorialMapClean(rc.formationId, cand.editorial);
        for (const sm of cand.sentenceMap) {
            if (digestOf(cand.editorial[sm.field]) !== sm.sha256) throw new Error(`${rc.formationId}.${sm.field} digest mismatch`);
        }
        const liveDef = ALL_FORMATION_DEFS.get(rc.definitionId);
        if (!liveDef || canonicalCatalogDigest(liveDef) !== rc.definitionDigestV1) {
            throw new Error(`Wave-4 definitionDigestV1 mismatch for ${rc.definitionId}`);
        }
        if (digestOf(cand) !== rc.afterCandidateDigest || shaLfFile(rc.packagePath) !== rc.candidatePackageSha256) {
            throw new Error(`Wave-4 handoff digest mismatch for ${rc.formationId}`);
        }
        const fEntry = p5a.formations.find((x) => x.formationId === rc.formationId);
        if (!fEntry || fEntry.definitionId !== rc.definitionId || fEntry.candidateDigest !== rc.afterCandidateDigest) {
            throw new Error(`Wave-4 phase5a-decision-and-handoff out of sync for ${rc.formationId}`);
        }
    }

    // -----------------------------------------------------------------------
    // F01: Staged Scope-006 semantic checks against authority.js & authorityV2.js
    // -----------------------------------------------------------------------
    const activeScope006Path = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json';
    if (fs.existsSync(path.join(REPO_ROOT, activeScope006Path))) {
        const expectedScope006Sha = 'a5f8362242c57d8e37bb97bda5eb5990d3111736db4565c5d0bcada427009bf9';
        const actualScope006Sha = shaLfFile(activeScope006Path);
        if (actualScope006Sha !== expectedScope006Sha) {
            throw new Error(`AUTHORITY_V2.scope-006.json SHA-256 mismatch: expected ${expectedScope006Sha}, got ${actualScope006Sha}`);
        }
    }
    const activeScope007Path = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json';
    if (fs.existsSync(path.join(REPO_ROOT, activeScope007Path))) {
        const expectedScope007Sha = '453d81bcdaadcefd46782526f622a330464bb790ca52c8555401905b8878b50d';
        const actualScope007Sha = shaLfFile(activeScope007Path);
        if (actualScope007Sha !== expectedScope007Sha) {
            throw new Error(`AUTHORITY_V2.scope-007.json SHA-256 mismatch: expected ${expectedScope007Sha}, got ${actualScope007Sha}`);
        }
    }
    const activeScope008Path = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json';
    if (fs.existsSync(path.join(REPO_ROOT, activeScope008Path))) {
        const expectedScope008Sha = '192942cf22789a28618114e292705ce22dcb7b0b09ec956b8edb110252693021';
        const actualScope008Sha = shaLfFile(activeScope008Path);
        if (actualScope008Sha !== expectedScope008Sha) {
            throw new Error(`AUTHORITY_V2.scope-008.json SHA-256 mismatch: expected ${expectedScope008Sha}, got ${actualScope008Sha}`);
        }
    }
    const v2DirEntries = fs.readdirSync(path.join(REPO_ROOT, 'docs/planning/adoption/v2'));
    for (const name of v2DirEntries) {
        const m = /^AUTHORITY_V2\.scope-(\d{3})\.json$/.exec(name);
        if (m && Number(m[1]) >= 9) {
            throw new Error(`Unauthorized ${name} exists in v2/`);
        }
    }
    const genesisSha = shaLfFile('docs/planning/adoption/v2/AUTHORITY_V2.genesis.json');
    if (genesisSha !== V2_GENESIS_SHA256) {
        throw new Error(`V2_GENESIS_SHA256 mismatch: ${genesisSha}`);
    }
    const stagedScopeRel = 'docs/planning/adoption/staged-scope-006/AUTHORITY_V2.scope-006.staged.json';
    const stagedScopeText = readText(stagedScopeRel);
    const stagedScope = JSON.parse(stagedScopeText);
    if (!exactKeySet(stagedScope, ['schema', 'lane', 'purpose', 'extendsGenesisSha256', 'ownerInstruction', 'contracts'])) {
        throw new Error('AUTHORITY_V2.scope-006.staged.json key set violates parseV2ScopeExtension');
    }
    if (stagedScope.extendsGenesisSha256 !== V2_GENESIS_SHA256) {
        throw new Error('AUTHORITY_V2.scope-006.staged.json extendsGenesisSha256 mismatch');
    }
    if (!exactKeySet(stagedScope.ownerInstruction, ['decisionId', 'url', 'verbatim', 'recordedBy'])
        || !stagedScope.ownerInstruction.url.includes('<OWNER_COMMENT_URL')
        || !stagedScope.ownerInstruction.verbatim.includes('<OWNER_VERBATIM_PLACEHOLDER')) {
        throw new Error('AUTHORITY_V2.scope-006.staged.json ownerInstruction keys or unapproved placeholders invalid');
    }
    // Staged scope file MUST fail parseV2ScopeExtension cleanly (unapproved URL + pending contractId)
    if (parseV2ScopeExtension(stagedScopeText, shaLfText(stagedScopeText)) !== null) {
        throw new Error('Staged AUTHORITY_V2.scope-006.staged.json unexpectedly accepted by parseV2ScopeExtension');
    }

    const stagedContractsMeta = {
        'MDC-SCOPE006-FORM/2': {
            adoptionName: 'SCOPE006-FORM',
            decisionId: 'SCOPE006-FORM-DFR/2',
            contractDoc: 'docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md',
            spec: 'docs/planning/adoption/contracts-2026-12-16/scope006-formation-decisions.v2.json',
            stagedAdoptionRecord: 'docs/planning/adoption/staged-scope-006/SCOPE006-FORM.adoption.v2.staged.json',
        },
        'MDC-D4-SUMMARY/1': {
            adoptionName: 'D4-SUMMARY',
            decisionId: 'D4-SUMMARY-DFR/1',
            contractDoc: 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D4_SUMMARY.md',
            spec: 'docs/planning/adoption/contracts-2026-12-13/d4-summary-decisions.v1.json',
            stagedAdoptionRecord: 'docs/planning/adoption/staged-scope-006/D4-SUMMARY.adoption.v2.staged.json',
        },
        'MDC-D5-MENH-STRUCT/1': {
            adoptionName: 'D5-MENH-STRUCT',
            decisionId: 'D5-MENH-STRUCT-DFR/1',
            contractDoc: 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D5_MENH_STRUCT.md',
            spec: 'docs/planning/adoption/contracts-2026-12-13/d5-menh-struct-decisions.v1.json',
            stagedAdoptionRecord: 'docs/planning/adoption/staged-scope-006/D5-MENH-STRUCT.adoption.v2.staged.json',
        },
        'MDC-D7-ASSESS/1': {
            adoptionName: 'D7-ASSESS',
            decisionId: 'D7-ASSESS-DFR/1',
            contractDoc: 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D7_ASSESS.md',
            spec: 'docs/planning/adoption/contracts-2026-12-13/d7-assess-decisions.v1.json',
            stagedAdoptionRecord: 'docs/planning/adoption/staged-scope-006/D7-ASSESS.adoption.v2.staged.json',
        },
    };

    const metaKeys = Object.keys(stagedContractsMeta);
    if (stagedScope.contracts.length !== metaKeys.length || !setsEqual(new Set(stagedScope.contracts.map((c) => c.contractId)), new Set(metaKeys))) {
        throw new Error('AUTHORITY_V2.scope-006.staged.json contractId set mismatch against expected Scope-006 contracts');
    }

    const simulatedDecisionKeys = new Set();
    for (const c of stagedScope.contracts) {
        if (!exactKeySet(c, ['contractId', 'decisions'])) {
            throw new Error(`Staged contract entry ${c.contractId} violates parseV2ScopeExtension exactKeys`);
        }
        const meta = stagedContractsMeta[c.contractId];
        if (!meta) throw new Error(`Unknown staged contractId ${c.contractId}`);

        const expectedFile = `${meta.adoptionName}.adoption.v2.staged.json`;
        if (path.basename(meta.stagedAdoptionRecord) !== expectedFile) {
            throw new Error(`Staged filename mismatch: expected ${expectedFile}, got ${meta.stagedAdoptionRecord}`);
        }
        const adoptText = readText(meta.stagedAdoptionRecord);
        const adopt = JSON.parse(adoptText);
        if (!exactKeySet(adopt, ADOPTION_KEYS)) {
            throw new Error(`Staged adoption keys mismatch on ${meta.stagedAdoptionRecord}`);
        }
        if (!exactKeySet(adopt.decisionRef, DECISION_REF_KEYS)) {
            throw new Error(`Staged decisionRef keys mismatch on ${meta.stagedAdoptionRecord}`);
        }
        const expectedAdoptionId = `${meta.adoptionName}.adoption`;
        if (adopt.id !== expectedAdoptionId) {
            throw new Error(`Staged adoption id mismatch on ${meta.stagedAdoptionRecord}: expected ${expectedAdoptionId}, got ${adopt.id}`);
        }
        if (adopt.status !== 'STAGED_AWAITING_OWNER_ADOPTION'
            || adopt.decision !== 'STAGED_PROPOSED_ADOPT'
            || !adopt.ownerStatement.url.includes('<OWNER_COMMENT_URL')
            || !adopt.adoptedAt.includes('<OWNER_COMMENT_CREATED_AT')
            || !adopt.reviewedCommit.includes('<REVIEWED_COMMIT')) {
            throw new Error(`Staged adoption record ${meta.stagedAdoptionRecord} missing required unapproved placeholders`);
        }

        const specText = readText(meta.spec);
        const docText = readText(meta.contractDoc);
        const specJson = JSON.parse(specText);
        if (adopt.decisionRef.spec !== meta.spec
            || adopt.decisionRef.decisionId !== meta.decisionId
            || adopt.decisionRef.reviewedContract !== meta.contractDoc
            || adopt.answers.contractId !== c.contractId) {
            throw new Error(`Staged metadata ref mismatch on ${c.contractId}`);
        }
        if (adopt.decisionRef.specSha256 !== shaLfText(specText) || adopt.answers.reviewedContractSha256 !== shaLfText(docText)) {
            throw new Error(`Adoption spec/contract digest mismatch on ${c.contractId}`);
        }

        const contractDesc = {
            id: c.contractId,
            decisionId: meta.decisionId,
            adoptionName: meta.adoptionName,
            docPath: meta.contractDoc,
            docSha256: shaLfText(docText),
            spec: { id: specJson.id, path: meta.spec, sha256: shaLfText(specText) },
            statementIds: specJson.decisions.map((d) => d.statement),
            decisions: specJson.decisions.map((d) => ({ id: d.id, statements: [d.statement] })),
        };

        // Validate normative statement IDs (S1..S8 / S1), never decision keys
        if (!Array.isArray(adopt.statementsAdopted)
            || adopt.statementsAdopted.length !== contractDesc.statementIds.length
            || !adopt.statementsAdopted.every((s) => contractDesc.statementIds.includes(s))
            || !setsEqual(new Set(adopt.statementsAdopted), new Set(contractDesc.statementIds))) {
            throw new Error(`Invalid normative statementsAdopted on ${meta.stagedAdoptionRecord}: ${JSON.stringify(adopt.statementsAdopted)}`);
        }

        const mappedDecisions = decisionsForStatements(contractDesc, adopt.statementsAdopted);
        if (!setsEqual(new Set(mappedDecisions), new Set(c.decisions))) {
            throw new Error(`statementsAdopted -> decisions mismatch for ${c.contractId}: expected ${JSON.stringify(c.decisions)}, got ${JSON.stringify(mappedDecisions)}`);
        }

        // Raw staged record must remain rejected by canonical authority.js validator
        const rawCheck = adoptionRecordProblems(contractDesc, adoptText, {
            docText,
            specText,
            now: Date.parse('2026-12-17T00:00:00Z'),
        });
        if (rawCheck.problems.length === 0 || rawCheck.decisions.length !== 0) {
            throw new Error(`Staged adoption record ${meta.stagedAdoptionRecord} unexpectedly accepted by authority.js`);
        }

        // Simulated populated clone must resolve cleanly via authority.js covering all intended decision keys
        const sim = structuredClone(adopt);
        sim.status = 'ADOPTED';
        sim.decision = 'ADOPT';
        sim.adoptedAt = '2026-12-16T00:00:00Z';
        sim.reviewedCommit = '0123456789abcdef0123456789abcdef01234567';
        sim.ownerStatement.url = 'https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-1234567890';
        const simText = `${JSON.stringify(sim, null, 2)}\n`;
        const simCheck = adoptionRecordProblems(contractDesc, simText, {
            docText,
            specText,
            now: Date.parse('2026-12-17T00:00:00Z'),
            trusted: [shaLfText(simText)],
        });
        if (simCheck.problems.length > 0 || !setsEqual(new Set(simCheck.decisions), new Set(c.decisions))) {
            throw new Error(`Simulated adoption resolution failed for ${c.contractId}: ${JSON.stringify(simCheck)}`);
        }
        for (const dId of simCheck.decisions) simulatedDecisionKeys.add(`${c.contractId}#${dId}`);
    }
    if (simulatedDecisionKeys.size !== 11) {
        throw new Error(`Expected 11 resolved decision keys across staged contracts, got ${simulatedDecisionKeys.size}`);
    }

    // -----------------------------------------------------------------------
    // F02: Cross-artifact Scope-006 parity & strict Cat-B vs Cat-C boundaries
    // -----------------------------------------------------------------------
    const specV2 = readJson('docs/planning/adoption/contracts-2026-12-16/scope006-formation-decisions.v2.json');
    const delOd = (handoff.consolidatedOwnerDecisions ?? []).find((x) => x.decisionId === 'OD-DEL-CARBON-PHASE5A-01');
    if (!delOd) throw new Error('Missing OD-DEL-CARBON-PHASE5A-01 in consolidatedOwnerDecisions');
    const catBExpected = new Set(delOd.affectedCandidates);
    if (catBExpected.size !== 15) throw new Error(`Expected 15 Category-B candidates, got ${catBExpected.size}`);

    const allP5aFormationIds = new Set(p5a.formations.map((f) => f.formationId));
    const catCExpected = new Set([...allP5aFormationIds].filter((id) => !catBExpected.has(id)));
    if (catCExpected.size !== 14) throw new Error(`Expected 14 Category-C candidates, got ${catCExpected.size}`);

    const p5aFormById = new Map(p5a.formations.map((f) => [f.formationId, f]));
    for (const dec of specV2.decisions) {
        const key = `${specV2.contract}#${dec.id}`;
        const fromV2 = new Set(dec.affectedFormationsAndDefinitions);
        const fromP5aFormations = new Set(
            p5a.formations
                .filter((f) => f.requiredDecisionKeys.includes(key))
                .map((f) => `${f.formationId} (${f.definitionId})`),
        );
        const handoffEntry = p5a.decisionHandoffs.find((h) => h.decisionId === key);
        if (!handoffEntry) throw new Error(`Missing p5a.decisionHandoffs entry for ${key}`);
        const fromP5aHandoffs = new Set(handoffEntry.affectedFormationsAndDefinitions);

        if (!setsEqual(fromV2, fromP5aFormations) || !setsEqual(fromV2, fromP5aHandoffs)) {
            throw new Error(`F02 cross-artifact parity mismatch on ${key}: spec=${fromV2.size}, p5aFormations=${fromP5aFormations.size}, p5aHandoff=${fromP5aHandoffs.size}`);
        }
        const staleV1Ref = JSON.stringify({
            selectedOptionOrStatus: handoffEntry.selectedOptionOrStatus,
            requiredAstAndRuntimeChanges: handoffEntry.requiredAstAndRuntimeChanges,
            requiredNegativeControls: handoffEntry.requiredNegativeControls,
        }).includes('MDC-SCOPE006-FORM/1#');
        if (staleV1Ref) {
            throw new Error(`F02 stale MDC-SCOPE006-FORM/1# reference inside phase5a.decisionHandoffs for ${key}`);
        }
        if (dec.affectedCount !== fromV2.size) {
            throw new Error(`F02 affectedCount mismatch on ${key}`);
        }

        const allowIds = (dec.delegatedAllowlist ?? []).map((m) => m.formationId);
        const gatedIds = (dec.substantiveOwnerGated ?? []).map((m) => m.formationId);
        const allowSet = new Set(allowIds);
        const gatedSet = new Set(gatedIds);
        if (allowSet.size !== allowIds.length || gatedSet.size !== gatedIds.length) {
            throw new Error(`F02 duplicate formationId inside ${key}`);
        }
        for (const id of allowSet) {
            if (gatedSet.has(id)) throw new Error(`F02 overlap between delegatedAllowlist & substantiveOwnerGated on ${key}:${id}`);
            if (!catBExpected.has(id)) throw new Error(`F02 non-Category-B formation ${id} inside delegatedAllowlist of ${key}`);
        }
        for (const m of dec.substantiveOwnerGated ?? []) {
            if (!catCExpected.has(m.formationId)) {
                throw new Error(`F02 non-Category-C formation ${m.formationId} inside substantiveOwnerGated of ${key}`);
            }
            if (!Array.isArray(m.requiredOwnerDecisions) || m.requiredOwnerDecisions.length === 0) {
                throw new Error(`F02 substantiveOwnerGated entry ${m.formationId} missing requiredOwnerDecisions on ${key}`);
            }
        }
        for (const m of [...(dec.delegatedAllowlist ?? []), ...(dec.substantiveOwnerGated ?? [])]) {
            const p5aRec = p5aFormById.get(m.formationId);
            if (!p5aRec || m.definitionId !== p5aRec.definitionId || m.definitionDigestV1 !== p5aRec.definitionDigestV1) {
                throw new Error(`F02 definition/digest mismatch for ${key}:${m.formationId}`);
            }
        }
        const unionLabels = new Set([
            ...(dec.delegatedAllowlist ?? []).map((m) => `${m.formationId} (${m.definitionId})`),
            ...(dec.substantiveOwnerGated ?? []).map((m) => `${m.formationId} (${m.definitionId})`),
        ]);
        if (!setsEqual(unionLabels, fromV2)) {
            throw new Error(`F02 delegatedAllowlist + substantiveOwnerGated union mismatch on ${key}`);
        }
        // 1-to-1 parity between specV2, contracts.js (MDC-SCOPE006-FORM/2), and d2FormationAuthority.js
        const authCatB = SCOPE006_V2_KEY_ALLOWLISTS[key] ?? {};
        const authCatC = SCOPE006_V2_SUBSTANTIVE_OWNER_GATED[key] ?? {};
        for (const m of dec.delegatedAllowlist ?? []) {
            if (authCatB[m.definitionId] !== m.definitionDigestV1) {
                throw new Error(`F02 d2FormationAuthority Cat-B parity mismatch on ${key}:${m.definitionId}`);
            }
            if (Object.hasOwn(authCatC, m.definitionId)) {
                throw new Error(`F02 Cat-B definition ${m.definitionId} leaked into SCOPE006_V2_SUBSTANTIVE_OWNER_GATED[${key}]`);
            }
        }
        for (const m of dec.substantiveOwnerGated ?? []) {
            const entryC = authCatC[m.definitionId];
            if (!entryC || entryC.definitionDigestV1 !== m.definitionDigestV1 || entryC.formationId !== m.formationId) {
                throw new Error(`F02 d2FormationAuthority Cat-C parity mismatch on ${key}:${m.definitionId}`);
            }
            if (Object.hasOwn(authCatB, m.definitionId)) {
                throw new Error(`F02 Cat-C definition ${m.definitionId} leaked into SCOPE006_V2_KEY_ALLOWLISTS[${key}]`);
            }
        }
    }
    const cScope006V2 = CONTRACTS.find((c) => c.id === 'MDC-SCOPE006-FORM/2');
    if (!cScope006V2 || CONTRACTS.some((c) => c.id === 'MDC-SCOPE006-FORM/1') || Object.keys(SCOPE006_DEFINITION_PROFILES).length !== 29) {
        throw new Error('F01 contracts.js MDC-SCOPE006-FORM/2 registration or 29-profile parity broken');
    }

    // -----------------------------------------------------------------------
    // F04: Preserve historical FD-P57, FD-P58, and FREL-01 in codebase & handoffs
    // -----------------------------------------------------------------------
    const fdP57 = FORMATION_DEFINITIONS_CATALOG_V1.find((d) => d.definitionId === 'FD-P57');
    const fdP58 = FORMATION_DEFINITIONS_V1.find((d) => d.definitionId === 'FD-P58');
    const frel01 = FORMATION_RELATIONS_V1.find((r) => r.relationId === 'FREL-01');
    if (!fdP57 || !fdP58 || !frel01 || frel01.left !== 'FD-01' || frel01.right !== 'FD-P58' || frel01.peerEffect !== 'LIVE_PEER') {
        throw new Error('F04 historical FD-P57, FD-P58, or FREL-01 (LIVE_PEER of FD-01) missing or corrupted in runtime catalog');
    }

    // -----------------------------------------------------------------------
    // 11 unique V3 WITHHELD check (monotonic: live withheld count may decrease as units are promoted)
    // -----------------------------------------------------------------------
    const v3Rel = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
    const allV3Cids = new Set(v3Rel.candidates.map((c) => c.candidateId));
    const withheldSet = new Set(v3Rel.candidates.filter((c) => c.publication === 'withheld').map((c) => c.candidateId));
    const w11 = readJson('docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/v3-withheld-11-reassessment.v1.json');
    const seenWithheldCids = new Set(w11.units.map((u) => u.candidateId));
    const seenWithheldUids = new Set(w11.units.map((u) => u.unitId));
    if (withheldSet.size > 19 || w11.units.length !== 11 || seenWithheldCids.size !== 11 || seenWithheldUids.size !== 11) {
        throw new Error('Phase 5D live V3 WITHHELD (<=19) or Phase 5C 11-unit inventory count mismatch');
    }
    let r2Checked = 0;
    for (const u of w11.units) {
        if (!allV3Cids.has(u.candidateId)) throw new Error(`Unknown Phase 5C candidateId ${u.candidateId}`);
        if (u.r2EditorialDraft) {
            assertEditorialMapClean(u.unitId, u.r2EditorialDraft);
            if (digestOf(u.r2EditorialDraft) !== u.r2EditorialVerification.digestSha256) {
                throw new Error(`r2 editorial digest mismatch on ${u.unitId}`);
            }
            for (const sp of u.sourcePins ?? []) {
                const raw = readText(sp.path);
                const span = raw.split('\n').slice(sp.startLine - 1, sp.endLine).join('\n');
                if (shaLfText(span) !== sp.sha256) throw new Error(`r2 source pin hash mismatch on ${u.unitId}:${sp.id}`);
            }
            r2Checked += 1;
        }
    }
    if (r2Checked !== 8) throw new Error(`Expected 8 r2 drafts verified, got ${r2Checked}`);

    // -----------------------------------------------------------------------
    // F03: Exhaustive 46/46 observedChartFacts + 25/25 baseEvalStatusUnderClosedScope005 verification
    // -----------------------------------------------------------------------
    if (LIFECYCLE_GOVERNANCE_LOCKS.netting !== false || LIFECYCLE_GOVERNANCE_LOCKS.scoring !== 'NONE') {
        throw new Error('LIFECYCLE_GOVERNANCE_LOCKS violated');
    }
    const lc = readJson('docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json');
    const seenLc = new Set(lc.entries.map((e) => e.formationId));
    if (lc.entries.length !== 12 || seenLc.size !== 12) throw new Error(`Expected 12 unique lifecycle entries, got ${lc.entries.length}/${seenLc.size}`);
    let witnessesChecked = 0;
    let factsChecked = 0;
    let evalStatusesChecked = 0;
    for (const e of lc.entries) {
        const def = ALL_FORMATION_DEFS.get(e.definitionId);
        if (!def) throw new Error(`Unknown definitionId ${e.definitionId} on lifecycle entry ${e.formationId}`);
        const tree = def?.readings?.[0]?.condition || def?.condition || def?.schoolProfiles?.W1_QUANSHU?.condition || def?.schoolProfiles?.T1_TAN_BIEN?.condition;
        if (!tree) throw new Error(`Missing AST condition tree for ${e.formationId} (${e.definitionId})`);
        for (const s of e.sources) {
            const raw = readText(s.path);
            const span = s.startLine && s.endLine ? raw.split('\n').slice(s.startLine - 1, s.endLine).join('\n') : raw;
            if (shaLfText(span) !== s.sha256) throw new Error(`Lifecycle source hash mismatch on ${e.formationId}:${s.id}`);
        }
        for (const w of e.witnesses) {
            const { normalizedChart } = castLocalChart(w.birthInput);
            const prep = prepareFormationChart({ chart: normalizedChart, provenance: { kind: 'ENGINE_CAST' } });
            if (!prep.valid) throw new Error(`Invalid ENGINE_CAST witness ${w.id}`);
            const rec = formationChartRecord(prep.handle);
            const f = w.observedChartFacts ?? {};
            for (const [key, expected] of Object.entries(f)) {
                const verifier = FACT_VERIFIERS[key];
                if (!verifier) throw new Error(`Unknown observedChartFacts key ${key} on witness ${w.id}`);
                if (!verifier(rec.chart, expected)) {
                    throw new Error(`Witness ${w.id} fact mismatch on ${key}: expected ${JSON.stringify(expected)}`);
                }
                factsChecked += 1;
            }
            const evalOut = evaluateFormationTree(tree, { chart: rec.chart, known: rec.known, markersKnown: rec.markersKnown === true }, {});
            if (evalOut.status !== w.baseEvalStatusUnderClosedScope005) {
                throw new Error(`Witness ${w.id} (${e.definitionId}) status mismatch: expected ${w.baseEvalStatusUnderClosedScope005}, got ${evalOut.status}`);
            }
            if (w.openAuthorityEval && (typeof def.condition === 'object' || typeof def.schoolProfiles === 'object')) {
                const extOut = evaluateW1ExtFormation(e.definitionId, normalizedChart, w.openAuthorityEval);
                if (w.openAuthorityEval.expectedTopStatus && extOut.status !== w.openAuthorityEval.expectedTopStatus) {
                    throw new Error(`Witness ${w.id} openAuthorityEval status mismatch: expected ${w.openAuthorityEval.expectedTopStatus}, got ${extOut.status}`);
                }
                for (const [pid, expPStatus] of Object.entries(w.openAuthorityEval.expectedProfileStatuses ?? {})) {
                    if (extOut.profileResults?.[pid]?.status !== expPStatus) {
                        throw new Error(`Witness ${w.id} openAuthorityEval profile ${pid} mismatch`);
                    }
                }
            }
            const dynOut = evaluateDynamicFormationLifecycle(e.definitionId, normalizedChart);
            if (!dynOut?.found) {
                throw new Error(`evaluateDynamicFormationLifecycle missing ${e.definitionId} on witness ${w.id}`);
            }
            evalStatusesChecked += 1;
            witnessesChecked += 1;
        }
        for (const aw of e.additiveSourceBoundWitnesses ?? []) {
            const awDef = ALL_FORMATION_DEFS.get(aw.definitionId);
            if (!awDef) throw new Error(`Missing additive witness definition ${aw.definitionId}`);
            const awTree = awDef.condition;
            const { normalizedChart } = castLocalChart(aw.birthInput);
            const prep = prepareFormationChart({ chart: normalizedChart, provenance: { kind: 'ENGINE_CAST' } });
            if (!prep.valid) throw new Error(`Invalid additive ENGINE_CAST witness ${aw.id}`);
            const rec = formationChartRecord(prep.handle);
            for (const [key, expected] of Object.entries(aw.observedChartFacts ?? {})) {
                const verifier = FACT_VERIFIERS[key];
                if (!verifier || !verifier(rec.chart, expected)) {
                    throw new Error(`Additive witness ${aw.id} fact mismatch on ${key}`);
                }
                factsChecked += 1;
            }
            const evalOut = evaluateFormationTree(awTree, { chart: rec.chart, known: rec.known, markersKnown: rec.markersKnown === true }, {});
            if (evalOut.status !== aw.baseEvalStatusUnderClosedScope005) {
                throw new Error(`Additive witness ${aw.id} closed status mismatch: expected ${aw.baseEvalStatusUnderClosedScope005}, got ${evalOut.status}`);
            }
            if (aw.openAuthorityEval) {
                const extOut = evaluateW1ExtFormation(aw.definitionId, normalizedChart, aw.openAuthorityEval);
                if (extOut.status !== aw.openAuthorityEval.expectedTopStatus) {
                    throw new Error(`Additive witness ${aw.id} open status mismatch: expected ${aw.openAuthorityEval.expectedTopStatus}, got ${extOut.status}`);
                }
            }
            evalStatusesChecked += 1;
            witnessesChecked += 1;
        }
    }
    if (witnessesChecked !== 33 || factsChecked !== 76 || evalStatusesChecked !== 33) {
        throw new Error(`F03 coverage mismatch: witnesses=${witnessesChecked}, facts=${factsChecked}, statuses=${evalStatusesChecked}`);
    }

    // -----------------------------------------------------------------------
    // Consolidated Owner decisions (9), Next-Gate 100% coverage, F04/F05 NEON-P5C-01..10
    // -----------------------------------------------------------------------
    const requiredDecisionIds = [
        'OD-DEL-CARBON-PHASE5A-01',
        'OD-S6-HOIHOP-01',
        'OD-S6-PREFACE-BREAKERS-01',
        'OD-S6-BARE-LOC-01',
        'OD-S6-DINGGUI08-01',
        'OD-S6-MULTI-SCHOOL-CONTESTED-01',
        'OD-S6-COMBO19-ANCHOR-01',
        'OD-P2-LIEM-THAM-QUAN-LOC-01',
        'OD-D4-D5-D7-PUBLIC-SURFACE-01',
    ];
    const decs = handoff.consolidatedOwnerDecisions ?? [];
    if (decs.length !== 9) throw new Error(`Expected 9 consolidatedOwnerDecisions, got ${decs.length}`);
    const deltaMd = readText('docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/OWNER_DECISION_DELTA_PHASE5C.md');
    for (const reqDeltaToken of [stagedScope.ownerInstruction.decisionId, 'FD-P57', 'FD-P58', 'FREL-01', 'W3-W1-COMBO_57', 'W3-W1-COMBO_58']) {
        if (!deltaMd.includes(reqDeltaToken)) {
            throw new Error(`OWNER_DECISION_DELTA_PHASE5C.md missing required governance/backward-compat token ${reqDeltaToken}`);
        }
    }
    for (const did of requiredDecisionIds) {
        const d = decs.find((x) => x.decisionId === did);
        if (!d) throw new Error(`Missing consolidatedOwnerDecision ${did}`);
        if (!d.recommendedOption || !Array.isArray(d.alternatives) || !d.alternatives.length || !Array.isArray(d.acceptanceCriteria) || !d.acceptanceCriteria.length || !d.proposedOwnerApprovalWording) {
            throw new Error(`Incomplete consolidatedOwnerDecision fields on ${did}`);
        }
        if (!deltaMd.includes(did)) throw new Error(`OWNER_DECISION_DELTA_PHASE5C.md missing ${did}`);
    }
    const dg08 = decs.find((x) => x.decisionId === 'OD-S6-DINGGUI08-01');
    if (!dg08.activationPredicate || !dg08.alternativeInterpretations || !dg08.informationalDisclosures || !dg08.activationPredicate.includes('offset: +1') || !dg08.activationPredicate.includes('DOES_NOT_APPLY')) {
        throw new Error('OD-S6-DINGGUI08-01 missing clear activationPredicate / alternativeInterpretations / informationalDisclosures separation');
    }
    const ms = decs.find((x) => x.decisionId === 'OD-S6-MULTI-SCHOOL-CONTESTED-01');
    for (const reqCand of ['dingfu-02', 'dinggui-25', 'combo_15', 'combo_05', 'combo_11', 'combo_38']) {
        if (!ms.affectedCandidates.includes(reqCand)) throw new Error(`OD-S6-MULTI-SCHOOL-CONTESTED-01 missing ${reqCand}`);
    }
    for (const token of ['dingfu-02', 'dinggui-25', 'combo_15', 'FD-V05A', 'FD-V11A', 'FD-V38B', 'winner: null']) {
        if (!ms.proposedOwnerApprovalWording.includes(token)) throw new Error(`OD-S6-MULTI-SCHOOL-CONTESTED-01 wording missing ${token}`);
    }
    const lt = w11.units.find((u) => u.unitId === 'P2:liem_trinh:quan_loc:1');
    if (!lt?.requiredOwnerDecision || lt.requiredOwnerDecision.decisionId !== 'OD-P2-LIEM-THAM-QUAN-LOC-01' || lt.requiredOwnerDecision.recommendedOption !== 'Option A') {
        throw new Error('P2:liem_trinh:quan_loc:1 missing OD-P2-LIEM-THAM-QUAN-LOC-01');
    }
    for (const u of w11.units) {
        if (!u.nextGate || !u.nextGate.nextGateOwner || !u.nextGate.postGateReleaseStep) {
            throw new Error(`Missing nextGate on withheld unit ${u.unitId}`);
        }
    }
    const gates = handoff.unresolvedCandidateNextGates ?? [];
    const gateIds = new Set(gates.map((g) => g.targetId));
    const gateUnits = new Set(gates.map((g) => g.unitId));
    for (const f of p5a.formations) {
        if (!gateIds.has(f.formationId)) throw new Error(`Missing nextGate for formation ${f.formationId}`);
    }
    for (const u of w11.units) {
        if (!gateUnits.has(u.unitId)) throw new Error(`Missing nextGate for withheld unit ${u.unitId}`);
    }
    for (const d of decs) {
        for (const ev of d.evidenceAndDigests ?? []) {
            if (ev.sha256 !== shaLfFile(ev.path)) throw new Error(`Decision ${d.decisionId} evidence digest mismatch for ${ev.path}`);
        }
    }

    // F04 & F05 checks on NEON-P5C-01..10
    const neonTasks = handoff.neonRequiredTasks ?? [];
    const taskIds = new Set(neonTasks.map((t) => t.id));
    if (neonTasks.length !== 10 || taskIds.size !== 10) {
        throw new Error(`Expected 10 unique neonRequiredTasks (NEON-P5C-01..10), got ${neonTasks.length}`);
    }
    for (const t of neonTasks) {
        if (!t.executionReadiness || typeof t.ownerDecisionRequired !== 'boolean') {
            throw new Error(`Neon task ${t.id} missing executionReadiness or ownerDecisionRequired`);
        }
        for (const tf of t.targetFiles ?? []) {
            if (tf.endsWith('v3Synthesis.js')) {
                throw new Error(`F05 nonexistent targetFiles reference in ${t.id}: ${tf}`);
            }
            if (!fs.existsSync(path.join(REPO_ROOT, tf))) {
                throw new Error(`Missing targetFile in ${t.id}: ${tf}`);
            }
        }
    }
    const n05 = neonTasks.find((t) => t.id === 'NEON-P5C-05');
    if (!n05 || /replace unsourced fd-p5[78]/i.test(n05.requirement)
        || !Array.isArray(n05.preservedImmutableDefinitions) || n05.preservedImmutableDefinitions.length !== 2
        || !JSON.stringify(n05.preservedImmutableDefinitions).includes('FREL-01')
        || !setsEqual(new Set(n05.proposedAdditiveDefinitionIds ?? []), new Set(['W3-W1-COMBO_57', 'W3-W1-COMBO_58']))) {
        throw new Error('F04 NEON-P5C-05 must preserve FD-P57, FD-P58, and FREL-01 while specifying additive W3-W1-COMBO_57/58');
    }
    const n08 = neonTasks.find((t) => t.id === 'NEON-P5C-08');
    if (!n08 || n08.ownerDecisionRequired !== true
        || !n08.targetFiles.includes('backend/src/interpretation/releasedSynthesisSections.js')
        || n08.formationOrUnitIds.includes('EXP-4')) {
        throw new Error('F05 NEON-P5C-08 must target real D4/D5/D7 files, remain Owner-gated, and exclude EXP-4');
    }
    const n10 = neonTasks.find((t) => t.id === 'NEON-P5C-10');
    if (!n10 || n10.ownerDecisionRequired !== false
        || n10.executionReadiness !== 'IMMEDIATELY_EXECUTABLE_UNDER_ACTIVE_SCOPE_005'
        || !n10.formationOrUnitIds.includes('EXP-4')
        || !Array.isArray(n10.proposedNewArtifacts) || n10.proposedNewArtifacts.length === 0
        || !Array.isArray(n10.preservedFrozenArtifacts) || n10.preservedFrozenArtifacts.length < 3
        || n10.preservedFrozenArtifacts.some((p) => !fs.existsSync(path.join(REPO_ROOT, p)))) {
        throw new Error('F05 NEON-P5C-10 must decouple immediately executable EXP-4 under active Scope-005 while preserving existing frozen EXP23 files');
    }
    const exp4Gate = gates.find((g) => g.targetId === 'EXP-4');
    if (!exp4Gate || (exp4Gate.blockingDecisionIds ?? []).length !== 0 || !setsEqual(new Set(exp4Gate.blockingNeonTaskIds), new Set(['NEON-P5C-10']))) {
        throw new Error('F05 unresolvedCandidateNextGates EXP-4 must route to NEON-P5C-10 with zero blockingDecisionIds');
    }

    for (const g of gates) {
        for (const tid of g.blockingNeonTaskIds ?? []) {
            if (!taskIds.has(tid)) throw new Error(`Next-gate ${g.targetId} references unknown Neon task ID ${tid}`);
        }
        if (!deltaMd.includes(g.targetId)) {
            throw new Error(`OWNER_DECISION_DELTA_PHASE5C.md missing targetId ${g.targetId}`);
        }
    }
    const w5a = handoff.wave5HistoricalShaAudit;
    if (!w5a || w5a.liveDiskSha256 !== shaLfFile(w5a.driftedAssetPath)) {
        throw new Error('wave5HistoricalShaAudit.liveDiskSha256 mismatch against disk');
    }
    const wave5PkgText = readText('docs/planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md');
    const wave5IdxText = readText('docs/planning/adoption/pending/OWNER_DECISION_MASTER_INDEX.md');
    if (!wave5PkgText.includes(w5a.historicalWave5Sha256) || !wave5IdxText.includes(w5a.historicalWave5Sha256)) {
        throw new Error('wave5HistoricalShaAudit.historicalWave5Sha256 not found in frozen Wave 5 docs');
    }

    return {
        ok: true,
        antiImpersonationGuard: 'PASS',
        remediatedCandidatesVerified: seenRemediated.size,
        remediatedWave4AdditiveVerified: wave4Additive.length,
        stagedContractsVerified: stagedScope.contracts.length,
        simulatedDecisionKeysResolved: simulatedDecisionKeys.size,
        withheldUnitsVerified: w11.units.length,
        r2EditorialDraftsVerified: r2Checked,
        lifecycleFormationsVerified: lc.entries.length,
        lifecycleWitnessesVerified: witnessesChecked,
        lifecycleFactsVerified: factsChecked,
        lifecycleEvalStatusesVerified: evalStatusesChecked,
        officialPublicationApprovalsGranted: handoff.editorialPreReview.scopeAudited.officialPublicationApprovalsGranted,
        consolidatedOwnerDecisionsVerified: decs.length,
        unresolvedNextGatesVerified: gates.length,
        neonTasksVerified: neonTasks.length,
    };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
    const res = verifyPhase5cPackage();
    console.log(JSON.stringify(res, null, 2));
}

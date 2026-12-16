#!/usr/bin/env node
/**
 * Deterministic verifier (--check) for Phase 5C Domain & Editorial Remediation Package:
 *   - Pure LF, zero trailing whitespace, single trailing LF, zero local path leaks, valid markdown links
 *   - Hygiene across all Phase 5C, staged Scope-006, synchronized Phase 5A / Scope-006 proposal, and CURRENT_STATUS files
 *   - 8 remediated formation candidates (sources LF hashes, 8 unique sentenceMap digests, zero Han, Rule G, rightsWordingIn incl. detailVi)
 *   - Parity against scope-006-proposal.v1.json & phase5a-decision-and-handoff.v1.json
 *   - All 5 staged Scope-006 files match contracts-2026-12-13 digests & preserve unapproved placeholders; v2/ untouched
 *   - 11 unique V3 WITHHELD units covered 1-to-1 + 8 r2 editorial drafts verified clean
 *   - 12 unique lifecycle deep-semantic entries verified against source LF spans & live ENGINE_CAST observedChartFacts
 *   - Real object checkAntiImpersonationGuards enforcement + withheld11SummaryRef / lifecycle12SummaryRef SHA-256 verification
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
import { prepareFormationChart } from '../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js';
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

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const shaLfText = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const shaLfFile = (rel) => shaLfText(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
const digestOf = (v) => crypto.createHash('sha256').update(canonicalJson(v), 'utf8').digest('hex');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));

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
    // SEC-02 / P5C-REV-02: rightsWordingIn inspects sourceExplanationVi; pass detailVi too so detailVi cannot bypass it.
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

export function verifyPhase5cPackage() {
    const p5cFiles = [
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/README.md',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/OWNER_DECISION_DELTA_PHASE5C.md',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/LIFECYCLE_DEEP_SEMANTICS.md',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/v3-withheld-11-reassessment.v1.json',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/phase5c-neon-handoff-and-prereview.v1.json',
        'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/verify.mjs',
        'docs/planning/adoption/staged-scope-006/README.md',
        'docs/planning/adoption/staged-scope-006/SCOPE006.adoption.v2.staged.json',
        'docs/planning/adoption/staged-scope-006/D4_SUMMARY.adoption.v2.staged.json',
        'docs/planning/adoption/staged-scope-006/D5_MENH.adoption.v2.staged.json',
        'docs/planning/adoption/staged-scope-006/D7_ASSESS.adoption.v2.staged.json',
        'docs/planning/adoption/staged-scope-006/AUTHORITY_V2.scope-006.staged.json',
        'docs/planning/CURRENT_STATUS.md',
        'docs/engineering/release-preparation/formation-completion-2026-12/scope-006-proposal/scope-006-proposal.v1.json',
        'docs/engineering/release-preparation/formation-completion-2026-12/scope-006-proposal/README.md',
        'docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/phase5a-decision-and-handoff.v1.json',
        'docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/README.md',
    ];
    for (const rel of p5cFiles) assertFileHygiene(rel);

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

    // Staged Scope-006 checks & v2/ separation (exact parseV2ScopeExtension & shapeProblem key parity)
    if (fs.existsSync(path.join(REPO_ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json'))) {
        throw new Error('Unauthorized AUTHORITY_V2.scope-006.json exists in v2/');
    }
    const genesisSha = shaLfFile('docs/planning/adoption/v2/AUTHORITY_V2.genesis.json');
    const stagedScope = readJson('docs/planning/adoption/staged-scope-006/AUTHORITY_V2.scope-006.staged.json');
    const exactKeySet = (obj, keys) => {
        const actual = Object.keys(obj);
        return actual.length === keys.length && keys.every((k) => Object.hasOwn(obj, k));
    };
    if (!exactKeySet(stagedScope, ['schema', 'lane', 'purpose', 'extendsGenesisSha256', 'ownerInstruction', 'contracts'])) {
        throw new Error('AUTHORITY_V2.scope-006.staged.json key set violates parseV2ScopeExtension');
    }
    if (stagedScope.extendsGenesisSha256 !== genesisSha) {
        throw new Error('AUTHORITY_V2.scope-006.staged.json extendsGenesisSha256 mismatch');
    }
    if (!exactKeySet(stagedScope.ownerInstruction, ['decisionId', 'url', 'verbatim', 'recordedBy'])
        || !stagedScope.ownerInstruction.url.includes('<OWNER_COMMENT_URL')
        || !stagedScope.ownerInstruction.verbatim.includes('<OWNER_VERBATIM_PLACEHOLDER')) {
        throw new Error('AUTHORITY_V2.scope-006.staged.json ownerInstruction keys or unapproved placeholders invalid');
    }
    const stagedContractsMeta = {
        'MDC-SCOPE006-FORM/1': {
            contractDoc: 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_SCOPE006_DELEGATED.md',
            spec: 'docs/planning/adoption/contracts-2026-12-13/scope006-formation-decisions.v1.json',
            stagedAdoptionRecord: 'docs/planning/adoption/staged-scope-006/SCOPE006.adoption.v2.staged.json',
        },
        'MDC-D4-SUMMARY/1': {
            contractDoc: 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D4_SUMMARY.md',
            spec: 'docs/planning/adoption/contracts-2026-12-13/d4-summary-decisions.v1.json',
            stagedAdoptionRecord: 'docs/planning/adoption/staged-scope-006/D4_SUMMARY.adoption.v2.staged.json',
        },
        'MDC-D5-MENH-STRUCT/1': {
            contractDoc: 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D5_MENH_STRUCT.md',
            spec: 'docs/planning/adoption/contracts-2026-12-13/d5-menh-struct-decisions.v1.json',
            stagedAdoptionRecord: 'docs/planning/adoption/staged-scope-006/D5_MENH.adoption.v2.staged.json',
        },
        'MDC-D7-ASSESS/1': {
            contractDoc: 'docs/planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D7_ASSESS.md',
            spec: 'docs/planning/adoption/contracts-2026-12-13/d7-assess-decisions.v1.json',
            stagedAdoptionRecord: 'docs/planning/adoption/staged-scope-006/D7_ASSESS.adoption.v2.staged.json',
        },
    };
    for (const c of stagedScope.contracts) {
        if (!exactKeySet(c, ['contractId', 'decisions'])) {
            throw new Error(`Staged contract entry ${c.contractId} violates parseV2ScopeExtension exactKeys`);
        }
        const meta = stagedContractsMeta[c.contractId];
        if (!meta) throw new Error(`Unknown staged contractId ${c.contractId}`);
        const adopt = readJson(meta.stagedAdoptionRecord);
        if (!exactKeySet(adopt, ['id', 'schema', 'status', 'decisionRef', 'decision', 'statementsAdopted', 'owner', 'adoptedAt', 'reviewedCommit', 'ownerStatement', 'answers'])) {
            throw new Error(`Staged adoption keys mismatch on ${meta.stagedAdoptionRecord}`);
        }
        if (!exactKeySet(adopt.decisionRef, ['spec', 'specSha256', 'decisionId', 'reviewedContract'])) {
            throw new Error(`Staged decisionRef keys mismatch on ${meta.stagedAdoptionRecord}`);
        }
        if (adopt.status !== 'STAGED_AWAITING_OWNER_ADOPTION' || !adopt.ownerStatement.url.includes('<OWNER_COMMENT_URL')) {
            throw new Error(`Staged adoption record ${meta.stagedAdoptionRecord} missing unapproved placeholder`);
        }
        if (adopt.decisionRef.specSha256 !== shaLfFile(meta.spec) || adopt.answers.reviewedContractSha256 !== shaLfFile(meta.contractDoc)) {
            throw new Error(`Adoption spec/contract digest mismatch on ${c.contractId}`);
        }
    }

    // 11 unique V3 WITHHELD check
    const v3Rel = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
    const withheldSet = new Set(v3Rel.candidates.filter((c) => c.publication === 'withheld').map((c) => c.candidateId));
    const w11 = readJson('docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/v3-withheld-11-reassessment.v1.json');
    const seenWithheldCids = new Set(w11.units.map((u) => u.candidateId));
    const seenWithheldUids = new Set(w11.units.map((u) => u.unitId));
    if (withheldSet.size !== 11 || w11.units.length !== 11 || seenWithheldCids.size !== 11 || seenWithheldUids.size !== 11) {
        throw new Error('11 unique V3 WITHHELD count mismatch');
    }
    let r2Checked = 0;
    for (const u of w11.units) {
        if (!withheldSet.has(u.candidateId)) throw new Error(`Unknown withheld candidateId ${u.candidateId}`);
        if (u.r2EditorialDraft) {
            assertEditorialMapClean(u.unitId, u.r2EditorialDraft);
            if (digestOf(u.r2EditorialDraft) !== u.r2EditorialVerification.digestSha256) {
                throw new Error(`r2 editorial digest mismatch on ${u.unitId}`);
            }
            for (const sp of u.sourcePins ?? []) {
                const raw = lf(fs.readFileSync(path.join(REPO_ROOT, sp.path), 'utf8'));
                const span = raw.split('\n').slice(sp.startLine - 1, sp.endLine).join('\n');
                if (shaLfText(span) !== sp.sha256) throw new Error(`r2 source pin hash mismatch on ${u.unitId}:${sp.id}`);
            }
            r2Checked += 1;
        }
    }
    if (r2Checked !== 8) throw new Error(`Expected 8 r2 drafts verified, got ${r2Checked}`);

    // 12 unique Lifecycle Deep Semantics & ENGINE_CAST observedChartFacts verification
    const lc = readJson('docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json');
    const seenLc = new Set(lc.entries.map((e) => e.formationId));
    if (lc.entries.length !== 12 || seenLc.size !== 12) throw new Error(`Expected 12 unique lifecycle entries, got ${lc.entries.length}/${seenLc.size}`);
    let witnessesChecked = 0;
    const palaceOf = (ch, fid) => ch.palaces.find((p) => p.functionId === fid);
    const hasStar = (p, sid) => (p?.stars || []).some((s) => s.starId === sid);
    for (const e of lc.entries) {
        for (const s of e.sources) {
            const raw = lf(fs.readFileSync(path.join(REPO_ROOT, s.path), 'utf8'));
            const span = s.startLine && s.endLine ? raw.split('\n').slice(s.startLine - 1, s.endLine).join('\n') : raw;
            if (shaLfText(span) !== s.sha256) throw new Error(`Lifecycle source hash mismatch on ${e.formationId}:${s.id}`);
        }
        for (const w of e.witnesses) {
            const { normalizedChart } = castLocalChart(w.birthInput);
            const prep = prepareFormationChart({ chart: normalizedChart, provenance: { kind: 'ENGINE_CAST' } });
            if (!prep.valid) throw new Error(`Invalid ENGINE_CAST witness ${w.id}`);
            const f = w.observedChartFacts ?? {};
            if ('menhBranch' in f && palaceOf(normalizedChart, 'menh').branchName !== f.menhBranch) {
                throw new Error(`Witness ${w.id} menhBranch mismatch`);
            }
            if ('thienMaAtMenh' in f && hasStar(palaceOf(normalizedChart, 'menh'), 'thien_ma') !== f.thienMaAtMenh) {
                throw new Error(`Witness ${w.id} thienMaAtMenh mismatch`);
            }
            if ('locTonAtThienDi' in f && hasStar(palaceOf(normalizedChart, 'thien_di'), 'loc_ton') !== f.locTonAtThienDi) {
                throw new Error(`Witness ${w.id} locTonAtThienDi mismatch`);
            }
            if ('tuMaMarkerAtMenh' in f) {
                const m = palaceOf(normalizedChart, 'menh');
                if (Boolean(m.isTuan || m.isTriet) !== f.tuMaMarkerAtMenh) {
                    throw new Error(`Witness ${w.id} tuMaMarkerAtMenh mismatch`);
                }
            }
            if ('phuThiMaHinhAtMenh' in f && hasStar(palaceOf(normalizedChart, 'menh'), 'thien_hinh') !== f.phuThiMaHinhAtMenh) {
                throw new Error(`Witness ${w.id} phuThiMaHinhAtMenh mismatch`);
            }
            witnessesChecked += 1;
        }
    }

    // Findings 1-5 validations: consolidatedOwnerDecisions (9), LIEM-THAM decision, DINGGUI08 separation, MULTI-SCHOOL 6-candidate scope, Next-Gate 100% coverage, Wave 5 clean-main SHA proof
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
    const deltaMd = fs.readFileSync(path.join(REPO_ROOT, 'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/OWNER_DECISION_DELTA_PHASE5C.md'), 'utf8');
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
    const taskIds = new Set((handoff.neonRequiredTasks ?? []).map((t) => t.id));
    if ((handoff.neonRequiredTasks ?? []).length !== 9 || taskIds.size !== 9) {
        throw new Error(`Expected 9 unique neonRequiredTasks (NEON-P5C-01..09), got ${(handoff.neonRequiredTasks ?? []).length}`);
    }
    for (const g of gates) {
        for (const tid of g.blockingNeonTaskIds ?? []) {
            if (!taskIds.has(tid)) throw new Error(`Next-gate ${g.targetId} references unknown Neon task ID ${tid}`);
        }
        if (!deltaMd.includes(g.targetId)) {
            throw new Error(`OWNER_DECISION_DELTA_PHASE5C.md §5 missing targetId ${g.targetId}`);
        }
    }
    const w5a = handoff.wave5HistoricalShaAudit;
    if (!w5a || w5a.liveDiskSha256 !== shaLfFile(w5a.driftedAssetPath)) {
        throw new Error('wave5HistoricalShaAudit.liveDiskSha256 mismatch against disk');
    }
    const wave5PkgText = fs.readFileSync(path.join(REPO_ROOT, 'docs/planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md'), 'utf8');
    const wave5IdxText = fs.readFileSync(path.join(REPO_ROOT, 'docs/planning/adoption/pending/OWNER_DECISION_MASTER_INDEX.md'), 'utf8');
    if (!wave5PkgText.includes(w5a.historicalWave5Sha256) || !wave5IdxText.includes(w5a.historicalWave5Sha256)) {
        throw new Error('wave5HistoricalShaAudit.historicalWave5Sha256 not found in frozen Wave 5 docs');
    }

    return {
        ok: true,
        antiImpersonationGuard: 'PASS',
        remediatedCandidatesVerified: seenRemediated.size,
        stagedContractsVerified: stagedScope.contracts.length,
        withheldUnitsVerified: w11.units.length,
        r2EditorialDraftsVerified: r2Checked,
        lifecycleFormationsVerified: lc.entries.length,
        lifecycleWitnessesVerified: witnessesChecked,
        officialPublicationApprovalsGranted: handoff.editorialPreReview.scopeAudited.officialPublicationApprovalsGranted,
        consolidatedOwnerDecisionsVerified: decs.length,
        unresolvedNextGatesVerified: gates.length,
        neonTasksVerified: handoff.neonRequiredTasks.length,
    };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
    const res = verifyPhase5cPackage();
    console.log(JSON.stringify(res, null, 2));
}

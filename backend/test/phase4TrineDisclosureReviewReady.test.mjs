// Phase 5A C3 Batch 1 PR #1074 Trine-Disclosure Remediation Verification Suite:
//   1. Verifies all 4 PR #1074 trine-disclosure records remediated via V3-QA-348..351 and
//      REVISIONS-46..47 pass trineDisclosureOf() (opposite: true, trine: true) with zero Rule G /
//      rights / Han / markup issues in canonical v3-release.v1.json (zero new offenders).
//   2. Verifies additive backend/src/interpretation/derivedMajorBasis.js classifies all 8
//      MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01 units as `derived_rule` (never `classical_rule`)
//      and enforces strict `explicit_rule > derived_rule` precedence.
//   3. Enforces Four-Layer Architecture isolation (zero backend/private/ imports in backend/src/**),
//      zero fabricated QA/editorial reviews, and LF-only / zero-local-path hygiene.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson, RELEASE_POLICY } from '../src/knowledge/stars/starContent.js';
import { readV3Inputs, V3_LIBRARY } from '../scripts/buildV3Release.mjs';
import {
    V3_RECORD_IDS,
    digestOf,
    recordOf,
    rightsWordingIn,
    tokenOf,
    validPublicContent,
    validPublicEditorial,
    MAJOR_CT13_EXPLICIT_UNIT_IDS,
    MAJOR_LEVELC_DERIVED_UNIT_IDS,
} from '../src/knowledge/v3Release/v3Content.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import {
    DERIVED_MAJOR_BASIS_SCHEMA,
    DERIVED_MAJOR_CELL_KEYS,
    DERIVED_MAJOR_DECISION_KEY,
    DERIVED_MAJOR_UNIT_IDS,
    classifyMajorContextualRuleBasis,
    getDerivedMajorCellDescriptor,
    isDerivedMajorCell,
    isDerivedMajorRecord,
    isDerivedMajorUnitId,
    resolveMajorCellEffectiveBasis,
} from '../src/interpretation/derivedMajorBasis.js';
import {
    V3_COMMITTED_RUNTIME_RELEASED_COUNT,
} from './fixtures/v3CommittedRelease.mjs';

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), '../..');
const REMEDIATION_DIR = path.join(REPO_ROOT, 'docs/engineering/release-preparation/trine-disclosure-pr1074-remediation');
const REMEDIATION_JSON_PATH = path.join(REMEDIATION_DIR, 'trine-disclosure-pr1074-remediation.v1.json');
const V3_ARTIFACT_PATH = path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
const BASELINE_PATH = path.join(REPO_ROOT, 'backend/test/fixtures/v3TrineDisclosureBaseline.json');
const DERIVED_HELPER_PATH = path.join(REPO_ROOT, 'backend/src/interpretation/derivedMajorBasis.js');

const ADVERSE = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const HARD_DECISION = /^MDC-P2SETS\/1#P2-(KIAN|SISHA|SHA)$/;
const OPPOSITE = /đối cung|xung chiếu|cung đối diện/iu;
const TRINE = /tam hợp|tam phương/iu;
const NOT_EVALUATED = /không (?:được )?(?:tự động )?(?:xét|đánh giá|tính)|chưa (?:được )?(?:tự động )?(?:xét|đánh giá|tính)|không loại trừ|không thuộc điều kiện|nằm ngoài phạm vi/iu;
const HAN_RE = /\p{Script=Han}/u;

const nodes = (n) => (
    !n || typeof n !== 'object'
        ? []
        : Array.isArray(n)
            ? n.flatMap(nodes)
            : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)]
);
const sentences = (s) => (typeof s === 'string' ? s.split(/(?<=[.;:!?])\s+/u) : []);

function trineDisclosureOf(record) {
    const d = record.definition;
    if (!/^P2:/.test(d?.unitId ?? '')) return null;
    const palace = d.anchors?.functionPalaceId;
    const all = nodes([d.condition, d.exclusion]);
    if (!all.some((n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId))) return null;
    const subjectStar = d.unitId.split(':')[1] ?? '';
    const exclAdverse = nodes([d.exclusion]).some(
        (n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId),
    );
    const condOtherAdverse = nodes([d.condition]).some(
        (n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId) && n.starId !== subjectStar,
    );
    if (ADVERSE.has(subjectStar) && !exclAdverse && !condOtherAdverse) return null;
    if (all.some((n) => n.op === 'tam_phuong_tu_chinh' && (n.starIds ?? []).some((s) => ADVERSE.has(s)))) return null;
    const text = [record.publicContent?.exclusionVi, record.publicContent?.conditionVi].flatMap(sentences);
    return {
        unitId: d.unitId,
        hard: (record.editorialDefinition?.servedUnder?.decisions ?? []).some((k) => HARD_DECISION.test(k)),
        opposite: text.some((s) => OPPOSITE.test(s)),
        trine: text.some((s) => TRINE.test(s) && NOT_EVALUATED.test(s)),
    };
}

function trineDisclosureFindings(records, baselineIds) {
    const base = new Set(baselineIds);
    const hard = [];
    const offenders = [];
    for (const r of records) {
        const v = trineDisclosureOf(r);
        if (!v || (v.opposite && v.trine)) continue;
        (v.hard ? hard : offenders).push(v.unitId);
    }
    return {
        hard: hard.sort(),
        offenders: offenders.sort(),
        newOffenders: offenders.filter((u) => !base.has(u)).sort(),
    };
}

function walkJsFiles(absDir) {
    const out = [];
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
        if (entry.name === 'node_modules') continue;
        const abs = path.join(absDir, entry.name);
        if (entry.isDirectory()) out.push(...walkJsFiles(abs));
        else if (/\.(?:js|mjs|cjs)$/.test(entry.name)) out.push(abs);
    }
    return out.sort();
}

test('1: all 4 PR #1074 trine-disclosure records are remediated via V3-QA-348..351 and REVISIONS-46..47 and pass trineDisclosureOf() and editorial/policy gates cleanly', () => {
    const pkg = JSON.parse(fs.readFileSync(REMEDIATION_JSON_PATH, 'utf8'));
    const { packageSha256, ...body } = pkg;
    assert.equal(
        crypto.createHash('sha256').update(canonicalJson(body), 'utf8').digest('hex'),
        packageSha256,
        'Remediation manifest packageSha256 must verify deterministically',
    );
    assert.equal(pkg.status, 'REMEDIATED_VIA_REVISIONS_46_47');
    assert.equal(pkg.publication, 'AUDIT_EVIDENCE_ONLY');
    assert.equal(pkg.editorialRelease, 'VERIFIED_IN_CANONICAL_V3_ARTIFACT');
    assert.equal(pkg.ownerAuthorized, false);
    assert.equal(pkg.releaseAuthorized, false);
    assert.equal(pkg.isPermissionToPublish, false);
    assert.equal(pkg.interpretationAllowed, false);
    assert.equal(pkg.publicExposure, false);
    assert.equal(pkg.runtimeActivated, false);
    assert.equal(pkg.editorialReviewStatus, 'APPROVED_BY_CARBON_HIGH_EDITORIAL');
    assert.equal(pkg.governance.policyId, RELEASE_POLICY);
    assert.equal(pkg.units.length, 4);

    const inputs = readV3Inputs(V3_LIBRARY, `${REPO_ROOT}/`);
    assert.equal(inputs.revisionProblem, null);
    const packet = JSON.parse(inputs.packet);
    const byStarId = new Map(packet.records.map((r) => [r.starId, r]));
    const artifact = JSON.parse(fs.readFileSync(V3_ARTIFACT_PATH, 'utf8'));
    const artifactById = new Map(artifact.candidates.map((c) => [c.candidateId, c]));
    const ledger = JSON.parse(
        fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'), 'utf8'),
    );
    const ledgerByStar = new Map(ledger.entries.map((e) => [e.starId, e]));
    const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));

    const expectedIds = [
        'P2:thai_duong:huynh_de:1',
        'P2:thai_duong:tu_tuc:1',
        'P2:thai_duong:tat_ach:2',
        'P2:thai_am:phu_the:1',
    ];
    assert.deepEqual(pkg.units.map((u) => u.unitId), expectedIds);

    for (const u of pkg.units) {
        const liveRec = byStarId.get(u.starId);
        assert.ok(liveRec, `Missing live record for ${u.unitId}`);
        assert.equal(liveRec.contentDigest, u.releasedContentDigest);
        assert.equal(liveRec.sourceRevision, u.sourceRevision);

        const artCand = artifactById.get(u.starId);
        assert.equal(artCand?.publication, 'released', `${u.unitId} must be released in v3-release.v1.json`);
        assert.equal(artCand?.contentDigest, liveRec.contentDigest);

        const latestDecision = ledgerByStar.get(u.starId)?.aiVerification?.at(-1);
        assert.equal(latestDecision?.decision, 'approved');
        assert.equal(latestDecision?.profileId, 'carbon-high-editorial');
        assert.equal(latestDecision?.model, 'gemini-4-carbon-high');
        assert.equal(latestDecision?.reviewedDigest, liveRec.contentDigest);
        assert.equal(fs.existsSync(path.join(REPO_ROOT, u.qaReportPath)), true);
        assert.equal(fs.existsSync(path.join(REPO_ROOT, u.latestApproval.reportPath)), true);
        if (u.r1RejectionReportPath) {
            assert.equal(fs.existsSync(path.join(REPO_ROOT, u.r1RejectionReportPath)), true);
        }

        const ed = liveRec.editorialDefinition.editorial;
        assert.equal(validPublicEditorial(ed), true, `validPublicEditorial failed for ${u.unitId}`);
        for (const txt of [
            ...(ed.paragraphs ?? []),
            ed.conditionVi,
            ed.exclusionVi,
            ed.cautionVi,
            ed.detailVi,
            ed.relationNoticeVi,
            ed.attributionVi,
            ed.sourceDisclosureVi,
        ]) {
            assert.deepEqual(personalPredictionHits(txt), [], `Rule G hit in ${u.unitId}`);
        }
        assert.equal(HAN_RE.test(ed.exclusionVi), false, `Han character in exclusionVi for ${u.unitId}`);
        assert.equal(HAN_RE.test(ed.sourceDisclosureVi), false, `Han character in sourceDisclosureVi for ${u.unitId}`);
        assert.equal(validPublicContent(liveRec.publicContent, u.unitId), true);
        assert.equal(rightsWordingIn(liveRec.publicContent), false);

        const verdict = trineDisclosureOf(liveRec);
        assert.ok(verdict, `${u.unitId} must remain in trineDisclosureOf scope`);
        assert.equal(verdict.opposite, true, `${u.unitId} opposite disclosure must pass`);
        assert.equal(verdict.trine, true, `${u.unitId} trine non-evaluation disclosure must pass`);
    }

    const liveCandidates = artifact.candidates.map((c) => byStarId.get(c.candidateId));
    assert.deepEqual(trineDisclosureFindings(liveCandidates, baseline.unitIds), {
        hard: [],
        offenders: ['P2:cu_mon:tu_tuc:1'],
        newOffenders: [],
    });
});

test('2: derivedMajorBasis.js classifies all 8 MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01 units as derived_rule and enforces explicit precedence', () => {
    assert.equal(DERIVED_MAJOR_BASIS_SCHEMA, 'b3.interpretation.derived-major-basis/1');
    assert.equal(DERIVED_MAJOR_UNIT_IDS.length, 8);
    assert.deepEqual(DERIVED_MAJOR_UNIT_IDS, [...MAJOR_LEVELC_DERIVED_UNIT_IDS]);
    assert.equal(DERIVED_MAJOR_CELL_KEYS.length, 8);

    for (const unitId of DERIVED_MAJOR_UNIT_IDS) {
        const [, starId, palaceId] = unitId.split(':');
        const candidateId = tokenOf(unitId);

        assert.equal(isDerivedMajorUnitId(unitId), true);
        assert.equal(isDerivedMajorCell(starId, palaceId), true);
        assert.equal(isDerivedMajorRecord({ unitId }), true);
        assert.equal(isDerivedMajorRecord({ candidateId }), true);
        assert.equal(isDerivedMajorRecord({ servedUnder: [DERIVED_MAJOR_DECISION_KEY] }), true);

        const desc = getDerivedMajorCellDescriptor(starId, palaceId);
        assert.equal(desc?.unitId, unitId);
        assert.equal(desc?.candidateId, candidateId);
        assert.equal(desc?.ruleBasis, 'derived_rule');

        assert.equal(
            classifyMajorContextualRuleBasis({ unitId }),
            'derived_rule',
            `${unitId} must never classify as classical_rule`,
        );
        assert.equal(
            classifyMajorContextualRuleBasis({ unitId, hasExplicitAuthorized: true }),
            'derived_rule',
            `${unitId} must remain derived_rule even when hasExplicitAuthorized is true`,
        );
        assert.equal(
            classifyMajorContextualRuleBasis({ candidateId }),
            'derived_rule',
            `${candidateId} must resolve to derived_rule`,
        );
        assert.equal(
            classifyMajorContextualRuleBasis({ starId, palaceId, hasExplicitAuthorized: false }),
            'derived_rule',
            `pre-eval ${starId}|${palaceId} must classify as derived_rule`,
        );
        assert.equal(
            classifyMajorContextualRuleBasis({ starId, palaceId, hasExplicitAuthorized: true }),
            'classical_rule',
            `pre-eval ${starId}|${palaceId} cell fallback yields explicit label when hasExplicitAuthorized is true`,
        );

        // Explicit precedence suppresses derived fallback on the same cell
        const mixedBasis = resolveMajorCellEffectiveBasis([
            { unitId, starId, palaceId },
            { unitId: `P2:${starId}:${palaceId}:2`, starId, palaceId },
        ]);
        assert.equal(mixedBasis.ruleBasis, 'explicit_rule');
        assert.equal(mixedBasis.explicitRulePresent, true);
        assert.equal(mixedBasis.suppressedDerivedCount, 1);
        assert.equal(mixedBasis.activeRecords.length, 1);

        const derivedOnlyBasis = resolveMajorCellEffectiveBasis([{ unitId, starId, palaceId }]);
        assert.equal(derivedOnlyBasis.ruleBasis, 'derived_rule');
        assert.equal(derivedOnlyBasis.explicitRulePresent, false);
        assert.equal(derivedOnlyBasis.suppressedDerivedCount, 0);
    }

    assert.equal(
        classifyMajorContextualRuleBasis({ unitId: 'P2:that_sat:tai_bach:1', hasExplicitAuthorized: true }),
        'derived_rule',
        'Blocking #2 regression: OD-MAJ-DERIVED-01 unit must never relabel as classical_rule when hasExplicitAuthorized is true',
    );

    for (const explicitUnitId of MAJOR_CT13_EXPLICIT_UNIT_IDS) {
        assert.equal(isDerivedMajorUnitId(explicitUnitId), false);
        assert.equal(classifyMajorContextualRuleBasis({ unitId: explicitUnitId }), 'classical_rule');
    }
});

test('3: enforces Four-Layer isolation (zero backend/private imports in backend/src/**), zero fabricated approvals, and LF hygiene', () => {
    for (const filePath of [DERIVED_HELPER_PATH, __filename]) {
        const raw = fs.readFileSync(filePath);
        assert.equal(raw.includes(0x0d), false, `CR byte found in ${path.basename(filePath)}`);
        assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${path.basename(filePath)}`);
        assert.notEqual(raw.at(-2), 0x0a, `Double trailing LF in ${path.basename(filePath)}`);
        const text = raw.toString('utf8');
        assert.equal(
            /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\//.test(text),
            false,
            `Local path leak in ${path.basename(filePath)}`,
        );
    }

    const helperSrc = fs.readFileSync(DERIVED_HELPER_PATH, 'utf8');
    assert.equal(
        /^\s*(?:import|export)\b[^'"\n]*['"][^'"\n]*(?:backend\/private|domainContracts|semantics\/|node:fs)/m.test(helperSrc),
        false,
    );
    assert.equal(/process\.env/.test(helperSrc), false);

    const srcFiles = walkJsFiles(path.join(REPO_ROOT, 'backend/src'));
    for (const f of srcFiles) {
        const src = fs.readFileSync(f, 'utf8');
        assert.equal(
            /^\s*(?:import|export)\b[^'"\n]*['"][^'"\n]*backend\/private\b/m.test(src),
            false,
            `Forbidden backend/private import in ${path.relative(REPO_ROOT, f)}`,
        );
    }

    const artifact = JSON.parse(fs.readFileSync(V3_ARTIFACT_PATH, 'utf8'));
    assert.equal(artifact.candidates.length, V3_RECORD_IDS.length);
    assert.equal(artifact.candidates.filter((c) => c.publication === 'released').length, V3_COMMITTED_RUNTIME_RELEASED_COUNT);
    assert.equal(
        fs.existsSync(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-46.json')),
        true,
        'REVISIONS-46.json must be committed alongside V3-QA-348..351',
    );
    assert.equal(
        fs.existsSync(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-47.json')),
        true,
        'REVISIONS-47.json must be committed for P2:thai_am:phu_the:1 Round-2 remediation',
    );
    assert.equal(
        fs.existsSync(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-48.json')),
        true,
        'REVISIONS-48.json must be committed for Gate 1 Stage 1A (P2M3:pha_quan:menh:28 +r1 and P2:huu_bat:menh:3 +r1)',
    );
});

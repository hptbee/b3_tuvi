import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { REPO_ROOT, verifyPhase5cPackage } from './verify.mjs';

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const readJson = (rel) => JSON.parse(lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8')));
const shaJson = (obj) => crypto.createHash('sha256').update(`${JSON.stringify(obj, null, 2)}\n`, 'utf8').digest('hex');

const HANDOFF_REL = 'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/phase5c-neon-handoff-and-prereview.v1.json';
const LC_REL = 'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json';
const SPEC_V2_REL = 'docs/planning/adoption/contracts-2026-12-16/scope006-formation-decisions.v2.json';
const STAGED_S6_REL = 'docs/planning/adoption/staged-scope-006/SCOPE006-FORM.adoption.v2.staged.json';
const STAGED_AUTH_REL = 'docs/planning/adoption/staged-scope-006/AUTHORITY_V2.scope-006.staged.json';
const P5A_REL = 'docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/phase5a-decision-and-handoff.v1.json';

function syncSpecV2Override(mutator) {
    const spec = readJson(SPEC_V2_REL);
    mutator(spec);
    const specSha = shaJson(spec);

    const staged = readJson(STAGED_S6_REL);
    staged.decisionRef.specSha256 = specSha;

    const p5a = readJson(P5A_REL);
    const pin = p5a.pinnedDocuments.find((d) => d.path === SPEC_V2_REL);
    pin.sha256 = specSha;

    const handoff = readJson(HANDOFF_REL);
    const del = handoff.consolidatedOwnerDecisions.find((d) => d.decisionId === 'OD-DEL-CARBON-PHASE5A-01');
    const ev = del.evidenceAndDigests.find((e) => e.path === SPEC_V2_REL);
    ev.sha256 = specSha;

    return {
        [SPEC_V2_REL]: spec,
        [STAGED_S6_REL]: staged,
        [P5A_REL]: p5a,
        [HANDOFF_REL]: handoff,
    };
}

function syncLifecycleOverride(mutator) {
    const lc = readJson(LC_REL);
    mutator(lc);
    const lcSha = shaJson(lc);

    const handoff = readJson(HANDOFF_REL);
    handoff.lifecycle12SummaryRef.sha256 = lcSha;

    return {
        [LC_REL]: lc,
        [HANDOFF_REL]: handoff,
    };
}

test('verifyPhase5cPackage passes cleanly with 76/76 facts, 33/33 eval statuses, 11 simulated keys, and 10 NEON tasks', () => {
    const res = verifyPhase5cPackage();
    assert.equal(res.ok, true);
    assert.equal(res.antiImpersonationGuard, 'PASS');
    assert.equal(res.remediatedCandidatesVerified, 11);
    assert.equal(res.remediatedWave4AdditiveVerified, 2);
    assert.equal(res.stagedContractsVerified, 4);
    assert.equal(res.simulatedDecisionKeysResolved, 11);
    assert.equal(res.withheldUnitsVerified, 11);
    assert.equal(res.r2EditorialDraftsVerified, 8);
    assert.equal(res.lifecycleFormationsVerified, 12);
    assert.equal(res.lifecycleWitnessesVerified, 33);
    assert.equal(res.lifecycleFactsVerified, 76);
    assert.equal(res.lifecycleEvalStatusesVerified, 33);
    assert.equal(res.officialPublicationApprovalsGranted, 0);
    assert.equal(res.neonTasksVerified, 10);
});

test('F01 mutations fail closed on wrong adoption id, decision keys in statementsAdopted, tampered specSha256, or missing placeholder', () => {
    assert.throws(() => {
        const s = readJson(STAGED_S6_REL);
        s.id = 'SCOPE006.adoption';
        verifyPhase5cPackage({ overrides: { [STAGED_S6_REL]: s } });
    }, /Staged adoption id mismatch/);

    assert.throws(() => {
        const s = readJson(STAGED_S6_REL);
        s.statementsAdopted = [
            'S6-D2P3-EXT', 'S6-D2P5-HOIHOP', 'S6-D2P7-PREFACE', 'S6-D2P8-OPS',
            'S6-D1-MENH', 'S6-D3-NATAL', 'S6-SP01-KONG', 'S6-EXT07-OFFSET',
        ];
        verifyPhase5cPackage({ overrides: { [STAGED_S6_REL]: s } });
    }, /Invalid normative statementsAdopted/);

    assert.throws(() => {
        const s = readJson(STAGED_S6_REL);
        s.decisionRef.specSha256 = '0'.repeat(64);
        verifyPhase5cPackage({ overrides: { [STAGED_S6_REL]: s } });
    }, /Adoption spec\/contract digest mismatch/);

    assert.throws(() => {
        const auth = readJson(STAGED_AUTH_REL);
        auth.ownerInstruction.url = 'https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-1';
        verifyPhase5cPackage({ overrides: { [STAGED_AUTH_REL]: auth } });
    }, /unapproved placeholders invalid/);
});

test('F02 mutations fail closed on cross-artifact parity drift or Category-C leak into delegatedAllowlist', () => {
    assert.throws(() => {
        const overrides = syncSpecV2Override((spec) => {
            const s1 = spec.decisions.find((d) => d.id === 'S6-D2P3-EXT');
            s1.affectedFormationsAndDefinitions = s1.affectedFormationsAndDefinitions.filter((x) => !x.startsWith('combo_05'));
        });
        verifyPhase5cPackage({ overrides });
    }, /F02 cross-artifact parity mismatch/);

    assert.throws(() => {
        const overrides = syncSpecV2Override((spec) => {
            const s1 = spec.decisions.find((d) => d.id === 'S6-D2P3-EXT');
            const idx = s1.substantiveOwnerGated.findIndex((x) => x.formationId === 'combo_15');
            const [moved] = s1.substantiveOwnerGated.splice(idx, 1);
            s1.delegatedAllowlist.push(moved);
        });
        verifyPhase5cPackage({ overrides });
    }, /F02 non-Category-B formation combo_15 inside delegatedAllowlist/);

    assert.throws(() => {
        const overrides = syncSpecV2Override((spec) => {
            const s1 = spec.decisions.find((d) => d.id === 'S6-D2P3-EXT');
            const item = s1.substantiveOwnerGated.find((x) => x.formationId === 'combo_15');
            item.requiredOwnerDecisions = [];
        });
        verifyPhase5cPackage({ overrides });
    }, /missing requiredOwnerDecisions/);
});

test('F03 mutations fail closed on incorrect facts (menhBranch, trietAtMenh, unknown keys) and flipped baseEvalStatusUnderClosedScope005', () => {
    assert.throws(() => {
        const overrides = syncLifecycleOverride((lc) => {
            const c19 = lc.entries.find((e) => e.formationId === 'combo_19');
            c19.witnesses[0].observedChartFacts.menhBranch = 'Dậu';
        });
        verifyPhase5cPackage({ overrides });
    }, /fact mismatch on menhBranch/);

    assert.throws(() => {
        const overrides = syncLifecycleOverride((lc) => {
            const c26 = lc.entries.find((e) => e.formationId === 'combo_26');
            c26.witnesses[0].observedChartFacts.trietAtMenh = false;
        });
        verifyPhase5cPackage({ overrides });
    }, /fact mismatch on trietAtMenh/);

    assert.throws(() => {
        const overrides = syncLifecycleOverride((lc) => {
            const p27 = lc.entries.find((e) => e.formationId === 'patterns-27');
            p27.witnesses[0].observedChartFacts.unknownFactKey = true;
        });
        verifyPhase5cPackage({ overrides });
    }, /Unknown observedChartFacts key unknownFactKey/);

    assert.throws(() => {
        const overrides = syncLifecycleOverride((lc) => {
            const c19 = lc.entries.find((e) => e.formationId === 'combo_19');
            c19.witnesses[0].baseEvalStatusUnderClosedScope005 = 'NO_MATCH';
        });
        verifyPhase5cPackage({ overrides });
    }, /status mismatch: expected NO_MATCH, got MATCH/);

    assert.throws(() => {
        const overrides = syncLifecycleOverride((lc) => {
            const c44 = lc.entries.find((e) => e.formationId === 'combo_44');
            c44.witnesses[0].baseEvalStatusUnderClosedScope005 = 'MATCH';
        });
        verifyPhase5cPackage({ overrides });
    }, /status mismatch: expected MATCH, got UNRESOLVED/);
});

test('F04 & F05 mutations fail closed on FD-P57/FD-P58/FREL-01 replacement wording, nonexistent v3Synthesis.js, and EXP-4 coupling', () => {
    assert.throws(() => {
        const handoff = readJson(HANDOFF_REL);
        const n05 = handoff.neonRequiredTasks.find((t) => t.id === 'NEON-P5C-05');
        n05.requirement = 'Replace unsourced FD-P57/FD-P58 definitions in catalog.';
        verifyPhase5cPackage({ overrides: { [HANDOFF_REL]: handoff } });
    }, /F04 NEON-P5C-05 must preserve FD-P57, FD-P58, and FREL-01/);

    assert.throws(() => {
        const handoff = readJson(HANDOFF_REL);
        const n08 = handoff.neonRequiredTasks.find((t) => t.id === 'NEON-P5C-08');
        n08.targetFiles.push('backend/src/knowledge/v3Release/v3Synthesis.js');
        verifyPhase5cPackage({ overrides: { [HANDOFF_REL]: handoff } });
    }, /F05 nonexistent targetFiles reference/);

    assert.throws(() => {
        const handoff = readJson(HANDOFF_REL);
        const n10 = handoff.neonRequiredTasks.find((t) => t.id === 'NEON-P5C-10');
        n10.ownerDecisionRequired = true;
        verifyPhase5cPackage({ overrides: { [HANDOFF_REL]: handoff } });
    }, /F05 NEON-P5C-10 must decouple immediately executable EXP-4/);

    assert.throws(() => {
        const handoff = readJson(HANDOFF_REL);
        const n08 = handoff.neonRequiredTasks.find((t) => t.id === 'NEON-P5C-08');
        n08.formationOrUnitIds.push('EXP-4');
        verifyPhase5cPackage({ overrides: { [HANDOFF_REL]: handoff } });
    }, /F05 NEON-P5C-08 must target real D4\/D5\/D7 files.*exclude EXP-4/);
});

import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { countFrontendTests, verifyEditorialBundles, verifyReconciliation } from '../../docs/engineering/release-preparation/phase5d-autonomous-completion/verify.mjs';
import { validateRegistry } from '../scripts/runTests.mjs';
import { canonicalJson, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { isLegitimatelyPromotedLedgerEntry, isLegitimatelyRevisedFromHistoricalDigest, verifyHistoricalJsonDigest } from '../../scripts/qa/liveReleaseInvariants.mjs';
import { readV3Inputs, deriveV3Release } from '../scripts/buildV3Release.mjs';
import { derivePhaQuanMenhR2Records } from '../src/knowledge/v3Release/v3Inputs.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { PHA_QUAN_MENH_R2_UNIT_IDS, PUBLIC_MARKUP_CONTROL, PRIVATE_PUBLIC_TEXT, tokenOf, validPublicContent, rightsWordingIn } from '../src/knowledge/v3Release/v3Content.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const artifact = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const ledger = JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
const reconciliation = JSON.parse(read('docs/engineering/release-preparation/phase5d-autonomous-completion/phase5d-reconciliation.v1.json'));

test('Phase 5D reconciliation accepts the exact historical inventory with verified Stage-1A promotions/revisions regardless of row order', () => {
    const promotedEntry = ledger.entries.find((e) => e.starId === tokenOf('P2M3:pha_quan:menh:28'));
    assert.equal(promotedEntry?.aiVerification?.some((d) => d.decision === 'approved'), true);
    assert.doesNotThrow(() => verifyEditorialBundles(
        reconciliation.actionableEditorialBundles.toReversed(),
        artifact.candidates,
        ledger.entries,
    ));
});

test('Phase 5D reconciliation CLI does not silently skip a symlinked invocation', (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase5d-verify-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const link = path.join(tmp, 'verify-link.mjs');
    const script = path.join(ROOT, 'docs/engineering/release-preparation/phase5d-autonomous-completion/verify.mjs');
    try {
        fs.symlinkSync(script, link, 'file');
    } catch (error) {
        if (process.platform === 'win32' && error?.code === 'EPERM') {
            t.skip('Windows environment does not permit file symlinks');
            return;
        }
        throw error;
    }
    const result = spawnSync(process.execPath, [link, '--check'], { cwd: ROOT, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.ok, true);
    assert.equal(report.preReviewedWithheldBundles, 10);
});

const reconciliationMutations = [
    ['missing bundle', /PHASE5D_BUNDLE_COUNT/, (bundles) => bundles.pop()],
    ['duplicate bundle replacing a required bundle', /PHASE5D_DUPLICATE_UNIT_ID/, (bundles) => { bundles[1] = bundles[0]; }],
    ['noncanonical unit ID with unchanged token and evidence', /PHASE5D_UNEXPECTED_UNIT_ID/, (bundles) => {
        bundles[0].unitId = 'P2M3:pha_quan:menh:04a';
    }],
    ['token for a different canonical unit', /PHASE5D_TOKEN_MISMATCH/, (bundles) => { bundles[0].token = bundles[1].token; }],
    ['missing cohort', /PHASE5D_COHORT_MISMATCH/, (bundles) => { delete bundles[0].cohort; }],
    ['unknown cohort', /PHASE5D_COHORT_MISMATCH/, (bundles) => { bundles[0].cohort = 'not-phase5d'; }],
    ['swapped valid cohorts', /PHASE5D_COHORT_MISMATCH/, (bundles) => {
        const thatSat = bundles.find((row) => row.unitId === 'P2:that_sat:quan_loc:1');
        const thaiAm = bundles.find((row) => row.unitId === 'P2:thai_am:quan_loc:1');
        [thatSat.cohort, thaiAm.cohort] = [thaiAm.cohort, thatSat.cohort];
    }],
    ['missing clean-slate predecessor', /PHASE5D_SUPERSESSION_MISMATCH/, (bundles) => {
        delete bundles.find((row) => row.unitId === 'P2M3:pha_quan:menh:25').supersedesHistoricalRejectedUnitId;
    }],
    ['wrong clean-slate predecessor', /PHASE5D_SUPERSESSION_MISMATCH/, (bundles) => {
        bundles.find((row) => row.unitId === 'P2M3:pha_quan:menh:25').supersedesHistoricalRejectedUnitId = 'P2M3:pha_quan:menh:10a';
    }],
    ['swapped valid clean-slate predecessors', /PHASE5D_SUPERSESSION_MISMATCH/, (bundles) => {
        const twentyFive = bundles.find((row) => row.unitId === 'P2M3:pha_quan:menh:25');
        const twentySix = bundles.find((row) => row.unitId === 'P2M3:pha_quan:menh:26');
        const key = 'supersedesHistoricalRejectedUnitId';
        [twentyFive[key], twentySix[key]] = [twentySix[key], twentyFive[key]];
    }],
    ['unexpected predecessor on same-ID successor', /PHASE5D_SUPERSESSION_MISMATCH/, (bundles) => {
        bundles.find((row) => row.unitId === 'P2:thai_am:quan_loc:1').supersedesHistoricalRejectedUnitId = null;
    }],
    ['canonical predecessor no longer withheld', /PHASE5D_PREDECESSOR_EVIDENCE/, (_bundles, candidates) => {
        candidates.find((row) => row.candidateId === tokenOf('P2M3:pha_quan:menh:04a')).publication = 'released';
    }],
    ['canonical predecessor without recorded rejection', /PHASE5D_PREDECESSOR_EVIDENCE/, (_bundles, _candidates, entries) => {
        entries.find((row) => row.starId === tokenOf('P2M3:pha_quan:menh:04a')).aiVerification = [];
    }],
    ['unexpected release authority claim on a withheld bundle', /PHASE5D_BUNDLE_FIELDS/, (bundles) => {
        bundles[0].releaseAuthorized = true;
    }],
    ['unexpected extra field on a valid successor bundle', /PHASE5D_BUNDLE_FIELDS/, (bundles) => {
        bundles.find((row) => row.unitId === 'P2M3:pha_quan:menh:25').extra = null;
    }],
    ['missing candidate with unchanged artifact counts', /PHASE5D_MISSING_CANDIDATE/, (bundles, candidates) => {
        const row = candidates.find((candidate) => candidate.candidateId === bundles[0].token);
        row.candidateId = tokenOf('P2:huu_bat:menh:99');
    }],
    ['duplicate release candidate', /PHASE5D_DUPLICATE_CANDIDATE/, (bundles, candidates) => {
        const row = candidates.find((candidate) => candidate.candidateId === bundles[0].token);
        candidates.push({ ...row });
    }],
    ['duplicate ledger entry', /PHASE5D_LEDGER_CARDINALITY/, (bundles, _candidates, entries) => {
        const row = entries.find((entry) => entry.starId === bundles[0].token);
        entries.push({ ...row });
    }],
    ['missing ledger entry', /PHASE5D_LEDGER_CARDINALITY/, (bundles, _candidates, entries) => {
        entries.splice(entries.findIndex((entry) => entry.starId === bundles[0].token), 1);
    }],
    ['ledger record ID belongs to another bundle', /PHASE5D_LEDGER_RECORD_ID/, (bundles, _candidates, entries) => {
        entries.find((entry) => entry.starId === bundles[0].token).recordId = `v3-interpretation-units.${bundles[1].token}`;
    }],
    ['matching but absent digest fields', /PHASE5D_DIGEST_MISMATCH/, (bundles, _candidates, entries) => {
        delete bundles[0].contentDigest;
        delete entries.find((entry) => entry.starId === bundles[0].token).contentDigest;
    }],
    ['released claim on reconciliation bundle', /PHASE5D_NOT_WITHHELD/, (bundles) => {
        bundles[0].publication = 'released';
    }],
    ['released candidate', /PHASE5D_NOT_WITHHELD/, (bundles, candidates) => {
        candidates.find((candidate) => candidate.candidateId === bundles[0].token).publication = 'released';
    }],
    ['missing AI verification array', /PHASE5D_UNEXPECTED_AI_VERIFICATION/, (bundles, _candidates, entries) => {
        delete entries.find((entry) => entry.starId === bundles[0].token).aiVerification;
    }],
    ['unexpected ledger AI decision', /PHASE5D_UNEXPECTED_AI_VERIFICATION/, (bundles, _candidates, entries) => {
        entries.find((entry) => entry.starId === bundles[0].token).aiVerification = [{}];
    }],
    ['source authentication status drift', /PHASE5D_SOURCE_RIGHTS_GATE/, (bundles, _candidates, entries) => {
        entries.find((entry) => entry.starId === bundles[0].token).sourceAuthentication = { status: 'AUTHENTICATED' };
    }],
    ['rights status drift', /PHASE5D_SOURCE_RIGHTS_GATE/, (bundles, _candidates, entries) => {
        entries.find((entry) => entry.starId === bundles[0].token).rights = { status: 'CLEARED' };
    }],
    ['pre-review status drift', /PHASE5D_PREREVIEW_STATE/, (bundles) => { bundles[0].preReview = 'PENDING'; }],
    ['release gate no longer blocked', /PHASE5D_RELEASE_GATE/, (bundles) => { bundles[0].releaseGate = 'REVIEW_PASSED'; }],
];
for (const [label, expectedError, mutate] of reconciliationMutations) {
    test(`Phase 5D reconciliation rejects ${label}`, () => {
        const bundles = structuredClone(reconciliation.actionableEditorialBundles);
        const byToken = new Map(bundles.map((b) => [b.token, b]));
        // Pre-promotion historical baseline so mutation tests isolate the exact invariant on bundles[0].
        const candidates = artifact.candidates.map((candidate) => (
            byToken.has(candidate.candidateId)
                ? { candidateId: candidate.candidateId, publication: 'withheld' }
                : { ...candidate }
        ));
        const entries = ledger.entries.map((entry) => {
            const b = byToken.get(entry.starId);
            if (!b) return { ...entry };
            return {
                ...entry,
                contentDigest: b.contentDigest,
                sourceRevision: b.sourceRevision,
                editorialVersion: b.editorialVersion,
                aiVerification: [],
                sourceAuthentication: { status: 'UNRESOLVED' },
                rights: { status: 'UNRESOLVED' },
            };
        });
        mutate(bundles, candidates, entries);
        assert.throws(() => verifyEditorialBundles(bundles, candidates, entries), expectedError);
    });
}

const reconciliationFiles = new Map();
function fixtureRead(rel) {
    if (!reconciliationFiles.has(rel)) reconciliationFiles.set(rel, read(rel));
    return reconciliationFiles.get(rel);
}

test('Phase 5D reconciliation rejects drift in either historical header identity', () => {
    for (const key of ['baselineOriginMain', 'branch']) {
        assert.throws(() => verifyReconciliation({ ...reconciliation, [key]: 'not-phase5d' }, fixtureRead), /PHASE5D_GOVERNANCE_HEADER/u);
    }
});

test('Phase 5D reconciliation rejects unrecognized fields and authority claims at each document level', () => {
    const missingInventory = { ...reconciliation };
    delete missingInventory.actionableEditorialBundles;
    for (const [input, expectedError] of [
        [missingInventory, /PHASE5D_BUNDLE_COUNT/u],
        [{ ...reconciliation, ownerAuthorized: true }, /PHASE5D_RECONCILIATION_FIELDS/u],
        [{ ...reconciliation, extra: null }, /PHASE5D_RECONCILIATION_FIELDS/u],
        [{ ...reconciliation, livePins: { ...reconciliation.livePins, additionalLedgerSha256: '0'.repeat(64) } }, /PHASE5D_PIN_FIELDS/u],
        [{ ...reconciliation, liveMetrics: { ...reconciliation.liveMetrics, approvedReleases: 10 } }, /PHASE5D_CENSUS_FIELDS/u],
    ]) {
        assert.throws(() => verifyReconciliation(input, fixtureRead), expectedError);
    }
});

test('Phase 5D reconciliation rejects removal or substitution of an external or Owner gate', () => {
    const otherGates = reconciliation.remainingExternalAndOwnerGates.slice(1);
    for (const gates of [otherGates, [...otherGates, otherGates[0]], [...otherGates, 'automated pre-review permits release']]) {
        assert.throws(() => verifyReconciliation({ ...reconciliation, remainingExternalAndOwnerGates: gates }, fixtureRead), /PHASE5D_EXTERNAL_OWNER_GATES/u);
    }
});

for (const [key, reportPath] of [
    ['wave12ReportDigest', 'docs/engineering/research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json'],
    ['wave24Sha256', 'docs/engineering/research-wave24/integration-and-verification/wave24-integration-and-verification.v1.json'],
    ['wave25Sha256', 'docs/engineering/research-wave25/integration-and-readiness/wave25-integration-and-readiness.v1.json'],
]) {
    test(`Phase 5D reconciliation rejects mismatched ${key} and body drift with unchanged digests`, () => {
        const expectedError = new RegExp(`PHASE5D_REPORT_PIN:${key}`, 'u');
        const mismatched = { ...reconciliation, livePins: { ...reconciliation.livePins, [key]: '0'.repeat(64) } };
        assert.throws(() => verifyReconciliation(mismatched, fixtureRead), expectedError);
        const modifiedText = JSON.stringify({ ...JSON.parse(fixtureRead(reportPath)), unrelatedFixtureField: true });
        assert.throws(() => verifyReconciliation(reconciliation, (rel) => rel === reportPath ? modifiedText : fixtureRead(rel)), expectedError);
    });
}

test('Phase 5D reconciliation accepts monotonic backend suite additions while rejecting regression below baseline or sum drift', () => {
    const okResult = verifyReconciliation(reconciliation, fixtureRead);
    assert.equal(okResult.ok, true);
    assert.ok(okResult.backendRegisteredSuites >= reconciliation.liveMetrics.backendRegisteredSuites);

    // Regression below baseline (or lane exceeding live count) must fail closed
    const regressedUnit = {
        ...reconciliation.liveMetrics,
        backendUnitTests: okResult.backendRegisteredSuites,
        backendIntegrationTests: 0,
        backendRegisteredSuites: okResult.backendRegisteredSuites,
    };
    assert.throws(
        () => verifyReconciliation({ ...reconciliation, liveMetrics: regressedUnit }, fixtureRead),
        /PHASE5D_CENSUS_MISMATCH:backendUnitTests/u,
    );

    const regressedTotal = {
        ...reconciliation.liveMetrics,
        backendRegisteredSuites: okResult.backendRegisteredSuites + 1,
        backendUnitTests: reconciliation.liveMetrics.backendUnitTests + 1,
    };
    assert.throws(
        () => verifyReconciliation({ ...reconciliation, liveMetrics: regressedTotal }, fixtureRead),
        /PHASE5D_CENSUS_MISMATCH:backendRegisteredSuites/u,
    );

    // Sum drift (unit + integration !== total) must fail closed even when each count <= live
    const sumDrift = {
        ...reconciliation.liveMetrics,
        backendUnitTests: reconciliation.liveMetrics.backendUnitTests - 1,
    };
    assert.throws(
        () => verifyReconciliation({ ...reconciliation, liveMetrics: sumDrift }, fixtureRead),
        /PHASE5D_CENSUS_MISMATCH:backendSuiteSum/u,
    );
});

test('Phase 5D frontend census counts dotfiles and honors case-sensitive Vitest exclusions', (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase5d-frontend-census-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const fixture = (rel) => {
        const file = path.join(tmp, rel);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, '');
    };
    for (const [expected, rel] of [
        [1, '.feature.test.js'],
        [2, '.internal/.check.spec.mts'],
        [3, 'src/e2e/nested.test.cjs'],
        [3, 'src/not-a-test.TEST.jsx'],
        [3, 'src/wrong-extension.test.json'],
        [3, 'e2e/browser.spec.js'],
        [3, 'packages/sub/dist/build.test.jsx'],
        [3, 'packages/sub/node_modules/package/index.test.js'],
    ]) {
        fixture(rel);
        assert.equal(countFrontendTests(tmp), expected, rel);
    }
});

test('Phase 5D reconciliation rejects drift in the independent release, authority, and test censuses', () => {
    for (const key of [
        'v3RuntimeAuthorized', 'generalMajorReleased', 'generalSupportingReleased', 'majorContextualCellsReleased',
        'supportingReachableCellsReleased', 'publicP3FormationsReleased', 'activeAuthorityKeysScope005',
        'backendIntegrationTests', 'backendSerialTests', 'frontendTestFiles',
    ]) {
        const liveMetrics = { ...reconciliation.liveMetrics };
        delete liveMetrics[key];
        assert.throws(() => verifyReconciliation({ ...reconciliation, liveMetrics }, fixtureRead), new RegExp(`PHASE5D_CENSUS_MISMATCH:${key}`, 'u'));
    }
});

test('Phase 5D reconciliation rejects cross-release substitution of the reported runtime census', () => {
    const phase5aPath = 'docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/phase5a-decision-and-handoff.v1.json';
    const wrongBaseline = JSON.parse(fixtureRead(phase5aPath));
    wrongBaseline.baseline.v3ReleaseSha256 = '0'.repeat(64);
    assert.throws(() => verifyReconciliation(reconciliation, (rel) =>
        rel === phase5aPath ? JSON.stringify(wrongBaseline) : fixtureRead(rel)), /PHASE5D_CENSUS_LINEAGE/u);
});

test('Phase 5D exact accepted Wave12 intermediate lineage cannot be forged or regress its census', () => {
    const reportPath = 'docs/engineering/research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json';
    const report = JSON.parse(fixtureRead(reportPath));
    assert.equal(report.reportDigest, '00bfc9d4906e33c87875a06e880ab0f0eae30d699d5dfefee6f9784760f9e78c');
    assert.equal(report.liveV3Artifact.artifactLfSha256, '1f1dde39029863b85e0c2e52deff1a43a78d00915bd3d85cd879e8dcc2503840');
    assert.equal(verifyReconciliation(reconciliation, fixtureRead).ok, true);
    for (const change of [
        r => r.cohortSummary.distinctServedUnitCount += 1,
        r => r.liveV3Artifact.artifactLfSha256 = 'f'.repeat(64),
        r => r.liveV3Artifact.totalRegisteredCandidates += 1,
    ]) {
        const forged = structuredClone(report);
        change(forged);
        const { reportDigest: _, ...body } = forged;
        forged.reportDigest = sha256Hex(canonicalJson(body));
        assert.equal(verifyHistoricalJsonDigest(forged, 'reportDigest').ok, true);
        assert.throws(() => verifyReconciliation(reconciliation, rel =>
            rel === reportPath ? JSON.stringify(forged) : fixtureRead(rel)), /PHASE5D_CENSUS_LINEAGE/u);
    }
    // Still above Phase5D's own historical floor, but below the exact accepted
    // intermediate: a synthetic census regression must not use this exception.
    const v3Path = 'backend/src/knowledge/v3Release/v3-release.v1.json';
    const incomplete = structuredClone(artifact);
    const released = incomplete.candidates.filter(c => c.publication === 'released');
    incomplete.candidates = released.slice(0, 1615);
    assert.equal(incomplete.candidates.length, 1615);
    assert.throws(() => verifyReconciliation(reconciliation, rel =>
        rel === v3Path ? JSON.stringify(incomplete) : fixtureRead(rel)), /PHASE5D_CENSUS_LINEAGE/u);
});

test('Phase 5D all 7 actionable r2 successors (or their live CO1-NONNET successors) + 3 EXP-4 Stage-1B units are legitimately RELEASED while historical holds stay WITHHELD', () => {
    assert.equal(artifact.candidates.length, LIVE.registered);
    assert.equal(artifact.candidates.filter((c) => c.publication === 'released').length, LIVE.released);
    assert.equal(artifact.candidates.filter((c) => c.publication === 'withheld').length, LIVE.withheld);

    const expectedReleased = [
        ...PHA_QUAN_MENH_R2_UNIT_IDS,
        'P2:that_sat:quan_loc:4',
        'P2:thai_am:quan_loc:3',
        'P2:huu_bat:menh:2',
        'P2:huu_bat:menh:3',
        'P2:ta_phu:no_boc:2',
    ];
    for (const unitId of expectedReleased) {
        const token = tokenOf(unitId);
        const cand = artifact.candidates.find((c) => c.candidateId === token);
        assert.ok(cand, `missing candidate ${unitId}`);
        assert.equal(cand.publication, 'released', `${unitId} must be RELEASED`);
    }

    const expectedWithheld = [
        'P2M3:pha_quan:menh:04a',
        'P2M3:pha_quan:menh:05',
        'P2M3:pha_quan:menh:07',
        'P2M3:pha_quan:menh:12',
        'P2M3:pha_quan:menh:14',
        'P2:cu_mon:tu_tuc:1',
        'P2:loc_ton:dien_trach:1',
        'P2:that_sat:quan_loc:1',
        'P2:thai_am:quan_loc:1',
    ];
    for (const unitId of expectedWithheld) {
        const token = tokenOf(unitId);
        const cand = artifact.candidates.find((c) => c.candidateId === token);
        assert.ok(cand, `missing candidate ${unitId}`);
        assert.equal(cand.publication, 'withheld', `${unitId} must stay WITHHELD`);
    }

    // Preserved released Quan Lộc pair and Mệnh :10a remain untouched and RELEASED.
    for (const relId of ['P2:that_sat:quan_loc:2', 'P2:liem_trinh:quan_loc:2', 'P2M3:pha_quan:menh:10a']) {
        const cand = artifact.candidates.find((c) => c.candidateId === tokenOf(relId));
        assert.equal(cand?.publication, 'released', `${relId} must remain RELEASED`);
    }

    // Historical AI_REJECTED decisions on :04a/:05/:07/:12/:14 remain immutable in ai-release-ledger.json.
    for (const oldId of ['04a', '05', '07', '12', '14'].map((n) => `P2M3:pha_quan:menh:${n}`)) {
        const row = ledger.entries.find((e) => e.starId === tokenOf(oldId));
        assert.ok(row, `ledger entry missing for ${oldId}`);
        assert.ok(row.aiVerification.some((d) => d.decision === 'rejected'), `${oldId} must preserve historical rejection`);
    }
});

test('Phase 5D all 7 actionable r2 successors pass public content gates and derive cleanly from canonical release inputs', () => {
    const inputs = readV3Inputs(undefined, ROOT);
    const { evaluation } = deriveV3Release(inputs);
    const byId = new Map(JSON.parse(inputs.packet).records.map((r) => [r.definition.unitId, r]));
    const evalByToken = new Map(evaluation.records.map((r) => [r.starId, r]));

    for (const id of [...PHA_QUAN_MENH_R2_UNIT_IDS, 'P2:that_sat:quan_loc:1', 'P2:thai_am:quan_loc:1']) {
        const rec = byId.get(id);
        assert.ok(rec, `missing packet record ${id}`);
        assert.equal(validPublicContent(rec.publicContent, id), true, `${id} validPublicContent`);
        assert.equal(rightsWordingIn(rec.publicContent), false, `${id} no rights wording`);
        for (const v of Object.values(rec.editorialDefinition.editorial)) {
            const txt = Array.isArray(v) ? v.join('\n') : v;
            assert.equal(PRIVATE_PUBLIC_TEXT.test(txt), false, `${id} no private token`);
            assert.equal(PUBLIC_MARKUP_CONTROL.test(txt), false, `${id} no markup control`);
            assert.equal(/[\u4E00-\u9FFF]/u.test(txt), false, `${id} no Han chars`);
        }
        const ev = evalByToken.get(tokenOf(id));
        if (id === 'P2:that_sat:quan_loc:1' || id === 'P2:thai_am:quan_loc:1') {
            assert.deepEqual(ev?.reasons, ['SUPERSEDED_BY_CO1_NONNET_SUCCESSOR'], `${id} atomically retired by CO1-NONNET successor`);
            const succId = id === 'P2:that_sat:quan_loc:1' ? 'P2:that_sat:quan_loc:4' : 'P2:thai_am:quan_loc:3';
            assert.equal(evalByToken.get(tokenOf(succId))?.eligible, true, `${succId} must be eligible`);
        } else {
            assert.equal(ev?.eligible, true, `${id} must be eligible after Gate 1 Stage 1A carbon-high review`);
        }
    }
});

test('Phase 5D Phá Quân Mệnh r2 (:25..:29) and Quan Lộc r2 (that_sat:1, thai_am:1) evaluate deterministically on real ENGINE_CAST witnesses', () => {
    const auth = loadPublishedDomainAuthority(ROOT);
    const exec = createPublishedP2Executor(ROOT, { capability: auth });
    const w2 = JSON.parse(read('docs/engineering/release-preparation/menh-pha-quan-r2-units/menh-pha-quan-r2-units.json'));

    for (const u of w2.units) {
        for (const w of u.witnesses) {
            const ch = castLocalChart(w.cast, LOCAL_PROFILE);
            assert.equal(ch.calendar.certainty, 'COMPUTED');
            const res = exec(ch.normalizedChart, u.unitId, ch.calendar.certainty);
            assert.equal(res?.result, w.expected, `${u.unitId} ${w.id}`);
        }
        // Fail closed on BOUNDARY_UNCERTAIN calendar certainty
        const uCert = exec(castLocalChart(u.witnesses[0].cast, LOCAL_PROFILE).normalizedChart, u.unitId, 'BOUNDARY_UNCERTAIN');
        assert.equal(uCert?.result ?? null, uCert ? 'NOT_EVALUABLE' : null);
    }

    // Verify Quan Lộc r2 successors: omitted underDecision returns UNRESOLVED, missing capability fails closed (null),
    // and live auth + underDecision: true reproduces every witness (positive, excluded, unresolved, negative, uncertain fail-closed).
    const tsFile = JSON.parse(read('docs/engineering/release-preparation/quan-loc-that-sat-1-r2-units/quan-loc-that-sat-1-units-r2.json'));
    const taFile = JSON.parse(read('docs/engineering/release-preparation/quan-loc-thai-am-1-r2-units/quan-loc-thai-am-1-units-r2.json'));
    const noAuthExec = createPublishedP2Executor(ROOT, { capability: null });
    for (const u of [...tsFile.units, ...taFile.units]) {
        for (const w of u.witnesses) {
            const ch = castLocalChart(w.cast, LOCAL_PROFILE);
            const noDec = exec(ch.normalizedChart, u.unitId, ch.calendar.certainty);
            const withDec = exec(ch.normalizedChart, u.unitId, ch.calendar.certainty, { underDecision: true });
            const denied = noAuthExec(ch.normalizedChart, u.unitId, ch.calendar.certainty, { underDecision: true });
            if (w.expected === 'NOT_EVALUABLE') {
                assert.equal(noDec, null, `${u.unitId} ${w.role} uncertain fail-closed`);
                assert.equal(withDec, null, `${u.unitId} ${w.role} uncertain fail-closed underDecision`);
                assert.equal(denied, null, `${u.unitId} ${w.role} denied`);
            } else {
                assert.equal(noDec?.result, 'UNRESOLVED', `${u.unitId} ${w.role} without underDecision must remain UNRESOLVED`);
                assert.equal(withDec?.result, w.expected, `${u.unitId} ${w.role} underDecision expected ${w.expected}`);
                assert.equal(denied, null, `${u.unitId} ${w.role} without capability must fail closed`);
            }
        }
    }

    // Negative tamper control: tampered r2 cohort or unit file fails closed in derivePhaQuanMenhR2Records
    assert.throws(() => derivePhaQuanMenhR2Records((p) => {
        const text = read(p);
        if (p === 'docs/engineering/release-preparation/menh-pha-quan-r2-cohort/candidates.authored.json') {
            return text.replace('Phá Quân', 'Phá Quân tampered');
        }
        return text;
    }));
    assert.throws(() => derivePhaQuanMenhR2Records((p) => {
        const text = read(p);
        if (p === 'docs/engineering/release-preparation/menh-pha-quan-r2-units/menh-pha-quan-r2-units.json') {
            return text.replace('P2M3:pha_quan:menh:25', 'P2M3:pha_quan:menh:25_tamper');
        }
        return text;
    }));
});

test('AC3 positive & negative controls: decoupled monotonic growth, legitimate promotion, digest tamper, authority regression, and fake promotion', () => {
    const v3RelPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
    const ledRelPath = 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
    const targetBundle = reconciliation.actionableEditorialBundles[0];
    const validDecision = {
        decision: 'approved',
        profileId: 'carbon-high-editorial',
        model: 'gemini-4-carbon-high',
        rubricVersion: 'b3-ai-editorial-rubric/1',
        reviewedAt: '2026-12-26T10:00:00Z',
        reviewedDigest: targetBundle.contentDigest,
        reportPath: `docs/knowledge/releases/v3-interpretation-units/ai-reviews/${targetBundle.token}-${targetBundle.contentDigest.slice(0, 12)}.json`,
        reportSha256: 'a'.repeat(64),
        dimensions: {
            source_fidelity: 'PASS',
            conditional_applicability: 'PASS',
            polarity_preservation: 'PASS',
            vietnamese_accuracy: 'PASS',
            disputes_and_gaps: 'PASS',
            unsupported_assertions: 'PASS',
            provenance_and_rights_constraints: 'PASS',
        },
    };
    const sampleReleasedCandidate = artifact.candidates.find((c) => c.publication === 'released');

    // Build pre-promotion baseline (1245/10 with targetBundle withheld) and simulated +1 legitimately approved release (1246/9).
    const makePromotedFixture = ({ aiVerification = [validDecision], sourceAuthentication = { status: 'UNRESOLVED' }, rights = { status: 'UNRESOLVED' } } = {}) => {
        const nextLedger = structuredClone(ledger);
        const ledEntry = nextLedger.entries.find((e) => e.starId === targetBundle.token);
        ledEntry.contentDigest = targetBundle.contentDigest;
        ledEntry.sourceRevision = targetBundle.sourceRevision;
        ledEntry.editorialVersion = targetBundle.editorialVersion;
        ledEntry.aiVerification = aiVerification;
        ledEntry.sourceAuthentication = sourceAuthentication;
        ledEntry.rights = rights;
        const nextLedText = `${JSON.stringify(nextLedger, null, 2)}\n`;

        const nextArtifact = structuredClone(artifact);
        nextArtifact.derivedFrom.aiLedgerSha256 = sha256Hex(nextLedText);
        const candIdx = nextArtifact.candidates.findIndex((c) => c.candidateId === targetBundle.token);
        nextArtifact.candidates[candIdx] = {
            candidateId: targetBundle.token,
            publication: 'released',
            contentDigest: targetBundle.contentDigest,
            publicContent: {
                ...structuredClone(sampleReleasedCandidate.publicContent),
                starId: 'huu_bat',
                palace: 'menh',
            },
            provenance: structuredClone(sampleReleasedCandidate.provenance),
        };
        const nextV3Text = `${JSON.stringify(nextArtifact, null, 2)}\n`;

        return (rel) => {
            if (rel === v3RelPath) return nextV3Text;
            if (rel === ledRelPath) return nextLedText;
            return fixtureRead(rel);
        };
    };

    // Positive: +1 frontendTestFiles (109), +1 backendSerialTests (14), live P10E-M1/10F release counts (1410/1402/8).
    const baseReg = validateRegistry();
    const promotedRead = makePromotedFixture();
    const posRes = verifyReconciliation(reconciliation, promotedRead, {
        frontendTestCount: 109,
        registry: { ...baseReg, serialCount: 14 },
    });
    assert.equal(posRes.ok, true);
    assert.equal(posRes.v3Total, LIVE.registered);
    assert.equal(posRes.v3Released, LIVE.released);
    assert.equal(posRes.v3Withheld, LIVE.withheld);

    // Negative control: unmotivated editorial revision (no motivating rejection on historical digest) must be rejected.
    const huuBat3Bundle = reconciliation.actionableEditorialBundles.find((b) => b.unitId === 'P2:huu_bat:menh:3');
    const huuBat3Entry = ledger.entries.find((e) => e.starId === huuBat3Bundle.token);
    const huuBat3Cand = artifact.candidates.find((c) => c.candidateId === huuBat3Bundle.token);
    assert.equal(isLegitimatelyRevisedFromHistoricalDigest(huuBat3Entry, huuBat3Bundle, huuBat3Cand), true);
    assert.equal(
        isLegitimatelyRevisedFromHistoricalDigest(
            { ...huuBat3Entry, aiVerification: [] },
            huuBat3Bundle,
            huuBat3Cand,
        ),
        false,
    );
    assert.equal(
        isLegitimatelyRevisedFromHistoricalDigest(
            { ...huuBat3Entry, sourceRevision: 'f'.repeat(64) },
            huuBat3Bundle,
            huuBat3Cand,
        ),
        false,
    );

    // Positive: historical JSON digest helper matches Wave 12 (sortedJson) and Wave 24/25 (canonicalJson).
    const w12Doc = JSON.parse(fixtureRead('docs/engineering/research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json'));
    const w24Doc = JSON.parse(fixtureRead('docs/engineering/research-wave24/integration-and-verification/wave24-integration-and-verification.v1.json'));
    const w25Doc = JSON.parse(fixtureRead('docs/engineering/research-wave25/integration-and-readiness/wave25-integration-and-readiness.v1.json'));
    assert.equal(verifyHistoricalJsonDigest(w12Doc, 'reportDigest', { mode: 'sortedJson' }).ok, true);
    assert.equal(verifyHistoricalJsonDigest(w24Doc, 'artifactSha256', { mode: 'canonicalJson' }).ok, true);
    assert.equal(verifyHistoricalJsonDigest(w25Doc, 'artifactSha256', { mode: 'canonicalJson' }).ok, true);

    // Negative: tampered historical .v1.json digest fails closed.
    assert.throws(
        () => verifyHistoricalJsonDigest({ ...w12Doc, cohortSizeTamper: true }, 'reportDigest', { mode: 'sortedJson' }),
        /HISTORICAL_JSON_DIGEST_MISMATCH:reportDigest/u,
    );
    assert.throws(
        () => verifyHistoricalJsonDigest({ ...w24Doc, allChecksPassed: false }, 'artifactSha256', { mode: 'canonicalJson' }),
        /HISTORICAL_JSON_DIGEST_MISMATCH:artifactSha256/u,
    );

    // Negative: regressed activeAuthorityKeysScope005 (53 < baseline 54) fails closed.
    assert.throws(
        () => verifyReconciliation(reconciliation, fixtureRead, { activeDecisionCount: 53 }),
        /PHASE5D_CENSUS_MISMATCH:activeAuthorityKeysScope005:53/u,
    );

    // Negative: sourceAuthentication: 'AUTHENTICATED' fails closed on promoted ledger entry.
    const authEntry = {
        contentDigest: targetBundle.contentDigest,
        sourceAuthentication: { status: 'AUTHENTICATED' },
        rights: { status: 'UNRESOLVED' },
        aiVerification: [validDecision],
    };
    const releasedCand = { candidateId: targetBundle.token, publication: 'released', contentDigest: targetBundle.contentDigest };
    assert.equal(isLegitimatelyPromotedLedgerEntry(authEntry, releasedCand), false);
    assert.throws(
        () => verifyReconciliation(reconciliation, makePromotedFixture({ sourceAuthentication: { status: 'AUTHENTICATED' } })),
        /PHASE5D_V3_RELEASE_SHA/u,
    );

    // Negative: fake unreviewed promotion (publication: 'released' with empty aiVerification) fails closed.
    assert.equal(
        isLegitimatelyPromotedLedgerEntry({ ...authEntry, sourceAuthentication: { status: 'UNRESOLVED' }, aiVerification: [] }, releasedCand),
        false,
    );
    assert.throws(
        () => verifyReconciliation(reconciliation, makePromotedFixture({ aiVerification: [] })),
        /PHASE5D_V3_RELEASE_SHA/u,
    );
});

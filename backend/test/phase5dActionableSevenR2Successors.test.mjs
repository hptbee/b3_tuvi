import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyEditorialBundles } from '../../docs/engineering/release-preparation/phase5d-autonomous-completion/verify.mjs';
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

test('Phase 5D reconciliation accepts the exact withheld inventory regardless of row order', () => {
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
        const candidates = artifact.candidates.map((candidate) => ({ ...candidate }));
        const entries = ledger.entries.map((entry) => ({ ...entry }));
        mutate(bundles, candidates, entries);
        assert.throws(() => verifyEditorialBundles(bundles, candidates, entries), expectedError);
    });
}

test('Phase 5D all 7 actionable r2 successors stay registered WITHHELD while preserving superseded/immutable history and release invariance', () => {
    assert.equal(artifact.candidates.length, 1255);
    assert.equal(artifact.candidates.filter((c) => c.publication === 'released').length, 1236);
    assert.equal(artifact.candidates.filter((c) => c.publication === 'withheld').length, 19);

    const expectedWithheld = [
        ...PHA_QUAN_MENH_R2_UNIT_IDS,
        'P2:that_sat:quan_loc:1',
        'P2:thai_am:quan_loc:1',
        'P2M3:pha_quan:menh:04a',
        'P2M3:pha_quan:menh:05',
        'P2M3:pha_quan:menh:07',
        'P2M3:pha_quan:menh:12',
        'P2M3:pha_quan:menh:14',
        'P2:cu_mon:tu_tuc:1',
        'P2:loc_ton:dien_trach:1',
        'P2:liem_trinh:quan_loc:1'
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
        assert.equal(ev?.eligible, false, `${id} must remain withheld without genuine carbon-high review`);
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

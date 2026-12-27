// Focused W11-4A tests for AUTHORITY_V2 scope-007:
// 1. MDC-BR-COMPLETE/1#BR-MV-PAIR: exact ordered ['M','V'] decoding, split-brain closure across both d1Brightness.js call sites,
//    0 diff on live released P2 thai_duong DN units, BR-CONTEST / QBR01A / R12 precision boundaries, and rejected encodings.
// 2. MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62: W3-DISP-22-DINGGUI_08_V2 additive isolation, DEF_BY_KEY preservation, CW-62 vs CCW-minus-1
//    vs Parse-S2 witnesses, SCOPE007_DEFINITION_PROFILES / isScope007FormationAuthorized, and lifecycleEngine additive zero-MDC-D3 entry.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { castWitnessChart } from '../private/formationsV3Ext/index.js';
import { decodeWave1Letters, loadSourceProfiles } from '../src/knowledge/semantics/sourceBrightness/sourceBrightness.js';
import { profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import { createD1Hook, D1_CONTRACT, P2BR_CONTRACT } from '../src/knowledge/semantics/domainContracts/d1Brightness.js';
import { D1_PROFILE_PIN, DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { combineDomainAuthority } from '../src/knowledge/semantics/domainContracts/authorityCombined.js';
import {
    SCOPE006_DEFINITION_PROFILES,
    SCOPE007_DEFINITION_PROFILES,
    canonicalDefDigest,
    isScope007FormationAuthorized,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_SCOPE007_MING_W1,
    FORMATION_DEFINITIONS_W1_EXT_33,
    evaluateW1ExtFormation,
} from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import {
    ADDITIVE_MING_W1_PHASE_SPECS,
    ADDITIVE_SCOPE007_PHASE_SPECS,
    SHARED_DECLARATIVE_PHASE_SPECS,
    evaluateDynamicFormationLifecycle,
} from '../src/knowledge/semantics/formationsV3/lifecycleEngine.js';
import { DEAD_MAJOR_UNIT_ALLOWLIST } from '../../scripts/release/check-v3-reachability.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));

function approvedProfiles() {
    const all = loadSourceProfiles();
    const copy = structuredClone(all[D1_PROFILE_PIN.profileId]);
    copy.approval = {
        status: 'approved',
        ref: 'TEST-BR-COMPLETE',
        decisionRef: 'Q-BR-01',
        reviewers: ['afd0c3f94bc217f30', 'ac9f0508cb00716e8'],
        version: copy.version,
        contentSha256: profileContentSha256(copy),
        covers: [D1_PROFILE_PIN.foldInferenceId],
        note: 'synthetic test approval',
    };
    return { ...all, [D1_PROFILE_PIN.profileId]: copy };
}

const makeEnv = (target, branchId, starId, hourBranch = 7) => ({
    normalized: {
        palaces: [
            {
                functionId: target,
                branchId,
                stars: [{ starId, brightness: 'M', brightnessLabel: 'Miếu' }],
            },
        ],
    },
    chartRef: { hourBranch },
    inputMissing: false,
});

const castPrepared = ({ year, month, day, hour, gender }) => castWitnessChart({ year, month, day, hour, gender }).chart;

test('BR-MV-PAIR: decodeWave1Letters stays fail-closed by default and accepts ONLY exact ordered ["M","V"] when allowMvPair is true', () => {
    assert.deepEqual(decodeWave1Letters(['M', 'V']), { ok: false, reason: 'UNSUPPORTED_LEAF_ENCODING' });
    assert.deepEqual(decodeWave1Letters(['M', 'V'], { allowMvPair: false }), { ok: false, reason: 'UNSUPPORTED_LEAF_ENCODING' });
    assert.deepEqual(decodeWave1Letters(['M', 'V'], { allowMvPair: true }), {
        ok: true,
        condition: { form: 'WORDS', words: ['廟', '旺'], negated: false },
    });

    for (const bad of [['V', 'M'], ['M', 'M'], ['B', 'H'], ['M', 'V', 'Đ'], []]) {
        assert.deepEqual(decodeWave1Letters(bad, { allowMvPair: true }), { ok: false, reason: 'UNSUPPORTED_LEAF_ENCODING' }, JSON.stringify(bad));
    }
});

test('BR-MV-PAIR: d1Brightness both call sites handle exact ["M","V"], preserve D1_CONTRACT/P2BR_CONTRACT, R12 exactness, BR-CONTEST, and QBR01A', () => {
    const profiles = approvedProfiles();
    const hookOff = createD1Hook({ profiles, dnCombined: true, mvPair: false });
    const hookOn = createD1Hook({ profiles, dnCombined: true, mvPair: true });
    const leaf = (star, target = 'menh', grades = ['M', 'V']) => ({ op: 'brightness', star, target, grades });

    // Gate OFF keeps ["M","V"] fail-closed
    const offRes = hookOff(leaf('that_sat'), 'condition', '$', makeEnv('menh', 1, 'that_sat'));
    assert.equal(offRes.status, 'UNRESOLVED');
    assert.deepEqual(offRes.detail.reasons, ['UNSUPPORTED_LEAF_ENCODING']);

    // Gate ON evaluates non-thai_duong via call site 2 (~line 201) with D1_CONTRACT preserved
    const ty = hookOn(leaf('that_sat'), 'condition', '$', makeEnv('menh', 1, 'that_sat'));
    assert.equal(ty.status, 'MATCH');
    assert.equal(ty.detail.contract, D1_CONTRACT);

    const dan = hookOn(leaf('that_sat'), 'condition', '$', makeEnv('menh', 3, 'that_sat'));
    assert.equal(dan.status, 'MATCH');
    assert.equal(dan.detail.contract, D1_CONTRACT);

    // that_sat@Thin(5) carries overlay ['閑'] -> UNRESOLVED (OVERLAY_PENDING_QBR01A)
    const thin = hookOn(leaf('that_sat'), 'condition', '$', makeEnv('menh', 5, 'that_sat'));
    assert.equal(thin.status, 'UNRESOLVED');
    assert.deepEqual(thin.detail.reasons, ['OVERLAY_PENDING_QBR01A']);

    // that_sat@Ty(6) is 平和 -> NO_MATCH
    const ti = hookOn(leaf('that_sat'), 'condition', '$', makeEnv('menh', 6, 'that_sat'));
    assert.equal(ti.status, 'NO_MATCH');

    // F-09 precision: Mệnh R12 exact Kleene equivalence on that_sat@Hoi(12) and tham_lang@Dan(3) (平和 + 閑 -> NO_MATCH)
    const hoi = hookOn(leaf('that_sat'), 'condition', '$', makeEnv('menh', 12, 'that_sat'));
    assert.equal(hoi.status, 'NO_MATCH');
    const tlDan = hookOn(leaf('tham_lang'), 'condition', '$', makeEnv('menh', 3, 'tham_lang'));
    assert.equal(tlDan.status, 'NO_MATCH');

    // BR-CONTEST: tham_lang@Mui(8) candidates ['入廟','廟','旺'] -> agreed MATCH; tham_lang@Thin(5) overlay -> QBR01A
    const tlMui = hookOn(leaf('tham_lang'), 'condition', '$', makeEnv('menh', 8, 'tham_lang'));
    assert.equal(tlMui.status, 'MATCH');
    assert.equal(tlMui.detail.contest.agreed, true);
    const tlThin = hookOn(leaf('tham_lang'), 'condition', '$', makeEnv('menh', 5, 'tham_lang'));
    assert.equal(tlThin.status, 'UNRESOLVED');
    assert.deepEqual(tlThin.detail.reasons, ['OVERLAY_PENDING_QBR01A']);

    // thai_duong@Ngo(7) DAY -> MATCH when dnCombined: true; rejected ['V','M'] stays UNSUPPORTED_LEAF_ENCODING
    const tdNgo = hookOn(leaf('thai_duong'), 'condition', '$', makeEnv('menh', 7, 'thai_duong', 7));
    assert.equal(tdNgo.status, 'MATCH');
    assert.equal(tdNgo.detail.contract, D1_CONTRACT);
    const vm = hookOn(leaf('that_sat', 'menh', ['V', 'M']), 'condition', '$', makeEnv('menh', 1, 'that_sat'));
    assert.equal(vm.status, 'UNRESOLVED');
    assert.deepEqual(vm.detail.reasons, ['UNSUPPORTED_LEAF_ENCODING']);

    // P2 thai_duong DN units (no_boc, huynh_de): identical with mvPair false vs true, P2BR_CONTRACT preserved
    for (const [palace, opts] of [['no_boc', { dn: true, ct13Dn: false }], ['huynh_de', { dn: false, ct13Dn: true }]]) {
        const p2Off = createD1Hook({ profiles, palace: opts, mvPair: false });
        const p2On = createD1Hook({ profiles, palace: opts, mvPair: true });
        const env = makeEnv(palace, 7, 'thai_duong', 7);
        const rOff = p2Off(leaf('thai_duong', palace, ['M', 'V']), 'condition', '$', env);
        const rOn = p2On(leaf('thai_duong', palace, ['M', 'V']), 'condition', '$', env);
        assert.deepEqual(rOn, rOff, palace);
        assert.equal(rOn.detail.contract, P2BR_CONTRACT);
    }

    // F-03: DEAD_MAJOR_UNIT_ALLOWLIST remains size 2
    assert.equal(DEAD_MAJOR_UNIT_ALLOWLIST.length, 2);
});

test('W3-DISP-22-DINGGUI_08_V2: DEF_BY_KEY isolation, digest pin, CW-62 positive vs CCW-minus-1 & Parse-S2 negative witnesses, and lifecycle isolation', () => {
    assert.equal(FORMATION_DEFINITIONS_W1_EXT_33.length, 33);
    assert.equal(FORMATION_DEFINITIONS_PHASE5B_MING_W1.length, 2);
    assert.equal(FORMATION_DEFINITIONS_SCOPE007_MING_W1.length, 1);
    assert.equal(Object.values(SCOPE006_DEFINITION_PROFILES).length, 29);
    assert.equal(SCOPE006_DEFINITION_PROFILES['W3-DISP-22-DINGGUI_08'].allowlisted, false);
    assert.equal(ADDITIVE_MING_W1_PHASE_SPECS.length, 2);
    assert.equal(SHARED_DECLARATIVE_PHASE_SPECS.length, 86);
    assert.equal(ADDITIVE_SCOPE007_PHASE_SPECS.length, 1);
    assert.equal(ADDITIVE_SCOPE007_PHASE_SPECS[0].definitionId, 'W3-DISP-22-DINGGUI_08_V2');
    assert.deepEqual(
        ADDITIVE_SCOPE007_PHASE_SPECS[0].phases.establishment.blockingContracts,
        [DK.S7_DINGGUI08_CW62],
    );

    const v2Def = FORMATION_DEFINITIONS_SCOPE007_MING_W1[0];
    assert.equal(v2Def.definitionId, 'W3-DISP-22-DINGGUI_08_V2');
    assert.equal(canonicalDefDigest(v2Def), SCOPE007_DEFINITION_PROFILES['W3-DISP-22-DINGGUI_08_V2'].definitionDigestV1);

    // DEF_BY_KEY isolation: lookup by formationId 'dinggui-08' MUST stay historical W3-DISP-22-DINGGUI_08
    const cw62Chart = castPrepared({ year: 1960, month: 1, day: 4, hour: 16, gender: 1 });
    const ccwChart = castPrepared({ year: 1961, month: 11, day: 4, hour: 22, gender: 1 });
    const parseS2Chart = castPrepared({ year: 1973, month: 8, day: 12, hour: 18, gender: 1 });

    const byFormationId = evaluateW1ExtFormation('dinggui-08', cw62Chart);
    assert.equal(byFormationId.definitionId, 'W3-DISP-22-DINGGUI_08');

    const pos = evaluateW1ExtFormation('W3-DISP-22-DINGGUI_08_V2', cw62Chart);
    assert.equal(pos.definitionId, 'W3-DISP-22-DINGGUI_08_V2');
    assert.equal(pos.status, 'APPLIES');

    const negCcw = evaluateW1ExtFormation('W3-DISP-22-DINGGUI_08_V2', ccwChart);
    assert.equal(negCcw.status, 'DOES_NOT_APPLY');

    const negS2 = evaluateW1ExtFormation('W3-DISP-22-DINGGUI_08_V2', parseS2Chart);
    assert.equal(negS2.status, 'DOES_NOT_APPLY');

    // R-2 regression: W3-DISP-22-DINGGUI_08_V2 lifecycle MUST NOT leak historical W3-DISP-22-DINGGUI_08 schoolProfiles/disputeAxes
    const lcPos = evaluateDynamicFormationLifecycle('W3-DISP-22-DINGGUI_08_V2', cw62Chart);
    assert.equal(lcPos.definitionId, 'W3-DISP-22-DINGGUI_08_V2');
    assert.equal(lcPos.schoolDisagreement?.hasDisputedProfiles, false);
    assert.deepEqual(lcPos.explainability?.unresolvedDisagreements ?? [], []);

    // Closed by default without AUTHORITY_V2 scope-007 base and rejects wrong digest/id
    assert.equal(isScope007FormationAuthorized(v2Def, null), false);
});

test('W11-4A candidate base: scope-007 activates cleanly in a temp clone with makeTrustedBaseV2 (0 problems)', (t) => {
    const head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const hasScope007 = execFileSync('git', ['-C', root, 'ls-tree', '--name-only', head, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json'], { encoding: 'utf8' }).trim() !== '';
    if (!hasScope007) return; // before Commit 2 is committed
    const dir = mkdtempSync(join(tmpdir(), 'b3-s7-verify-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', root, dir], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'update-ref', 'refs/remotes/origin/main', head], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'checkout', '-q', '--detach', head], { stdio: 'pipe' });

    const v1 = loadDomainContractAuthority(root, Date.now(), { trustedBase: makeTrustedBase({ repoRoot: dir, revision: head }) });
    const v2 = loadDomainContractAuthorityV2(root, Date.now(), { trustedBase: makeTrustedBaseV2({ repoRoot: dir, revision: head }), v1Capability: v1.capability });
    assert.deepEqual(v2.report.contracts['MDC-BR-COMPLETE/1'].problems, []);
    assert.equal(v2.report.contracts['MDC-BR-COMPLETE/1'].adopted, true);
    assert.deepEqual(v2.report.contracts['MDC-SCOPE007-FORM/1'].problems, []);
    assert.equal(v2.report.contracts['MDC-SCOPE007-FORM/1'].adopted, true);
    const combined = combineDomainAuthority(v1.capability, v2.capability, { expectedRevisionV2: head });
    assert.equal(isScope007FormationAuthorized(FORMATION_DEFINITIONS_SCOPE007_MING_W1[0], combined), true);
    assert.equal(isScope007FormationAuthorized({ ...FORMATION_DEFINITIONS_SCOPE007_MING_W1[0], definitionId: 'W3-DISP-22-DINGGUI_08' }, combined), false);
    assert.equal(isScope007FormationAuthorized({ ...FORMATION_DEFINITIONS_SCOPE007_MING_W1[0], condition: { op: 'never' } }, combined), false);
});

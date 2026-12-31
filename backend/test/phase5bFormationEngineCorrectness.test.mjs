import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import os from 'node:os';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { evaluateFormationTree, TU_HOA_STAR_IDS } from '../src/knowledge/semantics/formationsV3/leaves.js';
import { evaluateFormation } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import {
    AUDITED_EXTENSION_KEYS,
    AUDITED_EXT_OPS,
    validateFormationDefinition,
} from '../src/knowledge/semantics/formationsV3/definitions.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_DEFINITIONS_W1_PURE_7 } from '../src/knowledge/semantics/formationsV3/catalogW1.js';
import {
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_W1_EXT_33,
    evaluateExtAstTree,
    evaluateW1ExtFormation,
    resolveD3FiveProfileUnanimousCarrier,
} from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import {
    BUCKET_A_FORMATION_IDS,
    BUCKET_B_FORMATION_IDS,
    BUCKET_C_WAVE4_FORMATION_IDS,
    FORMATION_READINESS_ROSTER,
    SC05_FOUR_AXIS_LIFECYCLE_ENUMS,
    SCOPE006_GOVERNANCE_LOCKS,
    SCOPE006_V2_ADDITIVE_ROSTER,
    SCOPE006_V2_DEFINITION_IDS,
    SCOPE006_V2_DEFINITION_ROSTER,
    evaluateScope006FormationReadiness,
    evaluateScope006ReadinessBatch,
    evaluateWave4BucketCPrototype,
    validateScope006FourAxisLifecycleDto,
} from '../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import { ALL_DECISION_KEYS, CONTRACTS, DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { V2_SCOPE_EXTENSIONS } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { DECISION_LANES, activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import {
    SCOPE006_KEY_SUFFIXES,
    SCOPE006_STAGED_KEYS,
    SCOPE006_V1_KEYS,
    SCOPE006_V2_KEYS,
    filterV2StagedKeys,
    v2ActiveStagedKeys,
} from '../src/knowledge/semantics/domainContracts/d245Contracts.js';
import {
    SCOPE006_DECISION_KEYS,
    SCOPE006_DEFINITION_PROFILES,
    SCOPE006_KEY_ALLOWLISTS,
    SCOPE006_SUPPORTED_CONTRACT_VERSIONS,
    SCOPE006_V1_DECISION_KEYS,
    SCOPE006_V1_KEY_ALLOWLISTS,
    SCOPE006_V2_DECISION_KEYS,
    SCOPE006_V2_KEY_ALLOWLISTS,
    SCOPE006_V2_SUBSTANTIVE_OWNER_GATED,
    definitionDigestV1,
    evaluateScope006AuthorityGates,
    evaluateScope006GatePolicy,
    isScope006CapabilityAuthorized,
    parseScope006DecisionKey,
    resolveScope006DecisionKey,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { createV3Interpreter, defaultV3Release, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { releasedChartReadings } from '../src/knowledge/v3Release/v3ChartReadings.js';
import { normalizeChartReadings } from '../../frontend/src/tuvi/chartReadings.js';
import { UNVERIFIED_SOURCE_NOTE } from '../../frontend/src/tuvi/publicProvenance.js';
import { verifyPhase5bRemediationPacket } from '../../docs/engineering/release-preparation/phase5b-formation-remediation/verify.mjs';


const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ENGINE_PROVENANCE = Object.freeze({ kind: 'ENGINE_CAST' });

const PHASE5C_VERIFIER = 'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/verify.mjs';
// Last update to the historical verifier was integrated in #1184 on this exact
// Scope-008 adoption commit. Scope-009 is intentionally unauthorized in its
// historical context. Never remove or edit that verifier to admit a later scope.
const PHASE5C_SCOPE008_SNAPSHOT = 'a4d1dd919f99771bd0484d9f01517e79edc9de9e';
const PHASE5C_VERIFIER_SHA = 'd444fd3af00eea8e38ba833483ed6bc7936876001022f58ad80a94e6263bf14a';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function verifyHistoricalPhase5cPackage() {
    const git = (...args) => execFileSync('git', ['--no-replace-objects', '-c', 'core.commitGraph=false', ...args], {
        cwd: REPO_ROOT, stdio: ['ignore','pipe','pipe'], maxBuffer: 16 * 1024 * 1024, timeout: 120000,
    });
    assert.equal(git('rev-parse', PHASE5C_SCOPE008_SNAPSHOT+'^{commit}').toString().trim(), PHASE5C_SCOPE008_SNAPSHOT);
    git('merge-base', '--is-ancestor', PHASE5C_SCOPE008_SNAPSHOT, 'HEAD');
    assert.equal(sha(git('show', PHASE5C_SCOPE008_SNAPSHOT+':'+PHASE5C_VERIFIER)), PHASE5C_VERIFIER_SHA);
    const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-phase5c-snapshot-'));
    const snapshot = path.join(parent, 'repo');
    let added = false, linked = false;
    const depPath = path.join(snapshot, 'backend','node_modules');
    try {
        git('-c','core.autocrlf=false','worktree','add','--detach','--quiet',snapshot,PHASE5C_SCOPE008_SNAPSHOT);
        added = true;
        assert.equal(sha(fs.readFileSync(path.join(snapshot,PHASE5C_VERIFIER))), PHASE5C_VERIFIER_SHA);
        assert.equal(fs.existsSync(path.join(snapshot,'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json')),false);
        // The backend lock is identical at this snapshot. Reuse only the local
        // locked dependencies, never source modules or live campaign data.
        for (const file of ['backend/package.json','backend/package-lock.json']) {
            const historical = git('show', PHASE5C_SCOPE008_SNAPSHOT+':'+file);
            assert.deepEqual(historical,git('show','HEAD:'+file),file);
            // These package JSON files have normal checkout EOL semantics.
            const lf = root => fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r\n','\n');
            assert.equal(lf(snapshot),lf(REPO_ROOT),file);
        }
        fs.symlinkSync(path.join(REPO_ROOT,'backend','node_modules'),depPath,'junction');
        linked = true;
        const output = execFileSync(process.execPath, [path.join(snapshot,PHASE5C_VERIFIER)], {
            cwd: snapshot, encoding:'utf8', stdio:['ignore','pipe','pipe'], maxBuffer:16*1024*1024, timeout:120000,
        });
        return JSON.parse(output);
    } finally {
        // Remove only the test-owned junction, then the isolated Git checkout.
        if (linked) fs.unlinkSync(depPath);
        if (added) git('worktree','remove','--force',snapshot);
        fs.rmSync(parent,{recursive:true,force:true});
    }
}
function verifyLiveScope009() {
    const git = (...args) => execFileSync('git', ['--no-replace-objects','-c','core.commitGraph=false',...args], {
        cwd:REPO_ROOT,stdio:['ignore','pipe','pipe'],maxBuffer:16*1024*1024,
    });
    // The accepted Scope-009 adoption and base-move are separate from that
    // historical package. The live loader independently checks immutable pins,
    // reviewed evidence, authority scope and the selected accepted Git base.
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE,'74af4ae876120e995cf869c94bcddac5d2725d35');
    git('merge-base','--is-ancestor',V3_DOMAIN_AUTHORITY_V2_BASE,'HEAD');
    const names = fs.readdirSync(path.join(REPO_ROOT,'docs/planning/adoption/v2'))
        .filter(name=>/^AUTHORITY_V2\.scope-\d{3}\.json$/.test(name)).sort();
    assert.deepEqual(names,V2_SCOPE_EXTENSIONS.map(p=>path.basename(p.path)).sort());
    const pin = V2_SCOPE_EXTENSIONS.find(p=>p.path.endsWith('AUTHORITY_V2.scope-009.json'));
    assert.equal(pin?.sha256,'cfe4d98fc76427ac30ff4e6e0967413b97e69ab946ebf47fb0171f6aae4c670b');
    // AUTHORITY_V2 pins bind LF-normalized JSON (not FULL_FILE_BYTES).
    const bytes = Buffer.from(fs.readFileSync(path.join(REPO_ROOT,pin.path),'utf8').replaceAll('\r\n','\n'),'utf8');
    assert.equal(sha(bytes),pin.sha256);
    assert.deepEqual(bytes,git('show',V3_DOMAIN_AUTHORITY_V2_BASE+':'+pin.path));
    const capability = loadPublishedDomainAuthority(REPO_ROOT);
    assert.ok(capability,'live Scope-009 authority');
    const active = activeDecisions(capability);
    const newKeys = [
        'MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC','MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS',
        'MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED',
        'MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR',
        'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01','MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-PEER-01',
        'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-CLEANROOM-01','MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-NEGCTRL-01',
        'MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01','MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01',
        'MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01',
    ];
    assert.deepEqual(JSON.parse(bytes).contracts.flatMap(c=>c.decisions.map(d=>c.contractId+'#'+d)).sort(),[...newKeys].sort());
    for (const key of newKeys) assert.ok(active.has(key),key);
    assert.equal(active.size,86);
}


const SIM_ALL_SCOPE006 = Object.freeze({
    d1Brightness: true,
    d3UnanimousLoc: true,
    d3AllTuHoa: true,
    sp01Marker: true,
    d2p7NonGatingPreface: true,
    d2p8CompleteEvidence: true,
    d2p3AllowedReadings: true,
    d2Struct: true,
    d5VcdBorrowing: true,
    ext01Than: true,
    ext07Direction: true,
    d2p5ConventionAssignment: Object.freeze({
        'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh',
    }),
});

function prepChart(birthInput, provenance = ENGINE_PROVENANCE) {
    const { normalizedChart } = castLocalChart(birthInput);
    const prep = prepareFormationChart({ chart: normalizedChart, provenance });
    assert.equal(prep.valid, true, JSON.stringify(prep.errors));
    return { chart: normalizedChart, handle: prep.handle };
}

test('Req 1: leaves.js closes stars_in_zone, flank_split, flank_any, cluster, and star_on_branch D-3 bypass for all tu_hoa starIds', () => {
    assert.deepEqual([...TU_HOA_STAR_IDS].sort(), ['hoa_khoa', 'hoa_ky', 'hoa_loc', 'hoa_quyen']);
    const { handle, chart } = prepChart({ year: 1970, month: 1, day: 15, hour: 8, gender: 1 });
    const prepRec = { chart, known: () => true, markersKnown: true };

    for (const hua of TU_HOA_STAR_IDS) {
        for (const tree of [
            { op: 'stars_in_zone', target: 'menh', starIds: [hua], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
            { op: 'flank_split', target: 'menh', starIds: [hua, 'loc_ton'] },
            { op: 'flank_any', target: 'menh', starIds: [hua] },
            { op: 'cluster', target: 'menh', starIds: [hua], at: 'target', min: 1, setRef: 'test' },
            { op: 'star_on_branch', starIds: [hua], branches: ['Tý'] },
        ]) {
            const res = evaluateFormationTree(tree, prepRec, {});
            assert.equal(res.status, 'UNRESOLVED', `${tree.op}:${hua}`);
            assert.ok(res.blocked.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa'), `${tree.op}:${hua}`);
        }
    }

    // Non-tu_hoa stars_in_zone continues evaluating normally
    const tvPos = evaluateFormationTree(
        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
        prepRec,
        {},
    );
    assert.ok(tvPos.status === 'MATCH' || tvPos.status === 'NO_MATCH');

    // Core evaluateFormation fails closed on synthetic definition attempting stars_in_zone(['hoa_loc'])
    const synDef = {
        definitionId: 'SYN-BYPASS-01',
        formationId: 'synthetic_bypass',
        name: 'synthetic_bypass',
        usage: 'synthetic_test_fixture',
        anchors: ['menh'],
        qualifiers: [],
        grades: [],
        unencodedClauses: [],
        readings: [{
            readingId: 'R1',
            origin: 'SYNTHETIC',
            evidenceRef: 'synthetic',
            condition: { op: 'stars_in_zone', target: 'menh', starIds: ['hoa_loc'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
            exclusion: null,
        }],
    };
    const r = evaluateFormation('SYN-BYPASS-01', handle, { definitions: [synDef], sources: new Map() });
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa'));
});

test('Req 2: 5-profile D3_PROFILE_ORDER unanimity enforced across tu_hoa, tu_hoa_on_star, one_per_palace, and stars_in_zone hoa_* (disputed Canh/Tan/Nham fail closed)', () => {
    const readinessSrc = fs.readFileSync(
        path.join(REPO_ROOT, 'backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js'),
        'utf8',
    );
    assert.equal(readinessSrc.includes('DEFAULT_ENGINE_HUA_CARRIERS'), false);

    // Disputed cells: Canh (1970) Khoa & Ky, Tan (1971) Quyen, Nham (1972) Khoa
    const cCanh = prepChart({ year: 1970, month: 6, day: 15, hour: 8, gender: 1 });
    const cTan = prepChart({ year: 1971, month: 6, day: 15, hour: 8, gender: 1 });
    const cNham = prepChart({ year: 1972, month: 6, day: 15, hour: 8, gender: 1 });
    const optsAllD3 = { d3AllTuHoaUnanimousActive: true, d3TuHoaActive: true };

    for (const [label, ch, slot] of [
        ['Canh Khoa', cCanh, 'hoa_khoa'],
        ['Canh Ky', cCanh, 'hoa_ky'],
        ['Tan Quyen', cTan, 'hoa_quyen'],
        ['Nham Khoa', cNham, 'hoa_khoa'],
    ]) {
        const carrierRes = resolveD3FiveProfileUnanimousCarrier(slot, ch.chart, optsAllD3, '$');
        assert.equal(carrierRes.ok, false, label);
        assert.equal(carrierRes.reasonCode, 'D3_PROFILE_DISAGREEMENT', label);

        for (const node of [
            { op: 'tu_hoa', starIds: [slot], target: 'menh', at: 'tam_phuong_tu_chinh' },
            { op: 'tu_hoa_on_star', huaId: slot, target: 'menh', at: 'tam_phuong_tu_chinh' },
            { op: 'one_per_palace', palaces: ['menh', 'tai_bach'], starIds: [slot, 'loc_ton'] },
            { op: 'stars_in_zone', target: 'menh', starIds: [slot], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
        ]) {
            const evalRes = evaluateExtAstTree(node, ch.handle, optsAllD3);
            assert.equal(evalRes.status, 'UNRESOLVED', `${label}:${node.op}`);
            assert.equal(evalRes.reasonCode, 'D3_PROFILE_DISAGREEMENT', `${label}:${node.op}`);
        }
    }

    // Without S6-D3-NATAL (closed default), tu_hoa_on_star and non-loc fail closed
    assert.equal(
        evaluateExtAstTree({ op: 'tu_hoa_on_star', huaId: 'hoa_quyen', target: 'menh' }, cNham.handle).reasonCode,
        'BLOCKED_OPERAND:tu_hoa',
    );
});

test('Req 3: scope006FormationReadiness enforces d2p3AllowedReadings, d2p5ConventionAssignment, ext07Direction, holds, and dingfu-03 roster alignment', () => {
    // 1. dingfu-03 roster entry is aligned to D2P-3 and Scope-006 keys (no bare-Loc placeholder)
    const df3 = FORMATION_READINESS_ROSTER.find((r) => r.formationId === 'dingfu-03');
    assert.deepEqual(df3.scope005BlockingHolds, ['D2P-3']);
    assert.ok(df3.blockingContracts.includes('MDC-SCOPE006-FORM/2#S6-D2P3-EXT'));
    assert.ok(df3.blockingContracts.includes('MDC-SCOPE006-FORM/2#S6-D2P8-OPS'));
    assert.equal(df3.editorialReviewStatus, 'WITHHELD_AI_NO_DECISION');

    // 2. CONV-CHIEU-ZONE (combo_54) & CONV-HOP-CHIEU-ZONE (combo_59) stay fail-closed even if injected into conventionAssignment / d2p5ConventionAssignment
    // 1970-01-01 h=2 -> thien_phu @ menh/quan_loc with bright match so CONV-CHIEU-ZONE is decisive.
    const c54Chart = prepChart({ year: 1970, month: 1, day: 1, hour: 2, gender: 1 }).handle;
    const c54Sim = evaluateScope006FormationReadiness('combo_54', c54Chart, {
        simulatedScope006Gates: {
            ...SIM_ALL_SCOPE006,
            d2p5ConventionAssignment: { 'CONV-CHIEU-ZONE': 'aspect', 'CONV-HOP-CHIEU-ZONE': 'tam_phuong_tu_chinh' },
            conventionAssignment: { 'CONV-CHIEU-ZONE': 'aspect', 'CONV-HOP-CHIEU-ZONE': 'tam_phuong_tu_chinh' },
        },
    });
    assert.equal(c54Sim.structuralStatus, 'UNRESOLVED');
    assert.ok(c54Sim.reasonCodes.includes('CONVENTION_UNAPPROVED:CONV-CHIEU-ZONE'));

    // 3. ext07Direction: false keeps dingfu-02 EXT-07 route blocked
    const df2Pos = prepChart({ year: 1970, month: 3, day: 15, hour: 8, gender: 1 }).handle;
    const df2NoExt07 = evaluateScope006FormationReadiness('dingfu-02', df2Pos, {
        simulatedScope006Gates: { ...SIM_ALL_SCOPE006, ext07Direction: false },
    });
    assert.notEqual(df2NoExt07.structuralStatus, 'APPLIES');

    // 4. d2p3AllowedReadings: false prevents silent APPLIES on disputed dual-profile dinggui-25
    const dg25Pos = prepChart({ year: 1970, month: 1, day: 15, hour: 8, gender: 1 }).handle;
    const dg25Held = evaluateScope006FormationReadiness('dinggui-25', dg25Pos, {
        simulatedScope006Gates: { ...SIM_ALL_SCOPE006, d2p3AllowedReadings: false },
    });
    assert.notEqual(dg25Held.structuralStatus, 'APPLIES');

    // 5. ADV-1 & ADV-2 regression checks: simulated one_per_palace with tu_hoa checks co-resident branch rejection & incomplete star inventory; simulated than+hoa_loc succeeds when ext01Than: true
    // 1970-01-15 h=0 has Mệnh==Thân (branchId 2); combo_16 simulated with menh+than+tai_bach cannot place 3 distinct stars across 2 branches
    const coResMenhThan = prepChart({ year: 1970, month: 1, day: 15, hour: 0, gender: 1 }).handle;
    const c16CoRes = evaluateScope006FormationReadiness('combo_16', coResMenhThan, {
        simulatedScope006Gates: { ...SIM_ALL_SCOPE006, d3AllTuHoa: true, d2p3AllowedReadings: true },
    });
    assert.ok(['DOES_NOT_APPLY', 'UNRESOLVED'].includes(c16CoRes.structuralStatus));
    // Partial synthetic chart with incomplete star inventory on simulated one_per_palace returns UNRESOLVED
    const partialChart = structuredClone(castLocalChart({ year: 1988, month: 5, day: 15, hour: 4, gender: 1 }).normalizedChart);
    partialChart.palaces = partialChart.palaces.map((p) => ({ ...p, stars: [] }));
    partialChart.byStarId = {};
    const partialPrep = prepareFormationChart({ chart: partialChart, provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: [] } });
    assert.equal(partialPrep.valid, true, JSON.stringify(partialPrep.errors));
    const c16Incomplete = evaluateScope006FormationReadiness('combo_16', partialPrep.handle, {
        simulatedScope006Gates: { ...SIM_ALL_SCOPE006, d3AllTuHoa: true, d2p3AllowedReadings: true },
    });
    assert.equal(c16Incomplete.structuralStatus, 'UNRESOLVED');
    assert.ok(c16Incomplete.reasonCodes.includes('STAR_PLACEMENT_MISSING'));
});

test('Req 4: MDC-SCOPE006-FORM/2 INERT registration in contracts.js and exact (definitionId, definitionDigestV1) Cat-B/Cat-C allowlists in d2FormationAuthority.js', () => {
    const scope006Contract = CONTRACTS.find((c) => c.id === 'MDC-SCOPE006-FORM/2');
    assert.ok(scope006Contract);
    assert.equal(CONTRACTS.some((c) => c.id === 'MDC-SCOPE006-FORM/1'), false);
    assert.equal(Object.keys(SCOPE006_DEFINITION_PROFILES).length, 29);
    assert.equal(SCOPE006_DECISION_KEYS.length, 8);
    for (const k of SCOPE006_DECISION_KEYS) {
        assert.ok(ALL_DECISION_KEYS.includes(k), `Missing ${k}`);
    }
    const pinsV2Raw = fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'), 'utf8');
    assert.equal(pinsV2Raw.includes('MDC-SCOPE006-FORM'), false);
    assert.equal(V2_SCOPE_EXTENSIONS.some((s) => String(s?.path ?? s).includes('scope-006') || String(s?.path ?? s).includes('SCOPE006')), true);

    // Every Scope-006 key remains unauthorized under null/spoofed authority
    const def57 = FORMATION_DEFINITIONS_PHASE5B_MING_W1.find((d) => d.definitionId === 'W3-W1-COMBO_57');
    for (const k of SCOPE006_DECISION_KEYS) {
        assert.equal(isScope006CapabilityAuthorized(k, def57, null, { markersKnown: true }), false);
        assert.equal(isScope006CapabilityAuthorized(k, def57, { decisions: new Set([k]), adopted: true }, { markersKnown: true }), false);
    }

    // Strict Category-B (15) vs Category-C (14) separation in v2 allowlists and evaluateScope006GatePolicy
    const def15 = FORMATION_DEFINITIONS_W1_EXT_33.find((d) => d.definitionId === 'W3-GATED-01-COMBO_15');
    assert.equal(Object.hasOwn(SCOPE006_V2_KEY_ALLOWLISTS[DK.S6_D3_NATAL], 'W3-GATED-01-COMBO_15'), false);
    assert.ok(Object.hasOwn(SCOPE006_V2_SUBSTANTIVE_OWNER_GATED[DK.S6_D3_NATAL], 'W3-GATED-01-COMBO_15'));
    const catCPolicyNoOwner = evaluateScope006GatePolicy({
        definition: def15,
        activeV2Keys: [DK.S6_D2P3_EXT, DK.S6_D2P8_OPS, DK.S6_D3_NATAL],
        activeSubstantiveOwnerDecisions: [],
        markersKnown: true,
    });
    assert.equal(catCPolicyNoOwner.authorized, false);
    const catCPolicyWithOwner = evaluateScope006GatePolicy({
        definition: def15,
        activeV2Keys: [DK.S6_D2P3_EXT, DK.S6_D2P8_OPS, DK.S6_D3_NATAL],
        activeSubstantiveOwnerDecisions: ['OD-S6-MULTI-SCHOOL-CONTESTED-01'],
        markersKnown: true,
    });
    assert.equal(catCPolicyWithOwner.authorized, true);

    // Hard fail-closed invariants in evaluateScope006AuthorityGates
    const gatesCheck = evaluateScope006AuthorityGates({
        definition: def57,
        authority: null,
        markersKnown: false,
        brContest: true,
        nonMenhBrightness: true,
        hasBreakingOrBeneficUndefinedSet: true,
        isD5TuTuc: true,
        conventions: ['CONV-CHIEU-ZONE', 'CONV-HOP-CHIEU-ZONE'],
    });
    assert.equal(gatesCheck.authorized, false);
    assert.equal(gatesCheck.publication, 'WITHHELD');
    assert.equal(gatesCheck.interpretationAllowed, false);
    assert.ok(gatesCheck.failClosedReasons.includes('CONVENTION_PERMANENTLY_UNAPPROVED:CONV-CHIEU-ZONE'));
    assert.ok(gatesCheck.failClosedReasons.includes('CONVENTION_PERMANENTLY_UNAPPROVED:CONV-HOP-CHIEU-ZONE'));
    assert.ok(gatesCheck.failClosedReasons.includes('UNDEFINED_SET_BREAKING_OR_BENEFIC_BLOCKED'));
    assert.ok(gatesCheck.failClosedReasons.includes('BR_CONTEST_UNRESOLVED'));
    assert.ok(gatesCheck.failClosedReasons.includes('NON_MENH_BRIGHTNESS_BLOCKED'));
    assert.ok(gatesCheck.failClosedReasons.includes('MARKERS_KNOWN_FALSE'));
    assert.ok(gatesCheck.failClosedReasons.includes('D5_TU_TUC_OUT_OF_SCOPE'));

    // Tampering a definition changes its digest and fails exact allowlist match
    const tampered = { ...def57, anchors: ['menh', 'tai_bach'] };
    assert.notEqual(definitionDigestV1(tampered), SCOPE006_KEY_ALLOWLISTS[DK.S6_D3_NATAL]['W3-W1-COMBO_57']);
});

test('Req 5: definitions.js and catalogW1Ext.js enforce audited EXT-01/04/07/08, reject offset 0, and fail closed BLOCKED_OPERAND on unlisted ops/extensions', () => {
    assert.deepEqual([...AUDITED_EXTENSION_KEYS], ['EXT-01', 'EXT-04', 'EXT-07', 'EXT-08']);
    assert.deepEqual([...AUDITED_EXT_OPS], ['birth_stem', 'relative_offset_branch', 'tu_hoa_on_star']);

    const makeSyn = (cond, anchors = ['menh']) => ({
        definitionId: 'SYN-EXT-CHECK',
        formationId: 'synthetic_ext_check',
        name: 'synthetic_ext_check',
        usage: 'synthetic_test_fixture',
        anchors,
        qualifiers: [],
        grades: [],
        unencodedClauses: [],
        readings: [{ readingId: 'R1', origin: 'SYNTHETIC', evidenceRef: 'syn', condition: cond, exclusion: null }],
    });

    // Audited ops validate
    assert.equal(validateFormationDefinition(makeSyn({ op: 'birth_stem', stems: ['Bính', 'Mậu'], mode: 'exclude' })).valid, true);
    assert.equal(validateFormationDefinition(makeSyn({ op: 'relative_offset_branch', target: 'than', starIds: ['loc_ton'], offset: 1, quantifier: 'all' }, ['than'])).valid, true);
    assert.equal(validateFormationDefinition(makeSyn({ op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: 'tu_vi', target: 'menh', at: 'tam_phuong_tu_chinh' })).valid, true);

    // Offset 0, out-of-range, and unlisted extension ops fail schema validation
    assert.equal(validateFormationDefinition(makeSyn({ op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: 0 })).valid, false);
    assert.equal(validateFormationDefinition(makeSyn({ op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: 12 })).valid, false);
    assert.equal(validateFormationDefinition(makeSyn({ op: 'sole_major', target: 'menh', starId: 'tu_vi' })).valid, false);
    assert.equal(validateFormationDefinition(makeSyn({ op: 'unlisted_ext_op', target: 'menh' })).valid, false);

    // catalogW1Ext.js runtime enforcement: than gated closed on S6-D2P8-OPS, offset 0 rejected, unlisted op/ext -> BLOCKED_OPERAND
    // 1970-03-05 h=4 is DINGPIN-05-POS-1 (Liem Trinh at Menh, Vu Khuc at Than)
    const ch = prepChart({ year: 1970, month: 3, day: 5, hour: 4, gender: 1 }).handle;
    const thanDirect = evaluateExtAstTree({ op: 'stars_in_zone', target: 'than', starIds: ['tu_vi'], at: 'tam_phuong_tu_chinh', quantifier: 'any' }, ch);
    assert.equal(thanDirect.status, 'UNRESOLVED');
    assert.equal(thanDirect.reasonCode, 'BLOCKED_OPERAND:than');
    const thanClosed = evaluateW1ExtFormation('dingpin-05', ch);
    assert.equal(thanClosed.status, 'UNRESOLVED');
    assert.ok(thanClosed.reasonCodes.includes('BLOCKED_OPERAND:than'));
    const thanOpen = evaluateW1ExtFormation('dingpin-05', ch, { ext01ThanActive: true });
    assert.equal(thanOpen.status, 'APPLIES');

    const offsetZero = evaluateExtAstTree({ op: 'relative_offset_branch', target: 'menh', starIds: ['tu_vi'], offset: 0 }, ch);
    assert.equal(offsetZero.status, 'UNRESOLVED');
    assert.equal(offsetZero.reasonCode, 'INVALID_OFFSET');

    const unlistedOp = evaluateExtAstTree({ op: 'unlisted_ext_op', target: 'menh' }, ch);
    assert.equal(unlistedOp.status, 'UNRESOLVED');
    assert.equal(unlistedOp.reasonCode, 'BLOCKED_OPERAND:unlisted_ext_op');

    const unlistedExtKey = evaluateW1ExtFormation('dingpin-05', ch, { extensionKey: 'EXT-99-unlisted' });
    assert.equal(unlistedExtKey.status, 'UNRESOLVED');
    assert.ok(unlistedExtKey.reasonCodes.includes('BLOCKED_OPERAND:EXT-99-unlisted'));
});

test('Req 6: v3ChartReadings includes legitimately released & authorized phu_tinh/tu_hoa peer formations while keeping formations/synthesis withheld and parity intact', () => {
    // 1. Default runtime parity on 1993-03-10 h=12
    const baselineInput = { day: 10, month: 3, year: 1993, hour: 12, gender: 1 };
    const baseOut = releasedChartReadings(baselineInput, defaultV3Release);
    assert.equal(baseOut.availability, 'released');
    assert.deepEqual(baseOut.formations, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.deepEqual(baseOut.synthesis, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.equal(normalizeChartReadings(baseOut).status, 'available');

    // 2. Controlled runtime with an authorized phu_tinh + tu_hoa formation_peer record
    // Real W3-PURE-02-XUONG_KHUC_GIAP_MENH positive chart: 1984-11-15 h=8 (menh='5', van_xuong='4', van_khuc='6')
    const peerInput = { day: 15, month: 11, year: 1984, hour: 8, gender: 1 };
    const peerBody = {
        schema: 'b3.v3-public-interpretations/2',
        availability: 'released',
        undetermined: false,
        interpretations: [{
            starId: 'van_xuong',
            palace: 'menh',
            cohostStarIds: ['van_khuc'],
            polarity: 'favourable',
            paragraphs: ['SYNTHETIC phu_tinh peer formation test paragraph.'],
            conditionVi: 'SYNTHETIC điều kiện.',
            exclusionVi: 'SYNTHETIC loại trừ.',
            cautionVi: 'SYNTHETIC lưu ý.',
            sourceExplanationVi: 'SYNTHETIC diễn giải nguồn.',
            relationNoticeVi: 'SYNTHETIC quan hệ.',
            attributionVi: 'SYNTHETIC trích dẫn.',
            sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi.',
            applicability: 'APPLIES',
            provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE },
            regime: 'formation_peer',
            formationName: 'SYNTHETIC Xương Khúc Giáp Mệnh',
            peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
        }],
    };
    const { normalizedChart } = castLocalChart({ year: 1984, month: 11, day: 15, hour: 8, gender: 1 });
    const xuongPalace = normalizedChart.palaces.find((p) => p.stars.some((s) => s.starId === 'van_xuong')).functionId;
    const hoaQuyenPalace = normalizedChart.palaces.find((p) => p.stars.some((s) => s.starId === 'hoa_quyen')).functionId;
    const runtimeWithExactPalaces = Object.freeze({
        releasedCount: () => 2,
        authorizedFormationSelections: () => Object.freeze([
            Object.freeze({ starId: 'van_xuong', palaceId: xuongPalace }),
            Object.freeze({ starId: 'hoa_quyen', palaceId: hoaQuyenPalace }),
        ]),
        interpretCast: (_cast, _cert, sel) => {
            if ((sel.starId === 'van_xuong' && sel.palaceId === xuongPalace) || (sel.starId === 'hoa_quyen' && sel.palaceId === hoaQuyenPalace)) {
                return { ...peerBody, selection: sel, interpretations: [{ ...peerBody.interpretations[0], starId: sel.starId, palace: sel.palaceId }] };
            }
            return { schema: 'b3.v3-public-interpretations/2', availability: 'no_applicable', selection: sel, interpretations: [], undetermined: false };
        },
        interpret: (_inp, sel) => ({ schema: 'b3.v3-public-interpretations/2', availability: 'no_applicable', selection: sel, interpretations: [], undetermined: false }),
    });
    const matchedPeerOut = releasedChartReadings(peerInput, runtimeWithExactPalaces);
    assert.equal(matchedPeerOut.availability, 'released');
    assert.deepEqual(matchedPeerOut.formations, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.deepEqual(matchedPeerOut.synthesis, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.ok(Buffer.byteLength(JSON.stringify(matchedPeerOut)) <= 256 * 1024);
    const allReadings = matchedPeerOut.palaces.flatMap((p) => p.readings);
    assert.ok(allReadings.some((r) => r.selection.starId === 'van_xuong' && r.availability === 'released'));
    assert.ok(allReadings.some((r) => r.selection.starId === 'hoa_quyen' && r.availability === 'released'));
    assert.equal(normalizeChartReadings(matchedPeerOut).status, 'available');

    // Verify createV3Interpreter exposes authorizedFormationSelections ONLY for formation records
    const synthInterp = createV3Interpreter([]);
    assert.deepEqual(synthInterp.authorizedFormationSelections(), []);
});

test('Req 7: 5+5 formation fixes, preserved FD-P57/FD-P58, Ming W1 combo_57/combo_58, directional dinggui-08, combo_45 markersKnown, and Phase 5B packet verify', () => {
    // 1. FD-P57 untouched as unsourced_peer
    const fd57 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-P57');
    assert.equal(fd57.usage, 'unsourced_peer');

    // 2. dinggui-08 +1 and -1 directional EXT-07 proven on real ENGINE_CAST charts while CW-62 holds UNRESOLVED
    const optsExt = { d3AllTuHoaUnanimousActive: true, d3TuHoaActive: true, ext01ThanActive: true };
    const cw62 = prepChart({ year: 1960, month: 1, day: 4, hour: 16, gender: 1 }).handle;
    const ccwMinus1 = prepChart({ year: 1961, month: 11, day: 4, hour: 22, gender: 1 }).handle;
    const dgPlus = evaluateW1ExtFormation('W3-DISP-22-DINGGUI_08', cw62, optsExt);
    const dgMinus = evaluateW1ExtFormation('W3-DISP-22-DINGGUI_08', ccwMinus1, optsExt);
    assert.equal(dgPlus.profileResults.W1_QUANSHU_MA_AN_MENH_PLUS1.status, 'APPLIES');
    assert.equal(dgPlus.profileResults.W1_QUANSHU_MA_AN_MENH_MINUS1.status, 'DOES_NOT_APPLY');
    assert.equal(dgPlus.status, 'UNRESOLVED');
    assert.ok(dgPlus.reasonCodes.includes('CW62_OWNER_ADJUDICATION_REQUIRED'));
    assert.equal(dgMinus.profileResults.W1_QUANSHU_MA_AN_MENH_MINUS1.status, 'APPLIES');
    assert.equal(dgMinus.profileResults.W1_QUANSHU_MA_AN_MENH_PLUS1.status, 'DOES_NOT_APPLY');
    assert.equal(dgMinus.status, 'UNRESOLVED');

    // 3. combo_45 includes menh anchor and fails closed when markersKnown === false
    const c45Def = FORMATION_DEFINITIONS_W1_EXT_33.find((d) => d.definitionId === 'W3-GATED-03-COMBO_45');
    assert.deepEqual(c45Def.anchors, ['tat_ach', 'menh']);
    const { chart: c45Chart } = prepChart({ year: 1984, month: 6, day: 7, hour: 1, gender: 1 });
    const partialNoMarkers = prepareFormationChart({
        chart: c45Chart,
        provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: ['thai_duong', 'thai_am', 'dia_khong'], markersCast: false },
    });
    assert.equal(partialNoMarkers.valid, true);
    const c45NoMarkers = evaluateScope006FormationReadiness('combo_45', partialNoMarkers.handle, { simulatedScope006Gates: SIM_ALL_SCOPE006 });
    if (c45NoMarkers.structuralStatus !== 'DOES_NOT_APPLY') {
        assert.equal(c45NoMarkers.structuralStatus, 'UNRESOLVED');
    }

    // 4. dingfu-02 anchors: ['menh', 'tai_bach'] & CONTESTED winner: null
    const df2Def = FORMATION_DEFINITIONS_W1_EXT_33.find((d) => d.definitionId === 'W3-DISP-24-DINGFU_02');
    assert.deepEqual(df2Def.anchors, ['menh', 'tai_bach']);

    // 5. Phase 5B remains live. Phase 5C's exact historical Scope-008
    // verifier runs against its own accepted commit, not the evolved live tree.
    const pktRes = verifyPhase5bRemediationPacket();
    assert.equal(pktRes.ok, true);
    assert.equal(verifyHistoricalPhase5cPackage().ok, true);
    verifyLiveScope009();
});

test('Req 8 (F03): Scope-006 v1/v2 contract key wiring, 29-definition profiles, pure evaluateScope006GatePolicy, and fail-closed authority gates', () => {
    // 1. d245Contracts Scope-006 key lists and pure filterV2StagedKeys
    assert.deepEqual(SCOPE006_KEY_SUFFIXES, [
        'S6-D2P3-EXT', 'S6-D2P5-HOIHOP', 'S6-D2P7-PREFACE', 'S6-D2P8-OPS',
        'S6-D1-MENH', 'S6-D3-NATAL', 'S6-SP01-KONG', 'S6-EXT07-OFFSET',
    ]);
    assert.equal(SCOPE006_V1_KEYS.length, 8);
    assert.equal(SCOPE006_V2_KEYS.length, 8);
    assert.equal(SCOPE006_STAGED_KEYS.length, 16);
    assert.deepEqual(SCOPE006_V1_DECISION_KEYS, SCOPE006_V1_KEYS);
    assert.deepEqual(SCOPE006_V2_DECISION_KEYS, SCOPE006_V2_KEYS);
    assert.deepEqual(SCOPE006_DECISION_KEYS, SCOPE006_V2_KEYS);
    assert.deepEqual(SCOPE006_SUPPORTED_CONTRACT_VERSIONS, [1, 2]);

    for (const s of SCOPE006_KEY_SUFFIXES) {
        const k1 = resolveScope006DecisionKey(s, 1);
        const k2 = resolveScope006DecisionKey(s, 2);
        assert.equal(resolveScope006DecisionKey(s), k2);
        assert.equal(k1, `MDC-SCOPE006-FORM/1#${s}`);
        assert.equal(k2, `MDC-SCOPE006-FORM/2#${s}`);
        assert.deepEqual(parseScope006DecisionKey(k1), { contractVersion: 1, suffix: s });
        assert.deepEqual(parseScope006DecisionKey(k2), { contractVersion: 2, suffix: s });
    }
    assert.equal(resolveScope006DecisionKey('S6-UNKNOWN', 1), null);
    assert.equal(resolveScope006DecisionKey('S6-D2P3-EXT', 3), null);
    assert.equal(resolveScope006DecisionKey('S6-D2P3-EXT', '1'), null);
    assert.equal(parseScope006DecisionKey('MDC-SCOPE006-FORM/3#S6-D2P3-EXT'), null);
    assert.equal(parseScope006DecisionKey('MDC-SCOPE006-FORM/01#S6-D2P3-EXT'), null);
    assert.equal(parseScope006DecisionKey('MDC-D2/1#D2-STRUCT'), null);

    // filterV2StagedKeys rejects non-Set, inherited properties, and non-V2 lanes; accepts V2 Scope-006 /1 and /2 keys
    const protoLanes = Object.create({ [SCOPE006_V2_KEYS[0]]: DECISION_LANES.V2 });
    assert.equal(filterV2StagedKeys(new Set([SCOPE006_V2_KEYS[0]]), protoLanes).size, 0);
    assert.equal(filterV2StagedKeys([SCOPE006_V2_KEYS[0]], { [SCOPE006_V2_KEYS[0]]: DECISION_LANES.V2 }).size, 0);
    assert.equal(filterV2StagedKeys(new Set([SCOPE006_V2_KEYS[0]]), null).size, 0);
    const mixedLanes = {
        [SCOPE006_V1_KEYS[0]]: DECISION_LANES.V1,
        [SCOPE006_V2_KEYS[0]]: DECISION_LANES.V2,
        [SCOPE006_V2_KEYS[3]]: DECISION_LANES.V2,
    };
    const filtered = filterV2StagedKeys(new Set([SCOPE006_V1_KEYS[0], SCOPE006_V2_KEYS[0], SCOPE006_V2_KEYS[3]]), mixedLanes);
    assert.deepEqual([...filtered].sort(), [SCOPE006_V2_KEYS[0], SCOPE006_V2_KEYS[3]].sort());
    assert.equal(v2ActiveStagedKeys(null).size, 0);

    // 2. All 29 Scope-006 profiles match live catalog definitions & digests
    const defsById = new Map();
    for (const d of [
        ...TRUSTED_FORMATION_DEFINITIONS,
        ...FORMATION_DEFINITIONS_W1_PURE_7,
        ...FORMATION_DEFINITIONS_W1_EXT_33,
        ...FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    ]) {
        defsById.set(d.definitionId, d);
    }
    const profiles = Object.values(SCOPE006_DEFINITION_PROFILES);
    assert.equal(profiles.length, 29);
    const catB = profiles.filter((p) => p.category === 'CATEGORY_B_DELEGATED');
    const catC = profiles.filter((p) => p.category === 'CATEGORY_C_SUBSTANTIVE_OWNER');
    assert.equal(catB.length, 15);
    assert.equal(catC.length, 14);
    assert.ok(catB.every((p) => p.requiredSubstantiveOwnerDecisions.length === 0 && p.allowlisted === true));
    assert.ok(catC.every((p) => p.requiredSubstantiveOwnerDecisions.length > 0));
    assert.deepEqual(profiles.filter((p) => p.allowlisted === false).map((p) => p.definitionId), ['W3-DISP-22-DINGGUI_08']);

    for (const p of profiles) {
        const def = defsById.get(p.definitionId);
        assert.ok(def, `Missing live definition ${p.definitionId}`);
        assert.equal(def.formationId, p.formationId, p.definitionId);
        const { definitionDigestV1: _omit, ...core } = def;
        assert.equal(definitionDigestV1(core), p.definitionDigestV1, p.definitionId);
    }

    // Delegated allowlists (/1 and /2) strictly cover the 15 Category-B definitions (zero Category-C entries mixed in)
    for (const s of SCOPE006_KEY_SUFFIXES) {
        const k1 = resolveScope006DecisionKey(s, 1);
        const k2 = resolveScope006DecisionKey(s, 2);
        for (const p of catC) {
            assert.equal(Object.hasOwn(SCOPE006_V1_KEY_ALLOWLISTS[k1], p.definitionId), false);
            assert.equal(Object.hasOwn(SCOPE006_V2_KEY_ALLOWLISTS[k2], p.definitionId), false);
            assert.equal(Object.hasOwn(SCOPE006_KEY_ALLOWLISTS[k2], p.definitionId), false);
        }
        assert.equal(Object.hasOwn(SCOPE006_V1_KEY_ALLOWLISTS[k1], 'W3-DISP-22-DINGGUI_08'), false);
        assert.equal(Object.hasOwn(SCOPE006_V2_KEY_ALLOWLISTS[k2], 'W3-DISP-22-DINGGUI_08'), false);
        assert.deepEqual(SCOPE006_V1_KEY_ALLOWLISTS[k1], SCOPE006_V2_KEY_ALLOWLISTS[k2]);
    }

    // 3. Pure evaluateScope006GatePolicy enforcement
    const def57 = defsById.get('W3-W1-COMBO_57');
    const c57V2Keys = new Set([resolveScope006DecisionKey('S6-D2P8-OPS', 2), resolveScope006DecisionKey('S6-D3-NATAL', 2)]);
    const c57V1Keys = new Set([resolveScope006DecisionKey('S6-D2P8-OPS', 1), resolveScope006DecisionKey('S6-D3-NATAL', 1)]);

    const polV2Ok = evaluateScope006GatePolicy({
        definition: def57,
        activeV2Keys: c57V2Keys,
        contractVersion: 2,
        markersKnown: true,
    });
    assert.equal(polV2Ok.inertEvaluationOnly, true);
    assert.equal(polV2Ok.authorityCapabilityVerified, false);
    assert.equal(polV2Ok.authorized, true);
    assert.equal(polV2Ok.publication, 'WITHHELD');
    assert.equal(polV2Ok.interpretationAllowed, false);

    const polV1Ok = evaluateScope006GatePolicy({
        definition: def57,
        activeV2Keys: c57V1Keys,
        contractVersion: 1,
        markersKnown: true,
    });
    assert.equal(polV1Ok.authorized, true);

    // Partial unlock fails closed
    const polPartial = evaluateScope006GatePolicy({
        definition: def57,
        activeV2Keys: new Set([resolveScope006DecisionKey('S6-D2P8-OPS', 2)]),
        contractVersion: 2,
        markersKnown: true,
    });
    assert.equal(polPartial.authorized, false);
    assert.deepEqual(polPartial.missingRequiredKeys, [resolveScope006DecisionKey('S6-D3-NATAL', 2)]);

    // Cross-version mixing fails closed under both v1 and v2
    const mixedKeys = new Set([resolveScope006DecisionKey('S6-D2P8-OPS', 1), resolveScope006DecisionKey('S6-D3-NATAL', 2)]);
    assert.equal(evaluateScope006GatePolicy({ definition: def57, activeV2Keys: mixedKeys, contractVersion: 1, markersKnown: true }).authorized, false);
    assert.equal(evaluateScope006GatePolicy({ definition: def57, activeV2Keys: mixedKeys, contractVersion: 2, markersKnown: true }).authorized, false);
    const mixedWithExtra = new Set([...c57V2Keys, resolveScope006DecisionKey('S6-D2P8-OPS', 1)]);
    const polExtraMix = evaluateScope006GatePolicy({ definition: def57, activeV2Keys: mixedWithExtra, contractVersion: 2, markersKnown: true });
    assert.equal(polExtraMix.authorized, false);
    assert.equal(polExtraMix.crossVersionMixed, true);
    assert.ok(polExtraMix.failClosedReasons.includes('SCOPE006_CROSS_VERSION_MIXING'));

    // Category C requires substantive Owner decisions
    const defFd01 = defsById.get('FD-01');
    const fd01V2Keys = new Set(['S6-D2P3-EXT', 'S6-D2P7-PREFACE', 'S6-D2P8-OPS'].map((s) => resolveScope006DecisionKey(s, 2)));
    const fd01NoOwner = evaluateScope006GatePolicy({
        definition: defFd01,
        activeV2Keys: fd01V2Keys,
        contractVersion: 2,
        markersKnown: true,
    });
    assert.equal(fd01NoOwner.authorized, false);
    assert.deepEqual(fd01NoOwner.missingSubstantiveOwnerDecisions, ['OD-S6-PREFACE-BREAKERS-01']);

    const fd01WithOwner = evaluateScope006GatePolicy({
        definition: defFd01,
        activeV2Keys: fd01V2Keys,
        activeSubstantiveOwnerDecisions: new Set(['OD-S6-PREFACE-BREAKERS-01']),
        contractVersion: 2,
        markersKnown: true,
    });
    assert.equal(fd01WithOwner.authorized, true);
    assert.equal(fd01WithOwner.inertEvaluationOnly, true);
    assert.equal(fd01WithOwner.authorityCapabilityVerified, false);

    // dinggui-08 stays excluded even with all keys + OD-S6-DINGGUI08-01
    const defDg08 = defsById.get('W3-DISP-22-DINGGUI_08');
    const dg08Keys = new Set(['S6-D2P3-EXT', 'S6-D2P8-OPS', 'S6-EXT07-OFFSET'].map((s) => resolveScope006DecisionKey(s, 2)));
    const dg08Pol = evaluateScope006GatePolicy({
        definition: defDg08,
        activeV2Keys: dg08Keys,
        activeSubstantiveOwnerDecisions: new Set(['OD-S6-DINGGUI08-01']),
        contractVersion: 2,
        markersKnown: true,
    });
    assert.equal(dg08Pol.authorized, false);
    assert.equal(dg08Pol.allowlisted, false);
    assert.ok(dg08Pol.failClosedReasons.includes('DEFINITION_NOT_ALLOWLISTED'));

    // Fail-closed invariants in evaluateScope006GatePolicy
    assert.equal(evaluateScope006GatePolicy({ definition: def57, activeV2Keys: c57V2Keys, contractVersion: 2, markersKnown: false }).authorized, false);
    assert.equal(evaluateScope006GatePolicy({ definition: def57, activeV2Keys: c57V2Keys, contractVersion: 2, markersKnown: true, brContest: true }).authorized, false);
    assert.equal(evaluateScope006GatePolicy({ definition: def57, activeV2Keys: c57V2Keys, contractVersion: 2, markersKnown: true, nonMenhBrightness: true }).authorized, false);
    assert.equal(evaluateScope006GatePolicy({ definition: def57, activeV2Keys: c57V2Keys, contractVersion: 2, markersKnown: true, hasBreakingOrBeneficUndefinedSet: true }).authorized, false);
    assert.equal(evaluateScope006GatePolicy({ definition: def57, activeV2Keys: c57V2Keys, contractVersion: 2, markersKnown: true, isD5TuTuc: true }).authorized, false);
    assert.equal(evaluateScope006GatePolicy({ definition: def57, activeV2Keys: c57V2Keys, contractVersion: 2, markersKnown: true, conventions: ['CONV-CHIEU-ZONE'] }).authorized, false);
    assert.equal(evaluateScope006GatePolicy({ definition: def57, activeV2Keys: c57V2Keys, contractVersion: 2, markersKnown: true, usage: 'unsourced_peer' }).authorized, false);
    assert.equal(evaluateScope006GatePolicy({ definition: { ...def57, usage: 'capture_bound' }, activeV2Keys: c57V2Keys, contractVersion: 2, markersKnown: true }).authorized, false);
    assert.equal(evaluateScope006GatePolicy({ definition: { ...def57, anchors: ['menh', 'tai_bach'] }, activeV2Keys: c57V2Keys, contractVersion: 2, markersKnown: true }).authorized, false);

    // 4. Authority-backed gates reject caller bypass options, /1 and /2 spoofed/null capabilities, and all Category C definitions
    for (const k of [...SCOPE006_V1_DECISION_KEYS, ...SCOPE006_V2_DECISION_KEYS]) {
        assert.equal(isScope006CapabilityAuthorized(k, def57, null, { markersKnown: true, activeV2Keys: new Set([k]) }), false);
        assert.equal(isScope006CapabilityAuthorized(k, defFd01, null, { markersKnown: true, activeV2Keys: fd01V2Keys, activeSubstantiveOwnerDecisions: new Set(['OD-S6-PREFACE-BREAKERS-01']) }), false);
    }
    const bypassCheck = evaluateScope006AuthorityGates({
        definition: defFd01,
        authority: null,
        markersKnown: true,
        activeV2Keys: fd01V2Keys,
        activeSubstantiveOwnerDecisions: new Set(['OD-S6-PREFACE-BREAKERS-01']),
    });
    assert.equal(bypassCheck.authorized, false);
    assert.equal(bypassCheck.publication, 'WITHHELD');
    assert.equal(bypassCheck.interpretationAllowed, false);
    assert.equal(Object.keys(bypassCheck.perKey).length, 16);
});

test('Req 9 (WS3/BUG-5): scope006FormationReadiness reconciles exact 29-definition SCOPE006_DEFINITION_PROFILES set while preserving historical Wave-4 roster', () => {
    const profileIds = Object.keys(SCOPE006_DEFINITION_PROFILES).sort();
    assert.equal(profileIds.length, 29);

    // 1. Exact set membership between SCOPE006_V2_DEFINITION_IDS and SCOPE006_DEFINITION_PROFILES
    assert.deepEqual([...SCOPE006_V2_DEFINITION_IDS].sort(), profileIds);
    assert.equal(SCOPE006_V2_DEFINITION_ROSTER.length, 29);
    assert.deepEqual(
        SCOPE006_V2_ADDITIVE_ROSTER.map((e) => e.definitionId).sort(),
        ['FD-V05A', 'FD-V11A', 'FD-V38B', 'W3-W1-COMBO_57', 'W3-W1-COMBO_58'],
    );

    // Historical Wave-4 roster and buckets preserved intact
    assert.equal(FORMATION_READINESS_ROSTER.length, 29);
    assert.equal(BUCKET_A_FORMATION_IDS.length, 3);
    assert.equal(BUCKET_B_FORMATION_IDS.length, 21);
    assert.equal(BUCKET_C_WAVE4_FORMATION_IDS.length, 5);

    const assertLocks = (res) => {
        assert.equal(res.publication, SCOPE006_GOVERNANCE_LOCKS.publication);
        assert.equal(res.editorialRelease, SCOPE006_GOVERNANCE_LOCKS.editorialRelease);
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.scope005PublicServingAllowed, false);
        assert.equal(res.winner, null);
        assert.equal(res.scoring, 'NONE');
        assert.equal(res.netting, false);
    };

    // 2. Every single one of the 29 definitionIds in SCOPE006_DEFINITION_PROFILES resolves cleanly in evaluateScope006FormationReadiness
    const baseChart = prepChart({ year: 1970, month: 1, day: 15, hour: 8, gender: 1 }).handle;
    for (const defId of profileIds) {
        const profile = SCOPE006_DEFINITION_PROFILES[defId];
        const closed = evaluateScope006FormationReadiness(defId, baseChart);
        assert.equal(closed.ok, true, `${defId} must resolve cleanly`);
        assert.equal(closed.definitionId, defId);
        assert.equal(closed.formationId, profile.formationId);
        assert.ok(Array.isArray(closed.anchors) && closed.anchors.length > 0, `${defId} anchors`);
        assert.notEqual(closed.structuralStatus, 'NOT_EVALUABLE', `${defId} structuralStatus`);
        assert.equal(closed.readinessStatus, 'BLOCKED_SCOPE005_HOLD', `${defId} closed hold`);
        assertLocks(closed);
    }

    // Batch accepts SCOPE006_V2_DEFINITION_IDS directly while keeping default Wave-4 batch intact
    const v2Batch = evaluateScope006ReadinessBatch(baseChart, { formationIds: [...SCOPE006_V2_DEFINITION_IDS] });
    assert.equal(v2Batch.ok, true);
    assert.equal(v2Batch.results.length, 29);
    assert.deepEqual(v2Batch.results.map((r) => r.definitionId).sort(), profileIds);
    assertLocks(v2Batch);
    const wave4Batch = evaluateScope006ReadinessBatch(baseChart);
    assert.equal(wave4Batch.ok, true);
    assert.deepEqual(wave4Batch.counts, { bucketA: 3, bucketB: 21, bucketCWave4: 5, total: 29 });

    // 3. Dedicated real-chart checks for the 5 newly reconciled Scope-006 v2 definitions
    // FD-V38B (combo_38) on ADV-CE-01 1970-01-03 06h
    const advCe01 = prepChart({ year: 1970, month: 1, day: 3, hour: 6, gender: 1 }).handle;
    const v38bClosed = evaluateScope006FormationReadiness('FD-V38B', advCe01);
    assert.equal(v38bClosed.ok, true);
    assert.equal(v38bClosed.definitionId, 'FD-V38B');
    assert.equal(v38bClosed.formationId, 'combo_38');
    assert.deepEqual(v38bClosed.anchors, ['menh', 'quan_loc']);
    assert.equal(v38bClosed.conditionStatus, 'MATCH');
    assert.equal(v38bClosed.structuralStatus, 'UNRESOLVED');
    assert.equal(v38bClosed.readinessStatus, 'BLOCKED_SCOPE005_HOLD');
    // Phase 6A W9-7: FD-V38B now wires source-supported Q-19.5 breaker parity, aligning with structuralStatus UNRESOLVED / QUALIFIER_UNRESOLVED
    assert.equal(v38bClosed.dynamicLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(v38bClosed.reasonCodes.includes('VARIANT_CONFLICT_OPEN:combo_38'));
    assertLocks(v38bClosed);
    const v38bSim = evaluateScope006FormationReadiness('FD-V38B', advCe01, { simulatedScope006Gates: SIM_ALL_SCOPE006 });
    assert.equal(v38bSim.ok, true);
    assert.equal(v38bSim.definitionId, 'FD-V38B');
    assert.equal(v38bSim.conditionStatus, 'MATCH');
    assert.equal(v38bSim.structuralStatus, 'UNRESOLVED');
    assert.ok(v38bSim.reasonCodes.includes('QUALIFIER_UNRESOLVED'));
    assertLocks(v38bSim);

    // W3-W1-COMBO_58 (combo_58) on 1971-10-19 02h
    const c58Chart = prepChart({ year: 1971, month: 10, day: 19, hour: 2, gender: 1 }).handle;
    const c58Closed = evaluateScope006FormationReadiness('W3-W1-COMBO_58', c58Chart);
    assert.equal(c58Closed.ok, true);
    assert.equal(c58Closed.definitionId, 'W3-W1-COMBO_58');
    assert.equal(c58Closed.formationId, 'combo_58');
    assert.deepEqual(c58Closed.anchors, ['menh']);
    assert.equal(c58Closed.structuralStatus, 'UNRESOLVED');
    assert.equal(c58Closed.readinessStatus, 'BLOCKED_SCOPE005_HOLD');
    assert.ok(c58Closed.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa'));
    assertLocks(c58Closed);
    const c58Sim = evaluateScope006FormationReadiness('W3-W1-COMBO_58', c58Chart, { simulatedScope006Gates: SIM_ALL_SCOPE006 });
    assert.equal(c58Sim.ok, true);
    assert.equal(c58Sim.definitionId, 'W3-W1-COMBO_58');
    assert.equal(c58Sim.conditionStatus, 'MATCH');
    assert.equal(c58Sim.structuralStatus, 'UNRESOLVED');
    assert.ok(c58Sim.reasonCodes.includes('UNDEFINED_SOURCE_SET'));
    assertLocks(c58Sim);

    // FD-V05A (combo_05) on 1970-02-12 14h and 1970-01-07 18h
    for (const inp of [
        { year: 1970, month: 2, day: 12, hour: 14, gender: 1 },
        { year: 1970, month: 1, day: 7, hour: 18, gender: 1 },
    ]) {
        const ch = prepChart(inp).handle;
        const v05aClosed = evaluateScope006FormationReadiness('FD-V05A', ch);
        assert.equal(v05aClosed.ok, true);
        assert.equal(v05aClosed.definitionId, 'FD-V05A');
        assert.equal(v05aClosed.formationId, 'combo_05');
        assert.deepEqual(v05aClosed.anchors, ['menh', 'quan_loc']);
        assert.equal(v05aClosed.conditionStatus, 'MATCH');
        assert.equal(v05aClosed.structuralStatus, 'UNRESOLVED');
        assert.equal(v05aClosed.readinessStatus, 'BLOCKED_SCOPE005_HOLD');
        assert.ok(v05aClosed.reasonCodes.includes('VARIANT_CONFLICT_OPEN:combo_05'));
        assertLocks(v05aClosed);
    }

    // FD-V11A (combo_11) on positive-condition chart 1971-01-07 06h and non-matching 1970-01-15 08h
    const c11Pos = prepChart({ year: 1971, month: 1, day: 7, hour: 6, gender: 1 }).handle;
    const v11aClosed = evaluateScope006FormationReadiness('FD-V11A', c11Pos);
    assert.equal(v11aClosed.ok, true);
    assert.equal(v11aClosed.definitionId, 'FD-V11A');
    assert.equal(v11aClosed.formationId, 'combo_11');
    assert.deepEqual(v11aClosed.anchors, ['menh', 'quan_loc']);
    assert.equal(v11aClosed.conditionStatus, 'MATCH');
    assert.equal(v11aClosed.structuralStatus, 'UNRESOLVED');
    assert.ok(v11aClosed.reasonCodes.includes('VARIANT_CONFLICT_OPEN:combo_11'));
    assertLocks(v11aClosed);
    const v11aNeg = evaluateScope006FormationReadiness('FD-V11A', baseChart);
    assert.equal(v11aNeg.ok, true);
    assert.equal(v11aNeg.conditionStatus, 'NO_MATCH');
    assertLocks(v11aNeg);

    // W3-W1-COMBO_57 (combo_57) on positive chart 1971-10-19 10h and negative chart 1970-01-15 08h
    const c57Pos = prepChart({ year: 1971, month: 10, day: 19, hour: 10, gender: 1 }).handle;
    const c57Closed = evaluateScope006FormationReadiness('W3-W1-COMBO_57', c57Pos);
    assert.equal(c57Closed.ok, true);
    assert.equal(c57Closed.definitionId, 'W3-W1-COMBO_57');
    assert.equal(c57Closed.formationId, 'combo_57');
    assert.deepEqual(c57Closed.anchors, ['menh']);
    assert.equal(c57Closed.structuralStatus, 'UNRESOLVED');
    assert.equal(c57Closed.readinessStatus, 'BLOCKED_SCOPE005_HOLD');
    assert.ok(c57Closed.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa'));
    assertLocks(c57Closed);
    const c57Sim = evaluateScope006FormationReadiness('W3-W1-COMBO_57', c57Pos, { simulatedScope006Gates: SIM_ALL_SCOPE006 });
    assert.equal(c57Sim.ok, true);
    assert.equal(c57Sim.definitionId, 'W3-W1-COMBO_57');
    assert.equal(c57Sim.structuralStatus, 'APPLIES');
    assert.equal(c57Sim.readinessStatus, 'SIMULATED_SCOPE006_READY_PENDING_CARBON_HIGH');
    assertLocks(c57Sim);
    const c57Neg = evaluateScope006FormationReadiness('W3-W1-COMBO_57', baseChart);
    assert.equal(c57Neg.ok, true);
    assert.equal(c57Neg.structuralStatus, 'DOES_NOT_APPLY');
    assertLocks(c57Neg);

    // 4. Wave-4 Bucket C prototype harness still accepts Wave-4 entries and rejects additive Scope-006 v2 entries
    const w4Proto = evaluateWave4BucketCPrototype('combo_32', baseChart);
    assert.equal(w4Proto.ok, true);
    assert.equal(w4Proto.wave4Prototype, true);
    assertLocks(w4Proto);
    const nonW4 = evaluateWave4BucketCPrototype('FD-V05A', baseChart);
    assert.equal(nonW4.ok, false);
    assert.ok(nonW4.reasonCodes.includes('NOT_A_WAVE4_BUCKET_C_FORMATION'));
});

test('P6E-T005A AC1: per-definition fault isolation fails ONLY the throwing formation closed while all 28 sibling formations evaluate normally', () => {
    const baseChart = prepChart({ year: 1970, month: 1, day: 15, hour: 8, gender: 1 }).handle;

    const assertFaultClosed = (res, expectedFormationId) => {
        assert.equal(res.ok, false);
        assert.equal(res.status, 'NOT_EVALUABLE');
        assert.equal(res.structuralStatus, 'NOT_EVALUABLE');
        assert.equal(res.readinessStatus, 'NOT_EVALUABLE');
        assert.equal(res.formationId, expectedFormationId);
        assert.deepEqual(res.reasonCodes, ['DEFINITION_EVALUATION_FAULT']);
        assert.equal(res.scope005PublicServingAllowed, false);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.editorialRelease, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.scoring, 'NONE');
        assert.equal(res.netting, false);
        assert.equal(res.winner, null);
    };

    // Single formation fault by formationId and definitionId (closed + simulated)
    assertFaultClosed(
        evaluateScope006FormationReadiness('combo_36', baseChart, { faultInjectFormationId: 'combo_36' }),
        'combo_36',
    );
    assertFaultClosed(
        evaluateScope006FormationReadiness('combo_36', baseChart, {
            faultInjectFormationId: 'FD-03',
            simulatedScope006Gates: SIM_ALL_SCOPE006,
        }),
        'combo_36',
    );

    // Batch fault isolation: 1 faulted formation, 28 siblings unaffected
    const baselineBatch = evaluateScope006ReadinessBatch(baseChart);
    assert.equal(baselineBatch.ok, true);
    assert.equal(baselineBatch.results.length, 29);

    const faultBatch = evaluateScope006ReadinessBatch(baseChart, { faultInjectFormationId: 'combo_33' });
    assert.equal(faultBatch.ok, true);
    assert.equal(faultBatch.scope005PublicServingAllowed, false);
    assert.equal(faultBatch.publication, 'WITHHELD');
    assert.deepEqual(faultBatch.counts, { bucketA: 3, bucketB: 21, bucketCWave4: 5, total: 29 });

    const faulted = faultBatch.results.filter((r) => !r.ok);
    const siblings = faultBatch.results.filter((r) => r.ok);
    assert.equal(faulted.length, 1);
    assert.equal(siblings.length, 28);
    assertFaultClosed(faulted[0], 'combo_33');
    assert.equal(faulted[0].definitionId, 'FD-P3-33');
    assert.equal(faulted[0].bucket, 'BUCKET_A');

    // Every sibling result matches the baseline batch byte-for-byte
    for (const sib of siblings) {
        const baseSib = baselineBatch.results.find((r) => r.formationId === sib.formationId);
        assert.deepEqual(sib, baseSib, `sibling ${sib.formationId} must remain identical`);
    }

    // Invalid faultInjectFormationId, unknown option keys, and authority spoof keys stay rejected
    for (const badOpts of [
        { faultInjectFormationId: '' },
        { faultInjectFormationId: '   ' },
        { faultInjectFormationId: 123 },
        { faultInjectFormationId: null },
        { faultInjectFormationId: 'a'.repeat(129) },
        { faultInjectFormationId: 'combo_33', unknownOption: true },
    ]) {
        const r = evaluateScope006FormationReadiness('combo_36', baseChart, badOpts);
        assert.equal(r.ok, false);
        assert.equal(r.status, 'NOT_EVALUABLE');
        assert.deepEqual(r.reasonCodes, ['INVALID_OPTIONS']);
    }
    const spoofed = evaluateScope006FormationReadiness('combo_36', baseChart, {
        faultInjectFormationId: 'combo_33',
        approved: true,
    });
    assert.equal(spoofed.ok, false);
    assert.equal(spoofed.status, 'BLOCKED');
    assert.deepEqual(spoofed.reasonCodes, ['AUTHORITY_SPOOF_REJECTED']);

    // Inert SC-05 validator remains exported directly from scope006FormationReadiness.js
    assert.equal(Object.isFrozen(SC05_FOUR_AXIS_LIFECYCLE_ENUMS), true);
    assert.equal(typeof validateScope006FourAxisLifecycleDto, 'function');
});

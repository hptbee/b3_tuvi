// Phase 13G (`MDC-SCOPE009-FORM/1`) Formation Engine, Candidate Authoring, Witness Matrix,
// Prose Hygiene, A-CORR-01..06 Safeguards, and SEC-03 VCD Mệnh Non-Occupancy Verification Suite.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { convertB3, b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import {
    SCOPE006_DEFINITION_PROFILES,
    SCOPE009_DEFINITION_PROFILES,
    isScope006CapabilityAuthorized,
    isScope009FormationAuthorized,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { getCachedPublishedDomainAuthority, grantedAuthorityKeys } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_DEFINITIONS_W1_PURE_7 } from '../src/knowledge/semantics/formationsV3/catalogW1.js';
import { FORMATION_DEFINITIONS_W1_EXT_33 } from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import {
    evaluateScope006FormationReadiness,
    verifyCandidatePackageStructuralPinning,
} from '../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import {
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_W1_7,
    FORMATION_LIFECYCLE_METADATA_PHASE5C_12,
    FORMATION_LIFECYCLE_METADATA_W12_7,
    FORMATION_LIFECYCLE_METADATA_SCOPE009,
    getFormationLifecycleMetadataByDefinitionId,
    publicFormationLifecycleFor,
} from '../src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js';
import {
    P3_FORMATION_UNIT_IDS,
    P3_SCOPE009_FORMATION_UNIT_IDS,
    P3_SCOPE009_ALL_FORMATION_UNIT_IDS,
    PRIVATE_PUBLIC_TEXT,
    rightsWordingIn,
    servedTexts,
    tokenOf,
    validPublicContent,
} from '../src/knowledge/v3Release/v3Content.js';
import {
    V3_P3_SCOPE009_FORMATION_CANDIDATES,
    deriveScope009FormationCandidateRecords,
} from '../src/knowledge/v3Release/v3Inputs.js';
import {
    P3_FORMATION_BINDINGS,
    createPublishedP2Executor,
} from '../src/knowledge/v3Release/v3Execution.js';
import {
    createV3Interpreter,
    defaultV3Release,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { buildReleasedChartSynthesis } from '../src/interpretation/releasedSynthesis.js';
import {
    getReleasedP3FormationCatalog,
    getReleasedP3FormationUnitsCatalog,
} from '../src/interpretation/releasedSynthesisSections.js';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';
import { evaluateV3ProseHygiene } from '../../scripts/release/check-v3-prose-hygiene.mjs';
import { PROVENANCE_NOTE_VI } from '../src/knowledge/stars/starContent.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const readRepo = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const ALL_DEFS_BY_ID = new Map([
    ...TRUSTED_FORMATION_DEFINITIONS,
    ...FORMATION_DEFINITIONS_W1_PURE_7,
    ...FORMATION_DEFINITIONS_W1_EXT_33,
].map((d) => [d.definitionId, d]));

const HELD_CAT_C_IDS = Object.freeze([
    'FD-01',
    'FD-P3-27',
    'W3-GATED-04-DINGGUI-01',
    'FD-P3-25',
    'W3-DISP-24-DINGFU_02',
]);

const MING_W1_UNIT_IDS = new Set([
    'P3:formation:tai_loc_giap_ma:1',
    'P3:formation:thach_trung_an_ngoc:1',
    'P3:formation:minh_loc_am_loc_w1:1',
]);

function countWords(text) {
    return String(text ?? '').trim().split(/\s+/u).filter(Boolean).length;
}

function syntheticAuthorizedRecordFromDerived(rec, extraServedUnder = null) {
    return {
        candidateId: rec.starId,
        contentDigest: rec.contentDigest,
        publication: 'released',
        publicContent: rec.publicContent,
        provenance: { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI },
        servedUnder: extraServedUnder ?? rec.editorialDefinition.servedUnder,
    };
}

test('P13G-01: all 8 Scope-009 candidates compile cleanly, pass structural pinning, validPublicContent, and strict prose hygiene (0 offenders, <= 599 words, 0 Han, 0 Rule G, 0 Tân Biên on W1)', () => {
    const records = deriveScope009FormationCandidateRecords(readRepo);
    assert.equal(records.length, 8);
    assert.deepEqual(
        records.map((r) => r.definition.unitId),
        [...P3_SCOPE009_ALL_FORMATION_UNIT_IDS],
    );

    const syntheticRelease = {
        candidates: records.map((r) => ({
            candidateId: r.starId,
            publication: 'released',
            publicContent: r.publicContent,
        })),
    };
    const hygiene = evaluateV3ProseHygiene(syntheticRelease, { strict: true });
    assert.equal(hygiene.ok, true, `Prose hygiene failed: ${JSON.stringify(hygiene.offenders)}`);
    assert.equal(hygiene.offenders.length, 0);

    for (let i = 0; i < records.length; i += 1) {
        const rec = records[i];
        const pin = V3_P3_SCOPE009_FORMATION_CANDIDATES[i];
        const pkg = JSON.parse(readRepo(pin.cohort).replaceAll('\r\n', '\n'));
        assert.equal(pkg.publication, 'WITHHELD');
        assert.equal(pkg.reviewStatus, 'NOT_REVIEWED');
        assert.equal(pkg.interpretationAllowed, false);

        const pinning = verifyCandidatePackageStructuralPinning(pkg);
        assert.equal(pinning.ok, true, `${pin.unitId} structural pinning failed: ${JSON.stringify(pinning.reasonCodes)}`);
        assert.equal(validPublicContent(rec.publicContent, pin.unitId), true, `${pin.unitId} failed validPublicContent`);
        assert.equal(rightsWordingIn(rec.publicContent), false, `${pin.unitId} leaked rights wording`);

        const allText = servedTexts(rec.publicContent).join(' ');
        assert.equal(PRIVATE_PUBLIC_TEXT.test(allText), false, `${pin.unitId} hit PRIVATE_PUBLIC_TEXT`);
        assert.equal(/\p{Script=Han}/u.test(allText), false, `${pin.unitId} leaked raw Han`);
        const totalWords = countWords([
            ...rec.publicContent.paragraphs,
            rec.publicContent.conditionVi,
            rec.publicContent.exclusionVi,
            rec.publicContent.cautionVi,
            rec.publicContent.sourceExplanationVi,
            rec.publicContent.relationNoticeVi,
            rec.publicContent.attributionVi,
            rec.publicContent.sourceDisclosureVi,
            rec.publicContent.formationName,
        ].join(' '));
        assert.ok(totalWords <= 599, `${pin.unitId} word count ${totalWords} exceeded 599`);

        if (MING_W1_UNIT_IDS.has(pin.unitId)) {
            assert.equal(/tân\s*biên|thái\s*thứ\s*lang/iu.test(allText), false, `Pure Ming W1 ${pin.unitId} must not mention Tân Biên`);
            assert.equal(
                pkg.sources.some((s) => /tan-bien|passages\//i.test(s.path ?? '')),
                false,
                `Pure Ming W1 ${pin.unitId} must cite strictly w1_* sources`,
            );
        }
    }
});

test('P13G-02 (A-CORR-01, A-CORR-05, A-CORR-06): live authority 86 keys, 37 P3_FORMATION_BINDINGS, 5/5 held Cat-C rejected, v3-release & defaultV3Release strictly untouched', () => {
    const liveAuthority = getCachedPublishedDomainAuthority();
    assert.ok(liveAuthority);
    assert.equal(grantedAuthorityKeys(liveAuthority).size, 86);

    // A-CORR-01: SCOPE006_DEFINITION_PROFILES (29) untouched & isScope006CapabilityAuthorized still rejects Cat-C
    assert.equal(Object.keys(SCOPE006_DEFINITION_PROFILES).length, 29);
    assert.equal(Object.keys(SCOPE009_DEFINITION_PROFILES).length, 8);
    for (const defId of Object.keys(SCOPE009_DEFINITION_PROFILES)) {
        const def = ALL_DEFS_BY_ID.get(defId);
        assert.ok(def, `Missing catalog def ${defId}`);
        assert.equal(
            isScope006CapabilityAuthorized('MDC-SCOPE006-FORM/2#S6-D2P8-OPS', def, liveAuthority, { markersKnown: true }),
            false,
            `isScope006CapabilityAuthorized must remain false for Cat-C ${defId}`,
        );
    }

    // A-CORR-05: 5/5 held Cat-C definitions permanently excluded from SCOPE009_DEFINITION_PROFILES & P3_FORMATION_BINDINGS
    const boundDefIds = new Set(Object.values(P3_FORMATION_BINDINGS).map((b) => b.definitionId));
    for (const heldId of HELD_CAT_C_IDS) {
        assert.equal(Object.hasOwn(SCOPE009_DEFINITION_PROFILES, heldId), false, `${heldId} must not be in SCOPE009_DEFINITION_PROFILES`);
        assert.equal(boundDefIds.has(heldId), false, `${heldId} must not be in P3_FORMATION_BINDINGS`);
        const def = ALL_DEFS_BY_ID.get(heldId);
        if (def) {
            assert.equal(
                isScope009FormationAuthorized(def, liveAuthority, { anchorPalaceId: 'menh', markersKnown: true, sec03VcdMenhGuardVerified: true }),
                false,
                `${heldId} must remain rejected by isScope009FormationAuthorized`,
            );
        }
    }

    // Additive lifecycle metadata preserves all legacy array lengths & records W3-GATED-04-DINGGUI-01 as WITHHELD
    assert.equal(FORMATION_LIFECYCLE_METADATA_23.length, 23);
    assert.equal(FORMATION_LIFECYCLE_METADATA_W1_7.length, 7);
    assert.equal(FORMATION_LIFECYCLE_METADATA_PHASE5C_12.length, 12);
    assert.equal(FORMATION_LIFECYCLE_METADATA_W12_7.length, 7);
    assert.equal(FORMATION_LIFECYCLE_METADATA_SCOPE009.length, 1);
    const heldMeta = getFormationLifecycleMetadataByDefinitionId('W3-GATED-04-DINGGUI-01');
    assert.ok(heldMeta);
    assert.equal(heldMeta.publication, 'WITHHELD');
    assert.equal(heldMeta.interpretationAllowed, false);
    assert.equal(heldMeta.winner, null);
    for (const defId of Object.keys(SCOPE009_DEFINITION_PROFILES)) {
        assert.ok(publicFormationLifecycleFor(defId), `publicFormationLifecycleFor(${defId}) must be non-null`);
    }

    // 37 bindings total (30 existing + 7 new), while defaultV3Release remains strictly 29/29 released (0 unapproved surfaced)
    assert.equal(P3_FORMATION_UNIT_IDS.length, 30);
    assert.equal(P3_SCOPE009_FORMATION_UNIT_IDS.length, 7);
    assert.equal(Object.keys(P3_FORMATION_BINDINGS).length, 37);
    assert.equal(defaultV3Release.releasedCount(), 1593);
    const releasedUnits = getReleasedP3FormationUnitsCatalog();
    const releasedDefs = getReleasedP3FormationCatalog();
    assert.equal(Object.keys(releasedUnits).length, 29);
    assert.equal(Object.keys(releasedDefs).length, 26);
    for (const uid of P3_SCOPE009_ALL_FORMATION_UNIT_IDS) {
        assert.equal(Object.hasOwn(releasedUnits, uid), false, `Unapproved ${uid} must stay excluded from released catalog`);
    }
});

test('P13G-03: real ENGINE_CAST positive, near-miss, negative, L-10 disputed stem, SP-01 markersKnown=false, and uncertain-calendar witnesses across ALL 8 Scope-009 formations', () => {
    const liveAuthority = getCachedPublishedDomainAuthority();
    const exec = createPublishedP2Executor(ROOT, { capability: liveAuthority });
    const badExecNull = createPublishedP2Executor(ROOT, { capability: null });
    const badExecSim = createPublishedP2Executor(ROOT, {
        capability: createSimulatedAdoption([...grantedAuthorityKeys(liveAuthority)]),
    });

    for (const pin of V3_P3_SCOPE009_FORMATION_CANDIDATES) {
        const witnessPath = path.join(ROOT, path.dirname(pin.cohort), 'witnesses.engine-cast.json');
        const witDoc = JSON.parse(fs.readFileSync(witnessPath, 'utf8'));
        assert.equal(witDoc.unitId, pin.unitId);
        assert.equal(witDoc.definitionId, pin.definitionId);
        assert.ok(witDoc.witnesses.length >= 6, `${pin.unitId} must have >= 6 witnesses`);

        for (const w of witDoc.witnesses) {
            if (w.kind === 'UNCERTAIN_CALENDAR') {
                const conv = convertB3(w.input);
                assert.equal(conv.ok, true);
                assert.notEqual(conv.calendar.certainty, 'COMPUTED');
                const chart = normalizedChartCastOf({ ...w.input, name: '' }).chart;
                assert.equal(
                    exec(chart, pin.unitId, conv.calendar.certainty, { underDecision: true }),
                    null,
                    `${w.witnessId}: non-COMPUTED calendar must fail closed`,
                );
                continue;
            }

            const chart = normalizedChartCastOf({ ...w.input, name: '' }).chart;

            if (w.kind === 'UNRESOLVED_SP01_MARKERS') {
                // Synthetic partial chart without Tuan/Triet markers cast
                const stripped = structuredClone(chart);
                for (const p of stripped.palaces) {
                    delete p.isTuan;
                    delete p.isTriet;
                }
                const partialPrep = prepareFormationChart({ chart: stripped, provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: Object.keys(stripped.byStarId), markersCast: false } });
                assert.equal(partialPrep.valid, true);
                const readiness = evaluateScope006FormationReadiness(pin.definitionId, partialPrep.handle, {
                    simulatedScope006Gates: {
                        d2p3AllowedReadings: true,
                        d2p7NonGatingPreface: true,
                        d2p8CompleteEvidence: true,
                        d2Struct: true,
                        sp01Marker: true,
                        s9MultiSchoolContested: true,
                    },
                });
                assert.equal(readiness.structuralStatus, 'UNRESOLVED', `${w.witnessId}: SP-01 missing markers must yield UNRESOLVED`);
                assert.ok(readiness.reasonCodes.includes('QUALIFIER_UNRESOLVED'), `${w.witnessId} must report QUALIFIER_UNRESOLVED`);
                assert.equal(
                    isScope009FormationAuthorized(ALL_DEFS_BY_ID.get(pin.definitionId), liveAuthority, {
                        anchorPalaceId: 'menh',
                        markersKnown: false,
                        sec03VcdMenhGuardVerified: true,
                    }),
                    false,
                    `${w.witnessId}: isScope009FormationAuthorized must reject markersKnown=false`,
                );
                continue;
            }

            const res = exec(chart, pin.unitId, 'COMPUTED', { underDecision: true, includeDynamicLifecycle: true });
            assert.ok(res, `${w.witnessId}: live executor returned null`);

            if (w.expectedStatus === 'APPLIES') {
                assert.equal(res.result, 'APPLIES_UNDER_CONVENTION', `${w.witnessId}: expected APPLIES_UNDER_CONVENTION, got ${res.result}`);
                assert.equal(res.formationAttachment.matchedAnchor, 'menh');
                assert.deepEqual(res.formationAttachment.peerPolicy, {
                    precedence: 'NONE',
                    netting: false,
                    suppression: false,
                    polarityRead: false,
                });
                // Fail-closed without genuine authority
                assert.equal(badExecNull(chart, pin.unitId, 'COMPUTED', { underDecision: true }), null);
                assert.equal(badExecSim(chart, pin.unitId, 'COMPUTED', { underDecision: true }), null);

                if (pin.definitionId === 'FD-V05A' || pin.definitionId === 'FD-V38B') {
                    assert.deepEqual(res.formationAttachment.vcdNonOccupancyGuard, {
                        sec03VcdMenhVerified: true,
                        borrowedStarsMutateOccupancy: false,
                        residentMajorStarsInMenh: [],
                    });
                }
            } else if (w.expectedStatus === 'DOES_NOT_APPLY') {
                assert.equal(res.result, 'DOES_NOT_APPLY', `${w.witnessId}: expected DOES_NOT_APPLY, got ${res.result}`);
            } else if (w.expectedStatus === 'UNRESOLVED') {
                assert.equal(res.result, 'UNRESOLVED', `${w.witnessId}: expected UNRESOLVED, got ${res.result}`);
            }
        }
    }

    // Extra check: dinggui-25 with d3UnanimousLoc=false stays UNRESOLVED in readiness engine
    const dgChart = normalizedChartCastOf({ year: 1970, month: 2, day: 20, hour: 12, gender: 1, name: '' }).chart;
    const dgHandle = prepareFormationChart({ chart: dgChart, provenance: { kind: 'ENGINE_CAST' } }).handle;
    const dgClosed = evaluateScope006FormationReadiness('W3-DISP-23-DINGGUI_25', dgHandle, {
        simulatedScope006Gates: {
            d2p3AllowedReadings: true,
            d2p8CompleteEvidence: true,
            d2Struct: true,
            d3AllTuHoa: false,
            d3CarrierByStem: false,
            d3UnanimousLoc: false,
            s9MultiSchoolContested: true,
        },
    });
    assert.equal(dgClosed.structuralStatus, 'UNRESOLVED');
});

test('P13G-04 (A-CORR-02, A-CORR-03, A-CORR-04): Minh Lộc Ám Lộc (Toàn Thư) coexists SHOWN_TOGETHER with am_loc:1, and SEC-03 VCD Mệnh synthesis preserves non-occupancy & emits cách cục liên đới', () => {
    const liveAuthority = getCachedPublishedDomainAuthority();
    const records = deriveScope009FormationCandidateRecords(readRepo);
    const byUnitId = new Map(records.map((r) => [r.definition.unitId, r]));

    // 1. A-CORR-02: distinct formationName and coexistence with am_loc:1 on 1970-02-20 12:00 male
    const w1MlRec = byUnitId.get('P3:formation:minh_loc_am_loc_w1:1');
    assert.equal(w1MlRec.publicContent.formationName, 'Minh Lộc Ám Lộc (Toàn Thư)');
    assert.deepEqual(w1MlRec.publicContent.cohostStarIds, ['hoa_loc']);

    const artifact = JSON.parse(readRepo('backend/src/knowledge/v3Release/v3-release.v1.json'));
    const amLocItem = artifact.candidates.find((c) => c.candidateId === tokenOf('P3:formation:am_loc:1'));
    assert.ok(amLocItem);
    assert.equal(amLocItem.publicContent.formationName, 'Minh Lộc Ám Lộc');

    const synthRecords = [
        {
            ...amLocItem,
            servedUnder: {
                decisions: [
                    'MDC-D2/1#D2-DIGEST',
                    'MDC-D2/1#D2-STRUCT',
                    'MDC-D2/1#D2-UNIT',
                    'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE',
                    'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
                    'MDC-SCOPE006-FORM/2#S6-D3-NATAL',
                    'MDC-D3/1#L-10',
                ],
            },
        },
        syntheticAuthorizedRecordFromDerived(w1MlRec),
        syntheticAuthorizedRecordFromDerived(byUnitId.get('P3:formation:co_nguyet_dong_luong:1')),
        syntheticAuthorizedRecordFromDerived(byUnitId.get('P3:formation:nhat_nguyet_tinh_minh:1')),
        syntheticAuthorizedRecordFromDerived(byUnitId.get('P3:formation:nhat_nguyet_dong_lam:1')),
    ];
    const interp = createV3Interpreter(synthRecords, { root: ROOT, capability: liveAuthority });
    assert.equal(interp.warm(), true);

    // Coexistence on 1970-02-20 12:00 male (loc_ton @ menh + hoa_loc @ nhi_hop)
    const mlInput = { year: 1970, month: 2, day: 20, hour: 12, gender: 1 };
    const mlRes = interp.interpret(mlInput, { starId: 'loc_ton', palaceId: 'menh' });
    assert.equal(mlRes.availability, 'released');
    const mlNames = mlRes.interpretations.map((x) => x.formationName).sort();
    assert.deepEqual(mlNames, ['Minh Lộc Ám Lộc', 'Minh Lộc Ám Lộc (Toàn Thư)']);
    assert.equal(normalizeV3PublicInterpretations(mlRes, { starId: 'loc_ton', palaceId: 'menh' }).status, 'available');

    // 2. A-CORR-04 (SEC-03 + D-5): FD-V05A & FD-V38B on VCD Mệnh synthesis
    // Must NEVER copy thai_duong / thai_am into Mệnh occupies[] or majorStarHosted,
    // and summaryLabelVi must emit "cách cục liên đới" (never "chính tinh tọa thủ" / "phụ tinh tọa thủ").
    const vcdCases = [
        { label: 'FD-V05A Mệnh=Mùi VCD', input: { year: 1970, month: 2, day: 12, hour: 14, gender: 1 }, expectedName: 'Nhật Nguyệt Tịnh Minh', unitId: 'P3:formation:nhat_nguyet_tinh_minh:1', starId: 'thai_duong' },
        { label: 'FD-V38B Mệnh=Mùi VCD', input: { year: 1970, month: 2, day: 3, hour: 12, gender: 1 }, expectedName: 'Nhật Nguyệt Đồng Lâm', unitId: 'P3:formation:nhat_nguyet_dong_lam:1', starId: 'thai_duong' },
        { label: 'FD-V38B Mệnh=Sửu VCD', input: { year: 1970, month: 5, day: 1, hour: 6, gender: 1 }, expectedName: 'Nhật Nguyệt Đồng Lâm', unitId: 'P3:formation:nhat_nguyet_dong_lam:1', starId: 'thai_duong' },
        { label: 'FD-06 Mệnh=Dần VCD (A-CORR-03)', input: { year: 1970, month: 1, day: 10, hour: 22, gender: 1 }, expectedName: 'Cơ Nguyệt Đồng Lương', unitId: 'P3:formation:co_nguyet_dong_luong:1', starId: 'thien_co' },
    ];

    for (const tc of vcdCases) {
        const sel = { starId: tc.starId, palaceId: 'menh' };
        const res = interp.interpret(tc.input, sel);
        assert.equal(res.availability, 'released', `${tc.label}: VCD Mệnh selection must release`);
        assert.equal(res.undetermined, false, `${tc.label}: must have undetermined=false`);
        assert.ok(
            res.interpretations.some((x) => x.regime === 'formation_peer' && x.formationName === tc.expectedName),
            `${tc.label}: missing ${tc.expectedName}`,
        );
        assert.equal(normalizeV3PublicInterpretations(res, sel).status, 'available');

        const syn = buildReleasedChartSynthesis(tc.input, { v3Runtime: interp });
        const menh = syn.palaces.find((p) => p.functionId === 'menh');
        assert.ok(menh);
        assert.equal(menh.structure.voChinhDieu, true, `${tc.label}: Mệnh must remain VCD`);
        assert.equal(
            menh.structure.stars.some((s) => s.category === 'chinh_tinh'),
            false,
            `${tc.label}: Mệnh structure.stars must NEVER contain borrowed chính tinh`,
        );
        assert.deepEqual(menh.groups.majorStarHosted, [], `${tc.label}: menh.groups.majorStarHosted must stay empty []`);
        assert.ok(
            syn.evidenceIndex.some((e) => e.unitId === tc.unitId && e.regime === 'formation_peer'),
            `${tc.label}: synthesis evidenceIndex must include ${tc.unitId}`,
        );
        const traceSummary = syn.d4TraceableSummary;
        if (traceSummary && Array.isArray(traceSummary.supportingEvidence)) {
            const formEntries = traceSummary.supportingEvidence.filter((e) => e.unitId === tc.unitId);
            assert.equal(formEntries.length, 1, `${tc.label}: d4TraceableSummary must surface ${tc.unitId}`);
            assert.ok(
                formEntries[0].summaryLabelVi.includes('cách cục liên đới'),
                `${tc.label}: summaryLabelVi must say "cách cục liên đới", got "${formEntries[0].summaryLabelVi}"`,
            );
            assert.equal(/tọa thủ/iu.test(formEntries[0].summaryLabelVi), false);
        }
    }

    // 3. A-CORR-04 negative: non-VCD Mệnh with thai_duong resident (Quan Lộc matches FD-V05A) must NOT release FD-V05A or pollute undetermined!
    const nonVcdTrap = { year: 1970, month: 1, day: 7, hour: 18, gender: 1 };
    const nonVcdRes = interp.interpret(nonVcdTrap, { starId: 'thai_duong', palaceId: 'menh' });
    assert.equal(nonVcdRes.availability, 'no_applicable');
    assert.equal(nonVcdRes.undetermined, false);

    // 4. A-CORR-04 hard reject: quan_loc anchor on FD-V05A & FD-V38B rejected by isScope009FormationAuthorized
    for (const defId of ['FD-V05A', 'FD-V38B']) {
        assert.equal(
            isScope009FormationAuthorized(ALL_DEFS_BY_ID.get(defId), liveAuthority, {
                anchorPalaceId: 'quan_loc',
                markersKnown: true,
                sec03VcdMenhGuardVerified: true,
            }),
            false,
            `${defId} quan_loc anchor must remain strictly rejected`,
        );
    }

    // Verify uncertain calendar date exists
    assert.ok(b3LunarYearUncertainDates().length > 0);
});

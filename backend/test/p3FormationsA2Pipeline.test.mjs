import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sha256Text } from '../src/knowledge/sourceBinding.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { ALL_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    D2P3_TIER1_ALLOWLIST,
    isD2P3Tier1Allowed,
    applyD2Policy,
    d2UnitEligibility,
    definitionDigestV1,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../src/knowledge/semantics/formationsV3/catalogV2.js';
import {
    FORMATION_DEFINITIONS_W1_PURE_7,
    loadW1FormationSources,
} from '../src/knowledge/semantics/formationsV3/catalogW1.js';
import {
    FORMATION_LIFECYCLE_METADATA_SCHEMA,
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_W1_7,
    FORMATION_LIFECYCLE_SUMMARY_23,
    getFormationLifecycleMetadata,
    publicFormationLifecycleFor,
} from '../src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import {
    P3_FORMATION_UNIT_IDS,
    PRIVATE_PUBLIC_TEXT,
    PUBLIC_MARKUP_CONTROL,
    PUBLIC_RIGHTS_WORDING,
    tokenOf,
    validPublicEditorial,
} from '../src/knowledge/v3Release/v3Content.js';
import { V3_LIBRARY, deriveV3Release, readV3Inputs } from '../scripts/buildV3Release.mjs';
import { createApp } from '../src/app.js';
import { createV3ReleaseRuntime, defaultV3Release, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';
import { aiFixtureTexts } from './fixtures/aiReleaseFixtures.mjs';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const HAN_RE = /\p{Script=Han}/u;
const RAW_INTERNAL_ID_RE = /\b(?:MDC-|FD-V|FD-P3|W3-PURE|RF-P1|P3C-|D2P-3|Q-19\.5|W1\b|combo_\d)/u;

const A2_UNIT_SPECS = Object.freeze([
    {
        tier: 'TIER_1_D2P3',
        unitId: 'P3:formation:cu_nhat_dong_cung:1',
        formationId: 'combo_07',
        definitionId: 'FD-V07A',
        formationName: 'Cự Nhật Đồng Cung',
        palaceId: 'menh',
        wrongPalaceId: 'quan_loc',
        polarity: 'favourable',
        positiveWitness: { year: 1970, month: 3, day: 15, hour: 2, gender: 1 },
        positivePeerStars: ['cu_mon', 'thai_duong'],
        negativeWitness: { year: 1970, month: 1, day: 15, hour: 18, gender: 1 },
        negativeStar: 'cu_mon',
    },
    {
        tier: 'TIER_1_D2P3',
        unitId: 'P3:formation:tham_vu_dong_hanh:1',
        formationId: 'combo_12',
        definitionId: 'FD-V12A',
        formationName: 'Tham Vũ Đồng Hành',
        palaceId: 'menh',
        wrongPalaceId: 'tai_bach',
        polarity: 'favourable',
        positiveWitness: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 },
        positiveWitness2: { year: 1973, month: 5, day: 15, hour: 20, gender: 1 },
        positivePeerStars: ['tham_lang', 'vu_khuc'],
        negativeWitness: { year: 1970, month: 1, day: 15, hour: 12, gender: 1 },
        negativeStar: 'tham_lang',
    },
    {
        tier: 'TIER_1_D2P3',
        unitId: 'P3:formation:nhat_le_trung_thien:1',
        formationId: 'combo_55',
        definitionId: 'FD-V55A',
        formationName: 'Nhật Lệ Trung Thiên',
        palaceId: 'menh',
        wrongPalaceId: 'quan_loc',
        polarity: 'mixed',
        positiveWitness: { year: 1976, month: 9, day: 15, hour: 6, gender: 1 },
        positivePeerStars: ['thai_duong'],
        negativeWitness: { year: 1970, month: 1, day: 15, hour: 14, gender: 1 },
        negativeStar: 'thai_duong',
    },
    {
        tier: 'TIER_2_W1',
        unitId: 'P3:formation:phu_bat_giap_menh:1',
        formationId: 'patterns-19',
        definitionId: 'W3-PURE-01-PATTERNS-19',
        formationName: 'Phụ Bật Giáp Mệnh',
        palaceId: 'menh',
        wrongPalaceId: 'dien_trach',
        polarity: 'favourable',
        positiveWitness: { year: 1985, month: 5, day: 15, hour: 18, gender: 1 },
        positivePeerStars: ['thien_phu'],
        negativeWitness: { year: 1984, month: 5, day: 15, hour: 20, gender: 1 },
        negativeStar: 'thien_phu',
    },
    {
        tier: 'TIER_2_W1',
        unitId: 'P3:formation:xuong_khuc_giap_menh:1',
        formationId: 'patterns-20',
        definitionId: 'W3-PURE-02-PATTERNS-20',
        formationName: 'Xương Khúc Giáp Mệnh',
        palaceId: 'menh',
        wrongPalaceId: 'dien_trach',
        polarity: 'favourable',
        positiveWitness: { year: 1984, month: 11, day: 15, hour: 8, gender: 1 },
        positivePeerStars: ['thien_co'],
        negativeWitness: { year: 1984, month: 2, day: 15, hour: 0, gender: 1 },
        negativeStar: 'that_sat',
    },
    {
        tier: 'TIER_2_W1',
        unitId: 'P3:formation:nguyet_sinh_thuong_hai:1',
        formationId: 'dinggui-04',
        definitionId: 'W3-PURE-03-DINGGUI-04',
        formationName: 'Nguyệt Sinh Thương Hải',
        palaceId: 'dien_trach',
        wrongPalaceId: 'menh',
        polarity: 'favourable',
        positiveWitness: { year: 1984, month: 8, day: 15, hour: 22, gender: 1 },
        positivePeerStars: ['thai_am', 'thien_dong'],
        negativeWitness: { year: 1984, month: 2, day: 15, hour: 10, gender: 1 },
        negativeStar: 'cu_mon',
    },
    {
        tier: 'TIER_2_W1',
        unitId: 'P3:formation:phu_bat_cung_chu:1',
        formationId: 'dinggui-05',
        definitionId: 'W3-PURE-04-DINGGUI-05',
        formationName: 'Phụ Bật Củng Chủ',
        palaceId: 'menh',
        wrongPalaceId: 'dien_trach',
        polarity: 'favourable',
        positiveWitness: { year: 1986, month: 2, day: 15, hour: 20, gender: 1 },
        positivePeerStars: ['tu_vi'],
        negativeWitness: { year: 1984, month: 2, day: 15, hour: 18, gender: 1 },
        negativeStar: 'tu_vi',
    },
    {
        tier: 'TIER_2_W1',
        unitId: 'P3:formation:vu_khuc_thu_vien:1',
        formationId: 'dinggui-18',
        definitionId: 'W3-PURE-05-DINGGUI-18',
        formationName: 'Vũ Khúc Thủ Viên',
        palaceId: 'menh',
        wrongPalaceId: 'dien_trach',
        polarity: 'favourable',
        positiveWitness: { year: 1986, month: 8, day: 15, hour: 10, gender: 1 },
        positivePeerStars: ['vu_khuc', 'that_sat'],
        negativeWitness: { year: 1984, month: 11, day: 15, hour: 14, gender: 1 },
        negativeStar: 'vu_khuc',
    },
    {
        tier: 'TIER_2_W1',
        unitId: 'P3:formation:tai_loc_giap_ma:1',
        formationId: 'dingfu-03',
        definitionId: 'W3-PURE-06-DINGFU-03',
        formationName: 'Tài Lộc Giáp Mã',
        palaceId: 'menh',
        wrongPalaceId: 'dien_trach',
        polarity: 'favourable',
        positiveWitness: { year: 1988, month: 2, day: 15, hour: 16, gender: 1 },
        positivePeerStars: ['thien_ma', 'thai_duong'],
        negativeWitness: { year: 1984, month: 2, day: 15, hour: 0, gender: 1 },
        negativeStar: 'that_sat',
    },
    {
        tier: 'TIER_2_W1',
        unitId: 'P3:formation:nhat_nguyet_chieu_bich:1',
        formationId: 'dingfu-05',
        definitionId: 'W3-PURE-07-DINGFU-05',
        formationName: 'Nhật Nguyệt Chiếu Bích',
        palaceId: 'dien_trach',
        wrongPalaceId: 'menh',
        polarity: 'favourable',
        positiveWitness: { year: 1984, month: 8, day: 15, hour: 8, gender: 1 },
        positivePeerStars: ['thai_duong', 'thai_am'],
        negativeWitness: { year: 1984, month: 2, day: 15, hour: 0, gender: 1 },
        negativeStar: 'thai_duong',
    },
]);

test('N1 fix: applyD2Policy accepts exact bound fullDefinition for D2P-3 Tier-1 while keeping SEC-01/SEC-02 strict', () => {
    const liveCap = loadPublishedDomainAuthority(ROOT);
    assert.ok(liveCap, 'live Scope-005 domain authority must load');

    for (const defId of Object.keys(D2P3_TIER1_ALLOWLIST)) {
        const fullDef = FORMATION_CONFLICT_VARIANTS_V1.find((d) => d.definitionId === defId);
        assert.ok(fullDef);
        const identity = {
            formationId: fullDef.formationId,
            definitionId: fullDef.definitionId,
            sourceId: fullDef.source.sourceId,
            editionId: fullDef.source.editionId,
            locator: fullDef.source.locator,
            passageDigest: fullDef.source.passageDigest,
            definitionDigest: definitionDigestV1(fullDef),
            researchDecision: 'CONFLICT',
            formulaComparison: 'PARTIAL',
            readingRelation: null,
            openDisputes: [],
        };

        // Positive under live Scope-005 D2P-3 with bound fullDefinition
        const pos = applyD2Policy({
            definition: identity,
            fullDefinition: fullDef,
            readings: [{ label: 'R', status: 'APPLIES' }],
            evidenceState: 'CONFLICT',
            usage: 'source_bound',
            authority: liveCap,
        });
        assert.equal(pos.status, 'APPLIES', `${defId} must resolve APPLIES with exact fullDefinition under live D2P-3`);

        // Fail closed without authority
        const noAuth = applyD2Policy({
            definition: identity,
            fullDefinition: fullDef,
            readings: [{ label: 'R', status: 'APPLIES' }],
            evidenceState: 'CONFLICT',
            usage: 'source_bound',
            authority: null,
        });
        assert.equal(noAuth.status, 'UNRESOLVED', `${defId} must fail closed without authority`);

        // SEC-01: identity-only object without fullDefinition fails closed
        const spoofNoFull = applyD2Policy({
            definition: identity,
            readings: [{ label: 'R', status: 'APPLIES' }],
            evidenceState: 'CONFLICT',
            usage: 'source_bound',
            authority: liveCap,
        });
        assert.equal(spoofNoFull.status, 'UNRESOLVED', `${defId} spoofed identity without fullDefinition must fail closed (SEC-01)`);

        // SEC-01: mismatched identity vs fullDefinition fails closed
        const mismatchIdentity = applyD2Policy({
            definition: { ...identity, locator: 'phu-giai/999' },
            fullDefinition: fullDef,
            readings: [{ label: 'R', status: 'APPLIES' }],
            evidenceState: 'CONFLICT',
            usage: 'source_bound',
            authority: liveCap,
        });
        assert.equal(mismatchIdentity.status, 'UNRESOLVED', `${defId} mismatched identity must fail closed (SEC-01)`);

        // SEC-01: formulaComparison CONFLICT on identity fails closed even with valid fullDefinition
        const conflictFc = applyD2Policy({
            definition: { ...identity, formulaComparison: 'CONFLICT' },
            fullDefinition: fullDef,
            readings: [{ label: 'R', status: 'APPLIES' }],
            evidenceState: 'CONFLICT',
            usage: 'source_bound',
            authority: liveCap,
        });
        assert.equal(conflictFc.status, 'UNRESOLVED', `${defId} formulaComparison CONFLICT must fail closed`);

        // SEC-02: capture_bound & unsourced_peer fail closed even with valid fullDefinition
        for (const badUsage of ['capture_bound', 'unsourced_peer']) {
            const badU = applyD2Policy({
                definition: identity,
                fullDefinition: fullDef,
                readings: [{ label: 'R', status: 'APPLIES' }],
                evidenceState: 'CONFLICT',
                usage: badUsage,
                authority: liveCap,
            });
            assert.equal(badU.status, 'UNRESOLVED', `${defId} usage=${badUsage} must fail closed (SEC-02)`);
        }
    }

    // Sibling B variants stay strictly locked
    for (const badId of ['FD-V07B', 'FD-V12B', 'FD-V55B']) {
        const badDef = FORMATION_CONFLICT_VARIANTS_V1.find((d) => d.definitionId === badId);
        assert.equal(isD2P3Tier1Allowed(badDef, liveCap), false);
        const res = applyD2Policy({
            definition: {
                formationId: badDef.formationId,
                definitionId: badDef.definitionId,
                sourceId: badDef.source.sourceId,
                editionId: badDef.source.editionId,
                locator: badDef.source.locator,
                passageDigest: badDef.source.passageDigest,
                definitionDigest: definitionDigestV1(badDef),
                researchDecision: 'CONFLICT',
                formulaComparison: 'MATCH',
            },
            fullDefinition: badDef,
            readings: [{ label: 'R', status: 'APPLIES' }],
            evidenceState: 'CONFLICT',
            usage: 'source_bound',
            authority: liveCap,
        });
        assert.equal(res.status, 'UNRESOLVED', `${badId} sibling must stay locked`);
    }
});

test('Phase A2 canonical release: 9 eligible formations + FD-P3-28 (10 total) are RELEASED, tai_loc_giap_ma:1 stays honestly WITHHELD (AI_NO_DECISION), zero leaks/Han, and OD-INTERP-01/02 chuyên quyền preserved', () => {
    assert.equal(P3_FORMATION_UNIT_IDS.length, 30, '30-formation public pipeline (FD-P3-28 + 9 released Phase A2 + 11 Wave 12.1 pure Ming W1 + 5 Phase 9E-04 Scope-006/007 + 2 Phase 10F quan_loc + 1 Phase 12C W3-W1-COMBO_58 + 1 honestly withheld)');
    const realInputs = readV3Inputs(V3_LIBRARY, ROOT);
    assert.equal(realInputs.revisionProblem, null);
    const { artifact, evaluation } = deriveV3Release(realInputs);
    const packet = JSON.parse(realInputs.packet);

    // FD-P3-28 stays legitimately RELEASED
    const pilotToken = tokenOf('P3:formation:phiem_thuy_dao_hoa:1');
    const pilotEval = evaluation.records.find((r) => r.starId === pilotToken);
    const pilotArt = artifact.candidates.find((c) => c.candidateId === pilotToken);
    assert.equal(pilotEval?.eligible, true);
    assert.equal(pilotArt?.publication, 'released');

    const HONESTLY_WITHHELD = new Set(['P3:formation:tai_loc_giap_ma:1']);
    let releasedA2Count = 0;
    let withheldA2Count = 0;

    for (const spec of A2_UNIT_SPECS) {
        const token = tokenOf(spec.unitId);
        const ev = evaluation.records.find((r) => r.starId === token);
        const art = artifact.candidates.find((c) => c.candidateId === token);
        const rec = packet.records.find((r) => r.starId === token);
        assert.ok(ev, `missing evaluation for ${spec.unitId}`);
        assert.equal(ev.checks.integrity, true, `${spec.unitId} integrity must pass`);
        if (HONESTLY_WITHHELD.has(spec.unitId)) {
            assert.equal(ev.eligible, false, `${spec.unitId} must stay honestly WITHHELD`);
            assert.deepEqual(ev.reasons, ['AI_NO_DECISION'], `${spec.unitId} must have AI_NO_DECISION only`);
            assert.equal(art?.publication, 'withheld');
            withheldA2Count += 1;
        } else {
            assert.equal(ev.eligible, true, `${spec.unitId} must be legitimately RELEASED`);
            assert.deepEqual(ev.reasons, [], `${spec.unitId} must have zero withholding reasons`);
            assert.equal(art?.publication, 'released');
            releasedA2Count += 1;
        }
        assert.ok(rec, `missing packet record for ${spec.unitId}`);
        assert.equal(rec.definition.sourceAuthentication, 'UNRESOLVED');
        assert.equal(rec.definition.rights, 'UNRESOLVED');
        assert.equal(rec.publicContent.polarity, spec.polarity);
        assert.equal(rec.publicContent.formationName, spec.formationName);
        assert.equal(validPublicEditorial(rec.editorialDefinition.editorial), true, `${spec.unitId} editorial guard`);

        // Check every user-facing string: zero Han, zero raw internal IDs, zero markup, zero rights wording, zero personal predictions
        const texts = [
            rec.publicContent.formationName,
            ...rec.publicContent.paragraphs,
            rec.publicContent.conditionVi,
            rec.publicContent.exclusionVi,
            rec.publicContent.cautionVi,
            rec.publicContent.sourceExplanationVi,
            rec.publicContent.relationNoticeVi,
            rec.publicContent.attributionVi,
            rec.publicContent.sourceDisclosureVi,
        ];
        for (const t of texts) {
            assert.equal(HAN_RE.test(t), false, `Han char leaked in ${spec.unitId}: ${t}`);
            assert.equal(RAW_INTERNAL_ID_RE.test(t), false, `Internal ID leaked in ${spec.unitId}: ${t}`);
            assert.equal(PRIVATE_PUBLIC_TEXT.test(t), false, `PRIVATE_PUBLIC_TEXT hit in ${spec.unitId}: ${t}`);
            assert.equal(PUBLIC_MARKUP_CONTROL.test(t.replace(/[\t\n\r]/g, '')), false, `Markup leaked in ${spec.unitId}`);
            assert.equal(PUBLIC_RIGHTS_WORDING.test(t.normalize('NFC')), false, `Rights wording leaked in ${spec.unitId}`);
            assert.deepEqual(personalPredictionHits(t), [], `Rule G prediction hit in ${spec.unitId}`);
        }
    }
    assert.equal(releasedA2Count, 9, 'expected exactly 9 released Phase A2 formations (+ FD-P3-28 = 10 total)');
    assert.equal(withheldA2Count, 1, 'expected exactly 1 honestly withheld Phase A2 formation (tai_loc_giap_ma:1)');

    // Critical OD-INTERP-01/02 check on combo_55 (Nhật Lệ Trung Thiên): chuyên quyền unsoftened + MIXED_FAVOURABLE_WITH_CAUTION / mixed
    const combo55Rec = packet.records.find((r) => r.starId === tokenOf('P3:formation:nhat_le_trung_thien:1'));
    assert.equal(combo55Rec.definition.attributes.polarity, 'MIXED_FAVOURABLE_WITH_CAUTION');
    assert.equal(combo55Rec.publicContent.polarity, 'mixed');
    assert.ok(combo55Rec.publicContent.paragraphs[0].includes('chuyên quyền'), 'combo_55 must preserve "chuyên quyền" unsoftened');
    for (const stem of ['Canh', 'Tân', 'Đinh', 'Kỷ']) {
        assert.ok(combo55Rec.publicContent.paragraphs[0].includes(stem), `combo_55 must name stem ${stem}`);
    }

    // Honest W1 caveats disclosed
    const p20 = packet.records.find((r) => r.starId === tokenOf('P3:formation:xuong_khuc_giap_menh:1')).publicContent;
    assert.ok(p20.conditionVi.includes('Không') && p20.conditionVi.includes('Kiếp'), 'patterns-20 must disclose secondary-anchor exclusion caveat');
    const dg04 = packet.records.find((r) => r.starId === tokenOf('P3:formation:nguyet_sinh_thuong_hai:1')).publicContent;
    assert.ok(dg04.sourceExplanationVi.includes('Tân Biên') && dg04.sourceExplanationVi.includes('Điền Trạch'), 'dinggui-04 must disclose cross-school anchor divergence');
    const dg05 = packet.records.find((r) => r.starId === tokenOf('P3:formation:phu_bat_cung_chu:1')).publicContent;
    assert.ok(dg05.conditionVi.includes('Quân Thần Khánh Hội'), 'dinggui-05 must disclose co-residence Quân Thần Khánh Hội caveat');
    const df03 = packet.records.find((r) => r.starId === tokenOf('P3:formation:tai_loc_giap_ma:1')).publicContent;
    assert.ok(df03.conditionVi.includes('Sinh Vượng') && df03.conditionVi.includes('chưa được mã hóa'), 'dingfu-03 must disclose non-gating grade clause');
    const df05 = packet.records.find((r) => r.starId === tokenOf('P3:formation:nhat_nguyet_chieu_bich:1')).publicContent;
    assert.ok(df05.conditionVi.includes('Sửu') && df05.conditionVi.includes('Mùi'), 'dingfu-05 must disclose Sửu/Mùi Mộ Khố geometry');
});

test('Real ENGINE_CAST positive & negative witnesses, D2-R6/D2-R7 peer display, lifecycle attachment, and fail-closed authority across ALL 10 Phase A2 formations', () => {
    const liveCap = loadPublishedDomainAuthority(ROOT);
    assert.ok(liveCap, 'live Scope-005 domain authority must load');

    // Verify all 7 W1 definitions verify live on disk and pass d2UnitEligibility
    const w1Sources = loadW1FormationSources(ROOT);
    assert.equal(FORMATION_DEFINITIONS_W1_PURE_7.length, 7);
    for (const def of FORMATION_DEFINITIONS_W1_PURE_7) {
        const ev = w1Sources.get(def.definitionId);
        assert.equal(ev?.state, 'COMPLETE', `${def.definitionId} W1 source must be COMPLETE`);
        const elig = d2UnitEligibility({ definition: def, evidenceState: ev.state, authority: liveCap });
        assert.equal(elig.eligibleForUnit, true, `${def.definitionId} must be unit-eligible under MDC-D2/1`);
    }

    // Build an in-memory test-only fixture approving the 10 Phase A2 units (+ FD-P3-28) to exercise the live runtime pipeline
    const realInputs = readV3Inputs(V3_LIBRARY, ROOT);
    const NOW = Date.parse('2026-12-07T00:00:00Z');
    const approveTokens = [
        tokenOf('P3:formation:phiem_thuy_dao_hoa:1'),
        ...A2_UNIT_SPECS.map((s) => tokenOf(s.unitId)),
        tokenOf('P2M3:vu_khuc:menh:03a'),
        tokenOf('P2:thien_ma:menh:1'),
    ];
    const fixtureInputs = aiFixtureTexts(V3_LIBRARY, realInputs.packet, { approve: approveTokens });
    const fixtureArtifact = deriveV3Release(fixtureInputs, { now: NOW }).artifact;
    const runtime = createV3ReleaseRuntime(fixtureInputs, JSON.stringify(fixtureArtifact), {
        root: ROOT,
        now: NOW,
        domainAuthority: () => liveCap,
    });
    assert.equal(runtime.warm(), true);

    // Fail-closed runtime without genuine authority (null & simulated) MUST drop all 11 formations
    for (const badAuthorityFn of [() => null, () => createSimulatedAdoption(ALL_DECISION_KEYS)]) {
        const closedRuntime = createV3ReleaseRuntime(fixtureInputs, JSON.stringify(fixtureArtifact), {
            root: ROOT,
            now: NOW,
            domainAuthority: badAuthorityFn,
        });
        for (const spec of A2_UNIT_SPECS) {
            const out = closedRuntime.interpret(spec.positiveWitness, {
                starId: spec.positivePeerStars[0],
                palaceId: spec.palaceId,
            });
            assert.equal(
                out.interpretations.some((i) => i.regime === 'formation_peer' && i.formationName === spec.formationName),
                false,
                `${spec.formationId} must fail closed without genuine authority`
            );
        }
    }

    // Fail-closed executor checks across all 10 formations
    for (const badCap of [null, { adopted: true, mode: 'OWNER_ADOPTION' }, createSimulatedAdoption(ALL_DECISION_KEYS)]) {
        const badExec = createPublishedP2Executor(ROOT, { capability: badCap });
        for (const spec of A2_UNIT_SPECS) {
            const chart = normalizedChartOf({ ...spec.positiveWitness, name: '' });
            assert.equal(badExec(chart, spec.unitId, 'COMPUTED', { underDecision: true }), null, `${spec.formationId} executor must fail closed`);
        }
    }

    // Exercise real ENGINE_CAST positive, secondary-positive (combo_12 Mùi), wrong-palace, and negative witnesses for ALL 10 formations
    const liveExec = createPublishedP2Executor(ROOT, { capability: liveCap });
    for (const spec of A2_UNIT_SPECS) {
        const posInputs = [spec.positiveWitness, ...(spec.positiveWitness2 ? [spec.positiveWitness2] : [])];
        for (const birthInput of posInputs) {
            for (const starId of spec.positivePeerStars) {
                const sel = { starId, palaceId: spec.palaceId };
                const res = runtime.interpret(birthInput, sel);
                assert.equal(res.availability, 'released', `${spec.formationId} POS must release on ${starId}/${spec.palaceId}`);
                const normalized = normalizeV3PublicInterpretations(res, sel);
                assert.equal(normalized.status, 'available', `${spec.formationId} POS must pass frontend DTO validator on ${starId}/${spec.palaceId}`);
                const peers = res.interpretations.filter((i) => i.regime === 'formation_peer' && i.formationName === spec.formationName);
                assert.equal(peers.length, 1, `${spec.formationId} must attach exactly 1 formation_peer on ${starId}/${spec.palaceId}`);
                assert.equal(peers[0].starId, starId);
                assert.equal(peers[0].palace, spec.palaceId);
                assert.equal(peers[0].polarity, spec.polarity);
                assert.equal(peers[0].cohostStarIds.includes(starId), false, `${spec.formationId} cohostStarIds must never include selected starId`);
                assert.deepEqual(peers[0].peerPolicy, {
                    precedence: 'NONE',
                    netting: false,
                    suppression: false,
                    polarityRead: false,
                });
                assert.deepEqual(peers[0].lifecycle, {
                    thanhCach: 'SOURCE_BACKED',
                    phaCach: 'UNRESOLVED',
                    bienCach: 'UNRESOLVED',
                    cuuGiai: 'UNRESOLVED',
                });
                const raw = JSON.stringify(res);
                for (const forbidden of [spec.unitId, spec.definitionId, spec.formationId, 'v3u-', 'D2P-3', 'Q-19.5']) {
                    assert.equal(raw.includes(forbidden), false, `${spec.formationId} public response leaked ${forbidden}`);
                }
            }

            // Wrong palace MUST NOT attach this formation
            const wrongRes = runtime.interpret(birthInput, { starId: spec.positivePeerStars[0], palaceId: spec.wrongPalaceId });
            assert.equal(
                wrongRes.interpretations.some((i) => i.regime === 'formation_peer' && i.formationName === spec.formationName),
                false,
                `${spec.formationId} must not attach at wrong palace ${spec.wrongPalaceId}`
            );
        }

        // Negative witness MUST evaluate DOES_NOT_APPLY and MUST NOT attach formation_peer
        const negChart = normalizedChartOf({ ...spec.negativeWitness, name: '' });
        const negExec = liveExec(negChart, spec.unitId, 'COMPUTED', { underDecision: true });
        assert.equal(negExec?.result, 'DOES_NOT_APPLY', `${spec.formationId} NEG witness must evaluate DOES_NOT_APPLY`);
        const negRes = runtime.interpret(spec.negativeWitness, { starId: spec.negativeStar, palaceId: spec.palaceId });
        assert.equal(
            negRes.interpretations.some((i) => i.regime === 'formation_peer' && i.formationName === spec.formationName),
            false,
            `${spec.formationId} NEG must not serve formation_peer`
        );
    }

    // D2-R7 non-suppression checks: BOTH Tier-1 (combo_12 Vũ Khúc at Sửu Mệnh + P2M3:vu_khuc:menh:03a)
    // AND Tier-2 (dingfu-03 Thiên Mã at Mệnh + P2:thien_ma:menh:1) serve single-star AND formation_peer side-by-side!
    const combo12Sel = { starId: 'vu_khuc', palaceId: 'menh' };
    const combo12Res = runtime.interpret({ year: 1970, month: 1, day: 15, hour: 0, gender: 1 }, combo12Sel);
    assert.equal(combo12Res.availability, 'released');
    assert.equal(combo12Res.interpretations.some((i) => i.regime !== 'formation_peer'), true, 'D2-R7 (Tier 1): single-star Vũ Khúc reading must not be suppressed');
    assert.equal(combo12Res.interpretations.some((i) => i.regime === 'formation_peer' && i.formationName === 'Tham Vũ Đồng Hành'), true);

    const dingfu03Sel = { starId: 'thien_ma', palaceId: 'menh' };
    const dingfu03Res = runtime.interpret({ year: 1988, month: 2, day: 15, hour: 16, gender: 1 }, dingfu03Sel);
    assert.equal(dingfu03Res.availability, 'released');
    assert.equal(dingfu03Res.interpretations.some((i) => i.regime !== 'formation_peer'), true, 'D2-R7 (Tier 2): single-star Thiên Mã reading must not be suppressed');
    assert.equal(dingfu03Res.interpretations.some((i) => i.regime === 'formation_peer' && i.formationName === 'Tài Lộc Giáp Mã'), true);
});

test('Phase E: 23 source-supported Tân Biên formations lifecycle metadata invariants & live span digest verification', () => {
    assert.equal(FORMATION_LIFECYCLE_METADATA_SCHEMA, 'b3.formationsV3.lifecycle-metadata/1');
    assert.equal(FORMATION_LIFECYCLE_METADATA_23.length, 23);
    assert.equal(FORMATION_LIFECYCLE_METADATA_W1_7.length, 7);

    // Exact summary counts from phaseAE_D1_manifest.json
    assert.deepEqual(FORMATION_LIFECYCLE_SUMMARY_23, {
        totalSourceSupported: 23,
        thanhCachPrimarySpanBacked: 23,
        phaCachDisputed: 1,
        phaCachQ195QualifierHeld: 10,
        phaCachUnresolved: 12,
        bienCachUnresolved: 23,
        cuuGiaiGated: 1,
        cuuGiaiUnresolved: 22,
        reinforcementPresent: 13,
    });

    // Verify exact combo membership for phaCach & cuuGiai & zero fabricated bienCach
    const disputedPha = FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.phaCach.status === 'DISPUTED_EXCLUSION_UNDEFINED_SET').map((e) => e.combinationId);
    const q195Pha = FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.phaCach.status === 'QUALIFIER_Q195_DIMINISHES_NOT_HARD_BREAKER').map((e) => e.combinationId);
    const unresPha = FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.phaCach.status === 'UNRESOLVED_NO_PRIMARY_CLAUSE').map((e) => e.combinationId);
    const gatedCuuGiai = FORMATION_LIFECYCLE_METADATA_23.filter((e) => e.cuuGiai.status === 'PRIMARY_RECOVERY_CLAUSE_UNDEFINED_SET').map((e) => e.combinationId);

    assert.deepEqual(disputedPha, ['combo_01']);
    assert.deepEqual(q195Pha, ['combo_05', 'combo_06', 'combo_09', 'combo_11', 'combo_18', 'combo_34', 'combo_38', 'combo_48', 'combo_54', 'combo_59']);
    assert.deepEqual(unresPha, ['combo_03', 'combo_07', 'combo_12', 'combo_19', 'combo_25', 'combo_26', 'combo_27', 'combo_28', 'combo_32', 'combo_33', 'combo_36', 'combo_55']);
    assert.deepEqual(gatedCuuGiai, ['combo_26']);

    for (const entry of FORMATION_LIFECYCLE_METADATA_23) {
        assert.equal(Object.isFrozen(entry), true);
        assert.equal(entry.thanhCach.status, 'SOURCE_BACKED_PRIMARY_SPAN');
        assert.equal(entry.bienCach.status, 'UNRESOLVED_NO_PRIMARY_CLAUSE', `${entry.combinationId} bienCach must stay UNRESOLVED`);
        assert.equal(entry.bienCach.mustStayUnresolved, true);
        assert.equal(entry.bienCach.clause, null);
        assert.equal(entry.reinforcement.nonGating, true);

        // Live-verify trimmed span digest on disk for all 23 source-supported formations
        const spanText = readFileSync(join(ROOT, entry.spanFile), 'utf8').replaceAll('\r\n', '\n').trim();
        assert.equal(sha256Text(spanText), entry.passageDigest, `${entry.combinationId} span digest mismatch`);

        // O(1) lookup parity
        assert.equal(getFormationLifecycleMetadata(entry.combinationId), entry);
        assert.deepEqual(publicFormationLifecycleFor(entry.combinationId), entry.publicLifecycle);
    }

    assert.equal(getFormationLifecycleMetadata('nonexistent_combo'), null);
    assert.equal(publicFormationLifecycleFor('nonexistent_combo'), null);
    assert.equal(publicFormationLifecycleFor('combo_28').thanhCach, 'SOURCE_BACKED');
    assert.equal(publicFormationLifecycleFor('combo_28').bienCach, 'UNRESOLVED');
});

test('Live HTTP POST /api/released-interpretations/v3 serves ALL 10 publicly released formations (FD-P3-28 + 9 Phase A2) with lifecycle metadata and keeps tai_loc_giap_ma:1 strictly unserved', async (t) => {
    assert.equal(defaultV3Release.warm(), true);
    const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { maxRequests: 200 } }).listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const url = `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;

    const postV3 = async (input, selection) => {
        const r = await fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ input, selection }),
        });
        assert.equal(r.status, 200);
        assert.equal(r.headers.get('cache-control'), 'no-store');
        return r.json();
    };

    const LIVE_10_CONTROLS = [
        {
            formationName: 'Phiếm Thủy Đào Hoa',
            input: { year: 1962, month: 9, day: 15, hour: 18, gender: 1 },
            selection: { starId: 'tham_lang', palaceId: 'menh' },
            polarity: 'unfavourable',
        },
        ...A2_UNIT_SPECS
            .filter((s) => s.unitId !== 'P3:formation:tai_loc_giap_ma:1')
            .map((s) => ({
                formationName: s.formationName,
                input: s.positiveWitness,
                selection: { starId: s.positivePeerStars[0], palaceId: s.palaceId },
                polarity: s.polarity,
            })),
    ];
    assert.equal(LIVE_10_CONTROLS.length, 10);

    for (const ctrl of LIVE_10_CONTROLS) {
        const body = await postV3(ctrl.input, ctrl.selection);
        assert.equal(body.availability, 'released', `Live HTTP must serve ${ctrl.formationName}`);
        const dto = normalizeV3PublicInterpretations(body, ctrl.selection);
        assert.equal(dto.status, 'available', `Frontend DTO must accept live HTTP response for ${ctrl.formationName}`);
        const peers = body.interpretations.filter((i) => i.regime === 'formation_peer' && i.formationName === ctrl.formationName);
        assert.equal(peers.length, 1, `Live HTTP must attach exactly 1 formation_peer for ${ctrl.formationName}`);
        assert.equal(peers[0].polarity, ctrl.polarity);
        assert.deepEqual(peers[0].lifecycle, {
            thanhCach: 'SOURCE_BACKED',
            phaCach: 'UNRESOLVED',
            bienCach: 'UNRESOLVED',
            cuuGiai: 'UNRESOLVED',
        });
        assert.equal(PRIVATE_PUBLIC_TEXT.test(JSON.stringify(body)), false, `Live HTTP leaked private token for ${ctrl.formationName}`);
    }

    // F1 regression guard: selecting a formation peer star that is neither publicContent.starId nor in cohostStarIds
    // must retain publicContent.starId in deduplicated peer cohostStarIds without ever including selection.starId.
    const PEER_COHOST_CONTROLS = [
        { formationName: 'Phụ Bật Giáp Mệnh', input: { year: 1985, month: 5, day: 15, hour: 18, gender: 1 }, selection: { starId: 'thien_phu', palaceId: 'menh' }, expectedCohosts: ['ta_phu', 'huu_bat'] },
        { formationName: 'Xương Khúc Giáp Mệnh', input: { year: 1984, month: 11, day: 15, hour: 8, gender: 1 }, selection: { starId: 'thien_co', palaceId: 'menh' }, expectedCohosts: ['van_xuong', 'van_khuc'] },
        { formationName: 'Nguyệt Sinh Thương Hải', input: { year: 1984, month: 8, day: 15, hour: 22, gender: 1 }, selection: { starId: 'thien_dong', palaceId: 'dien_trach' }, expectedCohosts: ['thai_am'] },
        { formationName: 'Vũ Khúc Thủ Viên', input: { year: 1986, month: 8, day: 15, hour: 10, gender: 1 }, selection: { starId: 'that_sat', palaceId: 'menh' }, expectedCohosts: ['vu_khuc'] },
    ];
    for (const ctrl of PEER_COHOST_CONTROLS) {
        const body = await postV3(ctrl.input, ctrl.selection);
        const dto = normalizeV3PublicInterpretations(body, ctrl.selection);
        assert.equal(dto.status, 'available', `F1 frontend DTO must accept ${ctrl.formationName} on peer ${ctrl.selection.starId}`);
        const peer = body.interpretations.find((i) => i.regime === 'formation_peer' && i.formationName === ctrl.formationName);
        assert.ok(peer, `F1 must find ${ctrl.formationName} on peer ${ctrl.selection.starId}`);
        assert.equal(peer.starId, ctrl.selection.starId);
        assert.deepEqual(peer.cohostStarIds, ctrl.expectedCohosts, `F1 ${ctrl.formationName} on ${ctrl.selection.starId} must preserve primary host star in cohostStarIds`);
    }

    // Honestly withheld tai_loc_giap_ma:1 MUST NOT be served on its positive ENGINE_CAST witness
    const df03Spec = A2_UNIT_SPECS.find((s) => s.unitId === 'P3:formation:tai_loc_giap_ma:1');
    for (const starId of df03Spec.positivePeerStars) {
        const body = await postV3(df03Spec.positiveWitness, { starId, palaceId: df03Spec.palaceId });
        assert.equal(
            body.interpretations.some((i) => i.regime === 'formation_peer' && i.formationName === df03Spec.formationName),
            false,
            `Honestly withheld Tài Lộc Giáp Mã must never be served on ${starId}`
        );
    }
});

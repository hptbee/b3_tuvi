// Increment 2 of the private released-unit synthesis (docs/engineering/M6_RELEASED_SYNTHESIS.md): chart-wide dedup and
// cross-references, countervailing groups with attributions, Mệnh–Thân–Cục, Phúc–Tài–Quan, formation linkage, labels.
// Pure section builders plus one build with injected fake runtimes; nothing loads the release derivation or Git authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReleasedSynthesis } from '../src/interpretation/releasedSynthesis.js';
import {
    GROUP_LABELS_VI, SECTION_LABELS_VI, POLARITY_LABELS_VI, GAP_TEXT_VI, countervailingGroup, buildEvidenceIndex,
    buildAttributionSummary, buildFormationLinkage, buildFourLayerIsolationSummary, buildMenhThanCuc,
    buildTamPhuongTuChinhLinkage, buildTemporalReadiness, buildFourLayerLimitations,
} from '../src/interpretation/releasedSynthesisSections.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const INPUT = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };
const chart = normalizedChartCastOf({ ...INPUT, name: '' }).chart;
const host = chart.palaces.find((p) => p.stars.some((s) => s.category === 'chinh_tinh') && p.stars.filter((s) => s.category === 'phu_tinh').length >= 1);
assert.ok(host, 'fixture chart needs a palace with a chính tinh and a phụ tinh');
const PALACE = host.functionId;
const major = host.stars.find((s) => s.category === 'chinh_tinh');
const minor = host.stars.find((s) => s.category === 'phu_tinh');
const HAN = /[㐀-鿿豈-﫿]/;

const ev = (id, sourcePolarity, attributionVi = `nguồn ${id}`) => ({ evidenceId: `unit:${id}`, unitId: id, contentDigest: `d-${id}`, starId: 's', sourcePolarity,
    content: { attributionVi, sourceDisclosureVi: 'ghi chú nguồn' } });

test('countervailing keeps both sides with attributions, never nets or picks a winner', () => {
    const g = countervailingGroup([ev('a', 'favourable'), ev('b', 'unfavourable'), ev('c', 'mixed'), ev('d', 'neutral')], 'menh');
    assert.equal(g.functionId, 'menh');
    assert.deepEqual(g.sides.favourable.map((x) => x.unitId), ['a']);
    assert.deepEqual(g.sides.unfavourable.map((x) => x.unitId), ['b']);
    assert.deepEqual(g.sides.mixed.map((x) => x.unitId), ['c']);
    assert.equal(g.sides.favourable[0].attributionVi, 'nguồn a');
    assert.deepEqual(g.bySourcePolarity, { favourable: ['unit:a'], unfavourable: ['unit:b'], mixed: ['unit:c'], neutral: ['unit:d'] });
    assert.deepEqual(g.sides.neutral.map((x) => x.unitId), ['d']);
    assert.equal(g.winner, null);
    assert.equal(g.netting, false);
    assert.equal(g.contradiction, false);
    assert.equal(g.bothSidesKept, true);
    assert.equal(countervailingGroup([ev('a', 'favourable'), ev('c', 'mixed')], 'menh'), null);
});

test('evidence index cites each unit once and records every other mention as a cross-reference', () => {
    const palaces = [{ functionId: 'quan_loc', evidence: [ev('x', 'favourable'), ev('y', 'neutral')] }, { functionId: 'menh', evidence: [] }];
    const cross = [
        { functionId: 'menh', tamPhuongEvidence: [{ functionId: 'quan_loc', evidenceIds: ['unit:x'] }], pairPeers: [] },
        { functionId: 'quan_loc', tamPhuongEvidence: [], pairPeers: [{ evidenceId: 'unit:x', peerEvidenceId: 'unit:y', peerServed: true }] },
    ];
    const index = buildEvidenceIndex(palaces, cross, { phucTaiQuan: ['unit:x', 'unit:x'] }, [{ evidenceId: 'unit:x', functionId: 'tai_bach', starId: 's2' }]);
    assert.equal(index.length, 2);
    const x = index.find((e) => e.unitId === 'x');
    assert.equal(x.homeFunctionId, 'quan_loc');
    assert.equal(x.fullCitationCount, 1);
    assert.deepEqual(x.citedBy.map((c) => c.via).sort(), ['SECOND_SELECTION', 'SECTION:phucTaiQuan', 'TAM_PHUONG_TU_CHINH']);
    assert.deepEqual(index.find((e) => e.unitId === 'y').citedBy.map((c) => c.via), ['PAIR_PEER']);
    assert.equal(x.attributionVi, 'nguồn x');
    assert.equal(x.sourcePolarity, 'favourable');
    const summary = buildAttributionSummary(index);
    assert.equal(summary.totalReleasedUnits, 2);
    assert.equal(summary.crossSourceMerge, 'FORBIDDEN');
    assert.equal(summary.byAttribution.length, 2);
});

test('formation linkage is structure only and fails closed', () => {
    const fake = () => ({ status: 'EVALUATED', reasonCodes: [], results: [
        { definitionId: 'FD-T1', formationId: 'f1', name: 'n1', usage: 'unsourced_peer', status: 'UNRESOLVED', anchors: ['menh', 'quan_loc'], matchedAnchors: ['menh'], reasonCodes: [] },
        { definitionId: 'FD-T2', formationId: 'f2', name: 'n2', status: 'DOES_NOT_APPLY', anchors: ['menh'], matchedAnchors: [], reasonCodes: [] }] });
    const out = buildFormationLinkage(chart, fake);
    assert.ok(out.items.every((f) => f.interpretationAllowed === false && f.interpretation === null && f.structureOnly === true));
    assert.deepEqual(out.palaceLinks.menh.map((l) => [l.definitionId, l.anchorMatched, l.usage]), [['FD-T1', true, 'unsourced_peer']]);
    assert.equal(out.items.find((f) => f.definitionId === 'FD-T2').usage, null);
    assert.deepEqual(out.palaceLinks.quan_loc.map((l) => [l.definitionId, l.anchorMatched]), [['FD-T1', false]]);
    assert.deepEqual(out.palaceLinks.phu_the, []);
    const broken = buildFormationLinkage(chart, () => { throw Error('x'); });
    assert.equal(broken.status, 'NOT_EVALUABLE');
    assert.deepEqual(broken.items, []);
});

test('Mệnh–Thân–Cục carries calculated facts and gap markers, no reading', () => {
    const empty = Object.fromEntries(chart.palaces.map((p) => [p.functionId, { evidence: [] }]));
    const s = buildMenhThanCuc(chart, empty);
    assert.equal(s.menh.gapTextVi, GAP_TEXT_VI);
    assert.equal(s.cuc.factStatus, 'CALCULATED');
    assert.equal(s.cuc.gapTextVi, GAP_TEXT_VI);
    assert.equal(s.cuc.interpretation, null);
    assert.equal(s.than.overlay, true);
    assert.equal(s.interpretation, null);
});

test('labels are fixed Vietnamese headings without Han characters', () => {
    for (const label of [...Object.values(GROUP_LABELS_VI), ...Object.values(SECTION_LABELS_VI), ...Object.values(POLARITY_LABELS_VI), GAP_TEXT_VI]) {
        assert.equal(typeof label, 'string');
        assert.ok(!HAN.test(label), label);
    }
    assert.deepEqual(Object.keys(GROUP_LABELS_VI), ['majorStarHosted', 'supporting', 'countervailing', 'conditional', 'unresolved', 'periodDependent']);
});

test('built synthesis wires the sections, dedups a second surfacing and stays WITHHELD', async () => {
    const content = (starId, polarity) => ({ starId, palace: PALACE, cohostStarIds: [], polarity, paragraphs: [`p:${starId}`], applicability: 'APPLIES', attributionVi: `nguồn ${starId}` });
    // Both selections serve the same unit: the second is a cross-reference, not a second citation.
    const runtime = {
        activeDecisionIds: () => [],
        authorizedSelections: () => [{ starId: major.starId, palaceId: PALACE }, { starId: minor.starId, palaceId: PALACE }],
        interpretIdentified: (input, selection) => ({ response: { availability: 'released', interpretations: [content(major.starId, 'favourable')] },
            served: [{ unitId: `P2:${major.starId}:${PALACE}:1`, candidateId: 'c', contentDigest: 'd', servedUnder: null }], undetermined: [], traceStatus: 'COMPLETE' }),
    };
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: runtime, formationEvaluator: () => ({ status: 'EVALUATED', reasonCodes: [], results: [] }) });
    assert.equal(out.ok, true);
    const total = out.palaces.reduce((n, p) => n + p.evidence.length, 0);
    assert.equal(total, 1);
    const entry = out.wholeChart.evidenceIndex.find((e) => e.unitId === `P2:${major.starId}:${PALACE}:1`);
    assert.ok(entry.citedBy.some((c) => c.via === 'SECOND_SELECTION' && c.starId === minor.starId));
    assert.equal(out.wholeChart.menhThanCuc.labelVi, SECTION_LABELS_VI.menhThanCuc);
    assert.equal(out.wholeChart.formationLinkage.interpretationAllowed, false);
    assert.ok(!('palaceLinks' in out.wholeChart.formationLinkage));
    assert.ok(out.palaces.every((p) => Array.isArray(p.formationLinks) && p.groupLabelsVi.majorStarHosted === GROUP_LABELS_VI.majorStarHosted));
    assert.deepEqual(out.wholeChart.countervailingGroups, []);
    assert.equal(out.publication, 'WITHHELD');
    assert.ok(!/"score"|"verdict"|"rank"/.test(JSON.stringify(out)));
});

test('tamPhuongTuChinhLinkage, temporalReadiness and fourLayerLimitations respect capability state and stay WITHHELD', () => {
    const empty = Object.fromEntries(chart.palaces.map((p) => [p.functionId, { evidence: [], structure: p.relations ? { relations: p.relations } : p.structure }]));
    const tp = buildTamPhuongTuChinhLinkage(empty, 'menh');
    assert.equal(tp.focalFunctionId, 'menh');
    assert.equal(tp.method, 'NONE');
    assert.equal(tp.causalRelation, 'NOT_ASSERTED');
    assert.equal(tp.geometry.relation, 'GEOMETRY_ONLY');
    const trUnknown = buildTemporalReadiness(null);
    assert.equal(trUnknown.luuThaiTuePointer.status, 'UNKNOWN_NO_CAPABILITY');
    const trInactive = buildTemporalReadiness([]);
    assert.equal(trInactive.luuThaiTuePointer.status, 'INACTIVE');
    const trActive = buildTemporalReadiness(['MDC-D7/1#D7-LN1']);
    assert.equal(trActive.luuThaiTuePointer.status, 'ACTIVE');
    assert.equal(trActive.luuThaiTuePointer.meaningAuthorized, false);
    assert.equal(trActive.publication, 'WITHHELD');
    const lim = buildFourLayerLimitations([], { status: 'EVALUATED' }, []);
    assert.equal(lim.fourLayerGates.layer3FormationAuthority.proseEligibility, 'WITHHELD');
    assert.equal(lim.fourLayerGates.layer4SynthesisAndTemporal.publication, 'WITHHELD');
    assert.equal(lim.invariants.numericScoring, 'FORBIDDEN');
});

test('P6E-T004 AC1: buildFourLayerIsolationSummary derives releasedFormationCount and formationsStatus from controlled formationLinkage', () => {
    const d2Keys = ['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT'];
    const linked = [{ formationId: 'combo_28', definitionId: 'FD-P3-28' }];

    // Without D-2 authority, always WITHHELD and count 0 even if linkedFormations is populated
    const noAuth = buildFourLayerIsolationSummary({
        sections: { formationLinkage: { d2Active: true, status: 'ACTIVE_LINKED', linkedFormations: linked } },
        evidenceUnits: [],
        activeAuthorityKeys: [],
    });
    assert.equal(noAuth.layer3FormationsAndTemporal.formationsStatus, 'WITHHELD_PENDING_MDC_D2_1');
    assert.equal(noAuth.layer3FormationsAndTemporal.releasedFormationCount, 0);

    // D-2 active with 0 linked formations preserves AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS
    const activeZero = buildFourLayerIsolationSummary({
        sections: { formationLinkage: { d2Active: true, status: 'INACTIVE_PENDING_D2_AND_RELEASE', linkedFormations: [] } },
        evidenceUnits: [],
        activeAuthorityKeys: d2Keys,
    });
    assert.equal(activeZero.layer3FormationsAndTemporal.formationsStatus, 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS');
    assert.equal(activeZero.layer3FormationsAndTemporal.releasedFormationCount, 0);

    // D-2 active with ACTIVE_LINKED but missing/false d2Active fails closed to 0
    const missingD2Active = buildFourLayerIsolationSummary({
        sections: { formationLinkage: { status: 'ACTIVE_LINKED', linkedFormations: linked } },
        evidenceUnits: [],
        activeAuthorityKeys: d2Keys,
    });
    assert.equal(missingD2Active.layer3FormationsAndTemporal.formationsStatus, 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS');
    assert.equal(missingD2Active.layer3FormationsAndTemporal.releasedFormationCount, 0);

    // D-2 active with d2Active: true and ACTIVE_LINKED reports actual matched count and AUTHORITY_ACTIVE_LINKED_UNITS
    const activeLinked = buildFourLayerIsolationSummary({
        sections: { formationLinkage: { d2Active: true, status: 'ACTIVE_LINKED', linkedFormations: linked } },
        evidenceUnits: [],
        activeAuthorityKeys: d2Keys,
    });
    assert.equal(activeLinked.layer3FormationsAndTemporal.formationsStatus, 'AUTHORITY_ACTIVE_LINKED_UNITS');
    assert.equal(activeLinked.layer3FormationsAndTemporal.releasedFormationCount, 1);

    // Mixed valid + invalid linked entries fail closed to 0 (raw-vs-filtered parity)
    const activeMixed = buildFourLayerIsolationSummary({
        sections: { formationLinkage: { d2Active: true, status: 'ACTIVE_LINKED', linkedFormations: [...linked, { formationId: '' }] } },
        evidenceUnits: [],
        activeAuthorityKeys: d2Keys,
    });
    assert.equal(activeMixed.layer3FormationsAndTemporal.formationsStatus, 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS');
    assert.equal(activeMixed.layer3FormationsAndTemporal.releasedFormationCount, 0);

    // Invalid linked entries missing formationId are never counted
    const activeInvalid = buildFourLayerIsolationSummary({
        sections: { formationLinkage: { d2Active: true, status: 'ACTIVE_LINKED', linkedFormations: [{ formationId: '' }, null] } },
        evidenceUnits: [],
        activeAuthorityKeys: d2Keys,
    });
    assert.equal(activeInvalid.layer3FormationsAndTemporal.formationsStatus, 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS');
    assert.equal(activeInvalid.layer3FormationsAndTemporal.releasedFormationCount, 0);
});

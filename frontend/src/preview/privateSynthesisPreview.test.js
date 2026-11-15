// Synthetic contract controls for the private M6/M7 preview adapters. Fixture values are engineering placeholders
// (SYNTHETIC_ONLY), not readings, releases or expected chart positions.
import { expect, it } from 'vitest';
import { createPreviewRequest } from './localProvider.js';
import { adaptReleasedSynthesisPreview, adaptTemporalEvaluationPreview, validBrightnessAuthority, temporalAdoptionViolation, OWNER_ADOPTED_TEMPORAL_CONVENTIONS } from './privateSynthesisPreview.js';

const committed = {
  chart: { normalizedChart: { ok: true, schoolId: 'vn-tam-hop-default', input: { name: 'x', day: 1, month: 2, year: 1990, hour: 3, gender: 1 }, palaces: [] },
    calendar: { convention: 'b3-vietnamese-utc7/v1' } },
  input: { day: 1, month: 2, year: 1990, hour: 3, gender: 1 },
};
const clone = v => JSON.parse(JSON.stringify(v));
const digestOf = async selection => (await createPreviewRequest({ selection, committed })).chartDigest;
const FUNCTIONS = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];

// ---- M6 released synthesis ------------------------------------------------------------------------------------
const synthSelection = { kind: 'released-synthesis', chartId: 'v3-synthetic' };
const evidence = { evidenceId: 'unit:SYNTHETIC_ONLY:1', kind: 'RELEASED_UNIT', unitId: 'SYNTHETIC_ONLY:1', candidateId: 'c', contentDigest: 'a'.repeat(64),
  palaceId: 'menh', starId: 'tu_vi', hostCategory: 'chinh_tinh', cohostStarIds: [], sourcePolarity: 'favourable', applicability: 'APPLIES', servedUnder: null,
  requiredPairPeer: null, content: { starId: 'tu_vi', palace: 'menh', cohostStarIds: [], polarity: 'favourable', paragraphs: ['SYNTHETIC_ONLY'], applicability: 'APPLIES' } };
const palace = functionId => ({ functionId, structure: { branchId: 1, stars: [], tuHoa: [], formations: [] }, evidence: functionId === 'menh' ? [clone(evidence)] : [],
  groups: { majorStarHosted: functionId === 'menh' ? [evidence.evidenceId] : [], supporting: [], countervailing: [], conditional: [], unresolved: [], periodDependent: [], periodDependentReason: 'NO_RELEASED_TEMPORAL_UNIT' },
  gaps: [], generalKnowledgeRefs: [], method: 'NONE', interpretation: null, publication: 'WITHHELD' });
async function synthWire() {
  const revision = await digestOf(synthSelection);
  return { schemaVersion: 'v3-released-synthesis-preview/1', selection: { ...synthSelection }, state: 'ready', natal: { chartId: `natal:${revision}`, revision },
    synthesis: { schema: 'b3.private-released-synthesis/1', ok: true, audience: 'PRIVATE_INTERNAL', publication: 'WITHHELD', schoolId: 'vn-tam-hop-default', synthesisDigest: 'b'.repeat(64),
      palaces: FUNCTIONS.map(palace), wholeChart: { method: 'NONE', interpretation: null, publication: 'WITHHELD' } } };
}

it('accepts a well-formed released-only synthesis bound to the committed chart', async () => {
  const model = await adaptReleasedSynthesisPreview(await synthWire(), synthSelection, committed);
  expect(model.state).toBe('ready');
  expect(model.synthesis.palaces[0].groups.majorStarHosted).toEqual([evidence.evidenceId]);
});

it('rejects any synthesis that is not WITHHELD at the DTO, dossier or whole-chart level', async () => {
  for (const edit of [w => { w.synthesis.publication = 'RELEASED'; }, w => { delete w.synthesis.publication; },
    w => { w.synthesis.palaces[3].publication = 'RELEASED'; }, w => { w.synthesis.wholeChart.publication = 'PUBLIC'; }]) {
    const wire = await synthWire(); edit(wire);
    expect((await adaptReleasedSynthesisPreview(wire, synthSelection, committed)).state).toBe('invalid_response');
  }
});

it('binds the synthesis response to the committed chart digest and school', async () => {
  for (const edit of [w => { w.natal.revision = 'f'.repeat(64); }, w => { w.natal.chartId = 'natal:other'; }, w => { delete w.natal; },
    w => { w.synthesis.schoolId = 'other-school'; }, w => { w.selection.chartId = 'v3-other'; }]) {
    const wire = await synthWire(); edit(wire);
    expect((await adaptReleasedSynthesisPreview(wire, synthSelection, committed)).state).toBe('invalid_response');
  }
  const otherCommitted = { ...committed, input: { ...committed.input, hour: 4 }, chart: { ...committed.chart, normalizedChart: { ...committed.chart.normalizedChart, input: { ...committed.chart.normalizedChart.input, hour: 4 } } } };
  expect((await adaptReleasedSynthesisPreview(await synthWire(), synthSelection, otherCommitted)).state).toBe('invalid_response');
});

it('rejects evidence that is not a served released APPLIES unit and non-collapsed general knowledge', async () => {
  for (const edit of [w => { w.synthesis.palaces[0].evidence[0].kind = 'PRIVATE_UNIT'; }, w => { w.synthesis.palaces[0].evidence[0].applicability = 'UNRESOLVED'; },
    w => { w.synthesis.palaces[0].evidence[0].content.applicability = 'CONTESTED'; }, w => { w.synthesis.palaces[0].evidence[0].content.paragraphs = []; },
    w => { w.synthesis.palaces[0].generalKnowledgeRefs = [{ starId: 'ta_phu', scope: 'general', contextual: true, presentation: 'COLLAPSED_OPTIONAL' }]; },
    w => { w.synthesis.palaces[0].groups = { ...w.synthesis.palaces[0].groups, majorStarHosted: undefined }; }]) {
    const wire = await synthWire(); edit(wire);
    expect((await adaptReleasedSynthesisPreview(wire, synthSelection, committed)).state).toBe('invalid_response');
  }
});

it('reports a refused synthesis by code without palaces', async () => {
  const wire = await synthWire();
  wire.synthesis = { schema: 'b3.private-released-synthesis/1', ok: false, code: 'RUNTIME_UNAVAILABLE', audience: 'PRIVATE_INTERNAL', publication: 'WITHHELD', palaces: [], wholeChart: null };
  expect(await adaptReleasedSynthesisPreview(wire, synthSelection, committed)).toEqual({ state: 'refused', code: 'RUNTIME_UNAVAILABLE' });
});

// ---- M7 temporal evaluation -----------------------------------------------------------------------------------
const tSelection = { kind: 'temporal-evaluation', chartId: 'v3-synthetic', requestId: 'r1',
  evaluation: { schemaVersion: 'b3.temporal-evaluation-request/1', view: { date: { year: 2026, month: 6, day: 1 }, timezone: 'Asia/Ho_Chi_Minh' }, conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' } } };
const conventions = [
  { id: 'CALENDAR_B3_VIETNAMESE_UTC7_V1', adoption: 'OWNER_ADOPTED' }, { id: 'TIMEZONE_ASIA_HO_CHI_MINH', adoption: 'OWNER_ADOPTED' },
  { id: 'DAI_VAN_MODERN_IZTRO', adoption: 'NOT_ADOPTED' }, { id: 'DAI_VAN_TU_HOA_MODERN_IZTRO', adoption: 'NOT_ADOPTED' },
  { id: 'ANNUAL_TU_HOA', adoption: 'BLOCKED' }, { id: 'ANNUAL_THIEN_DUC_NGUYET_DUC', adoption: 'NOT_ADOPTED' },
];
const candidate = { contextId: 'temporal:x', sourceProfileId: 'P7-C-IZTRO', conventionId: 'DAI_VAN_MODERN_IZTRO', profileAdoption: 'NOT_ADOPTED',
  calculationStatus: 'SUPPORTED', physicalBranch: { name: 'Dần', index: 2 }, reasonCodes: [] };
async function temporalWire() {
  const revision = await digestOf(tSelection);
  return { schemaVersion: 'v3-temporal-evaluation-preview/1', selection: clone(tSelection), state: 'ready', evaluation: {
    schemaVersion: 'b3.temporal-evaluation/1', natal: { chartId: `natal:${revision}`, revision }, conventions: clone(conventions),
    layers: [{ layerId: 'DAI_VAN', resolution: 'UNRESOLVED', resolvedBranch: null, candidates: [clone(candidate)], reasonCodes: ['PROFILE_NOT_ADOPTED'] }],
    transformations: [{ transformationId: 'DAI_VAN_TU_HOA', conventionId: 'DAI_VAN_TU_HOA_MODERN_IZTRO', profileAdoption: 'NOT_ADOPTED', resolution: 'UNRESOLVED', mutagens: [] },
      { transformationId: 'ANNUAL_TU_HOA', conventionId: 'ANNUAL_TU_HOA', profileAdoption: 'BLOCKED', resolution: 'UNRESOLVED', mutagens: [] }],
    annualStars: [{ annualStarId: 'thien_duc', conventionId: 'ANNUAL_THIEN_DUC_NGUYET_DUC', profileAdoption: 'NOT_ADOPTED', resolution: 'UNRESOLVED', branchIndex: 4 }],
    overlays: [{ branchIndex: 2, pointers: [{ source: 'DAI_VAN', ref: 'temporal:x', sourceProfileId: 'P7-C-IZTRO', profileAdoption: 'NOT_ADOPTED', resolution: 'UNRESOLVED' },
      { source: 'ANNUAL_STAR:thien_duc', ref: 'thien_duc', sourceProfileId: 'ANNUAL_THIEN_DUC_NGUYET_DUC', profileAdoption: 'NOT_ADOPTED', resolution: 'UNRESOLVED' }] }],
    signals: [{ kind: 'POINTER_OVERLAP', branchIndex: 2, sources: ['ANNUAL_STAR:thien_duc', 'DAI_VAN'], resolution: 'UNRESOLVED', disposition: 'UNRESOLVED_CANDIDATE_COINCIDENCE_NO_NETTING',
      provenance: [{ source: 'ANNUAL_STAR:thien_duc', resolution: 'UNRESOLVED', profileAdoption: ['NOT_ADOPTED'] }, { source: 'DAI_VAN', resolution: 'UNRESOLVED', profileAdoption: ['NOT_ADOPTED'] }] },
      { kind: 'CALENDAR_CONVENTION_DISCLOSURE', reasonCodes: [], disposition: 'DISCLOSED_POSITIONS_KEPT' }],
    prose: { items: [], gaps: [] }, polarityNetting: 'NOT_PERFORMED', scoring: 'NONE', interpretation: null, interpretationStatus: 'UNAVAILABLE',
    publicRelease: 'WITHHELD', method: 'NONE', evaluationId: `temporal-evaluation:${'c'.repeat(64)}` } };
}

it('accepts an all-UNRESOLVED temporal evaluation (Thiên Đức UNRESOLVED) bound to the committed chart', async () => {
  const model = await adaptTemporalEvaluationPreview(await temporalWire(), tSelection, committed);
  expect(model.state).toBe('ready');
  expect(model.evaluation.annualStars[0].resolution).toBe('UNRESOLVED');
  expect(OWNER_ADOPTED_TEMPORAL_CONVENTIONS).toEqual(['CALENDAR_B3_VIETNAMESE_UTC7_V1', 'TIMEZONE_ASIA_HO_CHI_MINH']);
});

it('rejects any RESOLVED* value without an OWNER_ADOPTED convention', async () => {
  const edits = [
    e => { e.layers[0].resolution = 'RESOLVED'; e.layers[0].resolvedBranch = 2; },
    e => { e.transformations[0].resolution = 'RESOLVED'; },
    e => { e.annualStars[0].resolution = 'RESOLVED_PLACEMENT_ONLY'; },
    e => { e.overlays[0].pointers[0].resolution = 'RESOLVED'; },
    e => { e.overlays[0].pointers[0].resolution = 'MAYBE'; },
    e => { e.signals[0].resolution = 'RESOLVED'; },
    e => { e.signals[0].resolution = 'RESOLVED'; e.signals[0].provenance = []; },
    e => { e.signals[1].resolution = 'RESOLVED'; }, // RESOLVED with nothing to check
    e => { e.signals.push({ kind: 'MUTAGEN_STACKING', branchIndex: 2, resolution: 'RESOLVED', disposition: 'STRUCTURAL_NO_POLARITY_NETTING' }); },
    // A server-side claim of adoption is not enough: the frontend allowlist must also change in a reviewed commit.
    e => { e.conventions.find(c => c.id === 'DAI_VAN_MODERN_IZTRO').adoption = 'OWNER_ADOPTED'; e.layers[0].candidates[0].profileAdoption = 'OWNER_ADOPTED';
      e.layers[0].resolution = 'RESOLVED'; e.layers[0].resolvedBranch = 2; },
    // A candidate's adoption must match the register.
    e => { e.layers[0].candidates[0].profileAdoption = 'OWNER_ADOPTED'; },
  ];
  for (const edit of edits) {
    const wire = await temporalWire(); edit(wire.evaluation);
    expect(temporalAdoptionViolation(wire.evaluation)).toBe(true);
    expect((await adaptTemporalEvaluationPreview(wire, tSelection, committed)).state).toBe('invalid_response');
  }
});

it('rejects a temporal evaluation that is not WITHHELD, carries prose or belongs to another chart', async () => {
  for (const edit of [e => { e.publicRelease = 'RELEASED'; }, e => { e.interpretation = 'x'; }, e => { e.prose.items = ['x']; },
    e => { e.natal.revision = 'f'.repeat(64); }, e => { e.scoring = 'WEIGHTED'; }]) {
    const wire = await temporalWire(); edit(wire.evaluation);
    expect((await adaptTemporalEvaluationPreview(wire, tSelection, committed)).state).toBe('invalid_response');
  }
});

// ---- scoped brightness authority -------------------------------------------------------------------------------
const authorityOf = (authority, decisions, decisionStatus) => ({ authority, decisions, decisionStatus, scopeReason: authority === 'NONE' ? 'DN_GRADE_OPEN' : null,
  leafOutcome: decisionStatus === 'ACTIVE' ? 'PER_UNIT_LEAF' : 'UNRESOLVED' });
const majorStar = (starId, a) => ({ starId, category: 'chinh_tinh', hosted: true, brightnessAuthority: a,
  brightnessInterpretation: a.leafOutcome === 'PER_UNIT_LEAF' ? 'ONLY_VIA_RELEASED_UNITS' : 'UNRESOLVED', reading: { status: 'NO_AUTHORIZED_RECORD', servedUnitIds: [], undeterminedUnitIds: [] } });

it('brightness: Mệnh accepts only D-1 and never an MDC-P2BR/1 attribution', () => {
  expect(validBrightnessAuthority(majorStar('tu_vi', authorityOf('MENH_D1', ['MDC-D1-D6/1#D1'], 'INACTIVE')), 'menh')).toBe(true);
  expect(validBrightnessAuthority(majorStar('tu_vi', authorityOf('PALACE_P2BR', ['MDC-P2BR/1#P2-BR'], 'ACTIVE')), 'menh')).toBe(false);
  expect(validBrightnessAuthority(majorStar('tu_vi', authorityOf('MENH_D1', ['MDC-P2BR/1#P2-BR'], 'ACTIVE')), 'menh')).toBe(false);
  expect(validBrightnessAuthority(majorStar('thai_duong', authorityOf('MENH_D1_DN', ['MDC-D1-D6/1#D1', 'MDC-D1-D6/1#DN-COMBINED'], 'ACTIVE')), 'menh')).toBe(true);
});

it('brightness: P2-BR outside Mệnh, P2-BR-DN only at Nô Bộc and Tài Bạch', () => {
  expect(validBrightnessAuthority(majorStar('tu_vi', authorityOf('PALACE_P2BR', ['MDC-P2BR/1#P2-BR'], 'ACTIVE')), 'quan_loc')).toBe(true);
  expect(validBrightnessAuthority(majorStar('tu_vi', authorityOf('MENH_D1', ['MDC-D1-D6/1#D1'], 'ACTIVE')), 'quan_loc')).toBe(false);
  const dn = authorityOf('PALACE_P2BR_DN', ['MDC-P2BR/1#P2-BR', 'MDC-P2BR/1#P2-BR-DN'], 'ACTIVE');
  expect(validBrightnessAuthority(majorStar('thai_duong', dn), 'no_boc')).toBe(true);
  expect(validBrightnessAuthority(majorStar('thai_duong', dn), 'quan_loc')).toBe(false);
  expect(validBrightnessAuthority(majorStar('thai_duong', authorityOf('NONE', [], 'NOT_IN_SCOPE')), 'quan_loc')).toBe(true);
  expect(validBrightnessAuthority(majorStar('thai_duong', authorityOf('PALACE_P2BR', ['MDC-P2BR/1#P2-BR'], 'ACTIVE')), 'quan_loc')).toBe(false);
});

it('brightness: a star-level outcome is never decided, and active status must match the leaf outcome', () => {
  const a = authorityOf('PALACE_P2BR', ['MDC-P2BR/1#P2-BR'], 'ACTIVE');
  expect(validBrightnessAuthority({ ...majorStar('tu_vi', a), brightnessAuthority: { ...a, leafOutcome: 'MATCH' } }, 'quan_loc')).toBe(false);
  expect(validBrightnessAuthority({ ...majorStar('tu_vi', a), brightnessInterpretation: null }, 'quan_loc')).toBe(false);
  expect(validBrightnessAuthority({ ...majorStar('tu_vi', a), brightnessAuthority: { ...a, decisionStatus: 'INACTIVE' } }, 'quan_loc')).toBe(false);
  expect(validBrightnessAuthority({ ...majorStar('tu_vi', a), hosted: false }, 'quan_loc')).toBe(false);
});

it('rejects a synthesis whose Mệnh chính tinh is attributed to MDC-P2BR/1', async () => {
  const wire = await synthWire();
  wire.synthesis.palaces[0].structure.stars = [majorStar('tu_vi', authorityOf('PALACE_P2BR', ['MDC-P2BR/1#P2-BR'], 'ACTIVE'))];
  expect((await adaptReleasedSynthesisPreview(wire, synthSelection, committed)).state).toBe('invalid_response');
  const ok = await synthWire();
  ok.synthesis.palaces[0].structure.stars = [majorStar('tu_vi', authorityOf('MENH_D1', ['MDC-D1-D6/1#D1'], 'INACTIVE'))];
  expect((await adaptReleasedSynthesisPreview(ok, synthSelection, committed)).state).toBe('ready');
});

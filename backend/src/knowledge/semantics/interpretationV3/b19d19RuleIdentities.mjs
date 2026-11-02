// B19D19: domain-level mutually exclusive predicates. This is NOT a publication or authority gate.
// Do not import this module as a substitute for the registered V3 evaluator, reviewed packets or provenance.
export const B19D19_RULES = Object.freeze({
  PROSE_HOI_CANH: Object.freeze({
    unitId: 'M3:menh:thien_dong:04a',
    layer: 'PROSE',
    branchId: 12,
    stem: 'Canh',
    outcome: '下局',
    executable: false,
  }),
  QA_DAU_CANH: Object.freeze({
    candidateId: 'B19D19-QA-CANH-DAU',
    layer: 'Q_AND_A',
    branchId: 10,
    stem: 'Canh',
    outcome: '終身不守',
    executable: false,
  }),
});

// Necessary operands only. A match here never implies READY, VERIFIED, APPLIES or RELEASED.
// Strictly require the upstream chart facts; no inferred or defaulted branch/stem.
export function matchB19D19NecessaryOperands(input) {
  // Fail closed for null, malformed, arrays and caller-supplied non-chart values.
  const facts = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const { hostStarId, palaceId, branchId, birthStem } = facts;
  const valid = hostStarId === 'thien_dong'
    && palaceId === 'menh'
    && Number.isInteger(branchId)
    && typeof birthStem === 'string';
  return Object.freeze({
    proseHoiCanh: valid && branchId === B19D19_RULES.PROSE_HOI_CANH.branchId && birthStem === 'Canh',
    qaDauCanhContext: valid && branchId === B19D19_RULES.QA_DAU_CANH.branchId && birthStem === 'Canh',
    authority: 'NONE',
    publication: 'WITHHELD',
  });
}

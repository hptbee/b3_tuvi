// This report has no chart execution, review-bundle validation, or authored-unit evidence.
// A static runtime derivation is an upper bound, not proof that the pinned records exist at the accepted base, or that the runtime accepted or served a unit.
export const OP_STATUSES = ['STATIC_RUNTIME_ELIGIBLE', 'RELEASED', 'ANY_LAST_REVIEW_REJECTED', 'ANY_LAST_REVIEW_APPROVED', 'REGISTERED_WITHHELD', 'BLOCKED_WITH_EVIDENCE', 'SOURCE_RESEARCH', 'NOT_RESEARCHED'];

export function operationalStatusOf(cell, units) {
  const matching = units.filter((u) => u.star === cell.star && u.palace === cell.palace);
  const released = matching.filter((u) => u.publication === 'released');
  if (released.length) return released.some((u) => u.runtime.startsWith('yes')) ? 'STATIC_RUNTIME_ELIGIBLE' : 'RELEASED';
  const withheld = matching.filter((u) => u.publication === 'withheld');
  if (withheld.length) {
    // Rejection takes precedence across the cell; neither label asserts all decisions agree.
    if (withheld.some((u) => u.aiState?.decision === 'rejected' && u.aiState.current)) return 'ANY_LAST_REVIEW_REJECTED';
    if (withheld.some((u) => u.aiState?.decision === 'approved' && u.aiState.current)) return 'ANY_LAST_REVIEW_APPROVED';
    return 'REGISTERED_WITHHELD';
  }
  if (cell.cls.startsWith('BLOCKED_') || cell.cls === 'SOURCE_LIMITED' || cell.cls === 'NO_SOURCE') return 'BLOCKED_WITH_EVIDENCE';
  return cell.cls === 'NOT_RESEARCHED' ? 'NOT_RESEARCHED' : 'SOURCE_RESEARCH';
}

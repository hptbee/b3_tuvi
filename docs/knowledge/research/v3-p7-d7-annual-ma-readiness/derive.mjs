// Research-only bounded arithmetic and acceptance diagnostics. These functions
// do not authorize or construct an interpretation unit or production context.
import {fixed} from './common.mjs';
const index = n => Number.isInteger(n) && n >= 0 && n < 12;
export function annualMa(yearBranch) {
  if (!index(yearBranch)) throw Error('VIEW_YEAR_BRANCH_REQUIRED');
  return fixed().annualMaBranchIndices[yearBranch];
}
export function status({required = true, condition, exclusion, peer = false, decisiveConvention = false}) {
  if (!required) return 'NOT_EVALUABLE';
  if (condition === 'NO_MATCH') return 'DOES_NOT_APPLY';
  if (exclusion === 'MATCH') return 'EXCLUDED';
  if (condition === 'UNRESOLVED' || exclusion === 'UNRESOLVED') return 'UNRESOLVED';
  if (condition !== 'MATCH' || exclusion !== 'NO_MATCH') throw Error('INVALID_TRUTH');
  return peer ? 'CONTESTED' : decisiveConvention ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES';
}
// Comparison is bound to independently certified input metadata, not merely
// asserted values. Any mismatch refuses the diagnostic.
export function checkContext(c, trusted, candidate) {
  const contract = fixed()[candidate];
  if (!contract || !c || !trusted) throw Error('MISSING_CONTEXT');
  if (!c.viewDate || !Number.isInteger(c.viewYear) || !index(c.yearBranch)) throw Error('MISSING_VIEW');
  if (c.calendarStatus !== 'RESOLVED') throw Error('UNCERTAIN_CALENDAR');
  for (const k of ['natalRevision', 'natalConventionDigest', 'contextId', 'periodId', 'sourceHash']) {
    if (!c[k] || c[k] !== trusted[k]) throw Error(`BINDING_${k}`);
  }
  for (const k of ['sourceProfileId', 'calculationProfileId', 'periodKind']) {
    if (c[k] !== contract[k]) throw Error(`BINDING_${k}`);
  }
  if (c.yearBranch !== trusted.yearBranch || c.viewYear !== trusted.viewYear || c.viewDate !== trusted.viewDate) throw Error('VIEW_IDENTITY');
  if (c.branchIndexConvention !== 'TY_ZERO') throw Error('BRANCH_CONVENTION');
  if (candidate === 't01') {
    if (!index(c.natalMenhBranch) || c.natalMenhBranch !== trusted.natalMenhBranch) throw Error('NATAL_MENH');
    return c.yearBranch === c.natalMenhBranch ? 'MATCH' : 'NO_MATCH';
  }
  if (!Array.isArray(trusted.functionByBranch) || trusted.functionByBranch.length !== 12 || new Set(trusted.functionByBranch).size !== 12) throw Error('NATAL_MAPPING');
  const annual = c.annual;
  if (!annual || annual.originLayer !== 'ANNUAL' || annual.starId !== contract.starId || annual.contextId !== c.contextId || !annual.instanceId || annual.instanceId !== trusted.annualInstanceId || annual.instanceId === trusted.natalInstanceId) throw Error('ANNUAL_IDENTITY');
  const branch = annualMa(c.yearBranch);
  if (annual.branch !== branch) throw Error('ANNUAL_BRANCH');
  if (annual.functionId !== trusted.functionByBranch[branch]) throw Error('FUNCTION_MAPPING');
  return {branch, functionId: annual.functionId};
}
export function counterfactual({alternative, alternativeMissing, nodeOrigin, side}) {
  if (nodeOrigin !== 'PROJECT_CONVENTION') throw Error('COUNTERFACTUAL_NODE');
  if (!['condition', 'exclusion'].includes(side)) throw Error('COUNTERFACTUAL_SIDE');
  if (alternativeMissing) {
    if (alternative !== 'NEUTRALIZE') throw Error('MISSING_ALTERNATIVE');
    return {truth:side === 'condition' ? 'MATCH' : 'NO_MATCH', alternativeMissing:true};
  }
  if (!['MATCH','NO_MATCH','UNRESOLVED'].includes(alternative)) throw Error('INVALID_ALTERNATIVE');
  return {truth:alternative, alternativeMissing:false};
}
// Checks authored fixture assertions against a separately bound reference. This
// adapter does not evaluate source meaning, and never chooses a calendar candidate.
export function checkFixture(c, trusted) {
  if (!c.solar) return 'MISSING_VIEW_DATE';
  if (!Number.isInteger(c.lunarYear)) return 'MISSING_LUNAR_YEAR';
  if (c.calendarCertainty !== 'DECIDED') return 'CALENDAR_YEAR_UNCERTAIN';
  if (c.yearBranchIndex == null) return 'MISSING_VIEW_YEAR_BRANCH';
  if (c.yearBranchIndex !== trusted.yearBranchIndex) return 'VIEW_YEAR_BRANCH_MISMATCH';
  if (c.solar !== trusted.solar || c.lunarYear !== trusted.lunarYear) return 'VIEW_IDENTITY_MISMATCH';
  if (c.calendarConvention !== trusted.calendarConvention || c.calendarPinId !== trusted.calendarPinId) return 'CALENDAR_BINDING_MISMATCH';
  if (c.natalId !== trusted.natalId || c.natalSourceProfile !== trusted.natalSourceProfile) return 'NATAL_IDENTITY_MISMATCH';
  if (c.natalRevision !== trusted.natalRevision) return 'NATAL_REVISION_MISMATCH';
  if (c.sourceProfileId !== trusted.sourceProfileId) return 'SOURCE_PROFILE_MISMATCH';
  if (c.calculationProfileId !== trusted.calculationProfileId) return 'CALCULATION_PROFILE_MISMATCH';
  if (c.periodId !== trusted.periodId || c.periodKind !== trusted.periodKind) return 'PERIOD_IDENTITY_MISMATCH';
  if (c.expected.contextId !== trusted.contextId || c.contextId !== trusted.contextId) return 'CONTEXT_IDENTITY_MISMATCH';
  if (c.expected.periodId !== trusted.periodId || c.expected.natalRevision !== trusted.natalRevision) return 'EXPECTED_BINDING_MISMATCH';
  if (c.expected.origin !== 'ANNUAL' || c.expected.starId !== 'thien_ma' || c.expected.annualInstanceId !== trusted.expected.annualInstanceId) return 'ANNUAL_INSTANCE_IDENTITY_MISMATCH';
  if (!index(c.expected.branchIndex)) return 'INVALID_BRANCH_INDEX';
  if (c.expected.branchIndex !== annualMa(c.yearBranchIndex)) return 'ANNUAL_BRANCH_MISMATCH';
  if (c.expected.functionId == null) return 'MISSING_NATAL_FUNCTION_MAPPING';
  if (c.expected.functionId !== trusted.expected.functionId) return 'NATAL_FUNCTION_MAPPING_MISMATCH';
  return 'VALID';
}
// Rule E requires an explicit peer relation and function overlap, including
// cross-layer overlap; uncertainty is disclosed rather than assumed absent.
export function ruleE(peer) {
  if (!peer || !['CONFLICT','NONE'].includes(peer.peerEffect) || !['OVERLAP','DISJOINT','UNRESOLVED'].includes(peer.overlap) || !['APPLIES','UNRESOLVED','INACTIVE'].includes(peer.status)) throw Error('PEER_RELATION_REQUIRED');
  if (peer.status === 'INACTIVE' || peer.peerEffect === 'NONE' || peer.overlap === 'DISJOINT') return {live:false,disclosed:true};
  if (peer.overlap === 'UNRESOLVED') return {live:false,disclosed:true,overlap:'UNRESOLVED'};
  return {live:true,disclosed:true};
}

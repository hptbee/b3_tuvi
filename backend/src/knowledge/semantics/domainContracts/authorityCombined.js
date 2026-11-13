// Combined domain authority: ONE capability that unions a genuine v1 owner capability (authority.js) with a genuine AUTHORITY_V2
// capability (authorityV2.js), so existing consumers (domainContractBatch.js, applicability.js, d245Contracts.js, v3Runtime.js) read it
// through the unchanged v1 helpers. Pure (no fs, env or git). The combined minter is claimed here once, at import; no other module can
// mint. A raw v2 capability is still refused by every v1 helper, and a combined capability is refused as v1 evidence by authorityV2.js.
// Fail closed: any problem throws, and the caller (v3Runtime.loadPublishedDomainAuthority) then keeps v1 alone.
import { __claimCombinedAuthorityMinter } from './authority.js';
import { AUTHORITY_V2_MODE, AUTHORITY_V2_LANE, inspectAuthorityV2, activeDecisionsV2, authorityModeV2, profileApprovalV2 } from './authorityV2.js';

const mintCombined = __claimCombinedAuthorityMinter();

/**
 * Combined capability, or null when the v2 lane activates nothing (the caller then keeps the v1 capability unchanged).
 * Throws on a forged/simulated v1 capability, a forged v2 capability, any v2 lane-wide problem, a v2 base other than
 * `expectedRevisionV2`, or a contract active in both lanes.
 */
export function combineDomainAuthority(v1Capability, v2Capability, { expectedRevisionV2 } = {}) {
    const r2 = inspectAuthorityV2(v2Capability);
    if (!r2 || authorityModeV2(v2Capability) !== AUTHORITY_V2_MODE || r2.mode !== AUTHORITY_V2_MODE || r2.lane !== AUTHORITY_V2_LANE || r2.simulated !== false) throw new Error('COMBINED_V2_INVALID');
    if (!Array.isArray(r2.problems) || r2.problems.length) throw new Error('COMBINED_V2_LANE_PROBLEM');
    if (typeof expectedRevisionV2 !== 'string' || r2.trustedBaseRevision !== expectedRevisionV2) throw new Error('COMBINED_V2_BASE_MISMATCH');
    const v2Decisions = [...activeDecisionsV2(v2Capability)].sort();
    if (!v2Decisions.length) return null;
    return mintCombined({ v1Capability, v2Decisions, v2Report: r2, v2ProfileApproval: profileApprovalV2(v2Capability) });
}

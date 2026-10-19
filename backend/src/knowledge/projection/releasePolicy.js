/**
 * Lớp C — đánh giá quyền sử dụng (release eligibility), fail-closed.
 *
 * Bằng chứng đúng và quyền phát hành là hai chiều khác nhau: việc hồ sơ tồn tại, AI_ACCEPTED, đoạn nguồn đã định vị,
 * trích dẫn khớp, profile khớp, AI cross-review hay test pass đều KHÔNG cấp quyền. Chỉ các giá trị trạng thái đã có
 * trong chính sách hiện hành của repo được nhận diện; giá trị lạ luôn bị từ chối (UNKNOWN_STATUS).
 */
import { releasePermissionOf } from '../../interpretation/eligibility.js';

export const INTENDED_USES = Object.freeze(['research_staging', 'internal_interpretation', 'public_interpretation', 'structural_match']);
export const RELEASE_POLICY_VERSION = 'b3.release-policy/1';

/**
 * Từ vựng trạng thái của hồ sơ nghiên cứu (knowledge-records.json) hiện có trong repo, kèm nghĩa với chính sách.
 * Không có giá trị nào cấp quyền runtime hay public: repo chưa định nghĩa từ vựng phát hành cho hồ sơ nghiên cứu.
 * Muốn mở cần một quyết định chính sách được ghi nhận (thêm giá trị ở đây kèm tài liệu và test), không suy từ dữ liệu.
 */
export const RECORD_STATUS_POLICY = Object.freeze({
    researchStorage: Object.freeze({ accepted_for_bounded_research_with_uncertainty: 'bounded_research' }),
    sourceReview: Object.freeze({ not_executed: 'not_reviewed' }),
    runtimeApproval: Object.freeze({ not_requested: 'not_approved' }),
    publicRelease: Object.freeze({ withheld_closed: 'withheld' }),
    interpretationStatus: Object.freeze({ unreviewed: 'unreviewed', sourced: 'sourced', absolute_claim_needs_review: 'needs_review' })
});

/** Giá trị "cấp quyền" theo chính sách. Hiện rỗng cho hồ sơ nghiên cứu. */
export const RECORD_GRANTS = Object.freeze({
    runtimeApproval: Object.freeze([]),
    publicRelease: Object.freeze([]),
    sourceReview: Object.freeze([])
});

const deny = (...reasons) => ({ allowed: false, reasons });
const allow = () => ({ allowed: true, reasons: [] });

/**
 * @param {{ researchStorage, sourceReview, runtimeApproval, publicRelease, interpretationStatus }} input trạng thái thô
 * @param {{ statusPolicy?, grants? }} [policy] chỉ dùng để test; mặc định là chính sách của repo
 */
export function evaluateRecordRelease(input, { statusPolicy = RECORD_STATUS_POLICY, grants = RECORD_GRANTS } = {}) {
    const anomalies = [];
    const known = {};
    for (const field of Object.keys(statusPolicy)) {
        const value = input?.[field];
        if (typeof value !== 'string' || !Object.hasOwn(statusPolicy[field], value)) {
            anomalies.push(`UNKNOWN_STATUS:${field}=${JSON.stringify(value ?? null)}`);
            known[field] = null;
        } else {
            known[field] = value;
        }
    }
    const granted = (field) => known[field] !== null && (grants[field] || []).includes(known[field]);
    const uses = {};

    uses.research_staging = known.researchStorage ? allow() : deny(...anomalies.filter((a) => a.includes(':researchStorage=')));

    const internal = [];
    if (anomalies.length) internal.push(...anomalies);
    if (!granted('sourceReview')) internal.push('SOURCE_REVIEW_NOT_GRANTED');
    if (!granted('runtimeApproval')) internal.push('RUNTIME_APPROVAL_NOT_GRANTED');
    if (known.interpretationStatus !== 'sourced') internal.push('INTERPRETATION_NOT_SOURCED');
    uses.internal_interpretation = internal.length ? deny(...internal) : allow();

    const pub = [...internal];
    if (!granted('publicRelease')) pub.push('PUBLIC_RELEASE_NOT_GRANTED');
    // Public permission without every internal gate is contradictory, never a partial grant.
    if (granted('publicRelease') && internal.length) pub.push('CONTRADICTORY_ELIGIBILITY');
    uses.public_interpretation = pub.length ? deny(...pub) : allow();

    uses.structural_match = deny('NOT_APPLICABLE_RECORD_TYPE');

    return {
        policyVersion: RELEASE_POLICY_VERSION,
        uses,
        internalAllowed: uses.internal_interpretation.allowed,
        publicAllowed: uses.public_interpretation.allowed,
        anomalies
    };
}

const CLAIM_RELEASE_VALUES = new Set(['withheld', 'owner_released']);

/**
 * Trạng thái phát hành tĩnh của claim trong interpretation-claims.json, theo đúng cổng hiện có
 * (eligibility.js: releasePermissionOf, approvedForInterpretation, interpretationStatus, sourceReviewStatus, binding).
 * Điều kiện theo từng lá số vẫn do pipeline runtime đánh giá; đây chỉ là trần quyền.
 */
export function evaluateClaimRelease(claim, binding) {
    const anomalies = [];
    if (!CLAIM_RELEASE_VALUES.has(claim?.releasePermission)) {
        anomalies.push(`UNKNOWN_STATUS:releasePermission=${JSON.stringify(claim?.releasePermission ?? null)}`);
    }
    const internal = [...anomalies];
    // Same static gates as claimEligibility (eligibility.js); chart conditions remain runtime-only.
    if (claim?.usage === 'synthetic_test_fixture') internal.push('SYNTHETIC_FIXTURE');
    if (!claim?.sourceId && !(claim?.sourceReferences || []).length) internal.push('MISSING_SOURCE');
    if (claim?.formulaComparisonStatus !== 'MATCH') internal.push('FORMULA_NOT_MATCHED');
    if (claim?.approvedForInterpretation !== true) internal.push('NOT_APPROVED_FOR_INTERPRETATION');
    if (claim?.interpretationStatus !== 'sourced') internal.push('INTERPRETATION_NOT_SOURCED');
    if (claim?.sourceReviewStatus !== 'AI_CROSS_REVIEWED') internal.push('SOURCE_REVIEW_NOT_RECORDED');
    if (!binding?.ok) internal.push(`BINDING_NOT_VERIFIED:${binding?.reason || 'unknown'}`);

    const released = anomalies.length === 0 && releasePermissionOf(claim) === 'owner_released';
    const pub = [...internal];
    if (!released) pub.push('PUBLIC_RELEASE_WITHHELD');
    if (released && internal.length) pub.push('CONTRADICTORY_ELIGIBILITY');

    const uses = {
        research_staging: allow(),
        internal_interpretation: internal.length ? deny(...internal) : allow(),
        public_interpretation: pub.length ? deny(...pub) : allow(),
        structural_match: deny('NOT_APPLICABLE_CLAIM_TYPE')
    };
    return {
        policyVersion: RELEASE_POLICY_VERSION,
        uses,
        internalAllowed: uses.internal_interpretation.allowed,
        publicAllowed: uses.public_interpretation.allowed,
        runtimeConditionsRequired: true,
        anomalies
    };
}

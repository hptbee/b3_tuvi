# Owner decision brief

**Decision requested, not recorded:** choose an eligible reviewer strategy to resume independent editorial verification. Current policy registers Claude Opus default and Fable escalation only. Claude is unavailable according to the sprint brief; actual availability was not independently verified. OpenAI is not eligible under current policy or OD-P2-02.

Recommendation: approve exploration/implementation of **B with C**, the explicitly authorized GPT default strategy operated by a distinct nonauthor reviewer, only after satisfying the blocked activation conditions in [proposal v1](GPT_REVIEWER_POLICY_PROPOSAL.md). A remains the lower-change fallback if a registered Claude default becomes demonstrably available. No choice itself approves any interpretation.

The exact proposed tuple is provider `openai`, model `gpt-6.1-sol` (configured host identifier, pending independent durable identity evidence), reasoning `medium`, display GPT 6.1 Sol, candidate profile `gpt-sol-editorial`, role `ai_editorial_verification`, tier `default`. Approve only that tuple; if external evidence requires another exact identifier, revise the proposal and decision. Preserve Opus/Sonnet default eligibility and Fable escalation without broadening OD-P2-02.

The owner authorization must explicitly state:

1. Whether to introduce that new default reviewer under policy/3, with all seven rubric dimensions and HIGH/MEDIUM blockers intact.
2. The recorded owner identity/time/basis and registration route: actual owner record, or a new narrowly bounded AI registration delegation with truthful registrar identity. Existing Claude delegation is insufficient.
3. Required independence assignments, external model/Medium evidence inspection, and versioned provenance-manifest enforcement; no same-author self-review.
4. Escalation behavior: retain Fable, withhold unresolved cases while eligible escalation is unavailable; no substitute model without another authorization.
5. Separate policy implementation, registration merge and real review change; all four V3 records remain withheld during eligibility/registration work.
6. Revocation expectations: append-only history remains; revocation needs a separately reviewed policy mechanism, not profile deletion or report replacement.

This packet grants none of these permissions. It records no owner signature, authorization timestamp, approval report or publication decision. The main-library historical Tử Vi release remains distinct from all four current V3 records, which each have no decision. See [audit](CURRENT_POLICY_AUDIT.md) for full digests and source locators.

Residual risks requiring an informed decision: repository JSON cannot attest the external model; self-reported session IDs can be forged; unprotected direct pushes can bypass intended trust boundaries; a later two-change forgery is not prevented by append-only validation. Existing policy strongly recommends branch rules, but OD-P2-01 removed them as a registration prerequisite. The parent session's branch-protection API read returned 403 “Resource not accessible by integration”; actual rules remain unknown. Review or registration cannot authenticate historical sources or clear rights.

After an actual owner decision, follow [implementation handoff](IMPLEMENTATION_HANDOFF.md); do not feed this proposal to release tooling as an authorization record.

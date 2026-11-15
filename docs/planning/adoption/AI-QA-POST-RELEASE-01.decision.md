# AI-QA-POST-RELEASE-01: post-release correction path for V3 records (AI-delegated decision)

**Recorded by:** Claude Code (claude-opus-5-5), AI agent, 2026-11-09. Not a human or owner record.

## Authority

The owner delegated domain and QA decisions for the Chính tinh campaign to AI agents in chat on 2026-11-09. The Lead agent relayed this delegation in its task brief. The recording agent did not see the owner's message, so it quotes none. The canonical record of that delegation is the `AI_DELEGATED_DOMAIN_DECISION` contract that a parallel agent is adding on branch `chinhtinh/d1-resolution`. That contract was not yet published when this was written. If it does not cover QA decisions, this record has no authority and the CODEOWNERS reviewer should reject the change.

## Problem

Some released records have recorded AI approvals, yet later QA finds them defective. The revision tool offers two motivations, and both refuse such records:
- **A recorded rejection.** None exists. Re-reviewing an approved digest to obtain one would be verdict shopping, which is not allowed.
- **A `pre_publication_correction`.** It is valid only while the ledger holds no decision for the base digest, so these records fail with `V3_REVISION_CORRECTION_BASE_REVIEWED`.

## Decision

`backend/src/knowledge/v3Release/v3Revisions.js` adds a third motivation, `{ kind: 'post_release_correction', findingId }`.

1. **The finding.** A finding is a code-owned entry in `RECORDED_V3_QA_FINDINGS`. Each entry binds:
   - one record;
   - the reviewed (current) digest;
   - the report path `qa-findings/<starId>-<digest12>-qa1.json`;
   - the LF sha256 of the committed report bytes.

   The report must parse as `b3.v3-qa-finding/1` with verdict `defect_confirmed` for that record and digest. It must come from an independent, fresh QA reviewer that is a registered AI model, given only a bundle and the editorial policy.
2. **The finding is not an editorial decision.** It is never written to the AI ledger and it never rejects or re-approves the digest. The base approval stays in the ledger as history for the base digest only.
3. **Fail closed.** While the found digest is current, a listed finding withholds it with `V3_QA_FINDING_OPEN`. This check can only withhold.
4. **Revision rules.** A finding motivates at most one revision of exactly its record and digest.
5. **The corrected digest.** It carries no review and stays withheld until a fresh editorial review is recorded for that digest through the normal `prepare-ai-review` / `record-ai-review` flow.
6. **Who may add entries.** Adding an entry is a reviewed code change. A QA review that refutes the alleged defect is kept as evidence only. It is never listed.

Tests (`backend/test/v3PostReleaseCorrection.test.mjs`) check that the path refuses:
- an unknown finding;
- a missing report;
- a tampered or non-confirming report;
- a finding for another record or digest;
- reuse of a finding.

They also check that a listed finding withholds its digest and that no approval carries over to a corrected digest.

## Note (2026-11-15): decision-mandated source addition (H-D)

**Recorded by:** Claude Code (claude-opus-5-5), AI agent, implementing a Fable escalation relayed by the integration coordinator. This note is not an owner record.

A post-release correction may need to cite a source line that the record's frozen definition does not cite. The J2:604 notice that MDC-P2SETS/1 S8 requires on every Tử Tức reading is one such case. For this, the revision may carry `addedSourceRefs`:
- **Locators.** Only single-line `J2-<n>` locators, from the same file and file hash as the record's own J2 refs.
- **Verification.** The build recomputes each line's sha256 and text from the committed bytes. `sourceAuthentication` and `rights` stay `UNRESOLVED`.
- **Report binding.** The finding's sha-bound QA report must name the locator.
- **Storage.** The refs are stored under the record's revision, never in its definition. They are emitted only when present, so existing digests are unchanged.

No other motivation may add a source. A decision record is named only in the rationale. See [RELEASE_GOVERNANCE_V2](../../tuvi/RELEASE_GOVERNANCE_V2.md), "V3 post-release correction: source addition".

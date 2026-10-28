# Implementation handoff

**Future work only.** No registration, allowlist change, canonical decision edit or approval report is authorized by this research packet. Proposal: `GPT-SOL-EDITORIAL-REVIEWER-V1`, `b3-gpt-reviewer-policy-proposal/1`; exact proposed tuple `openai` / `gpt-6.1-sol` / `medium`, default. Activation remains blocked on explicit owner authorization and independently inspected durable model/reasoning evidence. See [contract](GPT_REVIEWER_POLICY_PROPOSAL.md).

## Change boundaries

| Surface | Required future change or preservation |
| --- | --- |
| `backend/src/knowledge/stars/aiReleasePolicy.js`, `REVIEWER_MODEL_POLICY`, `modelPolicyProblem` | Explicit provider/model/tier tuples. Preserve all existing Claude tuple results and fail closed for cross-provider/tier substitutions. |
| Same file, `RECORDED_DELEGATIONS`, `registrationProblem` | Freeze original OD-P2-02 Anthropic scope; never let a broadened global policy grant GPT delegated authority. New GPT registration needs a real owner act/new explicit delegation. |
| Same file, `PROFILE_KEYS`, `REPORT_KEYS`, `readReport`, `decisionProblem` | Retain exact current schema compatibility. Implement required versioned provenance manifest validation for proposed profile; do not simply append unsupported JSON fields. Preserve digest/hash/rubric/time/blocker/status checks. |
| `scripts/release/prepare-ai-review.mjs`, `RUBRIC`, V3 bundle branch | Preserve exact effective private input, original lines/conditions/exclusions/peers/controversies, policy/rubric, neutral template. Make reviewer instructions provider-aware only after authorization. |
| `scripts/release/record-ai-review.mjs`, `recordReview` | Enforce new profile provenance/Medium/conflict evidence before writes; preserve immutable report and one-review-per-digest semantics. |
| `scripts/release/check-star-ledger.mjs`, `compareAiReviewers`, `compareAiLedgers` | Preserve all trusted-base/add-only checks. Validate manifest history, report linkage and authorization without loosening registration/use separation. |
| `docs/knowledge/releases/ai-reviewers.json` | Future separate registration change only; preserve both existing profiles byte-for-byte in semantic fields, including registration/tier. No human registry edits. |
| Three builders and four artifacts | Registry hash updates main, supporting, contextual and V3 artifacts. Run all three builders in registration change. Preserve four V3 WITHHELD results. |
| Canonical governance/AGENTS prose | Reconcile model scope and stale empty-registry/no-revision/two-builder statements in an authorized implementation; retain historical owner decisions unchanged. |

## Verification contract for an authorized implementation

Use the separately configured Terra Medium session requested for coding/testing; disclose actual configured model and never claim a switch without evidence. Keep mutation fixtures in temporary repositories, never canonical report/registry directories.

Positive cases: original Claude registrations and three historical Tử Vi reports continue to validate; exact newly authorized tuple and linked evidence validate only after registration is present at trusted base; rejection/revision/new-digest workflow preserves historical decisions. Main-library Tử Vi may remain released from its existing approval; this is not a new V3 release.

Negative cases: OpenAI with a Claude model, Anthropic with GPT, wrong/unknown model, wrong tier, wrong/unknown reasoning, inherited OD-P2-02 GPT registration or registrar, fake human author, model identity unsupported by inspectable evidence, candidate writer as reviewer, same-change registration/use, cross-record/library/digest reuse, stale/missing/tampered report or manifest, source/rights resolved by AI, missing rubric dimension, HIGH/MEDIUM under passing verdict, absent escalation reason, immutable-history rewrite and orphan report. Expect fail closed before recording or release. Repository identity checks validate supplied evidence structure/linkage, not external cryptographic identity.

Run existing focused release-policy/ledger/review-tool tests, the packet's policy-contract/adversarial fixtures, research validation and freeze checks, documentation links, and all three release builders `--check`. Record actual commands/results. Do not broaden this into a real report generation exercise. The parent owns independent technical review and final result reporting.

## First genuine registered editorial review

1. Owner records eligible strategy and the exact authorized tuple/basis. Independently inspect model/reasoning provenance; a configured label alone does not satisfy activation.
2. Implement and independently review the governance/manifest change, preserving policy/3 criteria and Claude history. Merge through the repository's actual review process; do not auto-merge.
3. In a separate change, truthfully register the reviewer and regenerate/check all affected artifacts using the commands below. No review decision/status change in this change; all four V3 candidates remain withheld. Merge reviewed registration.
4. Assign distinct author, implementer, nonauthor reviewer and publication writer. At the new trusted base regenerate the current private bundle for one V3 candidate, verify its digest/source content, and provide policy/rubric and cited lines to the reviewer. Do not reuse the research packet as the editorial input.
5. Reviewer actually runs on the authorized model/Medium configuration and produces a complete truthful report plus provenance evidence/manifest. Missing evidence or unresolved fidelity questions cannot yield approval. A research review or fixture is never reused as a registered report.
6. A distinct publication writer validates and records the real result with `record-ai-review.mjs --library v3 <actual-report.json>`. For rejection, preserve it and use the existing per-record revision mechanism, new digest and new nonauthor review. For approval, use existing evaluator criteria; do not create a separate owner publication decision.
7. Run ledger/history checks and appropriate builders/checks; independently review the report/ledger change. Only an actually eligible record becomes released. Confirm the public gateway serves only released, applicable identities and retains unresolved-authentication disclosure. Other V3 candidates stay withheld until individually reviewed.

Future authorized regeneration commands, from repository root:

```sh
node backend/scripts/buildStarRelease.mjs --write
node backend/scripts/buildContextualRelease.mjs --write
node backend/scripts/buildV3Release.mjs --write
node backend/scripts/buildStarRelease.mjs --check
node backend/scripts/buildContextualRelease.mjs --check
node backend/scripts/buildV3Release.mjs --check
node scripts/release/check-star-ledger.mjs
```

Future real bundle preparation (replace with a current candidate ID from the ledger):

```sh
node scripts/release/prepare-ai-review.mjs --library v3 --star v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI
```

Do not execute registration, report recording, artifact writes or publication as part of this research handoff. Append-only revocation is unresolved operational work: owner-authorized disabling policy must retain registry/reports/history and define effects on already released records. There is no deletion-based rollback.

# Independence and provenance

Research proposal; no reviewer registration, editorial verdict or publication decision. Audited baseline: `7f72285e62a7324d5ead0dbb9c872a0ed0ee1d20`. The research author is the configured Codex / GPT 6.1 Sol / Medium session. That configuration is a host claim, not provider attestation or registered release-review authority. Claude availability has not been verified.

## Existing boundary

[Release governance §3, §6–7](../../../tuvi/RELEASE_GOVERNANCE_V2.md) requires an independent reviewer, a session separate from authoring, the review bundle without the authoring conversation, and owner inspection of session/transcript and request evidence. [`prepare-ai-review.mjs`](../../../../scripts/release/prepare-ai-review.mjs) embeds those requirements in `RUBRIC.rules`; `buildV3Bundle` carries the exact current definition, editorial definition, original source spans, rubric, digest and serving rules.

[`aiReleasePolicy.js`](../../../../backend/src/knowledge/stars/aiReleasePolicy.js) enforces authorization, exact registered model and rubric, content/report hash binding, ordering and seven dimensions. An approval requires nonblank `provenanceEvidence`; an escalation profile requires `escalationReason`. It does **not** verify the external execution, a provider receipt, actual model, reasoning setting, independent authorship, transcript access or whether the reviewer saw authoring context. `b3.ai-review-report/1` has no author, operator, provider or reasoning field. Do not add unsupported keys to a real report: strict parsing refuses them.

Repository-side checks cannot cryptographically prove an external model identity from self-reported report metadata. A separate session alone proves neither independent authorship nor valid model provenance. Hashes prove byte identity, not semantic correctness, source authenticity, rights or who acted.

## Proposed operational separation

These requirements supplement existing checks and need explicit adoption; they are not implemented validators.

| Role | Permitted work | Required separation |
| --- | --- | --- |
| Source/editorial author | Research, candidate prose and post-rejection revisions | Must not give the independent verdict on content they drafted, including their own revision |
| Engineering implementer | Bundling, validators, builders and artifact regeneration | Must not invent reviewer provenance or present implementation verification as editorial approval; disclose any content contributions |
| Independent reviewer | Inspect exact bundle, source/context, all dimensions; return truthful outcome without rewriting candidate | Different agent/session and independent authorship; no inherited authoring conversation; disclose prior involvement and conflicts |
| Publication record writer | Validate authentic returned report and run existing recorder/builders | Copies reviewer outcome unchanged; cannot fill in PASS, model, evidence or authorization on the reviewer's behalf |

Use distinct accountable operators or identities where available. An engineer who only implements transport is not automatically a content author, but any content contribution requires conflict disclosure and independent reassignment. If a reviewer starts drafting the revision, that reviewer becomes an author for the next digest; assign another independent reviewer. Owner acceptance of governance changes and evidence is distinct from AI editorial verification. A session created by the candidate writer to rubber-stamp the writer's work is not independent.

## Evidence required before recording

Retain an access-controlled execution package outside public artifacts: provider/tool execution record, exact reported provider model identifier, configured reasoning level, request/session identifiers, UTC time, operator identity, bundle SHA-256 and content digest, returned response/report SHA-256, and authorship/conflict declaration. Include actual provider response model metadata when available, with trusted collection and access for the owner. Record aliases separately from canonical provider identifiers; resolve the proposed display name “GPT 6.1 Sol” to a verified provider identifier before registration. Do not invent an API request ID for a host session that provides none: disclose the unavailable evidence and keep the review unrecorded until the required provenance is satisfied.

The existing report's `provenanceEvidence` should reference that retained package and real request/session evidence, within its 2000-character limit. Keep secrets and private bundle text out of commits and public artifacts. A future structured execution-evidence schema, signed receipts or trusted job attestations require a separately reviewed contract; signatures establish the signer, not automatically the truth of model claims. The owner must assess the collection trust boundary.

Rejections deserve the same truthful execution package even though nonblank `provenanceEvidence` is mechanically mandatory only for approvals. Missing provenance or independence evidence is an incomplete review, never a fabricated rejection or approval.

## A/B/C application

| Strategy | Identity and authorization | Independent execution and evidence |
| --- | --- | --- |
| A: existing Claude | Existing Opus default or Fable escalation profile, exact registered identity; do not assume availability. Sonnet is allowed but unregistered | Obtain a real independent available Claude session and retained execution evidence; Fable needs an actual escalation criterion |
| B: owner-authorized GPT | New OpenAI model/provider identity only after explicit owner authorization, policy amendment, separate registration and merge; GPT cannot borrow Claude identity or OD-P2-02 | Fresh independent reviewer, exact verified provider model and Medium configuration, real request/session evidence; research author cannot approve their own prose |
| C: separately operated review | Different operator/session does not confer eligibility; use existing authorized identity or separately amended policy | Isolate authorship and context, retain actual model provenance; different account or session alone is insufficient |

Preserve the seven dimensions and all HIGH/MEDIUM blockers under `b3-release-policy/3`. No option transfers approval between libraries, units or digests. All four V3 records remain WITHHELD / AI_NO_DECISION until each receives its own genuine eligible review.

## Immutable lifecycle

[`record-ai-review.mjs`](../../../../scripts/release/record-ai-review.mjs) validates against the current digest, appends a decision and creates one immutable report per record/digest; an identical rerun is a no-op and different content at that path is refused. [`check-star-ledger.mjs`](../../../../scripts/release/check-star-ledger.mjs) compares registry, reports and decisions against the protected base and refuses profile addition combined with decisions/status changes. V3 text revisions require a registered rejection of the base digest through [`v3Revisions.js`](../../../../backend/src/knowledge/v3Release/v3Revisions.js); they preserve source definitions and derive a new digest. New wording requires a new independent review; never rewrite a rejection or reuse a prior approval.

Branch protection remains an operational recommendation, not a registration precondition (OD-P2-01). CODEOWNERS alone enforces nothing. Verify actual repository settings before claiming protected merges. Require PRs, Code Owner review, `ci-gate`, dismissal of stale approvals and no bypass to strengthen the provenance trust boundary. No such remote-setting verification was performed by this document.

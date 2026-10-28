# Current reviewer policy audit

Research snapshot: `7f72285e62a7324d5ead0dbb9c872a0ed0ee1d20`, 2026-10-28. This audit changes no policy, authorization, registry, report or publication decision. Repository facts below are separate from the proposed contract in [GPT_REVIEWER_POLICY_PROPOSAL.md](GPT_REVIEWER_POLICY_PROPOSAL.md).

## Authority and operative controls

The canonical policy is [Release governance V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md), revision 3, policy ID `b3-release-policy/3`. Its revision 3 owner decisions supersede conflicting revision 2 prose; earlier decisions are historical evidence and must not be rewritten. Product AGENTS also applies the interpretation policy and domain contract. The portable B3 workflow was read from resolved `B3_HOME=/workspace/b3_tuvi/.b3/runtime/b3_ai-engineering`; this is a bounded research task, not authority to execute governance changes.

| Owner decision | Current effect | Limitation |
| --- | --- | --- |
| OD-P2-01 | Branch protection is no longer a registration prerequisite; repository controls remain. | Does not establish that protection is enabled; its actual remote configuration was not audited here. |
| OD-P2-02 | Recorded Claude technical delegation, effective 2026-10-24T00:00:00Z. | Covers Anthropic's listed models and registrar models; no GPT authority. |
| OD-P2-03 | Capable available Claude default; Fable optional on documented escalation. | Availability cannot be inferred from a registry entry. |
| OD-P2-04 | Classical fidelity and every release criterion remain intact. | A replacement reviewer cannot weaken the rubric or interpretation policy. |

Source: `docs/tuvi/RELEASE_GOVERNANCE_V2.md`, revision 3 decision table and “Model strategy”; executable constants in `backend/src/knowledge/stars/aiReleasePolicy.js:49–115`, `modelPolicyProblem`, `registrationProblem`, `decisionProblem`.

The exact currently allowed tuples are provider `anthropic`, default `claude-opus-5-5` or `claude-sonnet-5-5`, escalation `claude-fable-5-1`. This applies even to `OWNER_RECORD`: an owner-shaped entry does not bypass the model policy. `RECORDED_DELEGATIONS['OD-P2-02']` references the same policy object and its models (`aiReleasePolicy.js:84–101`). Expanding that object casually could expand the old delegation; a future implementation must preserve the original Claude scope explicitly.

[AI registry](../../releases/ai-reviewers.json), `profiles[0]` and `[1]`, contains `claude-opus-editorial` and `claude-fable-escalation`, both registered under OD-P2-02 at 2026-10-24T16:37:00Z by claimed AI registrar `claude-code`, model `claude-opus-5-5`. Sonnet is allowed but unregistered. [Human registry](../../releases/authorized-reviewers.json), `reviewers`, is empty; bootstrap owner `hptbee` remains an authority through `starReleaseGates.js`/`BOOTSTRAP_OWNER`. No human identity may be invented to record AI registration.

## Mechanisms actually enforced

- `aiReleasePolicy.js`, `readReport`, `reportConsistencyProblem`, `decisionProblem`: strict keys and duplicate-key parsing, exact record/library/digest/profile/model/rubric/time correspondence, exact report path and LF-normalized hash, seven rubric dimensions, no HIGH/MEDIUM finding under PASS/NOT_APPLICABLE, non-placeholder approval provenance, escalation reason for escalation tier. Reports must keep both authentication and rights `UNRESOLVED`.
- `scripts/release/check-star-ledger.mjs`, `compareAiReviewers`, `compareAiLedgers`, `AI_LIBRARIES`: trusted-base checks, add-only profiles including registration and tier, append-only decisions, no rewriting/deleting base reports, no orphan reports, base-authorized reviewer requirement, no registration and use/status change in one change. All four release families, including V3, participate.
- `scripts/release/record-ai-review.mjs`, `recordReview`: validates current effective digest and registered profile, refuses rewritten reports and duplicate-digest replacement, records report and appended decision, never writes profiles/human statuses. Same report retry is a no-op. Header library examples omit V3; actual `REVIEW_LIBRARIES` in `prepare-ai-review.mjs:27–29` includes `v3`.
- `scripts/release/prepare-ai-review.mjs`, `RUBRIC` and V3 bundle path: private exact-content bundle and report template, no approval. A separate reviewer session is required by bundle instruction; repository metadata does not prove independent authorship.
- `backend/scripts/buildV3Release.mjs`, `readV3Inputs`, `deriveV3Release`, `v3CheckProblems`: effective revisions and report verification, ledger consistency, registry input hash and withheld-only artifact when no decision. Registration alone grants no release.

Integrity, regression checks and digest-bound editorial verification are conjunctive. Human rights/authentication statuses are separate from editorial approval; unresolved rights do not block publication and remain internal; unresolved authentication requires the public disclosure. Source authentication cannot be inferred from review success.

## Historical registered-review evidence

Only three committed reports were found under `docs/knowledge/releases/*/ai-reviews/`, all for `star-library-v2/tu_vi`, profile `claude-opus-editorial`, model claim `claude-opus-5-5`:

| Report filename | Time UTC, 2026-10-24 | Decision |
| --- | --- | --- |
| `tu_vi-99b7f5b1dab3.json` | 17:47:14Z | rejected |
| `tu_vi-c1dfb41caa80.json` | 18:20:25Z | rejected |
| `tu_vi-bac0934f590e.json` | 18:44:41Z | approved |

Precise locators: each report's `reviewedDigest`, `decision`, `provenanceEvidence`; `star-library-v2/ai-release-ledger.json`, entry `starId=tu_vi`, `aiVerification`; `revisions/REVISIONS-1.json` and `REVISIONS-2.json`. Their provenance claims fresh independent reviewer subagents in Claude Code desktop session `d174c077-96f6-4c49-91d6-e913803f6f0e`; API request IDs were unavailable. The lead filled provenance afterward. The final report discloses incidental search exposure to earlier revision/report excerpts. These are disclosed claims, not verified external model identity or proof of strict isolation. Historical approval cannot transfer to any V3 digest.

## All four V3 records

Locators: [V3 ledger](../../releases/v3-interpretation-units/ai-release-ledger.json), `entries[0–3]`; `backend/src/knowledge/v3Release/v3-release.v1.json`, `candidates[0–3]`. `node backend/scripts/buildV3Release.mjs --check` executed successfully on this snapshot and reported each `WITHHELD / AI_NO_DECISION`.

| Record | Current full content digest |
| --- | --- |
| Tham Lang / Phúc Đức | `f3bf3757c36c71177fbd1beffa4f08765afa95b034e8ab42e6f9834c87831dc1` |
| Vũ Khúc / Thiên Di | `8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538` |
| Thiên Lương / Nô Bộc | `898a8e2111d2b4475d9a792e2ca6c4d47b55c9f2870d3a9e8c094fea870d2682` |
| Thiên Tướng / Quan Lộc | `0059c1c1787ed516d746da7e3daf01f7994a9b544cf044a1c3f9a95566e30812` |

Each verification list is empty, each authentication/rights status unresolved, and no V3 report exists. Candidate IDs and full source/editorial versions remain in those ledger entries. Research review results in this packet grant none of these records editorial approval.

## Stale prose and evidence limits

1. Governance “No profile ships” and §5 “ships empty” describe the old initial state, contradicted by current registry profiles.
2. Revision 3 “Per-record editorial revisions” says no revision files ship; the main library now has REVISIONS-1 and REVISIONS-2.
3. §6 registration instructions and registry policy say run both builders; current registry hash reaches **four artifacts via three builders**, including V3. See `buildStarRelease.mjs:34–50,177–179`, `buildContextualRelease.mjs:90–93`, `buildV3Release.mjs:13–14,36–38`.
4. §2's owner authorization phrasing is incomplete without revision 3 delegated registration. The recorded Claude delegation remains valid; it does not authorize GPT.

No canonical prose was changed. These are future reconciliation tasks, not permission to disregard executable controls. Host/model availability, true external provider identity, source authentication, rights clearance and live branch-protection settings remain unverified by this audit. Plain repository JSON cannot cryptographically prove external model identity.

# Owner decision brief: release-provenance rule and the `tu_vi` disposition

**Brief identity:** `OD-REL-PROV-01/options-v1`. **Status: `OPTIONS_PENDING_OWNER_DECISION`.**

**Prepared by:** an AI governance-preparation agent for [MASTER_ROADMAP](MASTER_ROADMAP.md) M1 task 1, at repository baseline `3f9f01a4` (`origin/main`). This brief records options and evidence only. It records **no owner decision**, changes no policy, validator, test, report, ledger or artifact, and is not authorization metadata. The recommendation in §7 is non-binding.

| Independent question | Current state | Who decides |
| --- | --- | --- |
| Q1. What provenance evidence does an AI approval need? | Written rule and validator disagree (§2). | Owner; any change is a versioned policy change. |
| Q2. What happens to the live `tu_vi` release? | `RELEASED` at digest `bac0934f…ee2a5`; its evidence falls short of the written rule under the conservative reading (E13). | Owner. |
| Q3. Reviewer governance (GPT reviewers) | `NOT_APPROVED` ([OD-P7-T01](OD_P7_T01_SCOPE_DECISION.md) §2). | Not reopened by this brief. |

Q1 and Q2 are independent: any Q1 option can be combined with any Q2 option, with the consequences stated in §6.

## 1. Problem

The written release policy requires two pieces of review provenance for every recorded review, and requires an approval report to carry them. The validator enforces only that an approval's `provenanceEvidence` is a non-blank, non-placeholder string. The one public release, `tu_vi`, passed the validator and was merged although its evidence states that no API request id was recorded. Claude Code reviewer sessions cannot observe their own request ids, so under the conservative reading a future Claude Code approval can meet the written rule only if the ids are captured host-side and supplied by the lead, a practice the policy neither defines nor verifies. M2 (one governed V3 release) cannot proceed compliantly until Q1 is decided.

## 2. Evidence

All citations are at baseline `3f9f01a4`. "Verified" means checked by this preparation; "reported" means stated by a prior audit and not re-verified here.

| # | Evidence | Location | Status |
| --- | --- | --- | --- |
| E1 | The recording PR "must name the review session: the session or transcript reference and the API request id". An approval report "must carry the same reference in its `provenanceEvidence` field"; without it the approval is refused (`AI_PROVENANCE_EVIDENCE_MISSING`). The owner checks the evidence before merging. | [RELEASE_GOVERNANCE_V2.md:185](../tuvi/RELEASE_GOVERNANCE_V2.md) | Verified |
| E2 | §9.2 defines the narrower schema: `provenanceEvidence` is "a string of up to 2000 characters, required and non-blank for an approval"; a value starting with `<` is refused (`AI_REPORT_PLACEHOLDER`). §9 says it "fixes the exact shapes the code enforces" while §§1–7 "remain the policy". | [RELEASE_GOVERNANCE_V2.md:214, :243](../tuvi/RELEASE_GOVERNANCE_V2.md) | Verified |
| E3 | `readReport` accepts `provenanceEvidence` as an optional string ≤ 2000 characters (line 452) and refuses a trimmed value starting with `<` (line 463). `decisionProblem` only tests `text(report.value.provenanceEvidence, 2000)` for an approval (lines 511–512). No session component, request-id component or PR/report equality is parsed. | [aiReleasePolicy.js:448–466, :511–512](../../backend/src/knowledge/stars/aiReleasePolicy.js) | Verified |
| E4 | Code comments describe the field as "session or transcript reference, API request id" — the wider written rule, not what the code checks. | [aiReleasePolicy.js:109–110](../../backend/src/knowledge/stars/aiReleasePolicy.js); [record-ai-review.mjs:10](../../scripts/release/record-ai-review.mjs) | Verified |
| E5 | The evaluator is shared: the contextual library and the V3 library build on `createAiReleaseEvaluator`. Any validator change affects main, supporting, contextual and V3 records alike. | [contextualReleasePolicy.js:23, :131](../../backend/src/knowledge/contextualRelease/contextualReleasePolicy.js); [v3Policy.js:2, :27](../../backend/src/knowledge/v3Release/v3Policy.js) | Verified |
| E6 | `tu_vi` is the only released record in the main-star artifact, at digest `bac0934f590e5d29f493e133dc82a5b977519fef87de998ee0d74f2ef29ee2a5`. Its ledger history is rejected, rejected, approved; the approval references the report below with `reportSha256` `937d8493…b498a`. | [star-release.v2.json](../../backend/src/knowledge/stars/star-release.v2.json); [ai-release-ledger.json:51–69](../knowledge/releases/star-library-v2/ai-release-ledger.json) | Verified |
| E7 | The `tu_vi` approval's `provenanceEvidence` names Claude Code desktop session `d174c077-96f6-4c49-91d6-e913803f6f0e`, a fresh third reviewer subagent, model `claude-opus-5-5`, a run window of 18:36Z–18:45Z on 2026-10-24, and `reviewedAt` `2026-10-24T18:44:41Z`. It states that the Anthropic API request id "is not exposed to the session and is not recorded", and that "the lead session filled in this field after the review; nothing else in the report was edited". | [tu_vi-bac0934f590e.json:169](../knowledge/releases/star-library-v2/ai-reviews/tu_vi-bac0934f590e.json) | Verified (read in full) |
| E8 | The same field discloses reviewer contamination: while checking claim W1, one grep surfaced short excerpts of `REVISIONS-1.json`, `REVISIONS-2.json` and the earlier report `tu_vi-99b7f5b1dab3.json`. The reviewer states it did not rely on them. Policy requires a separate session "given only the review bundle". | E7 location; [RELEASE_GOVERNANCE_V2.md:148](../tuvi/RELEASE_GOVERNANCE_V2.md) | Verified (disclosure); reliance is the reviewer's own claim |
| E9 | The recording PR [#197](https://github.com/hptbee/b3_tuvi/pull/197) (commit `00a70d34`, merged 2026-10-25 by `hptbee`) names the session and run window, says the API request id "is not exposed to the session and is not invented", and repeats the grep disclosure. It contains no request id. | PR #197 body | Verified via `gh pr view` |
| E10 | Prior audits report that Claude Code records a provider request id (`req_…`) on every assistant turn of a subagent transcript although the reviewer cannot see it: 34 ids across the four Sprint AB V3 reviewer transcripts; a cross-check reports 34 = 34, set-equal. They are host-recorded only; none was confirmed with Anthropic. | [2026-10-29_V3_REVIEW_AUDIT.md:16–18, :35, :55, :87–105](progress/2026-10-29_V3_REVIEW_AUDIT.md); [SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md:81, :96, :204](../engineering/audits/SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md) | **Reported, not verified** |
| E11 | For `tu_vi`, a candidate host subagent transcript exists on the operator's machine at preparation time. It contains the reviewed digest and the `reviewedAt` string, shows model `claude-opus-5-5` only, and carries host-recorded request ids. Its first timestamp (about 18:41Z) does not match the report's stated start (18:36Z); this is unreconciled. Identifiers, hashes and ids are withheld pending an owner ruling on T1+ (§3, C1). | local Claude Code project store (not in the repository) | Located only; not established as the reviewer transcript; not provider-confirmed |
| E12 | Sprint AG classifies the gap as a confirmed policy/contract/enforcement gap, not a code defect against §9.2, and says no missing-API exception has been approved; passing the validator is insufficient. | [SPRINT_AG_GOVERNANCE_AUDIT.md:29–37](../engineering/audits/SPRINT_AG_GOVERNANCE_AUDIT.md) | Verified (what the audit says) |
| E13 | "The same reference" has two readings: both elements, or only the session/transcript reference with the request id needed in the PR. The audit recommends operating under the conservative reading and notes an owner interpretive ruling is the smallest remedy. | [SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md:184–188](../engineering/audits/SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md) | Verified (what the audit says) |
| E14 | A proposed but unimplemented "revision 3.1: host-attested review provenance" defines an attestation record per report. The cross-audit notes that placing it as `ai-reviews/<report>.attestation.json` would be read as a report and fail the orphan check. | [2026-10-29_V3_REVIEW_AUDIT.md:65–85](progress/2026-10-29_V3_REVIEW_AUDIT.md); [SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md:200](../engineering/audits/SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md) | Verified (proposal text) |
| E15 | Reports are immutable once committed; AI decisions and reports may not be removed or rewritten (base-anchored append-only check); one review per digest (`AI_DUPLICATE_REVIEW`). | [RELEASE_GOVERNANCE_V2.md:164, :191–198, :247](../tuvi/RELEASE_GOVERNANCE_V2.md) | Verified |
| E16 | No withdrawal mechanism exists. Release is automatic once the latest decision passes; the evaluator, builder and runtime have no withdrawn state. Backend tests pin `tu_vi` as released (for example [starReleaseRuntime.test.mjs:30, :56](../../backend/test/starReleaseRuntime.test.mjs)). | `backend/src/knowledge/stars/`; `backend/test/` | Verified by search |

## 3. Constraints that every option keeps

- **C1. Never back-fill ids.** No request id, session id or agent id is added to an existing report, ledger entry or past PR body, and none is invented or reconstructed from memory.
- **C2. Never edit reports.** `tu_vi-bac0934f590e.json` and every other committed report stay byte-identical; `reportSha256` bindings stay valid.
- **C3. Append-only.** Ledger decisions, reports and reviewer profiles are never removed or rewritten. Any disposition of `tu_vi` is an appended, governed record, never a silent revocation.
- **C4. Reviewer governance stays `NOT_APPROVED`.** No GPT/OpenAI reviewer, provider or model allowlist change is implied.
- **C5. Policy changes need owner authorization.** Changing the written rule, §9.2 schema or validator is a versioned policy change that needs an explicit owner statement before implementation, in its own change.
- **C6. Provenance stays a claim.** Every option keeps §7 "Provenance is a claim, not proof"; host-recorded ids are labelled "host-recorded, not provider-confirmed".
- **C7. Nothing new is published** by implementing any Q1 option.

## 4. Q1 options: the provenance rule

### Option A — Versioned amendment: host-attested provenance (structured)

Amend the policy (for example `b3-release-policy/3` revision 3.1, or `/4`) so that, for a reviewer running in a host that records request ids it cannot observe:

1. the approval report's `provenanceEvidence` names the host session id, the reviewer agent id and the base commit, in a defined line format the validator parses;
2. the recording PR adds one attestation record per report, stored **outside** `ai-reviews/` (E14): `reportSha256`, `transcriptSha256`, session and agent ids, host CLI version, the set of models on assistant turns (must equal the report's `model`), the host-recorded request-id list, and the transcript timestamp window (must contain `reviewedAt`);
3. the owner verifies the transcript hash and window locally before merging; the ids are labelled host-recorded, not provider-confirmed.

- **Code:** structured parse of `provenanceEvidence` in `aiReleasePolicy.js` (shared by contextual and V3, E5); attestation shape and binding check in `check-star-ledger.mjs`; policy id bump and artifact regeneration if the id changes; negative tests (missing component, mismatched session, model mismatch, window excluding `reviewedAt`, orphan attestation).
- **Artifacts:** only a regeneration if the policy id or `derivedFrom` inputs change; no release state change by itself.
- **Existing records:** must be explicitly grandfathered or disposed (Q2), because `tu_vi`'s free-text evidence would fail a structured parse.
- **M2:** unblocked once implemented; a fresh Vũ Khúc / Thiên Di review in Claude Code can comply.
- **Residual risk:** trust in the operator machine and transcript; ids are not provider-confirmed.

### Option B — Enforce the written rule as is

Make the validator require a request id (for example a `req_…` token) inside the approval's `provenanceEvidence`, matching the conservative reading of E1.

- **Code:** a small validator change plus tests; shared by all libraries (E5).
- **Effect on future reviews:** B requires a request id that Claude Code sessions do not expose to the reviewing model (E7, E10). A compliant approval therefore needs the id to be captured host-side (for example from the subagent transcript) and then written into `provenanceEvidence` by the lead session before the report is committed. The policy contains no rule against a lead filling that field before commit (step 2, [RELEASE_GOVERNANCE_V2.md:183](../tuvi/RELEASE_GOVERNANCE_V2.md), says only that the reviewer "returns" a report; C1/C2 govern reports already committed), and the `tu_vi` report shows that practice (E7). So B does not make future approvals impossible, but it relies on exactly the lead-filled, host-captured evidence that Option A formalizes, without A's defined format, attestation binding (transcript hash, model set, window) or owner verification step. In practice B is A without the safeguards; if the owner instead wants the id to come from the reviewer itself, B blocks every Claude Code approval and M2 until a host exposes the id to the reviewer.
- **Effect on `tu_vi`:** applied to existing reports, the next build would withhold `tu_vi` — an artifact change that is a withdrawal by validator. It therefore needs an explicit Q2 choice (T3, or a named grandfather list, which is itself a policy carve-out).
- **M2:** possible only with lead-filled host-captured ids (unformalized), or blocked if reviewer-sourced ids are required.

### Option C — Keep the schema; owner interpretive ruling plus an explicit operator-check record

Keep §9.2 and the validator unchanged. The owner rules that the report carries the session/transcript reference and the request ids belong in the recording PR (the lenient reading, E13). Add a required, append-only **operator-check record** per recorded approval (a PR-body section in a fixed format, or a non-report file outside `ai-reviews/`) stating what the owner inspected: session and agent ids, transcript sha256, host-recorded request ids, and model and window checks.

- **Code:** none in the evaluator; optionally a lint for the record's presence. Smallest change.
- **Effect:** removes the rule/validator contradiction by narrowing the rule's report side; enforcement of the PR side remains human.
- **M2:** unblocked after the ruling is written into the policy.
- **Residual risk:** the gap Sprint AG names (E12) stays open mechanically: any non-blank string still passes the validator.

### Option D — Interim hold (no change yet)

Record that no approval is recorded until A, B or C is chosen; keep `tu_vi` as is. This is the de facto current state. **M2 stays blocked**; it defers rather than resolves M1 task 1.

## 5. Q2 options: disposition of the live `tu_vi` release

| Option | What happens | Artifacts and code | Note |
| --- | --- | --- | --- |
| **T1. Retain with disclosure** | `tu_vi` stays released. An append-only disclosure record (a documentation record, not a report edit) states that the release's evidence lacked a request id under E1, that the lead filled `provenanceEvidence` after the review, that a reviewer grep surfaced earlier materials (E8), and that PR #197 was merged with these disclosures visible. | No artifact or ledger change. | Compatible with A (as grandfathered pre-amendment evidence), C (meets the lenient reading on the report side; PR side unmet) and D. Not compatible with B unless B carries a named carve-out. |
| **T1+. Retain with a post-hoc attestation** | As T1, plus a new, separately labelled post-hoc attestation from the located transcript (E11), after the start-time discrepancy is reconciled. | New file outside `ai-reviews/`; no report edit. | Adds host-recorded ids after the fact. Whether that counts as back-filling under C1 is an owner ruling; **without an explicit ruling, treat it as not permitted.** |
| **T2. Re-review under the new rule** | A clean review cannot reuse digest `bac0934f…` (one review per digest, E15). A re-review requires a new `tu_vi` revision (new digest), a fresh independent review that meets the chosen Q1 rule, and its own PR. Until it passes, the current release stays (T1) or is withdrawn (T3). | New revision, report and appended decision; artifact changes when the new digest is released. | Also cures the E8 contamination. Costs a revision cycle; must not be a cosmetic edit to obtain a new digest (review shopping, RELEASE_GOVERNANCE_V2.md:203). |
| **T3. Governed withdrawal** | `tu_vi` becomes withheld in `star-release.v2.json`; `/api/stars/tu_vi` serves the neutral unavailable state. | No withdrawal mechanism exists (E16): needs a defined, owner-authorized, append-only withdrawal record and evaluator, builder and checker support, plus updates to tests pinning `tu_vi` as released. Never a removed approval or an invented rejection (C3). | The only public reading goes away; largest change; should not be combined with M2 in one change. |

## 6. Consequences by combination

| Combination | Code | Artifacts | M2 sequencing |
| --- | --- | --- | --- |
| A + T1 | validator and checker change (shared, E5) with a grandfather rule for pre-amendment approvals | none beyond optional regeneration | M2 after A is implemented and tested |
| A + T2 | as A | new `tu_vi` digest later | M2 and the `tu_vi` re-review are independent; run serially, never in one change |
| B + T3 | small validator change plus a withdrawal mechanism | `tu_vi` withheld | M2 only with lead-filled host-captured ids, or blocked if reviewer-sourced ids are required |
| C + T1 | policy text only (plus optional lint) | none | M2 after the ruling is written; for the live release the PR side stays unmet, because recording PR #197 also lacks a request id (E9) |
| D + T1 | none | none | M2 blocked |

## 7. Recommendation (NON-BINDING)

> **Non-binding recommendation, not a decision.** The preparing agent recommends **Option A + T1**: adopt a versioned host-attested provenance amendment with a structured report format and an attestation record stored outside `ai-reviews/`, with tests for every missing or mismatched component; retain `tu_vi` with an append-only disclosure record that grandfathers it as pre-amendment evidence and states plainly that it does not meet the amended rule; do not add post-hoc ids (no T1+). Consider T2 at the next substantive `tu_vi` revision, not as a cosmetic re-digest.
>
> Reasons: A is the only option that both closes the mechanical gap Sprint AG names (E12) and gives Claude Code reviews and M2 a defined, verifiable compliant path; B either depends on the same lead-filled host-captured ids without A's format and binding checks, or, if reviewer-sourced ids are required, blocks every Claude Code approval; C leaves the validator accepting any non-blank string. T1 avoids an unplanned withdrawal mechanism while keeping the shortfall visible. The owner may reasonably prefer T3 given the E8 contamination; that is a judgement on risk, not a mechanical requirement.

## 8. Exact owner statement needed

The owner should state one Q1 choice and one Q2 choice, in their own words or by adapting one of the templates below. A statement that does not name both is recorded as partial.

English template:

> Provenance rule: I choose option `<A | B | C | D>` of `OD-REL-PROV-01/options-v1` [with these changes: …]. `tu_vi` disposition: I choose `<T1 | T1+ | T2 | T3>` [and I rule that a post-hoc attestation from host transcripts <is | is not> back-filling]. Reviewer governance remains `NOT_APPROVED`. This authorizes `<policy text only | policy text, validator and tests>` in a separate change; it authorizes no publication.

Vietnamese template:

> Quy tắc provenance: tôi chọn phương án `<A | B | C | D>` của `OD-REL-PROV-01/options-v1` [kèm điều chỉnh: …]. Xử lý bản phát hành `tu_vi`: tôi chọn `<T1 | T1+ | T2 | T3>` [và tôi xác định attestation bổ sung từ transcript của host <là | không phải là> back-fill]. Chính sách reviewer giữ nguyên `NOT_APPROVED`. Quyết định này cho phép `<chỉ sửa văn bản chính sách | sửa chính sách, validator và test>` trong một thay đổi riêng; không cho phép phát hành nội dung mới.

After the owner statement, a separate decision-record PR (in the style of [OD-P7-T01](OD_P7_T01_SCOPE_DECISION.md)) records the exact wording and the owner-account confirmation; implementation follows in its own change.

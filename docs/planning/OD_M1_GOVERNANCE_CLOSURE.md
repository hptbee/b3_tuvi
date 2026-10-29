# Owner decision brief: M1 governance closure

**Brief identity:** `OD-M1-CLOSE-01/options-v1`. **Status: `OPTIONS_PENDING_OWNER_DECISION`.**

**Prepared by:** an AI governance agent (Claude Opus 5.5) for [MASTER_ROADMAP](MASTER_ROADMAP.md) M1, at baseline `origin/main` `e476b531` (merge of #263). This brief records evidence and options only. It records **no owner decision**. It changes no policy, validator, test, report, ledger, registry, revision or artifact, and it is not authorization metadata. Every recommendation in it is non-binding.

It builds on, and does not repeat, the merged provenance brief [OD_RELEASE_PROVENANCE_OPTIONS.md](OD_RELEASE_PROVENANCE_OPTIONS.md) (`OD-REL-PROV-01/options-v1`, "the #263 brief"). Where this brief cites a Sprint AB review report, it cites the report only by sha256 and field names. Request ids, session ids, agent ids and transcript paths are deliberately not copied here.

**What it covers:**

| § | Question |
| --- | --- |
| 1 | What M1 work is done on `main`, and what is still open |
| 2 | Which provenance solution is recommended for Claude Code reviews, and how `tu_vi` could be handled |
| 3 | How approved but flawed, unrecorded V3 text (Thiên Tướng / Quan Lộc) can be corrected |
| 4 | Whether each of the four Sprint AB reports is admissible under the current rules |
| 5 | The exact owner statements needed, and what each one unblocks for M2 |

## 1. M1 closure assessment

### 1.1 Evidence collected for this brief (read-only)

| Check | Result |
| --- | --- |
| `gh api repos/hptbee/b3_tuvi/actions/permissions` | `{"enabled":false,"sha_pinning_required":false}`. GitHub Actions is still **disabled**. `gh run list` shows runs `queued` and none completed, so **no hosted CI evidence exists** for any M1 change. |
| `node backend/scripts/buildV3Release.mjs --check` at `e476b531` | Exit 0. All four V3 records `WITHHELD` (`AI_NO_DECISION`). |
| `node scripts/release/check-star-ledger.mjs` at `e476b531`, on a Windows checkout with `core.autocrlf=true` | `star release ledger checks PASSED`. Before #265/#266 this checkout failed with `V3_SOURCE_OR_DEFINITION_INVALID`. This is a local run only, not hosted CI. |
| V3 AI ledger | `aiVerification: []` for all four entries ([ai-release-ledger.json](../knowledge/releases/v3-interpretation-units/ai-release-ledger.json)). No `ai-reviews/` or `revisions/` directory exists for V3. |

### 1.2 Task status

| M1 task | State on `main` | Evidence | Still open |
| --- | --- | --- | --- |
| 1. Provenance gap (OWN + GOV) | **Options prepared; no decision.** | #263 merged the brief, which records no decision. | The owner's choice of Q1 (rule) and Q2 (`tu_vi`). See §2 and §5. |
| 2. Per-record V3 superseded digests (ENG) | **Fixed in effect.** The checker builds a `Map starId → Set` only after the full revision chain passes ([check-star-ledger.mjs:388-396](../../scripts/release/check-star-ledger.mjs)). Regressions cover concurrent non-first revisions, cross-record substitution and an invalid chain ([check-star-ledger.test.mjs:562, :577, :595](../../scripts/release/check-star-ledger.test.mjs)). | #265 (record-scoped validation); #267 merged into #266's branch; #266. | **Note:** the shared function still returns one flat `Set` ([v3Revisions.js:7, :22](../../backend/src/knowledge/v3Release/v3Revisions.js)). #267's change to that function did not survive the merge: `git diff b5e30331 origin/main` shows it reverted in favour of #265's checker-side map. Only `readV3Inputs` uses the flat set, and nothing binds decisions with it, so this is not a defect. It does differ from the roadmap's wording ("return a per-record map from the shared function"). Hosted CI is still missing. |
| 3. Gateway fails closed on more than one match (ENG) | **Done.** `matches.length!==1` returns `not_evaluable` before execution ([v3Runtime.js:47](../../backend/src/knowledge/v3Release/v3Runtime.js)). | #264 and #269. Tests at [v3PublicGateway.test.mjs:121, :137](../../backend/test/v3PublicGateway.test.mjs). | Hosted CI is still missing. |
| 4. Correction path for approved but flawed text (OWN) | **Open.** No mechanism exists (§3). | — | An owner decision (§3.4, §5). |
| (M0 task 3) CRLF fix in the checker's reader | **Done.** | #265 and #266. The local Windows PASS above. | Hosted CI is still missing. |

### 1.3 M1 "Done when" ([MASTER_ROADMAP](MASTER_ROADMAP.md) M1)

| Criterion | Met? | Why |
| --- | --- | --- |
| The written rule, report schema, validator and tests agree | **No** | The gap described in the #263 brief (E1–E4) is unchanged. |
| The integrity regressions are green on hosted CI | **No** | Actions is disabled. Local runs exist but do not count. |
| Nothing new is published | **Yes** | V3 is 0 of 4. `tu_vi` is still the only released record. |

**Verdict:** M1 is **not closed**. The engineering tasks (2, 3 and the CRLF fix) are merged and pass locally. M1 now waits on two owner decisions (provenance, and the correction path) and on one admin action (re-enabling Actions).

## 2. Provenance: the recommended solution, and `tu_vi`

The problem, the evidence (E1–E16), the constraints (C1–C7) and options A–D, T1–T3 are in the [#263 brief](OD_RELEASE_PROVENANCE_OPTIONS.md) §§1–6. That brief recommends A + T1 (non-binding). This section makes that recommendation concrete, and changes it in one respect, explained in §2.2.

### 2.1 Recommended (non-binding): "A-attest", host attestation outside the report

The principle: **the reviewer writes the report and nothing else; the host or lead attests to what the host observed, in a separate record.** The report is never edited after the reviewer hands it back, and nobody puts identifiers the reviewer could not observe into the report.

**What A-attest is, in terms of the #263 brief.** It is **Option C** (the report carries the session/transcript reference; the request ids go in the recording PR) **plus Option A's attestation record and checks (A items 2 and 3), without A's item 1** (no structured parse of `provenanceEvidence`).

**It does not satisfy the current report-side sentence of [RELEASE_GOVERNANCE_V2.md:185](../tuvi/RELEASE_GOVERNANCE_V2.md) under the conservative reading.** That sentence says "An approval report must carry the same reference in its `provenanceEvidence` field". Under the conservative reading (#263 brief E13), the "same reference" includes the API request id, which no Claude Code reviewer can put in its own report. A-attest is therefore policy-compliant only if the owner does one of these:
- **(i) adopts the lenient reading** of RG:185 as an interpretive ruling: the report carries the session/transcript reference, and the request id is required only in the recording PR and its attestation; or
- **(ii) amends RG:185** in a versioned policy change, for example by replacing its report-side sentence with: "An approval report must carry the session or transcript reference in its `provenanceEvidence` field; an approval without it is refused (`AI_PROVENANCE_EVIDENCE_MISSING`). When the host records request ids the reviewer cannot observe, the recording pull request must add a `b3.ai-review-attestation/1` record for the report, and the host-recorded request ids are carried there, not in the report."

The exact wording is part of the OD-1 statement (§5).

**(a) Report side.** No schema change. §9.2 fixes only the field's shape: a string of at most 2000 characters, required and non-blank for an approval, and not starting with `<` ([RELEASE_GOVERNANCE_V2.md:243](../tuvi/RELEASE_GOVERNANCE_V2.md); [aiReleasePolicy.js:452, :463, :512](../../backend/src/knowledge/stars/aiReleasePolicy.js)). It says nothing about content. In the field, the reviewer states what it can truthfully state: the host kind, the base commit, its inputs, and that no request id is exposed to it.

**(b) Attestation record.** One record per recorded review, approvals at least (rejections optional, or the owner may require them too). Schema `b3.ai-review-attestation/1`, stored **outside** `ai-reviews/`, for example `docs/knowledge/releases/<libraryId>/attestations/<starId>-<digest12>.json`. That placement avoids the orphan-report check ([check-star-ledger.mjs:418](../../scripts/release/check-star-ledger.mjs)); see #263 brief E14. Exact keys:

| Key | Content |
| --- | --- |
| `reportPath`, `reportSha256` | Bound to the committed report, using the same LF sha256 the ledger uses. |
| `host` | `{ kind: "claude-code", cliVersion }` |
| `sessionRef`, `agentRef` | The host's identifiers for the reviewing subagent. |
| `transcriptSha256` | Sha256 of the reviewer's host transcript file. The transcript itself is **not** committed, because it contains the whole tool output. |
| `assistantModels` | The set of models seen on assistant turns. |
| `requestIds` | The request ids the host recorded, labelled `providerConfirmed: false`. |
| `window` | `{ first, last }`: the first and last transcript timestamps. |
| `baseCommit` | The commit the bundle was generated from. |
| `capturedBy` | `{ kind: "ai-agent" \| "owner", agent, model }`. It is never the reviewer. |
| `capturedAt` | When the record was captured. |

**(c) Who captures it.** The lead or orchestrating session, or the owner, after the reviewer returns. They run a read-only extraction tool on the host transcript (a proposed `scripts/release/attest-ai-review.mjs`, similar to the existing out-of-repo `audit-transcripts.mjs`). The reviewer never sees or writes the record.

**(d) What the recording PR carries.**
- the byte-identical report;
- the attestation record;
- the `record-ai-review` output;
- `buildV3Release.mjs --write` then `--check`, with the `WARNING … is RELEASED` line for an approval;
- the artifact diff;
- an independence statement listing every input the reviewer read and any deviation from instructions;
- the change to the tripwire tests if a first release is involved (§4.3);
- hosted CI on the exact head.

The owner runs the extraction tool locally against the transcript and compares the output before merging. That comparison is the "owner checks that evidence" step of [RELEASE_GOVERNANCE_V2.md:185](../tuvi/RELEASE_GOVERNANCE_V2.md), now with a defined procedure.

**(e) What a validator could check (described here, not implemented).** These would be added to `check-star-ledger` and shared by all libraries (#263 brief E5):
1. Every approval appended in the change has exactly one attestation whose `reportSha256` equals the report's LF sha. Every attestation is referenced by a recorded decision (no orphans).
2. Attestations are add-only and immutable, base-anchored like reports.
3. Keys are exact. `assistantModels` is exactly `[report.model]`, and that equals the profile's `model`.
4. `window.first ≤ report.reviewedAt ≤ window.last`.
5. `requestIds` is non-empty, each one matches `^req_[A-Za-z0-9]+$`, there are no duplicates, and no id is reused by any other attestation in the repository.
6. `transcriptSha256` is 64 hex characters, and `baseCommit` is an ancestor of the PR's base.
7. `capturedBy.agent ≠ agentRef` (the reviewer never attests itself), and `capturedAt ≥ reviewedAt`.
8. Every failure fails closed with a named reason, with negative tests for each component.

None of these checks proves that the transcript is genuine. Provenance stays a claim ([RELEASE_GOVERNANCE_V2.md:201](../tuvi/RELEASE_GOVERNANCE_V2.md); #263 brief C6). The checks make the claim specific, consistent and auditable.

### 2.2 Why this differs from the #263 brief's Option A, item 1

The #263 brief's Option A puts structured session, agent and commit fields into `provenanceEvidence` itself. The reviewer cannot observe its own agent id or request ids (#263 brief E7, E10). So a structured report field could only be filled by the lead editing the reviewer's output before commit. A-attest keeps every host-observed identifier in the attestation and leaves the report wholly reviewer-authored.

There is a second consequence. The never-committed Sprint AB approvals (§4) already have free-text evidence of exactly this shape. Under A-attest, once it is adopted with (i) or (ii) of §2.1 and implemented, they can become compliant through a **first-time** attestation in their first recording PR, with no grandfather list and no report edit. Under the #263 brief's Option A they would fail the structured parse, and one review per digest would bar a re-review.

**This is a sub-ruling the owner must make (§5, OD-1b).** Is a first-time attestation for a report that has never been committed allowed, or is it back-fill under C1? The non-binding view here is that it is allowed:
- C1 forbids adding ids to an existing report, ledger entry or past PR body, and nothing existing is changed;
- the transcripts' full sha256 values were fixed in merged audits before any amendment ([2026-10-29_SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT.md:80](progress/2026-10-29_SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT.md) and [SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md:70](../engineering/audits/SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md)), which gives a pre-commitment anchor.

**A privacy variant (OD-1c).** The repository could hold only `sha256(sorted requestIds)` and a count, with the clear ids shown to the owner in the PR. Check 5 above would then be weaker: format checking and reuse detection are lost.

### 2.3 `tu_vi` disposition (summary only; see #263 brief §5)

| Option | Effect |
| --- | --- |
| T1 | Retain, with an append-only disclosure record. |
| T1+ | T1 plus a post-hoc attestation. It is back-fill unless the owner rules otherwise. The start-time discrepancy in #263 brief E11 is still unreconciled. |
| T2 | Re-review at a new, substantive revision. |
| T3 | Governed withdrawal. This needs a mechanism that does not exist today. |

**Recommended (non-binding): T1.** Under A-attest, `tu_vi` is pre-amendment evidence and stays released with the disclosure. Its approval was committed and merged in #197, so any attestation for it would be T1+, which this brief does not recommend. T2 would follow at the next substantive `tu_vi` revision.

## 3. Correction path for approved but flawed, unrecorded V3 text

### 3.1 What the current mechanism requires

**(1) A V3 text revision must be motivated by a recorded rejection of its base digest.** All of these must hold:
- `baseDigest` equals the record's current `contentDigest` ([v3Revisions.js:13](../../backend/src/knowledge/v3Release/v3Revisions.js));
- `motivatedBy` equals `aiReportPath(V3, starId, currentDigest)` ([:15](../../backend/src/knowledge/v3Release/v3Revisions.js));
- that report parses, is bound to the same library, record and digest, and has `decision === 'rejected'` ([:16-17](../../backend/src/knowledge/v3Release/v3Revisions.js));
- `verifyMotivation` confirms that a decision with that `reportPath` is **recorded in the V3 ledger** and passes `decisionProblem` ([:18](../../backend/src/knowledge/v3Release/v3Revisions.js); [buildV3Release.mjs:28](../../backend/scripts/buildV3Release.mjs)).

[INTERPRETATION_F_V3_GOVERNANCE.md:52-57](../engineering/INTERPRETATION_F_V3_GOVERNANCE.md) states the same rule: "exact rejected base digest, recorded registered motivating report … Missing, stale, forged or unregistered motivation fails closed". **An approval cannot motivate a revision.**

**(2) One review per digest.**
- [RELEASE_GOVERNANCE_V2.md:191](../tuvi/RELEASE_GOVERNANCE_V2.md) and [:247](../tuvi/RELEASE_GOVERNANCE_V2.md): "a digest is reviewed once; a re-review needs changed content".
- The evaluator refuses a second decision for the same digest or report path with `AI_DUPLICATE_REVIEW` ([aiReleasePolicy.js:584-586](../../backend/src/knowledge/stars/aiReleasePolicy.js)).
- Seeking a second review of `0059c1c1…` in the hope of a rejection would also be review shopping ([RELEASE_GOVERNANCE_V2.md:203](../tuvi/RELEASE_GOVERNANCE_V2.md)).

**(3) Release is automatic on approval** (OD-REL-02, [RELEASE_GOVERNANCE_V2.md:100](../tuvi/RELEASE_GOVERNANCE_V2.md), [:187](../tuvi/RELEASE_GOVERNANCE_V2.md)). Recording the approval and running the mandatory `--write` sets the record to `released` ([buildV3Release.mjs:38](../../backend/scripts/buildV3Release.mjs)). The gateway then serves it to matching charts. Recording the Thiên Tướng approval would therefore publish the flawed text.

**(4) The public text is hash-pinned research input.**
- The three cohort units' editorial text comes from `docs/knowledge/research/v3-p6-editorial-cohort/candidates.authored.json`, pinned at sha256 `6184e672…` ([v3Inputs.js:34-35](../../backend/src/knowledge/v3Release/v3Inputs.js)), with its sentence map `statement-map.authored.json` pinned beside it.
- `recordOf` takes `editorial` from the candidate ([v3Inputs.js:54](../../backend/src/knowledge/v3Release/v3Inputs.js)).
- The source definition is pinned separately by `DEFINITIONS` ([v3Policy.js:7](../../backend/src/knowledge/v3Release/v3Policy.js)).
- Editing the research file would change the frozen research and break the pin, so `deriveV3Packet` fails closed (`V3_SOURCE_OR_DEFINITION_INVALID`).

**Conclusion.** No compliant path exists today to correct Thiên Tướng's text. The only compliant state is to leave it unrecorded and `WITHHELD`. **Never invent a rejection.** A rejection exists only if a genuine independent reviewer issued it, and the only review of `0059c1c1…` approved it.

### 3.2 The flawed served strings (Thiên Tướng / Quan Lộc, digest `0059c1c1787ed516d746da7e3daf01f7994a9b544cf044a1c3f9a95566e30812`)

**Where they live.**
- The canonical builder input is `docs/knowledge/research/v3-p6-editorial-cohort/candidates.authored.json`, entry `P2:thien_tuong:quan_loc:5` (lines 253–369), `editorial` at lines 310–321.
- The same text and per-sentence sha256 values are repeated in `statement-map.authored.json` (lines 744–924).
- `relationships.disclosureVi` (line 356) repeats `relationNoticeVi`, but it is not served.

**How they were checked.** An in-memory `readV3Inputs` at `e476b531` confirmed that the served `publicContent` equals these strings. `editorial.detailVi` is served as `sourceExplanationVi` ([v3Content.js:34](../../backend/src/knowledge/v3Release/v3Content.js)).

**Primary defects.** The Sprint AB orchestrator, the Sprint AC audit and the frosty audit classify these as material. They are the same class of defect that made Thiên Lương fail.

| # | Field (line in `candidates.authored.json`) | Exact served string | Defect |
| --- | --- | --- | --- |
| F1 | `cautionVi` (313) | "Hồ sơ giữ sắc thái MIXED của đơn vị nguồn." | An English internal enum `MIXED`, plus dossier and unit vocabulary ("Hồ sơ", "đơn vị nguồn") that a reader cannot interpret. |
| F2 | `detailVi` → `sourceExplanationVi` (314) | "hồ sơ hiện có không đặt đuôi ấy làm loại trừ của câu MIXED này" | `MIXED`, and "hồ sơ" acting as the grammatical subject. |
| F3 | `detailVi` (314) | "câu đuôi cần hồ sơ danh tính, điều kiện và công bố riêng" | A workflow requirement addressed to an editor. |
| F4 | `relationNoticeVi` (315) | "…giữ danh tính, điều kiện và chính sách công bố riêng; chúng không được tự động công bố cùng đề xuất này." | "đề xuất này" becomes false once the text is published. "danh tính" and "chính sách công bố" are process vocabulary. |

**Secondary defects** (editor-directive register; LOW or not flagged by the reviewer):

| # | Field (line) | Exact served string | Note |
| --- | --- | --- | --- |
| F5 | `detailVi` (314) | "Giữ nguyên cách gọi Không/Kiếp của chữ 空劫; … không tự đổi thành Địa Không/Địa Kiếp." | An editor directive. The substance (the identity of 空劫 is open) is correct. |
| F6 | `detailVi` (314) | "Không đổi câu riêng thành luận cát hoặc bỏ qua nghĩa bất lợi của đuôi" | An editor directive. |
| F7 | `paragraphs[0]` (317) | "sách ghi “chức vụ nơi biên di”" | The reviewer's LOW finding: a Vietnamese rendering is quoted as the book's words. It suggests "“biên di chi chức” (chức vụ nơi biên di)". |
| F8 | `exclusionVi` (312) | "Không mang điều kiện “nhập miếu” của câu mở đầu sang biến thể Vũ Khúc này." | A mild directive, and "biến thể" is process wording. The meaning is correct. |

**The reviewer's own findings for this unit** (report sha256 `5c0f8351276a30d4a91eecadcfeeabcd69a5712a9621f407408b0d9baf1f06aa`, `dimensions.vietnamese_accuracy.findings`, `dimensions.disputes_and_gaps.findings`):
- it rated F1 and F2 `LOW`;
- it did not flag F3, F4 or F8;
- it suggested stating that the source leaves open whether the adverse tail covers the Vũ Khúc case.

**A caution for any rewrite.** Keep the MIXED grade semantics. 邊夷之職 is a lower-grade post, not an adverse reading ([SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md](../engineering/audits/SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md) L-8). The adverse tail must stay at full strength. A fresh independent review judges the result.

### 3.3 The same question for the other units

| Unit | Path |
| --- | --- |
| Tham Lang, Thiên Lương | They have genuine rejections, so the existing revision path applies once those rejections are recorded (§4). |
| Vũ Khúc | Its approval is content-acceptable. If the owner wants the optional polish before publication, it needs the same new path as Thiên Tướng, because there is no rejection to cite. |

### 3.4 Options (the owner chooses; none is implemented)

**K0. Leave it withheld indefinitely** (the status quo).

| Aspect | Detail |
| --- | --- |
| Change | None. |
| Consequence | Thiên Tướng is never published. The genuine approval stays outside the append-only history: it is visible only as a report sha256 in merged audits. |
| M2 | M2 is unaffected if the candidate is Vũ Khúc and the owner accepts its text as is. |

**K1. An owner-authorized editorial-correction revision kind** (a policy, schema and code change, by Codex as engineering owner, under CODEOWNERS).

1. **Policy.** A new subsection (in RELEASE_GOVERNANCE_V2 and INTERPRETATION_F_V3_GOVERNANCE) allows a revision motivated by an **owner correction decision** instead of a rejection, and only for a digest with no recorded approval.
2. **Schema.** `b3.v3-editorial-revisions/2` with `motivatedBy: { kind: "rejection", reportPath } | { kind: "owner_correction", decisionId }`.
3. **Code.** The decision is recorded in code, like `RECORDED_DELEGATIONS` ([aiReleasePolicy.js:92](../../backend/src/knowledge/stars/aiReleasePolicy.js)). It names `starId`, `baseDigest` `0059c1c1…`, the defect list (F1–F8), the report sha256 `5c0f8351…`, and a statement that this approval will never be recorded as a release decision. Engineering then changes:
   - `v3Revisions.js:15-18`, to accept the alternative motivation;
   - the `verify` callback in `buildV3Release.mjs:28`;
   - `check-star-ledger`, which needs an owner-correction counterpart to the orphan-revision rule;
   - tests: wrong digest, a digest that already has a recorded approval, a reused decision, a cross-record decision, and an unknown decision.
4. **Two variants.**
   - **K1a (recommended): history kept.** The genuine approval is recorded in the same change as history, bound to the superseded base digest, and can never publish. A superseded approval already evaluates to `AI_DIGEST_MISMATCH`. The checker would need to accept a chained **approval** only when an owner correction names that base ([2026-10-29_SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT.md](progress/2026-10-29_SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT.md) M5). This keeps the review-shopping control of RG:203: every review stays in the ledger.
   - **K1b: history cited only.** The report is not committed and is cited only by sha256 in the decision. This is simpler, but a genuine review stays outside the ledger.
5. **Effect.** A new digest. A fresh independent review is mandatory, and the earlier approval never transfers to it. **Never a rejection created for the purpose.**
6. **Cost.** A shared policy and code change. Provenance (§2) must be decided before the K1a history record can be appended.

**K2. An explicit versioned editorial registration update.** A successor research packet (for example `cohort-vi/2`) is placed alongside the frozen packet, which stays untouched. The pins in [v3Inputs.js:34](../../backend/src/knowledge/v3Release/v3Inputs.js) are updated to it in a versioned, owner-authorized change.

| Aspect | Detail |
| --- | --- |
| Precedent | [INTERPRETATION_F_V3_GOVERNANCE.md:24-25](../engineering/INTERPRETATION_F_V3_GOVERNANCE.md) contemplates "an explicit versioned registration update" for **source-definition** changes, but not for editorial-only correction. |
| Consequences | It bypasses the "revision motivated by a recorded review" control: the audits call it a non-governed path (AC L4). It can move the other two cohort records' digests if anything they share changes. The approval is left out of history. A fresh review is required. |
| Verdict | Workable, but weaker than K1. |

**K3 (not acceptable): record the approval as is, then correct.**
- It publishes F1–F4 (OD-REL-02).
- Afterwards there is still no rejection to motivate a revision.
- A second review of a released digest is barred by one review per digest.

**K4 (forbidden): re-review `0059c1c1…`, or label the approval a rejection.**
- It breaks one review per digest.
- It is review shopping.
- It fabricates a decision.

**Recommendation (non-binding): K1a,** sequenced after the §2 provenance decision. K0 is the safe default until then.

## 4. Admissibility of the four Sprint AB reports under current rules

**Method (read-only).**
- **The out-of-repository validator.** `validate-v3-report.mjs` runs `readReport`, `decisionFromReport` and `decisionProblem` in memory against the current digest and the registered profile. It was run with this worktree (`e476b531`) as the repository root. Nothing was recorded.
- **The builder.** `buildV3Release.mjs --check` was run as in §1.1.
- **Profile registration.** `claude-opus-editorial` in [ai-reviewers.json](../knowledge/releases/ai-reviewers.json) has `registeredAt` `2026-10-24T16:37:00Z`, under delegation `OD-P2-02`. It was on `main` well before the reviews, so the base-anchored rule that a profile is used only in a later change ([check-star-ledger.test.mjs:349](../../scripts/release/check-star-ledger.test.mjs)) is satisfied.
- **The other report fields.** `provenanceEvidence` and the `dimensions` were read for content.
- **Independence and transcript reconciliation.** These are taken from the merged audits ([V3_REVIEW_AUDIT](progress/2026-10-29_V3_REVIEW_AUDIT.md) §A.1, [SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT](progress/2026-10-29_SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT.md) M2–M3, [FROSTY](../engineering/audits/SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md) M-1 to M-3). They are **reported** findings: this brief did not re-read the transcripts.

**Classes.**

| Class | Meaning |
| --- | --- |
| `ADMISSIBLE` | Recordable under current rules with no owner ruling beyond the normal pre-merge check. |
| `ADMISSIBLE_PENDING_OWNER` | Mechanically valid, and recordable under the current rules once the owner gives a named acceptance or ruling (for example, accepting a disclosed deviation). No policy, schema or code change is needed. |
| `PENDING_RULE_CHANGE` | Mechanically valid, but **not** admissible under the current rules. It becomes recordable only after a provenance rule is adopted **and implemented**: an interpretive ruling or an RG:185 amendment, plus attestation support in code and tests (§2.1). Until then it must not be recorded. |
| `NOT_ADMISSIBLE` | Must not be recorded as a release decision. The basis is stated per report: a rule failure, or a content and publication risk. |

### 4.1 Per-report results

**Tham Lang / Phúc Đức: rejected.**

| Check | Result |
| --- | --- |
| Report sha256 | `02a51d920fd26c9085165cab6d8fa8ba4bedc3524ed42f1ce54a0f520e73cc5e` |
| `reviewedDigest` = current ledger digest | Yes: `f3bf3757c36c71177fbd1beffa4f08765afa95b034e8ab42e6f9834c87831dc1` |
| Validator at `e476b531` | `ok:true`, `problem:null` |
| `profileId` / `model` / `rubricVersion` | `claude-opus-editorial` / `claude-opus-5-5` / `b3-ai-editorial-rubric/1`. All match the profile. |
| `reviewedAt` | `2026-10-29T00:52:06Z`. It is after `registeredAt` and, as reported, inside the transcript window. |
| Independence evidence | Fresh subagent; did not author the content (the pilot came from `v3-p6-release-candidate-pilot`). **Deviation (reported):** it read the P1 relations ruling file. That file holds Claude #202 rulings, which are already included in the bundle's lineage, so the deviation is verdict-neutral. |
| `provenanceEvidence` content | Names the host kind, the parent session reference, the base commit and its inputs, and says "No API request id is exposed". It says the agent id is recorded "in the review handoff", but **the handoff does not contain it.** The mapping exists only in the merged audits. |
| **Class** | **`ADMISSIBLE_PENDING_OWNER`** |

Why that class: a rejection needs no `provenanceEvidence` from the validator ([aiReleasePolicy.js:512](../../backend/src/knowledge/stars/aiReleasePolicy.js) applies to approvals only), and recording it publishes nothing. The owner must still:
- accept the disclosed input deviation;
- accept host-recorded, not provider-confirmed request ids as meeting the PR side of RG:185, or apply the Q1 rule once decided;
- decide whether to merge without hosted CI (§4.3).

**Vũ Khúc / Thiên Di: approved.**

| Check | Result |
| --- | --- |
| Report sha256 | `30a2be6345eca107791fa3785419f3b2c1e78552fa1e47b1ca8ab85a98e2d007` |
| `reviewedDigest` = current ledger digest | Yes: `8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538` |
| Validator at `e476b531` | `ok:true` (including the approval checks) |
| `profileId` / `model` / `rubricVersion` | As above |
| `reviewedAt` | `2026-10-29T00:52:15Z`. It is after `registeredAt` and inside the window (reported). |
| Independence evidence | Fresh; no deviation reported; read both policy documents. |
| `provenanceEvidence` content | Same shape as above, with no request id. The handoff reference is broken in the same way. |
| **Class** | **`PENDING_RULE_CHANGE`** |

Why that class: it is **NOT recordable now**, and not under the current rules.
1. Under the conservative reading of RG:185 (#263 brief E13), the report side fails, and the report cannot be edited.
2. It becomes admissible only after an adopted and implemented rule change: the #263 brief's Option C, or A-attest (§2.1, with the lenient reading or the RG:185 amendment) together with OD-1b allowing a first-time attestation. It stays inadmissible under Option B (no `req_…` token in the report), under Option D, and under the #263 brief's Option A without grandfathering.
3. **Recording it publishes it** (OD-REL-02). M2's prerequisites must therefore be met first:
   - engine-cast fixtures;
   - the calendar-uncertainty gate, which is absent: nothing in `backend/src/knowledge/v3Release/` checks certainty;
   - UI and privacy regression.
4. The owner must also accept its LOW register issues (editor-directive sentences; "đơn vị / danh tính") as publishable, or route a polish through the §3 path.

**Thiên Lương / Nô Bộc: rejected.**

| Check | Result |
| --- | --- |
| Report sha256 | `2903e52f295cbc66a40fb98d4ba962aa9306ca70b6ca24910db54b3479c10de2` |
| `reviewedDigest` = current ledger digest | Yes: `898a8e2111d2b4475d9a792e2ca6c4d47b55c9f2870d3a9e8c094fea870d2682` |
| Validator at `e476b531` | `ok:true`, `problem:null` |
| `profileId` / `model` / `rubricVersion` | As above |
| `reviewedAt` | `2026-10-29T00:51:49Z`. It is after `registeredAt` and inside the window (reported). |
| Independence evidence | Fresh; did not author the content. **Deviation (reported):** it never opened `INTERPRETATION_EDITORIAL_POLICY.md`, and it only grepped headings of `RELEASE_GOVERNANCE_V2.md`. The rubric reached it through the bundle. |
| `provenanceEvidence` content | **It overstates the inputs**: it says the reviewer read "the release governance policy". The broken handoff reference applies here too. |
| **Class** | **`ADMISSIBLE_PENDING_OWNER`** |

Why that class: it is mechanically valid, and the rejection is conservative and well supported. The owner must explicitly accept a report whose own provenance text overstates its inputs. The recording PR must disclose that deviation. The same CI and request-id conditions apply as for Tham Lang.

**Thiên Tướng / Quan Lộc: approved.**

| Check | Result |
| --- | --- |
| Report sha256 | `5c0f8351276a30d4a91eecadcfeeabcd69a5712a9621f407408b0d9baf1f06aa` |
| `reviewedDigest` = current ledger digest | Yes: `0059c1c1787ed516d746da7e3daf01f7994a9b544cf044a1c3f9a95566e30812` |
| Validator at `e476b531` | `ok:true` |
| `profileId` / `model` / `rubricVersion` | As above |
| `reviewedAt` | `2026-10-29T00:51:49Z`. It is after `registeredAt` and inside the window (reported). |
| Independence evidence | Fresh; no deviation reported. |
| `provenanceEvidence` content | Same shape as Vũ Khúc. |
| **Class** | **`NOT_ADMISSIBLE` as a release decision (content and publication risk)** |

Why that class:
- The basis is **content and publication risk, not a rule failure**: the validator accepts the report. Recording it publishes F1–F4 (§3.2).
- Separately, it has the same provenance shortfall as Vũ Khúc (`PENDING_RULE_CHANGE` on provenance alone).
- Its only admissible use is as a non-publishing history record under K1a, after the owner adopts K1a and the provenance rule.

### 4.2 Summary table

| Unit | Decision | Report sha256 (prefix) | Digest = ledger | Validator | Profile before review | Independence | Provenance content | Class |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tham Lang / Phúc Đức | rejected | `02a51d92` | yes `f3bf3757` | ok | yes | deviation, verdict-neutral | session and base; no request id; broken handoff reference | `ADMISSIBLE_PENDING_OWNER` |
| Thiên Lương / Nô Bộc | rejected | `2903e52f` | yes `898a8e21` | ok | yes | skipped required inputs | overstates its inputs; broken handoff reference | `ADMISSIBLE_PENDING_OWNER` |
| Vũ Khúc / Thiên Di | approved | `30a2be63` | yes `8eb8605e` | ok | yes | clean | no request id in the report; broken handoff reference | `PENDING_RULE_CHANGE` (needs an implemented provenance rule + M2 prerequisites; recording publishes) |
| Thiên Tướng / Quan Lộc | approved | `5c0f8351` | yes `0059c1c1` | ok | yes | clean | as Vũ Khúc | `NOT_ADMISSIBLE` as a release decision, on content and publication risk (K1a history only) |

### 4.3 Preconditions for any recording PR (procedural; from the audits, re-checked at `e476b531`)

1. **Hosted CI on the exact head.** Actions is disabled. Merging without it removes base-anchored enforcement (FROSTY H-1). Otherwise the PR carries a reproducible local `check-star-ledger.mjs` and `--check` run, which the owner must accept explicitly (OD-4).
2. **Agent-id mapping.** Each report's "agent id … in the review handoff" reference must be resolved in the recording PR body, by unit, agent reference and transcript sha256. The reports themselves are never edited.
3. **Tripwire tests.** Recording a rejection changes that unit's reason from `AI_NO_DECISION` to `AI_REJECTED`. That breaks [v3Publication.test.mjs:33](../../backend/test/v3Publication.test.mjs), which must be updated in the same PR. A first approval also trips [v3PublicGateway.test.mjs:20, :50](../../backend/test/v3PublicGateway.test.mjs) and `frontend/src/components/RealV3PublicPresentation.integration.test.jsx:16`.
4. **Revision PRs.** A later revision PR runs `--sync-ledger`, then `--write`, then `--check`. For Tham Lang it also updates the pinned digest at [v3Publication.test.mjs:100](../../backend/test/v3Publication.test.mjs). Revision `sourceIds` must be non-empty. A rejection may now land with its revision for any record (§1.2, task 2), but separate PRs remain the safer choice.

## 5. Owner decisions (copy-paste statements)

Each statement below is a template. The owner can adapt it. A statement that does not name a choice is recorded as partial. Each decision is then recorded in its own decision-record PR (in the style of [OD-P7-T01](OD_P7_T01_SCOPE_DECISION.md)), with owner-account confirmation, and implemented in a separate change. GPT reviewer governance stays `NOT_APPROVED` throughout.

| ID | Question | Options | Recommended (non-binding) | Unblocks for M2 |
| --- | --- | --- | --- | --- |
| **ADMIN-1** | Re-enable GitHub Actions | — | Enable; check minutes; cancel stale queued runs | Hosted evidence for every M1/M2 PR; M1 "Done when" |
| **OD-1** | Provenance rule (#263 brief Q1) | A, A-attest (§2.1; = C + A's attestation checks), B, C, D | A-attest, with the RG:185 report-side amendment (§2.1 (ii)) | A compliant path for any Claude Code approval, including the M2 candidate (after implementation) |
| **OD-1b** | Is a first-time attestation for a never-committed report allowed? | yes / no | yes | Vũ Khúc `8eb8605e` can become recordable without a re-review |
| **OD-1c** | Request ids committed in clear, or hashed | clear / hashed | clear (private repository) | Validator strength |
| **OD-2** | `tu_vi` disposition (#263 brief Q2) | T1, T1+, T2, T3 | T1 | Nothing directly; it closes the M1 inconsistency |
| **OD-3** | Correction path for approved but flawed unrecorded text | K0, K1a, K1b, K2 | K1a after OD-1 (K0 until then) | Thiên Tướng and an optional Vũ Khúc polish; a "Vũ Khúc polished first" route |
| **OD-4** | Admit the two Sprint AB rejections | accept / refuse; hosted CI required or local LF evidence accepted | accept both with disclosures; require hosted CI | The revision path for Tham Lang and Thiên Lương. Neither is the M2 candidate, but this is roadmap step M2.2 |
| **OD-5** | Vũ Khúc text: publish as is after OD-1, or polish first (needs OD-3) | as-is / polish | owner's judgement; polish removes the register issues | Picks the M2 path. **Either way, the M2 approval-recording PR needs hosted CI on its exact head (ADMIN-1).** OD-4's local-evidence exception covers only the two non-publishing rejections. |
| **OD-6** | Served-text register calibration | a non-normative bundle note / rubric `b3-ai-editorial-rubric/1.1` (code + new profiles) | the non-normative note now | Consistent severity in the fresh M2 review |
| **OD-7** | V3-P6 "publication never runs ahead of its layer": per record or layer-wide? | per record / layer-wide | owner's judgement | Per record: M2 can proceed after M1 + M4 task 5. Layer-wide: M2 waits for M3. |

### 5.1 English templates

> **ADMIN-1.** I will re-enable GitHub Actions for `hptbee/b3_tuvi`, check the minutes and spending limit, and cancel the stale queued runs.
>
> **OD-1.** Provenance rule: I choose option `<A | A-attest | B | C | D>` of `OD-M1-CLOSE-01/options-v1` §2 and `OD-REL-PROV-01/options-v1` [with these changes: …]. For the report-side sentence of RELEASE_GOVERNANCE_V2.md:185, I `<rule that the lenient reading applies: the approval report carries the session or transcript reference, and the API request id is required only in the recording PR and its attestation | authorize amending that sentence to: "An approval report must carry the session or transcript reference in its provenanceEvidence field; an approval without it is refused (AI_PROVENANCE_EVIDENCE_MISSING). When the host records request ids the reviewer cannot observe, the recording pull request must add a b3.ai-review-attestation/1 record for the report, and the host-recorded request ids are carried there, not in the report.">`. A first-time attestation for a report never committed before `<is | is not>` back-filling. Request ids are committed `<in clear | as a hash>`. This authorizes `<policy text only | policy text, attestation schema, checker and tests>` in a separate change by the engineering owner; it authorizes no publication.
>
> **OD-2.** `tu_vi` disposition: I choose `<T1 | T1+ | T2 | T3>`; a post-hoc attestation from host transcripts for `tu_vi` `<is | is not>` back-filling.
>
> **OD-3.** Correction path for approved but unrecorded V3 text: I choose `<K0 | K1a | K1b | K2>`. For Thiên Tướng / Quan Lộc (`0059c1c1…`, report `5c0f8351…`) I authorize `<nothing; it stays withheld | an owner correction decision naming defects F1–F8, followed by a separate editor revision and a fresh independent review>`. No rejection is to be created, and the approval is never recorded as a release decision.
>
> **OD-4.** I `<accept | refuse>` recording the Sprint AB rejections of Tham Lang (`02a51d92…`) and Thiên Lương (`2903e52f…`) with these disclosures in the recording PR: the Tham Lang input deviation, the Thiên Lương skipped inputs and overstated provenance text, the agent and transcript mapping, and host-recorded request ids labelled not provider-confirmed. Recording `<requires hosted CI on the exact head | may proceed on a reproducible local LF check that I inspect>`.
>
> **OD-5.** Vũ Khúc / Thiên Di (`8eb8605e…`): `<record the approval as is once OD-1 is implemented and the M2 prerequisites pass | polish first through the OD-3 path and review the new digest>`.
>
> **OD-6.** Served-text calibration: `<a non-normative severity note in the review bundle under rubric/1 | a rubric version b3-ai-editorial-rubric/1.1 with new profiles>`.
>
> **OD-7.** V3-P6 is read `<per record: M2 may release one unit before M3 | layer-wide: M2 waits for M3>`.

### 5.2 Vietnamese templates (bản tiếng Việt)

> **ADMIN-1.** Tôi sẽ bật lại GitHub Actions cho `hptbee/b3_tuvi`, kiểm tra số phút và hạn mức chi tiêu, và hủy các lượt chạy đang xếp hàng đã cũ.
>
> **OD-1.** Quy tắc provenance: tôi chọn phương án `<A | A-attest | B | C | D>` của `OD-M1-CLOSE-01/options-v1` §2 và `OD-REL-PROV-01/options-v1` [kèm điều chỉnh: …]. Với câu về báo cáo trong RELEASE_GOVERNANCE_V2.md:185, tôi `<xác định áp dụng cách đọc rộng: báo cáo duyệt chỉ cần nêu tham chiếu session hoặc transcript, còn API request id chỉ bắt buộc trong PR ghi nhận và attestation của nó | cho phép sửa câu đó thành: "Báo cáo duyệt phải nêu tham chiếu session hoặc transcript trong trường provenanceEvidence; bản duyệt thiếu tham chiếu này bị từ chối (AI_PROVENANCE_EVIDENCE_MISSING). Khi host ghi lại request id mà reviewer không thấy được, PR ghi nhận phải thêm một bản ghi b3.ai-review-attestation/1 cho báo cáo, và các request id do host ghi nằm ở đó, không nằm trong báo cáo.">`. Attestation lập lần đầu cho một báo cáo chưa từng được commit `<là | không phải là>` back-fill. Request id được commit `<ở dạng rõ | ở dạng hash>`. Quyết định này cho phép `<chỉ sửa văn bản chính sách | sửa chính sách, schema attestation, bộ kiểm tra và test>` trong một thay đổi riêng do chủ kỹ thuật thực hiện; không cho phép phát hành.
>
> **OD-2.** Xử lý `tu_vi`: tôi chọn `<T1 | T1+ | T2 | T3>`; attestation bổ sung từ transcript của host cho `tu_vi` `<là | không phải là>` back-fill.
>
> **OD-3.** Lộ trình sửa nội dung V3 đã được duyệt nhưng chưa ghi nhận: tôi chọn `<K0 | K1a | K1b | K2>`. Với Thiên Tướng / Quan Lộc (`0059c1c1…`, báo cáo `5c0f8351…`), tôi cho phép `<không làm gì; tiếp tục giữ lại | một quyết định sửa lỗi của chủ sở hữu nêu các lỗi F1–F8, sau đó một bản sửa biên tập riêng và một lượt duyệt độc lập mới>`. Không được tạo ra một quyết định từ chối, và bản duyệt này không bao giờ được ghi nhận làm quyết định phát hành.
>
> **OD-4.** Tôi `<chấp nhận | không chấp nhận>` ghi nhận hai quyết định từ chối của Sprint AB cho Tham Lang (`02a51d92…`) và Thiên Lương (`2903e52f…`), với các nội dung công khai sau trong PR ghi nhận: sai lệch đầu vào của Tham Lang; việc Thiên Lương bỏ qua tài liệu bắt buộc và mô tả provenance quá mức; bảng đối chiếu agent và transcript; request id do host ghi, ghi rõ là chưa được nhà cung cấp xác nhận. Việc ghi nhận `<phải có CI hosted chạy trên đúng head | có thể dựa trên một lần chạy kiểm tra LF cục bộ có thể tái lập mà tôi đã xem>`.
>
> **OD-5.** Vũ Khúc / Thiên Di (`8eb8605e…`): `<ghi nhận bản duyệt như hiện tại sau khi OD-1 được triển khai và các điều kiện tiên quyết của M2 đạt | sửa câu chữ trước theo lộ trình OD-3 rồi duyệt digest mới>`.
>
> **OD-6.** Hiệu chỉnh mức nghiêm trọng cho văn bản hiển thị: `<một ghi chú không mang tính quy phạm trong gói duyệt, giữ rubric/1 | một phiên bản rubric b3-ai-editorial-rubric/1.1 kèm hồ sơ reviewer mới>`.
>
> **OD-7.** V3-P6 được hiểu là `<theo từng bản ghi: M2 có thể phát hành một đơn vị trước M3 | theo cả tầng: M2 chờ M3>`.

### 5.3 Sequencing once the owner decides

1. **ADMIN-1.** Then a hosted PASS on `main`.
2. **OD-1, OD-2.** Then a decision-record PR. Then implementation (policy, attestation and checker), with hosted CI.
3. **OD-4.** Then the rejection-recording PR (0 releases). Then separate editor revision PRs and fresh reviews.
4. **OD-3.** Then a decision-record PR. Then implementation. Then the Thiên Tướng correction and its fresh review.
5. **M4 task 5** (the calendar gate) and the **M2 prerequisite PR**. Then, per OD-5 and OD-7, the M2 approval-recording PR on its own.

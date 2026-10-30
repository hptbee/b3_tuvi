# M1 attestation decision proposal (not adopted)

**Record identity:** `OD-M1-ATTEST-01/proposal-v1`. **Status: `PROPOSED_NOT_ADOPTED`.**

**Prepared by:** an AI governance agent (Agent B, M1 governance lead), running as Claude Opus 5.5 (`claude-opus-5-5`), at baseline `origin/main` `8c267ea66bbaf2f26d0ca4f97928c06cb9c7392d` (merge of #286).

**What this record is not:**
- It records **no owner adoption**. The task that produced it was delegated by an orchestrating agent. That delegation is not an authenticated owner decision, so every policy change below is labelled `OWNER_ADOPTION_REQUIRED` and is prepared as text, not applied.
- It changes no policy, validator, report, ledger, registry, revision, artifact or existing document. [RELEASE_GOVERNANCE_V2.md](../tuvi/RELEASE_GOVERNANCE_V2.md) is unchanged (LF sha256 `1f4d8818bee55cddacbf142e0df30c6268cfc1b9adc9aeeff7c12f5ca5974374` at the baseline).
- It is not authorization metadata, and it publishes nothing.

It builds on the two merged briefs and does not repeat their evidence tables: [OD_RELEASE_PROVENANCE_OPTIONS.md](OD_RELEASE_PROVENANCE_OPTIONS.md) (`OD-REL-PROV-01/options-v1`, E1–E16, C1–C7) and [OD_M1_GOVERNANCE_CLOSURE.md](OD_M1_GOVERNANCE_CLOSURE.md) (`OD-M1-CLOSE-01/options-v1`, A-attest, K0–K4, F1–F8). The coding spec for the safe, inert part is [M1_ATTESTATION_IMPLEMENTATION_SPEC.md](../engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md).

**Labels used throughout:**

| Label | Meaning |
| --- | --- |
| `SOURCE_FACT` | Checked by this preparation against the repository, GitHub or the local host store. The method is stated. |
| `ENGINEERING_DECISION` | A design choice that changes no release outcome and needs no policy adoption. It still goes through ordinary owner pull-request review (CODEOWNERS covers `scripts/release/`). |
| `OWNER_ADOPTION_REQUIRED` | It changes the written policy, the evaluator, the checker's acceptance rules or a release outcome. It needs an explicit owner statement from the owner's account. |
| `BLOCKED` | It cannot be done with the evidence or channels that exist. The blocker is named. |

Request ids, agent ids, transcript paths and transcript hashes are deliberately not copied into this record (C1; the #263 brief's convention).

## 1. Evidence collected for this record (read-only)

| # | Check | Result | Label |
| --- | --- | --- | --- |
| V1 | `node backend/scripts/buildStarRelease.mjs --check` | Exit 0. `star-release.v2.json` is up to date: 1 released (`tu_vi`), 13 withheld. `supporting-star-release.v1.json` is up to date: 0 of 12 released. It prints the `WARNING star-library-v2.tu_vi is RELEASED` line. | `SOURCE_FACT` |
| V2 | `node backend/scripts/buildContextualRelease.mjs --check` | Exit 0. 0 of 161 released. | `SOURCE_FACT` |
| V3 | `node backend/scripts/buildV3Release.mjs --check` | Exit 0. All four V3 records `WITHHELD` (`AI_NO_DECISION`). | `SOURCE_FACT` |
| V4 | `node scripts/release/check-star-ledger.mjs` | `star release ledger checks PASSED (base 8c267ea6…)`. Local run only. Hosted CI is still unavailable (Actions disabled; see the #263 brief and CURRENT_STATUS). | `SOURCE_FACT` |
| V5 | LF sha256 of the release files at baseline | `star-release.v2.json` `b598ecef…d461c`; `supporting-star-release.v1.json` `d5a40910…6967a`; `contextual-release.v1.json` `da8e1f70…02c58`; `v3-release.v1.json` `ee283584…335a0`; star `ai-release-ledger.json` `542b05c5…18a8a`; V3 `ai-release-ledger.json` `77e42a11…7992f`; `ai-reviewers.json` `daeab684…5eef`. The spec's compatibility evidence compares against these values. | `SOURCE_FACT` |
| V6 | The `tu_vi` reports: LF sha256 vs the ledger | All three `tu_vi` reports hash (LF) to their ledger `reportSha256`. The approval `tu_vi-bac0934f590e.json` is `937d8493…b498a`. The ledger order is rejected (`99b7f5b1…`), rejected (`c1dfb41c…`), approved (`bac0934f…`). | `SOURCE_FACT` |
| V7 | PR #197 (`gh pr view 197`) | Merged 2026-10-25T04:17:23Z by `hptbee`, merge commit `8769fd93…`. The body says the API request id "is not exposed to the session and is not invented". | `SOURCE_FACT` |
| V8 | The shape of a Claude Code subagent transcript (this agent's own transcript; key names and counts only) | Every line carries `agentId` and `sessionId`. The `sessionId` is the **parent** session's id, so a reviewer subagent and its lead share a session id and differ only by agent id. Every assistant entry carries a `requestId` matching `^req_[A-Za-z0-9]+$`. **One provider response is split across several assistant entries that repeat the same `requestId`** (54 entries, 29 distinct ids). Lines carry `timestamp` and `version` (CLI version). A sidecar `.meta.json` records `agentType` and `model`. | `SOURCE_FACT` (host behaviour on CLI 2.1.x; it can change between CLI versions) |
| V9 | The `tu_vi` reviewer transcript (local host store, operator machine; method in §4.1) | Exactly one subagent transcript under the session named in the report contains both the reviewed digest and `reviewedAt` in an assistant turn and starts as a fresh agent. Its findings are in §4.1. | `SOURCE_FACT` (host-recorded, local, not in the repository, not provider-confirmed) |
| V10 | Search of `origin/main` for `b3.ai-review-attestation` | It appears only in proposal text (the #263 brief, the closure brief, the V3 review audit). No schema, code, test or attestation file exists. | `SOURCE_FACT` |

## 2. Conclusions by question

| Question | Conclusion | Label |
| --- | --- | --- |
| Q1. What does the policy require of report provenance? | RG:185 requires the recording PR to name "the session or transcript reference and the API request id", and an approval report to carry "the same reference" in `provenanceEvidence`. The validator only requires a non-blank, non-`<` string for an approval ([aiReleasePolicy.js:463, :512](../../backend/src/knowledge/stars/aiReleasePolicy.js)). The written rule and the validator disagree. | `SOURCE_FACT` |
| Q2. What can the host show? | The reviewer cannot see its own agent id or request ids. After the review, the lead (or the owner) can read the reviewer's host transcript, which records the agent id, the parent session id, the CLI version, the assistant models, every request id and the timestamps (V8). | `SOURCE_FACT` |
| Q3. Can a request id be confirmed with the provider? | No channel exists from the repository or the session to confirm with Anthropic that a request id belongs to a given review. Every id stays "host-recorded, not provider-confirmed". | `BLOCKED` (no provider attestation channel). This record never claims provider attestation. |
| Q4. Where do host identifiers go? | In a separate `b3.ai-review-attestation/1` record per report, outside `ai-reviews/` (A-attest). The report stays wholly reviewer-authored and byte-identical. | Design: `ENGINEERING_DECISION`. Making it a rule: `OWNER_ADOPTION_REQUIRED` (§3, §5) |
| Q5. Where is the rule enforced, once adopted? | In `scripts/release/check-star-ledger.mjs`, on decisions **appended** in a change (base-anchored), not in the shared evaluator. The evaluator, the report schema, the ledger schema and the artifacts stay unchanged (§3.2). | Design: `ENGINEERING_DECISION`. Enabling it: `OWNER_ADOPTION_REQUIRED` |
| Q6. What may be built before adoption? | Only an inert, standalone schema, validator, read-only CLI and tests that no builder, evaluator, runtime or checker imports ([spec](../engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md)). Integration into `aiReleasePolicy.js` is **absent**, not flagged (§3.3). | `ENGINEERING_DECISION` |
| Q7. Report preservation | Reports stay immutable (RG §7, `compareReports`). Attestations are add-only and immutable in the same way. An attestation is never added for a decision already on the base: the read-only CLI returns `ATTEST_RETROACTIVE` when it is given a base commit (`--base <sha>` or `RESEARCH_CI_BASE`) that already holds the decision's report path, and `ATTEST_IMMUTABLE_MODIFIED` or `ATTEST_IMMUTABLE_REMOVED` when a base attestation changed or vanished. Recorded mode without a base fails closed (exit 2); `--no-base` skips the comparison, prints `WARN ATTEST_BASE_NOT_CHECKED` and says so on the final line. In pre-record mode the same code fires when the ledger already holds the decision. This encodes C1 mechanically. | Existing control: `SOURCE_FACT`. New rule: `ENGINEERING_DECISION` (validator); enforcement: `OWNER_ADOPTION_REQUIRED` |
| Q8. `tu_vi` | Retain with disclosure (T1). It is pre-amendment evidence that does not meet revision 3.1. No content defect is recorded. No post-hoc attestation. Re-review only at the next substantive revision (§4). | Facts: `SOURCE_FACT`. Disposition: `OWNER_ADOPTION_REQUIRED`. Provider confirmation: `BLOCKED` |
| Q9. Approved but flawed V3 text (Thiên Tướng / Quan Lộc) | No compliant correction path exists today, so it stays K0 (withheld, unrecorded). A K1a lifecycle is specified with atomicity invariants so that the approval can never publish (§5). | Today: `SOURCE_FACT`. Lifecycle: `OWNER_ADOPTION_REQUIRED` |
| Q10. Reviewer independence | RG:148 requires a separate session given only the bundle. Mechanical checks become possible for: one transcript per agent, no self-attestation, transcript-to-report binding, and no report edit after review. Whether the reviewer *relied* on out-of-bundle material stays the reviewer's own claim. | Checks: `ENGINEERING_DECISION`. Reliance: `BLOCKED` (not mechanically decidable) |
| Q11. Ledger and policy compatibility | No ledger, report or artifact schema changes. The policy id stays `b3-release-policy/3` (the runtimes accept exactly that string), and the amendment is "revision 3.1". No artifact regeneration is needed. | `ENGINEERING_DECISION`; the revision text is `OWNER_ADOPTION_REQUIRED` |

## 3. Chosen design: A-attest, enforced at append time

### 3.1 The design

1. **The report is the reviewer's output, unchanged.** The reviewer writes `provenanceEvidence` itself and states only what it can observe: the host kind, the base commit, the inputs it read and any deviation. Nobody edits any field afterwards. This is the first change from `tu_vi` practice: there, the lead replaced the reviewer's value (§4.1, finding 3).
2. **The host attests, separately.** After the reviewer has finished, the lead session or the owner, never the reviewer, extracts a `b3.ai-review-attestation/1` record from the reviewer's host transcript. It goes at `docs/knowledge/releases/<libraryId>/attestations/<starId>-<digest12>.attestation.json`. That path is outside `ai-reviews/`, so neither the orphan-report check ([check-star-ledger.mjs:418](../../scripts/release/check-star-ledger.mjs)) nor `readReports` ([buildStarRelease.mjs:98](../../backend/scripts/buildStarRelease.mjs)) ever reads it, and no artifact's `reportsSha256` changes.
3. **What the attestation binds:**
   - the report, by path and LF sha256;
   - the library, record, digest and decision;
   - the reviewer profile and model;
   - the host session and reviewer agent references, and the CLI version;
   - the transcript sha256, which binds the raw bytes;
   - the assistant model set, which must be exactly `[report.model]`;
   - the sorted, distinct host-recorded request ids;
   - the transcript time window, which must contain `reviewedAt`;
   - the base commit;
   - the capturer (`capturedBy`, never the reviewer agent) and `capturedAt`;
   - a constant `providerConfirmed: false`.

   The exact shape is in the [spec](../engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md) §3.
4. **The owner re-derives it before merging.** The owner runs the read-only `scripts/release/validate-attestation.mjs` against the transcript on the owner's machine. The tool recomputes every transcript-derived field. It also checks two bindings: that the reviewer's own emitted report (from its `Write` call or its final text) equals the committed report in every key, and that the transcript mentions the digest and `reviewedAt`. This gives RG:185's "the owner checks that evidence" a defined procedure.
5. **Cross-record uniqueness.** No request id, transcript hash or reviewer agent id appears in two attestations, and each report has at most one attestation. This rejects reused or copied evidence.

### 3.2 Why enforcement belongs in the append-only checker, not the evaluator

- **No withdrawal by validator.** The evaluator re-evaluates every record at every build. An evaluator rule would withhold `tu_vi` at the next `--write`, which is a withdrawal nobody decided, unless the code carried a named grandfather list (a policy carve-out). An append-time rule in `check-star-ledger` applies only to decisions appended in the change being checked. Historical decisions are protected by base immutability, and `tu_vi` is handled by disclosure, not exemption.
- **No backdating escape.** An evaluator cut-off by `reviewedAt` could be evaded with a backdated timestamp (RG §7, "Backdated timestamps"). The checker anchors on the merge base instead.
- **Residual risk (stated, not hidden).** A checker rule is a merge gate. It works only when CI runs on the exact head, and Actions is disabled today (ADMIN-1). Without hosted CI, the owner's local re-run of the CLI is the only control, as it is for every rule today.

### 3.3 Why integration into `aiReleasePolicy.js` is absent, not behind a flag

1. The evaluator is shared by all four libraries and by the V3 gateway path ([v3Policy.js:2, :27](../../backend/src/knowledge/v3Release/v3Policy.js); #263 brief E5). Any import puts code on the publication path.
2. An off-by-default flag is a latent switch. A one-line later change could change release outcomes with no policy text, which is the same rule/validator divergence M1 exists to close.
3. Absence can be proved mechanically, with an import-trace test that no builder, evaluator, runtime or checker reaches the new module. Non-use of a flag can only be argued by listing callers.
4. Under §3.2, the evaluator is not the eventual integration point, so a flag there would anticipate a design this record does not recommend.

## 4. `tu_vi` classification

### 4.1 Authentic evidence that exists

**Method.** Read-only scripts printed only key names, booleans, counts, timestamps and model names from the local host store of the session named in the report. No id, path, content or hash was printed into this record. Every finding is host-recorded on the operator machine and is not provider-confirmed.

| # | Finding | Label |
| --- | --- | --- |
| 1 | The committed approval report, its ledger decision (LF sha256 match), the rejected-rejected-approved chain and the released artifact at digest `bac0934f…` (V1, V6). | `SOURCE_FACT` (repository) |
| 2 | PR #197 was merged by `hptbee` with the provenance shortfall and the reviewer's grep contamination disclosed in its body (V7). | `SOURCE_FACT` (GitHub) |
| 3 | Of 26 subagent transcripts in the session, exactly one contains both the reviewed digest and `reviewedAt`, in an assistant turn, and starts as a fresh root agent. Its first user turn is a review prompt that mentions the bundle. It has one agent id, the parent session id, CLI version 2.1.308, model `claude-opus-5-5` only on every assistant turn, and 10 distinct host-recorded request ids. Its window is 2026-10-24T18:41:13Z to 18:46:00Z, which contains `reviewedAt` 18:44:41Z. | `SOURCE_FACT` (host-recorded) |
| 4 | The reviewer wrote its report with one `Write` call. That emitted report equals the committed report in **every key except `provenanceEvidence`**. There, the reviewer wrote the 35-character token `LEAD_TO_FILL_REAL_SESSION_REFERENCE`. This corroborates the report's own disclosure that "the lead session filled in this field after the review; nothing else in the report was edited". It also shows that the whole committed `provenanceEvidence` text is lead-authored. | `SOURCE_FACT` (host-recorded) |
| 5 | The transcript contains the strings `REVISIONS-1.json` and `tu_vi-99b7f5b1dab3`, consistent with the disclosed grep contamination (#263 brief E8). | `SOURCE_FACT` (host-recorded) |
| 6 | The lead-authored text states a run of "18:36Z-18:45Z". No subagent transcript in the session starts between 18:26:25Z and 18:41:13Z. The 18:36Z start is therefore **not supported** by host evidence. It is an inaccuracy in lead-authored text, not evidence of another reviewer. This resolves the discrepancy the #263 brief (E11) left open, in that direction. | `SOURCE_FACT` (host-recorded) |
| 7 | The reviewer's placeholder token does not start with `<`, so `readReport`'s placeholder rule would not have refused it had it been committed. This is a validator observation only. Hardening `readReport` changes the shared evaluator, so it is `OWNER_ADOPTION_REQUIRED` and out of scope here. The new attestation schema refuses such tokens (`ATTEST_PLACEHOLDER`). | `SOURCE_FACT` (observation); remedy `OWNER_ADOPTION_REQUIRED` |

### 4.2 What cannot be reconstructed

- **Provider confirmation** of any request id. `BLOCKED`.
- **A reviewer-authored provenance statement.** The reviewer wrote none; the committed text is the lead's. It cannot be replaced (C2).
- **A request id in the report or in PR #197.** Adding one now is back-fill (C1), and it is never done.
- **Whether the reviewer relied on the contaminating excerpts.** Only its own statement exists. `BLOCKED` (not decidable).
- **A clean re-review of digest `bac0934f…`.** One review per digest (RG:191, `AI_DUPLICATE_REVIEW`) forbids it.

### 4.3 Classification

**`tu_vi` = `RETAINED_PRE_AMENDMENT_PROVENANCE_SHORTFALL_DISCLOSED`. No content defect is recorded.**

| Need | Answer | Label |
| --- | --- | --- |
| Content correction | **Not indicated.** The recorded approval leaves only LOW/INFO findings, and no later audit records a content defect for `tu_vi`. | `SOURCE_FACT` (no defect on record) |
| Withdrawal (T3) | **Not mechanically required** under revision 3.1, which is non-retroactive (§6, text R2). No withdrawal mechanism exists (#263 brief E16). The owner may still choose T3 as a risk judgement on the contamination (E8). That needs its own governed mechanism and must not be combined with M2. | `OWNER_ADOPTION_REQUIRED` |
| Post-hoc attestation (T1+) | **Not recommended, and refused by design.** The decision is already on `main`, so the validator returns `ATTEST_RETROACTIVE` (recorded mode with a base that holds the decision, or pre-record mode against a ledger that holds it; recorded mode run with `--no-base` would not detect it and says so). Finding 3 shows that an attestation would be technically derivable, but deriving one would be back-fill under C1 unless the owner explicitly rules otherwise. | Rule: `ENGINEERING_DECISION`; any exception: `OWNER_ADOPTION_REQUIRED` |
| Re-review (T2) | Only at the next **substantive** `tu_vi` revision (a new digest), under revision 3.1, never as a cosmetic re-digest (review shopping, RG:203). | `OWNER_ADOPTION_REQUIRED` (when to revise) |
| Recommended disposition | **T1 with the disclosure record in §4.4**, appended only after the owner adopts T1. | `OWNER_ADOPTION_REQUIRED` |

### 4.4 Prepared disclosure text (to be committed only after OD-2 = T1)

> **Disclosure `tu_vi` at digest `bac0934f590e…` (star-library-v2), appended under revision 3.1.** This release was approved and recorded (PR #197, merged 2026-10-25) before revision 3.1. It does not meet revision 3.1, and it is not exempted from it; it stays released because revision 3.1 is not retroactive. Its shortfalls:
> 1. No API request id was recorded in the report or in the recording pull request.
> 2. The report's `provenanceEvidence` was written by the lead session after the review, replacing the reviewer's placeholder; every other field is the reviewer's.
> 3. The stated run start (18:36Z) is not supported by the host transcript, whose recorded window is 18:41:13Z–18:46:00Z.
> 4. One reviewer search surfaced excerpts of the revision files and an earlier report; the reviewer states it did not rely on them.
>
> No attestation is or will be added for this review. The report and ledger are unchanged. Host-recorded identifiers are not provider-confirmed.

## 5. Correction lifecycle for approved but flawed, unrecorded V3 text

This applies to Thiên Tướng / Quan Lộc (digest `0059c1c1…`, approval report sha256 `5c0f8351…`, defects F1–F8 in the closure brief §3.2), and to an optional Vũ Khúc polish. Until the owner adopts it, the state is **K0**: withheld and unrecorded. That is `SOURCE_FACT` for today, and it is the only compliant state.

### 5.1 Invariants (every step must keep all of them)

| # | Invariant |
| --- | --- |
| I1 | **No approval that publishes.** At no commit on `main` is the latest decision of a record an approval bound to that record's head effective digest unless that exact content is meant to publish. A history approval is appended **only in the same commit** as the revision that supersedes its digest. It then evaluates to `AI_DIGEST_MISMATCH` (withheld) ([aiReleasePolicy.js:502](../../backend/src/knowledge/stars/aiReleasePolicy.js)). |
| I2 | **No manufactured rejection.** A rejection exists only if a genuine independent reviewer issued it. An approval is never relabelled, and the flawed digest is never re-reviewed (`AI_DUPLICATE_REVIEW`, review shopping). |
| I3 | **Reports are preserved.** The genuine approval report is committed byte-identical (its LF sha256 must equal `5c0f8351…`, the value fixed in merged audits). Under revision 3.1 it gets a first-time attestation only if OD-1b allows it. |
| I4 | **Digest lineage.** The revision names `baseDigest` = the flawed digest. Its motivation names the owner correction decision and the history approval's `reportPath`. The new digest differs from the base. The frozen research packet is never edited in place. |
| I5 | **A fresh review.** The new digest is reviewed in a separate session by a registered profile, in its own pull request. The earlier approval never transfers to it. |
| I6 | **Owner-bounded.** The motivation is valid only for a digest named in a recorded owner correction decision. That decision is held in code like `RECORDED_DELEGATIONS`: star id, base digest, report sha256, defect list, and the statement "this approval is never a release decision". Unknown, reused, cross-record or already-approved-and-current digests fail closed. |

### 5.2 Steps

| Step | Change | Releases | Label |
| --- | --- | --- | --- |
| S0 | None (K0). | 0 | current state |
| S1 | The owner adopts OD-3 = K1a with these invariants, from the owner's account. | 0 | `OWNER_ADOPTION_REQUIRED` |
| S2 | Engineering, code only:<br>• a `b3.v3-editorial-revisions/2` motivation `{ kind: "owner_correction", decisionId, reportPath }` beside `{ kind: "rejection", reportPath }` in `v3Revisions.js`;<br>• an empty `OWNER_CORRECTIONS` table;<br>• a checker rule accepting an appended approval whose digest is superseded only when, in the same change, a revision names an owner correction for that digest;<br>• negative tests: wrong digest, unknown, reused or cross-record decision, a history approval without its revision, and a revision without the history approval. | 0 | `OWNER_ADOPTION_REQUIRED` (it changes acceptance rules) |
| S3 | The decision-record change adds the Thiên Tướng entry to `OWNER_CORRECTIONS`. | 0 | `OWNER_ADOPTION_REQUIRED` |
| S4 | One correction PR:<br>• the byte-identical report, plus its attestation if 3.1 is implemented and OD-1b allows it;<br>• the appended history approval;<br>• `REVISIONS-1.json` (fixing F1–F8, keeping the MIXED semantics and the adverse tail at full strength);<br>• `--sync-ledger`, then `--write`, then `--check`, showing the record `WITHHELD`;<br>• tripwire test updates.<br>The PR must show no `WARNING … is RELEASED` line. | 0 | `OWNER_ADOPTION_REQUIRED` |
| S5 | A fresh independent review of the new digest, in its own PR. An approval publishes, so this step is gated by the M2 prerequisites. A rejection follows the ordinary revision path. | 0 or 1 | normal governance |

## 6. Prepared amendment text (versioned; not applied)

**Status: `OWNER_ADOPTION_REQUIRED`.** It applies to [RELEASE_GOVERNANCE_V2.md](../tuvi/RELEASE_GOVERNANCE_V2.md) at LF sha256 `1f4d8818bee55cddacbf142e0df30c6268cfc1b9adc9aeeff7c12f5ca5974374`. If that file changes first, this text must be re-based and re-reviewed before adoption. The policy id stays `b3-release-policy/3`, and this is **revision 3.1**. Adoption is recorded in a separate decision-record PR with owner-account confirmation. Implementation (the checker integration, CI wiring and a CODEOWNERS entry for the new module) follows in its own change.

### 6.1 English

**R1. Replace the bullet at line 185 (§6 step 3, "Provenance evidence (policy rule)") with:**

> - **Provenance evidence (policy rule, revision 3.1).** An approval report must carry, in its `provenanceEvidence` field, the reviewer's own statement of the review it ran: the host kind, the base commit, the inputs it read and any deviation from its instructions. An approval without it is refused (`AI_PROVENANCE_EVIDENCE_MISSING`). The report is the reviewer's output and is committed byte-identical: nobody edits any field of it after the reviewer returns it. When the host records identifiers the reviewer cannot observe (for Claude Code: the session id, the reviewer agent id and the provider request ids), the pull request that records a review, approval or rejection, must add one `b3.ai-review-attestation/1` record for that report at `docs/knowledge/releases/<libraryId>/attestations/<starId>-<first 12 hex of reviewedDigest>.attestation.json` (§9.2). The lead session or the owner, never the reviewer, captures it from the reviewer's host transcript after the review has ended. The host-recorded request ids are carried there, marked as not confirmed by the provider, and never in the report. Before merging, the owner runs `node scripts/release/validate-attestation.mjs` against the transcript. No attestation is ever added for a review whose decision is already recorded on `main`.

**R2. Add to "Revision 3" a paragraph headed "Revision 3.1: host attestation":**

> **Revision 3.1: host attestation.** Revision 3.1 changes only the provenance evidence rule (§6 step 3) and adds the attestation record (§9.2). The rubric, digest binding, one review per digest, the release criteria, the report schema, the ledger schema, the evaluator and the release artifacts are unchanged, and the policy id stays `b3-release-policy/3`. Revision 3.1 applies to every AI decision appended after the commit that adopts it, and `scripts/release/check-star-ledger.mjs` enforces it on appended decisions. It is not retroactive. A decision recorded before that commit is judged under the rule in force when it was recorded. It is neither re-evaluated nor silently exempted: each such decision that does not meet revision 3.1 is named in an append-only disclosure record.

**R3. Add to §7, after "Provenance is a claim, not proof":**

> - **An attestation is a claim too.** An attestation binds a report to a host transcript by hash, model, time window and request ids. It makes the provenance claim specific, consistent and checkable, but it does not prove that the transcript is genuine, and host-recorded request ids are not confirmed by the provider. Attestations are add-only and immutable like reports. A request id, transcript hash or reviewer agent id may appear in only one attestation, and the reviewer never attests its own review.

**R4. Add to §9.2, after the `ai-reviews/` bullet:**

> - **`<libraryId>/attestations/<starId>-<first 12 hex of reviewedDigest>.attestation.json`** `b3.ai-review-attestation/1`, exactly `schema`, `libraryId`, `starId`, `reviewedDigest`, `decision`, `reportPath`, `reportSha256`, `reviewer` (`profileId`, `model`, `sessionRef`, `agentRef`), `host` (`kind: "claude-code"`, `cliVersion`), `transcript` (`sha256`, `assistantModels`, `requestIds`, `window` with `first` and `last`), `baseCommit`, `capturedBy`, `capturedAt`, `providerConfirmed` (always `false`) and `disclosures`. `reportSha256` is the report's LF sha256. `assistantModels` is exactly `[report.model]`. `requestIds` is non-empty, sorted and distinct. `window` contains `reviewedAt`. `capturedAt` is no earlier than `window.last`. The exact validation rules and reason codes are those of `backend/src/knowledge/attestation/`.

### 6.2 Tiếng Việt (bản dịch tương đương; khi có khác biệt, bản tiếng Anh được chủ sở hữu thông qua là bản gốc)

**R1. Thay gạch đầu dòng ở dòng 185 (§6 bước 3, "Provenance evidence (policy rule)") bằng:**

> - **Bằng chứng nguồn gốc (quy tắc chính sách, bản sửa đổi 3.1).** Báo cáo duyệt phải có, trong trường `provenanceEvidence`, lời tự khai của chính reviewer về lượt duyệt nó đã chạy: loại host, commit gốc, các đầu vào nó đã đọc và mọi sai lệch so với chỉ dẫn. Bản duyệt thiếu lời khai này bị từ chối (`AI_PROVENANCE_EVIDENCE_MISSING`). Báo cáo là sản phẩm của reviewer và được commit nguyên từng byte: sau khi reviewer trả báo cáo, không ai được sửa bất kỳ trường nào của nó. Khi host ghi lại những định danh mà reviewer không thấy được (với Claude Code: session id, agent id của reviewer và các request id của nhà cung cấp), pull request ghi nhận một lượt duyệt, dù là duyệt hay từ chối, phải thêm một bản ghi `b3.ai-review-attestation/1` cho báo cáo đó tại `docs/knowledge/releases/<libraryId>/attestations/<starId>-<12 ký tự hex đầu của reviewedDigest>.attestation.json` (§9.2). Bản ghi do phiên lead hoặc chủ sở hữu lập, không bao giờ do reviewer lập, từ transcript host của reviewer sau khi lượt duyệt đã kết thúc. Các request id do host ghi nằm ở bản ghi đó, được đánh dấu là chưa được nhà cung cấp xác nhận, và không bao giờ nằm trong báo cáo. Trước khi merge, chủ sở hữu chạy `node scripts/release/validate-attestation.mjs` đối chiếu với transcript. Không bao giờ thêm attestation cho một lượt duyệt mà quyết định của nó đã được ghi nhận trên `main`.

**R2. Thêm vào mục "Revision 3" một đoạn có tiêu đề "Bản sửa đổi 3.1: xác nhận của host":**

> **Bản sửa đổi 3.1: xác nhận của host.** Bản sửa đổi 3.1 chỉ thay quy tắc bằng chứng nguồn gốc (§6 bước 3) và thêm bản ghi attestation (§9.2). Rubric, việc gắn với digest, nguyên tắc mỗi digest chỉ duyệt một lần, các tiêu chí phát hành, schema báo cáo, schema ledger, bộ đánh giá và các artifact phát hành giữ nguyên, và mã chính sách vẫn là `b3-release-policy/3`. Bản sửa đổi 3.1 áp dụng cho mọi quyết định AI được thêm vào sau commit thông qua nó, và `scripts/release/check-star-ledger.mjs` thực thi nó trên các quyết định được thêm vào. Nó không có hiệu lực hồi tố. Một quyết định đã ghi nhận trước commit đó được xét theo quy tắc có hiệu lực vào lúc ghi nhận. Nó không bị đánh giá lại và cũng không được miễn trừ một cách lặng lẽ: mỗi quyết định như vậy mà không đáp ứng bản sửa đổi 3.1 được nêu tên trong một bản ghi công bố chỉ-thêm (append-only).

**R3. Thêm vào §7, sau mục "Provenance is a claim, not proof":**

> - **Attestation cũng chỉ là một lời khai.** Attestation gắn một báo cáo với một transcript của host qua hash, model, khung thời gian và các request id. Nó làm cho lời khai về nguồn gốc trở nên cụ thể, nhất quán và kiểm tra được, nhưng không chứng minh transcript là thật, và các request id do host ghi không được nhà cung cấp xác nhận. Attestation chỉ được thêm, không được sửa, giống như báo cáo. Một request id, một hash transcript hay một agent id của reviewer chỉ được xuất hiện trong một attestation, và reviewer không bao giờ tự xác nhận lượt duyệt của chính mình.

**R4. Thêm vào §9.2, sau gạch đầu dòng `ai-reviews/`:**

> - **`<libraryId>/attestations/<starId>-<12 ký tự hex đầu của reviewedDigest>.attestation.json`** `b3.ai-review-attestation/1`, có đúng các khóa `schema`, `libraryId`, `starId`, `reviewedDigest`, `decision`, `reportPath`, `reportSha256`, `reviewer` (`profileId`, `model`, `sessionRef`, `agentRef`), `host` (`kind: "claude-code"`, `cliVersion`), `transcript` (`sha256`, `assistantModels`, `requestIds`, `window` gồm `first` và `last`), `baseCommit`, `capturedBy`, `capturedAt`, `providerConfirmed` (luôn là `false`) và `disclosures`. `reportSha256` là sha256 LF của báo cáo. `assistantModels` đúng bằng `[report.model]`. `requestIds` không rỗng, đã sắp xếp và không trùng. `window` chứa `reviewedAt`. `capturedAt` không sớm hơn `window.last`. Các quy tắc kiểm tra và mã lý do chính xác là của `backend/src/knowledge/attestation/`.

## 7. Owner gates

None of these is decided. Each needs an owner statement from the owner's account, recorded in its own decision-record PR.

| Gate | Question | Prepared recommendation (non-binding) | Unblocks |
| --- | --- | --- | --- |
| ADMIN-1 | Re-enable GitHub Actions | Enable | Hosted evidence; the checker gate of §3.2 |
| G1 (OD-1) | Adopt revision 3.1 (R1–R4, EN and VI) | Adopt as written | A compliant Claude Code provenance path; Phase 1 integration |
| G2 (OD-1b) | First-time attestation for a never-committed report | Allowed, because such a report is not on the base. Retroactive attestation stays refused. | Recording the Sprint AB reviews without re-review |
| G3 (OD-1c) | Request ids in clear or hashed | Clear in `/1`. A hashed variant would be a separate schema version. | Reuse detection |
| G4 (OD-2) | `tu_vi` | T1 with the §4.4 disclosure; no T1+; T2 only at the next substantive revision | Closes the M1 inconsistency |
| G5 (OD-3) | Correction path | K1a with invariants I1–I6 and steps S2–S5; K0 until then | Thiên Tướng; an optional Vũ Khúc polish |
| G6 | Authorize Phase 1: the checker integration, wiring the attestation tests into `ci.yml`, and a CODEOWNERS line for `backend/src/knowledge/attestation/`. It also removes the no-attestation tripwire test in the same change. | After G1 | Enforcement |

Phase 0, the inert implementation in the [spec](../engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md), needs **no** gate beyond ordinary owner PR review. It changes no release outcome, and the spec's compatibility tests prove that.

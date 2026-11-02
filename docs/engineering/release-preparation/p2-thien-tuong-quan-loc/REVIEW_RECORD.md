# Thiên Tướng × Quan Lộc (`P2:thien_tuong:quan_loc:5`): registered review record

**Status:** WITHHELD (`AI_REJECTED`). Public coverage is unchanged at 7/168 cells. This record releases nothing, adopts no owner or domain decision, and claims neither source authentication nor rights clearance.

## Decision

| Field | Value |
| --- | --- |
| Record | `v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ` (J2:751 `武曲同邊夷之職`) |
| Reviewed digest | `7d4d34009ec99429941d1b7986b36c6fe511cb71ca430f3d5ecab5c7ba3a19f6` (the V3-CORR-02 text in `REVISIONS-6.json`) |
| Profile / model / rubric | `claude-opus-editorial` / `claude-opus-5-5` / `b3-ai-editorial-rubric/1` |
| Decision | `rejected`, `reviewedAt` 2026-11-02T08:10:01Z |
| Report | [`ai-reviews/v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ-7d4d34009ec9.json`](../../../knowledge/releases/v3-interpretation-units/ai-reviews/v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ-7d4d34009ec9.json), sha256 `886ab40331b4b5465cec661e49e17b3f9443a4fcf66424fc9f62475241b88cb7` |
| Dimensions | `provenance_and_rights_constraints` PASS. The other six FAIL, each with a MEDIUM finding. |

The decision was recorded with `scripts/release/record-ai-review.mjs --library v3`, and the artifact was rebuilt with `buildV3Release.mjs --write`. `--check` and `check-star-ledger.mjs` (base `da05ef74`) pass. Every previously released digest is unchanged.

## Findings (summary of the report)

1. **入廟 scope: not a defect.** On J2:750, `入廟…食祿千鐘` and `陷地成敗` form a closed brightness pair for the opening. The co-host list (`紫微同`, `昌曲左右同`, `武曲同`, `廉貞同`) begins after that pair, so `入廟` does not reach `武曲同`. The unit encodes no brightness node, which matches the source.
2. **Tail attachment: the defect (conditional applicability).** Whether `加羊陀火鈴空劫有貶謫` covers `武曲同` depends on R-P1-1-ATT-01 (whole entry, or only after `廉貞同`). That attachment is open: star-specs marks `EX-1/ENTRY_LEVEL` NOT_COMPUTABLE_YET.
   - Every sibling clause of the same entry (`:1a`, `:3`, `:4`, `:6`), and the MIXED precedent `P2:cu_mon:dien_trach:3`, encode the tail as an EX-1 exclusion with alternatives.
   - Unit `:5` has `exclusion: null` and no conventions, so it APPLIES unconditionally even where the result depends on the open convention.
   - Concrete case: the engine cast 1967-07-16 06:00 (male) has Vũ Khúc and Thiên Tướng in Quan Lộc together with Địa Không and Thiên Không. The unit returns APPLIES there. That case is withheld from serving only because its calendar is boundary-uncertain.
3. **Undisclosed open question.** `relationNoticeVi` says the tail is "không phải ngoại lệ dùng để bỏ câu về Vũ Khúc". That decides ATT-01 without any ruling (REL-R-07 relates only `:2` to `:1`), and the text never discloses the dispute.
4. **Wording.** The last sentence of `sourceExplanationVi` ("lời ấy không được chuyển thành lời thuận lợi của câu về Vũ Khúc") is a leftover editor-directed instruction, and it calls a MIXED clause favourable. LOW findings: "nhập miếu" has no gloss, and "đại phú" brings in wealth, which the clause does not mention.

## Why no corrected digest is in this change

The report says a source-faithful correction needs an **encoding** change. Its options:

- encode EX-1 on `:5` as on its siblings (the L751 tail as exclusion, with NO_TAIL and HOST_PLUS_OPPOSITE alternatives and both attachment readings marked not computable); or
- record a reasoned `:5`–`:2` relation ruling (COMPATIBLE, SHOWN_TOGETHER) with EX-1 decisive, so that the result is UNRESOLVED or APPLIES_UNDER_CONVENTION wherever the readings differ.

Both change the unit definition in the frozen research spec (`v3-p2-ref001-star-specs/star-specs.json`), or add a domain ruling. The V3 revision mechanism patches Vietnamese text only (RELEASE_GOVERNANCE_V2, "Per-record editorial revisions"). A wording-only revision would leave defect 2 in place, and submitting it for another review would be review shopping (§7, "Known limits"). **Blocker:** a successor unit spec or domain ruling for `:5` under the research-freeze successor process, with the ATT-01 handling decided by the domain owner, followed by new served text, a new digest and a new independent review.

## Overlap with PR #354

PR #354 (`claude/p1-menh-blockers-p2`, open) carries a competing path for the same record:

- a rejection of the **base** digest `0059c1c1…`, on the same tail-attachment ground;
- its own `REVISIONS-6.json`, a text-only revision on the rejection path;
- an approval of `75d23744…`.

The two paths are mutually exclusive.

- **Same file and number.** Both create `REVISIONS-6.json`.
- **Correction ruled out by #354.** V3-CORR-02 requires that the base digest has no recorded review. If #354 merges, the base has one, and the correction fails with `V3_REVISION_CORRECTION_BASE_REVIEWED`.
- **The encoding defect remains.** #354's approved text still has `exclusion: null`, unchanged; the report above finds that a FAIL.
- **Internal vocabulary remains.** #354's approved text still serves internal wording ("Hồ sơ giữ sắc thái MIXED của đơn vị nguồn", "hồ sơ hiện có").

The Owner should pick one path before either merges. This change does not edit #354.

## Provenance (host-recorded claims, not confirmed with the provider)

- **Reviewer.** A fresh Claude Code subagent with no authoring context, spawned from parent session `64dff3d2-68d7-4308-8ab7-8d27cf69ab6e` at commit `286574e0`. Its transcript is `subagents/agent-a616418a38e47aaf5.jsonl`. The host-recorded model is `claude-opus-5-5` throughout, and the session ran 08:06:27.429Z–08:12:38.713Z.
- **Inputs.** It read only its review directory: the bundle regenerated by `prepare-ai-review.mjs --library v3` (structurally identical to the committed `review-bundle.json`), `INTERPRETATION_EDITORIAL_POLICY.md`, and the four frozen references that the bundle cites by hash. It verified every hash. It did not open the repository, git or the web.
- **Format-only fix, disclosed.** `record-ai-review.mjs` refused the first report (`AI_REPORT_MALFORMED`) because one locator was 232 characters, over the 200-character limit. The same session was resumed with one instruction: shorten that locator only. The first bytes, recovered from its `Write` call, have sha256 `6a64b93c22e0ccac62f27f0956ff9e2964ef35f37b5890552eebc2299581314a`. Substituting the new locator into those bytes reproduces the recorded report exactly; nothing else differs.
- **Request ids** (from the host transcript): `req_011CgdkrzLSmVvfBAqj7Pa3N`, `req_011CgdksnN9DCVff6H1NtYz3`, `req_011CgdkwNNNCM35bPTy3yrfQ`, `req_011CgdkwpN4Nh9SoN87Y9xjr`, `req_011CgdkxYizcdGNkPNPETDtj`, `req_011CgdkyEUvBpJoEJcL6v8HR`, `req_011Cgdkz4SCWdwizDZ1NNaLT`, `req_011Cgdm137Ms1nERzq6XsJsr`, `req_011Cgdm1gcas8CJ4wwNPDov9`, `req_011Cgdm2M2Q9GBasyhLjkE64`, `req_011Cgdm3PENvs9WtRvQvTHoU`, `req_011Cgdm42fQMMLrkwFhrJjik`, `req_011Cgdm4uankPav3VAGsqnL7`, `req_011Cgdm8mNXyrtWsXYgkVHv3`, `req_011CgdmCfzhGKtqDSS593eWa`, `req_011CgdmDAyTksdqTgAjztZ9o`, `req_011CgdmJwN5fRh3byxZm6Xa3`, `req_011CgdmKsXv3h49KYFeVgbLx`.
- **Independence.** The content's author is a Codex session. The reviewer is a fresh subagent of a separate Claude session that authored none of it. As for #345, #348 and #352, the Owner decides at merge whether that counts as a separate session under RELEASE_GOVERNANCE_V2 §3.

# Tài Bạch wave 1: Thiên Phủ :1 revision and Tử Vi :1 audit

**Status.** Release record for branch `claude/tai-bach-wave1-thien-phu-revision` (base `main` `3e543071`). **Merging the pull request publishes** `P2:thien_phu:tai_bach:1` at its new digest automatically (OD-REL-02). This record adopts no owner or domain decision and claims neither source authentication nor rights clearance.

| Unit | Clause | Old digest | New digest | Outcome |
| --- | --- | --- | --- | --- |
| `P2:thien_phu:tai_bach:1` (`v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjE`) | J2:643 紫微同巨積 | `c96b5559fedbe486a0531d02b69c9962ca35b3cf0ea55d130ea11dbf36d91b74` (rejected, unchanged) | `348e8c9a1dd7be37aac503b829ad731a4307731d72fc8c05a8c9d63e94080409` | **RELEASED** (approved) |
| `P2:tu_vi:tai_bach:1` (`v3u-UDI6dHVfdmk6dGFpX2JhY2g6MQ`) | J2:635 天府同富足終身保守 | `56b3b4bd…164b` | unchanged | **RELEASED** (unchanged; audit below) |

After merge the V3 artifact has 36 candidates, **36 RELEASED**. Coverage ledger v13: 21/168 major-star × palace cells RELEASED, 36 released units.

## 1. Thiên Phủ :1 revision (`REVISIONS-9.json`)

- **Route.** The rejection-motivated V3 revision path (`b3.v3-editorial-revisions/1`, `motivatedBy` = the committed rejection report `ai-reviews/v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjE-c96b5559fedb.json`). The rejection report and its ledger decision are untouched and stay as history.
- **Change.** Only `relationNoticeVi`. It no longer quotes the peer Tử Vi-entry clause (which the serving rules forbid while the peer is not shown as released) and so no longer renders 保守 as "bảo thủ". It still discloses that the Tử Vi entry has its own same-direction clause and keeps SCOPE-1 open (no merging, no netting). Every other field, the condition, polarity and attribution are byte-identical.
- **Not addressed.** The rejection's LOW note (the malefic clause read as qualifying only 天府富足) was not a failing finding and is left as is; the new review notes it again as LOW and disclosed.

## 2. Tử Vi :1 audit (approved digest `56b3b4bd…`)

- **"bảo thủ".** It appears only inside the quoted transliteration of the unit's own clause (“phú túc chung thân bảo thủ”), each time immediately glossed correctly ("giữ gìn được của cải", "giữ được của"). It does not render 保守 as a character trait. Not a defect.
- **Peer quotation.** `relationNoticeVi` quotes the Thiên Phủ-entry source clause “Tử Vi đồng cự tích”. While that peer was withheld this was the defect class the Thiên Phủ reviewer raised; the Tử Vi reviewer judged it acceptable (LOW). Once this change releases the peer, the quoted peer is a released unit and the serving rule ("without quoting an unreleased peer") is no longer engaged. No correction is needed.
- **What governance would have required.** An approved digest cannot be edited in place. The rejection-motivated path needs a recorded rejection of that digest, and a second review of the same digest is refused (`AI_DUPLICATE_REVIEW`); the pre-publication correction path is refused while the ledger holds any decision for the base (`V3_REVISION_CORRECTION_BASE_REVIEWED`), and adding a correction entry needs its own owner-reviewed change. So no AI-only route exists for an approved record: a correction would need an owner decision (OD-3 correction path, still open). Meanwhile the approved public text stays RELEASED unchanged.

## 3. Review rounds (independence and provenance; host-recorded claims, request ids not confirmed with the provider)

Profile `claude-opus-editorial`, host-recorded model `claude-opus-5-5`. Each reviewer was a fresh Claude Code subagent of parent session `7fdb6650-b369-44a2-b154-7f054e713775`, given only `bundle.json` (from `prepare-ai-review.mjs --library v3` for digest `348e8c9a…`) and `policy.md` (copy of `INTERPRETATION_EDITORIAL_POLICY.md`) in its own scratchpad directory, with no authoring context and no prior report. Disclosure: the bundle, by the tool's design, includes the revision's `rationale`, which summarises the rejection's findings.

Transcripts are under `C:\Users\NCPC\.claude\projects\D--Project-b3-tuvi\7fdb6650-b369-44a2-b154-7f054e713775\subagents\`.

| Round | Agent id | Transcript | sha256 (at recording) | Window (UTC) | Request ids (unconfirmed with provider) | Result |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `ab4c6b4a077a098b2` | `agent-ab4c6b4a077a098b2.jsonl` | `43db20c5e5dacf6d918719491721b705d01fcf48aa023a05497cfa83471ceb29` | 14:21:26Z–14:22:20Z | `req_011CgmphDi5cy7R22r9ZLh6p`, `req_011CgmpjHmTfnbPLmrjKTK2g`, `req_011CgmpkmfX8E7Thttcj12Pa` | **Malformed**: its verdict was "approved", but findings used key `note` instead of `text`; `record-ai-review.mjs` refused it (`AI_REPORT_MALFORMED`). Nothing recorded; the report was not edited. |
| 2 | `a56ca396f73d136c8` | `agent-a56ca396f73d136c8.jsonl` | `5bf2c1ed712374056404559367338f5561b719fbea1205b3fcc411ca4dc18e70` | 14:23:37Z–14:24:23Z | `req_011CgmpruErNN8AcH7prExBt`, `req_011Cgmptj4jNACSZspVRxD7w`, `req_011Cgmpuzi6rKyGBY3h3Yo8p` | **Approved**, all 7 dimensions PASS, one LOW. Recorded as `ai-reviews/v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjE-348e8c9a1dd7.json`. |

Round 2 is a re-run after a malformed report, in a fresh directory with a fresh subagent whose prompt additionally stated the finding key shape (`severity`, `text`, optional `locator`); it was not told round 1's verdict. Round 2's transcript shows two Reads (bundle, policy), one `date -u` and one Write of `report.json`. The owner decides at merge whether a fresh subagent of the authoring session counts as a separate session under RELEASE_GOVERNANCE_V2 §3.

## 4. Real-chart behaviour (committed runtime, real engine casts)

Thiên Phủ selection on 1960-01-07 14h female (Tử Vi + Thiên Phủ in Tài Bạch) now serves the revised Thiên Phủ :1 text; negatives and VCD still serve nothing. Asserted in `scripts/release/prepare-tai-bach-cohort.test.mjs` (with the privacy check) and `frontend/src/components/ChartReadings.http.integration.test.jsx`.

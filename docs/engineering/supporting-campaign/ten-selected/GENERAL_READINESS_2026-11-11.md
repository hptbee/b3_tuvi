# Selected ten general records — verified readiness, 2026-11-11

Tested feature base: `de5ac454cf6feebeb443418a4ed4f374681f7c81`. This scoped batch processes exactly the ten owner-selected identities in priority order. It reuses the canonical content and genuine history; it does not create another interpretation, source authority or review decision.

All ten existing records start and finish canonical **WITHHELD**. Fresh preparation via the existing canonical tool succeeds for all ten, with exact current digests, passing integrity/regression checks and the sole publication reason `AI_NO_DECISION`. All cited source hashes are checked. Runtime entries for every selected ID contain only the five identity/publication envelope fields and remain withheld. These are source-integrity and engineering checks, not a new source-fidelity verdict or editorial approval.

| Star / ID | Work completed | Source/scope control retained | Editorial decision | Runtime verified | Remaining gate |
| --- | --- | --- | --- | --- | --- |
| Đào Hoa / `dao_hoa` | Current bundle, citations and digest verified | Existing source-scoped general clauses; no transfer into twelve palaces | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Eligible exact-digest review |
| Thiên Không / `thien_khong` | Current bundle, citations and digest verified | Canonical identity remains distinct from hour-based Địa Không | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Eligible exact-digest review |
| Phượng Các / `phuong_cac` | Current bundle, citations and digest verified | Existing individual claims and shared-source scope retained | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Eligible exact-digest review |
| Long Trì / `long_tri` | Current bundle, citations and digest verified | Existing individual claims and shared-source scope retained | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Eligible exact-digest review |
| Thiên Quan / `thien_quan` | Current bundle, citations and digest verified | No new allocation of shared Quan/Phúc claims | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Eligible exact-digest review |
| Thiên Phúc / `thien_phuc` | Current bundle, citations and digest verified | No new allocation of shared Quan/Phúc claims | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Eligible exact-digest review |
| Thiên Tài / `thien_tai` | Complete pinned context recovered; current revised bundle verified | Genuine `thien_tai.r7` rejection-motivated revision; all five source-scoped cases retained; brightness/cohost exceptions not converted into new runtime predicates | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Fresh eligible review of successor digest |
| Giải Thần / `giai_than` | Complete pinned context recovered; current revised bundle verified | Genuine `giai_than.r7` rejection-motivated revision; shared three-Giải subject and individually named Điền Trạch OR Tài Bạch tail retained | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Fresh eligible review of successor digest |
| Lưu Hà / `luu_ha` | Separate canonical bundle and source/table citations verified | General meaning does not activate a formation; contextual Lưu/Pha requires actual `t1-tan-bien-8-31` producer identity | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Eligible exact-digest review |
| Thái Tuế / `thai_tue` | Complete pinned context recovered; current bundle verified | General section context is distinct from Phu Thê chapter's unresolved cross-palace reconciliation | REVIEW_NOT_PERFORMED | Identity-only WITHHELD envelope | Eligible exact-digest review |

Exact identity triples, digests, preparation commands and observed gate results are in [the metadata](general-verified.json). Private review inputs are regenerated under ignored `.b3/ai-review/supporting/`; source passages and bundle prose are not duplicated here. [The prior held handoff](../held-review/README.md) and [the 42-row backlog](../GENERAL_BACKLOG_2026-11-10.md) retain historical detail. In particular, `REVISIONS-7.json` supersedes the actual rejected Thiên Tài/Giải Thần digests; a previous decision is not approval of the successor.

## Reproduce

Use Node v22.23.4 and the normal locked backend dependencies. Recover the existing private context inputs from the exact pinned PDF (byte SHA-256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`) with the existing recovery tool:

```sh
python scripts/release/recover-supporting-held-context.py PRIVATE_PDF_PATH
node docs/engineering/supporting-campaign/ten-selected/verify-general.mjs
```

The verifier uses existing bundle preparation, checks each exact source/canonical identity and digest, preserves `AI_NO_DECISION`, and checks the actual runtime's withheld projection. Missing private contexts fail the existing preparation gate; their prior availability is not inferred from committed metadata. The verifier writes only ignored bundles. It performs no HTTP or React request and no editorial call. General meanings have no chart applicability predicates; contextual predicates and witnesses are a separate workstream.

## Review access and publication

Parent-session discovery found no callable Claude/Fable/Anthropic reviewer tool or `claude`/`fable` executable. `REVIEW_NOT_PERFORMED` applies to all ten. Transfer each exact-current bundle to the eligible registered default reviewer `claude-opus-editorial`; use escalation-only `claude-fable-escalation` solely through the authorized escalation path. Record only authentic digest-bound findings through the existing recorder. GPT engineering review cannot replace that verdict. Source authentication and rights remain unadjudicated; these checks do not clear them.

General work processed: **10/10**. Prepared inputs: **10/10**. Valid new editorial decisions: **0**. New general releases: **0**. All ten remain withheld; all existing 37 general supporting releases and every historical ledger/review/source byte are preserved. This general subtask is engineering-ready and externally review-blocked; the whole ten-star batch also requires its separate contextual and QA results before an overall completion classification.

Independent read-only engineering review checked the exact ten IDs/order, identity triples and digests against the inventory and actual private bundles, genuine r7 motivations, and the withheld/source-completion guards. No confirmed HIGH/MEDIUM issue remained. The reviewer inspected the executed verification log but did not repeat heavy preparation, perform editorial review or authenticate sources.

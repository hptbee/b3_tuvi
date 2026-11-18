# Supporting-star completion campaign tracker

> **Wave 5 handoff:** Anti 2 prepares evidence and eligible review batches; Anti 1 integrates canonical authority and releases. See the [workstream matrix](../../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md) and [master roadmap](../../planning/MASTER_ROADMAP.md). Prepared cohorts remain inert until their applicable gates are met.

<!-- BEGIN SUPPORTING LIVE SNAPSHOT 2026-11-16 -->
## Supporting-star live status — 2026-11-18 (Wave 13–15 `#730`, `#735`, `#737`, & `99` `INERT` Prepared Cohorts / `94` Cells)

This current snapshot supersedes the older 2026-11-08–17 integration and release counts retained below as history. For full-project priority order use [MASTER_ROADMAP](../../planning/MASTER_ROADMAP.md). Active agent coordination follows [Antigravity Agent Workflow](../ANTIGRAVITY_AGENT_WORKFLOW.md) (**Argon** Main Orchestrator; **Carbon High** `gemini-4-carbon-high` & **Hydrogen High** `gemini-4-hydrogen-high` replacing Opus/Sonnet; **Carbon Medium** `gemini-4-carbon-medium` replacing Claude Fable Low).

- **General library:** **79/79 canonical supporting identities RELEASED**; do not equate this with palace-level coverage. Source authentication and licensing remain source-specific and are not proven by AI approval.
- **Contextual public V3:** **15 RELEASED units in 14/948 distinct star×functional-palace cells**, and **1 registered WITHHELD** unit (`P2:loc_ton:dien_trach:1` `W3-J2-L783` `AI_NO_DECISION` / `HOLD_DO_NOT_SUBMIT`, superseded by prepared `:2`, `:3`, `:4`), out of **16 supporting V3 candidates** (**15/948 distinct cells registered**). All three eligible candidates from [review-bundles.json](../release-preparation/supporting-withheld-review-bundles/review-bundles.json) (`P2:da_la:tat_ach:1`, `P2:hoa_tinh:phuc_duc:1`, `P2:dia_kiep:menh:2`) passed independent `default`-tier editorial review via `carbon-high-editorial` (`gemini-4-carbon-high`) under [OD-REV-DEFAULT-AGY-01](../../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md) in PR `#728` and are **RELEASED**.
- **Reconciled 948-cell census (Wave 14–15 `#730`, [contextual-wave-14/COVERAGE_REPORT.md](contextual-wave-14/COVERAGE_REPORT.md)):** **473/948 `SOURCE_RESEARCHED`** (`+0` net after exhaustive verification across all **475 `NO_SOURCE`** cells in *Tân Biên* Ch 1–23 + Part III [`277 pp.`] and committed *Toàn Thư* / `W1` without fabrication; empirical ceiling preserved; gap **27** to nominal `500/948` requires domain rulings [`SUP-EXT-BLOCKERS`] or new authenticated public-domain editions; `-2` P0 retractions [`hoa_cai:no_boc`, `hong_loan:no_boc`] preserved), **99 `SOURCE_READY` (unregistered)**, **359 `BLOCKED_WITH_EVIDENCE`**, **99 prepared cohorts** (`INERT` across **94** distinct cells: `49/47` Wave 3/13 -> `87` across **82** distinct cells after `#735`/`#737` + **12** Wave 15 actionable cohorts across `12` cells = **99** across **94** distinct cells; `81/99` `SOURCE_READY` prepared), **14 `RELEASED` / `RUNTIME_AUTHORIZED` cells (15 units)**, **1 `REGISTERED_WITHHELD` (`P2:loc_ton:dien_trach:1`, `HOLD_DO_NOT_SUBMIT`)**.
- **P0.1 Wave 9–10 Tân Biên audit (`phutinh-wave9-10-audit`, #709):** All **126** Wave 9 (`63`) + Wave 10 (`63`) records across `74` sections were verified against local `Tu-vi-dau-so.pdf` (`941b1045...`, `PDF_VERIFIED_ALL_126` via `verify-from-pdf.py`): **10 `VERIFIED_INDIVIDUAL`**, **76 `VERIFIED_GROUP`**, **38 `VERIFIED_CONDITIONAL`**, **2 `REQUIRES_HUMAN_ADJUDICATION`** (`hoa_cai:no_boc`, `hong_loan:no_boc`, retracted), **0 `INSUFFICIENT_EVIDENCE`**, **0 `MISATTRIBUTED`**.
- **Wave 13–15 semantic hardening, identity/placement audit & prepared cohorts (`#727`, `#730`, `#733`, `#735`, `#737`, Wave 15):** Resolved all **13** Wave-12 semantic bugs (`#727`) plus `S9-01..S9-11` fail-closed guards (`#733`), reconciled `DRIFT-02`/`03`/`REC-TB-01..03`/`REC-CENSUS-01` (`#730`), published [supporting-identity-placement-audit-v1](supporting-identity-placement-audit-v1/README.md) (`49` `ENGINE_CAST` witnesses), prepared all **5 triple-actionable `SOURCE_READY` cells** from [HANDOFF_ANTI_2_WAVE3.md](../classical-source-research/w1-folios-provenance-and-handoffs-v3/HANDOFF_ANTI_2_WAVE3.md) (`#735`) + `38` Wave 14 cohorts ([supporting-wave14-prepared-cohorts](../release-preparation/supporting-wave14-prepared-cohorts/README.md)), and in Wave 15 added **12** actionable `INERT` cohorts (`10` non-`Mệnh` `J2` + `2` remediated pre-`J2:553` `Mệnh` cohorts `van_khuc:menh:1` & `loc_ton:menh:1`; `35` `ENGINE_CAST` controls) plus [source-ready-30-disposition.json](../release-preparation/supporting-wave15-prepared-cohorts/source-ready-30-disposition.json) in [supporting-wave15-prepared-cohorts](../release-preparation/supporting-wave15-prepared-cohorts/README.md).
- **Staged contracts, `DRIFT-05` closure, turnkey batch & extended blockers:** [MDC-SUPCTX/1](../../planning/adoption/pending/MDC-SUPCTX/README.md), [MDC-SUPBR/1](../../planning/adoption/pending/MDC-SUPBR/README.md), [MDC-SUPGRP/1](../../planning/adoption/pending/MDC-SUPGRP/README.md), and [MDC-SUPSET/1](../../planning/adoption/pending/MDC-SUPSET/README.md) now all carry complete primary & adversarial technical analyses (closing `DRIFT-05`), turnkey batch staging + 16-subset simulation in [MDC-SUP-ALL](../../planning/adoption/pending/MDC-SUP-ALL/README.md) (`99 cohorts / 94 cells`), and extended blocker + `#734` provenance/quarantine packages in [SUP-EXT-BLOCKERS](../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md). All remain **`DRAFT_PENDING_*` / `INERT`** (`V3` total: **199/213 RELEASED**).
- **Testing & freeze:** `freeze-research --check`, `validate-research`, `supportingWave15.test.mjs`, `supportingWave14.test.mjs`, `supportingWave14Cohorts.test.mjs`, `supportingIdentityPlacementAudit.test.mjs`, `supGrpGeometry.test.mjs`, `supGrpPackage.test.mjs`, `supSetPackage.test.mjs`, `supportingDecisionPackages.test.mjs`, `domainContractsUnit.test.mjs`, `domainContractsTrust.test.mjs`, `domainAuthorityV2ScopeExtension.test.mjs`, `authority-contract.test.mjs`, `v3WaveABCServed.integration.test.mjs`, and `audit-released.mjs --fast` cover active packages while full HTTP witness audit & full backend/frontend/E2E suites remain `NOT_RUN`.

<!-- END SUPPORTING LIVE SNAPSHOT 2026-11-16 -->


> **Current-state note — 2026-11-15 (documentation refresh against `main` `8149500f`).** The status banners and tables below are dated snapshots and are kept as written. Where they conflict with this note, this note and the committed artifacts win. On `main`:
> - **General supporting-star library:** 79 canonical records, **79 RELEASED**, 0 WITHHELD, 0 unregistered ([`supporting-star-release.v1.json`](../../../backend/src/knowledge/stars/supporting-star-release.v1.json); [campaign checkpoints](../../../docs/engineering/supporting-campaign/README.md)). The last registrations were decided in [OD-SUP-TQ-01](../../../docs/planning/adoption/OD-SUP-TQ-01.decision.md), [OD-SUP-NHH-01](../../../docs/planning/adoption/OD-SUP-NHH-01.decision.md), [OD-SUP-KV-01](../../../docs/planning/adoption/OD-SUP-KV-01.decision.md), [OD-SUP-PAIR-01](../../../docs/planning/adoption/OD-SUP-PAIR-01.decision.md) and [OD-SUP-QPHU-01](../../../docs/planning/adoption/OD-SUP-QPHU-01.decision.md) (Quan Phủ `quan_phu_1ee7`, two sources, released). Source authentication and rights stay UNRESOLVED.
> - **Other libraries:** main stars 1 RELEASED / 13 WITHHELD; contextual 0 RELEASED / 161 WITHHELD; V3 artifact 155 RELEASED / 12 WITHHELD of 167 (from `buildStarRelease.mjs`, `buildContextualRelease.mjs` and `buildV3Release.mjs --check`). All 8 supporting contextual units are RELEASED, including the Phá Toái × Mệnh successor (#595). **Runtime (derived, needs a Git-capable trusted runtime):** the AUTHORITY_V2 lane is on at `V3_DOMAIN_AUTHORITY_V2_BASE` `8bb26890` (the #530 merge; switched on by #600), the combined capability is `OWNER_ADOPTION_V1_V2`, and all 155 released V3 records are served (`V3_COMMITTED_UNSERVED` is empty). The `MDC-P2BR/1` palace-brightness contract (#601/#602) is implemented but not adopted, so it is inactive.
> - **Reviewer registry:** [`ai-reviewers.json`](../../../docs/knowledge/releases/ai-reviewers.json) also holds the Claude Fable 5.2 (thinking effort low) escalation profile `claude-fable52-escalation`, added add-only beside the Fable 5.1 one by [OD-REV-FABLE52-01](../../../docs/planning/adoption/OD-REV-FABLE52-01.decision.md); see [Release governance V2](../../../docs/tuvi/RELEASE_GOVERNANCE_V2.md).
> - **Source reproducibility:** [OD-SRC-TB-01](../../planning/adoption/OD-SRC-TB-01.decision.md) (#592) added the tracked [source-context manifest](../release-preparation/supporting-release-audit/source-context-manifest.json) and `scripts/release/rebuild-supporting-source-context.mjs --pdf`, which rebuilds the private source contexts locally; they stay uncommitted. Six released supporting records are `REPRODUCIBLE_WITH_AUTHORIZED_SOURCE`, never `CLEAN_CHECKOUT`. Two are `NOT_REPRODUCIBLE`: the withheld Tướng Quân primary record (`RECORD_BLOCKED`, Han in its public content; the star is served by `tuong_quan.toan_thu`) and `pha_toai` (`SOURCE_BLOCKED`, still released). #599 revised the Lưu Hà / Phá Toái general disclosure under [OD-REV-CLAIMS-01](../../planning/adoption/OD-REV-CLAIMS-01.decision.md); the reviewers who approved the revised `pha_toai` digest also read a private excerpt the manifest does not reproduce, so it moved to the manifest's `notReproducible` list. The audit matrix is RELEASED 78, SOURCE_BLOCKED 1, RECORD_BLOCKED 1. Publication stays 79/79 released. Source authentication and rights stay UNRESOLVED ([details](../release-preparation/supporting-release-audit/README.md#source-context-reproducibility)).

> **Current supporting reconciliation — 2026-11-10 Asia/Saigon, IN_PROGRESS.** Local `phutinh/main-reconciliation` combines supporting `55cd7078` with latest verified main `5bd73fd9` (merged #438). General supporting knowledge is **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered**; supporting contextual units are **8 canonical, all WITHHELD /0 RELEASED**. The combined V3 artifact is **106/135 RELEASED**, preserving all127 incoming-main records and authority base `57eee207`; no unmerged #506 decisions are adopted. [Reconciliation evidence](MAIN_RECONCILIATION_2026-11-10.md) records focused tests and two independently found/fixed merge/UI defects. Final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) remains DRAFT; current full-suite acceptance and integration delivery are pending. Earlier “running” claims and counts below are dated checkpoints, not current PASS evidence. No new editorial approval or release is claimed.


## Latest verified integration — 2026-11-08 Asia/Saigon

This section supersedes the earlier dated checkpoint below for the supporting
branch only. Latest inspected main is c52fb6cddd13001a6154a490a71c4c6a2421f6ce.
Supporting runtime/source integration is e76bddfb25c9bfc462bc167019f1c366164b0497.
The one final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) is OPEN/DRAFT;
major [#438](https://github.com/hptbee/b3_tuvi/pull/438) is still open. Do not
merge the final supporting PR before actual acceptance and safe reconciliation.
No final-main, hosted-CI, native-Windows, Docker or deployment PASS is claimed.

Fourteen internal PRs are merged into feature/phutinh: #443–#448, #450, #452,
#466–#471. In particular, #450 completes six bounded source-reproduction inputs
and authentic rejection-motivated Thiên Tài/Giải Thần wording revisions; #452
adds the private source-bound compiler; #466–#468 add the sparse source index,
HTTP/React controls and historical checkpoint; #469 isolates SUPPORTING_T1 from
the major-star wave5 namespace; #470 registers two Giải Thần contextual units
WITHHELD; #471 reconciles the original948-cell census and regression runner.

| Dimension | Verified branch state | Limit |
|---|---|---|
| General identities |79 catalog,52canonical,27unregistered | Lưu Hà is the single new canonical general record |
| General publication |37 RELEASED,15 WITHHELD | Existing releases unchanged; no new approval |
| Placement evidence |79 indexed:68finite source comparisons,11written-rule references | Not79globallyverified natal formulas; school/brightness ambiguities retained |
| New placement controls |48controlledlunarinputs/576TháiTuế ring positions;6realLưuHàgeometry casts | Separate source-comparative versus ENGINE_CAST evidence |
| Precise contextual sources |11 supporting cells, including2privateKhốc/Hư proposals | Complete chapter11 reconciliation remains unresolved |
| Heading discovery |54individual,27group-only,867boundedheadingabsences among948lookups | One edition/exact-name scan; group is not individual meaning, absence is not global |
| Canonical supporting contextual |2GiảiThần units:ĐiềnTrạch /TàiBạch, bothWITHHELD |0RELEASED,0publiclyauthorizedsupportingcontextual units |
| Major-star preservation |45/59 artifactRELEASED,23/168cells;44authorizedatunchangedbase | GlobalV3 now45/61; supporting cells never inflate168majorcells |
| Editorial preparation |13general+2contextual exact-current privatebundles prepared | REVIEW_NOT_PERFORMED; no configuredeligibleClaude/Fableexecution |
| Public delivery |ActualHTTP/client/React withheldanduncertain paths tested | Synthetic future-release controls are not real approvals |

The six full-source preparation inputs do not authenticate an edition or clear
rights. Thiếu Âm and Tướng Quân exact original context remain blocked; Tướng
Quân also remains malformed and lacks an authentic motivating correction report.
The other27 general-unregistered identities retain individual source/identity
and group-attribution blockers in existing source audits. The heading scan does
not resolve those general-meaning blockers. A bounded Thiên Không/Mệnh follow-up
is checking Không/Đào and Không/Hồng identities and actual chart geometry; it is
not an executable, registered or released interpretation.

### Executed verification and current acceptance

- Source-family namespace compatibility:8/8testsPASS, independently8/8PASS.
  Both supporting compiled units remain exact matches to pre-change units;
  eleven valid old J2 encodings and three known migration refusals are retained.
- Registration integration: initial51/54testsPASS,3metadataFAIL. Corrected47/47
  testsPASS. M2replay preserved all4casts and observations; only executor code
  fingerprint changed. Two existing Quan Lộc generated summaries changed only
  global registeredRecords59→61. All59oldartifact/ledger rows unchanged.
- Campaign/source/held/geometry: initial29/31PASS then31/32PASS exposed stale
  baseline assumptions; corrected32/32PASS. Postregistration census and fixture
  classification10/10PASS. Independent focused coordination review13/13PASS;
  postregistration metadata re-review found no issues.
- UI author45focusedtestsPASS, strengthenedHTTP7/7PASS; independent20unit
  testsPASS. No full integrated frontend claim follows from these results.
- Trusted-base ledgervalidatorPASS atc52fb6cd; V3builder--checkPASS; researchfreeze
  reports0wouldAdd/0changedExisting/0pinBlobMismatch/0unauthorizedoverrides.
- Source index:7Python testsPASS, metadataPASS, exact hash-pinnedPDFreplayPASS.
  Independent source review reproduced GiảiThần PDFcapture,3source references
  and16editorialfield hashes. No sourceauthentication or editorial approval.
- Independent code/security and domain reviews found no outstanding HIGH/MEDIUM
  findings in accepted internal changes. LOW heading-coordinate binding and
  successor compiler-family documentation findings were corrected/re-reviewed.
- Full backend acceptance is IN_PROGRESS at immutable e76bddfb in an isolated QA
  worktree, Node22.23.4 Linuxx64, canonical runner TEST_JOBS2 with full execution
  evidence and continue-on-failure collection. Full frontend acceptance follows
  after backend HTTP work. Pending runs are not PASS.

Future updated deployment must include the three new V3 source inputs listed
in the [Giải Thần registration receipt](../release-preparation/supporting-giai-context-1/README.md).
Missing input keeps the whole library closed. This is a deferred deployment
prerequisite; do not modify Docker files or weaken tests in this campaign.

Continue: finish actual acceptance, review the bounded new source lead, append
its precise disposition, reconcile latest main and major-star changes, refresh
source/release/coverage checks and this checkpoint. Keep all new content WITHHELD
until genuine eligible editorial review; do not make owner/source decisions.

---

**Checkpoint: 2026-11-08 — IN_PROGRESS.** This is the versioned tracker for the supporting campaign, separate from the concurrent major-star campaign. It does not grant source authentication, rights clearance, domain adoption, editorial approval or publication.

The inspected main baseline is `c52fb6cddd13001a6154a490a71c4c6a2421f6ce`. This document was prepared from supporting integration `36ec85a52188f65e50a54610366d9eda305c4794`. Later integration owners must regenerate affected measurements and record their actual tested SHA; these are checkpoint facts, not permanent counters.

## Branch architecture and integration boundary

All internal supporting topic PRs target **`feature/phutinh`**. Independently reviewed and accepted internal changes are integrated there, with registry, generated release, ledger and runner writes serialized by the integration owner. Nothing in this campaign authorizes a direct push to main or an overwrite of `feature/chinhtinh`.

There must be exactly one final **`feature/phutinh → main`** PR. It has not been created at this checkpoint. Reconcile the latest main and the separate [major-star PR #438](https://github.com/hptbee/b3_tuvi/pull/438) without dropping either campaign's work. Keep the final supporting PR open when that integration or actual acceptance gates are incomplete. A merged internal PR is not a released interpretation or deployment.

M0/M1, signing, routine Docker and deployment remain deferred. No new formation, whole-chart synthesis or temporal-prose program is activated here. Existing source, review, release, privacy and uncertainty guards remain mandatory.

## Measurements and scope

| Metric | Inspected main baseline | Supporting integration checkpoint | Limit |
| --- | --- | --- | --- |
| Supporting catalog identities | 79 | 79 | Identity catalog, not 79 independently authenticated sources |
| Canonical general-knowledge records | 51 | **52** | Lưu Hà #448 adds one independently attributable source-scoped record |
| RELEASED general meanings | **37** | **37** | No new release in this campaign checkpoint |
| WITHHELD general meanings | 14 | **15** | New registration is WITHHELD; genuine current-digest review remains required |
| Unregistered identities | 28 | **27** | Individual source, identity or scope limitations remain explicit |
| Potential supporting-star × function-palace cells | 948 | 948 | 79 × 12 inventory positions, not authored interpretations |
| Source-located cells in committed canonical-condition census | 9 | 9 | Bounded structured-source scan; no global absence claim for other cells |
| Additional private source-located cells | Not counted as released content | 2: Khốc/Hư × Tật Ách | Combined 11-cell census update is pending in the coordination workstream |
| Canonical supporting contextual units | 0 | **0** | Typed Giải Thần work is not yet integrated or counted |
| RELEASED supporting contextual units | 0 | **0** | General meaning never substitutes for a palace-specific reading |
| Contextual runtime authorization / actual serving | No supporting contextual unit registered | No supporting contextual unit registered | Actual general-knowledge/API/React checks are a separate axis |
| Placement evidence rows indexed | Existing finite evidence | 79 | 68 identities have historical source/profile comparisons; 11 have written-rule references. This is not universal placement verification |

The [generated census](inventory.generated.json) and [inventory method](INVENTORY.md) bind actual catalog identities, effective digests, governed publication and runtime projection. The [placement successor](placement/README.md) separately describes finite source comparisons, selected written-rule oracles, profile disagreements and unresolved Thiên Quý scope. Its complete natal Thái Tuế ring regression closes the prior ten-star test gap: 12 stars × 48 controlled inputs = 576 position checks. Those controlled lunar inputs are not independent solar-calendar or annual-star golden cases.

The [Khốc/Hư source packet](contextual-sources/README.md) preserves two individually named Tật Ách clauses and the complete chapter context. Its five real `ENGINE_CAST` structural/calendar controls are not independent placement verification or applicable interpretations. Unresolved chapter predicates remain unknown. The [Lưu Hà addition](../release-preparation/supporting-luu-ha-1/README.md) reuses the already implemented T1 default/legacy-profile distinction; it does not make a new school or source-authority decision.

## Ownership, dependencies and internal PRs

| Task | Owner / branch | Dependency | Checkpoint state and evidence |
| --- | --- | --- | --- |
| SC-00: baseline and serialized integration | Lead integration owner / `feature/phutinh` | Latest main, actual open PRs and artifacts | IN_PROGRESS; preserve major-star campaign and existing releases |
| SC-01: real-chart uncertainty and public/general separation | Runtime worker / `phutinh/runtime-verification` | Existing API `/2`, committed chart and selected function palace | [#443](https://github.com/hptbee/b3_tuvi/pull/443) MERGED to supporting integration; valid `not_evaluable` uses uncertainty presentation |
| SC-02: withheld/digest/stale-selection regression coverage | Independent QA / `qa/stars-regression` | Existing canonical publication states and client normalization | [#444](https://github.com/hptbee/b3_tuvi/pull/444) MERGED externally into supporting integration; its earlier draft state was not overridden by the orchestrator |
| SC-03: placement evidence and complete natal ring | Placement worker / `phutinh/placement-verification` | Retained F-01 evidence and independently written source-order expectations | [#445](https://github.com/hptbee/b3_tuvi/pull/445) MERGED; no engine formula or default change |
| SC-04: 79-identity / 948-cell census | Inventory worker / `phutinh/identity-reconciliation` | Actual catalog, effective packet, release evaluation and pinned spans | [#446](https://github.com/hptbee/b3_tuvi/pull/446) MERGED; combined source/placement successor reconciliation pending |
| SC-05: individually attributable private contextual sources | Source worker / `phutinh/contextual-sources` | Full Tân Biên chapter11 context and exact source captures | [#447](https://github.com/hptbee/b3_tuvi/pull/447) MERGED; two private proposals, no executable or publication permission |
| SC-06: Lưu Hà general record and review handoff | Source/integration owner / `phutinh/source-unregistered` | Complete §3.54, conditional §3.55 and existing placement convention | [#448](https://github.com/hptbee/b3_tuvi/pull/448) MERGED; canonical WITHHELD, all prior 51 public artifact entries and ledger histories preserved |
| SC-07: fourteen-record held cohort and authentic rejection-motivated revisions | Held/source worker and integration owner / `phutinh/source-held` | Genuine Tai/Giai rejections; exact source sections; identity-only sync | IN_PROGRESS, internal PR pending. Source/tool commits include `f6f2410d`, `264a070b`, `cdb0edf0`, `d4059aa2`; they are not integrated by this docs branch |
| SC-08: first typed supporting contextual family | Runtime worker / `phutinh/supporting-context-runtime` | Exact individual Giải Thần Điền/Tài clause and existing typed predicates | IN_PROGRESS; compiler/source-adapter work does not yet add canonical units or public content |
| SC-09: final census, documentation, acceptance and one main PR | Lead integration owner / coordination topic branch | Accepted internal work, latest main reconciliation, current-head checks | IN_PROGRESS; final tested SHA, exact results and final PR URL must be recorded after execution |

This tracker records ownership without treating other agents' file contents or review decisions as editable shared scratch space. A new internal PR must carry its own actual source/review/test evidence and target the supporting integration branch.

## Editorial preparation and explicit blockers

Thirteen exact-current canonical private bundles were actually prepared in the pending held/integration workstream: seven ordinary source-ready bundles (the six existing ready records plus Lưu Hà) and six bundles with reproduced full source context. They are **review inputs**, not 13 approvals. Their private prose remains in ignored `.b3/ai-review/`; public responses do not expose the packet, original passages, AST, reviewer data, source paths or rights status.

The fourteen-record held successor and ordinary identity-only ledger sync remain pending integration on this docs branch. In that workstream, Thiên Tài/Giải Thần wording revisions use genuine immutable rejection reports, preserve the five Thiên Tài cases and the separate shared-Giải/individual Điền-or-Tài source scope, and create new content digests. Old approvals cannot cover changed bytes. The full-source compatibility path checks exact section/clause/anchor hashes; it does not authenticate an edition or decide rights.

| Blocker | Actual limitation | Required next evidence/action |
| --- | --- | --- |
| Eligible editorial access | No callable eligible registered Claude/Fable reviewer is available in this session; `REVIEW_NOT_PERFORMED` | Transfer exact-current bundles to an independent eligible session and record only its authentic report/provenance through the existing workflow. GPT source/code review is not a substitute |
| Thiếu Âm full context | Fresh extraction did not reproduce the retained exact parser-context hash | Recover the original exact context or prepare an independently reviewed successor source amendment; never alter words/hashes to force a match |
| Tướng Quân full context and public projection | Exact original context was not reproduced; public Han variant text makes the record malformed; no authentic motivating rejection is currently available | Preserve private source text and withheld state; establish a legitimate source/review/correction path without fabricating a rejection or bypassing the revision rules |
| Remaining 27 unregistered general identities | Pair/group-only attribution, unresolved individual meaning, names or source scope remain bounded limitations | Follow the existing per-identity references and [28-identity baseline source audit](contextual-sources/unregistered-audit.json); Lưu Hà's row is a historical baseline lead, not a current unregistered count |
| Private Khốc/Hư chapter context | Source requires Mệnh/Thân/Phúc and rescuing/adverse-star consideration without an adopted reconciliation rule | Preserve unknown operands; do not activate an unconditional health reading or infer a numerical strength/polarity score |
| Supporting contextual implementation and release | Existing general-source conditions and private structural matches supply no automatic contextual authority | Complete the scoped typed unit/specification, engine-cast controls, publication binding and genuine eligible review independently; never expand generic meanings into 948 claims |
| Final integration and acceptance | Major-star #438 remains open; full supporting current-head acceptance is unfinished | Reconcile latest main without losing either campaign and keep the single supporting final PR open when actual gates are incomplete |

Source authentication and rights remain separately unresolved. Under the existing release policy, those statuses are not AI-editable; unknown rights are not a newly invented blanket publication gate. Preserve attribution, source-specific constraints, the platform's authentication disclosure and genuine editorial verification.

## Verification record and reproducibility

The merged internal PRs document focused source, integrity, placement, HTTP, React, privacy and independent engineering/source reviews at their respective tested SHAs. This documentation-only branch does not rerun those suites or promote their results to a full integrated PASS. Earlier startup/deadline failures remain recorded by the integration owner. No hosted CI, native Windows, browser E2E, image or deployment PASS is inferred.

Reproduce the committed bounded indexes from the repository root with the declared backend dependencies:

```sh
node scripts/release/report-supporting-campaign.mjs --check
node docs/engineering/supporting-campaign/placement/build.mjs --check
node docs/engineering/supporting-campaign/contextual-sources/validate.mjs
node docs/engineering/release-preparation/supporting-luu-ha-1/verify.mjs
```

Pending held-workstream commands and current digest bindings live in its own source/handoff successor; they must be integrated and checked before this tracker treats them as branch acceptance. Final verification must separately record source/freeze/release/ledger checks, relevant backend and frontend acceptance, privacy/main-star compatibility, failures/unrun checks, actual final branch/main SHAs and the single final PR's merge state. Do not turn a local test into a hosted or deployment claim.

---

## Checkpoint 2026-11-11 — seven general records released after real two-reviewer approvals

On `feature/phutinh` at `982812e5`, seven private exact-current review bundles were prepared (the other eight WITHHELD records need the pinned private Tân Biên PDF, which is not on this machine). Each was reviewed by independent registered `claude-opus-editorial` reviewers (model identity self-reported; no API request id). Six first-pass reviews were rejections and are recorded; wording revisions `REVISIONS-8.json` (six records) and `REVISIONS-9.json` (Đào Hoa, after a second-round disagreement) produced new digests that each received two independent approvals. Lưu Hà was approved twice at its original digest.

| Record | Released digest (first 12) |
| --- | --- |
| `luu_ha` | `6f3e7b51dffb` |
| `thien_quan` | `c9d25cf6a38d` |
| `long_tri` | `8a32b94e3149` |
| `phuong_cac` | `866bd78d1193` |
| `thien_phuc` | `13be7cc98ae0` |
| `thien_khong` | `1c32eb4b36e4` |
| `dao_hoa` | `4e3d76201f96` |

General supporting records: 52 canonical, **44 RELEASED**, 8 WITHHELD, 27 unregistered. The campaign inventory clock (`EVALUATION_AS_OF`) was advanced to `2026-11-11T12:00:00Z` so these reports count. Source authentication and rights stay UNRESOLVED. Reviewer model identity is self-reported and unverifiable from the repository; the owner must read the reports before merge. Still open: the eight held records (complete Tân Biên context), the 27 unregistered identities, the eight WITHHELD contextual units, frontend startup instability, and full backend/frontend runs.

---

## Checkpoint 2026-11-12 — seven supporting contextual units released

After the 44-record general audit, seven exact-current V3 review bundles were prepared and each received two independent registered `claude-opus-editorial` approvals at the same digest (model identity self-reported; no API request id): `P2:giai_than:dien_trach:1`, `P2:giai_than:tai_bach:1`, `P2:thien_khong:menh:1`, `P2:thai_tue:menh:1`, `P2:tuong_quan:menh:1`, `P2:luu_ha:menh:1`, `P2:luu_ha:menh:2`. The first approval of each is recorded in the V3 ledger; the second is filed under `docs/engineering/release-preparation/supporting-contextual-second-reviews/` with an index. V3 artifact: 135 candidates, 113 RELEASED. `P2:pha_toai:menh:1` stays WITHHELD (the label "toán quân lưỡng phá" is unresolved and D-2 is not adopted).

Real engine-cast charts serve each unit only when its exact predicate holds (matching star, function palace, co-star, sex) and never on wrong-palace, absent-co-star, wrong-sex or uncertain-calendar charts. Source authentication and rights stay UNRESOLVED. Deployment: the Dockerfile and `.dockerignore` do not yet include the V3 supporting inputs (deferred).

---

## Checkpoint 2026-11-13 — Tướng Quân released from its Toàn Thư record (OD-SUP-TQ-01)

The release pipeline now supports one code-declared secondary general record per star (`supporting-stars-v1.<starId>.<scope>`). The only one is `tuong_quan.toan_thu`, bound solely to the 全書 element-list entry: Qing 欠合 and Ming 欠和, shown without precedence. Two independent registered `claude-opus-editorial` reviewers approved digest `cc66ec53bd76` (model identity self-reported; no API request id). The Tân Biên §3.67 primary record is unchanged and stays WITHHELD.

General supporting records: 52 canonical stars, **45 RELEASED**, 7 WITHHELD, 27 unregistered. The campaign inventory clock (`EVALUATION_AS_OF`) moved to `2026-11-13T15:15:00Z`. Source authentication and rights stay UNRESOLVED.

---

## Checkpoint 2026-11-13 (later) — Thiên Khôi and Thiên Việt released with the joint 魁鉞 text (OD-SUP-KV-01)

The owner decided OD-SUP-KV-01 in chat:
- point 1 adopted: same joint text on both records;
- point 2 = (c): palace lines not encoded;
- point 3: no pair identity for now;
- points 4 and 5 adopted.

`thien_khoi` and `thien_viet` are registered with the same public text. The text reports what the 全書 says of the pair, discloses that the source gives neither star a meaning of its own, and discloses, but does not present, the Ming/Qing-disputed 痼疾 clause. Version `.6` (digest `420916f4bbaf`) was approved by four independent reviewers, two per record. Five earlier versions were rejected, partly rejected, or withdrawn after an audit, for scope, strength, condition and polarity defects. None of the earlier reports was recorded in the ledger; all are committed under [`supporting-release-audit/unrecorded-reviews/`](../release-preparation/supporting-release-audit/unrecorded-reviews/INDEX.json).

General supporting records: **54 canonical, 47 RELEASED**, 7 WITHHELD, 25 unregistered. The campaign inventory clock (`EVALUATION_AS_OF`) moved to `2026-11-13T18:15:00Z`. Source authentication and rights stay UNRESOLVED.

---

## Checkpoint 2026-11-14 — Tân Biên pair cohort (OD-SUP-PAIR-01) and the seven withheld records released

The owner adopted OD-SUP-PAIR-01 in chat. Under it, 24 stars that Tân Biên treats only as pairs or groups get a general record carrying their section's joint text. The text states visibly that the source gives none of them a meaning of its own. The cohort folder is [`supporting-tanbien-pairs-1/`](../release-preparation/supporting-tanbien-pairs-1/README.md).

Two independent `claude-opus-editorial` reviewers approved each current digest. Reviewer A is recorded in the ledger; reviewer B is filed under `second-reviews/`.

The seven records withheld since earlier waves (Thái Tuế, Thiếu Âm, Quan Phù, Giải Thần, Thiên Tài, Phá Toái, Đẩu Quân) were reviewed against their complete Tân Biên section.
- **Private source text.** The section text was rebuilt from the PDF. Each file was selected only by the hash already committed in the record and stored in the private `.b3/ai-review/source-context/` folder. A hash match is not authentication.
- **Giải Thần and Thiên Tài** were approved as they stood.
- **The other five** were rejected for status wording and engineering jargon in the public text. Those rejections are recorded. The five were revised in `REVISIONS-10.json` and then approved by two new reviewers each.
- **Quan Phù** needed a second revision (r2): its ring assignment is now disclosed as the compiler's arrangement.

All reports that were not recorded are committed under `unrecorded-reviews/`.

General supporting records: **78 canonical, 78 RELEASED**, 0 WITHHELD, 1 unregistered (Quan Phủ `quan_phu_1ee7`, whose identity is ambiguous in Tân Biên). The campaign inventory clock moved to `2026-11-14T04:07:00Z`. Source authentication and rights stay UNRESOLVED.

Open: the release-audit matrix still classifies 8 released records as `SOURCE_BLOCKED`. The complete section text those reviews used sits in a private folder, so a checkout without it cannot rebuild the same review input.

---

## Checkpoint 2026-11-14 (later) — Quan Phủ registered and released (OD-SUP-QPHU-01)

The owner chose "Cả hai nguồn". The Quan Phủ (`quan_phu_1ee7`) record presents two readings:
- the Toàn Thư element-list entry 官府主官符, shown without interpretation;
- Tân Biên §3.73.

The record also discloses how the Tân Biên section was matched to this star:
- Tân Biên prints the name as "Quan Phù".
- §3.73 is taken as Quan Phủ's section by ring position only.
- Quan Phù of the Thái Tuế ring keeps its own separate record.

Two independent reviewers approved digest `033398efbfb3`. See [`supporting-quan-phu-1/`](../release-preparation/supporting-quan-phu-1/README.md).

General supporting records: **79 canonical, 79 RELEASED**, 0 WITHHELD, 0 unregistered. The campaign inventory clock moved to `2026-11-14T07:36:00Z`. Source authentication and rights stay UNRESOLVED.

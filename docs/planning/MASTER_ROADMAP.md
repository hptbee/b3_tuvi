# Tử Vi master roadmap

> Merge reconciliation (2026-11-03): main `53c35571` plus research `8662dfb1` registers 29 records: 23 existing RELEASED and six WITHHELD (five Wave 2f units plus Thiên Đồng04a). No decision or released content digest is changed. Earlier counts below are dated checkpoints.

> **Tử Vi / Thiên Phủ Mệnh verification (2026-11-02, unmerged release preparation stacked on #361):** five Wave 2f units pass source/witness verification. Second-round review transcripts match the exact current input bundles and WIP verdicts, but first-round review history/rerun rationale is unresolved. All five candidates remain WITHHELD with zero active approval decisions. Main remains **6/14 Mệnh stars, 12/168 cells, 23 released records**; this branch registers 28 total. [Audit and blockers](../engineering/release-preparation/menh-wave2f-verification/README.md), [actual-state ledger v9](../knowledge/research/v3-p2-cell-coverage-ledger-v9/README.md). Frozen v8 is an unmerged WIP snapshot, not release proof.


> **B19D19 / PR #364 working-branch update (2026-11-02):** the merged #363 two-clause domain disposition is accepted; the current owner instruction requires **no separate B19D19 adoption/authority mechanism**. One source-pinned effective `04a` is now READY and VERIFIED by real witnesses, with 04b/13b and unrelated domain gates preserved. The canonical branch artifact offers 24 records, 23 RELEASED and the new Thiên Đồng candidate WITHHELD for `AI_NO_DECISION`. Public coverage stays 6/14 Mệnh stars and 12/168 cells. A genuine registered editorial review is still required; no new release or deployed result is claimed. See [measured coverage](B19D19_SUCCESSOR_COVERAGE_2026-11-02.json).

> **PR #364 verification continuation (2026-11-03):** all 229 backend unit files and 62/63 integration files passed across recorded executions; actual HTTP → React passed 37 tests. Full backend CI remains **FAILED** at the retained production-image input assertion, with Docker remediation deferred by the owner; the coverage-floor command did not run. Source/witness integrity and the independently versioned engineering checkpoints passed without changing frozen history or approvals. See the [exact verification and editorial handoff](../engineering/release-preparation/b19d19-layer/SUCCESSOR_INTEGRATION.md). Thiên Đồng remains publicly withheld pending the genuine registered editorial review.

> **Remaining-palace engineering preparation (2026-11-02, base `ac22e184`):** Source-pinned drafts and real engine-cast HTTP/React regressions are prepared for Thái Âm/Phụ Mẫu :5 and Cự Môn/Điền Trạch :3. Liêm Trinh/Phúc Đức :5 was removed from this cohort after #354/#356 released it. These two unregistered proposals have no registered review or approval; **12/168 released cells and 23/23 released canonical records remain unchanged**. [Exact-digest handoff](../engineering/release-preparation/p2-palaces-cohort-1/README.md) describes bounded registration and genuine Claude review still required.


> **ACTIVE OWNER DIRECTIVE — 2026-11-02: Docker / image packaging / staging / deployment are DEFERRED.** Do not schedule Dockerfile, `.dockerignore`, image build/CI scope, deployment script, packaging-only tests or DevOps work in the V3 critical path. Preserve existing files/tests without disabling security or release checks. A local working V3 API/UI and valid `RELEASED` artifact are the target; never claim container/production readiness. Packaging/deployment may be revisited only on explicit Owner request. This directive also updates [AGENTS.md](../../AGENTS.md#active-priority--docker-and-deployment-deferred-owner-directive-2026-11-02).

**Status:** canonical product execution roadmap. **Product-first rebaseline:** 2026-11-01, based on `main` `6b286d24017a20eb80329173845ef3ab52e706d4` (#341).
**Owner direction:** Deliver source-grounded **V3 readings that users can actually see on real charts**, then expand coverage. Do not optimize PR counts, evidence documents, internal adapters or governance ceremonies as substitutes for product delivery.

- **M0 and M1:** DEFERRED; never prerequisites for active M2/M3 work. No Owner keys, signed commits, OA-0/OA-1, or hosted Actions requirements. The original engineering/governance history remains in [CURRENT_STATUS](CURRENT_STATUS.md) and [status rebaseline audit](../engineering/audits/STATUS_REBASELINE_2026-11.md); deferred does not mean passed.
- **Interpretation phase requirements:** [TUVI_INTERPRETATION_ROADMAP_V3](TUVI_INTERPRETATION_ROADMAP_V3.md) remains the hash-pinned source for P0–P7 definitions/acceptance; do **not** edit or re-hash it just to change execution priority. This plan controls the active delivery order, not classical/source facts or release authorization.
- **Other sources of truth:** [current evidence/status](CURRENT_STATUS.md), [release governance](../tuvi/RELEASE_GOVERNANCE_V2.md), [editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md), [M3 domain runtime](../engineering/M3_DOMAIN_CONTRACT_RUNTIME.md), [test strategy](../engineering/quality/TEST_STRATEGY.md).
- A merged PR, PASS test, authored unit, engine-cast match, accepted domain decision and public `RELEASED` reading are distinct states. Never promote one to another without evidence.

## 1. Where the product stands

**Current verified product snapshot (2026-11-02):** `main` `895e2102` (PRs #354 and #356 merged). Canonical V3 [release artifact](../../backend/src/knowledge/v3Release/v3-release.v1.json) and [ledger v7](../knowledge/research/v3-p2-cell-coverage-ledger-v7/summary.generated.json) agree on **23/23 RELEASED records in 12/168 distinct star×palace cells**. PR #354 added seven released records; PR #356 added real HTTP→React evidence, not another release. Thiên Tướng × Quan Lộc is released with **open editorial/EX-1 findings** ([review record](../engineering/release-preparation/p2-thien-tuong-quan-loc/REVIEW_RECORD.md)). Local/repository evidence only; no deployed-production claim.

| Product metric | Current | What it means |
| --- | ---: | --- |
| General main-star knowledge released | 1/14 (`tu_vi`) | Separate from contextual V3 |
| Legacy contextual / supporting records released | 0/161 / 0/12 | Not evidence of V3 coverage |
| **V3 records released** | **23/23** | 16 Mệnh units across 6 stars; 7 non-Mệnh units; no candidate withheld |
| **Released major-star×palace cells** | **12/168** | 6 Mệnh cells and 6 others (Phúc Đức ×2, Quan Lộc, Nô Bộc, Thiên Di, Phu Thê); multiple units in a cell count once |
| **Mệnh stars with ≥1 released V3 unit** | **6/14** | 8 Mệnh stars still have no published contextual reading |
| Cells with counted authored-or-better units | **27/168** | Other states: 15 compiled-only, 1 SOURCE_LIMITED, 140 NO_UNIT (ledger v7) |
| M3 wave registered / compiled units | **338 / 328** | Thiên Đồng included; compilation is not release |
| Recorded M3 gate-closed verified units | **17/328 (frozen M3 observation)** | Do not infer current publication by subtracting from this point-in-time M3 witness count; inspect the live V3 artifact and successors |
| Source passages located | 167/168 | Not the same as authored/verified interpretation |
| Domain decisions adopted | **0** | D-8/D-8a, D-1/D-6, D-3 and M5/M6 decisions are not automatically adopted |
| Public formations / synthesis / temporal prose | **0 / 0 / 0** | Existing M5/M6/M7 private engines and natal period context are not public readings |

**Validation boundary:** #349 had one documented clean full local backend run (285/285 files), a clean frontend run (69 files / 1,183 tests), and security 7/7 at its tested SHA. Later #351–#353 reported focused passes and some Windows/full-suite failures; no independent clean full-suite run is recorded on merged `9ed2a761`. Docker, staging, deployment, hosted CI and M0/M1 are DEFERRED. See [CURRENT_STATUS](CURRENT_STATUS.md). No invented overall V3 completion percentage.

## 2. Priority classes

| Priority | Outcome, not architecture |
| --- | --- |
| **P0 — V3 vertical slice** | A user with an eligible real chart selects a star and sees one genuinely `RELEASED`, source-grounded contextual reading; nonmatching/uncertain charts are safely handled |
| **P1 — Mệnh 14 stars** | Source-reviewed, executable and incrementally releasable star-in-Mệnh coverage on arbitrary server-cast charts |
| **P2 — 11 remaining palaces** | Reuse the same P2 engine and authored per-cell rules; extend actual user-visible coverage |
| **P3 — Synthesis and temporal** | Integrate relevant M5/M6/M7 functionality after corresponding P2 evidence, no premature new adapters |
| **DEFERRED — M0/M1** | Historical tasks retained, never used to block these deliveries |

**Do not** start more broad architecture, generic evidence pipelines, M6/Unified V3, new governance waves, full-repository reviews or docs-only sprints unless a specific failing acceptance test proves they are necessary to ship the next reading. Engineering work must close an actual scoped blocker.

## 3. Milestones

| Milestone | Current active status | Delivery objective |
| --- | --- | --- |
| M0 | **DEFERRED** | No hosted CI/infrastructure work |
| M1 | **DEFERRED** | No key, signing or attestation program |
| **M2 / P0** | **DELIVERED LOCALLY**, release artifact 23/23 records, 12/168 cells | Preserve canonical release artifact → chart/API/React presentation; not a deployment |
| **M3 / P1–P2** | **PARTIAL**: 6/14 released Mệnh stars; 12/168 released cells overall | Expand genuine reviewed public coverage; 15 COMPILED-only cells remain |
| M4 | DONE for stated calculation/calendar engineering scope | Reuse certainty guards; no unfounded calendar claims |
| M5 / P3 | **PARTIAL private** | Deliver one legitimate source-bound formation interpretation if feasible |
| M6 / P3 | **PARTIAL private** | Source-bound palace/whole-chart synthesis; no invented scoring |
| M7 / P4 | **PARTIAL**: computations and natal context, no temporal prose | One independently supported, legitimately released time-specific interpretation |
| M8 | **DEFERRED** for Docker/deployment; local API/UI/privacy checks remain active | No packaging/deploy work until explicit Owner reactivation |

### M0 — Evidence-producing CI (PRI-0, first)

**DEFERRED — historical heading preserved for existing links.** Hosted GitHub Actions, quota, workflow wiring and other M0 work are not requirements for this active roadmap. Report local checks honestly; do not claim hosted PASS.

### M1 — Governance integrity (PRI-0)

**DEFERRED — historical heading preserved for existing links.** No Owner keys/signatures, OA-0/OA-1 or M1 attestation revision adoption. Preserve actual source, editorial, digest, explicit decision and release-gate checks that apply directly to a reading; do not invent owner decisions.

### M2 — One governed V3 release (PRI-1)

**Delivered:** #345 established the initial Vũ Khúc / Thiên Di release; #348 released six Phá Quân / Mệnh records; #351–#353 released nine more Mệnh units; #354 added seven records (including Liêm Trinh/Mệnh 09 and five new non-Mệnh cells); #356 added real-chart HTTP→React regression witnesses. **Current committed total: 23/23 records in 12/168 cells.** The pilot acceptance checklist below is historical guidance and does not describe the current candidate count.

**First vertical slice: `P2:vu_khuc:thien_di:2` — Vũ Khúc / Thiên Di.** The existing source clause is qualified by **Thất Sát OR Phá Quân** as a co-host and has an adverse meaning. Preserve the disjunction, polarity and every actual source condition. This is one *unit*, never a complete Thiên Di reading.

**Work backwards from the observable user journey:**
1. **Chart and UI contract:** use a real server-cast eligible chart and a nonmatching/uncertain fixture. Trace chart → V3 matcher → release state → API DTO → star selection UI. Identify the smallest actual code gap. UI must show only `RELEASED` content for the **function palace**, not an unrelated general-star fallback. No private packet, AST, reviewer transcript, internal scores or birth information in URLs.
2. **Content/review gap:** check the current candidate digest, source evidence, rights/source-authentication disclosure, prior rejection history and published policy. Make the minimal source-faithful Vietnamese editorial revision if necessary, register a *new digest*, and obtain a genuine fresh review from the existing registered editorial profile. Never fabricate request IDs, reviewers, rejections or approval evidence. Previous approval cannot be reused for changed bytes.
3. **Release boundary:** obtain the exact scoped authorization and apply the existing release ledger/builder only when its requirements are legitimately met. A builder can publish as soon as an approval is recorded, so verify diffs and other candidates **before** recording. Do not bypass a failing release validator; implement a narrow, reviewed compatibility fix only for a demonstrated mismatch with the current Owner instruction. M0/M1 ceremonies are not prerequisites; *real* editorial and privacy release checks remain.
4. **Product acceptance (original P0 pilot):** the Vũ Khúc/Thiên Di matching chart shows its released reading; negative/uncertain inputs are safely handled. At that historical pilot, three other V3 candidates were WITHHELD; **today the 23/23 current candidates are RELEASED**. Future unreviewed candidates must remain WITHHELD; source/digest and privacy regressions are required on every new release.

**Sequencing question:** V3-P6 is incremental per layer. If the narrower one-unit publication conflicts with an unambiguous current P2 layer-wide constraint, surface that **one** concrete Owner ruling instead of silently bypassing the condition, and continue preparing the fully tested withheld vertical slice. Do not turn this into an M1 governance program.

**P0 DoD is achieved at local artifact/API/UI integration level:** released readings can be served on matching real charts; source/disclosure and negative/uncertain guards remain mandatory. This does not certify Docker packaging, deployment or production availability. Each future cohort has its own genuine review/release gate.

### M3 — Per-cell P2 coverage (PRI-1; critical path for user value)

**Stage 1 — Mệnh (14 major stars):** **16 released Mệnh units across 6/14 stars** (Phá Quân, Vũ Khúc, Cự Môn, Thiên Tướng, Liêm Trinh, Thái Âm). Liêm Trinh `09` is now RELEASED after PR #354's J2:219 successor work; do **not** list it as blocked. Phá Quân `20` remains unreleased/unoffered pending its specific source/domain requirements; Thiên Đồng's 25 compiled units are not public. Eight Mệnh stars remain without any released V3 reading. D-8/D-8a adoption pins remain empty.

**Stage 2 — arbitrary-chart P2/P4:** #344 introduced cross-registry per-cell evaluation; #348 and #351–#353 connected source-pinned Wave 1/2 cohorts to public `/2` evaluation on server-cast charts. #347 specifically added private Thiên Đồng units. Unreleased peers only inform applicability and may not leak prose. Maintain positive, negative, UNKNOWN/CONTESTED and uncertain-calendar regression evidence. Re-evaluate witness counts only after legitimate scoped decisions.

**Stage 3 — remaining 11 palaces:** regenerate the 168-cell evidence ledger and author/review/release by priority of user-visible gaps, not by batch PR count. Each cell tracks `SOURCE_LOCATED / UNIT_AUTHORED / EXECUTABLE / VERIFIED / RELEASED / DISPUTED / UNRESOLVED`. The target is eventually all 168 cells covered truthfully, **not** 168 fabricated releases. Retain explicit uncertainty and school/profile attribution.

**DoD per delivered cohort:** matching and nonmatching real charts work on the supported pathway; released units are user-visible, while unreviewed/contested units are withheld or labelled per the existing policy. Report **star/Mệnh coverage, cell coverage, applicable-chart coverage and published reading coverage separately**.

### M4 — Calendar and time correctness (PRI-1; parallel with M3, prerequisite to M2 and M7)

Engineering scope complete. Reuse `b3.time-overlay/2` and `COMPUTED` gating. Preserve disclosure of supported dates, historical calendar uncertainty and unplaced/ambiguous supporting stars; address a residual only if it affects the selected product slice.

### M5 — Formations and interactions (PRI-2)

Existing private `formationsV3`/P3 adapter and source-bound witnesses remain available. Defer expansion until P2 content used by the formation is executable and reviewed. Preserve exact formation conditions and disagreements; do not silently upgrade structural applicability into interpretive prose.

### M6 — Palace and whole-chart synthesis (PRI-2)

Existing M6 evidence and Unified Evidence V2 are reusable private foundations. **No Unified V3 / new private adapter sprint now.** Start with a genuinely released, cited group of P2 readings; then integrate palace synthesis and whole chart without arithmetic net-polarity scores.

### M7 — Temporal T01 (PRI-2; separate track)

Keep readiness and research separately. Public time interpretations wait for the relevant source-bound P2/P4/P5 evidence and temporal contract; not an M0/M1 ceremony.

### M8 — Production readiness (PRI-1 ops; PRI-3 UX extras)

Fix concrete local API/UI privacy and interpretation defects exposed by released readings. **Docker/image packaging, staging, deployment and operational rollout are DEFERRED by Owner (2026-11-02)**; do not schedule or repair them in current sprints. Preserve known deployment risks, and do not present local tests as production readiness.

### Standing research (PRI-2; parallel, no release authority)

F5 completeness and the missing **Thất Sát × Tài Bạch** passage are separate scoped research threads. Advance them when their evidence matters for the next selected cell; they do not freeze unrelated product work. Source authentication and rights questions remain disclosed, never claimed resolved by test coverage.

## 4. Active critical path and parallelism (2026-11-02)

```text
DONE (local): P0 first released V3 reading and API/React path
DONE (local): 23/23 released records, 6/14 Mệnh stars, 12/168 released cells
  |
  +--> Claude P1: resolve selected Mệnh source/Rule E gaps and
  |    legitimately release new stars; D-8/D-8a decisions only when required
  |
  +--> Claude P2: one new source-grounded cohort in another palace,
  |    increasing distinct released cells rather than only unit counts
  |
  +--> Codex: post-merge QA on latest main and /2 public/private regressions
  |    then first real, fully authorized P3/P4 product interpretation
  |
  +--> Later: broaden cell and chart-level coverage, source fidelity, UX
```

**Coordination:** Claude owns research/editorial/release artifacts and source-bound domain decisions; Codex owns independent integration QA, security, API/UI and P3/P4 engineering. Work in small nonoverlapping PRs; actual release merges are publication events. A merge is not a clean post-merge test run.

**DEFERRED:** M0/M1, Docker image packaging, `.dockerignore`, staging/deployment and packaging-only QA. Retain existing privacy, API, research, unit/HTTP/component and release-checker gates. Never claim production deployment from local code.

## 5. Active next PRs (Product-First execution, 2026-11-02)

Completed: #345 (P0 pilot), #346/#349 (QA/security), #347 (Thiên Đồng private units), #348 (Phá Quân), #350 (assessment), #351–#353 (Mệnh release), **#354 (seven additional records, ledger v7), #355 (UI), #356 (23-record real-chart coverage), #357 (P3 FD-06 research handoff)**. Do not reopen delivered work as unfinished.

| Order | Next genuinely remaining deliverable | Lead | Acceptance / stop condition |
| --- | --- | --- | --- |
| **1** | **Latest-main QA on the actual 23-record artifact**; validate all real HTTP→React witnesses, source disclosures and privacy; classify the reported one Docker-image packaging failure as DEFERRED, not PASS | Codex | Exact merge SHA focused/release tests; no misleading full-suite or deployment claim |
| **2** | **Next source-backed Mệnh cohort** for eight stars without V3 release; investigate Phá Quân `20`, Thiên Đồng and the next narrowly scoped D-8/D-8a rulings, **not the already released Liêm Trinh `09`** | Claude | Exact digest and genuine reviews, real engine-cast + API/UI evidence, or an identified blocker |
| **3** | **Selective D-8/D-8a evidence and scoped decision** only where it unlocks specific verified units; no automatic AI adoption | Claude | Evidence-supported Owner decision (if needed), pinned runtime record, reverified actual-unit gains; simulations distinguished |
| **4** | **Next uncovered non-Mệnh palace/cell cohort** (six non-Mệnh cells already released by #354 and prior PRs) | Claude | Increase distinct released star×palace coverage **beyond 12/168**, without weakening source/review gates |
| **5** | **P3/P4 actual content integration**, first supported formation/synthesis or temporal unit | Codex (engineering), Claude (source/editorial) | User-visible release only with genuine applicable interpretation authority; otherwise no invented prose/framework |

**No architecture-only/governance-only/DevOps sprint** to substitute for the above. Docker and deployment are explicitly DEFERRED; no packaging/build/deploy work or Docker-specific tests. Do not disable existing security or publication tests.

## 6. Test strategy and release gates

Use [TEST_STRATEGY](../engineering/quality/TEST_STRATEGY.md): unit → focused integration/HTTP + component → final integrated backend/release suite. Browser E2E only for a demonstrated browser-only issue. Avoid expensive full-suite repetition for doc-only edits. For a release candidate include engine-cast positive/negative/UNKNOWN, calendar uncertainty, privacy, released/nonreleased identity, source/digest and ledger checks, and actual UI behavior evidence.

**Exact claim discipline:** `tests PASS` ≠ `editorially reviewed` ≠ `authorized` ≠ `RELEASED`. The existing `b3-release-policy/3` and release checker remain executable constraints until changed through a separate narrow reviewed implementation decision. Never edit a ledger to bypass the validator. No hosted CI/signing/OA-0/OA-1/M1 attestation prerequisite. If a release remains blocked by a legitimate source/editorial/rights requirement, report that specific reason, not an overall V3-ready claim.

**Current release-quality blocker:** Thiên Tướng × Quan Lộc `:5` is public but has internal vocabulary in the approved text and unresolved EX-1 adverse-tail scope. Do not directly edit approved content; address the exact Owner correction-path/domain question in the [review record](../engineering/release-preparation/p2-thien-tuong-quan-loc/REVIEW_RECORD.md) before any new digest. This is separate from documentation sync.

## 7. Owner decisions currently relevant

Ask only for a concrete decision *needed by the next user-visible unit*: the layer-sequencing interpretation if it actually conflicts, a specific D-8/D-8a statement set if required, a disputed brightness/Tứ Hóa meaning if the chosen unit relies on it, or a scoped publish/rights decision. Prepare one concise evidence-backed recommendation; never create or sign an answer on the Owner's behalf. An AI recommendation is not adoption.

Historical M0/M1 choices, signed commits, Owner keys, hosted Actions and attestation revision 3.1 are not current priorities.

## 8. Progress measures

**Current source of truth:** executable V3 release artifact at `main` `895e2102`, [pinned ledger v7 summary](../knowledge/research/v3-p2-cell-coverage-ledger-v7/summary.generated.json) and [Mệnh witness audit](MENH_14_STAR_COVERAGE_2026-11.md) (historical M3 witness evidence). Ledger v7 README still contains copied v6 prose; use its JSON as the count source without rewriting frozen research files. Recompute after each release; dated snapshots never override new canonical artifacts.

| Separate metric | Current (2026-11-02) | Reporting rule |
| --- | --- | --- |
| V3 released records | **23/23** | Count exact `publication: released` artifact entries, not merely approved editorials |
| Released major-star×palace cells | **12/168** | 6 Mệnh + 6 elsewhere; a cell with multiple released records counts once |
| Mệnh major stars with a released reading | **6/14** | Eight more stars remain without a released contextual reading |
| Authored-or-better star×palace cells | **27/168** | 15 COMPILED-only, 12 RELEASED; 140 NO_UNIT and 1 SOURCE_LIMITED |
| M3 wave registered/compiled | **338/328** | 328 compiled out of 338 registered (not 328 out of 338 released) |
| M3 gate-closed verified | **17/328 compiled (historical observation)** | The frozen M3 witness denominator is separate from the 23 current public records; do not report `liem_trinh:09` as held |
| Located source passages | **167/168** | Only location, not independent authored meaning |
| Chart-level useful-reading rate | **NOT_MEASURED** | Define representative supported-chart cohort before claiming rate |
| Public formation/synthesis/temporal prose | **0/0/0** | Natal temporal context is not a forecast |
| Local full-suite PASS on merged final SHA | **NOT VERIFIED** | PR #356 reported 1,222/1,222 frontend PASS and one deferred Docker/image backend-test failure; no independently clean full run on merge SHA `895e2102` |
| Docker/staging/deployment | **DEFERRED** | Neither completed nor required in active V3 sprint |

**Never add these independent denominators into an overall completion percentage.** Product KPI is released content correctly displayed for eligible supported charts, not PR count, test count or private-unit compilation.

## 9. Maintenance

- Check current `main` and `CURRENT_STATUS` before starting; older dated technical reports do not override this execution priority.
- Deliver the smallest tested end-to-end outcome each sprint, preferably one or two focused PRs. Report the user-visible change, source/release scope, test evidence, exact SHA, and a single next blocker if applicable.
- Stop speculative framework growth, duplicate review ceremonies, new private adapter versions, broad doc sweeps and repeated full backend runs with no behavior change.
- Keep historical research, immutable release artifacts and the hash-pinned interpretation-phase roadmap unchanged except through their own existing rules.

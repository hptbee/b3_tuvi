# Tử Vi current status

## Current `main` checkpoint — 2026-11-13

> **Canonical release view: `main` at `8bb26890320da7fd7cf233428b1127339a704995`.** Verified from the committed [V3 artifact](../../backend/src/knowledge/v3Release/v3-release.v1.json), [generated Chính Tinh matrix](chinhtinh-campaign/COVERAGE_MATRIX.md), runtime pin definitions and merged PR status. **This is a source-code / documentation check, not a current-head executed full-suite, HTTP, security, Docker or deployment attestation.** The historical checkpoints below remain dated, not live.

| Separate metric | Value on cited main head | Interpretation |
| --- | --- | --- |
| Major stars × functional palaces | 14 × 12 = **168 cells** | Coverage denominator; not a percent of accuracy or features |
| V3 registered candidates | **127** | 115 `RELEASED`, 12 `WITHHELD` in canonical JSON |
| Artifact-released distinct cells | **87/168 (51.8%)** | 12/14 Mệnh stars; **81** cells have no released unit |
| Runtime-served (derived) | **106 units / 79 cells (47.0%)** | Derived only; not real-chart/HTTP/deployment PASS |
| Released but not served | **9 units in 8 cells** | `AUTHORITY_V2` cited; `V3_DOMAIN_AUTHORITY_V2_BASE=null` |
| Accepted runtime pins | v1 `57eee2073cd44fc8c19cfb8aad15f92f2804af3f`; v2 **null** | Do not treat v2 decision records as active runtime grants |
| Source-located research cells | **167/168** | Separate research denominator; no approval inferred |
| Recorded school/source disputes | **27 cells** | Research ledger snapshot; do not silently collapse schools |
| 80% artifact target | **135/168 cells**, 48 more than 87 | Runtime-served basis would need **56** additional cells beyond 79 |

### Current Chính Tinh coverage by palace

These are **distinct released star × palace cells** from the generated matrix; the runtime column is a derived view, not a production test.

| Cung | Artifact released /14 | Runtime-served /14 (derived) |
| --- | ---: | ---: |
| Mệnh | 12 | 12 |
| Phụ Mẫu | 7 | 7 |
| Phúc Đức | 11 | 9 |
| Điền Trạch | 8 | 6 |
| Quan Lộc | 5 | 5 |
| Nô Bộc | 5 | 5 |
| Thiên Di | 9 | 9 |
| Tật Ách | 6 | 5 |
| Tài Bạch | 6 | 5 |
| Tử Tức | 6 | 5 |
| Phu Thê | 8 | 8 |
| Huynh Đệ | 4 | 3 |
| **Total** | **87** | **79** |

### Blockers and integration state

- The remaining **81** uncovered artifact cells are classified: `BLOCKED_D1` **29**, `BLOCKED_D3` **7**, `BLOCKED_H5` **2**, `BLOCKED_OTHER_DOMAIN` **34**, `SOURCE_LIMITED` **5**, `NO_SOURCE` **4**. `SOURCE_READY_NEEDS_IMPLEMENTATION`, `READY_TO_RELEASE` and `NEEDS_EDITORIAL_REVIEW` are each **0** in the latest generated matrix. Earlier counts of **63 SOURCE_READY** were superseded by merged [#492](https://github.com/hptbee/b3_tuvi/pull/492).
- Integration [#438](https://github.com/hptbee/b3_tuvi/pull/438) and [#530](https://github.com/hptbee/b3_tuvi/pull/530) are **MERGED**. [#506](https://github.com/hptbee/b3_tuvi/pull/506) is **CLOSED, NOT MERGED** and was superseded by #530. Follow-up [#562](https://github.com/hptbee/b3_tuvi/pull/562) is **MERGED**; its text successors do not imply automatic publication.
- The `AUTHORITY_V2` mechanism and decision records exist, but current `V3_DOMAIN_AUTHORITY_V2_BASE=null` keeps the runtime lane **off**. [#560](https://github.com/hptbee/b3_tuvi/pull/560) also preserves the D-1 **Mệnh-only** gate; a D-1 decision record cannot be used to clear palace brightness by assumption.
- The committed [RELEASE_AUDIT.md](chinhtinh-campaign/RELEASE_AUDIT.md) is **stale**: it still reports **106 RELEASED / 11 WITHHELD** and an older comparison commit, whereas current JSON is **115/12**. Its historical PASS/finding counts **must not** be quoted as QA for this head. Generate a fresh audit with the canonical `scripts/qa/audit-released.mjs --write` then `--check` on an intact Git-capable checkout, and commit only the faithfully regenerated report; do not manually alter generated metrics.
- No current-head hosted CI/check-run PASS was observed at this inspection. Run exact-HEAD backend/frontend/security/chart→public HTTP→React/withheld-leak checks and record actual PASS/FAIL/NOT_RUN. Test code success alone does not authenticate sources, rights, or domain decisions.

See [campaign TRACKER](chinhtinh-campaign/TRACKER.md) for the concise worklist and [MASTER_ROADMAP](MASTER_ROADMAP.md) for active execution priorities.

## Historical checkpoints (not live metrics)

> **HISTORICAL CHECKPOINT — 2026-11-09 / `feature/chinhtinh` checkpoint `ec154f33` (after #489, #490, #493, #494; final PR #438 OPEN/DRAFT, not merged).** V3 counts are from the canonical `v3-release.v1.json` at this pre-documentation checkpoint, not from proposed coverage classifications.
> - **V3 artifact:** 116 registered candidates: **104 RELEASED, 12 WITHHELD**. **77/168** distinct chính tinh × functional-palace cells released; **11/14** Mệnh stars (Thái Dương, Thiên Đồng, Thất Sát not released at Mệnh).
> - **Runtime (derived, not executed against a deployment):** `V3_DOMAIN_AUTHORITY_BASE` = `57eee207` (D-8a + D-8 S1/S2 active). A released unit counts as runtime-authorized when every `servedUnder` decision it declares is active at that pin (`scripts/planning/build-chinhtinh-coverage.mjs`). Result: **104 units / 77 cells / 11 Mệnh stars**. Serving still needs a Git-capable trusted runtime and an evaluable real chart; Git-less images fail closed.
> - **Per palace (released cells / released units / withheld units):** Mệnh 11/27/7, Phúc Đức 9/11/0, Thiên Di 9/10/0, Phu Thê 8/8/0, Phụ Mẫu 7/7/0, Nô Bộc 5/6/0, Quan Lộc 5/5/5, Tài Bạch 5/11/0, Tử Tức 5/5/0, Điền Trạch 6/7/0, Tật Ách 5/5/0, Huynh Đệ 2/2/0.
> - **Unreleased cells (91):** class counts SOURCE_READY_NEEDS_IMPLEMENTATION 63, BLOCKED_OTHER_DOMAIN 12, BLOCKED_D1 9, BLOCKED_H5 2, SOURCE_LIMITED 1, NO_SOURCE 4. Blocker types in the [remaining-cells packet](../knowledge/research/chinhtinh-remaining-cells/README.md) (cells per type; a cell can carry several): D-1 69, UNDEFINED_SET 24, D-3 14, HAO_KHONGVONG_IDENTITY 13, KIEN_ZONE 6, RECIPROCAL_CONTRADICTION 4, NO_ENTRY 4, H5_J2_604 4, MID_ENTRY_TAIL 1, other 10.
> - **Decisions:** D-8a (#391) and D-8 S1/S2 (#430) active. **OD-H5-SCOPE-01** (T-D / P-D) given by the owner in chat 2026-11-08 and recorded by an AI agent; **not pinned** in the runtime authority base. **D-1 brightness package #454: AWAITING OWNER** (not adopted). D-3, D-5 S3, 空亡/耗 identity, CO-1, EX-1 and source variants are not adopted.
> - **Known defects (owner authorization or REVISIONS successors needed):** listed in `remaining-cells.json` `knownDefects` (five released units with gaps; Tử Tức lineage labels need a successor). #488 released Điền Trạch Tử Vi/Thiên Lương, Huynh Đệ Tử Vi and Tật Ách Thiên Phủ via REVISIONS-14 with corrections V3-CORR-02/03/04, which still need CODEOWNERS acceptance.
> - **QA at checkpoint:** #489 synced main and #490 fixed the attributed full-suite regressions; a complete backend/frontend full-suite PASS on `ec154f33` is NOT VERIFIED. #493's chart-reading HTTP suite did not complete; hosted CI, Docker, browser E2E and deployment are NOT_VERIFIED. Environment-only symlink/attestation and historical supporting-count failures must be rechecked, not silently declared PASS.
> - **URGENT CLASSIFICATION CONFLICT:** generated matrix still labels **63** cells `SOURCE_READY_NEEDS_IMPLEMENTATION`, but open [PR #492](https://github.com/hptbee/b3_tuvi/pull/492) audits remaining-cell blockers and proposes **0** source-ready, 30 D-1, 9 D-3, 2 H5, 41 other-domain, 5 source-limited and 4 no-source cells (77 already RELEASED). The proposal is NOT merged or a release; do not schedule 63 cells as immediately implementable before reconciliation.
> - **D-1 (#493):** merged research-only D1-B simulation finds **0 additional released cells from brightness adoption alone** in its bounded tested path. No adoption, profile activation or public serving occurred. D-1 remains unadopted; H5 is recorded but unpinned.
> - **Decisions-2 (#494):** merged research-only packet contains reviewed AI-delegated recommendations, **no activation**. Its modeled ceiling is **99/168 under D1-B even with all considered decisions**, and **147/168 under a hypothetical complete D-1**. These are model-dependent research ceilings, not proofs of an absolute upper bound; current 85–90% targets are NOT substantiated.
> - **Outstanding acceptance:** #488's V3-CORR-02/03/04 require the acceptance described by the PR; known released-content gaps and latest-head full-suite still need closure.
> - Blocks below are historical.

### Chính tinh grid (artifact checkpoint `feature/chinhtinh` ec154f33) (R released, R+W released with withheld sibling, W withheld only, c registered only, SL source limited, . none)

| Palace \ Star | tu_vi | thien_phu | thai_duong | vu_khuc | thien_dong | liem_trinh | thai_am | tham_lang | cu_mon | thien_tuong | thien_co | thien_luong | that_sat | pha_quan |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| menh | R | R | c | R | W | R | R | R | R | R | R | R | W | R+W |
| phu_mau | R | R | . | R | . | R | c | . | . | R | . | . | R | R |
| phuc_duc | R | . | . | . | R | R | R | R | R | R | R | . | . | R |
| dien_trach | R | R | . | . | . | R | . | . | c | R | R | R | . | . |
| quan_loc | R+W | . | W | . | . | R+W | W | . | . | R | . | . | R+W | R |
| no_boc | R | R | . | . | c | . | . | . | . | R | . | R | R | . |
| thien_di | R | . | R | R | R | . | . | . | R | R | R | R | R | . |
| tat_ach | R | R | c | . | . | . | . | . | . | R | . | . | R | R |
| tai_bach | R | R | . | . | R | . | . | . | R | . | R | . | SL | . |
| tu_tuc | . | R | . | R | . | R | . | . | R | . | c | R | . | . |
| phu_the | R | . | . | . | . | R | . | . | R | R | R | R | R | R |
| huynh_de | R | R | . | . | . | . | . | . | . | . | . | . | . | . |


> **HISTORICAL (superseded by 2026-11-08 feature/chinhtinh) STATUS — 2026-11-07 / main `0c5622097bf9d9f6f49f0a33618eb7c6b8c2b9fe` (all PRs merged, 0 open).** The committed V3, general star and supporting-star JSONs are the source of release counts; the runtime's accepted-base pin independently governs conditional serving.
> - **V3 artifact:** 45/59 RELEASED, 14 WITHHELD; **23/168** distinct major-star×functional-palace cells, **11/14** Mệnh stars, 27 Mệnh units and 18 non-Mệnh units. #431 added Thiên Cơ × Mệnh 03a, truly reviewed and RELEASED in JSON.
> - **Runtime authority (branch `chinhtinh/domain-prerequisites`, pending merge to `feature/chinhtinh`):** `V3_DOMAIN_AUTHORITY_BASE` advances from `b2fe16ff` (D-8a only) to `57eee2073cd44fc8c19cfb8aad15f92f2804af3f` (merge of #430, which also contains #431), so D-8a and D-8 S1/S2 (D8-REG) are both active and Thiên Cơ 03a is served: **44 → 45 authorized V3 readings, 22 → 23 cells, 10 → 11/14 Mệnh stars** on a Git-capable trusted runtime. Git-less images intentionally fail closed.
> - **General knowledge:** 1/14 major stars RELEASED. Supporting: **37/51 RELEASED, 14 WITHHELD, 51/79 registered (28 unregistered)**. #432 added `thien_khong` and `dao_hoa` as WITHHELD source intake, without approved public prose.
> - **Decisions:** D-8a active (#391). D-8 S1/S2 **adopted on main** (#430), runtime-active once the authority-base advance above merges; S3 not adopted. OD-PP-1 six Mệnh withdrawals remain withheld. D-1/D-6, D-3, D-5 S3 and source/rights gates remain pending.
> - **Quality:** #433 image build and 95/95 smoke/privacy checks belong to its tested SHA. Current main-head GitHub Actions were **in progress** when checked; recent runs include failures/cancellations. No full integrated/current-main CI PASS or deployment is attested. Owner M0/M1, hosted-CI requirement and routine Docker/deployment deferrals remain scheduling constraints, not claims that no tests ran.
> - All blocks explicitly dated as historical below this live banner are archival and do not override current measures.

> **HISTORICAL (superseded by 2026-11-07 babaaedd) STATUS — 2026-11-07, `main` `4a5b39e7` (after #411, #413, #418, #421). Counts measured from the committed artifact on that SHA.**
> - **V3 release artifact:** **43 RELEASED / 51 registered candidates, 8 WITHHELD** (unchanged withheld set: `M3:menh:thien_dong:04a` under `V3_PUBLIC_RIGHTS_WORDING`, and the seven Quan Lộc batch-1 records, `AI_NO_DECISION`).
> - **Tài Bạch:** **10 units released in 5 cells** (Tử Vi, Thiên Phủ, Thiên Cơ, Thiên Đồng, Cự Môn): `P2:tu_vi:tai_bach:1/2`, `P2:thien_phu:tai_bach:1`, `P2:thien_co:tai_bach:1/2`, `P2:thien_dong:tai_bach:1/2`, `P2:cu_mon:tai_bach:1/2/3` (#406, #409, #413, #418). Every one passed a fresh AI editorial review recorded in the AI ledger; `tu_vi:2` was rejected once and revised (`REVISIONS-10`). Of the 39 Tài Bạch host configurations, **7 are served**; 23 are blocked on open owner decisions, 5 have source but no authored unit, 1 is source-limited and 3 have no source (solo Thất Sát, Thái Dương + Thiên Lương, VCD). See the [Tài Bạch status matrix and decision packets](../knowledge/research/v3-p2-tai-bach-decisions/README.md) (#421, all AWAITING OWNER).
> - **Withdrawn:** #416 (Phá Quân batch) closed unmerged. Phá Quân :1/:2, Tử Vi :3 and the Thái Âm / Thiên Lương / Tham Lang candidates sit under grade-keyed adverse clauses (e.g. 陷宮破不祖聚, J2:651) and stay UNRESOLVED until **D-1** (brightness) is decided.
> - **Coverage:** **23/168** released major-star × function-palace cells: 11 Mệnh and 12 others (Tài Bạch ×5, Phúc Đức ×2, Thiên Di ×2, Nô Bộc, Quan Lộc, Phu Thê). **11/14** Mệnh stars unchanged.
> - **Visible change:** because each Tài Bạch host's solo opening has a SCOPE-1 alternative, released readings such as `tu_vi:1` now also show the "undetermined" note on co-host charts (disclosed in the release records).
> - **Local checks on the merged release branches:** `buildV3Release --check`, `check-star-ledger`, freeze/validate-research PASS; frontend `ChartReadings.http` 67/67 on the #413 merge. Backend full-suite failures are the pre-existing ones listed in the previous block. Hosted CI, Docker and deployment were not run.
> - **Open owner decisions blocking Tài Bạch:** D-1, D-3, D-8, 空亡/空劫 identities, CO-1, EX-1, source variants 未/末 and 生/同, D-5 S3 (VCD borrowing). None adopted.

> **PREVIOUS STATUS — 2026-11-06, `main` `7a96bc40` (after #387–#410). Every number below was measured from the committed artifacts on that SHA, not carried over from earlier banners.**
> - **V3 release artifact** ([`v3-release.v1.json`](../../backend/src/knowledge/v3Release/v3-release.v1.json), re-derived with `buildV3Release.mjs --check`): **35 RELEASED / 43 registered candidates, 8 WITHHELD.**
>   - `M3:menh:thien_dong:04a` (Thiên Đồng × Mệnh): approved earlier, now **held by the `V3_PUBLIC_RIGHTS_WORDING` gate** added in #387, because its public `sourceDisclosureVi` states a rights status. This withdrew a previously released reading. It returns only after its text is corrected and genuinely re-reviewed.
>   - `P2:thien_phu:tai_bach:1` (Thiên Phủ × Tài Bạch :1) is **no longer withheld**: it was rejected in review (#406), then revised (`REVISIONS-9`) and released after a fresh review of the revised digest (#409).
>   - Seven Quan Lộc batch-1 records (#387): registered, `AI_NO_DECISION`. Two of them depend on the reviewed Thất Sát + Liêm Trinh `SHOWN_TOGETHER` pair relation.
> - **Coverage (distinct major-star × function-palace cells, counted from the artifact):** **20/168 released**: 11 Mệnh cells and 9 others (Phúc Đức ×2, Thiên Di ×2, Nô Bộc, Quan Lộc, Phu Thê, Tài Bạch ×2). **11/14** Mệnh stars have a released reading; Thiên Cơ, Thái Dương and Thiên Đồng do not. The committed [cell ledger v13](../knowledge/research/v3-p2-cell-coverage-ledger-v13/README.md) reports 21 released cells and 36 released units, which is exactly the artifact plus the held `04a` (it was built before #387); use the artifact count. Ledger v12 (17 cells) is older still.
> - **Merged since the 2026-11-05 baseline (#382–#410):**
>   - Releases: #388 Thiên Đồng 04a and Thất Sát × Thiên Di :5; #397 Tham Lang, Thiên Lương and Thất Sát × Mệnh under the adopted D-8a (four units); #406 Tử Vi × Tài Bạch :1, and #409 Thiên Phủ × Tài Bạch :1 after its rejection and revision.
>   - Owner decision: **#391 adopted D-8a** (`M3-DFR-D8A/1`, S1 + S2). Not adopted: D-8 REG, D-1/D-6 (AI proposal in #285 only), D-3, M5/M6.
>   - Supporting-star source, drafting and registration work (#382–#386, #389–#390, #392–#396, #398–#399, #401, #403 and #404, plus the 79-identity backlog index #402; #407 supporting revision workflow and release-validation fix, #408 natal Văn Tinh and #410 Thiên Tài and Giải Thần, all WITHHELD). The supporting-star registry now holds **39 WITHHELD records and 0 released**. General major-star knowledge is **1/14 released**; legacy contextual **0/161**.
>   - Quan Lộc units packets and relation (#387, all withheld), Tài Bạch host-pattern inventory (#400, research only), longest-first test scheduling (#405).
> - **Open PRs:** none other than the documentation PR that carries this block, at the time of writing. Recompute the counts from the artifact after any later release.
> - **Local test state:** backend, 326 test files run one by one on `main` `7a96bc40` plus the test fixes of the docs PR: 313 pass and 13 fail. Five need the owner's git signing key because they create throwaway repositories (`knowledgeProjectionTrust`, `knowledgeProjectionV2`, `knowledgeProjectionV2Supporting`, `conditionalFoundation.integration`, `knowledgeProjectOperations.integration`). `domainDecisionRecords.integration` and `p2TravelCohortPreparation` fail on this Windows checkout (the first appears to be CRLF with `core.autocrlf=true`, not confirmed; the second asserts file mode 0600 and gets 0666), and `supportingPairProposal` needs symlink privilege. `starRuntimePackaging` and `v3PublicGateway` fail on Docker image packaging: the D-8a adoption record is missing from the image `COPY` list (a deployment blocker; Docker is DEFERRED and not touched). `unifiedEvidence`, `unifiedEvidenceV2` and `unifiedEvidenceV2Regression` pin a private M3 relation census (608 relations, 339 components) that grew to 617 and 333 with the Quan Lộc registrations; they need an independent re-pin. Frontend: 86 files and 1,318 tests pass (one file, `SupportingCohortC`, failed once under full-suite load and passes alone), lint is clean. `TUVI_INTERPRETATION_ROADMAP_V3.md` and similar frozen-research inputs are hash-pinned by the M6/unified-evidence tests, so edit them only through a successor packet. Hosted CI did not run
> - **Not verified / not done:** hosted CI is unavailable (local checks only); Docker and deployment are DEFERRED; the T1 brightness page images and the 04a text correction are outstanding; no public formation, synthesis or temporal prose exists.
> - Older banners below are dated history. Where they disagree with this block, this block governs.

> **HISTORICAL (superseded 2026-11-06) STATUS — 2026-11-05, base `main` `674313a2` (after #381) plus branch `claude/menh-p0-withheld`:**
> - **Verified post-#381 baseline (`674313a2`):** V3 **28 RELEASED / 30**, 2 WITHHELD (`M3:menh:thien_dong:04a`, `P2:that_sat:thien_di:5`, both `AI_NO_DECISION`); **8/14** Mệnh stars; **14/168** cells; [ledger v10](../knowledge/research/v3-p2-cell-coverage-ledger-v10/README.md).
> - **This branch (merging publishes):** both withheld units were genuinely reviewed: rejected once on served-text defects, revised (`REVISIONS-7.json`), then approved by fresh independent `claude-opus-editorial` sessions ([release record](../engineering/release-preparation/menh-p0-withheld/RELEASE_RECORD.md)). Result: **30/30 RELEASED**, none withheld; **9/14** Mệnh stars (Thiên Đồng added); **16/168** cells (adds `menh:thien_dong`, `thien_di:that_sat`); [ledger v11](../knowledge/research/v3-p2-cell-coverage-ledger-v11/README.md).
> - **Remaining five Mệnh stars** (Thiên Cơ, Thái Dương, Tham Lang, Thiên Lương, Thất Sát): **0 VERIFIED Mệnh units**; every candidate needs an owner domain decision that is not adopted (0 adopted; adoption pins empty). Single-decision unlocks: **D-8a** (Tham Lang `05a`, Thiên Lương `02`/`07a`, Thất Sát `19`), **D-8 REG** (Thiên Cơ `03a`/`03c`, Thiên Lương `04`, Thất Sát `04`), **D-1** (Tham Lang `10`). See [next-cohort assessment](../knowledge/research/v3-m3-menh-next-cohort-assessment/README.md). No decision is simulated or adopted here.
> - Older checkpoints below (23/30, 28/30, 12/168, 14/168, 6/14, 8/14) are historical.

> **HISTORICAL (superseded 2026-11-05) CANONICAL STATUS — 2026-11-04, `main` `f961e5fd` after #373–#377:** V3 has **23 RELEASED / 30 registered candidates, seven WITHHELD** (six pre-existing Mệnh successors, one **newly registered** Thất Sát×Thiên Di :5). Distinct major-star×functional-palace cells **12/168 RELEASED** and **6/14 Mệnh stars** with a public contextual unit. General star knowledge **1/14 major, 0/12 supporting RELEASED**. The frozen [P2 ledger v9](../knowledge/research/v3-p2-cell-coverage-ledger-v9/summary.generated.json) reports **27/168 authored-or-better** at its research checkpoint: 12 RELEASED cells, two VERIFIED-only, 13 COMPILED-only, one SOURCE_LIMITED, 140 NO_UNIT. It predates the one new registered candidate but the cell release count has not changed.
>
> **Merged PR delta:** #373 **canonically registered** exactly `P2:that_sat:thien_di:5`, still WITHHELD/AI_NO_DECISION, with private Claude current-digest handoff. Other prepared P2 candidates `that_sat:thien_di:2`, `thai_am:phu_mau:5` and `cu_mon:dien_trach:3` remain unregistered. #374 added source/identity and placement checks for **Hình, Diêu/Riêu, Đào Hoa, Hồng Loan, Hỷ** without new formula/default. #377 authored **five PRIVATE drafts** (Hình, Diêu, Hỷ with bounded retained original-text cores; Đào/Hồng SOURCE_LIMITED), **zero** new canonical supporting records or public meanings. #376 prepared **registered canonical Văn Xương/Khúc editorial intake**, without a genuine eligible reviewer run or publication. #281's Lưu Hà default decision remains merged.
>
> **Latest work allocation:** Codex 1 follows through on five-star source gaps and narrow supportable additive registration; Codex 2 works on disjoint supporting records, including source-ready Xương/Khúc actual registered editorial intake. Claude continues 14 major stars at Mệnh and six withheld Mệnh successor reviews. P2 outside Mệnh is queued, not finished. P3/M5/M6 new interpretive formations, tam-phương and synthesis, temporal prose, M0/M1, Docker/deployment and hosted CI remain deferred. [Active roadmap](MASTER_ROADMAP.md#4-active-critical-path-and-parallelism-2026-11-04-after-pr-377).

> **ACTIVE DATA-FIRST ROADMAP (Owner direction, 2026-11-04, main dded4b46):** Finish 14 main-star Mệnh evidence/reviews (Claude), other 11 functional palaces with source-stated single/double/vô-chính-diệu patterns (Codex), and supporting-star placement/general meaning foundations (Codex, isolated branch) **before** new tam phương tứ chính, cross-palace combinations, 63-formation interpretation or whole-chart synthesis. Directly sourced cohost clauses inside a star's own entry remain P2; inferred interactions belong to later P3. See [MASTER_ROADMAP §2](MASTER_ROADMAP.md#2-priority-classes-active-data-first-sequence-2026-11-04) and [§4](MASTER_ROADMAP.md#4-active-critical-path-and-parallelism-2026-11-04). This scheduling update overrides older P3/P4-next assignments but does not change source, editorial, review, release, privacy, domain-decision or deferred-Docker rules.
>
> **Current canonical evidence (2026-11-04):** V3 **29 records: 23 RELEASED, six WITHHELD (zero eligible AI decisions for those six)**; **6/14 released Mệnh stars**, plus **3 star cells VERIFIED but withheld**; **12/168 released major-star × palace cells**, **6/154 outside Mệnh**. General major-star knowledge **1/14 RELEASED**; supporting-star V1 **12 prepared, 0/12 RELEASED**. Supporting-source/placement verification is PARTIAL; do not equate the roughly 79 supporting placements with 79 approved star meanings. The 168-cell and 39 global host-pattern signature denominators measure different things. Earlier sections below remain dated audit records.
>
> **Active work boundaries:** Claude continues six historical-review/editorial blockers and the remaining Mệnh stars. Codex prioritizes Thái Âm × Phụ Mẫu :5, Cự Môn × Điền Trạch :3, further compiled non-Mệnh cells, then source-grounded supporting V1 and its next cohorts (Khôi/Việt pair, D-3-gated Tứ Hóa, etc.). P3/M5/M6 expansion is paused until its concrete members and P2 claims are source-supported and reviewable. Do not edit frozen research, grant missing authorizations or publish withheld units to manufacture progress.

> Merge reconciliation (2026-11-03): main `53c35571` plus research `8662dfb1` registers 29 records: 23 existing RELEASED and six WITHHELD (five Wave 2f units plus Thiên Đồng04a). No decision or released content digest is changed. Earlier counts below are dated checkpoints.

> **Tử Vi / Thiên Phủ Mệnh verification (2026-11-02, unmerged release preparation stacked on #361):** five Wave 2f units pass source/witness verification. Second-round review transcripts match the exact current input bundles and WIP verdicts, but first-round review history/rerun rationale is unresolved. All five candidates remain WITHHELD with zero active approval decisions. Main remains **6/14 Mệnh stars, 12/168 cells, 23 released records**; this branch registers 28 total. [Audit and blockers](../engineering/release-preparation/menh-wave2f-verification/README.md), [actual-state ledger v9](../knowledge/research/v3-p2-cell-coverage-ledger-v9/README.md). Frozen v8 is an unmerged WIP snapshot, not release proof.


> **PR #360 B19D19 preparation follow-up:** official W1 images were reacquired and byte-checked; independent non-blind AI readings support the separate Hợi/Canh prose and Dậu/Canh Q&A statements. Exact source/gloss pins, a closed successor draft and male/female real-chart/API/React regressions are [recorded here](../engineering/release-preparation/b19d19-layer/README.md). Final DR-B19D19-LAYER adoption is still absent: `04a` remains ENCODABLE_PENDING_RESEARCH, not READY/VERIFIED. 04b/13b and their unresolved disclosures remain present; no coverage/release count is promoted and no frozen ledger is regenerated.

> **Remaining-palace engineering preparation (2026-11-02, base `ac22e184`):** Source-pinned drafts and real engine-cast HTTP/React regressions are prepared for Thái Âm/Phụ Mẫu :5 and Cự Môn/Điền Trạch :3. Liêm Trinh/Phúc Đức :5 was removed from this cohort after #354/#356 released it. These two unregistered proposals have no registered review or approval; **12/168 released cells and 23/23 released canonical records remain unchanged**. [Exact-digest handoff](../engineering/release-preparation/p2-palaces-cohort-1/README.md) describes bounded registration and genuine Claude review still required.


> **Historical verified checkpoint (2026-11-02, `main` `895e2102`, after PRs [#354](https://github.com/hptbee/b3_tuvi/pull/354) and [#356](https://github.com/hptbee/b3_tuvi/pull/356) merged):**
> - **Release.** Canonical `v3-release.v1.json` has **23/23 RELEASED records**, in **12/168 distinct major-star × function-palace cells** ([ledger v7](../knowledge/research/v3-p2-cell-coverage-ledger-v7/summary.generated.json)): **16 Mệnh units across 6/14 stars** and **7 non-Mệnh units across 6 cells**. Another **15 cells are COMPILED-only**, **1 SOURCE_LIMITED**, **140 NO_UNIT**. These are committed artifact facts, not deployment or whole-chart coverage.
> - **Open findings for that cell.** The released text serves internal vocabulary ("Hồ sơ giữ sắc thái MIXED của đơn vị nguồn"). The unit has no EX-1 tail exclusion while the tail attachment R-P1-1-ATT-01 is open. See the [review record](../engineering/release-preparation/p2-thien-tuong-quan-loc/REVIEW_RECORD.md). No correction path exists until owner question OD-3 is decided.
> - **Real-chart witnesses.** PR #356 added committed engine-cast positive/negative/uncertain checks and real HTTP → React component witnesses for **all 23 released records** on the test host. Reported full frontend run: **1,222/1,222 PASS**; the full backend run still reported **one Docker-image packaging test failure**, a deferred area. No clean full-suite result has been independently reproduced on merge SHA `895e2102`.
> - **Outstanding quality issue.** The current released Thiên Tướng × Quan Lộc `:5` content includes internal/editorial vocabulary and an unresolved EX-1 adverse-tail attachment. See [review record](../engineering/release-preparation/p2-thien-tuong-quan-loc/REVIEW_RECORD.md); do not silently rewrite an approved digest or infer an Owner adoption.
> - **Documentation integrity.** Ledger v7 `summary.generated.json` is authoritative for the pinned v7 observation; its `README.md` still contains copied v6 prose and must be treated as historical/mislabeled text, not regenerated in place. The V3 interpretation-phase roadmap and earlier Mệnh/research audits are hash-pinned or point-in-time evidence.

> **Historical product checkpoint (pre-#354/#356; `main` `9ed2a761` / `7a33727e`):** The artifact then contained **16/19 RELEASED** records across **7/168** cells (ledger v6). This was superseded by the 2026-11-02 23/23 checkpoint and then by the current 23/29 candidate inventory, with 12/168 released cells. Retain this historical evidence without treating it as current.

> **Current Owner directive (2026-11-02): Docker/container-image packaging, staging, deployment and packaging-only QA are DEFERRED, in addition to M0/M1.** Do not make Dockerfile/`.dockerignore`, image `COPY`/CI scope or deploy changes unless explicitly reactivated. Maintain genuine local backend/frontend/API/privacy and release integrity tests; do not suppress failing existing tests. No claim of a validated Docker image or production deployment. [Active rule](../../AGENTS.md#active-priority--docker-and-deployment-deferred-owner-directive-2026-11-02).

> **Historical release artifact on `main` `9ed2a761` (after #351–#353, before #354/#356):** 16/19 records were RELEASED across 7/168 cells. The old 15 Mệnh units, held Liêm Trinh `09`, and 20 COMPILED-only cells were accurate at that SHA, **not at current `main`**. See the current 2026-11-04 release artifact and the historical frozen ledger notes above.

**Status:** canonical current-status owner for Tử Vi.

> **Active execution directive (2026-11-01): M0 and M1 are DEFERRED and must not block future implementation, domain activation, merges or a scoped V3 release.** Owner keys, signatures, OA-0/OA-1, attestation revision 3.1 and hosted GitHub Actions are not current project requirements. Follow [AGENTS.md](../../AGENTS.md#active-roadmap-priority--m0m1-skipped-owner-directive-2026-11-01) and the active path in [MASTER_ROADMAP.md](MASTER_ROADMAP.md#4-active-critical-path-and-parallelism-2026-11-01). Measurements and historical QA below remain truthful for their original SHAs; `DEFERRED` does not mean PASS. The decision-record runtime is implemented and tested in the accompanying change; canonical pins remain empty and default loading stays closed. See [M3 runtime](../engineering/M3_DOMAIN_CONTRACT_RUNTIME.md#future-d-8--d-8a-adoption-no-signing) for accepted-base wiring and future adoption. No domain decision or new V3 record is adopted or published by this directive.

It replaces the status role of [TUVI_ACTIVE_ROADMAP.md](TUVI_ACTIVE_ROADMAP.md), which is kept as a dated snapshot.

> **Historical product baseline (2026-11-01, `e55e0d5b`):** #342–#348 had 7/10 released records across 2/168 cells and 1/14 Mệnh stars. This is a historical checkpoint, superseded by the 2026-11-02 23/23 record snapshot and the 2026-11-04 23/29 candidate inventory (12/168 released cells). Contract `/2` remains the currently served public contract; formations/synthesis and temporal prose remain withheld. The engineering snapshot at that SHA is retained for reproduction, not treated as live coverage.

**Historical rebaseline:** `main` `351d146acf614fba0ffb4a1d1d5e8e48bbd330b0` (2026-10-31, after #334). There were no open PRs at that time. The current post-merge baseline is recorded above.

**Evidence:** [STATUS_REBASELINE_2026-11](../engineering/audits/STATUS_REBASELINE_2026-11.md) gives the evidence for each claim and the commands run on this baseline.

**Earlier baselines:**
- `26a84933` (2026-10-29), with review corrections at `3f9f01a4` ([cleanup report §6](../engineering/audits/DOCUMENTATION_CLEANUP_REPORT.md#6-independent-review-and-reconciliation)).

**Exclusions:** Numerology is excluded. Plans and priorities live in [MASTER_ROADMAP.md](MASTER_ROADMAP.md); phase acceptance criteria live in [TUVI_INTERPRETATION_ROADMAP_V3.md](TUVI_INTERPRETATION_ROADMAP_V3.md). That file is hash-pinned by 8 files in 6 V3 research packets and is never edited.

**Rules:**
- A status changes only on evidence: merged code on `main`, a test run, a committed release artifact or ledger, or an authentic owner record.
- Merged code ≠ verified ≠ adopted ≠ released ≠ classically correct.
- Private, unwired engineering is not product behaviour.
- AI review is not expert verification.
- Simulated authority is not adoption.

## Status codes

### Historical product integration and P3/P4 engineering checkpoint (#355/#357, before the #354 release)

Tested main base `7a33727e5da801faa4c461a595303c116eedf7bf`; implementation `9222038f520271633ce1833b19f586f09a83852b`. After validation, rebased to `93e34afd9b11d0c01a0943376accca998ad153fa` on latest main `70b3d932b482ca0df4cb62f2f111773a5edbd2bf` (documentation-only update). `git diff --exit-code 9222038f 93e34afd -- backend frontend` is empty: every tested executable and test byte is identical. Windows / Node 22.23.2. The committed artifact remains **16/19 RELEASED**, across **7/168 cells / 6/14 Mệnh stars**. No content, source identity, digest, approval, release artifact or matching rule changes.

- Actual mounted HTTP → strict `/2` client → Workspace/shared inspector now has literal real-chart witnesses for **all 16 released records**. Coverage includes ordered multiple matches, negative/near-miss, contested/convention siblings, uncertain calendar, complete paragraphs/conditions/exclusions/cautions/disclosures, private-ID/name isolation and one shared chart request. Expectations are engineering/source-scoped regressions, not independent classical oracles.
- Product change: released-palace navigation exposes existing eligible readings without an encyclopedia fallback or a synthesized verdict. Temporal context shows its calculation profile; natal comparison is collapsed, resets on changed period and remains explicitly separate from temporal prediction. Ref001 age 12 gives no released natal reference at its focused palace; age 63 maps to Thiên Di and can optionally show the actual released natal reading. Uncertain-calendar period placement is blocked. Clearing restores keyboard focus.
- Focused backend: `node --test` on `v3WaveRelease.integration`, `v3PublicGateway`, `productChartReadings`, `domainDecisionRecords.integration` and the three `unifiedEvidenceV2*` files: **88/88, exit 0**. Previous Windows/domain and Unified Evidence failures were not reproduced; no backend fix inferred. Focused frontend: **37/37**, then strengthened HTTP/temporal file **26/26**, exit 0. The expanded test host used an ignored `maxRequests` option; correcting it to the existing `limit` option affects only the loopback fixture, never production rate limits.
- Final registered backend product sweep: **284/284 files PASS** across two nonoverlapping runs (the seven focused files above, then the remaining 277), using the canonical registry/exported pool with four workers and canonical serial-test isolation. Only `starRuntimePackaging.test.mjs` is **NOT RUN — DEFERRED**; its registration/assertions are untouched. Remaining 277 files ran under c8; unchanged coverage-floor check passes at **95.99% lines / 91.01% branches**, and the migration syntax check passes. This is not a claim that the canonical 285-file `npm run test:ci` including packaging ran. Synthetic Git-fixture signing was disabled by process-scoped test config only; real repository/global configuration is unchanged.
- `npm run test:ci --prefix frontend -- --maxWorkers=1 --minWorkers=1`: **69 files / 1,208 tests PASS**, exit 0, **98.55% lines / 92.44% branches**. One full frontend run, without concurrent backend work. Higher parallelism was not retested; no deadline or assertion was relaxed. All full-run code/test bytes are preserved by the rebase; no full suite repeated for the docs-only main update.
- Three release builders `--check`, release-ledger validator, freeze check and research validator: **exit 0**, zero missing/changed pins or integrity problems. Existing HTTP/build isolation security script: **7/7**, exit 0. Frontend lint/build and documentation tests/links: **exit 0**.
- Independent read-only code/security review of merged runtime changes `e55e0d5b..7a33727e`, public boundaries and the current diff found no confirmed HIGH/MEDIUM issue or unnecessary residue. It inspected code and focused logs; the parent executed the suites. No browser E2E was added: HTTP/component checks cover the changed behavior. Docker/packaging-only QA, deployment, hosted CI and M0/M1 remain **DEFERRED**, not PASS; their files/tests are preserved.
- **P3 prose remains WITHHELD.** `D2-FORMATION-AUTHORITY/v1` is not adopted; M5 structural applicability is not interpretation authority. `D4-SYNTHESIS-METHOD/v1` alone would authorize no prose: a selected claim still needs the entailment successor contract and per-claim digest-bound editorial/release review. `D5-VCD-BORROWING/v1` is needed only for a borrowing-dependent feature. Existing M5/M6 Successor/Unified Evidence V2 remain private; no new adapter is introduced.
- **P4 prose remains WITHHELD.** T01 is `SCOPE_APPROVED_CONTRACT_PENDING`, with execution `NONE`. Claude handoff: resolve the selected clause's source-family/result identity (E-6 / D-T01-4), operand decisiveness (E-3b) and relevant Tết/Lập Xuân boundary choice (E-4b), then obtain actual review/release authority. Calculated Đại/Tiểu hạn positions and natal context do not supply this authority.
- Next smallest prose deliverable: Claude selects one exact source-supported formation or unit-cited palace claim and supplies its scoped entailment/domain/review/release requirements. Until then, continue genuinely reviewed P2 cohorts and the existing safe navigation/calculation behavior; do not construct speculative synthesis/temporal infrastructure.

### Last full QA checkpoint (#349, before the #351–#353 release cohorts), 2026-11-01

**Historical QA evidence only.** The full PASS stated below was obtained on #349's tested code before the later merged release changes. Do not attribute it to executable `9ed2a761` or the documentation-only `7a33727e` commit. #351–#353 had relevant focused tests, but no clean full integrated-suite verification on the final merge SHA is recorded. Docker/packaging checks remain DEFERRED.

Main baseline `e55e0d5bb675a1c6e6203bbf03d0352f6528678b`; final code fix `0e788f5d299adec19c25268705810bc0b8b6e61b`. Windows / Node 22.23.2. Changes are proposed in [PR #349](https://github.com/hptbee/b3_tuvi/pull/349), not deployed or published by QA.

- `npm run test:ci --prefix backend` (`TEST_JOBS=4`), final run on `0e788f5d`: **exit 0, 285/285 registered files PASS**; unchanged floors hold at **96.09% lines / 91.04% branches**. Initial run on `3e1e7dbe` exited 1: 273 files passed, one stale 741-vs-766 compatibility assertion failed, 11 files were not completed, and floor validation was not run. The final canonical run replaces that incomplete attempt, without removing assertions.
- `npm run test:ci --prefix frontend -- --maxWorkers=1 --minWorkers=1`: **exit 0, 69 files / 1,183 tests**, on `3e1e7dbe`, without a concurrent full backend run. After the later private-ID guard change, `npm run test --prefix frontend -- src/tuvi/v3PublicInterpretations.test.js src/components/ChartReadings.http.integration.test.jsx src/components/ReleasedV3Readings.test.jsx src/components/M2VuKhucPresentation.integration.test.jsx`: **exit 0, 25/25** with final frontend bytes at `0e788f5d`; the entire frontend suite was not repeated for that narrow guard change.
- `node --test frontend/scripts/v3-preview-security.mjs`: **exit 0, 7/7**. Original run: exit 1, 5/6. The reported malformed Windows `/@fs` target returned HTML fallback, not private source; case variants of `/src/preview/p5Registry.js` did expose private JavaScript. Final normalization/root-relative checks reject both paths and adversarial aliases while preserving public modules and production graph isolation.
- `node --test backend/test/domainDecisionRecords.integration.test.mjs`: **exit 0, 25/25** with inherited Windows/Git settings; reported intermittent failures were not reproduced. Synthetic commits remain unsigned; actual repository/global Git configuration and authority records are unchanged. Focused publication/API/compatibility checks pass **27/27**; `node --test backend/test/unifiedEvidenceV2.test.mjs backend/test/unifiedEvidenceV2Regression.test.mjs backend/test/unifiedEvidenceV2V1Compat.test.mjs` passes **37/37**.
- Confirmed fixes: Windows private-source disclosure; `P2M3:`/`M3:` text-guard gaps (synthetic mutation, no observed current release leak); exactly two missing research-blob pins; stale private counts/checkpoints after 25 Thiên Đồng units. The original regression fixture is unchanged. Its nine unaffected calculation/calendar/M5/legacy hashes remain enforced alongside the new accepted-main engineering checkpoint. No domain oracle or publication grant is inferred.
- `node backend/scripts/buildStarRelease.mjs --check`, `node backend/scripts/buildContextualRelease.mjs --check`, `node backend/scripts/buildV3Release.mjs --check`, and `node scripts/release/check-star-ledger.mjs`: **all exit 0**. Real engine-cast HTTP → React tests cover all seven released records, multiple matches, contested/convention siblings, negative/calendar cases, complete cautions/disclosures, privacy and shared requests. Public formation/synthesis/temporal prose remains withheld.
- `node scripts/research/freeze-research.mjs --check` and `node scripts/research/validate-research.mjs`: **exit 0**, no additions pending, no changed existing pins, no mismatches, no unauthorized overrides or integrity problems. Initially two missing pins failed these checks; only exact hashes of existing main blobs were appended. Frozen research/editorial/release files and approved digests are unchanged.
- `npm run lint --prefix frontend`, `npm run build --prefix frontend`, `node scripts/check-doc-links.test.mjs`, `node scripts/check-doc-links.mjs`, snapshot reproduction and `git diff --check`: **exit 0**. Browser E2E not run: this risk is exercised by real HTTP and component tests. Hosted checks/M0/M1 remain deferred.
- Fresh independent review: all confirmed HIGH/MEDIUM findings closed in the proposed fixes; no remaining confirmed integration blocker. Next work is the next genuinely reviewed Mệnh cohort, preserving `/2` filtering and public/private isolation. Source authentication, classical correctness and production deployment are not certified by this engineering QA.

### Historical post-merge local QA (#346), 2026-11-01

Tested main `77d177701838a17403b82dc969936e7708c8481b`, with test/config corrections at `a69ca5fbe78fcbf81a8ad8472371a46a9b6a3d87`; production bytes unchanged. Node 22.23.2, Windows. [Draft #346](https://github.com/hptbee/b3_tuvi/pull/346).

- Backend: `npm run test:ci --prefix backend`, `TEST_JOBS=4`, **284/284 registered files PASS**, coverage floors hold (lines 96.08%, branches 91.05%). Synthetic Git fixtures use a process-scoped unsigned test configuration; actual repository/global settings unchanged. The reported domain-decision failures were not reproduced: focused **25/25 PASS**, also passed in the full run.
- Frontend: `npm run test:ci --prefix frontend` with two workers: **1,166 PASS / 2 FAIL** across 68 files. Both failures were internal preview waits during simultaneous backend work; unchanged focused reruns pass (**4/4** temporal, **1/1** whole-chart). This is **not a clean full-suite PASS**. Initial unbounded run: 27 failures, 7 skipped. No assertions or deadlines relaxed.
- Canonical committed release → real chart/API → Workspace/shared inspector passes; both co-host alternatives, negative and uncertain-calendar cases pass the existing M2 presentation/gateway checks. All three release builders `--check`, frontend lint/build, targeted bundle-isolation markers, doc-link tests/check and diff check PASS. Browser E2E not run: no demonstrated browser-only change.
- Fresh independent engineering/security review: stale zero-release assertions fixed (R001); no confirmed runtime HIGH/MEDIUM finding. Formation/synthesis outputs remain withheld; period context remains explicitly natal.
- **Remaining MEDIUM R002 / overall QA INCOMPLETE:** research validation fails for eight unpinned files introduced by #343 under `v3-p2-cell-coverage-ledger-v2`. Read-only freezer check: `wouldAdd:8`, `changedExisting:0`, pin mismatches and unauthorized overrides 0. Automatic approval review denied the hash-only manifest repair as outside authorization; no manifest/research bytes changed. Preserve the packet's historical pre-#345 release snapshot rather than regenerating it.
- Issue #332 closed: #334's correction is in main, readiness reports `APPLIED` with no problems, and **26/26** focused EOL tests pass. This is separate from R002.

| Code | Meaning |
| --- | --- |
| `DONE` | Implemented and verified by tests or an independent oracle for its stated scope |
| `PARTIAL` | Implemented for part of the scope, or verified only partly |
| `PRIVATE` | Implemented and tested, but unwired: no route, no publication, and authority closed |
| `NOT_STARTED` | No implementation |
| `BLOCKED` | Cannot advance without a named decision, source or fix |
| `UNVERIFIED` | Implemented, but no independent evidence of correctness |

## 1. Headline facts

### Public interpretation

**Committed `main` `0c562209`, 2026-11-07; artifact RELEASED and runtime authorization are distinct.** A reading must also match an evaluable real server-cast chart; neither status is a whole-palace synthesis or production deployment.

| Scope | Artifact release | Effective runtime / limitation |
| --- | --- | --- |
| General major-star knowledge | **1/14** RELEASED (`tu_vi`) | 13 WITHHELD; independent from contextual V3 |
| General supporting-star knowledge | **37/51** RELEASED | 14 WITHHELD; 28 of 79 identities unregistered |
| Legacy contextual V2 | **0/161** | Not V3 |
| **V3 contextual units** | **45/59 RELEASED, 14 WITHHELD** | **44 currently authorized**, excluding declared Thiên Cơ 03a |
| **V3 main-star × functional-palace cells** | **23/168** | **22/168** currently authorized |
| **Mệnh stars with V3 units** | **11/14** | **10/14** currently authorized; Thiên Cơ 03a pending trusted D-8 activation |
| Public formation / synthesis / temporal prose | **0 / 0 / 0** | Existing private geometry is not public interpretation |

Mệnh has **27 artifact-released units in 11 cells** (26 in 10 authorized cells). Non-Mệnh: **18 units / 12 cells**: Tài Bạch ten units/five cells; Phúc Đức three/two; Thiên Di two/two; Nô Bộc, Quan Lộc and Phu Thê one each. **7/12** functional palaces are represented; Phụ Mẫu, Huynh Đệ, Tử Tức, Tật Ách and Điền Trạch have no RELEASED V3 cell. The #421 historical Tài Bạch mapping reports **7/39 global host configurations** served, not 39 completed readings.

The **14 V3 WITHHELD** remain five Phá Quân × Mệnh and one Thất Sát × Mệnh under OD-PP-1 (#419/#429), Thiên Đồng × Mệnh 04a (`V3_PUBLIC_RIGHTS_WORDING`) and seven Quan Lộc (`AI_NO_DECISION`). Artifact Mệnh gaps are **Thái Dương, Thiên Đồng, Thất Sát**; runtime also lacks Thiên Cơ until #430 is selected in the trusted base.

### Recorded AI review decisions

- V3: **45 RELEASED, 14 WITHHELD**. #431's Thiên Cơ 03a has a newly reviewed digest but is not authorized at the old runtime base. #430 owner adoption does not itself change the runtime pin.
- Supporting: **37 RELEASED, 14 WITHHELD**: `thien_tai`, `giai_than`, `thai_tue`, `quan_phu_f9`, `thieu_am`, `tuong_quan`, `dau_quan`, `pha_toai`, `thien_quan`, `phuong_cac`, `long_tri`, `thien_phuc`, **`thien_khong`**, **`dao_hoa`**. The last two (#432) have source intake but no eligible editorial approval/public release.
- General major-star knowledge: only `tu_vi` is released. Editorial review and release permission do not prove original-source authentication, rights or expert validation.

### Reviewers

- Two Claude profiles are registered in `docs/knowledge/releases/ai-reviewers.json`: `claude-opus-editorial` and `claude-fable-escalation`.
- **No** human reviewer is registered (`authorized-reviewers.json` is empty).
- No content is expert-verified.

### Owner decisions and authority

**Data-first scheduling:** M0/M1/signing and routine hosted CI/Docker/deployment are deferred as mandatory prerequisites, but genuine source, exact-digest editorial, rights, policy/3, privacy and owner-decision gates remain in force.

| Scope | State on current main |
| --- | --- |
| D-8a (`M3-DFR-D8A/1`, S1/S2) | **ADOPTED** #391, active at current accepted runtime base |
| **D-8 (`M3-DFR-D8/1`, S1/S2)** | **ADOPTED on main** #430; **NOT YET ACTIVE** at `V3_DOMAIN_AUTHORITY_BASE=b2fe16ff`. S3 not adopted; Thiên Cơ 03a released in artifact but unserved. |
| OD-PP-1 | **APPLIED** #419; six Mệnh readings remain withdrawn, #429 successors research-only |
| D-1/D-6, D-3, D-5 S3 and other scoped source/host conditions | **NOT ADOPTED**, unless specifically established in their own record |
| Source authentication and rights | No broad clearance from a PR merge or an AI editorial approval |
| M0/M1/signing, mandatory hosted CI and deployment work | **OWNER-DEFERRED**, not technical PASS |

### CI, runtime and packaging

- **Latest exact-main run:** [Actions #42365073568](https://github.com/hptbee/b3_tuvi/actions/runs/42365073568) was `in_progress` when inspected at `0c562209`; there were also failed/cancelled predecessor runs. **Do not assert hosted CI is disabled or green.**
- **#433 packaging:** reported strict-TLS Docker build, five exact D-8a cohort inputs included, 95/95 image smoke/privacy checks at its tested SHA. A Git-less image correctly keeps decision-dependent V3 records unauthorized (34 records there); no deployment claimed. Owner routine deployment deferral remains.
- **Full-suite:** no clean complete backend/frontend acceptance for the exact merged-main commit was verified. Local and hosted tests from other PR SHAs stay attributable only to those SHAs.
- **Required next QA:** choose accepted post-#430 runtime base in a separately reviewed change; prove Thiên Cơ + Thiên Lương share Mệnh Thìn/Tuất positive, nonmatch, uncertainty, public privacy and HTTP→React. Preserve null/private result fail-closed conditions and exact digest/ledger checks.

### Historical local test evidence

Older #349/#346/#414 local suites and reports are dated checkpoints; they do not certify the new `main`. The historical blocks above preserve their results.

## 2. Feature matrix

| ID | Feature | Status | Implemented | Verified by | Missing / defects | Decisions | Next action |
|---|---|---|---|---|---|---|---|
| F-01 | Calendar (solar→lunar, leap month) | `DONE` (scoped) | 1960-01-01..2199-12-31, UTC+7 (`backend/src/calendar/b3Calendar.js`, `b3Range.js`) | External DE441 sweep; published Tết and leap months; AstroPixels; HKO | 37 uncertain spans (1,139 days) are disclosed, not resolved | OD-CAL (AI-recorded) | — |
| F-02 | Calendar-certainty propagation | `DONE` (guards) | The public overlay is `b3.time-overlay/2` with `natalCalendar` (`timeEngine.js:11,17-18`). Modern Đại/Tiểu hạn are blocked on `BOUNDARY_UNCERTAIN` (`modernMajor.js:99`, `modernMinor.js:45`). T01 readiness needs `COMPUTED` (`temporalClauseReadiness.js:12`). The V3 gateway returns `not_evaluable` unless `COMPUTED` (`v3Runtime.js:43`). | `backend/test/calendarSafety.test.mjs`; contract `PUBLIC_API_CONTRACT_V1.md:370-384` (#270) | The uncertainty itself is disclosed, not resolved. The overlay matches `BOUNDARY_UNCERTAIN` exactly; the gateway uses `!== 'COMPUTED'`. | — | — |
| F-03 | Mệnh/Thân, 12 palaces, Cục | `DONE` (formula) / `UNVERIFIED` (expert) | `backend/src/engine/tuviRules.mjs:44-108` | Rule re-implementation (same authorship); Ref001 is self-consistency only | No expert golden chart | OD-CHART | — |
| F-04 | 14 major-star placement | `PARTIAL` | `tuviRules.mjs:119-125` | Independent placement oracle 96/97 (`docs/knowledge/research/v3-f01-source-closure/README.md`) | Thiên Quý source-ambiguous | — | Close F-01 |
| F-05 | Supporting-star placements and identities (79 catalog supporting stars) | `PARTIAL` | `tuviRules.mjs`, source-pinned independent placement and identity fixtures | #282 17-star source oracle; #281 merged Lưu Hà default plus legacy profile; #369 extra Trù/Hình/Diêu/Y axes; #371 missing-star and variant controls; **#374 five-star source/identity/placement tests** | Thiên Vu, Thiên Nguyệt, Âm Sát still absent; Canh Khôi/Việt, Thiên Quý, Không identities disputed. #369/#371/#374 changed **no placement formula**. | Lưu Hà product default adopted; other school variants pending | Support data-first cohorts |
| F-06 | Brightness | `BLOCKED` | `backend/src/data/starStatus.json` (22 rows); inert D-1/D-6 evaluator (#292) | Majors match Tân Biên in 168/168 cells; 168-cell source matrix (#285) | Profile `unapproved`; decision not adopted | **D-1, D-6** (AI-recommended) | Owner |
| F-07 | Tứ Hóa (year stem) | `BLOCKED` | `backend/src/data/tuHoaMap.json`; inert complete-profile registry (#291) | 40-cell source matrix | No default change | **D-3** (`OD_D3_TUHOA_DECISION.md:7`: no adoption) | Owner |
| F-08 | School variants | `PARTIAL` | 2 of 9 keys change output | — | 7 keys descriptive only | D-3 | — |
| F-09 | Modern Đại hạn / Tiểu hạn | `DONE` (structural, opt-in) | `backend/src/time/modernMajor.js`, `modernMinor.js` | 336 periods, 2,880 allocations; calendar gate (F-02) | — | — | — |
| F-10 | Classical Đại hạn | `UNVERIFIED` (internal) | `backend/src/time/classicalMajor.js` | 180 AI-derived cases | Profile not adopted | D-7 | — |
| F-11 | Annual Thiên Đức / Nguyệt Đức | `VERIFIED_CORRECT` (page-verified) | `backend/src/time/thienDuc.js` | `nguyetDucSourceVerification.test.mjs` | The Ming print (内閣文庫 子060-0001, 卷三 frame 79) reads 月德星從子上起子, so the code is faithful. A modern 巳 start is recorded as an unverified variant (`docs/knowledge/research/m4-annual-nguyet-duc-verification/VERIFICATION.json`). | Another school needs an owner decision | — |
| F-12 | Lưu niên, lưu tinh, lưu Tứ Hóa, nguyệt hạn | `BLOCKED` / `NOT_STARTED` | blocked in `backend/src/time/timeEngine.js`; nguyệt hạn absent | — | — | D-7 | — |
| F-13 | Cách cục matching (63) | `PARTIAL` (structural) | `backend/src/data/formulaV1.mjs`, `/api/combinations`; fails closed on inconsistent formation facts (#284) | Geometry tests | Research decisions: 14 AI_ACCEPTED, 39 PASSAGE_NOT_LOCATED, 9 CONFLICT, 1 UNRESOLVED. 0 expert-verified. | **D-2** | M5 |
| F-14 | Formation interpretation | `PRIVATE` / `BLOCKED` | Legacy P3: 8 rules, every APPLIES forced to UNRESOLVED (`p3Runtime.js:111-112`). New `formationsV3` engine: 7 definitions FD-01..06 and FD-P58 (`semantics/formationsV3/definitions.js:69-185`, #308). Unwired P3 adapter `m5P3Adapter/` (#310, #311, #314; witnesses #315). | 13 real-chart witnesses; 8,064 cohort outcomes with 0 disagreements (`m5P3RealWitnesses.test.mjs`; recorded in `M5_P3_ADAPTER_HANDOFF.md:155-166`) | No interpretation units. FD-03 and FD-05 have no real-chart positive. | D-2 (recommended, not adopted) | M5 |
| F-15 | Star interactions (tam phương tứ chính, giáp, xung, hội) | `PARTIAL`: geometry `DONE`, interpretive evaluator `NOT_STARTED` | Relation geometry for every palace (`backend/src/interpretation/pipeline.js:133-138`). V3 P3 projections are `REFERENCE_ONLY` (`p3Runtime.js:98-100`). | tests | No interpretive interaction evaluator | — | M5 |
| F-16 | General 14 major-star knowledge | `PARTIAL` (1/14 RELEASED) | Only `tu_vi` RELEASED in `star-release.v2.json` | Committed artifact at `0c562209` | 13 WITHHELD; general knowledge is not contextual P2 | Editorial/source gates | Review eligible records individually |
| F-17 | General supporting-star knowledge | `PARTIAL` (**37/51 RELEASED**) | 51/79 registered; 37 RELEASED, 14 WITHHELD; #432 added Thiên Không, Đào Hoa only as WITHHELD | `supporting-star-release.v1.json` at `0c562209` | 28 unregistered; no invented pair-derived meanings | Exact source/review/rights | Triage 14 held and 28 unregistered |
| F-18 | Contextual star-in-palace V2 (161) | `BLOCKED` | `backend/src/knowledge/contextualRelease/` | — | 0/161 reviewed | — | Superseded in priority by V3 |
| F-19 | V3 contextual major-star × functional-palace readings | `PARTIAL`: **45/59 RELEASED artifact**, 14 WITHHELD, **23/168 cells**; runtime **44/22** | 27 Mệnh artifact units/11 cells, 18 non-Mệnh/12; 10 Tài Bạch units/five cells | V3 release JSON, #430/#431, `v3Runtime.js` pin `b2fe16ff` | Thiên Cơ 03a released but runtime-unserved; six OD-PP-1, Thiên Đồng 04a and seven Quan Lộc still held | D-8 S1/S2 adopted but not yet active in runtime; D-8 S3 and D-1/D-6/D-3 remain gated | Activate D-8 trusted base and reverify real chart→API→React; then expand source-ready units |
| F-20 | Conditional predicates | `PRIVATE` (substitutes) / `NOT_STARTED` (named) | No named `solo_host`, `day_night_birth`, `brightness_any_palace` or `vo_chinh_dieu` operator (`M3_PREDICATE_READINESS.md:14`). Gated substitutes exist: exact `host_stars`, DN-AGREE/1, D8A-SOLO, inert `d5VoChinhDieu.js`. | Tests | NEEDS_PREDICATE units return `PREDICATE_UNSUPPORTED` (9 in Wave 1, 16 in Wave 2) | D-8, D-8a, D-5 | M3 |
| F-21 | Rule E peers | `DONE` (same-palace scope); cross-registry `PRIVATE` | `interpretationV3/peers.js`, `applicability.js`; `crossWave.js` evaluates 610 handles by relation component ([benchmark](../engineering/M3_CROSS_WAVE_BENCHMARK.md)) | 496-cast partition independence | 0 pinned cross-registry relations; cross-palace semantics not explicit | — | M5 |
| F-22 | Palace synthesis and vô chính diệu | `PARTIAL` (dossier only) + `PRIVATE` evidence | `interpretationV3/palaceDossiers.js` (`method:'NONE'`). Private M6 evidence `/1` and successor `/2` (774 references); unified evidence `/1` and `/2` (`backend/private/unifiedEvidenceV2/`); inert D-2/D-4/D-5 modules (`domainContracts/d245Contracts.js`). All `method: NONE`, `WITHHELD`, unwired. | Successor verification ([audit](../engineering/audits/M6_SUCCESSOR_VERIFICATION_2026-10-31.md)) | No reading; Huynh Đệ has 0 Ref001 units | **D-4, D-5** (recommended, not adopted) | M6 |
| F-23 | Whole-chart synthesis | `PARTIAL` (dossier only) | `interpretationV3/wholeChartDossier.js`; legacy `interpretation/wholeChart.js` | Test asserts no score | No Thân cư Mệnh / Chủ Mệnh units; legacy `score: null` still at `wholeChart.js:15` | D-4 | M6 |
| F-24 | P7 T01 Lưu Thái Tuế | `BLOCKED` | `temporalCanonicalProposal.js`, `temporalClauseReadiness.js`; private Tết helper `backend/src/calendar/b3TetDate.js` (#288) | Contract verification ([M7_T01](../engineering/M7_T01_CONTRACT_VERIFICATION.md), #299); natal guard `NATAL_CALENDAR_BOUNDARY_UNCERTAIN` | Contract `PROPOSED_NOT_ADOPTED`; execution `DENIED`; Rule E integration `BLOCKED_BY_M3_M5` | T01 adoption; D-T01-1/3/3b/4 | M7 |
| F-25 | Annual Thiên Mã | `BLOCKED` | `interpretationV3/annualMa.js` (table verified by triad) | 5 tests | Profile not adopted | D-7 | — |
| F-26 | V3 public gateway | `DONE` (fail-closed) with **44 current runtime-authorized / 45 artifact-released** | `v3Runtime.js` /2 public contract; D-8a current authority, D-8 adoption merged but not yet pinned | Existing tests and direct authority pin | Thiên Cơ 03a cannot serve yet; 14 withheld never serve | Separate accepted-base selection required | Review base pin + witnesses, positive/negative/unknown chart/API/React |
| F-27 | AI narration | `NOT_STARTED` (product) | `backend/src/ai/narrator.js` unrouted; `/ask` returns ids only with `prose:null` | Tests | No provider; grounding does not check release status | — | M8 (PRI-3) |
| F-28 | Frontend chart, inspector, print / JSON export | `DONE` (structural) | `frontend/src/*` | Vitest; axe | 3 pinned axe violations (`a11y.axe.test.jsx:60-79`); `color-contrast` disabled; no PDF or image export; Vietnamese only | — | M8 |
| F-29 | HTTP API and security | `PARTIAL` | `backend/src/app.js`, `backend/src/http/hardening.js`; smoke covers contextual, V3 and supporting-star routes (`deploy/smoke.mjs:228-277`, #309) | Contract tests; `httpSecuritySmoke.integration.test.mjs` | Shared public rate-limit budget behind nginx (`app.js:28-30` `trustProxy:false`); birth data in the `/la-so` query string (`App.jsx:126-130`); open CORS | OD-CHART | M8 |
| F-30 | Release governance tooling | `PARTIAL` | `aiReleasePolicy.js`, `scripts/release/*`; inert attestation enforcer and OA-1 trust tooling (`scripts/trust/`) | Ledger 36/36; `check-star-ledger` PASS on `351d146a` | CRLF (`check-star-ledger.mjs:69`) and the `starIds[0]` binding (`:195`, `v3Revisions.js:7-29`) are **fixed**. Still open: the validator is weaker than the written rule; validators run head code (E-2 unwired); `authorizedBy` is syntax-only (F1) | M1 | M1 |
| F-31 | CI / staging / deployment | `PARTIAL / NOT VERIFIED` on current HEAD | Hosted Actions now execute; #432 CI and #433 image fixes merged | #42365073568 in progress on inspected main, recent failures; #433 image build/smoke at its own SHA | No exact-head full-suite PASS, staging or production deployment demonstrated | M0 / routine Docker/deployment Owner-DEFERRED as required milestones | Observe exact SHA CI; record outcomes, triage real regressions without weakening gates |
| F-33 | Structured analysis API (`/api/interpretations/analyze`, `/ask`) | `DONE` (structural); interpretation withheld | `backend/src/routes/interpretationRoutes.js`, `interpretation/publicAnalysis.js` (`prose:null`) | Contract tests | Legacy `score: null` (F-23) | — | — |
| F-34 | Chủ Mệnh / Chủ Thân | `DONE` (placement); interpretation `NOT_STARTED` | `tuviRules.mjs:266-272` (`chuMenhBy` variant) | `placement.tables.test.mjs:90-96` | No units | D-3 | M6 |
| F-35 | Tuần / Triệt | `DONE` (placement); interpretation `NOT_STARTED` | `tuviRules.mjs:260-264`; public `markers` | `calculationAudit.test.mjs:195-198` | Only interpretive use is the `avoid_tuan` / `avoid_triet` conditions; A-17 | — | — |
| F-36 | Thân cư palace, Tràng Sinh ring, Âm Dương thuận/nghịch lý, Mệnh–Cục relation | `DONE` (calculation); interpretation `PARTIAL` | `tuviRules.mjs:105-110,134-135`; V3 natal-relation units H-MC-01..03 and H-HOUR-01..02 | Tests | No Thân cư Mệnh units; Mệnh–Cục SAME / OVERCOME_BY have no unit | D-4 | M6 |
| F-37 | Frontend content displays (`CachCucPanel`, `StructuredAnalysis`, star views) | `DONE` (display of withheld states) | `frontend/src/components/CachCucPanel.jsx`, `StructuredAnalysis.jsx`, `tuvi/useStarKnowledge.js`, `contextualClient.js`, `v3PublicClient.js` | Vitest | These are the visible paths for any future release | — | — |
| F-38 | Research integrity / EOL correction | `DONE` for current local scope | Existing freeze manifest and R-1 overrides; no new policy | Current research validator passes; freezer wouldAdd/changedExisting/mismatches/unauthorized overrides all 0 after two exact-blob pin additions. R-1 remains APPLIED. | Historical packet snapshots retain their original inputs | OD-RESEARCH-FREEZE-EOL-01; no new decision | Preserve append-only hashes and immutable research |
| F-39 | Performance | `DONE` (byte-equivalent) | `plainSnapshot.js`, `reviewedPacket.js` (#328) | `performanceEquivalence.test.mjs` 6/6; digests identical at 1/10/100 charts | Cold init about −50%. `PREVIEW_STARTUP_TIMEOUT` was given more headroom, not fixed. | — | — |
| F-32 | Source authority | `PARTIAL` | `docs/knowledge/**` | AI-only | One witness family; Quanshu juan 1 and 3 absent; rights unresolved | OD-01 | Standing research |

## 3. Known stale documents

These documents keep their wording; this file wins.

| Document | Stale claim |
| --- | --- |
| [TUVI_ACTIVE_ROADMAP §0](TUVI_ACTIVE_ROADMAP.md) | P3–P7 "pending / not started". In fact all have runtime modules, and the P6 gateway is mounted. |
| [CHART_ONLY_RELEASE_READINESS](CHART_ONLY_RELEASE_READINESS.md) | Lines 13–14, 24, 33: "No Dockerfile", "no a11y scanner", range 1200–2199, echoing 404. Fact: `deploy/*.Dockerfile` and `frontend/src/a11y.axe.test.jsx` exist; the range is 1960–2199 (`backend/src/engine/chartInput.js:3`); the 404 is fixed (`backend/src/http/hardening.js:21-23`). |
| [REFERENCE_CHART_001 §8](../tuvi/REFERENCE_CHART_001.md) | Mệnh khắc Cục "no unit". Fact: H-MC-03 APPLIES on Ref001. |
| [Full knowledge audit](../knowledge/research/full-knowledge-audit/MAJOR_STAR_AUDIT.md) | 165/168 located cells. Fact: 167/168 after batch 37. This is a frozen research file and is not edited. |
| [OD_RESEARCH_FREEZE_EOL_CORRECTION](OD_RESEARCH_FREEZE_EOL_CORRECTION.md) `:3,100`; [runbook](OD_RESEARCH_FREEZE_EOL_OWNER_RUNBOOK.md) `:3` | "PROPOSED" and "RECOMMENDED_PENDING_OWNER_ADOPTION". Fact: R-1 was applied in owner-signed `783bd7a6` (#334). |
| [SUPPORTING_PLACEMENT_VERIFICATION](../engineering/quality/SUPPORTING_PLACEMENT_VERIFICATION.md) `:9`; [TEST_FIXTURES](../engineering/TEST_FIXTURES.md) `:37` | #281 "open / not merged". Fact: merged 2026-10-30. |
| [168-cell coverage ledger](../knowledge/research/v3-p2-cell-coverage-ledger/README.md) | UNIT_AUTHORED 14. Fact: frozen at `3f9f01a4`, before the Mệnh waves. Regeneration is a research task. |

## 4. Measures (independent denominators)

**Live checkpoint: 2026-11-07, `main` `0c5622097bf9d9f6f49f0a33618eb7c6b8c2b9fe`.** Counts are derived from canonical release JSON and separately the runtime's trusted authority pin; older research ledgers and historical PR counters are not the live publication map.

| Metric | Denominator | Committed artifact / authorized runtime |
| --- | --- | --- |
| **V3 contextual units** | 59 registered | **45 RELEASED, 14 WITHHELD**; **44 runtime-authorized** on accepted D-8a base |
| **Distinct major-star × function-palace cells** | 168 theoretical | **23/168 artifact**, **22/168 runtime** |
| **Mệnh stars with contextual reading** | 14 | **11/14 artifact**, **10/14 runtime**; Thiên Cơ 03a is the gated delta |
| Mệnh released units | Conditions differ per star | **27 artifact**, 26 runtime-authorized |
| Non-Mệnh V3 units/cells | 154 other star×palace cells | **18 units / 12 cells**; Tài Bạch 10/five |
| Palaces represented | 12 functional | **7/12**; five no released V3 cell |
| Tài Bạch host signatures | 39 global classes | **7/39 historical #421 mapping**; not 39 per branch |
| General major-star meaning | 14 | **1 RELEASED**, 13 WITHHELD |
| **General supporting-star meaning** | 79 canonical identities | **51 registered: 37 RELEASED, 14 WITHHELD; 28 unregistered** |
| Source located / researched | 168 major-star×palace cells | Historical **167/168 located** ≠ approved/released |
| Public P3/M5 formation / M6 synthesis / temporal prose | Independent axes | **0 / 0 / 0** |
| Full current-main integrated/hosted CI | Exact current HEAD | **NOT VERIFIED / running when checked** |
| Deployment | Production | **NOT VERIFIED; owner-DEFERRED** (#433 image tested at its PR SHA only) |

**Next:** activate reviewed D-8 S1/S2 in `V3_DOMAIN_AUTHORITY_BASE` via an accepted post-#430 main ancestor and run real chart/API/React witnesses for Thiên Cơ 03a; inspect current-main CI; resolve six OD-PP-1 cases, Thiên Đồng 04a, seven Quan Lộc holds, the remaining palace gaps, 14 supporting holds and 28 unregistered identities. Keep new P3/M5, M6, M7 prose deferred. See [active next deliverables](MASTER_ROADMAP.md#5-active-next-deliverables-data-first-after-2026-11-07-reconciliation).

**No single completion percentage** combines source research, registered units, editorial decisions, artifact releases, actual trusted runtime authorization and deployed content.

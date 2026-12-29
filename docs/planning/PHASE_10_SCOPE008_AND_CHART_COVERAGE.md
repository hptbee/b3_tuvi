# Phase 10 — Scope-008, fewer unknowns and deeper readings

Proposed 2026-12-29 · 36 planned tasks · [Phase 9 closeout](https://github.com/hptbee/b3_tuvi/pull/1180) at `816d4a5a`

Start **P10B-01 and P10A-01 together on day one**. Put the first Scope-008 decision packet in front of the Owner while the team reproduces the baseline. Begin source research and fixes already permitted on main immediately. A pending ruling blocks only its dependent claims.

Use this plan directly with Research Ship in existing-plan mode. [Master roadmap](MASTER_ROADMAP.md) owns sequence and [current status](CURRENT_STATUS.md) owns live counts. Follow [repository instructions](../../AGENTS.md), [orchestration](THREE_ANTI_KNOWLEDGE_ACTIVATION.md), [editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) and [release governance](../tuvi/RELEASE_GOVERNANCE_V2.md). Planning and merging this document grant no domain delegation, adoption, runtime activation, publication or deployment.

## P0 from day one — Birth charts around Tết Đinh Mùi 2027

Run this priority cohort alongside Scope-008 from P10A-01 through P10H-04. Treat the dates as **birth dates** in Vietnam (UTC+7). Hold viewing-time inputs fixed when comparing natal readings. Use the same rendering and authority rules as for every other birth date.

| Lunar dates inclusive | Gregorian birth dates inclusive | Days | Hour and gender inputs |
| --- | --- | ---: | ---: |
| 23–29 tháng Chạp, Bính Ngọ | 2027-01-30 through 2027-02-05 | 7 | 336 |
| 1–6 tháng Giêng, Đinh Mùi | 2027-02-06 through 2027-02-11 | 6 | 288 |
| Total | 2027-01-30 through 2027-02-11 | 13 | 624 |

1. **P10A-01/03 · Freeze the date matrix.** Cross-check each civil date with Calendar V4 and an independent [Vietnamese calendar reference](https://thuvienphapluat.vn/phap-luat/ho-tro-phap-luat/lich-tet-duong-lich-am-lich-nam-2027-roi-vao-ngay-nao-mung-1-tet-am-lich-2027-vao-ngay-bao-nhieu-305401.html). Month 12 ends on day 29. Verify the transition to lunar day 1 on February 6. Run 13 dates × 24 integer clock hours × both supported genders. Keep January 29 and February 12 as separate boundary controls. Check 22:00, 23:00, 00:00 and 01:00 across midnight, especially February 5–6. Distinguish civil date, late Tý policy and Tết versus Lập Xuân conventions. Investigate disagreements before using affected charts.
2. **P10B-02 and P10C-01/05 · Prioritize diagnosis.** Report all 624 input outcomes, including holds and errors. Group by normalized natal facts before measuring distinct chart gains. Show each of the 12 hour branches per day and gender, retaining both Tý clock cases. Identify empty charts, unresolved peers and the highest-volume unknown causes. Include affected cohort witnesses in SCOPE-1 and EX-1 packets where applicable.
3. **P10D–G · Deliver readings early.** Give the first source-ready cases from this cohort priority within each batch. Cover all 12 palaces, with detail for Mệnh, Tài Bạch, Quan Lộc and Phu Thê. For each changed interpretation, trace a chart through engine, authorized V3 response and UI. Include a near miss outside the window. Never hard-code a reading or relax a rule for these dates.
4. **P10H · Publish a separate before/after report.** Include a 13-day breakdown, distinct natal group counts, clean and explicit gains, first hits, losses, unknown transitions and examples on both sides of Tết. Target additional clean readings without losses on ≥30% of distinct groups, stretch ≥50%. Round required counts up after grouping. Report remaining gaps and every unexplained loss. Keep this targeted development cohort and adjacent controls out of the fresh holdout. Do not append them to the frozen 10k corpus or inflate aggregate gains.

## What success means for readers

The [Phase 9 results](../engineering/release-preparation/phase9h-final-evaluation/phase9h-holdout-and-dev-eval.v1.json) cover 10,000 synthetic charts. Already 9,144 have at least one clean selection. Measure the requested 30–50% expansion both across all charts and among the remaining 856. These are proposed targets. The upper value is a stretch target, never a cap.

| Outcome on the fixed corpus | Phase 9 | Phase 10 target |
| --- | ---: | --- |
| Distinct charts gaining a clean reading | Paired comparison required | ≥3,000 (30%), stretch ≥5,000 (50%) |
| Previously empty charts gaining a first clean reading | 856 empty | ≥257 (30%), stretch ≥428 (50%) |
| Charts with at least one clean reading | 9,144 | ≥9,500, requiring 356 net additions |
| Not evaluable | 58,682 / 140,000 (41.92%) | ≤35,000 (25%), requiring 23,682 net resolutions |
| Clean selections | 22,141 / 140,000 | ≥35,000 (25%), gain 12,859 |
| Explicit clean selections | 13,937 / 140,000 | ≥21,000 (15%), gain 7,063 |
| Mệnh, Tài Bạch, Quan Lộc, Phu Thê combined | 9,182 / 46,527 | ≥13,959 (30%), gain 4,777 |

Count a chart once if it gains at least one previously non-clean star–palace selection, loses no clean selection and the new result renders in the correct palace. Identify charts by frozen corpus ID. Report first hits as a subset, never add the two populations. Preserve the [Phase 9](PHASE_9_KNOWLEDGE_DEPTH.md) definition of a clean selection. Separate explicit, derived and formation-only gains. Report charts with mixed gains and losses, losses only, unchanged charts, and the distribution of clean palaces per chart. A second paragraph on an already clean selection counts only toward depth. One clean reading does not establish a complete chart.

Track net unknown reduction at **30%** (≤41,077 remaining), **25% prevalence** (≤35,000) and **50% reduction** (≤29,341). A proven exclusion may resolve an unknown but earns no reading credit. Count all newly introduced unknowns against improvements. Retain errors, held results and unresolved peers in the denominator. Never convert missing evidence into a negative to meet a target.

## First delivery and order of work

| Start | Parallel work | Required result |
| --- | --- | --- |
| Immediately | 10B authority review, 10A reproduction, 10D source inventory | SCOPE-1 and EX-1 packets with independent choices, plus a frozen comparison protocol |
| After tracing initial cases | 10C permitted fixes, 10D source checks and 10E research | First source-backed Tài Bạch change and a Quan Lộc regression explanation or documented blocker |
| After each approved rule is active | 10C–10G bounded batches | Paired gains and counterexamples, public API and UI evidence, independent review |
| After candidate freeze | 10H independent evaluation | Separate task, coverage, depth and authority verdicts |

Use one integration writer for shared files. Split PRs by decision, source family or palace. Keep research independent of implementation reviews. If the lead case is blocked, take the next source-ready case ranked by distinct charts helped.

## 10B · P0 · Scope-008 starts first

Use the [Scope-008 evidence memo](../engineering/release-preparation/phase9b-operands/PHASE9B_OPERANDS_AND_SCOPE008_EVIDENCE.md) and check [previous delegations](https://github.com/hptbee/b3_tuvi/issues/1149). Phase 9A volumes are historical leads. Recompute overlap on Phase 9H before estimating gains.

| Decision | Initial investigation | Required counterexample |
| --- | --- | --- |
| SCOPE-1 | Test solo-host semantics outside Mệnh, historically about 20,773 placements | Co-host present, missing host facts and unchanged Mệnh behavior |
| EX-1 | Identify which exclusion tails bind which clauses, about 8,886 placements | Tail belongs to another clause or exclusion operand is unknown |
| B3-ADJ-v1-016 | Identify exact convention and affected schools, about 2,983 placements | Unsupported school and absent adoption remain held |
| CO-1 | Preserve opposing co-host readings beyond the current Liêm Trinh–Quan Lộc exception | Reversed input order and conflicting polarity cannot produce a winner |
| Q-BR-01a | Compare source readings for 閑 by star and branch | Adjacent grade and unsupported seat stay distinct |
| DN_BOUNDARY_OPEN | Resolve Thái Dương rules for the ten intermediate hours individually | Preserve Tý and Ngọ anchors and disputed boundary hours |
| OD-SUPBR-EXT-01 | Verify Văn Xương, Hỏa Tinh, Linh Tinh and Hữu Bật brightness tables independently | Unsupported star or grade cannot inherit a major-star rule |

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P10B-01 | Reconcile 71 active keys, trusted base and existing Owner instructions. Open a decision register for the seven rows. | For each, list the exact existing permission, missing scope, source and affected paths. Separate OD-SUP-KV-01 and OD-SUP-QUANTITY-01 as related requests outside the seven. |
| P10B-02 | Prepare SCOPE-1 and EX-1 first. Evaluate each alone and together in private fixtures. | Provide source locators, rule text, alternatives, grouped impact, overlap, near misses, regression exposure and a recommendation per decision. |
| P10B-03 | Prepare the remaining five packets in parallel. | Each has a stable ID, digest, permitted stars, palaces and school, independent verification and a clear approve, narrow, defer or reject choice. Preserve dissent. |
| P10B-04 | Adoption PR A for the approved subset only. | Require a valid reviewable Owner instruction permalink for the precise scope. Check authorityV2 validation, exact bytes, ancestry and append-only pins. Keep the trusted runtime base unchanged. |
| P10B-05 | After A merges, submit separate base-move PR B. | Pin the accepted A merge, verify allowed and denied keys before and after, reconcile consumers and rerun relevant witnesses. Record rollback and post-merge checks. Defer remaining decisions to separate authorized work. |

No inferred authorization from a roadmap, benchmark, previous scope or AI recommendation. If approval is absent, keep B04–B05 blocked and continue permitted work. An approved convention may yield a valid exclusion, a clean reading or continued uncertainty.

## 10A · P0 · Diagnose all transitions

The table uses Phase 9H fixed development metrics. Delta compares unknown counts with Phase 8. Peers are released selections with unresolved alternatives, separate from unknowns.

| Palace | Attempts | Not evaluable | Delta | Unresolved peers | Clean |
| --- | ---: | ---: | ---: | ---: | ---: |
| tai_bach | 11602 | 7646 | 23 | 527 | 1571 |
| tat_ach | 11656 | 6277 | -39 | 346 | 2940 |
| huynh_de | 11702 | 6231 | 100 | 55 | 676 |
| no_boc | 11644 | 5514 | 487 | 95 | 990 |
| thien_di | 11720 | 5230 | 175 | 30 | 2494 |
| phu_the | 11743 | 5175 | 557 | 235 | 2024 |
| dien_trach | 11584 | 4822 | 61 | 113 | 2157 |
| tu_tuc | 11771 | 4275 | 535 | 7 | 735 |
| phu_mau | 11673 | 4194 | 326 | 38 | 846 |
| phuc_duc | 11723 | 3549 | 799 | 15 | 2121 |
| quan_loc | 11576 | 2901 | 1044 | 84 | 2351 |
| menh | 11606 | 2868 | -419 | 2386 | 3236 |

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P10A-01 | Replay Phase 9H on current main and retain the original reference. | Record SHA, input manifest, artifact hashes, pins, commands and drift. Reconcile 22,141 clean + 3,931 unresolved peers + 55,246 no match + 58,682 unknown = 140,000 attempts. |
| P10A-02 | Reconstruct Phase 8 to 9 transitions by chart, star and palace. | Show gross entries and exits behind the net +3,649 unknowns and +926 peers. Attribute each change to added content, predicate, authority, input, budget or an explicit unexplained bucket. |
| P10A-03 | Trace all 856 zero-hit charts and rank the 58,682 unknown selections. | Record primary and secondary causes, exact source gaps, valid exclusions, possible clean outcomes and distinct chart counts. Deduplicate overlapping proposals. |
| P10A-04 | Freeze a new grouped evaluation cohort before tuning. | Reserve at least 2,400 new synthetic charts, with no normalized natal-group overlap against prior corpora, witnesses or development data. Record seed commitment, split digest, strata, access controls and denominator rules. |
| P10A-05 | Publish feasibility by authority scenario. | Compare unchanged authority, individually approved rules and combined rules. Estimate attainable chart gains, net unknown reduction and residual gaps. Do not sum overlapping rule volumes. |

## 10C · P0 · Resolve predicates where the evidence permits

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P10C-01 | Trace Thiên Lương at Tài Bạch, then other high-volume cells in the 7,646 unknowns. | Separate solo status, exclusions, undefined formations and unlisted facts. Supply positive, negative and unresolved real-chart examples. |
| P10C-02 | Investigate Quan Lộc (+1,044), Phúc Đức (+799) and Phu Thê (+557). | Replay old and new clauses separately. Attribute increases per clause and prove supported fixes preserve prior matches and legitimate holds. |
| P10C-03 | Apply verified brightness, hour, Hóa Kỵ and school boundaries. | Compare adjacent seats and times, disallow implicit school substitution, retain unsupported grades and run the adopted subset only. |
| P10C-04 | Investigate 3,931 unresolved peers starting with 2,386 at Mệnh. | Preserve applicable readings, show unresolved alternatives and regress 24/24 symmetry. Never suppress a conflicting peer to manufacture a clean hit. |
| P10C-05 | Extend diagnosis to all 168 cells, prioritizing Tật Ách and Huynh Đệ. | Record every remaining high-volume cause, status and retest. Report unknown-to-clean, unknown-to-excluded and newly unknown separately per palace. |

## 10D · P0 · Expand the source base

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P10D-01 | Map the largest unresolved families to existing passages and missing source material. | Rank by unique chart benefit. Identify edition, locator, school, provenance and access or rights gaps. |
| P10D-02 | Investigate J1 Vấn Thiên Lương and available primary editions beyond J2. | Use authorized material only. Record missing local capture separately. A translation or secondary quotation cannot authenticate an edition. |
| P10D-03 | Compare Trung Châu and Khâm Thiên readings with J2 for overlapping cases. | Preserve school-specific differences, uncertainty, independent textual checks and a counterexample per proposed rule. |
| P10D-04 | Deliver the first verified explicit clauses for empty and shallow charts. | Show evidence through exact-digest editorial review, ledger, real cast, public route and rendered Vietnamese reading. Track research-only cases separately. |

## 10E · P0 · Major and supporting stars together

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P10E-01 | Prioritize 856 empty charts, then charts with only one clean palace. | Show missing major clauses separately from missing modifiers across 926 reachable supporting cells. Avoid duplicating work from D04. |
| P10E-02 | Study Tả–Hữu, Xương–Khúc and Khôi–Việt in relation to major hosts. | Compare one member, pair and near miss. State what the modifier changes, with a source for each inference. |
| P10E-03 | Examine Kình–Đà, Hỏa–Linh and Không–Kiếp with Tuần and Triệt. | Preserve contradictory effects. Revisit the Linh Tinh at Phu Thê explanation flagged in Phase 9 blind review. |
| P10E-04 | Examine Lộc Tồn, Thiên Mã and transformation interactions in Tài and Quan. | Require scoped evidence for quantity, position and mitigation. Keep Tài Lộc Giáp Mã withheld under existing policy. |
| P10E-05 | Improve shallow Level-C readings and verify reader delivery. | Account for the 28 Phase 9 revisions within 847 cards. Regress the 39 fallback cells, explicit precedence, provenance, 599-word ceiling and duplicate claims. |

## 10F · P1 · Formation lifecycle

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P10F-01 | Reconcile 26 released formations and one withheld with detectors and source profiles. | Identify mismatches among identity, structure, runtime authorization and actual text. Keep metadata-only gains separate. |
| P10F-02 | Distinguish thành cách, phá cách and biến cách. | Supply a real witness, adjacent near miss and unknown operand per supported transition. Retest the Tuần and Triệt anchor fix. |
| P10F-03 | Study cứu giải and simultaneous formations. | Test order invariance, polarity, recurring evidence and conflicting profiles without introducing scores or automatic cancellation. |
| P10F-04 | Deliver supported P3 additions through governed releases. | Verify actual reader output, no legacy prose exposure, no newly unreachable records and no double counting of formation-only hits. |

## 10G · P1 · Integrated readings and time

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P10G-01 | Compare Mệnh–Tài–Quan and Phu Thê–Mệnh–Phúc Đức journeys. | Show two comparable charts differing in one decisive modifier. Retain Tử Tức exactly once in the family theme. |
| P10G-02 | Extend to all seven themes and eleven reading layers. | Trace shared and unique evidence, preserve contradictions and verify mobile, print, keyboard and chart reset behavior. |
| P10G-03 | Compare Đại hạn, Tiểu hạn and lưu niên under explicit profiles. | Hold natal facts fixed across viewing dates. Cover late Tý, leap months, Tết versus Lập Xuân, 1984 and period edges. Keep unsupported lunar-month claims private. |
| P10G-04 | Verify public boundaries and usability under partial evidence. | Preserve D4 reviewed templates, D5 geometry and D7 limits. View-only holds retain eligible natal facts. Unrecognized holds stay closed. Verify no forecast from missing evidence. |

## 10H · P0 · Independent evaluation

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P10H-01 | Freeze a blinded sample of at least 120 pairs, ten or more per palace, plus near misses. | Include newly available, changed, unchanged and held readings. Randomize order. Score source fidelity, specificity, modifier explanation, uncertainty and Vietnamese clarity. Report each stratum. |
| P10H-02 | Arrange independent cross-model evaluation within allowed reviewer policy. | Separate advisory judgments from formal editorial approval. Record reviewer identity, disagreement and adjudication. If a second eligible model is unavailable, report that comparison unverified. |
| P10H-03 | Replay both builds on identical fixed and fresh inputs. | Publish paired transitions, chart gains and losses, per-palace rates and 95% intervals clustered by normalized natal group. Include explicit and priority-four clean rates, unknowns, unresolved peers and errors. |
| P10H-04 | Reconcile integration and final verdicts against current main. | Report 36 task dispositions, PRs, SHAs, gates, release inventory, authority changes, remaining holds, rollback and examples. Refresh master and current status using verified outcomes only. |

### Decision rules and recovery

- Freeze the comparison protocol before edits. Keep Phase 9's 2,400 holdout charts out of the new holdout. Stratify by gender, era, hour, stem, branch, Cục and layout. Only the evaluator sees fresh inputs before freeze. Replace a contaminated holdout. Report its own baseline and percentages separately from historical targets.
- Require a strictly negative upper 95% bound for the unknown-rate delta and positive lower bounds for explicit and priority-four clean gains on the fresh set to claim a joint improvement. Require zero unexplained clean losses, zero unauthorized disclosures and no hidden errors. Check that unknowns were not shifted into unresolved peers. Report inconclusive results and missed targets separately.
- Publish the 30% and 50% milestones independently for all charts and the originally empty subset. Report verified gains in distinct palaces and an example of what the reader newly learns. Do not equate a chart with one hit to a full twelve-palace reading.
- Use targeted checks during iteration, cumulative affected-consumer checks after each wave and repository integration gates at closure. Record exact head, command results, independent review and final changes. Stop affected promotion on authority drift, digest mismatch or unexplained losses. Restore the last accepted behavior via reviewed rollback or append-only successor and replay affected witnesses.
- Count verified work only. A blocked task records missing evidence, next permitted action and retest. Research, activation, editorial release, runtime serving and deployment remain separate. Preserve unresolved rights, historical source authentication, Tân Biên restrictions, J1 capture and human casebook verification. Docker, deployment, M0, M1, P6C-T001C and P7B-T005 remain deferred.

# Phase 8 — Deep interpretation and chart coverage

**Proposed 2026-12-28 · Planning only · 30 tasks · 0 implementation claims**

Help a reader understand why a reading applies to this chart, what limits it and which evidence supports it. Start with Mệnh, Tài Bạch, Quan Lộc and Phu Thê. Measure improvements on unseen charts and preserve a truthful empty result when evidence runs out.

[Master roadmap](MASTER_ROADMAP.md) owns sequencing. [Current status](CURRENT_STATUS.md) owns live figures. This document defines the Phase 8 backlog and acceptance criteria. Merging it authorizes no new interpretation, domain decision, release, deployment or change of reviewer policy.

## Starting evidence

Baseline [537806fc](https://github.com/hptbee/b3_tuvi/commit/537806fc60800eb61a31fe71bc0b76ee848c1236) includes the [Wave 13 checkpoint](https://github.com/hptbee/b3_tuvi/pull/1164) and [documentation sync](https://github.com/hptbee/b3_tuvi/pull/1165). Recompute at implementation time and record any drift before comparing results.

| Measure | Frozen observation | Interpretation |
| --- | --- | --- |
| V3 inventory | 1,274 registered, 1,266 released, 1,260 servable | 234 major + 1,011 supporting + 21 P3 released. Keep eight withheld separate from six released but unreachable or held. |
| Released cells | 168/168 major, 926/926 reachable supporting | At least one released unit in a cell says nothing about a specific chart. |
| [Empirical matrix](chinhtinh-campaign/COVERAGE_MATRIX.md) | 308 applied, 916 no applicable, 792 not evaluable across 2,016 placements. 72/168 cells had zero hits. | One male chart per layout in Jan–Feb 1960. Zero hits here do not prove impossible conditions. |
| Wave 13 reachability | 144 layouts, 1,536 sampled charts. 311 clean + 42 undetermined among 353 released evaluations out of 2,016. 19/24 symmetric pairs. | Preserve this check separately. Do not pool its numerator with the matrix or infer a population rate. |
| Derived prose | 847 cards under 600 served words | Length and hygiene do not measure specificity or duplication. |

## Delivery order

Use the [active orchestration protocol](THREE_ANTI_KNOWLEDGE_ACTIVATION.md) and [repository instructions](../../AGENTS.md). Start from current main in an isolated worktree. One writer integrates canonical artifacts, pins, ledger and status. Each row is a proposed reviewable work item. Split large content cohorts by palace or family and keep authority adoption separate from activation.

| Wave | Start when | First deliverable | Exit |
| --- | --- | --- | --- |
| 8A · P0 | Current main recorded | Reproducible evaluation and one traced user journey | A06 freezes the benchmark and priority list |
| 8B · P0 | A06 | First source-backed case from a priority palace | B07 reports paired results and unresolved gaps |
| 8C · P1 | A06 | Formation and interaction witnesses | C05 certifies boundaries and regression results |
| 8D · P1 | A06 for design, B07 and C05 for integration | One complete reader journey across palaces | D06 demonstrates all seven themes or explicit holds |
| 8E · P1 | A06 for temporal fixtures, D06 for combined presentation | Natal and viewing-time comparison | E06 records final evidence and remaining holds |

Task references such as A06 expand to `P8A-06`. B, C and temporal fixture work can proceed independently after A06. A blocked content item does not stop unrelated work. Use only accepted main behavior for downstream public integration. A hold report allows boundary testing to proceed but cannot count as a delivered reading.

## 8A — Measure chart-level outcomes

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P8A-01 | Freeze the baseline from the release artifact, AI ledger, authority pins and both existing coverage checks. | Record source SHA, artifact digests, versions, commands, counts and any mismatch. Trace a real engine cast through selected reading, chart response and UI. |
| P8A-02 | Build a deterministic corpus of 10,000 unique synthetic birth inputs. Scale to 50,000 only if rare strata need it. | Publish generator, seed and manifest digest. Cover both genders, 12 hours, 10 stems, 12 branches, five Cục, all 144 layouts and the supported date range. Report missing intersections. Keep uncertain dates and invalid inputs as separate controls. |
| P8A-03 | Freeze a grouped 80/20 development and holdout split before selecting fixes. | Group identical normalized natal facts together. Verify zero group overlap, record actual split and stratum counts. Keep targeted rare witnesses outside headline rates. No personal birth records. |
| P8A-04 | Classify every occupied major-star placement by selection response. | Report raw counts by star, palace, gender, hour and era. Reconcile every denominator using the metric definitions below. List the 72 historical zero-hit cells with their new outcomes. |
| P8A-05 | Trace failures from source predicate through engine, authorization, route and rendering. | Separate missing evidence, condition mismatch, unknown operand, disputed rule, calendar hold, response limit and UI omission. Reproduce one example per observed cause. Keep diagnostics private. |
| P8A-06 | Freeze the comparison protocol and rank fixes by affected placements, reader impact and evidence readiness. | Commit a reproducible baseline report, cohort IDs, per-palace targets before editing, exact rerun steps and the first bounded B and C cases. Two runs with identical inputs reproduce all non-timing outputs. |

### What counts as an improvement

For each eligible computed chart, count each occupied major-star and function-palace pair once. Multiple paragraphs or co-host readings for one selection count once. Partition attempts into clean released, released with undetermined peers, no applicable, not evaluable, none released and errors. A clean hit requires a non-empty released response with `undetermined=false`. Keep errors in the denominator. Report calendar controls separately.

- **Primary** — clean hits divided by attempted placements, overall and per palace. Separately report charts with at least one clean hit, derived fallback rate and rendered readings. Never count a general meaning or fallback as a new explicit hit.
- **Comparison** — replay base and candidate over identical inputs. Publish gains, losses, unchanged outcomes, percentage-point deltas and chart-grouped uncertainty intervals. If inputs or runtime pins change, rerun both sides. Reserve the holdout for integrated evaluation. If used for tuning, rotate and document a fresh holdout.
- **Proposed success gate** — positive paired clean-hit change across the four priority palaces combined, no unexplained loss in any palace, no new unauthorized output and no newly hidden errors. Report inconclusive results as such. Do not relax a predicate, omit a difficult chart or change an authority key to reach a target.

## 8B — Star and palace depth

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P8B-01 | Mệnh. Reconcile the five asymmetric pairs and investigate the two unreachable major units. | For each pair show both directions with real casts or explain the source asymmetry. Trace Thái Dương 02a and Thất Sát 02 to a witness or a documented impossibility. |
| P8B-02 | Tài Bạch. Start with the 113 historical not-evaluable placements. | Rank unknown operands and distinguish missing facts from unsupported rules. Test a positive, a near miss and an unknown for each corrected predicate. |
| P8B-03 | Quan Lộc. Investigate 115 historical no-applicable placements. | Identify valid negative results separately from missing clauses. Supply locators, co-host constraints and counterexamples for each candidate. |
| P8B-04 | Phu Thê. Check reciprocal co-host cases and interactions with Mệnh and Phúc Đức. | Regress the three Wave 13 additions. Demonstrate one applicable, one excluded and one uncertain reading without inferring a definitive relationship outcome. |
| P8B-05 | Triage the other eight palaces, beginning with Tử Tức and Huynh Đệ. | Publish per-palace ranked gaps and a verified witness or blocker for each. Include the Cự Môn and Lộc Tồn holds. |
| P8B-06 | Audit the 847 Level-C cards for repeated claims, unsupported specificity and disclosure loss. | Separate standard disclosures from body text. Review flagged clusters and a stratified unflagged sample across all palaces. Preserve provenance, explicit precedence and the 39 fallback cases. |
| P8B-07 | Reconcile eight withheld and six unavailable released units, then evaluate accepted changes. | Account for five Phá Quân Mệnh holds, Cự Môn Tử Tức, Lộc Tồn Điền Trạch, Tài Lộc Giáp Mã, two unreachable units and four Rule-E holds (25–28). Record disposition, evidence, authority and development deltas. |

## 8C — Formations and interacting conditions

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P8C-01 | Inventory 22 registered P3 definitions against source, detector, presentation and release. | Map stable IDs to all four stages and explain missing joins. Preserve the Tài Lộc Giáp Mã hold unless separately resolved. |
| P8C-02 | Model formation, disruption and transformation as distinct source-scoped conditions. | Positive, single-condition near miss and unknown witnesses for each proposed transition. A structural match alone never grants prose. |
| P8C-03 | Evaluate Tuần, Triệt, cát/sát, rescue and Tứ Hóa interactions. | Change one operand per fixture. Preserve contrary evidence and isolate incompatible school profiles. Unsupported rules remain inert. |
| P8C-04 | Reconcile simultaneous formations and repeated evidence. | Order permutations yield stable results. Deduplicate by identity and scope without hiding contrary readings. No invented score or winning school. |
| P8C-05 | Verify reachability and public boundaries. | Recheck existing P3 positives and negatives, legacy combination redaction, absence of private fields and chart-route holds. Publish new witnesses and remaining gaps. |

## 8D — Whole-chart reading

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P8D-01 | Map each of the seven existing themes to its contributing palaces and authorized facts. | Trace every displayed assertion to approved evidence internally. Missing facts produce explicit limits. |
| P8D-02 | Pilot Phu Thê with Mệnh and Phúc Đức across the 11-layer reading hub. | Demonstrate supporting, conflicting and insufficient evidence. Show why a statement applies without duplicating the same paragraph. |
| P8D-03 | Extend to Mệnh–Tài–Quan and all remaining themes. | Each theme has a representative case and a counterexample. No inference from simple co-occurrence or absent evidence. |
| P8D-04 | Reconcile selection /2, chart /2 and structural synthesis /1 with the [public contract](../engineering/PUBLIC_API_CONTRACT_V1.md). | Verify shared facts agree while chart formations and synthesis stay withheld. Enforce D4 template review, D5 geometry only and D7 bounded display. |
| P8D-05 | Check overview, palace details, glossary, mobile, keyboard navigation and print. | Targeted component checks cover empty, partial, conflicting and uncertain states. Verify chart changes clear stale data. Use browser checks only for browser-specific risks. |
| P8D-06 | Review all seven journeys for clarity, repetition and unsupported conclusions. | Record per-theme verdict, observed duplication and before/after examples. No private identifiers, unapproved prose or missing uncertainty labels. |

## 8E — Time and integrated verification

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P8E-01 | Build temporal fixtures across both genders, Cục, viewing years and nominal ages. | Include late Tý, leap month, Tết versus Lập Xuân, 1984 divergence, uncertain conversion and range edges. Assert exact hold reasons. |
| P8E-02 | Compare Đại hạn profiles including DV-1 and DV-4. | Test first and last valid periods, adjacent invalid ages and differing starts. Keep profiles explicit and natal facts invariant. |
| P8E-03 | Check Tiểu hạn and lưu niên against the same natal chart. | Change only the viewing year or age. Reconcile API and Layer 10 labels, profile and branch. Missing inputs never imply an inferred period. |
| P8E-04 | Assess time-dependent Tứ Hóa and lunar-month candidates. | Record source, school, computable operands and counterexamples. Keep unsupported monthly or predictive claims private. Preserve D7 limits including null decade stem. |
| P8E-05 | Integrate only permitted time context with the seven journeys. | Show natal and time facts separately. A held time layer must not erase valid natal facts or expose a forecast. Verify changes of date and chart reset the view. |
| P8E-06 | Run the frozen paired evaluation and close the campaign against current main. | Publish per-palace and theme results, holdout deltas, regressions, receipts and unresolved decisions. Update current status and master roadmap with actual merged SHAs. Report partial completion if any gate remains open. |

## Evidence and stop conditions

1. Each implementation PR records task IDs, exact base and head, changed scope, input and output digests, targeted commands and results, independent review findings and a rollback path. Follow the [test strategy](../engineering/quality/TEST_STRATEGY.md). Use affected tests during iteration and follow repository integration policy at final integration.
2. For content changes record the source passage and locator, school, exact condition, positive and negative engine witnesses, uncertain case, review for the exact digest and release/runtime decision under [release governance](../tuvi/RELEASE_GOVERNANCE_V2.md). Verify API and UI on a matching chart. Keep private evidence out of public payloads.
3. Track each item as planned, in progress, verified, blocked or deferred. A blocked item names the missing evidence, next permitted action and retest. Only verified work counts toward completion. Report task progress separately from the product success gate.
4. On unauthorized output, unexplained regressions or a digest mismatch, stop the affected promotion. Reproduce on the pinned base, revert the offending change through a reviewed PR or issue an approved successor under append-only policy. Recheck the affected witnesses and never rewrite decision history.
5. Preserve GATE-PLATE-NAJ-03, GATE-HIST-AUTH-04, OD-RIGHTS-WIKISOURCE-02, OD-SRC-TB-01, local J1 capture and human casebook review until separately resolved. At baseline, source authentication and rights remain unresolved. Expert verification remains false. Existing deferrals for P6C-T001C, P7B-T005, Docker, deployment, M0 and M1 remain in force.

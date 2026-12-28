# Phase 9 — Knowledge expansion and interpretation depth

Proposed 2026-12-28 · 36 planned tasks · starting point [Phase 8 merge](https://github.com/hptbee/b3_tuvi/commit/fa119fb2db53088d6243c03395e5a6a8e3d8628e)

A reader should be able to tell which chart fact supports a reading, what changes it and where the source stops. Prioritize new source-backed Vietnamese readings and substantive revisions. Budget approximately **70%** of effort for source research, interpretation and editorial review, **20%** for predicates and synthesis, **10%** for measurement and reporting. Estimates guide scheduling. Required verification applies to every batch.

[Master roadmap](MASTER_ROADMAP.md) owns sequence. [Current status](CURRENT_STATUS.md) owns live counts. Use this as the existing plan for Research Ship. Follow [repository instructions](../../AGENTS.md), [editorial policy](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) and [release governance](../tuvi/RELEASE_GOVERNANCE_V2.md). This plan grants no domain authority, publication, merge or deployment approval.

## Where to look first

[Phase 8 evaluation](../engineering/release-preparation/phase8e-temporal-closure/phase8e-final-eval.v1.json) recorded 140,000 major-star placements on 10,000 synthetic charts. Of these, 20,457 were clean, 3,005 had unresolved peers, 61,505 had no applicable reading and 55,033 could not be evaluated. The last two groups total 116,538 **placements**, including legitimate exclusions. Treat the 3,005 ambiguous results separately.

The table uses `integratedCandidate.metrics.byPalace` and `byCell`. Each star column shows one highest-volume cell for that outcome within the palace. These are investigation leads. Re-rank by distinct affected charts, evidence strength and expected incremental value after diagnosis.

| Palace | Clean | No match | Leading star (count) | Unknown | Leading star (count) |
| --- | ---: | ---: | --- | ---: | --- |
| menh | 27.12% | 3205 | thien_dong (740) | 3287 | thai_duong (543) |
| phu_mau | 6.37% | 7061 | thai_duong (721) | 3868 | vu_khuc (784) |
| phuc_duc | 15.65% | 7123 | tu_vi (761) | 2750 | that_sat (710) |
| dien_trach | 18.09% | 4638 | thien_luong (789) | 4761 | tham_lang (694) |
| quan_loc | 17.22% | 7642 | tham_lang (713) | 1857 | thai_am (308) |
| no_boc | 6.78% | 5791 | tham_lang (699) | 5027 | thai_duong (804) |
| thien_di | 20.39% | 4275 | liem_trinh (858) | 5055 | thai_duong (731) |
| tat_ach | 25.22% | 2093 | thien_dong (714) | 6316 | tu_vi (819) |
| tai_bach | 13.32% | 1986 | liem_trinh (703) | 7623 | thien_luong (817) |
| tu_tuc | 4.82% | 7457 | thai_duong (781) | 3740 | that_sat (763) |
| phu_the | 15.24% | 5283 | thai_duong (750) | 4618 | tham_lang (789) |
| huynh_de | 5.3% | 4951 | vu_khuc (722) | 6131 | tu_vi (788) |

## Sequence and first delivery

1. Start P9A-01 and P9A-02 on current main. Begin passage searches immediately using the published corpus. Freeze evaluation rules before changing product behavior.
2. First delivery pairs **Thiên Lương at Tài Bạch** (817 unknown) with **Tham Lang at Quan Lộc** (713 no match). Trace both to source and engine. Ship the first supported change through API and UI. If neither qualifies, preserve the negative evidence and take the next ranked candidate. Do not wait for a global audit.
3. Run 9B by needed operand alongside 9C and 9D research. Integrate only verified prerequisites. Start 9E and 9G research independently. Build 9F on accepted behavior from main. Use one writer for shared ledgers, authority pins, status and roadmap.
4. Evaluate each batch on development data. Run 9H on the integrated candidate. A blocked source stops only its dependent claims. Use isolated branches and small PRs by palace, interaction family or temporal profile.

### Required evidence for every interpretation

- Record edition, passage locator, reading of the original text, school, translation uncertainty, competing passages and the narrowest supported claim. Distinguish direct evidence, derived interpretation and fallback. Keep disputed variants separate.
- State required and excluded facts, scope, polarity and priority. Show a matching engine cast, a near miss changing one deciding fact where possible, and an unknown case. Check reachability on valid charts. Label synthetic predicate fixtures separately.
- Write natural Vietnamese explaining the observed configuration, its meaning, a condition that changes the interpretation and relevant limits. Avoid invented conditions, generic filler and repeating the same claim under multiple labels. Preserve source attribution and uncertainty.
- Keep the source verifier independent from the researcher. Require authorized editorial review for the exact digest, affected regression checks and independent review. Trace eligible changes from source to ledger, public route and correct UI palace. Record private IDs only in internal evidence.

## 9A · P0 · Diagnose and select

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P9A-01 | Reproduce the frozen benchmark and compare current main. | Record commits, artifact hashes, commands and splits. Reconcile all 168 cells to 140,000 attempts, including errors and unresolved peers. Explain drift. |
| P9A-02 | Reserve a fresh independent evaluation set. | Freeze generator, grouping key, seed commitment, sample size and scoring rules. Validate exclusions and representation using the protocol below. |
| P9A-03 | Attribute every no-match and unknown to one primary cause with optional secondary tags. | Separate valid negative, missing clause, missing fact, disputed rule, unsupported profile, calendar hold, response limit and implementation defect. Retain an unexplained bucket and one reproducible witness per observed cause. |
| P9A-04 | Rank case families across all 12 palaces and estimate the attainable gain. | Deduplicate overlapping claims by placement. Record eligible, evidence-limited and excluded counts, predeclare batch targets and select the first two source packets. Publish any gap to stretch goals. |

## 9B · P0 · Make supported conditions computable

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P9B-01 | Trace brightness and branch grades by star, palace and school. | Reproduce a high-volume unknown. Verify supported grades, adjacent grades and missing grade with no cross-school fallback. |
| P9B-02 | Distinguish solo, co-host, flank, opposition and tam phương tứ chính. | Test reciprocal selection, direction, palace rotation and absent facts. Resolve or explain both asymmetric major pairs without manufacturing symmetry. |
| P9B-03 | Map Tứ Hóa, Tuần and Triệt operands to explicit natal or viewing-time facts. | Verify applicable, excluded and unknown cases per adopted profile. Prevent mixing time bases or school tables. |
| P9B-04 | Investigate the 3,005 released selections with unresolved peers, starting with 1,967 at Mệnh. | Trace the unresolved predicate and preserve valid peers. Show transition counts and leave unsupported alternatives visible as uncertain. |

## 9C · P0 · Major stars across all 12 palaces

Review the full 14 × 12 matrix. For each palace compare all 14 cells, select the strongest missing or shallow cases and apply the evidence requirements above. Track new explicit readings separately from edits, duplicates, valid exclusions and holds. A matrix review alone cannot close a delivery task.

| ID | Scope | Acceptance evidence |
| --- | --- | --- |
| P9C-01 | Tài Bạch. Start with Thiên Lương unknowns and Liêm Trinh non-matches. | Separate unavailable operands from absent clauses. Demonstrate when resources, earning or retention can be distinguished by the cited source. |
| P9C-02 | Quan Lộc. Examine Tham Lang and Thái Âm, then compare solo and paired cases. | Regress the six Phase 8 additions. Show which configuration changes a vocational reading and which does not. |
| P9C-03 | Mệnh. Study Thiên Đồng, Thái Dương and disputed Phá Quân cases. | Contrast grade and co-host evidence. Keep dead units and Rule-E holds separate from genuinely new readings. |
| P9C-04 | Phu Thê. Compare Thái Dương and Tham Lang with existing co-host passages. | Test reciprocal readings and distinguish partner traits from relationship dynamics. Preserve conflicting evidence and avoid unsupported outcome claims. |
| P9C-05 | Tử Tức and Huynh Đệ. Prioritize the two lowest clean rates. | Provide separate source comparisons and counterexamples per palace. Check kinship scope and the superseded Cự Môn record before drafting successors. |
| P9C-06 | Phụ Mẫu and Nô Bộc. Investigate role and relationship vocabulary. | Identify who the passage describes. Compare the same star across both palaces and reject generic copy that swaps only the label. |
| P9C-07 | Phúc Đức and Điền Trạch. Examine family context and material conditions. | Distinguish direct palace readings from cross-palace inferences. Regress existing co-host additions and Lộc Tồn restrictions. |
| P9C-08 | Thiên Di and Tật Ách. Trace high-volume unknowns and external conditions. | Separate symbolic readings from factual claims. Check contradictory passages, scope and uncertainty on matched examples. |

## 9D · P0 · Supporting stars and depth

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P9D-01 | Map 79 supporting stars across 926 reachable cells against the major hosts. | Rank repeated text, missing modifiers and shadowed explicit readings. Identify cases where a supporting fact actually changes the interpretation. |
| P9D-02 | Study Tả Phù–Hữu Bật, Văn Xương–Văn Khúc and Thiên Khôi–Thiên Việt. | Compare one star, the pair and an absent partner. Require independent evidence for any pair-specific meaning. |
| P9D-03 | Study Kình–Đà, Hỏa–Linh and Không–Kiếp with major hosts. | Separate co-location, aspect and mitigation. Preserve contrary effects without inferring automatic cancellation. |
| P9D-04 | Study Lộc Tồn, Thiên Mã and transformation interactions in the priority palaces. | Compare gains and limitations with and without each modifier. Keep Tài Lộc Giáp Mã gated independently. |
| P9D-05 | Review all 847 Level-C cards for specificity, repeated claims and misleading certainty. | Exclude standard disclosures from similarity scoring. Independently inspect flagged clusters and a stratified unflagged sample. Revise supported weak cases and regress all 39 fallback cells, precedence and the 599-word ceiling. |

## 9E · P1 · Formations and conflicting evidence

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P9E-01 | Cross-check 22 registered formations against source variants and research additional named formations. | Map aliases, school, detector, lifecycle, public text and missing predicates. Rank distinct new candidates by evidence and incremental reach. |
| P9E-02 | Distinguish thành cách, phá cách and biến cách. | For each supported transition, show decisive operands and an adjacent case where the transition fails. Structural detection alone grants no interpretation. |
| P9E-03 | Investigate cứu giải, competing formations and mixed polarity. | Demonstrate retained conflicting evidence, stable ordering and identity-aware deduplication. No invented numerical score or winner. |
| P9E-04 | Deliver eligible P3 batches and verify legacy boundaries. | Record reachable new readings separately from metadata. Preserve existing 21 released cases, legacy redaction and the withheld case unless separately authorized. |

## 9F · P1 · Reader-facing synthesis

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P9F-01 | Trace the seven existing themes to unique supporting and opposing facts. | Produce an internal evidence map and detect double counting across layers. Missing facts remain explicit. |
| P9F-02 | Build the Mệnh–Tài–Quan journey. | Compare two charts with the same major host and different supporting facts. Explain the difference without importing a claim across palaces. |
| P9F-03 | Build the Phu Thê, Mệnh and Phúc Đức journey. | Preserve all four scoped family-theme palaces, including Tử Tức once. Demonstrate agreement, tension and insufficient evidence. |
| P9F-04 | Extend verified patterns to remaining themes and the 11-layer UI. | Review seven complete journeys in overview, detail and print. Check mobile, keyboard, stale chart reset, held states and public payload boundaries. Preserve D4 review, D5 geometry only and D7 limits. |

## 9G · P1 · Temporal interpretation

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P9G-01 | Compare natal facts and Đại hạn under DV-1 and DV-4. | Record each source convention, period start, Cục, direction and boundary examples. Keep unsupported interpretations private. |
| P9G-02 | Study Tiểu hạn and lưu niên across adjacent viewing years. | Change only the time input. Identify changed versus invariant facts. Cover Tết, Lập Xuân, late Tý and the 1984 divergence. |
| P9G-03 | Assess time-dependent Tứ Hóa and lưu nguyệt clauses. | Produce a source and operand decision for each candidate. Keep unadopted profiles inert and preserve the null decade stem on D7. |
| P9G-04 | Test combined narrative and temporal holds across seven themes. | Verify natal content survives permitted view-only holds. Unknown holds fail closed. No forecast may appear from unapproved time evidence. |

## 9H · P0 · Independent evaluation and closeout

| ID | Work | Acceptance evidence |
| --- | --- | --- |
| P9H-01 | Blind review of Vietnamese readings and counterexamples. | Freeze the sample before review. Record anonymized paired verdicts, disagreements and critical defects under the depth rubric below. |
| P9H-02 | Replay pinned baseline and candidate on the fresh holdout. | Publish paired gains, losses, unchanged outcomes, errors, intervals and transition tables by palace. Separate content, logic, fallback and presentation effects. |
| P9H-03 | Reconcile canonical evidence and product results. | Report all 36 task dispositions, merged SHAs, inventory, actual served examples, open holds, targets missed and rollback references. Update master roadmap and current status only with verified outcomes. |

## Measurement contract

Use the [Phase 8 protocol](PHASE_8_DEEP_INTERPRETATION.md) for continuity. The entire published 10k corpus is now development and regression data. For 9A-02 reserve at least 2,000 new synthetic charts stratified across gender, hour, stem, branch, Cục, era and all 144 layouts. Exclude normalized natal groups seen in development, Phase 8 or curated witnesses. Record actual counts, residual gaps, zero-overlap checks and a sealed manifest digest. Keep special calendar and invalid-input controls separate. Restrict the fresh set to the evaluator until 9H. Replace it if exposed during tuning.

Count each occupied major-star selection once. A clean hit requires a nonempty released response without unresolved peers. Preserve the original explicit, derived, fallback and formation-only categories. Count errors in attempts. Track supporting-star quality, synthesis and time separately. Compare identical inputs on both builds with 95% paired intervals clustered by natal group. Report both fixed-corpus trends and fresh holdout rates against their own baselines.

| Metric | Phase 8 reference | Proposed stretch goal |
| --- | ---: | ---: |
| Clean placements | 20,457 / 140,000 | ≥25% |
| Explicit clean placements | 12,342 / 140,000 | ≥15% |
| Clean across Mệnh, Tài Bạch, Quan Lộc and Phu Thê | 8,475 / 46,527 | ≥30% |
| Not evaluable | 55,033 / 140,000 | ≤25% |
| Charts with at least one clean hit | 8,924 / 10,000 | ≥95% |
| Reciprocal major pairs | 22 / 24 | Resolve both dispositions, mirror only where justified |

On the fixed corpus, 25% clean requires **14,543 additional clean placements**. Estimate feasibility in 9A using unique placements. Keep the original targets visible even if evidence supports fewer gains. Never loosen conditions, reclassify unknowns as negatives or count repeated prose to meet them.

### Depth rubric and decision

- Sample at least 120 paired chart readings, at least ten per palace, with explicit, derived, mixed and held cases represented. Add a near miss for each changed rule family. Randomize A/B order. Reviewers independent of authors judge source fidelity, chart specificity, explanation of modifiers, uncertainty and clarity in Vietnamese. Use 0 for absent or misleading, 1 for partial, 2 for clear and supported. Preserve scores by dimension and examples of disagreement.
- Score depth on comparable nonempty pairs. Report newly available readings separately against the source rubric. Assess correct abstentions separately. A critical unsupported assertion, unauthorized exposure or invalid held-case result blocks the affected change regardless of averages.
- Claim a coverage gain only if the fresh holdout lower 95% bound exceeds zero for both overall explicit and priority-four clean deltas, with zero unexplained palace losses. Claim a depth gain only if comparable cases show more independent wins than losses on specificity and explanation, with no deterioration in source fidelity or uncertainty. Publish ties and inconclusive results. Report these verdicts separately from stretch goals and task counts.

## Integration and unresolved work

Each PR records task IDs, base and head, evidence paths, digest changes, representative before/after readings, affected tests, review findings and rollback. Use targeted tests during iteration and check affected cross-wave consumers before integration. At closure reconcile build, ledger, reachability, prose hygiene, API parity and documentation under repository policy. Preserve immutable history through approved successors.

Track planned, active, verified, blocked and deferred work separately. A blocked delivery needs an exact missing condition, evidence owner and retest. Do not count research-only dispositions as shipped content. If product gates fail, report partial or inconclusive results even when all planned investigations ran.

Preserve the eight withheld records, six unavailable released units and existing authority boundaries unless separately resolved under policy. Keep source authentication, rights, historical plates, Tân Biên, J1 capture and human casebook review distinct from AI editorial acceptance. Docker, deployment, M0, M1, P6C-T001C and P7B-T005 remain deferred.

# Tử Vi interpretation domain audit (V3)

**Date:** 2026-10-25. **Status:** evidence for [TUVI_INTERPRETATION_ROADMAP_V3](../planning/TUVI_INTERPRETATION_ROADMAP_V3.md) (phase P0). It is not a product approval, a release grant or an expert review.
**Baseline:** `main` at `4f43d6b` (after #198).
**Author.** Domain-owner work by Claude, model claude-opus-5-5, with read-only research subagents. This is AI analysis; no human or expert has verified it. **No code, research packet, ledger, report or artifact was changed to produce it.**

## 0. How to read this audit

Every finding has exactly one class:

| Class | Meaning | What it requires |
| --- | --- | --- |
| **CONFIRMED_DEFECT** | The repository states or does something that its own cited evidence contradicts. The contradiction is reproducible from files in the repository. | A fix, or an explicit owner acceptance |
| **DESIGN_LIMITATION** | A deliberate, documented boundary of the current design that does what it says but cannot support the interpretation-first goal | A design change in a later phase |
| **SOURCE_SCHOOL_DISPUTE** | Witnesses or schools disagree, and the runtime has (silently or knowingly) taken one side | Keeping both sides visible; an owner or school decision, never a silent fix |
| **MISSING_EVIDENCE** | The runtime asserts, or the roadmap needs, something no registered witness supports | Research before any encoding or display |
| **FUTURE_ENHANCEMENT** | A capability that does not exist and is not implied to exist | Planning only |

**Verification markers:**
- **[V]** I re-checked the decisive file myself.
- **[R]** The finding comes from a committed research document cited by path. I did not re-derive it; the research's own status applies.
- **[S]** From a read-only subagent survey, checked only for consistency with the other evidence.

No research observation is presented as a confirmed code bug unless it is marked [V] and classed CONFIRMED_DEFECT.

## 1. Summary

| Class | Count | Ids |
| --- | ---: | --- |
| CONFIRMED_DEFECT | 4 | A-01 … A-04 (A-03 fixed in this PR; A-04 already fixed in #198) |
| DESIGN_LIMITATION | 13 | A-10 … A-22 |
| SOURCE_SCHOOL_DISPUTE | 5 | A-30 … A-33, A-35 |
| MISSING_EVIDENCE | 8 | A-40 … A-47 |
| FUTURE_ENHANCEMENT | 6 | A-50 … A-55 |

**The core finding.** B3 is strong at three things: casting the chart, collecting star knowledge, and matching **isolated** star-in-palace claims under fail-closed rules. It has **no layer that integrates them**. Missing are:
- interactions between co-located or meeting stars;
- palace synthesis;
- whole-chart synthesis;
- temporal interpretation.

Its runtime outputs carry no evidence references, no dispute fields and no uncertainty semantics that a synthesis could build on (§3).

## 2. Confirmed defects

| Id | Finding | Evidence | Consequence |
| --- | --- | --- | --- |
| **A-01** [V][R] | **The brightness table's provenance comment is wrong.** `backend/src/engine/tuviRules.mjs:28` says the 14-star table is "theo Tử Vi Đẩu Số Toàn Thư". The table equals Tân Biên (T1 §3) in 168 of 168 cells. It has 16 hard polarity conflicts with the Qing 7-grade chart (WQC). | `docs/knowledge/research/knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.md` §1–2; already tracked as E-07 / SP-06 in the active roadmap | A user or reviewer reading the code believes the grades are the 全書's. This is presentation hygiene, with no behaviour change. |
| **A-02** [V][R] | **Unsourced brightness is shown as a chart fact.** `backend/src/data/starStatus.json` has 22 rows, not 14. The eight extra rows have no single source: Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Hóa. Hóa Kỵ is graded H in all 12 branches (`starStatus.json:23`). T1 §3.26 gives đắc at Thìn/Tuất/Sửu/Mùi, and 卯 reads 忌星得地 in WQC and W1C. The Xương/Khúc H marks at 丑 and 巳 contradict every witness that grades those branches. | `starStatus.json:20-23` [V]; BRIGHTNESS_PROVENANCE.md "Summary of the eight rows" [R] | These marks go into the chart output (`getStarStatus`) and the star inspector ("Độ sáng"). In Reference Chart 001 they show Hóa Quyền (H) at Tí, Hóa Lộc (B) at Mùi, Hóa Khoa (V) at Tuất and Hóa Kỵ (H) at Hợi. These values have no source. |
| **A-03** [V] | **The active roadmap misstates the current state.** `docs/planning/TUVI_ACTIVE_ROADMAP.md`: baseline `d4c9184`; §3a "V2 pending merge"; "All 14 known stars return withheld envelopes"; the release gates in §5/§11 require Source Review c1–c10, `owner_released` and rights clearance. `b3-release-policy/3` superseded these (#191, #192). `tu_vi` has been publicly released since #197. | The roadmap text vs `backend/src/knowledge/stars/star-release.v2.json` (tu_vi released) and `docs/tuvi/RELEASE_GOVERNANCE_V2.md` Revision 3 | The single status owner is wrong about publication. **Fixed in this PR** with dated reconciliation notes; history kept. |
| **A-04** [V] *(resolved in #198; kept as evidence)* | **A browser test asserted a stale release state.** `frontend/e2e/meaning-dialog.spec.js` "real public directory remains withheld" expected all 14 withheld after #197. CI skips E2E, so nothing caught it. | Fixed in #198; recorded here because it shows that **the release state is pinned in several places with no single check** | P1 must make the release state one source of truth for tests. |

## 3. Design limitations (supported by design, insufficient for the goal)

| Id | Limitation | Evidence | Why it blocks interpretation-first |
| --- | --- | --- | --- |
| **A-10** [S] | **Star knowledge is general-only.** Every star envelope is hard-coded `scope: 'general'`. No API carries a reading of a star *as placed*. | `backend/src/knowledge/stars/starReleaseV2.js:43`; `starLibrary.js:59,63` | Individual star interpretation, which is mandatory, has no runtime home except contextual entries. |
| **A-11** [V][S] | **Contextual coverage covers 3 of 14 main stars.** The profile `b3-contextual-stars.v2.json` has 161 entries: Tử Vi 65, Thiên Phủ 47, Thiên Đồng 49. There are none for Phụ Mẫu, Tật Ách or Tử Tức. The other 11 stars have research records (167 of 168 cells, `KNOWLEDGE_RECORD_INDEX.json`) but **no encoded entry**. | The profile; Reference Chart 001 run: 44 contexts, 181 candidates, all for those 3 stars or for host claims | For Reference Chart 001, 11 of the 14 star placements cannot be interpreted at all, even internally (see [REFERENCE_CHART_001](REFERENCE_CHART_001.md)). |
| **A-12** [V][S] | **Rule E is local.** A released MATCH is suppressed only by a *peer*: the same star, the same palace, and a mutual-exclusion group, opposite valence, a declared dispute or the same scope. Limits:<br>- entries for **other stars in the same palace** are never peers;<br>- `precedence` is null for all 161 entries;<br>- every scope is distinct, so the same-scope test never fires;<br>- MIXED and NEUTRAL never count as opposite. | `contextualReleaseRuntime.js:51-58, 99-103, 133-136`; `CONTEXTUAL_PUBLICATION_V1.md` §Rule E | Co-host interactions can contradict each other without being reconciled. In Reference Chart 001: Tử Vi + Phá Quân in Phu Thê, Vũ Khúc + Thất Sát in Thiên Di, Liêm Trinh + Tham Lang in Phúc Đức. |
| **A-13** [V] | **Disputes are disclosed only in prose.** A disputed entry is suppressed only when its disputed peer is MATCH or UNRESOLVED. Otherwise the served text itself must state the disagreement, which the AI review checks under `disputes_and_gaps`. The public DTO has **no dispute field**. | `CONTEXTUAL_PUBLICATION_V1.md` L140, L183; `contextualContent.js` output keys `starId, palace, polarity, paragraphs, conditionVi, cautionVi, provenance` | A synthesis layer cannot reason about disputes it cannot see. In Reference Chart 001, `CSI-v2-thien_dong-no_boc-10` (SOURCE_DISPUTED against -05 and -06) matches while its counterparts are NO_MATCH. |
| **A-14** [S] | **There is no evidence reference, confidence or school field on public interpretation outputs.** Contextual entries carry `confidence`, `schoolProfile`, `disputes` and `locators` *internally* only. | `contextualContent.js:32,55-64`; profile fields | The required "evidence references for synthesized conclusions" cannot be built on today's DTO. |
| **A-15** [S] | **Palace and chart synthesis are placeholders.** `/api/interpretations/analyze` returns statements forced to `insufficient_evidence`, with `prose: null`. `wholeChart.synthesize` returns `score: null, prose: null`. The 14 internal claims are all withheld. | `publicAnalysis.js:6-19`; `wholeChart.js:12-33`; `interpretation-claims.json` | Layers 4–5 do not exist. The `score` field is a latent invitation to numeric scoring, which this roadmap forbids (contract §9). |
| **A-16** [S] | **Formation output is structural only, and the matcher accepts a client-supplied chart.** `POST /api/combinations/match` evaluates client `boxes`, unlike the contextual and analyze routes, which cast server-side. | `combinationRoutes.js:12-18`; `combinationMatch.js:248-292` | Formations cannot feed a server-side synthesis without a server-cast path. |
| **A-17** [S] | **Tuần/Triệt cannot be a condition.** The `marker` predicate is rejected (SP-01, #113). | `semantics/condition.js:24` | Classical statements conditioned on 空亡 cannot be encoded. Reference Chart 001 has Tuần on Phụ Mẫu and Phúc Đức and Triệt on Điền Trạch and Quan Lộc. |
| **A-18** [S] | **The brightness leaf is always UNRESOLVED,** while the chart displays a brightness. | `contextualLeaves.js:248-253` (`BRIGHTNESS_UNAPPROVED`); open decision Q-BR-01 | Correct fail-closed behaviour, but every brightness-keyed reading is blocked. In Reference Chart 001 that is Thiên Tướng/Quan Lộc, Cự Môn/Điền Trạch, Thiên Cơ/Tử Tức and Thái Âm/Phụ Mẫu. The UI shows the user a brightness that the interpreter refuses to use. |
| **A-19** [V] | **Some meeting quorums are a project convention.** The ML-1 rule (DSP-59, state OPEN): "at least two listed stars in the zone"; zone tam hợp where 三方 is written, otherwise tam phương tứ chính. | `contextual-stars-v2/SPECS.json` dispute DSP-59 | A MATCH that depends on it is deterministic **under a project coding convention, not under a source-stated rule**. Example: the two Thiên Phủ/Mệnh matches in Reference Chart 001. The contract must expose this (contract §5.3). |
| **A-20** [V] | **The general record mixes in placement-derived descriptions,** attributed. The released Tử Vi general record describes "người có Tử Vi ở Mệnh" (its Mệnh entry) and has the theme `loyal_mature_upright` "Người có sao ở Mệnh…". | `star-release.v2.json` tu_vi paragraphs 1, 3, 6; themes | Acceptable as attributed general knowledge, and it is behind the collapsed section (OD-UX-01). But the contract must keep **star identity** apart from **placement readings** (contract §3). |
| **A-22** [V] | **A topic label that restricts nothing still reads as a restriction.** 26 profile entries keep `classification: POLICY_RESTRICTED_FROM_PUBLICATION` with `publicationRestriction {code: KIN, HEALTH or LONGEVITY}`. OD-INTERP-02 made that flag historical, and no release gate refuses it: the classification is in `ENCODABLE_CLASSIFICATIONS`, and `contextualReleasePolicy.js:32,73` only binds it into the digest. | `semantics/contextualProfile.js:38-40, 188-203`; examples in Reference Chart 001: `CSI-v1-tu_vi-phu_the-05`/`-06` (KIN) | Not a policy violation, but a misleading label that a synthesis or reviewer could read as "do not use". The contract maps it to a historical note (contract §14). |
| **A-21** [S] | **The diagnostic tooling casts charts on a different calendar path from production.** `castChart` in `backend/scripts/semanticDiagnosticsReport.mjs:47-50` uses `solarToLunar`; production uses `convertB3` (Calendar V4). | The file; the 4 changed spans before 1968 | Cohort figures and fixtures cast through `castChart` can differ from production for dates in the changed spans. For Reference Chart 001 both paths give identical palaces (checked). |

## 4. Source and school disputes the runtime has taken a side on

| Id | Dispute | Runtime side | Evidence |
| --- | --- | --- | --- |
| **A-30** [R] | **Brightness scale.** T1 vs the 全書 (WQC/W2) | The T1 scale is used for display; the contextual leaf refuses all scales | `BRIGHTNESS_DECISION.md` Q-BR-01 `OWNER_DECISION_PENDING`; `a3-brightness/BRIGHTNESS_RESOLUTION.md` |
| **A-31** [R] | **Tứ Hóa stem table** (Canh Khoa/Kỵ, Tân Quyền, Nhâm Khoa) | `tuHoaMap.json` = iztro. The contextual `tu_hoa` leaf goes UNRESOLVED when the registered tables disagree (`TU_HOA_SCHOOL_VARIANT`). | `TU_HOA_SCHOOL_VARIANTS.md` L45-69; DSP-01 (Nhâm Khoa: Thiên Phủ vs Tả Phù) |
| **A-32** [R] | **Chủ Mệnh.** The 全書 keys it to the Mệnh palace branch; the engine defaults to the year branch (`chuMenhBy`). | Year branch | `TU_VI_SCHOOL_VARIANTS.md` L41. Reference Chart 001 cannot discriminate: the year branch and the Mệnh branch are both Dậu. |
| **A-33** [R] | **Formation definitions.** 167 source-vs-formula observations over 63 formations. Example: **Phủ Tướng Triều Viên** (combo_54) is `AI_ACCEPTED` with `formulaComparison: CONFLICT`, `runtimeGap: rule_conflicts_with_span`, recommended `hold_runtime_change_for_separate_reviewed_pr`. It still matches structurally, including in Reference Chart 001. | Runtime rule | `docs/knowledge/combination-research.json` combo_54; `knowledge-wave-2/FORMATION_FORMULA_DISCREPANCIES.md` |
| **A-35** [R] | **Sex-scoped verses** (男命 / 女命 headers) used as counter-conditions (DSP-58, OPEN). Also schools absent from the corpus: Trung Châu, Phi Tinh / Tứ Hóa phái. | Lead ruling (rev. 4) | `SPECS.json` DSP-58; `schools.json` (only `vn-tam-hop-default` calculates) |

## 5. Missing evidence

| Id | Gap | Evidence |
| --- | --- | --- |
| **A-40** [R] | **No independent, print-authenticated witness.** W2, QA and IZ3 are one Qing iztro family. W1 (Ming, 內閣文庫) is AI-transcribed and pending 5 human image checks. Confidence is capped at MEDIUM. | `star-library-v2/SOURCES.md` L36-55, L121-127; `sources.json` (no `primary` entry) |
| **A-41** [R] | **Juan 1 and juan 3 of the 全書 are incomplete.** Juan 1 is the main blocker for formation definitions. | `full-knowledge-audit/SOURCE_AND_EDITION_AUDIT.md` L31, L45 |
| **A-42** [R] | **No source-stated synthesis method chosen.** The sources disagree on reading order, on natal vs hạn precedence and on "counting" 吉/凶. None gives numeric scores. | `knowledge-wave-2/INTERPRETATION_METHOD_COMPARISON.md` §4-10, L245 |
| **A-43** [R] | **No researched rule for borrowing stars into a vô chính diệu palace** (mượn sao xung chiếu). The corpus only has VCD *formations* (combo_63; V1 p.156 no.60, dependent text). | `FORMATION_AUDIT.md` L155-156, L268-269. Reference Chart 001: Tài Bạch (Tị) and Huynh Đệ (Thân) are VCD. |
| **A-44** [R] | **Temporal interpretation.** Classical Đại hạn / Tiểu hạn evidence is insufficient. The modern iztro profiles are AI-accepted for **calculation only**. Lưu tứ hóa and lưu tinh have no source. | `full-knowledge-audit/TEMPORAL_KNOWLEDGE_AUDIT.md`; `knowledge-wave-3/temporal/TEMPORAL_MATRIX.md` U-01…U-16 |
| **A-45** [R] | **Formation placeholders.** On the 1,152-chart cohort: 406 UNRESOLVED from the undefined auspicious set, 二殺, quorums and Tuần/Triệt; 364 from brightness; 29 from Tứ Hóa variants. Open owner questions: OQ-ML1, DSP-65, DSP-66. | `docs/planning/progress/2026-10-24_CONTEXTUAL_INTERPRETATION_V2.md` §7, §9 |
| **A-46** [R] | **Rights and source authentication are UNRESOLVED for every record** (161 + 14 + 12). Only a human owner may change them. | The three AI release ledgers; `RIGHTS_MATRIX.json` |
| **A-47** [R] | **Formation identity unlocated.** **Thiên Ất Củng Mệnh** (combo_35): `PASSAGE_NOT_LOCATED`, `SOURCE_INACCESSIBLE`, no competing witness. It still matches Reference Chart 001 under the runtime rule "Khôi, Việt tọa thủ hoặc xung chiếu Mệnh". *(Reclassified from SOURCE_SCHOOL_DISPUTE after the independent review.)* | `combination-research.json` combo_35; `full-knowledge-audit/FORMATION_AUDIT.md` L65, L176 |

## 6. Future enhancements (not implied to exist)

| Id | Enhancement |
| --- | --- |
| **A-50** | Star-interaction units: co-host pairs, meeting stars, giáp, xung chiếu, and Tứ Hóa effects per Hóa star. There is no Hóa-interpretation packet; `TU_HOA_RESEARCH.md` §E F1–F17 has method rules only. |
| **A-51** | Palace synthesis: an evidence-referenced aggregation of units per function palace, with tam phương tứ chính context. |
| **A-52** | Whole-chart synthesis: Mệnh/Thân, cục vs mệnh, overall pattern. Only where a sourced method exists; otherwise UNRESOLVED. |
| **A-53** | Temporal interpretation (Đại hạn, Tiểu hạn, lưu niên), only on sourced formulas or named, disclosed modern profiles |
| **A-54** | School selection as a real runtime input (today 2 of 9 `DEFAULT_SCHOOL` keys are wired, and no route passes a school) |
| **A-55** | An expert-verified golden set. **None exists.** Every fixture is engineering evidence (`TEST_STRATEGY.md` L24-30). |

## 7. Answers to the audit questions

**Incorrect domain assumptions.**
- A-01: brightness attributed to the wrong source.
- A-02: unsourced brightness on the Hóa, Xương, Khúc, Mã and Lộc Tồn rows, shown as fact.
- A-33/A-47: formations matched under definitions that conflict with (A-33), or are absent from (A-47), the sources.
- **Not found:** any code that treats "governs" as "occupies". `facts.governs` (Tử Vi: `quan_loc`) is display-only, and no matcher reads it [S]. The risk is presentation only. Tử Vi's general paragraph 2, "Sao được ghi là chủ cung Quan Lộc", appears in the inspector of whatever palace Tử Vi occupies; in Reference Chart 001 that is Phu Thê. The contract keeps the two relations apart (contract §3.2).

**Overgeneralized classical interpretations.**
- The legacy per-palace meanings (40 of 178 statements drop source conditions) are not served: `/api/meanings` returns 403 since #120 [R][S].
- The released Tử Vi record is attributed and conditioned (reviewed three times, #193/#194/#197).
- The remaining risk is synthesis-time over-generalization, which the contract forbids.

**Missing star-level capability:** A-10, A-11, A-18. **Missing palace and whole-chart synthesis:** A-15, A-42, A-51, A-52.

**Rule E limitations:** A-12, A-13.

**Source-versus-runtime discrepancies:** A-01, A-02, A-30 … A-33, A-47, A-21.

**Mixing of general knowledge and personal readings:** A-20 (attributed, mitigated by OD-UX-01); A-18 (a displayed brightness the interpreter refuses).

**Missing confidence, evidence and uncertainty semantics:** A-13, A-14, A-19. The internal fields exist (`confidence`, `disputes`, `locators`, `unresolvedRequirements`) but are not part of any public or synthesis contract.

## 8. Independent domain review (2026-10-25) and what changed

A separate AI review session (Claude, claude-opus-5-5; not a human or expert review) re-derived Reference Chart 001 through the production path and from the placement rules, and **agreed with every placement**. It also checked more than twenty file claims in this audit; all were confirmed.

It found errors in the first draft of the acceptance matrix, now corrected in [REFERENCE_CHART_001](REFERENCE_CHART_001.md):
- **Wrong dispute for Tử Vi / Phu Thê.** CSI-D-027 is -05 vs -06 (J2:577 破軍同刑克 vs J2:591 紫微同宜年長之妻). The host-only reading -01 does not apply.
- **Applicable source-stated clauses that had been omitted or softened:**
  - J2:800 廉貞同福薄 (Tham Lang with Liêm Trinh, thin fortune);
  - J2:751 加羊陀火鈴空劫有貶謫 (Thiên Tướng with malefics, demotion), with Kình Dương in Quan Lộc;
  - J2:691 / J2:700, the Vũ Khúc and Thất Sát co-host clauses (CSI-D-042).
- **Thiên Phủ / Mệnh.** The favourable reading of J2:237 (-14) had been omitted; it is UNRESOLVED on brightness. J2:239 grades Thiên Phủ at Dậu 旺, against T1 B. The conventions DSP-11, DSP-12 and DSP-64 had also been omitted.

It also found gaps that would have forced Codex to invent rules, now closed in the [contract](INTERPRETATION_DOMAIN_CONTRACT.md):
- node origin per path, with a rule-code table (§5.2);
- a result decision table and a decisiveness definition (§7);
- the relation source (§6.3);
- domain, locator and hash mappings (§14);
- the `not_applicable` dossier section (§8).

A-34 was reclassified as A-47 (MISSING_EVIDENCE).

A second pass re-checked these fixes. It found four new inconsistencies, now corrected:
- the Vũ Khúc/Thất Sát co-host units now follow the same CONTESTED-if-contradicts rule as Phu Thê (R-P2-4);
- the contract now defines admissible alternative readings, so DSP-12 is non-decisive where its alternative concerns another list or is structurally impossible;
- a formation definition conflict is UNRESOLVED, never CONTESTED;
- an unknown sex evaluates UNRESOLVED, not NOT_EVALUABLE.

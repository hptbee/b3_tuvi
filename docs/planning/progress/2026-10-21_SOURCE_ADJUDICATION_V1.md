# Progress report: Source Adjudication & Claim Semantics V1 (2026-10-21)

**Baseline:** `main` at `1e82fb9` (#128–#140 merged). The sprint's work is in Draft PRs; anything marked "PR" is not on `main` until merged. This is an evidence report, not a completion percentage. The four kinds of progress are kept apart throughout:

- **Implementation coverage:** what the code does and tests check.
- **Source confidence:** how well a rule matches its registered source.
- **Human approval:** recorded owner or panel decisions. AI work never counts.
- **Release readiness:** whether anything may be shown publicly.

## Headline figures (before → after this sprint)

| Measure | Before | After | Note |
| --- | --- | --- | --- |
| Internal claims | 14 | 14 | No claim added or changed |
| Cohort applicability | 647/1,152 (56.16%), 770 hits | 647/1,152 (56.16%), 770 hits | Byte-identical eligibility output |
| Claims semantically classified | 14 (aligned 7, owner decision 7) | 14; all 7 owner-decision claims have ≥ 2 quantified readings and an AI recommendation | Decision packets PR |
| Confirmed over- or under-match | 0 | 0 | Unchanged; proof standard kept |
| Independently validated cases (Codex, #140) | 8 HKO calendar cells; 16,128 eligibility decisions | Unchanged | Independent oracle scope is HKO cells only |
| Source Review readiness items (140) | 52 available, 33 partial, 14 missing, 41 human decision | Unchanged statuses; 7 claims now have decision packets | No item scored or MET |
| Recorded human approvals for claim semantics | 0 | 0 | 26 distinct open owner decisions registered (27 rows; D-13 = Q-BR-05) |
| Release grants (`RECORD_GRANTS`) | empty | empty | — |

## Domains

### 1. Chart calculation
- **Previous:** sound for 1800–2199; pre-1800 tables corrupt; pre-1582 calendar mismatch (#128).
- **Current, verified:** unchanged. Codex #140 added 8 Hong Kong Observatory calendar cells (UTC+8 scope) and rule-derived checks; there are no expert-verified goldens.
- **Remaining:** supported-range decision (OD-CHART sub-decision 3); an independent Vietnamese (UTC+7) calendar oracle.
- **Next:** owner decides the range.

### 2. Formation matching
- **Previous / current:** 63 formulas; combo_15 grade labelled (#117).
- **Remaining:** E-11 needs R-B3. Claim #1 overlaps `kinh_da_giap_menh` on every Giáp Mệnh-at-Dần chart (structural, 72/72). Classed UNRESOLVED (C2 in the contract PR).
- **Next:** decide whether the verse condition makes it an exclusion (D-01).

### 3. Internal interpretation
- **Previous / current:** 14 claims, 9 palaces, 647/1,152. Phụ Mẫu, Tử Tức and Tật Ách have 0 claims (no safe candidate, #131, #138).
- **Completed this sprint:**
  - An inactive v1 claim-semantics contract (host classes, six qualifier kinds, gender rules, contradiction fields).
  - Source-to-predicate traceability tests and a public-withholding test over all 1,152 charts.
  - A validator gap closed: contradicts/supports links on interpretation claims, opt-in.
- **Next:** wire the opt-in link check after the owner's contradiction decisions.

### 4. Claim semantic correctness
- **Previous:** 7 aligned, 7 owner decision, 0 confirmed defects.
- **Current:** unchanged classifications. The 7 disputed claims (#1, #2, #7, #9, #12, #13, #14) now have quantified readings, reproducible cases, and AI recommendations under two shared rules (R-CO co-host precedence, R-ZONE host-palace default). AI-recommended cohort effects:

  | Claim | Fires before | Fires after |
  | --- | --- | --- |
  | #1 | 2 | 2 |
  | #2 | 22 | 28 |
  | #7 | 18 | 14 |
  | #9 | 92 | 74 |
  | #12 | 88 | 45 |
  | #13 | 96 | 30 (56 without male-only) |
  | #14 | 114 | 56 (provisional on Q-BR-05) |

  Applying all of these would change the cohort; nothing is applied.
- **Contradictions:** 18 candidates classified. 0 genuine contradictions and 0 profile disagreements; 6 complementary, 5 different-context, 8 unresolved.
- **Codex handoff (#140 §7):** reconciled. #11's Dậu branch agrees with the opening (claims #8–#14 audit); #1, #2, #9 and #14 are covered by the decision packets.
- **Next:** the owner works through the decision register.

### 5. Source validation
- **Previous / current:** Source Review 0/19 candidates; the 14 claims are unscored. Decision packets and c7/c9 briefs are prepared.
- **Brightness:** no profile can yet be a source-scoped fact.
  - The runtime table equals Tân Biên T1 on 168/168 cells; Q-BR-02 is needed to record it.
  - W2 has 9 cells that cannot be filled.
  - WQC needs registration plus approval of an inferred identity (Q-BR-03).
- **Next:** appoint the c7 panel and an independent c9 designer; decide Q-BR-02.

### 6. Public interpretation
- **Status:** not released. No grants; rights holders UNKNOWN. A test now confirms withheld semantics never reach public output.

### 7. Time-based analysis
- **Previous / current:** modern Đại hạn/Tiểu hạn placements; opt-in derived tuổi mụ (#130). Classical periods, Lưu niên and Lưu tinh are blocked by evidence. Unchanged this sprint.

### 8. AI narration
- **Status:** not started (gated on public interpretation). Unchanged.

### 9. Release readiness
- **Status:** OD-CHART undecided. Chart-only gates as in [CHART_ONLY_RELEASE_READINESS.md](../CHART_ONLY_RELEASE_READINESS.md). Unchanged.

## Next sprint (recommended)
1. **Owner decisions:** work through the register (start with X-01 precedence/R-CO and X-02 tail scope/R-ZONE, which settle most claim options), Q-BR-02, and the supported date range.
2. **Approved predicate changes:** for each decided claim, add a separate PR changing the predicate, with the packet's positive and negative cases as regression tests and a cohort delta report.
3. **Human review:** appoint the c7 panel and the c9 designer, using the packets.
4. **Brightness:** if Q-BR-02 is approved, add the versioned Tân Biên brightness fact with a `brightness_in` leaf (design is in the brightness adjudication PR).

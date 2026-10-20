# Interpretation and Source Review readiness (W4)

**Status:** AI analysis at `main` `669a4fb`, 2026-10-20. This is an evidence map, not a review. Nothing here is human or expert verification, a Source Review gate result, a c9 case, a rights or legal conclusion, or a release grant. No code, claim, packet, test, Tứ Hóa profile or release setting was changed. All 14 claims stay `releasePermission: withheld`, and `RECORD_GRANTS` stays empty.

Inputs: [active roadmap](../../planning/TUVI_ACTIVE_ROADMAP.md) §3–§5, §8, §11; [coverage note](INTERPRETATION_COVERAGE.md); [`interpretation-claims.json`](../../knowledge/interpretation-claims.json); [`releasePolicy.js`](../../../backend/src/knowledge/projection/releasePolicy.js); [`sourcePalaceBinding.js`](../../../backend/src/knowledge/sourcePalaceBinding.js); [`eligibility.js`](../../../backend/src/interpretation/eligibility.js); [`conditionEval.js`](../../../backend/src/engine/conditionEval.js); [`conditional/contract.js`](../../../backend/src/knowledge/conditional/contract.js); [Source Review readiness](../../knowledge/research/citation-readiness-v1/source-review-readiness/READINESS.md); [Source Review batch 1](../../knowledge/research/human-review-preparation-v1/SOURCE_REVIEW_BATCH_1.md); [targeted closure assessment](../../knowledge/research/targeted-closure-v1/FINAL_ASSESSMENT.md), [R1](../../knowledge/research/targeted-closure-v1/r1-palaces/R1_COVERAGE.md) and [R6](../../knowledge/research/targeted-closure-v1/r6-rights/PUBLICATION_PATH.md).

**Path note.** The brief named `backend/src/interpretation/contract.js`, which does not exist. The condition contract is `backend/src/knowledge/conditional/contract.js` (the Sprint 3B foundation). The 13 source-palace claims are evaluated by a different evaluator, `backend/src/engine/conditionEval.js`, called from `eligibility.js:110`. That is the two-evaluator split already tracked as E-06.

## 0. Reproduced measurements

`node backend/scripts/interpretationApplicability.mjs` at `669a4fb`. The output **matches** the roadmap and the coverage note, with no difference:

| Field | Value |
| --- | --- |
| Cohort / input sha256 | `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1` / `832ede7a…` |
| Charts with at least one claim | 647 of 1,152 (56.163%); 505 with none |
| Claims / palaces with claims | 14 / 9 |
| Claim hits / charts with 2 claims | 770 / 123. Histogram: 0 → 505, 1 → 524, 2 → 123 |
| Unresolved | 0 for every claim and every palace |
| Phụ Mẫu, Tử Tức, Tật Ách | 0 positive, 1,152 negative |

A separate read-only run of `evaluateClaimRelease(claim, verifyInterpretationBinding(claim))` over all 14 claims returns `internalAllowed: true` and `publicAllowed: false` for each. Each has the single public reason `PUBLIC_RELEASE_WITHHELD`. `RECORD_GRANTS` is `{"runtimeApproval":[],"publicRelease":[],"sourceReview":[]}` (`releasePolicy.js:27-31`).

## 1. The 14 withheld claims

### 1.1 Key finding: the 14 claims have no Source Review scoring

The c1–c10 standard (`knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md:13-22`) has been scored only for the **19 Source Review candidates**: formations, Tứ Hóa, brightness, `dai_han_anchor` and NC-01..03 (`READINESS.md:23-43`).

- No claim id from `interpretation-claims.json` appears in `READINESS.json` or in `HUMAN_REVIEW_PRIORITY_MATRIX.json`. A search for the `interp-` prefix finds 0 hits in each.
- So for every claim, every criterion c1–c10 is **NOT SCORED**. This is not MET and not NOT_MET: no record exists.
- The tables below list what evidence exists *toward* each criterion. That evidence is not a score.
- Each claim's `sourceReviewStatus: AI_CROSS_REVIEWED` comes from two model reviews: `gpt-6.1-sol` and `gpt-6-astra` for the 13 Juan2 claims, and `grok-4.7-high` and `gpt-5.6-terra-medium` for Tử Phủ (`docs/knowledge/interpretation-decisions/*.json`, field `reviewers`).
- These are AI reviews. Under roadmap §0 rules and §11, they are not Source Review.

Bringing the claims into Source Review needs an owner decision on scope, on top of HW3-C-08, HRP-01 and PANEL-APPOINT (R-B1). That decision does not exist. **Needs owner.**

### 1.2 Identity, binding and runtime (actual)

Every claim has `approvedForInterpretation: true`, `interpretationStatus: sourced`, `expertVerified: false` and `releasePermission: withheld`. "Line" below is the line of `claimId` in `interpretation-claims.json`. `releasePermission` sits 5–12 lines below it: L18, 47, 119, 164, 226, 275, 325, 387, 433, 481, 529, 577, 626 and 677.

| # | Claim id (line) | Palace | Source / edition / locator | Binding (actual; "verified" is the runtime binding-check status, not human or expert verification) | Cohort + / − | Open items carried in `limitations` (c5/c6/c10-relevant) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `interp-tu-phu-dong-cung-giap-menh` (L6) | Mệnh | `thai-thu-lang-tan-bien` (T1) / `tan-bien-retypeset-277-cover-1956` / `phu-giai/57` | verified (formula path, `tu_phu_dong_cung`, `yearStem` Giáp) | 2 / 1150 | Giáp only; breaking not implemented; grade not certified; one verse part not in the wording |
| 2 | `interp-quanshu-tai-bach-tu-vi-four-adverse-host` (L34) | Tài Bạch | iztro Juan2 transcription / `iztro-juan2-2f00e2ab0c80` / `juan2/財帛宮/紫微` | verified, `source_palace_interpretation` | 22 / 1130 | Không/Kiếp aliases not implemented; sufficient subset only |
| 3 | `interp-quanshu-phuc-duc-dong-luong-host` (L106) | Phúc Đức | same / `juan2/福德宮/天同` | verified, source_palace | 20 / 1132 | Đồng/Cự tension not adjudicated |
| 4 | `interp-quanshu-quan-loc-co-cu-dau-host` (L151) | Quan Lộc | same / `juan2/官祿宮/巨門` | verified, source_palace | 4 / 1148 | Modifier not evaluated; following adverse clause retained |
| 5 | `interp-quanshu-phuc-co-cu-host` (L213) | Phúc Đức | same / `juan2/福德宮/天機+巨門` | verified, source_palace | 18 / 1134 | Added adverse clauses not evaluated; Không/Kiếp aliases |
| 6 | `interp-quanshu-tai-tuvi-pha-quan-host` (L262) | Tài Bạch | same / `juan2/財帛宮/紫微+破軍` | verified, source_palace | 10 / 1142 | Reciprocal context not harmonised; adverse clauses not evaluated |
| 7 | `interp-quanshu-quan-co-cu-mao-host` (L312) | Quan Lộc | same / `juan2/官祿宮/巨門` | verified, source_palace | 18 / 1134 | As #4 |
| 8 | `interp-quanshu-thien-di-thien-luong-host` (L374) | Thiên Di | same / `juan2/遷移宮/天梁` | verified, source_palace | 96 / 1056 | Opening note only; cohost branches not evaluated |
| 9 | `interp-quanshu-no-boc-thien-luong-host` (L420) | Nô Bộc | same / `juan2/奴仆宮/天梁` | verified, source_palace | 92 / 1060 | As #8; historical servant role |
| 10 | `interp-quanshu-thien-di-cu-mon-host` (L468) | Thiên Di | same / `juan2/遷移宮/巨門` | verified, source_palace | 98 / 1054 | As #8; six-adverse intensifier not evaluated |
| 11 | `interp-quanshu-dien-trach-thien-co-host` (L516) | Điền Trạch | same / `juan2/田宅宮/天機` | verified, source_palace | 92 / 1060 | As #8; Mão/Dậu cohost distinction not evaluated |
| 12 | `interp-quanshu-huynh-de-tu-vi-host` (L564) | Huynh Đệ | same / `juan2/兄弟宮/紫微` | verified, source_palace | 88 / 1064 | Cohost and adverse branches not evaluated; numeric counts not evaluated |
| 13 | `interp-quanshu-phu-the-thien-luong-host` (L613) | Phu Thê | same / `juan2/夫妻宮/天梁` | verified, source_palace | 96 / 1056 | As #12; historical gender and age wording; transcription not emended |
| 14 | `interp-quanshu-phu-the-thien-tuong-host` (L664) | Phu Thê | same / `juan2/夫妻宮/天相` | verified, source_palace | 114 / 1038 | As #12; Liêm Trinh brightness branch not evaluated |

The Juan2 binding is hard-coded to one pin, one HTML digest and one profile (`sourcePalaceBinding.js:8-14`). It is checked by `verifySourcePalaceBinding` (`sourcePalaceBinding.js:374`).

### 1.3 c1–c10: evidence present vs missing (applies per group; nothing is MET)

Group Q = claims 2–14 (iztro Juan2). Group T = claim 1 (Tân Biên).

| Criterion | Evidence present (Q) | Evidence present (T) | Missing for both |
| --- | --- | --- | --- |
| c1 source/profile identity | Pin, digest and profile are pinned and verified (`sourcePalaceBinding.js:8-14`). `authenticated: false` and `originalEditionAuthenticated: false` are checked at `:287-288` | Digital file accepted by the owner as working text only (`sources.json:283`); `originalEditionAuthenticated: false` (`sources.json:289`) | A human acceptability judgment; print identity |
| c2 governing text | Span, context and full-section files are frozen in the `juan2-palace/*` packets | `docs/knowledge/passages/tu-phu-dong-cung/span.txt` | Panel ratification of governing scope |
| c3 operands | `conditionTree` is explicit (star_present / same_palace / branch / and / or), with a digest in the binding (`sourcePalaceBinding.js:309`) | `formulaCatalogId` plus `yearStem` | Human acceptance of operands |
| c4 endpoints | Direct host only (`limitations: direct_host_only`) | Formula geometry | Human acceptance |
| c5 modifiers | Retained but **not evaluated**: every row of §1.2, last column | Grade not certified | Accepted modifier semantics |
| c6 exclusions | Adverse tails retained, not evaluated (#2, #4–7, #10, #12–14) | Breaking not implemented (`eligibility.js:166-168`) | Accepted exclusions and precedence |
| c7 profile/panel | None | None | A PANEL decision per exact scope (TPL-C7). No panel is appointed (R-B1, R-B7) |
| c8 provenance/rights | Bounded span and hash. iztro MIT notice vs "all rights reserved" footer unresolved (`sources.json:248`) | T1 rights holder `UNKNOWN` | Owner rights records (R-B2) |
| c9 independent cases | Fixtures were model-derived ("independently derived" by models; `foundational-family-packet/CURRENT_STATUS.md:3,7`). They are not c9 cases | Two real charts in the cohort | A human DESIGNER who did not write the packets (R-B7) |
| c10 no ambiguity | The open items in §1.2 (for example Đồng/Cự tension, uncollated W1 variants in `evidence-integration/CLAIM_IMPACT_CHECK.md:9-19`) remain | Verse part outside the wording | An accepted bounded reading |

### 1.4 Rights state of the source text (no legal conclusion)

- **Group Q (13 claims).** The text is from the iztro transcription page. The MIT notice and the footer's all-rights-reserved statement conflict (`sources.json:248`; `READINESS.md:92`). R6 adds an owner tension: the inherited advice "do not use or display its transcription page" conflicts with the claims built from it (D-R6-11, `PROPOSAL.json:312-315`).
  - **Discrepancy:** D-R6-11 and FINAL_ASSESSMENT §2.7 say "all 14 claims". Only 13 use the iztro page; claim 1 uses T1.
- **Group T (claim 1).** T1 rights holder `UNKNOWN` (roadmap §5; A12). A12 classes retaining T1 passages in product text as `BLOCKED (REQUIRES_RIGHTS_CLEARANCE)`.
- **Inventory scope gap.** The 1,982-occurrence quotation inventory scanned only `docs/knowledge/research/` (`source-reproducibility-v3/quotation-rights/README.md:49`). `interpretation-claims.json`, `docs/knowledge/interpretation-decisions/`, `docs/knowledge/reviews/` and `docs/knowledge/passages/` (including the T1 span for claim 1) were outside that scan. Their quotation state is `UNKNOWN`.
- **Measured (no text reproduced).** Two `approvedWording` fields, #4 and #13, contain one Han run of 5 characters. Every other claim's longest run is 4 or less. This is informational only, and relevant only if R6 safeguard 6 is ever adopted.

### 1.5 What blocks release, per claim

The blocker set is **identical for all 14**. None of these blockers is engineering.

| Blocker | Evidence | Owner of the next act |
| --- | --- | --- |
| `releasePermission` is not `owner_released`. That is the only release value (`eligibility.js:114-116`; `releasePolicy.js:103-105`) | `interpretation-claims.json` L18…L677 | Owner |
| The claims are outside Source Review scope; c1–c10 are not scored | §1.1 | Owner (scope), then the standard owner (HW3-C-08) |
| c7 panel decision | No panel appointed | Owner (PANEL-APPOINT), then the panel |
| c9 human designer | None engaged | Owner, then the designer |
| Rights for any shown text | §1.4 | Owner plus legal advisor (R-B2, D-R6-11) |
| Scoring addendum after panel records | `SOURCE_REVIEW_BATCH_1.md:10` | Standard owner |

**Engineering ready per claim:** none is needed to unblock release, and none would. Claim 1 also carries `breaking_not_implemented`. Implementing breaking would change runtime eligibility, so it needs its own approved scope; it is not ready.

## 2. Phụ Mẫu, Tử Tức, Tật Ách: gap analysis

**Why there are 0 claims.** No source-bound claim exists for these palaces. The two earlier tranches deferred them because the section preambles govern the reading through composite natal, opposite-palace, brightness and day/night context (`R1_COVERAGE.md:12-16`). R1's outcome is `NO_NEW_EVIDENCE` (`R1_COVERAGE.md:3-6`):

- **Tử Tức, Tật Ách: `INSUFFICIENT_EVIDENCE`.** Every Juan2 star entry is a child-count/sex, illness or calamity statement (`:40-41`). The other candidates are health-, fertility- or medically deterministic (`:74-78`). Reaching coverage needs new primary evidence. A policy change alone would not suffice, unless the owner chose to allow such attributed history, which the contract forbids (`:137`).
- **Phụ Mẫu: R1-PM-Q1 stays withheld.** It is `TEXTUALLY_SUPPORTED` and `REQUIRES_POLICY_CHANGE` (`:70`). It is a Kình-or-Đà host predicate (190/962; +74 charts; hypothetical 721/1152, `:118`). Its blockers:
  - a WS1 edition is not registered, and the binding pins a single edition (`:123`; `sourcePalaceBinding.js:8-14`);
  - rights are `UNKNOWN`;
  - its valuation implies adverse-for-parents, and a harm-paraphrase ban applies (`:88-94`);
  - 90 of 90 Kình positives are confounded with Lộc Tồn in Mệnh, so fixtures cannot separate them (`:103`);
  - two independent reviews must decide whether the qualifiers become conditions (`:127-132`).

  This document does not propose it.
- **Preamble operands that do not exist (all three palaces)** (`:138-144`):
  - source brightness (today `unresolved`; engine brightness is not source brightness);
  - a day/night birth convention (576 cohort charts sit on boundary hours 6 or 18);
  - a 南斗/北斗 triad tally;
  - an empty-host-to-opposite rule.

**Operators the R1-PM-Q1 qualifiers would need, against what the code supports today:**

| Qualifier (R1 line) | Needed operand | Supported today? |
| --- | --- | --- |
| Kình exception for 四墓 birth years; Đà exception for 辰戌丑未 birth years (`:107-111`; 62 of 190 positives) | Birth-year branch membership (set) | **No.** `conditionEval.js:7-23` has no year operand. `contract.js:65,69` admits only `star_present`, `star_absent`, `same_palace`, `opposite` and `branch` (palace branch), plus `unresolved` for `brightness`, `tu_hoa`, `formation`, `r10` and `xian_gong`. There is no year option. |
| 六甲六庚 stem clause (`:114`; 24 of 90 Kình positives) | Birth-year stem set **exclusion** | **No.** The claim-level `yearStem` is one string compared for equality (`eligibility.js:151-154`). It is not a set and not an exclusion. |
| 卯酉 placement clause (`:113`) | Palace branch | **Yes.** `branch` (`conditionEval.js:20`; `contract.js:75-78`). Its content is harm-deterministic, so it is excluded on content grounds, not for engineering reasons. |
| 北方生人 birth region (`:108`) | Not derivable from a chart | **Cannot be an operator.** It could only be declared unevaluated. `contract.js:65` has no operand value for it. |

The data an operator would read does exist: `chart.lunar.canName` and `chiName` (`normalizeChart.js:167-168`).

**Operator proposal: `INSUFFICIENT_EVIDENCE`. No implementation-ready proposal is made.** The reasons are below.

1. No reviewer has decided that these qualifiers must become conditions (`R1_COVERAGE.md:131`).
2. The only candidate that would use them is itself `REQUIRES_POLICY_CHANGE`.
3. Year-branch and year-stem semantics depend on the birth-year boundary convention. That is owner-pending (TP-03, HW3-C-10, R-B6). An operator would freeze an undecided convention.
4. The confound in (`:103`) means positive and negative fixtures cannot isolate the predicate.

Adding an operator now would be speculative engineering with no consumer.

## 3. Coverage limitations: what 56.16% means

**Cohort.** 12 solar years (1984–1995, one stem-branch cycle, so 12 of 60 Can-Chi years) × 12 months on day 15 × 4 hours (0, 6, 12, 18) × 2 genders = 1,152 synthetic inputs (`INTERPRETATION_COVERAGE.md`). Notes on the sampling:

- Only 4 of the 12 two-hour branches are sampled.
- Hours 6 and 18 are day/night boundary hours (576 charts).
- Each stem appears in only 2 years. Giáp years give 192 charts: 1,152 − 960 `year_stem_not_met` for claim 1.
- The production calendar and engine conventions are used. They are not expert goldens.

**It means:** in this fixed grid, 647 inputs have at least one *internal, withheld* source note whose binding verifies and whose runtime predicate is satisfied.

**It does not mean any of the following:**

- population prevalence (the grid is not a birth-date distribution);
- interpretation completeness (each note is an opening annotation or a paragraph subset with modifiers not evaluated, §1.2);
- correctness, empirical accuracy or expert approval;
- public or user-visible coverage (0 claims are released);
- palace coverage (9 of 12 palaces);
- product completion.

A negative is an evaluated non-match, not evidence that the source is silent. 123 charts count once despite two claims. 770 claim hits is not a chart count.

## 4. Ready now / blocked / needs owner

### Ready now (engineering, internal only, no policy decision, no behaviour change)

Each item needs an explicit request to start (roadmap §7). Backend unit tests come first, per the [test strategy](TEST_STRATEGY.md); no browser test is needed.

| Id | Work | Acceptance tests |
| --- | --- | --- |
| RN-1 | Pin the full 14-claim snapshot in `backend/test/interpretationApplicability.test.mjs`. Today it pins 7 claim counts; 647 is pinned only in `sourcePalaceFamily.test.mjs:163`. The file is already registered (`runTests.mjs:39`). | (a) `perClaim[id].positive` equals the 14 values in §1.2, with negative = 1152 − positive and unresolved 0. (b) `perPalace` positives: phu_the 210, thien_di 194, dien_trach 92, no_boc 92, huynh_de 88, phuc_duc 38, tai_bach 30, quan_loc 22, menh 2, and **phu_mau, tu_tuc, tat_ach 0**. (c) `summary` is 647 / 505 / 770 / 123, and the histogram is {0: 505, 1: 524, 2: 123}. (d) Mutating any one claim's eligibility in a cloned report makes the comparison show a non-zero delta. |
| RN-2 | Claim-release invariant over real data, extended. `knowledgeProjectionLive.test.mjs:79-88` already runs `evaluateClaimRelease` on the real claims and asserts `publicAllowed: false` with `PUBLIC_RELEASE_WITHHELD`. RN-2 adds what that test does not pin: `internalAllowed`, the exact reason list, the claim count, and empty `RECORD_GRANTS`. | For every claim in `interpretation-claims.json`: `verifyInterpretationBinding(c).ok === true`, `evaluateClaimRelease(c, binding)` gives `internalAllowed === true`, `publicAllowed === false`, and the public reasons deep-equal `['PUBLIC_RELEASE_WITHHELD']`. Every `RECORD_GRANTS` array has length 0. The claim count is 14. |
| RN-3 | E-06 boundary pin: document and test which evaluator serves which path | (a) The `OPERATORS` ids in `conditionEval.js` deep-equal the current 15-id list. (b) Every claim `conditionTree` uses only `and`, `or`, `star_present`, `same_palace` and `branch`. (c) `validateInternalCondition` rejects or flags `UNKNOWN_OPERATOR` for an op outside `contract.js:69`. (d) `evaluateCondition({op: 'year_branch', …})` returns `not_implemented` (fail closed; the generic case is already covered at `conditionEval.test.mjs:70`). (e) The doc states that claims use `conditionEval` (`eligibility.js:110`). |
| RN-4 | Read-only quotation detection outside the v3 inventory scope (§1.4): `interpretation-claims.json`, `interpretation-decisions/`, `reviews/`, `passages/`. Counts only, in a new research script. No frozen file is edited and no text is printed. | The script writes nothing and exits 0. It prints per-file counts by source class (T1/V1/H1/iztro/Qing) and max Han-run length. It is deterministic across two runs. It is registered in the research CI suite. Its output reproduces the §1.4 measurement for #4 and #13. |

### Blocked (blocker named)

| Item | Blocker |
| --- | --- |
| Release of any of the 14 claims | `owner_released`; Source Review scope plus c1–c10 (c7 panel, c9 designer); rights (§1.5) |
| R1-PM-Q1 (Phụ Mẫu) | Policy change (Qing-witness claim; family-adjacent valuation); WS1 edition; rights `UNKNOWN`; two reviews |
| Tử Tức, Tật Ách claims | `INSUFFICIENT_EVIDENCE`: new primary evidence needed; contract forbids health/fertility history |
| Year-branch / year-stem-exclusion operators | `INSUFFICIENT_EVIDENCE` (§2); R-B6 year boundary convention |
| Preamble operands (source brightness, day/night, triad tally, empty host) | R-B6 profile/calendar decisions; source brightness ≠ engine brightness |
| Claim 1 breaking evaluation | Needs its own approved scope; changes eligibility |
| `/analyze` exposure of withheld claim ids and locators | E-02, gated by OD-CHART |

### Needs owner

- Whether the 14 claims enter Source Review at all, plus HW3-C-08, HRP-01 and PANEL-APPOINT (R-B1, R-B7).
- Rights: RP-01..04, R-3/4/5 (R-B2). D-R6-11 iztro tension, with its "14 vs 13" count corrected.
- Wording policy for family-adjacent negative valuation, and Qing-witness claim policy (R1-PM-Q1 prerequisites).
- R-B6 calendar and year-boundary conventions, before any year-level operator.

The Tứ Hóa runtime profile is untouched by everything above. Enabling the R6 preview, or any release, is **not** proposed.

## 5. Unknowns

- Whether any human has assessed any claim: no record exists, so `UNKNOWN`. AI reviews are not that.
- Quotation state of files outside the v3 inventory scope: `UNKNOWN` until RN-4.
- Rights holders of T1, V1 and H1, and the iztro footer: `UNKNOWN`.

*Prepared by worker W4, model `claude-opus-5-5`. AI analysis only.*

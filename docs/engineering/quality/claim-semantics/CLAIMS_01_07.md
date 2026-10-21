# Claim semantics audit, claims #1–#7

**Status:** AI analysis (model `claude-opus-5-5`) on branch `claude/claim-semantics-01-07` from `main` `681fcdb`, 2026-10-21. Analysis only: not a Source Review score, a panel decision, a c9 case, human or expert verification, a rights conclusion or a release. No claim, runtime code, test, `RECORD_GRANTS` or frozen file was changed; all claims stay withheld. Protected text is described, not quoted; Han runs are at most 4 characters; no T1, V1 or H1 text appears.

Machine-readable twin: [`claims_01_07.json`](claims_01_07.json). Reproducer (read-only, no network, no writes): [`repro_01_07.mjs`](repro_01_07.mjs). Starting hypotheses: [claim quality audit](../CLAIM_QUALITY_AUDIT.md) §2 rows #1–#7; numbering follows [Source Review preparation](../SOURCE_REVIEW_PREP.md) and [interpretation readiness](../INTERPRETATION_READINESS.md).

## 0. Method

- Claims are records 1–7 of [`interpretation-claims.json`](../../../knowledge/interpretation-claims.json) (lines 6, 34, 106, 151, 213, 262, 312).
- Cohort: the 1152 inputs of `backend/scripts/interpretationApplicability.mjs:15-20`, cast as at `:32-38`. An input tuple is `{year, month, day: 15, hour, gender}`. Hits are taken from the real runtime gate (`interpretChart` → `claimEligibility`), not re-implemented.
- Context per hit: host-palace stars, the two flanking palaces, the opposite palace and the two tam-hợp palaces. "Six adverse" = Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp. Engine brightness is not source brightness.
- Run: `node docs/engineering/quality/claim-semantics/repro_01_07.mjs` (counts), add `--cases` (every hit with context), `--latent` (claim #1 only, a scan **outside** the cohort; labelled as such and never used for confirmation). All seven span and context digests re-hash to the recorded values; all six recorded wording digests match. Claim #1's decision records no digests.

Classification rules (also in the JSON):

| Class | Rule |
| --- | --- |
| `OVERMATCH_CONFIRMED` | (a) the committed span/context makes the qualifier a mandatory condition of the same governing statement, and (b) at least one cohort chart fires while that condition fails |
| `UNDERMATCH_CONFIRMED` | the governing clause is satisfied on at least one cohort chart where the predicate does not fire |
| `SEMANTICALLY_ALIGNED` | the predicate equals the mandatory conditions of the governing clause; unevaluated clauses are separate and either have the same valence or are unmet in the cohort |
| `REQUIRES_OWNER_DECISION` | the literal predicate matches, but an authority or clause-scope question that the committed text cannot settle decides whether cohort hits are in scope |
| `INSUFFICIENT_EVIDENCE` | the committed files cannot establish the governing statement or its conditions |

## 1. Summary

| # | Claim | Fires | Class | Confirmed or suspected |
| --- | --- | --- | --- | --- |
| 1 | Tử Phủ Giáp Mệnh | 2 | `REQUIRES_OWNER_DECISION` | Over-match **suspected**, not confirmed: the no-Sát condition fails in the cohort only if flanking palaces count |
| 2 | Tài Bạch Tử Vi + four adverse | 22 | `REQUIRES_OWNER_DECISION` | Under-match **suspected**, not confirmed: 6 cohort charts have Không/Kiếp only, but all 6 are co-host charts, so the under-match depends on co-host scope and on what 空劫 refers to |
| 3 | Phúc Đức Đồng + Lương | 20 | `SEMANTICALLY_ALIGNED` | none |
| 4 | Quan Lộc Cơ + Cự at Dậu | 4 | `SEMANTICALLY_ALIGNED` | tail suspected; 0/4 meet it |
| 5 | Phúc Đức Cơ + Cự | 18 | `SEMANTICALLY_ALIGNED` | tails have the same valence (6/18 meet them) |
| 6 | Tài Bạch Tử Vi + Phá | 10 | `SEMANTICALLY_ALIGNED` | overlap with #2 on 2 charts (an inter-claim precedence question) |
| 7 | Quan Lộc Cơ + Cự at Mão | 18 | `REQUIRES_OWNER_DECISION` | opposite-valence tail met on 4/18; not an over-match by rule (a) |

Hypotheses from the claim quality audit that this audit **does not** uphold as over-matches: #2's co-host attachment, #4's and #7's co-applying 入廟 clause (it is a separate opening clause, not a qualifier of the Cơ branch), #5's and #6's tails. None meets rule (a). #2's under-match is also not confirmed, because every one of its 6 cases is a co-host chart.

## 2. Per-claim findings

### #1 `interp-tu-phu-dong-cung-giap-menh` — `REQUIRES_OWNER_DECISION`

- **Provenance.** `thai-thu-lang-tan-bien` → `tan-bien-retypeset-277-cover-1956` → `phu-giai/57`. Span [`passages/tu-phu-dong-cung/span.txt`](../../../knowledge/passages/tu-phu-dong-cung/span.txt), sha256 `107476e3…b559b`. The formula decision [`decisions/tu-phu-dong-cung.json`](../../../knowledge/decisions/tu-phu-dong-cung.json):13 pins `f58dc469…` over the span without its final LF. Interpretation decision [`tu-phu-dong-cung.json`](../../../knowledge/interpretation-decisions/tu-phu-dong-cung.json) (`AI_CROSS_REVIEWED`) has no `sourceDigest`, `contextFile` or `wordingDigest`; the pins live in `backend/src/knowledge/interpretationBinding.js:10-37`. Wording sha256 `59501bc9…` is not recorded. Reviews: [`review-a`](../../../knowledge/reviews/tu-phu-dong-cung-interpretation/review-a.json) and [`review-b`](../../../knowledge/reviews/tu-phu-dong-cung-interpretation/review-b.json). Rights T1, holder UNKNOWN.
- **Governing statement (described).** Span line 1 is a verse: Tử Vi and Thiên Phủ in one palace, *with no Sát* → a Giáp-year person is blessed for life. Line 2 is a modern commentary. It places the configuration in Mệnh at Dần/Thân, then (the approved sentence) says with a certainty marker that Giáp-year people with "this configuration" are blessed for life and gain wealth and rank. Other stems get a weaker favourable sentence.
- **Runtime predicate.** There is no `conditionTree`. Formula `tu_phu_dong_cung` (`backend/src/data/formulaV1.mjs:94-99`): Mệnh, branch ∈ {Dần, Thân}, Tử Vi and Thiên Phủ in the same palace, profile `tan-bien`. It is gated at `eligibility.js:148`, `:155-161` (bound hit on the same palace), with year stem `chart.lunar.canName === 'Giáp'` at `:151-154`.
- **Conditions.** Positive: the five above. Negative: none. Unevaluated: the verse's no-Sát exclusion (no operand), grade, breaking.
- **Ambiguities.** (1) Authority: "this configuration" in the commentary may refer to the verse (which carries no-Sát) or to the preceding commentary sentence (which omits it); review A noted the gap, review B did not treat it as part of the sentence. (2) Scope of Sát: host only, tam phương tứ chính, or flanks. (3) Membership: four stars or six.
- **Over-match test.** (a) is met for the verse, but not settled for the approved commentary sentence. (b) Both cohort hits have **0** of the six in the host and 0 in the opposite or tam-hợp palaces. They fail only under a flanking reading: Kình, Đà, Hỏa and Linh all sit in the two flanking palaces, and formula `kinh_da_giap_menh` matches on the same Mệnh. **Not confirmed.** The predicate has no no-Sát operand at all. Outside the cohort (`--latent`), 35 Giáp Tử-Phủ-Mệnh charts with one of the six *in the host* are eligible. This shows the latent risk but does not count toward confirmation.
- **Risk.** Wording: high (certainty, lifelong, wealth). Runtime false positive: high (latent). Source Review: not ready (shared owner gates, T1 rights record, thin decision record, no context file). Independent validation: none beyond the two AI reviews; no fixtures.
- **Owner questions.** Does the verse condition govern the commentary sentence? If so, what are the scope and membership of Sát? Is certainty wording acceptable at all?

| Input tuple | Cohort | Palace / branch | Fires | Condition |
| --- | --- | --- | --- | --- |
| 1994-02-15 h0 g-1 | yes | Mệnh / Dần | yes | no-Sát holds in host and tam phương; fails only if flanks count |
| 1994-02-15 h0 g1 | yes | Mệnh / Dần | yes | same |
| 1986-11-15 h6 g-1 | yes | Mệnh / Thân | no | negative: Bính stem (`year_stem_not_met`) |
| 1984-02-07 h0 g1 | **outside** | Mệnh / Dần | yes | Hỏa Tinh in host |
| 1984-05-06 h6 g1 | **outside** | Mệnh / Dần | yes | Địa Kiếp in host |

### #2 `interp-quanshu-tai-bach-tu-vi-four-adverse-host` — `REQUIRES_OWNER_DECISION`

- **Provenance.** iztro Juan2 transcription → `iztro-juan2-2f00e2ab0c80` (pin `2f00e2ab0c80…`) → `juan2/財帛宮/紫微`. Span [`tai-tuvi-span.txt`](../../../knowledge/research/juan2-palace/tai-tuvi-span.txt) `e1775da2…`. Context [`I02-full-section.txt`](../../../knowledge/research/juan2-palace/I02-full-section.txt) `d01cdb3c…`. Wording `9547777c…`. All match [`juan2-tai-tuvi.json`](../../../knowledge/interpretation-decisions/juan2-tai-tuvi.json):11, 35, 37. Reviews are shared with #3.
- **Governing statement.** In the Tử Vi entry (span line 1; context file line 2, which carries the embedded derived-line prefix `634:`), a favourable opening is followed by one clause: adding any of six listed adverse stars (Kình, Đà, Hỏa, Linh, Không, Kiếp) makes it 不旺. Four co-host branches follow: Phá; Tướng; Phủ, followed by a Tả/Hữu rider; and Thất Sát, with an auspicious rider. Tham Lang has no branch in this entry.
- **Predicate.** `and(star_present Tử Vi, or(Kình | Đà | Hỏa | Linh))` on `tai_bach`, direct host (`claims.json:53-87`; `eligibility.js:85-111`).
- **Under-match.** Không and Kiếp belong to the same alternative list of the same clause. **6 cohort charts** have Tử Vi in Tài Bạch with Địa Không and/or Địa Kiếp and none of the four, and the predicate does not fire on them. **All 6 are co-host charts**: Tử + Sát at Hợi (2) and Tử + Phủ at Thân (4). Each of those co-host branches has its own clause, so the under-match holds only if (a) the 不旺 clause governs co-host branches and (b) 空劫 means Địa Không/Địa Kiếp. Because neither is settled, it is **not confirmed**. The gap is disclosed by design (`direct_host_sufficient_subset_only`, `khong_kiep_aliases_not_implemented`).
- **Owner decision (decides both directions).** Whether the 不旺 clause governs every co-host branch. 17/22 hits have a co-host major, and 2/22 are Tử + Phủ, whose own branch is favourable. The clause precedes the branches as a separate clause, so rule (a) is not met → owner decision.
- **Risk.** Wording medium (finance, names the four stars). Runtime false positive medium. Source Review not ready (c3 must settle four vs six). Validation: model-derived fixtures (`506cd41c…`), batch-shared reviews.

| Input tuple | Palace / branch | Fires | Condition |
| --- | --- | --- | --- |
| 1984-03-15 h0 g-1 | Tài Bạch / Hợi | no | CONDITIONAL UNDERMATCH (co-host chart): Tử + Sát, Không and Kiếp in host |
| 1984-03-15 h0 g1 | Tài Bạch / Hợi | no | CONDITIONAL UNDERMATCH (co-host chart): same |
| 1987-09-15 h18 g-1 | Tài Bạch / Thân | no | CONDITIONAL UNDERMATCH (co-host chart): Tử + Phủ, Kiếp in host |
| 1987-10-15 h18 g1 | Tài Bạch / Thân | no | CONDITIONAL UNDERMATCH (co-host chart): Tử + Phủ, Kiếp in host |
| 1984-06-15 h0 g-1 | Tài Bạch / Dần | yes | SCOPE: Tử + Phủ + Hỏa; Phủ branch favourable |

### #3 `interp-quanshu-phuc-duc-dong-luong-host` — `SEMANTICALLY_ALIGNED`

- **Provenance.** `juan2/福德宮/天同`. Span [`phuc-dong-span.txt`](../../../knowledge/research/juan2-palace/phuc-dong-span.txt) `d0ef3ada…`. Context [`I04-full-section.txt`](../../../knowledge/research/juan2-palace/I04-full-section.txt) `94595d84…`. Wording `21613f14…`. All match [`juan2-phuc-dong-luong.json`](../../../knowledge/interpretation-decisions/juan2-phuc-dong-luong.json).
- **Governing statement.** In the Thiên Đồng entry (context line 796), the Lương co-host branch gives 清閑快樂. The entry has no adverse tail, and the section has no Thiên Lương entry, so there is no reciprocal entry to cross-check.
- **Predicate.** `same_palace phuc_duc [Thiên Đồng, Thiên Lương]` (`claims.json:125-132`). Positive: both stars in the host. Nothing else is in the clause.
- **Notes.** Không/Kiếp sit in the host on 8/20 hits. This is context only, because no clause of this entry addresses them. The `dong_cu_tension` limitation cannot arise, since Cự cannot co-host with Đồng + Lương. Wording and false-positive risk are low. Validation: model-derived fixtures (`ef558ca0…`).
- **Cases.** 1989-06-15 h12 g-1 (Dần; clean). 1984-03-15 h6 g-1 (Dần; Địa Kiếp in host, not addressed by the entry).

### #4 `interp-quanshu-quan-loc-co-cu-dau-host` — `SEMANTICALLY_ALIGNED`

- **Provenance.** `juan2/官祿宮/巨門`. Span [`quan-co-cu-dau-source-span.txt`](../../../knowledge/research/juan2-palace/quan-co-cu-dau-source-span.txt) `fbc4fea9…`. Context [`quan-co-cu-dau-review-context.txt`](../../../knowledge/research/juan2-palace/quan-co-cu-dau-review-context.txt) `e9e86155…`. Wording `50de43c0…`. All match [`juan2-quan-co-cu-dau.json`](../../../knowledge/interpretation-decisions/juan2-quan-co-cu-dau.json).
- **Governing statement.** In the Cự Môn entry of Quan Lộc, the Thiên Cơ co-host branch is split by host branch. At Dậu the text gives 雖美 qualified by a lack of continuity. Separately, the entry has an 入廟 opening, a 陷宮 clause and a six-adverse 更不美 tail.
- **Predicate.** `and(same_palace [Thiên Cơ, Cự Môn], branch [Dậu])` on `quan_loc` (`claims.json:170-189`). It matches the branch clause exactly.
- **Unevaluated.** The 入廟 opening co-applies: the Mệnh-section Cự block in the context gives Mão/Dậu as 入廟, and the engine gives Cự M on 4/4. The tail most naturally continues the 陷宮 clause (via 更), which by the source's own table does not apply at Dậu. **0/4** hits have any of the six in the host.
- **Risk.** Low to medium (career; the wording embeds a 5-character Han run, cf. RN-4). Validation: model-derived fixtures (`e1aa4f4d…`).
- **Cases.** 1985-02-15 h18 g1 (Dậu; clean). 1984-08-15 h6 g-1 (Dậu; Kình in the opposite palace only).

### #5 `interp-quanshu-phuc-co-cu-host` — `SEMANTICALLY_ALIGNED`

- **Provenance.** `juan2/福德宮/天機+巨門`. Span [`phuc-co-cu-complete-spans.txt`](../../../knowledge/research/juan2-palace/phuc-co-cu-complete-spans.txt) `ecab3739…`. Context [`phuc-full-section.txt`](../../../knowledge/research/juan2-palace/phuc-full-section.txt) `1ad12349…`. Wording `5804e6d6…`. All match [`juan2-phuc-co-cu.json`](../../../knowledge/interpretation-decisions/juan2-phuc-co-cu.json).
- **Governing statement.** Two reciprocal entries. In the Thiên Cơ entry, the Cự branch gives 勞力欠安; in the Cự Môn entry, the Cơ branch gives 心忙不安. Each entry ends with a six-adverse tail that intensifies in the same (adverse) direction.
- **Predicate.** `same_palace phuc_duc [Thiên Cơ, Cự Môn]` (`claims.json:232-239`). The tails are intensifiers of the same valence, not conditions of the branch, so hits that meet them (6/18) are under-described, not over-matched.
- **Risk.** Wording medium (mental-state imagery; the wording disclaims health and personality). False positive low. Validation: packet `independent-fixtures.json` and `actual-review-checks/` (model-run).
- **Cases.** 1988-07-15 h12 g-1 (Mão; clean). 1990-11-15 h6 g-1 (Dậu; Kình in host). 1995-07-15 h12 g-1 (Mão; Hỏa in host).

### #6 `interp-quanshu-tai-tuvi-pha-quan-host` — `SEMANTICALLY_ALIGNED`

- **Provenance.** `juan2/財帛宮/紫微+破軍`. Span [`tai-tuvi-pha-complete-spans.txt`](../../../knowledge/research/juan2-palace/tai-tuvi-pha-complete-spans.txt) `97c498db…`. Context [`tai-full-section.txt`](../../../knowledge/research/juan2-palace/tai-full-section.txt) `18e05f3a…`. Wording `21fb3264…`. All match [`juan2-tai-tuvi-pha.json`](../../../knowledge/interpretation-decisions/juan2-tai-tuvi-pha.json).
- **Governing statement.** In the Tử Vi entry, the Phá co-host branch gives 先難後易. The reciprocal Phá Quân entry has its own branch clauses (Tý/Ngọ, Thìn/Tuất, 陷宮), a differently worded clause for Tử Vi as co-host with the same direction of meaning, and a terminal 空劫 → 極貧 tail.
- **Predicate.** `same_palace tai_bach [Tử Vi, Phá Quân]` (`claims.json:281-288`). It matches the branch.
- **Unevaluated.** The Phá 陷宮 clause does not apply: the packet's [`branch-brightness-context.txt`](../../../knowledge/research/juan2-palace/tai-tuvi-pha-packet/branch-brightness-context.txt) gives Phá 旺 at Sửu/Mùi, and the engine gives Phá V on 10/10. The 空劫 tail is met on 0/10. The Tử Vi entry's 不旺 clause is met on 2/10 hits, which also fire #2. This is an inter-claim precedence question, not an over-match of #6.
- **Risk.** Wording medium (finance; the adjacent extreme-poverty tail must not surface). False positive low to medium. Validation: packet independent fixtures (model-run).
- **Cases.** 1986-08-15 h18 g-1 (Mùi; clean). 1988-08-15 h6 g-1 and 1991-02-15 h18 g-1 (Sửu; Linh in host; #2 also fires).

### #7 `interp-quanshu-quan-co-cu-mao-host` — `REQUIRES_OWNER_DECISION`

- **Provenance.** `juan2/官祿宮/巨門`. Span [`quan-co-cu-mao-source-span.txt`](../../../knowledge/research/juan2-palace/quan-co-cu-mao-source-span.txt) `ae7aec7a…`, the same text as #4. Context [`quan-co-cu-mao-context.txt`](../../../knowledge/research/juan2-palace/quan-co-cu-mao-context.txt) `bc5cb373…`. Wording `4ac9b9ac…`. All match [`juan2-quan-co-cu-mao.json`](../../../knowledge/interpretation-decisions/juan2-quan-co-cu-mao.json).
- **Governing statement.** The Mão branch of the same Cơ co-host clause gives 吉美 (favourable). The same sentence later carries the 陷宮 clause and the six-adverse 更不美 tail, of opposite valence.
- **Predicate.** `and(same_palace [Thiên Cơ, Cự Môn], branch [Mão])` (`claims.json:331-350`). It matches the branch clause.
- **Why owner decision.** The tail is a separate clause, so rule (a) fails and there is no confirmed over-match. But **4/18** hits meet it in the host, and if the tail attaches to the whole entry, the same sentence contradicts the favourable note on those charts. The Mệnh-section Cự block in the context, which is labelled not a Quan qualifier, calls a Giáp-born Cự at Mão with Kình a broken pattern. Cohort chart 1984-11-15 h0 has exactly that configuration in Quan Lộc. Only an owner/source decision on tail scope can settle whether these hits are in scope.
- **Risk.** Wording low. False positive medium. Source Review not ready (c6 must decide tail scope). Validation: packet independent fixtures (model-run); the span is shared with #4.

| Input tuple | Palace / branch | Fires | Condition |
| --- | --- | --- | --- |
| 1984-11-15 h0 g-1 | Quan Lộc / Mão | yes | tail met: Kình in host (Giáp year) |
| 1984-11-15 h0 g1 | Quan Lộc / Mão | yes | same |
| 1989-11-15 h0 g-1 | Quan Lộc / Mão | yes | tail met: Hỏa in host |
| 1989-11-15 h0 g1 | Quan Lộc / Mão | yes | same |
| 1991-02-15 h6 g1 | Quan Lộc / Mão | yes | clean positive |

## 3. Shared readiness and limits

- **Source Review readiness:** none of the seven is ready. Missing for all: an owner scope decision admitting interpretation claims, HW3-C-08, HRP-01, PANEL-APPOINT, the TPL records and a rights record (#1 T1; #2–#7 iztro MIT notice vs footer unresolved). Fixtures are model-derived and must be withheld from a DESIGNER (IND-05).
- **Independent validation:** there is no second witness for any Juan2 span (single pinned iztro mirror) and no second commentary edition for #1. The AI reviews are batch-shared for #2/#3.
- The cohort is an engineering grid, not a population. Valence labels are this audit's reading, used only to test rule (a) and the owner-decision condition.

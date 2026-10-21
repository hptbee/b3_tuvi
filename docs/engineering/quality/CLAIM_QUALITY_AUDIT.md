# Claim quality audit (14 withheld internal claims)

**Status:** AI analysis on branch `claude/claim-quality-audit` from `main` `785fe34`, 2026-10-21. This document is analysis only. It is not a Source Review score, a panel decision, a c9 case, human or expert verification, a rights or legal conclusion, an approval or a release. No claim, decision, binding, `RECORD_GRANTS`, runtime code or frozen research file was changed. Protected text is described, not quoted; Han runs here are at most 4 characters; no T1, V1 or H1 text appears.

Companion documents: [interpretation readiness](INTERPRETATION_READINESS.md) (W4), [Source Review evidence preparation](SOURCE_REVIEW_PREP.md) (claim numbering #1–#14 is reused here) and the [human review protocol](../../knowledge/research/human-review-preparation-v1/human-review-protocol/PROCESS.md).

## 0. Method and reproduced measurements

- Claims: [`interpretation-claims.json`](../../knowledge/interpretation-claims.json); claim records start at lines 6, 34, 106, 151, 213, 262, 312, 374, 420, 468, 516, 564, 613, 664 (#1–#14).
- Cohort: `backend/scripts/interpretationApplicability.mjs` (cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`, `:15-20`; input sha256 `832ede7a…db630`). Run at this commit: 1152 charts, 14 executable claims, 647 charts with any claim (56.16%), 770 claim hits, 123 charts with two claims, histogram {0: 505, 1: 524, 2: 123}. These equal the values pinned in SOURCE_REVIEW_PREP §4.
- Context counts (§2, §3) were computed with a throw-away read-only script in the session scratchpad (not committed) that re-casts the same 1152 inputs with the same engine calls as `interpretationApplicability.mjs:34-38` and inspects, for each eligible claim hit, the host palace's stars (`palaces[].stars[].starId`, `.brightness`, `.list === 'major'`), `isTuan` / `isTriet`, the opposite palace and `formulaEvaluations`. "Six adverse" = `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep` in the host palace. Engine brightness labels (M/V/Đ/B/H) are engine values, not source brightness (`source_brightness_not_engine_equivalence`).
- Valence labels in §3 (favourable / mixed / adverse) are this audit's reading of the governing source branch for the purpose of counting co-firing only. They are not interpretations and are not proposed for any record.

## 1. Provenance chain

For #2–#14 every link in the chain is present and every digest re-hashes: the sha256 of the decision's `spanFile` equals `sourceDigest`, of `contextFile` equals `contextDigest`, and of the claim's `approvedWording` equals `wordingDigest` (14 of 14 wording digests where recorded; 13 of 13 span and context digests). All 13 decisions have `decision: AI_ACCEPTED`, `interpretationVerdict: INTERPRETATION_SUPPORTED_WITH_LIMITS`, `exceptions: []`, edition `iztro-juan2-2f00e2ab0c80`, pin `2f00e2ab0c80…`, and two reviewers (`gpt-6.1-sol`, `gpt-6-astra`), both `MATCH`.

| # | Claim (short) | Source → edition → locator | Span file (sha256 prefix) | Decision | Review files |
| --- | --- | --- | --- | --- | --- |
| 1 | tu-phu Giáp Mệnh | thai-thu-lang-tan-bien → tan-bien-retypeset-277-cover-1956 → phu-giai/57 | `passages/tu-phu-dong-cung/span.txt` (107476e3) | `tu-phu-dong-cung.json`, `decision: AI_CROSS_REVIEWED` | `reviews/tu-phu-dong-cung-interpretation/review-a,-b` (grok-4.7-high, gpt-5.6-terra-medium) |
| 2 | Tài Tử Vi + four adverse | iztro Juan2 → 財帛宮/紫微 | `tai-tuvi-span.txt` (e1775da2) | `juan2-tai-tuvi.json` | `reviews/juan2-palace/review-a,-b` (shared with #3) |
| 3 | Phúc Đồng+Lương | → 福德宮/天同 | `phuc-dong-span.txt` (d0ef3ada) | `juan2-phuc-dong-luong.json` | same pair as #2 |
| 4 | Quan Cơ+Cự Dậu | → 官祿宮/巨門 | `quan-co-cu-dau-source-span.txt` (fbc4fea9) | `juan2-quan-co-cu-dau.json` | `review-quan-a,-b` |
| 5 | Phúc Cơ+Cự | → 福德宮/天機+巨門 | `phuc-co-cu-complete-spans.txt` (ecab3739) | `juan2-phuc-co-cu.json` | `review-phuc-co-cu-a,-b` |
| 6 | Tài Tử+Phá | → 財帛宮/紫微+破軍 | `tai-tuvi-pha-complete-spans.txt` (97c498db) | `juan2-tai-tuvi-pha.json` | `review-tai-tuvi-pha-a,-b` |
| 7 | Quan Cơ+Cự Mão | → 官祿宮/巨門 | `quan-co-cu-mao-source-span.txt` (ae7aec7a) | `juan2-quan-co-cu-mao.json` | `review-quan-mao-a,-b` |
| 8–11 | Thiên Di Lương; Nô Lương; Thiên Di Cự; Điền Cơ | → 遷移/奴仆/遷移/田宅 | `foundational-single-star-packet/*-span.txt` | `juan2-foundational-*.json` | one shared `review-a.json`/`review-b.json` for all four |
| 12–14 | Huynh Tử Vi; Phu Thê Lương; Phu Thê Tướng | → 兄弟/夫妻/夫妻 | `foundational-family-packet/*-span.txt` | `juan2-family-*.json` | one shared `review-a.json`/`review-b.json` for all three |

Provenance issues (severity in brackets):

- **P-1 [medium] #1 decision is thinner than the Juan2 decisions.** `tu-phu-dong-cung.json` has no `claimId`, `sourceDigest`, `contextFile`, `wordingDigest`, `conditions`, `requiredAnchors` or `exceptions` fields; the pins live instead in code (`backend/src/knowledge/interpretationBinding.js:11-19`, `:25-36`). A reviewer must reconstruct the chain from the binding rather than from the record. Its `disagreement` field records that review A noted the verse's no-sát condition and review B excluded it; the approved sentence was narrowed to the shared prose, not to the verse.
- **P-2 [medium] #1 cites a downstream commentary, not the verse.** The span holds a verse line and a modern Vietnamese commentary paragraph; the approved sentence is the commentary sentence verbatim plus the standard caveat (wording has 0 Han characters; rights class T1, holder UNKNOWN per SOURCE_REVIEW_PREP #1). The certainty in the claim is the commentator's, not the verse's.
- **P-3 [low] Review independence is per batch, not per claim.** #2/#3 share one review pair; #8–#11 share one; #12–#14 share one. Two models reviewing a batch is not two reviews per claim; under S5 (`PROCESS.md`:25) it adds nothing to c-scoring in any case.
- **P-4 [low] Shared spans.** #4 and #7 cite the same Cự Môn sentence (two files, two digests, identical text apart from the file); #6's span begins with #2's full Tử Vi sentence. These are deliberate branch splits, but a reviewer must review them together (see §4).

## 2. Applicability specificity and context sensitivity (cohort 1152)

"Fires" = eligible hits from the applicability report. "Six-adverse in host" counts hits whose host palace holds at least one of the six. "Cohost with own clause" counts hits whose co-hosted major star has its own branch in the same source sentence (the predicate does not distinguish them). Tuần / Triệt counts are context only: none of the 14 spans mentions them. No span contains a day/night, opposite-palace or year-branch operand, so `direct_host_only` matches the literal text on those axes; the open context axes are brightness, the adverse tail and co-host branches.

| # | Fires | Predicate vs literal clause | Six-adverse in host | Cohost with own clause | Brightness of host star (engine) | Tuần / Triệt |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | **Over-match on the verse:** the verse carries a no-sát condition that is not evaluated (`verse_vo_sat_not_in_approved_sentence`). Giáp check at `eligibility.js:151-154`; formula gate `:155-161`. Both hits are Mệnh at Dần | 0 in host; **2/2 have Kình, Đà, Hỏa and Linh in the two flanking palaces**, and both co-fire the `kinh_da_giap_menh` formula on the same palace | n/a (Thiên Phủ 2/2, by definition) | Tử Vi M 2/2 | 0 / 0 |
| 2 | 22 | **Under-match:** the source adverse list includes 空劫; the predicate uses only four stars (`khong_kiep_aliases_not_implemented`). **6 charts** have Tử Vi in Tài Bạch with Không/Kiếp and none of the four; they are not reached. **Clause attachment open:** the 不旺 clause sits before five co-host branches; 17/22 hits have a co-host major | 22/22 (by design) | Phủ 2, Sát 4, Tham 6, Phá 2, Tướng 3 (17/22); Tả/Hữu present 8/22 (source has a favourable Tả/Hữu clause) | M 11, V 3, Đ 2, B 6 | 3 / 5 |
| 3 | 20 | Literal: Thiên Đồng entry, Lương co-host branch. Matches. The retained context file has no Thiên Lương own entry in Phúc Đức to cross-check (grep of `I04-full-section.txt`) | Không/Kiếp 8/20 (span has no adverse tail; context only) | n/a | Lương V 20/20 | 2 / 6 |
| 4 | 4 | Literal Dậu branch matches. The same sentence's 入廟 and 陷宮 clauses and the adverse tail are not evaluated (`modifier_not_evaluated`) | 0/4 | n/a | Cự M 4/4: the source 入廟 clause would also apply, unevaluated | 0 / 2 |
| 5 | 18 | Literal: both reciprocal entries' co-host branches. Matches | **6/18** hit the adverse tail of both entries | n/a | Cự M 18/18 | 0 / 2 |
| 6 | 10 | Literal Tử Vi entry, Phá co-host branch. Reciprocal Phá Quân entry gives a different co-host phrasing (`reciprocal_context_retained_not_harmonized`) | 2/10 (Tử Vi entry's four-adverse clause); Không/Kiếp 0/10 (the Phá entry's extreme-poverty tail not reached in cohort) | n/a | Tử Vi Đ 10/10 | 0 / 2 |
| 7 | 18 | Literal Mão branch matches; modifiers as #4 | **4/18** hit the adverse tail | n/a | Cự M 18/18 (入廟 clause also applies, unevaluated) | 0 / 6 |
| 8 | 96 | **Opening-clause only on a single-star predicate.** Fires for every co-host | 48/96 (span has no adverse tail; context only) | Đồng 20, Cơ 16 (36/96); Thái Dương 10; none 50 | H 24, Đ 16, V 34, M 22 | 10 / 22 |
| 9 | 92 | As #8 | 44/92 (no adverse tail in span) | **Cơ 18 (that branch is adverse: 不一心)**, Đồng 4 (22/92); Thái Dương 18; none 52 | H 24, Đ 14, V 32, M 22 | 16 / 14 |
| 10 | 98 | As #8; adverse opening | **30/98** hit the intensifier tail (`six_adverse_intensifier_retained_not_evaluated`) | none in span (Thái Dương 16, Đồng 12, Cơ 16 have no own clause) | **H 46/98** | 20 / 16 |
| 11 | 92 | As #8 | 49/92 (no adverse tail in span) | **Cự 22 (Mão 12 favourable, Dậu 10 adverse)**, Lương 16, Thái Âm 12 (50/92); none 42 | M 38, Đ 34, V 8, H 12 | 6 / 18 |
| 12 | 88 | As #8 | **≤ 43/88** may meet the harm tail (克害): upper bound, counting any of the six adverse stars in the host palace | Phủ 16, Tướng 20, Phá 20 (56/88, each with a sibling-count clause); Sát 14, Tham 6, none 12 | M 34, V 20, Đ 20, B 14 | 12 / 16 |
| 13 | 96 | As #8 | **40/96** hit the discord tail | Đồng 18, Cơ 14 (32/96); Thái Dương 20; none 44 | H 20, Đ 18, V 38, M 20 | 16 / 22 |
| 14 | 114 | As #8 | **≤ 52/114** may meet the 刑克 tail: upper bound, counting any of the six adverse stars in the host palace | **Vũ 28 (adverse: 少和; 22 of these also have six-adverse)**, Liêm 18 (source clause needs 入廟; engine gives Liêm V 18/18, never M), Tử 14 (60/114) | M 28, V 32, Đ 40, H 14 | 20 / 24 |

Summary of §2:

- **Claims with an over-match (predicate fires where an unevaluated source modifier of the same entry is satisfied): 11 of 14** — #1 (2/2 flanking sát; verse condition), #2 (17/22 co-host attachment), #4 (4/4 入廟 co-applies), #5 (6/18), #6 (2/10), #7 (4/18 tail, 18/18 入廟), #10 (30/98), #11 (50/92 co-host), #12 (43/88 tail; 56/88 co-host), #13 (40/96 tail; 32/96 co-host), #14 (52/114 tail; 60/114 co-host). #8 and #9 over-match only on co-host branches (36/96, 22/92). #3 has no literal over-match in its span. Tail counts here use the six-adverse proxy (any of the six adverse stars in the host palace), so they are upper bounds.
- **Claims with an under-match: 1** — #2, 6 charts (Không/Kiếp only). #1's restriction to Giáp is by design (12 non-Giáp Tử Phủ Mệnh charts are out of scope and covered by a different commentary sentence, not by this claim).
- **Context gaps the predicates ignore (claims affected):** adverse tail 10 (#2 partly, #4–#7, #10, #12–#14 plus #1's verse condition); co-host branches 8 (#2, #8, #9, #11–#14, and #6 reciprocal); brightness clauses 3 (#4, #7, #14); flanking sát 1 (#1). Day/night, opposite palace, Tuần/Triệt: 0 source dependencies found in the 14 spans.
- The single-star predicates (#8–#14) rely on the wording, not the predicate, to scope themselves to the opening clause. A reviewer must decide whether a single-star predicate is acceptable when 22–60 of the hits are governed by a different branch of the same sentence.

## 3. Contradictions and overlaps

| Measure | Count | Evidence |
| --- | --- | --- |
| Claims declaring `contradicts` | **0 of 14** | grep of `interpretation-claims.json`. The contradiction path (`pipeline.js:69`, `:113`; `backend/src/engine/contradiction.js:2-8`; prose suppression `synthesis.js:14`) therefore never activates for real claims |
| Same-palace claim pairs that co-fire | **1 pair, 2 charts** | Tài Bạch #2 (adverse) + #6 (mixed), both from the same Tử Vi sentence; the source does not say which clause governs when both hold |
| Same-palace pairs with opposite valence that co-fire | **0 charts** | Structurally exclusive: Phúc Đức #3 (fav) vs #5 (adv) 0; Quan Lộc #7 (fav, Mão) vs #4 (mixed, Dậu) 0; Thiên Di #8 (fav) vs #10 (adv) 0; Phu Thê #13 vs #14 0 |
| Claim vs formation outcome on the same palace | **2 charts** | #1 (favourable, certainty wording) fires on 2/2 charts where `kinh_da_giap_menh` also matches on Mệnh. #13 2 and #14 2 co-fire `hoa_cai_cu_phu_the`; valence of that formula not assessed here |
| Intra-claim: opening clause fires while the chart meets an opposite-valence branch of the same sentence | **#9 18/92, #11 10/92, #14 28/114, #2 n/a**; tail cases in §2 | Counts from §2. These are the most likely c6/c10 findings: a favourable fragment fires with its adverse tail or adverse co-host branch satisfied |
| Cross-palace co-fire (any two claims on one chart) | 123 charts, 11 pairs | `interpretationApplicability.mjs:65-69`; cross-palace pairs are not contradictions |

Duplicates: none exact. Near-duplicates: #4/#7 (one sentence, two branch claims, mutually exclusive), #2/#6 (one sentence, overlapping 2 charts), #5 (merges reciprocal Cơ and Cự entries in one claim), #3/#5 (same palace, disjoint stars). #8 and #9 both rest on Thiên Lương opening clauses in different palaces; #13 also uses Thiên Lương.

## 4. Unsupported inference and harmful phrasing risk

Descriptions only; no wording is proposed. "Framing category" names a kind of safer framing for a later owner/reviewer decision.

| # | Inference beyond source scope (description) | Harm / determinism risk | Severity | Recommended framing category |
| --- | --- | --- | --- | --- |
| 1 | Copies a commentator's certainty markers (certain, lifelong) and a wealth-and-rank promise; drops the verse's no-sát condition; adds nothing about the 2/2 flanking Kình/Đà context | Finance certainty; lifelong determinism | **High** | Attributed-tradition, non-certain; disclose unevaluated conditions; never state outcomes as certain |
| 2 | Scoped to "not prosperous" with four stars; wording explicitly lists the four, consistent with the predicate; Không/Kiếp omission is disclosed only as a limitation | Finance adverse | Medium | Conditional, attributed; avoid outcome language |
| 3 | Gloss of a 4-character phrase as leisure and happiness; disclaims longevity and whole-chart scope | Low | Low | Attributed descriptive image |
| 4 | Glosses a branch note on career continuity; discloses unevaluated sát tail; does not mention the co-applying 入廟 clause; contains a 5-character Han run (cf. RN-4) | Career adverse | Low–medium | Attributed descriptive; disclose co-applying modifiers |
| 5 | Two short glosses of toil and unease; explicitly not a health or personality statement; 6/18 hits meet a further adverse tail | Wellbeing / mental-state reading | Medium | Non-diagnostic, attributed image; avoid health or mood inference |
| 6 | Gloss "hard first, easy later"; discloses unevaluated tails; the Phá Quân entry's extreme-poverty tail is adjacent in the span | Finance; poverty tail in span | Medium | Attributed, non-predictive; keep poverty tail out of any surfaced text |
| 7 | Short favourable branch note; disclaims ranking | Career | Low | Attributed descriptive |
| 8 | Paraphrases the opening image of benefactors; discloses co-host branches unevaluated | Low | Low | Attributed descriptive image |
| 9 | Servant-master image; explicitly not a friends/colleagues prediction; 18/92 hits are on an adverse co-host branch | Relationship | Low–medium | Historical-role framing; no relationship prediction |
| 10 | Opening image of worry abroad and gossip; discloses unevaluated intensifier; 30/98 hits meet it | Interpersonal conflict / reputation | Medium | Non-predictive, attributed; avoid behaviour or conflict forecast |
| 11 | Leaving ancestral property / founding anew; disclaims property prediction; 10/92 hits fall on an adverse Dậu co-host branch | Property / inheritance | Low–medium | Attributed descriptive; no asset prediction |
| 12 | Image of relying on an elder brother; disclaims any factual sibling claim; up to 43/88 hits may meet a sibling-harm tail (six-adverse proxy) | Family harm (tail) | Medium | Historical-family framing; never surface the harm tail as a forecast |
| 13 | Reads a 3-character phrase as "wife should be older and beautiful" (the age reading of 大 is an interpretive choice a reviewer should check); historical gender preserved; 5-character Han run; 40/96 hits meet a discord tail | Spouse traits; gender norms; marital discord | Medium | Historical-gender framing; no spouse-trait or marriage claim |
| 14 | Spouse appearance, husband older, and a kin-marriage phrase (`historical_kin_marriage_phrase_preserved_not_endorsed`); up to 52/114 hits may meet a 刑克 (harm to spouse) tail (six-adverse proxy); 28/114 on an adverse Vũ Khúc branch | Family harm; consanguinity reference; marriage | **Medium–high** | Historical-practice framing with explicit non-endorsement; never surface the harm tail |

All 14 carry the "traditional text, not a verified life event" caveat. #1 is the only claim whose surfaced sentence itself states an outcome as certain.

## 5. Source-review-ready checklist per claim (c1–c10; no scoring)

Criteria per batch 36 preflight (`knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md`:13–22). "Present" means a file exists in the repository; it does not mean MET. Shared for all 14 — **missing:** owner scope decision admitting interpretation claims to Source Review (0 `interp-` candidates in READINESS.json), HW3-C-08, HRP-01, PANEL-APPOINT, TPL-COI/DIST/C7/C9/REACH, rights record (R-B2), scoring addendum. **Present:** decision record, two AI reviews, verified binding, cohort counts. Model-derived fixtures exist for Juan2 claims and must be withheld from a DESIGNER (IND-05).

| # | c1 identity | c2 governing text | c3 operands (what a panel must accept) | c4 endpoints | c5 modifiers | c6 exclusions | c8 provenance / rights | c9 cases (what a designer needs) | c10 ambiguity to resolve |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Present (binding pins); decision lacks digests (P-1) | Span only; no wider commentary context file | Giáp stem (TP-03 boundary), Tử+Phủ same palace, Mệnh Dần/Thân, **no-sát operand undefined** | Same palace | Grade not certified; breaking not implemented | Whether flanking Kình/Đà counts as sát (2/2 cohort hits) | T1, holder UNKNOWN | Giáp positive without sát; Giáp negative with flanking sát; non-Giáp negative | Verse vs commentary authority; certainty wording |
| 2 | Present | `I02-full-section.txt` | Six vs four adverse stars; aliases | Same palace | 不旺 attachment across five co-host branches | Tả/Hữu and Thất Sát favourable branches | iztro (MIT vs footer unresolved) | Positive with each of four; Không/Kiếp-only boundary (6 cohort charts) | Clause scope over co-host branches |
| 3 | Present | `I04-full-section.txt` (no Lương own entry found) | Đồng+Lương same palace | Same palace | none in span | Reciprocal Lương entry absent | iztro | Positive Dần/Thân; negative Đồng without Lương | Đồng–Cự tension (`dong_cu_tension_not_adjudicated`) |
| 4 | Present | `quan-co-cu-dau-review-context.txt` | Cơ+Cự, branch Dậu | Same palace | **入廟 / 陷宮 clauses (Cự M 4/4)** | Adverse tail scoped in or out | iztro | Dậu positive; Mão boundary; sát-tail case | Source vs engine brightness |
| 5 | Present | `phuc-full-section.txt` | Cơ+Cự same palace; both entries | Same palace | none | Adverse tails of both entries (6/18) | iztro | Positive with and without tail | Whether tail cases are negatives or out of scope |
| 6 | Present | `tai-full-section.txt` | Tử+Phá same palace | Same palace | Phá branch brightness (陷宮 clause) | Four-adverse (2/10) and Không/Kiếp tails | iztro | Sửu/Mùi positives; tail cases | Reciprocal phrasing; precedence vs #2 (2 co-fire charts) |
| 7 | Present | `quan-co-cu-mao-context.txt` | Cơ+Cự, branch Mão | Same palace | 入廟 co-applies 18/18 | Adverse tail (4/18) | iztro | Mão positive; Dậu boundary; tail case | As #4 |
| 8 | Present | single-star context file | Lương in host | Same palace | none in span | Co-host branches 36/96 | iztro | Positives per co-host class | Opening clause vs co-host branch precedence |
| 9 | Present | as #8 | Lương in host | Same palace | none | **Adverse Cơ branch 18/92** | iztro | Cơ co-host boundary case | As #8; historical role |
| 10 | Present | as #8 | Cự in host | Same palace | Hãm 46/98 (span silent) | Intensifier tail 30/98 | iztro | Tail positive/boundary | Whether intensifier changes scope |
| 11 | Present | as #8 | Cơ in host | Same palace | Mão/Dậu split of Cự branch | Co-host branches 50/92 | iztro | Mão vs Dậu Cự boundary | Opening vs co-host precedence |
| 12 | Present | family context file | Tử Vi in host | Same palace | Numeric sibling counts | Harm tail ≤ 43/88 (proxy); co-host 56/88 | iztro | Tail and co-host cases | Opening vs counts vs tail |
| 13 | Present | family context file | Lương in host | Same palace | none | Discord tail 40/96 | iztro | Tail case | Reading of 大; transcription anomaly not emended |
| 14 | Present | family context file | Tướng in host | Same palace | **Liêm 入廟 (engine V 18/18)** | 刑克 tail ≤ 52/114 (proxy); Vũ branch 28 | iztro | Vũ, Liêm, tail cases | Kin-marriage phrase; source vs engine brightness |

## 6. Issues ranked by severity

1. **High — #1 deterministic finance/lifelong wording from a downstream commentary**, with the verse's no-sát condition unevaluated and 2/2 cohort hits sitting between Kình and Đà (formula `kinh_da_giap_menh` matched on the same palace).
2. **High — no claim declares `contradicts`**, so the existing contradiction machinery cannot fire; intra-claim opposite-valence co-firing (#9 18, #11 10, #14 28 charts) and tail co-firing (up to 52 charts for #14) is invisible at runtime.
3. **Medium–high — #14 and #12 harm tails** (spouse / sibling harm) may be met on up to 52/114 and 43/88 hits (an upper bound: any of the six adverse stars in the host palace, while the tail may require specific stars); only wording, not predicates, keeps them out.
4. **Medium — #2 under-match** (6 Không/Kiếp-only charts) and clause-attachment ambiguity across co-host branches; overlaps #6 on 2 charts.
5. **Medium — single-star predicates (#8–#14)** fire across co-host branches with their own clauses (22–60 hits each).
6. **Medium — brightness clauses** (#4, #7, #14) co-apply or fail under engine brightness without evaluation.
7. **Low — provenance**: #1 decision lacks digests in-record; batch-shared AI reviews; shared spans #2/#6 and #4/#7.

## 7. Unknowns

- Valence labels are this audit's reading; a READER_QING may classify #4, #6 and #11 differently.
- Whether flanking sát satisfies or breaks #1's verse condition is a source question; this audit only counts it.
- The cohort is an engineering grid, not a population; counts are not prevalence.

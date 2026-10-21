# Claim semantic audit: claims #8–#14

**Status:** AI analysis (worker B, model `claude-opus-5-5`) on branch `claude/claim-semantics-08-14` from `main` `681fcdb`, 2026-10-21. Analysis only: not a Source Review score, panel decision, c9 case, human or expert verification, rights conclusion, approval or release. No claim, decision, binding, `RECORD_GRANTS`, runtime, test or frozen research file was changed. Protected text is described, not quoted; Han runs are at most 4 characters; no T1, V1 or H1 text appears.

Machine-readable record: [`claims_08_14.json`](claims_08_14.json). Read-only reproducer: [`repro_08_14.mjs`](repro_08_14.mjs) (`node docs/engineering/quality/claim-semantics/repro_08_14.mjs`, prints JSON, writes nothing). Inputs: [claim quality audit](../CLAIM_QUALITY_AUDIT.md) (hypotheses tested here), [interpretation readiness](../INTERPRETATION_READINESS.md), [Source Review preparation](../SOURCE_REVIEW_PREP.md), [claims](../../../knowledge/interpretation-claims.json), the [single-star packet](../../../knowledge/research/juan2-palace/foundational-single-star-packet/README.md) and the [family packet](../../../knowledge/research/juan2-palace/foundational-family-packet/README.md).

## 1. Result

| # | Claim | Classification | Same-sentence opposite-direction hits | Exact tail count (host palace) |
| --- | --- | --- | --- | --- |
| 8 | Thiên Di · Thiên Lương | **SEMANTICALLY_ALIGNED** | 0/96 | no tail in span |
| 9 | Nô Bộc · Thiên Lương | **REQUIRES_OWNER_DECISION** | 18/92 (Thiên Cơ co-host) | no tail in span |
| 10 | Thiên Di · Cự Môn | **SEMANTICALLY_ALIGNED** | 0/98 (tail is a same-direction intensifier) | 30/98 |
| 11 | Điền Trạch · Thiên Cơ | **SEMANTICALLY_ALIGNED** | 0/92 | no tail in span |
| 12 | Huynh Đệ · Tử Vi | **REQUIRES_OWNER_DECISION** | 43/88 (harm tail) | **43/88** |
| 13 | Phu Thê · Thiên Lương | **REQUIRES_OWNER_DECISION** | 40/96 (discord tail); sex scope 48/96 | 40/96 |
| 14 | Phu Thê · Thiên Tướng | **REQUIRES_OWNER_DECISION** | 58/114 (tail or Vũ Khúc; Liêm exemption holds); 73/114 (Liêm exemption fails) | **52/114** |

- **OVERMATCH_CONFIRMED: 0. UNDERMATCH_CONFIRMED: 0.** Every over-match in [CLAIM_QUALITY_AUDIT §2](../CLAIM_QUALITY_AUDIT.md) for #8–#14 stays a hypothesis: condition (a) of the confirmation standard fails for all seven (§2 below).
- **Exact counts replace the proxies.** The tails name exactly the six stars the audit's proxy used (Kình, Đà, Hỏa, Linh, Không, Kiếp → `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`). So #12's "≤ 43/88" is **43/88** and #14's "≤ 52/114" is **52/114**. Both are exact for the host-palace reading of the tail. Two source axes are still open: the scope of the tail particle 加, which gives 73/88 and 93/114 if the tam phương tứ chính counts, and whether Không also covers Thiên Không, which gives 50/88 and 54/114.
- One hypothesis is not confirmed: the audit labelled #11's Dậu branch as adverse with opposite valence (10/92). The Dậu clause agrees with the opening on leaving the ancestral estate. It does not contradict the opening's operand.

## 2. Scope of a single-star opening (applies to all seven)

Each span is one entry of the form "host star + opening clause, co-host clauses, optional closing adverse clause". To confirm an over-match, the source would have to make a co-host, a brightness or a no-adverse condition part of the opening clause itself. It does not.

1. None of the seven openings carries a solitary, brightness or no-adverse qualifier.
2. Solitary markers are weak evidence either way. The sections do use 獨守 or 單居. In the cited lines, though, only two are major-star entries: Tham Lang in the travel section ([context](../../../knowledge/research/juan2-palace/foundational-single-star-packet/thien-di-thien-luong-context.txt) line 10) and Vũ Khúc in the property section (`dien-trach-thien-co-context.txt` line 5). The other six (travel line 23; `no-boc-thien-luong-context.txt` lines 16, 18, 19, 23, 24) are minor stars. The Tham Lang entry also continues with co-host clauses just as the unmarked entries do. So a missing marker does not show that an opening covers co-host charts.
3. The co-host clauses (天同同…, 天機同…) are further clauses about a star pair. Nothing in the text makes "no co-host" a condition of the opening. The text therefore **does not exclude** co-host charts from a single-star claim's scope. That is not the same as showing it includes them.
4. The source never says whether a more specific clause supersedes the opening on the charts it reaches, or whether both are to be reported. The section's own wording points both ways. Constructions with 雖有 keep the base reading and add harm (`huynh-de-tu-vi-context.txt` line 3). Other entries replace the base outcome outright.

Precedence is therefore an owner or panel decision (c6/c10). It cannot be proved from the text. Where a clause of the opposite direction reaches concrete charts, this audit classifies the claim REQUIRES_OWNER_DECISION. Where all clauses are additive or point the same way, it classifies the claim SEMANTICALLY_ALIGNED. A conflicting reciprocal entry (another star's entry in the same section) is a separate governing statement. It is recorded as a conflict and does not by itself change the classification.

Runtime, common to all seven: `conditionTree` is `star_present(target, star)` (`backend/src/engine/conditionEval.js:17`, evaluated through `sourcePalaceConditions` at `backend/src/interpretation/eligibility.js:85-111`). The engine reads membership from the star index (`chartQuery.js:55`). It does not evaluate brightness, co-host, adverse, sex or Tuần/Triệt. The reproducer checks that every eligible hit has the host star in the host palace and every non-hit lacks it. It also checks that its counts equal `interpretationApplicabilityReport().perClaim` (cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`, 1152 charts, input sha256 `832ede7a…db630`).

Provenance, common to all seven: source `ziwei-quanshu-iztro-transcription`, edition `iztro-juan2-2f00e2ab0c80`, pin `2f00e2ab0c80…`, profile `quanshu-iztro-2f00e2ab`. The source is an iztro transcription of the 紫微斗數全書; the original edition is not authenticated. Each decision has `decision: AI_ACCEPTED`, `exceptions: []` and two reviewers, `gpt-6.1-sol` and `gpt-6-astra`, both MATCH; the review batches are shared (#8–#11 and #12–#14). Span, context and wording digests re-hash to the decision values for all seven. The reproducer recomputes them, and `backend/src/knowledge/sourcePalaceBinding.js:52-145` holds the pins.

## 3. Per claim

Input tuples are `[year, month, day, hour 0–23, gender]` with gender 1 = male and −1 = female, on solar dates. Cohort inputs come in male/female pairs with the same major-star placement; Hỏa and Linh can differ between the pair. Up to five cases per claim are listed here; [`claims_08_14.json`](claims_08_14.json) has all fields.

### #8 `interp-quanshu-thien-di-thien-luong-host`: SEMANTICALLY_ALIGNED

- **Provenance:** claim at `interpretation-claims.json:374`; decision `juan2-foundational-thien-di-thien-luong.json` (`…-2026-10-16`); locator `juan2/遷移宮/天梁`; span `thien-di-thien-luong-span.txt:1` (sha256 `dd94a7c8`); context line 13 (`e5319ff9`); wording `870f7b3a`; binding `sourcePalaceBinding.js:91`.
- **Governing statement:** the opening says that going out brings nearness to nobles and success through benefactors. Two additive co-host clauses follow: Thiên Đồng (abundant blessing) and Thiên Cơ (travels by way of arts or skills). There is no tail.
- **Predicate:** `star_present(thien_di, Thiên Lương)`. Fires 96/96 as expected.
- **Unevaluated modifiers:** Thiên Đồng 20 hits; Thiên Cơ 16. **Exclusions:** none. Also present: Thái Dương 10 (no own clause); sole major 50; six adverse stars in the host on 48 hits (context only; the span has no tail); engine brightness of the host star M 22, V 34, Đ 16, H 24.
- **Conflicts:** none in the opposite direction. The reciprocal Thiên Cơ entry (line 3) and Thiên Đồng entry (line 6) both read the Thiên Lương pair favourably.
- **Risk:** low harm. False-positive risk 0/96. **Source Review readiness:** evidence present; blocked only by the shared items in SOURCE_REVIEW_PREP. **Independent validation:** engineering membership witnesses only.
- **Cases:** `[1984,1,15,0,1]` sole major at Mùi · `[1984,2,15,12,1]` Thiên Đồng co-host at Dần · `[1988,7,15,6,1]` Thiên Cơ co-host at Tuất · `[1986,10,15,0,1]` Thiên Cơ co-host with Đà La at Thìn · negative `[1985,4,15,12,1]`: empty host with Thiên Lương in the opposite palace. Borrowing is not modelled: 54 charts of this kind.

### #9 `interp-quanshu-no-boc-thien-luong-host`: REQUIRES_OWNER_DECISION

- **Provenance:** claim at line 420; decision `juan2-foundational-no-boc-thien-luong.json`; locator `juan2/奴仆宮/天梁`; span `525f6d99`; context line 13 (`5c5f7a54`); wording `c3002bfb`; binding line 105.
- **Governing statement:** the opening describes many servants who help the master. The Thiên Đồng clause adds servants who guard the house, which points the same way. The Thiên Cơ clause says the servants are not of one heart (不一心), which points the opposite way. There is no tail.
- **Predicate:** `star_present(no_boc, Thiên Lương)`. Fires 92.
- **Unevaluated exclusion:** the Thiên Cơ clause, **18/92** (Thìn 12, Tuất 6). **Modifier:** Thiên Đồng, 4. Also present: Thái Dương 18; sole major 52; six adverse stars in the host on 44 hits (context only).
- **Conflicts:** the reciprocal Thiên Cơ entry (line 3) reads the Thiên Lương pair as late acquisition (晚招); the reciprocal Thiên Đồng entry (line 6) agrees with the opening.
- **Ambiguity:** whether the Thiên Cơ clause supersedes the opening on those 18 charts. Both AI reviews kept it as a genuine qualification that does not erase the opening: [review A](../../../knowledge/research/juan2-palace/foundational-single-star-packet/review-a.json) line 210 and review B line 254.
- **Risk:** low to medium (relationship image). False-positive risk is 18/92 (19.6%) under specific-over-general precedence, and 0 if the claim is only a textual attribution.
- **Why not CONFIRMED:** the 不一心 clause is a co-host statement, not a qualifier of the opening (§2).
- **Cases:** `[1987,12,15,0,1]` and `[1989,2,15,6,1]` Thiên Cơ co-host at Thìn without the six · `[1992,5,15,0,1]` Thiên Cơ co-host at Tuất with Đà La and Linh · `[1991,9,15,0,1]` Thiên Đồng co-host at Dần · `[1985,4,15,18,1]` sole major at Tí.

### #10 `interp-quanshu-thien-di-cu-mon-host`: SEMANTICALLY_ALIGNED

- **Provenance:** claim at line 468; decision `juan2-foundational-thien-di-cu-mon.json`; locator `juan2/遷移宮/巨門`; span `07a3061d`; context line 11 (`bb328677`); wording `fa83219c`; binding line 119.
- **Governing statement:** the opening describes worry and unease when going out, falling short with others, and much gossip. There are no co-host clauses. The closing clause says the six adverse stars make it worse (愈甚): an intensifier in the same direction.
- **Predicate:** `star_present(thien_di, Cự Môn)`. Fires 98.
- **Unevaluated modifier:** the intensifier, met on **30/98** in the host palace (36 with Thiên Không; 91 if the tam phương tứ chính counts). **Exclusions:** none.
- **Ambiguity:** the engine marks Cự Môn H on 46/98 hits, but the entry has no brightness operand. The natal section is retained and not imported.
- **Conflict:** the reciprocal Thiên Cơ entry (line 3) reads its Cự Môn pair favourably (動中則吉) on 16/98 hits. This is a separate governing statement. The Thiên Đồng (line 6) and Thái Dương (line 4) entries agree with the opening. Review A line 327 records all three.
- **Risk:** medium (reputation and conflict image). The wording discloses the intensifier and denies any event prediction, and the tail never reverses what is surfaced. False-positive risk is 0 within the sentence.
- **Cases:** `[1984,7,15,18,1]` sole major at Thìn · `[1986,9,15,18,1]` intensifier (Kình and Linh) at Ngọ · `[1987,1,15,18,1]` intensifier (Hỏa) at Tuất · `[1989,6,15,18,1]` Thiên Cơ co-host at Mão (reciprocal conflict) · negative `[1984,12,15,18,1]`.

### #11 `interp-quanshu-dien-trach-thien-co-host`: SEMANTICALLY_ALIGNED

- **Provenance:** claim at line 516; decision `juan2-foundational-dien-trach-thien-co.json`; locator `juan2/田宅宮/天機`; span `4aeb0c94`; context line 3 (`dcc35fed`); wording `2e86d4a9`; binding line 133.
- **Governing statement:** the opening says the native leaves the ancestral estate and founds anew (退祖 / 新創置). Four co-host clauses follow:
  - Cự Môn at Mão: has estates (有田莊).
  - Cự Môn at Dậu: does not keep the ancestral estate (不守祖業), followed by 先大後小.
  - Thiên Lương: acquires, wealthy late.
  - Thái Âm: self-acquired.
  There is no tail.
- **Predicate:** `star_present(dien_trach, Thiên Cơ)`. Fires 92.
- **Unevaluated modifiers:** Cự Môn 22 (Mão 12, Dậu 10); Thiên Lương 16; Thái Âm 12. **Exclusions:** none. Also present: sole major 42; six adverse stars in the host on 49 hits (context only).
- **Ambiguity:** whether 先大後小 attaches to the Dậu branch alone. The Dậu branch agrees with the opening on leaving the ancestral estate, so the audit's "opposite valence" hypothesis is not confirmed.
- **Conflict:** the reciprocal Thiên Lương entry (line 14) opens with an ancestral-estate reading conditioned on 入廟/旺, and adds a no-adverse condition for its Thiên Cơ pair. That reaches **16/92** hits, where the engine has Thiên Lương M on 16/16; engine brightness is not source brightness. The reciprocal Thái Âm entry (line 10) agrees with the opening. Review B lines 549–550 record both, and `CURRENT_STATUS.md:9` records the erratum on the Mão clause.
- **Risk:** low to medium. False-positive risk is 0 within the sentence.
- **Cases:** `[1984,10,15,12,1]` sole major at Mùi · `[1988,6,15,12,1]` Cự Môn at Mão · `[1988,12,15,12,1]` Cự Môn at Dậu · `[1984,1,15,12,1]` Thiên Lương co-host at Tuất (reciprocal conflict) · negative `[1984,10,15,18,1]`.

### #12 `interp-quanshu-huynh-de-tu-vi-host`: REQUIRES_OWNER_DECISION

- **Provenance:** claim at line 564; decision `juan2-family-huynh-de-tu-vi.json` (`…-2026-10-17`); locator `juan2/兄弟宮/紫微`; span `fe1d0cd0`; context line 2 (`942fc38d`); wording `13f6fd1a`; binding line 52.
- **Governing statement:** the opening describes an elder brother to rely on. Sibling-number clauses follow for the Thiên Phủ, Thiên Tướng and Phá Quân co-hosts, then a "different mothers" alternative. The closing clause says that with the six adverse stars there is harm (克害), and where siblings exist, a lack of harmony (欠和).
- **Predicate:** `star_present(huynh_de, Tử Vi)`. Fires 88.
- **Unevaluated exclusion:** the harm tail, **43/88 exact** in the host palace (50 with Thiên Không; 73 if the tam phương tứ chính counts). 29 of those 43 hits also have a co-host with its own clause.
- **Unevaluated modifiers:** count clauses for Thiên Phủ 16, Thiên Tướng 20 and Phá Quân 20. Also present: Thất Sát 14, Tham Lang 6; sole major 12.
- **Conflicts:** the reciprocal Thiên Phủ and Phá Quân entries (lines 8 and 15) give different sibling counts for the Tử Vi pair. The wording does not surface them.
- **Risk:** medium. The wording denies any factual elder-brother or support claim. The risk is that a reliance image is shown on 43 charts whose own sentence predicts sibling harm. Review A (family packet `review-a.json:96`) states that the opening cannot mean a supported relationship in adverse charts; review B (`review-b.json:109`) calls harm and disharmony material qualifications.
- **False-positive risk:** 43/88 (48.9%) if the tail supersedes the opening.
- **Cases:** `[1984,5,15,6,1]` tail (Đà La) with Phá Quân at Sửu · `[1985,12,15,12,1]` tail (Không and Kiếp) with Thất Sát at Tị · `[1986,2,15,18,1]` tail (Đà La) with Thiên Tướng at Thìn · `[1985,1,15,12,1]` sole major at Ngọ, no six · negative `[1984,7,15,18,1]`.

### #13 `interp-quanshu-phu-the-thien-luong-host`: REQUIRES_OWNER_DECISION

- **Provenance:** claim at line 613; decision `juan2-family-phu-the-thien-luong.json`; locator `juan2/夫妻宮/天梁`; span `c241087f`; context line 14 (`edc5f04d`); wording `bb6f2909`; binding line 65.
- **Governing statement:** the opening says the wife should be senior (大) and of fine appearance. The Thiên Đồng clause (harmony) and the Thiên Cơ clause (a fair, virtuous wife) point the same way. The closing clause says the six adverse stars bring discord. The transcription has 朵 where 多 is the likely reading; it is retained, not emended.
- **Predicate:** `star_present(phu_the, Thiên Lương)`. Fires 96.
- **Unevaluated exclusion:** the discord tail, **40/96** (46 with Thiên Không; 85 if the tam phương tứ chính counts).
- **Sex scope:** the opening speaks of the wife, from the owner's side as husband. Entries in this section that cover both sexes say 男女 explicitly (lines 10, 11, 16), and this entry does not. The predicate fires on **48 female-owner hits**, 22 of which also meet the tail. Neither axis is a textually mandatory condition, so the claim is not CONFIRMED.
- **Ambiguity:** reading 大 as seniority. The reciprocal Thiên Cơ entry (line 3), which gives an older-spouse phrase for the Thiên Lương pair, supports it, and review B line 261 adopts it.
- **Conflicts:** none in the opposite direction among the reciprocal entries (lines 3 and 7).
- **Risk:** medium (spouse traits; historical gender). The approved wording itself quotes a **5-character Han run**, which exceeds the 4-character convention used in the quality docs (cf. RN-4). This is a wording-policy item, not a semantic one.
- **Cases:** `[1984,3,15,12,1]` male, sole major at Mùi · `[1984,3,15,12,-1]` female owner, same placement · `[1986,3,15,12,1]` discord tail (Hỏa) · `[1985,12,15,12,1]` Thiên Cơ co-host with Kình and Linh at Thìn · negative `[1984,1,15,6,1]`.

### #14 `interp-quanshu-phu-the-thien-tuong-host`: REQUIRES_OWNER_DECISION

- **Provenance:** claim at line 664; decision `juan2-family-phu-the-thien-tuong.json`; locator `juan2/夫妻宮/天相`; span `37ecb598`; context line 13 (`d889dcd1`); wording `5a1c85f9`; binding line 78.
- **Governing statement:** the opening describes a fair and virtuous spouse, a husband who should be older, and marriage within kin (親上成親). Three co-host clauses follow:
  - Tử Vi: growing old together.
  - Vũ Khúc: little harmony (少和).
  - Liêm Trinh: harm is avoided if 入廟 (入廟免刑).
  The closing clause says the six adverse stars bring harm to the spouse (刑克).
- **Predicate:** `star_present(phu_the, Thiên Tướng)`. Fires 114.
- **Unevaluated exclusions:**
  - Harm tail: **52/114 exact** in the host palace (54 with Thiên Không; 93 if the tam phương tứ chính counts).
  - Vũ Khúc clause: 28 hits, 22 of which also meet the tail.
  - Tail or Vũ Khúc: **58/114**. This count assumes the Liêm Trinh exemption holds.
  - Adding the Liêm Trinh co-host hits: **73/114**. This count assumes the exemption fails.
- **Unevaluated modifiers:**
  - Tử Vi, 14 hits.
  - Liêm Trinh 入廟, 18 hits (Liêm at Tí 6, Ngọ 12). A brightness table is not the blocker: the claim's own edition W2 has these cells (`docs/engineering/BRIGHTNESS_PROFILES.md` §3 on branch `claude/brightness-profiles`, not yet on main). The blocker is a textual question: which star does 入廟 qualify?
    - **Reading L** (入廟 qualifies Liêm Trinh): W2 grades Liêm at Tí/Ngọ as level (平和), not temple, on 0/18 hits. The exemption fails, so the implied harm applies, giving 73/114.
    - **Reading T** (入廟 qualifies the shared palace, Thiên Tướng): W2 gives temple on 18/18. The exemption holds, giving 58/114.
    - Engine brightness (Liêm V on all 18) answers neither reading. The sub-axis is REQUIRES_OWNER_DECISION on the textual reading.
- **Sex scope:** the wording is from the husband's side. The predicate fires on 57 female-owner hits, 27 of which meet the tail. Review B (`review-b.json:419`) records that both chart genders deliberately receive the same attributed text, and line 424 calls the harm clause a material qualification.
- **Negative control:** 0 charts, because the palace opposite Thiên Tướng always holds Phá Quân.
- **Risk:** medium to high (kin-marriage phrase, gendered traits, unsurfaced harm on 52 charts). False-positive risk is 58/114 (50.9%) under reading T (exemption holds), or 73/114 (64.0%) under reading L (exemption fails).
- **Cases:** `[1984,1,15,18,1]` Vũ Khúc with Địa Không at Dần (two contrary clauses met) · `[1984,2,15,18,1]` tail (Kình), sole major at Mão · `[1985,2,15,12,1]` Liêm Trinh at engine V, no six, at Ngọ · `[1984,7,15,12,1]` sole major, no six, at Hợi · `[1984,1,15,18,-1]` female owner at Dần.

## 4. Owner decisions requested (no proposal of wording)

1. **Precedence (#9, #12, #13, #14):** when a co-host clause or closing clause of the opposite direction is met, should the claim stay eligible as a textual attribution, or be suppressed? This affects 18, 43, 40 and 58–73 charts respectively.
2. **Scope of the tail particle 加:** host palace only, or the tam phương tứ chính too? Is Không Địa Không only? This decides whether the exact counts above are 43/52/40/30 or up to 73/93/85/91.
3. **Sex scope (#13, #14):** may male-perspective spouse openings fire on female-owner charts (48 and 57 hits)?
4. **Liêm Trinh 入廟 (#14):** decide whether 入廟 qualifies Liêm Trinh (reading L: exemption fails, 73/114) or the shared palace, Thiên Tướng (reading T: exemption holds, 58/114). The W2 cells already exist, so this is a textual decision, not a missing table.
5. **Reciprocal conflicts (#10 16 hits, #11 16 hits):** record them as c10 items for the panel. The claims' own sentences are aligned.

## 5. Unknowns

- Opposite-direction labels are this audit's reading of the clause wording, not interpretations. A reader of the classical Chinese may disagree, for example on #11's 先大後小 or #8's arts-path clause.
- The independent fixtures in both packets are engineering membership witnesses from the same engine and grid, and count four adverse stars, not six. No independent edition, no human source review and no source-versus-engine brightness check exists for any of the seven claims.
- The cohort is an engineering grid, not a population. The counts are not prevalence.

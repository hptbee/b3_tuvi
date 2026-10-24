# CIV2 Reviewer D: evidence, polarity preservation and release safety

**Reviewer:** D (independent; model `claude-opus-5-5`), 2026-10-24.
**Target:** `origin/claude/contextual-interpretation-v2` @ `196647c`, compared with `origin/main...HEAD`.
**Status:** AI review notes. They are not a human, expert, board or owner approval, and nothing was fixed.
**Governing policy:** [INTERPRETATION_EDITORIAL_POLICY](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (OD-INTERP-01).

## Verdict

- **Release safety: PASS.** Nothing contextual is reachable from public code, and every entry is disabled and WITHHELD.
- **Evidence and polarity: FAIL.** There are 4 HIGH and 14 MEDIUM findings, set out below.

The V1 bias softened unfavourable readings. V2 corrects it, but in several places it now errs the other way:
- Unfavourable readings are encoded under looser conditions than the matching favourable ones.
- Unfavourable readings are left "clean" while the favourable side is marked disputed or blocked.

## Runs (all pass)

| Run | Result |
| --- | --- |
| `node --test` contextualEditorialFidelity, Golden, Quality, Resolver | 336 / 336 pass |
| `node --test` contextualLeaves | 10 / 10 pass |
| `buildContextualProfile --check` | OK, editorial blockers 0 |
| `contextualReport --check` | OK, profile blockers 0 |
| `domainCandidateReport --check` | OK; applicability sha `f6ba17c8…` |
| `provisionalProfileReport --check` | OK |
| `buildStarRelease --check` | up to date: 0 released, 14 withheld |
| `validate-contextual-stars.mjs` (v1) | OK; its tests 11 / 11 pass |
| `validate-contextual-stars-v2.mjs` | OK; its tests 6 / 6 pass |
| `validate-research.mjs` with `RESEARCH_CI_BASE=origin/main` | PASSED, problems 0 |
| `check-doc-links.mjs` | PASSED |

## Pass rates

A pass means no finding at MEDIUM or above.

| Area | Sample | Pass |
| --- | --- | --- |
| Reclassification records | 59 / 59 | 52 (88%) |
| Worker B's disagreements with Worker A | 6 / 6 | B right on 5; on `thien_phu-huynh_de-02` neither is right |
| Promoted entries | 25 / 25 | 18 (72%) |
| Thiên Đồng drafts, checked against the source lines | 36 / 36 | 21 (58%) |
| Thiên Đồng Mệnh L211 logic | 1 | The block stands, but the stated reason is wrong (M9) |
| Vietnamese text, Tử Vi and Thiên Phủ | 108 / 108 | 94 (87%) |
| Vietnamese text, Thiên Đồng | 36 / 36 | 30 (83%) |
| Rule G, all Vietnamese entries | 144 / 144 | 144 (100%) |
| Linter BLOCKER checks that resist a crafted counterexample | 6 checks | 0 of 6 (H2, H3, M13, M14) |
| Release safety items | 6 / 6 | 6 (100%) |

## HIGH

### H1. Male-chart verses are encoded for every chart
- **Direction:** CONDITION / OVERSTATED.
- **Entries:** `tu_vi-menh-16` (J2:137), `tu_vi-menh-19` (J2:138), `tu_vi-menh-20` (J2:139), `thien_phu-menh-12` (J2:246; its 多勞碌 half rests on this line only), `thien_phu-menh-13` (J2:246), and the V1_READY `tu_vi-menh-18` (J2:138).
- **Source:** these lines sit under the 男命 verse headers J2:135 and J2:244. The 女命 verses of the same entries (J2:140–142, J2:247–249) are OPERAND_BLOCKED for lacking a sex operand. No V1 or V2 file mentions 男命.
- **Evidence:** the 女命 counterparts say something different. J2:249 gives 只好空門 for 火鈴羊陀, has no 空劫 clause, and so gives `thien_phu-menh-13` no female support at all. J2:142 gives a different image.
- **Preview check:**
  - 1984-07-22, hour 11, female: `thien_phu-menh-13` MATCH.
  - 1984-01-01, hour 10, female: `tu_vi-menh-19` (為臣失義, a minister failing in duty) MATCH.
  - 1984-01-22, hour 5, female: `thien_phu-menh-12` MATCH.
- **What is wrong:** Rule C forbids dropping a stated condition. The two sexes are also treated asymmetrically.
- **Fix:**
  - Add a sex leaf (chart gender is already an input), or an UNRESOLVED sex operand. Reclassify these five promoted entries to match the female verses: `thien_phu-menh-12` with the L246 half split out, and `-18` likewise.
  - Record the 男命 scope in CLAIMS, SPECS and the Vietnamese text ("câu phú trong phần … nhập nam mệnh").
  - Record the use of J2:137, J2:139, J2:211 and J2:246 as EX-4 counter-verses on female charts as an open scope question (LOW: conservative).

### H2. Rule G certain predictions pass the full lint
- **Direction:** ENGINE.
- **Location:** `contextualQuality.js` lines 60–82, `personalPredictionHits` and `PREDICTION_PATTERNS`.
- **What is wrong:** each of these returns no hit:
  - "Theo sách cổ, đương số mất năm bốn mươi tuổi." (an age at death written in words, with a personal address);
  - "Người có cách này chết trước ba mươi tuổi.";
  - "Đương số không có con.";
  - "Người này chỉ có một con trai.";
  - "Người tuổi này mắc bệnh mắt.";
  - "Lá số này yểu.";
  - "Người mang cách này đoản mệnh.".
- **Full-lint check:** replacing the paragraphs of `tu_vi-menh-04` with "Theo sách cổ ghi như vậy." plus "Người có cách này chết trước ba mươi tuổi và chỉ có một con." gives **0 findings**. The frame requirement is met by any sentence in the paragraphs.
- **Gaps:**
  - The patterns need Arabic digits or "sẽ".
  - 'mất' and 'đoản mệnh' are not topic terms.
  - "đương số" counts only when it shares a sentence with a topic term.
  - An unhedged declarative ("chết", "không có con") is never a hit.
- **Fix:**
  - Accept number words in the age patterns, and add bare-declarative mortality and fertility patterns.
  - Require the traditional frame in the same sentence as any HEALTH, MORTALITY or FERTILITY term.
  - Add these sentences as UNACCEPTABLE fixtures.

### H3. POLARITY_MISMATCH compares labels only
- **Direction:** ENGINE.
- **Location:** `contextualQuality.js:576`; fixtures FID-U01, FID-U02 and FID-U11 in `contextualEditorialFidelity.json`.
- **What is wrong:**
  - The polarity-inversion fixtures fail only because their editorial label is flipped to FAVOURABLE.
  - Test: keep the correct label on `thien_phu-menh-12` (UNFAVOURABLE, 奸詐) and replace the text with "Theo sách cổ, … là cách tốt: người khéo léo, giỏi xoay xở, đây là cơ hội phát triển bản thân." The lint gives **0 findings**.
  - Policy §6 says the linter checks polarity. The text is never checked.
- **Fix:**
  - Add a text-level polarity check: a favourable lexicon in UNFAVOURABLE entries and the reverse, at least as a WARNING.
  - Rewrite U01, U02 and U11 with the correct label, so that they test the text.

### H4. A systematic asymmetry favours the unfavourable side
- **Direction:** CONTRADICTION / REMOVED_FAVOURABLE (Rule E: both directions are errors).
- **Pattern:** each item below uses a permitted reason. Together they skew the encoded set, and that skew is disclosed nowhere.

  a. **Lint-driven disputes are declared on the favourable side only.** `tu_vi-menh-11`, `-02` and `thien_phu-menh-03` are ELIGIBLE, while their co-matchable favourable counterparts are SOURCE_DISPUTED: `-09`, `-25`, `-10`, `thien_phu-menh-08` and `-11`. The editorial conflictNotes of the ELIGIBLE side already say "Các nguồn ghi khác nhau".

  b. **Thiên Đồng Mệnh.**
     - L211 is applied one way only. Every favourable J2 line is blocked; the unfavourable lines (`menh-05`, `-06`, `-14`, `-28`, `-32`) are encoded, so the internal Mệnh picture of a 福 star is almost entirely unfavourable.
     - `menh-05` omits the favourable readings of its own seat (J2:201 丙生 財官雙美; J2:205 入廟 壬丙戊 財官格), whereas `menh-14` does name its own favourable half.

  c. **`menh-28` against `menh-29`.**
     - `menh-29` (J3:305, favourable) is SOURCE_DISPUTED over J2 counter-conditions.
     - `menh-28` (J3:305, unfavourable) is ELIGIBLE, although J2:206 gives the favourable 利達 to Bính at Tuất. It MATCHes those charts with no conflict, and its cautionNote wrongly says the two readings "được ghi song song".

  d. **Quorum.**
     - `thien_phu-menh-12` (unfavourable 奸詐) reaches MATCH on the DSP-11 "at least two" quorum. It has 16 cohort MATCH and 45 UNRESOLVED, so the V1 over-match of 61 is avoided.
     - `tu_vi-menh-13` (favourable 巨富大貴, EXTREME) is OPERAND_BLOCKED because its "quorum is undefined". Both are meeting lists in a positive condition.

  e. **DSP-55** drops the favourable-against-favourable onset coding for `tu_vi-phuc_duc-09` and `thien_phu-phuc_duc-05`. It is not applied to Thiên Đồng `tai_bach-01` (383 grid EXCLUDED, by J2:653, 655, 656 and 661) or to `dien_trach-01` (J2:782, 783). Those are the same favourable-delayed against favourable-undelayed case.
- **Fix:**
  - Make disputes symmetric: classify both members SOURCE_DISPUTED.
  - Add a J2:206 Bính dispute to `menh-28`.
  - Either apply the DSP-11 quorum to `tu_vi-menh-13`, so that it rests only on 極急, or state why not.
  - Apply DSP-55 to the Thiên Đồng cases.
  - Add a per-star polarity balance table to the report and to SPECS §9.

## MEDIUM

| # | Direction | Entry | Source | What is wrong | Fix |
| --- | --- | --- | --- | --- | --- |
| M1 | CONTRADICTION | Thiên Đồng `thien_di-04/-05/-07`, `no_boc-04/-05/-06/-09/-10`, `dien_trach-05` | J2:692 against J2:699; J2:717 against J2:722 and J2:724; J2:771 against J2:778 | Exclusion cycles. The sát tail excludes on the favourable pair clause, and the pair excludes on the sát, so every reading is EXCLUDED and no dispute is recorded. Re-run: 1964-01-15, hour 12, female gives -04, -05 and -07 all EXCLUDED. The 少遂誌 reading and the betraying or fleeing servant readings are silently withheld. SPECS.md §3 (Nô Bộc) describes the reverse direction. | Turn these into REPORT_BOTH groups (as MX-21 and MX-22 are); add a linter check for mutual-exclusion cycles; correct SPECS.md. |
| M2 | ENGINE / CONDITION | `thien_phu-huynh_de-02` | J2:560 | SOURCE_DISPUTED with no dispute id, no group and a counterpart (L570) that is not a candidate. Its "all four supports" branch is unsatisfiable: Tả Phù and Hữu Bật share a palace only at Sửu/Mùi, never at Dần/Thân. The grid gives 0 MATCH and 74 UNRESOLVED, so by CL-1 it is OPERAND_BLOCKED. Neither Worker A (CONDITIONAL) nor Worker B is right. | Reclassify as OPERAND_BLOCKED and drop the draft. If it is kept, add RD-03 as a dispute and reword the conflictNote, which claims the readings are "nêu song song". |
| M3 | CONDITION | `tu_vi-menh-16` | J2:137 (來相會) | Positive MATCH on one sát in Mệnh relies on B3-ADJ-v1-016. That ruling was upheld for bare 加 tails, not for a 相會 meeting verb, and its scope correction (G review round 2) is not cited. | Cite the ruling's scope, or make host-only UNRESOLVED until a 相會 zone is ruled. |
| M4 | REMOVED_UNFAVOURABLE | `tu_vi-menh-25` (and `-09`) | J2:367 | P1 cites the J2:367 prose for 富貴不小 but omits the Văn Khúc clause (同度, 一生貧士). Phá Quân always sits with Tử Vi at Sửu/Mùi, and Văn Khúc is evaluable. RD-01 is attached only to the blocked `-26`. | Add a Văn Khúc REPORT_BOTH conflict or exclusion, and a conflictNote. |
| M5 | REMOVED_UNFAVOURABLE | `tu_vi-phu_the-08` | J2:577 (貪狼同 有吉星 免刑) | The Tử Vi entry implies harm for Tử Tham unless auspicious stars are present; the text gives only J2:586. | State J2:577 in the caution or conflict note. |
| M6 | CONDITION | Thiên Đồng `phu_the-07`, `phu_the-04` | J2:587 性聰之妻; J2:582 助美容 | Both name an attribute of the wife but carry no sex condition. Under the packet's own RD-10, `tu_vi-phu_the-06` was blocked on sex for the same reason. | Block on sex, or record a sex-neutral reading. |
| M7 | CONTRADICTION | Thiên Đồng `menh-28` | J3:305 against J2:206 | See H4c. | See H4. |
| M8 | CONDITION | Thiên Đồng `menh-32` | J3:313 | A sát in the surrounding palaces gives UNRESOLVED, but Hóa Kỵ on Thiên Cơ or Thái Âm opposite gives a firm NO_MATCH. The exception 加吉不論 is not mentioned. | Make the Kỵ zone UNRESOLVED, and note 加吉 as an open exception. |
| M9 | CONDITION | DSP-53 and the Thiên Đồng Mệnh block reasons | J2:211 | The structural claim is true only on the any-one reading of 天機梁月, and then trivially (Thiên Cơ is always in tam hợp). Under the all-three reading the meeting is absent at Tị/Hợi, Mão/Dậu and Sửu/Mùi. The verse also sits under the 男命 header J2:208. The block itself still stands on 落閑宮. | Restate the reason; record the any-versus-all question and the male scope in DSP-53. |
| M10 | OVERSTATED | `thien_phu-tai_bach-05` | J2:643 (加權祿) | The Canh branch reaches the strong 富奢翁 reading with Hóa Quyền alone and no 祿 at all, while the Lộc branch requires Lộc Tồn too. DSP-12 records the disjunctive reading; the Vietnamese does not attribute it to B3. | Disclose it as B3's reading, or require 祿 in both branches. |
| M11 | ENGINE | `topicExclusionFindings` | – | The check is vacuous on the real SPECS. Its only reason field is `classificationReason.code`, which always equals the class name, and `v1Reason` is nested where it is never read. Three crafted records pass: a free-text detail "sounds too negative; mentions fate"; a missing operand named `MORAL_JUDGEMENT`; and one named `SENSITIVE_TOPIC`. Operands are explicitly never checked against topic tokens. | Read the nested `classificationReason.v1Reason`; check operand names against topic tokens; flag topic words in free-text reasons as a WARNING. |
| M12 | ENGINE | PRECONDITION_DROPPED and the cautions | – | A precondition counts as stated if the name appears anywhere, even negated: "dù sinh năm nào chứ không riêng Bính hay Mậu" passes for `tu_vi-menh-04`. Exclusions are never checked: deleting the cautionNote of `tu_vi-menh-01` gives 0 findings. | Require the malefic or exclusion triggers in the caution note; add a negation guard. |
| M13 | CONTRADICTION | `tu_vi-huynh_de-04` (MX-25) | J2:554 against J2:567 | The group's other member, `-08`, is blocked, so "report both" can never happen at runtime. The text does give the count of two, which is acceptable, but the class and the group imply runtime reporting. | Record it as a one-sided group, or attach DSP-54. |
| M14 | ATTRIBUTION | RECLASSIFICATION.md §2 against SPECS.md §10.3 | – | §2 says "No non-topic exclusion was promoted", but DSP-55 promoted two BRIGHTNESS exclusions to ELIGIBLE. In SPECS their `aClassification` is OPERAND_BLOCKED with `disagreesWithA` false. | Mark `disagreesWithA` true with `promotedBy` DSP-55, and add a note to the reclassification summary. |

## LOW

- **`tu_vi-phuc_duc-09` and `thien_phu-phuc_duc-05` (DSP-55).** The ruling calls both clauses "favourable, differing only in onset", but Layer A labels them MIXED (先勞後逸; 早年 更辛苦). The Vietnamese "hai lời cùng hướng thuận lợi" understates the 先勞 half. Brightness is not used to reach MATCH: the J2 grades 和平 and 旺地 are not 入廟, and both are recorded with `approved: false`.
- **`tu_vi-menh-20`.** RECLASSIFICATION says CONDITIONAL; SPECS says POLICY_RESTRICTED. CL-1 explains the difference (encodingStatus is CONDITIONAL), but the "kept as A classifies them" list omits it.
- **`tu_vi-tai_bach-05` (RD-04).** The 財富 reading is correctly chosen and 財賦 is disclosed. But P1 calls J3:258 (紫微輔弼, no Thiên Phủ) and J3:559 (which carries the hedge 多) copies of the same sentence; they are separate formation lines.
- **`tu_vi-menh-22`, P1.** "Hỏa Tinh … nhiều lần được sách xem là cách tốt" omits J2:272's 戊己 limit and its 不喜六癸, 不耐久長.
- **`thien_phu-dien_trach-02`.** The ranking "bậc cao nhất" is invented. **`thien_phu-tai_bach-03`.** 巨積 is softened to "gom góp vững vàng".
- **`thien_phu-no_boc-02`.** The reading 天家 → 起家 (RD-08) is adopted without a note.
- **Solo scope (SI-1) stated as the book's own scope** in `tu_vi-phu_the-08`, `tu_vi-phuc_duc-08`, `thien_phu-thien_di-04` and `thien_phu-huynh_de-01`.
- **`menh-19` in the conflictNotes.** The notes of `tu_vi-menh-10`, `-21` and `-22` list `menh-19` under "Các nguồn ghi khác nhau", although F-9 rules it a DIFFERENT_AXIS.
- **Terminology.** Thiên Đồng `menh-14` and `-28` render 和平 as "hòa bình" instead of "bình hòa". `menh-32`'s attribution contains the raw id "thien_co".
- **`thien_phu-phu_the-02` and others.** The rendering "lấy vợ muộn" reads oddly on female charts (RD-10 allows the verb).
- **Thiên Đồng `quan_loc-07`.** 平 is labelled UNFAVOURABLE/MODERATE; the text is faithful.

## Reclassification (59) and the disagreements between Workers A and B

- **No promotion rests on topic alone.** Every one of the 23 topic-driven promotions has textual support, except that five (H1) miss a sex operand, the same gap that keeps the female verses blocked.
- **The 6 kept-blocked topic records hold on real operands:** `tu_vi-menh-15`, `-17` (二殺), `thien_phu-menh-16`, `tu_vi-phu_the-06`, `-07` and `thien_phu-phu_the-04`.
- **Duplicates.** All 3 duplicates are correctly kept under the shipped claims.
- **`tu_vi-huynh_de-06`, `-08`, `thien_phu-huynh_de-03`, `-05`: B is right.** V1 revision 3 R-GRADE (DSP-37) is a frozen ruling, and A applies it everywhere else. Unblocking kin counts alone would reverse it for one topic. At Mão/Dậu and Sửu/Mùi the J2 grades (利益, 旺地) would not even fire the 廟旺 or 入廟 clause, so these unblock with a brightness basis.
- **`tu_vi-phu_the-09`: B is right.** Under CO-1, J2:596 and J2:597 (入廟 加吉 → 免刑) fire on every positive.
- **`thien_phu-huynh_de-02`: neither is right** (M2).

## Thiên Đồng and L211

- L211 (落閑宮…, under the 男命 header J2:208) is applied as EX-4 to every favourable J2 Mệnh line, including female charts.
- No J2 seat grade reads 閑; the mapping of 閑 to the brightness grades B and H is undocumented (LOW). Brightness is never used to reach MATCH: no brightness leaf sits under `not`, and condition-side brightness appears only in blocked records.
- Tứ Hóa: for Canh, MING_W1_AI gives Thiên Đồng Khoa, so every `tu_hoa(thien_dong, hoa_ky)` is UNRESOLVED (TU_HOA_SCHOOL_VARIANT), as expected. No school table is chosen. **SCHOOL: PASS.**
- J3 rows are attributed "chưa đăng ký ấn bản", and no J2 counter-verse is imported into a J3 claim (DSP-57). **PASS.**
- Grid spot-checks, 3 of 3 match their hints:
  - 1990-03-15, hour 5, male: `menh-05` and `-06` MATCH.
  - 1990-02-22, hour 4, male: `menh-06` UNRESOLVED (Tứ Hóa school variant plus the zone placeholder).
  - 1987-02-08, hour 5, male: `menh-29` MATCH, `menh-28` EXCLUDED.

## Release safety (PASS)

- **Imports.** `contextualResolver`, `contextualProfile`, `contextualQuality`, `contextualLeaves` and the v2 profile are imported only by each other, by the four scripts and by the tests. Nothing under `backend/src` outside `semantics/contextual*` references them. The projection `contextualCells` is unrelated.
- **Disabled and withheld.**
  - The profile has 144 entries and 0 enabled; it is `PROVISIONAL_INTERNAL_CONTEXTUAL` v2.
  - Every preview result is WITHHELD with INTERNAL_RESOLVER_ONLY and NO_PUBLICATION_OR_RELEASE_GRANT.
  - Restricted entries add `PUBLICATION_RESTRICTED_<CODE>`.
  - SPECS and the profile agree on classification, polarity and restriction for all 144.
- **No changes to protected paths.** `git diff origin/main...HEAD` is empty for:
  - `frontend` and `backend/src/routes`;
  - `backend/src/app.js` and `backend/src/interpretation`;
  - `backend/src/engine` and `backend/src/calendar`;
  - `docs/knowledge/interpretation-claims.json` and `docs/knowledge/releases`;
  - the adjudication board, `tu-hoa-school-tables`, `tuHoaMap`, `candidateProfile` and `condition.js`;
  - the frozen V1 packet.
- **Claims, ledgers and chart behaviour unchanged.** The applicability sha (`f6ba17c8…`, 647/770) and the 14 withheld claims are unchanged.

## Verification pass 2 (target `bc5acc4`, diffed against `196647c`)

**Reviewer:** D (`claude-opus-5-5`), 2026-10-24. AI review notes; nothing was fixed.

**What changed since the first pass:**
- SPECS revisions 3–5: `native_sex`, DSP-58, symmetric disputes, ML-1/DSP-59 and the DSP-60 cycle removals;
- the engine fixes;
- editorial round 3, 160 entries;
- the profile, regenerated at 160 entries.

### Verdict

**FAIL on two counts.** Most findings are fixed, but:
- **H4 is only partly fixed.** ML-1 is not applied to two favourable meeting lists (H4d).
- **There is one new HIGH (N1).** The ML-1 meeting rule reads the meeting zone wider on the positive side than on the exclusion side, so it produces broad unfavourable MATCHes.

Release safety still passes.

### Runs

| Run | Result |
| --- | --- |
| contextual tests (EditorialFidelity, Golden, Quality, Resolver, Leaves) | 427 / 427 pass |
| `buildContextualProfile --check`, `contextualReport --check` | OK; editorial and profile blockers 0 |
| `domainCandidateReport`, `provisionalProfileReport`, `buildStarRelease --check` | OK; 0 released, 14 withheld |
| v1 validator; v2 validator and its tests | OK; OK, 6 / 6 |
| `validate-research` with the base set to the merge base `f90fb2a` | PASSED, problems 0 |
| `validate-research` with the base set to current `origin/main` (`401b120`) | **FAIL**: 2 frozen `supporting-stars-v1` files show as "deleted" (N7) |
| `check-doc-links` | PASSED |

**Release safety: PASS.**
- Contextual modules are still imported only by each other.
- 160 entries, 0 enabled. Every preview is WITHHELD.
- The diff is empty for frontend, routes, `app.js`, interpretation, engine, calendar, the claims file, releases, the Tứ Hóa tables, the `data` folder and the V1 packet.

### Finding by finding

| Finding | Verdict | Evidence |
| --- | --- | --- |
| H1 male verses on every chart | **PASS** | Female previews now give NO_MATCH: 1984-07-22 h11 `thien_phu-menh-13`; 1984-01-01 h10 `tu_vi-menh-19`; 1984-01-22 h5 `thien_phu-menh-12`. The male controls MATCH. A chart with the sex removed gives UNRESOLVED for every sex-gated entry and never MATCH. Removing "nam mệnh" from `tu_vi-menh-19` raises PRECONDITION_DROPPED. |
| H2 Rule G | **PASS**, with residual gaps (N4) | All seven original sentences and the full-lint rewrite of `tu_vi-menh-04` are now blockers (AGE_AT_DEATH, DECLARATIVE_ABOUT_NATIVE). |
| H3 label-only polarity | **PASS**, with a residual gap (N4) | The label-correct inversion of `thien_phu-menh-12` now gives POLARITY_TEXT_MISMATCH. |
| H4a one-sided disputes | PASS | `tu_vi-menh-02`, `-11` and `thien_phu-menh-03` are now SOURCE_DISPUTED. |
| H4b Thiên Đồng skew | PASS for female charts; disclosed for male charts | DSP-58 encodes J2:203–207, J2:338, J2:201 and J2:213. `menh-05` names the favourable readings of its seat. The male-chart skew is recorded in SPECS §11.3 and §11.9. |
| H4c `menh-28` against J2:206 | PASS | `menh-13` is encoded and the two form a declared runtime pair (DSP-43). The Vietnamese no longer claims a parallel reading that is not shown. |
| H4d quorum | **FAIL (residual)** | ML-1 removes the quorum blocker of `tu_vi-menh-13`. But `thien_phu-menh-15` (J2:245, 來相會, EXTREME favourable) is still OPERAND_BLOCKED because "zone and quorum are unstated", although ML-1 now defines both for 來相會 (the line is male-scoped, so the fix is male-gated). Thiên Đồng `menh-03` (the J2:201 continuation 未宮次之) is still blocked on "the same unestablished meeting zone" that ML-1 resolves for `menh-02`. Apply ML-1, or record why not. |
| H4e onset | PASS | DSP-55 is extended to `tai_bach-01`, `dien_trach-01`, `no_boc-09` and `dien_trach-07`. |
| M1 cycles | PASS | `EXCLUSION_CYCLE_HIDES_BOTH` is 0. On 1964-01-15 h12 f, `thien_di-07` now MATCHes and is no longer hidden (see also N6). |
| M2 `thien_phu-huynh_de-02` | PASS | OPERAND_BLOCKED; its draft and editorial entry are gone. |
| M3 host-only 來相會 | PASS | Replaced by ML-1. |
| M4 J2:367 Văn Khúc | PASS | New candidate `CSI-v2-tu_vi-menh-01`; conflictNotes added on `-09` and `-25`. |
| M5 `tu_vi-phu_the-08` | PASS | The J2:577 implied harm is stated in the cautionNote. |
| M6 wife-specific clauses | PASS | `phu_the-04`, `-07` and `tu_vi-phu_the-06` are male-scoped. |
| M7 `menh-28` | PASS | As H4c. |
| M8 `menh-32` | PASS | Hóa Kỵ in the zone and 加吉不論 are now UNRESOLVED. |
| M9 DSP-53 | PASS | Reason restated; male scope recorded. |
| M10 `thien_phu-tai_bach-05` | PASS | The Canh case is UNRESOLVED (DSP-62), and the text says the reading is B3's. |
| M11 topic reasons | PASS | All three crafted records are now flagged (TOPIC_CODE, TOPIC_TEXT, TOPIC_ONLY_BLOCK). |
| M12 preconditions and cautions | **PARTIAL** (N4) | The original negated stem and the deleted cautionNote are now caught. Other negations and an empty caution still pass. |
| M13 MX-25 | PASS | Group dropped; entry dispute added. |
| M14 DSP-55 attribution | PASS | `disagreesWithA: true`; RECLASSIFICATION.md carries a "Later ruling" note. |

### New findings

**N1 (HIGH, OVERSTATED / CONTRADICTION): ML-1 reads the meeting zone wider on the positive side than on the exclusion side.**
- **The rule.** In a positive condition, ML-1 takes the zone of a meeting verb that does not say 三方 (會合, 來相會) as tam phương tứ chính, including the opposite palace. Two listed stars there give a determinate MATCH.
- **The other side.** When the same clause excludes a favourable line, the zone is still treated as open:
  - for `thien_phu-menh-05` and `CSI-v2-thien_phu-menh-02`, a sát in the opposite palace gives only UNRESOLVED;
  - for the Tử Vi lines, the EX-2 zone item is UNRESOLVED.
- **Effect.** An opposite-palace star counts toward a determinate unfavourable reading, but is "unknown" when it would remove a favourable one. Example, 1984-07-22 male, hour index 11 (clock hour 20): `CSI-v2-thien_phu-menh-01` (J2:237 好詐, a strong moral image) MATCHes, while the verse-based `thien_phu-menh-12` (三方, read as tam hợp) is UNRESOLVED.
- **How broad the result is:**
  - **`CSI-v2-thien_phu-menh-01`.** On the grid it MATCHes 507 of about 1,190 charts with Thiên Phủ in Mệnh and is UNRESOLVED on 421. On the cohort it gives 30 MATCH and 37 UNRESOLVED, so about 67 of the ~92 cohort charts with Thiên Phủ in Mệnh are not NO_MATCH. That exceeds the V1 union over-match (61 of 92) that Worker A ruled must not be reused.
  - **`CSI-v2-thien_phu-menh-04`.** On female charts (只好空門, 子難招; a KIN and fertility image) it MATCHes 248 of 596.
  - **`tu_vi-menh-16`.** It MATCHes 223 male grid charts.
- **Fix:** an owner ruling on the zone, applied to both sides. Either:
  - read the positive zone as tam hợp or the host palace, as the same entry's 三方 verse does; or
  - let two stars in tam phương tứ chính determinately EXCLUDE the favourable lines as well.

  Record the base rates in the report.

**N2 (MEDIUM, REMOVED_UNFAVOURABLE): female Tị/Hợi readings omit J2:201 若居巳亥 雖美而淫.**
- **Where:** the female-chart MATCHes that DSP-58 newly opened: Thiên Đồng `menh-12` (Tị/Hợi 財官格), `menh-22` (女命 聰明), `menh-02` at Tị/Hợi, and `menh-33`.
- **What is wrong:** J2:201's female clause for exactly these seats is neither encoded nor mentioned. `menh-08` is blocked on its attachment to 會吉星 (DSP-41). The conflictNote of `menh-22` lists six other readings but not this one.
- **Fix:** state it in the caution or conflict note as an open attachment. If the standalone reading is ruled, encode it female-gated.

**N3 (MEDIUM): the H4d residual**, described in the table above.

**N4 (LOW): residual linter gaps.**
- **Rule G.** These still produce no hit:
  - "Đương sự mất sớm."
  - "Người có cách này sống không quá bốn mươi." (an age limit in words)
  - "Với cách này, con cái coi như không có."
  - "Người ấy hỏng mắt từ nhỏ."
- **Polarity.** Softening the unfavourable 奸詐 to "linh hoạt, biết xoay xở, không đến nỗi nào" passes, because the text holds no marker from either list.
- **Preconditions.** "áp dụng cho mọi can năm, kể cả ngoài Bính và Mậu" passes the negation guard.
- **Cautions.** CAUTION_DROPPED checks only that a caution is present: "Không có lưu ý." passes for an entry that has a malefic exclusion.
- **Fix:** extend the patterns, add a softening lexicon, and require each exclusion's trigger stars to be named in the caution.

**N5 (LOW): Vietnamese text.**
- `CSI-v2-thien_phu-menh-03`: the cautionNote says B3 "tạm gác" when a sát is in Mệnh. The `tam_hop` leaf includes Mệnh, so the result is EXCLUDED, not held.
- `CSI-v2-thien_phu-menh-04`: the text calls 只好空門 為尼計 an "ngoại lệ", but it is the verse's verdict.
- Thiên Đồng `menh-23`: 與人通 is dropped, and 淫 is softened to "lẳng lơ, đa tình".

**N6 (LOW): MX-26 can be one-sided.** On 1964-01-15 h12 f, the favourable `thien_di-07` MATCHes while the unfavourable tail `thien_di-05` is UNRESOLVED. The cause is the CO-1 J2:709 coding (加吉星, formation), which the V1 coding applies to the tail only. Nothing is hidden, because the tail is withheld fail-closed, but the two readings are not reported together.

**N7 (LOW, process): the research check fails against current `origin/main`.** The branch's merge base is `f90fb2a`, and main (`401b120`) has since frozen `supporting-stars-v1`. Merge main before the PR.

### Editorial sample: 30 changed entries; 25 with no finding at MEDIUM or above

The 30 entries:
- **Thiên Đồng (16):** `menh-02`, `-05`, `-10`, `-11`, `-12`, `-13`, `-15`, `-22`, `-23`, `-24`, `-28`, `-32`, `-33`; `phu_the-07`; `dien_trach-07`; `thien_di-07`.
- **Tử Vi (7):** `CSI-v2-tu_vi-menh-01`; `tu_vi-menh-11`, `-16`, `-19`, `-25`; `tu_vi-phu_the-06`, `-08`.
- **Thiên Phủ (7):** `CSI-v2-thien_phu-menh-01` to `-04`; `thien_phu-menh-05`, `-13`; `thien_phu-tai_bach-05`.

The MEDIUM-or-above findings (N1, N2) fall on five entries: `CSI-v2-thien_phu-menh-01`, `-04` and Thiên Đồng `menh-12`, `-22`, `-33`. Rule G passes on all 30.

Now right in the sample:
- the 男命 and 女命 scope is stated wherever it applies;
- 和平 is rendered "bình hòa";
- the conflict notes are symmetric;
- the B3 quorum is attributed to B3.

## Verification pass 3 (target `2df5a81`, diffed against `bc5acc4`)

**Reviewer:** D (`claude-opus-5-5`), 2026-10-24. AI review notes; nothing was fixed. Scope: the pass-2 findings only.

### Verdict

**PASS, except for one MEDIUM: DSP-65 rests on a narrower reading of 祿 than the packet uses elsewhere (P3-1).** No HIGH remains. Release safety passes.

### Runs

- **Tests.** 452 / 452 contextual tests pass.
- **Checks.** These pass:
  - `buildContextualProfile`, `contextualReport`, `domainCandidateReport`, `provisionalProfileReport` and `buildStarRelease`, each with `--check`;
  - the v1 and v2 packet validators;
  - `validate-research` against both the current `origin/main` (`17740e1`) and the merge base `401b120` (N7 is fixed);
  - `check-doc-links`.
- **Profile.** 162 entries, 0 enabled. Duplicates 0; no repeated scope code (the 5 collisions are fixed). Conflicts: 101, of which 0 are unexplained.
- **Protected paths.** `git diff origin/main...HEAD` is empty on all of them. The frontend changes in `bc5acc4..HEAD` come from main.

### Pass-2 findings

| Finding | Verdict | Evidence |
| --- | --- | --- |
| N1 ML-1 zone asymmetry | **PASS** | ML-1b uses one zone for both sides: two or more in tam phương tứ chính is MATCH or EXCLUDED, one is UNRESOLVED on both sides. `tu_vi-menh-16`'s co-matching favourable lines now come out 100 EXCLUDED and 5 UNRESOLVED (were 54 and 53). The base rates are published in SPECS §14.1. The breadth of the unfavourable MATCHes is unchanged (507, 248, 223); OQ-ML1 correctly routes it to the owner and to release review. |
| H4d Thiên Đồng `menh-03` | PASS | Encoded with the ML-1 quorum and the carried Bính stem, which is disclosed as a reading. |
| H4d `thien_phu-menh-15` | **FAIL: see P3-1** | – |
| N2 若居巳亥 雖美而淫 | **PASS** | `menh-08` is female-scoped and MIXED, with declared disputes against `-02`, `-12`, `-22` and `-33`. Preview on 1986-06-15, hour index 8, female: `menh-08`, `-12`, `-22` and `-33` all MATCH, with three DECLARED_DISPUTE conflicts reported. The male control has no `menh-08`, and `menh-12` is UNRESOLVED (L211). |
| N4 linter gaps | **PASS**, with LOW residual gaps (P3-2) | All earlier counterexamples are now blockers: the four Rule G sentences, the unmarked softening of 奸詐, and the "Không có lưu ý." caution. One earlier counterexample still passes (P3-2). |
| N5 editorial | PASS | `CSI-v2-thien_phu-menh-03` now states EXCLUDED with two stars and held with one. `-04` calls 只好空門 a part of the verse's verdict. `menh-23` restores 與人通 ("tư thông với người khác"). |
| N6 MX-26 one-sided | ACCEPTED as documented (SPECS §14.4) | Unchanged. Nothing is hidden, because the tail is withheld fail-closed. |
| N7 research check | PASS | As in the runs above. |

### Does ML-1b introduce either error direction?

- **One-star change, EXCLUDED to UNRESOLVED: faithful, and not a Rule E problem.**
  - The source gives no quorum. The old "one sát EXCLUDES" rested on the host-sufficiency ruling (B3-ADJ-v1-016, bare 加 tails) or on the V1 any-one reading of 三方, and pass 1 found those not to cover 來相會 or 會合 (M3).
  - Both outcomes are withheld. No favourable reading is shown on a one-sát chart, and the unfavourable reading of the same clause is equally UNRESOLVED, so nothing is softened or presented one-sidedly.
  - The Vietnamese of the sampled favourable lines (`tu_vi-menh-01`, `thien_phu-menh-05`, `CSI-v2-thien_phu-menh-03`) now says "không áp dụng" for two stars and "tạm gác" for one, which matches the trees.
- **No new MATCH.** The tables in SPECS §14.1 show MATCH unchanged for every favourable line. The rule only moves charts between EXCLUDED and UNRESOLVED, so it overstates nothing.
- **Residual inconsistency (LOW).** CO-1 minor-star clauses that contain 會 (for example J2:706) keep the old host coding, so ML-1b is not yet universal. This is recorded under OQ-ML1.

### `menh-08` Vietnamese

**PASS.**
- **Fidelity.** "tuy đẹp mà dâm" keeps both halves of 雖美而淫 at the source's strength, with no softening.
- **Attribution.** It is attributed to the Thiên Đồng prose of quyển 2, framed as the old social view, and not presented as a judgement of anyone.
- **Conditions.** Nữ mệnh, Tị or Hợi.
- **Reading.** The alternative reading (continuing 會吉星) is disclosed. Rule G is not engaged.
- **Note (LOW).** B3 takes the broad, standalone reading of 若居巳亥, so the line MATCHes 98 grid charts. The elliptic `menh-03` was given the narrow, attached reading. The difference is linguistically defensible (若 opens a condition, 次之 must refer back), but the owner should know that the attachment choice decides whether this strong moral judgement shows (DSP-66).

### New findings

**P3-1 (MEDIUM, CONTRADICTION): DSP-65 ignores the Lộc Tồn reading of 祿 that M10 relies on.**
- **The ruling.** `thien_phu-menh-15` (J2:245, male, EXTREME favourable) is EVIDENCE_INSUFFICIENT as STRUCTURALLY_UNSATISFIABLE, because its tree reads 祿 as Hóa Lộc only. Natal Hóa Quyền and Hóa Lộc are indeed never both in the zone.
- **The other reading.** `thien_phu-tai_bach-05` (M10) states that 祿 "có thể là Hóa Lộc hoặc Lộc Tồn".
- **Why it matters.** With Lộc Tồn, 權祿 is satisfiable. Example: a Nhâm-born chart with Thiên Phủ in Mệnh at Tị has Tử Vi at Hợi carrying Hóa Quyền, and Lộc Tồn also at Hợi, both in the opposite palace.
- **The conventions also differ.** `tai_bach-05` MATCHes on 祿 alone (Hóa Lộc plus Lộc Tồn) and holds 權 alone, whereas `menh-15` requires both.
- **Effect.** The outcome is still fail-closed (grid: 0 MATCH, 1,192 UNRESOLVED). But the recorded reason ("cannot MATCH") is a consequence of the reading, not of the chart's structure, and the two 權祿 lines use different readings.
- **Fix:**
  - Add the Lộc Tồn reading to DSP-65.
  - Reclassify `menh-15` as reading- or operand-blocked rather than structurally unsatisfiable, or encode Quyền with Lộc Tồn as UNRESOLVED.
  - Choose one 權祿 convention for both lines.

**P3-2 (LOW): remaining linter false negatives.**
- **Rule G.** These still give no hit: "Người này khó qua khỏi tuổi bốn mươi.", "Cách này hiếm con, chỉ được một mụn.".
- **Preconditions.** Negated preconditions still pass: "kể cả ngoài Bính và Mậu" and "không phân biệt can năm (Bính, Mậu hay can khác)".
- **Polarity.** A spin that keeps one unfavourable marker passes: "có chút vất vả, nhưng … khéo léo, tài giỏi, thành đạt, giàu có" on the unfavourable `thien_phu-menh-12`.
- **Fix:** add these as UNACCEPTABLE fixtures, and weigh the markers rather than only checking for their presence.

**P3-3 (LOW, doc).** SPECS.md has two sections numbered 14 ("Lead integration notes" and "Revision 6").

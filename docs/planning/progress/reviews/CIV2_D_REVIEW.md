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

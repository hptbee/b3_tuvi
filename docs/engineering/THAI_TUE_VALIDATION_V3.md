# Thái Tuế validation V3: the annual pointer, branch by branch

Sprint "Calendar Correctness & Evidence-Based Domain V3", Worker F. Branch `claude/cv3-thaitue`, based on `origin/claude/calendar-v3` (7112638). Plan: [CALENDAR_V3_PLAN](../planning/CALENDAR_V3_PLAN.md).

**Scope.** This document re-reads the witnesses behind the internal lưu niên Thái Tuế pointer: `luuThaiTuePosition` in `backend/src/time/temporalStructure.js`, profile `quanshu-ming-qing-year-branch-palace-v1`. It builds on:
- [TEMPORAL_SOURCE_VALIDATION_V2](TEMPORAL_SOURCE_VALIDATION_V2.md) (TSV-01 to 29);
- [TEMPORAL_STRUCTURE_V1](TEMPORAL_STRUCTURE_V1.md);
- [TIME_CONTEXT_V2](TIME_CONTEXT_V2.md).

Only positions are covered. There is no fortune text and no annual prediction. Nothing is activated or exposed.

**Evidence limits.**
- Every classical witness here was read by an AI. The Ming print (W1) is a single-pass AI transcription. The Qing texts (IZ3, ws2, WS3) are unauthenticated digital transcriptions.
- T1 is not in the repository.
- The web pages in §5 were read through a summarising fetch tool. Their text was not hashed.
- Claims about Chinese calendrics that no repository source supports are marked **AI recall**.

Witness keys:

| Key | File | Kind |
| --- | --- | --- |
| IZ3 | `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` | Qing digital transcription (iztro mirror) |
| W1J | `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5b_J.txt` | Ming print, AI transcription, 卷五 frames 37-45 |
| W1I | `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt` | Ming print, AI transcription, 卷五 frames 29-36 |
| ws2 | `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt` | Qing Wikisource 卷二 rev 1963110, excerpt |
| W1C | `docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt` | Ming print, AI transcription, 卷三 frame 79 |

## 1. Answers in brief

1. **Complete or partial?** Both witnesses cover all 12 branches, so the mapping is complete in coverage. In form, though, each heading only describes the case where 太歲 and 小限 coincide. No witness has a sentence of the form "in year X the 太歲 is in palace X" for any branch.
   - Thái Tuế's own position, independent of 小限, comes from generic anchors that apply to every branch alike. In those anchors, 流年太歲 is used as a branch label and as a palace (ws2 L59/L65/L67, with Ming parallels in W1C L16/L24-26).
   - It is also supported by the section that treats 太歲 as a separate pointer (IZ3 L141-143 = W1I L143-146).
   - One branch has an extra standalone statement: the 卯-year 歲君 clashes with a person born in 酉 (IZ3 L170 = W1J L26-27).
   - The support is therefore the same for all 12 branches. Every branch is explicit in the conjunct form in both witnesses, and the independent placement is implied by the same generic anchors.
2. **Context.** In these passages 太歲 means the branch of the relevant year:
   - 流年太歲 is the year being lived (行年, IZ3 L175).
   - 當生年 太歲 is the birth year (ws2 L67).

   No witness anchors the annual pointer on Mệnh, Thân or Đẩu Quân. Đẩu Quân is anchored on the 流年太歲 palace, not the reverse. The sources are consistent with each other. A different work, the Daozang 《紫微斗數》, also uses 太歲 as a ring start and anchor but gives no mapping.
3. **Year boundary.** None of the newly checked material states the year boundary, so TSV-07 is unchanged.
4. **Implementation.** `temporalStructure.js` is not changed, because a per-branch `mappingEvidence` field would hold the same value for all 12 branches (§6). One new test file, `backend/test/thaiTueSources.test.mjs`, pins the coverage table and every locator line.

## 2. Heading inventory

The section heading is IZ3 L175 = W1J L37-38 (… 太歲小限 … 行年 …). It says the section judges the year being lived. Each branch has three headings:
- (a) "X年 太歲 併/並 小限 到 X宮 入廟化吉" (in temple);
- (b) the same with 不入廟 化凶 (not in temple);
- (c) "X年 太歲 所值 吉凶星" (stars met by the year-X 太歲; no 小限 and no palace).

The test scans both files and requires this inventory to be exactly what is found. There are no extra headings, none are missing, and no heading names a palace other than the year branch.

| Branch | IZ3 (a) | IZ3 (b) | IZ3 (c) | W1J (a) | W1J (b) | W1J (c) | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tí 子 | L176 | L178 | L180 | L39 | L46 | L48 | |
| Sửu 丑 | L182 | L184 | L186 | L55 | L59 | L62 | |
| Dần 寅 | L188 | L190 | L192 | L68 | L70 | L73 | |
| Mão 卯 | L194 | L196 | L198 | L79 | L81 | L84 | standalone 歲君 clash: IZ3 L170, W1J L26-27 |
| Thìn 辰 | L200 | L202 | L204 | L90 | L94 | L99 | |
| Tị 巳 | L205 (mid-line) | L207 | L209 | L106 `[己/巳]` | L110 `[己/巳]` | L115 `[己/巳]` | Ming glyph ambiguous (W1J L3) |
| Ngọ 午 | L211 | L213 | L215 | L119 | L122 | L126 | |
| Mùi 未 | L217 | L219 | L221 | L131 | L134 | L139 | |
| Thân 申 | L222 (mid-line) | L224 | L226 | L144 | L150 **no 宮** | L154 | |
| Dậu 酉 | L228 | L230 | L232 | L158 **no 宮** | L162 | L166 | |
| Tuất 戌 | L234 | L236 | L238 | L170 | L177 **no palace phrase** | L182 | |
| Hợi 亥 | L240 | L242 | L244 | L189 | L193 | L198 | |

Counts, measured by the test:

| Witness | Reaching headings | With "到 X宮" | "到 X" without 宮 | No palace phrase | "Met" headings |
| --- | --- | --- | --- | --- | --- |
| IZ3 (Qing) | 24 | 24 | 0 | 0 | 12 |
| W1J (Ming) | 24 | 21 | 2 (L150 申, L158 酉) | 1 (L177 戌) | 12 |

This confirms the earlier note (Qing 24, Ming 21 with 宮). It adds one detail: L150 and L158 still name the palace branch; only 宮 is missing. Only L177 lacks the palace phrase, and its branch is still named in L170. In IZ3, L205 and L222 each begin mid-line after the previous branch's star sentence. This is a layout defect, not a variant.

**New finding: the Ming 巳 glyph.** The W1 transcriber writes `[己/巳]` for all three 巳 headings, because the print does not separate 己 from 巳 (W1J L3). The reading 巳 is fixed by context, not by the glyph:
- the headings sit between the 辰 and 午 groups;
- palace names are branches, so "己宮" is not a palace;
- the Qing writes 巳.

So the Ming 巳 row is explicit, but by context (EXPLICIT_GLYPH_BY_CONTEXT).

## 3. Per-branch verdict

Levels:
- **EXPLICIT**: a heading names palace X with 宮 for year X.
- **EXPLICIT_GLYPH_BY_CONTEXT**: the same, but the branch glyph is resolved by context.
- **BRANCH_CLASH_BOTH**: both witnesses place the year-X 太歲 (歲君) at branch X without 小限, as a clash with the opposite branch, but name no palace.
- **ALL_BRANCHES**: the generic anchors of §4.2.

| Branch | Qing conjunct heading | Ming conjunct heading | Standalone (no 小限) | Generic anchors | Missing or ambiguous |
| --- | --- | --- | --- | --- | --- |
| Tí | EXPLICIT | EXPLICIT | none | ALL_BRANCHES | independent placement only implied |
| Sửu | EXPLICIT | EXPLICIT | none | ALL_BRANCHES | same |
| Dần | EXPLICIT | EXPLICIT | none | ALL_BRANCHES | same |
| Mão | EXPLICIT | EXPLICIT | BRANCH_CLASH_BOTH | ALL_BRANCHES | the clash names a branch, not a palace |
| Thìn | EXPLICIT | EXPLICIT | none | ALL_BRANCHES | same as Tí |
| Tị | EXPLICIT | EXPLICIT_GLYPH_BY_CONTEXT | none | ALL_BRANCHES | Ming glyph (§2) |
| Ngọ | EXPLICIT | EXPLICIT | none | ALL_BRANCHES | same as Tí |
| Mùi | EXPLICIT | EXPLICIT | none | ALL_BRANCHES | same as Tí |
| Thân | EXPLICIT | EXPLICIT (L144; L150 lacks 宮) | none | ALL_BRANCHES | same as Tí |
| Dậu | EXPLICIT | EXPLICIT (L162; L158 lacks 宮) | none | ALL_BRANCHES | same as Tí |
| Tuất | EXPLICIT | EXPLICIT (L170; L177 has no palace phrase) | none | ALL_BRANCHES | same as Tí |
| Hợi | EXPLICIT | EXPLICIT | none | ALL_BRANCHES | same as Tí |

No branch is missing in either witness. No branch is implied only. No witness places Thái Tuế on another branch.

### 3.1 Does "Thái Tuế with Tiểu hạn at palace X" fix Thái Tuế independently?

No, not on its own. The heading "X年 太歲 併 小限 到 X宮" has two possible parses:
- **A.** "The year-X 太歲 and the 小限 (both) reach palace X."
- **B.** "(In) year X (太歲 here naming the year), with the 小限 reaching palace X."

Under A, the heading places 太歲 at X only in years when 小限 is also there. It says nothing about 太歲's palace when 小限 is elsewhere. Under B, the heading does not place 太歲 at all; "X年 太歲" just names the year. Neither parse states the general mapping.

What does fix Thái Tuế independently of 小限:
1. **A separate pointer.** IZ3 L141-143 (= W1I L143-146) judges 太歲 on its own (獨守), the limits meeting 太歲 (逢), and 太歲 clashing the limits (沖). The "met" headings (c) judge the year-X 太歲 without 小限.
2. **The year branch.** In ws2 L65 (= W1C L24-25), 天德 and 月德 count branch labels from 子 "up to the 流年太歲". That count only works if 流年太歲 is a branch. ws2 L59 (= W1C L16) then speaks of the 流年太歲 palace. A palace is identified by its branch, so that palace is the palace of the year branch.
3. **One branch-level instance.** In IZ3 L170 (= W1J L26-27), the 卯-year 歲君 clashes with a person born in 酉. The rule names its target by branch, not by palace.

The uniform X = X across all 24 headings fits this reading and is best explained by it, but the headings are not an independent proof. The basis of TSV-01 is unchanged: headings plus anchors, scoped to the 全書 family profile.

## 4. Context findings

### 4.1 What 太歲 means in these passages

| Use | Locators | Meaning |
| --- | --- | --- |
| Year being lived | IZ3 L175 = W1J L37-38 (行年); IZ3 L148 = W1I L154 (流年 太歲 section) | the viewing year |
| Natal year | ws2 L67 = W1C L26 (解神 counted to the 當生年 太歲) | the birth-year branch; the same word with a different qualifier |
| Separate pointer | IZ3 L141-143 = W1I L142-146 | judged alone and against the limits; distinct from 小限 (E-A5-02) |
| Moving into Mệnh | IZ3 L149 = W1I L155-156 ("太歲到子" when Mệnh is at 子) | the pointer reaches the Mệnh palace in some years; it is not anchored on Mệnh |
| Anchor for other positions | ws2 L53/L55 = W1C L11/L13 (喪門 group from 流年太歲 / 歲君); ws2 L59/L61 = W1C L16/L21 (斗君 from the 太歲 palace; the Qing verse has 大岁, a Qing variant); ws2 L65 = W1C L24-25 | the 太歲 position is the base; nothing is the base of 太歲 |
| Synonym 歲君 | ws2 L55, W1C L13, IZ3 L170, W1J L26-27 | 歲君 = 太歲 |

Later practice. Vietnamese texts place Thái Tuế as a natal star at the birth-year branch (T1 natal ring, TEMPORAL_MATRIX TC-30, TC-52) and lưu Thái Tuế at the viewing-year branch (TC-20, T1 p.268; not in the repository). That is the same "branch of the relevant year" rule applied to two different years, which matches the 流年 / 當生年 pair above.

**AI recall:** in Chinese calendrics, 太歲 is the counter-body whose position names the year's branch (for example, "太歲在寅" for a 寅 year). No repository source states this. It agrees with ws2 L65.

### 4.2 Anchors other than the year branch

- **Mệnh.** IZ3 L149 treats 太歲 reaching the Mệnh palace as a special case. The pointer is therefore not anchored on Mệnh, and nothing rotates Mệnh (TSV-03 stays BLOCKED).
- **Thân.** No witness ties 太歲 to Thân.
- **Đẩu Quân.** The dependency runs the other way. In the 全書, 斗君 starts at the 流年太歲 palace (ws2 L59 = W1C L16). T1 §8.35 and the runtime start Đẩu Quân at the natal Thái Tuế (TC-52). That is a different anchor for Đẩu Quân, not for Thái Tuế, and it does not affect the pointer.
- **歲限.** This compound stays undefined (TC-50). It does not bear on the pointer.

### 4.3 Consistency across sources

- Ming and Qing agree on every heading's branch and palace.
- Their differences lie outside the pointer:
  - the missing 宮 or palace phrase (§2);
  - the 巳 glyph (§2);
  - star and stem lists, and polarity reversals in the star sentences (TI-19 and TI-31). These change which stars are favourable, not where 太歲 is.
- The Ming frame 79 (W1C) repeats ws2 L53-L67 word for word, apart from 太/大 and 到/至, so the generic anchors have two witnesses.

## 5. New witnesses and their independence

All web pages were accessed on 2026-10-22 and read as data through a summarising fetch tool. Nothing was downloaded, and no text was hashed.

| Witness | URL | Revision | Finding | Independence |
| --- | --- | --- | --- | --- |
| WS3: Wikisource 《紫微斗數全書》 卷三 | https://zh.wikisource.org/zh-hant/紫微斗數全書/卷三 | oldid 2268626, the revision TI-31 already cites (`WS3 l.149-194`) | All 36 headings are present, with the same pattern as IZ3. Every reaching heading has "到 X宮", and the palace always equals the year branch. The 卯-year 歲君 clause and the L141-143 / L149 passages match IZ3. No 立春, 歲首 or 正月初一 occurs. | **Not independent of IZ3.** It shares IZ3's error 辰戍 for 辰戌 in the verse (IZ3 L171; the Ming W1J L30 reads 戌), so the two are one digital lineage. The `zh-hant` view converts characters automatically, so glyph-level readings from it are not used. It confirms that IZ3 reproduces WS3 here and adds no new witness. |
| DZ: Wikisource 《紫微斗數》 (萬曆 續道藏) | https://zh.wikisource.org/zh-hant/紫微斗數 and `…/w/index.php?title=紫微斗數&action=raw` | the tool reported oldid 11135824; the repository previously pinned 8061095 (SOURCE_INVENTORY), so the revision changed | 順排 流年例 is a 12-position ring that starts at 一 太歲 (then 太陽, 喪門 …). 運限定論 uses 流年太歲 as a base ("前一宮"). It has no year-to-palace table and does not say where 太歲 is counted from. No 立春, 歲首 or 正月初一 occurs. | **Independent work** (a different book, star roster and school, per BASELINE_AND_CONTRACT). It is context only: it agrees that 太歲 is the base of an annual ring, but adds nothing to the per-branch mapping. Its ring was already listed in `SUPPORTING_STAR_INVENTORY.json` (DZ L198-200). |
| ctext.org | search only | none | No ctext edition of the 全書 was found. | not applicable |

## 6. Calendar-year boundary, natal versus view, and profiles

- **Tết or Lập Xuân.** The only new material is WS3 and DZ (§5). Neither states a year boundary.
  - ws2 L59 / W1C L16 starts 正月 at the 太歲 palace, but that does not decide between the two. **AI recall:** under solar-term months, 正月 begins at Lập Xuân.
  - TSV-07 (SUPPORTED_WITH_CONVENTION, `YEAR_BOUNDARY_TET_VN_CONVENTION`) and TSV-08 are unchanged. E-A9-03's note "歲首 passages remain unread" still stands.
- **Natal versus view.** The headings concern the year being lived (行年). The natal 太歲 uses the same word with 當生年 (ws2 L67). In the natal lunar year the two coincide, which agrees with TSV-18. The guard `VIEW_DATE_BEFORE_NATAL_YEAR` (TSV-19) and the convention code `VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR` (TSV-20) are unaffected.
- **Profiles.** No Trung Châu or other school text was found, so TSV-02 stays BLOCKED. DZ is a different work and does not define a competing anchor.
- **Unsupported dates.** The mapping verdict does not depend on the calendar. Date classification stays with `calendarEvidence.js` (TSV-12 to 17). A caller-supplied `view.yearBranch` (TSV-05) is calendar-free and covered by the same 12-branch verdict.

## 7. Implementation

**`temporalStructure.js` is unchanged.** A per-branch `mappingEvidence` field (for example EXPLICIT_BOTH, EXPLICIT_ONE or IMPLIED) would hold the same value for all 12 branches:
- every branch is EXPLICIT in the conjunct form in both witnesses (the Ming 巳 by context);
- every branch rests on the same generic anchors for the independent placement.

The only per-branch difference, the 卯 歲君 clash, adds support without removing any for other branches. The caveat that "independent placement is implied" applies at profile level, which the existing `evidenceStatus` and `sources` already carry. Statuses, positions and public behaviour are unchanged.

**New test: `backend/test/thaiTueSources.test.mjs`** (7 tests). It contains:
- **Pinned data:** `HEADING_LINES` (the inventory in §2), `PALACE_FORM_EXCEPTIONS` (W1J L150, L158, L177), `MID_LINE_HEADINGS` (IZ3 L205, L222), `COVERAGE` (the verdict in §3) and `ANCHORS` (the §4 locators).
- **Drift guard:** a sha256 for each of the 105 relied-on lines (72 headings and 33 anchors). The hash table must cover exactly the lines relied on.
- **Inventory completeness:** the scanned headings equal the pinned lines; the palace form is checked per line; any named palace equals the year branch.
- **Counts:** 24/24 for IZ3; 21 + 2 + 1 for W1J; 12 "met" headings each.
- **The Ming 巳 glyph:** resolved by heading order.
- **A coverage verdict re-derived from the files,** including the 卯 standalone clash, rather than asserted.
- **Context probes:** each anchor line is checked with pieces of at most 4 Han characters.
- **A decision guard:** coverage must be uniform, the pointer must return palace branch = year branch for all 12 branches, and there must be no `mappingEvidence` field. If coverage ever stops being uniform, this test fails, and the decision should be revisited.

## 8. Follow-ups (not done here)

1. Optionally add IZ3 L141-143 (separate pointer) and W1C L16/L24 (the Ming parallels of ws2 L59/L65) to `LUU_THAI_TUE_SOURCES`. The rule would not change. This needs a matching change to the exact list in `temporalStructure.test.mjs` (Lead).
2. TSV-V2 §2.1 says three Ming headings "omit 宮 or the palace phrase". To be precise: L150 and L158 omit only 宮, and L177 omits the palace phrase. The 巳 glyph ambiguity is new.
3. Register `backend/test/thaiTueSources.test.mjs` in `backend/scripts/runTests.mjs` (unit) and in `docs/engineering/TEST_FIXTURES.md`. `fixtureClasses.test.mjs` flags it until then.

## 9. Verification

Commands run on this branch; the results are in the commit message.
- `node --test` for `thaiTueSources`, `temporalStructure`, `temporalEvidence`, `timeContextV2`, `timeContext` and `lunisolarOracle`.
- `node scripts/check-doc-links.mjs`.
- The applicability output sha256 (`provisionalProfileReport.mjs --check`) starts with `f6ba17c8`.

No file under `backend/src`, the frontend, `docs/knowledge/research`, `runTests.mjs` or `TEST_FIXTURES.md` was changed.

Model: claude-opus-5-5.

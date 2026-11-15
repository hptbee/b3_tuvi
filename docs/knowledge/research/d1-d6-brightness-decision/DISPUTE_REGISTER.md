# Dispute register: D-1/D-6 brightness

Research only. **No dispute is resolved here.** An entry records the witnesses, the type of disagreement, any advisory reading, the evidence that would decide it, and whether it is an owner question.

**Types:**
- **SCHOOL:** TB against the 全書 families.
- **EDITION:** the Ming print against the Qing prints.
- **INTRA-LAYER:** two layers of one text, such as a chart against verse or seat rows against a 賦.
- **TERMINOLOGY:** a vocabulary or scale mismatch with no polarity reversal.
- **MODERN COMPILER:** a classification added by a modern compiler or by B3 research.
- **TRANSCRIPTION?:** the cell may be an AI-read defect, which needs an image read.

**Advisory escalations.**
- Three escalation calls covering six disputes. FX-1 to FX-6 were answered by Claude Fable 5.2 at thinking effort low. The model and effort are self-reported; the provenance is "Claude Code subagent, session 8790cfec-8b1d-421f-ba87-40639a727cd0, no API request id".
- The answers are advisory only (`advisoryOnly: true`). None of them is an owner decision, an editorial verification or a human reading.
- Every FX reading rests on repo transcriptions; no page image was examined.
- The three outputs are kept verbatim in `fable-escalations.json` (with the sha256 of each output as received).

Witness columns in §1, in order: TB · WQC · W1C · J2 · IZ3 · W1V.
- `^` = inferred WQC 日/月 cell;
- `~` = not explicit;
- `—` = not printed.

## 1. Cells with a hard pair (+ against −): 19

| ID | Cell | TB · WQC · W1C · J2 · IZ3 · W1V | Kinds | Class (this package) | Prior authority disposition |
|---|---|---|---|---|---|
| DR-H01 | 天機 丑 (thien_co:Sửu) | Đ · 落陷 · 落陷 · 陷地 · 陷 · 陷 | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H02 | 天機 寅 (thien_co:Dần) | H · 得地 · 得地 · 得地 · — · — | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H03 | 天機 未 (thien_co:Mùi) | Đ · 落陷 · — · 陷地 · 陷 · 陷 | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H04 | 太陽 丑 (thai_duong:Sửu) | Đ · ^不得地 · 不得地 · 陷 · — · 陷 | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H05 | 太陽 申 (thai_duong:Thân) | H · ^得地 · 得地 · 得地 · — · — | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H06 | 太陰 寅 (thai_am:Dần) | H · ^旺 · 落陷 · 入廟 · 旺 · 陷 | EDITION, SCHOOL | HARD_CONFLICT | INSUFFICIENT_EVIDENCE |
| DR-H07 | 貪狼 子 (tham_lang:Tí) | H · 旺 · 旺 · 旺地 · 旺 · 旺 | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H08 | 貪狼 卯 (tham_lang:Mão) | H · 利益 · 得地 · 利益 · — · — | SCHOOL | INSUFFICIENT_EVIDENCE | INSUFFICIENT_EVIDENCE |
| DR-H09 | 貪狼 午 (tham_lang:Ngọ) | H · 旺 · 旺 · 旺地 · 旺 · 旺 | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H10 | 巨門 丑 (cu_mon:Sửu) | H · 不得地 · 不得地 · 不得地 · — · 旺 | SCHOOL | INSUFFICIENT_EVIDENCE | INSUFFICIENT_EVIDENCE |
| DR-H11 | 巨門 巳 (cu_mon:Tị) | H · 旺 · — · 旺宮 · 旺 · 平 | SCHOOL | HARD_CONFLICT | INSUFFICIENT_EVIDENCE |
| DR-H12 | 天梁 申 (thien_luong:Thân) | V · 落陷 · 落陷 · 陷地 · 陷 · 陷 | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H13 | 天梁 酉 (thien_luong:Dậu) | H · 得地 · 得地 · 得地 · 地 · — | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H14 | 七殺 卯 (that_sat:Mão) | H · 旺 · 旺 · 旺地 · 旺 · 旺 | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H15 | 七殺 辰 (that_sat:Thìn) | H · 庙 · 得地 · 入廟 · 廟 · — (無陷) | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H16 | 七殺 酉 (that_sat:Dậu) | H · 旺 · 旺 · 旺地 · 旺 · 旺 | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H17 | 七殺 戌 (that_sat:Tuất) | H · 庙 · 廟 · 入廟 · 廟 · 廟 | SCHOOL | HARD_CONFLICT | OWNER_DECISION_REQUIRED |
| DR-H18 | 破軍 寅 (pha_quan:Dần) | H · 得地 · 得地 · 得地 · — · 陷 | EDITION, INTRA_MING, SCHOOL | HARD_CONFLICT | INSUFFICIENT_EVIDENCE |
| DR-H19 | 破軍 申 (pha_quan:Thân) | H · 得地 · — · 得地 · — · 陷 | EDITION, SCHOOL | HARD_CONFLICT | INSUFFICIENT_EVIDENCE |

The prior disposition is the earlier authority packet's, from `v3-d1-d6-brightness-authority/brightness-authority.json`, and is shown for comparison. That packet used a different rule:
- It classed Ming–Qing family splits and single-witness conflicts as INSUFFICIENT_EVIDENCE.
- This package keeps a family split as HARD_CONFLICT, with the EDITION kind.
- It classes a conflict as INSUFFICIENT_EVIDENCE only when one side is a single non-TB witness.

### Notes per hard cell

| ID | Reading and evidence | Advisory (FX) | What would decide it | Owner question? |
|---|---|---|---|---|
| DR-H01, H02, H03 | Every 全書 layer that prints the cell reads against TB: J2:150 and J2:153; `ws2-1963110.txt:118/122/142`; K:188/189; D:96. At H03 the W1C cell is missing (K:197), possibly a transcription gap | — | Nothing textual. This is a tradition difference. TB's own source table (provenance E3) is unknown | **Yes**: which tradition grades which clause. Under D1-B, J2 text uses W2 and TB is never consulted |
| DR-H04 | Charts read 不得地, which is unglossed. J2:170 and W1V D:109 read 陷. TB's own verse layer is in tension with its §3 grade: a 賦 at private line 3688, cited by line only. J2:164 ties 太陽 to birth time (DR-T18) | — | A definition of 不得地 (none exists); the TB page image (HW-09) | Yes (tradition), plus the DN rule |
| DR-H05, H13 | Qing and Ming 得地 against TB Hãm. J2:167; J2:335, with 閑 at J2:59 | — | Nothing textual | Yes (tradition). H13 also needs the 閑 ruling (DR-T06) |
| DR-H06 | The only Ming–Qing polarity reversal. Ming K:189 and D:120 give 陷; Qing J2:255 gives 入廟, IZ3:327 gives 旺, and WQC gives 旺 by inference | — | A human or image read of the Ming print: HWF-05 (K:189, D:120) | Not until the image read. Then yes, if the edition split stands |
| DR-H07, H09 | All tables give 旺. The Ming verse E:32 (and IZ3 J3:392) says 貪狼子午卯酉 is adverse, with a commentary note. TB also quotes that verse, at private line 4058 | **FX-5: RESOLVED_FROM_TEXT.** The note closes with 是也 and maps each seat to one birth-year triad, so it is a specifying condition on the verse's judgement, not an illustration and not a grade. The verse cannot evidence 陷 at 子午卯酉. The hypothesis that TB's Hãm derives from this verse stays a hypothesis | Nothing further for the table cell; FX-5 settles that the verse is not a grade. Whether commentary conditions are encoded as gates is a layer-policy question | Yes (tradition). Layer policy for commentary gates is an owner method question |
| DR-H08 | The hard pair rests on one AI-read cell, W1C K:190 得地. WQC and J2 read 利益 (+?), which is not hard against Hãm | FX-5 (same verse) | Image read of K:190 | No, until the image read |
| DR-H10 | The hard pair rests on one cell, W1V E:72 (旺)子丑午亥. Every other layer reads 不得地 | — | Image read of E:72 (`TRANSCRIPTION?`) | No, until the image read |
| DR-H11 | Qing 旺 (J2:297 巳亥旺宮單守; `ws2:134`; IZ3) against Ming W1V E:72 平. W1C K:192 has no 巨 at 巳 | FX-3 concerns 巨門's 陷 referent, not this cell | Image read of K:192 and E:72 | Yes (tradition), after the image read |
| DR-H12 | Seat row J2:338 寅宮入廟申宮陷地 and every chart give 陷. The verse J2:341 子午寅申為入廟 agrees with TB's favourable grade. This is a BR-CONTEST cell | **FX-1: RESOLVED_FROM_TEXT.** The 全書 supports 陷 for 天梁 at 申. J2:341 is a real, isolated verse dissent that must stay visible as an attributed variant; it is not a seat grade to encode. Basis: J2:338 deliberately splits 寅/申; K:189 and K:198; F:138 names 巳亥申 失陷; J2:610 | Page images of J2:338 and K:198 would only confirm the characters | Yes: whether to accept FX-1 and retire the BR-CONTEST status of 天梁申. That status is otherwise held by BR-CONTEST/1 (`contracts.js:63`) |
| DR-H14, H16 | Every layer reads 旺 (J2:351; K:190/199). The Ming list E:97 prints 七殺 （無）（陷）, an explicit no-陷 notice | FX-2 (the referent of 陷地 for 七殺; see DR-T03) | Nothing textual; the explicit text is against TB | Yes (tradition) |
| DR-H15 | Qing 入廟/廟 (J2:352, with 閑 J2:58) against Ming W1C K:191 得地. These are same polarity; it is an edition label variant. E:97 states 無陷 | FX-2, FX-6 | Image read of K:191; the 閑 ruling | Yes (tradition and 閑) |
| DR-H17 | Every layer reads 廟 (J2:352; K:200; E:97) | FX-2 | Nothing textual | Yes (tradition) |
| DR-H18 | Qing and W1C 得地 (J2:373; K:189) against W1V E:116 (陷)寅申. TB agrees with the Ming 卷五 list | — | Image read of K:189 and E:116 | Yes, after the image read |
| DR-H19 | Qing 得地 (J2:373, with 閑 J2:60) against W1V E:116 陷. At W1C, K:198 has no 破, and K:197 prints 破 twice with no 殺. This looks like a 殺/破 misplacement | — | Image read of K:197-198 | Yes, after the image read |

## 2. Other textual, terminological and method disputes

| ID | Issue | Witnesses (file:line) | Type | Advisory (FX) | What would decide it | Owner question? |
|---|---|---|---|---|---|---|
| DR-T01 | 太陰 未: four readings | WQC `ws2:142` 不得地 (inferred star); W1C K:197 得地 (coordinator image re-read); J2:257 利益; WS1 `knowledge-first-batch-10/qa-am-excerpt.txt:5` 以卯辰巳午未為陷地. V1 drops 未 from the WS1 list | EDITION + INTRA-LAYER (Qing) + TERMINOLOGY; MODERN (V1) | **FX-4: GENUINELY_CONFLICTING.** The WS1 sentence is a brightness statement in the text's own words (陷地/得垣), at coarser granularity than the rows. It agrees with J2 on 卯辰巳午 and differs only at 未. Keep both visible. FX-4 notes that the WS1 locator L307 is taken from `BRIGHTNESS_SOURCE_MATRIX.md` and was not independently confirmed | A reading of the Ming Q&A record B10D18 (SA-09); the owner's layer policy | Yes: which layer binds. The S4 disclosure (B10D18 never decides) already applies to Mệnh |
| DR-T02 | 天梁 申: J2 seat row against J2 verse | J2:338 vs J2:341 | INTRA-LAYER | FX-1 (see DR-H12) | — | Yes (see DR-H12) |
| DR-T03 | 七殺 and 武曲 陷地 have no referent | J2 rows 350-355 and 184-189 print no 陷. E:97 （無）（陷）; D:182 (無失陷). J2:349, J2:358, J2:803, J2:183, J2:557, J2:668 and J2:769 still condition on 陷地. A candidate is `w1_dingju_C.txt:23` 貪殺巳亥居陷地 | INTRA-LAYER (NO_REFERENT, R13) | **FX-2: UNDETERMINABLE_FROM_AVAILABLE_TEXT.** The graded scale defines no 陷 seat for either star. Clauses conditioned on 陷地 for them should evaluate UNRESOLVED, and no seat set may be borrowed from another school. Whether a 賦 or verse line may serve as a grade referent is an owner method question | Page images of C:23, E:97 and D:182; a full-text search of untranscribed 卷; any in-source definition of 陷地 against 平和 | **Yes (Q2)**: may a verse line be a referent. Otherwise these clauses stay UNRESOLVED |
| DR-T04 | 巨門 陷地: which seats | J2:830 and J2:293 use 陷地. The J2 rows 294-299 print no 陷 (lowest 丑未 不得地; 辰戌 和平). Ming 骨髓賦 G:130-131 says 辰戌 本為陷地. The WQC chart gives 辰戌 落陷; W1C gives 平和 | INTRA-LAYER + EDITION | **FX-3: GENUINELY_CONFLICTING.** At 辰戌 the J2 row says 和平 and the Ming 賦 says 陷地. Nothing supports 丑未 不得地 as the referent: J2 keeps 不得地 and 陷地 as separate words (J2:256). Binding a Ming 賦 line to a Qing J2 clause is a cross-layer choice for the owner | Owner method ruling; image reads of G:130 | **Yes (Q2)**. It decides `phu_mau:cu_mon` (class 3) and the 陷 halves of three 巨門 cells |
| DR-T05 | 貪狼 子午卯酉 verse | E:32; J3:392 | INTRA-LAYER | FX-5 (see DR-H07) | — | Layer policy only |
| DR-T06 | 閑 overlay (落閑 list) | J2:56-60. 15 W2 cells carry it: 12 DOCUMENTED and 3 on UNRESOLVED cells. The visible Ming tail K:103-105 agrees for 七殺, 天梁, 天機, 破軍 and 武曲 | TERMINOLOGY / undefined category | **FX-6: UNDETERMINABLE_FROM_AVAILABLE_TEXT.** The list is a separately headed classification, not a rung of the scale. Generic 閑宮 in verses does not track the list. Its effect is undefined, so a 閑 cell evaluates UNRESOLVED and must not be mapped to 陷 | A defining passage in another witness; an image of Ming f81L; a passage applying a listed pair by name | **Yes**: Q-BR-01a, whether to treat 閑 as an overlay or ignore it. This decides fail-closed seats in 4 P2 cells |
| DR-T07 | 太陰 酉戌亥: J2:258 入廟 vs J2:260 得地 | J2:258, J2:260 | INTRA-LAYER (both favourable) + TERMINOLOGY | — | No J2 line ranks the two | Yes: a cross-line contest preference. Otherwise they stay CONTESTED under BR-CONTEST/1 |
| DR-T08 | 貪狼 四墓: table 入廟 vs J2:282 廟旺 | J2:277-278, J2:282 | INTRA-LAYER | — | No line ranks them | Yes: as DR-T07. It holds 4 seats in each 貪狼 P2 cell |
| DR-T09 | 利 vs 利益 | J2:204 天同 寅 利, against 利益 elsewhere in J2 (J2:152, 257, 274). W1V E:52 gives 廉貞 (利) | TERMINOLOGY (LI_LIYI_OPEN) | — | No source glosses either | Yes (low impact). Left unresolved by the delegated record |
| DR-T10 | 不得地 detection class | `chinhtinh-d1/d1-options.mjs:103` counts 不得地 as adverse; the frozen rule (`BRIGHTNESS_PROFILES.md` §0) classes it `0?`, never hard | MODERN (B3-internal inconsistency) | — | Any owner text should state which class it uses | Yes (state the class). See DR-E02 |
| DR-T11 | Nine W2 UNKNOWN cells | 紫微 子卯酉, 天府 子午, 破軍 巳亥 unmarked; 天梁 巳 閑 only; 天梁 亥 not listed (`w2-iztro-juan2.v1.json`) | Source gap | — | A Ming 卷二 seat-row transcription (not in the repo) | No. They stay UNRESOLVED (UNKNOWN_CELL); filling them from another table would cross profiles |
| DR-T12 | WQC 日/月 star identity | `wqc-qing-ws2.v1.json` INF-WQC-01, 24 cells. The earlier authority packet shows them without an INFERRED flag (`v3-d1-d6-brightness-authority/MATRIX.md:34-36`), although its builder applies the same token inference (`build.mjs:46`) | MODERN (inference) | — | A gloss of the tokens; the chart's own legend (none in the excerpt) | Yes: Q-BR-03 WQC registration, including INF-WQC-01 |
| DR-T13 | iztro table origin | `stars.ts:13-78` equals WQC on 168/168 cells (validator) | MODERN COMPILER | — | iztro's own source statement (its brightness doc page is not committed) | No. It is never an independent witness |
| DR-T14 | TB provenance and page images | TB has no per-grade citation; open item E3 (`BRIGHTNESS_SOURCE_MATRIX.md:1164`, `:1203`); HW-09 | MODERN COMPILER | — | The TB page images (HW-09); a statement of TB's source table | Not now. It is needed before any T1 profile is registered (Option E) |
| DR-T15 | Ming vs Qing chart label variants (15 cells; 1 polarity reversal, 太陰寅) | WQC `ws2:112-160` against W1C K:187-201: 紫微寅, 天機酉, 天同卯, 廉貞寅, 太陰寅/未, 貪狼丑/卯, 巨門辰/未/戌, 天相辰/午, 天梁巳, 七殺辰 | EDITION or TRANSCRIPTION? (adjacent-cell shifts, e.g. 天相) | — | Image read of the Ming chart (HWF-05) | No, under D1-B (J2 is Qing) |
| DR-T16 | Ming chart vs Ming lists, and uncertain Ming glyphs (23 cells) | W1C against W1V class and label differences. Ambiguous or duplicate: 太陽亥, 太陰亥, 破軍未 (W1C); 天梁丑, 武曲辰, 貪狼丑 (W1V). An integration input treated W1V 天梁丑 旺 as explicit; this package treats it as non-explicit, like the analogous W1C 太陰亥 (DR-E08) | INTRA-LAYER (Ming) / TRANSCRIPTION? | — | Image read | No |
| DR-T17 | Qing-family internal label differences (14 cells) | WQC/J2/IZ3, e.g. 天機辰 IZ3 旺 vs 利益; J2 入廟 vs WQC 旺 at 太陰酉戌 and 天梁丑未; 巨門辰戌 J2 和平 vs WQC 落陷 | INTRA-LAYER (Qing) / TERMINOLOGY | — | — | No, under D1-B (J2 is graded by its own table only) |
| DR-T18 | 太陽 day/night | J2:164 夜生陷日生廟旺, against the seat rows J2:165-170. TB's day/night qualification is in §3.5 (private line 1986) | INTRA-LAYER; MODERN (DN-COMBINED is a B3 convention) | — | — | Yes: Q3, DN-COMBINED for P2 and the day/night boundary (AM-DAY-NIGHT) |
| DR-T19 | 天同 戌 | J2:206 和平 and the charts 平和; the Ming 賦 commentary G:128-129 says 蓋天同在戌宮本陷 | INTRA-LAYER (Ming) | — | — | Q2 (whether a 賦 can be a referent) |
| DR-T20 | Named Chinese schools absent | `sources.json:130-145`; `schools.json:13-23`; `TU_HOA_RESEARCH.md:68` | Evidence gap | — | An acquired Trung Châu, Bắc or Nam Phái brightness table | No (it blocks Option E only) |
| DR-T21 | Stem clauses that mention 廟 | J2:164 (庚 births: 太陽 卯 第一廟所); J2:147 (乙丙丁 meeting 天機 入廟化吉) | INTRA-LAYER | — | Whether these assign or presuppose a grade (unresolved) | No for D-1 (the seat rows are stem-free) |
| DR-T22 | TB against the 全書, class difference without reversal (48 cells) | E.g. TB Bình hòa vs 旺 (紫微卯酉亥); TB Miếu/Vượng/Đắc vs 利益/平和 (廉貞) | SCHOOL / TERMINOLOGY (5-grade vs 7-grade) | — | — | No, under D1-B. They become visible through BR-ATTRIBUTION/1 |

## 3. Errata and input disagreements found while integrating

| ID | Finding | Evidence | Effect |
|---|---|---|---|
| DR-E01 | `docs/planning/M3_DECISION_CONTRACT_D1_D6.md:84` says "13 DOCUMENTED cells carry 閑 overlays". The W2 profile has **12** DOCUMENTED overlay cells, plus 3 on UNRESOLVED cells (15 in total) | `validate.mjs` `checkErrata` recounts `w2-iztro-juan2.v1.json` | Text erratum only; behaviour unaffected. Not fixed here (the file is frozen and outside scope) |
| DR-E02 | `chinhtinh-d1/OWNER_DECISION_PACKAGE_D1.md` and `d1-options.generated.json` report **18** HARD contradictions. Under the frozen rule (不得地 = `0?`, never hard), the same three tables give **17**. The extra cell is 太陰 未 (WQC 不得地 against T1 Đ), because `d1-options.mjs:103` puts 不得地 in the adverse set | `checkErrata` | Counts differ between packets (`v3-d1-d6-brightness-authority/MATRIX.md:10-14` against `chinhtinh-d1/OWNER_DECISION_PACKAGE_D1.md:36-37`). Neither is wrong under its own rule; owner text must name the rule (DR-T10) |
| DR-E03 | An uncommitted research input cited the palace guard at `d1Brightness.js:113-121`. The guard is at `:132`, inside `createD1Hook` at `:127` | Repo at the baseline | Locator only |
| DR-E04 | An uncommitted research input reported W2 profile sha256 `854d53a4…` as both the file and the LF hash. It is the file sha256 (the file is LF). Its "0714eccb…" and "46366f42…" are profile **content** sha256 values, not file hashes. The file hashes are `b6d90e05…` (RT) and `560e7e3d…` (WQC) | `brightness-matrix.json` `inputs`, `tableContentSha256` | Locator only |
| DR-E05 | `COVERAGE_MATRIX.md` (BD1 row and gain table) implies D-1 alone clears 27 cells. Under the J2-bound profile, 8 of the 27 need another ruling or have no referent, and every cell needs U1 and U2 | `P2_IMPACT.md` (rebuilt by `build-p2.mjs`) | The coverage gain is overstated; nothing is counted as released |
| DR-E06 | `docs/planning/CURRENT_STATUS.md:17,21` still say "AWAITING OWNER" and do not mention the AI-delegated record | `docs/planning/CURRENT_STATUS.md:17,21`; `docs/planning/adoption/M3-D1-D6.ai-delegated.json` | Stale status text; not fixed here |
| DR-E07 | An uncommitted research input said TB is reversed by every printing 全書 witness in "11" cells, but lists 12. Recomputed: 12 | `brightness-matrix.json` | Count corrected in `SOURCE_COMPARISON.md` |
| DR-E08 | An uncommitted research input treated W1V 天梁丑 旺 as explicit but W1C 太陰亥 廟 as non-explicit, although both rows also print an uncertain duplicate. This package treats both as non-explicit. W1V explicit count: 129, which equals `BRIGHTNESS_PROFILES.md`'s "129 single" | `validate.mjs` (frozen `廟?/旺`) | No class changes (天梁丑 stays VARIANT) |
| DR-E09 | The authority packet lists 20 hard T1 cells across the 全書. This package has 19. The 20th, 太陰 未, rests on WS1, which is not a matrix column here (DR-T01) | `v3-d1-d6-brightness-authority/MATRIX.md:30-51` | Kept as DR-T01, not as a hard cell |
| DR-E10 | An uncommitted research input quoted short Vietnamese phrases of TB's verse layer next to its line numbers. This package cites those lines by number only, to keep OD-SRC-TB-01 | `validate.mjs` shingle check | None |
| DR-E11 | FX-4 found that the WS1 L307 locator is not a repo text file. The sentence is read at `knowledge-first-batch-10/qa-am-excerpt.txt:5`, confirmed here | Repo | Locator only |

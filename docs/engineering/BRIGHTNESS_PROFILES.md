# Brightness profiles: source-scoped tables and claim qualifiers

**Status:** design and analysis only, branch `claude/brightness-profiles` from `main` `681fcdb`, 2026-10-21. Nothing here changes runtime code, `starStatus.json`, any claim, binding, decision, `RECORD_GRANTS`, release gate or frozen research file. It adds no global brightness fact and no crosswalk. It is not human or expert verification, not a Source Review result, not a c9 case and not a rights or legal conclusion. No T1, V1 or H1 text appears: those witnesses are shown as codes (M V Đ B BT L H) or counts only. Han runs are at most 4 characters, except the title 紫微斗數全書.

Related: [conditional operators](CONDITIONAL_OPERATORS.md) (brightness is blocked), [calculation audit](quality/CALCULATION_AUDIT.md) B-1 (`CONVENTION_CHOICE`), [claim quality audit](quality/CLAIM_QUALITY_AUDIT.md) §2, [brightness source matrix](../knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md), [R3 brightness decision](../knowledge/research/human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.md), [A3 brightness resolution](../knowledge/research/vietnamese-editorial-adjudication-v1/a3-brightness/BRIGHTNESS_RESOLUTION.md), [missing-palace candidates v1](../knowledge/research/missing-palace-candidates-v1/README.md), [R1 palaces](../knowledge/research/targeted-closure-v1/r1-palaces/README.md).

## 0. Method and reproducer

Every number below is printed by [brightness-profiles-repro.mjs](brightness-profiles-repro.mjs). It reads committed files only and writes nothing:

```
node docs/engineering/brightness-profiles-repro.mjs
```

| Input | LF sha256 |
| --- | --- |
| `docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json` (per-witness cells, wave-2 r2) | `1b9a6511…d8fca86` |
| `backend/src/data/starStatus.json` (runtime table, RT) | `2e354de3…f1276b8be3f` (same as the A3 drift guard) |
| `docs/knowledge/interpretation-claims.json` | `3b3f4587…62b503671` |
| `backend/scripts/interpretationApplicability.mjs` (cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`, input sha256 `832ede7a…`) | `76d734e8…549f7c6` |

- **Cells.** 14 major stars x 12 branches = 168 cells per witness. RT is read from the live runtime file. The script checks it against the matrix's RT column: 0 cells differ.
- **Normalisation.** This is the rule of BRIGHTNESS_SOURCE_MATRIX.md, implemented a second time:
  - split each cell at `/` and `;`, and drop 閑 components;
  - a cell is `unmarked` if it has a 無標 component and `uncertain` if it has a `?` component;
  - fold only 入廟→廟, 庙→廟, 旺地/旺宮→旺, 陷地/陷宮→陷 and 和平→平和;
  - 落陷 is not folded to 陷, 地 is not folded to 得地, and 平 is not folded to 平和.
- **Vietnamese witnesses.** T1, V1 and H1 are converted to codes before counting.
- **Polarity.** Polarity uses the labelled crosswalk of BRIGHTNESS_SOURCE_MATRIX.md §C:
  - `+` is 廟 旺 得地 地 得垣 and M V Đ;
  - `+?` is 利 利益 and L;
  - `0` is 平 平和 and B BT;
  - `0?` is 不得地;
  - `−` is 陷 落陷 失陷 and H.

  The crosswalk only locates contradictions. It is not a grade mapping.
- **Cross-check.** The script reproduces the published counts: WQC vs T1 has 16 hard cells (R3, A3); W1C vs WQC is 161 compared, 16 label differences and 1 hard cell; W1C vs T1 has 13 hard cells; T1 vs V1 has 3; W1V vs V1 has 2 (wave-2 §A.4).

## 1. Profiles and whether each is fully specified

"Fully specified" means that all 168 cells have exactly one certain grade from that witness's own vocabulary, with no gaps, no `?` and no multi-label cells.

| Key | Witness | Family / registration | Grade vocabulary (after the folds) | Single | Multi | `?` | 無標 | 閑 only | Blank | Verdict |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **RT** | `starStatus.json` | Runtime. Equals T1 on all 168 cells | M V Đ B H | 168 | 0 | 0 | 0 | 0 | 0 | **FULLY_SPECIFIED** |
| **T1** | Tân Biên §3 (registered `tan-bien-retypeset-277-cover-1956`, pin `941b1045…`) | Vietnamese authored profile | M V Đ B H (codes) | 168 | 0 | 0 | 0 | 0 | 0 | **FULLY_SPECIFIED** (= RT) |
| **WQC** | 廟旺 chart (十二宮 heading), Wikisource 卷二 rev 1963110, `qing-excerpts/excerpts/ws2-1963110.txt:112-160` (range sha256 `ed5647a4…` = EXCERPT_INDEX) | Qing 全書 family. Bounded excerpt under owner decision 2. **Not** a `sources.json` edition | 廟 旺 得地 利益 平和 不得地 落陷 | 168 | 0 | 0 | 0 | 0 | 0 | **FULLY_SPECIFIED**, with caveats (below) |
| W1C | Ming 卷三 chart, `w1_juan3_K.txt` L187-201 | Ming print, AI single-pass, unregistered | same 7 as WQC | 160 | 1 | 2 | 0 | 0 | 5 | Not specified: 8 gaps (天機未, 巨門巳, 七殺子, 七殺未, 破軍申 blank; 太陽亥, 太陰亥 `?`; 破軍未 two labels). HWF-05 is pending |
| W2 | 卷二 star position lines, `derived-juan2.txt` (registered `iztro-juan2-2f00e2ab0c80`, the edition all 14 claims bind) | Qing 全書 family | 廟 旺 得地 利益 利 平和 不得地 陷 | 159 | 0 | 0 | 7 | 1 | 1 | Not specified: 9 gaps (紫微 子卯酉, 天府子午, 破軍巳亥 無標; 天梁巳 閑 only; 天梁亥 blank) |
| W1V | Ming 卷五 verse tables, `w1_tongyuan_D/E.txt` | Ming print, AI single-pass | 廟 旺 地 利 平 陷 | 129 | 0 | 3 | 0 | 0 | 36 | Not specified. It lists only some branches per star |
| WS3 | Qing 卷三 per-star lists (= IZ3) | Qing 全書 family | 廟 旺 地 利 平 陷 | 126 | 0 | 0 | 0 | 0 | 42 | Not specified |
| V1 | Vũ Tài Lục lists | Dependent translation | M V Đ BT H (codes) | 140 | 1 | 0 | 0 | 0 | 27 | Not specified. Dependent and excluded |
| H1 | Hàm Số excerpt | Relay of T1 | M V Đ B H (codes) | 160 | 2 | 0 | 0 | 0 | 6 | Not independent: a T1 relay |

Caveats on WQC:
1. **Abbreviations.** The chart prints one-character star abbreviations. Reading 日 as 太陽 and 月 as 太陰 is an inference, because the chart has no gloss. All 24 太陽/太陰 cells (2 stars x 12 branches) therefore rest on an inferred star identity. They are "specified" only under that inference.
2. **Not the registered edition.** It is a sibling digital transcription of the same Qing family as W2, and it is not the registered edition the claims bind to. W2 itself has no 7-grade chart: `derived-juan2.txt` has no 落陷 line.
3. **Grades not defined.** No witness defines the order or meaning of the 7 grades. In particular, how 利益 and 不得地 rank against 得地 and 陷 is undefined.
4. **Not checked by a human.** Nothing has been human-verified.

**RT label.** The comment at `tuviRules.mjs:28` attributes the table to Toàn Thư. RT is the T1 profile cell for cell, so a source-scoped registry must register RT as T1 / Tân Biên and never as 全書. This repeats CP-B1 and the wave-2 summary item 1. It is not a new finding.

## 2. Comparison matrix (168 cells per pair)

Column definitions:
- **compared**: both sides are graded (single or multi).
- **same / diff**: exact label equality after the folds. It is given only for same-language pairs, because labels in two languages always differ.
- **pol =**: both sides are in the same crosswalk class.
- **hard**: `+` against `−`.
- **other**: the remaining compared cells. In these, one side is `+?`, `0?`, `0` or mixed while the other is not in the same class.

| Pair | compared | same | diff | pol = | hard | other | Hard cells |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| W1V-W1C | 122 | 69 | 53 | 110 | 1 | 11 | 破軍寅 |
| W1V-WQC | 129 | 73 | 56 | 112 | 3 | 14 | 太陰寅, 破軍寅申 |
| W1V-WS3 | 115 | 104 | 11 | 111 | 1 | 3 | 太陰寅 |
| W1V-W2 | 123 | 84 | 39 | 110 | 3 | 10 | 太陰寅, 破軍寅申 |
| W1V-RT | 129 | – | – | 102 | 10 | 17 | 天機丑未, 太陽丑, 貪狼子午, 巨門丑, 天梁申, 七殺 卯酉戌 |
| W1V-V1 | 123 | – | – | 100 | 2 | 21 | 巨門丑, 天梁申 |
| W1C-WQC | 161 | 145 | 16 | 150 | 1 | 10 | 太陰寅 |
| W1C-WS3 | 121 | 74 | 47 | 113 | 1 | 7 | 太陰寅 |
| W1C-W2 | 152 | 116 | 36 | 142 | 1 | 9 | 太陰寅 |
| W1C-RT | 161 | – | – | 100 | 13 | 48 | 天機丑寅, 太陽申, 貪狼 子卯午, 天梁申酉, 七殺 卯辰酉戌, 破軍寅 |
| W1C-V1 | 134 | – | – | 94 | 4 | 36 | 貪狼卯, 天梁申酉, 破軍寅 |
| **WQC-WS3** | 126 | 86 | 40 | 125 | **0** | 1 | — |
| **WQC-W2** | 159 | 128 | 31 | 152 | **0** | 7 | — |
| **WQC-RT** | **168** | – | – | 107 | **16** | 45 | 天機 丑寅未, 太陽申, 太陰寅, 貪狼子午, 巨門巳, 天梁申酉, 七殺 卯辰酉戌, 破軍寅申 |
| WQC-V1 | 141 | – | – | 102 | 6 | 33 | 太陰寅, 巨門巳, 天梁申酉, 破軍寅申 |
| WS3-W2 | 119 | 92 | 27 | 115 | 0 | 4 | — |
| WS3-RT | 126 | – | – | 100 | 12 | 14 | 天機丑未, 太陰寅, 貪狼子午, 巨門巳, 天梁申酉, 七殺 卯辰酉戌 |
| WS3-V1 | 119 | – | – | 98 | 4 | 17 | 太陰寅, 巨門巳, 天梁申酉 |
| **W2-RT** | 159 | – | – | 101 | **17** | 41 | 天機 丑寅未, 太陽丑申, 太陰寅, 貪狼子午, 巨門巳, 天梁申酉, 七殺 卯辰酉戌, 破軍寅申 |
| W2-V1 | 132 | – | – | 97 | 6 | 29 | 太陰寅, 巨門巳, 天梁申酉, 破軍寅申 |
| T1-RT | 168 | 168 | 0 | 168 | 0 | 0 | — |
| H1-RT | 162 | 160 | 2 | 161 | 0 | 1 | — |
| T1-V1 / V1-RT | 141 | 82 | 59 | 114 | 3 | 24 | 天機丑未, 貪狼午 |
| V1-H1 | 138 | 80 | 58 | 112 | 3 | 23 | 天機丑未, 貪狼午 |

The script also prints the H1-paired rows and the T1-paired rows. The T1 rows are identical to the RT rows, because T1 = RT.

What the matrix shows:
1. **No hard conflict inside the Qing tables.** The Qing tabular witnesses (WQC, W2, WS3) have 0 hard conflicts with each other. None of their differences reverses polarity. WQC and W2 differ in label on 31 of 159 compared cells. The script splits these 31 by label pair (WQC > W2):
   - **18 are vocabulary only:** 落陷 > 陷 on 17 cells and 利益 > 利 on 1.
   - **3 are 不得地 > 陷.** No source defines how these two grades relate (太陽丑戌, 太陰午).
   - **10 are real grade differences:**
     - 旺 > 廟 on 5 cells (太陰 寅酉戌, 天梁丑未);
     - 落陷 > 平和 on 2 (巨門辰戌);
     - 廟 > 平和 on 1 (廉貞寅);
     - 得地 > 廟 on 1 (天府卯);
     - 不得地 > 利益 on 1 (太陰未).
2. **Hard conflicts with the Vietnamese profile.** Every Chinese tabular witness has hard conflicts with RT/T1: 10 (W1V), 12 (WS3), 13 (W1C), 16 (WQC) and 17 (W2). The conflict set is stable across witnesses (天機丑未, 天梁申酉, 七殺 卯辰酉戌, 貪狼子午, 破軍寅申). So it is a profile difference, not transcription noise.
3. **Ming against Qing.** The Ming chart W1C is near the Qing chart WQC: 145 of 161 labels are identical, with 1 hard cell (太陰寅). The Ming verse tables W1V are not near either.

## 3. Claims with brightness qualifiers, and their impact on the 1,152 cohort

**Scan.** All 14 claim span files were scanned for grade words. The span files are the `spanFile` of each `interpretationDecisionRef`.
- **Brightness-keyed:** #4 and #7 (巨門 入廟, and the 陷宮 clause), #6 (破軍 陷宮 in the reciprocal entry) and #14 (廉貞 同入廟).
- **Not brightness-keyed:**
  - #2 and #6 不旺 and #9 旺主 are outcome words, not grade lookups;
  - #11 旺相 is an outcome word;
  - #3 清閑 is the leisure compound (R3 §1.2);
  - #6 辰戌旺宮 names its branches explicitly, so it needs no table, and the Tử+Phá host only sits at 丑/未 in any case.
- CLAIM_QUALITY_AUDIT §2 counts 3 brightness claims (#4, #7, #14). #6's 陷宮 clause appears only in its c5 column, so it is added here.

**Counting.** Hits are the current eligible hits (cohort recount: 1152 charts, 770 hits). The host branch and co-host are taken from the engine chart, read only. Per profile:
- "temple" means the host star's cell is 廟 in a Chinese profile, or M in a Vietnamese profile (M is a labelled crosswalk, admissible only under C-LABELLED or C-POLARITY);
- "陷-class" means the cell is `−`;
- "unknown" means the profile has no usable cell.

| # | Hits | Qualifier clause (described) | Host cells in cohort | W2 (claim's own edition) | WQC | W1C | W1V | WS3 | RT = T1 | V1 |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | 4 | 巨門 入廟 co-applies; 陷宮 is adverse | 巨門酉 x4 | temple 4/4; 陷 0 | 4/4; 0 | 4/4; 0 | 4/4; 0 | 4/4; 0 | M 4/4; H 0 | 4/4; 0 |
| 7 | 18 | as #4 | 巨門卯 x18 | temple 18/18; 陷 0 | 18/18; 0 | 18/18; 0 | 18/18; 0 | 18/18; 0 | M 18/18; H 0 | 18/18; 0 |
| 6 | 10 | 破軍 陷宮 is adverse | 破軍丑 x6, 破軍未 x4 | 陷 0/10 | 0/10 | 0/10 | 0/10 | 0/10 | H 0/10 | 0/10 |
| 14 (reading L: 入廟 binds to 廉貞) | 18 of 114 (Liêm co-host) | Liêm co-host with 入廟 yields a "spared harm" outcome | 廉貞子 x6, 廉貞午 x12 | temple **0/18** | 0/18 | 0/18 | unknown 18 | unknown 18 | M **0/18** | 18/18 |
| 14 (reading T: 入廟 binds to the shared palace / 天相) | 18 of 114 | same clause | 天相子 x6, 天相午 x12 | temple **18/18** | 18/18 | 6/18 (午 is 得地) | 6 + unknown 12 | 18/18 | M **0/18** | 18/18 |

**Impact.**
- **#4, #7 and #6 do not depend on the profile in this cohort.**
  - Every profile gives 巨門 at 卯/酉 the temple grade. No profile gives 破軍 a negative grade at 丑/未.
  - So a source-scoped fact would change no outcome for these claims. What it would add is a precise disclosure: on all 22 #4/#7 hits the 入廟 co-modifier holds, and the 陷宮 branches are never reached.
  - These cells fall outside every W2 and W1C gap, so the partial tables are enough for them.
- **#14 is the only claim whose qualifier outcome depends on the profile.** It does so only through a textual question that no table answers: which star the 入廟 of the Liêm clause qualifies.
  - **Reading L (廉貞).** The qualifier fails in every complete or near-complete profile (W2, WQC, W1C, RT). Liêm is never temple at 子/午, the only seats it shares with 天相. The clause is therefore unreachable in this cohort, except in the dependent V1 lists.
  - **Reading T (天相).** The qualifier passes on all 18 hits in W2, WQC and WS3, and on 0 hits in RT/T1.
  - The 96 #14 hits without Liêm are not touched by any brightness clause.
- **Net.** Of 50 qualifier-bearing hits (4 + 18 + 10 + 18), the claim's own W2 profile and RT disagree on 0 under reading L and on 18 (#14) under reading T. No current hit is gated by any of these qualifiers today: all 14 predicates are presence or branch only. So 0 current hits would be removed or added by this design until a separate PR wires a qualifier into a predicate.

## 4. Recommendation (design only)

### 4.1 Which profiles are implementable

| Profile | Status for a source-scoped table | Notes |
| --- | --- | --- |
| RT / T1 (`thai-thu-lang-tan-bien`) | **Implementable as a complete table** | It already exists as RT, so registering it is metadata only: re-label it from Toàn Thư to Tân Biên. It may evaluate T1-profile clauses only, which is A3 OP-01 and OP-12 (the 7 `SUPPORTED_VN_GRADE` clauses and the 4 ACTIVE `tan-bien` formula rows). |
| WQC (Qing 卷二 chart) | **Implementable as a complete table, after an owner decision** | Complete and labelled. However, the edition is not registered, it is not the edition the claims bind (W2), and the 日/月 expansion is an inference. |
| W2 (`iztro-juan2-2f00e2ab0c80`) | Implementable only as a **partial** table: 159 cells, 9 cells `null` → `unknown` | This is the claims' own edition. None of the 9 gaps touches a claim cell above. No witness says that 無標 cells are "no grade". |
| W1C | Not now | 8 gaps, and an AI single-pass read. HWF-05 / human verification is needed first. |
| W1V, WS3 | Not as tables | 36 and 42 blanks. These are verse lists, not charts, and their scope is undetermined (wave-2 §E.4). |
| V1, H1 | Never as an independent profile | V1 is dependent. H1 is a relay of T1. Rights are T1-family. |

### 4.2 Owner decisions required before any runtime work

1. **Q-BR-01.C binding.** Choose C-STRICT, C-LABELLED or C-POLARITY. This design assumes **C-STRICT**, which is the status quo and changes 0 served evaluations:
   - a clause is evaluated only on a table whose (`sourceId`, `editionId`, `schoolId`) equals the clause's profile;
   - the W2-bound claims (#4, #6, #7, #14) are never evaluated on RT.
2. **Sibling-edition substitution.** May WQC (Wikisource Qing chart) stand in for the registered W2 edition? If not, W2-bound clauses get only the partial W2 table. If yes, the WQC revision must first be registered in `sources.json`.
3. **Fold list.** The folds 入廟→廟, 旺地→旺 and so on are a convention, and no source glosses them. The fold list must be part of the table version. Changing it means a new version.
4. **Reader question for #14 (proposed, not filed).** Does the 入廟 of the Liêm co-host clause qualify 廉貞 or the shared palace? This needs a READER_QING. Until it is answered, the qualifier stays unevaluated.
5. **No crosswalk.** No 7-grade to 5-grade mapping is adopted (R3 C-POLARITY needs one, and none is approved).

### 4.3 Contract shape (internal, source-scoped, versioned)

- **Registry, one file per table.** For example, `backend/src/data/brightnessProfiles/<tableId>.json`:
  - `{ schemaVersion, tableId, tableVersion, sourceId, editionId, schoolId, witnessKey, locator, locatorSha256, foldList[], vocabulary[], cells: { <starId>: { "1".."12": <grade> | null } }, gaps[], provenanceNote }`;
  - `vocabulary` is the table's own unordered set of grades. No rank and no polarity field is stored;
  - `null` cells must be listed in `gaps`.
- **Fact.** A per-request fact, `brightness_profile`, is computed by `chartFacts.js` only for the table named in the condition: `{ tableId, tableVersion, starId, branchId, grade | null }`. There is no default table and no global `brightness` fact. The existing engine `brightness` code (RT) is not reused.
- **Operator** (a new leaf; the current `unresolved: brightness` stays for unbound clauses): `{ op: "brightness_in", target, starId, grades: [..], table: { tableId, tableVersion } }`. The validator enforces:
  - `grades` is a non-empty subset of that table's `vocabulary`;
  - a table with mismatched (`sourceId`, `editionId`, `schoolId`) gives `PROFILE_MISMATCH` (`evaluate.js:21`, `sameProfile`);
  - an unknown or stale `tableVersion` gives `INVALID_CONDITION`;
  - a `null` cell gives `unknown`, and so `INDETERMINATE`.
- **Never.** No 閑 code, no cross-table pooling and no RT grade for a 全書 clause. R3's VP-N1 to VP-N6 and VP-B1 to VP-B7 apply unchanged. `evaluatorBoundary.test.mjs` and `CONDITIONAL_OPERATORS.md` must be updated in the same PR. Release gates are unchanged.
- **Tests that PR needs:**
  - each registered table re-hashes against its locator;
  - the RT table equals `starStatus.json`;
  - the counts in §2 and §3 are recomputed by an oracle independent of `calculateTuVi`.

## 5. Missing palaces: bounded search

**Scope.** The search looked for genuinely new evidence for Phụ Mẫu, Tử Tức and Tật Ách beyond [missing-palace-candidates-v1](../knowledge/research/missing-palace-candidates-v1/README.md), which covers the 70 Juan2 openings, and [R1](../knowledge/research/targeted-closure-v1/r1-palaces/README.md), which covers the WS1/WS2 Qing excerpts and the unregistered Juan3. Nothing was downloaded, and those packets' clauses were not re-done.

**Corpus checked.**
1. **Registered editions in `sources.json`** (5):
   - the three Tân Biên editions have no committed text, and T1 text is excluded;
   - `iztro-juan2-2f00e2ab0c80` was already covered;
   - `iztro-modern-2f00e2ab0c80` pins `palace.ts`, a software function used for fortune limits, with no natal palace text.

   No registered edition is left unexamined.
2. **Committed but unregistered text.** The search terms were the palace names 父母, 疾厄, 子女 and 男女 (Tử Tức). They were run over:
   - the 11 Ming W1 AI transcriptions (`knowledge-wave-2/w1-transcriptions/`);
   - the `sprint-9c/passages/` modern web passages;
   - the `knowledge-first-batch-*` Q&A excerpts. These are WS1 family, so their content is already within R1's WS1 scope.

   The `fortune/` texts are temporal limits, not natal palace readings, so they are out of scope.

Results (the sha256 covers the line text without its terminating LF, with CR removed; 16-hex prefix; length is in characters). Paths are relative to `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/` unless noted. W1 is the Ming print NAJ 子060-0001, a single-pass AI transcription that is not in `sources.json`.

| Locator | sha256 | Len | Palace | Content kind (described) | Class |
| --- | --- | ---: | --- | --- | --- |
| `w1_tongyuan_H.txt:78` | `9618bcd178e0d2ff` | 13 | Phụ Mẫu (with Thiên Di) | four sát → bodily danger, ancestral loss | BLOCKED_HARM_POLICY |
| `w1_tongyuan_H.txt:91`, parallel `w1_tongyuan_D.txt:152` (with commentary) | `e07acfa7fe18ff09`, `2f89f00ee302d226` | 17, 35 | Tật Ách | Sun/Moon + emptiness → eye and waist ailment | BLOCKED_HARM_POLICY (health) |
| `w1_tongyuan_H.txt:92`, parallel `w1_tongyuan_E.txt:89` | `8ddbfb92613b2ffe`, `d266a072a0bc5edf` | 18, 18 | Tật Ách | Cự + Kình/Đà → frailty, poverty | BLOCKED_HARM_POLICY (health) |
| `w1_gusui_G.txt:225` | `391158f4b4a451de` | 29 | Tật Ách; Phụ Mẫu | hóa kỵ in body seats → chronic illness; malefics in Phụ Mẫu/Thiên Di → injury | BLOCKED_HARM_POLICY |
| `w1_shisi_A.txt:149` = `w1_shisi_B.txt:145` | `5009146cc9c39b34`, `724f0a7ce2fb5318` | 19, 19 | Tật Ách | Kình in Tật Ách → limb injury | BLOCKED_HARM_POLICY (health) |
| `w1_shisi_A.txt:142` = `w1_shisi_B.txt:138` | `063f58bdc581649c`, `4fd92d12da0e2f51` | 15, 15 | Tật Ách | method: judge by the stars' 廟/陷 | NOT_A_CANDIDATE (no outcome; also brightness-keyed) |
| `w1_shisi_A.txt:128-129` = `w1_shisi_B.txt:124-125` | `375c6a5954ff3042`/`39e97d429c75be35`, `21ab856b1a0b9aaf`/`39e97d429c75be35` | 24 each | Phụ Mẫu (then spouse, children) | 孤尅 method: Phụ Mẫu in 廟旺 vs 陷 + sát/kỵ → harm | BLOCKED_HARM_POLICY (and brightness-keyed) |
| `w1_shisi_A.txt:117` = `w1_shisi_B.txt:113`; `w1_juan5a_I.txt:14` | `0cf044e6d51f4d5c` (both); `aefc4d6c2a337812` | 24; 24 | Phụ Mẫu, spouse, children together | monastic-life rule tested on three palaces | BLOCKED_HARM_POLICY (lineage/family determinism) |
| `w1_juan5a_I.txt:80-81` | `b01403258246a2e6`, `b29cc5f3012c3556` | 24, 9 | Phụ Mẫu | no harm vs harm to parents, keyed on Mệnh sát and 陷地 | BLOCKED_HARM_POLICY (and brightness-keyed) |
| `w1_juan5a_I.txt:13`, `:61` | `4f0edec08ae1d378`, `0703a9eaca199c4a` | 30, 30 | Tật Ách, Phụ Mẫu named | reading-order instructions (which palaces to inspect next) | NOT_A_CANDIDATE |
| `w1_juan3_K.txt:136` | `53446f36ea759011` | 17 | Tử Tức named | a star's domain list (Phá Quân governs several kin palaces); no host-palace reading | NOT_A_CANDIDATE |
| `sprint-9c/passages/nhat-nguyet-tat-ach.txt:1` | `8ee6c88a300fe042` | 42 | Tật Ách | modern formation passage: Sun+Moon in Tật Ách → bodily impairment, with an occupational exception; unregistered web source, already a sprint-9c formation item | BLOCKED_HARM_POLICY (health) |
| `sprint-9c/passages/khong-kiep-giap-menh.txt:1` | `aa2c0551ca20d77d` | 41 | Phụ Mẫu as a flank | Mệnh formation; Phụ Mẫu is only a flanking seat | NOT_A_CANDIDATE |

The other matches are false positives: 男女 used as "men and women" (`w1_tongyuan_D.txt:20`, `:47`; `w1_tongyuan_E.txt:48`, `:123`; `w1_dingju_C.txt:100`; `w1_juan5a_I.txt:58-59`, `:91`; `w1_juan3_K.txt:29`, `:96`) and palace-ordering construction rules (`w1_juan3_K.txt:78`, `:87`, `:67`).

**Outcome: `NO_SAFE_CANDIDATE`.**
- **Classes.** Every new line with natal content for the three palaces is a health, harm-to-relatives or lineage statement (`BLOCKED_HARM_POLICY`) or carries no outcome (`NOT_A_CANDIDATE`).
- **Unregistered sources.** Even a non-harm line would be `INSUFFICIENT_EVIDENCE`: the Ming W1 transcriptions are unregistered single-pass AI reads, and the sprint-9c passages come from an unregistered modern web source.
- **Several lines are brightness-keyed** (Phụ Mẫu in 廟旺 vs 陷). They would also need a source-scoped table of the kind §4 designs, and that table would be the W1 profile, which is not specified (W1C has gaps, W1V is a verse list).
- **Coverage.** The maximum safe coverage gain stays at 0 charts.
- **Withheld items.** L845 (`REQUIRES_POLICY_CHANGE`) and R1-PM-Q1 stay withheld, unchanged.

## 6. Limits

- **Witness reads.** All Ming cells are single-pass AI reads, and the WQC 日/月 expansion is an inference. The T1 cells are those recorded in the committed matrix, which equal RT. T1 was not re-read here.
- **Valence and reading labels.** The outcome descriptions in §3 and §5 are this document's reading for classification only. They are not interpretations, and none is proposed for any record. Readings L and T for #14 are hypotheses for a reader.
- **Cohort.** The cohort is an engineering grid, not a population. Counts are not prevalence.
- **Model.** `claude-opus-5-5` (self-reported), Worker E, isolated worktree from `main` `681fcdb`. No network access was used, and nothing was downloaded.

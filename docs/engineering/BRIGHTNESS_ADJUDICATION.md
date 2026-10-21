# Brightness profile adjudication: cell classes, registration prerequisites and owner decisions

**Status:** preparation only, branch `claude/brightness-adjudication` from `main` `1e82fb9`, 2026-10-21. It continues [BRIGHTNESS_PROFILES.md](BRIGHTNESS_PROFILES.md) (#138). Nothing here changes runtime code, `starStatus.json`, global brightness, `sources.json`, any claim, binding, decision, release gate or frozen research file. No table is added to runtime and W2 is not replaced by WQC. Nothing here is human or expert verification, a Source Review result or an owner decision: the Q-BR items in §8 are drafts for the owner. No T1, V1 or H1 text appears (codes M V Đ B H only). Han runs are at most 4 characters, except the title 紫微斗數全書.

Related: [brightness profiles](BRIGHTNESS_PROFILES.md), [Q-BR-01 decision packet](../knowledge/research/human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.md), [A3 brightness resolution](../knowledge/research/vietnamese-editorial-adjudication-v1/a3-brightness/BRIGHTNESS_RESOLUTION.md), [claim semantics 08-14](quality/claim-semantics/CLAIMS_08_14.md), [claim semantics 01-07](quality/claim-semantics/CLAIMS_01_07.md), [claim #14 review package](quality/source-review-packages/CLAIM_14_phu-the-thien-tuong.md), [Qing excerpts](../knowledge/research/source-reproducibility-v3/qing-excerpts/README.md), [source-reproducibility-v3 contract](../knowledge/research/source-reproducibility-v3/CONTRACT.md), [conditional operators](CONDITIONAL_OPERATORS.md).

## 0. Method and reproducer

Every number below is printed by [brightness-adjudication-repro.mjs](brightness-adjudication-repro.mjs). It reads committed files only, writes nothing, uses no network, and exits non-zero if any self-check fails:

```
node docs/engineering/brightness-adjudication-repro.mjs
```

| Input | LF sha256 (16 hex) |
| --- | --- |
| `docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json` | `1b9a65110fb8a051` |
| `backend/src/data/starStatus.json` (RT) | `2e354de35dd18d31` |
| `docs/knowledge/sources.json` | `15749672a8a7781d` |
| `docs/knowledge/research/juan2-palace/*/derived-juan2.txt` (W2; 5 copies, 1 distinct hash) | `b824c61e1bdec55e` |
| `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt` | `e280c5e4089e8335` |
| `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json` | `f9a2f776180bd9ab` |
| [brightness-profile.schema.json](brightness-profile.schema.json) (draft, this PR) | `36c6e297cbb2b567` |

Self-checks (all pass): RT = T1 on 168/168 cells and RT's matrix column = live `starStatus.json`; W2 has exactly 9 gaps; the WQC chart **re-derived independently from the committed excerpt** (not from the matrix) equals the matrix WQC column on 168/168 cells, and the excerpt range hashes to the EXCERPT_INDEX value `ed5647a4…`; no `sources.json` edition names Wikisource or revision 1963110; each #14-parallel pattern is present at its cited W2 line; the schema carries the five cell classes.

Normalisation is the BRIGHTNESS_SOURCE_MATRIX rule, as in the previous reproducer: split at `/` and `;`, drop 閑, mark 無標 as unmarked and `?` as uncertain, and fold only 入廟→廟, 庙→廟, 旺地/旺宮→旺, 陷地/陷宮→陷, 和平→平和.

## 1. Cell classes

| Class | Meaning here |
| --- | --- |
| `DOCUMENTED_SOURCE_DATA` | The witness prints a grade for this star at this branch, in a committed or hash-located text, under a star identity the witness itself prints (full name, or a single character that occurs in exactly one major-star name). The read may be AI; this class says the cell is in the source, not that a human checked it. |
| `INFERRED` | The cell value, the star it belongs to, or the grade it is folded to, depends on a step the witness does not state. |
| `CURRENT_ENGINE_CONVENTION` | The value is what the runtime serves today, with no source binding recorded in the runtime. |
| `HUMAN_APPROVED_CONVENTION` | An owner or qualified reader has approved this table or cell for this use, **and** that approval is recorded in the repository. |
| `UNRESOLVED_ALTERNATIVE` | The witness gives no single value, and two or more readings remain open. |

**`HUMAN_APPROVED_CONVENTION` is empty for every profile.** A search of `docs/` for recorded owner or human approvals found three that touch this area. None covers a brightness table or cell:

1. **Tân Biên edition.** `sources.json` edition `tan-bien-retypeset-277-cover-1956` has `authenticationBasis: project_owner`, dated 2026-10-12, with scope `digital_file_accepted_as_working_text`. It accepts the file as a working text. It says nothing about the brightness table or its use as a profile.
2. **Owner decision 2** ([CONTRACT.md](../knowledge/research/source-reproducibility-v3/CONTRACT.md) §"Owner decisions in force", given in chat and recorded there). It allows bounded Qing excerpts to be committed. The excerpt README states that a match is "not authenticity … runtime authorization".
3. **Q-BR-01** is still open. Parts A and B are `HUMAN_REVIEW_PENDING` and part C is `OWNER_DECISION_PENDING` ([BRIGHTNESS_DECISION.md](../knowledge/research/human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.md)). The A3 rulings are by an AI worker (self-reported `claude-opus-5-5`), not human approvals.

## 2. Classification per profile

Counts are over 168 cells (14 major stars x 12 branches).

| Profile | DOCUMENTED_SOURCE_DATA | INFERRED | CURRENT_ENGINE_CONVENTION | HUMAN_APPROVED | UNRESOLVED_ALTERNATIVE | Registered edition |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **RT** (`starStatus.json`) | 0 | 0 | **168** | 0 | 0 | none (code comment `tuviRules.mjs:28` says Toàn Thư) |
| **T1** (Tân Biên §3) | **168** | 0 | 0 | 0 | 0 | `tan-bien-retypeset-277-cover-1956`, pin `941b1045…` |
| **W2** (iztro Juan2, the claims' edition) | **159** (48 printed in short form; 111 printed in a long form) | the **fold** of the 111 long-form labels (cell sets unchanged, see below) | 0 | 0 | **9** | `iztro-juan2-2f00e2ab0c80`, `contentSha256 438d8a20…` |
| **WQC** (Qing chart, WS2 rev 1963110) | **144** | **24** (all 太陽 and 太陰 cells) | 0 | 0 | 0 | **none** |

Notes per row:

- **RT.** RT equals T1 on 168/168 cells. That equality is the only link between RT and a source. RT's own provenance is not recorded beyond the code comment, so the RT cells stay engine convention until a decision registers them (Q-BR-02).
- **T1.** All cells are single-grade in the 5-letter code set. They were AI-read into the matrix (locators such as `T1 L1027–1032 (p.33)`), and no human read is recorded. The cells are documented in a registered, owner-authenticated working text. Agreement with RT is not independent evidence, because RT may have been copied from T1.
- **W2, folds.** 111 single cells are printed as 入廟, 旺地, 旺宮, 陷地 or 和平, and 48 in a short form. The printed label is documented. Treating 入廟 as the same grade as 廟 (and so on) is a convention that no witness glosses. The draft schema therefore stores `rawLabel` beside `grade` and records the fold list as a versioned part of the table (§9), so the fold is never hidden.
- **W2, overlay.** 15 cells also carry the 閑 overlay from W2 L57-60 (sha256 `52271fbb…`). The overlay is documented as a separate list, not as a grade (A3: separate in the list layer).
- **WQC, star identity.** WQC prints one-character tokens. 12 tokens are each a character of exactly one major-star name, so those 144 cells are documented. 日 and 月 are characters of no star name, so the 24 cells keyed on them are inferred (§4).

## 3. W2: the 9 gaps, and whether W2's own text fills any

| Cell | State in W2 | W2 lines naming the star, the branch and a grade word | What those lines grade | Fillable |
| --- | --- | --- | --- | --- |
| 紫微 子 | 無標 + 閑 | L57 (閑 list); L127, L237, L349, L367, L428 (prose, non-branch 廟/旺 words); L605, L616, L622 (Tử Tức section, non-branch) | no branch grade for 紫微 at 子 | **No** |
| 紫微 卯, 紫微 酉 | 無標 | **L274** (貪狼 position line: 卯酉 + 利益, then 與 + 紫微 + 同度); L237 (prose); L406 (文曲 line, 酉 among its own 入廟 branches) | the head star's grade (貪狼, 文曲) | **No** |
| 天府 子, 天府 午 | 無標 | **L184** (武曲 position line: 子午 + 旺地, then 與 + 天府 + 同度); L237, L367, L428 (prose) | the head star's grade (武曲) | **No** |
| 天梁 巳 | 閑 only | L59 (閑 list); L147, L201 (天機 and 天同 prose) | overlay only; other stars | **No** |
| 天梁 亥 | not listed | L147, L201 (prose of other stars); L332 (天梁 prose: 亥 appears in a seat list, with non-branch 入廟/陷地 words) | no branch grade | **No** |
| 破軍 巳, 破軍 亥 | 無標 (+ 閑 at 巳) | **L187** (武曲 position line: 巳亥 + 和平, then 與 + 破軍 + 同度); L219 (廉貞 prose: 巳亥 陷宮, Liêm's own); L60 (閑 list); L403 (文曲 prose) | the head star's grade | **No** |

The star's own section (position lines and verses) has no branch-grade pair for any of the 9 cells. The only candidates are 6 cells (紫微 卯酉, 天府 子午, 破軍 巳亥). For each of them, another star's position line prints a grade at that branch and then names the gap star as co-host.

**Why the co-host lines cannot fill a gap.** In W2, a co-host position line has the form "branches + grade, then 與 + co-star + 同度". The reproducer compares every grade printed in such a line with the co-star's **own** position line at the same branch. Over 68 comparable (line, branch) pairs, the grade equals the co-star's own grade **11 times and differs 57 times**. For example, the 紫微 line gives 旺 at 寅申 with 天府, while the 天府 line gives 廟 at 寅 and 得地 at 申. The grade therefore belongs to the head star, not to the shared palace or the co-star. Importing it into a co-star gap would be an `INFERRED` value that W2's own usage contradicts 57 times out of 68.

**Result: 0 of 9 gaps are fillable from W2's own text.** The 9 cells stay `UNRESOLVED_ALTERNATIVE`. The open readings are:

- (a) `null` (unknown, which evaluates as INDETERMINATE);
- (b) for the 7 無標 cells, an explicit "printed without grade" marker. That marker would be documented, but it is not a grade, and its meaning is undefined;
- (c) a value taken from WQC. That is cross-edition substitution, Q-BR-03.

None of the 9 cells touches a current claim cell (BRIGHTNESS_PROFILES §3).

## 4. WQC: what registration requires, and whether 日/月 is resolvable

### 4.1 Re-derivation and inference evidence

The reproducer parses the committed excerpt (`ws2-1963110.txt` file lines 112-160 = revision lines 517-565). It reads 7 grade columns (庙 旺 得地 利益 平和 不得地 落陷) and 12 branch blocks.

- **Equality.** The re-derived cells equal the matrix WQC column on 168/168 cells.
- **Token check.** Each of the 14 major tokens (紫 机 日 武 同 廉 府 月 贪 巨 相 梁 杀 破) occurs exactly once in each of the 12 branch rows. Of these, 12 tokens are a character of exactly one major-star name, and 日 and 月 are a character of none. Of the 7 minor tokens (禄 羊 陀 火 铃 昌 曲), only 曲 is a character of a major name (武曲). Since 武 occurs separately in every row, 曲 resolves to 文曲, and it is not a major cell.

**Is the 日/月 inference resolvable from committed data?** Partly.

| Step | Evidence | Status |
| --- | --- | --- |
| {日, 月} = {太陽, 太陰} as a set | Elimination. Every row holds the 14 major tokens exactly once, 12 of them map uniquely, and 太陽 and 太陰 are the only majors left unmatched. This assumes the chart is a 14-major chart, which the chart's structure supports but no header states. | Resolved structurally, given that assumption |
| 日 = 太陽 and 月 = 太陰 (not swapped) | No gloss in the excerpt. The excerpt's prose spells 太阳 in full elsewhere (excerpt L29), but never pairs it with 日. Corroboration from star-named witnesses is shown below this table. | **Corroborated, not documented** |

The corroboration is a hard-conflict count against star-named witnesses, with the tokens as read and with 日 and 月 swapped:

| Witness | Hard conflicts as read | Hard conflicts swapped | Same labels as read | Same labels swapped |
| --- | ---: | ---: | --- | --- |
| W2 | 0 | 13 | 12/24 | 1/24 |
| WS3 | 0 | 9 | 11/15 | 2/15 |
| W1V | 1 | 14 | – | – |
| T1 | 2 | 14 | – | – |

So the 24 cells stay `INFERRED`, with strong corroboration. A table may carry them only with a named inference (`INF-WQC-01`, §9) that an owner or qualified reader approves. Corroboration by agreement is not a gloss, and the corroborating witnesses are the very profiles WQC is supposed to be compared with.

### 4.2 Registration requirements (none exist today; `sources.json` has 0 Wikisource editions)

| Field / item | Value available in committed data | Gap |
| --- | --- | --- |
| `sourceId` | none fits as is. `ziwei-quanshu-tradition` is `unverified_attribution`, and `ziwei-quanshu-iztro-transcription` is the iztro reproduction | Owner chooses: a new source id for the Wikisource transcription, or an edition under the tradition id |
| `editionId` | proposed `wikisource-quanshu-juan2-1963110` | not registered |
| Revision id, page title | 1963110, the 卷二 page (EXCERPT_INDEX `revisions.WS2`) | — |
| MediaWiki sha1 | `0e567caa9f0f1235b9b06a172d9b8b23a8b5b400` | — |
| Full fetched wikitext sha256 | `1e255c6ae99e…` (1,661 lines) | The full wikitext is **not** committed; only bounded ranges are |
| Chart range and sha256 | lines 517-565, `ed5647a4a59fdfae…` | — |
| Script | simplified characters; script fold 庙→廟 (the only grade label that differs by script) | Fold must be listed in the table version |
| Star-token map | 14 tokens; 12 `UNIQUE_CHARACTER_OF_NAME`, 2 `INFERRED` (日, 月) | Approval of `INF-WQC-01` |
| Grade folds | none needed (WQC prints the 7 labels directly) | — |
| Grade order or meaning | not defined by any witness (BRIGHTNESS_PROFILES §1 caveat 3) | Stays undefined; the schema stores no rank |
| Licence | No licence template in the stored wikitext; the rendered footer was not observed ([LICENSE_AND_ATTRIBUTION.md](../knowledge/research/source-reproducibility-v3/qing-excerpts/LICENSE_AND_ATTRIBUTION.md)) | Owner, before any non-internal use |
| Relation to W2 | sibling Qing transcription; 0 hard conflicts with W2; 31 label differences on 159 compared cells, 10 of them real grade differences (BRIGHTNESS_PROFILES §2) | Registration does **not** make WQC the claims' edition (Q-BR-03) |

## 5. Claim #14: which star does the 入廟 qualify?

**The clause.** The span (`foundational-family-packet/phu-the-thien-tuong-span.txt`, W2 L588, line sha256 `37ecb598…`, the claim's `sourceDigest`) is the 天相 entry of the 夫妻宮 section. Its co-host clauses are:

| Clause (split) | Shape |
| --- | --- |
| 紫微同 + 諧老 | co-star + 同, then an outcome |
| 武曲 + 少和 | co-star without 同, then an outcome |
| 廉貞同 + 入廟 + 免刑 | co-star + 同, then a grade word, then an outcome |

Only the Liêm clause carries a grade word.

**Structure in the committed context (`phu-the-thien-tuong-context.txt`, the full 夫妻宮 section plus the 天相 natal subsection):**

1. **Grade words after an entry's own star qualify that star.** This happens in the 太陽 entry (廟旺), the 太陰 entry (入廟), the 貪狼 entry (入廟 + 宜遲娶), the 羊陀 entry (入廟) and the 火星鈴星 entry (入廟). None of them is a co-host slot.
2. **The slot after "co-star + 同" can hold a palace-level condition.** Examples are the 紫微 entry (貪狼同 + 有吉星 + 免刑) and the 巨門 entry (太陽同 + 無四殺). The 紫微 entry parallel has the same outcome word 免刑 and a condition about the whole palace. That is consistent with reading T. It does not exclude reading L.
3. **The natal context.** The 天相 natal subsection gives 天相 入廟 at 子午, together with 與 + 廉貞 + 同度. Those are the only seats where 天相 and 廉貞 share a palace. W2's own 廉貞 line (L220) gives 和平 there. So in the claim's own edition:
   - under reading T, the qualifier always holds (it would be redundant);
   - under reading L, it never holds.

   Neither vacuity nor redundancy proves a reading. Both reviewers kept the clause verbatim and unevaluated (review-a "cohosts", review-b c5), and the claim carries `liem_trinh_brightness_branch_retained_not_evaluated`.

**The same construction elsewhere in W2** (supplementary: W2 text outside the #14 span and context; L748 is inside the committed #4/#7 span). For each "co-star + 同 + grade" instance, the reproducer takes the shared seats from W2's own position lines. It then asks which reading the W2 table lets fire:

| W2 line | Head star | Co-star | Grade word | Seats | Head reading fires | Co-star reading fires | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L588 (#14) | 天相 | 廉貞 | 入廟 | 子午 (L314) | 子午 | — | only head/palace reading can fire |
| L748 (#4/#7 span; 入廟 follows after a comma) | 巨門 | 太陽 | 入廟 | 寅申 (L296) | 寅申 | — | only head/palace reading can fire |
| L647 (Tài Bạch; entry starts L646) | 巨門 | 太陽 | 入廟 | 寅申 | 寅申 | — | only head/palace reading can fire |
| L771 (Điền Trạch) | 天同 | 太陰 | 入廟 | 子午 (fixed pairing; W2 prints no 同度 line) | — | 子 | **only co-star reading can fire** |
| L668 (Tật Ách) | 武曲 | 貪狼 | 廟旺 | 丑未 (L189) | 丑未 | 丑未 | undecidable |
| L636 (Tài Bạch) | 天機 | 太陰 | 陷宮 | 寅申 (L150) | — | — | neither fires |

**Finding.** W2 does not use this construction uniformly:

- three rows can only fire under the head or palace reading. They are about 2 independent cases, not 3: #14 itself, and the 巨門 + 太陽 pair. L647 and L748 are the same pair, and in L748 the 入廟 follows a comma, so it is the weaker of the two;
- one row (L771) can only fire under the co-star reading;
- one is undecidable, and in one neither reading fires.

Outside #14, that is one pair each way. The textual evidence leans slightly toward the palace reading, mainly because of the 免刑 parallel in item 2 above. It does not settle the question. **#14's 入廟 stays `UNRESOLVED_ALTERNATIVE` between reading L (廉貞) and reading T (the shared palace or 天相).** It needs a reader, Q-BR-05.

**What each reading means for current hits** (cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`; [CLAIMS_08_14.md](quality/claim-semantics/CLAIMS_08_14.md) §#14, BRIGHTNESS_PROFILES §3):

- There are 18 of 114 hits with Liêm as co-host (Liêm at 子 on 6, at 午 on 12).
- Under reading L, the exemption fails on 18/18 in W2, WQC, W1C and RT/T1. The audit's harm-implied count is 73/114.
- Under reading T, the exemption holds on 18/18 in W2, WQC and WS3, and on 0/18 in RT/T1 (天相 is V there, not M). The harm-implied count is 58/114.
- No hit is gated today, because the predicate is presence only.

## 6. Brightness qualifiers in the existing claims

| Claim | Qualifier (described) | Whose grade | Cells in the claim's own edition (W2) | Class | Effect on current hits |
| --- | --- | --- | --- | --- | --- |
| #4, #7 | opening: 巨門 + 入廟 | the entry's own star, 巨門, named explicitly | 巨門 卯 and 酉 are 入廟 (L295) | DOCUMENTED_SOURCE_DATA | co-applies on 4/4 (#4) and 18/18 (#7) in every profile |
| #4, #7 | 陷宮 clause | 巨門 | **W2 has no 陷-class cell for 巨門** (L294-299 print 旺地, 入廟, 旺宮, 和平, 不得地); WQC prints 落陷 at 辰戌 | **UNRESOLVED_ALTERNATIVE.** W2 has no referent (analogous to Q-BR-01 B-a). The WQC referent needs Q-BR-03 | not reached at 卯/酉 under any profile |
| #4, #7 | 太陽同 … 入廟 + 久長 | L/T ambiguity, as for #14 (L748 row in §5) | 巨門 寅申 入廟; 太陽 寅 旺, 申 得地 | UNRESOLVED_ALTERNATIVE | not reached: the claims key on the 天機 co-host at 卯/酉, where 太陽 cannot be present |
| #6 | 破軍 + 陷宮, in the reciprocal 破軍 entry | 破軍, the entry's own star | 破軍 卯 and 酉 are 陷地 (L370); 巳亥 are gaps | DOCUMENTED_SOURCE_DATA (卯酉); UNRESOLVED (巳亥) | not reached: the hits are at 丑/未, where 破軍 is 旺 |
| #6 | 辰戌 + 旺宮 | branches named explicitly | needs no table | — | not reached (hosts at 丑/未) |
| #14 | 廉貞同 + 入廟 + 免刑 | §5 | 廉貞 子午 和平; 天相 子午 入廟 | UNRESOLVED_ALTERNATIVE (reading) on DOCUMENTED cells | 18 hits; 0 gated today |

Cross-reference: the claims' adjudication document (on a parallel branch) cites the #14 item as Q-BR-05. Its #7 fallback I7-A is affected by the missing 巨門 陷 cell (row 2 above): on W2 alone, the 陷宮 clause that fallback relies on has no referent.

Outcome words (不旺, 旺主, 旺相, 清閑) are not grade lookups (BRIGHTNESS_PROFILES §3). No current hit is gated by any of these qualifiers, so every option in §8 changes 0 served evaluations until a separate PR wires a qualifier into a predicate.

## 7. Which profiles can be a versioned, source-scoped internal fact now

A profile qualifies only if it is **complete** (168 single cells), **registered** (`sourceId` and `editionId` exist in `sources.json`) and **inference-free** (no `INFERRED` cell, no unapproved fold). Even then, it is loaded only after a recorded approval (schema `status: OWNER_APPROVED`).

| Profile | Complete | Registered | Inference-free | Can it be the fact now? | Exact missing prerequisite |
| --- | --- | --- | --- | --- | --- |
| **T1 / Tân Biên** (data identical to RT) | yes (168) | yes (`tan-bien-retypeset-277-cover-1956`) | yes. The VN-word to code mapping is the matrix's transliteration, not a grade crosswalk | **Data-ready; not loadable** | A recorded **Q-BR-02** approval: register the table under Tân Biên and accept AI-read cells, or require a human cell read first. Then a schema-conforming file whose `approvals[]` cites that record |
| **RT as such** | yes | no | — | **No** | RT is engine convention. It becomes a source fact only as the T1 table under Q-BR-02. It is never a 全書 table |
| **W2** (claims' edition) | **no** (159; 9 null) | yes (`iztro-juan2-2f00e2ab0c80`) | **no**: 111 cells need the grade fold | **No as a complete fact.** Possible only as a partial table | **Q-BR-04**: accept a partial table (null → INDETERMINATE) and approve the fold list (or evaluate on raw labels only) |
| **WQC** (Qing chart) | yes (168) | **no** | **no** (24 日/月 cells) | **No** | **Q-BR-03**: a `sources.json` edition (§4.2), approval of `INF-WQC-01`, and the separate substitution ruling before any W2-bound clause may read it |
| W1C, W1V, WS3, V1, H1 | no | no | — | No | unchanged from BRIGHTNESS_PROFILES §4.1 |

## 8. Draft owner decisions (Q-BR-02 to Q-BR-05)

Q-BR-01 (A/B/C) already exists and stays open. These drafts assume its part C. Under C-STRICT, which is the status quo, a clause reads only its own profile's table. No option below changes global brightness or a served result.

### Q-BR-02. Register the runtime table as the Tân Biên profile

| Option | Effect | Consequence |
| --- | --- | --- |
| **02-A** Register it (metadata only) | Write a `tan-bien-major` table v1 (schema §9) whose cells equal `starStatus.json`. Classes: T1 cells `DOCUMENTED_SOURCE_DATA`; the table becomes `HUMAN_APPROVED_CONVENTION` only through this record. Relabel the `tuviRules.mjs:28` comment (roadmap E-07) | 0 served changes. T1-profile clauses (A3 OP-01, OP-12) gain a citable table. The table must never be offered to a 全書 clause (PROFILE_MISMATCH) |
| **02-B** Register after a human read | As 02-A, after a qualified reader checks the 168 T1 cells against the pinned PDF (hash only, no text committed) | Delays 02-A. Removes the "AI-read only" caveat |
| **02-C** Keep RT unregistered | Status quo | RT stays engine convention. Any brightness clause stays `unresolved` |

### Q-BR-03. WQC registration and substitution

| Option | Effect | Consequence |
| --- | --- | --- |
| **03-A** Do not register | Status quo | W2-bound clauses get at most the partial W2 table. 巨門's 陷宮 referent in #4/#7 stays without a referent |
| **03-B** Register WQC as its own edition only | A `sources.json` edition (§4.2) and a table v1 with `INF-WQC-01` approved. Only clauses that cite WQC's own edition may read it | No current claim binds WQC, so 0 evaluations change. It becomes available for future Qing chart citations |
| **03-C** Register and allow it as a substitute for W2 gaps only | 03-B, plus a rule that the 9 W2 null cells may read WQC with a mandatory provenance label | Crosses editions; this is C-LABELLED in substance and needs Q-BR-01 C to allow it. None of the 9 cells touches a current claim |
| **03-D** Register and substitute WQC for W2 entirely | — | **Not recommended.** WQC differs from W2 on 10 real grades (e.g. 廉貞寅, 天府卯, 巨門 辰戌); the claims cite W2 |

### Q-BR-04. Use of the partial W2 table

| Option | Effect | Consequence |
| --- | --- | --- |
| **04-A** Partial table with the fold list | 159 cells. 9 `null`, listed in `gaps` with reasons (`UNMARKED_IN_SOURCE` x7, `OVERLAY_ONLY` x1, `NOT_LISTED` x1). Fold list versioned | #4/#7 入廟 and #6 陷宮 become evaluable on W2; both are profile-independent for current hits (§6). The #14 cell values exist, but the reading is open (Q-BR-05) |
| **04-B** Partial table on raw labels only (no folds) | Clauses must name the raw label (e.g. 入廟, not 廟) | Avoids the fold inference. A clause printing 陷宮 then matches nothing in W2 unless 陷地 is listed explicitly |
| **04-C** 無標 as an explicit marker | 7 cells get a non-grade marker instead of `null` | Documents the absence. The marker has no defined meaning and must never match a grade |
| **04-D** No W2 table | Status quo | All W2 brightness clauses stay `unresolved` |

### Q-BR-05. The #14 reading (a reader question; the owner records the answer)

| Option | Consequence (cohort, 18 Liêm co-host hits of 114) |
| --- | --- |
| **05-L** 入廟 qualifies 廉貞 | Exemption fails on 18/18 in W2 (廉貞 子午 和平). Audit's harm-implied count is 73/114. The clause is unreachable in W2 |
| **05-T** 入廟 qualifies the shared palace / 天相 | Exemption holds on 18/18 in W2 (天相 子午 入廟). Harm-implied count is 58/114. The clause is redundant in W2 |
| **05-U** Undeterminable | The clause stays retained and unevaluated (current limitation); the 18 hits keep the "not evaluated" disclosure |

Any answer must cite locators. The parallels in §5 are evidence for the reader, not a ruling. Whatever the answer, the qualifier is evaluated only on the W2 table (C-STRICT), never on RT, where 天相 and 廉貞 are both V at 子午.

## 9. Data contract (design only)

[brightness-profile.schema.json](brightness-profile.schema.json) is a draft JSON Schema (2020-12, `$id b3-tuvi/brightness-profile/v0-draft`). No conforming file is added. One file holds one version of one table:

- **Identity.** `tableId`, `tableVersion`, `status` (`DRAFT`, `OWNER_APPROVED` or `WITHDRAWN`), and `profile {sourceId, editionId, schoolId}`. The profile must resolve in `sources.json`.
- **Witness.** `witness {key, locator, locatorSha256, readMethod}`. T1 is located by hash only, and its `rawLabel` is `null`.
- **Labels.** `vocabulary`: an unordered set, with no rank, polarity or crosswalk. `normalisation {scriptFolds, gradeFolds, dropOverlays}`: any change bumps `tableVersion`.
- **Star tokens.** `starIdentity`: token → `{starId, basis}`, where `basis` is `FULL_NAME_PRINTED`, `UNIQUE_CHARACTER_OF_NAME` or `INFERRED`.
- **Cells.** `cells[starId][1..12] = {grade|null, rawLabel, class, inferenceIds?, overlay?}`, where `class` is one of the five classes in §1. Every `null` cell is listed in `gaps[]`, with a reason.
- **Inferences.** `inferences[]`. For example, `INF-WQC-01`: kind `STAR_IDENTITY`, 24 affected cells, evidence = the §4.1 elimination and swap counts.
- **Approvals.** `approvals[]`: each record has `{decisionId, role, date, tableVersion, contentSha256, covers, recordRef}`. An approval with no `recordRef` in the repository does not count.
- **Hash.** `contentSha256` over the canonical content.

**Validator rules for the future PR** (not implemented here):

- an evaluator loads only `OWNER_APPROVED` tables whose approval matches the version and the hash;
- a table with inferences needs every inference id to appear in some approval's `covers`;
- a clause's (`sourceId`, `editionId`, `schoolId`) must equal the table's profile, or the result is `PROFILE_MISMATCH`;
- a `null` cell gives `unknown`;
- a `HUMAN_APPROVED_CONVENTION` cell class is valid only when an approval covers `cells`.

The operator and fact shape (`brightness_in`, `brightness_profile`) are unchanged from BRIGHTNESS_PROFILES §4.3. Release gates are unchanged.

## 10. Limits

- **Reads.** All T1, W2 and W1 cells are AI reads recorded in the wave-2 matrix. The WQC cells were re-derived by script from the committed excerpt. No human read anything for this document.
- **Heads and seats.** In §3 and §5, "head star" means the star whose section or entry the line is in. Seats are taken from W2's own position lines, except at L771, where W2 prints no 同度 line and the fixed major-star pairing is used. The verdicts are this document's structural reading for preparation. They are not interpretations.
- **Cohort.** The cohort counts come from the cited audits and describe an engineering grid, not prevalence.
- **Model.** `claude-opus-5-5` (self-reported), Worker D, isolated worktree from `main` `1e82fb9`. No network access was used and nothing was downloaded.

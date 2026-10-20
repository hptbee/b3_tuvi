# A6: the twelve open 850734 citation cases, and OD-1

AI research only. **No human or expert review has taken place.** Nothing here applies a re-pin, edits a frozen record, changes runtime or authorizes release. Every R4 reviewer question stays `HUMAN_REVIEW_PENDING` and OD-1 stays `OWNER_DECISION_PENDING` (`humanGateUnchanged: true`). No passage text appears: spans and lines are named by locator, sha256 and length. Recomputed values are in [REPRODUCTION.json](REPRODUCTION.json); records and dispositions are in [DECISIONS.json](DECISIONS.json).

**Conventions.** Line numbers are 1-based in the stored wikitext: 卷一 = revision 7913704, 卷二 = 1963110, 卷三 = 2268626. `spanIndex` is 0-based (R4). "Folded" means the match needs a simplified/traditional character pair. "Render" is the zh-hant view of 全覽 oldid 850734 (sha256 `0f7bed43…`), which is context and not a pin.

**What A6 re-did independently** (method in REPRODUCTION.json `method`):

1. Re-hashed the four stored wikitexts and the render; all equal the recorded pins.
2. Re-checked each citation string at its recorded file, line and column (all 12 agree; the column is that of the oldid digits).
3. Re-checked that each span text occurs in its citing file (035 instead through its Sprint 9C sourceDigest).
4. Re-located every span with an independent near-match search, not with REPIN_MAP's folding table. Punctuation and whitespace were stripped, and every window within Hamming distance floor(n/3) was kept. Each differing pair was then classified with A6's own pair table.
5. Assigned sections from the wikitext heading structure.
6. Probed the citing texts for the section they name.

All 19 span instances agree with REPIN_MAP's new locators. One extra near-hit was found, and it is not a variant (G1 below).

## Summary

| Group | Cases | Outcome | States |
| --- | --- | --- | --- |
| G1 Thạch Trung | 002, 004, 020 | Locator **resolved** (卷一 L661/L663, plus L657/L44/L22/L39/L40 for 002). Scope: layered VN wording (editorial) | TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL, MULTIPLE_VALID_PROFILES |
| G2 Nhật Lệ | 013, 029 | Locator **resolved**: 卷一 L39, not 卷三 L380 | TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL, MULTIPLE_VALID_PROFILES |
| G3 Thủy Trừng | 014, 030, 035 | Locator **resolved**: 卷一 L40, not 卷三 L386 | TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL, MULTIPLE_VALID_PROFILES |
| G4 Cự Nhật | 009, 025 | Text match resolved (卷一 L557). **Attribution still multiple** | TEXTUALLY_SUPPORTED, INSUFFICIENT_EVIDENCE, AI_SELECTED_PROVISIONAL |
| G5 Văn Khúc | 052 | Chapter-level locator recommended. **Line still multiple** | TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL, INSUFFICIENT_EVIDENCE |
| G6 Đế Ngộ Hung Đồ | 054 | **Resolved**: record both layers, pin the stored revision | TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL |
| OD-1 | all | **Addendum only** (append-only, versioned); no frozen overrides | AI_SELECTED_PROVISIONAL, ENGINEERING_SAFE_TO_PREPARE |

## G1: Thạch Trung Ẩn Ngọc

### R850734-002

**Citation.** `docs/archive/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md:15`. The seven backticked excerpts are at L17-L22.

**Locator.** 卷一 L661 (spanIndex 0-1), L657, L44, L22, L39, L40.

- The first three spans are unique folded hits, 1-2 pairs each.
- The last four are unique literal hits.
- Every span appears once in the render.

**Extra near-hit (new).** spanIndex 0 also lands at 卷二 L843 at Hamming 2. One of the two differing pairs is not a script pair, so this is a parallel naming of the pattern, not the excerpt. The 卷三 L515/L603 parallels of spanIndex 3-4 lack the full-width comma.

**Recommendation.** Record the seven lines (TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL). Scope goes to SA-22 (below).

### R850734-004 and R850734-020

**Citations.**

- 004: the prose mirror at `…/B3_S9_ADJUDICATION_EVIDENCE_21.md:55`, with the spans at L57.
- 020: `docs/knowledge/research/B3_S9_ADJUDICATION_EVIDENCE_21.json:76` (`$.records[4].sourceUrl`), with the spans at L79.

**Locator.** 卷一 L661 and L663: the Thạch Trung 論…格 entry, whose header line is L661 and whose 詩曰 line is L663. Both are unique folded hits, and each appears once in the render. spanIndex 1 on L663 starts mid-clause, so record it as a partial clause.

**Structure (corrected).** These lines are not part of the 女命骨髓賦 poem.

- The wiki heading at L618 spans L618-L739, but its poem closes at L637 (`</poem>`).
- L641-L739 are separate general 論…格 entries under the same wiki heading. L657, cited by 002, is likewise its own entry.
- Whether the printed book places these entries under that 賦 needs a human check.

**Recommendation.** Record L661 and L663 (TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL).

### SA-22 claim scope (G1)

All three cases take the same handling. It is **editorial**: it is not a historical finding.

**Evidence.** The pattern name (folded) occurs on five lines:

- 卷一 L594, L661 and L663;
- 卷二 L843;
- 卷三 L495.

Read in context:

- **卷一 L594** (斗數骨髓賦) is consistent with a base form plus enhancement.
- **卷二 L843** gives a grade with Khoa/Quyền/Lộc and a negative outcome with sát tinh/Hóa Kỵ. The line just before it, 卷二 L842 (new context here), gives a stem-specific negative outcome for Cự Môn Mệnh at Tý/Ngọ.
- **卷三 L495** places Khoa/Quyền/Lộc inside the pattern statement and adds stem grades.

**Vietnamese transmission (T1, located only; no text copied).** The T1 text layer is `<scratch>/sv2/t1/tb_pypdf_regenerated.txt` (raw sha256 `7f1b3195…`, the v2/v3 pinned layer). Line hashes are sha256 over the LF line.

- T1 has **one** Thạch Trung aphorism: L3277 (PAGE 90, lineSha256 `44198fd8…`).
- It is the 卷三 L495 form, with Khoa/Quyền/Lộc inside the statement.
- A6 found no T1 counterpart of 卷一 L661/L663. The search used the pattern name; OCR spelling variants were not exhausted.

**Recommended handling: LAYERED, naming the T1 form.**

- Cite 卷一 L661/L663 for the base, with L594 as a consistent second 卷一 statement.
- Name the T1/卷三 form explicitly, because it is the form Vietnamese readers meet.
- Name 卷二 L842-L843 as a further layer.
- Keep identification on the base: Khoa/Quyền/Lộc count as grade, not as a gate. This is what combo_15 already does.

Confidence is **LOW**: the T1 evidence favours the 卷三 form, so the non-gating choice is editorial.

**VN wording draft:**

> Thạch Trung Ẩn Ngọc: điều kiện nền là Cự Môn thủ Mệnh tại Tý hoặc Ngọ (Toàn Thư, quyển 1). Sách Tử Vi tiếng Việt được dùng làm nguồn (T1) chép câu phú theo dạng đưa ba sao Hóa Khoa, Hóa Quyền và Hóa Lộc vào ngay trong câu (tương ứng Toàn Thư quyển 3). Quyển 2 thêm điều kiện về sát tinh, Hóa Kỵ và can năm sinh. Sản phẩm nêu rõ cả hai cách chép. Khoa/Quyền/Lộc dùng để luận mức độ (quý cách), không dùng để loại trừ việc nhận diện cách.

**Runtime.** None. combo_15 (`backend/src/data/formulaV1.mjs:369-394`) is unchanged.

**Escalation.** The grade rule (L378-L387: Tý only; Lộc/Quyền/Lộc Tồn at location `target`; no Khoa) does not read as a transcription of L663. It is escalated as ESC-A6-01 so that product text does not cite L663 for that predicate.

## G2: Nhật Lệ Trung Thiên

### R850734-013 and R850734-029

**Citations.**

- 013: `…/B3_S9_ADJUDICATION_EVIDENCE_21.md:161`, with the span at L162.
- 029: `…/B3_S9_ADJUDICATION_EVIDENCE_21.json:302` (`$.records[19].additionalUrl`), with the span at L304.

**Ambiguity.** The 4-character span (sha256 `37b0f430…`, length 4) is a unique literal hit at 卷一 L39. 卷三 L380 folds to it with one pair, and the render shows it twice.

**Resolution: 卷一 L39.**

- **Section named in the citing text.** The citing text itself names the section (Thái Vi Phú): `citingTextProbes` is true for the 013 block (L162) and for the 029 researchFinding. That section is 卷一 L10-L61, and within it the span sits only on L39. 卷三 L380 lies in 卷三 section 论诸星同垣… (from L295).
- **Independent support.** The same document quotes the longer L39 sentence at L21. That sentence is unique even after folding. The pattern name (folded) is on 卷一 L39 and L276 only, never in 卷三.

**States.** TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL.

### SA-23 claim scope (G2), editorial

**Vietnamese transmission (T1, located only; no text copied).** T1 transmits both layers as separate aphorisms:

- **L2455** (PAGE 70, lineSha256 `af725bea…`) corresponds to 卷一 L39.
- **L2460-L2461** (lineSha256 `70ef323b…` / `ad6c510b…`) is the 卷三 L380 stem form.

T1's own gloss under L2455 (L2456-L2459, paraphrased) treats the stems as raising the degree; other stems still prosper.

**Recommendation.** The record is already scoped to Thái Vi Phú (SA-23 row "Out of scope"), so cite 卷一 L39. 卷一 L276 (諸星問答論; new context) is a second statement in the same compilation that also names the pattern for Thái Dương at Ngọ with no stem condition. Present the 卷三/T1 stem aphorism as a transmitted grade layer, named explicitly as a Vietnamese-transmitted aphorism, never as an identification gate.

**VN wording draft:**

> Nhật Lệ Trung Thiên: Thái Dương thủ Mệnh tại Ngọ (Thái Vi Phú, Toàn Thư quyển 1). Toàn Thư quyển 3, và sách Tử Vi tiếng Việt được dùng làm nguồn (T1), chép thành một câu phú riêng, nêu thêm rằng can năm sinh Canh/Tân/Đinh/Kỷ được luận là hưởng phúc lộc ở mức cao. Sản phẩm trình bày câu này như một tầng luận mức độ theo can năm sinh, không dùng làm điều kiện để nhận diện cách.

**Runtime.** None. combo_55 has no stem condition.

## G3: Thủy Trừng Quế Ngạc

### R850734-014 and R850734-030

**Citations.**

- 014: `…/B3_S9_ADJUDICATION_EVIDENCE_21.md:175`.
- 030: `…/B3_S9_ADJUDICATION_EVIDENCE_21.json:332` (`$.supplementalWarnings[0].sourceUrl`), with the span at L331.

**Ambiguity.** The 4-character span (sha256 `03689a8c…`, length 4) is a unique literal hit at 卷一 L40. 卷三 L386 folds to it with one pair, and the render shows it twice. Neither citing text names the section.

**Resolution: 卷一 L40, on three independent grounds.**

1. The record's pattern name occurs (folded) only on 卷一 L40, in all three chapters and in the render.
2. Both records say the aphorism "only requires" Thái Âm at Tý. That is false of 卷三 L386, which adds birth stems and a night-birth note, and true of L40.
3. The same document puts the bullet in the "same section" as the Thái Vi Phú bullet (L21-L22).

**States.** TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL.

### R850734-035

**Citation.** A bare reference at `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json:9604`. The line itself names the Thái Vi Phú sentence and WS1:40.

**Evidence.** The 23-character inherited span is the Sprint 9C sourceDigest `8a625e41…` (`sprint-9c/decisions/thuy-trung-que-ngac.json:12-13`, locator `1.taivi-phu`). A6 recomputed it as sha256 of stored 卷一 L40, code points 0-23. It is a unique literal hit and appears once in the render.

**States.** TEXTUALLY_SUPPORTED, AI_SELECTED_PROVISIONAL.

### SA-24 claim scope (G3), editorial

**Vietnamese transmission (T1, located only; no text copied).** T1 transmits both layers as separate aphorisms:

- **L2860-L2861** (PAGE 80, lineSha256 `16183661…` / `5e2d44d9…`) corresponds to 卷一 L40.
- **L2865** (lineSha256 `8faed0c9…`) is the 卷三 L386 Bính/Đinh form. Its gloss calls those births fitting the cách.

A6 did not see the 卷三 night-birth note in T1 L2865-L2868. Absence elsewhere in T1 was not checked.

**Recommendation.** Keep the "needs only" wording, scoped to 卷一 Thái Vi Phú. Name the T1-transmitted Bính/Đinh aphorism (卷三 L386, which also has the night note) and the modern Thiên Đồng gloss as further layers. Keep them non-gating. There is no night gate, because SA-11 is undefined.

**VN wording draft:**

> Thủy Trừng Quế Ngạc: theo Thái Vi Phú (Toàn Thư quyển 1), chỉ cần Thái Âm thủ Mệnh tại Tý. Toàn Thư quyển 3, và sách Tử Vi tiếng Việt được dùng làm nguồn (T1), chép thêm một câu phú riêng về người tuổi Bính, Đinh; Toàn Thư quyển 3 còn ghi chú sinh ban đêm. Một cách giải hiện đại thêm Thiên Đồng. Sản phẩm trình bày các câu này như tầng luận mức độ, không áp làm điều kiện bắt buộc để nhận diện cách.

**Runtime.** None. combo_61 is unchanged.

## G4: Cự Nhật Đồng Cung

### R850734-009 and R850734-025

**Citations.**

- 009: the prose at `…/B3_S9_ADJUDICATION_EVIDENCE_21.md:112`, with the span at L113.
- 025: `…/B3_S9_ADJUDICATION_EVIDENCE_21.json:197` (`$.records[12].additionalUrl`), with the span at L199.

**Text match.** The 8-character phrase is a unique folded hit at 卷一 L557 (斗數骨髓賦), with one pair, and appears once in the render. The record's 4-character search term also folds only to L557. Lines carrying the same adjacent star pair elsewhere (卷三 L492-L494, L496, L499, and others) bear on the separate branch question, not on this locator.

**Attribution: still multiple** (INSUFFICIENT_EVIDENCE). What the frozen record relied on cannot be determined from the text.

- **Pointing to 108s:**
  - sourceUrl is 108s article 223;
  - the researchFinding names 108s, says the phrase "is cited" in that context, and never names Wikisource;
  - the prompt labels Wikisource "Second source/contrast" (L112) under a 108s "Primary lead" (L111).
- **Not excluded:** the author may also have checked Wikisource.

108s was not re-read.

**Recommendation.** Two parts:

- **Addendum.** Record L557 as the locator of this 850734 URL occurrence, with attribution `UNKNOWN`.
- **Product (editorial).** Cite the classical phrase directly to Toàn Thư quyển 1, 斗數骨髓賦 L557. Cite 108s only as modern commentary, after a pinned capture exists. Say that the phrase does not settle Dần/Thân/Mùi. T1 transmits the saying as its own aphorism heading (L3180, PAGE 88, lineSha256 `74564da7…`; located only).

## G5: Văn Khúc presence claim

### R850734-052

**Citation.** A bare reference at `sprint-9c-search-exhaustion.json:19` (`$.rows[1].observation`).

**Recomputed.**

- **Presence.** 64 lines contain the term: 27, 29 and 8 by chapter. The candidate list has sha256 `0f907e20…`.
- **Lines that also carry Cự Môn.** Five lines: 卷一 L102, L306, L352, L365 and 卷二 L187.
- **The observation's negative half reproduces at book level.**
  - No clause (folded) contains both stars.
  - No line has a Khúc-Ám compound.
  - The four lines that pair the term with a named 格 name other configurations.

**States scope.** TEXTUALLY_SUPPORTED covers presence and the book-level absence. AI_SELECTED_PROVISIONAL covers the chapter-level locator. INSUFFICIENT_EVIDENCE covers the single occurrence (`statesScope` in DECISIONS.json; G4 rows carry one too).

**Recommendation.** Use a chapter-level locator: the three revisions with their hashes, no line. The singular "that occurrence" is not determinable. 卷一 L365, in the Văn Khúc Q&A section (L363-L368), is the most relevant candidate, but recording it would be a guess. khuc_am_dong_cung stays INTERNAL_ONLY, so there is no product impact.

## G6: Đế Ngộ Hung Đồ

### R850734-054

**Citation.** A bare reference at `sprint-9c-url-verification.json:406` (`$.candidates[23].identityNote`).

**Recomputed.**

- **Stored text.** Stored 卷一 L45 has the plain form 凶 at the span position. The variant 兇 occurs 0 times in all three stored chapters.
- **Render.** The render shows the variant form of the 4-character span once and the plain form 0 times. Overall the render has 29 兇 and 324 凶.
- **The note's negative half** is therefore true of the render and false of the pin.
- **The Sprint 9C sourceDigest** (`de-ngo-hung-do.json:13`, `06ebecaf…`) equals sha256 of the whole stored L45 with 凶 replaced by 兇. It does not equal sha256 of the stored L45 (`12343640…`). The bound digest is therefore a render-layer digest.

**Recommendation.** Record both layers (R4 option C), with the stored L45 as the pin and 兇 recorded as a converter display variant. The Vietnamese name ("hung") is unaffected. Do not change the span or digest here: that belongs to TXV-07 (A7) / HQ-B2-02, because of the TC-02 test-gate hazard.

## OD-1: re-pin map application

**Recommendation: ADDENDUM_ONLY** (AI_SELECTED_PROVISIONAL, ENGINEERING_SAFE_TO_PREPARE). Create a new, versioned, append-only re-pin addendum at the research root, with its own scope, validator and tests.

**One entry per REPIN_MAP occurrence (137).** Each entry holds:

- the old pin (全覽 850734, which pins no text);
- the new locator: revid and line, matched sha256 and line sha256;
- the layer: stored or render;
- the match class;
- the attribution status (for example, G4 `UNKNOWN`);
- the reviewer status;
- a `supersedes` chain for corrections.

The frozen bytes stay as the historical record of what was cited.

**Why not overrides:**

- **Markdown overrides.** These are possible under current policy (exact `frozenOverrides` hash plus a review declaration, `scripts/research/README.md:133-137`). They would touch only the archived prompt (002/004/009/013/014) and add nothing an addendum lacks.
- **All overrides** are **REQUIRES_POLICY_CHANGE**. They would be an exception to "Non-Markdown evidence must use an addendum" (`scripts/research/README.md:136`), and they would edit:
  - canonical B3_S9 JSON;
  - FORMATION_EVIDENCE_DELTA;
  - sprint-9c decision, review and prompt files;
  - a backend test;
  - the freeze manifest;
  - and they would break the 054 test-bound digest.

**Consistency.** The addendum works under every RP-04 option (`human-review-preparation-v1/rights-policy/RIGHTS_POLICY.md:16`; A12), because it needs no override. The owner still decides OD-1.

## Not decided here

- The R4 reviewer answers.
- OD-1 itself.
- SA-22, SA-23, SA-24 and SA-11.
- HQ-B-02, OD-3, TC-02 and HQ-B2-02.
- Any edit to a frozen file, span or digest.
- Any runtime change.

`RELEASE_AUTHORIZED` is not claimed.

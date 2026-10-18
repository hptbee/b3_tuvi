# Validation and independent review

## 1. Blind re-read of the W1 glyphs (separate AI pass, not a human)

A separate agent was given only the IIIF image URLs and twelve glyph questions. It was barred from web search, repositories and editions, and was **not** shown the earlier Claude transcription. It re-fetched tall regions at full resolution in overlapping pieces. It is an independent *reading pass*, not an independent *human expert*, and is labelled as such.

| Question (region) | Earlier Claude reading | Blind reading (confidence) | Status |
| --- | --- | --- | --- |
| Q1 R15 vs R16/R17 | 胥吏 (吏 matches R16, not R17 更) | 胥吏; same form as R16 吏員, not R17 更 (high for 吏, medium-high for 胥) | **agree** |
| Q2 R18 | 梁 | 梁 (high) | **agree** |
| Q3 R13 | 太 (possibly 大) | 太, possibly 大 if the dot is stray ink (medium) | **agree; remains uncertain** |
| Q4 R19 | 不 | 不 (high) | **agree** (also = Batch 6 S147) |
| Q5 R02 | 壬乙 (no 丙); 六庚 | 壬, 乙; 庚 (high) | **agree** |
| Q6 R04 | 酉 | 酉 (medium-high) | **agree** |
| Q7 R06 | 亥 | 亥 (high) | **agree** |
| Q8 R07 | 使 (or 便), no 火 | **便** (medium-high; inner horizontals rule out 使); no 火 (high) | **partial**: glyph 便/使 unresolved; both readings exclude 遇; "no 火" agrees |
| Q9 R09/R10 | …刑紫微同 / 諧老 | 刑紫微同 / 諧老 (high) | **agree** |
| Q10 R21 | 也尅; 終 | 也尅; 終 (high) | **agree** |
| Q11 R27 | 田園 | 田園 (high) | **agree** |
| Q12 R28 | 巨門 (no 同) | 巨門 (high) | **agree** |

Minor non-target differences: R14/R19 鬧 (Claude) against [閒?] (blind); R16 員立 against 員之; R07 final 目疾 against 目[兵?]. None affects any case.

Cross-agent check: at S147 (R19), the Claude reading, the blind reading and Batch 6 (Codex, archive.org copy) all agree on 為良不見. S140 (R32, Tật Cơ) was **not** in the blind question set. There the Claude reading agrees with Batch 6 on content but differs in glyph form: Batch 6 has 繈褓, Claude has 襁褓.

**Not covered by the blind pass** (single Claude read only): R20 (C05), R32 (S1), R33 (巨門 Phúc reciprocal), the 天府同 clause of R28 (X1), and the S2 f.24 overview reading.

**Correction carried forward:** the earlier packet's `DONG_BRANCH_VARIANT.md` gives 使 with 便 as an alternative. 便 is the blind reader's preferred reading. Record the glyph as **使/便 unresolved, not 遇**. The earlier packet is historical and is not edited here.

## 2. Packet self-review against the required checks

| Check | Result |
| --- | --- |
| Missing negation | C02 polarity is documented. V1 follows the positive W2-type text; it is not presented as independent support. |
| Wrong Chinese character | W1 readings for the disputed glyphs (Q1–Q12) are confirmed by the blind pass. The remaining W1 citations are single reads and are labelled so in [CONFIGURATION_DECISIONS.md](CONFIGURATION_DECISIONS.md) and the collation. 便/使, 太/大 and 繈/襁 are flagged as uncertain. |
| Incorrect edition attribution | V1's base is quoted from the translator's own preface. V1's year is marked unverified. V2's "Lâm Canh Phàm" is marked unidentified. W1 is identified as the same copy as Batch 6's archive.org witness (correcting the earlier packet). |
| Different Chinese books sharing a Vietnamese title | V1 and V2 share a title. In all six sampled passages V2 reproduces V1's text verbatim. For those passages it is the *same* Vietnamese text, not a second translation. Its remaining content is unknown. No claim is made that V2 translates a different Chinese work. |
| Translator commentary shown as Chinese original | Only V1 "Có sao …" palace entries are used as translation evidence. Phú nôm and commentary layers are excluded. |
| Unsubstantiated independence | V1 is downstream of a 竹林-family text; V2 of V1; H1 of T1 (stated by H1). T1's classical items are uncited Quanshu material. None is counted as an independent Chinese witness. |
| Omitted qualifiers or adverse tails | T1's Tham + Hỏa/Linh omission (C05) and V1's omissions (the 六庚/酉 condition, 胥吏, Tướng's 廉貞同 clause) and its mislabelled Phủ entry are recorded explicitly. |
| Unsupported PREFERRED | Only W1 is PREFERRED, and only for provenance and identity as the parallel wording reference; its individual readings are PROVISIONAL pending a human re-read. Every Vietnamese source is PROVISIONAL, DEFER or NO_QUALIFIED_SELECTION. |
| Copyright and reuse | No book bodies, scans or images are stored. Quotes are short. Rights for modern works are marked restricted. |

## 3. Independent document review (adversarial AI reviewer)

A separate reviewer agent, which did not author the packet, read every file and checked quotations against the local source texts (V1 converted text, T1 text, H1 text, W2, Batch 6) and re-ran the structural script. It reported 8 blocking and 15 minor findings. All were checked against the sources, found correct, and fixed:

| # | Finding | Fix |
| --- | --- | --- |
| B1 | V1 does have a Phủ/Phu Thê entry, mislabelled "Thái Dương" (p.82) | C03, audit, selection, impact and handoff rewritten; the V1 "convergent with W1" claim was withdrawn |
| B2 | V1's "Thái Âm hãm địa" matches the 太陰同陷宮 clause shared by both witnesses; it is not evidence for W1 over W2 on 太陽 | V1 now supports W1 only on 天梁; its Xương Khúc partly echoes W2 |
| B3 | Tử+Cơ belongs to X1, not C02/C03; Tử+Đồng was misattributed to W2 | corrected |
| B4 | The publisher is on V1's title page | recorded; only the year is unverified |
| B5 | V1 p.28 lists Dậu among Đồng's hãm branches | added; the "no Vietnamese source mentions Dậu" claim was withdrawn |
| B6 | Blind-pass coverage was overstated; 繈/襁 was hidden | coverage limits stated (section 1) |
| B7 | Sections 5/6 were referenced but missing | replaced by sections 3–4 here |
| B8 | phuc-co-cu impact ignored the reciprocal 天機同 span | W1's reciprocal was then read (R33, f.25: 天機同心忙不安 present); impact lowered to minor |
| M | Pages (V1 Phúc p.84; manifest pages); V2 sample limits and the "Lâm Canh Phàm" Sơn Khiêm note; X2 slip-or-variant; T1 mirroring; Tướng+Liêm qualifiers; V1 omits 廉貞同; T1 fire items on other pages; H1 hạn-context; three H1 impossible items; V2179 "closed" overstated (Cự-contamination alternative, extract versus print); T1 "operand by operand" overstated; W2 Q&A source attribution; "probably" → "possibly"; X1 duplicate-天府 counterpoint; 三方四正 check added to the script; W1 label split (provenance PREFERRED, readings PROVISIONAL); handoff re-read list; typo | all applied |

The reviewer's confirmations: every W2 Chinese quotation matches; all 13 record IDs and the 4 claim IDs exist; hashes match; the script reproduces 74,064 charts and all results; no long passages from modern books; no translator commentary or phú is presented as Chinese.

## 4. Mechanical checks

Final run on branch `claude/vietnamese-source-verification` (base `f587914`):

| Check | Result |
| --- | --- |
| `node scripts/check-doc-links.mjs` | PASSED (499 markdown files) |
| `git diff --check` | clean |
| `EVIDENCE_MANIFEST.json` parses | ok |
| `node docs/knowledge/research/vietnamese-source-verification/structural-colocation.mjs` | 74,064 charts. Same-palace NEVER: Đồng+Dương, Cự+Lương, Cự+Âm, Tử+Cơ, Tử+Đồng. 三方四正 NEVER: Thái Dương for Thiên Đồng, Thiên Cơ for Tử Vi. Control: Thái Âm in Thiên Đồng's 三方四正 = true. |
| Changed paths | only `docs/knowledge/research/vietnamese-source-verification/` (11 new files) |
| Local source hashes | V1 `38ca2325…`, T1 `941b1045…` (= registry), H1 HTML `341752de…` |

Not run: the frontend and backend test suites (no runtime file changed), and batch validators. The batch validators fail identically on untouched `main` in this Windows checkout (frozen index hashes and CRLF); see the earlier Claude packet's PR notes.

No BIBLIOGRAPHY.md or EDITION_DEPENDENCY_MATRIX.md is created separately: both are sections of [ACTUALLY_READ_SOURCES.md](ACTUALLY_READ_SOURCES.md), which avoids duplicate documentation.

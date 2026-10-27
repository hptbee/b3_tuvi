# Findings, source comparison and limits

## Authority trace

The full non-shallow Git history first introduces `lHMap` in root commit `aae34c8e9357475bdbe567a8507a1b06dd1e99bd`, `backend/src/engine/tuviRules.mjs` lines 247–248. It already contains the current one-based sequence `10,11,8,9,6,7,4,5,12,3`. It has no adjacent source citation. The initial README and domain document describe an-sao generally but supply no Lưu Hà table authority. Initial code, README and domain-document blobs are independently hash-pinned in [lineage.json](lineage.json). Initial commit authorship, including Cursor co-authorship, establishes neither the source nor an error cause. No pre-repository authoring trail is available in this Git history.

`git log --all -S'lHMap' -- backend/src/engine/tuviRules.mjs` finds the initial introduction; inspection at baseline confirms the same literal at lines 240–241. P0 commit `c93e23be184446bfd6f27942cdf802d0461dc969` introduced the school-variants document with Lưu Hà differences left P1/open. Its document blob is pinned. Later documentation relocation did not authenticate this table.

Frozen `ESC-A1-03` explicitly says the same three cells are permuted, no 全書 table was located, and retaining the default preserves continuity rather than a better-supported reading. Its `MULTIPLE_VALID_PROFILES` terminology is an earlier research disposition, **not proof of an independently attested legacy school**. No executable Lưu Hà selector was added by that disposition. Wave 2 already recorded the same differences. PR #235 added independent evidence, not a newly introduced engine regression. These prior documents are reused through exact [input pins](input-pins.json); no frozen rulings are rewritten.

## Source and edition comparison

| Witness | Exact locator / edition | Table or finding | Evidential limit |
|---|---|---|---|
| T1, Vân Đằng Thái Thứ Lang, Tử Vi đẩu số tân biên | PDF/printed p.16 §8.31; 277-page retype, cover says 1956; PDF SHA `941b1045…4458` | Dậu, Tuất, Mùi, **Thìn**, Tỵ, Ngọ, **Thân**, **Mão**, Hợi, Dần | Working retype, not authenticated original 1956 edition |
| Kabala, Cách lập lá số tử vi | Stem-placement table, Lưu Hà row; undated web snapshot | Identical ten cells to T1 | Modern secondary table, dependence unresolved |
| Kabala, Chương 4: an sao lá số tử vi (phần 2) | (31) Sao Lưu Hà, between Hoa Cái and Thiên Trù | Same table and Đinh Tý→Thìn example | Wording closely follows T1; not independent classical corroboration |
| Xemsomenh, Hướng dẫn an sao Tử Vi | Sao an theo Thiên Can Tuổi, Lưu Hà row | Identical ten cells to T1 | Modern secondary table; no authenticated print edition/page |
| 全書 tradition, Wikisource juan 1/2/3 | Fixed revisions 7913704 / 1963110 / 2268626; modern transcriptions tagged Qing | No `流霞` or `流 霞` in these bounded fetched texts | No Lưu Hà table to compare; not universal absence across classical literature; no image authentication |
| Vũ Tài Lục, Tử Vi đẩu số toàn thư | Circulating 170-page PDF, printed/PDF p.58, Thanh Long commentary; SHA `38ca2325…641b` | Parenthetical note says Lưu Hà was not seen in the author's Toàn Thư reference | Modern commentary, not a classical quotation and not a placement table; year/publisher unverified |
| B3 current implementation | `vn-tam-hop-default`, initial and baseline literal | Dậu, Tuất, Mùi, **Thân**, Tỵ, Ngọ, **Mão**, **Thìn**, Hợi, Dần | Demonstrates implementation/product continuity only; original authority unrecovered |

Full hashes, URLs, revision IDs, exact locators, excerpt hashes, source classes and edition limits are in [sources.json](sources.json). Three matching web pages are not three independent traditions. The same three branches being permuted is compatible with a transcription error, but does not establish one. A generic 流霞 rule from another divination system or based on day stem cannot be imported as a Zi Wei birth-year-stem authority without identity evidence.

T1 original passage is retained by reference to the frozen N source span (no full corpus duplication): “Tùy theo hàng Can của năm sinh, coi bảng dưới đây”; row `Cung Dậu Tuất Mùi Thìn Tỵ Ngọ Thân Mão Hợi Dần`; example “Sinh năm Đinh Tý an Lưu Hà ở cung Thìn.” Both the table and worked example were visually checked again at PDF p.16. The meaning is a direct lookup by **birth-year stem**, not year branch, birth month/hour, function palace or temporal layer. No exclusions or grade requirements are specified in this placement passage.

The short V1 parenthetical [excerpt](evidence/vtl58-note.txt) was manually transcribed from rendered p.58 because its text layer uses legacy Vietnamese encoding. Its surrounding Thanh Long discussion is a Vietnamese interpretation/commentary, not a Lưu Hà placement instruction. This confirms the scope of the older Wave 2 report without importing that interpretation into runtime. No universal classical absence follows from the author's remark.

## Independent fixtures and classification

[fixtures.json](fixtures.json) is regenerated using the independent calendar reference pipeline retained in Sprint N (published DE441 events and documented UTC+7 calendar rule, not the B3 natal calculator). The actual birth-year stem is derived there from the independently assigned lunar year. Reused provenance is explicit; these are not ten newly discovered charts or new calendar observations. Each source expectation is a literal p.16 table lookup. Lunar-new-year convention is recorded; do not substitute Lập Xuân. All inputs are constructed, nonpersonal, and reachable. No full-chart correctness claim is made.

The engine is then observed separately and tagged ENGINE_CAST. Identity/calendar/profile mismatches produce INPUT_NOT_EVALUABLE, never a source disagreement or a pass. All ten stem controls were captured on the pinned baseline. Exactly Đinh, Canh and Tân differ; the other seven agree. Raw source evidence is not inferred from an engine snapshot.

Classification dimensions remain separate: source-profile difference **CONFIRMED**; legacy original authority **UNRECOVERED**; universal implementation defect **NOT ESTABLISHED**; legitimate independently sourced legacy school **NOT ESTABLISHED**; correction/profile-selection authority **OPEN**. Confidence is high in the two literal tables and the reproduced differences; confidence in the historical reason for the permutation is unknown. No evidence supports closing #236 as fixed or an authenticated school difference.

Priority gaps: (1) recover an edition/page witness for the legacy three cells or the original author's cited convention; (2) compare an authenticated earlier Tân Biên print, not only this retype; (3) identify any genuinely separate Vietnamese lineage; (4) owner chooses correction versus compatibility/profile separation under the existing ESC-A1-03 decision package. These are explicit evidence gaps, not passing tests.

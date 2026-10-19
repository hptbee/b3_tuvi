# A5 — Vietnamese interpretation terminology

Scope: recommend one canonical Vietnamese term per concept for palaces, Mệnh/Thân, star classes, brightness grades, cách cục/phá cách, Tứ Hóa, Đại hạn/Tiểu hạn/Lưu niên and uncertainty phrasing, and record the current product usage and inconsistencies. This is a Vietnamese product convention (CONTRACT question 2) only: no historical-reading or scientific-validity claim, no human or expert verification, no gate change. Chinese terms are source-specific metadata. No backlog rows were assigned (`dispositions: []`). No file outside this directory was touched and no code was edited.

Files: `TERMINOLOGY.md` (glossary, inconsistencies, style guide), `TERMS.json` (concept to canonical term, variants, Chinese metadata, usage counts), `DECISIONS.json` (10 records), `ESCALATIONS.json` (3, all resolved: A3 or E1), `counts.mjs` (read-only, never writes; `node counts.mjs` rechecks TERMS.json counts over the term-bearing files in TERMS.json.inputs.files; it is strict only while each file's LF sha256 matches, otherwise warns and exits 0).

## Limits

- Counts are raw literal substring counts over backend/src and frontend/src (js, jsx, mjs, json, css; tests included); short forms are upper bounds.
- Membership of engine goodStars/badStars versus traditional Cát/Sát/Bại tinh was not audited.
- Brightness-to-Chinese mapping aligned with a3-brightness (A3-R1/R2/R4/R7): runtime scale only, Chinese grades as source-labelled metadata, no crosswalk, 閑宮 only as a T1-specific gloss. Follow-up read: a3-brightness/DECISIONS.json and BRIGHTNESS_RESOLUTION.md; A5 did not re-derive A3 counts.
- No protected T1/V1/H1 text was read or quoted. Legacy seed text was inspected only for labels.
- Not user-tested; spelling recommendations (Hỷ vs Hỉ, Tả Phù vs Tả Phụ) are AI_SELECTED_PROVISIONAL and need a separate PR with aliases.

## Evidence receipt

Inputs (sha256 of LF content):

| Path | sha256 |
| --- | --- |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md | 896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0 |
| backend/src/engine/starCatalog.js | 5fc308599204b76e6a801a8ecbef1967b297f14514fde8d67c03be4f17188317 |
| backend/src/engine/palaceCatalog.js | bb2bb5adf28c94489331cc66efa5fcb3e9bcb0d4f0578021dc544672149c28f9 |
| backend/src/engine/starNames.js | e2e57372c9df9e4c5bce9c6082260421901bb8d9cbb09341d08e1a37b9586417 |
| backend/src/engine/combinationMatch.js | d524b699254af55ed72bc68c8b7f827bc4d4f8d8ea8a27252fc86f285208b758 |
| backend/src/data/combinations.json | b4851dbd49ad7f51512277fa0580e2d3ccd58c32c92604a79d3489278477a96f |
| backend/src/data/starStatus.json | 2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f |
| backend/src/data/meanings/legacy-palaces.v1.json | 3044458073b06405fd7a08c8286c59a6a57ddce9ae35a9724338bc865379c981 |
| frontend/src/components/StructuredAnalysis.jsx | 04ed494a17e57d7e258ae2915705d399951175696526e595cb7fbc4e6fcd967a |
| frontend/src/components/structuredAnalysisContract.js | 29d0de13039e2da34a762deba3a5c956c0ca5eb866bb197e3625c2e922951e44 |
| frontend/src/components/TuViChart.jsx | 0b1594ceaae8d364d748a953e4d2a05e16c26445caa1202d4f53556b4fe23036 |
| frontend/src/components/CachCucPanel.jsx | bdfc9ace6a2b1d8a7ce109132595ef5ece05e21aff3389835477805e77d11d10 |
| frontend/src/components/PalaceBox.jsx | 36102dfa128f292d89039c5af49fa6b506c84acb9bb6c7288fb73961096039eb |

Guard: TERMS.json.inputs lists 64 term-bearing backend/src + frontend/src files with their LF sha256 (replaces the earlier combined hash of all 162 files; unrelated changes no longer disable the check). Limit: a new file that starts to contain a recorded term is not detected.

Commands and outputs (read-only; no git):
- `grep -rIo -F <term> backend/src frontend/src` for about 120 term variants (counts in TERMS.json).
- `node counts.mjs` (read-only; the `--stamp` mode was removed).

Self-reported model id (quoted from my system prompt): "You are powered by the model named Sonnet 5.5. The exact model ID is claude-sonnet-5-5."

## Scratch generators (disclosure; not part of the packet)

These were run from the shared session scratchpad. Data in TERMS.json, DECISIONS.json and ESCALATIONS.json was produced or patched by them. Note: A5 overwrote a scratchpad file named `gen.mjs` that may have belonged to another worker; the hash below is of its current content.

| Script (scratchpad) | sha256 of LF content | Role |
| --- | --- | --- |
| gen.mjs | bfc3383671fee8ce05c5509c60316c9ca9389eaa3463b4997735e775cf81c432 | counted term usages and wrote the first TERMS.json |
| a5-dec.mjs | 51c7b02a2b82f24698ec13bc05bfd12968286c66cb4d2260eb7be175b0aa28f6 | wrote the first DECISIONS.json and ESCALATIONS.json |
| a5-fix.mjs | e11d48732a9bc462ef287fa7bd4ff2b3038067a9ba1992a9d8649e09617cf49c | review-fix pass: term-bearing-file guard, confidence bases, A3/E1 alignment, statesScope, and this README update |
| a5-recount.mjs | 1e0cde4b9eecd6e8082dbab31756d859c378cb3f1bd190606bbd2b028837c54a | re-measured all counts on the current tree (the Lead's added files changed Tả Phù 23 to 24, Tứ Hóa 25 to 29, hạn 132 to 133, Tý 25 to 26) and restamped TERMS.json.inputs |

## Review-fix pass

Applied V4-05 (guard narrowed to term-bearing files, counts.mjs never writes), V4-07 (confidenceBasis on all records), V2-08 (starStatus.json scoped to "matches T1 (Tân Biên) for the 14 major-star rows; minor-star rows undocumented"), V4-06 (this section), V4-10 (statesScope on A5-T01, T04b, T07), and the E1 rulings for E-A5-02 and E-A5-03 (RESOLVED_BY_E1).

## Exclusions from the term-bearing set

Files under `backend/src/knowledge/editorial/` (added by the Lead) are excluded: they are internal research-support code, not product terminology, and they change as the packet is finalised. `backend/test/` is outside the scanned directories. Counts in TERMS.json were recomputed on the current tree without them (see TERMS.json inputs.exclusions).

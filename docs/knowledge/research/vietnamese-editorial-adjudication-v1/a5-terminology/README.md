# A5 — Vietnamese interpretation terminology

Scope: recommend one canonical Vietnamese term per concept for palaces, Mệnh/Thân, star classes, brightness grades, cách cục/phá cách, Tứ Hóa, Đại hạn/Tiểu hạn/Lưu niên and uncertainty phrasing, and record the current product usage and inconsistencies. This is a Vietnamese product convention (CONTRACT question 2) only: no historical-reading or scientific-validity claim, no human or expert verification, no gate change. Chinese terms are source-specific metadata. No backlog rows were assigned (`dispositions: []`). No file outside this directory was touched and no code was edited.

Files: `TERMINOLOGY.md` (glossary, inconsistencies, style guide), `TERMS.json` (concept to canonical term, variants, Chinese metadata, usage counts), `DECISIONS.json` (10 records), `ESCALATIONS.json` (3 open), `counts.mjs` (read-only; `node counts.mjs` rechecks TERMS.json counts; strict only while the combined LF sha256 matches, otherwise warns and exits 0; `--stamp` rewrites TERMS.json.inputs only).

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

Combined hash of all 162 scanned backend/src + frontend/src files: `dcc2c852849945f885687361017741b70b23bc55416bd0c9d63451603a26b927` (recipe in TERMS.json.inputs).

Commands and outputs (read-only; no git):
- `grep -rIo -F <term> backend/src frontend/src` for about 120 term variants (counts in TERMS.json).
- `node counts.mjs --stamp` printed `stamped 162 dcc2c852...`; `node counts.mjs` printed `OK: 42 concepts, 162 files, counts match.`

Self-reported model id (quoted from my system prompt): "You are powered by the model named Sonnet 5.5. The exact model ID is claude-sonnet-5-5."

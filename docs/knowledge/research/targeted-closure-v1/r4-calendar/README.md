# R4 calendar convention closure (targeted-closure-v1)

Scope: NO_NEW_EVIDENCE covers only the T1 and V1 text layers and committed repo files. The r2-tuhoa/ manuals (Thiên Lương; Hoàng Thường and Hàm Chương) were not searched; this is an open follow-up, not a finding.

Files: [FINDINGS.json](FINDINGS.json), [R4_CALENDAR.md](R4_CALENDAR.md), [ESCALATIONS.json](ESCALATIONS.json) (empty). Outcome: `NO_NEW_EVIDENCE` for all four conventions; inherited outcomes stand.

## Evidence receipt

Model id (from the worker's own system prompt): claude-sonnet-5-5 (Sonnet 5.5).

Inputs (LF sha256):
- T1 text layer `tb_pypdf_regenerated.txt` (located in the session scratchpad, not copied): 38b8908746b8e705d3d77e450d36b3730ba7b0abbfd3eab03d581267ceadb74c
- V1 text layer `vtl.u.txt` (located only): 7997916751e05ef60cdbc45a7243f38dfa9209c40304f4774d25ee2969bd6752
- docs/tuvi/DOMAIN_KNOWLEDGE.md: 59b976c6380d0d71fcf8ead7b23a37722f9c3f218d575a3aa6a688b1dedaaf6b
- docs/tuvi/TU_VI_SCHOOL_VARIANTS.md: 4c8d7b613f5d82073e0ee7ae59310f759bb6cf39855e5ab45cced1dbbaf0de7f
- docs/tuvi/GOLDEN_TEST_REFERENCE.md: fd6a59b6474fe67eceff003f883e31aad7459af03ba760cbc8ba8f2cb1d99247
- backend/src/engine/lunar.js: b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc
- backend/src/engine/hourBranch.js: c9e4c30c2939c64bdab3a98d378200f2be8ecbf801bb33446a74fc262827d625
- Inherited A9 files read (not re-hashed here): a9-fortune/FORTUNE_CONVENTIONS.md, DECISIONS.json, ESCALATIONS.json.

Commands: case-insensitive `grep -n -c` / `grep -n` for the terms listed in R4_CALENDAR.md over the two text layers; `sed -n` for context lines (read only, no text copied); `sha256sum` of CR-stripped files. No git commands, no code edits, no web access.

Outputs: the four files in this directory.

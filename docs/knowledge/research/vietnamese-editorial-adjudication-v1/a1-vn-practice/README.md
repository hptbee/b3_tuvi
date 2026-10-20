# A1: Vietnamese Tử Vi practice and profile baseline

Packet `vietnamese-editorial-adjudication-v1`, worker A1. Scope: decide whether the existing calculation convention `vn-tam-hop-default` should remain the default, compare it with the documented alternatives, and separate textual support from product convention from undocumented behaviour.

## Files

| File | Content |
| --- | --- |
| [PROFILE_BASELINE.md](PROFILE_BASELINE.md) | Recommendation, comparison matrix (23 dimensions), evidence classes, measured runtime facts, opt-in vs research-only list |
| [DECISIONS.json](DECISIONS.json) | 14 records `A1-R01..R14` in the CONTRACT fields, `dispositions: []` (A1 has no backlog rows) |
| [ESCALATIONS.json](ESCALATIONS.json) | 4 items, all left unresolved |

## Result in one paragraph

Keep `vn-tam-hop-default` (`AI_RECOMMENDED_FOR_VN_PROFILE`, `MULTIPLE_VALID_PROFILES`, MEDIUM). It is a documented Vietnamese product convention, textually supported to secondary witnesses for the 14-star rings, the Mệnh/Thân/cục chain and the Tứ Hóa table, resting on website curricula for most supporting stars, undocumented for Tuần/Triệt, brightness, the minor-star set and the time conventions, and in conflict for four cell groups. Only 2 of its 9 profile keys change any chart. Alternatives (Trung Châu, Thiên Lương, Phi Tinh) stay research-only; `menhChi` and `Nhâm = Dậu` stay internal opt-in.

## Limits

- Read-only research. No code, data table, frozen file, `backend/src/http/` or `tuHoaMap.json` / `starStatus.json` edit. No git command was run.
- No T1, V1 or H1 text appears or was read. Vietnamese manuals are cited by locator already present in the repo.
- No new web research; no external URL was fetched. Every fact comes from repo files.
- Measurements come from throwaway scripts in the scratchpad (not committed): `m.mjs` (variant diffs) and `c.mjs` (distinct star names). The check reads `backend/`; it is drift-guarded by the LF hashes below. If either `tuviRules.mjs` or `schoolProfile.js` has a different LF sha256, the counts in R02, R08, R09, R13 must be re-measured.
- Rights stay `UNKNOWN`. No legal conclusion. A source match is not expert verification.

## Evidence receipt

Model id the worker runs as, quoted from its own system prompt (self-reported): **`claude-sonnet-5-5`** ("You are powered by the model named Sonnet 5.5. The exact model ID is claude-sonnet-5-5.").

Inputs (path, sha256 of LF-normalised content; computed with `tr -d '\r' | sha256sum`):

| Path | sha256 (LF) |
| --- | --- |
| docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md | `896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0` |
| docs/tuvi/TU_VI_SCHOOL_VARIANTS.md | `a84e8881102bd7d659d45b256f45e004316b158c3d548065b71313d70039193e` |
| ↳ drift note | The Lead later edited this file (note on descriptive keys). Current LF sha256 `7e5b3f177c7dbd34bc36c3e1543a759624e98cc75245ed20df94d6c680de624b`. A1 read the version hashed above. |
| docs/tuvi/TU_VI_SOURCE_REGISTRY.md | `ef70b015b6d7e898955e8da27faf5f4b79a15d2a505949c7bd3ab062dd1787ea` |
| docs/tuvi/MODERN_MAJOR_PROFILE.md | `04fb573bf3b6fb8af4392728f95aefe21e7a43066250308d04ad6dc8b5cb7566` |
| docs/tuvi/MODERN_MINOR_PROFILE.md | `be03a83284122fda8c7bcaba539fe59a8dd2c868bb620d01739a196b8adb5d32` |
| docs/knowledge/schools.json | `b1cbabc3a87195073ed6ae3c5b4d1116f68d92824d32148c92336c8d3dc483ce` |
| docs/knowledge/sources.json | `15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671` |
| docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md (skimmed) | `d4be5a8a9b0ef78a70bab94fe1468718be2b6b711979c4d189d381aa1ad1f20f` |
| docs/planning/ROADMAP_SPRINT_9_14.md | `84288cf7456e383a6f6134084671b1899a0d2a25c4b4f49d689fe9efe80aa682` |
| backend/src/engine/schoolProfile.js | `a828a2a63abd5ffb9b17fb84b07e5a339510205a4be41eab44fa763f76be6890` |
| backend/src/engine/tuviRules.mjs | `99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1` |
| backend/src/data/tuHoaMap.json | `9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494` |
| backend/src/data/starStatus.json | `2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f` |
| backend/src/data/placementReference.json | `b2f60cd2fd25fc42114e12650cdbffb8a428c21f1dc6b4f18685244e0f0c0576` |
| backend/src/data/khoiMap.json | `4f8aca679c2fb977a64dad35e64a348815a7f68918482a6ec0e14c0a6ead96e7` |
| backend/src/data/vietMap.json | `f8a2727d255a3a5bb7a481bf698001819cd5660553adeba6ee351e3e4d4f0b26` |
| docs/knowledge/research/vietnamese-source-verification/README.md | `751e489b4d5369cf022175e8cb37c77aa57867dd448b41f2434be1f333845cfa` |
| docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json | `144efdc1809b83f8d12f2530f82c304a0916105afa4d6914bfdbb01b0b1b1a4b` |
| docs/knowledge/research/evidence-integration/STRUCTURAL_PLACEMENT_VERIFICATION.md | `fe94c47fe43050fcc44babf336c19d98805b0060423be36bc715385990fa34ee` |
| docs/knowledge/research/full-knowledge-audit/SUPPORTING_STAR_AUDIT.md | `76dc7a5b5cc07dc496d8a444a97dd6d88f3c0359ebe7ae018bf10a3949c57007` |
| docs/knowledge/research/fortune/modern-decadal/derived/bounded-source-context.txt | `79d04f5ffd791af967d94212a939863f81c378aff8ae58e5fc4f7cf67cec9ff8` |
| docs/knowledge/research/fortune/modern-decadal-mutagen/raw/src/data/heavenlyStems.ts | `f50a96b4fda42f834b2ff7aea36533a38bd5bcee94b74d5ecc1deb22ee07279c` |

Also read, not hashed: docs/knowledge/research/full-knowledge-audit/INTERPRETATION_METHOD_AUDIT.md (line 10), TERMINOLOGY_STANDARD.md, docs/tuvi/PILOT_RULE_SOURCE_COMPARISON.md (header and Tuần/Triệt lines), docs/engineering/KNOWLEDGE_INTEGRATION_STATUS.md (lines 40-70).

Commands and outputs (Git Bash, Node 22):

```bash
node m.mjs   # scratchpad; imports calculateTuVi read-only; 172,800 inputs
# vanTinhNham_dau: 17280 differ (goodStars only); chuMenhBy_menhChi: 146400 differ (chuMenh only); unwired_all: 0 differ
node c.mjs   # distinct star names over the grid
# 14 major, 48 good-list, 35 bad-list names (83 total)
tr -d '\r' <file | sha256sum   # hashes above
```

Table comparison, A1 reading: the ten rows of `tuHoaMap.json` equal the ten `mutagen` arrays in the pinned iztro `heavenlyStems.ts` (Giáp Liêm Phá Vũ Dương through Quý Phá Cự Âm Tham); 40 of 40 cells. This was a manual comparison, not a script.

Post-review fixes (Lead V2-06, V4-07, V4-04, V4-10): Tuần/Triệt, Hỏa/Linh start and Khôi/Việt Canh reclassified TEXTUALLY_SUPPORTED with Quanshu cross-references (AI-read Ming, one Qing family); confidence bases added to R05, R07, R10, R12, R14; `statesScope` added to R08, R10, R11, R13, R14. Additional files cited (not hashed): w1_juan3_K.txt, ws2-1963110.txt, w1_frames_75_76R_B.txt, knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md.

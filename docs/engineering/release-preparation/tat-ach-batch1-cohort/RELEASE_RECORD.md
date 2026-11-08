# Tật Ách batch 1: release record

**Merging this PR publishes** the four RELEASED units below (OD-REL-02). This record adopts no owner or domain decision. It claims neither source authentication nor rights clearance. Every reading is a traditional symbolic image, never a medical prediction.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:tu_vi:tat_ach:1` | `v3u-UDI6dHVfdmk6dGF0X2FjaDox` | J2:665 紫微災少 | favourable | **RELEASED** | `1ebf5602c10670962a6a2c88b32952188bdc6fcd420f4f28104a540629a5e519` |
| `P2:thien_phu:tat_ach:1` | `v3u-UDI6dGhpZW5fcGh1OnRhdF9hY2g6MQ` | J2:671 天府災少臨災有救 | favourable | **WITHHELD** (AI_REJECTED) | `761d4cbf664e0d2b445b0e84e9e685e93050b31ee5aa62dd279f14405a7aaf5f` |
| `P2:thien_tuong:tat_ach:1` | `v3u-UDI6dGhpZW5fdHVvbmc6dGF0X2FjaDox` | J2:675 天相災少面皮黃腫血氣之疾 | mixed | **RELEASED** | `94da3b2f08882c0dfe6dba8764f790534c8490a37cd72bcbed41e73f22fe59f7` |
| `P2:that_sat:tat_ach:1` | `v3u-UDI6dGhhdF9zYXQ6dGF0X2FjaDox` | J2:676 七殺幼年多災，長主痔疾 | unfavourable | **RELEASED** | `0e6e8235dfe64b157e77025e9e9a4de16c5c9c301deb23525368ed5837db4f3e` |
| `P2:pha_quan:tat_ach:1` | `v3u-UDI6cGhhX3F1YW46dGF0X2FjaDox` | J2:677 破軍幼年瘡癩濃血羸黃 | unfavourable | **RELEASED** | `f4100f067ab11dfe6ca8c3244bf14f1cdf4dd6ada4566e73eb21a549d015defe` |

The artifact gains five candidates (101 to 106) and four RELEASED records (88 to 92). Every earlier RELEASED digest is unchanged. Encoding and the cells not taken: `docs/knowledge/research/v3-p2-tat-ach-units/README.md`.

## Review history

Each review ran in a fresh Claude Code subagent (profile `claude-opus-editorial`, model `claude-opus-5-5`) that read only `bundle.json` (from `prepare-ai-review.mjs --library v3`) and `policy.md` (a copy of `INTERPRETATION_EDITORIAL_POLICY.md`). One review round per record.

| Record | Decision | Reviewer agent | Note |
| --- | --- | --- | --- |
| Tử Vi :1 | approved | `ae7206bdc79ff9923` | |
| Thiên Phủ :1 | **rejected** | `a134099deb6794081` | MEDIUM: 瘋疾 rendered "bệnh phong" reads as leprosy |
| Thiên Tướng :1 | approved | `a0c3419f6dd7a94ee` | |
| Thất Sát :1 | approved | `a2831dc52f2ccf5ed` | |
| Phá Quân :1 | approved | `aa63a8131a9f734f6` | |

**Reformatting disclosure.** The first reports of Thiên Tướng, Thất Sát, Phá Quân and Thiên Phủ were refused by `record-ai-review.mjs` as `AI_REPORT_MALFORMED` (findings keyed `note` instead of `text`). The same reviewer re-emitted each report with the field renamed; decisions and reviewed digests did not change.

**Thiên Phủ :1 stays WITHHELD.** Its rejected digest is never re-run. A fix goes only through the next free REVISIONS-n successor on the integration branch, with a fresh review.

**Independence.** A fresh subagent of the authoring session is not a separate, non-authoring session. The owner decides at merge whether it counts under RELEASE_GOVERNANCE_V2 §3.

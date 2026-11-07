# Tài Bạch batch 5 (Thiên Phủ solo opening): release record

**Status.** Branch `chinhtinh/tai-bach`, PR to `feature/chinhtinh`. **Merging publishes** the unit below (OD-REL-02). This record adopts no owner or domain decision and claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_phu:tai_bach:2` | `v3u-UDI6dGhpZW5fcGh1OnRhaV9iYWNoOjI` | J2:643 天府富足 (qualifier 見羊陀火鈴空劫有成敗 as exclusion) | favourable | **RELEASED** | `a6a9315c88dbeb8d3b666b6227d275f03248cc708f606fe99234959c2ac64be4` |

**Why only one unit.** Of the five NOT AUTHORED configurations, four carry a grade-keyed adverse clause in a host or co-host entry (Liêm Trinh 陷宮先難後易, Thái Âm 陷宮成敗不聚, Tham Lang 陷地貧窮, Thiên Lương 陷宮辛勤求財度日), so they stay UNRESOLVED until D-1. No other clause became servable under D-8 S1/S2 (see `docs/knowledge/research/v3-p2-tai-bach-decisions/STATUS-2.md`). The 2–5 unit batch size could not be met without padding.

**D-8 basis.** The only D-8 dependency is the bare 見 zone, B3-ADJ-v1-016 (D8-REG, adopted S1). The positive result is convention-free APPLIES (host malefic present or absent, both forms agree); opposite-only malefic gives APPLIES_UNDER_CONVENTION and is not served. S3 is not used.

## Review history (one round; not rejected; one malformed-report resubmission disclosed)
| Record | Decision | Findings | Reviewer agent | Report sha256 | reviewedAt |
| --- | --- | --- | --- | --- | --- |
| Thiên Phủ :2 | approved | 2 LOW, 6 INFO | `a106964b1b27ac78f` | `440fdd91a18db825d3491b627ac030eb563bf752ebdb327d47cb48426ec33f32` | 2026-11-07T11:36:22Z |

- Fresh Opus subagent (profile `claude-opus-editorial`, model `claude-opus-5-5`) given only `bundle.json` and `policy.md`.
- Its first `report.json` was refused by `record-ai-review.mjs` as AI_REPORT_MALFORMED (findings used keys `field`/`note`). The same reviewer was asked to rename those keys to `locator`/`text` without changing its assessment; the decision, verdicts and wording are unchanged. No request ids were captured. Independence (subagent of the authoring session) is for the owner to judge under RELEASE_GOVERNANCE_V2 §3.
- Open LOW findings (not revised): the paragraph frames the solo scope (a B3 SCOPE-1 convention) as part of the source's statement; `exclusionVi` numbering lacks a "(3)".

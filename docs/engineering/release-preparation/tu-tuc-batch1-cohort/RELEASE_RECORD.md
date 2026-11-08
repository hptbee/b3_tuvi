# Tử Tức and Phụ Mẫu batch 1: release record

Branch `chinhtinh/h5-releases`, base `feature/chinhtinh` (stacked on `chinhtinh/h5-decision`, #458). **Merging publishes** the nine units below. Basis: owner decision OD-H5-SCOPE-01 (T-D / P-D, given in chat 2026-11-08, recorded by an AI agent, not pinned). Every record carries the code-owned attributed section notice in `relationNoticeVi` (`sectionScopeNotices.js`); without it the record is malformed. No predicate weakened; no source authentication or rights clearance claimed. J2:604 not ruled.

| Unit | Clause | Polarity | Outcome | Digest | Reviewer agent |
| --- | --- | --- | --- | --- | --- |
| `P2:vu_khuc:tu_tuc:1` | J2:609 貪狼晚招二子 | neutral | RELEASED | `272899f6…433d` | `ab4d8abcf12c57632` |
| `P2:liem_trinh:tu_tuc:1` | J2:612 天府同主貴子三人 | favourable | RELEASED | `b197e472…ca7c` | `a88ca8f7270c55e83` |
| `P2:thien_phu:tu_tuc:1` | J2:613 武曲同二人 | neutral | RELEASED | `a760081b…932a` | `aa0ef18fb2e035f7f` |
| `P2:cu_mon:tu_tuc:1` | J2:617 天機同一人 | neutral | RELEASED | `bca52482…c289` | `a9bf5cf60829f34b4` |
| `P2:thien_luong:tu_tuc:1` | J2:620 天機同有二人 | neutral | RELEASED | `1fd1fc71…6bc9` | `a359fef1b5abd7b39` |
| `P2:tu_vi:phu_mau:1` | J2:819 天相同無刑 | favourable | RELEASED | `e01e7389…ddce` | `a262e4f76883530af` |
| `P2:liem_trinh:phu_mau:1` | J2:826 天府同免刑 | favourable | RELEASED | `93baf081…a9e` | `a5d8b825d51ce6430` |
| `P2:thien_phu:phu_mau:1` | J2:827 紫微同亦無刑 | favourable | RELEASED | `8612976d…07e5` | `a71c75d75f83cde43` |
| `P2:thien_tuong:phu_mau:1` | J2:831 紫微同無刑克 | favourable | RELEASED | `2a7e3837…625c` | `ab076823293f904e6` |

Reviews: one round each, all approved, none rejected or re-run. Fresh Claude Code subagents (profile `claude-opus-editorial`, model `claude-opus-5-5`), each given only `bundle.json` and `policy.md` in its own scratchpad directory. A subagent of the authoring session is not a separate session; the owner judges at merge whether that satisfies RELEASE_GOVERNANCE_V2 §3.

Open LOW findings (not revised): five Tử Tức reviewers noted internal lineage labels cite J2:621/625 for 左輔/祿存 (actually J2:623/627; the CO-1 line list should be J2:623-630). Public text and predicates are unaffected. One reviewer flagged "Tả Phù" spelling (project-wide name); one flagged a free gloss of 祖重拜. A fix needs a REVISIONS successor and fresh review.

Not authored: Tử Vi (supporting-star condition 加左右昌曲 ambiguous), Thiên Cơ (J2:607 巨門一人 already Ref001 `P2:thien_co:tu_tuc:3`), Thái Dương / Thiên Đồng / Thái Âm Tử Tức (grade-keyed adverse 陷 clauses, D-1), Tham Lang Tử Tức (adverse opening 早有刑克), Phụ Mẫu Thiên Đồng (co-host 無殺 undefined), Cự Môn (陷地 opening, D-1), Phá Quân (reciprocal 早克 conflict), Thái Âm (already Ref001 cohort).

# Phúc Đức batch 1: release record

Branch `chinhtinh/phuc-duc`, base `feature/chinhtinh`. **Merging this PR publishes** the four units below. It adopts no owner or domain decision and claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_co:phuc_duc:1` | `v3u-UDI6dGhpZW5fY286cGh1Y19kdWM6MQ` | J2:791 天梁同享福 | favourable | RELEASED | `b88b75f42574f874999d0536a04274e9589076c9cc58c3bb5e80e2fb548f09c5` |
| `P2:thien_dong:phuc_duc:1` | `v3u-UDI6dGhpZW5fZG9uZzpwaHVjX2R1Yzox` | J2:796 天梁同清閑快樂 | favourable | RELEASED | `e3589366a7268e1f94dcffdab691ef130b1480c022e437a5e4fe7d5395587266` |
| `P2:thien_dong:phuc_duc:2` | `v3u-UDI6dGhpZW5fZG9uZzpwaHVjX2R1Yzoy` | J2:796 太陰同享福 | favourable | RELEASED | `cfe6f5c2ef9cc51b9e4370d7256beffaca1a58301cb0fedf0a670f131a0f6623` |
| `P2:thai_am:phuc_duc:1` | `v3u-UDI6dGhhaV9hbTpwaHVjX2R1Yzox` | J2:799 天同同安靜無憂 | favourable | RELEASED | `d1b1a6b6582efa9cd22f86422714e1803896026410401763b7553afc25ad1f62` |

Encoding: `docs/knowledge/research/v3-p2-phuc-duc-units` (H4 CO-1 supporting-star arms J2:806-814). New engineering: palace-family registration (`backend/scripts/registerPalaceUnits.mjs`, `palace-registry-pins.v1.json`, `p2Palaces.js`, compiler wave 5 in `p2Encoding.js`, executor in `v3Execution.js`). No earlier unit, digest or review changed.

## Reviews (one round each, none rejected or re-run)

Fresh Claude Code subagents (profile `claude-opus-editorial`, model `claude-opus-5-5`), each given only `bundle.json` and `policy.md` (docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md) in its own scratchpad directory. A fresh subagent of the authoring session is not a separate session; the owner decides at merge whether it satisfies RELEASE_GOVERNANCE_V2 §3.

| Record | Decision | Reviewer agent | reviewedAt |
| --- | --- | --- | --- |
| Thiên Cơ :1 | approved (3 LOW) | `aeacbf73254a9208c` | 2026-11-07T12:12:23Z |
| Thiên Đồng :1 | approved (1 LOW) | `ad092f8f551369f6b` | 2026-11-07T12:04:42Z |
| Thiên Đồng :2 | approved (2 LOW) | `acda8314d6925034a` | 2026-11-07T12:09:17Z |
| Thái Âm :1 | approved (2 LOW) | `a9758b247bec6afd6` | 2026-11-07T12:04:40Z |

Disclosure: reviewer `aeacbf73254a9208c` also wrote and deleted two temporary dump files (o.txt, o2.txt) in its review directory. Open LOW findings, not revised: the Văn Xương exclusion wording omits the 陷 qualifier (subsumed where a malefic is present); EX-1 PAIR_LEVEL alternative not stated publicly (fails closed); Hỏa/Linh arms ignore the 加吉星 mitigation (fails closed); "hưởng phúc, tức được hưởng phúc" redundant; Tý/Ngọ note is general chart knowledge.

## Not touched (report only)

Released `P2:tham_lang:phuc_duc:3` (紫微同晚年快樂) has `exclusion: null`. The co-host Tử Vi entry carries J2:790 加羊陀鈴空劫福薄 (mid-entry), and the supporting-star arms J2:806-814 are absent too. Verified, not modified; needs a Lead/owner decision.

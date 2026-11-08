# Phúc Đức batch 2: release record

Branch `chinhtinh/phuc-duc-2`, base `feature/chinhtinh`. **Merging this PR publishes** the four units below. It adopts no owner or domain decision and claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:tu_vi:phuc_duc:1` | `v3u-UDI6dHVfdmk6cGh1Y19kdWM6MQ` | J2:790 破軍同勞心費力不安 | unfavourable | RELEASED | `847098e10b3a229f233088293d3bec76b16afa0300ffc89ca30b7798df8b76e4` |
| `P2:cu_mon:phuc_duc:1` | `v3u-UDI6Y3VfbW9uOnBodWNfZHVjOjE` | J2:801 天機同心忙不安 | unfavourable | RELEASED | `70f5c007c2db305b31eeb2a4f1994cf7e7383a77a52835b53b9a1caceaef88ce` |
| `P2:thien_tuong:phuc_duc:1` | `v3u-UDI6dGhpZW5fdHVvbmc6cGh1Y19kdWM6MQ` | J2:802 紫微同快樂 | favourable | RELEASED | `0b17e84c0d98e49917c8db1ce3833da52a0d7a32d1d2029cc3a062dc457ab3cd` |
| `P2:pha_quan:phuc_duc:1` | `v3u-UDI6cGhhX3F1YW46cGh1Y19kdWM6MQ` | J2:805 廉貞同辛勤 | unfavourable | RELEASED | `c9a3a99f734a0f7ad944a2ebe37873911a567f0ec229cd1442fb3f399d417fb7` |

Encoding: `docs/knowledge/research/v3-p2-phuc-duc-units-2` (new family `phucduc2` in `backend/scripts/registerPalaceUnits.mjs`). No earlier unit, digest or review changed.

## Reviews (one round each, none rejected)

Fresh Claude Code subagents (profile `claude-opus-editorial`, model `claude-opus-5-5`), each given only `bundle.json` and `policy.md` in its own scratchpad directory. A fresh subagent of the authoring session is not a separate session; the owner decides at merge whether it satisfies RELEASE_GOVERNANCE_V2 §3.

| Record | Decision | Reviewer agent | reviewedAt |
| --- | --- | --- | --- |
| Tử Vi :1 | approved (2 LOW) | `a5d6d00012112999b` | 2026-11-08T04:27:09Z |
| Cự Môn :1 | approved (INFO only) | `aea45aca1884cc4e1` | 2026-11-08T04:27:04Z |
| Thiên Tướng :1 | approved (1 LOW) | `ab36ecb1d79de3e5e` | 2026-11-08T04:25:22Z |
| Phá Quân :1 | approved (1 LOW) | `a6750d8bb2f97c07f` | 2026-11-08T04:26:43Z |

Disclosure: three first reports were refused by `record-ai-review.mjs` as AI_REPORT_MALFORMED (finding key `detail`/`message`/`note` instead of `text`); the same reviewer re-emitted the unchanged review with the key renamed. No content, decision or digest changed. A pre-review draft caution sentence tripped the regression gate (REGRESSION_PREDICTION) and was reworded before any review. Open LOW findings: opposite-palace suppression relies on the UNRESOLVED alternative (confirmed by the opposite_only_malefic witnesses, APPLIES_UNDER_CONVENTION, never served); Tử Vi tail omits 火 (wider six-star set used, conservative); Tử Vi :1 relation notice quotes the contrary J2:805 source clause in Hán-Việt.

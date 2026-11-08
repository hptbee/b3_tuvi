# Phu Thê batch 1: release record

Branch `chinhtinh/phu-the`, base `feature/chinhtinh`. **Merging this PR publishes** the four units below. It adopts no owner or domain decision and claims neither source authentication nor rights clearance. The released `P2:pha_quan:phu_the:*` units are untouched.

| Unit | Token | Clause | Polarity | Outcome | Digest |
| --- | --- | --- | --- | --- | --- |
| `P2:liem_trinh:phu_the:1` | `v3u-UDI6bGllbV90cmluaDpwaHVfdGhlOjE` | J2:583 七殺同亦刑，且欠和 | unfavourable | RELEASED | `8a68aca129aa45798a57ec5f0d6392849d7beaa35bf64cdc015a7cf6cffee0a3` |
| `P2:that_sat:phu_the:1` | `v3u-UDI6dGhhdF9zYXQ6cGh1X3RoZTox` | J2:590 廉貞主生離 | unfavourable | RELEASED | `8ead6b48d59d780a014c5d6a4be78287ca9f9818678f3c3299f1be1d50a12100` |
| `P2:thien_co:phu_the:1` | `v3u-UDI6dGhpZW5fY286cGh1X3RoZTox` | J2:578 天梁同宜年長 | neutral | RELEASED | `c5b0fe3b2a71c464bf66e1b877c8b6c940b5d15b4a5c65cbae775e0ffd86d88b` |
| `P2:thien_luong:phu_the:1` | `v3u-UDI6dGhpZW5fbHVvbmc6cGh1X3RoZTox` | J2:589 天機招美淑 | favourable | RELEASED | `74de262e354e3ae4a288b39039d6953888575fd91a46a807c0a14bae0e6e4a9b` |

Encoding: `docs/knowledge/research/v3-p2-phu-the-units`, family `phuthe1` in `palace-registry-pins.v1.json`, registered with the existing `registerPalaceUnits.mjs` route. H4 is met by the CO-1 supporting-star arms J2:592-597. Every arm fails closed (UNRESOLVED) when its star is in Phu Thê:
- Văn Xương: 陷地, grade (D-1).
- Văn Khúc: 忌星 (D-3), 相生.
- Lộc Tồn: 截路空亡, 相生.
- Kình Dương, Đà La, Hỏa Tinh, Linh Tinh: 入廟/陷地, grade (D-1).
- Tả Phù, Hữu Bật: 諧老. This arm applies only to the two adverse units, because 諧老 runs against them.

## Reviews (one verdict each, none rejected)

Each record was reviewed by a fresh Claude Code subagent (profile `claude-opus-editorial`, model `claude-opus-5-5`). Each was given only `bundle.json` and `policy.md` in its own scratchpad directory. Whether a fresh subagent of the authoring session satisfies RELEASE_GOVERNANCE_V2 §3 is for the owner to decide at merge.

| Record | Decision | Reviewer agent | reviewedAt |
| --- | --- | --- | --- |
| Liêm Trinh :1 | approved (1 LOW) | `ae7dd5ba43901e65b` | 2026-11-08T03:10:34Z |
| Thất Sát :1 | approved | `af7c8efa2a8c06cf5` | 2026-11-08T03:09:54Z |
| Thiên Cơ :1 | approved | `aab28406ca770146e` | 2026-11-08T03:10:56Z |
| Thiên Lương :1 | approved | `ac31880f0cdd1c33d` | 2026-11-08T03:13:00Z |

Disclosures:
- Liêm Trinh, Thất Sát and Thiên Cơ: the first emitted reports used the finding key `note` and were refused as AI_REPORT_MALFORMED. Each reviewer was asked to re-emit, and each re-emitted the same judgement with key `text`. The parent did not reformat any report.
- Thiên Lương: in its first pass the reviewer told the parent it had not actually read `policy.md`. It was asked to read the policy and re-judge. It did, and approved again. It was then asked to also read the bundle's `definition` field and fix the finding keys. The recorded report is that reviewer's final emission, and its provenanceEvidence states what it read.

## Not authored (dropped by the filters on re-check)

- Tham Lang pairs: 入廟 grade clause in the Tham Lang entry.
- Thiên Tướng + Vũ Khúc: grade clause 廉貞同入廟, and the Vũ Khúc 背 opening.
- Thái Âm pairs: 耗忌.
- Thiên Phủ pairs: 見 zone tail.
- Thiên Đồng pairs: 四殺 undefined.
- Thái Dương: 廟旺 grade, 遇耗.
- Tử Vi pairs: mid-entry tail.
- Cự Môn + Thiên Cơ / Thiên Đồng: deferred, since this PR takes one unit per new cell.

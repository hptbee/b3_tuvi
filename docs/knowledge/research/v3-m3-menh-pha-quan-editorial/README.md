# Phá Quân × Mệnh editorial candidates (cohort `menh-pha-quan-1`)

**Status:** release content input. Not a review, not a release and not an owner decision. Every record derived from this file stays `WITHHELD` until its own digest-bound review by a registered AI profile is recorded under [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md).

**Author:** an AI agent (Claude Code, `claude-opus-5-5`). Source authentication and rights stay `UNRESOLVED`.

## What it holds

[`candidates.authored.json`](candidates.authored.json) (`b3.v3-wave-editorial-candidates/1`) carries the reader-facing Vietnamese text for six verified, gate-closed M3 Mệnh Wave 1a units of Phá Quân ([MENH_14_STAR_COVERAGE_2026-11](../../../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3):

| Unit | J2 | Clause | Polarity |
| --- | ---: | --- | --- |
| `P2M3:pha_quan:menh:04a` | 367 | 喜紫微有威權 | favourable |
| `P2M3:pha_quan:menh:05` | 367 | 六癸甲生人，坐子午宮者位至三公 | favourable |
| `P2M3:pha_quan:menh:07` | 367 | 丙戊生人，命坐辰戌丑未，與紫微同垣或對居，富貴不小 | favourable |
| `P2M3:pha_quan:menh:10a` | 368 | 子午入廟 | neutral |
| `P2M3:pha_quan:menh:12` | 369 | 丙戊生人主困 | unfavourable |
| `P2M3:pha_quan:menh:14` | 370 | 甲庚丙生人不耐久 | unfavourable |

It holds only editorial text, the public anchors, the per-field source map and the cited spans. The encoding (condition, exclusion, conventions, alternatives, polarity, domains) is read unchanged from the frozen [Wave 1a units](../v3-m3-menh-wave1a-units/menh-wave1a-units.json), pinned by the same sha256 as the private Wave 1 registry.

## Not included

`P2M3:pha_quan:menh:20` (J2:377, favourable) is verified but is not in this cohort. Its zone (會, DSP-64) is an open owner question (OQ-ML1 under D-8). Under the host-zone reading its condition can never hold at Tý/Ngọ, because Tả Phù and Hữu Bật share a palace only at Sửu/Mùi, so it never evaluates to an unconditional `APPLIES`. Showing it as `APPLIES_UNDER_CONVENTION` would rule on DSP-64. The exclusion is an unresolved-reading reason (policy Rule F), not a polarity choice.

## How it is used

`backend/src/knowledge/v3Release/v3Inputs.js` pins this file and the units file by sha256 and derives one V3 publication record per unit. Any mismatch withholds the whole V3 library. A later wording change is a `revisions/REVISIONS-<n>.json` successor under the release governance, never an edit of this file.

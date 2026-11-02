# Thiên Phủ × Mệnh editorial candidates (cohort `menh-thien-phu-1`)

**Status:** release content input. Not a review, not a release and not an owner decision. Every record derived from this file stays `WITHHELD` until its own digest-bound review by a registered AI profile is recorded under [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md).

**Author:** an AI agent (Claude Code, `claude-opus-5-5`). Source authentication and rights stay `UNRESOLVED`.

## What it holds

[`candidates.authored.json`](candidates.authored.json) (`b3.v3-wave-editorial-candidates/1`) carries the reader-facing Vietnamese text for three verified, gate-closed M3 Mệnh Wave 2f units of Thiên Phủ, with no named co-host:

| Unit | J2 | Clause | Polarity |
| --- | ---: | --- | --- |
| `M3:menh:thien_phu:05` | 237 | 命坐寅午戌亥卯未，六己生人貴格 | favourable |
| `M3:menh:thien_phu:06a` | 237 | 若居巳酉丑宮，乙丙戊辛生人，文武財官格 | favourable |
| `M3:menh:thien_phu:06b` | 237 | 如亥卯未辰酉宮安命者，甲庚生人不貴，先大後小，有始無終 | unfavourable |

Where each unit is contested and therefore not served:

- `thien_phu:05`: male charts; Ngọ, Hợi, Mão and Mùi placements; and any chart with sát in the zone, Không/Kiếp in Mệnh or a live co-host clause.
- `thien_phu:06a`: charts with sát, or Không/Kiếp in Mệnh.
- `thien_phu:06b`: Thìn and Mùi placements, and female charts.

The other Thiên Phủ × Mệnh readings of J2, favourable and unfavourable, are named with their own conditions and are not served by these three records.

The encoding is read unchanged from the frozen [Wave 2f units](../v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json), pinned by the same sha256 as the private Wave 2 registry.

## Validation

`node docs/knowledge/research/v3-m3-menh-thien-phu-editorial/validate-editorial-cohort.mjs`; `validate-editorial-cohort.test.mjs` covers tampering. It grants no release.

## How it is used

`backend/src/knowledge/v3Release/v3Inputs.js` (`V3_WAVE_COHORTS`) pins this file and the units file by sha256. Any mismatch withholds the whole V3 library. Later wording is a `revisions/REVISIONS-<n>.json` successor, never an edit of this file.

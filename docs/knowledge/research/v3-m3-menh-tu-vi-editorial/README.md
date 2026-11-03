# Tử Vi × Mệnh editorial candidates (cohort `menh-tu-vi-1`)

**Status:** release content input. Not a review, not a release and not an owner decision. Every record derived from this file stays `WITHHELD` until its own digest-bound review by a registered AI profile is recorded under [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md).

**Author:** an AI agent (Claude Code, `claude-opus-5-5`). Source authentication and rights stay `UNRESOLVED`.

## What it holds

[`candidates.authored.json`](candidates.authored.json) (`b3.v3-wave-editorial-candidates/1`) carries the reader-facing Vietnamese text for two verified, gate-closed M3 Mệnh Wave 2f units of Tử Vi, both unfavourable:

| Unit | J2 | Clause | Co-hosts |
| --- | ---: | --- | --- |
| `M3:menh:tu_vi:09` | 128 | 壬癸生人不耐久 | none |
| `M3:menh:tu_vi:19b` | 138 | 若逢貪狼在卯酉，為臣失義不相應 | Tham Lang |

Where each unit is contested and therefore not served:

- `tu_vi:09` (Mệnh at Tý, Nhâm or Quý birth year): a male chart and a Quý chart evaluate CONTESTED against recorded live peers and are not served; the text says so.
- `tu_vi:19b` (male chart, Tử Vi and Tham Lang share Mệnh at Mão or Dậu): evaluated with its named co-host clause Tham Lang; a chart whose recorded live peers contest it is not served.

The other Tử Vi × Mệnh readings of J2, favourable and unfavourable, are named with their own conditions and are not served by these two records.

The encoding is read unchanged from the frozen [Wave 2f units](../v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json), pinned by the same sha256 as the private Wave 2 registry.

## Validation

`node docs/knowledge/research/v3-m3-menh-tu-vi-editorial/validate-editorial-cohort.mjs`; `validate-editorial-cohort.test.mjs` covers tampering. It grants no release.

## How it is used

`backend/src/knowledge/v3Release/v3Inputs.js` (`V3_WAVE_COHORTS`) pins this file and the units file by sha256. Any mismatch withholds the whole V3 library. Later wording is a `revisions/REVISIONS-<n>.json` successor, never an edit of this file.

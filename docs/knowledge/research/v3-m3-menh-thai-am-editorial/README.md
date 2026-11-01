# Thái Âm × Mệnh editorial candidates (cohort `menh-thai-am-1`)

**Status:** release content input. Not a review, not a release and not an owner decision. Every record derived from this file stays `WITHHELD` until its own digest-bound review by a registered AI profile is recorded under [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md).

**Author:** an AI agent (Claude Code, `claude-opus-5-5`). Source authentication and rights stay `UNRESOLVED`.

## What it holds

[`candidates.authored.json`](candidates.authored.json) (`b3.v3-wave-editorial-candidates/1`) carries the reader-facing Vietnamese text for the two verified, gate-closed M3 Mệnh Wave 2c units of Thái Âm ([MENH_14_STAR_COVERAGE_2026-11](../../../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3), both favourable:

| Unit | J2 | Clause |
| --- | ---: | --- |
| `M3:menh:thai_am:05a` | 254 | 最喜六壬戊生人，在亥卯未宮立命合局 |
| `M3:menh:thai_am:05b` | 254 | 乙庚戊生人居亥宮立命上格 |

`05a` at Mão meets the opposite table reading J2:256 (卯辰巳宮陷地，乙壬戊生人孤寡不耐久), a recorded live contradicting peer: such charts evaluate CONTESTED and are not served, and the text says so. A Mậu chart at Hợi matches both records, which are then served together. The other Thái Âm × Mệnh readings of J2:254–266, favourable and unfavourable, are named with their own conditions and are not served.

The encoding is read unchanged from the frozen [Wave 2c units](../v3-m3-menh-wave2c-units/wave2c-units.json), pinned by the same sha256 as the private Wave 2 registry.

## Validation

`node docs/knowledge/research/v3-m3-menh-thai-am-editorial/validate-editorial-cohort.mjs`; `validate-editorial-cohort.test.mjs` covers tampering. It grants no release.

## How it is used

`backend/src/knowledge/v3Release/v3Inputs.js` (`V3_WAVE_COHORTS`) pins this file and the units file by sha256. Any mismatch withholds the whole V3 library. Later wording is a `revisions/REVISIONS-<n>.json` successor, never an edit of this file.

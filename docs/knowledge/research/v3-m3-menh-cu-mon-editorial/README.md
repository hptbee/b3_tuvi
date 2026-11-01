# Cự Môn × Mệnh editorial candidates (cohort `menh-cu-mon-1`)

**Status:** release content input. Not a review, not a release and not an owner decision. Every record derived from this file stays `WITHHELD` until its own digest-bound review by a registered AI profile is recorded under [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md).

**Author:** an AI agent (Claude Code, `claude-opus-5-5`). Source authentication and rights stay `UNRESOLVED`.

## What it holds

[`candidates.authored.json`](candidates.authored.json) (`b3.v3-wave-editorial-candidates/1`) carries the reader-facing Vietnamese text for the three verified, gate-closed M3 Mệnh Wave 1b units of Cự Môn ([MENH_14_STAR_COVERAGE_2026-11](../../../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3), all unfavourable:

| Unit | J2 | Clause |
| --- | ---: | --- |
| `M3:menh:cu_mon:04` | 292 | 六庚六丁生人，辰戌安命卻不富貴 |
| `M3:menh:cu_mon:05` | 292 | 子午宮安命，丙戊生人孤寡夭折 |
| `M3:menh:cu_mon:06` | 292 | 六甲生人居卯宮雖入廟，與擎羊同度破局平常論 |

They are the whole verified set of the cell; no polarity selection is made. `05` (孤寡夭折) is rendered at full strength as the book's traditional image, with the policy's no-prediction caution (Rule G); it is neither softened nor stated as a prediction. The other Cự Môn × Mệnh readings of J2:292–306, favourable and unfavourable, are named in each relation notice with their own conditions and are not served; where one runs against a record on the same charts and the book gives no precedence, the notice says so.

The encoding (condition, exclusion, polarity, domains) is read unchanged from the frozen [Wave 1b units](../v3-m3-menh-wave1b-units/wave1b-units.json), pinned by the same sha256 as the private Wave 1 registry.

## Validation

`node docs/knowledge/research/v3-m3-menh-cu-mon-editorial/validate-editorial-cohort.mjs` re-verifies every cited span, full-file pin, the units pin, each per-field sentence digest and each candidate's own clause line; `validate-editorial-cohort.test.mjs` covers tampering. It grants no release.

## How it is used

`backend/src/knowledge/v3Release/v3Inputs.js` (`V3_WAVE_COHORTS`) pins this file and the units file by sha256. Any mismatch withholds the whole V3 library. Later wording is a `revisions/REVISIONS-<n>.json` successor, never an edit of this file.

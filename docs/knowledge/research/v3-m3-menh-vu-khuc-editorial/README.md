# Vũ Khúc × Mệnh editorial candidates (cohort `menh-vu-khuc-1`)

**Status:** release content input. Not a review, not a release and not an owner decision. Every record derived from this file stays `WITHHELD` until its own digest-bound review by a registered AI profile is recorded under [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md).

**Author:** an AI agent (Claude Code, `claude-opus-5-5`). Source authentication and rights stay `UNRESOLVED`.

## What it holds

[`candidates.authored.json`](candidates.authored.json) (`b3.v3-wave-editorial-candidates/1`) carries the reader-facing Vietnamese text for the two verified, gate-closed M3 Mệnh Wave 1a units of Vũ Khúc ([MENH_14_STAR_COVERAGE_2026-11](../../../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3):

| Unit | J2 | Clause | Polarity |
| --- | ---: | --- | --- |
| `P2M3:vu_khuc:menh:03a` | 183 | 最喜甲己生人福厚 | favourable |
| `P2M3:vu_khuc:menh:04a` | 183 | 會貪遇火化吉為上格 | favourable |

These are the whole verified set of the cell; the cell has no verified unfavourable unit, so no polarity selection is made. The other Vũ Khúc × Mệnh units are blocked by open decisions or research and are only named, without being served, in each record's relation notice (Rule E): the male-chart adverse verse (J2:192), the fallen-seat adverse clause (J2:183) and the female-chart contrary verse (J2:195), which is a live contradicting peer on female charts, so neither unit is served there.

It holds only editorial text, the public anchors, the per-field source map and the cited spans. The encoding (condition, exclusion, conventions, alternatives, polarity, domains) is read unchanged from the frozen [Wave 1a units](../v3-m3-menh-wave1a-units/menh-wave1a-units.json), pinned by the same sha256 as the private Wave 1 registry.

## Serving limits that follow from the encoding

- `04a` names a meeting zone (會/遇, DSP-64). Only the host-palace case, where every recorded zone reading agrees, evaluates to an unconditional `APPLIES`; any other meeting is convention-dependent and is not served.
- `04a` carries the next clause (丙丁庚辛壬癸中格斷) as its EX-1 tail exclusion. For those six stems the record is not served; because the exclusion is itself a convention, the result is reported as undetermined, not as a settled negative.

## Validation

`node docs/knowledge/research/v3-m3-menh-vu-khuc-editorial/validate-editorial-cohort.mjs` re-verifies every cited span, full-file pin, the units pin, each per-field sentence digest and that each candidate cites its own READY unit's clause line; `validate-editorial-cohort.test.mjs` covers tampering. It is a research check and grants no release.

## How it is used

`backend/src/knowledge/v3Release/v3Inputs.js` (`V3_WAVE_COHORTS`) pins this file and the units file by sha256 and derives one V3 publication record per unit. Any mismatch withholds the whole V3 library. A later wording change is a `revisions/REVISIONS-<n>.json` successor under the release governance, never an edit of this file.

# Liêm Trinh × Mệnh editorial candidates (cohort `menh-liem-trinh-1`)

**Status:** release content input. Not a review, not a release and not an owner decision. Every record derived from this file stays `WITHHELD` until its own digest-bound review by a registered AI profile is recorded under [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md).

**Author:** an AI agent (Claude Code, `claude-opus-5-5`). Source authentication and rights stay `UNRESOLVED`.

## What it holds

[`candidates.authored.json`](candidates.authored.json) (`b3.v3-wave-editorial-candidates/1`) carries the reader-facing Vietnamese text for the two verified, gate-closed M3 Mệnh Wave 2b units of Liêm Trinh ([MENH_14_STAR_COVERAGE_2026-11](../../../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3):

| Unit | J2 | Clause | Polarity |
| --- | ---: | --- | --- |
| `M3:menh:liem_trinh:08a` | 219 | 六甲生人命坐寅申者上格 | favourable |
| `M3:menh:liem_trinh:09` | 219 | 六丙生人命坐子午卯酉，橫發橫破不耐久 | mixed |

**The co-live mitigation (research note on PR #350).** At Tý/Ngọ Liêm Trinh always shares the palace with Thiên Tướng, so `15b` (此星最喜天相同宮能化其惡) is live with `09` on every Tý/Ngọ Bính chart, and no relation records it. `09`'s text discloses this: the book says Thiên Tướng transforms Liêm Trinh's 惡, it does not say whether 橫發橫破不耐久 is covered, and the sentence may be limited to the 僧道 clause before it. The reading is served as the book records it, with no conclusion either way. A reviewed relation successor (LIVE_PEER, UNRESOLVED) remains the research recommendation; this packet does not encode one.

The other Liêm Trinh × Mệnh readings of J2:219–232 and the co-host lines (J2:312/314, J2:367/370) are named with their own conditions and are not served. The encoding is read unchanged from the frozen [Wave 2b units](../v3-m3-menh-wave2b-units/wave2b-units.json), pinned by the same sha256 as the private Wave 2 registry.

## Validation

`node docs/knowledge/research/v3-m3-menh-liem-trinh-editorial/validate-editorial-cohort.mjs`; `validate-editorial-cohort.test.mjs` covers tampering. It grants no release.

## How it is used

`backend/src/knowledge/v3Release/v3Inputs.js` (`V3_WAVE_COHORTS`) pins this file and the units file by sha256. Any mismatch withholds the whole V3 library. Later wording is a `revisions/REVISIONS-<n>.json` successor, never an edit of this file.

# Thiên Tướng × Mệnh editorial candidate (cohort `menh-thien-tuong-1`)

**Status:** release content input. Not a review, not a release and not an owner decision. The record derived from this file stays `WITHHELD` until its own digest-bound review by a registered AI profile is recorded under [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md).

**Author:** an AI agent (Claude Code, `claude-opus-5-5`). Source authentication and rights stay `UNRESOLVED`.

## What it holds

[`candidates.authored.json`](candidates.authored.json) (`b3.v3-wave-editorial-candidates/1`) carries the reader-facing Vietnamese text for the single verified, gate-closed M3 Mệnh Wave 1b unit of Thiên Tướng ([MENH_14_STAR_COVERAGE_2026-11](../../../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3): `M3:menh:thien_tuong:04c` (J2:312 天相又能化廉貞之惡, favourable as encoded: a mitigation).

The encoded condition is Thiên Tướng and Liêm Trinh in the same Mệnh palace (only at Tý/Ngọ), taken from the Liêm Trinh entry (J2:219 此星最喜天相同宮能化其惡); the text discloses this. The scope of 惡 and of the mitigation is not stated by the source, and the J2:219 sentence follows a 僧道 clause, so a narrower scope is possible: the text states both as open and says no Liêm Trinh or Thiên Tướng adverse reading is cancelled. The Liêm Trinh and Thiên Tướng readings that can hold on the same charts, favourable and unfavourable, are named with their conditions and are not served.

## Validation

`node docs/knowledge/research/v3-m3-menh-thien-tuong-editorial/validate-editorial-cohort.mjs`; `validate-editorial-cohort.test.mjs` covers tampering. It grants no release.

## How it is used

`backend/src/knowledge/v3Release/v3Inputs.js` (`V3_WAVE_COHORTS`) pins this file and the [Wave 1b units](../v3-m3-menh-wave1b-units/wave1b-units.json) file by sha256. Any mismatch withholds the whole V3 library. Later wording is a `revisions/REVISIONS-<n>.json` successor, never an edit of this file.

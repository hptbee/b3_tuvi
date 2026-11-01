# Liêm Trinh × Mệnh editorial candidate (cohort `menh-liem-trinh-1`)

**Status:** release content input. Not a review, not a release and not an owner decision. The record derived from this file stays `WITHHELD` until its own digest-bound review by a registered AI profile is recorded under [RELEASE_GOVERNANCE_V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md).

**Author:** an AI agent (Claude Code, `claude-opus-5-5`). Source authentication and rights stay `UNRESOLVED`.

## What it holds

[`candidates.authored.json`](candidates.authored.json) (`b3.v3-wave-editorial-candidates/1`) carries the reader-facing Vietnamese text for `M3:menh:liem_trinh:08a` (J2:219 六甲生人命坐寅申者上格, favourable), a verified, gate-closed M3 Mệnh Wave 2b unit ([MENH_14_STAR_COVERAGE_2026-11](../../../planning/MENH_14_STAR_COVERAGE_2026-11.md) §3). The other Liêm Trinh × Mệnh readings of J2:219–232 are named with their own conditions and are not served.

## Held: `M3:menh:liem_trinh:09`

The other verified unit of the cell (J2:219 六丙生人命坐子午卯酉，橫發橫破不耐久, mixed) is **not** in this cohort.

**Blocker.** At Tý/Ngọ Liêm Trinh always shares the palace with Thiên Tướng. So `liem_trinh:15b` (此星最喜天相同宮能化其惡, scope unstated) is live on every Tý/Ngọ Bính chart where `09` applies. No relation records this, while the same packet records `15b` as an UNRESOLVED live peer of `liem_trinh:02` on the same grounds. Serving `09` there as an unconditional APPLIES would settle an open reading. A text disclosure was drafted and approved by an editorial reviewer, but the independent code and domain review rated that HIGH: the runtime authorises only unconditional APPLIES, and a known contest needs to be machine-visible.

**Path to release.** First, a reviewed research successor needs to add the relation `M3:menh:liem_trinh:09 ↔ M3:menh:liem_trinh:15b` (LIVE_PEER, UNRESOLVED), together with its Wave 2 relation-digest pin. After that, `09` can be released for Mão/Dậu, and it fails closed at Tý/Ngọ.

The encoding is read unchanged from the frozen [Wave 2b units](../v3-m3-menh-wave2b-units/wave2b-units.json), pinned by the same sha256 as the private Wave 2 registry.

## Validation

`node docs/knowledge/research/v3-m3-menh-liem-trinh-editorial/validate-editorial-cohort.mjs`; `validate-editorial-cohort.test.mjs` covers tampering. It grants no release.

## How it is used

`backend/src/knowledge/v3Release/v3Inputs.js` (`V3_WAVE_COHORTS`) pins this file and the units file by sha256. Any mismatch withholds the whole V3 library. Later wording is a `revisions/REVISIONS-<n>.json` successor, never an edit of this file.

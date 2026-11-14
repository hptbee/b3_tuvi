# Phu Thê d2 r2 cohort: source successor record of `P2:thien_dong:phu_the:1` (WITHHELD)

**Draft editorial preparation only.** No review, approval, decision activation or release is written here.

This cohort is the release record of the same-ID source successor in [`v3-p2-phu-the-units-d2-r2`](../../../knowledge/research/v3-p2-phu-the-units-d2-r2/README.md). It replaces the frozen [`phu-the-d2-cohort`](../phu-the-d2-cohort/build-candidates.mjs) record in place, under the same id and token, through `V3_PALACE_SOURCE_SUCCESSORS` in `backend/src/knowledge/v3Release/v3Inputs.js`. The frozen cohort is unchanged and is still derived and verified at its pinned digest.

| | Base (frozen) | Successor |
| --- | --- | --- |
| Content digest | `145e7882…` (AI rejected) | `a30ebd31…` (AI rejected; text revision REVISIONS-20 → `4005f715…`, WITHHELD, `AI_NO_DECISION`) |
| Unit digest | `a9ffd591…` | `66eb3b99…` |
| Decision record cited | `docs/planning/adoption/P2-SETS.ai-delegated.json` (v1) | `docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json` (AUTHORITY_V2, sha `557dbe29…`) |
| servedUnder | `MDC-P2SETS/1#P2-SISHA` | `MDC-P2SETS/1#P2-SISHA` (no D1 key) |

## What the successor answers

The recorded rejection of `145e7882…` found two problems:

- **MEDIUM.** The exclusion missed J2:592's Văn Xương + Địa Không / Địa Kiếp vế (加羊陀火鈴空劫深忌). The successor unit adds that arm (UNRESOLVED, any grade).
- **LOW.** `exclusionVi` did not mention that vế. The successor text now discloses it, and `detailVi` keeps that unfavourable Văn Xương clause separate.

Every other field of the draft is the base draft's wording. The rejection stays history for `145e7882…` and transfers nothing. The new digest needs its own independent registered AI editorial review.

That review rejected `a30ebd31…` on presentation: an internal decision code and activation status in public text, quoted peer pair clauses, and SCOPE-1 shown as settled. The reader text was corrected by the text revision [`REVISIONS-20`](../d2-rejection-revisions/build-revisions-20.mjs), which leaves the definition and `servedUnder` unchanged. This cohort file stays as registered.

```sh
node docs/engineering/release-preparation/phu-the-d2-r2-cohort/build-candidates.mjs --check
node scripts/release/prepare-p2-palace-cohort.mjs --check --cohort=phu-the-d2-r2-cohort
node scripts/release/prepare-ai-review.mjs --library v3 --star v3u-UDI6dGhpZW5fZG9uZzpwaHVfdGhlOjE
```

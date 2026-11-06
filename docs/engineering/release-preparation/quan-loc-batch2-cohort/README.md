# Quan Lộc batch-2 cohort: r2 successor of `P2:that_sat:quan_loc:2`

**Author:** Claude (claude-sonnet-5-5), editorial integration. This is not a registered editorial review, an approval or a release decision.

## What it is

The cohort holds the Vietnamese editorial text for the r2 successor encoding of `P2:that_sat:quan_loc:2` (J2:753 廉貞同功名顯達, FAVOURABLE). The successor adds the CO-1 supporting-star exclusion of J2:756-763. See [the r2 packet README](../../../knowledge/research/v3-p2-quan-loc-units-r2/README.md).

**Registration** is done by `V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS` in `backend/src/knowledge/v3Release/v3Inputs.js`.
- **Same id, new record.** The successor record replaces the batch-1 record **in place under the same id and token**. The new digest is `6349d6858c27…` and the base digest is `fea8e81474b2…`.
- **Batch-1 file and pins unchanged.** The batch-1 cohort file and its digest pins are unchanged and are still verified.
- **Definition pin.** The definition binding in `v3Policy.js` now names the successor definition `94d55005…`.
- **Withheld.** The record is registered WITHHELD with `AI_NO_DECISION`. The ledger entry carries the new digest with no decision. No decision on the held base digest transfers.

**The pair partner.** `P2:liem_trinh:quan_loc:2` is unchanged (`6af9af25…`). The pair gate (`QL1-REL-001`, atomic release) still requires both records to be released at their current digests.

**Public text.** It discloses the following, in reader language and with no internal identifiers:
- every star whose presence withholds the reading: Hỏa Tinh, Văn Khúc / Tả Phù / Hữu Bật with Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp;
- the brightness- and set-keyed cases, Hữu Bật, Kình Dương, Linh Tinh and Đà La, where B3 cannot conclude;
- the opposite-palace case;
- that the basis is an internal convention not yet formally adopted.

`sourceDisclosureVi` is the canonical provenance note, and no rights wording is used.

## Files

| File | Kind |
| --- | --- |
| [candidates.authored.json](candidates.authored.json) | authored editorial, sources and sentence map |
| [prepared-records.generated.json](prepared-records.generated.json) | `node scripts/release/prepare-p2-palace-cohort.mjs --check --cohort=quan-loc-batch2-cohort` |
| [verification.generated.json](verification.generated.json) | `… --check-verification --cohort=quan-loc-batch2-cohort` (14 r2 witnesses on the real evaluator) |

Validator: `node scripts/release/validate-quan-loc-batch2-cohort.mjs`. Tests: `node --test scripts/release/prepare-quan-loc-batch2-cohort.test.mjs`.

**Review bundles.** Run `node scripts/release/prepare-ai-review.mjs --library v3 --star v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6Mg` and the same for `v3u-UDI6bGllbV90cmluaDpxdWFuX2xvYzoy` (the pair). This writes the local, git-ignored `.b3/ai-review/v3/<token>.json`. A release needs a fresh registered AI editorial review of **both** current digests.

**Not in this cohort.** `P2:pha_quan:quan_loc:3` is authored in the r2 packet but blocked pending an R2 ruling. It is not registered and is not a candidate.

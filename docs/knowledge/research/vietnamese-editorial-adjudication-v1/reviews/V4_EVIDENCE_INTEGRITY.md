# V4 — evidence, rights and release integrity (independent review)

| Item | Value |
| --- | --- |
| Reviewer | V4 |
| Model | `claude-opus-5-5`, effort high (requested and configured; the effort actually used is UNKNOWN). The model id is self-reported. |
| Scope | Every high-impact decision, A12 in full, and the Lead integration. V4 also ran the one bounded follow-up review. |
| Mode | Read-only, no git |

The Lead wrote this summary of the first-round report. The follow-up result is in [VALIDATION.md](../VALIDATION.md).

**Result: BLOCKER 0, MAJOR 3, MINOR 9.**

## MAJOR (all fixed)

| Id | Finding | Fix |
| --- | --- | --- |
| V4-01 | A8's four escalations seemed not to be routed to an Opus reviewer, and A8 had not marked them unresolved. | They had been routed to V1 (ESC-A8-01), V2 (ESC-A8-02) and V3 (ESC-A8-03/04). V4 could not see that. E1 now records those rulings in `escalations/`, and A8 cites them with contract states. |
| V4-02 | A12's "SAFE NOW" column was not genuinely safe: it included product copy and API metadata. | The column is relabelled "LOW-RISK WORKING PRACTICE (not cleared; release gates unchanged)". Product copy is PREPARE-ONLY. The citation practice is split into its own record. |
| V4-03 | RP-08 (the 139 V1 project-wording rows) was classed as an editorial choice. | Reclassed as RIGHTS_OR_POLICY_BLOCKER + REQUIRES_RIGHTS_CLEARANCE. |

## MINOR (all fixed or accounted for)

- **V4-04:** receipts record `TU_VI_SCHOOL_VARIANTS.md` before the Lead's edit. A1 adds a drift note, and [VALIDATION.md](../VALIDATION.md) records base and head.
- **V4-05:** A5's self-check could write files and skip silently. It now never writes and hash-verifies 64 term-bearing files.
- **V4-06:** A5 and A12 now disclose their scratch generators, with hashes.
- **V4-07:** confidence levels now carry prose for A1, A5, A8 and A12.
- **V4-08:** short W2 (iztro documentation) fragments in A4 were replaced by locators and hashes.
- **V4-09:** A11 quotes the committed bytes exactly and corrects a family label.
- **V4-10:** records that combine a selection with an unresolved state now carry `statesScope`.
- **V4-11:** the Tân-Quyền cell carries a cell-level INSUFFICIENT_EVIDENCE caveat in the Lead's module.
- **V4-12:** disposition schema drift is normalised by `build-integration.mjs`.

## Tallies (first round)

- **Hashes:** 340 recomputed, 3 mismatched, all the same file (V4-04).
- **Leak scan:** 0 protected prose; every hit is a name, term or formation name.
- **Dispositions:** 88 found plus 4 Lead-owned (added since), 0 duplicated, 0 off-vocabulary.
- **Frozen manifest:** 446/446 checked, 0 changes besides 2 pre-existing authorized overrides, 0 entries for this packet.
- **Model ids:** 13 of 13 reported, all as requested.

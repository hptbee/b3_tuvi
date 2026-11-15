# Batch BR1 r2: registrable successor of the BR1 brightness packets (research packets)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). It records no human, expert or owner decision. It contains no review, registration or release.

It is a successor of `../v3-p2-batch-br1-units`, which stays frozen and is not edited. Baseline: `origin/main` `57735648`, where MDC-P2BR/1 is active.

## Why a successor

Registering the frozen BR1 packets failed in two ways:

- **`PALACE_PREPARATION_FAILED:P2:thien_co:huynh_de:1:UNKNOWN_CONVENTION`.**
  - `p2ExecutionPlan.js` `p2AlternativePlan` takes the first token of every `notComputable` entry and requires it to be a convention of `v3-domain-rulings-p1/conventions.json` or `v3-p2-ref001-star-specs/p2-conventions.json`. These are the same registries that `p2Encoding.js` checks for node conventions.
  - The frozen entries `INF-W2-FOLD-01 …` and `R-P2-3 …` are not conventions. `INF-W2-FOLD-01` is an inference of the W2 profile, applied through MDC-P2BR/1 S1; `R-P2-3` is a reading-order ruling.
  - The `DN-AGREE/1 …` entry also fails for the same reason: DN-AGREE/1 is part of the MDC-P2BR/1#P2-BR-DN decision, not a convention.
- **Whole-packet registration.** A unit whose cell carries a CSI dispute outside the published closure (`p2Palaces.js` `publishedDisputeIds`) fails its whole packet.

## What changed (nothing else)

- **Re-keying (`units.src.mjs` `rekey`).**
  - The `INF-W2-FOLD-01` and `R-P2-3` entries move **verbatim** into `notes`, after the sentence "Recorded inference / ruling (not a convention): …".
  - The `DN-AGREE/1` entry becomes `SCH.BRIGHTNESS/DN-AGREE (…)` with the same text. It is a disclosure of the brightness rule.
  - No convention was registered.
- **Split.** Clean packets, which are registrable:

  | Packet | Unit | Keys |
  | --- | --- | --- |
  | `huynh-de-units-br1r2.json` | `P2:thien_co:huynh_de:1` | P2-BR, P2-KIAN |
  | `no-boc-units-br1r2.json` | `P2:thien_co:no_boc:1` | P2-BR |
  | `tat-ach-units-br1r2.json` | `P2:thien_co:tat_ach:1` | P2-BR |

  Disputed packets, research only and not for registration:

  | Packet | Units | Open dispute |
  | --- | --- | --- |
  | `quan-loc-units-br1r2-disputed.json` | `P2:thien_co:quan_loc:1/2` | CSI-D-052 |
  | `no-boc-units-br1r2-disputed.json` | `P2:thai_duong:no_boc:1/2` | CSI-D-047 |
  | `tai-bach-units-br1r2-disputed.json` | `P2:thai_duong:tai_bach:1` | CSI-D-035 |

- **Cohort shape of the clean units (r2b).** Cohort registration failed with `P2_COHORT_EDITORIAL_OR_ANCHOR`. The solo gate of `derivePreparedPalaceCohort` (`v3Inputs.js`, unchanged) needs the exact host gate at the condition root, or as the first arm of a root `or`. The frozen root was `and(gate, brightness)`. Following the G3 successor, each clean unit now has:
  - condition `or([host_stars exact [host]])`;
  - the frozen exclusion arms unchanged at `$.items[0..2]`;
  - the grade requirement **negated** at `$.items[3]`. An undecided leaf there (閑 seat, fold, inactive contract) is UNRESOLVED, so the unit stays fail-closed;
  - `cohostStarId: null`.

  The negation uses only leaf encodings the hook decodes:

  | Unit | Clause grade | Negated arm |
  | --- | --- | --- |
  | `P2:thien_co:no_boc:1` | 廟 | `[V,Đ,B,H]` (= not 廟) |
  | `P2:thien_co:huynh_de:1` | 廟旺 | `[V,Đ,B,H]` |
  | `P2:thien_co:tat_ach:1` | 陷 | or of `[M]`, `[V]`, `[Đ]`, `[B]` |

  The validator checks against the pinned W2 row that each negation is exact on every seat the gate admits. Thiên Cơ alone sits at Tý, Sửu, Tị, Ngọ, Mùi or Hợi, and the W2 grades there are only 入廟, 陷地 and 和平.

  The disputed units keep the frozen trees. They are research only, and a Thái Dương set leaf has no decodable negation.
- **Equivalence, not byte identity.** `tools/equivalence.mjs` re-casts every frozen witness and evaluates both trees with the production palace hook on a SYNTHETIC in-memory W2 approval (test-only). Result in `equivalence.json`: **56 witnesses; 53 identical; 3 changed; 0 not equivalent.**
  - The 3 changes are the clean units' `grade_fails` witnesses, which go from DOES_NOT_APPLY to EXCLUDED. Neither result is served.
  - APPLIES, EXCLUDED and UNRESOLVED are identical on every witness.
  - Today's default path never decides a brightness leaf.
  - Unit ids, clauses, locators, keys, encodeStatus, witness casts and facts stay identical to the frozen packets; the disputed units' trees are byte-identical too.
  - `witness-inputs.json` records the r2 results, with `frozenExpected` beside each.

## Compile dry run

`tools/dry-compile.mjs` adds one in-memory wave-5 family per packet to `palace-registry-pins.v1.json`, built the way `registerPalaceUnits.mjs` builds it. It then runs the production `loadP2Palaces` (compile + prepare) and `loadPublishedP2Palaces` (published dispute closure). It writes nothing.

`registerPalaceUnits.mjs --check` only checks pin drift and does not compile, which is why this dry path exists. The observed output is in `dry-compile.observed.jsonl`:

- **Clean packets:** LOADED on both loaders. Every unit is compiled and prepared, `READY_PENDING_DECISION`, publication WITHHELD.
- **Disputed packets:** compile and prepare (LOADED on `loadP2Palaces`). The published loader fails with `PALACE_PUBLISHED_DISPUTE_CLOSURE_REQUIRED`, as expected.

## Cohort gate dry check

`tools/cohort-gate-check.mjs` reads the `gateOf` line and the solo-gate `if` line of `derivePreparedPalaceCohort` **verbatim** from `v3Inputs.js` and evaluates them on the units. Output is in `cohort-gate-check.observed.jsonl`:

- the three clean r2 units pass;
- the frozen shape fails with `P2_COHORT_EDITORIAL_OR_ANCHOR`, as reported.

A full `derivePreparedPalaceCohort` run needs the coordinator's `PREPARED_PALACE_SOURCES` entry and a cohort successor. The cohort anchors must be `cohostMode: NAMED_IN_CONDITION` with no cohost; the BR1 drafts say `NONE`.

## Registration (coordinator)

To register the three clean packets:

1. Append them as wave-5 families to `backend/scripts/registerPalaceUnits.mjs` `PALACE_REFS.families`.
2. Run `node backend/scripts/registerPalaceUnits.mjs --write`.

The editorial drafts in `docs/engineering/release-preparation/{huynh-de,no-boc,tat-ach}-br1-cohort/` cite the frozen packets in `unitsRef`. A cohort successor that points at these packets must be built before the units can get a content digest and an independent review.

## Files and checks

```
node docs/knowledge/research/v3-p2-batch-br1-units-r2/build-units.mjs --check
node docs/knowledge/research/v3-p2-batch-br1-units-r2/validate-batch-br1-r2.mjs
node docs/knowledge/research/v3-p2-batch-br1-units-r2/tools/dry-compile.mjs        # clean packets; exit 0
node docs/knowledge/research/v3-p2-batch-br1-units-r2/tools/equivalence.mjs        # 56 witnesses, 0 not equivalent
node docs/knowledge/research/v3-p2-batch-br1-units-r2/tools/cohort-gate-check.mjs  # exit 0
```

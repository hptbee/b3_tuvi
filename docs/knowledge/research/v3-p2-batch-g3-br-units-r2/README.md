# v3-p2-batch-g3-br-units-r2: successor of batch G3 (MDC-P2BR/1-gated Thiên Lương / Phá Quân / Thất Sát clauses)

AI domain research by Claude (claude-opus-5-5). It is not a human, expert or owner decision, not an editorial verification and not a release. The source transcription is not authenticated and no rights are cleared.

This is a successor packet. The frozen original [`../v3-p2-batch-g3-br-units/`](../v3-p2-batch-g3-br-units/README.md) is untouched. Unit ids, clauses, locators, condition and exclusion trees, alternatives, node provenance, blockers and witnesses are byte-identical to the original. The validator compares each unit whole against the original. It allows only the r2 text changes described below and one added field, `cohostStarId: null`. Every unit here is solo, and the prepared-cohort solo anchor check (`derivePreparedPalaceCohort`, P2_COHORT_EDITORIAL_OR_ANCHOR) requires that field.

## Why a successor

Registering the original failed for two reasons.

**1. UNKNOWN_CONVENTION.** `p2ExecutionPlan.p2AlternativePlan` reads the first token of every `notComputable` entry as a convention id. That id must be in the P1 or P2 registry (`docs/knowledge/research/v3-domain-rulings-p1/conventions.json`, `docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json`). Two entries of the original broke this:

| Original entry | Successor |
| --- | --- |
| `Tam hợp / tam phương palaces are not evaluated …` (every unit) | Removed from `notComputable`. The same text is appended to each unit's `notes` (`TAMHOP_NOTE`). |
| `HAO_KHONGVONG_IDENTITY / EX-1 (J2:652 加空劫極貧 …)` (Tài Bạch Phá Quân) | Filed under the registered `RU.UNDEFINED_SET`. The text is unchanged. |

Every other reference was already a registered id: node conventions, alternatives, and the `notComputable` ids `SCOPE-1`, `SCH.BRIGHTNESS`, `RU.UNDEFINED_SET`, `RU.READING_OPEN`, `SOLO-DEF` and `EX-1`.

**2. Published dispute closure.** `p2Palaces.verifyPalacesPublishedClosure` is cell-based. It requires the cell disputes of every registered cell to equal `publishedDisputeIds` exactly, and packets register whole. I checked every unit's cell against `relations.json` `cellDisputes`:

| Unit | Cell disputes | Status |
| --- | --- | --- |
| `P2:pha_quan:no_boc:1` | none | clean |
| `P2:pha_quan:thien_di:1` | none | clean |
| `P2:pha_quan:tai_bach:1`, `P2:pha_quan:tai_bach:2` | none | clean |
| `P2:thien_luong:huynh_de:1` | none | clean |
| `P2:that_sat:phuc_duc:1` | none | clean |
| `P2:thien_luong:tai_bach:1` | CSI-D-033 (soft reciprocal_divergence, Cơ Lương; not published) | **disputed** |
| `P2:pha_quan:huynh_de:1` | CSI-D-022 (published), CSI-D-023 (hard reciprocal_contradiction, Vũ Phá; not published) | **disputed** |

## Packets (7)

| Packet | Units | Split |
| --- | --- | --- |
| `no-boc-units-g3r2.json` | `P2:pha_quan:no_boc:1` | clean |
| `thien-di-units-g3r2.json` | `P2:pha_quan:thien_di:1` | clean |
| `tai-bach-units-g3r2.json` | `P2:pha_quan:tai_bach:1`, `P2:pha_quan:tai_bach:2` | clean |
| `huynh-de-units-g3r2.json` | `P2:thien_luong:huynh_de:1` | clean |
| `phuc-duc-units-g3r2.json` | `P2:that_sat:phuc_duc:1` | clean |
| `tai-bach-units-g3r2-disputed.json` | `P2:thien_luong:tai_bach:1` | disputed: CSI-D-033 |
| `huynh-de-units-g3r2-disputed.json` | `P2:pha_quan:huynh_de:1` | disputed: CSI-D-023 |

The disputed packets are not for registration until their dispute is reviewed and published. Registering them would require a reviewed change to `publishedDisputeIds`. They are kept apart so the clean packets can register whole.

## Semantics (unchanged)

All units are `READY_PENDING_DECISION` on `MDC-P2BR/1#P2-BR`. `P2:thien_luong:huynh_de:1` also waits on `MDC-P2SETS/1#P2-KIAN`.

The fail-closed arms are kept exactly. The validator checks each one:

| Arm | Unit(s) | Result |
| --- | --- | --- |
| SOLO-DEF female arm (J2:804 女人單居福德，則必為娼婢) | `P2:that_sat:phuc_duc:1` | every female chart UNRESOLVED |
| J2:652 加空劫極貧 tail (地空, 地劫, Thiên Không) | `P2:pha_quan:tai_bach:1`, `:2` | UNRESOLVED |
| 羊陀火鈴 arm | `P2:that_sat:phuc_duc:1` | UNRESOLVED |
| Thiên Không arm | `P2:thien_luong:tai_bach:1` | UNRESOLVED |
| every opposite-palace arm | all units | UNRESOLVED |

For the grade gate, the W2 seats, the witnesses and the not-authored clauses, see the original README.

**Simulated approval.** The witness tool keeps the simulated test-only W2 approval exactly as in the original. It is a module-local constant of `tools/search-witnesses.mjs` whose name ends in `_TEST_ONLY`. It is never serialised and never in an adoption, profile, pin or loader path. The validator fails if the constant name appears anywhere else, apart from the frozen original's own tool copy. Re-running the tool on `57735648` reproduced `witness-inputs.json` byte-identically.

## Dry run (not committed; local registration reverted)

On `57735648`, with the five clean packets temporarily added to `backend/scripts/registerPalaceUnits.mjs` and `palace-registry-pins.v1.json` regenerated locally:

| Check | Result |
| --- | --- |
| `compileP2Placement` | `valid: true` for all six clean units: wave 5, `pendingDecisions` as above (Thiên Di accepted in wave 5) |
| `p2AlternativePlan` | succeeds for all six (no UNKNOWN_CONVENTION) |
| `loadPublishedP2Palaces` | the published closure holds (31 disputes, 94 units) |
| the same with the two disputed packets added | fails with `PALACE_PUBLISHED_DISPUTE_CLOSURE_REQUIRED` |

**Second dry run (after `cohostStarId: null`).** I repeated the compile and closure checks and both still pass. I also ran `derivePreparedPalaceCohort` on `no-boc-g3-cohort`, re-pointed in memory at the r2 packet, with a temporary v3Inputs entry. It succeeds for `P2:pha_quan:no_boc:1`, with servedUnder `MDC-P2BR/1#P2-BR` on the v2 P2-BR record and solo anchors.

All shared files were restored afterwards (`git checkout --`). Registration belongs to the coordinator.

## Commands

```
node docs/knowledge/research/v3-p2-batch-g3-br-units-r2/tools/search-witnesses.mjs [--write]
node docs/knowledge/research/v3-p2-batch-g3-br-units-r2/build-units.mjs --check | --write
node docs/knowledge/research/v3-p2-batch-g3-br-units-r2/validate-batch-g3r2.mjs
node --test docs/knowledge/research/v3-p2-batch-g3-br-units-r2/validate-batch-g3r2.test.mjs
```

## Registration (proposed, not applied)

Add these to `PALACE_REFS.families` in `backend/scripts/registerPalaceUnits.mjs`, then run `--write`:

```js
{id:'nobocg3r2',palace:'no_boc',packetRef:`${R}v3-p2-batch-g3-br-units-r2/no-boc-units-g3r2.json`},{id:'thiendig3r2',palace:'thien_di',packetRef:`${R}v3-p2-batch-g3-br-units-r2/thien-di-units-g3r2.json`},{id:'taibachg3r2',palace:'tai_bach',packetRef:`${R}v3-p2-batch-g3-br-units-r2/tai-bach-units-g3r2.json`},{id:'huynhdeg3r2',palace:'huynh_de',packetRef:`${R}v3-p2-batch-g3-br-units-r2/huynh-de-units-g3r2.json`},{id:'phucducg3r2',palace:'phuc_duc',packetRef:`${R}v3-p2-batch-g3-br-units-r2/phuc-duc-units-g3r2.json`}
```

**The G3 cohorts must be repointed.** They live in `docs/engineering/release-preparation/*-g3-cohort` and cite the original packet paths. Before the canonical prepare, their `unitsRef` has to be rebuilt against these r2 packets, together with the v3Inputs cohort entries. Their editorial text is unchanged and was not reviewed.

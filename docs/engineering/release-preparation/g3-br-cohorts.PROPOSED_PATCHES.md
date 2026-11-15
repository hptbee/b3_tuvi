# Batch G3 (MDC-P2BR/1-gated units): proposed shared-file patches for the integration coordinator

**Status: PROPOSAL ONLY.** None of these patches is applied on `chinhtinh/p2-wave-g3`. The files they touch belong to the coordinator: the registry pins, the v3 cohort lists, the frozen-research manifest and the generated release artifacts.

Nothing here adopts, activates, reviews or releases anything. Apply these patches only after the coordinator decides to register the packets.

## Packets (sha256 of the LF bytes)

| Family id (proposed) | Palace | Packet | sha256 |
| --- | --- | --- | --- |
| `noboc_g3` | no_boc | `docs/knowledge/research/v3-p2-batch-g3-br-units/no-boc-units-g3.json` | `5f60d6d5f7354f8b91ebafac60f6eb73ae9ffcfecc77a3b6732960536bca22e2` |
| `thiendi_g3` | thien_di | `docs/knowledge/research/v3-p2-batch-g3-br-units/thien-di-units-g3.json` | `8c3fd43bb66b3ae5786f89e37467695f5a2cc6038ae8435534312e6799447b52` |
| `taibach_g3` | tai_bach | `docs/knowledge/research/v3-p2-batch-g3-br-units/tai-bach-units-g3.json` | `6cfc8adee8662935e89e29e56f1c195d4547f17d2040620645e82e1e9ce5180e` |
| `huynhde_g3` | huynh_de | `docs/knowledge/research/v3-p2-batch-g3-br-units/huynh-de-units-g3.json` | `0735a780d8edbc43aea74de875c50ad601f600c1ef860ce7ea3fa728ce2bc309` |

Re-check every sha256 at application time. Rebuild the packets first with `build-units.mjs --check`.

## 1. `backend/scripts/registerPalaceUnits.mjs`: families list (wave 5)

Append after the Batch H line, keeping the existing id style (no underscore) if the coordinator prefers:

```js
        // Batch G3 (v3-p2-batch-g3-br-units): MDC-P2BR/1-gated solo grade clauses, one packet per function palace.
        {id:'nobocg3',palace:'no_boc',packetRef:`${R}v3-p2-batch-g3-br-units/no-boc-units-g3.json`},{id:'thiendig3',palace:'thien_di',packetRef:`${R}v3-p2-batch-g3-br-units/thien-di-units-g3.json`},{id:'taibachg3',palace:'tai_bach',packetRef:`${R}v3-p2-batch-g3-br-units/tai-bach-units-g3.json`},{id:'huynhdeg3',palace:'huynh_de',packetRef:`${R}v3-p2-batch-g3-br-units/huynh-de-units-g3.json`}
```

Then run `node backend/scripts/registerPalaceUnits.mjs --write`. That regenerates `palace-registry-pins.v1.json`.

`palacePendingDecisions` already accepts `MDC-P2BR/1#P2-BR` (it is in `P2_REACHABLE_DECISION_KEYS` since #602). Wave 5 accepts `tai_bach` as long as the unit id is not in `tai-bach-registry-pins` (see `v3-p2-tai-bach-units-d2/units.src.mjs`), and `P2:thien_luong:tai_bach:1` is not there.

**Thiên Di is a new palace for wave 5.** The existing Thiên Di units use their own batch families. The coordinator should check that the wave-5 anchor check (`raw.palace === family.palace`) and the cross-wave evaluator accept `thien_di` for a palace family. If they do not, register the Thiên Di unit through the existing Thiên Di family path instead.

## 2. `backend/src/knowledge/v3Release/v3Content.js`

Add the unit-id lists. Add them to the union that feeds `V3_UNIT_IDS` only when the coordinator registers the records.

```js
export const NO_BOC_G3_UNIT_IDS=Object.freeze(['P2:pha_quan:no_boc:1']);
export const THIEN_DI_G3_UNIT_IDS=Object.freeze(['P2:pha_quan:thien_di:1']);
export const TAI_BACH_G3_UNIT_IDS=Object.freeze(['P2:thien_luong:tai_bach:1']);
export const HUYNH_DE_G3_UNIT_IDS=Object.freeze(['P2:thien_luong:huynh_de:1']);
```

## 3. `backend/src/knowledge/v3Release/v3Inputs.js`: `PREPARED_PALACE_SOURCES`

```js
 'no-boc-g3-cohort':{ids:NO_BOC_G3_UNIT_IDS,lines:[726,727,728,729,730,731,732,733,734,735],soloIds:['P2:pha_quan:no_boc:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units/no-boc-units-g3.json',sha256:'5f60d6d5f7354f8b91ebafac60f6eb73ae9ffcfecc77a3b6732960536bca22e2'}},
 'thien-di-g3-cohort':{ids:THIEN_DI_G3_UNIT_IDS,lines:[701,702,703,704,705,706],soloIds:['P2:pha_quan:thien_di:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units/thien-di-units-g3.json',sha256:'8c3fd43bb66b3ae5786f89e37467695f5a2cc6038ae8435534312e6799447b52'}},
 'tai-bach-g3-cohort':{ids:TAI_BACH_G3_UNIT_IDS,lines:[649,650,653,654,655,656],soloIds:['P2:thien_luong:tai_bach:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units/tai-bach-units-g3.json',sha256:'6cfc8adee8662935e89e29e56f1c195d4547f17d2040620645e82e1e9ce5180e'}},
 'huynh-de-g3-cohort':{ids:HUYNH_DE_G3_UNIT_IDS,lines:[565,568,569,570,571,572,573,574],soloIds:['P2:thien_luong:huynh_de:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units/huynh-de-units-g3.json',sha256:'0735a780d8edbc43aea74de875c50ad601f600c1ef860ce7ea3fa728ce2bc309'}},
```

Add the same four entries, without `soloIds` and `units`, to the `COHORTS` map of `scripts/release/prepare-p2-palace-cohort.mjs`.

**`decisionRecordSources` / `citationLane`.** These must recognise `DECISION-RECORD:P2-BR` (adoptionName `P2-BR`) once its record exists.

**Lanes.** The Huynh Đệ unit also waits on `MDC-P2SETS/1`, whose record is the v2 `P2-SETS.ai-delegated.v2.json`. `palaceServedUnder` refuses mixed v1/v2 lanes, so the P2-BR record must be on the same lane (v2).

## 4. Order of operations (after the MDC-P2BR/1 record lands through the existing authority path)

1. Re-run `node docs/knowledge/research/v3-p2-batch-g3-br-units/build-units.mjs --check`.
2. Apply patches 1 to 3, then run `registerPalaceUnits.mjs --write`.
3. Re-run each `docs/engineering/release-preparation/<palace>-g3-cohort/build-candidates.mjs --write`. This adds the `DECISION-RECORD:P2-BR` source and its sha256 to `servedUnder`. Until the record exists, `derivePreparedPalaceCohort` fails closed with `SERVED_UNDER` / `SOURCE_SCOPE`, which is intended.
4. Run `node scripts/release/prepare-p2-palace-cohort.mjs --write --cohort=<id>` and `--write-bundles --cohort=<id>`. Compare the canonical bundle with `review-bundle.draft.json`: same clause, trees, editorial and citations.
5. Get a genuine independent registered AI editorial review of the **canonical** digest. The author of these drafts (Claude, this session) must not review them.
6. Only then may the coordinator regenerate `v3-release.v1.json`. Activation also needs the trusted base to carry the MDC-P2BR/1 record and pin, plus W2 profile approval (Q1f). Without those, the served state stays UNRESOLVED (`P2_DECISION_NOT_ACTIVE` / `PROFILE_NOT_APPROVED`).

## 5. Frozen research manifest

After merge, add the files under `docs/knowledge/research/v3-p2-batch-g3-br-units/` to `scripts/research/frozen-research-manifest.json`, as for the earlier batches.

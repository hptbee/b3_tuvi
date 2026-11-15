# Batch G3 (MDC-P2BR/1-gated units): proposed shared-file patches for the integration coordinator

**Status: PROPOSAL ONLY.** None of these patches is applied on `chinhtinh/p2-wave-g3`. The files they touch belong to the coordinator: the registry pins, the v3 cohort lists, the coverage generator and matrix, the frozen-research manifest and the generated release artifacts.

Nothing here adopts, activates, reviews or releases anything. Apply these patches only after the coordinator decides to register the packets.

## Packets (sha256 of the LF bytes)

| Family id (proposed) | Palace | Packet | Units | sha256 |
| --- | --- | --- | --- | --- |
| `nobocg3` | no_boc | `docs/knowledge/research/v3-p2-batch-g3-br-units/no-boc-units-g3.json` | `P2:pha_quan:no_boc:1` | `522765e07272a342870d9d025dfac62240e5f9c966b4235070cafface671e717` |
| `thiendig3` | thien_di | `docs/knowledge/research/v3-p2-batch-g3-br-units/thien-di-units-g3.json` | `P2:pha_quan:thien_di:1` | `f0b02a900717ccdc3f34a6bb9393e1e0a05e50c6eeb098abeb52ba5ee9e4e899` |
| `taibachg3` | tai_bach | `docs/knowledge/research/v3-p2-batch-g3-br-units/tai-bach-units-g3.json` | `P2:thien_luong:tai_bach:1`, `P2:pha_quan:tai_bach:1`, `P2:pha_quan:tai_bach:2` | `cbbd0374e9f0fff4974a34e3a39eccbaa169772ee3093f3fb15e86d9a0438e4c` |
| `huynhdeg3` | huynh_de | `docs/knowledge/research/v3-p2-batch-g3-br-units/huynh-de-units-g3.json` | `P2:thien_luong:huynh_de:1`, `P2:pha_quan:huynh_de:1` | `d21ef5e9e1798fc0efb01bedb41be1aad2dd08d6f2f97791a0c1bfc095acc6fe` |
| `phucducg3` | phuc_duc | `docs/knowledge/research/v3-p2-batch-g3-br-units/phuc-duc-units-g3.json` | `P2:that_sat:phuc_duc:1` | `07c8ba25ea734128e0b809f6122010bbee9053833952102eb467da0807538f1a` |

Re-check every sha256 at application time. Rebuild the packets first with `build-units.mjs --check`.

## 0. Thiên Di registration path (escalation 1, checked)

**Use wave 5, not the existing Thiên Di family.** The existing Thiên Di units (`thiendi1`, `thiendi2`) are registered through `tai-bach-registry-pins.v1.json`. That is wave 4, and a wave-4 unit never yields `pendingDecisions`, so a gated unit there would not be withheld (see the FORM note in `v3-p2-tai-bach-units-d2/units.src.mjs`). That path must not carry `P2:pha_quan:thien_di:1`.

**Wave 5 accepts `thien_di`.** I checked the code on `e267b36a`:
- The wave-5 anchor check is `raw.palace === family5.palace`, with no palace allow-list (`p2Encoding.js` `checkedContext`, `PALACE_INVALID_ANCHOR`).
- The cross-wave evaluator accepts any palace in `PALACE_FUNCTION_ORDER` (`crossWave.js` `validCell`).
- No Bộc already has both a wave-4 family (`noboc1`, `noboc2`) and a wave-5 family (`noboce`). Thiên Di would follow the same pattern.

The P2 compiler run itself is pending registration. It was not executed here.

## 1. `backend/scripts/registerPalaceUnits.mjs`: families list (wave 5)

Append after the Batch H line:

```js
        // Batch G3 (v3-p2-batch-g3-br-units): MDC-P2BR/1-gated solo clauses, one packet per function palace.
        {id:'nobocg3',palace:'no_boc',packetRef:`${R}v3-p2-batch-g3-br-units/no-boc-units-g3.json`},{id:'thiendig3',palace:'thien_di',packetRef:`${R}v3-p2-batch-g3-br-units/thien-di-units-g3.json`},{id:'taibachg3',palace:'tai_bach',packetRef:`${R}v3-p2-batch-g3-br-units/tai-bach-units-g3.json`},{id:'huynhdeg3',palace:'huynh_de',packetRef:`${R}v3-p2-batch-g3-br-units/huynh-de-units-g3.json`},{id:'phucducg3',palace:'phuc_duc',packetRef:`${R}v3-p2-batch-g3-br-units/phuc-duc-units-g3.json`}
```

Then run `node backend/scripts/registerPalaceUnits.mjs --write`. That regenerates `palace-registry-pins.v1.json`.

`palacePendingDecisions` accepts every unit's blockers. I smoke-checked this: `MDC-P2BR/1#P2-BR` on every unit, plus `MDC-P2SETS/1#P2-KIAN` on `P2:thien_luong:huynh_de:1`. None of the Tài Bạch unit ids is in `tai-bach-registry-pins`.

## 2. `backend/src/knowledge/v3Release/v3Content.js`

Add the unit-id lists. Add them to the union that feeds `V3_UNIT_IDS` only when the coordinator registers the records.

```js
export const NO_BOC_G3_UNIT_IDS=Object.freeze(['P2:pha_quan:no_boc:1']);
export const THIEN_DI_G3_UNIT_IDS=Object.freeze(['P2:pha_quan:thien_di:1']);
export const TAI_BACH_G3_UNIT_IDS=Object.freeze(['P2:thien_luong:tai_bach:1','P2:pha_quan:tai_bach:1','P2:pha_quan:tai_bach:2']);
export const HUYNH_DE_G3_UNIT_IDS=Object.freeze(['P2:thien_luong:huynh_de:1','P2:pha_quan:huynh_de:1']);
export const PHUC_DUC_G3_UNIT_IDS=Object.freeze(['P2:that_sat:phuc_duc:1']);
```

## 3. `backend/src/knowledge/v3Release/v3Inputs.js`: `PREPARED_PALACE_SOURCES`

```js
 'no-boc-g3-cohort':{ids:NO_BOC_G3_UNIT_IDS,lines:[726,727,728,729,730,731,732,733,734,735],soloIds:['P2:pha_quan:no_boc:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units/no-boc-units-g3.json',sha256:'522765e07272a342870d9d025dfac62240e5f9c966b4235070cafface671e717'}},
 'thien-di-g3-cohort':{ids:THIEN_DI_G3_UNIT_IDS,lines:[701,702,703,704,705,706],soloIds:['P2:pha_quan:thien_di:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units/thien-di-units-g3.json',sha256:'f0b02a900717ccdc3f34a6bb9393e1e0a05e50c6eeb098abeb52ba5ee9e4e899'}},
 'tai-bach-g3-cohort':{ids:TAI_BACH_G3_UNIT_IDS,lines:[649,650,651,652,653,654,655,656,657,658,659,660],soloIds:['P2:thien_luong:tai_bach:1','P2:pha_quan:tai_bach:1','P2:pha_quan:tai_bach:2'],
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units/tai-bach-units-g3.json',sha256:'cbbd0374e9f0fff4974a34e3a39eccbaa169772ee3093f3fb15e86d9a0438e4c'}},
 'huynh-de-g3-cohort':{ids:HUYNH_DE_G3_UNIT_IDS,lines:[565,567,568,569,570,571,572,573,574],soloIds:['P2:thien_luong:huynh_de:1','P2:pha_quan:huynh_de:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units/huynh-de-units-g3.json',sha256:'d21ef5e9e1798fc0efb01bedb41be1aad2dd08d6f2f97791a0c1bfc095acc6fe'}},
 'phuc-duc-g3-cohort':{ids:PHUC_DUC_G3_UNIT_IDS,lines:[803,804,806,807,808,809,810,811,812,813,814],soloIds:['P2:that_sat:phuc_duc:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units/phuc-duc-units-g3.json',sha256:'07c8ba25ea734128e0b809f6122010bbee9053833952102eb467da0807538f1a'}},
```

Add the same five entries, without `soloIds` and `units`, to the `COHORTS` map of `scripts/release/prepare-p2-palace-cohort.mjs`.

## 4. Decision record lane (escalation 2)

**The MDC-P2BR/1 record (`DECISION-RECORD:P2-BR`) must be on the v2 (AUTHORITY_V2) lane.** This is consistent with PR #606.

The Huynh Đệ unit `P2:thien_luong:huynh_de:1` also waits on `MDC-P2SETS/1#P2-KIAN`, whose record is the v2 `docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json`. `palaceServedUnder` refuses mixed v1/v2 lanes (`SERVED_UNDER_MIXED_LANES`).

The cohort builder (`g3-br-cohort-lib.mjs` `RECORD_PATHS`) looks for the v2 paths first:
1. `docs/planning/adoption/v2/P2-BR.adoption.v2.json`
2. `docs/planning/adoption/v2/P2-BR.ai-delegated.v2.json`

`decisionRecordSources` / `citationLane` must recognise `DECISION-RECORD:P2-BR` (adoptionName `P2-BR`) once the record exists. Until then each cohort lists the record in `pendingDecisionRecords`, and `derivePreparedPalaceCohort` fails closed with `SERVED_UNDER` / `SOURCE_SCOPE`, which is intended.

## 5. Coverage reclassification proposal (escalation 4; do not hand-edit the matrix)

Feed these into the coordinator's coverage refresh (`scripts/planning/build-chinhtinh-coverage.mjs` inputs). Nothing here is counted as released.

| Cell | Committed class | Proposed class | Reason |
| --- | --- | --- | --- |
| huynh_de:pha_quan | SL (SOURCE_LIMITED) | **BD1** (BLOCKED_D1) | 破軍入廟三人 (J2:567), solo at Tý/Ngọ (W2 入廟). Its only remaining blocker is D-1: the bare 殺 of 陷地加殺孤單 qualifies only the 陷 clause, which never fires on a solo seat under W2. The RECIPROCAL_CONTRADICTION (J2:557, J2:554) concerns only the 武曲同 / 紫微同 pair clauses. Candidate authored: `P2:pha_quan:huynh_de:1`. |
| tai_bach:pha_quan | BOD | unchanged (BOD) | Annotation: two solo clauses are D-1-only with a fail-closed J2:652 加空劫極貧 arm (UNRESOLVED). Candidates authored: `P2:pha_quan:tai_bach:1` and `:2`. The pair clauses keep their other blockers. |
| phuc_duc:that_sat | BOD | unchanged (BOD) | Annotation: 七殺入廟享福 is D-1-only with a fail-closed SOLO-DEF female arm (every female chart UNRESOLVED) and a fail-closed 羊陀火鈴 arm. Candidate authored: `P2:that_sat:phuc_duc:1`. |

## 6. Not authored (escalation 3)

Co-host anchoring stays UNRESOLVED. The pair clauses that name Thiên Lương or Thất Sát inside other stars' entries are not authored for the NS cells phuc_duc:thien_luong, tat_ach:thien_luong and dien_trach:that_sat, or for the SL cell tai_bach:that_sat.

## 7. Order of operations (after the MDC-P2BR/1 record lands on the v2 lane through the existing authority path)

1. Re-run `node docs/knowledge/research/v3-p2-batch-g3-br-units/build-units.mjs --check`.
2. Apply patches 1 to 3, then run `registerPalaceUnits.mjs --write`.
3. Re-run each `docs/engineering/release-preparation/<palace>-g3-cohort/build-candidates.mjs --write`. This adds the `DECISION-RECORD:P2-BR` source and its sha256 to `servedUnder`.
4. Run `node scripts/release/prepare-p2-palace-cohort.mjs --write --cohort=<id>` and `--write-bundles --cohort=<id>`. Compare the canonical bundle with `review-bundle.draft.json`: same clause, trees, editorial and citations.
5. Get a genuine independent registered AI editorial review of the **canonical** digest. The author of these drafts (Claude, this session) must not review them.
6. Only then may the coordinator regenerate `v3-release.v1.json`. Activation also needs the trusted base to carry the MDC-P2BR/1 record and pin, plus W2 profile approval (Q1f). Without those, the served state stays UNRESOLVED (`P2_DECISION_NOT_ACTIVE` / `PROFILE_NOT_APPROVED`).

## 8. Frozen research manifest

After merge, add the files under `docs/knowledge/research/v3-p2-batch-g3-br-units/` to `scripts/research/frozen-research-manifest.json`, as for the earlier batches.

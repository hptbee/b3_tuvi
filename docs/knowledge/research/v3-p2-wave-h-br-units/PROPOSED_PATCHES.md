# Wave H: proposed coordinator registration patch (not applied)

The author did not edit any shared file in the committed tree. Registration is serialized by the integration coordinator. Every unit stays **WITHHELD** after registration: no review, approval or release exists for any of them.

The patch below was applied **in the working tree only** for the dry run (`tools/dry-run.mjs --prepare`), then the shared files were restored with `git checkout --`. Results on `origin/main` `1120e1f4`:

| Unit | Compile | Pending decisions | Prepare (cohort) | Content digest (dry run) |
| --- | --- | --- | --- | --- |
| `P2:thien_co:phu_mau:1` | valid, wave 5 | `MDC-P2BR/1#P2-BR`, `MDC-P2SETS/1#P2-SHA`, `MDC-P2SETS/1#P2-SISHA` | ok (`wave-h-br-phu-mau`) | `a8f526fb6b33ceff6c4ad9bf51f6e519740390f12a5fe5289a76142febac2ffc` |
| `P2:thien_dong:tu_tuc:1` | valid, wave 5 | `MDC-P2BR/1#P2-BR`, `MDC-P2SETS/1#P2-J2-604` | ok (`wave-h-br-tu-tuc`) | `0e6cf147bffc92f5024e7eef41fa14caf36db62aca0fbe1ef24676b345235e7e` |
| `P2:vu_khuc:tat_ach:1` | valid, wave 5 | `MDC-P2BR/1#P2-BR`, `MDC-P2SETS/1#P2-SISHA` | ok (`wave-h-br-tat-ach`) | `cfef2a45e4c61caa208d18d4d4ec327e25b7ac75628f593925230e3256822e46` |

`registerPalaceUnits.mjs --write` gave 107 palace-family units. None of the three cells has a `cellDisputes` row in `relations.json`, and no relation row names a wave-H id, so the published dispute closure (`p2Palaces.js` `publishedDisputeIds`, 31 ids) is unchanged. `loadPublishedP2Palaces` itself was not executed here (the worktree has no `node_modules`; `ajv` is missing); the coordinator should run it.

Re-check every sha256 and digest when applying: `node docs/knowledge/research/v3-p2-wave-h-br-units/tools/print-patch.mjs` prints the current values.

## 1. `backend/scripts/registerPalaceUnits.mjs`

Append the three families after the BR1 r2 line (inside `PALACE_REFS.families`), then run `node backend/scripts/registerPalaceUnits.mjs --write`:

```js
        // Wave H (v3-p2-wave-h-br-units): new solo units in the cohort-registrable layout (MDC-P2BR/1; P2-SETS keys as listed per unit).
        {id:'phumauwhb',palace:'phu_mau',packetRef:`${R}v3-p2-wave-h-br-units/phu-mau-units-whb.json`},{id:'tutucwhb',palace:'tu_tuc',packetRef:`${R}v3-p2-wave-h-br-units/tu-tuc-units-whb.json`},{id:'tatachwhb',palace:'tat_ach',packetRef:`${R}v3-p2-wave-h-br-units/tat-ach-units-whb.json`}
```

## 2. `backend/src/knowledge/v3Release/v3Content.js`

```js
// Wave H palace cohorts (wave-h-br-<palace>, docs/knowledge/research/v3-p2-wave-h-br-units): new MDC-P2BR/1-gated solo units in the solo-gate
// layout, READY_PENDING_DECISION servedUnder the AUTHORITY_V2 P2-BR owner adoption record and the AUTHORITY_V2 P2-SETS record. Each is WITHHELD
// until its own digest has a registered AI editorial review.
export const PHU_MAU_WHB_UNIT_IDS=Object.freeze(['P2:thien_co:phu_mau:1']);
export const TU_TUC_WHB_UNIT_IDS=Object.freeze(['P2:thien_dong:tu_tuc:1']);
export const TAT_ACH_WHB_UNIT_IDS=Object.freeze(['P2:vu_khuc:tat_ach:1']);
export const P2BR_WHB_UNIT_IDS=Object.freeze([...PHU_MAU_WHB_UNIT_IDS,...TU_TUC_WHB_UNIT_IDS,...TAT_ACH_WHB_UNIT_IDS]);
```

Add `...P2BR_WHB_UNIT_IDS` after `...P2BR_BR1_UNIT_IDS` wherever the BR1 list is spread (`PALACE_FAMILY_UNIT_IDS`, `V3_UNIT_IDS`), together with the public identities, the same way the BR1 lists were added.

## 3. `backend/src/knowledge/v3Release/v3Inputs.js`

`PREPARED_PALACE_SOURCES`, after `'tat-ach-br1r2-cohort'`:

```js
 'wave-h-br-phu-mau':{ids:PHU_MAU_WHB_UNIT_IDS,lines:[59,148,149,150,151,152,153,818,820,821,836,837,838,839,840,841,842,843,844,845],soloIds:PHU_MAU_WHB_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-h-br-units/phu-mau-units-whb.json',sha256:'19901721a374356013ab429ebccbce186b3b0e4e94afd706defe2dd50982dbef'}},
 'wave-h-br-tu-tuc':{ids:TU_TUC_WHB_UNIT_IDS,lines:[202,203,204,205,206,207,601,604,610,611,623,624,625,626,627,628,629,630],soloIds:TU_TUC_WHB_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-h-br-units/tu-tuc-units-whb.json',sha256:'d9faf2cfc185e97d5a0eb11e58ba128646a9e085ab3fb688ae13ccb6e3c8ed18'}},
 'wave-h-br-tat-ach':{ids:TAT_ACH_WHB_UNIT_IDS,lines:[184,185,186,187,188,189,664,668,678,679,680,681,682,685],soloIds:TAT_ACH_WHB_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-h-br-units/tat-ach-units-whb.json',sha256:'6dfdfe49f9320a7cb33dd664e70f13a9aca7d9160f82f6c942cf9e9cbff180a0'}}
```

Registrations (same pattern as `V3_TAT_ACH_G2_REGISTRATION`), and add `...derivePhuMauWhbRecords(read),...deriveTuTucWhbRecords(read),...deriveTatAchWhbRecords(read)` to the record list after `...deriveTatAchBr1Records(read)`; import the three id lists:

```js
export const V3_PHU_MAU_WHB_REGISTRATION=Object.freeze({
 cohortId:'wave-h-br-phu-mau',
 cohort:'docs/engineering/release-preparation/wave-h-br-phu-mau/candidates.authored.json',
 cohortSha256:'59d24cc648922ab8efc3d8336ffbc0b156a9f2270fd67926c70176eeddb544d7',
 contentDigests:Object.freeze({"P2:thien_co:phu_mau:1":"a8f526fb6b33ceff6c4ad9bf51f6e519740390f12a5fe5289a76142febac2ffc"})
});
export const derivePhuMauWhbRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_MAU_WHB_REGISTRATION,PHU_MAU_WHB_UNIT_IDS,'PHU_MAU_WHB');
export const V3_TU_TUC_WHB_REGISTRATION=Object.freeze({
 cohortId:'wave-h-br-tu-tuc',
 cohort:'docs/engineering/release-preparation/wave-h-br-tu-tuc/candidates.authored.json',
 cohortSha256:'b44d151012222a25c86a8b748d507dd9d2fd1d431269e10a36550a20f8be4be9',
 contentDigests:Object.freeze({"P2:thien_dong:tu_tuc:1":"0e6cf147bffc92f5024e7eef41fa14caf36db62aca0fbe1ef24676b345235e7e"})
});
export const deriveTuTucWhbRecords=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_WHB_REGISTRATION,TU_TUC_WHB_UNIT_IDS,'TU_TUC_WHB');
export const V3_TAT_ACH_WHB_REGISTRATION=Object.freeze({
 cohortId:'wave-h-br-tat-ach',
 cohort:'docs/engineering/release-preparation/wave-h-br-tat-ach/candidates.authored.json',
 cohortSha256:'3fe39da70e9a45327f01644defc4ec485f5fa4471bc9272fbe2c50cf43ddb088',
 contentDigests:Object.freeze({"P2:vu_khuc:tat_ach:1":"cfef2a45e4c61caa208d18d4d4ec327e25b7ac75628f593925230e3256822e46"})
});
export const deriveTatAchWhbRecords=read=>derivePinnedPalaceCohort(read,V3_TAT_ACH_WHB_REGISTRATION,TAT_ACH_WHB_UNIT_IDS,'TAT_ACH_WHB');
```

The cohort-file sha256 values are of the bytes committed on this branch; the content digests are the dry-run values and must be re-derived after the registry pins are regenerated.

## 4. `scripts/release/prepare-p2-palace-cohort.mjs`

`COHORTS`, after `'tat-ach-br1r2-cohort'` (import the three id lists):

```js
 'wave-h-br-phu-mau':{ids:PHU_MAU_WHB_UNIT_IDS,lines:[59,148,149,150,151,152,153,818,820,821,836,837,838,839,840,841,842,843,844,845]},
 'wave-h-br-tu-tuc':{ids:TU_TUC_WHB_UNIT_IDS,lines:[202,203,204,205,206,207,601,604,610,611,623,624,625,626,627,628,629,630]},
 'wave-h-br-tat-ach':{ids:TAT_ACH_WHB_UNIT_IDS,lines:[184,185,186,187,188,189,664,668,678,679,680,681,682,685]},
```

## 5. `backend/src/knowledge/v3Release/v3Policy.js` and generated files

- Add the three source revisions (in `P2BR_WHB_UNIT_IDS` order) under a `// Wave H palace cohorts (wave-h-br-<palace>)` comment after the BR1 block; take the values from `node scripts/release/prepare-p2-palace-cohort.mjs --check --cohort=<id>` after steps 1-4 (not computed here).
- Regenerate the prepared records, the release artifact, the AI release ledger and the coverage matrix with the coordinator's usual commands. All three units must come out **WITHHELD** (`AI_NO_DECISION`).
- Then `scripts/release/prepare-ai-review.mjs --library v3` for each unit and a separately authorized independent registered review. The pre-registration bundles in `docs/engineering/release-preparation/wave-h-br-units/review-bundles/` keep null digests and are not reviews.

## 6. Coverage effect (static, nothing released)

If each unit later passes a fresh independent review and regression, 3 of the 54 unreleased cells could become covered: `phu_mau:thien_co`, `tu_tuc:thien_dong`, `tat_ach:vu_khuc` (114 to at most 117 of 168). Released by this work: 0.

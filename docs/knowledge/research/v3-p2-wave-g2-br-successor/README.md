# Wave-G2 successor: the solo-gate layout for the cohort loader

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). This is not a human, expert or owner decision and not a review. Nothing here is registered or released.

The frozen original packets in [`../v3-p2-wave-g2-br-units`](../v3-p2-wave-g2-br-units/README.md) are not edited. The new files are add-only: [`FROZEN.sha256.json`](FROZEN.sha256.json) pins them, the builders refuse to rewrite a committed file, and a change needs a new successor directory.

**Baseline.** `origin/main` `57735648`, where MDC-P2BR/1 is active. The owner record is `docs/planning/adoption/v2/P2-BR.adoption.v2.json`, sha256 `9311d01e…`.

## Why the successor exists

Registering the original G2 units failed with `P2_COHORT_EDITORIAL_OR_ANCHOR`. The prepared-cohort loader (`v3Inputs.js` `derivePreparedPalaceCohort`) admits a solo unit only when the condition root is the `host_stars` exact gate, or the first arm of a root `or`. The originals have a `condition and([gate, grade])`.

The successor keeps the meaning and moves the grade into the exclusion:

| Layout | Condition | Exclusion |
| --- | --- | --- |
| Original | `and([gate, G])` | `E` (the arms e1…en) |
| Successor | `gate` | `or([not(G), e1…en])` |

`G` is the original brightness tree: `H` for a 陷 clause, `or(M, V)` for a 廟旺 clause. Only `MDC-P2BR/1#P2-BR` answers it.

Kleene logic gives the same APPLIES set:

- A seat where `G` is decided as non-matching moves from DOES_NOT_APPLY to EXCLUDED.
- A seat where `G` is UNRESOLVED (閑, BR-CONTEST, unknown or no referent) stays withheld, so the layout fails closed.

`not` is used because the Wave 1 letter encoding has no negated 陷 and no negated 廟旺 form; it only has negated 廟 (`sourceBrightness.js` `decodeWave1Letters`). The G3 packet used that negated-廟 form because its clauses are 廟-keyed. The release gate code is unchanged.

## Equivalence witness

[`tools/equivalence.mjs`](tools/equivalence.mjs) evaluates every successor unit against its frozen original on 3456 engine-cast charts, the P2_IMPACT grid. Brightness goes through the production palace hook with the synthetic in-memory approval. The result, [`equivalence.generated.json`](equivalence.generated.json), shows **0 mismatches for all 10 units**:

- The APPLIES and UNRESOLVED chart sets are identical.
- DOES_NOT_APPLY plus EXCLUDED is identical.
- Every unit has at least one APPLIES chart.

## Packets

| Packet | Units | Status |
| --- | --- | --- |
| `huynh-de-units-g2s.json` | `P2:cu_mon:huynh_de:1`, `P2:tham_lang:huynh_de:1` | **clean** (cohort `wave-g2-br-huynh-de`) |
| `tai-bach-units-g2s.json` | `P2:thai_am:tai_bach:3`, `P2:tham_lang:tai_bach:2` | **clean** (cohort `wave-g2-br-tai-bach`) |
| `tat-ach-units-g2s.json` | `P2:thai_am:tat_ach:1` | **clean** (cohort `wave-g2-br-tat-ach`) |
| `tu-tuc-units-g2s.json` | `P2:tham_lang:tu_tuc:1` | **clean** (cohort `wave-g2-br-tu-tuc`; also waits on `MDC-P2SETS/1#P2-J2-604`) |
| `dien-trach-units-g2s.json` | `P2:tham_lang:dien_trach:1` | **clean** (cohort `wave-g2-br-dien-trach`) |
| `dien-trach-cu-mon-units-g2s.research.json` | `P2:cu_mon:dien_trach:5` | research only: CSI-D-061 is not in the published dispute closure |
| `quan-loc-units-g2s.research.json` | `P2:thai_am:quan_loc:2` | research only: CSI-D-052 |
| `thien-di-units-g2s.research.json` | `P2:thai_am:thien_di:1` | research only: CSI-D-043 and CSI-D-045 |

Two units are left out of the successor: `P2:thai_am:huynh_de:1` (Q-G2-KQ) and `P2:thai_am:no_boc:1` (Q-G2-ORDER). Their open operand is UNRESOLVED on every chart.

The unit ids are the original ids. The originals are unregistered, so the corpus keeps one unit per id.

The Vietnamese text is the frozen wave-G2 draft (`../../../engineering/release-preparation/wave-g2-br-cohorts/editorials.mjs`), unchanged, because only the tree layout changes. The cohort drafts follow the coordinator's builder approach (local commit `4c805d56`): one `wave-g2-br-<palace>/` directory per cohort, and a servedUnder that cites each contract's record. The builder is `../../../engineering/release-preparation/wave-g2-br-successor/build-candidates.mjs`, and the pre-registration bundles keep null digests.

## Editorial revision r2 (2026-11-15)

After the independent editorial reviews, five units were rejected and two approved: `P2:cu_mon:huynh_de:1` and `P2:tham_lang:tai_bach:2`. The text now lives in `../../../engineering/release-preparation/wave-g2-br-successor/editorials.mjs`. It is a copy of the frozen draft, which is not edited, and its editorialVersion is `wave-g2-br-vi/2`. Encodings are unchanged.

| Unit | Change |
| --- | --- |
| `P2:tham_lang:huynh_de:1` | 孤單 is now "cô đơn, lẻ loi"; it was amplified to "không có anh em". |
| `P2:tham_lang:tu_tuc:1` | There is no longer a claim of a same-entry 陷 clause, which J2:616 lacks. The Tân Biên alternative now says only that the clause would apply at Thìn and Tuất instead of Tý and Ngọ. |
| `P2:tham_lang:dien_trach:1`, `P2:thai_am:tai_bach:3`, `P2:thai_am:tat_ach:1`, and also `P2:cu_mon:huynh_de:1` and `P2:tham_lang:huynh_de:1` / `tu_tuc:1` | Every Toàn Thư Q&A quotation or attribution is dropped from the public text. The prepared-cohort source scope admits only J2 lines, so these could not be cited. They stay in the unit notes. For Tật Ách, the whole passage is dropped, including 值貪殺損目, so no limb is selectively omitted. |
| All 7 clean units | There is no "do AI đề xuất" or status wording. Each listed convention now states its alternative explicitly, including the SCOPE-1 alternative. A neutral count reading gets a neutral caution. Tật Ách glosses phong tật. |

The freeze manifest records this as revision 2. The earlier hashes are kept, and the unit packets are unchanged.

## Editorial revision r3 (2026-11-15, second review)

A second independent review found that the public text stated brightness-table grades, Tân Biên grades and other-entry sentences that no cited line carried (MEDIUM). Revision r3 (`wave-g2-br-vi/3`, editorial text only, encodings unchanged) fixes this:

- Each host star's Juan 2 position lines are now cited and mapped per unit in the sentenceMap, and the public text quotes them:
  - Thái Âm: J2:255-258, plus the verse line J2:260 "酉戌亥垣為得地".
  - Cự Môn: J2:294-299.
  - Tham Lang: J2:273, 275-277, the 閑 line J2:57 and the verse line J2:282 "四墓貪狼廟旺宮".
- The other-entry lines are cited:
  - J2:639 and J2:641 (Tài Bạch Vũ Khúc and Liêm Trinh with Tham Lang);
  - J2:770 and J2:772 (Điền Trạch);
  - J2:609 (Tử Tức Vũ Khúc);
  - J2:664 and J2:666 (Tật Ách).
- These statements are dropped, because a cohort cannot cite them:
  - every Tân Biên grade, and the alternative derived from it;
  - the Juan 3 comparison;
  - the research-variant (dị bản) statement;
  - the single-copy corpus remark;
  - the false claim that the Tử Vi entry has a Tham Lang Điền Trạch sentence.
- Each unit maps only the lines its own text rests on, so J2-644 no longer appears under the Tham Lang Tài Bạch unit.
- The Hỏa Tinh limb wording is now literal: "có thành có bại … hoạnh phát".

The prepared-cohort loader accepts the extra J2 lines once the cohort's `PREPARED_PALACE_SOURCES` `lines` list them, as in the block above. I re-ran the dry-run with that temporary registration: all 7 compile and prepare, with no refusal.

## Compile and prepare dry-run (done; shared files restored)

[`tools/dry-run.mjs`](tools/dry-run.mjs) ran with the registration patch below applied **in the working tree only**. I restored the shared files with `git checkout --` before committing.

- **Compile:** every clean unit is valid, wave 5. The pending decisions are `MDC-P2BR/1#P2-BR`, and for `P2:tham_lang:tu_tuc:1` also `MDC-P2SETS/1#P2-J2-604`.
- **Prepare:** `derivePreparedPalaceCohort` returned a record for all 5 cohorts and all 7 clean units.
- **Closure:** `loadPublishedP2Palaces` loads with 95 palace-family units, and the published dispute closure is unchanged at 31 ids.

## Proposed coordinator patches (not applied)

1. `backend/scripts/registerPalaceUnits.mjs`: append these families after the Batch H line, then run `node backend/scripts/registerPalaceUnits.mjs --write`:

```js
        // Wave-G2 successor (v3-p2-wave-g2-br-successor): clean MDC-P2BR/1-gated solo packets.
        {id:'huynhdeg2s',palace:'huynh_de',packetRef:`${R}v3-p2-wave-g2-br-successor/huynh-de-units-g2s.json`},{id:'taibachg2s',palace:'tai_bach',packetRef:`${R}v3-p2-wave-g2-br-successor/tai-bach-units-g2s.json`},{id:'tatachg2s',palace:'tat_ach',packetRef:`${R}v3-p2-wave-g2-br-successor/tat-ach-units-g2s.json`},{id:'tutucg2s',palace:'tu_tuc',packetRef:`${R}v3-p2-wave-g2-br-successor/tu-tuc-units-g2s.json`},{id:'dientrachg2s',palace:'dien_trach',packetRef:`${R}v3-p2-wave-g2-br-successor/dien-trach-units-g2s.json`}
```

2. `backend/src/knowledge/v3Release/v3Inputs.js` `PREPARED_PALACE_SOURCES`: add these entries. Re-check each sha256 at application time.

```js
 'wave-g2-br-huynh-de':{ids:['P2:cu_mon:huynh_de:1','P2:tham_lang:huynh_de:1'],lines:[57,273,275,276,277,282,294,295,296,297,298,299,562,563,568,569,570,571,572,573,574],soloIds:['P2:cu_mon:huynh_de:1','P2:tham_lang:huynh_de:1'],
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/huynh-de-units-g2s.json',sha256:'22f23aea3facd4923fccb6b53cf8e320562a62dd611ac3895fcfa21c0dd86c2d'}},
 'wave-g2-br-tai-bach':{ids:['P2:thai_am:tai_bach:3','P2:tham_lang:tai_bach:2'],lines:[57,255,256,257,258,260,273,275,276,277,282,639,641,644,645,653,654,655,656,657,658,659,660,661],soloIds:['P2:thai_am:tai_bach:3','P2:tham_lang:tai_bach:2'],
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/tai-bach-units-g2s.json',sha256:'2d381d6e1b03899e807adbe2afb237d38a8a24b99c94e8dc21e34cc18ea6a255'}},
 'wave-g2-br-tat-ach':{ids:['P2:thai_am:tat_ach:1'],lines:[255,256,257,258,260,664,666,672,673,678,679,680,681,682,683,684,685],soloIds:['P2:thai_am:tat_ach:1'],
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/tat-ach-units-g2s.json',sha256:'585f4662bdc87b67b36debd9288e1405df92ec208e9a530c3c8462cc9318e991'}},
 'wave-g2-br-tu-tuc':{ids:['P2:tham_lang:tu_tuc:1'],lines:[57,273,275,276,277,282,601,604,609,616,623,624,625,626,627,628,629,630],soloIds:['P2:tham_lang:tu_tuc:1'],
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/tu-tuc-units-g2s.json',sha256:'9af3cd27ad69bd815d637e41febbeee4d3588057ef70f13e78523f23fd40289b'}},
 'wave-g2-br-dien-trach':{ids:['P2:tham_lang:dien_trach:1'],lines:[57,273,275,276,277,282,770,772,775,780,781,782,783,784,785,786,787],soloIds:['P2:tham_lang:dien_trach:1'],
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/dien-trach-units-g2s.json',sha256:'c3c6709cfc6dbf4e3a92c28d6b97fe1d4adbcd580b4ad8fa2d5aafbaf1534a60'}},
```

3. **Cell disputes** (published, soft) to list under each cohort's `disputes`, if the coordinator wants them disclosed:
   - CSI-D-060 for `P2:tham_lang:dien_trach:1`;
   - CSI-D-036 for `P2:tham_lang:tai_bach:2`;
   - CSI-D-030 for `P2:tham_lang:tu_tuc:1`.
4. **Unit-id lists** in `v3Content.js`, the `COHORTS` map of `scripts/release/prepare-p2-palace-cohort.mjs`, and the regeneration of the release artifact all belong to the coordinator.

## Files

| File | What it does |
| --- | --- |
| `units.src.mjs` | Derives each successor unit from the frozen original. |
| `build-units.mjs` | Builds the packets. `--check` verifies; `--write` refuses to rewrite a committed packet. |
| `tools/equivalence.mjs` | Runs the equivalence witness. |
| `tools/dry-run.mjs` | Runs the compile and prepare dry-run, which needs the temporary registration. |
| `tools/freeze.mjs` | Writes the add-only manifest once. |
| `validate-wave-g2-successor.mjs` | The validator. |
| `validate-wave-g2-successor.test.mjs` | The test file. It was not run here. |

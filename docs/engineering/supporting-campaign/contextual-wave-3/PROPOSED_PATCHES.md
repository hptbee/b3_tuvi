# Contextual wave 3: proposed registration wiring (for the coordinator; NOT applied)

This file is a plan only. The author did not edit any shared file. It follows the Kiếp Sát pattern (`P2:kiep_sat:menh:1`, `P2:kiep_sat:tat_ach:1`; research packet `v3-p2-supporting-kiep-sat`, cohort `supporting-kiep-sat-context-1`, pins `supporting-kiep-sat-context-registry-pins.v1.json`). It also records the one structural difference: every wave 3 unit cites **Toàn Thư** (J2 or J3), not Tân Biên.

## 0. Eligibility

Of the 47 proposals, **5 have a host-only condition and no exclusion**. They are the only ones a registration could ever APPLY without a further ruling:

| Proposal | Proposed unit |
|---|---|
| `SUP-CTX3:da_la:phu_mau:J2-L842` | `P2:da_la:phu_mau:1` |
| `SUP-CTX3:da_la:tat_ach:J2-L683` | `P2:da_la:tat_ach:1` |
| `SUP-CTX3:hoa_tinh:phuc_duc:J2-L813` | `P2:hoa_tinh:phuc_duc:1` |
| `SUP-CTX3:linh_tinh:phu_mau:J2-L844` | `P2:linh_tinh:phu_mau:1` |
| `SUP-CTX3:dia_kiep:menh:J2-L500:female` | `P2:dia_kiep:menh:2` (sensitive-content editorial check required) |

The other 42 evaluate UNRESOLVED on every host match until the operand rulings in README §Escalations 1–2 are made. They can be registered WITHHELD for review, but no chart will APPLY them. The coordinator decides whether to register them now or after the rulings. Their `dependencies` list `RULING:<operand>` for every condition or exclusion operand.

Before any registration, run a CO-1 check for each cell. Any major-star entry in the same J2 palace section whose trigger can co-occur and whose verdict runs against the proposal must be recorded as a relation or dispute. `relations.json` currently has no supporting edge for these cells.

## 1. New supporting source family (shared code; coordinator)

`SUPPORTING_T1` accepts only Tân Biên.

- `backend/src/knowledge/semantics/interpretationV3/p2Encoding.js` `checkedContext`, supporting branch. It requires `raw.locator.source==='T1'` and `source.sourceId==='thai-thu-lang-tan-bien'`. Add a second accepted pair that is keyed by the registration family, not by the unit:
  `{locator.source ∈ {'J2','J3'}, sourceId:'ziwei-quanshu-iztro-transcription'}`. Keep the existing span rule (`span===raw.clause`, `endLine-line<16`). The units in `p2-units.proposed/` already use the span form with `endLine===line` and `clause` equal to the whole line, so no separate single-line path is needed.
- Emit `sourceFamily:'SUPPORTING_TOAN_THU'` for such families (line 214). Then, in `p2SupportingContext.js` line 84, accept `SUPPORTING_TOAN_THU` for the new pins only.
- The family descriptor gains `sourceKind:'TOAN_THU_J2'` or `'TOAN_THU_J3'`. A J2 family must never accept a J3 locator, and the reverse is also true.

## 2. Research packet and registry pins

1. Create `docs/knowledge/research/v3-p2-supporting-toan-thu-wave3/`. Start its units files from `p2-units.proposed/j2-wave3-units.json` (and `j3-wave3-units.json` if Thiên Mã is included). For units chosen for registration, set `encodeStatus:'READY'` and `blockers:[]`. The `RULING:*` and family blockers are release gates, so state them in the README.
2. Copy `build-pins.mjs` from `v3-p2-supporting-kiep-sat`, and add the J2 (`b824c61e…d4a7`) and J3 (`bc1a8d8f…e35b`) witness files plus this folder's `candidates.generated.json` and `freeze.json` to `expectedFiles`. Families:
   - `supporting-toan-thu-j2-wave3`: the stars and palaces of the registered J2 units;
   - `supporting-toan-thu-j3-wave3`: `thien_ma` / `phu_the`, only if J3 support is added.
3. Write `backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-wave3-context-registry-pins.v1.json` (`b3.supporting-p2-registration/1`).
4. In `p2Encoding.js`, load and freeze the pins, then append their `families` to `supportingContextFamily()`.
5. In `p2SupportingContext.js`, add `loadSupportingToanThuWave3Sources`, `loadP2SupportingToanThuWave3Context` and `loadPublishedP2SupportingToanThuWave3Context`, and add the descriptor to `verifySupportingPublishedClosure`.

## 3. Cohort preparation

Create `docs/engineering/release-preparation/supporting-toan-thu-wave3-context-1/`, mirroring `supporting-kiep-sat-context-1/`.

`toan-thu-wave3.authored.json` has the same keys (`schema`, `cohortId`, `about`, `author`, `unitsRef`, `sources`, `candidates`). For each unit:

- `TT3-<STAR>-<PALACE>-CLAUSE`: `path` = J2 file, `startLine` = `endLine` = the line, `sha256` = `lfLineSha256` from `candidates.generated.json` `sourceLines`, `hashMethod: LF_SPAN_NO_TERMINAL_LF`, `original` = the raw line, `sourceId` `ziwei-quanshu-iztro-transcription`, `editionId` `iztro-juan2-2f00e2ab0c80`, `sourceFamily` `TOAN_THU_J2_IZTRO_TRANSCRIPTION`;
- `TT3-<STAR>-<PALACE>-CONTEXT`: the record's `context` span (palace section, or star-entry span for Mệnh), with `spanLfSha256`;
- `TT3-MAPPING`: this folder's `candidates.generated.json` (`FULL_FILE_BYTES`);
- `TT3-SOURCE-DESCRIPTOR`: `docs/knowledge/research/phutinh-sources-wave3/sources.generated.json` (`FULL_FILE_BYTES`);
- `TT3-UNITS`: the research units file.

Copy each candidate's `editorial` **verbatim** from `candidates.generated.json`, so that `pins.generated.json` `editorialDigest` stays bound. Use `anchors {hostStarId, functionPalaceId, cohostStarIds:[], cohostMode:'NAMED_IN_CONDITION'}`, and take `sentenceMap` from the record, mapping limb ids to the cohort source ids. `verify.mjs` writes `handoff.json` and checks that each record is `AI_NO_DECISION` and WITHHELD.

## 4. V3 release inputs (shared; coordinator)

1. `backend/src/knowledge/v3Release/v3Content.js`:
   - add `SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS=[…registered unit ids…]` and append it to `V3_UNIT_IDS`;
   - add a `PUBLIC_IDENTITIES` entry per unit, `[starId, palace, [], valence.toLowerCase()]`. For example, `'P2:da_la:phu_mau:1':['da_la','phu_mau',[],'unfavourable']`, `'P2:dia_kiep:menh:2':['dia_kiep','menh',[],'unfavourable']`.
2. `backend/src/knowledge/v3Release/v3Inputs.js` `cohortRecords`:
   - add `toanThu3=pin.sourceFamily==='TT_SUPPORTING_WAVE3'` to `supporting`;
   - replace the fixed `u.locator.source!=='T1'` test with `u.locator.source!==(toanThu3?u.locator.source:'T1')`, and also require `['J2','J3'].includes(u.locator.source)` when `toanThu3`;
   - scope check: `SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS.includes(u.unitId)` with `cohostStarIds` equal to `[]`;
   - require the per-unit `TT3-*-CLAUSE`, `TT3-*-CONTEXT`, `TT3-MAPPING`, `TT3-SOURCE-DESCRIPTOR` and `TT3-UNITS` refs (`V3_SUPPORTING_SOURCE_SCOPE`);
   - add `V3_SUPPORTING_TOAN_THU_WAVE3_REGISTRATIONS` (cohort path and SHA-256, units path, unitIds), `SUPPORTING_TOAN_THU_WAVE3_CONTENT_DIGESTS` from the first derive, and `deriveSupportingToanThuWave3Records(read)` (a copy of `deriveSupportingKiepSatRecords`), and append the function in `deriveV3Packet`.
3. `backend/src/knowledge/v3Release/v3Policy.js`: add the definition digests to `DEFINITIONS` with the comment `// Toàn Thư wave 3 supporting contextual (supporting-toan-thu-wave3-context-1, registration only; unreviewed WITHHELD).`
4. `backend/src/knowledge/v3Release/v3Execution.js`: add a cached, fail-closed routing `supportingToanThu3=supportingContextRegistry(root,loadPublishedP2SupportingToanThuWave3Context,SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS)`, modelled on the `supportingKiepSat` block (lines 141, 208–211).
5. `sectionScopeNotices.js`: check whether any registered palace is a notice palace (OD-H5-SCOPE-01), and if so add the companion notice.

## 5. Builders (coordinator-owned artifacts)

- `node backend/scripts/buildV3Release.mjs --write` adds the registered units as WITHHELD `AI_NO_DECISION` candidates. Sync `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json` as in `36373b79a`.
- `buildContextualRelease.mjs --check` and `buildStarRelease.mjs --check` should show no change.
- Regenerate `supporting-campaign/inventory.generated.json`, then `contextual-wave-2/build.mjs --write` (or a successor table that takes J2/J3 as an input family; see the wave 3 research README). The registered cells become `CANONICAL_WITHHELD`. Run the docs inventory regenerator at merge.

## 6. Review and acceptance (not performed by the author)

- Run `prepare-ai-review.mjs --library v3 --star <recordStarId>` per record. Two independent registered reviewers are needed, recorded with `record-ai-review.mjs`. The author must not review.
- Tests to add: `supportingToanThuWave3P2.test.mjs` (pins, mutation rejection, exact line integrity, and J2/J3 family separation) and `supportingToanThuWave3V3Registration.test.mjs` (WITHHELD, `AI_NO_DECISION`, exact public identity). Add engine-cast controls through the natal engine for each registered cell: host present, host absent, female and male natives for `P2:dia_kiep:menh:2`, and the 1967-07-20 uncertain-calendar control (NOT_EVALUABLE). Update `backend/test/fixtures/v3CommittedRelease.mjs` counts.

Source authentication and rights stay UNRESOLVED. Registration does not mean review or release.

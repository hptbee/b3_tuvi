# Implementation handoff: after an owner decision on D-1/D-6 for P2 (not before)

**Status: RESEARCH ONLY.**
- Nothing here may be implemented until the owner has decided Q1-Q4 of [OWNER_DECISION_PACKAGE.md](OWNER_DECISION_PACKAGE.md) and recorded that decision in an owner adoption record.
- The locators below are at baseline `9c85cdc3`. Re-check them before editing.
- **Decided (2026-11-15):** [OD-D1D6-P2-01](../../../planning/adoption/OD-D1D6-P2-01.decision.md) (Q1 = B, Q2 no, Q3 limited, Q4 = D6-B). [OD-D1D6-P2-01a](../../../planning/adoption/OD-D1D6-P2-01a.clarification.md) adds one rule for P2 palace units only: at a 閑 seat every brightness leaf is UNRESOLVED (`OVERLAY_PENDING_QBR01A`), never answered from the printed base grade. The Mệnh R12 rule is unchanged. The decided profile is `W2_FOLD_P2` (21 / 5 / 1 / 0 / 0; 7 cells decided at every seat).

## 1. Where the code must change (Option B, D1-B extended to P2)

| # | Location | Today | Change after the decision |
|---|---|---|---|
| 1 | `backend/src/knowledge/semantics/domainContracts/d1Brightness.js:127` (`createD1Hook`), guard at `:132` | Any `node.target !== 'menh'` returns `UNRESOLVED` with `PALACE_BRIGHTNESS_NOT_DECIDED` (or `DN_GRADE_OPEN` for `thai_duong`) | Open the guard only for J2 palace clauses and only when the new palace key is active. Keep the guard for every other case. The lookup must stay "the branch of the function palace holding the star" (`paletteOf(env.normalized, node.target)`, `:136`); a governed palace is never treated as occupied. Keep BR-CONTEST/1, R13 no-referent, UNKNOWN_CELL and fold checks unchanged. For palace leaves the 閑 overlay is strict (OD-D1D6-P2-01a): any leaf at a 閑 seat is `OVERLAY_PENDING_QBR01A`; the Mệnh R12 path is unchanged |
| 2 | Same file: DN branch `:149-164` | Thái Dương decided only if `dnCombined`, Mệnh only | Only if Q3 = extend: DN-COMBINED for palace targets, with the same DN-AGREE/1 boundary (子 night, 午 day, else `DN_BOUNDARY_OPEN`) |
| 3 | Same file: seat-label path (`evaluateSeatLabel` `:239`, hard-coded `'menh'` at `:253`, `:256`); `branchLeaves` `:196-198` | Mệnh-only by design (PR #560) | Leave unchanged unless the decision covers P2 seat-label rows explicitly |
| 4 | `backend/src/knowledge/semantics/domainContracts/contracts.js:166` (`P2_REACHABLE_DECISION_KEYS`); `DK` `:139`; contracts `:103` | D-1 is excluded (comment `:159-165`) | Add the new palace key (proposed `MDC-P2BR/1`, or the id the owner chooses) as a contract and decision. Add it to `P2_REACHABLE_DECISION_KEYS`. Do **not** add `MDC-D1-D6/1#D1` itself: the Mệnh record does not cover palaces |
| 5 | `contracts.js:49-55` (`D1_PROFILE_PIN`), `:62-67` (`BR_CONTEST`), `:69-72` (`D1_DISPUTES`) | W2 pin `f5bfb1c5…`; 8 contest cells; B10D18 and B4D08 disclosures | Reuse the same W2 pin. Edit `BR_CONTEST` only if Q1a retires 天梁申 (FX-1). Extend the disclosures to palace units where they change a leaf |
| 6 | `backend/src/knowledge/semantics/domainContracts/adoptionPins.json` (5 pins; `:6` = `77007cff…` for the v1 delegated record) | No palace record | Pin the owner adoption record of the new key. That record is written and approved by the owner; no agent may author it |
| 7 | `backend/src/knowledge/v3Release/v3Runtime.js:24` (`V3_DOMAIN_AUTHORITY_BASE='57eee207…'`), `:28` (`V3_DOMAIN_AUTHORITY_V2_BASE=null`) | The D-1 record is not on the runtime base; the V2 lane is off | Activation (U1) needs a minted trusted base that contains the record. This is an authority and engineering step, separate from the decision |
| 8 | `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:120` (D-1 hook only for `locatorSource === 'J2'`), `:139` (disputes keyed on `ctx.menhBranch`), `:241-251` | Mệnh wiring | Pass the palace branch to `d1Disputes` for palace units. Keep `createProfileNotBoundHook` for non-J2 clauses (BR-BIND/1) |
| 9 | `backend/src/knowledge/semantics/interpretationV3/p2Encoding.js:13,120`; `palaceSuccessors.js:21,38`; `backend/src/knowledge/v3Release/v3Inputs.js:1038` (`SERVED_UNDER`) | They refuse any blocker outside `P2_REACHABLE_DECISION_KEYS` | No code change. They follow item 4 automatically. Add tests |
| 10 | `backend/src/knowledge/semantics/domainContracts/p2-domain-decisions.v1.json:28` (`notAdopted` lists D-1) | D-1 not adopted for P2 | Changed only by the owner's record, not by engineering |
| 11 | `backend/src/knowledge/semantics/sourceBrightness/bindings.js:5-15` (`adopted:false`) | Binding not adopted | Driven by the adoption record, never edited to `true` by hand |
| 12 | Coverage generator `scripts/planning/build-chinhtinh-coverage.mjs:282-316` and `docs/knowledge/research/chinhtinh-remaining-cells/remaining-cells.json` | 27 cells classed BLOCKED_D1 from a single `D-1` blocker | After the decision, re-class by clause. 8 of the 27 have another blocker (pair scope, BR-CONTEST, DN, D-3) or no referent ([P2_IMPACT.md](P2_IMPACT.md)). Do not count any cell as released until its unit is released |
| 13 | D-6 display (only if Q4 = D6-B): `backend/src/engine/starCatalog.js:113-151`; `frontend/src/components/PalaceBox.jsx:14-17`; `PalaceDetails.jsx:33`; `StarExplorer.jsx:74` | Unlabelled T1 letters, including the 8 unsourced supporting rows | Label the 14 Chính Tinh "theo Tân Biên". Show "chưa có nguồn" for Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Hóa. Values never change (`backend/src/data/starStatus.json` stays byte-identical) |

## 2. Tests to add (backend unit first, then targeted integration; no browser E2E)

Per [TEST_STRATEGY](../../../engineering/quality/TEST_STRATEGY.md), browser E2E needs a browser-only risk, and none exists here; a D-6 label could at most need one component test.

**Unit tests:**
1. `createD1Hook` with the palace key **inactive**: every palace target is still `PALACE_BRIGHTNESS_NOT_DECIDED`. This is the regression guard; the validator here asserts the same at baseline.
2. With the key **active**, for each of the 21 `W2_FOLD_P2` (decided rule) class-1 cells, the positive and negative witnesses of `witnesses.json` give MATCH and NO_MATCH. `build-p2.mjs` holds the clause split and evaluation the tests can reuse. Charts are recast exactly as in [CHART_WITNESSES.md](CHART_WITNESSES.md).
3. Fail-closed seats stay UNRESOLVED or CONTESTED, with their own reasons:
   - BR-CONTEST: 貪狼 辰戌丑未, 太陰 酉戌亥, 天梁 申;
   - 閑 (strict for P2, OD-D1D6-P2-01a: favourable and 陷 leaves alike): 貪狼 寅, 天機 巳, 破軍 申, 天梁 酉;
   - UNKNOWN: 破軍 and 天梁 巳亥;
   - NO_REFERENT: 巨門 陷.
4. BR-BIND/1: a non-J2 clause on a palace target gives `PROFILE_NOT_BOUND`, and T1 is never consulted.
5. BR-ATTRIBUTION/1: where the evaluated J2 grade and the displayed T1 letter differ, both are disclosed, for example 貪狼 Tí (W2 旺地 vs T1 H).
6. Thái Dương palace leaves: `DN_GRADE_OPEN` unless Q3 extends DN-COMBINED; then only Tý-hour and Ngọ-hour seats decide.
7. `P2_REACHABLE_DECISION_KEYS` contains the new key and never `MDC-D1-D6/1#D1`.

**Integration tests:**

8. A palace unit listing the new key compiles under `p2Encoding.js`. A unit listing `MDC-D1-D6/1#D1` still fails `PALACE_DECISION_BLOCKER_INVALID`.
9. The release regression: no released unit changes except those the owner's release adds. The `v3-release.v1.json` diff is reviewed.
10. The coverage generator re-classes the 27 cells by clause and never counts a withheld unit as released.

## 3. Things not to touch

- `backend/src/data/starStatus.json`, and any brightness value (D-6 is labels only).
- `docs/planning/adoption/**`: the existing records `M3-D1-D6.ai-delegated.json`, its v2 copy and `M3-D1-D6.adoption.proposed.json`, and the existing pins. A new owner record is added, never edited in.
- The W2, WQC and RT profile files (`backend/src/data/brightness-profiles/*.json`), their content sha256 values and their `approval` blocks. Approval comes from the owner's record.
- The Mệnh scope of `MDC-D1-D6/1#D1`. The palace decision is a new key, not a widening of the old record.
- Frozen research packets under `docs/knowledge/research/**`, including the errata DR-E01 and DR-E02. They are recorded here, not fixed in place.
- No crosswalk between TB and the Chinese scales; no fallback from W2 to T1 or WQC; no merging of 廟 and 旺.

## 4. Open separate finding: T1 grades in structural formation matching (outside D-1)

`POST /api/combinations/match` (route at `backend/src/http/requestLog.js:7`) evaluates formation conditions with the engine's T1 letters:
- `backend/src/data/formulaV1.mjs:8` defines `BRIGHT = ['M', 'V', 'Đ']`;
- `backend/src/engine/combinationMatch.js:118-130` (`hamOnPlacement`) requires `brightness === 'H'`.

The catalog prose is withheld (`backend/src/engine/combinationPublic.js:4-10`), so this is a structural match, not an interpretation. But it does apply the Tân Biên table to formation definitions whose source may be the 全書. `formulaV1.mjs:3` notes that `rulesV2.json` stays the researched runtime snapshot, and its entries carry a `rulesV2Disposition` (e.g. `:90`).

This is not a D-1 question and is not changed by any option here. It needs its own targeted check:
- which formation definitions carry a brightness condition;
- from which source;
- whether a served claim depends on them.

# OD-THAT-SAT-19-ISOLATED-01: Isolated Promotion of `M3:menh:that_sat:19` (`wave2ThatSat19IsolatedSuccessor.js`)

## How this decision was given and recorded

- On `2026-12-06`, the repository owner issued explicit written delegation **`OD-DEL-CARBON-ULTIMATE-01`** ([`OD-DEL-CARBON-ULTIMATE-01.decision.md`](OD-DEL-CARBON-ULTIMATE-01.decision.md)) and recorded it on GitHub at [`https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-7455652225`](https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-7455652225), authorizing **`gemini-4-carbon-high`** to evaluate and decide eligible domain, technical, and campaign-dependency rulings across the `ULTIMATE-SUPPORTING` scope (including Major-Star campaign dependency §7: `M3:menh:that_sat:19` isolated promotion via `wave2ThatSat19IsolatedSuccessor.js`).
- Under `OD-DEL-CARBON-ULTIMATE-01`, two independent `gemini-4-carbon-high` passes examined Family 8 (`M3:menh:that_sat:19` isolated loader):
  - Primary domain analysis: [`ULTIMATE-SUPPORTING.primary-analysis.md`](records-2026-12-06/ULTIMATE-SUPPORTING.primary-analysis.md) (`sha256: 614a962cb29a2b172a0a2d4ed89b5c8939010356327bf178a997f3bf063844a2`, §3.8).
  - Independent adversarial review: [`ULTIMATE-SUPPORTING.adversarial-review.md`](records-2026-12-06/ULTIMATE-SUPPORTING.adversarial-review.md) (`sha256: 1a14eaeda8468459429509e1a0873a3e29d42d05276d275ddc11b46b872b04f6`, §4.8).
- Under the simplified owner-decision workflow (effective `2026-11-01`), no cryptographic key or commit signature is required or claimed. Every option selection recorded here is an AI choice made under Owner delegation, not an Owner-authored option selection.

## Problem & Frozen-Lineage Constraint

1. **False-positive leak on female solo-host `入廟` charts with `Quyền + Lộc`:** `M3:menh:that_sat:19` (`J2:361` female verse `女命愁逢七殺星...無男女，不免刑夫歷苦辛`) was rejected post-publication (`OD-PP-1`, `v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ-cc85b0998da8-pp1.json`) because frozen `M3:menh:that_sat:09a` (`J2:349` `女人入廟加權祿，旺夫益子`) checked `權祿` only in `menh` (missing `tam phương tứ chính` `['menh','thien_di','tai_bach','quan_loc']`) and lacked an active `LIVE_PEER` relation to `M3:menh:that_sat:19`, allowing `M3:menh:that_sat:19` to fire `APPLIES_UNDER_CONVENTION` on Case A (`Lộc Tồn` in `Mệnh`) and Case B (`Quyền + Lộc` in `tam phương tứ chính`) charts.
2. **Direct mutation of `wave2-relation-successors.v1.json` prohibited:** Because `successorLineage` embeds `wave2-relation-successors.v1.json`'s whole-file SHA-256 into every unit touched by that file, editing `wave2-relation-successors.v1.json` directly mutates already-released `M3:menh:liem_trinh:09` (`18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`) and violates `0` released digest drift.

## Decision as implemented (`OD-THAT-SAT-19-ISOLATED-01`)

1. **Non-mutating opt-in isolated channel (`{ isolatedThatSat19: true }`):**
   - Frozen `wave2b-units.json`, `wave2-relation-successors.v1.json`, `wave2-unit-successors.v1.json`, `wave2-remaining-menh-relations.v1.json`, and `wave2-registry-pins.v1.json` remain `100%` untouched on disk, and default `loadWave2Sources(root)` remains unchanged for all historical Wave 2 callers.
   - `v3Execution.js` passes `{ isolatedThatSat19: true }` to `loadWave2Sources(root, { isolatedThatSat19: true })`, substituting `M3:menh:that_sat:09a`'s `CONJUNCTIVE_ZONE` `['menh','thien_di','tai_bach','quan_loc']` preview in memory, registering `W2B-TS19-TS09A` (`LIVE_PEER`, `UNRESOLVED`), and evaluating `M3:menh:that_sat:09a` under `m3Intrinsic` across all `5` Tứ Hóa profiles so all `6` Case A/B false-positive charts return `CONTESTED` while all `4` clean positive charts return `APPLIES_UNDER_CONVENTION`.
2. **Isolated `definition.lineage` & successor cohort staging:**
   - `v3Inputs.js` attaches `W2B-TS19-TS09A` (`docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-19-09a-relation.v1.json`, `sha256: d0453daa11ae2ff742888f4013a05c25d53b1c1546ea78329a3376a2ba2db4cd`) exclusively to `M3:menh:that_sat:19`'s `definition.lineage`, leaving `M3:menh:liem_trinh:09` (`18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`) and all other `270` released units at `0` digest drift.
   - `V3_WAVE_COHORTS` binds `M3:menh:that_sat:19` to successor cohort `docs/engineering/release-preparation/menh-that-sat-19-isolated-cohort/candidates.authored.json` carrying the verified Wave 15 Vietnamese prose (preserving unsoftened classical female/kin clauses per `OD-INTERP-02` and Rule G non-certainty), keeping `M3:menh:that_sat:19` `WITHHELD` (`AI_NO_DECISION` on its new `contentDigest`, with historical `[approved, rejected -pp1]` decisions on `cc85b0998da8...` preserved immutably in `ai-release-ledger.json`) pending fresh Round-2 `carbon-high-editorial` verification.

## What it does not decide

- Grants **zero** automatic editorial approval or publication to `M3:menh:that_sat:19`.
- Does **not** lift or alter the `10` remaining hard-withheld V3 units (`5` `pha_quan:menh`, `4` `quan_loc:1`, `1` `loc_ton:dien_trach:1`).
- Does **not** authenticate any source or clear any rights.

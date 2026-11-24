# Supporting-Star Wave 14 (Workstream B) — Technical Prerequisites & 24 Pure-J2 Tier-1 Staged Batches (`33 -> 41 -> 55 -> 57`)

> **Strict Governance Lock (`INERT_STAGED_PURE_J2_RELEASE_BATCHES_AWAITING_OWNER_ADOPTION`):** `ownerAuthorized: false`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
> This package prepares deterministic post-adoption staged cohorts for the **24 pure-J2 Tier-1 cells** (`33 -> 41 -> 55 -> 57`) while isolating the **4 `WS-CONTRIB` Batch K1 Khốc–Hư cells** behind `GATE-RIGHTS-WIKISOURCE-02`. It never activates `scope-003`, never mutates `v3-release.v1.json` or `adoptionPins.v2.json`, and claims zero live releases.

## 1. Technical Prerequisites Completed (Wave 13 Carbon Review §6.2 Guardrails)

1. **`v3Inputs.js:90` `namedStars()` Extension for `supgrp_cohost.stars`:**
   - Extended `namedStars()` in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js) so `{ op: "supgrp_cohost", stars: [...] }` contributes every string star ID in `n.stars` to the set checked by `cohortRecords()` (`v3Inputs.js:155`).
   - Verified **zero digest drift** across all `248` existing V3 records (`237` `RELEASED` + `11` `WITHHELD`) via `node backend/scripts/buildV3Release.mjs --check`.
2. **`supportingPendingEval.js` Fail-Closed Hardening (`:81`, `:170`, `:248`):**
   - **`:81` (`cohostStarIds` default from `unit.anchors`):** Defaults `cohostStarIds` on `supset_*` and `supctx_zone_tail` leaves from `p2Unit.cohostStarIds` / `p2Unit.anchors.cohostStarIds` / `p2Unit.anchors.stars` when `leaf.cohostStarIds` is omitted, and fails closed (`INVALID_COHOST_STARS`) on `null` or malformed `cohostStarIds`/`anchors`.
   - **`:170` (Kleene `AND`/`OR` order):** Gate/validation `UNRESOLVED` reasons fail closed immediately (never masked by `NO_MATCH` in `and` or by `MATCH` in `or`), while condition-side `NO_MATCH` dominates semantic 3-valued `UNRESOLVED` in `and` conjunctions (`UNRESOLVED ∧ NO_MATCH = NO_MATCH` regardless of leaf order; and with `kleeneOrder: true`, inline `EXCLUDED` also dominates semantic `UNRESOLVED` for `109/109` pure-J2 / `125/125` full Tier-1 Kleene parity).
   - **`:248` (Explicit source check for `brightness`):** Inspects `source`, `sourceId`, `sourceFamily`, `originSourceTag`, `sourceProvenance`, `locator`, `binding`, `w1Line`/`j3Line`, and `requireExplicitSource: true`, failing closed (`PROFILE_NOT_BOUND`) on any non-J2 or sourceless unit under `requireExplicitSource: true`.

## 2. Staged Pure-J2 Release Waves (`33 -> 41 -> 55 -> 57`) & Rights-Gated Isolation

| Wave / Bucket | Contract Scope | Cells (`Progression`) | Controls | Source & Rights Gate | Status |
| --- | --- | :---: | :---: | --- | --- |
| **Wave 14A** (`WAVE_14A_SUPBR_BATCH_C`) | `MDC-SUPBR/1` + active `MDC-SUPCTX/1` (Batch C) | **`+8`** (`33 -> 41`) | `33` | Pure `TOAN_THU_J2` (`derived-juan2.txt`, `IZ-TRANSCRIPTION`) | `WITHHELD` (`0` live `MATCH`, `8/8` sim `MATCH`) |
| **Wave 14B** (`WAVE_14B_SUPSET_BATCH_DE`) | `MDC-SUPSET/1` + `MDC-SUPBR/1` + active `MDC-SUPCTX/1` (Batch DE) | **`+14`** (`41 -> 55`) | `62` | Pure `TOAN_THU_J2` (`derived-juan2.txt`, `IZ-TRANSCRIPTION`) | `WITHHELD` (`0` live `MATCH`, `14/14` sim `MATCH`) |
| **Wave 14C** (`WAVE_14C_SUPGRP_BATCH_K2`) | `MDC-SUPGRP/1` + active `MDC-SUPCTX/1` (Batch K2: `van_khuc:huynh_de`, `van_xuong:huynh_de`) | **`+2`** (`55 -> 57`) | `14` | Pure `TOAN_THU_J2` (`derived-juan2.txt`, `IZ-TRANSCRIPTION`) | `WITHHELD` (`0` live `MATCH`, `2/2` sim `MATCH`) |
| **Excluded (`excludedByRightsGate`)** | `MDC-SUPGRP/1` (Batch K1: `thien_hu:menh`, `thien_hu:phu_mau`, `thien_khoc:menh`, `thien_khoc:phu_mau`) | **`4` excluded** (`57 -> 61` gated) | `16` | `WS-CONTRIB` (`qing-ku-xu.txt` `oldid=7913704`) — **`GATE-RIGHTS-WIKISOURCE-02`** | `EXCLUDED_BY_RIGHTS_GATE` |

## 3. Multi-Regime Bundling Consistency (`4` Bundled Pure-J2 Units)

All 4 multi-regime bundled units from [`supbr-prepared-cohorts.json`](../supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json) and [`wave14-prepared-cohorts.json`](../supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json) are normalized with explicit sub-regime `requiredDecisions` union checks and zero-orphan explicit union predicates:

| Unit ID | Wave | J2 Line | Regimes | Top-Level & Sub-Regime Union `requiredDecisions` | Normalization Proof |
| --- | :---: | :---: | :---: | --- | --- |
| `P2:da_la:phuc_duc:1` | Wave 14B | `J2:812` | `4` (`doc_thu`, `miao`, `xian`, `gia_cat`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-SOLO`, `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-JI` | Exact union of 4 regimes; explicit 4-limb union AST has `0` orphaned keys and `5/5` control parity. |
| `P2:kinh_duong:thien_di:1` | Wave 14B | `J2:707` | `3` (`miao`, `miao_gia_cat`, `xian`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-JI` | Exact union of 3 regimes; explicit 3-limb union AST has `0` orphaned keys and `5/5` control parity. |
| `P2:van_khuc:no_boc:1` | Wave 14A | `J2:728` | `3` (`miao`, `xian`, `malefic_tail`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE` | Direct predicate closure equals exact union of 3 regimes (`0` orphaned keys, `5/5` control parity). |
| `P2:da_la:tai_bach:1` | Wave 14A | `J2:658` | `3` (`xian`, `miao`, `khong_kiep`) | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE` | Direct predicate closure equals exact union of 3 regimes (`0` orphaned keys, `6/6` control parity). |

## 4. Artifact Inventory & Verification

| Artifact | Summary | File LF SHA-256 |
| --- | --- | --- |
| [`tier1-24-pure-j2-staged-batches.v1.json`](./tier1-24-pure-j2-staged-batches.v1.json) | `24` pure-J2 staged candidates (`8 + 14 + 2`) across `109` controls + `4` `excludedByRightsGate` Batch K1 cells (`packageSha256: 4b86d6bd4fd12d51c4af96ca3326d3af71463e4c212dd16975a2385528d04332`) | `4751dfc015f1ffaae1b15d267fc90b760b85b86982c33f1c164f22fc3ce8d47a` |

### Verification Commands

- `node docs/engineering/release-preparation/supporting-wave14-tier1-batches/build-and-verify.mjs --check`
- `node backend/scripts/buildV3Release.mjs --check`
- `node --test backend/test/supportingWave14Tier1Prereqs.test.mjs`
- `node scripts/check-doc-links.mjs`

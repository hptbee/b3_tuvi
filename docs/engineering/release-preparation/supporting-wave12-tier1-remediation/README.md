# Supporting-Star Wave 12 — Tier-1 28-Cell Editorial Remediation Pack & 145-Cell Pipeline Audit

> **Strict Governance Lock (`INERT_FORWARD_ONLY_EDITORIAL_REMEDIATED_PACK`):** `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
> Nothing in this directory mutates frozen Wave 5–11 manifests, adopts a domain contract, clears edition rights, authenticates sources, fabricates Gemini editorial approval, or changes runtime serving (`33/948`).

## 1. Generated Artifacts (`--write` / `--check`)

Run `node docs/engineering/release-preparation/supporting-wave12-tier1-remediation/build-and-verify.mjs --check` to verify LF-only determinism and canonical self-digests:

| Artifact | Scope | Counts | LF SHA-256 |
| --- | --- | --- | --- |
| [`tier1-28-editorial-remediated.v1.json`](./tier1-28-editorial-remediated.v1.json) | Forward-only Wave 12 Tier-1 28-cell pack fixing all `18/28` Wave 11 editorial precheck defects (`28` flag occurrences -> `0`) | `28` units, `28` cells, `125` controls (`28/28` `PASS_PRECHECK`, `0` live `MATCH`, `125/125` expected parity) | `5d385ee704dda4dce4c62eae0c507f6f6ccea7aaafa1f253812fa7f461940b5e` |
| [`wave12-pipeline-remediation-audit.v1.json`](./wave12-pipeline-remediation-audit.v1.json) | Formal audit of Wave 11 `12` `unusedRequiredDecisions` units, Kleene vs sequential divergence proof, and `CAT3C` (`5`) + `CAT3D` (`59` cells / `61` units) defect remediation | `10` prerequisite-closure + `2` regime-collapse units; `1` Kleene S1 proof; `66` `CAT3C+CAT3D` units audited (`66/66` post-overlay editorial pass) | `099c26e00bb0132f25b331fe1d824fc069b6cd14221b4c0449be18ed0db255a4` |

## 2. Summary of Key Proofs & Remediations

1. **Wave 11 `unusedRequiredDecisions` Audit (`12` Batch DE units):** Formally distinguishes **`10` genuine prerequisite-closure units** (where `op: "supset_ji"` requires `MDC-SUPCTX/1#SUP-ZONE` under [`SUPPORTING_DECISION_CONTRACT_SUPSET.md`](../../../planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md) Statement S1 — **KEEP**) from **`2` multi-regime Boolean OR absorption units** (`P2:da_la:phuc_duc:1` at `J2:812` and `P2:kinh_duong:thien_di:1` at `J2:707`, where `brightness(入廟) | brightness(陷地)` covers all `8/8` reachable placements in [`wave14-prepared-cohorts.json`](../supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json) and absorbed `supctx_solo` / `supset_ji` out of the top-level AST while keeping the full `requiredDecisions` gate lock for the bundled prose).
2. **Kleene vs Sequential Divergence Proof (`P2:van_xuong:dien_trach:1:tamPhuongUnresolved`):** Proves against `J2:780` (`文昌會諸吉田園廣置，加羊陀火鈴空劫敗祖。`) and [`SUPPORTING_DECISION_CONTRACT_SUPCTX.md`](../../../planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md) S1 (`SUP-EX1`) & S2 (`SUP-ZONE`) that Kleene `DOES_NOT_APPLY` in `p2PendingOutcome` is **intentional classical S1 exclusion semantics**: on `{1984-07-01 04:00}`, `linh_tinh` sits in host `dien_trach` (`SUP_EX1_ADVERSE_TAIL_IN_HOST`) while `thien_ma` sits in opposite `tu_tuc` (`HOI_OUTSIDE_HOST`). Sequential `evaluateSupportingPendingUnit` short-circuits left-to-right on `items[1]` (`UNRESOLVED`), whereas swapping `items[1]` and `items[2]` yields `EXCLUDED`. On malefic-free host witness `{1985-07-22 08:00}`, both evaluators agree on `UNRESOLVED` (`HOI_OUTSIDE_HOST`, `125/125` parity).
3. **Tier-1 28-Cell Forward-Only Editorial Remediation (`18/28` units fixed -> `28/28` `PASS_PRECHECK`):** Resolves all `28` Wave 11 findings (`STAR_SELF_MISNAME_IN_EXCLUSION: 1`, `CONDITION_OVERCLAIMS_TAM_PHUONG_VS_HOST_PREDICATE: 2`, `INTERNAL_RULESET_META_WORDING: 3`, `TERMINOLOGY_DRIFT_DOC_THU_VS_DON_THU: 5`, `UNSUPPORTED_VE_BINH_HOA_CLAIM: 3`, `LEGACY_SYSTEM_ATTRIBUTION_PHRASE: 14`) with exact `fieldSha256Map` and `paragraphSha256List` recalculation while keeping Wave 10/11 files untouched.
4. **`CAT3C` (`5` OR-Partial) & `CAT3D` (`59` Tier-2 Cells / `61` Units) Concrete Defect Audit:** Documents and provides non-mutating remediation specs for `2` `P2_DECISION_NOT_USED:MDC-SUPBR/1#SUP-BR` traps (`P2:kinh_duong:menh:1`, `P2:van_khuc:menh:1`), `27` collapsed-`unresolved` decision-key mismatches, `66` `op: "unresolved"` internal-condition schema divergences, the `J2:655` non-disjoint sibling conflict in `batch-l`, `14` units with numeric-gender witness replacements + `1` genuine `HOST_ABSENT:van_khuc@quan_loc` witness for `P2:van_khuc:quan_loc:1`, and `11` editorial precheck overlays (`66/66` post-overlay pass).

## 3. Verification

- `node docs/engineering/release-preparation/supporting-wave12-tier1-remediation/build-and-verify.mjs --check`
- `node --test backend/test/supportingWave12Tier1Remediation.test.mjs backend/test/supportingWave11ReadinessAudit.test.mjs`
- `node scripts/check-doc-links.mjs`

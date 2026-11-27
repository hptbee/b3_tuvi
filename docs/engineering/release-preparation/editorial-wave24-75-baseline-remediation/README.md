# Anti 2 Wave 24 (Workstream A: A01–A10) — 75-Unit Baseline Trine & Opposite-Palace Disclosure Remediation

> **Mandatory Governance Lock (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false`
> - Zero mutations to `backend/src/**`, `backend/test/v3TrineDisclosure.test.mjs`, `backend/test/fixtures/v3TrineDisclosureBaseline.json`, `docs/planning/**`, `.b3/**`, or committed `REVISIONS-1..31` / `REVISIONS-32` / Wave 23 `REVISIONS-33` targets.

---

## 1. Deliverables & Canonical Digest

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`wave24-editorial-75-baseline-remediation.v1.json`](wave24-editorial-75-baseline-remediation.v1.json) | Complete A01 inventory of all `75` committed baseline units (`65` `TRINE_ONLY` + `10` `BOTH_OPPOSITE_AND_TRINE`), `5` disjoint `15`-unit star-family cohorts (`COHORT_A1..COHORT_A5`), A07 `10` dual-disclosure remediations, A08 terminology audit, A09 isolated in-memory simulation + `16`-unit / `64`-scenario `evalPredicateAst` real-chart witnesses, and A10 Anti 1 handoff index | `befa50a7c000d1bace487838874439dc6e76a2444604b78fdcf0bbff36eed2a7` |
| [`README.md`](README.md) | Executive overview, reconciliation with PR `#991` (Wave 23), cohort partition summary, and verification commands | Pins `befa50a7...` |
| [`SEMANTIC_TERMINOLOGY_AND_COHORT_AUDIT.md`](SEMANTIC_TERMINOLOGY_AND_COHORT_AUDIT.md) | Workstream A08 semantic & terminology audit (`đồng cung`, `xung chiếu`, `cung đối diện`, `tam hợp`, `tam phương tứ chính`, non-evaluation phrasing) with real positive/negative `evalPredicateAst` counterexamples and per-cohort AST patterns | Verified |
| [`ANTI1_POST_RELEASE_CORRECTION_HANDOFF.md`](ANTI1_POST_RELEASE_CORRECTION_HANDOFF.md) | Workstream A10 cohort-grouped Anti 1 `post_release_correction` handoff, non-conflicting revision/QA ID policy after `REVISIONS-33`, and `b3-release-policy/3` review checklist | Pins `befa50a7...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, path hygiene, markdown links, `packageSha256`, `proofReceiptSha256`, 20-key governance locks, live `v3-release.v1.json` + `readV3Inputs` reconciliation, all `75` candidate digests & `v3Content` / Rule G / trine-lint checks, isolated `75 -> 0` simulation, and `64` live `evalPredicateAst` witnesses | Deterministic check |
| [`anti2Wave24Editorial75Remediation.test.mjs`](../../../../backend/test/anti2Wave24Editorial75Remediation.test.mjs) | Focused `node --test` regression suite verifying A01–A10 invariants, `0` overlap with `#991`, `75 -> 0` simulated baseline drop, and all `64` `evalPredicateAst` chart witnesses | Focused test |

---

## 2. Workstream A01 — Inventory & Wave 23 (`#991`) Reconciliation

Evaluated directly against commit `28f083d383a003682edf5632090edb47705f8b92` (`v3-release.v1.json` `248` candidates, `readV3Inputs()` `248` records, and [`v3TrineDisclosureBaseline.json`](../../../../backend/test/fixtures/v3TrineDisclosureBaseline.json) `75` committed unitIds):

1. **Current `main` lint state on `28f083d3`:**
   - `14` hard failures (`MDC-P2SETS/1#P2-KIAN`, `#P2-SISHA`, or `#P2-SHA`)
   - `102` baseline-class offenders (`75` committed baseline + `27` `newOffenders`)
   - `0` fixed entries in the committed `75`-unit baseline.
2. **Reconciliation against Wave 23 ([`wave23-trine-disclosure-remediation.v1.json`](../editorial-wave23-trine-disclosure-remediation/wave23-trine-disclosure-remediation.v1.json), `#991`):**
   - Wave 23 (`#991`) audited the `41` non-baseline failures (`14` hard + `27` newOffenders), confirmed `25` false positives cleared by PR `#968`, and staged `REVISIONS-33` / `V3-QA-11..26` for the `16` separate non-baseline editorial defects (`12` hard + `4` newOffenders).
   - **Overlap with the `75` baseline units:** **`0`** (`0/75` unitIds overlap with `#991`'s `16` staged units).
3. **Committed `75`-unit baseline breakdown:**
   - All `75/75` units are currently `publication: "released"` in `v3-release.v1.json` and `decision: "approved"` in `ai-ledger.json`.
   - **`65` `TRINE_ONLY` units:** disclose `cung đối diện` (though `63` of those `65` overstate that opposite-palace adverse stars suppress display in AST, which is corrected here to AST-accurate phrasing) and omit the required `tam hợp` non-evaluation disclosure.
   - **`10` `BOTH_OPPOSITE_AND_TRINE` (A07 dual-disclosure) units:** omit **both** opposite-palace (`OPPOSITE`) and `tam hợp` (`TRINE && NOT_EVALUATED`) disclosures.
   - **False positives & predicate defects:** `0/75` false positives; `0/75` predicate defects (`EDITORIAL_DISCLOSURE_OMISSION` only).

---

## 3. Workstreams A02–A07 — Five Disjoint 15-Unit Cohorts & 10 Dual-Disclosure Units

| Cohort | Workstream | Star Families (Counts) | Total | `TRINE_ONLY` | `BOTH_OPPOSITE_AND_TRINE` (A07) |
| :--- | :---: | :--- | :---: | :---: | :---: |
| `COHORT_A1` | A02 | `tu_vi` (`11`) + `vu_khuc` (`2`) + `thai_duong` (`2`) | `15` | `15` | `0` |
| `COHORT_A2` | A03 | `thien_phu` (`9`) + `thien_co` (`6`) | `15` | `15` | `0` |
| `COHORT_A3` | A04 | `thien_tuong` (`9`) + `thien_dong` (`6`) | `15` | `14` | `1` |
| `COHORT_A4` | A05 | `cu_mon` (`8`) + `that_sat` (`7`) | `15` | `10` | `5` |
| `COHORT_A5` | A06 | `liem_trinh` (`5`) + `pha_quan` (`5`) + `thien_luong` (`4`) + `thai_am` (`1`) | `15` | `11` | `4` |
| **Total** | **A02–A07** | **All 13 major-star families in baseline** | **`75`** | **`65`** | **`10`** |

The **10 A07 dual-disclosure units** (no double-counting — counted once in their assigned cohorts above):
1. `P2:thien_tuong:tat_ach:1` (`COHORT_A3`)
2. `P2:cu_mon:phu_the:1` (`COHORT_A4`)
3. `P2:cu_mon:thien_di:1` (`COHORT_A4`)
4. `P2:that_sat:huynh_de:1` (`COHORT_A4`)
5. `P2:that_sat:phu_the:1` (`COHORT_A4`)
6. `P2:that_sat:tat_ach:1` (`COHORT_A4`)
7. `P2:liem_trinh:phu_the:1` (`COHORT_A5`)
8. `P2:pha_quan:phu_mau:1` (`COHORT_A5`)
9. `P2:pha_quan:tat_ach:1` (`COHORT_A5`)
10. `P2:thien_luong:thien_di:1` (`COHORT_A5`)

---

## 4. Workstream A09 — Isolated Simulation & `evalPredicateAst` Real-Chart Witnesses

- **Isolated in-memory simulation (zero disk mutations):**
  - Applying all `75` staged remediations drops targeted baseline offenders **`75 -> 0`** under both `main` (`v3TrineDisclosure.test.mjs`) and PR `#968` lint rules, with **`0` regressions** on non-baseline records (`14` hard / `27` new under `main`; `12` hard / `4` new under PR `#968`).
  - Combining all `75` staged remediations with `#991`'s `16` staged remediations yields **`0` hard failures and `0` offenders** across the full `248`-candidate corpus under PR `#968`.
  - All `75/75` candidates preserve `sourceRevision`, `servedUnder`, `conditionVi`, `paragraphs`, `cautionVi`, `detailVi`, `relationNoticeVi`, `attributionVi`, `sourceDisclosureVi`, and pass `validPublicEditorial`, `validPublicContent`, `!rightsWordingIn`, and Rule G (`newRuleGPersonalPredictionHits === 0`).
- **Real chart witnesses (`16` units × `4` scenarios = `64` `castLocalChart` + `evalPredicateAst` evaluations):**
  Covering all `5` cohorts (`COHORT_A1..COHORT_A5`) and all `10` A07 dual-disclosure units, proving `APPLIES` when AST-tested adverse stars sit in `cung đối diện` or `hai cung tam hợp` (non-evaluated zones), `EXCLUDED`/`UNRESOLVED` when AST-tested adverse stars sit in `functionPalaceId` (`bản cung`), and `DOES_NOT_APPLY` when the host condition fails.

---

## 5. Verification Commands

```bash
node docs/engineering/release-preparation/editorial-wave24-75-baseline-remediation/verify.mjs --check
node --test backend/test/anti2Wave24Editorial75Remediation.test.mjs
```

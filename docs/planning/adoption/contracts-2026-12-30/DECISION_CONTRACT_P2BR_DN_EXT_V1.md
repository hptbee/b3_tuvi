# Decision Contract — `MDC-P2BR-DN-EXT/1` (`P2BR-DN-EXT-DFR/1`) — Three-Palace `Tý`/`Ngọ` Thái Dương Brightness Extension

- **Contract ID:** `MDC-P2BR-DN-EXT/1` (`adoptionName: "P2BR-DN-EXT"`)
- **Decision Spec:** [`p2br-dn-ext-decisions.v1.json`](./p2br-dn-ext-decisions.v1.json) (`id: "P2BR-DN-EXT-DFR/1"`, LF SHA-256 `de402d7a5220f9362c59223206e595793a80e178c490824be78f738961e346f6`)
- **Authority Lane:** `AUTHORITY_V2` (`AUTHORITY_V2.scope-009.json`, Commit 2)
- **Delegation Reference:** [`OD-DEL-CARBON-PHASE13-01`](../OD-DEL-CARBON-PHASE13-01.decision.md) (`OWNER-DELEGATION-2026-12-30`, `AI_DELEGATED_DOMAIN_DECISION`)
- **Primary Analysis:** [`PHASE13-SCOPE009-CONTRACTS.primary-analysis.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.primary-analysis.md) (`agentId: a778130b6f994671a`, `conversationId: c756eff2-3076-4385-8741-cb3ea950c74a`, LF SHA-256 `f04b6cac13a0a643903caa112f48b880b1a39ae8f105778b89bd88f65db23131`)
- **Independent Adversarial Review:** [`PHASE13-SCOPE009-CONTRACTS.adversarial-review.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.adversarial-review.md) (`agentId: a474f78c0e8d4e9b5`, `conversationId: d8041991-2038-4aa3-9733-00949897e645`, LF SHA-256 `971ea039a889d1b35be494ebde769fae5d8cd80320a931d701d730c85f4bd1f5`)
- **Governance Status:** `PROPOSED_AWAITING_OWNER_MERGE_TO_MAIN` · `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `expertVerified: false` · `claimedReleasedDelta: 0`

## Statement `S1` -> `MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01`

1. **Strict 3-Palace Scope (`quan_loc` Excluded):** Extends the unaltered `DN-AGREE/1` (`hourBranch === 1` [`Tý`, `NIGHT`], `hourBranch === 7` [`Ngọ`, `DAY`]) + `COMBINED` `combinedThaiDuongLeaf` (`B_DAY = ['廟', '旺']`, `B_NIGHT = ['陷']`) Thái Dương brightness evaluator strictly to the **3 non-Mệnh function palaces**:
   - `phu_the` (`J2:579` `太陽廟旺` `['M', 'V']`)
   - `dien_trach` (`J2:768` Limb 4 `陷地逢羊陀火鈴空劫全無` `['H']`; Limb 1 `太陽入廟` stays fail-closed)
   - `phu_mau` (`J2:822` Limbs 2–3 `陷地克父` / `加羊陀火鈴空劫克父母早` `['H']`; Limb 1 `太陽入廟` stays fail-closed)
2. **Explicit `quan_loc` Exclusion & Anti-Inflation Lock:** `quan_loc` (`J2:740`) is **explicitly excluded** because its brightness-gated clause uses only single-letter `太陽入廟` (`['M']`), which evaluates to `0 / 144` `MATCH` (`UNRESOLVED` `DN_GRADE_DISAGREE` on `DAY` and `NO_MATCH` on `NIGHT`) under unaltered `combinedThaiDuongLeaf`. Inflating single-letter `入廟` (`['M']`) to `['M', 'V']` on `J2:740`, `J2:768` Limb 1, or `J2:822` Limb 1 is strictly forbidden.
3. **Zero Change to `DN_BOUNDARY_OPEN` (`10` Intermediate Hours):** All `10` intermediate birth hours (`2, 3, 4, 5, 6, 8, 9, 10, 11, 12`) remain strictly `UNRESOLVED` (`DN_BOUNDARY_OPEN`).
4. **Co-Host, Notice & Editorial Locks:**
   - Single-star clauses authored under this contract MUST enforce `MDC-P2-SCOPE1` solo-vs-cohost separation across `{Tý, Sửu, Tuất, Hợi}` (separating solo `{Tý, Tuất}` from `Sửu` `太陰同` and `Hợi` `巨門同`) and `{Dần, Mão, Thìn, Tỵ, Ngọ}` (separating `Dần` `巨門同` and `Mão` `天梁同`).
   - Every `phu_mau` unit MUST embed `SECTION_SCOPE_NOTICES.phu_mau` verbatim in `relationNoticeVi` AND disclose non-evaluation of the separate cross-palace two-luminary `J2:818` `反背` preamble without netting.
   - Classical unfavourable/kin polarity (`克父`, `克父母早`, `早娶克`, `全無`) stays unsoftened (`OD-INTERP-02`) with non-deterministic classical framing (`Rule G`).
   - Frozen `P2BR_DN_PALACES` (`['no_boc', 'tai_bach']`), `CT13_DN_PALACES` (`['huynh_de', 'tu_tuc', 'tat_ach']`), and `P2_REACHABLE_DECISION_KEYS` remain untouched; `P2BR_DN_EXT_PALACES` (`['phu_the', 'dien_trach', 'phu_mau']`) and `P2BR_DN_EXT_REACHABLE_DECISION_KEYS` are strictly additive.

## Explicit `leftUnresolved`

- All `10` intermediate birth hours (`DN_BOUNDARY_OPEN`).
- `quan_loc` (`J2:740`) and single-letter `入廟` (`['M']`) limbs on `dien_trach` (`J2:768` Limb 1) and `phu_mau` (`J2:822` Limb 1) (`DN_GRADE_DISAGREE`).
- Cross-palace two-luminary `J2:818` `反背` preamble evaluation.
- `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.

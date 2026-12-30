# Decision Contract — `MDC-CT13-06-J1-SUP/1` (`CT13-06-J1-SUP-DFR/1`) — Bounded Local `J1` Supporting-Star Excerpts

- **Contract ID:** `MDC-CT13-06-J1-SUP/1` (`adoptionName: "CT13-06-J1-SUP"`; distinct from `MDC-CT13-06-J1/1` in `j1-contract-proposal.v1.json`, which stays byte-identical and `INERT`)
- **Decision Spec:** [`ct13-06-j1-sup-decisions.v1.json`](./ct13-06-j1-sup-decisions.v1.json) (`id: "CT13-06-J1-SUP-DFR/1"`, LF SHA-256 `9e3d81b37c26100792abf2b9e31a402160ffd4d499e25d431740dbeefddcee2d`)
- **Authority Lane:** `AUTHORITY_V2` (`AUTHORITY_V2.scope-009.json`, Commit 2)
- **Delegation Reference:** [`OD-DEL-CARBON-PHASE13-01`](../OD-DEL-CARBON-PHASE13-01.decision.md) (`OWNER-DELEGATION-2026-12-30`, `AI_DELEGATED_DOMAIN_DECISION`)
- **Primary Analysis:** [`PHASE13-SCOPE009-CONTRACTS.primary-analysis.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.primary-analysis.md) (`agentId: a778130b6f994671a`, `conversationId: c756eff2-3076-4385-8741-cb3ea950c74a`, LF SHA-256 `f04b6cac13a0a643903caa112f48b880b1a39ae8f105778b89bd88f65db23131`)
- **Independent Adversarial Review:** [`PHASE13-SCOPE009-CONTRACTS.adversarial-review.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.adversarial-review.md) (`agentId: a474f78c0e8d4e9b5`, `conversationId: d8041991-2038-4aa3-9733-00949897e645`, LF SHA-256 `971ea039a889d1b35be494ebde769fae5d8cd80320a931d701d730c85f4bd1f5`)
- **Governance Status:** `PROPOSED_AWAITING_OWNER_MERGE_TO_MAIN` · `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `expertVerified: false` · `claimedReleasedDelta: 0`

## Statement `S1` -> `MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01`

1. **Disambiguation & Major-Star / `J1 問天梁` Lock:**
   - `docs/engineering/release-preparation/phase5d1-ws4-j1-contracts/j1-contract-proposal.v1.json` (`MDC-CT13-06-J1/1`, LF SHA-256 `ccf638735ed7e5e12eec6dafc58f923a15c8f42dec902fb46efecc2e49ca9c2f`) stays **byte-identical, unreferenced in `AUTHORITY_V2`, and `INERT`**.
   - Grants **`0` authority** for major-star units (`category === "chinh_tinh"`) or locally absent `J1 問天梁` (`that_sat:dien_trach`, `tham_lang:tat_ach`, `thien_luong:tat_ach`).
   - Added strictly via additive `J1_SUP_REACHABLE_DECISION_KEYS` (never `P2_REACHABLE_DECISION_KEYS` and never mutating frozen `SUPPORTING_REACHABLE_DECISION_KEYS`).
2. **Exact Source Pins (`MIT` `iztro@2f00e2ab` Local Excerpts Only):**
   - `docs/knowledge/research/knowledge-first-batch-9/qa-assistants-excerpt.txt` (`sha256: e86b5411a65688e22d39d9a81d92a7427b081ba9f12899f3eb6c33f6d1247661`)
   - `docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt` (`sha256: d77f1e9344638b547a92b05b0e85cc7cc17bfbcb60f6522fd6a88221ead710cf`)
3. **Strictly `5` Verified Clean Clause Groups (`7` Per-Star Supporting Units):**
   - **`J1-SUP-01` (`qa-assistants:3`, `ta_phu @ menh`, 1 unit):** `左輔帝極主宰之星，守身命諸宮降福...溫重賢曉` — `menh` only, excluding `旺地封贈` (`OD-SUPBR-EXT-01`), guarded by `not(any_in_zone('tam_phuong_tu_chinh', 'menh', ['hoa_tinh', 'linh_tinh', 'hoa_ky']))`.
   - **`J1-SUP-02` (`qa-assistants:6`, `huu_bat @ menh` general, 1 unit):** `右弼帝極主宰之星，守身命文墨精通...僧道清閑` — `menh` only, guarded by `not(any_in_zone('tam_phuong_tu_chinh', 'menh', ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'hoa_ky']))` (preserving `P2:huu_bat:menh:1` `derived_fallback` reachability).
   - **`J1-SUP-03` (`qa-assistants:6`, `huu_bat @ menh` female, 1 unit):** `女人賢良有誌，縱四殺沖破，不為下賤` — `gender === -1` at `menh`, guarded by `not(any_in_zone('tam_phuong_tu_chinh', 'menh', ['hoa_ky']))`.
   - **`J1-SUP-04` (`juan1-fawei:17` Limb 2, `hoa_tinh @ thien_di` & `linh_tinh @ thien_di`, 2 units):** `火鈴到遷移，長途寂寞` — conservative `CO_HOST_ONLY` `same_palace('thien_di', ['hoa_tinh', 'linh_tinh'])`, unsoftened `polarity: "unfavourable"` (`OD-INTERP-02`).
   - **`J1-SUP-05` (`juan1-fawei:20` Limb 1, `dia_khong @ phuc_duc` & `dia_kiep @ phuc_duc`, 2 units):** `福德遇空劫，奔走無力` — conservative `CO_HOST_ONLY` `same_palace('phuc_duc', ['dia_khong', 'dia_kiep'])`, canonical `GR-01` `thien_khong` school disclosure, unsoftened `polarity: "unfavourable"` (`OD-INTERP-02`), AND **mandatory same-PR `REVISIONS-n` concise complement upgrades (`< 600` words, zero absence claims across all `servedTexts`) on `P2:dia_khong:phuc_duc:1` & `P2:dia_kiep:phuc_duc:1`** when released.

## Explicit `leftUnresolved` (Held Fail-Closed)

- `juan1-fawei:17` Limb 1 `羊陀守疾厄，眼目昏肓` (`dist === 2`, `SUPGRP_NEVER_COHOST_PAIRS`, `OPEN:YANG_TUO_FAWEI_QUANTIFIER`).
- `qa-assistants:3` `紫府祿權若得三合沖照` (`OPEN:QUYEN_LOC_IDENTITY` + `OPEN:SAN_HE_CHONG_ZHAO_ZONE`), `qa-assistants:6` `紫府吉星同垣` (`OD-SUP-QUANTITY-01`), `qa-assistants:8-11` joint `歌曰` (`失君為無用`, `若在紫微位`, `定二婚`/`兩妻成` vs `J2:595`, `若與廉貞並`, `喜居日月側`), `juan1-fawei:7` `左右會於紫府`, and `juan1-fawei:13` `紅鸞差逢貪宿`.
- `玄媼三宮` / `刑殺守子宮` / `相貌加刑殺` (`MDC-SPEC-AUX-VAR/1`), `旺地`/`閑位`/`陷地` (`OD-SUPBR-EXT-01`), `刑囚`, standalone `沖破`, `D-7` `行限`/`流年`, `Rule G` child-sex, `守身命->Thân` (`MDC-COSTAR/1`), and all locally absent `J1 問天梁` major cells.
- `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.

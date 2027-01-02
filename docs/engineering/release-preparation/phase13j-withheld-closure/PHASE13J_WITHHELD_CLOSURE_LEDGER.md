# Phase 13J — Canonical `23`-Historical + `192`-Live `WITHHELD` & `6`-Unservable Closure Ledger

- **Historical Baseline SHA:** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e`
- **Canonical Release Artifact (`v3-release.v1.json`) LF SHA-256:** `3dfc3b90b97f11b47cb485e2f9e73eb9670b35dd11f36bef8aa6295ee4ed0a85`
- **Canonical Ledger (`ai-release-ledger.json`) LF SHA-256:** `f3f91260d31b4161cc8a3f54bfb6817ffaf801712614e5b8f15ce99236e3a422`
- **Ledger JSON Digest:** `5a45e825dd0673c4152d03e99efce36f46f45b374dd21ec1513eaf6b91c6c6f0`
- **Live Inventory:** `1847` registered = `1655` `RELEASED` (`1644` live-served + `11` contract-held) + `192` `WITHHELD` (**`0` with `publicContent`**).

## 1. Live `192` `WITHHELD` Breakdown by Authoritative Policy Reason

| Policy Reason | Count |
| --- | ---: |
| `AI_REJECTED` | 118 |
| `SUPERSEDED_BY_CO1_NONNET_SUCCESSOR` | 58 |
| `AI_NO_DECISION` | 14 |
| `MDC_LEVELC_MAJOR_DERIVED_CELL_HELD_PENDING_BASE_OR_FALLBACK` | 1 |
| `SUPERSEDED_BY_CU_MON_TU_TUC_2` | 1 |
| **Total `WITHHELD`** | **192** |

## 2. Historical `23` `WITHHELD` (on `78bac5be`) Exact Disposition

- Promoted to `RELEASED` via Carbon High editorial approval in Phase 13 (**`2`**): `P2:thien_phu:phu_the:2`, `P3:formation:tai_loc_giap_ma:1`
- Preserved `WITHHELD` (**`21`**): zero `publicContent` exposure.

| Unit ID | Live Status | Exact Disposition | `hasPublicContent` |
| --- | --- | --- | --- |
| `P2:cu_mon:phuc_duc:4` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:cu_mon:quan_loc:5` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:cu_mon:tat_ach:2` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:cu_mon:tu_tuc:1` | `withheld` | `PRESERVED_WITHHELD:SUPERSEDED_BY_CU_MON_TU_TUC_2` | `false` |
| `P2:liem_trinh:tai_bach:4` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:liem_trinh:tai_bach:6` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:linh_tinh:phuc_duc:3` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:loc_ton:dien_trach:1` | `withheld` | `PRESERVED_WITHHELD:AI_NO_DECISION` | `false` |
| `P2:loc_ton:tu_tuc:2` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:thai_duong:phu_the:3` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:thai_duong:phuc_duc:6` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:thien_co:phuc_duc:4` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:thien_co:quan_loc:5` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:thien_phu:phu_the:2` | `released` | `PROMOTED_RELEASED_VIA_P13E01_REVISIONS_91` | `true` |
| `P2:thien_phu:phuc_duc:3` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:van_khuc:tai_bach:3` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2:van_khuc:tai_bach:4` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2M3:pha_quan:menh:04a` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2M3:pha_quan:menh:05` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2M3:pha_quan:menh:07` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2M3:pha_quan:menh:12` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P2M3:pha_quan:menh:14` | `withheld` | `PRESERVED_WITHHELD:AI_REJECTED` | `false` |
| `P3:formation:tai_loc_giap_ma:1` | `released` | `PROMOTED_RELEASED_VIA_SCOPE009_CARBON_HIGH` | `true` |

## 3. Historical `6` Unservable Released Major Units + `5` `MDC-LEVELC/2` Held Supporting Units

| Unit ID | Category | Disposition | Rationale |
| --- | --- | --- | --- |
| `M3:menh:thai_duong:02a` | `ALLOWLISTED_DEAD_MAJOR` | `PRESERVED_HONESTLY_UNDETERMINED` | Structural opposition / brightness precondition remains allowlisted dead under check-v3-reachability.mjs (max=2). |
| `M3:menh:that_sat:02` | `ALLOWLISTED_DEAD_MAJOR` | `PRESERVED_HONESTLY_UNDETERMINED` | Isolated male/rule interaction remains allowlisted dead under check-v3-reachability.mjs (max=2). |
| `P2M3:pha_quan:menh:25` | `RULE_E_CONTESTED_HELD` | `PRESERVED_RULE_E_CONTESTED_UNDETERMINED` | Always collides with opposing same-chapter J2 LIVE_PEER verse; verified >0 undetermined hits in check-v3-reachability.mjs. |
| `P2M3:pha_quan:menh:26` | `RULE_E_CONTESTED_HELD` | `PRESERVED_RULE_E_CONTESTED_UNDETERMINED` | Always collides with opposing same-chapter J2 LIVE_PEER verse; verified >0 undetermined hits in check-v3-reachability.mjs. |
| `P2M3:pha_quan:menh:27` | `RULE_E_CONTESTED_HELD` | `PRESERVED_RULE_E_CONTESTED_UNDETERMINED` | Always collides with opposing same-chapter J2 LIVE_PEER verse; verified >0 undetermined hits in check-v3-reachability.mjs. |
| `P2M3:pha_quan:menh:28` | `RULE_E_CONTESTED_HELD` | `PRESERVED_RULE_E_CONTESTED_UNDETERMINED` | Always collides with opposing same-chapter J2 LIVE_PEER verse; verified >0 undetermined hits in check-v3-reachability.mjs. |

- **5 Overlapping Supporting `LEVEL_C` Cards Held Fail-Closed Under `MDC-LEVELC/2`:** `P2:linh_tinh:dien_trach:1`, `P2:ta_phu:menh:1`, `P2:ta_phu:quan_loc:1`, `P2:van_khuc:menh:1`, `P2:van_xuong:tu_tuc:1`.

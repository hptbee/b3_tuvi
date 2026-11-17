# Supporting Decision Contract — `MDC-SUPSET/1`

- **Contract ID:** `MDC-SUPSET/1`
- **Spec:** `SUP-SET-DFR/1`
- **Decision Keys:** `MDC-SUPSET/1#SUP-JI`, `MDC-SUPSET/1#SUP-SISHA`, `MDC-SUPSET/1#SUP-SHA`
- **Status:** `DRAFT_PENDING_LEAD_SELECTION` / `INERT` (not registered in `contracts.js`, no pin in `adoptionPins.json`, inactive on trusted base)

## Statements

1. **S1 (`SUP-JI` — Auspicious Operand Set for Supporting Units):**
   - Core members matching `吉` / `吉星` / `諸吉` / `會吉` / `加吉` mirror `MDC-P2SETS/1#P2-JI` (`JI-B'`): `ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `thien_khoi`, `thien_viet`, `thien_ma`.
   - **Mandatory Host & Co-Host Self-Exclusion (`EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH`):** A unit evaluated on host star `H` (and any declared co-hosts `C`) **must remove `{H} U C` from its matchable `JI-B'` candidate set** before checking palace/zone presence. In particular, units for `van_xuong`, `van_khuc`, `ta_phu`, `huu_bat`, `thien_khoi`, `thien_viet`, and `thien_ma` can never satisfy `吉星` solely by their own presence.
   - Disclosed wider arm (`UNRESOLVED`, `JI_WIDER_ARM_UNRESOLVED`, never dropped): `loc_ton`, `tu_vi`, `thien_phu`, `thai_duong`, `thai_am` (excluding host `H` and declared co-hosts `C`); when no core `JI-B'` star matches in the host palace and any wider-arm star sits in the host palace, `SUP-JI` evaluates `UNRESOLVED`.
   - `化祿`, `化權`, `化科` stay under `D-3`; `貴` (`GUI`) is not included in `SUP-JI`.
   - Requires `MDC-SUPCTX/1#SUP-ZONE` for verb/zone resolution (`加`/`見` host vs `會` three-way).

2. **S2 (`SUP-SISHA` — Four Malefics Set for Supporting Units):**
   - Core members matching `四殺`: `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, strictly in the host palace (`MDC-SUPCTX/1#SUP-ZONE` presence scope), **excluding the host star `H` and any declared co-hosts `C`**.
   - Presence only in the opposite palace or `三方` stays `UNRESOLVED`; `dia_khong`, `dia_kiep`, `hoa_ky`, and `諸殺` are not members.

3. **S3 (`SUP-SHA` — Narrowed Bare `殺`/`煞` for Supporting Units):**
   - Bare `殺`/`煞` after `加`/`見`/`無`/`有`/`逢` binds the self-excluded `SUP-SISHA` four-star set (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`) strictly in the host palace (requires `SUP-SISHA` and `MDC-SUPCTX/1#SUP-ZONE`).
   - **Disclosed wider unresolved arm (`UNRESOLVED`, `SHA_WIDER_ARM_UNRESOLVED`):** aligned with `MDC-P2SETS/1#P2-SHA`, when no core `SUP-SISHA` star is present in the host palace, if any of `that_sat` (`七殺`), `dia_khong` (`地空`), `dia_kiep` (`地劫`), or `kiep_sat` (`劫殺`) (excluding host `H` and declared co-hosts `C`) is present in the host palace, `SUP-SHA` evaluates **`UNRESOLVED`** with `disclosedWiderArm` (whereas `SUP-SISHA` for explicit `四殺` continues to return `NO_MATCH` for those four stars).
   - Inside an explicit star list `殺` resolves only when unambiguously denoting `七殺`; `兇殺`, `惡殺`, `諸殺`, and `耗殺` remain `UNRESOLVED`.

## Covered Supporting Cells (Draft Scope)
- **`loc_ton:dien_trach` (`J2:783` `會吉星承祖業榮昌`)** + `MDC-SUPCTX/1#SUP-ZONE`
- **Standalone `AUSPICIOUS_SET` / `SHA_SET` Wave 3 cells (7):** `kinh_duong:tat_ach`, `da_la:dien_trach`, `linh_tinh:phuc_duc`, `dia_kiep:menh` (`:1`), `loc_ton:quan_loc`, `loc_ton:tu_tuc`, `thien_ma:phu_the`
- **Multi-gated Wave 3 set cells (9):** `kinh_duong:phu_mau`, `hoa_tinh:phu_mau`, `hoa_tinh:dien_trach`, `hoa_tinh:thien_di`, `linh_tinh:thien_di`, `dia_khong:menh`, `loc_ton:huynh_de`, `van_xuong:dien_trach` (self-excluded), `van_khuc:phu_the` (self-excluded)

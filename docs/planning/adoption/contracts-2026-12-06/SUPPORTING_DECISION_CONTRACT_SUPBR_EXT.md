# Supporting Decision Contract `MDC-SUPBR-EXT/1` (`SUP-BR-EXT-DFR/1`)

- **Contract ID:** `MDC-SUPBR-EXT/1` (`adoptionName: "SUPBR-EXT"`)
- **Decision Spec:** [`supporting-brightness-ext-decisions.v1.json`](./supporting-brightness-ext-decisions.v1.json)
- **Cluster Memo:** [`../pending/OD-DOM-CLUSTERS-94-01/OD-SUPBR-EXT-01.memo.md`](../pending/OD-DOM-CLUSTERS-94-01/OD-SUPBR-EXT-01.memo.md)
- **Release Posture:** Fail-closed Option A boundary (`0` unsourced or edition-clashing brightness tables wired).

## Statements

- **`S1` (`OD-SUPBR-EXT-01`):** Adopt Option A (`OPTION_A_KEEP_NON_J2_UNRESOLVED`): non-`J2`-table supporting stars (`hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `van_xuong`), `loc_ton:menh` `陷地`, and `kinh_duong:menh` `閑宮` evaluate brightness leaves as `UNRESOLVED` (`BRIGHTNESS_NO_J2_TABLE`); never read `starStatus.json` or synthetic Wave 17 `RULE-BRIGHT-01/02`. Units that have no brightness leaf on their path (such as `da_la:phu_the`, `kinh_duong:phu_the`, `kinh_duong:phuc_duc`, `linh_tinh:thien_di`) remain eligible under their own co-star/verb contracts.
- **`S2` (`OD-SUP-QUANTITY-01` — NOT SELECTED under Option A):** Numeric star-count thresholds for `眾吉星` / `吉星多` remain unselected (`UNRESOLVED`).

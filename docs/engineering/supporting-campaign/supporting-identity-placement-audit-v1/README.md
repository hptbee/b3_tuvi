# Supporting-Star Identity, Homonym, Placement & Cross-School Audit (`v1`)

- **Schema:** `b3.supporting-identity-placement-audit/1` · `b3.cross-school-and-engine-witness-audit/1`
- **Baseline commit audited:** `a5fada80d1b47e08e5a7457b9a7d6be8e33381b8`
- **Governance status:** `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `editorialRelease: "WITHHELD"` · `vnTamHopDefaultPreserved: true`
- **Extends:** [vn-tam-hop-foundation-audit-v1](../vn-tam-hop-foundation-audit-v1/README.md) (`#727`) across all `79` canonical supporting identities and PRs `#721`–`#727` cross-school witnesses.

## Files

- [identity-placement-audit.json](./identity-placement-audit.json): Machine-verified `79/79` supporting-star identity/alias/element/digest matrix, homonym & bounded-silence registry (`Quan Phủ` vs `Quan Phù`, `Thiên Không` vs `Địa Không`, `Hoa Cái`, `Cô Thần`/`Quả Tú`, `Thái Phụ`/`Tam Thai`/`Bát Tọa`, `Ân Quang`/`Thiên Quý`), `supGrp.js` impossible Tam Hợp pair audit (`thai_phu+phong_cao` and `co_than+qua_tu` have `0` co-hosts across `8,640` + `4,320` casts), exact `Thiên Quý` (`60/360` match / `300/360` diff on `[2, 8, 14, 20, 26]`) and `Hỏa/Linh` (`168/288` per-star, `48/288` joint) placement proofs, `starStatus.json` vs `supBr.js` parity (`3/12` match, `9/12` diff on `van_khuc`), and `SB_ZZ` / `SB_QS` quarantine checks.
- [cross-school-and-witnesses.json](./cross-school-and-witnesses.json): `33` classified cross-school discrepancies (`9 BUG`, `5 W1_WOODBLOCK_ERRATUM`, `13 DELIBERATE_VN_DEFAULT`, `6 SCHOOL_VARIANT`) and `49` verified real-chart `ENGINE_CAST` controls covering all `15` live released supporting units (`14` cells), `11` negative/gate controls, `3` unreleased controls, `20` major/D-3/contested cases, and Layer 1 geometry.

## Verification

```sh
node --test backend/test/supportingIdentityPlacementAudit.test.mjs backend/test/vnTamHopFoundation.test.mjs
```

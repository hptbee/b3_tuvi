# Wave 16 Workstream D — Anti 3 Advanced Interpretation Evidence Contract Handoff (`48 -> 58 / 63` Private Formations & Cross-School Tứ Hóa)

> **Governance Lock (`PRIVATE` / `WITHHELD` / `AI_NO_DECISION` — Zero Activation, Zero Invented Restorations):**
> - Machine-verified backing artifact: [`anti3-formations-and-tuhoa-evidence-handoff.v1.json`](anti3-formations-and-tuhoa-evidence-handoff.v1.json) (`packageSha256 = 0db1ac857c64b9aa7e4a306fed9c717eb285eb8cd9115fd1cb6c9fa5ee3ab656`).
> - Bridges merged PR `#930` ([`trung-chau-15-missing-formations-handoff.v1.json`](../advanced-wave15-formations-and-tuhoa/trung-chau-15-missing-formations-handoff.v1.json) & [`cross-school-tuhoa-primary-evidence-dossier.v1.json`](../advanced-wave15-formations-and-tuhoa/cross-school-tuhoa-primary-evidence-dossier.v1.json)) into merged PR `#933` ([`formations-cross-school-stabilization.v1.json`](../../research-wave15/formations-cross-school-stabilization/formations-cross-school-stabilization.v1.json), `DEF-W15-CAL-01`) on baseline `3455a3672e571b9e18ffac226bb292e1a1b15724`.
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false` | `activatedFormationsCount: 0` | `inventedRestorationsCount: 0`.

---

## 1. Exact `63 / 63` Catalog Partition (`0` Overlap, `0` Gaps)

- **`48`** currently modeled privately (`36` unique combos across `46` read-only `formationsV3` defs + `12` `WF12-01..WF12-12` private defs)
- **`+ 10`** Wave 16 encodable private handoff (`WF16-01..WF16-10`: `combo_17, 23, 35, 37, 41 [split 41a/41b], 45, 46, 47, 50, 62`) → **`48 -> 58 / 63`** private modeling path
- **`+ 1`** strictly deferred D7 temporal formation (`combo_21` *Linh Xương Đà Vũ*, `W1 G:72 限至`, `BLOCKED_WITH_EVIDENCE`, requires `MDC-D7/1`)
- **`+ 4`** strictly separated name-mismatch / remap cases (`combo_31, 42, 51, 52`, `BLOCKED_WITH_EVIDENCE` / `DEPRECATE_OR_REMAP`, all `0/518,400` proofs pinned; `combo_52` `W1 G:50` remapped to `combo_17`)
- **`= 63 / 63`** (`0` overlaps, `0` missing, `0` extra).

---

## 2. Part 1 — The `10` Encodable Private Formations (`44/44` `DEF-W15-CAL-01` `COMPUTED`, `39/40` Live AST Valid)

| Handoff ID | `combo_*` | Evidence Outcome | Witnesses (`convertB3 === COMPUTED`) | Restoration Policy | Anti 3 `validateTreeV3Ext` & Integration Note |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `WF16-01` | `combo_17` | `NEEDS_DOMAIN_DECISION` | `5/5` (`3` match, `1` brk, `1` neg) | `UNATTESTED_IN_SOURCE` | Dual profiles `PS-A-14` vs `PS-A-15` (`D-3` `Hóa Lộc`); all ASTs valid |
| `WF16-02` | `combo_23` | `NEEDS_DOMAIN_DECISION` | `5/5` (`2` match, `1` brk, `1` rst, `1` neg) | **`SOURCE_ATTESTED`** (`W1 G:77-78`) | Dual profiles (`W1 VCD+天空` vs `108s`); gated `HW3-B-02`; all ASTs valid |
| `WF16-03` | `combo_35` | `NEEDS_DOMAIN_DECISION` | `4/4` (`2` match, `1` brk, `1` neg) | `UNATTESTED_IN_SOURCE` | Dual profiles (`坐貴向貴` vs `TPTC`); gated `D-6` & `than`; all ASTs valid |
| `WF16-04` | `combo_37` | `NEEDS_DOMAIN_DECISION` | `5/5` (`3` match, `1` brk, `1` neg) | `UNATTESTED_IN_SOURCE` | Multi-profile (`PS-A-44` / `WS3:412` / `T1`); gated `D-3`; all ASTs valid |
| `WF16-05` | `combo_41` | `NEEDS_DOMAIN_DECISION` | `6/6` (`3` match, `2` brk, `1` neg) | **`SOURCE_ATTESTED`** (`41a` `W1 F:163-164`/`E:128`; `41b` `W1 E:132`/`C:109`) | Explicit split `41a` (`Tứ Mộ`, host-only `Không/Kiếp` per mod-2/mod-3 proof) vs `41b` (`Ngọ`); frozen `review-b.json` 62-char `"fd"` bug pinned; all ASTs valid |
| `WF16-06` | `combo_45` | `NEEDS_DOMAIN_DECISION` | `3/3` (`2` match, `1` neg) | `UNATTESTED_IN_SOURCE` | Single gated profile (`W1 D:152 逢空亡`, `SP-01` & `D-2`); all ASTs valid |
| `WF16-07` | `combo_46` | `NEEDS_DOMAIN_DECISION` | `4/4` (`2` match, `1` brk, `1` neg) | `UNATTESTED_IN_SOURCE` | **`AST-GAP-COMBO46-COHOST-TARGET`:** `WS1_365` `breakingConditions.ast` uses `target: "co_host_palace"` (`INVALID_TARGET` in `validateTreeV3Ext`); resolve via 12-palace disjunction or module-local binder |
| `WF16-08` | `combo_47` | `NEEDS_DOMAIN_DECISION` | `4/4` (`2` match, `1` brk, `1` neg) | `UNATTESTED_IN_SOURCE` | Dual profiles (`Cơ@Tỵ/Hợi` sole-major + `Âm` opp vs `W1 D:104`/`W2:147`); all ASTs valid |
| `WF16-09` | `combo_50` | `NEEDS_DOMAIN_DECISION` | `4/4` (`2` match, `1` brk, `1` neg) | `UNATTESTED_IN_SOURCE` | Dual profiles (`PS-A-45 路上埋屍` vs `"Lộ Bàng"`; `combo_20` overlap); all ASTs valid |
| `WF16-10` | `combo_62` | `NEEDS_DOMAIN_DECISION` | `4/4` (`2` match, `1` brk, `1` neg) | `UNATTESTED_IN_SOURCE` | Opposite-axis `Đồng+Lương` at `Tỵ/Hợi` (`D-2` `V1 梁月`/gender); all ASTs valid |

---

## 3. Part 3 — Cross-School Tứ Hóa Evidence Contract (`7` Records, Zero Drift vs PR `#933`)

Zero drift confirmed against PR `#933` (`b3010c68...`), `tuHoaMap.json` (`9701e02c...`), `profiles.v1.json` (`b6688669...`, `profileSetSha256 = c7e0aaed...`), and `crossSchoolTuHoaMatrixExt.js` (`matrixSha256 = 9dafec3f...`, `10` profiles, `40` cells: `17` agreed / `6` disputed / `17` unresolved; `21` attested / `19` unresolved Bắc Phái):

- **`W16-EV-TUHOA-CANH`** (`NEEDS_DOMAIN_DECISION`, `12` spans): 4 permutations (`GYWYT/GYWTX/GYWFT/GYWTY`), internal `W1` conflict preserved.
- **`W16-EV-TUHOA-TAN`** (`NEEDS_DOMAIN_DECISION`, `12` spans): `T1 §8.23` `thien_luong` vs `thai_duong` (`hoa_khoa = van_khuc` unanimous `10/10`); needs 2012/1956 physical print collation.
- **`W16-EV-TUHOA-NHAM`** (`NEEDS_DOMAIN_DECISION`, `18` spans): `thien_phu` vs `ta_phu` (Bắc Phái 18-core wing symmetry).
- **`W16-EV-TUHOA-MAU`** (`NEEDS_DOMAIN_DECISION`, `17` spans): `huu_bat` vs Vương Đình Chi `thai_duong` (`conflicting`).
- **`W16-EV-TUHOA-QUY`** (`NEEDS_DOMAIN_DECISION`, `16` spans): `thai_am` vs Lục Bân Triệu `thai_duong` (`conflicting`).
- **`W16-EV-TUHOA-BAC-PHAI-19`** (`BLOCKED_WITH_EVIDENCE`, `6` spans): `19/40` `UNRESOLVED_OR_GATED` (`promotedToPrimaryAttestation: false` on `19/19`), awaiting Class D primary Taiwanese corpus ingestion.
- **`W16-EV-TUHOA-HW3-B-03`** (`NEEDS_DOMAIN_DECISION`, `2` spans + NAJ plate): `W1` gender-only prose vs `6/6` `W1 卷六 陰男` ccw reversal matching `tuviRules.mjs`.

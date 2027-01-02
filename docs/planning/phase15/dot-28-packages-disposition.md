# Anti 2 Phase 15 — Complete Disposition of Dot's 28 Inactive Packages (`T025–T034`)

- **Baseline Checked:** `origin/main` `867e8933` (`1,879` registered / `1,655` `released` / `224` `withheld`; `86` active authority keys; post-`#1214` `REVISIONS-92`, `#1216` P14B-1, `#1217` P14B-2).
- **Independent Domain & Editorial Audit:** Subagent C (`7b9871b6`, `Gemini Carbon (High)`) + Subagent B (`8bb784d2`, primary-source collation).
- **Automated Hygiene Verification:** `28/28` packages pass `scanCandidateProse` (`0` `RAW_HAN`, `0` `INTERNAL_MDC`, `0` `INTERNAL_CODE`, `0` `SOURCE_LINE_CITATION`, `0` `RULE_G_CERTAINTY`), `<= 599w` (`208w–552w` raw). Both field-only revisions (`#27`, `#28`) match their exact live `867e8933` `contentDigest`s (`44d1aede...`, `a3175dfe...`) and pass `validPublicContent === true`, `sectionNoticeProblem === null`, `j2_604NoticeProblem === null`.

## 1. Aggregate Disposition Summary

| Category | Count | Packages | Primary Reason / Gate |
| --- | ---: | --- | --- |
| `SOURCE_SUPPORTED_DRAFT` | **2** | `#27 REV-THAM-LIEM-TU-TUC`, `#28 REV-LUONG-CO-DIEN` | `0` new `AUTHORITY_V2` keys; exact live digest match on `867e8933`; gated on Phase 14 `INV1` single-writer lock + official `gemini-4-carbon-high` QA & editorial review. |
| `IMPLEMENTED_INACTIVE` (subset of authority-gated staged with witnesses) | **15** | `#01, #07, #08, #09, #11, #12, #13, #15, #16, #17, #18, #19, #22, #24, #25` | Refined (with `OD-INTERP-01/02` fixes on `#11, #13, #19`) and staged strictly inactive (`interpretationAllowed: false`) in `phase15-inactive-knowledge-packages.v1.json` + deterministic witnesses in `backend/test/phase15InactiveWitnesses.test.mjs`; active serving remains `REQUIRES_AUTHORITY` (`J3`, contextual `D3`, `D-8`/`Rule E`). |
| `REQUIRES_AUTHORITY` (research-only, unanchored/impossible/D4-held) | **5** | `#03, #05, #06, #14, #21` | No source-stated palace anchor (`#03, #05, #06`), impossible all-local 4-star geometry (`#06`), `MDC-D4/1#D4-A` synthesis prose hold (`#14`), or `W1` title conflict + `DE-P2-30` (`#21`). |
| `REQUIRES_SOURCE` | **5** | `#02, #04, #10, #20, #23` | Conflicting primary star/gloss text (`#02` `Vũ/Vũ+Phá/Vũ+Tướng`; `#04` `Xương/Khúc`; `#10` `Xương/Khúc`; `#20` Ming `W1 v2_f0049 L c8` omits `Tham+Xương`; `#23` `DJ2:722` corrupt pending `GATE-PLATE-NAJ-03`). |
| `RESERVED_PHASE14` | **1** | `#26 QUANJI-HUYNH-PHU` | Targets `thien_phu:huynh_de` (`Phủ–Vũ` gap) owned by Phase 14 `P14D-01` (`Scope-010`). |
| `DUPLICATE` | **0** | — | Zero overlap with `867e8933` released units (`REVISIONS-92`, `P14B-1/2`). |
| `INCLUDED` (active `v3-release.v1.json`) | **0** | — | Owner has not authorized release/publication or Phase 14 `INV1` shared-file mutation. |
| `REJECTED_WITH_REASON` | **0** | — | All 28 packages have legitimate research/source/authority dispositions. |
| **Total** | **28** | `#01–#28` | **`8` advance existing units (`T030`) + `20` genuinely new proposals (`T031`)** |

## 2. Full 28-Package Disposition Table

| # | Semantic Key | Star(s) & Palace | Source Locator | Type | `T030`/`T031` | Final Disposition | Blocking Gate / Note |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 01 | `P15-INT-XUONG-VU-THAN-MENH` | `van_xuong + vu_khuc @ menh` | `DJ3:353; W1-D:157` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | `J3` family admission; `身命` (`menh` vs `than`) open. |
| 02 | `P15-INT-VU-PHA-XUONG-KHUC` | `vu_khuc + (pha_quan\|thien_tuong) + xuong/khuc` | `DJ3:375; W1-E:13` | Variant | `T031` | `REQUIRES_SOURCE` | Primary star conflict (`Vũ` vs `Vũ+Phá` vs `Vũ+Tướng`) + unstated palace. |
| 03 | `P15-INT-NHI-KHUC-TA-HUU` | `van_khuc + vu_khuc + ta_phu/huu_bat` | `DJ3:356; W1-D:162` | Conditional | `T031` | `REQUIRES_AUTHORITY` | Unstated palace anchor; disjoint branch lists (`子午卯酉` vs `四墓`). |
| 04 | `P15-INT-LUONG-VAN-TINH` | `thien_luong + (van_xuong\|van_khuc)` | `DJ3:292; W1-D:79` | Variant | `T031` | `REQUIRES_SOURCE` | Edition conflict `Xương` vs `Khúc` + unstated palace anchor. |
| 05 | `P15-INT-VU-KHOI-VIET` | `vu_khuc + thien_khoi/thien_viet` | `DJ3:381; W1-E:15` | Conditional | `T031` | `REQUIRES_AUTHORITY` | Unstated palace; `Khôi/Việt` never co-occupy; no J2 brightness table. |
| 06 | `P15-INT-PHU-LOC-XUONG-KHUC` | `thien_phu + loc_ton + xuong/khuc` | `DJ3:280; W1-D:59` | Conditional | `T031` | `REQUIRES_AUTHORITY` | Unstated palace; `0/12` all-local 4-star impossibility (`Lộc Tồn` never at `Sửu/Mùi`). |
| 07 | `MAJ-A01-VU` | `vu_khuc @ tai_bach` | `DJ3:560; W1-H:59-60` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | `J3` major family admission + peer coexistence with J2 `:1..6`. |
| 08 | `MAJ-A01-AM` | `thai_am @ tai_bach` | `DJ3:560; W1-H:59-60` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | `J3` major family admission + peer coexistence with J2 `:4..8`. |
| 09 | `MAJ-A02` | `thai_duong + van_xuong @ quan_loc` | `DJ3:321; W1-D:112` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | `J3` admission + solar/Xương brightness & `J2:755` peer ruling. |
| 10 | `MAJ-A03-VARIANT` | `thai_duong + van_khuc @ quan_loc` | `W1-D:112 vs DJ3:321` | Variant | `T031` | `REQUIRES_SOURCE` | Conflicting gloss (`文曲` vs `文昌`); metadata footnote only (not standalone card). |
| 11 | `MAJ-A04` | `thien_co + thien_luong @ menh` | `DJ3:310; W1-D:98` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | Tightened `富貴` -> `"phú quý"` (`OD-INTERP-01`); `J3` + `吉曜`/`刑忌` gates. |
| 12 | `MAJ-A05` | `cu_mon + thien_co @ menh (Mão)` | `DJ3:432; W1-E:83` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | `J3` + `命` anchor + `[己/巳]` stem ruling + `CSI-D-006` reconciliation. |
| 13 | `MAJ-A06` | `cu_mon + thien_co @ menh (Dậu)` | `DJ3:433; W1-E:84` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | Tightened `OD-INTERP-02` (`cô bần đa thọ / cự phú yểu vong` w/ Rule G); `J3` + `化吉`. |
| 14 | `MAJ-A07-SYNTH` | `hoa_quyen + hoa_loc @ tai/quan` | `DJ3:523; W1-E:198` | Synthesis | `T031` | `REQUIRES_AUTHORITY` | `MDC-D4/1#D4-A` synthesis prose hold + `J3` + `OD-SUP-QUANTITY-01`. |
| 15 | `FAM-TA-15a` | `thai_am (+ thai_duong) @ menh (F)` | `DJ2:265` | Conditional | `T030` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | Advances `M3:menh:thai_am:15a`; gated on `會同陽` (`A` vs `B-AND`) & `吉` set. |
| 16 | `FAM-TA-15b` | `thai_am (+ thai_duong) @ menh (F)` | `DJ2:265` | Conditional | `T030` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | Advances `M3:menh:thai_am:15b`; gated on `ATT-CONT`, `兇殺` set, `Rule E`. |
| 17 | `FAM-VK-16a` | `vu_khuc + thien_phu @ menh (F)` | `DJ2:194; W1; Quanji` | Conditional | `T030` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | Advances `P2M3:vu_khuc:menh:16a`; blocked by `:17` `Rule E` `I3-I4` (`SCOPE-1`). |
| 18 | `FAM-VK-16b` | `vu_khuc + thien_phu + ta/huu(/loc) @ menh (F)` | `DJ2:194 vs W1/Quanji` | Variant | `T030` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | Advances `:16b`; gated on `祿存` edition split, `DSP-59/64`, `:17` Rule E. |
| 19 | `FAM-VK-17` | `vu_khuc @ menh (F)` | `DJ2:195` | Conditional | `T030` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | Tightened `OD-INTERP-02` (`tính khí khác thường / yểu thọ / hung vong` w/ Rule G); `SCOPE-1` + `Rule E`. |
| 20 | `FAM-THAM-XUONG-KHUC` | `tham_lang + xuong + khuc @ phu_the (F)` | `DJ3:333 vs W1 v2_f0049` | Conditional | `T031` | `REQUIRES_SOURCE` | **Corrected:** committed Ming `W1 v2_f0049 L c8` (`w1_tongyuan_D.txt:131`) omits `Tham+Xương`. |
| 21 | `FAM-XUONG-KHUC-PHUC` | `van_xuong + van_khuc @ phuc_duc` | `DJ3:363; W1-D:169 vs G:219` | Conditional | `T030` | `REQUIRES_AUTHORITY` | Advances `DE-P2-30`; internal `W1` title conflict + `J3` + `吉星` + `紫微居午` subject. |
| 22 | `PRIOR-J3-562` | `vu_khuc + tham_lang @ tai/dien` | `DJ3:562; W1-E:17, H:62` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | `J3` major + compound `財宅` host split + `空亡` beyond `J2:639`. |
| 23 | `PRIOR-CU-CO-NO` | `cu_mon + thien_co @ no_boc` | `DJ2:722 vs W1 v2_f0017` | Conditional | `T031` | `REQUIRES_SOURCE` | Corrupt `DJ2:722` (`CSI-D-051`); requires `GATE-PLATE-NAJ-03` + repair contract. |
| 24 | `PRIOR-AM-KY` | `thai_am + hoa_ky @ menh (Dậu..Tý)` | `DJ2:546` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | `OD-D3-TUHOA-AB` fences `J2:520-552` non-evaluative; `Canh` divergence documented. |
| 25 | `SUN-KY-MENH` | `thai_duong + hoa_ky @ menh (Dần..Ngọ)` | `DJ2:546` | Conditional | `T031` | `IMPLEMENTED_INACTIVE` (`REQUIRES_AUTHORITY`) | `OD-D3-TUHOA-AB` fence + `J2:164/174` night-born fallen-Sun peer interaction. |
| 26 | `QUANJI-HUYNH-PHU` | `thien_phu (+ sat/vu) @ huynh_de` | `Quanji 1870 V5/024b` | Conditional | `T031` | `RESERVED_PHASE14` | Assigned to Phase 14 `P14D-01` (`Phủ–Vũ` gap); 12-anchor syntax open. |
| 27 | `REV-THAM-LIEM-TU-TUC` | `tham_lang + liem_trinh @ tu_tuc` | `DJ2:616 vs W1 v2_f0008` | Field revision | `T030` | `SOURCE_SUPPORTED_DRAFT` | Exact live `P2:tham_lang:tu_tuc:2` digest `44d1aede...`; `0` new keys; awaits P14 `INV1` + Carbon High review. |
| 28 | `REV-LUONG-CO-DIEN` | `thien_luong + thien_co @ dien_trach` | `DJ2:778 vs W1 v2_f0023` | Field revision | `T030` | `SOURCE_SUPPORTED_DRAFT` | Exact live `P2:thien_luong:dien_trach:1` digest `a3175dfe...`; `0` new keys; awaits P14 `INV1` + Carbon High review. |

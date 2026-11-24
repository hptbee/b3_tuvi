# Anti 2 -> Anti 1 Handoff Package — Wave 13 Batches `R2C` & `R2D` (13 Net-New Đại Hao / Tiểu Hao Cells)

1. **Batch IDs & Package Digests:**
   - `batch-r2c-dai-hao-palaces` (`6` cells): `packageSha256 = c034dece30d431f97f6ea13a97fad262ba1c2483e93836f5f9fdaa64c049bd92`
   - `batch-r2d-tieu-hao-palaces` (`7` cells): `packageSha256 = 688db3caf4718c52163f498e0314347035e6ed27ce568c28e6b25045c5b3efc9`
   - Upstream discovery manifest: [`wave13-supporting-source-discoveries.v1.json`](../supporting-wave13-source-expansion/wave13-supporting-source-discoveries.v1.json) (`packageSha256 = 9658d9cc6e8584498f8e1d9ae49f6e2f2aa4ce3ba4e47421767238441c1dee4c`)
2. **Unit IDs (`13`):** `P2:dai_hao:phu_the:1`, `P2:dai_hao:tu_tuc:1`, `P2:dai_hao:phu_mau:1`, `P2:dai_hao:tai_bach:1`, `P2:dai_hao:no_boc:1`, `P2:dai_hao:phuc_duc:1`, `P2:tieu_hao:phu_the:1`, `P2:tieu_hao:tu_tuc:1`, `P2:tieu_hao:phu_mau:1`, `P2:tieu_hao:tai_bach:1`, `P2:tieu_hao:no_boc:1`, `P2:tieu_hao:phuc_duc:1`, `P2:tieu_hao:dien_trach:1`.
3. **Net-New Distinct Cells:** `13` (`0` overlap with `178` baseline, `38` Wave 12, `12` `R2A/R2B`, or `43` barred/quarantined/unreachable; cumulative pipeline `228 -> 241 / 948`).
4. **Verified Source Passages & Digests:** `11` candidates bind verbatim on-disk LF spans in `derived-juan2.txt` (corroborated by `qa-duong-excerpt.txt:15` & Wikisource `7913704` L85/L122), plus `2` `phu_mau` candidates binding byte-exact Wikisource `7913704` L86 in `ws-toan-thu-wave13-excerpts.txt:3`. Converts all 6 remaining Wave 12 Hao discoveries (`W12-SRC-06/07/10/39/40/43`).
5. **School Disagreements & Textual Crux Resolution (`W13-CRUX-01`):** Byte-exact check of Wikisource `7913704` L122 resolves Wave 12's misread `逢之則喜` -> canonical `專在擎羊耗殺。逢之則害妻妾亦然` ("harm"), aligning 〈斗數準繩〉 with 〈形性賦〉 and `卷二`. `tieu_hao:dien_trach` (`J2:779` `破軍...耗忌全無`) proves internally that bare `耗` != `破軍`. Zero *Tân Biên* (`OD-SRC-TB-01`), *Trung Châu*, or `DZ1485` contamination.
6. **Semantic Predicates:** Every unit encodes `star_present(palace, starId)` + explicit fail-closed `op: "unresolved"` leaf enforcing `OPEN:P2-HAO-IDENTITY` with `selfExclusionApplied: true`.
7. **`ENGINE_CAST` Witnesses:** `26` numeric server-cast controls (`13` `hostUnresolved` -> `UNRESOLVED`, `13` `negative` -> `NO_MATCH`), bringing total Wave 13 verified controls to `50`.
8. **Rights & Authenticity Status:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`.
9. **Required Domain Decisions:** `MDC-SUPCTX/1#SUP-ZONE` (active in V2 base), `MDC-SUPGRP/1#SUP-GRP` (INERT), `GATE-P2-HAO-IDENTITY-05` (`OPEN:P2-HAO-IDENTITY`), `GATE-RIGHTS-IZTRO-01` (`11` cells), and `GATE-RIGHTS-WIKISOURCE-02` (`2` cells).
10. **Independent Verification Verdict:** Phase E Independent Read-Only Evidence Verifier: **`VERDICT: PASS`** (`13/13` verified; `OD-H5` `phu_mau` & `tu_tuc` + `J2:604` mandatory notices enforced).
11. **Release-Readiness Classification:** `TIER_2_EXT_BLOCKER_GATED` — `PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT` (`0` ready for immediate public release; `0` registered or released by Anti 2).
12. **Remaining Blockers:** Owner ruling on bare `耗` token binding (`dai_hao` vs `tieu_hao` — `GATE-P2-HAO-IDENTITY-05`), Owner adoption of `MDC-SUPGRP/1`, `iztro` / Wikisource rights gates, and subsequent independent `gemini-4-carbon-high` editorial review.

## Per-Unit Summary Table

| # | Unit ID | Cell | Clause SHA | Polarity | Required Decisions | Extra Blocked Operands |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `P2:dai_hao:phu_the:1` | `dai_hao:phu_the` | `9508747d30ab` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COHOST_THAI_DUONG_THAI_AM_AND_MALEFIC_COMBINATOR; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 2 | `P2:dai_hao:tu_tuc:1` | `dai_hao:tu_tuc` | `595f7e562941` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `HAO_SHA_JI_COMBINATOR_AT_BEN_GONG; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 3 | `P2:dai_hao:phu_mau:1` | `dai_hao:phu_mau` | `ad3c5a28b572` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COHOST_DA_LA_AND_LIEM_TRINH_TU_TINH; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 4 | `P2:dai_hao:tai_bach:1` | `dai_hao:tai_bach` | `922f7cc7d6fa` | `MIXED` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COMPOUND_MALEFIC_LIST_COMBINATOR; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 5 | `P2:dai_hao:no_boc:1` | `dai_hao:no_boc` | `af43c364ee27` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COMPOUND_MALEFIC_LIST_COMBINATOR; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 6 | `P2:dai_hao:phuc_duc:1` | `dai_hao:phuc_duc` | `d8bbf41bffbb` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COMPOUND_MALEFIC_LIST_COMBINATOR; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 7 | `P2:tieu_hao:phu_the:1` | `tieu_hao:phu_the` | `9508747d30ab` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COHOST_THAI_DUONG_THAI_AM_AND_MALEFIC_COMBINATOR; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 8 | `P2:tieu_hao:tu_tuc:1` | `tieu_hao:tu_tuc` | `595f7e562941` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `HAO_SHA_JI_COMBINATOR_AT_BEN_GONG; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 9 | `P2:tieu_hao:phu_mau:1` | `tieu_hao:phu_mau` | `ad3c5a28b572` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COHOST_DA_LA_AND_LIEM_TRINH_TU_TINH; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 10 | `P2:tieu_hao:tai_bach:1` | `tieu_hao:tai_bach` | `922f7cc7d6fa` | `MIXED` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COMPOUND_MALEFIC_LIST_COMBINATOR; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 11 | `P2:tieu_hao:no_boc:1` | `tieu_hao:no_boc` | `af43c364ee27` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COMPOUND_MALEFIC_LIST_COMBINATOR; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 12 | `P2:tieu_hao:phuc_duc:1` | `tieu_hao:phuc_duc` | `d8bbf41bffbb` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COMPOUND_MALEFIC_LIST_COMBINATOR; P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING` |
| 13 | `P2:tieu_hao:dien_trach:1` | `tieu_hao:dien_trach` | `53778b07e316` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING; PHA_QUAN_VS_LIEM_PHA_SCOPE` |

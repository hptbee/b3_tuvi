# `MDC-D7/1` Decision Readiness Memo — Temporal Layer-3 Scope, `W1 卷六` Audit, Calendar Boundaries & `D-3` Locks (2026-11-18)

> **Status:** `DRAFT_PENDING_OWNER_ADOPTION` / `DRAFT_PENDING_LEAD_SELECTION` (**`INERT`** on `main`).
> Technical decision readiness and Wave-2 classical/calendar synthesis only; grants **no** owner adoption, source authentication, rights clearance, editorial approval, or runtime temporal prose authority.
> Preserves [D7.decision-record.md](./D7.decision-record.md) (LF SHA-256 `7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49`) and [D7.adoption.v2.staged.json](./D7.adoption.v2.staged.json) byte-untouched.

---

## 1. Staged Minimal Contract Scope (`MDC-D7/1#D7-LN1` & `P7-T01`)

- **Contract / Spec:** `MDC-D7/1` / `D7-DFR/1` ([d2-d4-d7-decisions.v1.json](../../../../../backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json), LF SHA-256 `ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8`).
- **Underlying Decision Brief:** [OD_D7_TEMPORAL_PROFILE_DECISION.md](../../../OD_D7_TEMPORAL_PROFILE_DECISION.md) (`1351d2761be80e50875bf1c159cee32c0659fe64b9078e59129f016f2c363ca7`) and [OD_P7_T01_SCOPE_DECISION.md](../../../OD_P7_T01_SCOPE_DECISION.md) (`OD-P7-T01-SCOPE-01/v1`).
- **Statement `S1` (`MDC-D7/1#D7-LN1`):**
  - Adopts `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` (`quanshu-ming-qing-year-branch-palace-v1`) for **calculation only**: in viewing lunar year branch `X`, the `Lưu Thái Tuế` pointer stands at the physical natal palace of branch `X`, with **zero rotation** of the 12 functional palaces.
  - **What `S1` unlocks once adopted and wired:** `LUU_THAI_TUE` becomes `1 / 4` resolved positional layers in [temporalEvaluation.js](../../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js) (`conventions` `OWNER_ADOPTED` count moves from `2 / 20` to `3 / 20`), and `LUU_THAI_TUE` pointers resolve in `overlays[]`.
  - **What `S1` explicitly keeps `UNRESOLVED` / `BLOCKED` / `WITHHELD`:**
    - Generic `LUU_NIEN` (`LUU_NIEN_GENERIC_PALACE` `BLOCKED`; `LUU_THAI_TUE_POINTER_IS_NOT_GENERIC_LUU_NIEN`).
    - `LN-2` (`T1 §10.3` `"lưu niên tiểu hạn"` conflation — rejected), `LN-3` (12-palace functional rotation around `Lưu Niên Mệnh`, `TSV-03` unsourced), and `LN-4` (Trung Châu 3-plate `Thiên/Địa/Nhân` & `Lưu Niên` variant, `TSV-02` secondary-only blocked).
    - `P7-T01` clause execution and prose: `OD-P7-T01-SCOPE-01/v1` confirms scope only (`QUANSHU_MING_QING / P7-C-TAISUI / quanshu-ming-qing-year-branch-palace-v1 / LUU_THAI_TUE`, `MIXED / EMPHASIS_ONLY` at `Thái Tuế == Natal Mệnh`). Canonical temporal contract adoption, `E-4b` Tết vs Lập Xuân year boundary (~2% of civil days), `E-3b`, `E-6 / D-T01-4`, and `P7-T05` (`Annual Thiên Mã`) remain unapproved and `WITHHELD`.
    - Dated-event prohibition (`DATED_EVENT_CLAIM_REFUSED`, `PERIOD_POSITION_NOT_EVENT`) remains unconditional.

---

## 2. Wave-2 `NAJ W1 卷之六` Worked Ming Charts Audit (`startAge = Cục` + `DV-1` & `長生` Contradiction)

Stream W2-D's primary plate inspection of the National Archives of Japan (`NAJ`) *Tử Vi Đẩu Số Toàn Thư* (`W1`, `子060-0001`, items `4468520` & `4469314`, [w1-folios-and-layer23-handoffs-v2](../../../../engineering/classical-source-research/w1-folios-and-layer23-handoffs-v2/HANDOFF_ANTI_1_WAVE2.md)) establishes:

1. **`卷之三` `○安大限訣` Ruled Box (`v1_f0080 R c8–10`):**
   - Literally carves only the **adjacent-palace anchor (`DV-1`)**: `陽男陰女從命前一宮起是父母宮 / 陰男陽女從命後一宮起是兄弟宮`, leaving the remaining ruled space blank with **zero `順行/逆行` clause and zero `startAge = Cục` formula**.
2. **`卷之六` 9 Worked Ming Charts (`v2_f0064 L`–`v2_f0068 L`, `孔仲尼` through `蘇丞相`):**
   - Actively prove `W1` applies **`startAge = Cục`** (`3, 4, 5` observed across `木三局`, `金四局`, `土五局`) combined with **`DV-1` adjacent palace** (`Phụ Mẫu` for `陽男` clockwise, `Huynh Đệ` for `陰男` counter-clockwise): verified directly in `6/9` diagrams + prose (`孔仲尼`, `子路`, `顏亞聖`, `孟軻`, `子羔`, `冉求`), `2/9` prose with woodblock diagram cell shifts (`端木賜`, `蘇丞相`), and `1/9` age-`64` decade boundary (`子產`).
   - **Internal `W1` `長生` Contradiction (`HW3-B-03`):** All `6` `陰男` charts in `卷之六` (`子路`, `顏亞聖`, `端木賜`, `冉求`, `子產`, `蘇丞相`) run `長生十二神` counter-clockwise (`陽男陰女順 / 陰男陽女逆`), directly contradicting the `卷之三` placement gloss at `v1_f0078 L c6` (`〔男命順 / 女命逆〕`).
3. **Governance Consequence for `DAI_VAN` (`DV-5`) & `TIEU_VAN`:**
   - Because `DV-1` (`DAI_VAN_CLASSICAL_QUANSHU`, adjacent start) and `DV-4` (`DAI_VAN_MODERN_IZTRO` / `tuviRules.mjs` / `T1` Method 1, Mệnh start) differ by a **full 10-year (1-palace) shift** on every decade and `W1` plates remain `expertVerified: false` pending human paleographic sign-off (`HW-06`, `HW3-C-01`, `HW3-C-03`, `HW3-C-06`, `HW3-B-03`), `DAI_VAN` and `TIEU_VAN` stay `NOT_ADOPTED` (`DV-5` parallel named candidates, `PROFILE_DISAGREEMENT` visible).

---

## 3. Calendar & Leap-Month Boundary Sensitivity (`leapDay15` & `1984 UTC+7/UTC+8`)

Any temporal evaluation (`temporalEvaluation.js`) or future `D-7` expansion depends on explicit calendar and leap-month profile locks ([HANDOFF_ANTI_1.md](../../../../engineering/classical-source-research/evidence-candidates-and-handoffs-v1/HANDOFF_ANTI_1.md), [cross-school-comparative-v1](../../../../engineering/classical-source-research/cross-school-comparative-v1/README.md)):

| Boundary Gate | Verified Repository Measurement | Runtime / `D-7` Constraint |
| --- | --- | --- |
| **`leapDay15` Natal Split (`NATAL_LEAP_MONTH_DAY15_SPLIT`)** | Across the `26,328`-chart `v4.0-13d` audit (`1960`, `1984`, `1990`), B3 `day15` (`lunarDay >= 15` advances to next month, `tuviRules.mjs` L22–26) vs external/`iztro` `split` (`lunarDay > 15` advances) diverges on **`100%` (`72/72`)** of `day === 15` leap rows (`1960 6L-15`, `1984 10L-15`, `1990 5L-15`). | `classicalMajor.js` refuses natal leap days `1–14`; `LEAP_MONTH_FORTUNE` (`A9-04`/`A9-05`) remains `BLOCKED`. |
| **`1984 UTC+7 vs UTC+8` Lunar Calendar Divergence** | `0` diffs in `1960` and `1990`, but **`69` civil days (`1,210` chart diffs)** in `1984`: Span 1 (`1984-05-30..1984-06-28`) and Span 2 (`1984-11-23..1984-12-31`), where `UTC+8` inserts leap month `1984-10L` (flagged `UNRESOLVED` in `astro-utc8-v1.json`) while `UTC+7` (`CALENDAR_B3_VIETNAMESE_UTC7_V1`, `OD-CAL-02`) has no leap month 10. | Keep `CALENDAR_B3_VIETNAMESE_UTC7_V1` and `TIMEZONE_ASIA_HO_CHI_MINH` mandatory; surface `CALENDAR_UNCERTAINTY` / `CALENDAR_CONVENTION_DISCLOSURE` signals. |
| **`E-4b` Year Boundary (`YEAR_BOUNDARY_TET` vs `LAP_XUAN`)** | Runtime uses `lunar_new_year` (Tết, `E-A9-03`); `Lập Xuân` differs on ~2% of civil days. | `S1` adopts `LUU_THAI_TUE` pointer calculation only and does **not** settle `E-4b` for temporal clause evaluation. |

---

## 4. Layer-3 `D-3` Non-Natal Lock, Disputed Stems (`Canh`/`Tân`/`Nhâm`) & Inert Bắc Phái Boundary

1. **`MDC-D3/1#L-10` Strictly `NATAL`-Only (`TU_HOA_DECADAL_OUT_OF_SCOPE`):**
   - [M3-D3.ai-delegated.v2.json](../../v2/M3-D3.ai-delegated.v2.json) and [d3TuHoa.js](../../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js) enforce 5-profile unanimity (`profileSetSha256 = c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea`) strictly on `layer === 'NATAL'`. Calling `createD3Hook` with any non-natal layer fails closed with `UNRESOLVED` (`TU_HOA_DECADAL_OUT_OF_SCOPE`).
   - In `W1`, `v1_f0076 L c7` heads the Tứ Hóa verse `○安祿權科忌四星變化訣〔論生年干挨次而化〕` (`挨次` clear, resolving `HWSR-07`), and all audited `W1` temporal passages treat passing Tứ Hóa in `Đại Hạn` / `Tiểu Hạn` / `Thái Tuế` strictly as fixed natal birth-stem stars encountered by moving pointers (`逢之`, `行至此`, `步到`). Thus `ANNUAL_TU_HOA` (`TH-1`) stays `BLOCKED` and `DAI_VAN_TU_HOA_MODERN_IZTRO` (`TH-2`) stays `NOT_ADOPTED`.
2. **Disputed `D-3` Stems (`Canh`, `Tân`, `Nhâm`) Across Witnesses ([tu-hoa-phi-tinh-temporal-v1](../../../../engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/README.md)):**
   - **`Canh` (`庚` Khoa / Kỵ):** `NAJ W1 v1_f0076 L c10` literally carves **`庚日武同相為首`** (`GYWTX`: Thái Dương Lộc, Vũ Khúc Quyền, Thiên Đồng Khoa, Thiên Tướng Kỵ, `quanshu-ming-w1-ai`), and `卷之六` charts `孔仲尼` (`庚戌`) and `孟軻` (`庚申`) actively plot `天同(科)` + `天相(忌)`. However, `W1` `w1_juan5b_J.txt:177-181` (`戌`-palace list, pending `冊2 f44 R c4–8`, `HW-01` / `HW31-B-03`) pairs `天同` with `庚`, matching `quanshu-qing-ws2`, `t1-tan-bien-8-23`, `iztro-nanpai-2f00e2ab`, and `RUNTIME_ENGINE` (`GYWYT`: Thái Âm Khoa, Thiên Đồng Kỵ), while secondary Trung Châu reports list `GYWYT` / `GYWFT` / `GYWTY`.
   - **`Tân` (`辛` Quyền):** `NAJ W1 v1_f0076 L c10` (`辛巨陽曲昌至臨`), `卷之六` charts `顏亞聖` (`辛酉`) and `蘇丞相` (`辛未`), `WS2`, `iztro`, and `RUNTIME_ENGINE` assign `Thái Dương` Quyền, whereas `t1-tan-bien-8-23` assigns `Thiên Lương` Quyền (`HW-09` page-image check pending).
   - **`Nhâm` (`壬` Khoa):** `NAJ W1 v1_f0076 L c10` (`壬梁紫府武宿是` — clearly `天府` `广+付`, not `輔`), `卷之六` chart `子羔` (`壬子`), and `quanshu-qing-ws2` assign `Thiên Phủ` Khoa, whereas `t1-tan-bien-8-23`, `iztro-nanpai-2f00e2ab`, and `RUNTIME_ENGINE` assign `Tả Phù` Khoa.
   - `temporalEvaluation.js` surfaces `TU_HOA_SCHOOL_TABLE_VARIANT` whenever a decade or viewing-year stem hits a disputed cell, without choosing a table.
3. **Inert Bắc Phái `Phi Tinh` / `Tự Hóa` / `Lai Nhân Cung` Boundary (`OUT_OF_P0_SCOPE`):**
   - `120/120` `Ngũ Hổ Độn` parity is verified across `tuviRules.mjs#computeCanChiForBoxes`, `normalizeChart.js#fullCanChi`, and `modernMajor.js#modernMajorStem`, while `normalizeChart.js` emits no integer `palace.canIndex` (`0..9`) or un-abbreviated `palace.stemName`.
   - `Lai Nhân Cung` is restricted strictly to `Dần(3)..Hợi(12)` (never `Tý(1)` or `Sửu(2)`, preventing naive 12-branch collisions on `Tân [2, 4]` and `Nhâm [1, 3]`), and `Hướng Tâm Tự Hóa` (`1-7` opposite axis pull) is kept distinct from `Ly Tâm Tự Hóa` (self-palace). All Layer-3 `Phi Tinh` / 3-plate specs remain `INERT_RESEARCH_SPEC_ONLY`.

---

## 5. Exact Owner Decision Options & Activation Checklist

- **Option C (Current Default — Keep `INERT`):** Leave `MDC-D7/1` unadopted and unpinned; `temporalEvaluation.js` keeps all 4 layers `UNRESOLVED`.
- **Option B (Recommended Turnkey Path — Direct Owner Adoption of `S1` `MDC-D7/1#D7-LN1`):**
  1. Owner (`hptbee`) posts an explicit GitHub issue/PR comment authorizing `AUTHORITY_V2` scope extension for `MDC-D7/1` (`D7-LN1`) and adopting `D7-DFR/1: S1` (via combined [AUTHORITY_V2.scope-002.staged.json](../D2-D4-D7/AUTHORITY_V2.scope-002.staged.json) or standalone [AUTHORITY_V2.scope-d7.staged.json](./AUTHORITY_V2.scope-d7.staged.json)).
  2. Fill [D7.adoption.v2.staged.json](./D7.adoption.v2.staged.json) and the scope file with the real comment permalink, timestamp, verbatim text, and `reviewedCommit`; copy to `docs/planning/adoption/v2/`.
  3. Pin the scope extension in `V2_SCOPE_EXTENSIONS` (`authorityV2.js` and `v3Inputs.js`), append the adoption record LF SHA-256 to `adoptionPins.v2.json`, and advance `V3_DOMAIN_AUTHORITY_V2_BASE` in a follow-up base-move PR.
  4. In a separate reviewed consumer PR, pass the runtime authority capability into the private preview caller of `buildTemporalEvaluation` and update the inert-state test assertions in `d2d4d7AdoptionReadiness.test.mjs`, `temporalEvaluation.test.mjs`, and `temporalNatalOverlay.test.mjs`.
- **Option A (Narrow AI-Delegated Path via [D7.ai-delegated.draft.json](./D7.ai-delegated.draft.json)):** Requires committing primary and independent adversarial analysis markdown files to the trusted base, Lead selection, and Owner scope-extension merge.

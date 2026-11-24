# Wave 15 Workstream D — Cross-School Tứ Hóa Primary Evidence Dossier (`AI_NO_DECISION`)

> **Governance Lock (`PRIVATE` / `WITHHELD` — Zero Silent School Selection):**
> - Machine-verified backing artifact: [`cross-school-tuhoa-primary-evidence-dossier.v1.json`](cross-school-tuhoa-primary-evidence-dossier.v1.json) (`packageSha256 = 5bd8be2df25ff89eb4ea38fd08c45c88c199416978656b9c870da8f5ee553468`).
> - Consumes PR `#922` ([`phi-tinh-hardening-audit.v1.json`](../../research-wave14/phi-tinh-cross-school-hardening/phi-tinh-hardening-audit.v1.json)) on `9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`.
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `runtimeActivated: false` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `tuHoaMap.json` (`9701e02c...`) & `profiles.v1.json` (`b6688669...`, `profileSetSha256 = c7e0aaed...`) untouched.

---

## 1. Verified Span Parity & Disputed-Stem Summary (`36` On-Disk Spans + `10` NAJ `W1` Plates)

- **Parity Verified:** `14/14` exact match against `tuhoa-authority.json`, `36/36` on-disk spans verified by LF SHA-256, `40/40` exact Khâm Thiên parity across `cross-school-tuhoa-matrix.v1.json` and `crossSchoolTuHoaMatrixExt.js`.
- **10-Stem Matrix Across `10` Profiles (`5` B3 pinned + `5` extended; `9` complete + `1` partial Khâm Thiên):**
  - **`5` Consensus Stems (`Giáp`, `Ất`, `Bính`, `Đinh`, `Kỷ` — `20/40` cells; plus `14` agreed slots on disputed stems = `34/40` total agreed cells across all `9` complete profiles).**
  - **`3` Primary B3 `D-3` Disputed Stems (`4/40` cells):** `Canh:hoa_khoa`, `Canh:hoa_ky`, `Tân:hoa_quyen`, `Nhâm:hoa_khoa`.
  - **`2` Secondary Cross-School Disputed Stems (`+2/40 -> 6/40` extended):** `Mậu:hoa_khoa`, `Quý:hoa_khoa`.

---

## 2. Primary & Secondary Disputed-Stem Evidence Dossiers

| Stem / Slot | Competing School Assignments | Exact Primary / Edition Evidence & Unresolved Check |
| :--- | :--- | :--- |
| **`Canh` (`hoa_khoa`, `hoa_ky`)** (`HW-01` / `HWF-13` / `HW31-B-03`) | `GYWYT` (`thai_am` Khoa, `thien_dong` Kỵ) vs `GYWTX` (`thien_dong` Khoa, `thien_tuong` Kỵ) vs `GYWFT` (`thien_phu` Khoa, `thien_dong` Kỵ) vs `GYWTY` (`thien_dong` Khoa, `thai_am` Kỵ) | **Internal `W1` contradiction verified:** `w1_juan3_K.txt:54` (`v1_f0076 L`) & `卷六` charts `孔仲尼`/`孟軻` carve/plot **`GYWTX`**, whereas `w1_juan5b_J.txt:177-181` (`v2_f0044 R`, `戌` list) carves `天同庚生人不宜` alongside 6 other exact `化忌` pairs (`7/7` fit for **`GYWYT`**, matching Qing `ws2-1963110.txt:25`, and `卷五 未 L133` lists `太陰庚壬人發福生財`). |
| **`Tân` (`hoa_quyen` only)** (`HW-09` / `A2-ESC-01`) | `thien_luong` (*Tân Biên* `T1 §8.23`) vs `thai_duong` (`W1`, `WS2`, Trung Châu, Bắc Phái, `RUNTIME_ENGINE`) | `Tân:hoa_khoa = van_khuc` is **unanimous (`10/10`)**. `Tân:hoa_quyen = thien_luong` is isolated strictly to `T1 §8.23` (`2014` working PDF `941b1045...`; `dv01.pdf` excluded as non-independent re-output). Physical collation requires **NXB Thời Đại 2012** (`Thư viện KHTH TP.HCM VV 3328/2012`) or authenticated **1956 Sài Gòn** print. |
| **`Nhâm` (`hoa_khoa`)** (`A2-ESC-02` / `L-08`) | `thien_phu` (`W1`, `WS2`, Trung Châu, VN `TL` p.209 / `LQL`) vs `ta_phu` (`T1 §8.23`, `iztro`, `RUNTIME_ENGINE`, VN `HTHC`, Bắc Phái Khâm Thiên `CSD:759`) | Structurally load-bearing in Bắc Phái 18-core: `Nhâm:hoa_khoa = ta_phu` pairs with `Mậu:hoa_khoa = huu_bat`, leaving `Thiên Phủ`, `Thiên Tướng`, `Thất Sát` with `0` Tứ Hóa (exact inverse of Vương Đình Chi). |
| **`Mậu` (`hoa_khoa`)** (`TSV-02`) | `huu_bat` (all `5` B3 profiles + Bắc Phái; `W1`/`WS2` bare `弼`) vs `thai_duong` (Vương Đình Chi / `SHB_ARR_WTYYANGJ`) | Tagged **`conflicting`**: secondary Chinese summaries of Vương Đình Chi split between `戊貪陰陽機` (`thai_duong`) and `戊貪陰右機` (`huu_bat`), matching `CSD:166`; linked to `w1_gusui_F.txt:67-68` `太陽在戌化科`. |
| **`Quý` (`hoa_khoa`)** (`DR-T20`) | `thai_am` (all `5` B3 profiles + Bắc Phái + Vương Đình Chi) vs `thai_duong` (`SHB_ARR_GPJYT2` / `trung-chau-luc-ban-trieu-gywty`) | Tagged **`conflicting`**: secondary Lục Bân Triệu summaries mostly report `癸破巨陰貪` (`thai_am`); primary print verification of *Lục Bân Triệu Giảng Nghĩa* required. |

---

## 3. Bắc Phái Khâm Thiên `19/40` Partial-Profile Audit (`BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED`)

- **`21/40` B3-Attested Cells** (`17` unanimous slots + `4` disputed slots: `Mậu:hoa_khoa=huu_bat`, `Tân:hoa_quyen=thai_duong`, `Nhâm:hoa_khoa=ta_phu`, `Quý:hoa_khoa=thai_am`, traced to `cross-school-disputes.json` L694/759/1494/1545/1606 — repo-evidence doctrinal summaries, not yet primary-corpus ingested).
- **`19/40` `UNRESOLVED_OR_GATED` Cells (`promotedToPrimaryAttestation: false` on `19/19`):**
  - **By stem group:** **`9`** on 5-consensus stems (`Giáp:khoa`, `Ất:khoa`, `Bính:loc/quyen`, `Đinh:quyen/khoa/ky`, `Kỷ:loc/khoa`), **`7`** on primary `D-3` stems (`Canh:quyen/khoa/ky`, `Tân:loc`, `Nhâm:loc/quyen/ky`), **`3`** on secondary disputed stems (`Mậu:loc/ky`, `Quý:quyen`).
  - **By slot dispute status:** **`17/19`** on unanimous slots + **`2/19`** (`Canh:hoa_khoa`, `Canh:hoa_ky`) on disputed slots (reconciling Wave 14's `17` 10-way agreed + `6` disputed + `17` unresolved = `40`).
  - **Primary corpus required (Class D copyrighted — structural table attestation only):** Thái Minh Hoành (*Hoa Sơn Khâm Thiên Tứ Hóa Tử Vi Đẩu Số Phi Tinh Bí Nghi 1*), Từ Tăng Sinh (*Tử Vi Đẩu Số Mệnh Vận Phân Tích*, 2010), Lương Nhược Du (*Phi Tinh Tử Vi Đẩu Số: Thập Nhị Cung Lục Thất Nhị Tượng*, 2012).

---

## 4. Paleography, `HW3-B-03` Tràng Sinh & Anti 3 / Anti 1 Handoff (`HO-W15D-01..07`)

- **`Ất:hoa_khoa = tu_vi`:** Unanimous (`9/9` complete profiles); `v2_f0066 L` (`端木賜命`) actively plots `紫微(科)` (woodblock shift + faint `酉` `(忌)` circle, not an alternate `Ất` table).
- **`Kỷ` `[己/巳]`:** `w1_juan3_K.txt:53` fixed as `己` by 10-stem order and corroborated verbatim by `ws2-1963110.txt:25` (`rev L80`).
- **`HW3-B-03` Tràng Sinh Direction:** Internal `W1` contradiction verified — `v1_f0078 L c6` (`〔男命順/女命逆〕`) and `ws2-1963110.txt:48-49` state gender-only direction, whereas all **`6/6` `陰男`** worked charts in `W1 卷六` (`v2_f0065..0068`) run counter-clockwise (`陽男陰女順 / 陰男陽女逆`), matching B3 [`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs) lines `112, 136–137`.
- **Handoff Table (`HO-W15D-01..07` in JSON):** Separates on-disk closed items (`W1` internal `Canh` & `HW3-B-03` evidence, `40/40` Khâm Thiên decomposition, `Tân:hoa_khoa` unanimity) from remaining human paleography (`HW-01`, `HW31-B-03`, `HW3-B-03`), physical print checks (`T1` 2012/1956, Trung Châu primary books), primary Khâm Thiên ingestion (`19/40`), Owner `D-3` ruling, and the non-blocking Anti 1 `normalizeChart.js` `palace.canIndex`/`stemName` note.

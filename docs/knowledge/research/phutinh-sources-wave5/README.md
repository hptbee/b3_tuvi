# Phụ Tinh Wave 5 — Verified Expansion & 500/948 Gap Audit (2026-11-17)

> **Status:** Research index & feasibility audit (`NO_ADOPTION`, `NO_RELEASE`). Expands `SOURCE_RESEARCHED` from **221** to **223** (+2 verified `W1` cells) and documents why **500/948** cannot be legitimately reached from currently committed/accessible sources without fabricating coverage.

## 1. Newly Verified Wave 5 Cells (+2 from `W1` NAJ Ming Print)
1. **`quan_phu_f9:thien_di`** (`w1_tongyuan_H.txt:77`): `七殺羊刄二官符離鄉遭配〔當生及流年官符是也又行 / 歲限在遷移宮〕` (`GROUP` `七殺羊刄` + `歲限`, single-pass AI transcription).
2. **`bach_ho:menh`** (`w1_gusui_G.txt:228`): `殺臨於身命加惡殺必定死亡羊鈴合於命宮遇白虎須當` (`GROUP` `羊鈴` + `惡殺`, single-pass AI transcription).

## 2. Why 500/948 Cannot Be Reached Without New External/Local Sources (Exact Gap = 277 Cells)
Exhaustive verification across `derived-juan2.txt` (850 lines), `derived-juan3.txt` (570 lines), `W1` NAJ transcriptions, and Wikisource 《紫微斗數全書》 (CC BY-SA 4.0) confirms:
- **~600+ `NO_SOURCE` cells across ~50 minor supporting stars** (`quoc_an`, `duong_phu`, `thien_thuong`, `thien_su`, `thien_tru`, `thien_tho`, `tieu_hao`, `hoa_cai`, `thieu_duong`, `tue_pha`, `dieu_khach`, `bac_si`, `luc_si`, `thanh_long`, `tau_thu`, `phi_liem`, `hi_than`, `phuc_binh`, `benh_phu`, `thien_y`, `van_tinh`, `thien_tai`, `giai_than`, `thieu_am`, `tuong_quan`, `thien_quan`, `thien_phuc`, `long_tri`, `phuong_cac`, `tam_thai`, `bat_toa`, `an_quang`, `thien_quy`, `thai_phu`, `phong_cao`, `tang_mon`, `thien_hy`, `co_than`, `qua_tu`, etc.) have **no star-by-palace prose** in Toàn Thư (`J2`/`J3`/Wikisource), only placement formulas (`安星訣`) or 2–4 character general glosses.
- **19 cells** (`dia_khong` ×9, `dia_kiep` ×9, `hoa_tinh:tat_ach`) have no individual non-Mệnh palace entry in `J2`/`J3`.
- **Tân Biên (`thai-thu-lang-tan-bien`, `Tu-vi-dau-so.pdf`, sha256 `941b1045...`):** Not present on local disk (`OD-SRC-TB-01` local-PDF workflow blocked until PDF is supplied); 55 located headings are already counted in the 223 `SOURCE_RESEARCHED` cells as `BLOCKED_WITH_EVIDENCE` (`SOURCE_LIMITED`).
- **Trung Châu (`trung-chau-wang-tingzhi`), Vũ Tài Lục (`V1`), Nguyễn Phát Lộc (`H1`):** `RIGHTS_UNCERTAIN` with zero committed palace text in the repository.

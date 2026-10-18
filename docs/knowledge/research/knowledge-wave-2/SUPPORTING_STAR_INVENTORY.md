# Supporting-star inventory

Observed inventory (Checkpoint 2). The full data, with every locator and excerpt, is in [SUPPORTING_STAR_INVENTORY.json](SUPPORTING_STAR_INVENTORY.json). Witness families are as in [CLASSICAL_FORMATION_SOURCE_MAP.md](CLASSICAL_FORMATION_SOURCE_MAP.md). W1 readings are AI-only.

## 1. What B3 places and uses (read-only observation)

| Measure | Value |
| --- | --- |
| Non-major stars placed by the natal engine (`tuviRules.mjs`) | 83, plus Tuần/Triệt as palace markers and 12 Trường Sinh labels |
| Temporal (流) stars placed | none (The natal engine places no 流/Lưu stars (grep of backend/src finds none besides the natal star "Lưu Hà"); formulaV1.mjs L1114 states no Lưu Thiên Mã overlay.) |
| Non-major stars required by `combinations.json` | 22: Văn Xương, Lộc Tồn, Hỏa Tinh, Linh Tinh, Hóa Lộc, Hóa Khoa, Hóa Quyền, Thiên Mã, Đà La, Kình Dương, Hóa Kỵ, Địa Không, Địa Kiếp, Thiên Khôi, Thiên Việt, Tả Phù, Hữu Bật, Văn Khúc, Hoa Cái, Đại Hao, Tiểu Hao, Tuần Không |
| Only in `formulaV1.mjs` | Long Trì, Phượng Các, Thiên Không, marker tuan, marker triet |
| Runtime brightness for supporting stars | backend/src/data/starStatus.json carries marks only for Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn, Hóa Lộc/Quyền/Khoa/Kỵ; no marks for Kình, Đà, Hỏa, Linh, Tả, Hữu, Khôi, Việt or minor stars. |

Spelling variants between runtime and sources:
- Tả Phù (runtime, constants.js L56, tuHoaMap "8") vs Tả Phụ (T1 p.11 §8.7, p.14 table, TERMINOLOGY_STANDARD)
- Thiên Diêu (runtime L196) vs Thiên Riêu (T1 p.12 §8.15, p.43 §3.32; V1 p.56)
- Trường Sinh (tsArray.json) vs Tràng Sinh (T1 p.10 §8.5, p.49 §3.74)
- Hỉ Thần (bsArray.json) vs Hỷ Thần (T1 p.49 §3.70); Thiên Hỷ (runtime) vs 天喜
- Bác Sĩ / Lực Sĩ (runtime) vs Bác Sỹ / Lực Sỹ (T1 p.44 §3.42, p.48 §3.65)
- Quan Phủ (Bác Sĩ ring, bsArray.json) vs Quan Phù (Thái Tuế ring L150; T1 lists the Bác Sĩ-ring 12th as "Quan Phù", p.10 §8.4 and p.49 §3.73)
- Hóa Kỵ (runtime) vs Hoá Kị (V1 p.49)
- Tuần Không (combinations.json required_stars, combo_63) vs runtime flag isTuan; alias set {Tuần, Tuần Không}
- Hỏa tinh / Linh tinh lower-case aliases normalised in starCatalog.js NAME_ALIASES

## 2. Stars (52 records; pairs and rings grouped)

| Star | Chinese | Source aliases (sample) | Classifications (sample) | Runtime placement | Brightness entries* | Rules | Formation refs** |
| --- | --- | --- | --- | --- | ---: | ---: | --- |
| Tả Phụ | 左輔 | Tả Phù (runtime spelling) (runtime); 左 (WS3); 輔 (in 輔弼) (W2) | 南北斗善星，佐帝令 (W2); 北斗 (pair entry) (W2) | month: Thìn + (m−1) forward (L157) | 3 | 5 | combo_36 ta_huu_dong_cung (samePalace), combo_59 quan_than_khanh_hoi (stars, QUAN_THAN_AUX), tuHoaMap Nhâm Hóa Khoa host |
| Hữu Bật | 右弼 | 右 (WS3); 弼 (in 輔弼) (W2); Hữu (T1) | 南北斗善星，佐帝令 (W2); 帝極主宰之星 (WS1) | month: Tuất − (m−1) (L157) | 1 | 3 | combo_36 ta_huu_dong_cung (samePalace), combo_59 quan_than_khanh_hoi (stars), tuHoaMap Mậu Hóa Khoa host |
| Văn Xương | 文昌 | 昌 (WS3); Xương (T1); 文星 / Văn tinh (generic set) (WS1) | 南北斗，司科甲，文魁之首 (W2); Bắc Đẩu tinh; Văn tinh (T1) | hour: Tuất − (h−1) (L160) | 7 | 5 | combo_08 duong_luong_xuong_loc (stars), combo_21 linh_xuong_da_vu (stars), combo_37 van_tinh_cung_menh (stars), combo_59 quan_than_khanh_hoi (stars), tuHoaMap Bính Hóa Khoa, Tân Hóa Kỵ host |
| Văn Khúc | 文曲 | 曲 (WS3); Khúc (T1); 二曲 (= 文曲 + 武曲) (WS3) | 北斗第四星 (WS1); 北斗主科甲星 (W2) | hour: Thìn + (h−1) (L160) | 7 | 4 | combo_37 van_tinh_cung_menh (stars), combo_46 khuc_am_dong_cung (samePalace), combo_59 quan_than_khanh_hoi (stars), tuHoaMap Kỷ Hóa Kỵ, Tân Hóa Khoa host |
| Thiên Khôi | 天魁 | 魁 (WS3); 天乙貴人 (pair epithet) (WS1); 即天乙貴人 (W2) | 斗中司科之星 (WS1); 吉星 but 不入正曜 (W2) | stem: khoiMap (Giáp Mậu Canh→Sửu; Ất Kỷ→Tý; Bính Đinh→Hợi; Tân→Ngọ; Nhâm Quý→Mão) (L166) | 2 | 4 | combo_35 thien_at_cung_menh (stars), combo_59 quan_than_khanh_hoi (stars) |
| Thiên Việt | 天鉞 | 鉞 (WS3); 天乙貴人 (pair) (W2) | 斗中司科之星 (pair) (WS1); Nam Đẩu tinh; Văn tinh, Quý tinh (T1) | stem: vietMap (Canh→Mùi) (L166) | 0 | 1 | combo_35 thien_at_cung_menh (stars), combo_59 quan_than_khanh_hoi (stars) |
| Lộc Tồn | 祿存 | 祿 (short) (WS3); 天祿 (WS1); 真人之宿 (WS1) | 北斗第三星 (WS1); 北斗司爵貴壽星 (W2) | stem: locMap (Giáp Dần, Ất Mão, Bính Mậu Tỵ, Đinh Kỷ Ngọ, Canh Thân, Tân Dậu, Nhâm Hợi, Quý Tý) (L137) | 4 | 5 | combo_08 duong_luong_xuong_loc (stars), combo_15 thach_trung_an_ngoc (stars), combo_17 song_loc_trieu_vien (stars), combo_18 khoa_minh_loc_am (stars), combo_19 loc_ma_giao_tri (stars), combo_25 loc_phung_xung_pha (catalog), combo_33 am_loc (stars), derives Kình/Đà, Bác Sĩ ring, Quốc Ấn, Đường Phù |
| Kình Dương | 擎羊 | 羊 (WS3); 刑 (化氣) (WS1); 北斗浮星化刑 (W2) | 北斗之助星 (WS1); 北斗浮星 (pair) (WS1) | derived: Lộc Tồn + 1 (L138) | 7 | 5 | combo_15 thach_trung_an_ngoc (stars), combo_22 hinh_ky_giap_an (flank), combo_24 kinh_da_hiep_ky (catalog), combo_27 cu_hoa_kinh_duong (stars), combo_28 phiem_thuy_dao_hoa (stars), combo_37 van_tinh_cung_menh (stars), combo_41 kinh_duong_nhap_mieu (samePalace), combo_44 de_ngo_hung_do (catalog), combo_48 hinh_tu_giap_an (flank, Kình read as Hình), combo_49 cu_phung_tu_sat (stars), combo_52 luong_trung_thien_ma (catalog), combo_58 kinh_da_giap_menh (stars) |
| Đà La | 陀羅 | 陀 (WS3); 忌 (化氣) (WS1); 北斗助星化忌 (W2) | 北斗之助星 (WS1); 北斗助星化忌 (W2) | derived: Lộc Tồn − 1 (L138) | 5 | 4 | combo_15 thach_trung_an_ngoc (stars), combo_21 linh_xuong_da_vu (stars), combo_22 hinh_ky_giap_an (flank), combo_24 kinh_da_hiep_ky (catalog), combo_27 cu_hoa_kinh_duong (stars), combo_28 phiem_thuy_dao_hoa (stars), combo_29 phong_luu_thai_truong (samePalace), combo_37 van_tinh_cung_menh (stars), combo_49 cu_phung_tu_sat (stars), combo_58 kinh_da_giap_menh (stars) |
| Hỏa Tinh | 火星 | 火 (WS3); Hỏa / Hoả (T1); 大杀将 / 杀神 (WS1) | 南斗浮星 (WS1); 南斗助星 (W2) | year-branch triad start (Dần Ngọ Tuất Sửu; Thân Tý Thìn Dần; Tỵ Dậu Sửu Mão; Hợi Mão Mùi Dậu) + hour, forward for dương nam/âm nữ (L168-177) | 5 | 5 | combo_13 hoa_tham (samePalace/stars), combo_15 thach_trung_an_ngoc (stars), combo_27 cu_hoa_kinh_duong (stars), combo_37 van_tinh_cung_menh (stars), combo_44 de_ngo_hung_do (catalog), combo_49 cu_phung_tu_sat (stars) |
| Linh Tinh | 鈴星 | 鈴 (WS3); Linh (T1); 大杀铃星将 / 南斗为从神 (WS1) | 南斗助星 (WS1); 南斗助星 (W2) | start Mão (Dần Ngọ Tuất) else Tuất + hour, direction opposite Hỏa (L168-177) | 4 | 4 | combo_14 linh_tham (samePalace/stars), combo_15 thach_trung_an_ngoc (stars), combo_21 linh_xuong_da_vu (stars), combo_37 van_tinh_cung_menh (stars), combo_49 cu_phung_tu_sat (stars) |
| Địa Không | 地空 | 天空 (in 天空地劫 pair heading) (WS1); 天空 (in 地空 limit verse) (W2); 空亡之神 (W2) | 天空地劫屬火 (W2); 三夾 凶 member (劫空) (WS3) | hour: Hợi − (h−1) (L163) | 2 | 4 | combo_15 thach_trung_an_ngoc (stars), combo_23 menh_ly_phung_khong (stars), combo_26 ma_lac_khong_vong (stars), combo_31 ban_khong_chiet_xi (catalog), combo_37 van_tinh_cung_menh (stars), combo_49 cu_phung_tu_sat (stars), combo_57 khong_kiep_giap_menh (stars), combo_63 menh_vcd_tam_khong (catalog requires Địa Không; formulaV1 L1287 excludes it and uses Thiên Không) |
| Địa Kiếp | 地劫 | 劫 (WS3); 劫殺之神 (W2); 劫星 (W2) | 天空地劫屬火 (W2); Sát tinh (T1) | hour: Hợi + (h−1) (L163) | 1 | 2 | combo_15 thach_trung_an_ngoc (stars), combo_23 menh_ly_phung_khong (stars), combo_26 ma_lac_khong_vong (stars), combo_31 ban_khong_chiet_xi (catalog), combo_37 van_tinh_cung_menh (stars), combo_49 cu_phung_tu_sat (stars), combo_53 cat_xu_tang_hung (catalog), combo_57 khong_kiep_giap_menh (stars) |
| Thiên Không | 天空 | Không Vong (V1 claim) (V1); Không (T1) | Hỏa (T1); runtime badStars (not in T1 Lục Sát/Lục Bại lists) (runtime) | derived: Thái Tuế + 1 (L226) | 0 | 2 | combo_63 menh_vcd_tam_khong (formulaV1 aspect clause) |
| Thiên Mã | 天馬 | 驛馬 (when in 身命) (WS1); 馬 (WS3); Dịch Mã (T1) | 吉星，不入正曜 (W2); 火 (W2) | year-branch triad: Dần Ngọ Tuất→Thân; Thân Tý Thìn→Dần; Tỵ Dậu Sửu→Hợi; Hợi Mão Mùi→Tỵ (L193) | 3 | 5 | combo_19 loc_ma_giao_tri (stars), combo_26 ma_lac_khong_vong (stars), combo_52 luong_trung_thien_ma (catalog) |
| Hóa Lộc | 化祿 | 祿 (short) (WS3); 福德之神 (WS1); 流祿 (temporal) (WS1) | 福德之神 (WS1); 土; 喜見祿存 (W2) | stem: tuHoaMap[can][0] attached to the host star's palace (L250-258) | 3 | 4 | combo_08 duong_luong_xuong_loc (stars), combo_15 thach_trung_an_ngoc (stars), combo_16 tam_ky_gia_hoi (stars), combo_17 song_loc_trieu_vien (stars), combo_18 khoa_minh_loc_am (stars), combo_19 loc_ma_giao_tri (formula), combo_33 am_loc (stars) |
| Hóa Quyền | 化權 | 權 / 權星 (WS1); Quyền (T1) | 掌判生殺之神 (WS1); 木; 喜會巨門武曲 (W2) | stem: tuHoaMap[can][1] attached to the host star's palace (L250-258) | 2 | 2 | combo_15 thach_trung_an_ngoc (stars), combo_16 tam_ky_gia_hoi (stars), combo_43 giap_de_dang_khoa (stars) |
| Hóa Khoa | 化科 | 科 / 科星 (WS1); Khoa (T1) | 上界應試，主掌文墨之星 (WS1); 水; 喜會魁鉞 (W2) | stem: tuHoaMap[can][2] attached to the host star's palace (L250-258) | 2 | 3 | combo_16 tam_ky_gia_hoi (stars), combo_18 khoa_minh_loc_am (stars), combo_37 van_tinh_cung_menh (catalog), combo_43 giap_de_dang_khoa (stars) |
| Hóa Kỵ | 化忌 | 忌 / 忌星 (WS1); 計都星 (W2); Kế Đô (V1) | 多管之神 (WS1); 水; 即計都星 (W2) | stem: tuHoaMap[can][3] attached to the host star's palace (L250-258) | 4 | 3 | combo_15 thach_trung_an_ngoc (stars), combo_22 hinh_ky_giap_an (variant unsupported), combo_24 kinh_da_hiep_ky (stars), combo_25 loc_phung_xung_pha (catalog), combo_37 van_tinh_cung_menh (stars), combo_45 nhat_nguyet_tat_ach (catalog), combo_50 lo_bang_mai_thi (catalog) |
| Tuần (Tuần Trung Không Vong) | 旬空 / 旬中空亡 | Tuần Không (catalog) (runtime); 旬空 (WS3); Tuần Trung không vong (T1) | Nhị Không member (T1); second in importance (旬空次之) (WS3) | box flag; decade of the year pillar (L260-261) | 0 | 2 | combo_26 ma_lac_khong_vong (markers), combo_63 menh_vcd_tam_khong (catalog Tuần Không; formula markers) |
| Triệt (Triệt Lộ Không Vong) | 截空 / 截路空亡 | 截空 (WS3); 截路 / 截路空亡 (WS1); Triệt Lộ không vong (T1) | most important 空 with 天空 (WS3) | box flag; stem pairs Giáp/Kỷ Thân Dậu; Ất/Canh Ngọ Mùi; Bính/Tân Thìn Tỵ; Đinh/Nhâm Dần Mão; Mậu/Quý Tý Sửu (L263-264) | 0 | 2 | combo_26 ma_lac_khong_vong (markers), combo_63 menh_vcd_tam_khong (markers) |
| Thái Tuế (ring of 12) | 太歲 / 歲君 | 歲君 (W2); Tuế (T1) | 歲君屬火 (W2); 喪門木 / 吊客火 / 白虎金 / 官符火 (W2) | natal: year branch + i, always forward (L149-155) | 2 | 5 | none (no combo requires a Thái Tuế ring star) |
| Tràng Sinh / Trường Sinh (ring of 12) | 長生 | Tràng Sinh (T1); Trường Sinh (runtime) | Tràng Sinh (Thủy)… Dưỡng (Mộc) (T1) | box field trangSinh; Cục start + thuận/nghịch (L134-135) | 0 | 2 | none |
| Bác Sĩ (ring of 12) | 博士 | Bác Sỹ (T1) | 博士屬水主聰明 … 官府主官符 (W2); runtime badStars: Tiểu Hao, Phi Liêm, Bệnh Phù, Đại Hao, Phục Binh, Quan Phủ (runtime) | derived: Lộc Tồn, thuận/nghịch (L141-146) | 0 | 3 | Đại Hao/Tiểu Hao in combo_56 (see separate record) |
| Đại Hao / Tiểu Hao | 大耗 / 小耗 | Song Hao (T1); 耗 (generic) (WS1) | 大小耗屬火，小耗錢財大耗退祖 (W2); Bại tinh (Lục Bại) (T1) | Bác Sĩ ring indices 3 and 9 — always opposite (L141-146) | 1 | 3 | combo_56 chung_thuy_trieu_dong (catalog; formula DISABLED) |
| Thiên Hình | 天刑 | 刑 (WS1); 天喜神 (when 入廟) (WS1); Hình (T1) | Hỏa (T1); runtime badStars (runtime) | month: Dậu + (m−1) (L195) | 4 | 4 | none in runtime; combo_48 Hình Tù Giáp Ấn uses Kình Dương instead (formulaV1 L1036) |
| Thiên Riêu / Thiên Diêu | 天姚 | Thiên Diêu (runtime) (runtime); Thiên Riêu (T1); 玄媼 (即天姚星) (WS1) | Thủy (T1); runtime badStars (runtime) | month: Sửu + (m−1) (L196) | 4 | 3 | none |
| Thiên Y | 天醫 (not attested in Chinese witnesses) |  | Thủy (T1) | month: = Thiên Diêu palace (L197) | 0 | 0 | — |
| Hoa Cái | 華蓋 | Cái (T1) | Kim (T1); Tứ Linh member (T1) | year-branch triad: Dần Ngọ Tuất Tuất; Thân Tý Thìn Thìn; Tỵ Dậu Sửu Sửu; Hợi Mão Mùi Mùi (L207) | 0 | 0 | combo_51 hoa_cai_cu_phu_the (samePalace) |
| Hồng Loan | 紅鸞 | Hồng (T1); 鸞 (DZ) | 紅鸞天喜屬水 (W2); Thủy đới Kim; Tam Minh member (T1) | year branch: Mão − (chi−1) (L182) | 0 | 2 | none |
| Thiên Hỷ | 天喜 | Hỷ (T1) | 紅鸞天喜屬水 (W2); Thủy (T1) | derived: Hồng Loan + 6 (L183) | 0 | 0 | none |
| Thiên Khốc / Thiên Hư | 天哭 / 天虛 | 哭虛 (WS1); Khốc, Hư (T1); 無實 (天虛) (DZ) | 恶曜 (WS1); Bại tinh (Lục Bại) (T1) | year branch: Khốc Ngọ − (chi−1); Hư Ngọ + (chi−1) (L190-191) | 4 | 2 | none |
| Thiên Thương / Thiên Sứ | 天傷 / 天使 | 天殤 (W2 spelling) (W2); 傷使 (WS3); 天傷 = 限至大耗 (WS1) | 上天虛耗之神 / 上天傳使之神 (WS1); 天殤天使屬水 (W2) | derived: Mệnh + 5 (Nô Bộc) / + 7 (Tật Ách) (L225) | 0 | 2 | none |
| Đẩu Quân | 斗君 | Nguyệt Tướng (T1); 鬥君 (W2 spelling) (W2) | Hỏa (T1) | derived: Thái Tuế − (m−1) + (h−1) (L224) | 0 | 0 | none |
| Thiên La / Địa Võng | 天羅 / 地網 |  | Thổ (T1) | fixed Thìn / Tuất (L226) | 0 | 2 | none |
| Long Trì / Phượng Các | 龍池 / 鳳閣 |  | Long Trì (Thủy) - Phượng Các (Mộc đới Thổ) (T1) | year branch: Thìn + (chi−1) / Tuất − (chi−1) (L179) | 0 | 0 | combo_59 quan_than_khanh_hoi (QUAN_THAN_AUX in formulaV1 only) |
| Tam Thai / Bát Tọa | 三台 / 八座 |  | Thủy / Mộc (T1) | derived: Tả Phù + day − 1 / Hữu Bật − day + 1 (L210-211) | 0 | 0 | none |
| Ân Quang / Thiên Quý | 恩光 / 天貴 |  | Mộc / Thổ (T1) | derived from Xương/Khúc + day (L204-205) | 0 | 0 | none |
| Thai Phụ / Phong Cáo | 台輔 / 封誥 |  | Kim đới Thổ / Thổ đới Thủy (T1) | derived: Văn Khúc ± 2 (L203) | 0 | 0 | none |
| Đào Hoa | 桃花 / 咸池 (Chinese form not fixed) |  | Mộc; Tam Minh (T1) | year-branch triad (L181) | 0 | 0 | none |
| Cô Thần / Quả Tú | 孤辰 / 寡宿 |  | Thổ (T1) | season group (L185-188) | 0 | 0 | none |
| Thiên Giải / Địa Giải / Giải Thần | 天解 / 地解 / 解神 |  | Hỏa / Thổ / Mộc (T1) | month / month / = Phượng Các (L199-201) | 0 | 0 | none |
| Quốc Ấn | 國印 |  | Thổ (T1) | Lộc Tồn − 4 (L147) | 0 | 0 | none |
| Đường Phù | 唐符 |  | Mộc (T1) | Lộc Tồn − 7 (L214) | 0 | 0 | none |
| Thiên Trù | 天廚 |  | Thổ (T1) | stem table (L216) | 0 | 0 | none |
| Văn Tinh (Lưu Niên Văn Tinh) | 文星 / 流年文星 |  | Hỏa (T1) | stem table; Nhâm Dần default, school variant Dậu (L219-222) | 0 | 0 | none |
| Thiên Tài / Thiên Thọ | 天才 / 天壽 |  | Thổ (T1) | Mệnh / Thân + (chi−1) (L228-229) | 0 | 0 | none |
| Thiên Quan / Thiên Phúc | 天官 / 天福 |  | Hỏa / Thổ (Quý Nhân) (T1) | stem tables (L231-234) | 0 | 0 | none |
| Thiên Đức / Nguyệt Đức | 天德 / 月德 |  | Hỏa; Tứ Đức with Long Đức, Phúc Đức (T1) | Dậu / Tỵ + (chi−1) (L237-238) | 0 | 0 | none |
| Lưu Hà | 流霞 |  | Thủy (T1) | stem table lHMap (L240-241) | 0 | 0 | none |
| Kiếp Sát | 劫殺 |  | Hỏa; "Địa Kiếp thứ hai" (T1) | year-branch triad (L243-244) | 0 | 0 | none |
| Phá Toái | 破碎 |  | Hỏa đới Kim (T1) | Tứ Chính Tỵ / Tứ Sinh Dậu / Tứ Mộ Sửu (L245-247) | 0 | 0 | none |

\* Counts every brightness entry, including notes that a witness has no table or only prose; it is not a count of tables.
\*\* As tagged by the inventory, mixing `combinations.json` and `formulaV1.mjs` references. For catalog-only counts see [SUPPORTING_STAR_DOSSIERS.md](SUPPORTING_STAR_DOSSIERS.md): Kình 9, Đà 5, Lộc 5, Địa Không 5, Hỏa 4, Linh 3, Xương 3, Địa Kiếp 3, Mã 3, Khúc 2.

## 3. Hidden identities behind short names

- **Tả Phụ**: DZ L294 calls 三台/八座 "左輔右弼之神號" — DZ applies the name to a different star pair / 輔星 / 輔 in 限輔星 (WS1 L202) is generic "supporting star" wording, not a gloss of 左輔
- **Hữu Bật**: DZ L2298 (garbled) associates 右弼 with 天庫星 epithets — DZ roster, not the 全書 star
- **Văn Xương**: "Văn tinh" (T1) = set Xương/Khúc/Khôi/Việt(+Khoa) vs runtime star "Văn Tinh" = T1 Lưu Niên Văn Tinh (p.16 §8.33) / WS1 L369 流年昌曲 is a temporal (流) layer, not natal 文昌 / DZ L2414 文昌星 名曰台輔 — DZ epithet colliding with 台輔 star name / DZ L1402 文昌陷生… 是謂天魁 — DZ-only equation
- **Văn Khúc**: 二曲 = Văn Khúc + Vũ Khúc (WS3 L418 gloss), not a doubled Văn Khúc / DZ L2414 lists 文曲 among 南斗六司 — DZ roster
- **Thiên Khôi**: DZ L1990: 天貴星 又名天乙 — in DZ 天乙 names 天貴, not 魁鉞 / WS1 L104 魁星拱斗 (星垣論) — 魁 as asterism (inference)
- **Thiên Việt**: DZ L2726 lists 鐵鉞 among 天異星 names — not 天鉞
- **Lộc Tồn**: 祿 / Lộc alone = 祿存 or 化祿 (WS3 L607 explicitly widens 祿) / 雙祿 / Song Lộc = 祿存 + 化祿 (V1 p.47 L2033 gloss) / 流祿 (WS1 L57) temporal Lộc / 天祿 in WS1 L352 破軍 section 天祿可解其狂 — referent not glossed / DZ L2568 天祿星 曰三台 — DZ roster star / 兩重華蓋 (WS1 L859) is a formation built on 祿存+化祿, not a star
- **Kình Dương**: 刑 = 擎羊 (WS3 L299 gloss) vs 刑 = 天刑 (WS1 L835 刑囚夹印 gloss 天刑廉贞) — clause-specific / 羊刃 in 子平-style DZ L1446 (羊刃血光) vs 全書 擎羊; DZ also has a separate 天刃 star / 流羊 = annual Kình (WS3 L124), not natal
- **Đà La**: 忌 / Kỵ = 化忌 or 陀羅 (WS1 L448, T1 p.39); clause-specific / WS1 L448 "忌三合临身命" etc. — 忌 here is 陀羅 by the section context (inference)
- **Hỏa Tinh**: DZ L2830: 火星 listed among 天刑 aliases (計都 異名) — DZ roster / 火 in 火生人 (WS1 L360) is a 納音 element, not the star / WS3 L451 火星柔弱 (武曲 commentary) — sense unclear
- **Địa Không**: 天空 possibly = 地空 (inference: WS1 L491 pairs 天空 with 地劫; W2 L506/L511 quotes 天空 inside its 地空 entry; one AI-only W1 gloss suggests hour placement) vs 天空 = Thái Tuế+1 star (T1 p.16 §8.36; runtime Thiên Không) vs DZ 天空 palace label (L1920 子位號天空) / 空 alone may be 地空, 天空, 旬空, 截空/截路, or 空亡 generic (WS3 L7) / W2 L536 lists 截路空亡、旬空、天空 separately — 天空 there distinct from 旬空/截路 / B4D06: 空亡 vs 地空 open dispute
- **Địa Kiếp**: 劫殺 = 地劫 epithet (W2 L499) vs 劫殺 as separate star Kiếp Sát (runtime L244; T1 p.46 §3.53 "Địa Kiếp thứ hai") / WS1 L198 擎羊逢劫殺 and L545 运限逢劫杀 — referent unglossed (B4D06)
- **Thiên Không**: Runtime/T1 Thiên Không = Thái Tuế + 1 (T1 p.16 §8.36) / 全書 天空 in 天空地劫 = 地空 counterpart (see Địa Không) / DZ 天空 = palace designation (L1866, L1920) / WS3 L7 天空截空最紧，旬空次之 — 天空 as one of the 空亡 kinds
- **Thiên Mã**: T1 splits Lộc Tồn đồng cung = Chiết Tiễn Mã vs Lộc Tồn xung chiếu = Lộc Mã giao trì; WS1 L419 equates 与禄存同宫 with 禄马交驰 / 折鞭马 / 馬頭帶劍 (WS1 L830) = 馬 with 刃, not a Mã epithet list item
- **Hóa Lộc**: 祿 / Lộc alone ambiguous with 祿存 / 化祿 as 化氣 of 太陽/太陰/天同 (WS1 L266, L286, L307) is a star-nature word, not the stem Hóa
- **Hóa Quyền**: WS1 L448 權刑合殺 — 權 here unglossed / T1 Quyền tinh as epithet of Thiên Phủ/Tướng/Sát (p.36-38) ≠ Hóa Quyền
- **Hóa Kỵ**: 忌 = 化忌 or 陀羅 化氣 (WS1 L448) / 計都 = 化忌 (W2 L97) vs DZ L2830 計都 = 天刑 異名 / T1 Tam Ám (Đà, Riêu, Kỵ) set
- **Tuần (Tuần Trung Không Vong)**: 旬空 distinct from 截路空亡 and 天空 in W2 L536 and WS3 L7 / 空亡 generic (WS1 L852 命坐空亡) referent unglossed
- **Triệt (Triệt Lộ Không Vong)**: 截路空亡 placement for 甲 = 申(正)/酉(傍) (W1 dingju_C l.76) matches T1 Triệt Giáp Kỷ Thân–Dậu — inference that 截路空亡 ≈ Triệt / WS3 L7 截空 vs 截路 — same referent not glossed / WS1 L203 斷橋截路: 斷橋 is a 地空 epithet (W2 L506)
- **Thái Tuế (ring of 12)**: Runtime ring: Thái Tuế, Thiếu Dương, Tang Môn, Thiếu Âm, Quan Phù, Tử Phù, Tuế Phá, Long Đức, Bạch Hổ, Phúc Đức, Điếu Khách, Trực Phù (L150) = T1 p.9 §8.3 / DZ L200 流年 ring: 太歲 太陽 喪門 太陰 官符 死符 歲破 龍德 白虎 福星 吊客 病符 — 太陽/太陰/福星/病符 where runtime has Thiếu Dương/Thiếu Âm/Phúc Đức/Trực Phù; Tử Phù may render 死符 (inference) / V1 p.59 L2554-2557: Vietnamese ring ends with Bệnh Phù; 全書 has only 喪門 弔客 白虎 官符 around 太歲 / 太陽/太陰 in DZ ring ≠ major stars / Phúc Đức (ring star) = palace name Phúc Đức / 官符 (Thái Tuế ring, W2 L114) vs 官府 (博士 ring, W2 L110)
- **Tràng Sinh / Trường Sinh (ring of 12)**: 長生 in 納音 discussions (WS3 L649 年納音水土長生見甲申) is the 五行 stage, not a placed star / WS1 L342 帝旺之鄉 lexical / 絕/死 (WS1 L419 居絕死謂之死馬) = stage words
- **Bác Sĩ (ring of 12)**: Ring: 博士 力士 青龍 小耗 將軍 奏書 飛廉 喜神 病符 大耗 伏兵 官府 (W2 L100-110) = runtime bsArray / 官府 (ring) vs 官符 (Thái Tuế group) / V1 p.58 L2492: Vietnamese placement replaces Bệnh Phù? (claims Bệnh Phù moves to the Thái Tuế ring) — conflicts with T1/runtime / 將軍 vs Thiên Tướng; 青龍 / 喜神 / 飛廉 vs 蜚廉
- **Đại Hao / Tiểu Hao**: 耗 = 破軍 化氣 (WS1 L352 故化氣曰耗) vs 大小耗 / 天傷 = 限至大耗 (WS1 L503 限至大耗号天伤) — 大耗 used as a 限 name for 天傷 / combo_56 source 文耗居寅卯: 耗 referent unglossed (formulaV1 L1171) / B4D05 open dispute on 耗
- **Thiên Hình**: 刑 = 天刑 (WS1 L835) vs 刑 = 擎羊 (WS3 L299; WS1 L448) / 天喜神 epithet collides with 天喜 star and 喜神 (博士 ring) / DZ 天刑 = 計都 異名 (L2830) — DZ roster
- **Thiên Riêu / Thiên Diêu**: DZ equates 天姚 with 咸池; runtime has a separate Đào Hoa (often = 咸池 in other schools — not attested here) / Riêu in T1 Tam Ám set (Đà, Riêu, Kỵ)
- **Thiên Y**: V1 p.58 L2496: 全書 has no star called Thiên Y
- **Hoa Cái**: WS1 L859 兩重華蓋 = formation (祿存化祿坐命遇空劫), not the star
- **Thiên Hỷ**: 天喜神 = 天刑 入廟 epithet (WS1 L511) / 喜神 = 博士 ring star (W2 L107) / DZ L1902 天喜到白羊 (DZ roster)
- **Thiên Thương / Thiên Sứ**: 天傷 used as a 限 (limit) name tied to 大耗 (WS1 L503) / V1 p.54 L2357 renders 天耗 = Thiên Thương
- **Tam Thai / Bát Tọa**: WS1 L219 三臺 = positional (紫微 守命是中臺，前一位是上臺) / WS3 L12 八座 = six palaces (身命遷移財官福德) / WS1 L553/L556/L564 位列三台 / 尊居八座 = office titles (lexical) / WS1 L743/L746 三台八座 listed with stars — named stars / DZ L292-298 三台/八座 as stars with different placement; DZ L2568 天祿星 曰三台
- **Ân Quang / Thiên Quý**: WS1 L632 受恩光 = lexical / DZ 天貴 = DZ roster star 又名天乙 (L1990)
- **Thai Phụ / Phong Cáo**: WS1 L31 位居臺輔 / WS3 L572, L578 台輔 = office title (lexical) / DZ L2414 文昌 名曰台輔
- **Đào Hoa**: 桃花 in WS1 = 化氣 of 貪狼 (L311) / 廉貞 次桃花 (L290), not a placed star / DZ L1254 天姚 = 咸池
- **Cô Thần / Quả Tú**: WS1 L629 / WS3 L451 武曲之宿為寡宿 — epithet of 武曲 / WS1 L342 孤辰 = 七殺 epithet (成敗之孤辰)
- **Quốc Ấn**: 印 = 天相 化氣 (WS1 L321) — 刑囚夾印/財蔭夾印 印 = 天相 / V1 p.58 L2506: 全書 has no Quốc Ấn
- **Thiên Trù**: DZ L2568 佐輔天廚 (DZ roster)
- **Văn Tinh (Lưu Niên Văn Tinh)**: 文星 in WS1 L512/L566 文星暗拱 = Xương/Khúc set / runtime name drops "Lưu Niên"
- **Thiên Tài / Thiên Thọ**: DZ 天壽 = DZ roster star
- **Thiên Quan / Thiên Phúc**: DZ 天福 = DZ roster star (L1614 天福主富)
- **Thiên Đức / Nguyệt Đức**: DZ L22 天德月德 in 子平 vocabulary list
- **Kiếp Sát**: 劫殺 = 地劫 epithet in W2 L499; B4D06

## 4. Evidence gaps

- **Tả Phụ**: No witness gives a brightness table for 左輔 / Month list in the 左右夾命 commentary differs WS3 (四七十一月) vs W1 (九月十一月); unresolved transcription / Catalog/runtime spelling "Tả Phù" vs source/T1 "Tả Phụ"
- **Hữu Bật**: No brightness table in any witness; only W2 prose 居四墓尤佳
- **Văn Xương**: Runtime brightness table has no traced source and conflicts with all witnesses / WS1 verse (辰巳旺) vs WS3/W1 table (巳酉丑廟) internal conflict, already flagged by V1 p.42 L1795
- **Văn Khúc**: WS3 L416 duplicates the 文昌 table; W1 (Ming) and V1 give a different 文曲 table — WS3 line is probably a copy error (inference) / Nam/Bắc Đẩu: T1 says Nam Đẩu, WS1/W2/V1 say 北斗
- **Thiên Khôi**: Canh-year placement: runtime Sửu/Mùi vs T1 Ngọ/Dần; 全書 witnesses give no placement table (not checked in W2 安星) / No brightness in any witness
- **Thiên Việt**: Same Canh variant as Thiên Khôi / T1 Phi Liêm note (p.49 §3.69) uses "Việt" with Hỏa/Linh/Hình as weapon set — single-star Việt reading unverified
- **Lộc Tồn**: 天祿 = 祿存: an explicit gloss exists in the W1 骨髓賦註解 (w1_gusui_G 〔…此四位祿存守命宮〕, AI-only reading); no Qing-transcription gloss found
- **Kình Dương**: W1/V1 tables contain branches Kình can never occupy (TERMINOLOGY_STANDARD §4); WS3 table is structurally coherent / combo_48 reads 刑 as Kình (T1 §19.2.18) while WS1 L835 glosses 刑囚夾印 as 天刑+廉貞
- **Đà La**: W2 itself splits 助星 (L89) vs 浮星 (L467) / W1/V1 brightness lists impossible branches
- **Hỏa Tinh**: W2 brightness is by birth-year triad, WS3/W1 by palace — different axis / T1 Hợi-Mão-Mùi start row needs image check / 全書 witnesses here give no placement rule for 火星
- **Linh Tinh**: WS3 copies the 火星 table; W1 (Ming) gives a distinct 鈴星 table — WS3 likely copy error (inference)
- **Địa Không**: No 全書 placement rule found in these witnesses / Catalog vs formulaV1 disagree on combo_63 operand (Địa Không vs Thiên Không)
- **Địa Kiếp**: WS3 L620 example 空在亥宫 with 命亥 contradicts 夾; W1 H frame 60L reads the same — unresolved
- **Thiên Không**: No 全書/DZ placement for a Thái-Tuế-derived 天空; identity of combo_63 operand unresolved
- **Thiên Mã**: Runtime Thân = Đ has no traced source / 空亡 in 馬落空亡 unglossed (旬/截/地空?)
- **Hóa Lộc**: Runtime Hóa brightness tables untraced; 全書 witnesses give none
- **Hóa Kỵ**: Runtime all-H table conflicts with T1
- **Tuần (Tuần Trung Không Vong)**: No 全書 placement text for 旬空 in these witnesses
- **Triệt (Triệt Lộ Không Vong)**: Equation 截空 = 截路空亡 = Triệt is only by placement match
- **Thái Tuế (ring of 12)**: 全書 witnesses treat 太歲 group as 流年; natal ring is T1/V1/runtime only / Identity of 少陽/少陰/直符/子符 not attested in WS1/WS3/W2/DZ
- **Tràng Sinh / Trường Sinh (ring of 12)**: No 全書 placement text for the ring in these witnesses; WS1/WS3 only use stage words
- **Bác Sĩ (ring of 12)**: V1 claim about Bệnh Phù/Trực Phù swap unverified
- **Đại Hao / Tiểu Hao**: Source 耗 vs 大小耗 vs 破軍 unresolved (B4D05)
- **Thiên Hình**: WS1 gloss for 刑囚夾印 (天刑) is not reflected in combo_48
- **Thiên Riêu / Thiên Diêu**: 双鱼 (亥?) reading of WS1/DZ verse unglossed
- **Thiên Y**: Chinese name not attested in WS1/WS3/W2/DZ
- **Hoa Cái**: Star 華蓋 not attested in WS1/WS3/W2/DZ (only the formation name 兩重華蓋)
- **Đẩu Quân**: W2 uses 斗君 only as an annual/monthly pointer
- **Long Trì / Phượng Các**: Not in WS1/WS3/W2; DZ uses hour
- **Đào Hoa**: Placed-star 桃花/咸池 not attested in 全書 witnesses
- **Cô Thần / Quả Tú**: Not attested in WS1/WS3/W2/DZ
- **Thiên Giải / Địa Giải / Giải Thần**: Not attested in WS1/WS3/W2/DZ
- **Quốc Ấn**: Not attested in WS1/WS3/W2/DZ
- **Đường Phù**: Not attested in WS1/WS3/W2/DZ
- **Thiên Trù**: Not attested in WS1/WS3/W2/DZ
- **Văn Tinh (Lưu Niên Văn Tinh)**: Not attested in WS1/WS3/W2/DZ
- **Thiên Tài / Thiên Thọ**: Not attested in WS1/WS3/W2/DZ
- **Thiên Quan / Thiên Phúc**: Not attested in WS1/WS3/W2/DZ
- **Thiên Đức / Nguyệt Đức**: Not attested in WS1/WS3/W2/DZ
- **Lưu Hà**: Runtime differs from T1 for Đinh (runtime Thân vs T1 Thìn), Canh (runtime Mão vs T1 Thân), Tân (runtime Thìn vs T1 Mão) / V1 p.58 L2501: not in 全書 / "Lưu" here is not 流 (temporal)
- **Kiếp Sát**: Chinese 劫殺 occurrences (WS1 L198, L545; WS3 L445) not glossed to this star
- **Phá Toái**: Not attested in WS1/WS3/W2/DZ

**Derived note (Tả/Hữu month list).** Under the engine and T1 placement (Tả Phụ counts forward from Thìn by month, Hữu Bật backward from Tuất), the flank of a Mệnh at Sửu (Tả/Hữu at Tý and Dần) occurs only in months 9 and 11. W1's 九月十一月 fits this geometry; WS3's 四七十一月 does not, except for month 11. This is arithmetic, not a source correction.

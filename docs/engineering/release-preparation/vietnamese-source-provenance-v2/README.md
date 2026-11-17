# Vietnamese Tử Vi Source & School Provenance Research Packet (v2)

> **Governance status:** `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `eligibility: "RESEARCH_PROVENANCE_ONLY_NOT_RELEASE_AUTHORIZED"` | `noFullTextRedistribution: true`
>
> This packet records **bibliographic metadata, library catalog evidence, edition discrepancies, school/variant documentation, and copyright boundaries** only. Verified library catalog cards establish that an edition exists in a catalog; they do **not** authenticate uncollated online scans against historical prints, do **not** authorize text redistribution or public interpretation wording, and do **not** modify frozen canonical files ([sources.json](../../../knowledge/sources.json), [RIGHTS_MATRIX.json](../../../knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json), or [vietnamese-source-verification](../../../knowledge/research/vietnamese-source-verification/README.md)).

## Scope & Relationship to Existing Repository Baselines

This v2 packet supplements—without altering—the existing provenance and legal baselines pinned by LF SHA-256 in [sources.json](sources.json):

- [docs/knowledge/sources.json](../../../knowledge/sources.json)
- [docs/knowledge/schools.json](../../../knowledge/schools.json)
- [docs/tuvi/TU_VI_SCHOOL_VARIANTS.md](../../../tuvi/TU_VI_SCHOOL_VARIANTS.md)
- [docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json](../../../knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json)
- [backend/src/engine/schoolProfile.js](../../../../backend/src/engine/schoolProfile.js)

See also existing collation and adjudication baselines in [vietnamese-source-verification/README.md](../../../knowledge/research/vietnamese-source-verification/README.md), [PROFILE_BASELINE.md](../../../knowledge/research/vietnamese-editorial-adjudication-v1/a1-vn-practice/PROFILE_BASELINE.md), [ESCALATION_RULINGS.md](../../../knowledge/research/vietnamese-editorial-adjudication-v1/escalations/ESCALATION_RULINGS.md), and [OD_D7_TEMPORAL_PROFILE_DECISION.md](../../../planning/OD_D7_TEMPORAL_PROFILE_DECISION.md).

## Catalog & Verification Matrix (12 Works / Leads)

| `workId` | Title | Author / Compiler | Registered ID | Catalog Verified | Primary Verified Identifiers | `sourceAuthentication` / `rights` |
| --- | --- | --- | --- | --- | --- | --- |
| `thai-thu-lang-tan-bien` | *Tử Vi Đẩu Số Tân Biên* | Vân Đằng Thái Thứ Lang | `thai-thu-lang-tan-bien` | `true` | Harvard MARC `OCLC 41683818` (`OL61732989M`, 1981 reprint noting 1956 Sài Gòn); EMIC `605898` / HCMC `477358` (`VV 3328/2012`, 427 pp.); Google Books `Pta7AQAACAAJ`, `RU9ezwEACAAJ`; IA `ark:/13960/t9p32tv9r`, `ark:/13960/t9d60sr0f` | `UNRESOLVED` / `UNRESOLVED` |
| `vu-tai-luc-toan-thu` | *Tử Vi Đẩu Số Toàn Thư* | Trần Đoàn / La Hồng Tiên; Vũ Tài Lục (dịch & bình chú) | `vu-tai-luc-toan-thu` | `true` | TALIS MARC `OL21822991M` (Saigon: Ngân Hà, 1973); Harvard MARC `OCLC 45574480` (`OL62187182M`, 341 pp., `[n.d.]`); Google Books `1hHYEAAAQBAJ` (Đan Long / NXB Thời Đại, 600 pp.) | `UNRESOLVED` / `UNRESOLVED` |
| `vu-tai-luc-tinh-dien` | *Tử Vi Tinh Điển (Luận về các sao trong Tử Vi)* | **Vũ Tài Lục** (*sưu khảo*; **NOT** Nguyễn Phát Lộc) | `null` | `true` | SFPL MARC `OCLC 881383270` (`OL27162227M`, Nhà sách Tự Lực, Garden Grove, CA, 374 pp.) | `UNRESOLVED` / `UNRESOLVED` |
| `nguyen-phat-loc-ham-so` | *Tử Vi Hàm Số* | Nguyễn Phát Lộc | `nguyen-phat-loc-ham-so` | `true` | Harvard MARC `OCLC 9449353` (`OL59448046M`, `BF1708.8.V5 N46`, 468 pp., 1980 reprint noting 1974 Saigon); IA `bwb_Y0-CHB-767` (`ark:/13960/s2prs31z5zv`, 1974, 486 images, lending-restricted) | `UNRESOLVED` / `UNRESOLVED` |
| `nguyen-phat-loc-tong-hop` | *Tử Vi Tổng Hợp* | Nguyễn Phát Lộc | `nguyen-phat-loc-tong-hop` | `true` | Harvard MARC `OCLC 9449374` (`OL61656821M`, `BF1708.8.V5 N461`, 686 pp., 1980 reprint noting 1974 Saigon) | `UNRESOLVED` / `UNRESOLVED` |
| `thien-luong-nghiem-ly` | *Tử Vi Nghiệm Lý* (1974) & *Tử Vi Nghiệm Lý Toàn Thư* (c. 1985–1986) | Thiên Lương (Lê Quang Khải, 1910–1984/1985?) | `thien-luong-nghiem-ly` | `true` | TALIS MARC `OL13885769M` (Dai Nam, 1985); IA `bwb_S0-EGG-090` (`ark:/13960/s27vs8vnk3r`, Dainam 1986, 254 images); IA `ark:/13960/t53g0s178`, `ark:/13960/t7gr2xj36`; 2022 Estate ISBN `9798987723401`/`9798987723418` (`OL46809593M`, `uvCezwEACAAJ`); separate BnF `cb31541646d` (1951 Hà Nội, identity unverified) | `UNRESOLVED` / `UNRESOLVED` |
| `trung-chau-wang-tingzhi` | *Trung Châu Phái Tử Vi Đẩu Số* (*紫微斗數講義* & *安星法及推斷實例*) | Vương Đình Chi (王亭之 / 談錫永) & 陸斌兆 | `trung-chau-wang-tingzhi` | `true` | Harvard MARC Vol. 1 `OCLC 25352777` (`OL58348980M`, ISBN `9571300292`, 188 pp.) & Vol. 2 `OCLC 25352894` (`OL58348981M`, ISBN `9571300306`, 346 pp.); 復旦大學 2013 ISBN `9787309094718` (`CRScnQEACAAJ`, 271 pp.) & `9787309096651` (`BT1sngEACAAJ`, 143 pp.) | `UNRESOLVED` / `UNRESOLVED` |
| `viet-viem-tu-ao-bi` | *Tử Vi Áo Bí Biện Chứng Học* | Việt Viêm Tử (Lê Tư Vinh, s. 1926) | `null` | `true` | LoC MARC `LCCN 79984422` (`OL4091985M`, `BF1708.8.V5 H3 1979`, Alexandria VA, 729 pp.); Harvard MARC `OCLC 37023557` (`OL59350922M`) | `UNRESOLVED` / `UNRESOLVED` |
| `nguyen-manh-bao-bo-tuc-le-quy-don` | *Tử-vi bổ-túc* (Lê Quý Đôn / Ma-Y attribution) | Nguyễn Mạnh Bảo (soạn giả) | `null` | `true` | LoC MARC `LCCN 90147980` (`OCLC 21517506`, `OL1931887M`, Saigon 1958, 183 pp.); HathiTrust `coo.31924123274445` (`rightsCode: "ic"`) | `UNRESOLVED` / `UNRESOLVED` |
| `dang-son-khoa-hoc` | *Tử Vi Hoàn Toàn Khoa Học* (Tập 1 & 2) | Đằng Sơn | `null` | `true` | LoC MARC Vol. 1 `LCCN 2006366159` (`OL23190316M`, Silver Spring MD, 2004); Google Books/OL Vol. 2 ISBN `9781460948828` (`OL54223551M`, `AeEnYAAACAAJ`, San Jose CA, 2011, 358 pp.) | `UNRESOLVED` / `UNRESOLVED` |
| `chieu-dau-so-tu-vi-1932` | *Số tử-vi...* | Chiêu Đẩu | `null` | `true` | BnF Catalogue Général `ark:/12148/cb357520761` (Hà Nội: libr. Tân-Dân, 1932) | `UNRESOLVED` / `UNRESOLVED` |
| `buu-dinh-ung-dung-and-chiet-trung` | *Tử Vi Ứng Dụng* & *Tử Vi Chiết Trung* (leads) | Bửu Đình (đương đại) / Nguyễn Nguyên Bảy (BNN) | `null` | `false` | Negative check across OpenLibrary MARC, LoC, BnF, HathiTrust, Google Books, EMIC, IA | `UNRESOLVED` / `UNRESOLVED` |

## Detailed Bibliographic, Edition & School Findings

### 1. Thái Thứ Lang — *Tử Vi Đẩu Số Tân Biên* (`thai-thu-lang-tan-bien`)

- **1956 Sài Gòn imprint vs. 2012 print vs. 2014 digital PDF:** Harvard Library MARC (`OL61732989M`, `OCLC 41683818`) catalogs the 1981 Glendale reprint (*Đại Nam*, 352 pp.) with the note `"Reprint. Originally published: Saigon : Tín-Đức Thư-xã, 1956."` This provides library-catalog attestation of the 1956 imprint claim, though no physical 1956 copy was inspected. EMIC (`605898`) and HCMC General Sciences Library (`477358`, call number `VV 3328/2012`) verify the 2012 Hanoi *NXB Thời đại* printing at **427 pp.** Meanwhile Google Books lists two *Tín Đức Thư Xã* cards (`Pta7AQAACAAJ` at 356 pp., `200?`; `RU9ezwEACAAJ` at 275 pp., `2021`), the 2014 working PDF used in earlier repo batches (`sha256 941b1045...b4458`) has **277 pp.** with Adobe InDesign CC 2014 creation metadata (`2014-11-03`) beneath a `"SÀI GÒN - 1956"` cover, IA `TuViDdauSoTanBien-VDThaiThuLang-DV` (`ark:/13960/t9p32tv9r`, 2017) is an uncollated multipart scan, and IA `tu-vi-dau-so-tan-bien-van-dang-thai-thu-lang` (`ark:/13960/t9d60sr0f`, 2021) contains only a 19,056-byte PDF stub.
- **School & technical variants:** Repo verification records show `starStatus.json` (14 major stars) matches *Tân Biên* §3 (equating `閑宮` with `Hãm`, 16 hard conflicts vs Qing table), `OD-CALC-LH-01` adopted `T1 §8.31` for Lưu Hà, whereas `T1` disagrees with *Quanshu* / `iztro` / B3 runtime on `Khôi/Việt` stem `Canh` (`Ngọ/Dần` vs `Sửu/Mùi`, `TXV-10` / `ESC-A1-03`), prints a likely duplicate-row `Dần` for Hỏa Tinh (`Hợi/Mão/Mùi` vs `Dậu`, `TXV-25`), prints `Thiên Lương` for `Tân Quyền` in the 2014 PDF text layer, allows opposite-palace Lộc Mã Giao Trì, marks Mã + Tuần/Triệt as *Tử Mã*, keys Thái Tuế / Đẩu Quân natally, and applies a 30-year Triệt cutoff.

### 2. Vũ Tài Lục — *Tử Vi Đẩu Số Toàn Thư* (`vu-tai-luc-toan-thu`) & *Tử Vi Tinh Điển* (`vu-tai-luc-tinh-dien`)

- **Ngân Hà 1973 claim & print/digital divergence:** TALIS MARC (`OL21822991M`) verifies `Saigon : Ngân Hà, 1973`; Harvard MARC (`OCLC 45574480`, `OL62187182M`) records `[s.l.] : Ngân hà thư xã, [n.d.], 341 p.`, contrasting with the 170-page undated VNI working PDF (`sha256 38ca2325...641b`). The commercial *NXB Thời Đại* / Đan Long edition (`1hHYEAAAQBAJ`, 600 pp., citing an unverified "Lâm Canh Phàm") matches V1 verbatim (including typos such as `'miễu tai'` and query marks `'(?)'`) across all 6 snippets collated in `vietnamese-source-verification` and cannot serve as an independent witness.
- **Taiwanese Chinese base vs. Ming W1 / Qing W2:** V1 p. 1 explicitly identifies its Chinese source as a Taiwan *Trúc Lâm Ấn Thư Cục* 4-tập edition of La Hồng Tiên's *Quanshu*. Repo collation proves a mixed lineage: V1 tracks Qing/W2 in C02 (`Cơ/Quan`) and X1 (`Tử/Phúc`), preserves Ming W1 `Thiên Lương` in C01 (`Đồng/Quan`), mislabels `Phủ/Phu Thê` as `Thái Dương` (p. 82), renders `天相` as `Thiên Đồng` in X2 (p. 82), omits several classical clauses, and supplements the 85-star *Quanshu* roster with 104 Vietnamese stars and Nôm *phú* (*Việt Viêm Tử*, *Dịch Lý Huyền Cơ*).
- **Authorship correction — *Tử Vi Tinh Điển*:** *Tử Vi Tinh Điển (Luận về các sao trong Tử Vi)* is authored/compiled by **Vũ Tài Lục**, **not** Nguyễn Phát Lộc. San Francisco Public Library MARC (`OCLC 881383270`, `OL27162227M`, *Nhà sách Tự Lực*, Garden Grove, CA, 374 pp.) records `Vũ Tài Lục sưu khảo`, and circulating OCR prints preserve `"Copyright SG 2005 by Vũ Tài Lục"`. Secondary comparison warns it diverges from V1 (e.g., Thất Sát element attributes, Văn Xương *hãm* placements, and attributing a Phá Quân verse to *Đẩu Số Toàn Thư* not found in V1).

### 3. Nguyễn Phát Lộc — *Tử Vi Hàm Số* (`nguyen-phat-loc-ham-so`) & *Tử Vi Tổng Hợp* (`nguyen-phat-loc-tong-hop`)

- **Publication history:** Harvard MARC verifies both titles as originally published in `Saigon : Khoa Học Nhân Văn, 1974` via 1980 US reprints (*Hàm Số*: `OCLC 9449353`, `OL59448046M`, 468 pp.; *Tổng Hợp*: `OCLC 9449374`, `OL61656821M`, 686 pp.), and IA `bwb_Y0-CHB-767` (`ark:/13960/s2prs31z5zv`) preserves a physical 1974 scan of *Hàm Số* (486 images, lending-restricted). This resolves confusion caused by preface dates (`1972-09-09` Sài Gòn in *Hàm Số*; `1974-09-18` Vĩnh Long in *Tổng Hợp*) and ~438-page OCR retypes.
- **School framework & repo excerpts:** Formulates an analytical Tam Hợp `"hàm số"` and `"quy cách"` method (*Khoa Tử Vi* vs *Thuật Tử Vi*). Verified repo evidence shows the `tuvi.xemtuong.net` web excerpt (`H1-WEB`) relays *Tân Biên* (`T1` pp. 74, 183) in Thiên Cơ items and contains 3 impossible same-palace co-location headings (`Cự Lương đồng cung`, `Cự Nguyệt ở Thân`). Secondary sources document his dispute with `T1` and Thiên Lương on Tuần/Triệt (assigning palace-branch elements instead of Kim/Hỏa, treating Triệt as stronger than Tuần, rejecting the fixed 30-year cutoff) and his 1974 critique of *Tử Vi Áo Bí* (pp. 571–573) and Thiên Lương.

### 4. Thiên Lương — *Tử Vi Nghiệm Lý* vs *Tử Vi Nghiệm Lý Toàn Thư* (`thien-luong-nghiem-ly`)

- **Distinguishing the two titles & dubious homonyms:**
  1. *Tử Vi Nghiệm Lý* (Saigon, spring 1974, ~240 pp., 2,000 copies, compiling 1970–1973 *Khoa Học Huyền Bí* articles; no library MARC record verified here).
  2. *Tử Vi Nghiệm Lý Toàn Thư* (posthumous ~45 topical essays edited by Lê Hồng Đức / Hội Nghiên Cứu Tử Vi và Lý Số, published in Glendale, CA by DAINAMCO — attested by TALIS MARC `OL13885769M` `Dai Nam, 1985` and IA `bwb_S0-EGG-090` `ark:/13960/s27vs8vnk3r` `Dainam Publishing Co., 1986`, 254 images lending-restricted, alongside 2017 multipart IA uploads `TViNghihmLToanThu-dv` and `TVnghiemlyLyMenhHoc-dv`, and the 2022 estate compilation *Tử Vi Thiên Lương Tổng Hợp*, ISBN `9798987723401` / `9798987723418`, `OL46809593M`).
  3. **Disambiguations:** BnF `ark:/12148/cb31541646d` catalogs *Thiên Lương và Vân Thái. Số tử vi khoa học* (Hà Nội, 1951); identity with Lê Quang Khải (who moved south in 1954 and debuted under Thiên Lương in 1970) is unverified. Also distinct from a separate lecture title credited to `"Tĩnh Diện"`. Internal biographies also conflict on Lê Quang Khải's death year (`17/09/1985` vs `22-08 Giáp Tý` = 1984).
- **Việt Nam Lý Số framing (`calculationApplied: false`):** Uses the Thái Tuế moral-axis framing (*chính danh* vs Tang-Tuế-Điếu / Âm-Long-Trực / Dương-Tử-Phúc), paired with Lộc Tồn, Tràng Sinh, Nạp Âm Hoa Giáp, and Thiên Tài/Thiên Thọ. Reported divergences on Lộc Tồn / Kình Dương / Đà La (`calc-thien-luong-loc-kinh-da`), Lưu Hà, and Kim Tuần / Hỏa Triệt remain unwired and unverified against primary prints in the repo.

### 5. Vương Đình Chi / Trung Châu Tử Vi Đẩu Số (`trung-chau-wang-tingzhi`)

- **Catalog gap resolved:** Previously `docs/knowledge/sources.json` listed only a secondary Vietnamese web overview (`trung-chau-wang-tingzhi`). Harvard MARC and Google Books cards verify core primary Chinese manuals: 陸斌兆編著, 王亭之補註《紫微斗數講義》Vol. 1 如何排命盤 (`OCLC 25352777`, `OL58348980M`, 時報出版公司 1987, 188 pp., ISBN `9571300292`) and Vol. 2 星曜的特性 (`OCLC 25352894`, `OL58348981M`, 1987, 346 pp., ISBN `9571300306`), plus 復旦大學出版社 2013 editions (`ISBN 9787309094718` `CRScnQEACAAJ`, 271 pp.) and《安星法及推斷實例》(`ISBN 9787309096651` `BT1sngEACAAJ`, 143 pp.). Vietnamese citations often blur Vương Đình Chi's separate *Tam Hợp* and *Tứ Hóa* series and merge chapters across editions.
- **Documented school & supporting-star variants (pending primary Chinese inspection):**
  - **Hỏa/Linh (`ESC-A1-02`):** Emphasizes palm-rule `安星法` and `Hỏa minh Linh ám` (陽火/陰火) polarity; exact placement differences vs Vietnamese software require collating `ISBN 9787309096651`.
  - **Lưu Thái Tuế & 36 流曜 (`LN-4` `BLOCKED` in `OD_D7`):** Centers annual reading on Lưu Thái Tuế + 歲前十二神 / 將前十二神 and full annual stars (`流祿/羊/陀/昌/曲/魁/鉞/馬/四化`) rather than natal Thái Tuế + T1 Tiểu hạn.
  - **Thiên Mã:** Uses year-branch *Niên Mã* natally (agreeing with *Quanshu* / B3) while noting HK/TW *Nguyệt Mã* variants and using *Lưu Thiên Mã* per Đại hạn / Lưu niên branch.
  - **Thiên Khôi / Thiên Việt:** Uses `甲戊庚牛羊` (`Canh` = `Sửu/Mùi`, matching *Quanshu* / B3 against T1 `Ngọ/Dần`) and `辛逢虎馬`, explicitly rejecting exam-only readings (`"天魁天鉞不主科名"`).
  - **Palace & Tinh Hệ interpretation:** Recognizes 60 *Tinh Hệ*, isolates Trung Thiên Đẩu (Thái Dương / Thái Âm), reads Phụ Mẫu for physiognomy, borrows full opposite-palace star groups in *Vô Chính Diệu* (*Tá cung an sao*), and modernizes Nô Bộc / career interpretations. All Zhongzhou rules stay secondary/unwired in B3.

### 6. Additional Cataloged Works & Disambiguated Leads

- **Việt Viêm Tử — *Tử Vi Áo Bí Biện Chứng Học* (`viet-viem-tu-ao-bi`):** Library of Congress MARC `LCCN 79984422` (`OL4091985M`, `BF1708.8.V5 H3 1979`, Alexandria VA, Lê Tư Vinh, 1979, 729 pp.) and Harvard `OCLC 37023557` (`OL59350922M`), matching the 1972 Nhâm Tý Saigon original cited by Vũ Tài Lục (V1 p. 2) and critiqued by Nguyễn Phát Lộc (*Tổng Hợp* pp. 571–573).
- **Nguyễn Mạnh Bảo — *Tử-vi bổ-túc* & Lê Quý Đôn attribution (`nguyen-manh-bao-bo-tuc-le-quy-don`):** LoC `LCCN 90147980` / `OCLC 21517506` (`OL1931887M`, Saigon 1958, 183 pp.) and HathiTrust `coo.31924123274445` (`rightsCode: "ic"`, search-only). The attribution of *Phú Nôm* / *Thần Khê Định Số* to Lê Quý Đôn (1726–1784) and Ma-Y Lão-Tổ is **unverified** (probable pseudepigrapha).
- **Đằng Sơn — *Tử Vi Hoàn Toàn Khoa Học* (`dang-son-khoa-hoc`):** LoC `LCCN 2006366159` (`OL23190316M`, Silver Spring MD, 2004, Vol. 1) and CreateSpace `ISBN 9781460948828` (`OL54223551M`, San Jose CA, 2011, 358 pp., Vol. 2). Modern mathematical reconstruction, not a classical witness.
- **Chiêu Đẩu — *Số tử-vi...* (`chieu-dau-so-tu-vi-1932`):** BnF `ark:/12148/cb357520761` (Hà Nội: *libr. Tân-Dân*, 1932), establishing printed Quốc ngữ Tử Vi publishing more than two decades prior to *Tân Biên* (1956).
- **Bửu Đình (*Tử Vi Ứng Dụng*) & *Tử Vi Chiết Trung* (`buu-dinh-ung-dung-and-chiet-trung`, `catalogRecordVerified: false`):** No library MARC, LCCN, OCLC, EMIC, BnF, or ISBN record was found for either. Critically, the contemporary online author `"Bửu Đình"` (2000s–2010s) must **not** be conflated with the historical writer Nguyễn Phúc Bửu Đình (1898–c.1931, `OL5987383W`) or with Nguyễn Nguyên Bảy (1940–2022, author of *Tử Vi Ứng Dụng* in the *BNN Giải Mã Dịch Học* series).

## Copyright, Privacy & Redistribution Boundaries

Consistent with [RIGHTS_MATRIX.json](../../../knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json):

1. **All 12 entries remain `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`.**
2. **Online availability is not permission:** Unverified 2014 PDFs, Internet Archive multipart user uploads (`t9p32tv9r`, `t9d60sr0f`, `t53g0s178`, `t7gr2xj36`), controlled IA lending items (`bwb_Y0-CHB-767`, `bwb_S0-EGG-090`), HathiTrust `rightsCode: "ic"` scans (`coo.31924123274445`), and copyrighted websites (`tuvi.xemtuong.net/quydinh.php`) confer **zero** redistribution or public-narration rights.
3. **No PII or copyrighted full text:** This packet omits all personal Internet Archive uploader identifiers/emails and contains no book excerpts beyond short catalog metadata, technical variant notes, and cross-references to existing repo hashes (`988 T1`, `849 V1` including `139 PROJECT_WORDING`, and `145 H1` occurrences remain tracked in `RIGHTS_MATRIX.json`).

## Validation

Run inside this worktree:

```bash
node --test scripts/research/validate-vietnamese-source-provenance-v2.test.mjs
node scripts/research/validate-vietnamese-source-provenance-v2.mjs
node scripts/check-doc-links.mjs
```

- Validator script: [validate-vietnamese-source-provenance-v2.mjs](../../../../scripts/research/validate-vietnamese-source-provenance-v2.mjs)
- Validator test suite: [validate-vietnamese-source-provenance-v2.test.mjs](../../../../scripts/research/validate-vietnamese-source-provenance-v2.test.mjs)

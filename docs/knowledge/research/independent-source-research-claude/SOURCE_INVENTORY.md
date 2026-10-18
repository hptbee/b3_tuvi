# Source inventory and witness matrix

Evidence classes are local annotations for this packet, not canonical or runtime enums. Access date for all rows: 2026-10-18.

## Sources actually read

### W1 — Ming 葆和堂 print of the Quanshu (new to B3)

| Field | Value |
| --- | --- |
| Packet ID | `W1-NAJ-ko060-0001` |
| Title on 卷首 (read from image) | 新鋟希夷陳先生紫微斗數全書 卷之一 |
| Cover label (read from image) | 紫微斗數全書 下 (冊2 cover); library slip 內閣文庫 番號 漢15856, 冊數 2(2), 函號 子60/1 |
| Attributed compiler / reviser / publisher (卷首, read from image) | 江西負鼎子潘希尹補輯; 閩關西後裔楊一宇忝閱; 書林葆和堂葉□□梓行 (two-character personal name not confidently read) |
| Edition / date | Catalogue: 刊本:明 (Ming print). No exact year read on the inspected pages; none is asserted here. |
| Holding | National Archives of Japan, 內閣文庫 漢書 子の部, call no. 子060-0001, 2 冊, former owner 紅葉山文庫, 利用制限 公開 |
| Stable locators | Record `https://www.digital.archives.go.jp/file/1078787`; viewer 冊1 `https://www.digital.archives.go.jp/img/4468520` (129 frames), 冊2 `https://www.digital.archives.go.jp/img/4469314` (137 frames); IIIF regions in [witness-image-manifest.json](witness-image-manifest.json) |
| Structure observed | 目錄: 卷一 … 星垣問答論; 卷三 … per-star prose with 入男命/入女命/入限吉凶訣 and 論命宮訣; 卷四 論兄弟 … 論官祿 … 論父母訣 (目錄 frames 3–4 of 冊1). Layout: 半葉10行, no punctuation or 圈點 in the inspected columns. |
| Pages read | 冊1 frames 3–5, 19–21, 25, 35, 95–96, 99, 112, 122; 冊2 frames 1–3, 5–6, 9–10, 12, 14–15, 18–24 |
| Evidence class | **PRIMARY_TEXT_READ** + **IDENTIFIED_PRINT_WITNESS** |
| Independence | Same work and tradition as B3's iztro/Wikisource text (**not** an independent author). It *is* an independent transmission witness: an identified physical print whose text differs materially from the B3 digital lineage in its juan arrangement, wording and the absence of later accretions (see the collation files). |
| Upstream dependencies | Unknown. Its relation to the 金陵益軒唐謙 print and to later 文光堂/石印 lines was not established. |
| Rights | The Ming text is public domain. The page images belong to the National Archives of Japan and are **not** redistributed in this packet; only locators, hashes and short transcriptions are kept. Integrators should check the archive's reuse terms before storing images. |
| B3 questions addressed | B19D20 (Đồng/Quan), B19D19 (Đồng 亥/酉), Phủ/Phu Thê late-marriage wording, Tham/Điền fire exception, Cơ/Quan qualifier |

### D1 — 《紫微斗數》, Wanli Xu Daozang (DZ1485)

| Field | Value |
| --- | --- |
| Locator | `https://zh.wikisource.org/wiki/紫微斗數`, revision 8061095 (2026-08-11), raw wikitext via MediaWiki API; 35,591 characters; header `from=萬曆續道藏`, attributed 陳摶 |
| Content actually read | Full text searched. Three 卷. It uses a different star vocabulary (天貫, 紅鸞, 天庫, 天虛, 天印, 天壽, 天杖, 天刃 …) and has **no** 天同, 太陰-cohost 官祿 entries, 胥吏/胥更, or 庚/亥 and 庚/酉 clauses. |
| Evidence class | PRIMARY_TEXT_READ (digital transcription), **not applicable** to the targets |
| Result | Negative. A same-named Daozang work cannot test B19D19 or B19D20. Recorded so it is not re-proposed as a lead. |

### C1 — Wikisource 紫微斗數全書/卷二 (already in B3)

Revision 1963110, re-read via API. It confirms 九官禄 line 1526 `…太阳昌曲科权禄吉美天姿，同权贵太阴同，陷宫胥更论`, the 天同 prose under `一 命宫` (line 690–692 `…若在亥地庚生人下局，更遇羊陀火铃忌冲合…`), and 妻妾/田宅/奴仆 wording used in the collations. Class **SAME_SOURCE_FAMILY** with iztro; used only as the comparison baseline.

## Leads not read (no textual claim made)

| Lead | Locator | Class | Why not counted |
| --- | --- | --- | --- |
| 書格 catalogue of the same 內閣文庫 print (PDF 813M colour / 34.5M B&W) | `https://www.shuge.org/view/zi_wei_dou_shu_quan_shu/` | BIBLIOGRAPHIC_LEAD_ONLY | Secondary description; it pointed to the archive. I read the archive images instead and did not download the PDF. Its "南陽堂（或葆和堂）" label is unverified; the image reads 葆和堂. |
| 《紫微斗數全書古訣辨正》 (collation of good editions against later reprints) | `https://book.douban.com/subject/27036222/` | BIBLIOGRAPHIC_LEAD_ONLY | Modern authored collation, possibly the best next commentary source; no passage read. |
| 虛白廬-held 文光堂 print of the Quanshu; 《紫微斗數全集》; 金陵益軒唐謙 print | search-result summaries (zhihu, forum, bookseller) | UNVERIFIED_ATTRIBUTION | Edition claims come from non-scholarly summaries; no images or passages read. |
| 《紫微斗數捷覽》 Ming unique copy with punctuated edition | `https://www.eslite.com/product/1001265462491624` | BIBLIOGRAPHIC_LEAD_ONLY | Commercial reprint; not read. |
| A web page glossing 胥更 as 胥吏 | search-result snippet only | DEPENDENT_QUOTATION / not read | Quotes the same digital text; a modern gloss is not a witness. |
| Hàm Số V2179; Wang898/909 | prior B3 leads | INACCESSIBLE (not retried) | Earlier denials are recorded; with a primary print available, these were deliberately not retried. |

## Witness matrix (independence)

| Witness | Kind | Same work? | Independent transmission? | Independent author? | Usable for exact wording? |
| --- | --- | --- | --- | --- | --- |
| iztro pinned transcription (B3 baseline) | digital | yes | — | no | baseline only |
| `SylarLong/iztro-docs` (Batch 21) | digital | yes | **no** (byte-identical) | no | no new evidence |
| Wikisource 全書 卷二 1963110 | digital | yes | no new variant at targets | no | baseline only |
| **W1 內閣文庫 Ming print** | **printed, imaged** | yes | **yes — materially different text** | no | **yes, subject to re-reading** |
| D1 Daozang 《紫微斗數》 | digital of a printed canon | **no (different work)** | n/a | n/a | not applicable |

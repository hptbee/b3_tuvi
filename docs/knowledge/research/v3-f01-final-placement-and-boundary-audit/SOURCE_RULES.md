# Exact source rules and preserved alternatives

[Source records](sources.authored.json) bind18 spans by edition, family, inclusive LF lines and SHA256. Ten short new PDF captures supplement earlier immutable material; [profile bindings](bindings.authored.json) identify primary sources, independently sourced anchors and required operands. Originals remain verbatim in those spans. No formula is inferred from an engine snapshot.

Primary source: Vân Đằng Thái Thứ Lang, *Tử Vi đẩu số tân biên*, working edition `tan-bien-retypeset-277-cover-1956`, PDF SHA256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`,2202452bytes. Fresh HTTP200 acquisition, pypdf6.10.0 text extraction, rendered pp7/12/16 read by author; independent reviewer visually checked the relevant cells/tables. This is a modern working retype, not an authenticated original1956 printing. The PDF/extract replay checks bytes; it cannot verify historical truth or rights.

| Family | T1 locator | Rule and required operands |
|---|---|---|
| Tam Thai/Bát Tọa | p12 §8.12 | Tả Phụ day1, forward to birth day; Hữu Bật day1, reverse. Anchors independently from p11 §8.7; effective month and day required |
| Ân Quang/Thiên Quý | p12 §8.13 | Xương forward to day then retreat1; Khúc **reverse** to day then “lùi lại một cung”. Hour and day; Quý retreat semantics remain ambiguous |
| Thiên/Nguyệt Đức | p12 §8.14 | Dậu/Tị count as year Tý; forward to birth-year branch |
| Hình/Riêu/Y | p12 §8.15 | Dậu/Sửu count as month1, forward to month; Thiên Y at Riêu. Explicit Riêu↔canonical `thien_dieu` research correspondence, no polarity inference |
| Quốc Ấn/Đường Phù | pp12–13 §8.17 | Lộc Tồn counts1; forward to9 / reverse to8. Ten-stem Lộc Tồn anchor pinned from earlier T1 §8.4 |
| Thiên/Địa/Giải Thần | p13 §8.18 | Thân/Mùi count as month1 forward; Giải Thần physically with Phượng Các, whose year rule is already independently supported |
| Thương/Sứ | p13 §8.21 | Physical Nô Bộc / Tật Ách; complete function ring from pinned modern §3/earlier #217, **not** malformed T1p6's missing Phụ Mẫu paragraph |
| La/Võng | p13 §8.22 | Fixed Thìn/Tuất. No birth input needed for this bounded rule |
| Thiên Quan/Phúc | p14 §8.24 | Literal ten-stem tables |
| Cô Thần/Quả Tú | p14 §8.25 | Literal four seasonal birth-branch groups |
| Kiếp Sát | p15 §8.28 | Literal four birth-triad table |
| Phá Toái | p15 §8.29 | Tứ Chính→Tị; Tứ Sinh→Dậu; Tứ Mộ→Sửu |
| Lưu Hà | p16 §8.31 | Literal ten-stem table; differs from documented engine values at Đinh/Canh/Tân |
| Thiên Trù | p16 §8.32 | Literal ten-stem table; Quý→Tuất in this source |
| Văn Tinh | p16 §8.33 | Title “Lưu Niên Văn Tinh”, but text explicitly keys the **birth-year stem**. Binding to natal `van_tinh` is a disclosed source/canonical correspondence; no annual interpretation or viewed-year table follows |
| Đẩu Quân | p16 §8.35 | Natal Thái Tuế counts month1, reverse to month, then hour Tý forward to hour |

## Thiên Quý: one placement remains unverified

T1 original:

> Thiên Qúy: Xem Văn Khúc ở cung nào kể cung ấy là mồng một, bắt đầu đếm theo chiều nghịch đến ngày sinh, lùi lại một cung an Thiên Qúy.

“Lùi” after a reverse count can retrace that count or decrement absolute branch order. Ref001's reverse-count endpoint is Tị5; these alternatives give Ngọ6 or Thìn4. K-BING gives Tuất10 or Thân8. No option is selected. T1 rows remain SOURCE_AMBIGUOUS, even where an alternative/secondary implementation agrees.

Modern captured *安星訣* §38 (edition `iztro-modern-2f00e2ab0c80`, QING_IZTRO family) explicitly says:

> 由文曲之宮位起初一，順行至生日再退一步起天貴。

That independently specified **forward** profile gives Dần2 for Ref001 and Thìn4 for K-BING. It is not a correction to T1. Current B3's difference from this clear modern rule is a profile mismatch, not proof of a universally wrong/default formula. The entire older source/decision history remains immutable.

## Other source differences and identities

- T1 Lưu Hà Giáp…Quý=`[Dậu,Tuất,Mùi,Thìn,Tị,Ngọ,Thân,Mão,Hợi,Dần]`. The image and its Đinh→Thìn example agree. Engine's three divergent cells are reproduced; no independent authority for those specific cells was recovered. Do not label an unexplained difference SCHOOL_VARIANT by default.
- T1 Thiên Trù Quý→Tuất10; modern §39 “壬雞癸豬堂” gives Quý→Hợi11. Both are source-complete named projections; this is an evidenced source variant. Neither source is approved universally.
- T1 Giải Thần follows Phượng Các/year. Modern §21 explicitly distinguishes monthly 解神 from 年解; source wording about 年解's temporal status is retained. External 年解 is compared only as a named year-derived coordinate correspondence; monthly 解神 is stored separately and never merged into B3 `giai_than`.
- Thiên Y and Thiên Riêu occupy the same palace but remain distinct identities. Thiên Đức and the Thái Tuế-ring Phúc Đức can also coincide; no alias merge follows from a branch match.
- Lưu Hà's name is not authority for a temporal layer. “Lưu Niên Văn Tinh” is accompanied by an explicit birth-stem rule. Đẩu Quân here starts from natal Thái Tuế; it is not automatically the flow-year/monthly anchor in other sources.

## Boundary authority

[Decision references](decision-refs.authored.json) pin unchanged A9-02/04/05/07. The B3 `>=15` split and23h civil-date behavior are existing product conventions, not newly recovered T1 rules. The pinned software excerpt `N-M-LEAP` explicitly uses `lunarDay > 15` and excludes late-Tý index12. Neither it nor a software comparison establishes a universal leap/day boundary. Existing choices and unresolved day15 authority are preserved; no owner decision is made.

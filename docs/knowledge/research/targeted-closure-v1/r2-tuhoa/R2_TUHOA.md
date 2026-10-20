# R2: Tứ Hóa critical cells (辛權, 壬科, 庚科 / 庚忌)

Data: [FINDINGS.json](FINDINGS.json). Receipt: [README.md](README.md). Rules: [../CONTRACT.md](../CONTRACT.md).

R2 inherits the A2 packet (`vietnamese-editorial-adjudication-v1/a2-tuhoa/`) and does not repeat it. Every state below is an AI research state. No human or expert has verified anything, and every human gate is unchanged. "Visual read" means an AI reading of a page image, not a human reading.

## 1. Result in brief

| Cell | Inherited (A2) | New evidence | Challenge result | Pass outcome | VN selection | VN confidence |
| --- | --- | --- | --- | --- | --- | --- |
| 辛權 | 太陽, MEDIUM | 3 Vietnamese manuals print 太陽. The archive "T1 copy" is the same typesetting as the 2014 file. | Following T1 literally (天梁) fails | `NEW_EVIDENCE_CHANGES_OUTCOME` (confidence and rationale only) | 太陽 (unchanged) | HIGH proposed |
| 壬科 | 左輔, MEDIUM | Two manual tables print 左輔. One manual table and one prose passage write Phủ (天府?) | No change | `NO_NEW_EVIDENCE` (corroboration only) | 左輔 (unchanged) | MEDIUM |
| 庚科 | 太陰, HIGH | 3 Vietnamese manuals print 天同 | VN practice is divided | `NEW_EVIDENCE_CHANGES_OUTCOME` (confidence, states, new alternative) | 太陰 (unchanged) | MEDIUM |
| 庚忌 | 天同, HIGH | The same 3 manuals print 太陰 | As 庚科 | `NEW_EVIDENCE_CHANGES_OUTCOME` (as 庚科) | 天同 (unchanged) | MEDIUM |

`P-VN-EDITORIAL` stays the recommended Vietnamese convention. It matches the runtime cell for cell: 0 cells and 0 charts change. No table change is proposed. Any table change would still need a separate PR.

## 2. New, reproducible evidence

All four items come from Internet Archive. Each is cited by file name and IA sha1. Where R2 re-streamed a file, it recomputed the sha1, and every recomputed sha1 matched IA's. Each reading was checked against the page image in a browser. No text is reproduced.

1. **The archive "T1" item is not an independent witness** (`N-IA-T1-DV`). This is `tan-bien-archive-2017-multipart`.
   - Its dv01 PDF (sha1 `46a7a330…`) is born-digital, not a scan, and uses the 2014 file's MinionPro fonts.
   - 9 of its 30 pages extract to text identical to the 2014 file's pages at the same index.
   - The §8.23 table yields the same star-token sequence as the 2014 file (sha256 `75d13498…`).
   - So it is the same InDesign typesetting, re-output, and not a 1956 print.
   - IA's own OCR of the rendered pages also reads Thiên Lương at 辛權, which agrees with the V1 font-code check.
2. **Hoàng Thường and Hàm Chương, *Tử Vi Khảo Luận*** (`N-VN-HTHC`).
   - A page scan (sha1 `0be339a0…`) of a ca. 2003 book from the publisher Ngày Nay; pp.364-365, leaves 0365-0366.
   - It prints 庚 as 科 天同 / 忌 太陰, 辛權 as 太陽, and 壬科 as 左輔.
   - The column order 祿 權 科 忌 is confirmed by the 丁, 戊 and 己 rows and by their glosses.
3. **Thiên Lương, *Tử Vi Nghiệm Lý Toàn Thư*** (`N-VN-TL`).
   - A digital re-typeset copy (sha1 `8af556ed…`); table on p.195, leaf 0045.
   - Its readings match item 2: 庚 同 / 陰, 辛權 太陽, 壬科 Phụ.
   - The book names the T1 / 全書 order for 庚 as a competing view and argues against it.
   - Its prose on p.209 writes Phủ in the 壬科 slot, so this copy is internally inconsistent on 壬.
4. **Lê Quang Lăng, *Tử Vi Nam Phái*, part 2** (`N-VN-LQL`).
   - A scanned modern typescript (sha1 `051fc5c4…`); table on p.7. Provenance is unknown, so it carries low weight.
   - It prints 庚 同 / 陰, 辛權 Dương, and 壬科 Phủ.

R2 searched further and set these aside:

- A Vietnamese translation of Chinese-language 南派 material, which equals iztro.
- Two stubs.
- Two lending-restricted scans (Nguyễn Phát Lộc 1974, Thiên Lương 1986).
- Several manuals in which no stem table was found.

V1 was not re-read: A2 already showed that it has no stem table. H1 is not available.

## 3. Challenge to P-VN-EDITORIAL

**辛權 (could the VN convention follow T1 literally, with 天梁?)**
- **Case for.** T1 is the canonical Vietnamese manual, and the 2014 file prints 天梁 at glyph level.
- **Case against, now decisive.**
  - Every Vietnamese manual found that is independent of the 2014 file prints 太陽.
  - The only other reachable "T1 copy" is the same typesetting as the 2014 file, so it adds no weight.
  - T1's cell is also the only cell in any profile that repeats a 化權 star (A2 E-DISTINCT).
- **What following T1 would change.** The A2 figures were reproduced exactly:
  - 87,528 charts change the host star (9.99%);
  - 74,422 change the 化權 palace (**8.49%** of all charts, 85.03% of 辛 charts);
  - 11,624 change at Mệnh level (1.33%).
- **Result.** A2's premise that "no Vietnamese witness attests 太陽" is retracted. The challenge fails.
- **What is still open.** What a physical T1 print shows remains `INSUFFICIENT_EVIDENCE`. A2-ESC-01 is narrowed to the NXB Thời Đại 2012 copy or a 1956 copy.

**庚 (is the A2 "full Vietnamese support" claim right?)**
- **No.** Vietnamese manuals divide:
  - T1, the Qing 全書 (`ws2-1963110.txt`:25) and iztro give 科 太陰 / 忌 天同.
  - Thiên Lương, Hoàng Thường with Hàm Chương, and Lê Quang Lăng give 科 天同 / 忌 太陰.
- **A new profile.** That second order matches none of A2's five profiles. The Ming AI read has 天相 at 忌. R2 therefore adds `P-VN-MANUALS-CANH-SWAP` as an internal, opt-in alternative.
- **What it would change:**
  - 87,876 charts change the host star (10.02%, every 庚 chart);
  - 73,464 change the palace (**8.38%** of all charts, 83.60% of 庚 charts);
  - 12,297 change at Mệnh level (1.40%).
- **Why the default stays.**
  - T1 is the most-cited Vietnamese manual.
  - The 全書 agrees with it.
  - Keeping it means no runtime change.
- **What changes.** Confidence drops from HIGH to MEDIUM, and the state `MULTIPLE_VALID_PROFILES` is added.
- **Decision owner.** The choice is routed as R2-ESC-01.

**壬科.**
- **For 左輔.** Vietnamese support now goes beyond T1, which weakens the A2-ESC-02 worry that T1 merely shares a modern substitution.
- **For 府.** A Vietnamese 府 reading also exists (one table and one prose passage).
- **Result.** MEDIUM and `MULTIPLE_VALID_PROFILES` stay as they are.

## 4. What did not change

- **Ming witness.** Still AI-only (HW-01, SA-12).
- **Qing 全書.** Only the committed excerpts were used.
- **iztro / runtime.** `tuHoaMap.json` LF sha256 `9701e02c…` is unchanged.
- **Out of scope.** SA-15, TP-OP-01, TP-02, TP-ENG-01 and HW-11 were not re-examined.
- **Formula impact.** Not executed.

## 5. Escalations

- **R2-ESC-01 (OWNER / READER_VN).** Which 庚 order is the VN default? AI recommendation: keep the T1 order and offer the swap as a labelled alternative.
- **A2-ESC-01, narrowed (READER_VN).** What do the physical T1 prints show at 辛權?
- **R2-NOTE-SOURCES (Lead / R5).** The `sources.json` entry `tan-bien-archive-2017-multipart` describes a born-digital derivative of the 2014 typesetting. A provenance addendum may be warranted.
- **R2-NOTE-TL-PRINT (READER_VN).** Collate the Thiên Lương re-typeset copy against the 1986 print, and resolve 壬 Phụ / Phủ.

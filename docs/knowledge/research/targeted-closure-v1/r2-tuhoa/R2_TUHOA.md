# R2: Tứ Hóa critical cells (辛權, 壬科, 庚科 / 庚忌)

Data: [FINDINGS.json](FINDINGS.json). Receipt: [README.md](README.md). Rules: [../CONTRACT.md](../CONTRACT.md).

R2 inherits the A2 packet (`vietnamese-editorial-adjudication-v1/a2-tuhoa/`) and does not repeat it.

**Scope of the states.**
- Every state below is an AI research state.
- No human or expert has verified anything, and every human gate is unchanged.
- "Visual read" means an AI reading of a page image. No human has checked it.

**Revised after the Lead's review.** Reviews V1-M1 and V1-M2 and one minor finding led to three changes:
- The three new Vietnamese manuals are now counted as **one Thiên Lương (TL) lineage**: TL itself, plus Hoàng Thường and Hàm Chương (HTHC) and Lê Quang Lăng (LQL), which may derive from it. They are no longer counted as three independent witnesses.
- The 辛權 rationale is rebased on the committed Qing row. 辛權 stays at MEDIUM.
- The limits of the archive-item comparison are now stated.

## 1. Result in brief

| Cell | Inherited (A2) | New evidence | Challenge result | Pass outcome | VN selection | VN confidence |
| --- | --- | --- | --- | --- | --- | --- |
| 辛權 | 太陽, MEDIUM | The TL lineage prints 太陽. On the compared §8.23 page, the archive "T1 copy" is the 2014 typesetting. | Following T1 literally (天梁) fails | `NO_NEW_EVIDENCE` (rationale correction only) | 太陽 (unchanged) | MEDIUM (strengthened) |
| 壬科 | 左輔, MEDIUM | Split within the TL lineage: TL's table and HTHC print 左輔; TL's prose and LQL write Phủ (天府?) | No change | `NO_NEW_EVIDENCE` (corroboration only) | 左輔 (unchanged) | MEDIUM |
| 庚科 | 太陰, HIGH | The TL lineage prints 天同 | VN practice is divided | `NEW_EVIDENCE_CHANGES_OUTCOME` (confidence, states, new alternative) | 太陰 (unchanged) | MEDIUM |
| 庚忌 | 天同, HIGH | The TL lineage prints 太陰 | As 庚科 | `NEW_EVIDENCE_CHANGES_OUTCOME` (as 庚科) | 天同 (unchanged) | MEDIUM |

`P-VN-EDITORIAL` stays the recommended Vietnamese convention. It matches the runtime cell for cell, so it changes 0 cells and 0 charts. R2 proposes no table change, and any table change would still need a separate PR.

## 2. New, reproducible evidence

Every item below comes from Internet Archive:
- Each item is cited by file name and IA sha1.
- Where R2 re-streamed a file, it recomputed the sha1, and every recomputed sha1 matched IA's.
- Each reading was checked against the page image in a browser. These are AI reads, unverified by any human.
- No text is reproduced.

### 1. Archive "T1" item (`N-IA-T1-DV`, `tan-bien-archive-2017-multipart`)

For the §8.23 table, this item is not an independent witness.
- Its dv01 PDF (sha1 `46a7a330…`) is born-digital, not a scan. It uses the same MinionPro fonts as the 2014 file.
- In dv01, the §8.23 table yields the same star-token sequence as the 2014 file (sha256 `75d13498…`).
- 9 of dv01's 30 pages extract to text identical to the 2014 file's pages at the same index.

**Limits of this finding.**
- Only dv01 of the six parts dv01–dv06 was compared.
- For the other 21 dv01 pages, the extracted text differs from the 2014 file, and the cause is unexplained.
- So "derivative of the 2014 typesetting" is certain only for the §8.23 page. For the rest of the item it is likely but not proven.
- IA's OCR of dv01 also reads Thiên Lương at 辛權. That OCR was made from the same typesetting, so it is consistent with the V1 font-code check but is not independent of it.

### 2. Thiên Lương, *Tử Vi Nghiệm Lý Toàn Thư* (`N-VN-TL`): head of the TL lineage

- **Copy.** A digital re-typeset copy (sha1 `8af556ed…`), uploaded in 2017 by the same IA uploader as the T1 "-DV" item. The table is on p.195, leaf 0045.
- **Readings.** 庚 is 同 / 陰, 辛權 is 太陽, and 壬科 is Phụ.
- **The 庚 dispute.** TL names the T1 / 全書 order for 庚 as a competing view and argues against it.
- **壬科 inconsistency.** TL's prose on p.209 writes Phủ for the same slot.
- **Not examined.** The 1986 print (bwb_S0-EGG-090) is lending-restricted.
- **Origin.** TL may itself derive from Chinese-language tables. R2 has no evidence either way.

### 3. Hoàng Thường and Hàm Chương, *Tử Vi Khảo Luận* (`N-VN-HTHC`): possible TL follower

- **Copy.** A page scan (sha1 `0be339a0…`) of a book of about 2003 from the publisher Ngày Nay. The rows are on pp.364–365, leaves 0365–0366.
- **Readings.** 庚 is 科 天同 / 忌 太陰, 辛權 is 太陽, and 壬科 is 左輔.
- **Column order.** The 丁, 戊 and 己 rows and their glosses confirm the order 祿 權 科 忌.
- **Relation to TL.** The book is later than TL, shares TL's 庚 order and names no sources.

### 4. Lê Quang Lăng, *Tử Vi Nam Phái*, part 2 (`N-VN-LQL`): possible TL follower

- **Copy.** A scanned modern typescript (sha1 `051fc5c4…`). The table is on p.7.
- **Provenance.** Author, date and sources are unknown, so this item carries low weight.
- **Readings.** 庚 is 同 / 陰, 辛權 is Dương, and 壬科 is Phủ. The Phủ reading matches TL's prose.

### Searched and set aside

- A Vietnamese translation of Chinese-language 南派 material, which equals iztro.
- Two stubs.
- Two lending-restricted scans (Nguyễn Phát Lộc 1974, Thiên Lương 1986).
- Several manuals in which no stem table was found.

V1 was not re-read, because A2 already showed that it has no stem table. H1 is not available.

## 3. Challenge to P-VN-EDITORIAL

### 辛權: could the VN convention follow T1 literally, with 天梁?

**Case for.**
- T1 is the canonical Vietnamese manual.
- The 2014 file prints 天梁 at glyph level.

**Case against.**
- The committed Qing 全書 row gives 太陽 (`source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt`:25, rev L80; line :24 is that row's `@@` header).
- iztro gives 太陽.
- The AI-only Ming read gives 太陽.
- The TL lineage, the only Vietnamese tradition found outside T1, gives 太陽. It is one lineage, though, and it may itself come from Chinese tables.
- The archive "T1 copy" adds no weight at §8.23.
- T1's cell is the only cell in any profile that repeats a 化權 star (A2 E-DISTINCT).

**What following T1 would change.** The A2 figures reproduce exactly:
- 87,528 charts change the host star (9.99% of all charts).
- 74,422 charts change the 化權 palace (**8.49%** of all charts; 85.03% of 辛 charts).
- 11,624 charts change at Mệnh level (1.33%).

**Result: the challenge fails.**
- A2's premise that "no Vietnamese witness attests 太陽" is retracted, because one Vietnamese lineage does.

**Confidence stays MEDIUM, strengthened.**
- The new Vietnamese support is a single lineage, and its independence from Chinese tables is unknown.
- The only T1 print evidence still shows 天梁.
- The label "HIGH (VN convention scope; print-level T1 reading INSUFFICIENT_EVIDENCE)" would be defensible only as a Lead decision. R2 does not make it.

**Still open.**
- What a physical T1 print shows remains `INSUFFICIENT_EVIDENCE`.
- A2-ESC-01 is narrowed to the NXB Thời Đại 2012 copy or a 1956 copy.

### 庚: is the A2 claim of "full Vietnamese support" right?

**No.** Vietnamese practice is divided, and one lineage is enough to show that:
- T1, the Qing 全書 (:25) and iztro give 科 太陰 / 忌 天同.
- The TL lineage gives 科 天同 / 忌 太陰, and TL argues explicitly for that order.

**This order is not in A2's profiles.** The nearest, the Ming AI read, has 天相 at 忌. The TL order may also be a known Chinese-language variant (unverified), so it is not necessarily Vietnamese in origin.

**New alternative profile.** R2 adds `P-VN-THIEN-LUONG-CANH`. It is attributed to TL, and it is internal and opt-in.
- 87,876 charts change the host star (10.02%; every 庚 chart).
- 73,464 charts change the palace (**8.38%** of all charts; 83.60% of 庚 charts).
- 12,297 charts change at Mệnh level (1.40%).

**Why the default stays.**
- T1 is the most-cited Vietnamese manual.
- The 全書 agrees with T1.
- Keeping the default means no runtime change.

**What changes.**
- Confidence drops from HIGH to MEDIUM.
- `MULTIPLE_VALID_PROFILES` is added.
- The choice of default goes to R2-ESC-01.

### 壬科

- **For 左輔.** HTHC and TL's table give the reading some Vietnamese support beyond T1. That slightly weakens the A2-ESC-02 worry that T1 merely shares a modern substitution.
- **For 府.** TL's prose and LQL support 府, and they belong to the same lineage. So the lineage is split, and these are not independent counts.
- **Result.** MEDIUM and `MULTIPLE_VALID_PROFILES` are unchanged.

## 4. What did not change

- **Ming witness.** Still AI-only (HW-01, SA-12).
- **Qing 全書.** Only the committed excerpts were used.
- **iztro / runtime.** `tuHoaMap.json` is unchanged (LF sha256 `9701e02c…`).
- **Out of scope.** SA-15, TP-OP-01, TP-02, TP-ENG-01 and HW-11 were not re-examined.
- **Formula impact.** Not executed.

## 5. Escalations

- **R2-ESC-01 (OWNER / READER_VN).** Which 庚 order should be the VN default? AI recommendation: keep the T1 order, and offer `P-VN-THIEN-LUONG-CANH` as a labelled alternative.
- **A2-ESC-01, narrowed (READER_VN).** What do the physical T1 prints show at 辛權?
- **R2-NOTE-SOURCES (Lead / R5).** In the `sources.json` entry `tan-bien-archive-2017-multipart`, dv01 is a born-digital derivative of the 2014 typesetting, and dv02–06 were not compared. A provenance addendum may be warranted.
- **R2-NOTE-TL-PRINT (READER_VN).** Collate the TL re-typeset copy against the 1986 print, and resolve 壬 Phụ / Phủ.

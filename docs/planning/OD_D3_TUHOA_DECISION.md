# Decision record: Tứ Hóa year-stem table (D-3)

**Record identity:** `OD-D3-TUHOA/v1`, 2026-10-30. Roadmap item D-3 ([TUVI_INTERPRETATION_ROADMAP_V3 §5](TUVI_INTERPRETATION_ROADMAP_V3.md)), status row F-07 ([CURRENT_STATUS](CURRENT_STATUS.md)).

**Recorded by:** an AI agent (Claude, model `claude-opus-5-5`) acting as the Tứ Hóa domain lead. The orchestrator's brief delegates research and a recommendation. That delegation is **not** an authenticated owner decision.

**Outcome: NO ADOPTION.**
- The default chart-casting table is unchanged: `backend/src/data/tuHoaMap.json`, convention id `RUNTIME_ENGINE`.
- No profile is chosen for interpretation.
- No source is authenticated, nothing is expert-verified, and nothing is released.

Evidence: [v3-d3-tuhoa-authority](../knowledge/research/v3-d3-tuhoa-authority/README.md) ([MATRIX.md](../knowledge/research/v3-d3-tuhoa-authority/MATRIX.md)). Coding spec: [D3_IMPLEMENTATION_SPEC](../engineering/D3_IMPLEMENTATION_SPEC.md).

## 1. Question

The engine assigns Hóa Lộc, Quyền, Khoa and Kỵ from one 10 × 4 table keyed by the birth-year stem. The witnesses disagree on four cells. Three questions follow:

1. Which table should cast charts?
2. Which table should Hóa-keyed interpretation units be evaluated under?
3. How should the variants be represented?

## 2. Evidence (re-derived from bytes; see the matrix)

| Cell | Runtime | Ming W1 (AI) | Qing WS2 | T1 §8.23 | iztro | Reading |
| --- | --- | --- | --- | --- | --- | --- |
| 庚 Canh Khoa | Thái Âm | **Thiên Đồng** | Thái Âm | Thái Âm | Thái Âm | As read by the AI transcription, the Ming verse differs from that edition's own 卷五 戌 list. The list constrains only 庚 Kỵ directly; 庚 Khoa is affected only indirectly. Neither reading is human-verified |
| 庚 Canh Kỵ | Thiên Đồng | **Thiên Tướng** | Thiên Đồng | Thiên Đồng | Thiên Đồng | same |
| 辛 Tân Quyền | Thái Dương | Thái Dương | Thái Dương | **Thiên Lương** | Thái Dương | T1 only (page image prints it) |
| 壬 Nhâm Khoa | Tả Phù | **Thiên Phủ** | **Thiên Phủ** | Tả Phụ | Tả Phù (左) | 全書 family vs T1 + modern |

The other 36 cells agree in every witness. Seven stems (Giáp, Ất, Bính, Đinh, Mậu, Kỷ, Quý) agree in all four slots. The runtime equals the iztro table in all 40 cells; iztro labels that table 南派四化.

**Limits that apply to every cell:**
- Ming W1 is an AI transcription. Four reads were made, all by one model family, and no human has read the images (HW-01).
- Ming W1 and Qing WS2 belong to one text family. Their agreement shows reproducibility, not corroboration.
- T1 is a 2014 re-typeset working PDF. The 1956 print is not authenticated.
- The iztro documentation and the iztro code are one modern profile.
- Modern websites that repeat a table are dependent sources. They are not proof.

## 3. Options

| Option | What it means | Assessment |
| --- | --- | --- |
| **A. Keep the documented default** | `RUNTIME_ENGINE` keeps casting every chart. Its provenance is disclosed truthfully as "equal to the iztro 南派 table; no declared classical source". | Safe, and no chart changes. It is not a 全書 table at 壬 Khoa, and it is not the Ming verse at 庚. Interpretation of 全書 clauses on Canh/Nhâm charts can therefore depend on the table. |
| **B. Source-specific complete profiles** | A registry of complete 10 × 4 profiles, each copied from one source: `quanshu-ming-w1-ai`, `quanshu-qing-ws2`, `t1-tan-bien-8-23`, `iztro-nanpai-2f00e2ab`, plus `RUNTIME_ENGINE`. Selection is by exact id. No per-cell override, no fallback. | Represents the evidence faithfully. Lets Hóa-keyed predicates report profile dependence. Changes no chart while the default stays A. |
| **C. Versioned default change** | Replace the chart-casting table. C1: Qing 全書 (changes 壬 Khoa). C2: Ming W1 (changes 庚 Khoa, 庚 Kỵ, 壬 Khoa). C3: T1 (changes 辛 Quyền). | Changes charts (§5). C2 rests on an AI-only reading that, as transcribed, its own edition's 卷五 list appears to contradict (unverified by a human). C3 rests on one unauthenticated digital file. C1 is the only option with a two-edition basis, but those editions are one family. |
| C4. Hybrid (e.g. Qing for 壬 plus runtime for the rest) | Cells from different tables mixed in one calculation. | **Rejected.** No source authorizes mixing tables. It would create a table that no witness attests. |

## 4. Conclusions and labels

| Id | Label | Statement |
| --- | --- | --- |
| L-01…L-06 | SOURCE_FACT | The four disputed cells and their witnesses, as in §2 and the matrix. |
| L-07 | DOMAIN_RECOMMENDATION | 庚: treat the Ming verse as a print or transcription variant of that edition, not as a school. Keep it as a research profile flagged internally inconsistent. Do not offer it as a default before HW-01 and HW31-B-03 are read by a human. |
| L-08 | DOMAIN_RECOMMENDATION | 壬: a tradition-level text difference (全書 vs T1 + modern). Neither reading can be shown to be a copying error. The 府/輔 homophone idea is a hypothesis only. |
| L-09 | DOMAIN_RECOMMENDATION | 辛: a T1-only reading. It stays inside the T1 profile. A typesetting error is possible. |
| L-10 | DOMAIN_RECOMMENDATION | Evaluate Hóa-keyed interpretation predicates under every registered complete profile. The result is determinate only when all profiles agree; otherwise it is UNRESOLVED and names the deciding cells. Never pick a profile per clause. |
| L-11 | ENGINEERING_DECISION | Long-term architecture: option **B**, with option **A** as the default. Profiles are complete, single-source and versioned, and carry a content hash. The convention identity is `{profileId, version, contentSha256}`. No per-cell override, no implicit fallback, no hybrid. |
| L-12 | ENGINEERING_DECISION | Build only the non-output-changing infrastructure now (the spec). Chart output stays byte-identical. `tuHoaMap.json`, `tuviRules.mjs` and `schoolProfile.js` are not touched. |
| L-13 | OWNER_ADOPTION_REQUIRED | Any change of the default chart-casting table, any mix of tables, or making the table user-selectable on public charts (HW-10). |
| L-14 | OWNER_ADOPTION_REQUIRED | Naming `RUNTIME_ENGINE` as a B3 school convention. Today it is an undocumented match to the iztro 南派 table. |
| L-15 | BLOCKED | 庚: needs a human paleographic read of Ming 冊1 f76L c10 and the 卷五 lists (HW-01, HWF-13, HW31-B-03). |
| L-16 | BLOCKED | 辛: needs the archive scan or an authenticated T1 print. |
| L-17 | BLOCKED | Independent corroboration: there is no second Ming edition, no second Vietnamese table (V1, H1) and no Trung Châu table. |

## 5. Effects of a default switch (only if the owner adopts option C)

Chart effect is an engine observation over a uniform grid: lunar month × day × hour branch, 4,320 charts per stem. It is not population-weighted.

| Switch to | Births affected | Carrier palace changes, within those births | Share of all natal charts |
| --- | --- | --- | --- |
| Qing 全書 (C1) | Nhâm | Hóa Khoa: 91.7% | ≈ 9.2% |
| Ming W1 (C2) | Canh, Nhâm | Canh Kỵ 100%, Canh Khoa 83.3%, Nhâm Khoa 91.7% | ≈ 19.2% |
| T1 (C3) | Tân | Hóa Quyền: 85.0% | ≈ 8.5% |

Reference Chart 001 is a Quý year, so it is unaffected by any option.

A switch would also have to handle each consumer of `tuHoaMap.json`:

1. **Natal casting.** `tuviRules.mjs:251-259`. Charts change as shown above.
2. **Hóa association.** `normalizeChart.js` `attachTuHoa` changes the same carriers.
3. **Modern decadal overlay** (`time/modernMajor.js`, `knowledge/modernMajorMutagenBinding.js`). This overlay reads the same table for the decade stem. Every chart has Canh, Tân or Nhâm decades, so decadal Hóa changes for nearly every chart.
   - `verifyModernMajorMutagenBinding` denies (`modern_major_mutagen_table_invalid`) when the table differs from its stored iztro default. A natal switch would therefore disable the approved modern decadal overlay.
   - That overlay is an iztro-scoped profile. It must keep its own iztro table and not inherit the natal default. This separation is part of the spec.
4. **V3 interpretation.** `applicability.js:197` accepts only `chartRef.tuHoaTable === 'RUNTIME_ENGINE'`. A switch needs a contract version and a new id, and every V3 report pins the new id.
5. **Formation formulas.** formulaV1 rows reading a disputed slot:
   - combo_15, 16, 18 and 43 (Khoa and Quyền);
   - combo_15, 22, 24, 25, 37, 50 and 51 (Kỵ).
   - The combo_22 Thiên Tướng Hóa Kỵ variant stays unsupported unless the Ming profile casts charts.
6. **Contextual resolver.** The `tu_hoa` leaf already abstains on the four cells (`TU_HOA_SCHOOL_VARIANT`). Its `RUNTIME_ENGINE` column would follow the new table.
7. **Tests and fixtures.** `placement.tables.test.mjs` reads the table itself, so it is self-referential (F-07). Any approved fixture, witness or snapshot pinned to engine output for Canh, Tân or Nhâm charts needs re-approval.
8. **Revision identity.**
   - The new default must be a new versioned id and an engine-version bump. It must never be a silent edit of `tuHoaMap.json`.
   - Stored or cached charts and reports keep the id they were cast with. No persisted interpretation is recomputed silently.
   - `RUNTIME_ENGINE` stays selectable as the previous table, like `b3-legacy-initial` for Lưu Hà ([OD-CALC-LH-01](OD_CALC_LH_01_DECISION_RECORD.md)).

## 6. Owner statement

*To be completed only by the owner on the owner's account. An agent must not fill it in.*

**EN.** I have read OD-D3-TUHOA/v1 and its evidence packet. I decide (tick one):

- [ ] Keep `RUNTIME_ENGINE` as the only chart-casting table. Record it as "equal to the iztro 南派 table, no declared classical source". Allow the complete-profile registry for research and interpretation predicates only.
- [ ] Change the default chart-casting table to complete profile `________` (one profile; no mixing). Accept the chart, overlay and fixture effects in §5, a new engine version, and keeping `RUNTIME_ENGINE` as a selectable previous table.
- [ ] Defer until HW-01 / HW31-B-03 (庚) and the T1 scan check (辛) are done.

Interpretation of Hóa-keyed clauses (tick one): [ ] determinate only when all registered profiles agree (L-10); [ ] evaluated under one named profile `________`.

Name / account / date: ____________________

**VI.** Tôi đã đọc OD-D3-TUHOA/v1 và gói bằng chứng kèm theo. Tôi quyết định (chọn một):

- [ ] Giữ `RUNTIME_ENGINE` là bảng an sao duy nhất. Ghi rõ: "trùng với bảng 南派 của iztro, không có nguồn cổ điển được khai báo". Chỉ cho phép sổ đăng ký hồ sơ trọn bộ dùng cho nghiên cứu và cho các vị từ luận giải.
- [ ] Đổi bảng an sao mặc định sang hồ sơ trọn bộ `________` (một hồ sơ, không trộn bảng). Chấp nhận các ảnh hưởng tới lá số, lớp Đại hạn hiện đại và fixture nêu ở §5, một phiên bản engine mới, và việc giữ `RUNTIME_ENGINE` làm bảng cũ chọn được.
- [ ] Hoãn cho tới khi xong HW-01 / HW31-B-03 (Canh) và việc đối chiếu bản scan T1 (Tân).

Luận giải các mệnh đề có điều kiện Hóa (chọn một): [ ] chỉ kết luận khi mọi hồ sơ đã đăng ký cho cùng kết quả (L-10); [ ] luận theo một hồ sơ đã nêu tên `________`.

Họ tên / tài khoản / ngày: ____________________

## 7. Gates

| Gate | Needed for |
| --- | --- |
| Owner statement §6 on the owner's account | any default change (L-13), naming the convention (L-14) |
| HW-01, HWF-13, HW31-B-03 (human read) | moving 庚 off LOW confidence |
| T1 archive-scan collation | moving 辛 off LOW confidence |
| A separate reviewed PR | any edit to `tuHoaMap.json`, `tuviRules.mjs`, `schoolProfile.js` or the V3 chartRef contract |

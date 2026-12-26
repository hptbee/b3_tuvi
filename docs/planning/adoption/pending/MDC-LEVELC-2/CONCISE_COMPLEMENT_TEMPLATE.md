# Concise Clean-Room Complement Template (`MDC-LEVELC/2` — `derived_fallback`)

> [!NOTE]
> **STATUS: `INERT / STAGED — NOT ACTIVE`**
> Template specification for future re-authoring / review of the **`39` `:1` Level C complement cards** (`37` shadowed by non-`EXP-4` explicit supporting units + `2` `EXP-4` cells: `huu_bat:menh`, `ta_phu:no_boc`), coordinated to avoid double AI editorial review with `P7B-T002`.
> Governed by [`DECISION_CONTRACT_MDC_LEVELC_2.md`](./DECISION_CONTRACT_MDC_LEVELC_2.md) (`OD-SUP-FALLBACK-CLEANROOM-01`).

---

## 1. Hard Acceptance Gates (Every Governed `:1` Card)

| Gate | Requirement |
| :--- | :--- |
| **Total Word Budget** | Strictly **`< 600` words** across all served prose fields combined (`paragraphs` + `conditionVi` + `exclusionVi` + `cautionVi` + `sourceDisclosureVi` + `attributionVi` + `detailVi` + `relationNoticeVi`). |
| **Forbidden Legacy Phrase** | **`0`** occurrences of `"không ghi câu luận trực tiếp"`. |
| **Anti-Laundering (`OD-SRC-TB-01`)** | **`0`** barred *Tân Biên* prose, **`0`** Wikisource-gated excerpts, **`0`** unverified NAJ plates, **`0`** retracted `QUARANTINED` passages, **`0`** school-incompatible *Wanli 1607* (`6-M-H`) texts. |
| **Character & Code Cleanliness** | **`0`** raw Han/CJK characters in public prose fields; **`0`** internal codes (`MDC-`, `SCOPE-`, `EX-`, `CO-`, `J2:<line>`, `P2:`, `v3u-`, `CSI-`, `B3-`) — must pass `isSafePublicText` (`publicTextGuard.js`). |
| **Precondition Integrity** | **`PRECONDITION_DROPPED === 0`** (every star/palace/dependency caveat required by the cell definition is explicitly disclosed in reader-facing Vietnamese). |
| **Polarity (`OD-INTERP-01`/`02`)** | Preserve classical auspicious/inauspicious polarity faithfully without softening, omission, or euphemism. |
| **Non-Certainty (`Rule G`)** | Traditional symbolic framing only; **`0`** certain medical, mortality, or fertility predictions; **`0`** numeric scoring or netting. |
| **Editorial Release** | Fresh digest-bound `b3-release-policy/3` `gemini-4-carbon-high` (`carbon-high-editorial`) review (`0` automatic releases). |

---

## 2. Clean-Room Input Whitelist

Generators and editors drafting a `:1` complement card under this template may read **only**:
1. Committed `backend/src/knowledge/stars/supporting-star-release.v1.json` (`publication.state === "released"`).
2. `backend/src/engine/palaceCatalog.js` and `backend/src/engine/starCatalog.js`.
3. Deterministic `tuviRules.mjs` placement geometry and `calculationDependencies` (`luuHaTable: "t1-tan-bien-8-31"` for `luu_ha`).
4. `sectionScopeNotices.js` (canonical `tu_tuc` and `phu_mau` scope notices) and clean placement/gloss entries where applicable.

---

## 3. Reusable `5`-Prose-Field Template (Vietnamese Reader-Facing Slots)

All placeholder tokens in `{...}` are replaced with plain Vietnamese names/facts before submission. Do **not** include raw Han, line citations, or internal IDs in the rendered Vietnamese values.

### Field 1 — `paragraphs` (`1..2` concise paragraphs, target `120–240` words)
```text
Khi {tenSao} cư cung {tenCung} và các điều kiện luận giải cổ điển riêng của ô này không khớp trên lá số hiện tại, phần dưới đây trình bày hướng suy dẫn có kiểm soát từ bản chất chung đã phát hành của sao {tenSao} đặt vào phạm vi chức năng của cung {tenCung}.

Theo khuynh hướng biểu tượng {cucTinhChu}, {tenSao} gợi mở {tomTatBanChatChung}. Đặt trong phạm vi {phamViCung}, điều này thể hiện theo chiều hướng {huongTacDongCung} — phản ánh cả mặt thuận lẫn mặt bất lợi theo đúng tính chất gốc của sao, không phải kết luận chắc chắn cho toàn cung hay toàn lá số.
```

### Field 2 — `conditionVi` (target `35–65` words)
```text
Chỉ hiển thị bổ sung khi {tenSao} thực tế đồng cư tại cung {tenCung} trên lá số tính toán chắc chắn, và mọi quy tắc luận giải cổ điển riêng đã phát hành cho cặp sao–cung này đều được xác định là không áp dụng trên lá số hiện tại.
```

### Field 3 — `exclusionVi` (target `45–80` words)
```text
Không hiển thị nếu bất kỳ quy tắc cổ điển riêng nào của {tenSao} tại cung {tenCung} áp dụng, rơi vào diện loại trừ cổ điển, hoặc còn chưa xác định được trên lá số này. Không suy rộng từ tam hợp, đối xung, cách cục đồng hiện, hay sao khác trong cung.
```

### Field 4 — `cautionVi` (target `45–90` words)
```text
Đây là diễn giải suy dẫn có kiểm soát mang tính biểu tượng truyền thống, không phải lời dự đoán chắc chắn về sức khỏe, tuổi thọ, sinh sản hay biến cố cụ thể, và không cộng trừ điểm số với bất kỳ luận giải hoặc cách cục nào khác trong cùng cung.
```
*Mandatory conditional sentence for `thien_khoi` or `thien_viet` (single-star `OD-SUP-KV-01` caveat):*
```text
Lưu ý riêng cho {tenSao}: phần này chỉ xét bản chất chung khi đứng một mình, không khẳng định các điều kiện cổ điển viết riêng cho cặp Khôi – Việt.
```

### Field 5 — `sourceDisclosureVi` / `attributionVi` (target `55–100` words)
- **`attributionVi`:**
```text
Tổng hợp suy dẫn có kiểm soát từ hồ sơ kiến thức chung đã phát hành của sao {tenSao} và định nghĩa chức năng cung {tenCung}.
```
- **`sourceDisclosureVi`:**
```text
Nội dung được suy dẫn có kiểm soát từ bản chất chung đã phát hành của {tenSao} kết hợp với phạm vi chức năng cung {tenCung}; không viện dẫn bản văn bổ sung chưa xác thực hoặc đoạn văn bị hạn chế. Nguồn và quyền sử dụng văn bản gốc vẫn đang trong diện đối chiếu chưa khép kín.
```
*Mandatory conditional sentence for `luu_ha` (`t1-tan-bien-8-31` dependency notice):*
```text
Vị trí an sao Lưu Hà trong cấu hình hiện tại phụ thuộc bảng an sao tham chiếu theo quy ước của hệ thống (t1-tan-bien-8-31); bản thân nội dung diễn giải này không trích dẫn văn bản lời luận từ nguồn bị hạn chế.
```
*Note:* When authoring `luu_ha` cards in `P6C-T007B`, verify the rendered `t1-tan-bien-8-31` dependency notice passes `isSafePublicText` (`frontend/src/tuvi/publicTextGuard.js`) and names the calculation dependency clearly without quoting restricted prose.

---

## 4. Exact `39` Target `:1` Cells (`37` Shadowed + `2` `EXP-4`)

Verified directly against `supportingLevelCCohorts.js` (`839` `:1` units) and explicit supporting-star arrays in `v3Content.js`:

- **`2` `EXP-4` cells (coordinate with `P7B-T002` — avoid double AI review):**
  `huu_bat:menh`, `ta_phu:no_boc`
- **`37` shadowed non-`EXP-4` cells:**
  - `da_la`: `tu_tuc` (`1`)
  - `dia_khong`: `menh` (`1`)
  - `hoa_tinh`: `huynh_de`, `menh`, `no_boc`, `quan_loc`, `tai_bach`, `tu_tuc` (`6`)
  - `huu_bat`: `phu_the` (`1`)
  - `kinh_duong`: `menh`, `phu_mau`, `tu_tuc` (`3`)
  - `linh_tinh`: `dien_trach`, `huynh_de`, `menh`, `no_boc`, `quan_loc`, `tu_tuc` (`6`)
  - `loc_ton`: `huynh_de`, `menh` (`2`)
  - `ta_phu`: `menh`, `phu_the`, `phuc_duc`, `quan_loc`, `tu_tuc` (`5`)
  - `van_khuc`: `dien_trach`, `menh`, `phu_the`, `tai_bach`, `tat_ach`, `tu_tuc` (`6`)
  - `van_xuong`: `no_boc`, `phu_mau`, `phu_the`, `quan_loc`, `tai_bach`, `tu_tuc` (`6`)

**Total:** `37 + 2 = 39` `:1` complement cards.

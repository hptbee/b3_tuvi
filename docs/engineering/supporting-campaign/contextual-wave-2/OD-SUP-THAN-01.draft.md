# OD-SUP-THAN-01 (DRAFT): “Mệnh, Thân” scope in supporting contextual clauses

**Status: DRAFT question for the owner. NOT a decision.** No owner statement
exists, and none is claimed. Nothing here is adopted, pinned or executed. Until
the owner rules, the operand `THAN_SCOPE_MENH_COMMA_THAN` stays UNRESOLVED.
This draft lives in the wave-2 folder, not in `docs/planning/adoption`. An
adoption record needs a real owner instruction under the lightweight decision
procedure in `AGENTS.md`.

## Q1. Does “cung Mệnh, Thân có X” apply when X is at Mệnh only?

### Textual evidence (Tân Biên §3.36, `supporting-tanbien-pairs-1/evidence/t1-3-36.txt`)

- L9: “- Cung Mệnh, Thân có Đào hay Hồng thủ: …” (two marriages).
- L11: “- Cung Mệnh có Đào hay Hồng thủ, gặp nhiều Sát tinh …” (Mệnh only).
- L13: “- Đàn bà mà cung Mệnh, Thân có Đào hay Hồng thủ, …”.

The same section writes “Mệnh, Thân” in two clauses and “Cung Mệnh” alone in
one. So the author distinguished the two forms, but the text never says whether
the comma means “either” or “both”. The same form appears in §3.62 (Tuế Phá,
“Cung Mệnh, Thân”) and in §3.30 (Thiên Mã, “Cung Mệnh Thân”, with no comma).

### No adopted convention decides it

PVE (“conditions take the narrower reading”) is **NOT_ADOPTED** (D8-AM1;
`backend/src/knowledge/semantics/domainContracts/contracts.js` lines 23–26,
`D8_ROUTED.PVE`). An earlier version of this packet cited PVE as its basis.
That was wrong and has been removed.

### Released precedent is inconsistent

- The released general Tuế Phá record keeps the clause in “conditions” and says
  the comma is not turned into AND/OR
  (`release-preparation/supporting-cohort-d-1/candidates.authored.json:386`).
- The released Khôi–Việt joint record says the favourable readings come with
  the condition “Khôi Việt ở Mệnh hoặc Thân”, a disjunctive paraphrase
  (`release-preparation/supporting-khoi-viet-joint/registration.json:382`).

Both are general records, not executable contextual units. Neither one is an
adopted ruling.

### Options

- **(A) Either position suffices.** A unit anchored at Mệnh APPLIES on a Mệnh
  host match. The public text discloses that the Thân position was not
  evaluated. A separate Thân-host unit would need a Thân-host leaf later.
- **(B) Both are required.** The unit stays UNRESOLVED until an evaluator leaf
  for the Thân-host palace exists. After that, it APPLIES only when the star is
  at Mệnh and at the Thân host. In practice this is only when Mệnh and Thân
  share a palace.
- **(C) Keep it UNRESOLVED.** No ruling now, and the units are never served.

### Affected proposals (Tân Biên, 8)

- `SUP-CTX2:tue_pha:menh:T1-3.62`
- `SUP-CTX2:thien_ma:menh:T1-3.30` (“Mệnh Thân”, no comma)
- `SUP-CTX2:dao_hoa:menh:T1-3.36-L9:male`
- `SUP-CTX2:dao_hoa:menh:T1-3.36-L9:female`
- `SUP-CTX2:dao_hoa:menh:T1-3.36-L13:female`
- `SUP-CTX2:hong_loan:menh:T1-3.36-L9:male`
- `SUP-CTX2:hong_loan:menh:T1-3.36-L9:female`
- `SUP-CTX2:hong_loan:menh:T1-3.36-L13:female`

The L11 proposals (“Cung Mệnh” only) are **not** affected.

### Affected proposals (Toàn Thư Q&A, 2): a separate statement

`SUP-CTX2:thien_hinh:menh:TT-QA` (守命身) and `SUP-CTX2:thien_dieu:menh:TT-QA`
(守身命) are classical Chinese, not Vietnamese punctuation. There, 身命 / 命身
is a fixed compound that is commonly read as “Mệnh or Thân”. A ruling on
Tân Biên punctuation does not automatically decide the Chinese compound.
The owner should state the scope for these two separately, as Q1b, with the
same options A, B and C. These two also need a new supporting source family
before they can be registered. Thiên Hình additionally stays UNRESOLVED on its
miếu reversal, whatever the answer to Q1b.

Total affected: **10** (8 Tân Biên + 2 Toàn Thư).

## Q2. Do chapter-introduction cautions gate the reading or accompany it?

Tân Biên chapter 14 (Thê Thiếp, PDF208) and chapter 11 (Tật Ách, PDF181) open
with “phải luận đoán cẩn thận cung Mệnh, Thân, Phúc Đức …” before any star
entry. The advisory reading is that this is a **caution, not a condition**,
but it is not decided. The operand `T1_PHU_THE_CH14_CONTEXT` (and its
chapter-11 counterpart in the earlier Khốc/Hư packet) stays UNRESOLVED.

Question for the owner: should the **OD-H5-SCOPE-01 companion-notice model**
extend to Tân Biên chapters 11 and 14? Under that model
(`docs/planning/adoption/OD-H5-SCOPE-01.decision.md`, enforced by
`backend/src/knowledge/v3Release/sectionScopeNotices.js`), a section warning
is shown as an attributed companion notice beside each affected reading. It is
never dropped, and it does not by itself exclude the reading.

- **(A) Extend.** Add a chapter-14 notice and a chapter-11 notice. The operand
  is then removed from these units, and the notice becomes mandatory text in
  `relationNoticeVi`.
- **(B) Treat as a gating condition.** The units stay UNRESOLVED until a
  reconciliation method exists.
- **(C) Keep it UNRESOLVED.**

Affected: `SUP-CTX2:tuong_quan:phu_the:T1-14.27:male` and `:female` (this
wave), plus the earlier private proposals for Phục Binh × Phu Thê, Thái Tuế ×
Phu Thê, Thiên Khốc × Tật Ách and Thiên Hư × Tật Ách (6 in total).

## Resolved by Fable escalation (recorded, not an owner decision)

- **“Đào hay Hồng” attribution to each star** is resolved. The precedent is the
  released `P2:thien_khong:menh:1`, which binds §3.36 Đào to each star, and
  OD-SUP-PAIR-01 item 3 does not bar it. Each unit's `conditionVi` now states
  “Đào Hoa hoặc Hồng Loan”.
- **The certainty word “tất”** is kept as an attributed quotation in L11 and
  L13, to avoid weakening the source (OD-INTERP-02, Rule E symmetry).

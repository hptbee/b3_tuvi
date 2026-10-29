# Candidate reassessment: the four V3 units

**Result:** keep **Vũ Khúc / Thiên Di** (`P2:vu_khuc:thien_di:2`) as the M2 candidate. No other unit is demonstrably more ready. Tham Lang / Phúc Đức is the fallback (§4).

All source lines were re-read in [derived-juan2.txt](../juan2-palace/foundational-family-packet/derived-juan2.txt) (LF file sha256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`) and their LF line sha256 recomputed for this packet; `validate.mjs` repeats the check. Line hashes are `LF_SPAN_NO_TERMINAL_LF`.

## 1. Comparison

| | Tham Lang / Phúc Đức | **Vũ Khúc / Thiên Di** | Thiên Lương / Nô Bộc | Thiên Tướng / Quan Lộc |
| --- | --- | --- | --- | --- |
| Unit | `P2:tham_lang:phuc_duc:2` | `P2:vu_khuc:thien_di:2` | `P2:thien_luong:no_boc:2` | `P2:thien_tuong:quan_loc:5` |
| Heading | J2:789 `福德宮` (`a8deb50c14ecf1f1…`) | J2:687 `遷移宮` (`ec643a8830d95673…`) | J2:712 `奴仆宮` (`102b73b7c5eb25c3…`) | J2:737 `官祿宮` (`bf93dae955906004…`) |
| Line, sha256 | J2:800 `49acc2ee555ade8f754c56c73a47b5abd977bd5fe092fe6c6792786ff73da2a1` | J2:691 `9d94b06bf308a28c355df80364948e48a517da1ea8446726a231b409c07fad87` | J2:724 `525f6d99ce9ea7241944b550fe9587f318eaad1e32c4d24bca43bc6380549989` | J2:751 `c78d91e28fdeebeb5b1068befdb3b2288b3873892bb21d3be9f9cca6dd5c8f88` |
| Clause | `廉貞同福薄` | `七殺破軍同身心不得靜守` | `天機同不一心` | `武曲同邊夷之職` |
| Star identity | Host Tham Lang, co-host Liêm Trinh (REQUIRED) | Host Vũ Khúc, co-host Thất Sát **or** Phá Quân (ANY_OF) | Host Thiên Lương, co-host Thiên Cơ (REQUIRED) | Host Thiên Tướng, co-host Vũ Khúc (REQUIRED) |
| Polarity | unfavourable | unfavourable | unfavourable | mixed |
| Exclusion | none | none | none | none encoded; the line's tail `加羊陀火鈴空劫有貶謫` has an **open attachment** (REL-R-07 / R-P1-1-ATT-01) |
| Disjunction | — | **Thất Sát OR Phá Quân**; AND is structurally unsatisfiable (the two never share a palace) | — | — |
| Adverse clauses on the line | opening `貪狼勞心不安` (unfavourable) | tail `加羊陀火鈴在外招是非` (unit `:3`, additive, not an exclusion) | — | tail `…有貶謫` (open attachment) |
| Disputes and conventions | **SCOPE-1 / D-8a decides co-application** with the opening (REL-R-03 `qualifies`, SHOWN_TOGETHER); REL-R-04 disjoint | REL-R-02 compatible with `P2:that_sat:thien_di:2`, SHOWN_TOGETHER (R-P2-4); soft divergence CSI-D-042; SCOPE-1 sits on the **opening** unit `:1` only (UNRESOLVED), not on `:2` | Opening `天梁奴多旺主` withheld under DIRECTIONAL (B3-ADJ-v1-003, SCOPE-1 / D-8a); unlinked peer J2:714 `天梁同晚招` | Tail attachment open; `空劫` identity unresolved; D-1 not needed |
| Sprint AB review (not recorded) | **rejected**, MEDIUM in disputes_and_gaps (wrong referent for the SCOPE-1 clause); report sha256 `02a51d920fd26c9085165cab6d8fa8ba4bedc3524ed42f1ce54a0f520e73cc5e` | **approved**, LOW/INFO only; report sha256 `30a2be6345eca107791fa3785419f3b2c1e78552fa1e47b1ca8ab85a98e2d007` | **rejected**, MEDIUM in vietnamese_accuracy (codes and "đề xuất … ra xét" served); report sha256 `2903e52f295cbc66a40fb98d4ba962aa9306ca70b6ca24910db54b3479c10de2` | **approved** but miscalibrated; report sha256 `5c0f8351276a30d4a91eecadcfeeabcd69a5712a9621f407408b0d9baf1f06aa` |
| Later audit of that review | rejection agreed; defect substantive | approval defensible on content; minor presentation defects | rejection agreed; reviewer's "inputs read" claim found incorrect (process deviation) | not publication-ready (MIXED, "hồ sơ", "đơn vị nguồn", "đề xuất" served) |
| Editorial defects in current canonical text | "câu mở đầu của mục" names the wrong clause; opaque calques of internal labels | directive tone; "đơn vị", "danh tính"; unclear "sao chủ quản"; `靜守` sense lost; "trong hoàn cảnh ra ngoài" narrows; "Đuôi" | `DIRECTIONAL (SCOPE-1/D-8a)`, "hồ sơ hiện có", "đề xuất này … ra xét" | "MIXED", "hồ sơ", "đơn vị nguồn", "danh tính", "chính sách công bố", "đề xuất này" |
| Engine-cast applicability (1990–1991, 12 hour branches, male, certain dates) | 101 APPLIES of 719 host-in-palace charts; 0 with conventions | **244 APPLIES of 731**; 0 with conventions | 119 of 719; 0 | 123 of 719; 0 |
| Existing witnesses | REF001 positive; mutation negative | REF001 positive (Thất Sát), F02-F03-PT negative, **ENGINE_CAST 1960-03-25 h8 positive (Phá Quân)** | S-LUONG-CO-NOBOC positive, REF001 negative | S-TUONG-VU-QUANLOC positive, REF001 negative |
| Governed path to a corrected text | Revision is mechanically possible **after** the genuine rejection is recorded admissibly | **Blocked**: the only review of the digest is an approval, and `applyV3Revisions` accepts only a recorded rejection as motivation (§3) | As Tham Lang, and the rejection's admissibility is weakened by the process deviation | As Vũ Khúc (approval cannot motivate a revision); content still needs a substantive rewrite |

Engine counts come from a read-only scratch run (script sha256 `db1f93db72d84b524a5d9c73a408baab9f1755e63946aecdc879ff61ad4dfe9c`) over the current `createPublishedP2Executor`; they are executability evidence, not source evidence.

## 2. Selection rationale

1. **Simplest faithful semantics.** One source-stated condition, no exclusion, no convention on the unit itself, no brightness, Tứ Hóa or stem operand. The executor never returns a convention for it, so the gateway's "unconditional APPLIES only" rule is met without a disclosure contract.
2. **No dispute is decisive for this unit.** SCOPE-1 decides only whether the separate opening clause `:1` also applies; `:2` gives the same result under REPLACE, ADD and DIRECTIONAL. REL-R-02 is a compatible, shown-together relation; nothing is netted.
3. **Content quality.** The only unit whose reviewed text has no MEDIUM finding and no internal code or enum (later audit: minor wording only).
4. **Witness depth.** Both disjunct branches have engine-cast positives on certain dates, and several distinct negatives exist (§[SCENARIOS](SCENARIOS.md)).
5. **Roadmap intent.** M2 names this unit, "only if its provenance meets M1"; that condition is unchanged and is a blocker, not a reason to switch.

## 3. The blocker this reassessment surfaces

The roadmap's M2 sequence asks for "a source-faithful revision under a new digest", motivated by a genuine rejection. For Vũ Khúc no rejection exists: the Sprint AB reviewer **approved** digest `8eb8605e…`. Under current code:

- `applyV3Revisions` (`backend/src/knowledge/v3Release/v3Revisions.js`) requires `motivatedBy` to be a recorded report for the base digest whose `decision` is `rejected`.
- One review per digest (`AI_DUPLICATE_REVIEW`); a second, rejecting review of the same digest would be review shopping, and inventing a rejection is forbidden.
- Recording the existing approval would **release the current text** automatically (OD-REL-02), with its LOW defects, once the provenance rule is met.

So the corrected text can reach a governed digest only through an owner decision on the **correction path for approved-but-flawed text** (MASTER_ROADMAP M1 task 4), the same question already open for Thiên Tướng. The owner may instead choose to record the existing approval and publish the current text; the later audit judged that defensible on content. This packet prepares the revision path and does not choose.

## 4. Why not switch

- **Tham Lang / Phúc Đức** has the only mechanically open revision path, but its served text must describe an open SCOPE-1 dispute correctly; that was the substantive defect. Its rejection still needs admissible recording, which depends on the same provenance decision (OD-REL-PROV-01). It is the fallback if the owner declines a correction path for approvals.
- **Thiên Lương / Nô Bộc** depends on a DIRECTIONAL product convention (D-8a) to withhold its own opening, has an unlinked peer and a review with a process deviation.
- **Thiên Tướng / Quan Lộc** is mixed polarity with an unresolved adverse-tail attachment and `空劫` identity, and its served text needs a substantive rewrite.

Sprint AB reviewer reports and audits outside the repository are cited by sha256 only: the four reports above, and the two audit notes `949a22520c33f8577401b9e30094c7f67f67ec4d7f2a9e343f06f36275c49d83` and `28a67b4b64d27f2849aa348f407966ae3c87978c5fcd55c6c93b49522e0cbe13`. In-repository audits: [V3 review audit](../../../planning/progress/2026-10-29_V3_REVIEW_AUDIT.md), [independent Sprint AC audit](../../../engineering/audits/SPRINT_AC_CLAUDE_INDEPENDENT_AUDIT_FROSTY.md).

# Source verification: Vũ Khúc / Thiên Di (`P2:vu_khuc:thien_di:2`)

## 1. Witness and pins

| Item | Value |
| --- | --- |
| Witness | Tử Vi Đẩu Số Toàn Thư, juan 2, modern QING_IZTRO transcription: [derived-juan2.txt](../juan2-palace/foundational-family-packet/derived-juan2.txt) |
| File (LF) sha256 | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |
| Heading | J2:687 `遷移宮` (Thiên Di), sha256 `ec643a8830d95673c743056633f78928bdf48201b90f39753a698ee33c7a0974` |
| Line | J2:691, sha256 `9d94b06bf308a28c355df80364948e48a517da1ea8446726a231b409c07fad87` |
| Clause | `七殺破軍同身心不得靜守`, sha256 `9f3fdbd135b4c9043c02c219aa393c2f513929b82cf2609ecd15961d07013f88` |
| Peer line | J2:700 (Thất Sát entry), sha256 `a0f845c065defaa32f3c3983b9b05f1750428c091021894d14cce6d2c64ca126` |
| Authentication / rights | `UNRESOLVED` / `UNRESOLVED`. Byte identity is not historical authentication and not rights clearance. |

Verified by this packet: the heading is at 687, the Vũ Khúc entry is the fourth entry line of the section (688–701, after Tử Vi, Thiên Cơ and Thái Dương), and line 691 contains the clause exactly. The same line hashes are pinned in the canonical lineage (`J2-691`, `J2-THIEN-DI`, `J2-THIEN-DI-CONTEXT`, `J2-700`).

## 2. The line and its four clauses

J2:691 has four comma-separated clauses. Only the third is this unit. (Short classical fragments are quoted for identification only.)

| # | Clause | Unit | Valence | Relation to `:2` |
| --- | --- | --- | --- | --- |
| 1 | `武曲鬧忙中進少不宜靜守` (opening) | `P2:vu_khuc:thien_di:1` | MIXED | Whether it also applies when Thất Sát or Phá Quân is present is **SCOPE-1** (D-8a open); `:1` is UNRESOLVED and not released. |
| 2 | `貪狼同作巨商` | `:4` | FAVOURABLE | Disjoint: Vũ Khúc cannot share a palace with Tham Lang and with Thất Sát/Phá Quân at once. |
| 3 | **`七殺破軍同身心不得靜守`** | **`:2`** | **UNFAVOURABLE** | This unit. |
| 4 | `加羊陀火鈴在外招是非` (tail) | `:3` | UNFAVOURABLE | Additive adverse reading; not an exclusion or precondition of `:2`. Its own condition is a convention (B3-ADJ-v1-016). |

## 3. Gloss and scope

- **Gloss.** "Đồng cung với Thất Sát hoặc Phá Quân: thân tâm không được yên, không thể ở yên một chỗ." `身心` = body and mind; `不得` = cannot; `靜守` = keep quietly in place. The same entry family contrasts staying put with going out: J2:690 `不耐靜守`, J2:691 clause 1 `不宜靜守`. So `靜守` is "stay still, settle in one place", not merely "be calm".
- **Subject.** The native in the Thiên Di (travel / outside-world) palace context. The clause itself does not limit the restlessness to time spent away from home.
- **Scope.** Natal, star-in-palace. One function palace (Thiên Di), one host (Vũ Khúc), one co-host from a two-item list.

## 4. Conditions and exclusions

| Element | Source | Encoded (`star-specs.json`) | Status |
| --- | --- | --- | --- |
| Host Vũ Khúc in Thiên Di | the entry under the `遷移宮` heading | `star_present vu_khuc @thien_di` | **Verified fact** (SOURCE_STATED) |
| Co-host `同` = same palace | `同` | `same_palace` leaves only | **Verified fact** (SOURCE_STATED) |
| Thất Sát **or** Phá Quân | `七殺破軍同` | `or(same_palace[vu_khuc,that_sat], same_palace[vu_khuc,pha_quan])`, cohostMode ANY_OF | **Verified reading.** The list reading is the only satisfiable one: Thất Sát and Phá Quân never share a palace. DSP-12 (conjunctive) is ruled inadmissible for this clause. |
| Exclusion | none stated | `exclusion: null` | **Verified fact** |
| Brightness, Tứ Hóa, stem, sex, age | none stated | none | **Verified fact**; D-1 and D-3 not needed |
| Tail malefics | separate clause | separate unit `:3` | **Verified separation**; the tail's own scope is a convention |
| Valence UNFAVOURABLE | no explicit `吉/凶` word | `valence: UNFAVOURABLE` | **Convention of the unit** (natural reading of "cannot settle"); accepted by the Sprint AB review |
| Domains TRAVEL, WELLBEING | palace + "body and mind" | `domains` | **Convention**; not served as text |

## 5. Current canonical text vs source

| Current text | Source | Difference | Proposed fix |
| --- | --- | --- | --- |
| "thân tâm không được yên tĩnh" | `身心不得靜守` | Loses "stay put / settle in one place" | "thân tâm bất đắc tĩnh thủ", glossed "thân và tâm không được yên, khó giữ mình ở yên một chỗ" |
| "trạng thái thân và tâm trong hoàn cảnh ra ngoài" | no such limit | Narrows the clause to time away from home | Removed |
| "Mục … kể Tham Lang, rồi đến Thất Sát/Phá Quân" | the line opens with Vũ Khúc's own clause | Incomplete description | All four clauses named |
| "không phải xung chiếu, tam hợp hay sao chủ quản" | — | "sao chủ quản" is not a geometry; unclear | Only xung chiếu and tam hợp named |
| "Giữ nguyên sắc thái …", "Không thêm điều kiện …; không suy rộng …" | — | Editor directives served to readers | Reader statements |
| "hai đơn vị … một danh tính" | — | Internal vocabulary | Plain words |
| "Đuôi …" | — | Informal | "Vế cuối" |
| (absent) | opening clause scope is SCOPE-1, UNRESOLVED | The open question on the same line is not disclosed | One neutral sentence; no reading selected; opening not quoted |

## 6. Classification of every claim in the proposed text

| Class | Claims |
| --- | --- |
| **Verified source fact** | Host, palace, co-host list, `同` = same palace, no exclusion, no brightness/Hóa/stem/sex/age condition, four-clause structure of J2:691, tail wording and its separateness, existence of a Thất Sát-entry clause on Vũ Khúc (J2:700) |
| **Verified reading** | Disjunction (OR); gloss of `靜守` |
| **Convention (not source-stated)** | Valence UNFAVOURABLE; REL-R-02 "compatible, shown together" (R-P2-4, an AI ruling, not an owner decision) |
| **Open dispute, disclosed, not resolved** | SCOPE-1 for the opening clause (D-8a); CSI-D-042 soft divergence with the favourable Thất Sát-entry clause (handled per unit, never netted) |
| **Not claimed (unsupported)** | Any cause, degree, timing, health, wealth, career, relationship or longevity outcome; any statement about the reader as a certain fact |

## 7. Gaps noted, not fixed here

- **J2:701** (Phá Quân entry) mentions Vũ Khúc only with Văn Xương and Văn Khúc via `相會`. Different, narrower condition; no relation recorded. Not a conflict; not release-blocking (Sprint AB LOW).
- **Second witness family.** No print edition has been collated (MASTER_ROADMAP standing research). The served disclosure states this.

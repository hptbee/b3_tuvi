# Supporting stars v1: general traditional knowledge for 12 phụ tinh

Research packet for [Supporting Star Knowledge V1](../../../tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md). Schema `b3.supporting-star-library/1`, record ids `supporting-stars-v1.<starId>`. Nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED`, rights-cleared or `RELEASE_AUTHORIZED`. Every record keeps the non-granting status vocabulary and `secondReview: pending`. Release is decided only by human decisions in `docs/knowledge/releases/supporting-stars-v1/review-ledger.json`, never here.

## Contents

| File | Content |
| --- | --- |
| `SUPPORTING_STARS.json` | 12 records, assembled; do not edit by hand |
| `assemble-supporting-stars.mjs` | Builds the packet from the two inputs (`--write`, `--check`); deterministic |
| `inputs/source-evidence.json` | Source research and identity verification (Agent A), `b3.supporting-stars-source-evidence/1` |
| `inputs/editorial-vi.json` | Clean-room Vietnamese text (Agent B), `b3.supporting-stars-editorial/1`, version `supporting-stars-v1.editorial.2` |
| `validate-supporting-stars.mjs`, `.test.mjs` | Structure, locator hashes, rights, public content, digest, release and assembly-drift checks |

## Coverage

| Star | Classification (public) | Sourced attributes | Themes (+ / − / neutral) | Disputes |
| --- | --- | --- | --- | ---: |
| `loc_ton` Lộc Tồn | cát tinh | element, dipper | 4 / 4 / 0 | 1 |
| `kinh_duong` Kình Dương | sát tinh, Tứ sát | element, dipper, hóa khí Hình | 1 / 5 / 1 | 4 |
| `da_la` Đà La | sát tinh, Tứ sát | element, dipper, hóa khí Kỵ | 1 / 6 / 1 | 3 |
| `hoa_tinh` Hỏa Tinh | sát tinh, Tứ sát | element, dipper | 1 / 3 / 1 | 3 |
| `linh_tinh` Linh Tinh | sát tinh, Tứ sát | element, dipper | 4 / 3 / 1 | 2 |
| `dia_khong` Địa Không | sát tinh | none | 0 / 3 / 3 | 3 |
| `dia_kiep` Địa Kiếp | sát tinh | element | 1 / 5 / 0 | 1 |
| `van_xuong` Văn Xương | cát tinh | element, dipper | 4 / 1 / 3 | 1 |
| `van_khuc` Văn Khúc | cát tinh | element, dipper | 4 / 2 / 2 | 1 |
| `thien_ma` Thiên Mã | cát tinh | element | 2 / 3 / 1 | 0 |
| `ta_phu` Tả Phù | cát tinh | element, dipper | 4 / 2 / 1 | 2 |
| `huu_bat` Hữu Bật | cát tinh | element, dipper | 6 / 1 / 0 | 4 |

Totals: 84 themes (32 favourable, 38 unfavourable, 14 neutral), 119 sourced contextual conditions, 25 disputed readings, 200 excluded scopes, 2 aliases. Optional stars: `ta_phu` and `huu_bat` are included (each has its own Juan2 block, Q&A entry and Juan3 and Ming verses); `thien_khoi` and `thien_viet` are excluded because every committed witness treats them only as a pair.

## Sources and witness families

All inputs were already committed; nothing was downloaded and no source was registered.

| Key | Witness | Family |
| --- | --- | --- |
| `W2` | Juan2 transcription, edition `iztro-juan2-2f00e2ab0c80` | Qing, iztro transcription |
| `IZ3`, `IZQA_AST`, `IZ1F` | Juan3, Chư tinh vấn đáp luận (assistants), Juan1 excerpts (`editionId: null`) | Qing, iztro transcription |
| `WS1X` | Bounded Qing excerpt from Wikisource | Qing, second digital copy |
| `W1_*` | Ming NAJ transcriptions | Ming, **AI-only, never human-verified** |

W2, IZ3, IZQA and IZ1F are one transcription family and never corroborate each other. WS1X is a second copy of the same Qing text: it shows reproducibility, not independence. The Ming W1 transcriptions are the only candidate independent transmission, but they are single-pass AI readings. Confidence is therefore `MEDIUM` at most, and `LOW` for themes resting on one block (Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp). No Vietnamese book text (T1, V1, H1) was used.

## Method

1. **Source research and identity** (Agent A): each engine id was matched to its Han name by its placement rule in the witnesses, never by name alone. Themes, sourced conditions, disputes and excluded scopes were recorded with line ranges; 797 short verbatim anchors were checked against the cited lines. The committed input keeps anchors and notes to at most 4 Han characters; the line hashes carry integrity.
2. **Clean-room editorial** (Agent B): original Vietnamese written from a Han-free summary of the structured facts, the canonical interpretation editorial policy (OD-INTERP-01) and the terminology file only (`sourceTextVisibleToAuthor: false`). Favourable and unfavourable classical readings are kept with their polarity and attribution; health, longevity and kin symbolism is stated as tradition, never as a prediction.
3. **Independent review and revision**: an AI domain review (not human verification) found 4 HIGH issues (a Địa Không blessing reading that the Ming witness reads as Văn Khúc; Thiên Mã's 截路空亡 split into two terms; an early-death clause applied beyond its women-and-hãm scope for Hỏa and Linh; Linh Tinh's south-east half dropped while the north-west half was kept) and many MEDIUM issues (classical brightness grades, placeholders replacing sourced conditions, a disclaimer credited to the book, the Thiên Lộc alias). All were corrected by an editor with the source lines in view; each changed star carries `editorial.revision`. An engineering and security review found no HIGH or MEDIUM issue.
4. **Assembly**: line hashes, `sourceRevision` (evidence projection plus cited-file hashes), `publicContent` (via `buildSupportingPublicContent`) and `contentDigest` are computed by the assembler.

## Decisions

- **Classification group names.** "Tứ sát" (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) is attested in both families and is public. "Lục sát" and "Lục cát" are Vietnamese practice terms not found in the cited witnesses: they are kept as `traditionalGroupVi` and `groupAttested: false`, and the public `groupVi` is `null`. Lộc Tồn and Thiên Mã have no group.
- **Attributes only when sourced.** Brightness and governed palace are never attributes; brightness statements appear only as sourced conditions or disputes. Địa Không has no sourced element (the element passage names 天空, see below).
- **Aliases.** Dương Nhận (羊刃) for Kình Dương and the spelling Tả Phụ for Tả Phù (terminology decision A5-T08). Public alias names are Hán-Việt readings. Thiên Lộc (天祿) is **not** an alias of Lộc Tồn: its only evidence is the AI-only Ming witness, which also uses 天祿 for Hóa Lộc.
- **Transformation terms.** Kình Dương 刑 → Hình, Đà La 忌 → Kỵ; no other star has a sourced 化 term.

## Deferred identities

- **`thien_khong` versus `dia_khong`.** The Ming Juan3 rule for 天空 counts the partner of 地劫 backward from 亥 by birth hour, which is the engine's Địa Không rule, and W2 writes 天空 inside its 地空 entry. The classical 天空 is therefore probably engine `dia_khong`, not the year-based engine Thiên Không. Until a human checks the Ming page image and the owner decides, 天空 is not an alias of Địa Không, passages naming 天空 are not used, and `thien_khong` has no record.
- Lưu (period) variants, Tuần and Triệt, and the four Tứ Hóa stars are out of scope.

## Next cohort (proposal)

Thiên Khôi and Thiên Việt as a pair record (one pair-level entry needs a contract extension), Hóa Lộc / Hóa Quyền / Hóa Khoa / Hóa Kỵ with school-aware semantics, Thiên Hình, Thiên Diêu, Hồng Loan, Thiên Hỷ, Đào Hoa, then the Trường sinh ring. Each needs the same identity check first.

## What a pass does not establish

Passing the validator is not source verification, expert review, rights clearance or permission to publish. The Vietnamese text is AI-written and awaits the four human review gates.

```sh
node docs/knowledge/research/supporting-stars-v1/assemble-supporting-stars.mjs --check
node docs/knowledge/research/supporting-stars-v1/validate-supporting-stars.mjs
node --test docs/knowledge/research/supporting-stars-v1/validate-supporting-stars.test.mjs
```

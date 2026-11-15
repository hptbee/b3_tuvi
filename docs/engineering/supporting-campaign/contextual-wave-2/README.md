# Supporting-star contextual wave 2 (private proposals, 2026-11-15)

Baseline `main` `e267b36a`. **Authoring only.** This packet adds 17 private
contextual proposals in 10 star × function-palace cells, a 948-cell source
table and one review bundle per proposal. It registers nothing and reviews
nothing. It releases nothing. It changes no release artifact, ledger, reviewer
registry, authority pin, registry pin or runtime code. All proposals are
`WITHHELD` with `REVIEW_NOT_PERFORMED`. Source authentication and rights stay
UNRESOLVED.

General supporting knowledge is 79/79 RELEASED. Contextual coverage is a
separate question: having a general record for every star does not mean every
star has palace readings. The released contextual units are 8, in 7 cells.

## Source boundary

Only source text **already committed in this repository** was used. The
external working PDF was not fetched in this wave. Each proposal cites an
exact capture, a line span and its LF SHA-256 (`pins.generated.json`):

| Source key | Capture | Section / page |
|---|---|---|
| T1-14.26-27, T1-CH14-INTRO | `phuc-binh-phu-the/evidence/` | Tân Biên §14.26–14.27 PDF214; ch.14 intro PDF208 |
| T1-3.62 | `release-preparation/supporting-cohort-d-1/evidence/tue-pha.txt` | §3.62 PDF48 |
| T1-3.53 | `release-preparation/supporting-y-kiep-1/evidence/kiep-sat.txt` | §3.53 PDF46 |
| T1-3.30 | `knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt` | §3.30 PDF42 |
| T1-3.36 | `release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-36.txt` | §3.36 PDF44 |
| T1-3.51 | `release-preparation/supporting-tanbien-pairs-1/evidence/t1-3-51.txt` | §3.51, **no acquisition record found** |
| TT-QA-HINH / TT-QA-DIEU | `release-preparation/supporting-five-foundation/evidence/qing-*.txt` | Toàn Thư Q&A (Qing, iztro digital) |

## Cell table (`cells.generated.json`, 79 × 12 = 948)

| Status | Cells | Meaning |
|---|---:|---|
| RELEASED | 7 | A canonical supporting V3 unit is released (8 units) |
| SOURCE_READY | 14 | Exact clause captured in repository evidence; private proposal exists. 10 authored here, 4 earlier (Khốc/Hư × Tật Ách, Phục Binh/Thái Tuế × Phu Thê) |
| SOURCE_LIMITED | 79 | 49 have an individual T1 heading and 27 a group-only heading, but no body text is in the repository. 3 have a captured clause blocked by identity or domain: Hoa Cái × Mệnh (“Tấn” token), and Địa Không/Địa Kiếp × Mệnh (P5 Mệnh–Thân relation) |
| NO_SOURCE | 848 | No locator in repository evidence or in the bounded T1 ch.4–15 heading census. This is a bounded absence, not proof that no source exists |

The table also lists formation-only clauses (P3 leads, no function palace)
and out-of-catalog leads (Hóa Kỵ × Mệnh, Tuần/Triệt), with their relations
(same palace, opposite, meeting). The high-frequency Lục Cát, Lục Sát, Lộc Tồn
and Thiên Mã palace sections in chapters 4–15 are almost all SOURCE_LIMITED.
Their headings are located, but their body text was never captured. The next
step is an authorized, hash-pinned capture of those sections. It must not be
guessed.

## Proposals (`candidates.authored.json`)

| Cell | Proposals | Encoded condition | Evaluates on a host match |
|---|---|---|---|
| Tướng Quân × Phu Thê | male, female (§14.27 + “cũng như trên” → §14.26) | host + sex + ch.14 context | UNRESOLVED (`T1_PHU_THE_CH14_CONTEXT`) |
| Tuế Phá × Mệnh | 1 (§3.62, health) | host + “Mệnh, Thân” | UNRESOLVED (`THAN_SCOPE`) |
| Kiếp Sát × Mệnh, × Tật Ách | 1 + 1 (§3.53 “Địa Kiếp thứ hai”) | host | would APPLY |
| Thiên Mã × Mệnh | 1 (§3.30 Dịch Mã, favourable; adverse Mã formations disclosed) | host + “Mệnh Thân” | UNRESOLVED |
| Đào Hoa × Mệnh, Hồng Loan × Mệnh | 4 + 4 (§3.36 “Đào hay Hồng”: two marriages ♂/♀, longevity with Sát tinh, female Riêu-Đà-Kỵ morality with second tier) | host (+ sex) + Thân / undefined set / meeting zone | UNRESOLVED |
| Đẩu Quân × Quan Lộc | 1 (§3.51, favourable; adverse Sát clause disclosed) | host + undefined bright-star set | UNRESOLVED |
| Thiên Hình × Mệnh | 1 (Toàn Thư Q&A: cô hình, yểu/bần, kin; “nhập miếu thì cát”) | host + Thân + miếu | UNRESOLVED |
| Thiên Diêu × Mệnh | 1 (Toàn Thư Q&A, character/morality) | host + Thân | UNRESOLVED |

Public text follows the released V3 editorial shape (`paragraphs`,
`conditionVi`, `exclusionVi`, `cautionVi`, `detailVi`, `relationNoticeVi`,
`attributionVi`, `sourceDisclosureVi`). The author checks in `build.mjs`
cover this shape, Han characters, rights or status wording, and
certainty wording near health, death or harm. They are lint, not an editorial
review. Adverse kin, health, longevity, morality and sexual-harm readings are
rendered in traditional framing. None is omitted.

After the Fable escalation on #610, the §3.36 L11 and L13 proposals keep the
source's certainty word “tất” as an attributed quotation (“sách viết
“tất không thể sống lâu được””; “… thì “tất bị hãm hiếp, chửa hoang””). Each
of these proposals keeps a sentence saying it is not a personal prediction.
`build.mjs` allows a certainty word only inside an attributed quotation, and
this allowance applies to this packet's own lint only. The shared Rule G
detector (`personalPredictionHits`) is called read-only, and its hits are
recorded in `pins.generated.json` and in each bundle. It currently reports
none for these texts, and it was not modified. Each §3.36 `conditionVi` names
“Đào Hoa hoặc Hồng Loan”, because attributing the clause to each star is
resolved (precedent: `P2:thien_khong:menh:1`).

`p2-units.proposed/` holds the 15 Tân Biên proposals in
`b3.supporting-p2-source-units/1` raw-unit form, ready for an integration
owner to register. They are **not** registered, because no registry pins
exist for them, so they cannot load. The two Toàn Thư proposals need a new
supporting source family, because `SUPPORTING_T1` accepts only Tân Biên.

`review-bundles/` holds one bundle per proposal. Each bundle contains the
editorial digest, the exact clause and context text, the predicate, the
unresolved-operand definitions, the dependencies and a checklist. The author
did not review them, so the eligible editorial review must be independent.

## Regenerate / check

```sh
node docs/engineering/supporting-campaign/contextual-wave-2/build.mjs --check
node docs/engineering/supporting-campaign/contextual-wave-2/build.mjs --write
node docs/engineering/supporting-campaign/contextual-wave-2/validate.mjs
node --test docs/engineering/supporting-campaign/contextual-wave-2/validate.test.mjs
```

`validate.mjs` follows the convention of the `thien-khong-menh` and
`tue-cai-tuong-menh` packets. It runs entirely in memory and checks that:

- every candidate is WITHHELD with REVIEW_NOT_PERFORMED, and the packet
  counters are zero;
- the public Vietnamese fields contain no Han characters and no status or
  rights wording;
- “tất” appears only inside a quotation attributed to the book in the same
  sentence;
- every clause that names Mệnh and Thân keeps `THAN_SCOPE_MENH_COMMA_THAN`
  (10 proposals), and the chapter-14 proposals keep `T1_PHU_THE_CH14_CONTEXT`
  (2 proposals); neither operand may cite PVE or claim it applies;
- `pins.generated.json` stays `AUTHOR_PINS_NOT_REGISTRATION` and its editorial
  digests match;
- running `buildOutputs` again reproduces every generated file exactly;
- the definition pin of the candidates file matches.

`validate.test.mjs` contains the tamper cases. In owner-directed development
mode only `validate.mjs` was run. The test file was not run.

## Proposed coordinator steps (not done here)

1. Get owner rulings on the open readings in the
   [OD-SUP-THAN-01 draft question](OD-SUP-THAN-01.draft.md). It is a draft,
   not a decision.
   - Q1, `THAN_SCOPE_MENH_COMMA_THAN`: 10 proposals, 8 Tân Biên and 2 Toàn Thư.
     The 2 Toàn Thư proposals need their own statement.
   - Q2, the chapter-intro context gate `T1_PHU_THE_CH14_CONTEXT`: 2 proposals
     here plus 4 earlier Phu Thê/Tật Ách proposals. The question is whether to
     extend the OD-H5-SCOPE-01 companion-notice model.
   - Also open: the meeting zone in T1 and the undefined sets.
2. Registration: a separately pinned supporting registry descriptor per packet
   (as for `supporting-tue-cai-tuong-context-registry-pins.v1.json`), plus
   `PUBLIC_IDENTITIES` entries in `v3Content.js`, then engine-cast controls.
3. Run an independent two-reviewer editorial review on the exact digests in
   `pins.generated.json`, including a sensitive-content check of the §3.36
   female L13 proposals.
4. Add a §3.51 acquisition record (page, extractor, replay) for `t1-3-51.txt`.

Phá Toái (`SOURCE_BLOCKED`) and Tướng Quân primary (`RECORD_BLOCKED`): this
wave found no new evidence for either.

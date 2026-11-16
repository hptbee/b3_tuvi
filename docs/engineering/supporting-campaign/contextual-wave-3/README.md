# Supporting contextual wave 3 (private proposals, 2026-11-16)

Baseline `origin/main` `98a00a9f` (merged #645). **Authoring only.** This packet writes private contextual proposals for the supporting-star × function-palace cells that the wave 3 source packet ([`phutinh-sources-wave3`](../../../knowledge/research/phutinh-sources-wave3/README.md)) upgraded to SOURCE_READY and that carry **no** supporting-star brightness leaf. It registers nothing and reviews nothing. It releases nothing. It changes no release artifact, ledger, reviewer registry, authority pin, registry pin, freeze manifest outside this folder, or runtime code. Every proposal is `WITHHELD` with `REVIEW_NOT_PERFORMED`. Source authentication and edition rights stay UNRESOLVED.

## Counts

| | Count |
|---|---:|
| Upgraded SOURCE_READY cells in wave 3 | 93 |
| of which have no brightness-unresolved row (this wave's scope) | **46** |
| Cells authored | **45** |
| Cells skipped (listed below) | 1 |
| Proposals (one per cell, plus two female-native proposals for Địa Không and Địa Kiếp × Mệnh) | **47** |
| would APPLY on a host match (host-only condition, no exclusion) | 5 |
| evaluate UNRESOLVED on a host match (an unresolved condition or exclusion leaf) | 42 |
| carry an exclusion | 39 |
| Canonical registrations / editorial approvals / releases | 0 / 0 / 0 |

The five host-only proposals are Đà La × Phụ Mẫu, Đà La × Tật Ách, Hỏa Tinh × Phúc Đức, Linh Tinh × Phụ Mẫu and Địa Kiếp × Mệnh (female native). The last one is a strongly adverse social-status reading of the female native. It is kept at source strength under OD-INTERP-02. It needs the sensitive-content editorial check, as wave 2's §3.36 L13 proposal does.

The 47 cells that have a brightness-unresolved row are out of scope here. Joint-subject cells (13) and Khôi/Việt cells (12) are excluded by the wave 3 adjudication.

### Skipped

| Cell | Row | Reason |
|---|---|---|
| Lộc Tồn × Tật Ách | W3-J2-L682 | `LIMB_MEANING_DEPENDS_ON_UNEXPLAINED_TOKEN`. The Không Kiếp limb contains the recorded odd token 玫 (玫暗疾延生). The packet never corrects odd tokens, and the limb's sense depends on what that token stands for. Authoring the cell without this adverse limb would drop a reading, which OD-INTERP-02 forbids. So the whole cell is held. |

## Method

Each record binds the exact J2 line (or J3 line) by line number, the trimmed-line SHA-256 used by the research packet, the raw LF line SHA-256 and the research row digest. The line is split into **limbs**. Each limb is an exact substring of its line, and together the limbs cover every non-punctuation character of the line. The validator enforces this, so no clause is silently dropped. The limb roles are:

- **BASE**: a statement about the host star occupying the function palace (`star_present`). Governing, meeting or flanking the palace is never encoded as occupation.
- **BASE_COND**: a statement the source itself conditions (獨守 / 單居 / 單守, 會吉, 相生, 有吉星同). Its operands join the condition.
- **EXCLUDES**: an own-entry tail whose verdict runs against or softens the base (for example 加吉星眾免刑, 加羊陀火鈴…刑傷). It becomes the proposal's exclusion. This follows the shape of EX-1, but the operand stays UNRESOLVED.
- **VARIANT**: an own-entry tail with its own condition. It is rendered in the text and never conditions the base.
- **TEMPORAL_EXCLUDED**: a 太歲 / 二限 sentence. It is disclosed and not encoded.

Every operand that the source leaves undefined is an `unresolved` leaf. The operands are the auspicious or malefic sets, the 加 / 見 / 會 / 湊 zone, 獨守, the co-star relation, 相生, 耗忌, 權祿, 截路空亡, the 多 / 少 thresholds and 身命 (`candidates.src.mjs` `OPERANDS`). EX-1, DSP-64 and SOLO-DEF are recorded only as related conventions. They are project conventions for major-star J2 entries and are **not** adopted for supporting-star entries. There is no brightness leaf anywhere. Native sex uses the existing `native_sex` contextual leaf.

The public Vietnamese follows the released V3 editorial shape (`paragraphs`, `conditionVi`, `exclusionVi`, `cautionVi`, `detailVi`, `relationNoticeVi`, `attributionVi`, `sourceDisclosureVi`). Each field maps to the limbs it rests on (`sentenceMap`, with field digests). Adverse kin, health, longevity, fertility, servant, morality and status readings are kept at source strength in traditional framing. A certainty word appears only inside an attributed quotation, as with “tất chủ” in the Thiên Mã proposal. The text has no Han characters, no status or rights wording and no peer-star quotations. Attribution is to the Toàn Thư tradition (quyển 2 palace sections; quyển 3 verses for Lộc Tồn × Thiên Di and Thiên Mã × Phu Thê). J3 is the same transcription family as J2 and is not independent. The author lint in `lib.mjs` is lint, not an editorial review. The shared Rule G detector (`personalPredictionHits`) is called read-only, and it reports no hits.

## Files

| File | Role |
|---|---|
| `candidates.src.mjs` | Hand-authored limbs, valence, domains and Vietnamese drafts; operand catalogue; skip list |
| `lib.mjs`, `build.mjs`, `validate.mjs`, `validate.test.mjs` | Pure builder, CLI (`--check` / `--write`), read-only validator and tamper tests |
| `candidates.generated.json` | Full proposal records in the wave 2 record shape, plus `limbs`, `sourceLines`, `exclusionProposal`, `evaluatesOnHostMatch` and `sentenceMap` |
| `pins.generated.json` | `AUTHOR_PINS_NOT_REGISTRATION`: input pins, editorial and record digests, shared-detector hits |
| `p2-units.proposed/j2-wave3-units.json`, `j3-wave3-units.json` | `b3.supporting-p2-source-units/1` raw units with a single-line span locator. **Not registered** |
| `freeze.json` | Add-only freeze of every proposal digest and the skip list |
| `PROPOSED_PATCHES.md` | Registration wiring for the coordinator (not applied) |

```sh
node docs/engineering/supporting-campaign/contextual-wave-3/build.mjs --check
node docs/engineering/supporting-campaign/contextual-wave-3/validate.mjs
node --test docs/engineering/supporting-campaign/contextual-wave-3/validate.test.mjs   # not run in this wave
```

## Escalations

1. **Supporting-entry conventions.** Should EX-1 (an own tail excludes on host presence), DSP-64 (meeting zone) and SOLO-DEF be extended from major-star J2 entries to supporting-star J2 entries? If they are, 39 exclusions and the named-tail limbs become computable. Until then they fail closed.
2. **相生** (Lộc Tồn × Phu Thê, × Huynh Đệ; Văn Khúc × Phu Thê; Tả Phù × Phụ Mẫu). The operand is undefined (RU.READING_OPEN).
3. **Odd token 玫** (J2 L682). A second witness or a textual ruling is needed before Lộc Tồn × Tật Ách can be authored.
4. **Reading-open phrases** are rendered in Hán-Việt and their ambiguity is disclosed: 退祖榮昌 (L506), 發疾 (L502), 並頭遲娶 (L594), 小人不足 (L702), 成行 (L730), and the punctuation of 獨守 in L807.
5. **Thiên Mã × Phu Thê.** The primary clause is a J3 verse. Its J2 limbs come from the 命宮 paragraph, which names 在夫妻宮 explicitly (the wave 3 L516 exception). Registration needs J3 locator support.

TESTS: NOT_RUN — OWNER-DIRECTED DEVELOPMENT MODE (`build.mjs --check` and `validate.mjs` were run as lightweight generator checks; the test file was not run).

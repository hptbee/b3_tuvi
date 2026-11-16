# Supporting-star sources, wave 3 (research only, 2026-11-16)

Baseline `origin/main` `1120e1f4`. This packet is **research only**. It maps classical source lines that are already in the repository to supporting-star × function-palace cells. It authors no proposal and registers nothing. It reviews nothing and releases nothing. It changes no release artifact, ledger, reviewer registry, authority pin, registry pin or runtime code. Source authentication and edition rights stay UNRESOLVED.

The input cell table is [`contextual-wave-2/cells.generated.json`](../../../engineering/supporting-campaign/contextual-wave-2/cells.generated.json) (SHA-256 `26008060…07b0d6`, wave-2 baseline `e267b36a`). That file is never edited here. Wave-3 statuses are a proposed overlay on it.

## Result

| | Cells |
|---|---:|
| Catalog cells (79 stars × 12 palaces) | 948 |
| Baseline SOURCE_LIMITED / NO_SOURCE | 79 / 848 |
| **Upgraded to SOURCE_READY** (repository witness only) | **118** |
| from NO_SOURCE | 95 |
| from SOURCE_LIMITED (T1 heading located, body not captured; or the Địa Không/Kiếp × Mệnh domain block) | 23 |
| NO_SOURCE → SOURCE_LIMITED (locator found but blocked) | 13 |
| Wave 3 totals | SOURCE_READY 130, SOURCE_LIMITED 69, NO_SOURCE 740, RELEASED 9 |
| Cells with external leads only (status unchanged) | 25 |

In this packet, SOURCE_READY means that the exact clause is captured verbatim in a repository witness and that its subject is this star, alone or as a named pair, in this function palace. **No private proposal exists yet** for the 118 upgraded cells, so they do not yet meet wave 2's stricter definition, which also requires a proposal. Authoring those proposals is the next step. A ready cell is not an applicable reading.

### Upgraded cells by star

| Star | Cells → SOURCE_READY | Palaces not covered |
|---|---:|---|
| Văn Xương | 12 | — |
| Văn Khúc | 12 | (Phúc Đức only via the J3 joint 昌曲 formation) |
| Tả Phù | 12 | — |
| Hữu Bật | 11 | Điền Trạch (no J2 entry) |
| Lộc Tồn | 12 | — |
| Kình Dương | 11 | Huynh Đệ (only the 羊玲 token, limited) |
| Đà La | 11 | Huynh Đệ (only the 羊玲 token, limited) |
| Hỏa Tinh | 11 | Tật Ách (no entry) |
| Linh Tinh | 11 | Tật Ách (only the 羊鈴 token, limited) |
| Thiên Khôi, Thiên Việt | 6 each | Huynh Đệ, Tật Ách, Thiên Di, Nô Bộc, Quan Lộc, Điền Trạch (no 魁鉞 entry) |
| Địa Không, Địa Kiếp | 1 each (Mệnh, from the separate J2 入命 entries; the T1 Mệnh–Thân clause stays domain-blocked) | Tài Bạch and Phúc Đức are limited (compound 財福); others have no entry |
| Thiên Mã | 1 (Phu Thê) | Mệnh was already ready |

No repository witness was found for Hóa stars, Đào Hoa, Hồng Loan, Thiên Hình or Thiên Diêu outside Mệnh. Hóa Lộc, Quyền, Khoa and Kỵ have Juan 2 paragraphs (J2 L520–551), but they are outside the 79-star catalog, so they are not counted. The other four stars remain NO_SOURCE outside Mệnh, and their only leads are external.

## Witnesses used for upgrades

| Key | Repository file (LF SHA-256) | Original locator | What it holds |
|---|---|---|---|
| J2 | `juan2-palace/foundational-family-packet/derived-juan2.txt` (`b824c61e…d4a7`; four byte-identical copies in sibling packets) | iztro `2f00e2ab` `docs/zh_TW/learn/ancientBook-2.html`, raw HTML `438d8a20…443a` | Toàn Thư quyển 2. Each of the 11 non-Mệnh palace sections (兄弟宮 … 父母宮) has its own entries for 文昌, 文曲, 左輔, 右弼, 祿存, 擎羊, 陀羅, 火星, 鈴星 and 魁鉞. The 命宮 section has a paragraph and 入命 verses for each star |
| J3 | `juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` (`bc1a8d8f…e35b`) | iztro `2f00e2ab` `ancientBook-3.html`, raw `3b85b997…245c` | Toàn Thư quyển 3 formation verses with commentary |

Both files are modern secondary transcriptions from one mirror family. J3 does not corroborate J2 independently. The mirror carries an MIT notice, and the page footer says "all rights reserved". Edition rights are unresolved, and `authenticated` is false. School attribution is the Toàn Thư tradition only (`schoolId` null). Batch 24 ([`SUPPORTING_STAR_CONTEXT.md`](../knowledge-first-batch-24/SUPPORTING_STAR_CONTEXT.md)) had already described eight of these Juan 2 lines, but it never mapped them to cells. This packet maps all of them.

Tân Biên (T1) captures and the Toàn Thư Q&A captures were already censused in wave 2. No further supporting × palace body text from those sources is in the repository. The T1 chapter 4–15 bodies remain uncaptured.

## Files

| File | Role |
|---|---|
| `rows.authored.json` | 164 hand-authored rows. Each binds one witness line to its subject star(s), its palace(s), a kind and a disposition |
| `external-leads.authored.json` | External leads, kept separate. They hold locators and hashes only, with no quotes. They never change a status |
| `lib.mjs`, `build.mjs`, `validate.mjs`, `validate.test.mjs` | Pure builder, CLI (`--write` / `--check`), read-only validator and its tests |
| `sources.generated.json` | Each row with its line SHA-256 (UTF-8, trimmed, no LF), a short span (≤ 8 chars), lexical condition and topic tags, uncertainty codes, school and licence |
| `cells.generated.json` | All 948 cells: baseline status, wave-3 status and basis, row ids, blockers, tags, uncertainty and external-lead counts |
| `CELL_SOURCES.generated.md` | The human-readable table for every cell that has at least one witness row |
| `freeze.json` | Add-only freeze. Every row digest, every SOURCE_READY cell and the input pins. Later waves may add entries but may not change or remove them |

`node docs/knowledge/research/phutinh-sources-wave3/validate.mjs` checks the following:

- input pins;
- that the generated files are fresh;
- that each row's prefix matches its line, and that each J2 row sits inside the section of its palace (the one explicit exception is L516, where 天馬 is in the 命宮 paragraph and the text names 在夫妻宮);
- catalog star and palace identifiers;
- no downgrade, and every upgrade backed by a READY row from J2 or J3;
- external leads carry no quote field, no string longer than 40 characters and a valid hash;
- the freeze is add-only.

## Dispositions

- **READY**: the subject star or named pair, in the section's palace, with a verbatim line. Conditions such as 獨守, 加吉, 加羊陀火鈴空劫, 廟/陷, 男/女 and co-stars are tagged **lexically**. They are not encoded. Any condition the source leaves undefined, such as the scope of 加/見/同, the 吉星 group, the brightness table or Thân scope, must evaluate as UNRESOLVED when a proposal is authored.
- **LIMITED_TEXTUAL**: J2 L572 `羊玲` (Huynh Đệ) and L685 `羊鈴` (Tật Ách). The subject token is not a catalog name, so neither line is attributed to any star.
- **LIMITED_TEMPORAL**: Đẩu Quân lines in every palace (過度, 其年/其月) and 歲君 L816. These are temporal, not natal readings.
- **LIMITED_COMPOUND**: J3 財宅 and 財福 compounds (L509, L563, L566).
- **LIMITED_RELATION**: J3 L557 左右財官兼夾拱 is a flanking or meeting relation. Governing a palace is not occupying it.
- **CORROBORATING_FORMATION**: J3 major-star formations (L258, L321, L330, L437). They need a named major co-star and only corroborate a J2 row.

Odd tokens are recorded and never corrected: `美陀` (J2 L758), `玫暗疾` (L682), `羅陀` / `擎陀` (L625–626) and the misplaced heading at L462 (擎羊入男命 over 限 verses L463–465, which are not used as natal rows).

Editorial note for later authors: many READY lines carry kin counts, kin harm, health, longevity, offspring, morality and religious-life readings (see `topicTags`). Policy requires keeping them at source strength with traditional framing ("Theo sách ghi"), never as a certain prediction, and never omitting them.

## External-only leads (not SOURCE_READY)

| Repository @ commit | Licence status | Class | Finding |
|---|---|---|---|
| `Renhuai123/nihai-tianji-corpus` @ `462faa4c` `data/entries.jsonl` | CC BY-NC-SA 4.0 declared; lecture rights reserved to the rights holders | Modern lecture school of Ni Haixia | 90 distinct entries, 125 cell hits, 64 cells. Most are lecture chart cases, so this is a lead only |
| `hoverfu/NiShiSanJi` @ `cf8e0b67` `天纪/2…`, `天纪/3…` | No licence; README says all rights reserved, personal study only | Modern notes of the same course | 8 distinct lines, 52 cell hits, 46 cells |
| `Renhuai123/ziwei-doushu` @ `d4ae2ac2` `lib/classics/data/quanshu.ts`, `quanji.ts`, `gusuifu.ts` | Repo claims public domain, unverified | **Rejected as a classical witness** | 7 lines, 15 cells. Files are labelled 紫微斗数全书/全集 but contain short modern simplified-Chinese summaries, for example qs-1-2. They do not reproduce the J2/J3 wording |

External leads touch 91 cells in total. For 25 of them, external leads are the only locator.

The scan was a bounded fetch of named files at pinned commits, using simplified-Chinese lexical co-mention of a star and a palace. Neither the scan nor the repositories is independent historical evidence. Nothing from them was copied beyond hashes and locators.

## Proposed patch for the coordinator (not applied)

The wave-2 cell table and the global coverage matrices belong to the integration coordinator. The proposed patch is to rebuild `contextual-wave-2` (or a successor table) with J2 and J3 as an additional input family, and to classify the 118 cells as SOURCE_READY only once a private proposal is authored for each. Until then they stay **SOURCE_CAPTURED / proposal pending**. Apply the 13 new SOURCE_LIMITED locators as listed in `cells.generated.json` (`wave3Basis`).

## Escalations

1. **羊玲 / 羊鈴** (J2 L572, L685). The subject could be 羊陀, 羊鈴 or 陀鈴. The pinned Wikisource WS2 revision 1963110 would decide it, but the needed lines are not in the repository excerpt (`source-reproducibility-v3/qing-excerpts`). A hash-pinned WS2 capture of the 兄弟宮 and 疾厄宮 lines is needed.
2. **Joint entries** (昌曲, 左輔右弼, 羊陀, 火星鈴星, 魁鉞/天魁天鉞). There are two competing readings: the clause applies to each star alone (precedent `P2:thien_khong:menh:1`, "X hoặc Y"), or it needs both stars together. A domain ruling is needed before encoding.
3. **J2 brightness vocabulary versus the engine.** J2 lists its own 廟/旺/陷 tables for supporting stars (for example L389–392, L404–407, L454–455, L468–469). These differ by school, as the Juan 2 Quan Lộc packet already found for major stars.
4. **財宅 / 財福 compounds** (J3). The token could mean either palace or both. It is left limited.

TESTS: NOT_RUN — OWNER-DIRECTED DEVELOPMENT MODE (the validator was run read-only as a lightweight generator check; the test file was not run).

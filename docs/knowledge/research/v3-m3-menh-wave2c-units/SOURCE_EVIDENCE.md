# Source evidence: M3 Mệnh wave 2c (Thái Dương, Thái Âm, Tham Lang)

AI domain research by Claude (claude-opus-5-5). This is not a human or owner decision and not a release. Sources are not authenticated and rights are not cleared.

## Pin

| Item | Value |
| --- | --- |
| J2 file | `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` |
| File LF SHA-256 | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`. The same bytes are in all five juan2-palace packets. |
| Plan | `v3-m3-menh-batch-1/menh-batch.authored.json`. Each plan row's line hash and clause hash were recomputed against the pinned file, and all 57 rows match. |
| Brightness profile (projection only) | `backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json` v1, content hash `f5bfb1c5…99555`. The binding is `adopted: false`. |
| Tứ Hóa profiles | `backend/src/knowledge/tuHoa/profiles.v1.json`, five complete profiles. None is adopted (OD-D3-TUHOA: NO ADOPTION). |
| QA layer witnesses | `knowledge-first-batch-10/qa-am-excerpt.txt` and `qa-duong-excerpt.txt`. Both are from the same family and are star-general, so they are not independent witnesses. |

Line hashes are LF line SHA-256; only the first 16 hex characters are shown here. The full values are in `units.src.mjs` → the built JSON, and the validator re-hashes them.

| J2 | LF SHA-256 | Anchor | Layer |
| ---: | --- | --- | --- |
| 163 | `c11aab85ea0369c2…` | 太陽 | heading |
| 164 | `0f273aed82bde612…` | 太陽火，南北 | PROSE |
| 165 | `17b3d2fdafa6a384…` | 子宮陷午宮旺 | BRANCH_TABLE |
| 166 | `7b1a17ddd75b7e40…` | 卯宮廟酉宮和 | BRANCH_TABLE |
| 167 | `2cb046b9072496d2…` | 寅宮旺申宮得 | BRANCH_TABLE |
| 168 | `c0807f9d1bd20702…` | 巳宮旺財官格 | BRANCH_TABLE |
| 169 | `a058b2e947705a8a…` | 辰宮旺財官格 | BRANCH_TABLE |
| 170 | `9a28f8ea9d6212e7…` | 丑宮陷未宮得 | BRANCH_TABLE |
| 171 | `da0852000db3b245…` | 太陽入男命吉 | heading (male) |
| 172–174 | `a71cfc58…`, `f945991c…`, `0982b360…` | 命裏逢陽 / 日月丑未 / 失陷太陽 | VERSE_MALE |
| 175 | `982953929c4fb68e…` | 太陽入女命吉 | heading (female) |
| 176–178 | `8ad4242b…`, `c0bac819…`, `bab74c02…` | 太陽正照 / 太陽安命 / 太陽反照 | VERSE_FEMALE |
| 179–181 | span `544f256f01323129…` | 太陽入限 | TEMPORAL (not authored) |
| 253 | `05c0579f3f3fbb27…` | 太陰 | heading |
| 254 | `4a6fbee658c7a2f3…` | 太陰水，南北 | PROSE |
| 255–258 | `ce4e60fa…`, `70df92bc…`, `83985766…`, `9c7e0043…` | 子丑寅 / 卯辰巳 / 午宮陷 / 酉戌亥 | BRANCH_TABLE |
| 259 | `b4501140d20ae4b9…` | 太陰入男命吉 | heading (male) |
| 260–263 | `a93db84c…`, `6ef9b842…`, `f93a1db5…`, `fb96f63f…` | 太陰原是 / 太陰入廟 / 寅上機昌 / 太陰陷地 | VERSE_MALE |
| 264 | `9a1c1ee050fab34a…` | 太陰入女命吉 | heading (female) |
| 265–266 | `a2ed3f6f…`, `60b091ec…` | 月會同陽 / 太陰陷在 | VERSE_FEMALE |
| 267–270 | span `3f4a7470181cbf32…` | 太陰入限 | TEMPORAL (not authored) |
| 271 | `111fd2cdaa3a957f…` | 貪狼 | heading |
| 272 | `c5954871301f4984…` | 貪狼屬木，化 | PROSE |
| 273–278 | `28be1672…`, `50b84e67…`, `2c020b5a…`, `8f5856c7…`, `66b80bef…`, `b6d230e1…` | 子午 / 卯酉 / 寅申 / 巳亥 / 辰戌 / 丑未 | BRANCH_TABLE |
| 279 | `925903618bcdff48…` | 貪狼入男命吉 | heading (male) |
| 280–282 | `3ed8dd8c…`, `8a480acf…`, `894579ef…` | 四墓宮中 / 貪狼守命 / 四墓貪狼 | VERSE_MALE |
| 283 | `930f1bb13e32cc2d…` | 貪狼入女命吉 | heading (female) |
| 284–285 | `91c923ca…`, `ae76c7c0…` | 四墓宮中 / 貪狼陷地 | VERSE_FEMALE |
| 286–290 | span `348a21af02265154…` | 貪狼入限 | TEMPORAL (not authored) |
| 604, 818 | `fc3af239…`, `527ade04…` | 日生最怕 / 只以人之本生時 | other palaces. Cited only as evidence that J2 nowhere defines day/night. |

## Clause inventory

Each class is labelled SOURCE_FACT (it is written in the text), DOMAIN_INTERPRETATION (an AI reading), PROJECT_CONVENTION, OWNER_DECISION_REQUIRED or UNRESOLVED.

| Class | Count | Clauses |
| --- | ---: | --- |
| STAR_IDENTITY (not a placement) | 3 | J2:164 太陽火…為官祿主; J2:254 太陰水…為田宅主; J2:272 貪狼屬木，化桃花殺. Contract §3.2: "governs" is not "occupies". |
| BIRTH_TIME_GRADE | 2 | J2:164 夜生陷 / 日生廟旺 (thai_duong:02b/02c). These are grade assignments by birth time. NEEDS_PREDICATE day_night_birth. |
| Birth-time-dependent tail | 1 | thai_duong:02d 心慈面紫色，好濟施. The day-birth condition is carried by ATT-CONT. |
| OTHER_PALACE: body palace | 6 | thai_duong:04a/04b (身逢吉聚 / 否則); thai_am:03a (身若逢之); thai_am:11a (身命逢之); thai_am:16 (命和身). The female verse 婦人身 (thai_duong:22a) may also refer to the body palace; that reading is open. |
| OTHER_PALACE: Quan Lộc | 1 | thai_duong:03 守照官祿. The zone is measured relative to Quan Lộc and is unruled. |
| Grade written after another star's name | 1 | thai_am:06a 會太陽入廟. Whose grade 入廟 is remains open: the brightness_any_palace reading versus the host-grade reading. |
| Mệnh table rows (seat-label precedent) | 26 | J2:165–170 (10 units), 255–258 (5), 273–278 (8, including the two J2:274 migrations). Includes the plan gaps (below). |
| Prose / verse Mệnh units | 63 | Every other unit (98 units in total). |
| TEMPORAL (not authored) | 3 spans | J2:179–181, 267–270, 286–290 (入限). |
| QA-layer only, not authored | — | Thái Âm 上弦/下弦 (lunar phase), Thái Dương seat sequence 初升/升殿/偏垣/西沒/失輝. Both are star-general text from the QA layer, not Mệnh clauses. They are recorded as context only. |

**Plan gaps (found here).** The plan's segmentation drops two verdict spans. Both are now authored, and the builder records each with `planRowGap`:
- J2:258 `吉星眾大貴` (thai_am:10b, OUTSIDE the row);
- J2:274 `財官格` (tham_lang:08b, EXTENDS the row).

## Day / night

- **SOURCE_FACT.** J2:164 writes 夜生陷日生廟旺. J2:818 writes 只以人之本生時 (birth time) and J2:604 日生/夜生. No J2 line defines a boundary.
- **SOURCE_FACT.** M3_PREDICATE_READINESS: AM-DAY-NIGHT is `PROPOSED_NOT_ADOPTED`, with "No default 06–18, Mão/Dậu or sunrise rule".
- **UNRESOLVED (recorded alternatives, never chosen).**
  - DN-A: hour branches 卯–申 are day.
  - DN-B: 寅–未.
  - DN-C: 辰–酉.
  - DN-D: clock 06:00–18:00.
  - DN-E: local sunrise to sunset. This needs the birthplace and is not computable.

  Every computable set agrees that 巳午未 is day and 亥子丑 is night. 寅卯辰申酉戌 are boundary-sensitive. Each witness records the result under each set.
- **DOMAIN_INTERPRETATION (open, not chosen).** The SEAT_HALF reading takes 夜生/日生 to describe the Sun's seat (compare the QA 戌亥子為失輝). No source defines its seat set.
- **OWNER_DECISION_REQUIRED (M3W2C-DN-GRADE).** The birth-time grade differs from the seat table J2:165–170 (the words are distinct under R15).
  - A day birth (廟旺) conflicts at Tí, Sửu, Tuất, Hợi (陷), Mùi, Thân (得地) and Dậu (和平).
  - A night birth (陷) conflicts at Dần, Mão, Thìn, Tị, Ngọ (廟/旺), Mùi, Thân (得地) and Dậu (和平).
  - Every Thái Dương brightness leaf therefore carries the not-computable `SCH.BRIGHTNESS/DN_GRADE` reading.
  - The seat-grade claims 第一廟所 / 次之 (thai_duong:04c/04d) are inside the dispute as well.

## Brightness (D-1)

- No brightness leaf is evaluated. They stay `UNRESOLVED` (BRIGHTNESS_UNAPPROVED).
- Each leaf keeps the words as written (`_sw`). From them the builder generates the projection `SCH.BRIGHTNESS/SOURCE_BOUND_W2`, which applies the OD-D1-D6 rules R12–R16 to W2 v1. It is a school alternative and is never decisive.
- Projected seat sets:

| Host | Word(s) | MATCH | Pending |
| --- | --- | --- | --- |
| Thái Dương | 入廟 | Mão | — |
| Thái Dương | 廟/旺 | Dần Mão Thìn Tị Ngọ | — |
| Thái Dương | 陷 / 陷地 | Tí Sửu Tuất Hợi | — |
| Thái Âm | 入廟 | Tí Sửu Dần Dậu Tuất Hợi | — |
| Thái Âm | 陷 / 陷地 | Mão Thìn Tị Ngọ (Mùi/Thân 利益 are distinct grades and give NO_MATCH) | — |
| Tham Lang | 入廟 | Sửu Mùi Tuất | Thìn (入廟;閑, R12) |
| Tham Lang | 陷 / 陷宮 / 陷地 | Tị Hợi | Dần (和平;閑), Thìn (入廟;閑) |
| Tham Lang | 廟/旺 | Tí Sửu Ngọ Mùi Tuất | Thìn |

- Words that are not J2 table grades never become brightness leaves: 失陷 (J2:174), 反背 (J2:169/174), 正照/反照 (J2:176/178), 平常 (J2:272), 第一廟所 (J2:164, a verdict). They stay RU.READING_OPEN placeholders.
- **B10D18 (SOURCE_VARIANT, open).** The QA layer writes 以卯辰巳午未為陷地, while J2:257 grades 未 as 利益. This is recorded in two places:
  - as the computed school alternative `B10D18_QA_LAYER` on Thái Âm 陷 leaves;
  - as `DSP-40/B10D18_QA_VARIANT` on thai_am:09.
- **M3W2C-TA-SEAT-LABEL (SOURCE_VARIANT, open).** For Dậu/Tuất/Hợi, J2:258 (and W2) give 入廟, J2:260 gives 得地, and the QA layer gives 得垣.

## Tứ Hóa (D-3)

- In the primary result, every Hóa operand (marker or `tu_hoa` carrier) is `UNRESOLVED` (TU_HOA_BINDING_UNRESOLVED).
- Each witness also records the result under each of the five complete profiles, with the whole tree evaluated under one profile and never mixing slots, and the L-10 cross-profile result.
- Sensitive cells for these hosts, from the SOURCE_FACT profile data:
  - Canh Khoa: Thái Âm in four profiles, Thiên Đồng in Ming W1. This reaches every Thái Âm 化吉科權祿 operand.
  - Canh Kỵ: Thiên Đồng in four profiles, Thiên Tướng in Ming W1. This reaches every Hóa Kỵ marker.
  - Tân Quyền: Thái Dương in four profiles, Thiên Lương in T1.
  - Nhâm Khoa: Tả Phù or Thiên Phủ. This reaches marker lists.
- Not sensitive:
  - thai_am:12 (Quyền is Mậu in every profile);
  - thai_am:05e (Đinh Lộc and Mậu Quyền in every profile);
  - tham_lang:15b (Mậu Lộc and Kỷ Quyền; Tham Lang carries Khoa in no profile).
- **Concessive Hóa (DOMAIN_INTERPRETATION).** J2:164 陷地雖化權祿也兇 and J2:174 命強化祿也無益 are 雖/也 concessions, so the Hóa there is not a condition. This follows the precedent of wave 1b cu_mon:06. The conditional reading is a recorded alternative.

## Geometry (engine pool, 16,635 cast charts; production engine, F-01 open)

- Co-hosts:
  - Thái Dương: Cự Môn at Dần/Thân, Thiên Lương at Mão/Dậu, Thái Âm at Sửu/Mùi; alone elsewhere.
  - Thái Âm: Thiên Đồng at Tí/Ngọ, Thái Dương at Sửu/Mùi, Thiên Cơ at Dần/Thân; alone elsewhere.
  - Tham Lang: Tử Vi at Mão/Dậu, Vũ Khúc at Sửu/Mùi, Liêm Trinh at Tị/Hợi; alone elsewhere.
- Thái Âm's offset from Thái Dương:
  - 0 at Sửu/Mùi;
  - 6 (opposite) at Thìn/Tuất;
  - 4 or 8 (tam hợp) at Mão/Dậu/Tị/Hợi;
  - 2 or 10 (outside the zone) at Tí/Ngọ/Dần/Thân.
- Phá Quân is always 8 palaces from Tham Lang, so it never shares Tham Lang's palace.
- Quan Lộc sits 4 palaces from Mệnh, inside Mệnh's tam phương tứ chính.

**Unreachable (A3), recorded per unit:**
- the 破 leg of tham_lang:14b;
- the Khoa leg of tham_lang:15b;
- SCOPE-1/REPLACE on thai_duong:11/12 and thai_am:07/09 (the co-host is always present there);
- 寅申人 read as the Mệnh seat in tham_lang:07.

None is an RB-607-like unreachable row.

## Disputes

| Id | Kind | Lines | Use here |
| --- | --- | --- | --- |
| DSP-40 | ATTACHMENT (SPECS, OPEN) | 257 is cited by SPECS for its BOTH_SEATS alternative (not the chosen form); applied to 165, 170, 257 with the explicit premise that the polarity of 得地 / 利益 is unglossed (R3) | Registered locally with the SPECS chosen form unchanged. Alternatives: BOTH_SEATS, B10D18_QA_VARIANT. |
| DSP-22 | PARTIAL_AGREEMENT (SPECS, OPEN) | 274 (listed L130/L274) | tham_lang:08b against Tử Vi J2:130. Unlisted instances of the same pattern: 166/335, 167/296. |
| DSP-29 | BRIGHTNESS | every table row | Seat-label precedent. GRADE_AS_CONDITION is not computable. |
| B10D18 | SOURCE_VARIANT | 253–258 against QA | See Brightness. |
| M3W2C-DN-GRADE | SOURCE_CONFLICT | 164 against 165–170 | OWNER_DECISION_REQUIRED. |
| M3W2C-TA-SEAT-LABEL | SOURCE_VARIANT | 258 against 260 | Shown together. |
| M3W2C-TA-STEM-TEXT | TEXT_ANOMALY | 257 甲入生人 | Read as written (丁庚甲). Nothing is emended. |

**Internal live peers (unruled, fail-closed, CONTESTED where they match):**
- J2:164 庚 at 卯 第一廟所 against J2:166 甲庚生人困;
- J2:254 壬戊 at 亥卯未 合局 against J2:256 乙壬戊 at 卯辰巳 孤寡不耐久;
- J2:254 丁戊 化科權祿吉 against J2:256 and against J2:254 陷地化吉…反以兇論;
- **Not a live peer:** J2:173 日月丑未 三方無化 against J2:254 合局 is UNREACHABLE under every D-3 profile. With Sun and Moon at Mùi, Nhâm puts Hóa Lộc on Thiên Lương in the tam hợp, and Mậu puts Hóa Quyền on Thái Âm in Mệnh.

**Cross-entry live peer:** J2:262 (Dần, Thiên Cơ with Thái Âm, 不豐隆) against Thiên Cơ J2:150 (財官格).

## Existing encodings (searched by primary line)

- SPECS candidates and star-specs units were searched by J2 primary locator for lines 163–181, 253–270 and 271–290.
- Only J2:274 is a primary locator:
  - CSI-v1-tu_vi-menh-21 → tham_lang:08b;
  - CSI-v1-tu_vi-menh-22 → tham_lang:08a.
- Both are MIGRATION_PENDING with `encodeStatusIfNew: READY_PENDING_DECISION`. The SPECS exclusion is kept as `EX-4/WHICH_ENTRY_TU_VI`.
- This agrees with the existing-content reconciliation inventory (`v3-m3-menh-wave2-existing-reconciliation/migration-inventory.json`, which reserves J2:274 ×2 for menh:tham_lang).
- The cell ledger shows 0 candidates for menh:tham_lang, because the candidates sit under starId tu_vi. This is the same pattern as wave 1b finding 7.
- Wave 1 related lines are referenced by line, not duplicated:
  - J2:296 (cu_mon:13);
  - J2:189 (vu_khuc table);
  - J2:150, 202, 223, 335 (other cells, no unit).

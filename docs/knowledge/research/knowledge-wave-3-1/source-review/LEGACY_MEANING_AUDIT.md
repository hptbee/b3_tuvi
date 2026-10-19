# Legacy meaning audit: the 14 major stars

Data: [LEGACY_MEANING_AUDIT.json](LEGACY_MEANING_AUDIT.json), with 178 current statements and 16 historical ones. Phase 1, checkpoint CP1. Re-checked against the tree that includes origin/main c687009 (PR #91, #92), as reported by the Lead. This is a read-only audit: no content was replaced and no public text was drafted. The meaning-contract proposal is in [MEANING_CONTRACT_PROPOSAL.md](MEANING_CONTRACT_PROPOSAL.md).

**Status.** RESEARCH_COMPLETE for the Phase 1 scope. SOURCE_VERIFIED is not used. ENGINEERING_READY: NO. RUNTIME_CHANGE_AUTHORIZED: NO. PUBLIC_RELEASE_ALLOWED: NO.

## What was read

- The current store: `backend/src/data/meanings/legacy-stars.v1.json`. Its header (lines 1–19) records provenance `historicalSourceReferences: none_established` at line 9, `verification.status: legacy_unverified` at line 12 and `release.channel: legacy_public_reference` at line 17. The store is validated by `backend/src/db/legacyMeaningContent.js:36-78` and seeded by `backend/src/db/legacyMeaningSeed.js:45-65` through `npm run db:seed` (`backend/package.json:16`, `backend/src/scripts/migrate.js:17`).
- Every current statement carries its JSON key and line (`currentLocation`). All 178 current statements are contained in the file: 177 by automatic fragment match and TG-05 by hand. 168 are literal substrings once the audit label prefixes (nam giới: / nữ giới:) are removed. The 6 rules statements are composite (condition + ": " + description). The others are spliced or paraphrased (TC-06, TD-09, DG-04, TG-05), checked by hand. The text is unchanged from the pre-c687009 migrate.js.
- Two stores were removed by c687009: `backend/src/scripts/seed.js` and the orphan `backend/src/data/stars.json`. The 16 statements that existed only in seed.js are kept as `storeStatus: REMOVED` and are left out of the current counts.
- The SQLite schema `backend/src/db/sqlite.js:27-37` and the repository `backend/src/db/repositories.js:8-41`.
- The API `backend/src/routes/meaningRoutes.js:20-55` and its only caller, `frontend/src/components/TuViChart.jsx:41-43`.
- The projection layer: `backend/src/knowledge/projection/*.js`, read-only.
- The canonical research records: 180 star×palace records resolved through `KNOWLEDGE_RECORD_INDEX.json`. Also the 14 claims in `docs/knowledge/interpretation-claims.json` and `evidence-integration/claim-impact-check.json`.
- Phase 2 adds the 諸星問答論 excerpts from the same iztro pin (abbreviated **QA:**, `knowledge-first-batch-9..12/qa-*-excerpt.txt`). There is no 天機 or 天梁 excerpt. It also adds Agent A's matrix (`knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json`) and Agent B's positions (`knowledge-wave-3-1/source-conflicts/`).
- The primary source text is the Juan2 iztro transcription, abbreviated **Q:** below (`juan2-palace/foundational-single-star-packet/derived-juan2.txt`; Qing family, edition unauthenticated). The T1, H1, V1 and W-witness brightness readings come through `knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md`, abbreviated **BM:**. QA excerpts appear as **QA <star>:<line>** and Agent A's matrix as **A-matrix:<line>**.

## Classification counts

| Classification | Current statements | Served by the API | Historical (seed.js, removed) |
| --- | ---: | ---: | ---: |
| SOURCE_SUPPORTED | 69 | 69 | 0 |
| SOURCE_SUPPORTED_WITH_CONDITIONS | 40 | 39 | 7 |
| SCHOOL_SPECIFIC | 2 | 0 | 0 |
| LEGACY_UNATTRIBUTED | 31 | 31 | 8 |
| CONTRADICTED | 0 | 0 | 0 |
| INSUFFICIENT_EVIDENCE | 29 | 28 | 1 |
| HUMAN_REVIEW_REQUIRED | 7 | 5 | 0 |
| **Total** | **178** | **172** | **16** |

The API serves every current statement except the 6 statements from `rules` (5 BRIGHTNESS_RULE plus TD-18), which it never reads.

By content kind (current): STAR_SYMBOLISM 64, LIFE_OUTCOME 26, TRAIT_DESCRIPTION 60, RELATIVE_DESCRIPTION 12, CAREER_MAPPING 11, BRIGHTNESS_RULE 5.

**Definitions.** *SOURCE_SUPPORTED*: A retained witness states the same thing without a condition the legacy text omits. *SOURCE_SUPPORTED_WITH_CONDITIONS*: A retained witness supports the statement only under conditions (brightness, co-host, named stars, sex, palace scope) that the legacy text omits. *SCHOOL_SPECIFIC*: Matches one named profile/witness (e.g. T1) and differs from another; correct only inside that profile. *LEGACY_UNATTRIBUTED*: No retained witness read in this audit attests the statement; it carries no attribution. The searched span is still listed for transparency. *CONTRADICTED*: A retained witness states the opposite outcome or makes the stated condition unreachable. *INSUFFICIENT_EVIDENCE*: A witness addresses the same topic but only partially or ambiguously, so it neither supports nor contradicts. *HUMAN_REVIEW_REQUIRED*: The classification depends on a domain or paleographic judgement (see HW31-C-nn).

Source support and release permission are kept apart. Every statement carries `releaseGate: WITHHELD`, because no claim, review decision or research release permission covers any legacy text. The file's own channel, `legacy_public_reference`, is a compatibility policy, not a research grant.

## Phase 2 changes

19 statements were reclassified and 2 were added by splitting (TD-05b, TD-09b). Every changed statement keeps `phase1Classification`. The classification rules applied uniformly in Phase 2:

- **R1.** An unconditional favourable legacy claim whose opposite appears only in a named conditional branch of the same entry is SOURCE_SUPPORTED_WITH_CONDITIONS. CONTRADICTED is reserved for an unconditional opposite or an unreachable condition.
- **R2.** Brightness grades follow the Wave 3 polarity rule (BRIGHTNESS_PROVENANCE.md:7). A same-polarity grade mismatch (miếu vs vượng) is INSUFFICIENT_EVIDENCE, a profile-matching set is SCHOOL_SPECIFIC, and only a cross-polarity mismatch can be CONTRADICTED.
- **R3.** If any retained layer of the same pin (prose, verse or Q&A) states an attribute without a condition, the class is SOURCE_SUPPORTED; conditions in other layers are noted.
- **R4.** If the core label is attested but a legacy qualifier (Đại, bất ngờ) is not, the class is INSUFFICIENT_EVIDENCE.

Changed: TV-05 SOURCE_SUPPORTED_WITH_CONDITIONS → SOURCE_SUPPORTED; TV-06 CONTRADICTED → SOURCE_SUPPORTED_WITH_CONDITIONS; TV-24 CONTRADICTED → HUMAN_REVIEW_REQUIRED; TD-04 SOURCE_SUPPORTED_WITH_CONDITIONS → SOURCE_SUPPORTED; TD-05 LEGACY_UNATTRIBUTED → SOURCE_SUPPORTED_WITH_CONDITIONS; TD-08 SOURCE_SUPPORTED_WITH_CONDITIONS → SOURCE_SUPPORTED; TD-09 LEGACY_UNATTRIBUTED → SOURCE_SUPPORTED; TD-15 CONTRADICTED → INSUFFICIENT_EVIDENCE; TA-06 SOURCE_SUPPORTED_WITH_CONDITIONS → SOURCE_SUPPORTED; TA-12 CONTRADICTED → SOURCE_SUPPORTED_WITH_CONDITIONS; VK-03 INSUFFICIENT_EVIDENCE → HUMAN_REVIEW_REQUIRED; DG-03 SOURCE_SUPPORTED_WITH_CONDITIONS → SOURCE_SUPPORTED; TP-02 LEGACY_UNATTRIBUTED → SOURCE_SUPPORTED; TP-07 LEGACY_UNATTRIBUTED → SOURCE_SUPPORTED; TL-06 SOURCE_SUPPORTED → INSUFFICIENT_EVIDENCE; TT-05 LEGACY_UNATTRIBUTED → INSUFFICIENT_EVIDENCE; TT-06 INSUFFICIENT_EVIDENCE → SOURCE_SUPPORTED; TT-08 LEGACY_UNATTRIBUTED → SOURCE_SUPPORTED; TS-04 LEGACY_UNATTRIBUTED → INSUFFICIENT_EVIDENCE.

## API behaviour (runtime engineering observations, current tree)

- Brightness suffix is stripped before lookup, so the answer never depends on brightness. Unchanged. (`backend/src/routes/meaningRoutes.js:25-26`)
- Unknown star: 200 OK with "Chưa có dữ liệu hồ sơ cho sao X." Unchanged. (`backend/src/routes/meaningRoutes.js:29-32`)
- Palace normalisation now derives the key table from palaceCatalog instead of a hand-written map; behaviour for the 12 function palaces is the same. (`backend/src/routes/meaningRoutes.js:7-12, :34-36; backend/src/engine/palaceCatalog.js:10-21`)
- Specific entry is looked up with Object.hasOwn (prototype keys no longer match). Returned verbatim. (`backend/src/routes/meaningRoutes.js:38-43`)
- Fallback unchanged: "Tại cung <palace>: " + palace_meanings.default (= basicMeaning), i.e. the generic star text framed as a palace reading. (`backend/src/routes/meaningRoutes.js:45-48`)
- Response is still {text} only. The header fields of the versioned file (contentVersion, verification, release channel, provenance) are not returned, and the seeded contentVersion is stored only in schema_meta. (`backend/src/routes/meaningRoutes.js:42,47; backend/src/db/legacyMeaningSeed.js:59-62`)
- The rules column is seeded but never read by the route. (`backend/src/db/repositories.js:30-41; backend/src/routes/meaningRoutes.js:38-50`)
- The research projection does not ingest the legacy meaning store: the registry lists only the canonical index, the claims registry and (V2) Wave 3 formation evidence; no public route reads the projection. (`backend/src/knowledge/projection/packetRegistry.js:10-30; backend/src/knowledge/projection/projectionArtifact.js:1-3`)
- releasePolicy evaluates records and claims fail-closed; it has no evaluator for the legacy channel, which is served under a separate compatibility policy. (`backend/src/knowledge/projection/releasePolicy.js:40-79, :88-122; backend/src/data/meanings/legacy-stars.v1.json:16-19`)
- coverageReport still states meaningStoresReviewed: false. (`backend/src/knowledge/coverageReport.js:43`)

**Fallback.** Of the 168 major-star×palace cells, the versioned file has a specific text for 29. The other **139** are answered with "Tại cung X: <basicMeaning>" (`meaningRoutes.js:45-48`, unchanged in behaviour by c687009). For 138 of these 139 cells a palace-specific canonical research record exists (see `stars[].fallback[].canonicalRecords`), but the API still serves the generic star text framed as a palace reading. The response carries no condition, so brightness, co-host stars, sát stars, sex and profile never change the answer.

**Removed store.** seed.js it added 6 Tử Vi palaces (Phúc Đức, Điền Trạch, Nô Bộc, Thiên Di, Tật Ách, Huynh Đệ) and extended 4 texts. 16 audited statements are now historical (storeStatus REMOVED). The current seed never deletes rows (legacyMeaningSeed.js:2-3, :32-39) and overwrites palace_meanings for the 19 seeded stars, so the removed Tử Vi palace texts disappear from a database once db:seed runs again; a database seeded only by the old seed.js would keep them until then (inference from the upsert code, repositories.js:8-28).

**Public reference vs personalised interpretation.** STAR_SYMBOLISM statements are reference content about the star. Every palace_meanings entry is served from a click on a star inside the user's own chart (frontend/src/components/TuViChart.jsx:41-43), so in use it is personalised interpretation. The research corpus withholds personalised interpretation (record rights.publicPersonalInterpretationPermission = not_granted, e.g. docs/knowledge/research/knowledge-first-batch-2/knowledge-records.json:7 record KRB2-PM-ZIWEI; every claim in docs/knowledge/interpretation-claims.json has releasePermission withheld).

## Per star

### Tử Vi (`backend/src/data/meanings/legacy-stars.v1.json:22`)

Phase 2 correction: the Phase 1 headline was wrong. The 諸星問答論 layer of the same pin gives 紫微 a star-level 消災 / 解諸星之惡 (qa-ziwei:3, :5), so TV-05 is SOURCE_SUPPORTED. Q:237 and qa-phu:5 give 解厄 to 天府, and qa-tham_lang:3 gives it to 貪狼, so 解厄 is not unique to any one star. The unconditional "rất tốt" is now SOURCE_SUPPORTED_WITH_CONDITIONS under rule R1: qa-ziwei:5 縱有四殺沖破亦作中局 against Q:137/139 and qa-ziwei:3. The Hãm-địa rule is HUMAN_REVIEW_REQUIRED, because the 全書 has a weak grade 閑宮 at 子辰亥 (Q:57). The Tài Bạch text is the opening clause that the approved claim (interpretation-claims.json:34) says must not stand alone.

Specific palace entries in the current file: Mệnh, Phụ Mẫu, Quan Lộc, Tài Bạch, Tử Tức, Phu Thê. Palaces served by fallback: 6. Canonical records for this star: 12. Current counts: SOURCE_SUPPORTED 4, SOURCE_SUPPORTED_WITH_CONDITIONS 7, SCHOOL_SPECIFIC 1, LEGACY_UNATTRIBUTED 8, INSUFFICIENT_EVIDENCE 3, HUMAN_REVIEW_REQUIRED 1.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| TV-01 | stars[0].basicMeaning (:26) | Tử Vi là sao Đế Toà | SOURCE_SUPPORTED | Q:66; Q:127; QA ziwei:3; QA ziwei:5 | 化帝座 / 南北鬥化帝座, unconditional label. |
| TV-02 | stars[0].basicMeaning (:26) | tượng trưng cho uy quyền | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:127; QA ziwei:5 | scope of 威: control of 七殺/火鈴 — 威 is attested as the power to subdue 七殺 and 火鈴 (其威製七殺降火鈴), not as an unconditional personal attribute. Q&A: 能製火鈴為善，能降七殺為權 (same scope). |
| TV-03 | stars[0].basicMeaning (:26) | cao quý, phúc lộc | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:127; Q:136; KRB3-M-ZIWEI; QA ziwei:5 | 三合嘉會 roster; 入廟; 左右 present; not 破軍 đồng cung — 巨富大貴 only with 府相左右日月昌曲 三合嘉會; 不入廟無左右為孤君; 與破軍同為胥吏. Q&A widens it: without 府相左右昌曲 亦主巨富; 縱有四殺沖破亦作中局; but 遇破軍辰戌丑未 adverse. |
| TV-04 | stars[0].basicMeaning (:26) | và tuổi thọ | INSUFFICIENT_EVIDENCE | Q:66; Q:127; Q:137; Q:68; Q:78 | Q does not give 壽 to 紫微; its only 壽 remark is adverse (二殺逢之壽不長, Q:137). The 壽星 labels belong to 祿存 (Q:68) and 天梁 (Q:78). |
| TV-05 | stars[0].basicMeaning (:26) | Tính chất hóa giải hung ách | SOURCE_SUPPORTED | Q:127; Q:665; Q:237; QA ziwei:3; QA ziwei:5 | Q:127 製七殺降火鈴 and Q:665 紫微災少 (Tật Ách only). Q:237 gives 能解一切災厄 to 天府, not 紫微. Phase 2: the Q&A layer states it at star level (諸宮降福能消百惡; 在諸宮能降福消災，解諸星之惡). The Phase 1 headline that 解厄 "belongs to Thiên Phủ" was wrong: Q:237 / QA:phu:5 give it to 天府 as well, and QA:tham_lang:3 to 貪狼. |
| TV-06 | stars[0].basicMeaning (:26) | "rất tốt" (unconditional strength of the neutralising effect) | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:137; Q:139; Q:634; IC:34; QA ziwei:3; QA ziwei:5 | no 諸殺 đồng cung / 二殺; not 陷 (QA:ziwei:3 陷又化兇甚兇) — Phase 2 (R1; the Phase 1 note calling the intensifier contradicted is withdrawn): an unconditional favourable claim that the source limits by named adverse branches is WITH_CONDITIONS, not CONTRADICTED (cf. TV-15). QA:ziwei:5 縱有四殺沖破亦作中局 supports strength; QA:ziwei:3 更與諸殺同宮…君子在野 and Q:137/139 bound it. |
| TV-07 | stars[0].palaceMeanings.menh (:28) | người có vẻ mặt hiền hòa, đoan chính | INSUFFICIENT_EVIDENCE | Q:127 | Q:127 gives a different physiognomy (面紫色或白青，腰背肥滿). Appearance claims about the user are excluded by the record exclusions. |
| TV-08 | stars[0].palaceMeanings.menh (:28) | tính tình trung hậu, nghiêm trang | SOURCE_SUPPORTED | Q:127; KRB3-M-ZIWEI | 為人忠厚老成，謙恭耿直: textually unconditional within the Mệnh prose. Source support is not release permission. |
| TV-09 | stars[0].palaceMeanings.menh (:28) | Có khả năng lãnh đạo, uy quyền và quý hiển | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:127; Q:136; Q:137; Q:138; Q:139; KRB3-M-ZIWEI; QA ziwei:3; QA ziwei:5 | assistant stars in 三合; no 破軍/貪狼 branch; no 羊陀火鈴/二殺 — Favourable only with 三合嘉會 / 相佐宮中會; 辰戌遇破軍 富而不貴; 卯酉遇貪狼 為臣失義; sát group adverse. |
| TV-10 | stars[0].palaceMeanings.phu_mau (:29) | Cha mẹ có uy quyền, có danh chức | LEGACY_UNATTRIBUTED | Q:819; KRB2-PM-ZIWEI | Q:819 speaks only of 刑克 (無克; 破軍同早克; sát 亦克). Searched span named for transparency. |
| TV-11 | stars[0].palaceMeanings.phu_mau (:29) | Trong gia đình cha mẹ là người nghiêm khắc nhưng thương con | LEGACY_UNATTRIBUTED | Q:819 | Not in the retained entry. |
| TV-12 | stars[0].palaceMeanings.quan_loc (:30) | Công danh hiển đạt | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:738; KRB4-QL-ZIWEI | 廟旺; assistant stars; no 羊陀火鈴 — 廟旺遇左右昌曲魁鉞 → 封候伯; 加羊陀火鈴平常; 破軍同鬧中安身. |
| TV-13 | stars[0].palaceMeanings.quan_loc (:30) | thường làm người đứng đầu | INSUFFICIENT_EVIDENCE | Q:738 | Historical ranks (封候伯, 權貴) are not modern leadership roles; KRB4-QL-ZIWEI keeps them as historical categories. |
| TV-14 | stars[0].palaceMeanings.quan_loc (:30) | tài lãnh đạo bẩm sinh | LEGACY_UNATTRIBUTED | Q:738 | No innate-talent claim in the entry. |
| TV-15 | stars[0].palaceMeanings.tai_bach (:31) | Mưu cầu tiền bạc dễ dàng, tài khí dồi dào | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:634; Q:635; KRB5-TB-ZIWEI; IC:34; IC:262 | no 羊陀火鈴空劫 in host; not 破軍 đồng cung (先難後易 contradicts "dễ dàng") — Only the opening clause 豐足倉箱; 加羊陀火鈴空劫不旺 and 破軍同先難後易 (the approved claims IC:34 and IC:262 both bound this opening). |
| TV-16 | stars[0].palaceMeanings.tai_bach (:31) | có khả năng quản lý tài chính tốt | LEGACY_UNATTRIBUTED | Q:634 | Not in the retained entry; 財帛蓄積 is attached to 天相 đồng cung only. |
| TV-17 | stars[0].palaceMeanings.tu_tuc (:32) | Con cái hiếu thảo | LEGACY_UNATTRIBUTED | Q:605; Q:606 | Entry gives historical counts only. |
| TV-18 | stars[0].palaceMeanings.tu_tuc (:32) | giỏi giang | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:606; KRB2-TT-ZIWEI | 天府 đồng cung; 昌曲左右 — 有貴子 only for 天府同 + 昌曲左右. |
| TV-19 | stars[0].palaceMeanings.tu_tuc (:32) | có chí làm ăn | LEGACY_UNATTRIBUTED | Q:605; Q:606 |  |
| TV-20 | stars[0].palaceMeanings.phu_the (:33) | Vợ chồng có người làm quyền chức | LEGACY_UNATTRIBUTED | Q:577; KRB6-PT-ZIWEI | Entry: 晚聘諧老性剛 and cohost branches. |
| TV-21 | stars[0].palaceMeanings.phu_the (:33) | tính tình có chút gia trưởng | SOURCE_SUPPORTED | Q:577 | 性剛 in the opening clause; the reading "gia trưởng" (domineering) is a paraphrase. |
| TV-22 | stars[0].palaceMeanings.phu_the (:33) | hoặc hay quán xuyến gia đình | LEGACY_UNATTRIBUTED | Q:577 | Missing from legacy: 晚聘, 破軍同刑克, 加羊陀火鈴亦刑, 貪狼同有吉星免刑. |
| TV-23 | stars[0].rules[0] (:38-39) | Đắc Địa: Phúc lộc vẹn toàn, uy quyền hiển đạt | SCHOOL_SPECIFIC | Q:128; Q:133; Q:134; BM:124; BM:125 | Not served by the API. "Đắc địa" resolves to different branches per profile (T1/H1 Sửu, Mùi; Q 辰戌得地) and Q still conditions each row on birth stems. |
| TV-24 | stars[0].rules[1] (:42-43) | Hãm Địa: Dễ tự cao tự đại, khó hòa hợp với người khác | HUMAN_REVIEW_REQUIRED | BM:125; BM:126; Q:128; Q:134; Q:57; QA ziwei:3 | Not served by the API. Phase 2: T1/H1/V1 have no hãm for 紫微, but the 全書 gives a weak grade 閑宮 at 子辰亥 (Q:57; B: W2:56-60 is a 全書-internal weak grade) and the Q&A speaks of 陷又化兇. Whether 閑宮 counts as "Hãm Địa" is a domain decision (HW31-C-12). Phase 1 CONTRADICTED withdrawn. |
| TV-S1 | REMOVED (seed.js palace_meanings.Phúc Đức) | Được hưởng phúc thọ | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:790; KRB8-PD-ZIWEI | not 破軍 đồng cung; no 羊陀鈴空劫 — 福厚享福安樂 with 破軍同不安 and sát 福薄; 壽 is not in Q:790; B8D17 records the 790/805 tension. |
| TV-S2 | REMOVED (seed.js palace_meanings.Phúc Đức) | họ hàng có người làm quan, có địa vị trong xã hội | LEGACY_UNATTRIBUTED | Q:790 |  |
| TV-S3 | REMOVED (seed.js palace_meanings.Điền Trạch) | Nhà cửa cao rộng, có của chìm | LEGACY_UNATTRIBUTED | Q:766 |  |
| TV-S4 | REMOVED (seed.js palace_meanings.Điền Trạch) | điền sản dồi dào | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:766; KRB8-DT-ZIWEI | no 羊陀火鈴空劫; not 破軍 đồng cung — 茂盛自置旺相; sát 有置有去; 破軍同退祖. |
| TV-S5 | REMOVED (seed.js palace_meanings.Điền Trạch) | thường thừa tự tài sản do tổ tiên để lại | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:766; KRB8-DT-ZIWEI | 天相 đồng cung — The opening says 自置 (self-acquired); a ready-made estate appears only with 天相同 (有見成家業); B8D16 records 766 vs 779. |
| TV-S6 | REMOVED (seed.js palace_meanings.Nô Bộc) | Bạn bè, người dưới tay là người có năng lực | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:713; KRB7-NB-ZIWEI; IC:420 | no 羊陀火鈴; servant ≠ friend — 成行得力 refers to historical servants, not friends (see the limitation pattern at IC:420); 加擎羊火鈴陀羅欠力. |
| TV-S7 | REMOVED (seed.js palace_meanings.Nô Bộc) | tuy nhiên đôi khi lấn át mình | LEGACY_UNATTRIBUTED | Q:713 | Entry has 加空劫招怨逃走 instead. |
| TV-S8 | REMOVED (seed.js palace_meanings.Thiên Di) | Ra ngoài được quý nhân trọng vọng | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:688; KRB5-TD-ZIWEI | 左右 đồng cung; no 羊陀火鈴空劫 — 貴人扶持 requires 同左右; sát → 在外不安靜; B5D14 open. |
| TV-S9 | REMOVED (seed.js palace_meanings.Thiên Di) | thích giao thiệp với người quyền quý | LEGACY_UNATTRIBUTED | Q:688 |  |
| TV-S10 | REMOVED (seed.js palace_meanings.Tật Ách) | Ít bệnh tật | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:665; KRB2-TA-ZIWEI | no 天相/破軍/羊鈴/空劫 branch — 災少 with cohost/sát illness branches; health statements are excluded from personal use. |
| TV-S11 | REMOVED (seed.js palace_meanings.Tật Ách) | nếu có cũng dễ gặp thầy gặp thuốc cứu chữa (Tử Vi có tính giải ách) | LEGACY_UNATTRIBUTED | Q:665 |  |
| TV-S12 | REMOVED (seed.js palace_meanings.Huynh Đệ) | Anh em khá giả, có danh giá | LEGACY_UNATTRIBUTED | Q:554; KRB8-HD-ZIWEI; IC:564 | Entry opens with 有倚靠年長之兄 (approved only as an annotation, IC:564). |

### Thiên Cơ (`backend/src/data/meanings/legacy-stars.v1.json:48`)

The two labels 善 and 兄弟主 are unconditional (Q:67). The traits sit under 入廟 (Q:147), which B4D08 disputes. The Quan Lộc text maps to modern careers. Two historical seed.js additions, removed by c687009, are kept for the record. "công việc văn phòng" corresponds to 吏員, which appears in the 陷宮 adverse branch, so the polarity is reversed. "Cự Cơ" adds a co-host that Q:578 does not name.

Specific palace entries in the current file: Mệnh, Quan Lộc, Phu Thê. Palaces served by fallback: 9. Canonical records for this star: 18. Current counts: SOURCE_SUPPORTED 2, SOURCE_SUPPORTED_WITH_CONDITIONS 4, LEGACY_UNATTRIBUTED 2, INSUFFICIENT_EVIDENCE 3.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| TC-01 | stars[1].basicMeaning (:52) | Thiên Cơ là sao Thiện | SOURCE_SUPPORTED | Q:67; Q:147 | 化善 / 南鬥化善星. |
| TC-02 | stars[1].basicMeaning (:52) | chủ về huynh đệ | SOURCE_SUPPORTED | Q:67; Q:147 | 為兄弟主. |
| TC-03 | stars[1].basicMeaning (:52) | trí lực, mưu kế | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:147; KRB4-M-CO | 入廟 — 機謀多變 follows 入廟 in the prose. |
| TC-04 | stars[1].basicMeaning (:52) | sự khéo léo | INSUFFICIENT_EVIDENCE | Q:147 | 巧藝 appears only in the adverse branch (只宜經商巧藝之輩). |
| TC-05 | stars[1].basicMeaning (:52) | tính hiền lành | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:147 | 入廟 — 心慈, under 入廟. |
| TC-06 | stars[1].palaceMeanings.menh (:54) | người mưu trí, tính tình nhân từ | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:147; KRB4-M-CO | 入廟 (profile-dependent, B4D08) — 機謀 and 心慈 under 入廟; B4D08 brightness dispute bears on 入廟. |
| TC-07 | stars[1].palaceMeanings.menh (:54) | khéo léo, đầu óc nhanh nhẹn | INSUFFICIENT_EVIDENCE | Q:147 | Closest attested trait is 性急 (hasty), which is not "nhanh nhẹn". |
| TC-08 | stars[1].palaceMeanings.menh (:54) | Làm việc có kế hoạch, nhưng hay suy nghĩ nhiều | LEGACY_UNATTRIBUTED | Q:147 | Missing: 加巨門羊陀火鈴忌 下局; 化忌落閑宮 (Q:156). |
| TC-09 | stars[1].palaceMeanings.quan_loc (:55) | Phù hợp với các ngành nghề cần đầu óc tính toán, mưu lược, tham mưu, giáo dục | INSUFFICIENT_EVIDENCE | Q:739; Q:147; KRB4-QL-CO; IC:151; IC:312 | 入廟 vs 陷宮; B4D09 reading — Q:739 gives 入廟權貴 / 陷宮退官失職 and the 良巨…方宜 crux (B4D09). "tham mưu" echoes 善談兵 (Mệnh, with 天梁); modern occupations are not in any witness. |
| TC-10 | REMOVED (seed.js palace_meanings.Quan Lộc) | hoặc công việc văn phòng | INSUFFICIENT_EVIDENCE | Q:739 | 吏員 (clerk) appears, but as the reduced outcome of the 陷宮 branch; polarity reversed. |
| TC-11 | stars[1].palaceMeanings.phu_the (:56) | Người hôn phối thường khéo léo, có tài lẻ | LEGACY_UNATTRIBUTED | Q:578; KRB4-PT-CO | Entry: 宜年少剛強之妻, 晚娶吉, 太陰同內助美容. |
| TC-12 | stars[1].palaceMeanings.phu_the (:56) | tuy nhiên tình cảm đôi khi hay thay đổi | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:578 | 羊陀火鈴 present — Only 加羊陀火鈴主生離 is attested. |
| TC-13 | REMOVED (seed.js palace_meanings.Phu Thê) | do tính biến động của Cự Cơ | LEGACY_UNATTRIBUTED | Q:578; SP:28 | Invokes 巨門 co-host, which is absent from Q:578 and possible only at 卯/酉. |

### Thái Dương (`backend/src/data/meanings/legacy-stars.v1.json:62`)

The Q&A layer supports the father reading (男作父星) and, for a female chart, the husband reading (女為夫主). It also supports 忠鯁 → cương trực, and the verse 慈愛量寬大. In the rules column, "miếu Dần-Mão-Thìn" is a same-polarity grade mismatch at Dần and Thìn (T1/H1 vượng; Q/W2 旺; only 卯 is 廟/miếu, by W1, W2 and V1), so it is INSUFFICIENT_EVIDENCE under rule R2. "Hãm Thân-Dậu-Tuất" is a truncated T1 set: it omits Hợi and Tý. The Tài Bạch moral claims are unattributed; Agent A independently agrees.

Specific palace entries in the current file: Mệnh, Quan Lộc, Tài Bạch. Palaces served by fallback: 9. Canonical records for this star: 12. Current counts: SOURCE_SUPPORTED 6, SOURCE_SUPPORTED_WITH_CONDITIONS 4, SCHOOL_SPECIFIC 1, LEGACY_UNATTRIBUTED 5, INSUFFICIENT_EVIDENCE 2, HUMAN_REVIEW_REQUIRED 1.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| TD-01 | stars[2].basicMeaning (:66) | Thái Dương thuộc Hỏa | SOURCE_SUPPORTED | Q:69; Q:164; QA duong:3 |  |
| TD-02 | stars[2].basicMeaning (:66) | chủ về sự cao quý | SOURCE_SUPPORTED | Q:69; Q:164; QA duong:3 | 化貴. |
| TD-03 | stars[2].basicMeaning (:66) | quyền uy | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:69; Q:164 | 廟旺; named assistants — 為官祿主; 財官昭著 needs 左右昌曲魁鉞太陰祿存 守照官祿; 陷地雖化權祿也兇. |
| TD-04 | stars[2].basicMeaning (:66) | nam giới: cha | SOURCE_SUPPORTED | Q:818; KRB2-PM-ZIWEI; QA duong:3; QA duong:17 | 以太陽星為父 is a Phụ Mẫu-palace preamble, with day/night birth and 陷 rules. Phase 2 (R3): 男作父星 / 此星男得之為父星 is star-level. The Phụ Mẫu preamble (Q:818) adds palace-scoped day/night and 陷 rules, recorded here rather than as missing conditions. |
| TD-05 | stars[2].basicMeaning (:66) | nam giới: chồng | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:164; Q:176; Q:178; QA duong:3; QA duong:17 | female chart — Phase 2: 女為夫主 / 女得之為夫星 — the husband reading holds for a female chart. |
| TD-05b | stars[2].basicMeaning (:66) | nam giới: con trai | LEGACY_UNATTRIBUTED | Q:164; QA duong:3 | Split from TD-05 in Phase 2. QA:duong:3 has 男女宮…主生貴子 (children palace), not a son symbol. |
| TD-06 | stars[2].basicMeaning (:66) | tính quang minh, nóng nảy | LEGACY_UNATTRIBUTED | Q:164; QA duong:5; QA duong:7 | Q:164 traits are 心慈, 好濟施 under 入廟. Q&A traits: 忠鯁，不較是非; 慈愛量寬大. No 光明 or hot-temper attribute. |
| TD-07 | stars[2].palaceMeanings.menh (:68) | Thái Dương là mặt trời | SOURCE_SUPPORTED | Q:69 | Lexical. |
| TD-08 | stars[2].palaceMeanings.menh (:68) | nhân ái | SOURCE_SUPPORTED | Q:164; KRB25-MENH-THAI-DUONG; QA duong:7 | 心慈…好濟施 under 入廟; 夜生陷日生廟旺. Phase 2 (R3): the verse 若居身命位…稟性最聰明，慈愛量寬大 (QA:duong:7) states the trait without 入廟; Q:164 is the 入廟-conditioned layer and is noted, not counted as a missing condition. Disagreement with Agent A recorded: A classes the menh:thai_duong entry LEGACY_FLATTENS_CONDITIONS (A-matrix:41) because the entry omits the 陷/反背 branch. C classifies the attribute, not the entry; the omitted adverse branch is recorded at TD-09b and in the entry note. A is right about the entry and C keeps SS for the attribute. |
| TD-09 | stars[2].palaceMeanings.menh (:68) | cương trực, bộc trực | SOURCE_SUPPORTED | Q:164; QA duong:5; A-matrix:41 (menh:thai_duong) | Missing: 陷地雖化權祿也兇, 出外離祖可吉, Kình/Đà xung phá. Phase 2 (R3): 守人身命，主人忠鯁 is unconditional at star level. Disagreement with Agent A recorded (A: LEGACY_FLATTENS_CONDITIONS for the entry, A-matrix:41): the flattening is real for the entry, which omits 陷地雖化權祿也兇 (Q:164), but not for this attribute. |
| TD-09b | stars[2].palaceMeanings.menh (:68) | có tính tự trọng cao | LEGACY_UNATTRIBUTED | Q:164; QA duong:5 | Split from TD-09 in Phase 2. |
| TD-10 | stars[2].palaceMeanings.quan_loc (:69) | Quan Lộc rực rỡ | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:740; KRB10-QL-DUONG | 入廟; no 羊陀火鈴 — 入廟文武為良，不見羊陀火鈴吉. |
| TD-11 | stars[2].palaceMeanings.quan_loc (:69) | thích hợp với các việc hoạt động xã hội, chính trị, năng động | INSUFFICIENT_EVIDENCE | Q:740; KRB10-QL-DUONG | 文武 offices; KRB10-QL-DUONG: no equivalence between 一品/三品 and modern outcomes. |
| TD-12 | REMOVED (seed.js palace_meanings.Quan Lộc) | Dễ đạt được vị trí cao | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:740 | 左右昌曲魁鉞; 科祿權 — 定居一品之貴 needs 左右昌曲魁鉞同 and 科祿權 (grammar of 更君 unresolved). |
| TD-13 | stars[2].palaceMeanings.tai_bach (:70) | Kiếm tiền chân chính, quang minh chính đại | LEGACY_UNATTRIBUTED | Q:637; KRB35-TAI-BACH-THAI-DUONG; A-matrix:3260 (tai_bach:thai_duong) | Entry is 入廟豐足 / 陷宮勞碌不遂; no moral claim. Agent A independently found no witness for either clause (LEGACY_UNSUPPORTED). |
| TD-14 | stars[2].palaceMeanings.tai_bach (:70) | Ưa tiêu xài phóng khoáng | LEGACY_UNATTRIBUTED | Q:637; A-matrix:3260 (tai_bach:thai_duong) | Missing condition: the 陷宮 adverse branch is absent from the legacy text. |
| TD-15 | stars[2].rules[0] (:75-76) | Miếu cung Dần-Mão-Thìn | INSUFFICIENT_EVIDENCE | BM:198; BM:200; BM:202; BM:204; BM:205; BM:206; docs/knowledge/research/knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.md:7 | Not served by the API. No witness grades Dần or Thìn as miếu (T1/H1 vượng; Q/W2 旺); only 卯 is 廟/miếu (W1, W2, V1). Phase 2 (rule R2): miếu vs 旺/vượng is a same-polarity grade mismatch, not a hard conflict under the Wave 3 polarity rule; the miếu label at Dần/Thìn is simply unattested. Phase 1 CONTRADICTED withdrawn. |
| TD-16 | stars[2].rules[0..1] (:75-80) | "(ban ngày)" attached to both brightness rules | HUMAN_REVIEW_REQUIRED | Q:164; Q:818 | Day/night birth matters in Q (夜生陷日生廟旺) but no hour boundary is defined (Wave 3 HW3-C-11). |
| TD-17 | stars[2].rules[1] (:79-80) | Hãm: cung Thân-Dậu-Tuất | SCHOOL_SPECIFIC | BM:204; BM:205; BM:224; BM:202; BM:216 | Matches T1/H1 (hãm Thân Dậu Tuất Hợi Tý) but omits Hợi and Tý; Q/W2 give 申得地, 酉和平. |
| TD-18 | stars[2].rules[1] (:79-80) | uy giảm sút, hay thất bại | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:164 | 陷 (profile-dependent) — 陷地雖化權祿也兇，官祿亦不顯…成敗不一. |

### Thái Âm (`backend/src/data/meanings/legacy-stars.v1.json:85`)

The best-supported star (化富, 母宿, 妻星, 田宅主; the Q&A adds 稟性端雅純祥). "đóng ở đây rất tốt" at Điền Trạch is now WITH_CONDITIONS under rule R1, because its opposite sits in the conditional 陷 branch. Tài Bạch depends on 入廟; B10D18 stays open, and the Ming 反背 list (B) matches the Q&A 陷 set.

Specific palace entries in the current file: Mệnh, Điền Trạch, Tài Bạch. Palaces served by fallback: 9. Canonical records for this star: 14. Current counts: SOURCE_SUPPORTED 9, SOURCE_SUPPORTED_WITH_CONDITIONS 3, LEGACY_UNATTRIBUTED 2, INSUFFICIENT_EVIDENCE 1.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| TA-01 | stars[3].basicMeaning (:89) | Thái Âm thuộc Thủy | SOURCE_SUPPORTED | Q:74; Q:254 |  |
| TA-02 | stars[3].basicMeaning (:89) | chủ về sự phú túc | SOURCE_SUPPORTED | Q:74; Q:254 | 化富. |
| TA-03 | stars[3].basicMeaning (:89) | nữ giới: mẹ, vợ | SOURCE_SUPPORTED | Q:254; Q:818; QA am:3; QA am:5 | 為母宿，又為妻星. |
| TA-04 | stars[3].basicMeaning (:89) | nữ giới: con gái | LEGACY_UNATTRIBUTED | Q:254 |  |
| TA-05 | stars[3].basicMeaning (:89) | điền sản, tiền bạc | SOURCE_SUPPORTED | Q:74; Q:254 | 為財帛田宅主. |
| TA-06 | stars[3].basicMeaning (:89) | êm dịu | SOURCE_SUPPORTED | Q:254; QA am:3 | 心性溫和 is said of 太陰居命. Phase 2 (R3): the Q&A states 其稟性也端雅純祥 at star level (cf. DG-05); the Mệnh-scoped Q:254 is noted only. |
| TA-07 | stars[3].palaceMeanings.menh (:91) | Thái Âm là mặt trăng | SOURCE_SUPPORTED | Q:74; A-matrix:268 (menh:thai_am) | Lexical. Disagreement with Agent A recorded: A classes the menh:thai_am entry LEGACY_FLATTENS_CONDITIONS (A-matrix:268) because it omits the 陷 branch. TA-07 is a lexical label (太陰 = moon) and has no condition to flatten; SS is kept. |
| TA-08 | stars[3].palaceMeanings.menh (:91) | tính nhu hòa | SOURCE_SUPPORTED | Q:254; KRB25-MENH-THAI-AM; A-matrix:268 (menh:thai_am) | 心性溫和. Disagreement with Agent A recorded: A judges the whole entry (no 陷 branch; A-matrix:268). The attribute 心性溫和 (Q:254) and 稟性端雅純祥 (QA:am:3) is stated without a condition, so SS is kept for the attribute. The omitted adverse branch (陷地化吉科權祿反以兇論) is recorded at TA-09. |
| TA-09 | stars[3].palaceMeanings.menh (:91) | lịch thiệp, yêu cái đẹp, lãng mạn, thiên về cảm xúc | INSUFFICIENT_EVIDENCE | Q:254; QA am:3 | Nearest: 花酒文章 (flowers, wine, literature). Missing: 陷地化吉科權祿反以兇論; 羊陀火鈴 adverse. |
| TA-10 | stars[3].palaceMeanings.dien_trach (:92) | Thái Âm là chủ Điền Trạch | SOURCE_SUPPORTED | Q:74; Q:254 |  |
| TA-11 | stars[3].palaceMeanings.dien_trach (:92) | điền sản dồi dào | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:774; KRB3-DT-AM | 入廟 — 入廟田多. |
| TA-12 | stars[3].palaceMeanings.dien_trach (:92) | "đóng ở đây rất tốt" (unconditional) | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:774 | 入廟; not 陷地 + 忌 + 羊陀火鈴空劫 — 陷地加忌及羊陀火鈴空劫田全無 is the opposite outcome in the same entry. Phase 2 (rule R1): the opposite outcome sits in a named conditional branch (陷地加忌及羊陀火鈴空劫), so WITH_CONDITIONS like TV-15. Phase 1 CONTRADICTED withdrawn. |
| TA-13 | stars[3].palaceMeanings.dien_trach (:92) | nhà cửa đẹp đẽ | LEGACY_UNATTRIBUTED | Q:774 |  |
| TA-14 | stars[3].palaceMeanings.tai_bach (:93) | Sao Thái Âm cũng là sao Tài Tinh | SOURCE_SUPPORTED | Q:74 | 為財帛田宅主. |
| TA-15 | stars[3].palaceMeanings.tai_bach (:93) | giỏi tích lũy, tiền bạc nhiều, thường có duyên với làm giàu | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:644; KRB10-TB-AM; QA am:5 | 入廟 (B10D18); 祿存+左右 for 大富 — 入廟富足倉箱 / 陷宮成敗不聚; 祿存兼左右同主大富; B10D18 (未 brightness) open. B (Wave 3.1): the Ming 反背 list has 月 卯辰巳午未, the same set as the Q&A 陷地 (QA:am:5); B10D18 stays open and this is not a grade. |

### Vũ Khúc (`backend/src/data/meanings/legacy-stars.v1.json:99`)

"Cô tinh" rests only on Agent A's AI-only Ming reading 武曲之星為寡宿 (W1 E:26), so it is HUMAN_REVIEW_REQUIRED. "khắc lục thân" generalises conditional branches (Q:183 female 陷地值殺; qa-vu_khuc:5 遇羊陀則孤克). The Tài Bạch label is now WITH_CONDITIONS (Q:638).

Specific palace entries in the current file: Mệnh, Tài Bạch. Palaces served by fallback: 10. Canonical records for this star: 12. Current counts: SOURCE_SUPPORTED 5, SOURCE_SUPPORTED_WITH_CONDITIONS 4, LEGACY_UNATTRIBUTED 1, INSUFFICIENT_EVIDENCE 2, HUMAN_REVIEW_REQUIRED 1.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| VK-01 | stars[4].basicMeaning (:103) | Vũ Khúc thuộc Kim | SOURCE_SUPPORTED | Q:72; Q:183 |  |
| VK-02 | stars[4].basicMeaning (:103) | là Tài tinh | SOURCE_SUPPORTED | Q:72; Q:183 | 化財為財帛主. |
| VK-03 | stars[4].basicMeaning (:103) | và Cô tinh | HUMAN_REVIEW_REQUIRED | Q:183; Q:195; A-matrix:454 (menh:vu_khuc) | 孤 appears only in the female 陷地值殺 branch; no 孤星 label. Agent A: Ming W1 E:26 武曲之星為寡宿 (AI-only, 冊2 f53L c3). The label rests on one AI reading, so it needs human glyph confirmation (HW31-A paleographic queue) before it can count as support. |
| VK-04 | stars[4].basicMeaning (:103) | Trí dũng song toàn | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:183; QA vu_khuc:5 | 入廟; 昌曲 — 出將入相 needs 入廟與昌曲同行. |
| VK-05 | stars[4].basicMeaning (:103) | giỏi kinh doanh làm ăn | INSUFFICIENT_EVIDENCE | Q:183; KRB25-MENH-VU-KHUC | The star rules 財帛, but no 經商 clause is attached to 武曲 in Mệnh. |
| VK-06 | stars[4].basicMeaning (:103) | nhưng hay cô độc, khắc lục thân | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:183; Q:195; QA vu_khuc:5 | female chart; 陷地; sát present — 孤單，刑夫克子 only for 女命 陷地值殺. Q&A: 遇羊陀則孤克; 四殺沖破孤貧. |
| VK-07 | stars[4].palaceMeanings.menh (:105) | Vũ Khúc là sao Tài Tinh | SOURCE_SUPPORTED | Q:72 |  |
| VK-08 | stars[4].palaceMeanings.menh (:105) | cương nghị, quả quyết | SOURCE_SUPPORTED | Q:183; QA vu_khuc:3; QA vu_khuc:5 | 性剛果決. |
| VK-09 | stars[4].palaceMeanings.menh (:105) | có đầu óc kinh doanh | INSUFFICIENT_EVIDENCE | Q:183 | As VK-05. |
| VK-10 | stars[4].palaceMeanings.menh (:105) | nhưng đôi khi cô độc | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:183; A-matrix:454 (menh:vu_khuc) | female chart; 陷地; sát present — As VK-06. |
| VK-11 | stars[4].palaceMeanings.tai_bach (:106) | Chủ đứng đầu về tài lộc | SOURCE_SUPPORTED | Q:72; Q:638; QA vu_khuc:3 | 為財帛主. CP4 (R3): "Chủ đứng đầu về tài lộc" is the star-level label 為財帛主 (Q:72) / 乃財帛宮主 (QA:vu_khuc:3), stated without a condition. The Tài Bạch outcome conditions in Q:638 belong to VK-12 (kiếm tiền giỏi), not to this label. |
| VK-12 | stars[4].palaceMeanings.tai_bach (:106) | kiếm tiền giỏi | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:638; Q:639; KRB11-TB-VU | 化吉; no 羊陀火鈴; no 空亡 — 化吉有巨萬家資; 無吉加鬧中進財; 加羊陀火鈴不聚，極怕空亡. |
| VK-13 | stars[4].palaceMeanings.tai_bach (:106) | nhiều nguồn thu nhập, nhưng chi tiêu cũng quyết đoán | LEGACY_UNATTRIBUTED | Q:638; Q:639 |  |
| VK-14 | REMOVED (seed.js palace_meanings.Tài Bạch) | dám làm dám chịu | LEGACY_UNATTRIBUTED | Q:638 |  |

### Thiên Đồng (`backend/src/data/meanings/legacy-stars.v1.json:112`)

The element is 水 in the prose (Q:201) and 水金 in the table (Q:70). The Phúc Đức text omits 巨門同多憂少喜. The Mệnh text omits the 落閑宮 adverse verse. "trẻ con" and "hưởng thụ" are unattributed.

Specific palace entries in the current file: Mệnh, Phúc Đức. Palaces served by fallback: 10. Canonical records for this star: 12. Current counts: SOURCE_SUPPORTED 6, SOURCE_SUPPORTED_WITH_CONDITIONS 3, LEGACY_UNATTRIBUTED 3, INSUFFICIENT_EVIDENCE 1.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| DG-01 | stars[5].basicMeaning (:116) | Thiên Đồng thuộc Thủy | SOURCE_SUPPORTED | Q:201; Q:70; KRB10-PD-DONG | Prose Q:201 天同水; the table Q:70 has 水金 (KRB10-PD-DONG keeps this as a terminology layer). |
| DG-02 | stars[5].basicMeaning (:116) | chủ về Phúc đức | SOURCE_SUPPORTED | Q:70; Q:201 | 化福為福德主. |
| DG-03 | stars[5].basicMeaning (:116) | sự diên thọ | SOURCE_SUPPORTED | Q:209; Q:796; QA dong:5 | Natal verse 福祿悠悠壽更長 and Phúc Đức 有福有壽. Phase 2 (R3): 南鬥益算保生之星 is star-level; the verse/palace layers (Q:209, Q:796) are noted only. |
| DG-04 | stars[5].basicMeaning (:116) | tính tình trẻ trung, hay thay đổi | LEGACY_UNATTRIBUTED | Q:201 |  |
| DG-05 | stars[5].basicMeaning (:116) | ôn hòa | SOURCE_SUPPORTED | Q:209; QA dong:5 | 性溫良. |
| DG-06 | stars[5].palaceMeanings.menh (:118) | Thiên Đồng là Phúc Tinh | SOURCE_SUPPORTED | Q:70; Q:201 |  |
| DG-07 | stars[5].palaceMeanings.menh (:118) | tính tình ôn hòa | SOURCE_SUPPORTED | Q:209; KRB19-M-DONG; QA dong:5 |  |
| DG-08 | stars[5].palaceMeanings.menh (:118) | trẻ con, thích hưởng thụ | LEGACY_UNATTRIBUTED | Q:201 |  |
| DG-09 | stars[5].palaceMeanings.menh (:118) | vui vẻ | INSUFFICIENT_EVIDENCE | Q:796 | 快樂 is said of the Phúc Đức palace, not Mệnh. |
| DG-10 | stars[5].palaceMeanings.menh (:118) | có thiên lộc | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:210 | 吉星 met; male verse — 男子定然食天祿 if 與吉星逢. Missing: Q:211 落閑宮 火鈴殺湊; B19D19. |
| DG-11 | stars[5].palaceMeanings.phuc_duc (:119) | Được hưởng phúc lộc tự nhiên | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:796; KRB10-PD-DONG; IC:106 | not 巨門 đồng cung — 快樂有福; 巨門同多憂少喜. |
| DG-12 | stars[5].palaceMeanings.phuc_duc (:119) | họ hàng yên ấm | LEGACY_UNATTRIBUTED | Q:796; A-matrix:3532 (phuc_duc:thien_dong) | Agent A classifies the whole entry LEGACY_MIXES_PROFILES (W2 reading plus a T1 kin frame). No T1 line quoted for "họ hàng" was found, so the class stays. |
| DG-13 | stars[5].palaceMeanings.phuc_duc (:119) | tuổi thọ cao | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:796; IC:106; A-matrix:3532 (phuc_duc:thien_dong) | opening clause only — 有壽 in the opening; the approved Lương-branch claim forbids inheriting a longevity claim (no_inherited_longevity_claim). Agent A: T1 p.132–133 (T1:4951, 4957, 4959, 4966) give giảm thọ in several branches, a T1-profile contrast to Q:796 有壽. |

### Thiên Phủ (`backend/src/data/meanings/legacy-stars.v1.json:125`)

Phase 2: "Lộc khố / Kho khố" is attested (qa-phu:5, :7 天府為祿庫). The legacy text still omits the 延壽解厄 clause and the adverse 羊陀火鈴會合好詐.

Specific palace entries in the current file: Mệnh, Tài Bạch. Palaces served by fallback: 10. Canonical records for this star: 16. Current counts: SOURCE_SUPPORTED 6, SOURCE_SUPPORTED_WITH_CONDITIONS 3, LEGACY_UNATTRIBUTED 2, INSUFFICIENT_EVIDENCE 1.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| TP-01 | stars[6].basicMeaning (:129) | Thiên Phủ thuộc Thổ | SOURCE_SUPPORTED | Q:73; Q:237 |  |
| TP-02 | stars[6].basicMeaning (:129) | là Lộc khố (kho tiền) | SOURCE_SUPPORTED | Q:73; Q:237; QA phu:5; QA phu:7 | Q labels are 令星 and 財帛田宅主; no 庫 label. Phase 2: 天府為祿庫. |
| TP-03 | stars[6].basicMeaning (:129) | chủ về sự giàu có | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:643; KRB3-TB-PHU | no 羊陀火鈴空劫 — 富足 with 見羊陀火鈴空劫有成敗. |
| TP-04 | stars[6].basicMeaning (:129) | ruộng đất, điền sản | SOURCE_SUPPORTED | Q:73 | 為財帛田宅主. |
| TP-05 | stars[6].basicMeaning (:129) | tính tình cẩn trọng bao dung | INSUFFICIENT_EVIDENCE | Q:237; QA phu:5 | Q:237: 心性溫和，聰明俊秀，博學機變. Q&A: 稟性溫良端雅. |
| TP-06 | stars[6].palaceMeanings.menh (:131) | Thiên Phủ là Lệnh Tinh | SOURCE_SUPPORTED | Q:73; Q:237 | 化令星. |
| TP-07 | stars[6].palaceMeanings.menh (:131) | Kho Khố | SOURCE_SUPPORTED | Q:237; QA phu:5; QA phu:7 | Phase 2: 祿庫. |
| TP-08 | stars[6].palaceMeanings.menh (:131) | ôn hòa, điềm đạm | SOURCE_SUPPORTED | Q:237; KRB3-M-PHU | 心性溫和. |
| TP-09 | stars[6].palaceMeanings.menh (:131) | có tài quản lý, cầm chịch, thích giúp đỡ người khác | LEGACY_UNATTRIBUTED | Q:237; QA phu:5 | Missing: 能解一切災厄 (the 解厄 the legacy gives to Tử Vi) and 羊陀火鈴會合好詐. Q&A also gives 延壽解厄 and 為帝之佐貳. |
| TP-10 | stars[6].palaceMeanings.tai_bach (:132) | Như cái kho đầy tiền bạc | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:643; KRB3-TB-PHU | no 羊陀火鈴空劫 — 富足 / 有成敗 with 羊陀火鈴空劫. |
| TP-11 | stars[6].palaceMeanings.tai_bach (:132) | giữ tiền tốt | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:635 | 紫微 đồng cung — 終身保守 is written in the 紫微 entry for 天府 đồng cung. |
| TP-12 | stars[6].palaceMeanings.tai_bach (:132) | quản lý tài chính giỏi | LEGACY_UNATTRIBUTED | Q:643 |  |

### Liêm Trinh (`backend/src/data/meanings/legacy-stars.v1.json:138`)

The source's 次桃花 (secondary, Mệnh/Thân only) is raised to "Đào Hoa Tinh". The Quan Lộc text omits 不耐久, and 軍旅 needs 七殺 in the same palace. "công an" and "nghệ thuật" are modern mappings.

Specific palace entries in the current file: Mệnh, Quan Lộc. Palaces served by fallback: 10. Canonical records for this star: 12. Current counts: SOURCE_SUPPORTED 3, SOURCE_SUPPORTED_WITH_CONDITIONS 6, LEGACY_UNATTRIBUTED 3, INSUFFICIENT_EVIDENCE 2.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| LT-01 | stars[7].basicMeaning (:142) | Liêm Trinh thuộc Hỏa | SOURCE_SUPPORTED | Q:71; Q:219 |  |
| LT-02 | stars[7].basicMeaning (:142) | chủ về mưu lược | LEGACY_UNATTRIBUTED | Q:219 | Q:219 gives 性硬浮蕩，好忿爭. |
| LT-03 | stars[7].basicMeaning (:142) | đào hoa | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:71; Q:219; QA liem_trinh:3 | Mệnh/Thân scope; secondary (次) — 次桃花 and only 在身命. |
| LT-04 | stars[7].basicMeaning (:142) | kiện tụng | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:219; Q:71 | 擎羊 đồng cung — 與擎羊同是非日有; 囚星. |
| LT-05 | stars[7].basicMeaning (:142) | Lúc tốt thì thanh liêm, mưu trí | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:227; Q:231 | 入廟 or 吉拱 without 殺破 — 為官清顯 / 內政清廉 in favourable verses; "lúc tốt" is undefined in the legacy text. |
| LT-06 | stars[7].basicMeaning (:142) | lúc xấu thì hình ngục, họa hại | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:71; Q:229; Q:232; KRB25-MENH-LIEM-TRINH | 落陷/閑宮; 惡殺 — 化殺囚; 落陷閑宮 + 惡殺. |
| LT-07 | stars[7].palaceMeanings.menh (:144) | Liêm Trinh là Đào Hoa Tinh | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:71 | secondary — Source says 次桃花 (secondary). |
| LT-08 | stars[7].palaceMeanings.menh (:144) | Tù Tinh | SOURCE_SUPPORTED | Q:71; Q:219 | 囚星. |
| LT-09 | stars[7].palaceMeanings.menh (:144) | Tính nóng nảy | SOURCE_SUPPORTED | Q:219; QA liem_trinh:3 | 性硬…好忿爭. |
| LT-10 | stars[7].palaceMeanings.menh (:144) | nhưng thẳng thắn, làm việc có nguyên tắc, nghiêm túc | LEGACY_UNATTRIBUTED | Q:219 |  |
| LT-11 | stars[7].palaceMeanings.menh (:144) | nhưng cũng lãng mạn ngầm | INSUFFICIENT_EVIDENCE | Q:71; Q:219 | Reads 次桃花 / 浮蕩 as a character trait; interpretive. |
| LT-12 | stars[7].palaceMeanings.quan_loc (:145) | Rất hợp làm các công việc đòi hỏi kỷ luật, quân đội | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:744; KRB11-QL-LIEM; QA liem_trinh:3 | 入廟; 七殺 đồng cung for 軍旅 — 入廟武職權貴不耐久; 七殺同軍旅出身. "不耐久" is omitted. Q&A: 遇殺曜顯武職，在官祿有威權. |
| LT-13 | stars[7].palaceMeanings.quan_loc (:145) | công an | LEGACY_UNATTRIBUTED | Q:744 | Modern occupation. |
| LT-14 | stars[7].palaceMeanings.quan_loc (:145) | hoặc công việc liên quan đến nghệ thuật, sáng tạo | INSUFFICIENT_EVIDENCE | Q:219; Q:744; A-matrix:2104 (quan_loc:liem_trinh) | 巧藝 occurs only in the Mệnh 巳亥陷宮 branch, not in Quan Lộc. |

### Tham Lang (`backend/src/data/meanings/legacy-stars.v1.json:151`)

Its symbolism is well supported (禍福, 桃花, 水木, temperament at Q:272). "tài nghệ đa đoan" comes from an adverse verse (Q:281). The legacy text omits the 四墓 and 火星 favourable clauses and the 陷 adverse clause.

Specific palace entries in the current file: Mệnh. Palaces served by fallback: 11. Canonical records for this star: 12. Current counts: SOURCE_SUPPORTED 5, SOURCE_SUPPORTED_WITH_CONDITIONS 1, INSUFFICIENT_EVIDENCE 3.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| TL-01 | stars[8].basicMeaning (:155) | Tham Lang thuộc Mộc (Thủy) | SOURCE_SUPPORTED | Q:75; Q:272; QA tham_lang:3; QA tham_lang:5 | 屬水木 / 屬木. |
| TL-02 | stars[8].basicMeaning (:155) | chủ về phúc họa | SOURCE_SUPPORTED | Q:75 | 主禍福. |
| TL-03 | stars[8].basicMeaning (:155) | đào hoa, vật dục | SOURCE_SUPPORTED | Q:75; Q:272 | 化桃花殺; 好賭博花酒. |
| TL-04 | stars[8].basicMeaning (:155) | Tính cách hay thay đổi, lanh lẹ | SOURCE_SUPPORTED | Q:272; KRB35-MENH-THAM-LANG | 性格不常; 作事急速不耐靜. |
| TL-05 | stars[8].basicMeaning (:155) | nhiều tham vọng | INSUFFICIENT_EVIDENCE | Q:272 | Nearest: 心多計較. |
| TL-06 | stars[8].palaceMeanings.menh (:157) | Tham Lang là Đại Đào Hoa | INSUFFICIENT_EVIDENCE | Q:75; QA tham_lang:3 | 桃花 attested; the qualifier "Đại" is not. Phase 2 (rule R4): the core label 桃花 is attested but the qualifier "Đại" is not. |
| TL-07 | stars[8].palaceMeanings.menh (:157) | chủ về vật dục, tửu sắc | SOURCE_SUPPORTED | Q:272 | 好賭博花酒. |
| TL-08 | stars[8].palaceMeanings.menh (:157) | nhưng cũng giao thiệp rộng, thông minh | INSUFFICIENT_EVIDENCE | Q:272; QA tham_lang:5 | Q:272 has 作巧反拙 (cleverness backfires); no breadth-of-contact claim. Q&A: 機深謀遠. |
| TL-09 | stars[8].palaceMeanings.menh (:157) | tài nghệ đa đoan | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:281; QA tham_lang:5 | adverse configuration (polarity differs) — 百藝防身度歲 occurs in the adverse verse (擎羊, 陀殺, 武破廉 + 殺劫). Missing: 四墓 favourable (Q:280, Q:282), 火星 貴 (Q:274, Q:278), 陷地 adverse. Q&A: 會廉武巧藝. |

### Cự Môn (`backend/src/data/meanings/legacy-stars.v1.json:163`)

The symbolism is supported, including speech as a domain (招口舌之非). The Q&A gives 屬水、金. The positive intellect claims sit against 多學少精, 疑是多非 and 進退兩難, and are sent to human review.

Specific palace entries in the current file: Mệnh. Palaces served by fallback: 11. Canonical records for this star: 12. Current counts: SOURCE_SUPPORTED 5, LEGACY_UNATTRIBUTED 1, INSUFFICIENT_EVIDENCE 1, HUMAN_REVIEW_REQUIRED 2.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| CM-01 | stars[9].basicMeaning (:167) | Cự Môn thuộc Thủy | SOURCE_SUPPORTED | Q:76; Q:292; QA cu_mon:3 | The Q&A has 屬水、金 (cf. DG-01). |
| CM-02 | stars[9].basicMeaning (:167) | chủ về ngôn ngữ | INSUFFICIENT_EVIDENCE | Q:76; Q:302; QA cu_mon:3 | Q has 主是非; mouth appears only as 唇齒有傷 (Q:302). CP4: reconsidered. QA:cu_mon:3 在身命一生招口舌之非 is limited to 身命 and concerns verbal disputes, not speech or language in general, so the Phase 1 class INSUFFICIENT_EVIDENCE stands. |
| CM-03 | stars[9].basicMeaning (:167) | thị phi | SOURCE_SUPPORTED | Q:76; Q:292 |  |
| CM-04 | stars[9].basicMeaning (:167) | sự khó hiểu, ám muội | SOURCE_SUPPORTED | Q:76; Q:292 | 化暗. |
| CM-05 | stars[9].basicMeaning (:167) | nhưng cũng là sao trí tuệ, phân tích nhạy bén | HUMAN_REVIEW_REQUIRED | Q:292; QA cu_mon:5 | The only intellect remark is 多學少精 (broad learning, little mastery). Whether that contradicts the statement needs a domain judgement (HW31-C-03). The Q&A adds 疑是多非，進退兩難. |
| CM-06 | stars[9].palaceMeanings.menh (:169) | Cự Môn là Ám Tinh | SOURCE_SUPPORTED | Q:76; Q:292 |  |
| CM-07 | stars[9].palaceMeanings.menh (:169) | chủ thị phi miệng tiếng | SOURCE_SUPPORTED | Q:292; KRB35-MENH-CU-MON; QA cu_mon:3 | 多是多非. |
| CM-08 | stars[9].palaceMeanings.menh (:169) | nhưng lại có tài ăn nói, biện luận sắc sảo | LEGACY_UNATTRIBUTED | Q:292 | Q:292 has 與人寡合. |
| CM-09 | stars[9].palaceMeanings.menh (:169) | trí tuệ sâu sắc | HUMAN_REVIEW_REQUIRED | Q:292; QA cu_mon:5 | As CM-05. Missing: 入廟/不入廟 split; 石中隱玉格 (子午 + 科權祿); 羊陀火鈴化忌 adverse. |

### Thiên Tướng (`backend/src/data/meanings/legacy-stars.v1.json:175`)

Phase 2: the Q&A supports 佐帝之位 ("phụ tá") and the compassion/indignation traits (惻隱之心, 抱不平之氣). That moves TT-06 and TT-08 to SOURCE_SUPPORTED.

Specific palace entries in the current file: Mệnh. Palaces served by fallback: 11. Canonical records for this star: 12. Current counts: SOURCE_SUPPORTED 7, INSUFFICIENT_EVIDENCE 2.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| TT-01 | stars[10].basicMeaning (:179) | Thiên Tướng thuộc Thủy | SOURCE_SUPPORTED | Q:77; Q:312 |  |
| TT-02 | stars[10].basicMeaning (:179) | chủ về chức vị | SOURCE_SUPPORTED | Q:77; Q:312 | 為官祿主. |
| TT-03 | stars[10].basicMeaning (:179) | áo gấm | SOURCE_SUPPORTED | Q:312 | 衣祿豐足. |
| TT-04 | stars[10].basicMeaning (:179) | sự trung hậu | SOURCE_SUPPORTED | Q:312 | 敦厚持重. |
| TT-05 | stars[10].basicMeaning (:179) | Thích giúp đỡ người khác | INSUFFICIENT_EVIDENCE | Q:312; QA thien_tuong:3 | Phase 2: 見人難，有惻隱之心 is compassion, not explicitly helping. |
| TT-06 | stars[10].basicMeaning (:179) | có phẩm chất của một người phụ tá đắc lực | SOURCE_SUPPORTED | Q:321; QA thien_tuong:3 | The verse speaks of 居元宰 (chief minister), not an assistant. Phase 2: 佐帝之位. |
| TT-07 | stars[10].palaceMeanings.menh (:181) | Thiên Tướng là Ấn Tinh | SOURCE_SUPPORTED | Q:77; Q:312 | 化印. |
| TT-08 | stars[10].palaceMeanings.menh (:181) | Tính tình nhân từ, trắc ẩn, hào hiệp, thích làm việc thiện | SOURCE_SUPPORTED | Q:312; Q:322; KRB35-MENH-THIEN-TUONG; QA thien_tuong:3; A-matrix:1179 (menh:thien_tuong) | Q:322 has 多克己. Phase 2: 為福善; 見人難，有惻隱之心；見人惡，抱不平之氣. |
| TT-09 | stars[10].palaceMeanings.menh (:181) | ăn mặc chải chuốt | INSUFFICIENT_EVIDENCE | Q:312; QA thien_tuong:5 | 衣祿 = livelihood, not grooming. Missing: 武破羊陀 → 巧藝; 火鈴巨機 → 傷刑; 化廉貞之惡. |

### Thiên Lương (`backend/src/data/meanings/legacy-stars.v1.json:187`)

壽 and 蔭 are supported. "giải tai ách", "y lý" and "Thanh Tinh" are not attested. The brightness at 申 is internally disputed (Q:338 vs Q:341, B4D03).

Specific palace entries in the current file: Mệnh. Palaces served by fallback: 11. Canonical records for this star: 13. Current counts: SOURCE_SUPPORTED 5, SOURCE_SUPPORTED_WITH_CONDITIONS 1, LEGACY_UNATTRIBUTED 1, INSUFFICIENT_EVIDENCE 4.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| TG-01 | stars[11].basicMeaning (:191) | Thiên Lương thuộc Thổ | SOURCE_SUPPORTED | Q:78; Q:332 |  |
| TG-02 | stars[11].basicMeaning (:191) | chủ về sự thọ | SOURCE_SUPPORTED | Q:78; Q:332 | 主壽星; 有壽. |
| TG-03 | stars[11].basicMeaning (:191) | sự bảo bọc | SOURCE_SUPPORTED | Q:78; Q:332 | 化蔭. |
| TG-04 | stars[11].basicMeaning (:191) | giải tai ách | INSUFFICIENT_EVIDENCE | Q:78; Q:347 | 蔭 (protection) only; no 解 clause; Q:347 須防一厄. |
| TG-05 | stars[11].basicMeaning (:191) | Có duyên với tôn giáo | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:332; Q:342 | 天機 + 耗殺; or adverse 閑宮 branch — 逢天機耗殺清閑，僧道受製誥; 空門技藝 in the adverse 遇火落閑宮 verse. |
| TG-06 | stars[11].basicMeaning (:191) | y lý | LEGACY_UNATTRIBUTED | Q:331; Q:347 |  |
| TG-07 | stars[11].basicMeaning (:191) | sư phạm | INSUFFICIENT_EVIDENCE | Q:332 | 與天機同行居翰苑 (Hanlin academy) is a historical office. |
| TG-08 | stars[11].palaceMeanings.menh (:193) | Thiên Lương là Ấm Tinh | SOURCE_SUPPORTED | Q:78 |  |
| TG-09 | stars[11].palaceMeanings.menh (:193) | Thanh Tinh | INSUFFICIENT_EVIDENCE | Q:332 | 清秀 describes appearance; no 清星 label. |
| TG-10 | stars[11].palaceMeanings.menh (:193) | tính tình hiền lành, từ bi, hay bao bọc người khác | SOURCE_SUPPORTED | Q:332; Q:340; KRB3-M-LUONG | 性溫良; 心無私曲好濟施. |
| TG-11 | stars[11].palaceMeanings.menh (:193) | phong thái người lớn tuổi | INSUFFICIENT_EVIDENCE | Q:332; Q:340 | 厚重 / 穩重. Brightness of 申 is disputed (Q:338 vs Q:341; B4D03). |

### Thất Sát (`backend/src/data/meanings/legacy-stars.v1.json:199`)

The element is 火金 (Q:79 and qa-that_sat:3). 權 holds only with 紫微. 成敗 is attested (實成敗之孤辰), but "bất ngờ" is not. The Q&A 作事進退，喜怒不常 sides with the prose against the "cương quyết" trait.

Specific palace entries in the current file: Mệnh. Palaces served by fallback: 11. Canonical records for this star: 11. Current counts: SOURCE_SUPPORTED 2, SOURCE_SUPPORTED_WITH_CONDITIONS 4, LEGACY_UNATTRIBUTED 1, INSUFFICIENT_EVIDENCE 1, HUMAN_REVIEW_REQUIRED 2.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| TS-01 | stars[12].basicMeaning (:203) | Thất Sát thuộc Kim | HUMAN_REVIEW_REQUIRED | Q:79; Q:349; QA that_sat:3 | Q gives 火金; reducing it to Kim may be a later convention. Needs a profile decision (HW31-C-04). The Q&A also has 屬火、金 and 其威作金之靈. |
| TS-02 | stars[12].basicMeaning (:203) | chủ về uy quyền | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:79; Q:349 | 紫微 present — 遇帝為權，其余諸宮皆殺: power only with 紫微. |
| TS-03 | stars[12].basicMeaning (:203) | sát phạt | SOURCE_SUPPORTED | Q:349 | 其余諸宮皆殺. |
| TS-04 | stars[12].basicMeaning (:203) | sự thành bại bất ngờ | INSUFFICIENT_EVIDENCE | Q:349; QA that_sat:3 | Phase 2 (rule R4): 實成敗之孤辰 attests 成敗; "bất ngờ" is unattested. |
| TS-05 | stars[12].basicMeaning (:203) | Cương trường, dũng mãnh | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:357; QA that_sat:3 | 寅申子午 — 四夷拱手服英雄 at 寅申子午. |
| TS-06 | stars[12].basicMeaning (:203) | nhưng gặp nhiều chông gai | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:358; Q:349 | 陷地 — 殺居陷地不堪言. |
| TS-07 | stars[12].palaceMeanings.menh (:205) | Thất Sát là Tướng Tinh | SOURCE_SUPPORTED | Q:349 | 南鬥將星. |
| TS-08 | stars[12].palaceMeanings.menh (:205) | chủ uy quyền | SOURCE_SUPPORTED_WITH_CONDITIONS | Q:349 | 紫微 present; not 空亡 — 遇紫微掌生殺之權; 落空亡無威力. |
| TS-09 | stars[12].palaceMeanings.menh (:205) | Tính cách mạnh mẽ, cương quyết | HUMAN_REVIEW_REQUIRED | Q:349; Q:361; KRB35-MENH-THAT-SAT; QA that_sat:5; A-matrix:1314 (menh:that_sat) | Prose says 作事進退沈吟 (hesitant); the 女命 verse says 作事果斷. Internal tension needs review (HW31-C-05). The Q&A 守身命作事進退，喜怒不常 sides with the prose against the female verse. |
| TS-10 | stars[12].palaceMeanings.menh (:205) | có gan làm giàu, thích xông pha, không sợ hiểm nguy | LEGACY_UNATTRIBUTED | Q:349 | Missing: 屠宰, 會刑囚傷克, 陷地殘疾. |

### Phá Quân (`backend/src/data/meanings/legacy-stars.v1.json:211`)

化耗 and the governance of 夫妻 are supported; 子女 and 奴仆 are omitted. "tiên phong" and "cách mạng" are a modern reading of 棄祖發福.

Specific palace entries in the current file: Mệnh. Palaces served by fallback: 11. Canonical records for this star: 12. Current counts: SOURCE_SUPPORTED 4, LEGACY_UNATTRIBUTED 2, INSUFFICIENT_EVIDENCE 3.

| ID | Current key (line) | Legacy statement | Classification | Locators | Missing conditions / note |
| --- | --- | --- | --- | --- | --- |
| PQ-01 | stars[13].basicMeaning (:215) | Phá Quân thuộc Thủy | SOURCE_SUPPORTED | Q:80; Q:367 |  |
| PQ-02 | stars[13].basicMeaning (:215) | chủ về sự tiên phong | LEGACY_UNATTRIBUTED | Q:367 |  |
| PQ-03 | stars[13].basicMeaning (:215) | hao tán | SOURCE_SUPPORTED | Q:80; Q:367 | 化耗. |
| PQ-04 | stars[13].basicMeaning (:215) | phu thê | SOURCE_SUPPORTED | Q:80; Q:367; QA pha_quan:3 | 司夫妻子女奴仆; legacy omits 子女 and 奴仆. |
| PQ-05 | stars[13].basicMeaning (:215) | Dám nghĩ dám làm | LEGACY_UNATTRIBUTED | Q:367 |  |
| PQ-06 | stars[13].basicMeaning (:215) | thích sự đổi mới, mang tính cách mạng | INSUFFICIENT_EVIDENCE | Q:367 | Nearest: 棄祖發福. |
| PQ-07 | stars[13].palaceMeanings.menh (:217) | Phá Quân là Hao Tinh | SOURCE_SUPPORTED | Q:80; Q:367 |  |
| PQ-08 | stars[13].palaceMeanings.menh (:217) | chủ về sự phá cũ lập mới, phá hoại để xây dựng | INSUFFICIENT_EVIDENCE | Q:367 | As PQ-06. |
| PQ-09 | stars[13].palaceMeanings.menh (:217) | Tính tình xốc nổi, liều lĩnh, ưa mạo hiểm | INSUFFICIENT_EVIDENCE | Q:367; KRB35-MENH-PHA-QUAN; QA pha_quan:3 | Attested: 性剛寡合，好爭強. Missing: 子午入廟 favourable; 不喜在身宮; 天梁天府能製其惡. Q&A: 主人暴兇狡詐…與人寡合. |

## Limits

- One retained witness family (Qing Quanshu via iztro/Wikisource) is the main source; T1/H1/V1 enter only through the wave-2 brightness matrix. Vietnamese prose sources for star symbolism were not available in the repository, so SCHOOL_SPECIFIC is under-counted and some LEGACY_UNATTRIBUTED items may be Vietnamese-school content.
- Statement boundaries and the mapping of Vietnamese paraphrase to Chinese terms are researcher inference.
- Commit identity c687009 is taken from the Lead message; the audit read the files on disk.
- Phase 2 sync with A (major-star depth) and B (source conflicts) may change classifications; no change is applied by agreement.

# NAJ `W1` (`子060-0001`) Classical Textual Corrections & Released V3 Impact Disposition Packet

> **DRAFT — GOVERNANCE & EDITORIAL DISPOSITION RECORD (`INERT`).**
> Prepared by Antigravity Subagent 2 (`NAJ W1 Classical Textual Corrections & Released V3 Impact Auditor`) at baseline `fe40f2c88249b44b081346d83e4ba6065dc4ed43` (`#718`–`#723`).
> **Status Guard:** `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `editorialRelease: "WITHHELD"` · `expertVerified: false` · `modernCopyrightedTextExcluded: true`.
> Nothing in this packet adopts a domain contract, authenticates a printed edition, clears redistribution rights, substitutes for human paleographic sign-off (`HW-*`), or mutates frozen `docs/knowledge/**` research packets.

---

## 1. Purpose & Scope

Direct inspection of National Archives of Japan (`NAJ`) master woodblock plates (`子060-0001`, *新鋟希夷陳先生紫微斗數全書*, `書林葆和堂葉　梓行`, `卷之四` frames `v2_f0003`–`v2_f0028` and `卷之二` frame `v1_f0065`) in [historical-editions-witness-v1](../../../../engineering/classical-source-research/historical-editions-witness-v1/README.md) (`#718`), [evidence-candidates-and-handoffs-v1](../../../../engineering/classical-source-research/evidence-candidates-and-handoffs-v1/HANDOFF_ANTI_1.md) (`#722`), and [w1-folios-and-layer23-handoffs-v2](../../../../engineering/classical-source-research/w1-folios-and-layer23-handoffs-v2/HANDOFF_ANTI_1_WAVE2.md) (`#723`) resolved major downstream copyist/OCR/punctuation corruptions in `derived-juan2.txt` (`DJ2`, an OpenCC `s2tw` mirror of Wikisource `WS2` `rev1963110`).

This packet audits every affected Chính Tinh cell and V3 unit in [v3-release.v1.json](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) and [ai-release-ledger.json](../../../../knowledge/releases/v3-interpretation-units/ai-release-ledger.json), establishing:
1. Whether any currently **`RELEASED`** V3 unit suffers from a serving-unsafe source distortion requiring withdrawal or revision;
2. How each **`WITHHELD`** or **`UNAUTHORED`** cell (`no_boc:liem_trinh`, `quan_loc:thien_dong`, `thien_di:thien_phu`, `tai_bach:liem_trinh`, `quan_loc:thai_am`, and the `NS`/`SL` matrix cells) must be handled; and
3. Which **`HW-*`** human paleographic verification gates and owner/domain rulings govern next steps.

---

## 2. Released V3 Impact Audit (`0` Withdrawals Required)

### 2.1 `huynh_de:liem_trinh` (`J2:559` vs. `NAJ W1 v2_f0003 R5–6`) — `RELEASE_SAFE_NO_RETRACT_NEEDED`

- **`J2:559` (`derived-juan2.txt#L559`, SHA-256 `396eac041916c3d2c8c0f6098c6bd36fe700c335ec85826f6fa7df180886133a`):**
  `廉貞入廟二人，貪狼同招怨天相同二人，七殺同一人，天府同加左右昌曲有三人，見羊陀火鈴空劫有克且不和。兄弟感情融洽，但兄弟不多。`
- **`NAJ W1 卷之四 v2_f0003.jpg` (`sha256: 52b479b0a15175a68083d5d1b0d201aac57ffc71c7388166947b97d92e6194c8`, `R5–6` / `R3–4`):**
  `廉貞入廟二人貪狼同招怨天相同二人七殺同一人天府同加左右昌曲有三人見羊陀火鈴空劫有尅且不和`
  Terminates cleanly at `有尅且不和`. The trailing vernacular sentence `兄弟感情融洽，但兄弟不多。` is absent from the Ming woodblock.
- **Audited Released Units in `v3-release.v1.json`:**
  1. **`P2:liem_trinh:huynh_de:1`** (`v3u-UDI6bGllbV90cmluaDpodXluaF9kZTox`) — `RELEASED`, `contentDigest: 424e09c5f581c56ba86ddccd37f91958c33d02684a99cf92594a68b5a4e7d91d` ([candidates.authored.json](../../../../engineering/release-preparation/huynh-de-e-cohort/candidates.authored.json#L200-L425), [review](../../../../knowledge/releases/v3-interpretation-units/ai-reviews/v3u-UDI6bGllbV90cmluaDpodXluaF9kZTox-424e09c5f581.json)).
  2. **`P2:liem_trinh:huynh_de:2`** (`v3u-UDI6bGllbV90cmluaDpodXluaF9kZToy`) — `RELEASED`, `contentDigest: 4e2df7ad136affa97a433157002612e936c442a1eb16c4e5145e86e67eeef9a9` ([candidates.authored.json](../../../../engineering/release-preparation/huynh-de-e-cohort/candidates.authored.json#L427-L652), [review](../../../../knowledge/releases/v3-interpretation-units/ai-reviews/v3u-UDI6bGllbV90cmluaDpodXluaF9kZToy-4e2df7ad136a.json)).
  3. **`P2:liem_trinh:huynh_de:3`** (`v3u-UDI6bGllbV90cmluaDpodXluaF9kZToz`) — `RELEASED`, `contentDigest: 5a6cfa2140ba38bd68ec91b9801be6a0d34db26af647f63f44f5456be3ac9a39` ([REVISIONS-21.json](../../../../knowledge/releases/v3-interpretation-units/revisions/REVISIONS-21.json#L228-L439) rev 1 of `64ed993e5597331b23d5a6b7e9f43eebdf6215245cb0acee22ea34b0b8070167`, [review](../../../../knowledge/releases/v3-interpretation-units/ai-reviews/v3u-UDI6bGllbV90cmluaDpodXluaF9kZToz-5a6cfa2140ba.json)).
- **Audit Finding & Disposition:**
  - All three released units already withhold `兄弟感情融洽，但兄弟不多。` from their encoded predicate and polarity, and state verbatim in `detailVi` / `sourceExplanationVi`:
    > *"Dòng chép mục Liêm Trinh còn có một câu văn kiểu hiện đại ở cuối, có thể là lời chú của người chép, nên không được dùng."*
  - **Disposition:** **`RELEASE_SAFE_NO_RETRACT_NEEDED`**. Preserve all three released digests unchanged. Any future revision or new `huynh_de:liem_trinh` unit (e.g., `廉貞入廟二人` or `天相同二人`) must treat `兄弟感情融洽，但兄弟不多。` as a W1-confirmed post-Ming interpolation (`CSI-D-025`), never as an encodeable Toàn Thư clause.

### 2.2 `phuc_duc:tu_vi` & `phuc_duc:vu_khuc` (`J2:790, 795` vs. `NAJ W1 v2_f0024 R3–4, L3`) — `RELEASE_SAFE_NO_RETRACT_NEEDED`

- **`J2:790` (`derived-juan2.txt#L790`, SHA-256 `b8baa51cf0b10f4f8afe12ddfa4c88cf81567fe795e28c6a6332427fffaf1ef4`):**
  `紫微福厚享福安樂，天府天相同終身獲吉，破軍同勞心費力不安，加羊陀鈴空劫福薄，天機同享福終身。`
- **`NAJ W1 卷之四 v2_f0024.jpg` (`sha256: 82a49f16af47a18bd43eaa64e23a721f215eadc0a75ed3171c41ac7ff00cfc89`):**
  - Right cols 3–4 (`紫微`): reads **`天府同享福終身`** (resolving the astronomically impossible `紫微 + 天機` co-host pair in `J2:790` into the valid Dần/Thân `紫微 + 天府` pair, reciprocal with `J2:798` `天府` entry `紫微同吉`).
  - Left col 3 (`武曲`, `J2:795`): reads **`加羊陀操心得財`** (`財`, vs. `J2:795` `加羊陀操心得力`).
- **Audited Released Units in `v3-release.v1.json`:**
  1. **`P2:tu_vi:phuc_duc:1`** (`v3u-UDI6dHVfdmk6cGh1Y19kdWM6MQ`, `cohostStarIds: ["pha_quan"]`, `clause: "破軍同勞心費力不安"`) — `RELEASED`, `contentDigest: 847098e10b3a229f233088293d3bec76b16afa0300ffc89ca30b7798df8b76e4` ([candidates.authored.json](../../../../engineering/release-preparation/phuc-duc-batch2-cohort/candidates.authored.json#L229-L462), [review](../../../../knowledge/releases/v3-interpretation-units/ai-reviews/v3u-UDI6dHVfdmk6cGh1Y19kdWM6MQ-847098e10b3a.json)).
     - **Impact:** Core condition (`Tử Vi + Phá Quân` at Sửu/Mùi), polarity (`unfavourable`), and 6-malefic exclusion are 100% unaffected. Only the closing parenthetical in `exclusionVi` (*"Câu đuôi của mục Tử Vi nằm giữa mục (sau đó còn câu về Thiên Cơ), nhưng ở đây được áp dụng cho cả mục cho thận trọng"*) refers to `J2:790`'s trailing clause as *"câu về Thiên Cơ"* (true to its cited `iztro` `J2:790` text).
  2. **`P2:thien_tuong:phuc_duc:1`** (`v3u-UDI6dGhpZW5fdHVvbmc6cGh1Y19kdWM6MQ`, `contentDigest: 0b17e84c0d98e49917c8db1ce3833da52a0d7a32d1d2029cc3a062dc457ab3cd`, `RELEASED`) & **`P2:thien_phu:phuc_duc:1`** (`v3u-UDI6dGhpZW5fcGh1OnBodWNfZHVjOjE`, `contentDigest: 43b5956e19665b1ae574f467b4a1e07eb8986e903e0460f7e79fc2426b75e12a`, `RELEASED`): Neither mentions `天機同` in `J2:790`.
  3. **`P2:vu_khuc:phuc_duc:1`** (`v3u-UDI6dnVfa2h1YzpwaHVjX2R1Yzox`, `contentDigest: 57df168c057d9a22f8f09f0f19c7b40526a8f1cc66d13e82c7fc13828c54ea21`, `RELEASED`) & **`P2:vu_khuc:phuc_duc:2`** (`v3u-UDI6dnVfa2h1YzpwaHVjX2R1Yzoy`, `contentDigest: d4ccafb1ec3c915a16dbd40bb0e3870f95948c08d3b7e906ef68cb691786e200`, `RELEASED`): Both quote `J2:795` in `exclusionVi` as `“gia Dương Đà thao tâm đắc lực”` and exclude when Kình/Đà are present.
- **Disposition:** **`RELEASE_SAFE_NO_RETRACT_NEEDED` + `PROVENANCE_DISCLOSURE_REVISION_ELIGIBLE`**. Keep `P2:tu_vi:phuc_duc:1` (`847098e10b3a…`) and `P2:vu_khuc:phuc_duc:1,2` released. After human paleographic sign-off on `v2_f0024.jpg` (`W1-J4-PHUCDUC-TUVI`), an optional non-blocking revision may disclose the `W1` `天府同享福終身` and `操心得財` readings, and a new co-host unit `P2:tu_vi:phuc_duc:2` (`Tử Vi + Thiên Phủ` at Dần/Thân) can be authored once a local `W1` `卷之四` transcription is committed.

### 2.3 Released Reciprocal & Adjacent Units Corroborated by `NAJ W1` (`RELEASE_SAFE_CORROBORATED_BY_W1` / `RELEASE_SAFE_ALREADY_DISCLOSED`)

1. **`P2:tu_vi:thien_di:1`** (`v3u-UDI6dHVfdmk6dGhpZW5fZGk6MQ`, `RELEASED`, `contentDigest: 294803bfd13edb632ab4c8438fdd90152e5a280171a55d460a513c0542f0d97a`): `relationNoticeVi` cites `J2:694`'s reciprocal clause as `“đồng Tử Vi phát phúc”` (`同紫微發福`), which `NAJ W1 v2_f0015 R9–10` (`天府出外遇貴人扶持同紫微發福`) directly confirms.
2. **`P2:thai_am:thien_di:1`** (`v3u-UDI6dGhhaV9hbTp0aGllbl9kaTox`, `RELEASED`, `contentDigest: 9d43ad2401443863ad61730b5303672b7a683477c33759539158d9f21941919c`): `sourceExplanationVi` already withholds `J2:695`'s self-pair `太陰同欠寧靜` as *"có thể là chỗ chép sai, có thể vốn nói về Thiên Cơ, nên không được dựa vào"*, which `NAJ W1 v2_f0015 L1–2` (`天机同欠寧靜`) proves on the Ming plate.
3. **`P2:thien_dong:no_boc:1`** (`v3u-UDI6dGhpZW5fZG9uZzpub19ib2M6MQ`, `RELEASED`, `contentDigest: 6b40f334f5e94422136136c71e85d9137f2d3dced9802fbf102456c36ee7e0bb`): `relationNoticeVi` already withholds `J2:722`'s corrupt `天同天一心`, which `NAJ W1 v2_f0017 L6–7` resolves as `天机同不一心`.
4. **`P2:thien_luong:quan_loc:2`** (`v3u-UDI6dGhpZW5fbHVvbmc6cXVhbl9sb2M6Mg`, `RELEASED`, `contentDigest: 6678d105ed5ab05923fbd55096094f9c480fe9c0a271a4ced5e4fdfc26415838`): `relationNoticeVi` notes `J2:743`'s unsegmented span without relying on it; `NAJ W1 v2_f0019 R10–L1` confirms `天梁同權貴`.
5. **`P2:thien_co:quan_loc:1`** (`v3u-UDI6dGhpZW5fY286cXVhbl9sb2M6MQ`, `RELEASED`, `contentDigest: 9a782e9cce5bdebf155e753511b4fdfbccffe24d12dbd27cdef1b13b4115394a`) & **`P2:thien_co:quan_loc:2`** (`v3u-UDI6dGhpZW5fY286cXVhbl9sb2M6Mg`, `RELEASED`, `contentDigest: b404dc086c652edffe4faeec7bbf9c035c616131d8f8842bd3e700c1e2cbd47e` in [REVISIONS-27.json](../../../../knowledge/releases/v3-interpretation-units/revisions/REVISIONS-27.json)): Both already explicitly disclose the `W1 v2_f0019` variant `“vi lương bất kiến…”` (`會文曲為良不見羊陀火鈴方宜`) in `exclusionVi` and withhold the reading whenever `Văn Khúc, Kình Dương, Đà La, Hỏa Tinh, Linh Tinh` are in Quan Lộc.

---

## 3. Withheld & Unauthored Chính Tinh Cell Dispositions

### 3.1 `no_boc:liem_trinh` (`J2:718` `天同同` vs. `W1 v2_f0017` `天府同多奴多婢`)

- **Current Artifact State:**
  - `P2:liem_trinh:no_boc:1` (`v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ`, `contentDigest: b6d5604cd4cdcfdbe16ed2457733e0aaa3a9d8e899fe6519439fe9194215fea1`, authored in [no-boc-nod-cohort/candidates.authored.json](../../../../engineering/release-preparation/no-boc-nod-cohort/candidates.authored.json#L200-L426) for `貪狼同欠力`) is **`WITHHELD`**, rejected by `carbon-high-editorial` (`2026-11-17T19:14:00Z`, [report](../../../../knowledge/releases/v3-interpretation-units/ai-reviews/v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ-b6d5604cd4cd.json)).
  - `COVERAGE_MATRIX.md` classes `no_boc:liem_trinh` as `BOD` due to `UNMAPPED:OTHER:FABRICATED_PAIR` on `J2:718` `天同同多奴多婢`.
- **Two-Step Disposition:**
  1. **Immediate Revision of `P2:liem_trinh:no_boc:1` (`REVISIONS-n`):** Revise `exclusionVi`, `detailVi`, and `relationNoticeVi` of `v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ` (base digest `b6d5604cd4cd…`) to:
     - Explicitly distinguish `J2:718`'s 4-malefic tail (`加羊陀火鈴不旺，會走`) from co-host `J2:721` Tham Lang's 6-malefic tail (`加羊陀火鈴空劫雖有難育`);
     - Disclose all encoded alternatives (`EX-1` `PAIR_LEVEL`, `CO-1` `REPORT_BOTH`, `B3-ADJ-v1-016` `HOST_ONLY`);
     - Disclose that `J2:718` contains the corrupt co-host phrase `天同同多奴多婢` (an astronomically impossible pair not evaluated here, which reads `天府同多奴多婢` in Ming `W1`).
  2. **Retiring `UNMAPPED:OTHER:FABRICATED_PAIR` (`RF-P2-no_boc-liem_trinh-W1-fix`):** Upon human paleographic sign-off on `v2_f0017.jpg` / `crop_v2_f0017_liemtrinh.jpg` (`W1-J4-NOBOC-LIEMTRINH`) and committing a local W1 `卷之四` transcription file, remove `OTHER:FABRICATED_PAIR` from `remaining-cells.json` and unlock authoring of `P2:liem_trinh:no_boc:2` (`天府同多奴多婢`, co-host `thien_phu` at Thìn/Tuất).

### 3.2 `quan_loc:thien_dong` (`J2:743` vs. `W1 v2_f0019 R10–L1`)

- **Current Artifact State:** `0` units in `quan_loc:thien_dong` (`SL` in `COVERAGE_MATRIX.md` under `SOURCE:MID_ENTRY_TAIL` `CSI-D-055`). Withheld sibling `P2:thai_am:quan_loc:1` (`v3u-UDI6dGhhaV9hbTpxdWFuX2xvYzox`, `contentDigest: 99d1431fb471…`) cites `J2:743`.
- **Disposition:**
  1. **Matrix Reclassification (`COVERAGE_MATRIX.md:198`):** Reclassify `quan_loc:thien_dong` from `SL` to `BD1` / `BOD` (opening `天同入廟文武皆宜，無羊陀火鈴吉` and Cự Môn co-host `巨門同先小後大` precede the corrupt tail).
  2. **Clause-Split Ruling (`CSI-D-055` / `H4` in [QUAN_743_ANALYSIS.md](../../../../knowledge/research/independent-source-research-claude/QUAN_743_ANALYSIS.md)):** After human paleographic sign-off on `v2_f0019.jpg` (`HQ-01 / W1-J4-QUANLOC-THIENDONG`), issue an owner/domain ruling adjudicating:
     - `J2:743` `太陽昌曲科權祿吉美天姿，同權貴太陰同，陷宮胥更論` vs. `W1 v2_f0019` `太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論`;
     - Whether the second `太陰同` in `太陰同陷宮胥吏論` is a `太陰同 + 陷宮` co-host clause or a `天同 陷宮` entry tail;
     - Mandatory disclosure of both witnesses in `P2:thai_am:quan_loc:1` before its editorial review.

### 3.3 `thien_di:thien_phu` (`J2:694` vs. `W1 v2_f0015 R9–10` & `w1_shisi_A:115`/`B:111`)

- **Current Artifact State:** `0` units in `thien_di:thien_phu` (`SL` in `COVERAGE_MATRIX.md` under `SOURCE:OTHER:CLAUSE_BOUNDARY` on `J2:694` `天府出外遇貴人扶，持同紫微發福`).
- **Dual-Track Disposition:**
  1. **Track 1 — `J2:694` Comma-Boundary Resolution (`OD-TEXT-J2-694-FUCHI`):** After human sign-off on `v2_f0015.jpg` (`W1-J4-THIENDI-HUYNHDE`), adopt the textual ruling that `扶，持` in `J2:694` is a modern editorial mis-punctuation of `天府出外遇貴人扶持` + `同紫微發福` (already used for the reciprocal notice in released `P2:tu_vi:thien_di:1`). This immediately unblocks authoring of `P2:thien_phu:thien_di:1` (`同紫微發福`, co-host `tu_vi` at Dần/Thân).
  2. **Track 2 — Solo Ming Verse (`OD-LEX-QIANDONGWEI-01`, `RF-P2-thien_di-thien_phu`):** After human verification of `冊1 frame 65 R` (`w1_shisi_A.txt:115` / `w1_shisi_B.txt:111`), adjudicate whether `遷動位` in `天府若居遷動位 平生定是作奇工` (`論人命有無術藝者`) maps to functional palace `thien_di` for a separate W1-sourced unit.

### 3.4 `tai_bach:liem_trinh` (`J2:641–642` vs. `W1 v2_f0010 L9–10`)

- **Current Artifact State:** **Released at `0fb18f6bd0106d38800548be8e61e220a0d55e43a040fc1188a7d08d37cc524b`** (`v3-release.v1.json`, [REVISIONS-28.json](../../../../knowledge/releases/v3-interpretation-units/revisions/REVISIONS-28.json), `origin/main` `#740`, [approval report](../../../../knowledge/releases/v3-interpretation-units/ai-reviews/v3u-UDI6bGllbV90cmluaDp0YWlfYmFjaDox-0fb18f6bd010.json)). In parallel, `tai-bach-nod-r2-lt1-cohort` ([tai-bach-units-nod-r2-lt1.json](../../../../engineering/release-preparation/nod-wave-r2-units/tai-bach-units-nod-r2-lt1.json)) is staged under `docs/engineering/release-preparation/` for future post-release QA / forward-only successor evaluation.
- **Disposition:** **`PRESERVED_RELEASED_WITH_STAGED_R2_AND_W1_NOTE`**. Retain the immutable `#740` release on `main` (per `check-star-ledger.mjs` / `audit-released.mjs`), preserve `J2:642` `如耗劫天空` vs. `W1 v2_f0010` `加耗劫天空` / `後遂` / `貪狼同` provenance, and stage any future `HAO-B` / `KONG-B` / `CO-1` alternatives upgrade via the staged `r2` packet.

### 3.5 Matrix Reclassifications & Pre-Digital Bounded `NS`/`SL` Silences

1. **`dien_trach:that_sat` (`NS` -> `SL` / `BOD`):** `W1 v2_f0023` confirms standalone `七殺` is absent in `卷之四` `田宅宮`, but `KRB37` [qa-that_sat-excerpt.txt#L3](../../../../knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt#L3) (`會刑囚於田宅、父母，刑傷父母，產業難留`) provides a committed `卷一` Q&A clause. Reclassify `NS -> SL / BOD` (gated on `OPEN:XING_QIU_IDENTITY`).
2. **`tat_ach:tham_lang` (`NS` -> `SL` / `BOD`):** `W1 v2_f0013` confirms standalone `貪狼` is absent in `卷之四` `疾厄宮`; apply `COVERAGE_MATRIX.md:200` proposal (`NS -> SL / BOD`) from `KRB37` [qa-tham_lang-excerpt.txt#L3](../../../../knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt#L3) (`疾厄與羊陀暗殺交並，酒色之病`) + `ws1-7913704.txt:34`, gated on `OPEN:AN_SHA_OPERAND_SET` and `OD-INTERP-01` non-diagnostic medical hedging.
3. **`huynh_de:pha_quan` (`SL` -> `BD1` / `BOD`):** `W1 v2_f0004 R1` confirms `破軍` entry in `兄弟` reads `武曲同二人紫微同二人廉貞同一人` (omitting `七殺同` present in `J2:557` `武曲`), remaining gated on `OPEN:RECIPROCAL-SCOPE` and `OPEN:SHA-LEFT`.
4. **Confirmed Pre-Digital Bounded Silences (`phuc_duc:thien_luong` `v2_f0025`, `tat_ach:thien_luong` `v2_f0013`, `tai_bach:that_sat` `v2_f0011`):** Standalone entries are absent in `NAJ W1 卷之四` as carved (not modern scraping omissions). Keep `phuc_duc:thien_luong` (`NS`), `tat_ach:thien_luong` (`NS`, external `卷一 問天梁` locator-only), and `tai_bach:that_sat` (`SL`, co-host clauses only) in their bounded classes.

---

## 4. `HW-*` Human Paleographic Verification Gates (`expertVerified: false`)

Under [RELEASE_GOVERNANCE_V2.md](../../../../tuvi/RELEASE_GOVERNANCE_V2.md) and [INTERPRETATION_EDITORIAL_POLICY.md](../../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md), AI visual inspection of `NAJ W1` plates surfaces recension drift and protects against false inferences, but **never** substitutes for human paleographic verification (`expertVerified: false` across all items):

| Gate ID | Priority | Target Plates & SHA-256 | AI Plate Observation | Required Human Sign-Off & Domain Action |
|---|---|---|---|---|
| **`HQ-01 / W1-J4-QUANLOC-THIENDONG`** | Priority 2 | `stream-b/naj_w1/v2_f0019.jpg` (`743ff61ab937…`) | `太陰同加權祿吉美天梁同權貴太陰同陷宮胥吏論`; `天機: 不見`; `太陽: 更加科權祿`; `武曲: 財賦` | Human sign-off on `v2_f0019` (`胥吏` vs `胥更` controls; `後太` vs `大`) + `CSI-D-055` clause-split ruling. |
| **`W1-J4-NOBOC-LIEMTRINH`** | Priority 2 | `stream-b/naj_w1/v2_f0017.jpg` (`4c9736f1c387…`), `crop_v2_f0017_liemtrinh.jpg` (`463d7e1d8bc9…`) | `廉貞: 天府同多奴多婢`; `巨門: 天机同不一心` | Human sign-off on `v2_f0017` + commit local W1 `卷之四` transcription to retire `UNMAPPED:OTHER:FABRICATED_PAIR`. |
| **`W1-J4-PHUCDUC-TUVI`** | Priority 2 | `stream-b/naj_w1/v2_f0024.jpg` (`82a49f16af47…`) | `紫微: 天府同享福終身`; `武曲: 加羊陀操心得財` | Human sign-off on `v2_f0024` + commit local W1 `卷之四` transcription for future `Tử Vi + Thiên Phủ` unit. |
| **`W1-J4-THIENDI-HUYNHDE`** | Priority 2 | `stream-b/naj_w1/v2_f0015.jpg` (`2bb7f6e5b465…`), `stream-b/naj_w1/v2_f0003.jpg` (`52b479b0a151…`) | `v2_f0015`: `天府出外遇貴人扶持同紫微發福` & `天机同欠寧靜`; `v2_f0003`: ends at `見羊陀火鈴空劫有尅且不和` | Human sign-off on `v2_f0015` & `v2_f0003` + `OD-TEXT-J2-694-FUCHI` & `OD-LEX-QIANDONGWEI-01` rulings. |
| **`W1-J4-PHUCDUC-VANKHUC` & `W1-J4-PHUTHE-THIENMA`** | Priority 2 | `stream-b/naj_w1/v2_f0025.jpg` (`63a473e8936c…`), `stream-b/naj_w1/v2_f0006.jpg` (`470fa0ebc8bf…`) | Restores omitted standalone `文曲` in `福德` and separates `天馬坐妻宮必主得妻才` from `天魁天鉞` in `妻妾` | Human sign-off on `v2_f0025` & `v2_f0006` + preserve separate unit namespace (`P2:thien_ma:phu_the:1` vs W1 `:2`). |
| **`HW-07 / W1-J5-FEMALE-POLARITY`** | Priority 2 | `stream-w2-d/v2_f0031.jpg` (`c3cbe2a6d6d8…`), `stream-w2-d/v2_f0032.jpg` (`804a6a3d0641…`), `stream-w3-w1/v2_f0029.jpg` (`52dc6d22ea7a84e8…`) | `v2_f0032 R c3–6`: `若桃花刑殺要敗絕空亡為吉若諸吉廟旺不佳…以官祿遷移七宮為陷` (vs `WS3/DJ3` `為兇/則佳/七殺`); Wave-3 `v2_f0029 R/L`: `第一看/命主吉凶` (`WS3:8` `命宫`), `先看身命` (`WS3:7` `看身安命`), and carving typo `魁鈴主父母榮貴` | Human sign-off on `v2_f0032 R` & `v2_f0029` + `OD-INTERP-01/02` ruling preserving both witnesses visibly. |
| **`HW-01 / HW31-B-03 (Wave-3)`** | Priority 1 | `stream-w3-w1/v2_f0044.jpg` (`e3566840ad031a7d…`) | `44R c5` carves `天同庚生人不宜` (internal `W1` contradiction vs `v1_f0076 L c10` `庚日武同相為首` & `卷六` charts); `44L c2` shows `[減/氵+臧]半論之` | Human sign-off on `v2_f0044` alongside `v1_f0076` for `D-3` (`Canh`/`Tân`/`Nhâm`) stem governance. |
| **`W1-XINGQIU (Wave-3)`** | Priority 2 | `stream-w3-w1/v1_f0056.jpg` (`5b0aaedec76fd9ea…`), `stream-w3-w1/v1_f0072.jpg` (`9cc7be9f730677b3…`) | Confirms both classical `刑囚夾印` loci in `NAJ W1` `卷之二` and `卷之三` | Human paleographic sign-off anchoring Layer-2 formation `刑囚夾印` citations. |

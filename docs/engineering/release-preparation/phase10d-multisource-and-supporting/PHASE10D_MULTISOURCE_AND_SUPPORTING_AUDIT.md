# Phase 10D/10E Classical Multi-Source Inventory, Supporting-Star Explicit Audit & Tier-B `LEVEL_C` Report

- **Baseline commit:** `origin/main` = `f9bf21322e8b7caf8975c8d7852c742a386902db`
- **Worktree / branch:** `anti1/p10e-m2-sup-rev83`
- **Authority posture:** `74` active domain-contract keys (`2` `AUTHORITY_V1` + `72` `AUTHORITY_V2` across `genesis` + `scope-001..008`); **`0` new authority keys** introduced.

---

## 1. `P10D-01` — Verified Four-Class Classical Source Inventory Beyond Juan 2

No `docs/knowledge/sources/` directory exists on `origin/main`; canonical source, school, and provenance ledgers live at `docs/knowledge/sources.json` (`14` sources, `5` editions), `docs/knowledge/schools.json` (`4` schools, `9` non-default variants), `docs/knowledge/provenance-contract.json`, `docs/knowledge/SOURCE_COVERAGE_REPORT.md`, `docs/knowledge/SOURCE_IDENTITY_AUDIT_39.md`, `docs/knowledge/research/full-knowledge-audit/SOURCE_AND_EDITION_AUDIT.md`, and `docs/knowledge/research/independent-source-research-claude/SOURCE_INVENTORY.md`.

### Class (a) — Locally Present & Usable Classical Sources (Strict Scope Boundaries)
1. **`J2` — *Tử Vi Đẩu Số Toàn Thư* Quyển 2 (`ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80`):**
   - Local witness: `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (`850` lines, LF SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`; raw HTML `raw-juan2.html` SHA-256 `438d8a20c62e9e27168f5b7e2f969d6ea196ce2b83732b8679ab14644118443a`, pinned to `SylarLong/iztro@2f00e2ab0c80`).
   - Wired in `v3Inputs.js` + `p2Encoding.js` (`TOAN_THU_J2_SOURCE`) for all pure-`J2` major and supporting explicit P2 units (`sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
2. **`J1` Bounded Non-Thiên-Lương `iztro` Excerpts (11 Major Stars + Tả/Hữu + *Phát Vi Luận*):**
   - Located under `docs/knowledge/research/knowledge-first-batch-9..12/`. Only `qa-cu_mon-excerpt.txt` and `qa-tham_lang-excerpt.txt` are pinned in `v3Inputs.js` as negative-absence checks for `MAJOR_LEVEL_C_DERIVED`; standalone Q&A palace P2 encoding remains unadopted (`MDC-CT13-06-J1/1` inert). `qa-thien_luong` and `qa-thien_co` are absent.
3. **`J3` — *Tử Vi Đẩu Số Toàn Thư* Quyển 3 (`iztro-juan3-2f00e2ab0c80`, Research-Only):**
   - Located at `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` (`570` lines, LF SHA-256 `bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b`). Inert research proposal (`publicRelease: false`, unregistered in `sources.json`, unwired in runtime); `OD-SUP-J3-COMPOUND-PALACE-01` (`J3:566`) rejected (`0`-chart / `UNRESOLVED`).
4. **Ming `W1` Print (`內閣文庫 子060-0001`, NAJ IIIF Transcriptions):**
   - `11` files in `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/`, `knowledge-wave-3/temporal/w1_juan3_f79_C.txt`, and `knowledge-wave-13/w1_juan4_restorations_wave13.txt`.
   - Authorized **only** for governed `P3:formation:*` units under `MDC-D2/1`, `MDC-SCOPE006-FORM/2`, and `MDC-SCOPE007-FORM/1`. All `27` supporting-star NAJ woodblock restorations (`van_khuc:phuc_duc`, `thien_ma:phu_the`, `BATCH_Q3_NAJ_W1_10`, etc.) remain blocked by non-delegable **`GATE-PLATE-NAJ-03`** (`expertVerified: false`).
5. ***Tử Vi Đẩu Số Toàn Tập* (`紫微斗數全集` Quyển 3) & Qing Wikisource (`WS1`/`WS2`):**
   - `supporting-source-closure-1..2/evidence/*.txt` (`Quanjiv3` DestinyNet transcription): L1 general profiles only (`SOURCE_PROSE_ONLY / NOT_EXECUTABLE` for new P2 rules).
   - Qing Wikisource `WS1` (`rev=7913704`) & `WS2` (`rev=1963110`): locked behind non-delegable **`OD-RIGHTS-WIKISOURCE-02`** (`23` `RIGHTS_GATED` supporting cells remain `WITHHELD`).

### Class (b) — Grandfathered / Restricted (`Tân Biên` under `OD-SRC-TB-01`)
- Source: `thai-thu-lang-tan-bien` / `tan-bien-retypeset-277-cover-1956` (PDF SHA-256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`).
- Enforced hard boundaries (`docs/planning/adoption/OD-SRC-TB-01.decision.md`):
  1. Zero new `Tân Biên` prose may be committed since `2026-11-14`; any new reference uses hash-only ASCII locators (`EXTERNAL_PDF_TEXT_SHA256`).
  2. Pre-`2026-11-14` excerpts and released L1 profiles in `supporting-star-release.v1.json` stay grandfathered untouched.
  3. Under `MDC-LEVELC/1` (`OD-SUP-DERIVED-01`), clean-room `LEVEL_C` authoring reads only released `supporting-star-release.v1.json` / `supporting-general-basis-79.txt` + `palaceCatalog.js` and has zero contact with the `171` barred `Tân Biên` Ch. 9–15 palace sections.

### Class (c) — Absent Locally (`J1 問天梁` & Uncaptured Editions)
- **`J1` `問天梁` (`問天梁星所主若何`):** Confirmed **`ABSENT_LOCALLY_LOCATOR_README_ONLY`** on `a3d4d4a0` (verified by full-repo search and `docs/knowledge/research/phase7a-j1-thien-luong/packet.v1.json`). Only two 1-sentence locator hashes recorded on `2026-11-17` exist in `docs/engineering/release-preparation/thien-luong-tat-ach-j1/README.md` (`b26c814f...`, `1fa8b619...`), with no local section text. Accordingly, the `3` J1-gated major cells (`P2:that_sat:dien_trach:1`, `P2:tham_lang:tat_ach:1`, `P2:thien_luong:tat_ach:1`) remain locked under `MDC-CT13-06-J1/1` + `J1_THIEN_LUONG_QA_MISSING_LOCALLY` + `OPEN:XING_QIU_IDENTITY` + `OPEN:AN_SHA_OPERAND_SET`.
- **`J4` / Ming Casebooks (`CASEBOOK-QS-J6-MING`):** Absent locally (`expertVerified: false`).
- **Missing Print Editions:** Physical/complete editions of Vương Đình Chi & Lục Bân Triệu (*Trung Châu*), *Khâm Thiên Môn* manuals, Vũ Tài Lục colophon edition, Nguyễn Phát Lộc (*Tử Vi Tổng Hợp*), and Thiên Lương (*Tử Vi Nghiệm Lý*) are absent locally.

### Class (d) — School-Comparison References (*Trung Châu* & *Khâm Thiên*)
- ***Trung Châu* (`schoolId: "trung-chau"`, `role: "research"`, `calculationApplied: false`):** Governed by `MDC-TINHHE-DERIVED/1#OD-TINHHE-DERIVED-01` (Regime D-A vs clean-room Regime D-B with `explicitTrungChauPrintVerified: false`, quarantined `SB_ZZ`, `0/60` lock on `phu_mau`/`no_boc`/`huynh_de`) and comparative Tứ Hóa overrides in `sharedTuHoaPhiTinhRuntime.js`.
- ***Khâm Thiên / Phi Tinh Tứ Hóa* (`schoolId: "phi-tinh"`, `bac-phai-kham-thien-attested-partial`):** Governed by `MDC-D3/1#L-10` (5-profile unanimity on natal P2 Tứ Hóa leaves) and `MDC-D3-TUHOA/1#OD-D3-TUHOA-AB` (`TOPOLOGY_ONLY_NO_SEMANTIC_RULE`, `21/40` attested + `19/40` `UNRESOLVED_OR_GATED`, `scoring: "NONE"`, `netting: false`, `winner: null`).
- Per `docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md`, *Trung Châu* and *Khâm Thiên* disagreements remain explicitly attributed side-by-side and are never silently blended into `vn-tam-hop-default` / `J2` units.

---

## 2. `P10D-02/03` — Post-Scope-008 Authority & Supporting Gate Verification

- Live authority pins (`v3Runtime.js`): `V3_DOMAIN_AUTHORITY_BASE = 57eee2073cd44fc8c19cfb8aad15f92f2804af3f` (`2` keys) + `V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd919f99771bd0484d9f01517e79edc9de9e` (`72` keys) = **`74` active keys**.
- All `3` Scope-008 keys (`P2-SCOPE1-LISTED-PAIR-NEG`, `P2-EX1-ENTRY-TAIL-EXCL`, `CO1-OPPOSING-NONNET`) are strictly gated to `MAJOR_STAR_SET`; `SUPPORTING_REACHABLE_DECISION_KEYS` remains **`24` active supporting keys**.
- Mechanically enforced supporting holds preserved intact:
  - `MDC-SUPBR/1#SUP-BR`: `['van_khuc', 'kinh_duong', 'da_la']` only (`OD-SUPBR-EXT-01` DEFER upheld).
  - `MDC-SUPGRP/1#SUP-GRP`: `['thien_khoi', 'thien_viet']` barred in `SUPGRP_NEVER_COHOST_PAIRS` (`OD-SUP-KV-01`).
  - `OD-SUP-QUANTITY-01` (`諸吉星`/`吉星多`/`更多`) and scribal holds (`家忌`, `美陀`, `將同`, `羅陀`, `破殺`) fail closed.
  - `relations.json`: `0` touching `cellDisputes` across all `P10E-02` cells.

---

## 3. `P10E-02` — Tier-1 Pure-`J2` Lục Cát Explicit Cohort (`9` Units) & Exclusions

### 3.1 Authored & Wired `V3_SUPPORTING_TOAN_THU_EXPLICIT_P10E_REGISTRATIONS` (`9` Units / `7` `PURE_EXPLICIT_NO_LC` Cells: `ta_phu:tai_bach`, `huu_bat:tai_bach`, `huu_bat:phuc_duc`, `van_xuong:thien_di`, `van_khuc:thien_di`, `ta_phu:thien_di`, `huu_bat:thien_di`)
- **Research packet:** `docs/knowledge/research/v3-p2-supporting-p10e-j2-explicit/units.json` (LF SHA-256 `2d0bc7656846f3813f88436b096a245ccb5bb4bd8fbc4ece31b4fd0633b07829`)
- **Authored cohort:** `docs/engineering/release-preparation/supporting-p10e-j2-explicit/candidates.authored.json` (LF SHA-256 `8c44fbf898dcbdaf3143c7ecdd0f717e2e4472053352a6bf90fef0ab34b87d3d`)
- **Registry pins:** `backend/src/knowledge/semantics/interpretationV3/supporting-p10e-j2-explicit-registry-pins.v1.json`
- **Registration status:** `RELEASED` (`9/9` approved by independent `Gemini Carbon (High)` editorial reviews, recorded in `ai-release-ledger.json` & `ai-reviews/`, and wired in `v3-release.v1.json`).
- **Live `ENGINE_CAST` reachability (`3,456` real cast charts: years `1984..1995`, months `1..12`, days `1, 15`, hours `0..22` step `2`):** **`9/9` reachable (`0` dead units)**, `0` prose-hygiene offenders, `0` raw Hán in public fields, `0` new authority keys.

| `unitId` | `J2` Line & Limb | Polarity | `contentDigest` | Live `ENGINE_CAST` Hits (`3,456` charts) | First Witness |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `P2:ta_phu:tai_bach:3` | `J2:655` Limb 3 (`加羊陀火鈴空劫耗忌，主成敗而不聚`) | `unfavourable` | `6288057086c882a9f5f9ec36c0026b6bda488680a7278b05e5f6675863f8ee04` | `16` | `1984-11-01 h=12` |
| `P2:huu_bat:tai_bach:3` | `J2:655` Limb 3 reciprocal | `unfavourable` | `09f63636afd2a74917638a3e1210a8423f96cd46e7634ee2e0f36137b288e37f` | `16` | `1984-11-01 h=12` |
| `P2:huu_bat:phuc_duc:2` | `J2:808` Limb 2 (`加吉星一生少憂`) | `favourable` | `8cddd3f2e0a3b79f2f944f1d3d8a580879e6da1f21b3c4953e3f1117a2d135a8` | `53` | `1984-06-01 h=4` |
| `P2:huu_bat:phuc_duc:3` | `J2:808` Limb 3 (`見羊陀火鈴空劫，湊勞心欠安`) | `unfavourable` | `ba14117c1bb27df9225db94f3331478623247cc87b64ecfa7259c4d4a02ce6ca` | `134` | `1984-01-01 h=4` |
| `P2:van_xuong:thien_di:2` | `J2:702` Limb 2 (`加羊陀火鈴空劫在外欠安寧`) | `unfavourable` | `611a8dc63c243e75ae4b4fa8fe67bafa43ac3d785388952ea37d071154eb71c6` | `133` | `1984-04-01 h=0` |
| `P2:van_khuc:thien_di:2` | `J2:703` Limb 2 (`加吉星得財`) | `favourable` | `5f7c70b8dd794790c5bc8d20dbc0b9f9ae61bfef3d4d106e63fbb01434da63ae` | `31` | `1984-06-01 h=8` |
| `P2:van_khuc:thien_di:3` | `J2:703` Limb 3 (`加羊陀火鈴少遂誌`) | `unfavourable` | `7921f361729d4c2cb28b5bf05a40ab175a47aa8a2e65085f24ce6f67b8fdfe28` | `61` | `1984-01-01 h=14` |
| `P2:ta_phu:thien_di:2` | `J2:704` Limb 2 (`加羊陀火鈴下人不足多招是非`) | `unfavourable` | `bfe9de5752cce39fafd4baa842fa292698cbb223c17d9fbd69e4a56441d242ee` | `78` | `1984-01-01 h=8` |
| `P2:huu_bat:thien_di:2` | `J2:705` Limb 2 (`加羊陀火鈴空劫，在外與人有爭競`) | `unfavourable` | `a89c79aa100092638074d06b9152c4d7a3c2f99799389cbe71bb78c06443f92b` | `87` | `1984-01-15 h=16` |

### 3.2 Mandatory Disclosures & Dead-Unit / Held-Clause Exclusions
- **`ta_phu:tai_bach:3` & `huu_bat:tai_bach:3` (`J2:655`):** Carry full `MDC-D3/1#L-10` disclosures (5 external Tứ Hóa tables outside Quyển 2, host-only scope, unanimity / `UNRESOLVED` on disagreement, minority Đà La reading of bare `kỵ`), full `MDC-P2SETS/1#P2-HAO` disclosures (`HAO-A` Đại Hao/Tiểu Hao vòng Bác Sĩ vs `HAO-B` Đại Hao-only & Tuế Phá alternative, Phá Quân excluded, host-only scope, Sửu–Mùi non-placement), and `supgrp_cohost([ta_phu, huu_bat])` (`Sửu`/`Mùi` co-occupancy).
- **`van_xuong:thien_di:2` (`J2:702`):** Explicitly discloses natal mod-2 birth-hour parity preventing `Địa Không`/`Địa Kiếp` from landing at `Thiên Di`, opposite `Mệnh`, or tam hợp `Phúc Đức`/`Phu Thê` when `Văn Xương` occupies `Thiên Di` (`0/1,440` states), so both host activation and opposite-palace `Mệnh` `UNRESOLVED` operate via `Kình Dương`, `Đà La`, `Hỏa Tinh`, and `Linh Tinh`.
- **`huu_bat:phuc_duc:2` & `van_khuc:thien_di:2` (`supset_ji`):** Match exact `SUP-JI` active star list (`Tả Phù`, `Hữu Bật`, `Văn Xương`, `Văn Khúc`, `Thiên Khôi`, `Thiên Việt`, `Thiên Mã` minus self) and `SUP-ZONE` host-palace scope.
- **Geometrically Dead (`0`-Hit) Exclusions:** `J2:595` Limb 1 (`ta_phu`/`huu_bat:phu_the` clean base), `J2:756` Limbs 2–3 (`van_khuc:quan_loc` `陷宮與天機太陰同宮` & `會紫府左右`), `J2:568` Limb 4 (`van_xuong`/`van_khuc:huynh_de` `加空劫全無`), `J2:570` Limb 2 (`huu_bat:huynh_de` `同府相紫微昌曲`).
- **Contract-Blocked Exclusions:** `thien_khoi`/`thien_viet` (`0` authorable explicit units: `6` palaces take joint `Khôi Việt` barred by `OD-SUP-KV-01` / `SUPGRP_NEVER_COHOST_PAIRS`, `6` palaces have `0` dedicated `J2` entries); brightness clauses on `van_xuong`/`ta_phu`/`huu_bat` (`OD-SUPBR-EXT-01` DEFER); scribal/quantity holds (`家忌`, `美陀`, `將同`, `羅陀`, `破殺`, `會吉星多`); Ming `W1` `van_khuc:phuc_duc` (`GATE-PLATE-NAJ-03`).

---

## 4. `P10E-04` — `tai_loc_giap_ma:1` Hold & `loc_ton`/`thien_ma`/`tu_hoa` Tài/Quan Audit

1. **`P3:formation:tai_loc_giap_ma:1` Stays Strictly `WITHHELD`:** Confirmed in `v3-release.v1.json` (`candidateId: "v3u-UDM6Zm9ybWF0aW9uOnRhaV9sb2NfZ2lhcF9tYTox"`, `publication: "withheld"`), `ai-release-ledger.json` (`aiVerification: []`), and `AUTHORITY_V2.scope-008.json`. Remains held under non-delegable `GATE-HIST-AUTH-04` + unadopted `OD-S6-BARE-LOC-01` bare-`Lộc` ambiguity (`Lộc Tồn` vs `Hóa Lộc`).
2. **Honest Remaining Unauthored Pure-`J2` Tài/Quan Count for `loc_ton`, `thien_ma`, `tu_hoa`: `0`:**
   - **`loc_ton:tai_bach` (`J2:656`):** Released `P2:loc_ton:tai_bach:1` and Phase 9D released `P2:loc_ton:tai_bach:2` already form a 100% 3-valued zero-gap, zero-overlap partition (`0` unauthored units remain).
   - **`loc_ton:quan_loc` (`J2:759`):** Released `P2:loc_ton:quan_loc:1` already encodes the full `J2:759` sentence (`0` unauthored units remain; pre-553 `J2:436` is outside `PRE553-MENH`).
   - **`thien_ma:tai_bach` & `thien_ma:quan_loc`:** `derived-juan2.txt` has **`0` `天馬` entries or mentions** in `財帛宮` (`J2:633–662`) or `官祿宮` (`J2:737–764`); both cells are served by `MDC-LEVELC/1` (`0` explicit `J2` units exist).
   - **`tu_hoa` (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`) in `tai_bach` & `quan_loc`:** Category `tu_hoa` (not `phu_tinh` among the 79 supporting stars) and `0` dedicated `J2` Tài/Quan entries; governed strictly as co-modifiers under `MDC-D3/1#L-10` and `MDC-D3-TUHOA/1#OD-D3-TUHOA-AB` (`0` standalone supporting explicit units exist).

---

## 5. `P10E-05` — Committed `REVISIONS-83.json` (`35` Clean-Room Tier-B `LEVEL_C` Upgrades)

- **Artifact:** `docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-83.json` (`V3-QA-1297..1331`, LF-only; `35/35` approved by independent `Gemini Carbon (High)` editorial review, with `35` `b3.v3-qa-finding/1` reports registered and SHA-256 pinned in `backend/src/knowledge/v3Release/v3Revisions.js`).
- **Clean-room & regression compliance:** `100%` sourced from released `supporting-star-release.v1.json` + `supporting-general-basis-79.txt` + `palaceCatalog.js`; `0` invented `Tuần`/`Triệt` (`Triệt` appears solely on `thien_ma` where explicitly attested); `0` unattested `hành Hỏa` on `thien_hinh`; all `12` `thien_khoi`/`thien_viet` cards preserve joint `"Khôi"` + `"Việt"` attribution and Qing vs Ming 2-character divergence with zero forbidden external glosses (`/ngọc đường|dương quý nhân|âm quý nhân/i`); `tu_tuc` and `phu_mau` preserve verbatim `OD-H5-SCOPE-01` `relationNoticeVi` and `J2-601`/`J2-604`/`J2-818` citations.

| Star Family | Upgraded Cards | QA Finding Range | Revision Target | Max Served Words (`<= 599`) | Pairs `Dice >= 0.70` Touching Upgraded Cards | Max Pairwise `Dice` Touching Upgraded Cards |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: |
| `thien_ma` | `11` (all except `phu_the:1`) | `V3-QA-1297..1307` | `2` | `530` | **`0`** (all `12` cards: `0`) | `0.3256` |
| `thien_hinh` | `12` (all `12` palaces) | `V3-QA-1308..1319` | `3` | `524` | **`0`** (all `12` cards: `0`) | `0.2952` |
| `thien_khoi` | `6` (`quan_loc, thien_di, huynh_de, tat_ach, no_boc, dien_trach`) | `V3-QA-1320..1325` | `2` | `491` | **`0`** (vs all `12` cards) | `0.3313` |
| `thien_viet` | `6` (`quan_loc, thien_di, huynh_de, tat_ach, no_boc, dien_trach`) | `V3-QA-1326..1331` | `2` | `472` | **`0`** (vs all `12` cards) | `0.3821` |

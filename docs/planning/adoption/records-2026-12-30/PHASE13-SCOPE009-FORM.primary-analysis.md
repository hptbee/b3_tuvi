<!-- Scope-009 Carbon High Session Provenance (immutable LF record) -->
> **Session Provenance (`AI_DELEGATED_DOMAIN_DECISION`):**
> - **Batch:** Batch A — MDC-SCOPE009-FORM/1 (13 Remaining Category-C Scope-006 Formations)
> - **Role:** `PRIMARY_ANALYSIS`
> - **Model / Provider:** `gemini-4-carbon-high` (`provider: "google"`)
> - **Antigravity Session `conversationId`:** `883f7c11-37ac-4192-92a0-9fa1314b8f9a`
> - **Derived `delegatedDecision.js` `agentId` (`'a' + sha256(conversationId).slice(0, 16)`):** `a94b4b309a691d957`
> - **Session Transcript `transcriptJsonlSha256`:** `f58dbe9c80157c872c33b7824c881fc2a16ab24e61a7592b5d62c62b7cf6d8a5`

---
# PRIMARY ANALYSIS — `MDC-SCOPE009-FORM/1` (Phase 13 Category-C Scope-006 Formation Rulings, `AUTHORITY_V2` Scope-009)

- **Role / Governance Posture:** `PRIMARY_ANALYSIS` (`authorType: "AI_PRIMARY_ANALYSIS"`, `model: "gemini-4-carbon-high"`, `provider: "google"`)
- **Delegation Basis:** Explicit Owner instruction `OWNER-DELEGATION-2026-12-30` / `OD-DEL-CARBON-PHASE13-01` (subject to independent adversarial review, Lead selection, Two-PR `AUTHORITY_V2` Scope-009 merge + base-bump boundary, and per-unit `b3-release-policy/3` editorial verification)
- **Reviewed Baseline Commit:** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e` (`78bac5be`, verified read-only; **zero files edited**)
- **Governance Locks:** `status: "INERT"`, `ownerDecisionRecorded: false`, `publication: "WITHHELD"`, `claimedReleasedDelta: 0`, `winner: null`, `netting: false`, `scoring: "NONE"`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `OD-SRC-TB-01` (`0` new *Tân Biên* verbatim spans added), `Docker DEFERRED`, `M0/M1 DEFERRED`.

---

## 1. Executive Disposition Summary (5 Rulings × 13 Remaining Category-C Definitions)

At `78bac5be`, `SCOPE006_DEFINITION_PROFILES` (`backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js:126-163`) freezes **29** profiles: **15** Category-B (`15/15` `RELEASED`) and **14** Category-C (`1/14` unlocked in Scope-007 via `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62` -> `W3-DISP-22-DINGGUI_08_V2`, leaving **13 unreleased Category-C definitions**). Live `v3-release.v1.json` has `1,616` registered V3 units (`1,593` `RELEASED`, `23` `WITHHELD`) including `30` `P3:formation:*` units (`29` `RELEASED`, `1` `WITHHELD`: `P3:formation:tai_loc_giap_ma:1`).

Empirical inspection of primary sources, ASTs, `scope006FormationReadiness.js`, and `v3Runtime.js`/`v3Execution.js` yields a strict, non-manufactured split across the **13** definitions:
- **8 Definitions Unlockable for `APPLIES` Public Serving under `MDC-SCOPE009-FORM/1`** (`6` immediately servable on resident host stars + `2` VCD-`Mệnh` chiếu/hợp-chiếu formations servable **only** if `NEON-P13-04` extends `v3Runtime.js` `SEC-03` VCD `Mệnh` non-resident anchor allowlist and enforces `requireAnchorPalaceMatch`):
  1. **`FD-06`** (`combo_03` *Cơ Nguyệt Đồng Lương*, `P3:formation:co_nguyet_dong_luong:1`) — **ADOPT** under `#S9-HOIHOP-TPTC`
  2. **`W3-PURE-06-DINGFU-03`** (`dingfu-03` *Tài Lộc Giáp Mã*, `P3:formation:tai_loc_giap_ma:1` — closes the lone `WITHHELD` P3 unit in `v3-release.v1.json`!) — **ADOPT** under `#S9-BARE-LOC-TON`
  3. **`W3-GATED-01-COMBO_15`** (`combo_15` *Thạch Trung Ẩn Ngọc*, `P3:formation:thach_trung_an_ngoc:1`) — **ADOPT** under `#S9-MULTI-SCHOOL-CONTESTED`
  4. **`W3-DISP-23-DINGGUI_25`** (`dinggui-25` *Minh Lộc Ám Lộc* [Ming W1 3-branch], `P3:formation:minh_loc_am_loc_w1:1`) — **ADOPT** under `#S9-MULTI-SCHOOL-CONTESTED`
  5. **`FD-V11A`** (`combo_11` *Thất Sát Triều Đẩu*, `P3:formation:that_sat_trieu_dau:1` [+ optional `quan_loc` sibling `P3:formation:that_sat_trieu_dau_quan_loc:1`]) — **ADOPT** under `#S9-MULTI-SCHOOL-CONTESTED`
  6. **`FD-V05A`** (`combo_05` *Nhật Nguyệt Tịnh Minh*, `P3:formation:nhat_nguyet_tinh_minh:1`, `menh` VCD only) — **ADOPT (Gated on `NEON-P13-04` `SEC-03` VCD `Mệnh` anchor extension + `requireAnchorPalaceMatch`; `quan_loc` branch MUST stay `WITHHELD`)** under `#S9-MULTI-SCHOOL-CONTESTED`
  7. **`FD-V38B`** (`combo_38` *Nhật Nguyệt Đồng Lâm*, `P3:formation:nhat_nguyet_dong_lam:1`, `menh` VCD only) — **ADOPT (Gated on `NEON-P13-04` `SEC-03` VCD `Mệnh` anchor extension + `requireAnchorPalaceMatch`; `quan_loc` branch MUST stay `WITHHELD`)** under `#S9-MULTI-SCHOOL-CONTESTED`
  8. **`FD-P3-19`** (`combo_19` *Lộc Mã Giao Trì*, `P3:formation:loc_ma_giao_tri:1`) — **ADOPT** under `#S9-COMBO19-MENH-ANCHOR`
- **5 Definitions that MUST Remain Fail-Closed `UNRESOLVED` / `CONTESTED` / `WITHHELD` (Zero 7-Star Fabrication, Zero Manufactured Consensus):**
  9. **`FD-01`** (`combo_01` *Tử Phủ Đồng Cung*) — **KEEP `UNRESOLVED` / `WITHHELD`** (`REVIEW_A` breaking `undefined_set: "Sát"` from verse `"vô Sát"` vs `REVIEW_B` `null` + `FREL-01` `FD-P58`)
  10. **`FD-P3-27`** (`combo_27` *Cự Hỏa Kình Dương*) — **KEEP `UNRESOLVED` / `WITHHELD`** (`#S9-HOIHOP-TPTC` resolves `CONV-HOI-HOP-ZONE`, but `#S9-PREFACE-BREAKERS` keeps adverse co-requisite `undefined_set: "nhiều sao xấu xa ác độc"` fail-closed `UNRESOLVED` on extreme `ải tử đầu hà` reading)
  11. **`W3-GATED-04-DINGGUI-01`** (`dinggui-01` *Nhật Nguyệt Giáp Mệnh*) — **KEEP `UNRESOLVED` / `WITHHELD`** (`w1_dingju_C.txt:35` `"更遇本宮有吉星是也"` defining co-requisite `undefined_set: "cát tinh (吉星)"` stays fail-closed `UNRESOLVED`; zero fabricated 7-star set)
  12. **`FD-P3-25`** (`combo_25` *Lộc Phùng Xung Phá*) — **KEEP `CONTESTED` / `UNRESOLVED` / `WITHHELD`** (*Tân Biên* `phu-giai/107` bare `"Lộc"` `R-LOC-TON` vs `R-HOA-LOC` `UNRESOLVED_SOURCE_DISAGREEMENT`, `winner: null`; already locked outside the 38-formation ceiling in `AUTHORITY_V2.scope-006.json:25`)
  13. **`W3-DISP-24-DINGFU_02`** (`dingfu-02` *Nhật Nguyệt Giáp Tài*) — **KEEP `CONTESTED` / `WITHHELD`** (`#S9-PREFACE-BREAKERS` classifies `加吉曜` as non-gating, but `W1_QUANSHU` vs `TRUNG_CHAU` active `schoolProfiles` evaluate to `CONTESTED` [`SCHOOL_PROFILE_DISAGREEMENT`] on the `Vũ Khúc` route while their unanimity intersection `Thiên Phủ @ Tài Bạch (Mùi)` has `0` charts with `vu_khuc` in `menh` or `tai_bach`; never silence `TRUNG_CHAU` to manufacture `APPLIES`)

---

## 2. Verified Baseline LF SHA-256 Digests (`78bac5be`)

### 2.1 Governance, Release & Contract Files
| File Path | LF SHA-256 |
|---|---|
| `backend/src/knowledge/v3Release/v3-release.v1.json` | `eabbe5bdcecc7a7ae395eb17a0ce0b9db79832a795e0d43a7acddf05102baed5` |
| `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json` | `9570e81bdb2d8694fcef3777f0e22507052370b36058a2ed22c225dbf5a9c5b3` |
| `backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json` | `4f33de5393195d46e74bf1022f4c3adbae7be3ef666e325ee9c2fca24fd625a0` |
| `docs/planning/adoption/v2/AUTHORITY_V2.genesis.json` | `a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e` |
| `docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json` | `a5f8362242c57d8e37bb97bda5eb5990d3111736db4565c5d0bcada427009bf9` |
| `docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json` | `453d81bcdaadcefd46782526f622a330464bb790ca52c8555401905b8878b50d` |
| `docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json` | `192942cf22789a28618114e292705ce22dcb7b0b09ec956b8edb110252693021` |
| `docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md` | `18746265917af831da157b3ed1dbb6795b3b0787b46b5bc113844100d9c86d77` |
| `docs/planning/adoption/contracts-2026-12-16/scope006-formation-decisions.v2.json` | `cce01a6fd020122075f06984544d1a746deb62bef7ebe86d0d91eb394ccd5aba` |
| `docs/planning/adoption/contracts-2026-12-27/DECISION_CONTRACT_SCOPE007_FORM_V1.md` | `8744ad3b626d6386f4d88c6c3dbaf46704805626b4305380a3ba0e7fac683ba6` |
| `docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/OWNER_DECISION_DELTA_PHASE5C.md` | `569400672fbb6c75c2abe62dc67b52492fdd149b183d9018ef6647e03aee912f` |
| `docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/phase5c-neon-handoff-and-prereview.v1.json` | `f7a111b4e769f68fed18e75ac068405482239cff5521b66ecfae93b05037773e` |
| `docs/engineering/release-preparation/p3-formations-a2/tai-loc-giap-ma/candidate.authored.json` | `620868a0ad91a5d07b79a7d5ae8556ac32ad5b0a4d445c41744ad97f17725450` |

### 2.2 Primary Classical Source Files Cited Across the 13 Definitions (`0` New *Tân Biên* Text Added per `OD-SRC-TB-01`)
| Primary Source File | Full-File LF SHA-256 | Trimmed `passageDigest` (where applicable) |
|---|---|---|
| `docs/knowledge/passages/co-nguyet-dong-luong/span.txt` | `552cd2731b0d5b35b965884beb166f22ef911ac0e4a5a19940f6805fc4e44ac4` | `2bec18168b5c9ed8f3f2ce3603711ce298986b39f79266e0123cdb5c1cda2dee` |
| `docs/knowledge/passages/cu-hoa-kinh-duong/span.txt` | `490f5139af30d04977e641fd6d2f49a0337690e6f025ebf86064861645e3787d` | `de4d59465bb2119539df09a1e64e1e8b788c90dcc67c70b38cc1f309c8aa13ad` |
| `docs/knowledge/passages/tu-phu-dong-cung/span.txt` | `107476e3995c1079965e52f718cd90696e226a9dcab0ca27b43d1c0f4b6b559b` | `f58dc4692312e3b8e17dedf7ce2bc33b540716fdc4c72959d47be3572e80f384` |
| `docs/knowledge/passages/loc-phung-xung-pha/span.txt` | `ee40c19f60db9d64778643f843ea9d4db139e9fa139638f894cec35b79c88989` | `dde88f71670dd942f697c658538818d54dbcd4117057e21bc4f963a94f803690` |
| `docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt` | `af22bf28bb473b78583878f1910bb63c6a6c278c41218aeb314b9dbd5435894e` | `9a25d0c9264bdb03790256f8117f78975c9d56ca48e83a084b285ca049b0a519` |
| `docs/knowledge/passages/that-sat-trieu-dau/span.txt` | `10854d5d06bb786cf649d41002d2c5db16144424ae833b7a22387512b3aa819a` | `d12a6735c86037ff271cea98193769dbd9f405f398e459b281e126c8ef0f84ee` |
| `docs/knowledge/passages/nhat-nguyet-dong-lam/span.txt` | `b964ea2bee6e813055a6988164beb9871d0052c25194b62b18c2c69667090af4` | `772523f5fecb776b9c291b82447b1099ddbec216755396c9a054898a433010c4` |
| `docs/knowledge/passages/loc-ma-giao-tri/span.txt` | `8ee083038ed73f679945d4044e9ea325e50187ad493e86ebe71c60f17d8deb14` | `b9db6f04daeb0cc649911650b17e991665d7eb7659fb4942b9ea9ecd0c90a044` |
| `docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt` | `0c12cce3095a168f98d33040d33dabae6b41502b32c3f3fd4e2592e88d483ac1` | — |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt` | `c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a` | `b6c4080478fe221c08497caa7393e3e2feecc6298d3a0c70ad7aa170380d045c` (L30 `dingfu-03`) |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt` | `3e08bbca5139543d4c7c9a0f41b4fd45b460e72947fc76bfe3670ccb9041d988` | — |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt` | `61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e` | — |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt` | `1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe` | — |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt` | `f9cc6f899e2f7d2d019e6deef9aae38e4671855f84bf9d6a2feb32582a1beb4b` | — |
| `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt` | `d64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c` | — |

---

## 3. Contract & `AUTHORITY_V2` Architecture for `MDC-SCOPE009-FORM/1`

### 3.1 Why a Separate Contract Prefix `MDC-SCOPE009-FORM/1` Is Mandatory
1. **No Scope Re-Declaration:** `parseV2ScopeExtension` (`backend/src/knowledge/semantics/domainContracts/authorityV2.js:112`) hard-rejects re-declaring or widening any contract already in `genesis` or `scope-001..008` (`MDC-SCOPE006-FORM/2` is already frozen in `AUTHORITY_V2.scope-006.json`; `MDC-SCOPE007-FORM/1` in `AUTHORITY_V2.scope-007.json`).
2. **No `MDC-SCOPE006-FORM/3` Version Bump:** `d2FormationAuthority.js:97,322` locks `SCOPE006_SUPPORTED_CONTRACT_VERSIONS = [1, 2]` and refuses cross-version mixing (`SCOPE006_CROSS_VERSION_MIXING`), and `backend/test/phase5bFormationEngineCorrectness.test.mjs:465` explicitly asserts `parseScope006DecisionKey('MDC-SCOPE006-FORM/3#S6-D2P3-EXT') === null`.
3. **Preserve Frozen `SCOPE006_DEFINITION_PROFILES` & `isScope006CapabilityAuthorized`:** `isScope006CapabilityAuthorized` (`d2FormationAuthority.js:368`) returns `false` for all `CATEGORY_C_SUBSTANTIVE_OWNER` profiles, enforced by `phase5bFormationEngineCorrectness.test.mjs:489-504,591-594` and `scope007BrMvAndDinggui08.test.mjs:159`. Following the Scope-007 precedent (`SCOPE007_DEFINITION_PROFILES` + `isScope007FormationAuthorized`, `d2FormationAuthority.js:659-725`), Scope-009 MUST add an **additive** `SCOPE009_DEFINITION_PROFILES` + `isScope009FormationAuthorized(definition, authority, ctx)` without mutating `SCOPE006_DEFINITION_PROFILES` or `isScope006CapabilityAuthorized`.

### 3.2 Proposed Globally Unique Contract & Decision Keys (Verified `0` Collisions Across All `80` Existing `ALL_DECISION_KEYS`)
- **Contract Entry (`contracts.js`):**
  - `id: "MDC-SCOPE009-FORM/1"`
  - `decisionId: "SCOPE009-FORM-DFR/1"`
  - `adoptionName: "SCOPE009-FORM"`
  - `specKey: "SCOPE009_FORM"` (dedicated `SCOPE009_FORM_DECISION_SPEC` JSON under `docs/planning/adoption/contracts-2026-12-30/`)
- **5 Globally Unique Decision Keys (`contracts.js:674` enforces global `#<id>` uniqueness across `ALL_DECISION_KEYS`):**
  1. **`MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC`** (`OD-S6-HOIHOP-01`) — `requires: []` (runtime `isScope009FormationAuthorized` enforces `MDC-D2/1#{D2-STRUCT,D2-DIGEST,D2-UNIT}` + `MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP`)
  2. **`MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS`** (`OD-S6-PREFACE-BREAKERS-01`) — `requires: []` (runtime enforces `MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE` + fail-closed `UNRESOLVED` on all breaking/co-requisite `undefined_set` leaves)
  3. **`MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON`** (`OD-S6-BARE-LOC-01`) — `requires: []` (authorizes Ming W1 `W3-PURE-06-DINGFU-03` bare `祿 = loc_ton` only; keeps *Tân Biên* `FD-P3-25` `CONTESTED`/`UNRESOLVED`)
  4. **`MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED`** (`OD-S6-MULTI-SCHOOL-CONTESTED-01`) — `requires: []` (authorizes `W3-GATED-01-COMBO_15`, `W3-DISP-23-DINGGUI_25`, `FD-V11A`, and — subject to `NEON-P13-04` VCD `Mệnh` guard — `FD-V05A` & `FD-V38B`; keeps `W3-DISP-24-DINGFU_02` `CONTESTED`/`WITHHELD` with `winner: null`)
  5. **`MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR`** (`OD-S6-COMBO19-ANCHOR-01`) — `requires: []` (authorizes `FD-P3-19` `target: "menh"` + `3.30. Thiên Mã` omission/companion-breaker disclosure)

---

## 4. Ruling-by-Ruling & Definition-by-Definition Analysis

---

### Ruling 1 — `OD-S6-HOIHOP-01` -> `MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC`
- **Governs:** `FD-06` (`combo_03` *Cơ Nguyệt Đồng Lương*), `FD-P3-27` (`combo_27` *Cự Hỏa Kình Dương*)
- **Recommendation:** **ADOPT Option A (Narrow)** — bind `CONV-HOI-HOP-ZONE = "tam_phuong_tu_chinh"` (`{target, +4, +8, +6}`) **solely** for `FD-06` and `FD-P3-27` under `MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP` + `MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC`, with mandatory `tam_hop` school disclosure. Keep `CONV-CHIEU-ZONE` and `CONV-HOP-CHIEU-ZONE` (`combo_34`, `combo_54`, `combo_59`) **STRICTLY CLOSED (`BANNED_CONVENTIONS`)**.

#### Primary-Source & Mathematical Proof
1. **`FD-06` (`combo_03` *Cơ Nguyệt Đồng Lương*):**
   - **Source:** `T1-PHU-GIAI-76` (`docs/knowledge/passages/co-nguyet-dong-luong/span.txt:1-2`, full LF SHA `552cd273...`, `passageDigest` `2bec1816...`):
     > `"Cơ, Nguyệt Đồng Lương tác lại nhân / Cung Mệnh có Cơ, Nguyệt, Đồng Lương hội hợp, thường là công chức."`
   - **AST & Digest (`catalogV1.js:89-97`, `definitions.js:116-123`):** `canonicalDefDigest = c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672` (`stars_in_zone(target:'menh', starIds:['thien_co','thai_am','thien_dong','thien_luong'], at:{convention:'CONV-HOI-HOP-ZONE'})`, `exclusion: null`).
   - **Candidate / Witness Disk Pins:** `candidates/co-nguyet-dong-luong/candidate.authored.json` (`e4cc3261...`), `witnesses.engine-cast.json` (`3e588f63...`).
   - **Mod-4 Pigeonhole Equivalence Theorem (Verified Across All 518,400 Charts):**
     - In canonical Tử Vi placement, `Thiên Cơ` ($Z-1$) and `Thiên Đồng` ($Z-5$) are **always** $4$ branches apart ($Z-1 \equiv Z-5 \pmod 4$), and `Thái Âm` ($F+1$) and `Thiên Lương` ($F+5$) are **always** $4$ branches apart ($F+1 \equiv F+5 \pmod 4$).
     - For any `Mệnh` branch $M$, `tam_phuong_tu_chinh(M) = {M, M+4, M+8, M+6}` contains three branches in residue class $M \pmod 4$ (`tam_hop(M) = {M, M+4, M+8}`) and **only one** branch in residue class $M+2 \pmod 4$ (`Thiên Di = M+6`).
     - By the Pigeonhole Principle, neither `{Thiên Cơ, Thiên Đồng}` (2 distinct branches, equal residue mod 4) nor `{Thái Âm, Thiên Lương}` (2 distinct branches, equal residue mod 4) can place one member in `Thiên Di` ($M+6$) without placing its $+4$ partner at $M+2$ or $M+10$ (**outside** `tam_phuong_tu_chinh(M)`).
     - Therefore, **$\{Cơ, Nguyệt, Đồng, Lương\} \subseteq \text{tam\_phuong\_tu\_chinh}(M) \iff \{Cơ, Nguyệt, Đồng, Lương\} \subseteq \text{tam\_hop}(M)$ across all 518,400 charts (`0/518,400` divergence on `FD-06`)!** And charts where `Đồng+Lương` or `Cơ+Lương` sit in `Thiên Di` facing a VCD `Mệnh` (e.g. `Mệnh@Sửu/Mùi` or `Thìn/Tuất`) have only `2/4` stars in `tam_phuong_tu_chinh(M)` (`DOES_NOT_APPLY`, cleanly separated from `D-5` VCD borrowing!).
   - **Serving Disposition:** **UNLOCK TO `RELEASED` (`P3:formation:co_nguyet_dong_luong:1`, host `thai_am` or resident member at `menh` + peer cohosts `['thien_co','thai_am','thien_dong','thien_luong']`)**. *(Note: `candidates/co-nguyet-dong-luong/candidate.authored.json` sets `hostStarId: "thien_co"`, `cohostStarIds: ["thai_am","thien_dong","thien_luong"]`; because `v3Runtime.js:349` indexes `P3_FORMATION_PEER_STARS` across all 4 peer stars and `v3Runtime.js:434` requires the selected `starId` to reside in `menh`, any of the 4 stars seated in `Mệnh` — e.g. `thai_am@Thìn` on `COMBO_03-POS-1` `1970-01-05 h=16` — will serve `P3:formation:co_nguyet_dong_luong:1`!)*

2. **`FD-P3-27` (`combo_27` *Cự Hỏa Kình Dương*):**
   - **Source:** `T1-PHU-GIAI-90` (`docs/knowledge/passages/cu-hoa-kinh-duong/span.txt:1-2`, full LF SHA `490f5139...`, `passageDigest` `de4d5946...`):
     > `"Cự, Hỏa, Kình, Dương, Đà La phùng ác diệu, ải tử đầu hà / Cung Mệnh có Cự tọa thủ, gặp Hỏa, Kình, Đà hội hợp, cùng với nhiều sao xấu xa ác độc, tất thắt cổ hay đâm đầu xuống sông mà chết."`
   - **AST & Digest (`catalogV1.js:143-149`):** `canonicalDefDigest = a39e3b5bb621b6f1aba0df8c7deb5ebf7f5e890cfb69bc961a6ef869100e9170` (`and(zone('menh',['cu_mon']), zone('menh',['hoa_tinh','kinh_duong','da_la'], conv('CONV-HOI-HOP-ZONE')), MANY_BAD)`).
   - **Geometric Impossibility under `tam_hop`:** `Kình Dương` (`Lộc Tồn + 1`) and `Đà La` (`Lộc Tồn - 1`) are always distance `2` apart (`diff ≡ ±2 mod 12`), whereas `tam_hop` branches are `0, +4, +8 mod 12`. Thus `tam_hop` alone is **`0/518,400` geometrically impossible**, whereas `tam_phuong_tu_chinh` (`{0, +4, +6, +8}`) is satisfiable whenever `Lộc Tồn` sits at `M+5` or `M+7` (placing one of `{Kình, Đà}` in `Thiên Di = M+6` and the other in `tam_hop_partners`, verified on `COMBO_27-POS-1` `1970-05-20 h=8`: `Mệnh=Sửu[cu_mon]`, `Quan=Tỵ[hoa_tinh]`, `Tài=Dậu[kinh_duong]`, `Thiên Di=Mùi[da_la]`).
   - **Serving Disposition (Cross-Gate with Ruling 2):** `#S9-HOIHOP-TPTC` resolves `CONV-HOI-HOP-ZONE` on `FD-P3-27` (`matchedFacts` matches all 4 stars on `COMBO_27-POS-1`), **but `FD-P3-27` MUST REMAIN FAIL-CLOSED `UNRESOLVED` (`WITHHELD` from `APPLIES` serving)** because its 3rd conjunct `MANY_BAD = { op: 'undefined_set', label: 'nhiều sao xấu xa ác độc' }` stays `UNRESOLVED` under Ruling 2 (`#S9-PREFACE-BREAKERS`).

#### Fail-Closed Invariants, Mandatory Disclosures & Witness Requirements (Ruling 1)
- **Fail-Closed Invariants:**
  - `CONV-HOI-HOP-ZONE` is resolved to `"tam_phuong_tu_chinh"` **only** when both `MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP` and `MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC` are active in `V2` lane and `definitionId ∈ {'FD-06', 'FD-P3-27'}`.
  - `CONV-CHIEU-ZONE` and `CONV-HOP-CHIEU-ZONE` remain hard-blocked (`CONVENTION_UNAPPROVED`).
- **Mandatory Vietnamese Disclosure Clause (`FD-06`):**
  > `"Quy ước không gian 'hội hợp' được xác lập theo tam phương tứ chính (Mệnh, Tài Bạch, Quan Lộc, Thiên Di) dưới quyết định miền đã phê chuẩn; riêng với bộ Cơ Nguyệt Đồng Lương, do Thiên Cơ – Thiên Đồng và Thái Âm – Thiên Lương luôn cách nhau 4 cung (tam hợp), tập lá số hội đủ 4 sao trong tam phương tứ chính trùng khít với tập lá số hội đủ 4 sao trong tam hợp Mệnh – Tài – Quan (trường hợp Mệnh Vô Chính Diệu chỉ có 2 sao ở Thiên Di xung chiếu thuộc quy ước mượn cung riêng và không tự động tính là hội đủ 4 sao)."`
- **Witness Requirements (`FD-06`):**
  - `POSITIVE`: `1970-01-05 16:00 male` (`Mệnh=Thìn[thai_am]`, `Quan=Thân[thien_dong,thien_luong]`, `Tài=Tý[thien_co]` -> `APPLIES`).
  - `NEAR_MISS_3_OF_4` (**must be added to `co-nguyet-dong-luong/witnesses.engine-cast.json`**, which currently only has a 2-of-4 near-miss): `1970-01-03 02:00 male` (`Mệnh=Hợi`, `{thai_am, thien_dong, thien_luong}` in `tam_phuong_tu_chinh`, `thien_co` outside -> `DOES_NOT_APPLY`).
  - `NEAR_MISS_THIEN_DI_2_OF_4`: `1970-01-05 02:00 male` (`Mệnh=Hợi[cu_mon]`, `Tài=Mùi[thien_co]`, `Quan=Mão[thien_dong]`, `Nguyệt+Lương` outside -> `DOES_NOT_APPLY`).
  - `NEGATIVE`: `1970-01-05 04:00 male` (`0/4` stars -> `DOES_NOT_APPLY`).

---

### Ruling 2 — `OD-S6-PREFACE-BREAKERS-01` -> `MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS`
- **Governs:** `FD-01` (`combo_01` *Tử Phủ Đồng Cung*), `FD-P3-27` (`combo_27` *Cự Hỏa Kình Dương*), `W3-GATED-04-DINGGUI-01` (`dinggui-01` *Nhật Nguyệt Giáp Mệnh*), `W3-DISP-24-DINGFU_02` (`dingfu-02` *Nhật Nguyệt Giáp Tài*)
- **Recommendation:** **ADOPT Option A (Strict Separation, Zero 7-Star Fabrication)**:
  1. **Authorize non-gating auspicious amplification preface caveats** only where the primary structural clause establishes the formation without an open-set gate (`W3-DISP-24-DINGFU_02` companion `w1_tongyuan_H.txt:53` `"加吉曜不權則富"`, absent from primary `w1_dingju_C.txt:29` and `w1_gusui_G.txt:210`).
  2. **Keep ALL breaking exclusions and defining co-requisite `undefined_set` leaves strictly fail-closed `UNRESOLVED` (`WITHHELD` from `APPLIES` serving; ZERO 7-star benefic/malefic fabrication)** on **`FD-01` (`combo_01`)**, **`FD-P3-27` (`combo_27`)**, and **`W3-GATED-04-DINGGUI-01` (`dinggui-01`)**.

#### Definition-by-Definition Proof (Why `FD-01`, `FD-P3-27`, `W3-GATED-04-DINGGUI-01` MUST Stay `UNRESOLVED` / `WITHHELD`)
1. **`FD-01` (`combo_01` *Tử Phủ Đồng Cung*, `definitions.js:80-95`, digest `4fba298ee31d1716faa584568f65b85de8f70ff48fcd8f627b64996fe8c9f688`):**
   - **Primary Source:** `T1-PHU-GIAI-57` (`docs/knowledge/passages/tu-phu-dong-cung/span.txt:1-4`, LF SHA `107476e3...`, `passageDigest` `f58dc469...`):
     > `"Tử Phủ đồng cung vô Sát, Giáp nhân hưởng phúc chung thân / Cung Mệnh an tại Dần, Thân có Tử Phủ tọa thủ đồng cung không gặp Sát tinh (Kình, Đà, Không Kiếp) tất suốt đời được hưởng phúc, nhất là tuổi Giáp."`
     *(Wait — inspect `definitions.js:84-91` and `span.txt`! In `definitions.js:85`, `REVIEW_A` encodes `exclusion: { op: 'undefined_set', label: 'Sát' }` while `REVIEW_B` encodes `exclusion: null` with `readingRelation: 'UNRESOLVED_SOURCE_DISAGREEMENT'`, AND `definitions.js:187-191` encodes `FREL-01` `LIVE_PEER` with `FD-P58`!)*
   - **Empirical Evaluator Proof (`COMBO_01-POS-1` `1970-01-13 04:00 male`):** Under `SIM_ALL`, `FD-01` evaluates to **`UNRESOLVED` (`[UNDEFINED_SOURCE_SET, SOURCE_DISAGREEMENT_OPEN]`)** because `REVIEW_A = UNRESOLVED` and `REVIEW_B = APPLIES`.
   - **Why `FD-01` MUST Stay `UNRESOLVED` / `WITHHELD`:**
     - Selecting `REVIEW_B` (`exclusion: null`) as `APPLIES` would waive the explicit breaking condition `"vô Sát / không gặp Sát tinh"` in `span.txt`, serving `"suốt đời được hưởng phúc"` even on charts where heavy Sát stars co-reside in `Mệnh`!
     - Conversely, replacing `REVIEW_A`'s `{ op: 'undefined_set', label: 'Sát' }` with a closed star list (`4-Sát` vs `6-Sát`) would **mutate `FD-01`'s frozen `canonicalDefDigest` (`4fba298e...`)** in `definitions.js` (breaking `SCOPE006_DEFINITION_PROFILES` and `phase5bFormationEngineCorrectness.test.mjs`).
     - Therefore, under frozen `FD-01` (`4fba298e...`) and the prompt's hard rule (*"breaking `undefined_set` MUST remain fail-closed `UNRESOLVED`, zero 7-star fabrication!"*), **`FD-01` MUST remain fail-closed `UNRESOLVED` (`WITHHELD` from `APPLIES` serving)** in Scope-009. *(If the Owner ever wants *Tử Phủ Đồng Cung* served in a future scope, it would require a new additive `_V2` definition encoding the literal parenthetical `(Kình, Đà, Không, Kiếp)` from `span.txt`, never waiving `REVIEW_A`'s breaking exclusion on `FD-01`!)*

2. **`FD-P3-27` (`combo_27` *Cự Hỏa Kình Dương*, `catalogV1.js:143-149`, digest `a39e3b5bb621b6f1aba0df8c7deb5ebf7f5e890cfb69bc961a6ef869100e9170`):**
   - **Primary Source:** `T1-PHU-GIAI-90` (`span.txt:1-2`, LF SHA `490f5139...`): `"phùng ác diệu, ải tử đầu hà / ... cùng với nhiều sao xấu xa ác độc, tất thắt cổ hay đâm đầu xuống sông mà chết."`
   - **Empirical Evaluator Proof (`COMBO_27-POS-1` `1970-05-20 08:00 male`):** Even with `CONV-HOI-HOP-ZONE = tam_phuong_tu_chinh`, `FD-P3-27` evaluates to **`UNRESOLVED` (`[UNDEFINED_SOURCE_SET]`)** on `$.items[2]` (`operand: "nhiều sao xấu xa ác độc"`).
   - **Why `FD-P3-27` MUST Stay `UNRESOLVED` / `WITHHELD`:** `"cùng với nhiều sao xấu xa ác độc"` is an aggravating adverse co-requisite, **not** an auspicious preface ornament. Waiving it to fire `APPLIES` on `{Cự, Hỏa, Kình, Đà}` alone would over-trigger an extreme mortality-worded classical hung cách (`ải tử đầu hà`) without the source's required co-condition, while fabricating a closed malefic count/set is forbidden.

3. **`W3-GATED-04-DINGGUI-01` (`dinggui-01` *Nhật Nguyệt Giáp Mệnh*, `catalogW1Ext.js:406-495`, digest `7ea6932d27030915498f5b8f23c040cb7932e9ca157d13263d073c96b20644c0`):**
   - **Primary Source:** `w1_dingju_C.txt:35` (LF SHA `c619abb9...`):
     > `"2 紫府夾命〔命在寅申二星來夾是也不貴則大富〕日月夾命〔不坐空亡更遇本宮有吉星是也〕"`
     Companion: `w1_gusui_G.txt:115` (`"夾日夾月誰能遇"`), `w1_tongyuan_D.txt:135` (`"日月夾命夾財加吉曜不權則富"`).
   - **Empirical Evaluator Proof (`DINGGUI-01-POS-1` `1970-01-20 12:00 male`):** Evaluates to **`UNRESOLVED` (`[UNDEFINED_SOURCE_SET]`)** on `{ op: 'undefined_set', label: 'cát tinh (吉星)' }` (`catalogW1Ext.js:434-438`), and `publicFormationLifecycleFor('W3-GATED-04-DINGGUI-01')` is currently `null`.
   - **Why `W3-GATED-04-DINGGUI-01` MUST Stay `UNRESOLVED` / `WITHHELD`:** Unlike `dingfu-02` (where `w1_dingju_C.txt:29` defines the formation without `吉星`), in `dinggui-01` **primary `w1_dingju_C.txt:35` itself** explicitly defines the formation via `"不坐空亡更遇本宮有吉星是也"` (*not sitting in Không Vong AND moreover encountering auspicious stars in the target palace*). `DECISION_CONTRACT_SCOPE006_FORM_V2.md:27` and `phase5bFormationEngineCorrectness.test.mjs:306,579` explicitly lock `dinggui-01`'s `cát tinh (吉星)` as a fail-closed `UNRESOLVED` `undefined_set` forbidding any fabricated 7-star benefic list. Because `v3Runtime.js` only serves `APPLIES` / `APPLIES_UNDER_CONVENTION`, **`W3-GATED-04-DINGGUI-01` MUST remain `UNRESOLVED` / `WITHHELD`**.

4. **`W3-DISP-24-DINGFU_02` (`dingfu-02` *Nhật Nguyệt Giáp Tài*, `catalogW1Ext.js:3805-3965`, digest `923dd2c708917583a3ea3bcafb655c80c82463586b26d9755cca7cd7cce3a7c5`):**
   - **Primary Sources:** `w1_dingju_C.txt:29` (`"日月夾財〔武守命日月來夾是也財帛宮亦然〕"` — zero `加吉曜` gate!) + `w1_gusui_G.txt:210` (*Thái Vi Phú*: `"日月夾財不權則富"` — zero `加吉曜` gate!; note provenance correction from *Cốt Tủy Phú* to *Thái Vi Phú* in `w1_gusui_G.txt`!) vs companion `w1_tongyuan_H.txt:53` / `w1_tongyuan_D.txt:135-137` (`"加吉曜不權則富 / 加羊陀沖守宜僧道"`).
   - **Ruling 2 Effect:** `#S9-PREFACE-BREAKERS` confirms `w1_tongyuan_H.txt:53` `"加吉曜"` is a non-gating auspicious amplification caveat (`exclusion: null` in `catalogW1Ext.js:3842-3959`), **not** a blocking `undefined_set`. However, `dingfu-02`'s publication status remains **`CONTESTED` / `WITHHELD`** due to its active two-school `W1_QUANSHU` vs `TRUNG_CHAU` disagreement under Ruling 4 (see Ruling 4 §3 below!).

---

### Ruling 3 — `OD-S6-BARE-LOC-01` -> `MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON`
- **Governs:** `W3-PURE-06-DINGFU-03` (`dingfu-03` *Tài Lộc Giáp Mã* = **`P3:formation:tai_loc_giap_ma:1`**), `FD-P3-25` (`combo_25` *Lộc Phùng Xung Phá*)
- **Recommendation:** **ADOPT Option A (Narrow — Authorize `dingfu-03` `祿 = loc_ton` with mandatory `Hóa Lộc` competing-reading disclosure; KEEP `combo_25` `CONTESTED` / `UNRESOLVED` / `WITHHELD` with `winner: null`)**.

#### Definition-by-Definition Proof
1. **`W3-PURE-06-DINGFU-03` (`dingfu-03` *Tài Lộc Giáp Mã* = `P3:formation:tai_loc_giap_ma:1`):**
   - **Primary Source:** `w1_dingju_C.txt:30` (full LF SHA `c619abb9...`, line-span `passageDigest` `b6c4080478fe221c08497caa7393e3e2feecc6298d3a0c70ad7aa170380d045c`):
     > `"2 財祿夾馬〔馬守命武祿來夾是也逢生旺尤妙〕"`
   - **Textual & Doctrinal Justification:** Within Ming *Tử Vi Đẩu Số Toàn Thư* Roll 1 *Định Phú Cục / Định Quý Cục* (`w1_dingju_C.txt`), bare `"祿"` consistently denotes **`Lộc Tồn`** (`loc_ton`) — matching `w1_dingju_C.txt:38` `"祿馬佩印〔馬前有祿印星同宮是也〕"` already adopted under `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62`, whereas when `Hóa Lộc` is intended, the same section explicitly writes `"化祿"` (e.g., `w1_dingju_C.txt:55` `"两重華蓋〔謂祿存化祿坐命遇空刼是也〕"`).
   - **AST & Live Registration (`catalogW1.js:338-383`, `v3Inputs.js:2751-2767`, `v3Execution.js:116-121`, `v3Policy.js:191,208`):**
     - `canonicalDefDigest = 838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8`.
     - Pure natal geometry (`and(stars_in_zone('menh',['thien_ma']), flank_split('menh',['vu_khuc','loc_ton']))`, `exclusion: null`, zero D-3 Tứ Hóa dependency).
     - **Already registered** in `v3-release.v1.json` as the **sole remaining `WITHHELD` `P3:formation:*` unit** (`P3:formation:tai_loc_giap_ma:1`, held solely on `AI_NO_DECISION` for bare `祿`).
   - **Candidate Disk Pins:** Live `p3-formations-a2/tai-loc-giap-ma/candidate.authored.json` (`620868a0...`) + pre-authored v2 prose in `formation-completion-2026-12/candidates/tai-loc-giap-ma/candidate.authored.json` (`36355fdf...`), `witnesses.engine-cast.json` (`a03f8442...`).
   - **Mandatory Vietnamese Disclosure Clause (`dingfu-03`):**
     > `"Chữ 'Lộc' đơn trong chú giải Định Phú Cục ('Mã thủ Mệnh, Vũ Lộc lai giáp thị dã') được giải định theo Lộc Tồn (phù hợp hệ thuật ngữ Định Phú / Định Quý Cục khi đối chiếu với các mục ghi tách bạch 'Lộc Tồn Hóa Lộc'); trường hợp giáp Vũ Khúc và sao mang Hóa Lộc nhưng không có Lộc Tồn giáp ở cung đối diện là cách đọc khác hệ phái chưa áp dụng trong mục này. Vế 'phùng Sinh Vượng vưu diệu' là lời gia tăng mức độ cát lợi, không phải điều kiện loại trừ."`
   - **Witnesses (`dingfu-03`):**
     - `POSITIVE`: `1970-01-13 10:00 male` (`DINGFU-03-POS-1`: `Mệnh=Hợi[thai_duong,thien_ma]`, flanked by `Tý[vu_khuc]` and `Tuất[loc_ton]` -> `APPLIES`).
     - `NEAR_MISS_HOA_LOC_FLANK_SEPARATION` (**exact verified `ENGINE_CAST` witness separating `Hóa Lộc` from `Lộc Tồn`**): **`1973-02-08 06:00 male`** (Quý Sửu year: `Mệnh=Hợi[thien_ma]`, `Tý` has `[vu_khuc, loc_ton]` co-resident on one side while `Tuất` has `[pha_quan, hoa_loc]` on the other side — so `{vu_khuc, hoa_loc}` flanks `Mệnh` across `Tý/Tuất`, whereas `{vu_khuc, loc_ton}` does **not** split across both sides -> **`DOES_NOT_APPLY`**!).
     - `NEAR_MISS_BASE`: `1970-01-05 02:00 male` (`Mệnh=Hợi[thien_ma]` without `vu_khuc + loc_ton` flank -> `DOES_NOT_APPLY`).
     - `NEGATIVE`: `1970-01-05 00:00 male` (`Mệnh=Tý`, `thien_ma` absent -> `DOES_NOT_APPLY`).

2. **`FD-P3-25` (`combo_25` *Lộc Phùng Xung Phá*, `catalogV1.js:119-141`, digest `52d2880934f88ea43898294e74f4f9ced2a6ae1a74ec714ed02442c67a2a0c40`):**
   - **Primary Source:** `T1-PHU-GIAI-107` (`docs/knowledge/passages/loc-phung-xung-pha/span.txt:1-2`, LF SHA `ee40c19f...`, `passageDigest` `dde88f71...`):
     > `"Lộc phùng xung Phá, cát dã thành hung / Cung Mệnh có Lộc tọa thủ, gặp Phá xung chiếu, hay có Phá tọa thủ gặp Lộc xung chiếu, trước giàu sau nghèo, trong cát có hung."`
   - **Why `FD-P3-25` MUST Stay `CONTESTED` / `UNRESOLVED` (`WITHHELD`, `winner: null`):**
     - Unlike Ming `w1_dingju_C.txt`, *Tân Biên* uses bare `"Lộc"` ambiguously across `Lộc Tồn` and `Hóa Lộc` (cf. `19.2.25` *Khoa Minh Lộc Ám* vs `phu-giai/108` *Ám Lộc*).
     - `FD-P3-25` explicitly encodes **two** competing readings (`R-LOC-TON` and `R-HOA-LOC`) under `readingRelation: 'UNRESOLVED_SOURCE_DISAGREEMENT'`, and `AUTHORITY_V2.scope-006.json:25` explicitly excludes `combo_25` from the 38-formation ceiling as `CONTESTED / UNRESOLVED`.
     - Verified divergence on disk:
       - On `COMBO_25-POS-1` (`1970-01-13 00:00 male`): `R-LOC-TON = APPLIES`, `R-HOA-LOC = DOES_NOT_APPLY` -> **`UNRESOLVED` (`SOURCE_DISAGREEMENT_OPEN`)**.
       - On **`1970-01-23 22:00 male`** (verified `ENGINE_CAST` mirror witness): `R-LOC-TON = DOES_NOT_APPLY`, `R-HOA-LOC = APPLIES` -> **`UNRESOLVED` (`SOURCE_DISAGREEMENT_OPEN`)**.
     - Dropping either reading would manufacture false consensus (`winner !== null`). Keep `FD-P3-25` **`CONTESTED` / `UNRESOLVED` / `WITHHELD`**.

---

### Ruling 4 — `OD-S6-MULTI-SCHOOL-CONTESTED-01` -> `MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED`
- **Governs:** `W3-GATED-01-COMBO_15` (`combo_15`), `W3-DISP-23-DINGGUI_25` (`dinggui-25`), `W3-DISP-24-DINGFU_02` (`dingfu-02`), `FD-V05A` (`combo_05`), `FD-V11A` (`combo_11`), `FD-V38B` (`combo_38`)
- **Recommendation:** **ADOPT Option A (Bounded Multi-School Disclosure & `S6-D2P3-EXT` Variant Tie-Break, `winner: null`, `netting: false`) for the 5 single-profile / intra-Tân-Biên variant definitions (`combo_15`, `dinggui-25`, `combo_11`, and — gated on `NEON-P13-04` VCD `Mệnh` occupancy support — `combo_05` & `combo_38`), while KEEPING `W3-DISP-24-DINGFU_02` (`dingfu-02`) `CONTESTED` / `WITHHELD` (`winner: null`) so `TRUNG_CHAU` is never silently overridden.**

#### Detailed Analysis of All 6 Definitions Under Ruling 4

1. **`W3-GATED-01-COMBO_15` (`combo_15` *Thạch Trung Ẩn Ngọc*, `catalogW1Ext.js:56-165`, digest `177824e88fa6a2cdda0eb4faf9a56f504e7cc9a7d07efbb14e18afd9c378cd98`) — ADOPT (`P3:formation:thach_trung_an_ngoc:1`):**
   - **Primary Sources:** `w1_shisi_A.txt:90-92` (LF SHA `3e08bbca...`, `"巨門子午科祿權，石中隱玉福興隆 / 巨門子午宮安命化權祿科是也..."`) + `w1_tongyuan_E.txt:77` (LF SHA `1606e4e2...`, `"石中隱玉格：巨門在子午宮坐命身遇科權祿是也更得福德宮吉星拱照主富貴雙全丙戊生人主困"`).
   - **AST Status (`NEON-P5C-04` ALREADY IMPLEMENTED):** `Mệnh` and `Thân` disjuncts are cleanly aligned (`branch(menh,[Tý,Ngọ]) & cu_mon@menh & tu_hoa([hoa_khoa,hoa_quyen,hoa_loc]@menh.tam_hop)` OR `branch(than,[Tý,Ngọ]) & cu_mon@than & tu_hoa([hoa_khoa,hoa_quyen,hoa_loc]@than.tam_hop)`), unsourced `[Kình,Đà,Hỏa,Linh]+Kỵ` exclusion removed, `birth_stem exclude ['Bính','Mậu']` encoded, `conflictHold.disputed: false`.
   - **Mandatory Runtime Guard:** Enforce `requireAnchorPalaceMatch: 'THACH_TRUNG_AN_NGOC_MENH'` (`menh.branchId ∈ {1,7}` and `cu_mon ∈ menh` and `Khoa|Quyền|Lộc` in `menh.tam_hop` with `stem ∉ {Bính, Mậu}`) on `P3:formation:thach_trung_an_ngoc:1` (`anchorPalaceId: 'menh'`), so `Thân`-only charts (`1970-03-27 18:00 male`, `Mệnh=Ngọ` without `Cự Môn`, `Thân=Thiên Di@Tý[cu_mon]`) never mis-attach to `menh`.
   - **Mandatory Disclosure:** Disclose `w1_shisi_A:90-92` (`Mệnh` + `Khoa/Lộc` emphasis) vs `w1_tongyuan_E:77` (`Mệnh/Thân` + `Khoa/Quyền/Lộc` + `"Bính Mậu sinh nhân chủ khốn"` exclusion + `"Phúc Đức cung cát tinh củng chiếu"` non-gating grade), plus fail-closed `UNRESOLVED` on disputed `Canh/Tân/Nhâm` Tứ Hóa stems when decisive.
   - **Verified Witnesses:** `POS` `1970-03-05 16:00 male` (`APPLIES`); `NEAR_MISS_BINH_MAU` `1976-02-05 04:00 male` (Bính Thìn stem -> `DOES_NOT_APPLY`); `NEAR_MISS_THAN_ONLY` `1970-03-27 18:00 male` (`Thân=Thiên Di@Tý[cu_mon]` -> `DOES_NOT_APPLY` on `menh` unit); `UNRESOLVED_D3_STEM` **`1972-02-23 08:00 male`** (Nhâm Tý year -> `UNRESOLVED` `[D3_PROFILE_DISAGREEMENT]`); `NEG` `1970-01-05 00:00 male` (`DOES_NOT_APPLY`).

2. **`W3-DISP-23-DINGGUI_25` (`dinggui-25` *Minh Lộc Ám Lộc* [Ming W1 3-branch], `catalogW1Ext.js:3705-3803`, digest `3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674`) — ADOPT (`P3:formation:minh_loc_am_loc_w1:1`):**
   - **Primary Sources:** `w1_gusui_G.txt:118-119` (LF SHA `d64f9840...`, `"明祿暗祿，錦上添花"` + commentary naming Ất生人 Lộc Tồn + Thiên Cơ Hóa Lộc at Mão), `w1_dingju_C.txt:49` (`"明祿暗祿〔命有化祿暗合祿存是也〕"`), `w1_shisi_A.txt:13`.
   - **AST Status (`NEON-P5C-01` ALREADY IMPLEMENTED):** Single profile `W1_QUANSHU` encoding all 3 Ming W1 branches (`loc_ton@menh & hoa_loc@nhi_hop` OR `hoa_loc@menh & loc_ton@nhi_hop` OR `loc_ton@menh & thien_co_hoa_loc@menh`), using 5-profile unanimous `hoa_loc` (which is `10/10` stems unanimous across all 5 D-3 tables, becoming `UNRESOLVED` only on `calendarBoundaryUncertain`).
   - **Mandatory Non-Netting Co-Serving & Naming Requirement:**
     - Released *Tân Biên* `FD-P3-33` (`P3:formation:am_loc:1`, `v3Content.js:730`) already uses `formationName: "Minh Lộc Ám Lộc"` on `loc_ton | menh`! To prevent duplicate identical card titles when both `FD-P3-33` (`nhị hợp` branch 1) and `W3-DISP-23-DINGGUI_25` (`nhị hợp` branches 1–2 + `Ất-Mão` co-resident branch 3) fire on `loc_ton | menh` (e.g. `DINGGUI-25-POS-1` `1970-01-13 04:00 male`), `P3:formation:minh_loc_am_loc_w1:1` MUST use a distinct public `formationName` (e.g. **`"Minh Lộc Ám Lộc (Định Quý Cục)"`**) and disclose non-netting coexistence (`SHOWN_TOGETHER`, `netting: false`) both with *Tân Biên* `Ám Lộc` (`phu-giai/108`) and with *Lưỡng Trùng Hoa Cái* (`P3:formation:luong_trung_hoa_cai:1`, `w1_dingju_C.txt:55`) when `Không/Kiếp` co-resides on the `Ất-Mão` branch!
     - Also note `OD-UX-01` occupancy on Branch 2 (`hoa_loc@menh & loc_ton@nhi_hop`): when `loc_ton` is at `nhi_hop` (NOT in `menh`), selecting `loc_ton|menh` has `starInPalace === false`, whereas selecting the resident `hoa_loc` star (or `hoa_loc` if present as a star token — note `hoa_loc` IS a star token in `chart.palaces[].stars` in B3's chart engine, as used by `quyen_loc_sinh_phung:1`!) has `starInPalace === true` if `'hoa_loc'` is included in `P3_FORMATION_PEER_STARS['P3:formation:minh_loc_am_loc_w1:1'] = ['loc_ton', 'hoa_loc']` (`cohostStarIds: ['hoa_loc']`).
   - **Verified Witnesses:** `POS_NHI_HOP` `1970-01-13 04:00 male` (`APPLIES`); `POS_AT_MAO_W1_ONLY` **`1975-02-13 22:00 male`** (Ất Mão year, `Mệnh=Mão[thien_co, loc_ton]` -> `W3-DISP-23-DINGGUI_25 = APPLIES` while *Tân Biên* `FD-P3-33 = DOES_NOT_APPLY`!); `NEAR_MISS` `1970-01-05 06:00 male` (`DOES_NOT_APPLY`); `UNRESOLVED` `calendarBoundaryUncertain: true` -> `UNRESOLVED` (`LUNAR_YEAR_BOUNDARY_UNCERTAIN`).

3. **`W3-DISP-24-DINGFU_02` (`dingfu-02` *Nhật Nguyệt Giáp Tài*, `catalogW1Ext.js:3805-3965`, digest `923dd2c708917583a3ea3bcafb655c80c82463586b26d9755cca7cd7cce3a7c5`) — KEEP `CONTESTED` / `WITHHELD` (`winner: null`):**
   - **Empirical Code & Geometry Proof (Critical Defect Prevented):**
     - `W3-DISP-24-DINGFU_02` defines **two** active `schoolProfiles`: `W1_QUANSHU` (`vu_khuc` at `menh|tai_bach` flanked by Sun & Moon, OR `thien_phu` at `tai_bach=Mùi` flanked by Sun & Moon) and `TRUNG_CHAU` (`thien_phu` at `tai_bach=Mùi` flanked by Sun & Moon **only**).
     - On `DINGFU-02-POS-1` (`1970-01-20 04:00 male`, `Mệnh=Hợi[tu_vi,that_sat]`, `Tài Bạch=Mùi[tham_lang,vu_khuc]`), `evaluateScope006FormationReadiness` (`scope006FormationReadiness.js:1616`) returns **`CONTESTED` (`[SCHOOL_PROFILE_DISAGREEMENT]`)** (`W1_QUANSHU: "APPLIES"`, `TRUNG_CHAU: "DOES_NOT_APPLY"`). In `v3Runtime.js`, a `CONTESTED` result is **never** served as `APPLIES` — instead it marks the cell `undetermined: true` / `not_evaluable`!
     - Conversely, on the **only** charts where `W1_QUANSHU` and `TRUNG_CHAU` agree (`APPLIES` on `1970-01-08 04:00 male`: `Mệnh=Hợi[thien_tuong]`, `Tài Bạch=Mùi[thien_phu]`), **`vu_khuc` sits at `Tỵ [Thiên Di]` — absent from BOTH `menh` and `tai_bach`**, whereas `candidates/nhat-nguyet-giap-tai/candidate.authored.json` anchors `hostStarId: "vu_khuc", functionPalaceId: "menh"`!
     - Forcing `schoolProfileId: 'W1_QUANSHU'` to serve `APPLIES` on the `Vũ Khúc` route would silently override `TRUNG_CHAU` (`DOES_NOT_APPLY`), manufacturing a school winner in violation of `winner: null`.
   - **Disposition:** **KEEP `CONTESTED` / `WITHHELD`** under Scope-009 (`winner: null`). Do **not** register `dingfu-02` in `v3Inputs.js`/`v3-release.v1.json` until multi-school `CONTESTED` public DTO rendering is designed or the Owner explicitly selects a single school.

4. **`FD-V11A` (`combo_11` *Thất Sát Triều Đẩu*, `catalogV2.js:68-95`, digest `b69defc831ef6cf5b6788b77fc392468f65c2f43dc05baf547aa546c81f0198e`) — ADOPT (`P3:formation:that_sat_trieu_dau:1` [+ optional `quan_loc` sibling `that_sat_trieu_dau_quan_loc:1`]):**
   - **Primary Sources:** *Tân Biên* `19.2.8 + 19.5` (`docs/knowledge/passages/that-sat-trieu-dau/span.txt`, LF SHA `10854d5d...`, `passageDigest` `d12a6735...`: `"Cung Mệnh hay Quan Lộc an tại Dần, Thân có Sát tọa thủ và có Tử, Phủ (đồng cung) xung chiếu"`) + Ming W1 contrast disclosed (`w1_shisi_A.txt:71-73`, `w1_gusui_G.txt:165`: 4 branches `Dần/Thân/Tý/Ngọ` + 4-Sát breaker).
   - **Tie-Break Justification (`FD-V11A` vs `FD-V11B`):** `FD-V11A` and `FD-V11B` have **identical AST conditions and qualifiers** (`Q-19.5 DIMINISHES`, identical to already-released Category-B `FD-P3-06` *Minh Châu Xuất Hải* and `FD-04` *Nguyệt Lãng Thiên Môn*). Selecting `FD-V11A` manufactures zero semantic preference (`winner: null` across *Tân Biên* `Dần/Thân` vs Ming W1 `Dần/Thân/Tý/Ngọ` disclosed in prose).
   - **Occupancy & Anchor Guard:** `that_sat` physically resides in `menh` (or `quan_loc`) on 100% of matching charts (`OD-UX-01` satisfied natively!). Must enforce `requireAnchorPalaceMatch: 'THAT_SAT_TRIEU_DAU_MENH'` (`menh.branchId ∈ {3,9}` & `that_sat ∈ menh`, rejecting `Quan Lộc`-only chart `1970-02-18 20:00 male` where `Mệnh=Thìn[tham_lang]`, `Quan=Thân[that_sat]`; if a second unit `P3:formation:that_sat_trieu_dau_quan_loc:1` is also registered following `minh_chau_xuat_hai_quan_loc:1`, guard it with `THAT_SAT_TRIEU_DAU_QUAN_LOC`).
   - **Mandatory Disclosure:** Disclose (a) *Tân Biên* `19.2.8` `Dần/Thân` (`Mệnh/Quan Lộc`) vs Ming *Toàn Thư* `Dần/Thân/Tý/Ngọ` 4-branch scope (`winner: null`), (b) `19.5 Phụ luận` `Q-19.5` (`xa lánh Tuần, Triệt, Sát tinh, Bại tinh`) as a non-gating diminishing caveat (`phaCach: "QUALIFIER_HELD"`, `KQL` non-gating reinforcement), and (c) Ming W1 4-Sát adverse warning without netting.

5. **`FD-V05A` (`combo_05` *Nhật Nguyệt Tịnh Minh*, `catalogV2.js:35-66`, digest `1426bc310accbdc34912eb4270187b99257ee333efa421c0a61f8792b3af8fed`) & `FD-V38B` (`combo_38` *Nhật Nguyệt Đồng Lâm*, `catalogV2.js:126-162`, digest `531814c1ffe276054d73d36086634d9d5348a225a520adea70f6cbbfefa4e17a`) — ADOPT `MỆNH` UNITS ONLY IF `NEON-P13-04` (`SEC-03` VCD `MỆNH` ANCHOR EXTENSION + `requireAnchorPalaceMatch`) IS LANDED (`quan_loc` BRANCH MUST STAY `WITHHELD`):**
   - **Primary Sources & Tie-Break Proofs:**
     - **`FD-V05A` (*Nhật Nguyệt Tịnh Minh*):** *Tân Biên* `19.2.15 + 19.5` (`docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt`, LF SHA `af22bf28...`, `passageDigest` `9a25d0c9...`). `FD-V05A` and `FD-V05B` share identical ASTs; `PROOF-09` proves the literal `Sửu` disjunct (`Nhật@Tý + Nguyệt@Hợi`) is `0/12` geometrically impossible (when `Nhật` is at `Tý`, `Nguyệt` is at `Dần`, never `Hợi`), leaving the `Mùi` disjunct (`Nhật@Mão [M/V] + Nguyệt@Hợi [M] hợp chiếu`) as the `1/12` active chart family, contrasted in prose against Ming W1 `w1_shisi_A.txt:37-42` (`Tý/Ngọ/Thìn/Tuất` vs `Sửu/Mùi`).
     - **`FD-V38B` (*Nhật Nguyệt Đồng Lâm*):** *Tân Biên* `19.2.14 + 19.5` (`docs/knowledge/passages/nhat-nguyet-dong-lam/span.txt`, LF SHA `b964ea2b...`, `passageDigest` `772523f5...`). `FD-V38A`'s literal `Sửu` disjunct copies the same `0/12` `Nhật@Tý + Nguyệt@Hợi` corruption (`PROOF-09`), whereas `FD-V38B` encodes the symmetric `Sửu/Mùi` co-resident opposition (`Mệnh/Quan @ Mùi` with `Nhật+Nguyệt @ Sửu xung chiếu`, OR `Mệnh/Quan @ Sửu` with `Nhật+Nguyệt @ Mùi xung chiếu`, `14,976/518,400` charts), contrasted in prose against Ming W1 `w1_shisi_A.txt:38,42` (where `Nhật+Nguyệt` co-reside *inside* `Mệnh @ Sửu/Mùi` and turn adverse `"tam phương vô cát phản vi bất mỹ"` without auspicious stars!).
   - **CRITICAL `OD-UX-01` / `SEC-03` RUNTIME DISCOVERY (MUST NOT BE MISSED):**
     1. **100% VCD Target Palace:** Whenever `Nhật@Mão + Nguyệt@Hợi` (`FD-V05A` @ `Mùi`) or `Nhật+Nguyệt @ Sửu|Mùi` (`FD-V38B` @ opposite `Mùi|Sửu`), `Tử Vi` sits at `Thìn` or `Tuất`, so the target palace (`Mùi` for `FD-V05A`; opposite `Mùi`/`Sửu` for `FD-V38B`) contains **ZERO `chinh_tinh` (100% Vô Chính Diệu `VCD`)**, and **neither `thai_duong` nor `thai_am` resides in the target palace**!
     2. **Cross-Palace Misfire Trap on `FD-V05A`:** On a chart where **`Mệnh = Mão [thai_duong, thien_luong]`** and **`Quan Lộc = Mùi [VCD]`** (`Tài = Hợi [thai_am]`), `thai_duong` **is** seated in `Mệnh` (`starInPalace === true`), and `FD-V05A` evaluates to `APPLIES` via its `quan_loc` anchor! Without `requireAnchorPalaceMatch: 'NHAT_NGUYET_TINH_MINH_MENH'` (`menh.branchId === 8`), `v3Execution.js` would **falsely attach a `Quan Lộc` formation onto `Mệnh = Mão`**!
     3. **`0/518,400` Silent Dead-Code Trap Without `SEC-03` Extension:** Once `requireAnchorPalaceMatch` properly restricts `P3:formation:nhat_nguyet_tinh_minh:1` to `menh.branchId === 8` (`Mùi`) and `P3:formation:nhat_nguyet_dong_lam:1` to `menh.branchId ∈ {2,8}` with `thai_duong + thai_am` at the opposite palace (`8` or `2`), `starInPalace` for `thai_duong|menh` is **`false` on 100% of true `Mệnh` charts**! In `v3Runtime.js:87-92,469-473` (`SEC-03`), non-resident VCD `Mệnh` evaluation is gated by `P3_FLANKING_MENH_ANCHOR_STARS`. Therefore:
        - Neon **MUST** register `'P3:formation:nhat_nguyet_tinh_minh:1': 'thai_duong'` and `'P3:formation:nhat_nguyet_dong_lam:1': 'thai_duong'` in `v3Runtime.js`'s VCD `Mệnh` non-resident anchor map (renaming/extending `P3_FLANKING_MENH_ANCHOR_STARS` / `authorizedVcdFlankingMenhStars()` in lockstep with `SEC-03`: strictly `palaceId === 'menh'` + `isVcdMenh === true` + canonical `hostStarId === 'thai_duong'`), **OR** keep `FD-V05A` and `FD-V38B` `WITHHELD` if `SEC-03` is kept flanking-only.
        - Because `SEC-03` (`v3Runtime.js:469`) explicitly forbids bypassing occupancy on non-`Mệnh` palaces (*"never evaluate non-formation or non-Mệnh records when starId is absent"*), **`quan_loc` units for `FD-V05A` and `FD-V38B` MUST remain `WITHHELD`** (and `Mệnh`-unit `sourceDisclosureVi` must state that `Quan Lộc` VCD anchor evaluation is withheld from star-click serving under `OD-UX-01`/`SEC-03`).

---

### Ruling 5 — `OD-S6-COMBO19-ANCHOR-01` -> `MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR`
- **Governs:** `FD-P3-19` (`combo_19` *Lộc Mã Giao Trì*)
- **Recommendation:** **ADOPT Option A (Narrow)** — authorize bounded `target: "menh"` (`thien_ma @ menh` AND `loc_ton @ menh.opposite`, `P3:formation:loc_ma_giao_tri:1`) under `MDC-SCOPE006-FORM/2#{S6-D2P3-EXT,S6-D2P8-OPS}` + `MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR`, with mandatory `T1-Q3-MA-1-27` (`3.30. Thiên Mã`) palace-omission disclosure and non-netting companion-breaker disclosure.

#### Primary-Source & Lifecycle Proof
- **Primary Sources:**
  - `T1-PHU-GIAI-42` (`docs/knowledge/passages/loc-ma-giao-tri/span.txt:1`, LF SHA `8ee08303...`, `passageDigest` `b9db6f04...`):
    > `"- Lộc Tồn xung chiếu (Lộc, Mã giao trì - Lộc, Mã gặp nhau): mau mắn, vui vẻ, mọi sự hành thông, tài, quan song mỹ."`
  - Committed full section `T1-Q3-MA-1-27` (`docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt:1-27`, LF SHA `0c12cce3...`):
    - Line 6 names `Cung Mệnh Thân` explicitly (`"- Cung Mệnh Thân đã có Mã tọa thủ (Dịch Mã) là người đa tài."`), while sub-bullets `:12-27` omit the palace name.
    - Lines 12–13 contrast co-resident `Lộc Tồn` as a **separate** pattern (*Chiết Tiễn Mã — bẻ roi đánh ngựa*, **not** `FD-P3-19`).
    - Lines 21–27 record companion adverse Mã patterns: *Phù Thi Mã* (`:21-22`, `Thiên Hình đồng cung`), *Chiết Túc Mã* (`:23-24`, `Đà La đồng cung hay xung chiếu` — **`0/518,400` geometrically impossible** when `Lộc Tồn` opposes `Thiên Mã`, since `Đà La` is always `Lộc Tồn - 1`, never `+0` or `+6`!), *Cùng Đồ Mã* (`:25-26`, `Tuyệt đồng cung hay tọa thủ tại Hợi`), and *Tử Mã* (`:27`, `Tuần, Triệt án ngữ`, tracked dynamically in `lifecycleEngine.js` as `PHA_CACH` on `1974-02-15 12:00`, verified in `phase10fFormationLifecycle.test.mjs:159-165`!).
- **AST & Candidate Pins (`catalogV1.js:108-117`):** `canonicalDefDigest = d41d3beeb94e4f0a4d9afbae682d91bf2a617a9dd5b42e578c2855ddf3a15212`; `candidates/loc-ma-giao-tri/candidate.authored.json` (`31767aad...`), `witnesses.engine-cast.json` (`dd61107b...`).
- **Mandatory Vietnamese Disclosure Clause (`FD-P3-19`):**
  > `"Trong mục '3.30. Thiên Mã' (Tử Vi Đẩu Số Tân Biên), câu 'Lộc Tồn xung chiếu (Lộc, Mã giao trì)' là ý con không ghi lặp lại tên cung chức năng (sau câu mở mục nêu cung Mệnh Thân); bản giải đoán này neo có giới hạn tại cung Mệnh (Thiên Mã thủ Mệnh ở Tứ Sinh Dần/Thân/Tỵ/Hợi, Lộc Tồn xung chiếu tại Thiên Di), nên khi không khớp chỉ có nghĩa là cấu hình neo tại cung Mệnh không hiện diện. Trường hợp Lộc Tồn đồng cung Thiên Mã (Chiết Tiễn Mã) hoặc Hóa Lộc hội Mã là cách đọc tách biệt; các thế biến/phá cùng mục 3.30 như Tử Mã (gặp Tuần, Triệt án ngữ), Phù Thi Mã (gặp Thiên Hình đồng cung) và Cùng Đồ Mã (gặp Tuyệt hay cư Hợi) được giữ đối chiếu độc lập, không tự động bù trừ cát hung."`
- **Verified Witnesses:** `POS` `1970-01-03 18:00 male` (`Mệnh=Thân[that_sat,thien_ma]`, `Thiên Di=Dần[tu_vi,thien_phu,loc_ton]` -> `APPLIES`); `POS_WITH_TU_MA_BREAKER` `1974-02-15 12:00 male` (`APPLIES` + dynamic lifecycle `breaker: MATCH` -> public `phaCach: "QUALIFIER_HELD"`); `NEAR_MISS_MA_WITHOUT_LOC_OPP` `1970-01-05 02:00 male` (`Mệnh=Hợi[thien_ma]` without `loc_ton` at `Tỵ` -> `DOES_NOT_APPLY`); `NEG` `1970-01-05 00:00 male` (`DOES_NOT_APPLY`).

---

## 5. Reconciliation of `NEON-P5C-01..05` Against Live `78bac5be` & Exact Phase 13 Neon Prerequisites

### 5.1 Live Audit of Historical `NEON-P5C-01..05` (`OWNER_DECISION_DELTA_PHASE5C.md:36-74`)
1. **`NEON-P5C-01` (`leaves.js` `BLOCKED_OPERAND:tu_hoa` fix):** **ALREADY LANDED on `78bac5be`** (`leaves.js` & `scope006FormationReadiness.js` handle `tu_hoa` slots fail-closed when D-3 is inactive and via 5-profile unanimity when active).
2. **`NEON-P5C-02` (`scope006FormationReadiness.js` `QUALIFIER_UNRESOLVED` on `Q-19.5`):** **PARTIALLY LANDED (Category-B only)** — `NON_GATING_Q195_CATEGORY_B_IDS` (`scope006FormationReadiness.js:105-108`) currently allowlists **only** `FD-P3-06` and `FD-04`, and `phase5bFormationEngineCorrectness.test.mjs:658-663` **explicitly asserts** that `FD-V38B` still returns `UNRESOLVED` (`QUALIFIER_UNRESOLVED`) under `SIM_ALL_SCOPE006`!
   - **Required Phase 13 Action (`NEON-P13-02`):** Add a **separate Scope-009 simulated gate flag** `s9MultiSchoolContested: true` in `ALLOWED_SIM_GATE_KEYS` (`scope006FormationReadiness.js:158-174`) and `NON_GATING_Q195_SCOPE009_IDS = new Set(['FD-V05A', 'FD-V11A', 'FD-V38B'])` so `SIM_ALL_SCOPE006` (without `s9MultiSchoolContested`) **preserves 100% backward compatibility** with `phase5bFormationEngineCorrectness.test.mjs:658-663`, while Scope-009 authorized execution in `v3Execution.js` passes `s9MultiSchoolContested: true`!
3. **`NEON-P5C-03` (`dingfu-02` `anchors: ['menh', 'tai_bach']`):** **ALREADY LANDED on `78bac5be`** (`catalogW1Ext.js:3823-3826`), and `dingfu-02` stays `CONTESTED`/`WITHHELD` as proven above.
4. **`NEON-P5C-04` (`combo_15` `Mệnh`/`Thân` alignment + unsourced exclusion strip + `Bính/Mậu` exclusion):** **ALREADY LANDED on `78bac5be`** (`catalogW1Ext.js:56-165`, digest `177824e8...`).
5. **`NEON-P5C-05` (Witness regeneration & digest synchronization across candidate packages):** **STILL REQUIRED for the 8 unlockable Scope-009 candidates** (`NEON-P13-06` below).

### 5.2 Exact Phase 13 Neon Runtime, Authority & Test Prerequisites (`NEON-P13-01..07`)
- **`NEON-P13-01` (`AUTHORITY_V2` Scope-009 & Contract Wiring):**
  1. Register `OWNER-DELEGATION-2026-12-30` in `delegatedDecision.js:31` (**and update `backend/test/domainContractsDelegated.test.mjs:103`**, which currently asserts `DELEGATION_INSTRUCTIONS.length === 4` against `5` entries on `78bac5be`, updating it to `6` with exact assertions for `2026-12-29` and `2026-12-30`).
  2. Add `SCOPE009_FORM_DECISION_SPEC` and contract `MDC-SCOPE009-FORM/1` (`5` `#S9-*` keys) to `contracts.js`, `STAGED_KEYS` / `SCOPE009_STAGED_KEYS` in `d245Contracts.js:60-72`, and `'MDC-SCOPE009-FORM/1#'` to `V2_LANE_PREFIXES` in `v3Execution.js:441`.
  3. Add additive `SCOPE009_DEFINITION_PROFILES` and `isScope009FormationAuthorized(definition, authority, ctx)` in `d2FormationAuthority.js` (keeping `SCOPE006_DEFINITION_PROFILES` at `29` and `isScope006CapabilityAuthorized` returning `false` on Category-C!).
  4. Pin `AUTHORITY_V2.scope-009.json` in `authorityV2.js` (`V2_SCOPE_EXTENSIONS`) and `v3Inputs.js` (`V3_V2_SCOPE_EXTENSIONS`), append `SCOPE009-FORM.ai-delegated.v2.json` LF SHA-256 to `adoptionPins.v2.json`, and update extension-list length assertions in `domainAuthorityV2ScopeExtension.test.mjs:46-55` and `d2d4d7AdoptionReadiness.test.mjs:75-84`.
  5. **Two-PR Trusted-Base Rule:** PR 1 lands `AUTHORITY_V2.scope-009.json` + `SCOPE009-FORM.ai-delegated.v2.json` + `adoptionPins.v2.json` (inert while `V3_DOMAIN_AUTHORITY_V2_BASE` stays `a4d1dd919f99771bd0484d9f01517e79edc9de9e`); PR 2 bumps `V3_DOMAIN_AUTHORITY_V2_BASE` in `v3Inputs.js:3566` to PR 1's merged `main` commit SHA and activates the reviewed Scope-009 units in `v3-release.v1.json`.
- **`NEON-P13-02` (`v3Execution.js` `d2p5ConventionAssignment` & `s9MultiSchoolContested` Wiring):**
  - Look at `v3Execution.js:601-611`: `authorizedGates` currently **omits** `d2p5ConventionAssignment`! When `reqSuf.has('S6-D2P5-HOIHOP') && active.has('MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP') && active.has('MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC')`, `authorizedGates` MUST pass `d2p5ConventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' }` (and `s9MultiSchoolContested: true` when `#S9-MULTI-SCHOOL-CONTESTED` is active).
  - Add `TIER_3_SCOPE009_TB` / `TIER_3_SCOPE009_W1` / `TIER_3_SCOPE009_W1EXT` (or `scope: 'SCOPE009'` branch calling `isScope009FormationAuthorized`) in `v3Execution.js`, including updating `P3:formation:tai_loc_giap_ma:1` from `TIER_2_W1_PURE` (`v3Execution.js:116-121`, which currently blocks `AI_NO_DECISION` via `isD2P3Tier1Allowed`) to Scope-009 authority-gated execution (`MDC-D2/1#{D2-STRUCT,D2-DIGEST,D2-UNIT}` + `MDC-SCOPE006-FORM/2#{S6-D2P3-EXT,S6-D2P8-OPS}` + `MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON`).
- **`NEON-P13-03` (`requireAnchorPalaceMatch` Guards in `v3Execution.js:633-656`):**
  - Add explicit palace-branch match guards for multi-anchor formations so a secondary-anchor match (`Thân` on `combo_15`; `Quan Lộc` on `combo_11`, `combo_05`, `combo_38`) **never** mis-attaches to `menh`:
    - `THACH_TRUNG_AN_NGOC_MENH` (`combo_15`: `menh.branchId ∈ {1,7}` & `cu_mon ∈ menh` & unanimous `[hoa_khoa,hoa_quyen,hoa_loc]` in `menh.tam_hop` & `stem ∉ {Bính,Mậu}`)
    - `THAT_SAT_TRIEU_DAU_MENH` / `_QUAN_LOC` (`combo_11`: `anchor.branchId ∈ {3,9}` & `that_sat ∈ anchor` & `tu_vi,thien_phu ∈ opposite`)
    - `NHAT_NGUYET_TINH_MINH_MENH` (`combo_05`: `menh.branchId === 8` [Mùi] & `thai_duong@Mão(4)` & `thai_am@Hợi(12)`)
    - `NHAT_NGUYET_DONG_LAM_MENH` (`combo_38`: `(menh.branchId === 8 && thai_duong@2 && thai_am@2) || (menh.branchId === 2 && thai_duong@8 && thai_am@8)`)
- **`NEON-P13-04` (`SEC-03` VCD `Mệnh` Non-Resident Anchor Extension for `FD-V05A` & `FD-V38B`):**
  - Extend `P3_FLANKING_MENH_ANCHOR_STARS` (`v3Runtime.js:87-92`) with `'P3:formation:nhat_nguyet_tinh_minh:1': 'thai_duong'` and `'P3:formation:nhat_nguyet_dong_lam:1': 'thai_duong'` (strictly VCD `menh` only; zero non-`menh` bypass) and verify frontend VCD `Mệnh` formation query parity (`authorizedVcdFlankingMenhStars()`). Without this, `FD-V05A` and `FD-V38B` would serve on `0/518,400` charts and must stay `WITHHELD`.
- **`NEON-P13-05` (`formationLifecycleMetadata.js` Completeness):**
  - `publicFormationLifecycleFor('W3-GATED-04-DINGGUI-01')` currently returns `null`; add its `WITHHELD` fail-closed static lifecycle metadata entry (`thanhCach: 'SOURCE_BACKED'`, `phaCach: 'QUALIFIER_HELD'`, `bienCach: 'UNRESOLVED'`, `cuuGiai: 'UNRESOLVED'`, `publication: 'WITHHELD'`, `interpretationAllowed: false`) for diagnostic parity, while all 8 unlockable Scope-009 formations already have non-null `publicFormationLifecycleFor` entries verified above.
- **`NEON-P13-06` (Candidate Schema `/2`, `PRIVATE_PUBLIC_TEXT` Hygiene & Witness Completion):**
  - Ensure all 8 unlockable `candidate.authored.json` packages conform to cohort schema `/2` (`servedUnder.decisions` listing exact `MDC-D2/1#*` + `MDC-SCOPE006-FORM/2#*` + `MDC-SCOPE009-FORM/1#*` [+ `MDC-D3/1#L-10` where `S6-D3-NATAL` is used]), pass `validPublicContent` (`PRIVATE_PUBLIC_TEXT` forbids `MDC-*/N`, `FD-*`, `combo_*`, `CSI-*`, file paths, or markdown `**`/backticks in public prose!), use a distinct `formationName` on `minh_loc_am_loc_w1:1` vs `am_loc:1`, and include the exact `ENGINE_CAST` boundary witnesses verified in §4 above.

---

## 6. Master 13-Definition Scope-009 Disposition Matrix

| # | `definitionId` (`formationId`) | `canonicalDefDigest` | Ruling Key(s) (`MDC-SCOPE009-FORM/1#*`) | Required `S6-*` / Cross-Contract Keys | Recommended Scope-009 Disposition | Public `unitId` (if unlocked) |
|---|---|---|---|---|---|---|
| 1 | `FD-06` (`combo_03` *Cơ Nguyệt Đồng Lương*) | `c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672` | `#S9-HOIHOP-TPTC` | `MDC-D2/1#{D2-STRUCT,D2-DIGEST,D2-UNIT}`, `S6-D2P5-HOIHOP` | **ADOPT -> UNLOCKABLE** | `P3:formation:co_nguyet_dong_luong:1` |
| 2 | `FD-P3-27` (`combo_27` *Cự Hỏa Kình Dương*) | `a39e3b5bb621b6f1aba0df8c7deb5ebf7f5e890cfb69bc961a6ef869100e9170` | `#S9-HOIHOP-TPTC`, `#S9-PREFACE-BREAKERS` | `S6-D2P3-EXT`, `S6-D2P5-HOIHOP`, `S6-D2P7-PREFACE` | **KEEP FAIL-CLOSED `UNRESOLVED` / `WITHHELD`** (`MANY_BAD` `undefined_set`) | *(remains WITHHELD / unregistered)* |
| 3 | `FD-01` (`combo_01` *Tử Phủ Đồng Cung*) | `4fba298ee31d1716faa584568f65b85de8f70ff48fcd8f627b64996fe8c9f688` | `#S9-PREFACE-BREAKERS` | `S6-D2P3-EXT`, `S6-D2P7-PREFACE`, `S6-D2P8-OPS` | **KEEP FAIL-CLOSED `UNRESOLVED` / `WITHHELD`** (`REVIEW_A` breaking `"vô Sát"` `undefined_set` + `FREL-01`) | *(remains WITHHELD / unregistered)* |
| 4 | `W3-GATED-04-DINGGUI-01` (`dinggui-01` *Nhật Nguyệt Giáp Mệnh*) | `7ea6932d27030915498f5b8f23c040cb7932e9ca157d13263d073c96b20644c0` | `#S9-PREFACE-BREAKERS` | `S6-D2P7-PREFACE`, `S6-D2P8-OPS`, `S6-SP01-KONG` | **KEEP FAIL-CLOSED `UNRESOLVED` / `WITHHELD`** (`w1_dingju_C:35` co-requisite `cát tinh` `undefined_set`) | *(remains WITHHELD / unregistered)* |
| 5 | `W3-DISP-24-DINGFU_02` (`dingfu-02` *Nhật Nguyệt Giáp Tài*) | `923dd2c708917583a3ea3bcafb655c80c82463586b26d9755cca7cd7cce3a7c5` | `#S9-PREFACE-BREAKERS`, `#S9-MULTI-SCHOOL-CONTESTED` | `S6-D2P3-EXT`, `S6-D2P7-PREFACE`, `S6-D2P8-OPS`, `S6-EXT07-OFFSET` | **KEEP `CONTESTED` / `WITHHELD`** (`W1_QUANSHU` vs `TRUNG_CHAU` `SCHOOL_PROFILE_DISAGREEMENT`, `winner: null`) | *(remains WITHHELD / unregistered)* |
| 6 | `W3-PURE-06-DINGFU-03` (`dingfu-03` *Tài Lộc Giáp Mã*) | `838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8` | `#S9-BARE-LOC-TON` | `MDC-D2/1#{D2-STRUCT,D2-DIGEST,D2-UNIT}`, `S6-D2P3-EXT`, `S6-D2P8-OPS` | **ADOPT -> UNLOCKABLE** *(resolves the 1 existing `WITHHELD` P3 slot in `v3-release.v1.json`!)* | `P3:formation:tai_loc_giap_ma:1` |
| 7 | `FD-P3-25` (`combo_25` *Lộc Phùng Xung Phá*) | `52d2880934f88ea43898294e74f4f9ced2a6ae1a74ec714ed02442c67a2a0c40` | `#S9-BARE-LOC-TON` | `S6-D2P3-EXT`, `S6-D2P8-OPS`, `S6-D3-NATAL`, `MDC-D3/1#L-10` | **KEEP `CONTESTED` / `UNRESOLVED` / `WITHHELD`** (`R-LOC-TON` vs `R-HOA-LOC`, `winner: null`) | *(remains WITHHELD / unregistered)* |
| 8 | `W3-GATED-01-COMBO_15` (`combo_15` *Thạch Trung Ẩn Ngọc*) | `177824e88fa6a2cdda0eb4faf9a56f504e7cc9a7d07efbb14e18afd9c378cd98` | `#S9-MULTI-SCHOOL-CONTESTED` | `MDC-D2/1#*`, `MDC-D3/1#L-10`, `S6-D2P3-EXT`, `S6-D2P8-OPS`, `S6-D3-NATAL` | **ADOPT -> UNLOCKABLE** (with `THACH_TRUNG_AN_NGOC_MENH` guard) | `P3:formation:thach_trung_an_ngoc:1` |
| 9 | `W3-DISP-23-DINGGUI_25` (`dinggui-25` *Minh Lộc Ám Lộc* W1) | `3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674` | `#S9-MULTI-SCHOOL-CONTESTED` | `MDC-D2/1#*`, `MDC-D3/1#L-10`, `S6-D2P3-EXT`, `S6-D2P8-OPS`, `S6-D3-NATAL` | **ADOPT -> UNLOCKABLE** (distinct `formationName` vs `am_loc:1`, non-netting) | `P3:formation:minh_loc_am_loc_w1:1` |
| 10 | `FD-V11A` (`combo_11` *Thất Sát Triều Đẩu*) | `b69defc831ef6cf5b6788b77fc392468f65c2f43dc05baf547aa546c81f0198e` | `#S9-MULTI-SCHOOL-CONTESTED` | `MDC-D2/1#*`, `S6-D2P3-EXT`, `S6-D2P7-PREFACE`, `S6-D2P8-OPS`, `S6-SP01-KONG` | **ADOPT -> UNLOCKABLE** (`THAT_SAT_TRIEU_DAU_MENH` [+ optional `_QUAN_LOC`]) | `P3:formation:that_sat_trieu_dau:1` (+ optional `_quan_loc:1`) |
| 11 | `FD-V05A` (`combo_05` *Nhật Nguyệt Tịnh Minh*) | `1426bc310accbdc34912eb4270187b99257ee333efa421c0a61f8792b3af8fed` | `#S9-MULTI-SCHOOL-CONTESTED` | `MDC-D2/1#*`, `S6-D2P3-EXT`, `S6-D2P7-PREFACE`, `S6-D2P8-OPS`, `S6-SP01-KONG` | **ADOPT (`menh` VCD ONLY, gated on `NEON-P13-03/04`; `quan_loc` stays `WITHHELD`)** | `P3:formation:nhat_nguyet_tinh_minh:1` |
| 12 | `FD-V38B` (`combo_38` *Nhật Nguyệt Đồng Lâm*) | `531814c1ffe276054d73d36086634d9d5348a225a520adea70f6cbbfefa4e17a` | `#S9-MULTI-SCHOOL-CONTESTED` | `MDC-D2/1#*`, `S6-D2P3-EXT`, `S6-D2P7-PREFACE`, `S6-D2P8-OPS`, `S6-SP01-KONG` | **ADOPT (`menh` VCD ONLY, gated on `NEON-P13-03/04`; `quan_loc` stays `WITHHELD`)** | `P3:formation:nhat_nguyet_dong_lam:1` |
| 13 | `FD-P3-19` (`combo_19` *Lộc Mã Giao Trì*) | `d41d3beeb94e4f0a4d9afbae682d91bf2a617a9dd5b42e578c2855ddf3a15212` | `#S9-COMBO19-MENH-ANCHOR` | `MDC-D2/1#{D2-STRUCT,D2-DIGEST,D2-UNIT}`, `S6-D2P3-EXT`, `S6-D2P8-OPS` | **ADOPT -> UNLOCKABLE** | `P3:formation:loc_ma_giao_tri:1` |

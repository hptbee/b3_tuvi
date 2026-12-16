# Supporting Explicit EXP-4 Context-1 Source Evidence

- Cohort ID: `supporting-toan-thu-explicit-exp4-context-1`
- Schema / Family: `TOAN_THU_J2` (`b3.supporting-p2-source-units/1`, `b3.v3-wave-editorial-candidates/2`)
- Target Cells (`2` cells, `3` additive explicit units starting at `:2`):
  - `huu_bat:menh` (`P2:huu_bat:menh:2`, `P2:huu_bat:menh:3`)
  - `ta_phu:no_boc` (`P2:ta_phu:no_boc:2`)
- Status: `INERT` / `WITHHELD` (`claimedReleasedDelta: 0`, `ownerAuthorized: false`, `releaseAuthorized: false`, `readyForCarbonEditorialReview: true`)

## 1. Source Provenance & Clean-Source Attestation

- Witness text: `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`
  - `sourceId`: `ziwei-quanshu-iztro-transcription`
  - `editionId`: `iztro-juan2-2f00e2ab0c80`
  - Full-file LF SHA-256: `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`
  - `sourceAuthentication`: `UNRESOLVED`
  - `rights`: `UNRESOLVED`
- **Clean-room source exclusion check**:
  - `OD-SRC-TB-01` (Tân Biên): `CLEAN` — zero Tân Biên spans or tables referenced or mixed into EXP-4.
  - `WIKISOURCE`: `CLEAN` — zero Wikisource text used.
  - `NAJ`: `CLEAN` — zero 南派/中州派 NAJ prose or external assertions used.

## 2. Exact Source Spans & LF SHA-256 Pins (`LF_SPAN_NO_TERMINAL_LF`)

| Unit / Context ID | File | Lines | LF Span SHA-256 | Classical Text |
| :--- | :--- | :--- | :--- | :--- |
| `TT3-HUU_BAT-MENH-CONTEXT` | `derived-juan2.txt` | `427-434` | `cea45f031edbd6fcc1d095a6e942d7db95998cda0cb39bcc30dc6859477f4a8c` | Hữu Bật tổng luận & Hữu Bật nhập nam mệnh / nhập hạn cát hung quyết |
| `TT3-HUU_BAT-MENH-L430-CLAUSE` (`P2:huu_bat:menh:2`) | `derived-juan2.txt` | `430-430` | `ec8e50bb5ebbe10e308c43e7ad28287107c30bf1b1142543b4be01d702322472` | `右弼天機上宰星，命逢重厚最聰明，若無火忌羊陀會，加吉財官冠世英。` |
| `TT3-HUU_BAT-MENH-L431-CLAUSE` (`P2:huu_bat:menh:3`) | `derived-juan2.txt` | `431-431` | `c42a6bbf6dc88d722f1920cfbd61ee7c2b51d4a49061fcf1c24d74af40f160ef` | `右弼尊星入命宮，若還殺湊主常庸，羊陀空劫三方湊，須知帶疾免災兇。` |
| `TT3-TA_PHU-NO_BOC-CONTEXT` | `derived-juan2.txt` | `712-736` | `efe76b53589501d504df967b87a6ba97cc845756e62ded80f41a10ee80993647` | Toàn văn mục `奴仆宮` (`derived-juan2.txt:712-736`) |
| `TT3-TA_PHU-NO_BOC-L729-CLAUSE` (`P2:ta_phu:no_boc:2`) | `derived-juan2.txt` | `729-729` | `af43c364ee2709702478f918ae9da375d53d94b13acce8c08d81d9acc3dfe307` | `左輔獨守旺相一呼百諾，加羊陀火鈴空劫耗忌背主難招。` |

## 3. EXP-2/3 Pass-1 Drop Reconciliation & Immutable Pin Preservation

In EXP-2/3 Pass-1 (`docs/engineering/release-preparation/supporting-toan-thu-explicit-exp23-context-1/SOURCE_EVIDENCE.md:107-111`), these three units were dropped prior to registration and kept inert under the frozen EXP23 pins:
- `supporting-toan-thu-explicit-exp23-context-1/SOURCE_EVIDENCE.md`: `758cbe28b43270191d0d040b5487719b54e64c94a75a97918543f07292cb8799` (immutable, untouched)
- `supporting-toan-thu-explicit-exp23-context-1/explicit-exp23.authored.json`: `a6c121bb832e7063cd4a62cd22a60b2b00e02a3a95a2e643a7c00667d211d57e` (immutable, untouched)
- `backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-explicit-exp23-context-registry-pins.v1.json`: `0720ad5b8768511c262c8c011f89f5841c1fc55027cf4594f4b69142b87cd45d` (immutable, untouched)
- `docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp23/explicit-exp23-units.json`: `3da67ef4ae0dc390effcab7f3c2d97e286ee5035f9444cc7772aa90661fbacda` (immutable, untouched)

EXP-4 re-authors the three units additively starting at `:2` without modifying any EXP-2/3 artifact or existing `:1` Level-C derived records (`P2:huu_bat:menh:1` digest `c3e0e389fdf140117b8c87c8a4bfba0e8bb73d7f20bcf71d99737cfc6901e92e`; `P2:ta_phu:no_boc:1` digest `b394b7a49aa0167233e4d8464688e3ec3fbc141f97c821b030d1efd297ee57b5`). Upon future authorized release, `explicit_rule > derived_rule` (`v3Runtime.js`) suppresses `:1` while leaving `:1` untouched while EXP-4 stays `WITHHELD`.

## 4. Defect Fixes & Mandatory Unencoded-Limb Disclosures

1. **`P2:huu_bat:menh:2` (`J2:430`)**:
   - Prior defect: host-only `star_present(menh, hoa_ky)` instead of zone `會` (`若無火忌羊陀會`).
   - Fix: exclusion keeps `supctx_zone_tail(menh, huu_bat, 'hoi', ['hoa_tinh', 'kinh_duong', 'da_la'])`, `star_present(menh, hoa_ky)` (host `EXCLUDED`), and `and([tam_phuong_tu_chinh(menh, ['hoa_ky']), unresolved('formation')])` so `hoa_ky` in opposite/trine (or disputed under `MDC-D3/1#L-10`) evaluates as `UNRESOLVED` across all 5 D3 Tứ Hóa profiles.
   - Active `V3_DOMAIN_AUTHORITY_V2_BASE` (`fd6c5e1ad851531c5b3273fdcfc70be535bb4759`) keys: `MDC-D3/1#L-10`, `MDC-SUPCTX-S4/1#PRE553-MENH`, `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-JI`.
2. **`P2:huu_bat:menh:3` (`J2:431` Limb 2)**:
   - Prior defect: bare `殺湊` (`若還殺湊主常庸`) mapped to `supset_sha(verb='kien')`, whereas `SUP-ZONE` keeps bare `湊` `UNRESOLVED`.
   - Fix: encodes explicitly named-zone Limb 2 (`羊陀空劫三方湊，須知帶疾免災兇`) using `tam_hop` (`三方` = `Mệnh` + trines) over the 6 pairs of `['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep']` (`APPLIES_UNDER_CONVENTION` when >=2 gather) and single-star `tam_hop` + `unresolved('formation')` (`UNRESOLVED` when 1 is present; `DOES_NOT_APPLY` when 0 are in `tam_hop`).
   - **Disclosure (Unencoded Limb 1)**: `若還殺湊主常庸` remains unencoded/`UNRESOLVED` (bare `湊`, undefined `殺` set) and is disclosed in editorial prose; classical `帶疾免災兇` meaning is preserved without softening (`OD-INTERP-01`/`02`).
   - Active keys: `MDC-SUPCTX-S4/1#PRE553-MENH`, `MDC-SUPCTX/1#SUP-ZONE`.
3. **`P2:ta_phu:no_boc:2` (`J2:729` Limb 2)**:
   - Prior defect: host-only `star_present(no_boc, hoa_ky)` without `SUP-ZONE` opposite-palace `UNRESOLVED` for `加` (`加羊陀火鈴空劫耗忌背主難招`).
   - Fix: matches `P2:linh_tinh:no_boc:3` (`J2:735`) pattern — `supctx_zone_tail(no_boc, ta_phu, 'gia', 'adverse_only', ['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep','dai_hao','tieu_hao'])` OR `star_present(no_boc, hoa_ky)` OR `and([opposite(no_boc, ['hoa_ky']), unresolved('formation')])`, evaluated across all 5 D3 profiles (`L-10`).
   - **Disclosure (Unencoded Limb 1)**: Limb 1 (`左輔獨守旺相一呼百諾`) contains `旺相` (`FORBIDDEN_BRIGHTNESS_5_STARS`, `OD-SUPBR-EXT-01` not extended to 5-level `ta_phu` brightness) and remains unencoded/`UNRESOLVED`, explicitly disclosed in `explicit-exp4.authored.json`.
   - Active keys: `MDC-COSTAR/1#OD-COSTAR-PAIRING-01`, `MDC-COSTAR/1#OD-SUP-VERB-HAO-01`, `MDC-D3/1#L-10`, `MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05`, `MDC-P2-HAO/1#OD-P2-HAO-01`, `MDC-SUPCTX/1#SUP-ZONE`.

# `MDC-SUPBR/1` Decision Readiness Memo (2026-11-16)

> **Status:** `DRAFT_PENDING_LEAD_SELECTION` (Inert on `main`). Technical preparation and adversarial source review only; grants **no** owner adoption, editorial approval, or release authority.

## 1. Proposed J2-Bound Profile
- **Profile:** `supbr-j2-wave3` v1 (`backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json`)
- **Content SHA-256:** `a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff`
- **Source:** `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (`iztro-juan2-2f00e2ab0c80`, file LF SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`).

## 2. Exact Supported Star / Branch Mappings
| Star | Source Lines | Graded Branches | Unmentioned / Impossible Branches |
| --- | --- | --- | --- |
| `van_khuc` | `J2:404–407` | `入廟` (`丑巳酉`), `旺地` (`卯未亥`), `得地` (`子辰申`), `和平` (`寅`), `陷地` (`午戌`) | None (all 12 branches graded) |
| `kinh_duong` | `J2:454–455` | `入廟` (`辰戌丑未`), `陷地` (`子午卯酉`) | `寅申巳亥` (`NOT_LISTED`, structurally impossible via `locPos + 1`) |
| `da_la` | `J2:468–469` | `入廟` (`辰戌丑未`), `陷地` (`寅申巳亥`) | `子卯午酉` (`NOT_LISTED`, structurally impossible via `locPos - 1`) |

## 3. Supported Brightness Labels & Normalisation
- Printed vocabulary: `入廟`, `廟`, `旺地`, `旺宮`, `旺`, `得地`, `和平`, `平和`, `陷地`, `陷宮`, `陷`.
- Fold inference `INF-SUPBR-FOLD-01`: `入廟` → `廟`, `旺地`/`旺宮` → `旺`, `陷地`/`陷宮` → `陷`, `和平` → `平和`.

## 4. Source Disagreements (Preserved, Never Averaged)
- **`van_khuc`:** J2 vs `starStatus.json` (RT) hard polarity conflicts at **5 branches** (`丑, 辰, 巳, 亥` J2 `+` vs RT `−`; `戌` J2 `−` vs RT `+`) plus `寅` (`和平` vs RT `Đ`, `WS3` `陷`). `WQC` matches J2 12/12; `W1C`/`W1V` agree on polarity.
- **`kinh_duong`:** Absent from `starStatus.json` (RT). Hard polarity conflict at `子` and `酉` (`W1C`/`W1V` `旺` vs `J2`/`WQC`/`WS3` `陷地`/`落陷`/`陷`). `W1V`/`V1` also list impossible branches (`巳, 申, 亥`).
- **`da_la`:** Absent from `starStatus.json` (RT). Hard polarity conflict at `亥` (`W1V` `地` `+` vs `J2`/`WQC`/`WS3` `陷地`/`落陷`/`陷` `−`); `W1C` differs at `寅` (`不得地`) and `申` (`平和`).

## 5. Excluded Cases
- `閑宮` (`J2:459` `kinh_duong:menh`) — not listed in `J2:56–60` `定十二宮星辰落閑`; fails closed (`UNMAPPED_BRIGHTNESS_TOKEN` / `MISSING_REFERENT`).
- All 26 other brightness-conditioned supporting cells (`van_xuong`, `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `loc_ton:menh`) — out of scope.
- Structurally impossible branches (`kinh_duong` `寅/巳/申/亥`; `da_la` `子/卯/午/酉`) — fail closed (`IMPOSSIBLE_CHART_GEOMETRY`).

## 6. Decision Statement Alternatives
- **Option C (Current Recommended Posture):** Keep `DRAFT_PENDING_LEAD_SELECTION` / `INERT`. Do not fabricate `leadSelection`, `statementsSelected`, `recordedAt`, or `ownerInstruction`.
- **Option A (Target Narrow Delegated Adoption):** Adopt `MDC-SUPBR/1#SUP-BR` (`S1`) scoped strictly to `TOAN_THU_J2` (`supbr-j2-wave3` v1) via `AUTHORITY_V2.scope-003.json` (or combined scope extension) once Lead and Owner inputs are supplied.
- **Option B (Direct Owner Adoption):** Adopt directly via `b3.owner-adoption/1` without extending `OWNER-DELEGATION-2026-11-09` to supporting stars.

## 7. Risk of Conflicting Existing Runtime Profiles
- `starStatus.json` (RT) for `van_khuc` conflicts at 6 branches (`丑, 寅, 辰, 巳, 戌, 亥`). `supBr.js` **never** reads or mutates `starStatus.json`, and `loadSourceProfiles()` for major stars is isolated from `backend/src/data/brightness-profiles/supporting/`.

## 8. Impact on the 20 Targeted Cells & Expected Yield
- **3 cells (`IMPLEMENTATION_READY` under `MDC-SUPBR/1` alone):** `kinh_duong:tai_bach` (`J2:657`), `kinh_duong:no_boc` (`J2:732`), `da_la:menh` (`J2:472` verse only; `J2:467` paragraph remains blocked).
- **4 cells (dual-gated under `MDC-SUPBR/1` + `MDC-SUPCTX/1`):** `kinh_duong:dien_trach` (`J2:784`), `da_la:tai_bach` (`J2:658`), `van_khuc:no_boc` (`J2:728`), `van_khuc:quan_loc` (`J2:756`).
- **13 cells (remain blocked beyond both contracts):** `吉星`/`加吉` (7), `獨守` (3), `羅陀` odd token (1: `van_khuc:tu_tuc`), `閑宮`/`身命`/`女命`/`生人` (2: `kinh_duong:menh`, `van_khuc:menh`).

## 9. Remaining Semantic Blockers
- `UNDEFINED_STAR_GROUP` (`吉星`/`加吉`/`會吉`), `SOLITARY_UNDEFINED` (`獨守`), `ODD_TOKEN:羅陀` (`J2:626`), `MISSING_REFERENT` (`閑宮` `J2:459`), and `COSTAR_RELATION_SCOPE` / `SEX_TERM` / `BIRTH_YEAR_TERM` (`menh` entries).

## 10. Runtime, Migration & Required Owner Adoption / Trust Pins
- **Lead:** Populate `statementsSelected`, `leadSelection`, and `recordedAt`.
- **Engineering (adoption PR only):** Pin `AUTHORITY_V2.scope-003.json` (or combined scope extension) in `V2_SCOPE_EXTENSIONS`, pin the final adoption record in `adoptionPins.v2.json`, and advance `V3_DOMAIN_AUTHORITY_V2_BASE`.
- **Owner (`hptbee`):** Supply an explicit GitHub issue/PR permalink authorizing the J2-bound scope for `van_khuc`, `kinh_duong`, `da_la` (acknowledging RT/W1V/W1C conflicts) and merge to `main`.

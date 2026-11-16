# Supporting-Star Brightness Research (47 Wave-3 Cells, 2026-11-16)

> **Status:** Research classification only (`NO_ADOPTION`, `NO_RELEASE`). Never copies major-star `MDC-P2BR/1` automatically to supporting stars.

## 1. Key Findings

- **47 cells flagged in `phutinh-sources-wave3/cells.generated.json` (`brightnessUnresolvedRowIds`):**
  - **1 lexical false positive (`loc_ton:dien_trach`, `W3-J2-L783`):** `祿存田園多旺自置` uses `旺` inside `田園多旺` ("fields and gardens prosperous"), **not** star brightness. It is a clean host-only cell.
  - **46 truly brightness-conditioned cells** (51 rows in `derived-juan2.txt`).
- **Runtime & Profile State:**
  - `backend/src/data/brightness-profiles/` (`w2-iztro-juan2.v1.json`, `rt-engine-convention.v1.json`, `wqc-qing-ws2.v1.json`) covers **only the 14 major stars**.
  - `starStatus.json` marks `van_xuong`/`van_khuc` as `UNSOURCED_CONFLICTING` (`Đ`/`H`), `loc_ton` as generic `M`×12 (including structurally impossible `丑辰未戌`), and omits `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat` (`null`).
  - `contextualLeaves.js:248-253` fails closed (`UNRESOLVED` `BRIGHTNESS_UNAPPROVED`).

## 2. Per-Star Classification & Narrow Contract Justification

| Star | Cells | J2 Own Table | School Conflicts / Gaps | Narrow `MDC-SUPBR/1` Justified? |
|---|---:|---|---|---|
| `van_khuc` | 8 | Yes (`J2:404-407`, 12 branches) | RT conflicts at `丑寅辰巳戌亥`; WS3 at `寅`; W1V/W1C/WQC/J2 agree on polarity | **Yes** — J2-bound table covers all tokens used (`入廟`, `旺地/旺宮`, `陷地/陷宮`) |
| `kinh_duong` | 7 | Partial (`J2:454-455`, 8 valid branches: `辰戌丑未` 廟, `子午卯酉` 陷) | W1V/W1C/V1 grade `子/酉` `旺` vs WQC/WS3/J2 `陷`; `L459` `閑宮` has no J2 referent | **Partial / Conditional** — covers `入廟`/`陷地` across all 8 valid branches (`閑宮` stays `UNRESOLVED`) |
| `da_la` | 5 | Partial (`J2:468-469`, 8 valid branches: `辰戌丑未` 廟, `寅申巳亥` 陷) | W1V/W1C differ at `寅/申/亥` | **Partial / Conditional** — covers `入廟`/`陷地` across all 8 valid branches |
| `van_xuong` | 7 | Yes (`J2:389-392`, 12 branches) | J2 alone grades `寅午戌` `得地` vs all other witnesses `陷`; **J2 table lacks `陷` and `旺` seats** | **Low yield** — `陷地`/`旺宮` in 5/7 cells remain `NO_REFERENT` under J2-only binding |
| `hoa_tinh` | 6 | **None** (`J2:480` grades by birth-year triad `人`; `L479` `廟旺` is on 貪狼) | Witnesses conflict at `辰`/`亥` | **No** |
| `linh_tinh` | 7 | **None** (`J2:485` only `宜寅午戌人`) | W1V vs WQC/WS3 conflict at `丑辰申酉` | **No** |
| `ta_phu` | 3 | **None** | Missing from all repo brightness tables | **No** |
| `huu_bat` | 2 | **None** | Missing from all repo brightness tables | **No** |
| `loc_ton` | 2 | **None** (`L436/L442` `陷地/陷宮` has no referent; `L783` is false positive) | Generic `十二宮中皆入廟` vs W1C `寅巳亥` `得地` | **No** (`loc_ton:dien_trach` `L783` is host-only; `loc_ton:menh` stays `UNRESOLVED`) |

## 3. Bottom Line
- Only **3 stars** (`van_khuc` 8, `kinh_duong` 7, `da_la` 5 = **20 cells**) have a J2-bound palace-branch table justifying a narrow standalone supporting brightness decision package (`MDC-SUPBR/1`).
- The other **26 truly brightness-conditioned cells** must keep brightness leaves `UNRESOLVED` (while non-brightness clauses remain independently authorable).
- `loc_ton:dien_trach` (`J2:783`) is **not** brightness-conditioned and can be authored/registered under active contracts.

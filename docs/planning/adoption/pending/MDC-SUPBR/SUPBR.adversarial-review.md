# Adversarial Source & Domain Review: `MDC-SUPBR/1`

- **Reviewer Role:** Independent Adversarial Source & Domain Reviewer (Agent E)
- **Baseline:** `main` `cbf82e83e38bf28c69f6f8e1a1eb5a8110a14b82`
- **Notice:** Independent technical engineering analysis only — **not** an editorial approval (`RELEASE_GOVERNANCE_V2.md`) and **not** owner adoption.

## 1. J2 Grade Tables & Engine Geometry
- **`van_khuc` (`J2:404–407`):** `VERIFIED`. All 12 branches partitioned cleanly (`入廟`: 丑巳酉; `旺地`: 卯未亥; `得地`: 子辰申; `和平`: 寅; `陷地`: 午戌). Note `得地` and `和平` never appear in `van_khuc` palace rules, so those 4 branches evaluate `NO_MATCH` for `入廟`/`旺地`/`廟旺`/`陷地`.
- **`kinh_duong` (`J2:454–455`, `J2:459`):** `VERIFIED` (8 reachable branches `{子, 丑, 卯, 辰, 午, 未, 酉, 戌}`), `NOT_REACHABLE` (4 Four Sheng branches `{寅, 巳, 申, 亥}` via `fixChi(locPos + 1)`), `MISSING_REFERENT` (`閑宮` at `J2:459` — `擎羊` is absent from `定十二宮星辰落閑` `J2:56–60`).
- **`da_la` (`J2:468–469`):** `VERIFIED` (8 reachable branches `{丑, 寅, 辰, 巳, 未, 申, 戌, 亥}`), `NOT_REACHABLE` (4 Four Zheng branches `{子, 卯, 午, 酉}` via `fixChi(locPos - 1)`).

## 2. School Conflicts (`SOURCE_CONTESTED`, `NEEDS_OWNER_DECISION`)
- **`van_khuc`:** J2 vs `starStatus.json` (RT) hard polarity conflicts at `丑, 辰, 巳, 戌, 亥` + `寅` (`Đ` vs `和平`); vs `WS3` at `寅` (`陷` vs `和平`).
- **`kinh_duong`:** Hard polarity conflict at `子, 酉` (`W1C`/`W1V` `旺` vs `J2`/`WQC`/`WS3` `陷地`/`落陷`/`陷`).
- **`da_la`:** Hard polarity conflict at `亥` (`W1V` `地` `+` vs `J2`/`WQC`/`WS3` `陷地`/`落陷`/`陷` `−`); `W1C` differs at `寅` (`不得地`) and `申` (`平和`).

## 3. 20-Cell Disposition Summary
- `IMPLEMENTATION_READY` (under J2-scoped `MDC-SUPBR/1` alone, **3 cells**): `kinh_duong:tai_bach` (`J2:657`), `kinh_duong:no_boc` (`J2:732`), `da_la:menh` (`J2:472` verse only; `J2:467` remains blocked).
- Dual-gated (`MDC-SUPBR/1` + `MDC-SUPCTX/1`, **4 cells**): `kinh_duong:dien_trach` (`J2:784`), `da_la:tai_bach` (`J2:658`), `van_khuc:no_boc` (`J2:728`), `van_khuc:quan_loc` (`J2:756`).
- Blocked beyond both contracts (**13 cells**): `吉星`/`加吉` (7), `獨守` (3), `羅陀` odd token (1), `閑宮`/`身命`/`女命`/`生人` (2).

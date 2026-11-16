# Primary Analysis: Supporting-Star J2-Bound Brightness (`MDC-SUPBR/1`)

- **Baseline:** `main` `bb0c46a1f0677da7a801c8b1ee336d131be91296`
- **Target Scope:** `van_khuc` (8 cells), `kinh_duong` (7 cells), `da_la` (5 cells) = **20** J2-supported cells from the 47 brightness-flagged Wave 3 supporting cells.
- **Bound Profile:** `supbr-j2-wave3` v1 (`backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json`, `contentSha256: a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff`).

## 1. Source Tables (`derived-juan2.txt`, `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`)
- **`van_khuc` (`J2:404–407`):** Full 12-branch partition (`入廟`: 丑巳酉; `旺地`: 卯未亥; `得地`: 子辰申; `和平`: 寅; `陷地`: 午戌).
- **`kinh_duong` (`J2:454–455`):** 8 reachable branches (`入廟`: 辰戌丑未; `陷地`: 子午卯酉). The 4 Four Sheng branches (`寅巳申亥`) are structurally unreachable under `fixChi(locPos + 1)` from `locMap.json` + `tuviRules.mjs`. `閑宮` (`J2:459`) has no referent in `J2:56–60` and stays `UNRESOLVED`.
- **`da_la` (`J2:468–469`):** 8 reachable branches (`入廟`: 辰戌丑未; `陷地`: 寅申巳亥). The 4 Four Zheng branches (`子卯午酉`) are structurally unreachable under `fixChi(locPos - 1)`.

## 2. School Conflicts & Isolation
- `starStatus.json` (RT) conflicts with J2 on `van_khuc` at 6 branches (`丑, 寅, 辰, 巳, 戌, 亥`) and omits `kinh_duong` and `da_la`.
- `W1C`/`W1V` conflict with J2 on `kinh_duong` at `子, 酉` and `da_la` at `寅, 申, 亥`.
- `MDC-SUPBR/1` binds strictly to `TOAN_THU_J2` (`supbr-j2-wave3` v1), never mutates `starStatus.json`, and stays strictly isolated from `MDC-P2BR/1` and `MDC-SUPCTX/1`.

## 3. 20-Cell Yield
- **3** `MDC-SUPBR/1`-only ready: `kinh_duong:tai_bach` (`J2:657`), `kinh_duong:no_boc` (`J2:732`), `da_la:menh` (`J2:472` male-native verse under `J2:470`).
- **4** dual-gated (`MDC-SUPBR/1` + `MDC-SUPCTX/1`): `kinh_duong:dien_trach` (`J2:784`), `da_la:tai_bach` (`J2:658`), `van_khuc:no_boc` (`J2:728`), `van_khuc:quan_loc` (`J2:756`).
- **13** blocked beyond both contracts (`吉星`/`加吉` 7, `獨守` 3, `羅陀` 1, `閑宮`/`menh` 2).

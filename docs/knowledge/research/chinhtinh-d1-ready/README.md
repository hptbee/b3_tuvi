# chinhtinh D-1-ready packet (research only, nothing adopted)

D-1 (brightness) is **not adopted**. Nothing here adopts, pins, activates, registers, reviews or releases anything. No public output changes: no file under `backend/src` is touched and `v3-release.v1.json` is unchanged (104 released).

Inputs: the 30 cells whose only blocker is `D-1` in `../chinhtinh-remaining-cells/remaining-cells.json`; the D-1 package `../chinhtinh-d1/` (preferred option **D1-B**: J2 clauses graded by J2's own table W2 with fold INF-W2-FOLD-01, BR-BIND/1, BR-CONTEST/1, BR-ATTRIBUTION/1); the existing inactive D-1 contract hook `createD1Hook` (`backend/src/knowledge/semantics/domainContracts/d1Brightness.js`); the frozen 1152-chart grid (sha256 `832ede7a…b630`); J2 `derived-juan2.txt` (sha256 `b824c61e…d4a7`).

| File | What |
| --- | --- |
| `simulate-d1b.mjs` → `simulation.generated.json` | (a) every D-1-only cell, every grade word of its whole J2 entry line, every grid chart with the host in that palace; three states: `today` (committed, must be UNRESOLVED), `d1b` (SYNTHETIC in-memory approval + adoption), `d1bPlusDnCombined` (information only; DN-COMBINED is not part of D1-B). |
| `candidate-units.json` | (b) the candidate for the one cell that passes, with the grade leaf as the `brightness` op the DK.D1 hook answers. Not registered. |
| `candidate-witnesses.mjs` → `witnesses.generated.json` | today = UNRESOLVED (`BINDING_NOT_ADOPTED`); simulated D1-B = DOES_NOT_APPLY / APPLIES. |

Run `node simulate-d1b.mjs --check` and `node candidate-witnesses.mjs --check` (both assert the committed state never decides).

## (a) Result: 1 of 30 cells is grade-decided everywhere under D1-B; 0 release after adoption

A cell passes only if every grade leaf of its entry is MATCH/NO_MATCH on every real chart and no non-D-1 operand remains.

| Fails because (under synthetic D1-B) | Cells |
| --- | --- |
| `DN_GRADE_OPEN`: Thái Dương needs DN-COMBINED, a separate decision outside D1-B | no_boc:thai_duong, tai_bach:thai_duong |
| `NO_REFERENT`: the entry's 陷 (or 旺) has no seat in the star's own W2 row (R13), so the clause can never be decided | dien_trach:cu_mon, huynh_de:cu_mon, phu_mau:cu_mon, quan_loc:cu_mon, huynh_de:thien_luong (旺) |
| `CROSS_LINE_GRADE_CONTEST` (BR-CONTEST/1 candidates disagree on real seats) | dien_trach:tham_lang, huynh_de:tham_lang, phu_the:tham_lang, quan_loc:tham_lang, tai_bach:tham_lang, tu_tuc:tham_lang, no_boc:thai_am, tai_bach:thai_am, tat_ach:thai_am, thien_di:thai_am, quan_loc:thai_am, dien_trach:thai_am |
| `OVERLAY_PENDING_QBR01A` on some real seats (Q-BR-01a open) | huynh_de:thien_co, no_boc:tham_lang, quan_loc:thien_co, tat_ach:thien_co, no_boc:thien_co, also in several rows above |
| `UNKNOWN_CELL` (W2 has no / overlay-only / unmarked cell for real seats) | no_boc:pha_quan, thien_di:pha_quan, quan_loc:thien_luong, tai_bach:thien_luong, huynh_de:thien_luong |
| Non-D-1 operand in the same entry | dien_trach:thai_am (加忌: D-3), no_boc:thien_co (陷空: 空 identity), menh:thien_dong (更遇…忌沖合: D-3 and 沖合 geometry; grades themselves are decided everywhere and W2 午 = 陷 agrees with 午宮陷) |
| Passes | **no_boc:cu_mon** |

Caveats, conservative by design: grade words are read from the whole entry line (an entry-level clause cannot be dropped), so a non-grade 旺 (e.g. 天同同旺主 at J2:720) is also counted; every such row fails for another listed reason anyway. `remaining-cells.json` classes menh:thien_dong and dien_trach:thai_am as D-1-only; this simulation finds D-3 operands in their entries (flag for the remaining-cells owner, not changed here). The requested Mệnh Thái Dương cell is not among the 30 D-1-only cells; Mệnh Thiên Đồng is, and fails (D-3).

**no_boc:cu_mon is not release-useful.** Under W2, Cự Môn is 廟 only at 寅/卯/申/酉 (`byBranch`), seats it always shares with Thái Dương (寅申: the pair clause 太陽同助主衛家 governs) or Thiên Cơ (卯酉: the entry has no pair clause, so whether the opening applies is a scope question outside D-1). The solo candidate therefore evaluates DOES_NOT_APPLY on every solo chart and APPLIES on none (`witnesses.generated.json` records the APPLIES witness as unreachable).

**Cells that release after D-1 (D1-B) adoption alone: none.** Each still needs another decision (DN-COMBINED, Q-BR-01a, BR-CONTEST resolution, D-3, a 空 identity, a pair-scope ruling) or has no referent in W2.

## (b) Why the candidate is not registered

- The DK.D1 hook is reached only through `evaluateV3BatchUnderDomainContracts` for the 313 pinned Mệnh M3 units (`domainContracts/m3Units.js`, `M3_UNIT_COUNT`). A Nô Bộc palace unit registered today would be evaluated by the ordinary `brightness` leaf (`BRIGHTNESS_UNAPPROVED`), not by the D-1 hook; widening the M3 unit set changes reviewed contract scope and is an engineering change that needs its own review, not part of this packet.
- The single passing cell never APPLIES as a solo unit, so registering it would add a WITHHELD record that can never be shown.
- Therefore no cohort, ledger, release artifact, prepared record or freeze pin is changed; `buildV3Release --check` stays at 104 released and served chart readings are unchanged.

## (c) Owner adoption text (format of `docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md` §owner-written-decision)

D-1 is decision `D1` of `M3-DFR-D1D6/1` (statements S1, S4; see `domainContracts/contracts.js`). The Owner's own written instruction must be exactly:

```
ADOPT M3-DFR-D1D6/1 at <full 40-hex reviewedCommit>: S1, S4.
```

DN-COMBINED (Thái Dương) additionally needs S2 in the same record (`… : S1, S2, S4.`, sorted). The record goes to `docs/planning/adoption/M3-D1-D6.adoption.json` with its LF sha256 appended to `adoptionPins.json` in a reviewed PR. No one but the Owner may supply this text; this packet does not supply or imply it. Adoption alone releases none of the 30 cells (see (a)).

# Turnkey Owner Decision Memo: `Q-BR-01A` (`OVERLAY_PENDING_QBR01A` on `P2:vu_khuc:tat_ach:1` & Masked-Unresolved Brightness Leaves)

- **Decision ID:** `OD-QBR01A-01`
- **Status:** `DRAFT_PENDING_OWNER_SELECTION` (`activated: false`, `selectedOption: null`)
- **Spec Pin:** [`Q-BR-01A.spec.json`](./Q-BR-01A.spec.json)
- **Primary Affected Released Record:** `P2:vu_khuc:tat_ach:1` (`v3u-UDI6dnVfa2h1Yzp0YXRfYWNoOjE`, `TAT_ACH_WHB_UNIT_IDS`, `contentDigest`: `cfef2a45e4c61caa208d18d4d4ec327e25b7ac75628f593925230e3256822e46`)
- **Related Governance & Specs:** [`OD_D1_D6_BRIGHTNESS_DECISION.md`](../../../OD_D1_D6_BRIGHTNESS_DECISION.md) (Rules R12, R13), [`OD-D1D6-P2-01.decision.md`](../../OD-D1D6-P2-01.decision.md) (`MDC-P2BR/1`), [`BRIGHTNESS_DECISION.md`](../../../../knowledge/research/human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.md) (`Q-BR-01` parts A & B)

---

## 1. Executive Summary & Problem Statement

`P2:vu_khuc:tat_ach:1` (`J2:668` `武曲繈褓災迍手足頭面有傷`) is **RELEASED** in [`v3-release.v1.json`](../../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`approved` under `claude-opus-editorial`, digest `cfef2a45e4c6…`) and declared under active `AUTHORITY_V2` contracts `MDC-P2BR/1#P2-BR` and `MDC-P2SETS/1#P2-SISHA`.

However, on positive solo Vũ Khúc × Tật Ách charts at **Thìn (`branch 5`)** and **Tuất (`branch 11`)** (where `w2-iztro-juan2.v1.json` grades Vũ Khúc `入廟` with `overlay: []`), the runtime gateway ([`v3Runtime.js`](../../../../../backend/src/knowledge/v3Release/v3Runtime.js) / [`domainContractBatch.js`](../../../../../backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js)) **withholds serving (`availability: "not_evaluable"`)** with reason `OVERLAY_PENDING_QBR01A`.

### Why `OVERLAY_PENDING_QBR01A` Fires at Thìn/Tuất (`maskedUnresolved`)

1. **Exclusion Arm `$.items[1]` (`EX-1` tail `J2:668` `陷地加四殺，眼手足疾痔疾瘋瘡`):**
   - Encoded in [`tat-ach-units-whb.json`](../../../../knowledge/research/v3-p2-wave-h-br-units/tat-ach-units-whb.json) as:
     $$\text{and}\bigl(\text{brightness}(\text{vu\_khuc}, [\text{"H"}]),\ \text{or}(\text{kinh\_duong}, \text{da\_la}, \text{hoa\_tinh}, \text{linh\_tinh})\bigr)$$
2. **R13 Referent Check in `sourceBrightness.js:368`:**
   - In `w2-iztro-juan2.v1.json` (`J2:184-189`), Vũ Khúc has **no seat graded `陷`** (`Tý/Ngọ 旺地`, `Sửu/Mùi 入廟`, `Dần/Thân 得地`, `Mão/Dậu 利益`, `Thìn/Tuất 入廟`, `Tỵ/Hợi 和平`), and carries `overlay: ["閑"]` at **Thân (`branch 9`, `J2:59`)**.
   - Under `OD-D1-D6` Rule R13 ([`sourceBrightness.js:368`](../../../../../backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js#L368)):
     ```js
     if (!seats.has(w)) return { result: 'UNRESOLVED', reasons: [w === '陷' && hasOverlaySeat ? 'OVERLAY_PENDING_QBR01A' : 'WORD_HAS_NO_SEAT_IN_OWN_TABLE'] };
     ```
   - Because `vu_khuc` has `hasOverlaySeat === true` (at branch `9`), evaluating `brightness(vu_khuc, ["H"])` at **any** branch — including Thìn (`5`) and Tuất (`11`) — returns `UNRESOLVED` with reason `OVERLAY_PENDING_QBR01A` (since under `Q-BR-01` part A reading `A3`, `閑` could mean `陷`).
3. **Kleene Masking vs. Contract Trace Collection (`domainContractBatch.js:54`):**
   - On a positive chart at Thìn (`5`) or Tuất (`11`) where **no `四殺` is present** in Tật Ách or its opposite palace, the second conjunct `or(四殺)` is determinately `NO_MATCH`.
   - Under Kleene 3-valued conjunction (`UNRESOLVED ∧ NO_MATCH = NO_MATCH`), exclusion arm `$.items[1]` evaluates to `NO_MATCH`, and the `brightness(vu_khuc, ["H"])` leaf is placed in `result.maskedUnresolved` (not `result.unresolved` or `result.determiningNodes`).
   - However, [`domainContractBatch.js:54`](../../../../../backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js#L54) (`contractRows`) unions `determiningNodes`, `unresolved`, **and** `maskedUnresolved` when computing `meta.reasons = leafReasons(base)`. Because `meta.reasons` contains `["OVERLAY_PENDING_QBR01A"]`, [`v3Runtime.js`](../../../../../backend/src/knowledge/v3Release/v3Runtime.js) refuses to serve the lifted `APPLIES_UNDER_CONVENTION` result (`availability: "not_evaluable"`).

---

## 2. Source Isolation Audit: `J2:668` vs. Unverified `J1` Q&A Overlay (`J1:185` / `WS1:590`)

An explicit Wave 5 source-isolation check confirms:
- `P2:vu_khuc:tat_ach:1` in [`wave-h-br-tat-ach/candidates.authored.json`](../../../../engineering/release-preparation/wave-h-br-tat-ach/candidates.authored.json) cites **only** `J2:184–189` (Vũ Khúc position lines), `J2:664` (Tật Ách section intro), `J2:668` (Tật Ách Vũ Khúc entry), and `J2:678–682, 685` (Tật Ách supporting-star entries).
- Neither `tat-ach-units-whb.json` nor `candidates.authored.json` nor `publicContent` references or leaks any unverified `J1` Q&A verse/prose (`WS1:590` 武曲 `閑宮`, `J1:185` `卯宮安命無破耗`, or Ming gloss `G:104` `巳亥`).
- The `conditionVi` and `exclusionVi` of `P2:vu_khuc:tat_ach:1` state only the `J2:184–189` grades and explicitly note that those lines record no `陷` seat for Vũ Khúc.

---

## 3. Neutral Options for the Owner (`selectedOption: null`)

No option is pre-selected or activated by this memo.

| Option | Rule / Mechanism | Runtime Effect on `P2:vu_khuc:tat_ach:1` | Scope & Trade-offs |
| --- | --- | --- | --- |
| **Option A (`KEEP_FAIL_CLOSED_PENDING_QBR01`)** | Keep `sourceBrightness.js:368` and `domainContractBatch.js:54` unchanged until human reader verification (`HWF-05`) resolves `Q-BR-01` parts A and B. | `P2:vu_khuc:tat_ach:1` stays `RELEASED` in `v3-release.v1.json` and fail-closed (`not_evaluable`) at runtime on all charts. | Zero code change; strictest fail-closed posture, even when `四殺` is absent from Tật Ách and its opposite palace. |
| **Option B (`MASKED_UNRESOLVED_NON_BLOCKING_WHEN_CONJUNCT_FALSE`)** | In `domainContractBatch.js` (`leafReasons`), collect `UNRESOLVED` reasons only from `result.determiningNodes` and `result.unresolved` (excluding `result.maskedUnresolved`, where a sibling conjunct in `and(...)` is determinately `NO_MATCH`, while keeping `maskedUnresolved` in trace diagnostics). | On solo Vũ Khúc × Tật Ách charts at Thìn (`5`) and Tuất (`11`) **without** `四殺`, `P2:vu_khuc:tat_ach:1` serves (`APPLIES_UNDER_CONVENTION` lifted by `MDC-P2BR/1#P2-BR` + `MDC-P2SETS/1#P2-SISHA`). Whenever any `四殺` is present, `or(四殺)` is `MATCH`, so `brightness(vu_khuc, ["H"])` moves to `result.unresolved` (`OVERLAY_PENDING_QBR01A`) and still withholds fail-closed! | Respects Kleene logic (`UNRESOLVED ∧ FALSE = FALSE`) without deciding `Q-BR-01` part A or B (`陷地加四殺` cannot fire when `四殺` is absent regardless of what `陷地` means). Requires an Owner decision record (`OD-QBR01A-01`) and pin update. |
| **Option C (`ADOPT_QBR01_BA_GRADE_ROWS_ONLY_FOR_SEATLESS_HAM`)** | Under `Q-BR-01` part B option `B-a` (or per-seat `R12` check), evaluate `陷` against the host star's own `J2` grade rows (`NO_REFERENT` only where `陷` is unreferenced, or `NO_MATCH` at non-`閑` seats Thìn/Tuất where `J2:188` prints `入廟` and `overlay: []`). | Resolves `brightness(vu_khuc, ["H"])` at non-`閑` seats Thìn/Tuất while keeping Thân (`branch 9`, `閑`) `UNRESOLVED`. | Settles a domain reading (`Q-BR-01` part A/B interaction on non-`閑` seats) and changes `sourceBrightness.js` / `d1Brightness.js` expectations. |

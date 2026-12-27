# Wave 11 Decision Contract `MDC-BR-COMPLETE/1` (`BR-COMPLETE-DFR/1`) — Capability-Gated Exact `['M','V']` (`廟旺`) Decoding

- **Contract ID:** `MDC-BR-COMPLETE/1` (`adoptionName: "BR-COMPLETE"`)
- **Decision Spec:** [`br-complete-decisions.v1.json`](./br-complete-decisions.v1.json) (LF SHA-256 `b1ea77b89ade7f1e130152ba8e058b6a57ada2ad47b85ca68b6232d5e85a8278`)
- **Prerequisite:** `MDC-D1-D6/1#D1` (active from `AUTHORITY_V2` genesis)
- **Delegation Basis:** `OWNER-DELEGATION-2026-12-27` (`AI_DELEGATED_DOMAIN_DECISION`, paired Carbon High analyses below)
- **Primary Analysis:** [`WAVE11-SCOPE007-BRMV-DG08.primary-analysis.md`](../records-2026-12-27/WAVE11-SCOPE007-BRMV-DG08.primary-analysis.md) (`7a6257602908b298aff01cfcd57b4f4a6f433f038363cf534ddf8eeeb075ad92`)
- **Adversarial Review:** [`WAVE11-SCOPE007-BRMV-DG08.adversarial-review.md`](../records-2026-12-27/WAVE11-SCOPE007-BRMV-DG08.adversarial-review.md) (`a651ee6ff793ff4042225e8607e2fc606cf0902de2db7c1630671e40834d2571`)
- **Governance Posture:** `PROPOSED_AWAITING_OWNER_ADOPTION` (`sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `claimedReleasedDelta: 0`, `OD-SRC-TB-01` zero new *Tân Biên* text).

## Normative Statement (`S1`)

1. **`S1` -> `MDC-BR-COMPLETE/1#BR-MV-PAIR` (requires `MDC-D1-D6/1#D1`):**
   - Bare `decodeWave1Letters(['M', 'V'])` MUST remain fail-closed (`UNSUPPORTED_LEAF_ENCODING`).
   - Only when `allowMvPair === true` (capability-gated on active `MDC-BR-COMPLETE/1#BR-MV-PAIR` AND `MDC-D1-D6/1#D1` for Mệnh, or `MDC-P2BR/1#P2-BR` for P2) may `decodeWave1Letters(letters, { allowMvPair: true })` accept the **exact 2-element ordered array** `['M', 'V']`, returning `{ ok: true, condition: { form: 'WORDS', words: ['廟', '旺'], negated: false } }`.
   - `['V', 'M']`, `['M', 'M']`, `['B', 'H']`, `['M', 'V', 'Đ']`, and `[]` MUST stay fail-closed as `UNSUPPORTED_LEAF_ENCODING`.
   - `d1Brightness.js` MUST apply the gated decode at **both** call sites (leaf decoding at line ~166 and `evaluateSourceBoundCondition` at line ~201, passing `{ form: 'WORDS', words: ['廟', '旺'], negated: false }` when `mvPairActive && exactMvPair`) to avoid split-brain evaluation.
   - `detailBase.contract` MUST remain `D1_CONTRACT` (`'MDC-D1-D6/1'`) / `P2BR_CONTRACT` (`'MDC-P2BR/1'`) so `BR-ATTRIBUTION/1` rows in `domainContractBatch.js` remain intact.
   - `MDC-BR-COMPLETE/1#BR-MV-PAIR` MUST be appended to `used` (`meta.decisions`) **only** when a unit evaluates a non-P2-DN `['M', 'V']` leaf, guaranteeing **0 diff** across all `1,246` live released units (including `P2:thai_duong:no_boc:1` and `P2:thai_duong:huynh_de:1`).
   - Preserved open boundaries: `BR-CONTEST/1` (`8` cells), `OVERLAY_PENDING_QBR01A` (`15` `閑` seats; Mệnh R12 Kleene exactness on `that_sat@12` and `tham_lang@3`), `DN-AGREE/1` + `10/12` open Q3 hours, `LI_LIYI` (`13` cells), and `DEAD_MAJOR_UNIT_ALLOWLIST` remaining at size `2` (because `M3:menh:that_sat:02` stays `CONTESTED` under Rule E against `M3:menh:that_sat:03a`).

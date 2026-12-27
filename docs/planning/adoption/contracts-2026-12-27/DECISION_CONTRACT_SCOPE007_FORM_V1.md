# Wave 11 Decision Contract `MDC-SCOPE007-FORM/1` (`SCOPE007-FORM-DFR/1`) — Additive `W3-DISP-22-DINGGUI_08_V2` (`CW-62`)

- **Contract ID:** `MDC-SCOPE007-FORM/1` (`adoptionName: "SCOPE007-FORM"`; separate prefix so `MDC-SCOPE006-FORM/2` is never re-declared and `MDC-SCOPE006-FORM/3` is never created)
- **Decision Spec:** [`scope007-form-decisions.v1.json`](./scope007-form-decisions.v1.json) (LF SHA-256 `0099e05da4cd08b4a693aa21aed74d461e87a9d1fb0fbf3e26a71c0910ee1519`)
- **Immutable Baseline Preserved:** [`DECISION_CONTRACT_SCOPE006_FORM_V2.md`](../contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md) (`18746265917af831da157b3ed1dbb6795b3b0787b46b5bc113844100d9c86d77`), [`scope006-formation-decisions.v2.json`](../contracts-2026-12-16/scope006-formation-decisions.v2.json) (`cce01a6fd020122075f06984544d1a746deb62bef7ebe86d0d91eb394ccd5aba`)
- **Delegation Basis:** `OWNER-DELEGATION-2026-12-27` (`AI_DELEGATED_DOMAIN_DECISION`, paired Carbon High analyses below)
- **Primary Analysis:** [`WAVE11-SCOPE007-BRMV-DG08.primary-analysis.md`](../records-2026-12-27/WAVE11-SCOPE007-BRMV-DG08.primary-analysis.md) (`7a6257602908b298aff01cfcd57b4f4a6f433f038363cf534ddf8eeeb075ad92`)
- **Adversarial Review:** [`WAVE11-SCOPE007-BRMV-DG08.adversarial-review.md`](../records-2026-12-27/WAVE11-SCOPE007-BRMV-DG08.adversarial-review.md) (`a651ee6ff793ff4042225e8607e2fc606cf0902de2db7c1630671e40834d2571`)
- **Governance Posture:** `PROPOSED_AWAITING_OWNER_ADOPTION` (`sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `claimedReleasedDelta: 0`, `OD-SRC-TB-01` zero new *Tân Biên* text).

## Normative Statement (`S1`)

1. **`S1` -> `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62`:**
   - Resolves `OD-S6-DINGGUI08-01` Option A under classical source `w1_dingju_C.txt:L38` (passage LF SHA-256 `f54b2f35f4e9b150ef8d5941fd01c557e51fe22026d2cd227269d87dca975e20`, *Lộc Mã Bội Ấn*): `[thien_ma, thien_tuong]@menh` (`quantifier: 'all'`) AND `loc_ton@(menh + 1)` (`offset: 1`, `quantifier: 'all'`), `exclusion: null`.
   - `hoa_loc`, `-1` (`馬後一宮`), and Parse S2 (`thien_ma@menh` + `[loc_ton, thien_tuong]@(menh+1)`) are excluded from the runtime activation AST (zero D-3 dependency; zero D-3 bypass) and remain prose disclosures only.
   - `W3-DISP-22-DINGGUI_08_V2` MUST live in additive cohort `PHASE5B_MING_W1`, indexed in `DEF_BY_KEY` by `definitionId` ONLY (`DEF_BY_KEY.get('dinggui-08')` remains historical `W3-DISP-22-DINGGUI_08`, digest `e3d9e112bff03d3f5ae3c3d999b38ed2d650c4a113b8e81ba996d6cd4c3466fd`, `FORMATION_DEFINITIONS_W1_EXT_33.length === 33`).
   - Dispatch strictly via `evaluateW1ExtFormation` (never V1 `leaves.js`).
   - Append `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62` to `STAGED_KEYS` in `d245Contracts.js`.
   - Keep `SCOPE006_DEFINITION_PROFILES` frozen at `29` entries (`W3-DISP-22-DINGGUI_08` `allowlisted: false`); expose `SCOPE007_DEFINITION_PROFILES` and `isScope007FormationAuthorized` in `d2FormationAuthority.js` requiring `MDC-D2/1` (`D2-STRUCT`, `D2-DIGEST`, `D2-UNIT`) + `MDC-SCOPE006-FORM/2` (`S6-D2P3-EXT`, `S6-D2P8-OPS`, `S6-EXT07-OFFSET`) + `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62`.
   - Register an additive `W3-DISP-22-DINGGUI_08_V2` entry in `lifecycleEngine.js` with zero `MDC-D3` block, keeping historical `W3-DISP-22-DINGGUI_08` untouched.
   - Leave `docs/engineering/release-preparation/formation-completion-2026-12/candidates/loc-ma-boi-an/*` byte-identical.

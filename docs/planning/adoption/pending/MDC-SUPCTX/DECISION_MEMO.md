# `MDC-SUPCTX/1` Decision Readiness Memo (2026-11-16)

> **Status:** `DRAFT_PENDING_LEAD_SELECTION` (revision 2). Inert and fail-closed on `main`. This memo records independent revalidation and technical readiness only; it grants **no** owner adoption, editorial approval, or release authority.

## 1. Recommendation

1. **Immediate posture:** **Option C (Keep Draft)** — do not fabricate `leadSelection`, `statementsSelected`, `recordedAt`, `ownerInstruction`, or reviewer provenance.
2. **Target adoption posture:** **Option A (Delegated Adoption + `AUTHORITY_V2.scope-002.json`)** once Lead and Owner inputs are supplied, because classical-clause coding conventions (`SUP-EX1`, `SUP-ZONE`, `SUP-SOLO`, `SUP-XIANGSHENG`) match `OWNER-DELEGATION-2026-11-09` while preserving the Owner merge + explicit `ownerInstruction` permalink as the hard runtime control. (`S4` may be included as restated or deferred per Lead selection; it yields zero positive wave-3 results either way.)
3. **Fallback if Owner prefers direct adoption:** **Option B (`b3.owner-adoption/1` + `AUTHORITY_V2.scope-002.json`)** avoids extending `OWNER-DELEGATION-2026-11-09` to supporting units / first `SOLO-DEF` adoption.

## 2. Revalidation Summary (S1–S4 vs `derived-juan2.txt` `J2:553-847`)

- **S1 (`SUP-EX1`):** Verified at `J2:569`, `570`, `678`, `680`, `681`, `702–705`, `840`. Aggravating tails on adverse bases (`J2:682`, `627`, `709`) and softening tails (`J2:684`, `785`, `843`, `627`) are properly excluded from S1. Undecided adverse limbs (`J2:569` `有空劫欠力不和`, `J2:570` `有空劫欠力不和睦`, `J2:838` `廉貞同早刑`) remain disclosed `UNRESOLVED`; `J2:625` stays `UNRESOLVED` (E1 Reading B).
- **S2 (`SUP-ZONE`):** Verified. `加`/`見` = host presence (opposite-only `UNRESOLVED`, `三方`-only disclosed); `會` (`J2:706`) = 3-way (`DSP-64`/`ZONE_TAM_HOP`/`ZONE_HOST`); `湊` (`J2:781`, `808`, `823`, `839`) governed by `見` in `見…湊` (E2 Reading A) and `UNRESOLVED` when bare (`J2:823`).
- **S3 (`SUP-SOLO`):** Verified. Covers `獨守`/`單居` in `J2:553-847` (3-way check across 14 main stars + 14 minor/entry-named stars). `單守` (`J2:507`, `436`) is outside scope; `J2:807` stays `UNRESOLVED` (open punctuation).
- **S4 (`SUP-XIANGSHENG`):** Verified at `寅` (`branchId === 3`) for single-element stars where `SZ-A`/`SZ-B` agree (`loc_ton` 土 -> `DOES_NOT_APPLY`; `van_khuc` 水 -> `UNRESOLVED`). Zero positive wave-3 yield (`J2:571`, `593`, `594` remain blocked by other operands).

## 3. Exact Missing Inputs Before Adoption

1. **Coordinator:** Confirm `analyses.adversarial.agentId` (`a61475364a6d9fbfc`) from session provenance (currently absent from `SUPCTX.adversarial-review.json` / `.md`).
2. **Lead:** Populate `statementsSelected`, `leadSelection` (`by`, `option`, `rationale`), and `recordedAt` in the final record (`docs/planning/adoption/v2/SUPCTX.ai-delegated.v2.json`).
3. **Engineering (in the adoption PR):** Move contract & spec to `backend/src/knowledge/semantics/domainContracts/`, pin `AUTHORITY_V2.scope-002.json` in `V2_SCOPE_EXTENSIONS`, pin the final record in `adoptionPins.v2.json`, and advance `V3_DOMAIN_AUTHORITY_V2_BASE`.
4. **Owner (`hptbee`):** Supply an explicit GitHub issue/PR permalink authorizing `AUTHORITY_V2.scope-002.json` (and the scope-extension mechanism) and confirming `OWNER-DELEGATION-2026-11-09` covers supporting units (or adopting directly via Option B), then merge to `main`.

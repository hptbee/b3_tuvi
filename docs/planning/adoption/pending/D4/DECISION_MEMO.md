# `MDC-D4/1` Decision Readiness Memo — Minimal Synthesis Method (`D4-A/v1`), Layer-4 Integration & Turnkey `AUTHORITY_V2` Path

> **Status:** `DRAFT_PENDING_OWNER_ADOPTION` / **`INERT`** on `main`.
> This memo summarizes the staged minimal `MDC-D4/1` contract (`D4-DFR/1`, `S1: MDC-D4/1#D4-A`), the Layer-4 synthesis readiness enrichments wired into [releasedSynthesis.js](../../../../../backend/src/interpretation/releasedSynthesis.js) and [releasedSynthesisSections.js](../../../../../backend/src/interpretation/releasedSynthesisSections.js), and the turnkey activation path. It grants **no** owner adoption, editorial approval, or public synthesis publication authority.
> Preserves [D4.decision-record.md](./D4.decision-record.md) (LF SHA-256 `2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22`) and [D4.adoption.v2.staged.json](./D4.adoption.v2.staged.json) byte-untouched.

---

## 1. Contract & Pinned Digests (`MDC-D4/1` / `D4-DFR/1`)

| Artifact | Repository Path | Pinned LF SHA-256 |
| --- | --- | --- |
| Decision Spec (`D4-DFR/1` in `D2-D4-D7-DFR/1`) | [d2-d4-d7-decisions.v1.json](../../../../../backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json) | `ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8` |
| Underlying Method Contract (`D4-SYNTHESIS-METHOD/v1`) | [D4_SYNTHESIS_METHOD_CONTRACT.md](../../../D4_SYNTHESIS_METHOD_CONTRACT.md) | `310fa192de50682e26e5954014099c8b8e2a653dc8279f66da73769112bc7979` |
| Staged Decision Record (`docPath`) | [D4.decision-record.md](./D4.decision-record.md) | `2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22` |

---

## 2. Exact Statement `S1` (`MDC-D4/1#D4-A`) & Layer-4 Enrichments

- **Statement `S1` (`MDC-D4/1#D4-A`):** Adopts `D4-A/v1` (`D4-R1`..`D4-R7`):
  - `method: 'NONE'` at palace and whole-chart level (zero numeric scoring, zero polarity netting, zero weighting, zero synthetic winner picking).
  - Claim-level traceability: every surfaced unit carries `unitId` / `definitionId`, verbatim source attribution, and `servedUnder` decision dependencies (`evidenceIndex` + `attributionSummary` in [releasedSynthesisSections.js](../../../../../backend/src/interpretation/releasedSynthesisSections.js)).
  - Mandatory unknown propagation (`gaps`, `unresolvedDisclosed`, `limitations.fourLayerGates`), keeping countervailing readings side-by-side (`winner: null`, `netting: false`, `contradiction: false`, `bothSidesKept: true`).
  - `presentationOrder` as **reading-order metadata only** (`precedenceEffect: 'NONE'`): `J2:663–664` (`menh -> tat_ach`) at Tật Ách, and `J2:601–604` (`own_palace -> opposite_palace -> tam_phuong_tu_chinh`) at Tử Tức, plus per-palace & whole-chart `tamPhuongTuChinhLinkage` reference slots.
- **What `S1` Unlocks vs Keeps Withheld:**
  - Flips `wholeChart.domain.d4.status` and `palace.presentationOrder.status` from `NOT_ADOPTED` to `ACTIVE`, and clears `holds: ['D4_NOT_ADOPTED']` in `d4Synthesis.synthesize({ authority })` across 12 private palace dossiers and 5 whole-chart sections.
  - Keeps `publication: 'WITHHELD'`, `method: 'NONE'`, and `eligibleForText: false` until a separate entailment contract and per-claim digest-bound editorial review exist (`D4-R7`).

---

## 3. Left Explicitly Unresolved

- Any public synthesis prose or public synthesis publication (`D4-R7` private `WITHHELD` invariant).
- Claim entailment successor contract and per-claim digest-bound editorial review (`entailmentContractStatus: 'NOT_ADOPTED'`).
- `D4-B` as a combination or precedence rule (`precedenceEffect: 'NONE'`; reading-order metadata only).
- `D4-C` cross-section synthesis formulas, polarity netting, numeric scoring, and natal-vs-hạn precedence (`UNRESOLVED_CROSS_SCHOOL`).

---

## 4. Turnkey Activation Checklist (`Option A` Direct Owner Adoption Recommended)

1. **Owner Comment (`hptbee`):** Post `OD-D4-MIN-01` (or combined `OD-D247-MIN-01`) authorizing `MDC-D4/1#D4-A` under `AUTHORITY_V2`.
2. **Materialize Final V2 Files:**
   - Fill `url`, `verbatim`, `adoptedAt`, `reviewedCommit` in [D4.adoption.v2.staged.json](./D4.adoption.v2.staged.json) -> copy to `docs/planning/adoption/v2/D4.adoption.v2.json`.
   - Use combined [AUTHORITY_V2.scope-002.staged.json](../D2-D4-D7/AUTHORITY_V2.scope-002.staged.json) or standalone [AUTHORITY_V2.scope-d4.staged.json](./AUTHORITY_V2.scope-d4.staged.json) -> copy to the next free `docs/planning/adoption/v2/AUTHORITY_V2.scope-NNN.json`.
   - Option B (Delegated Draft): [D4.ai-delegated.draft.json](./D4.ai-delegated.draft.json) stays fail-closed until Lead selection + Owner scope merge.
3. **Pin & Advance Base:** Update `V2_SCOPE_EXTENSIONS` (`authorityV2.js`, `v3Inputs.js`), `adoptionPins.v2.json`, and `V3_DOMAIN_AUTHORITY_V2_BASE` after merge.

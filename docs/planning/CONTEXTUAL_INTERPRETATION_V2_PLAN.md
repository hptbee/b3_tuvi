# Integration plan: Contextual Interpretation V2 (2026-10-24)

**Baseline:** `main` at `f90fb2a` (#177, Contextual Star V1, merged). **Branch:** `claude/contextual-interpretation-v2`.
**Governing policy:** [INTERPRETATION_EDITORIAL_POLICY](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (owner decision OD-INTERP-01), committed first in `2b69683`.
**Release posture:** internal only, everything WITHHELD. No change to ledgers, reviewers, grants, the 14 claims, public routes or contracts, chart calculation or the calendar.

## 1. Baseline

- **V1 research packet.** `docs/knowledge/research/contextual-stars-v1/` is frozen and immutable: 147 candidates, 88 PILOT_READY and 59 EXCLUDED; coverage matrix revision 2; editorial round 3.
- **V1 exclusions.** 27 of the 59 cite topic sensitivity: kin count 11, kin harm 8, character/fate 4, health/death/harm 3, kin/fertility with no sex operand (partly) 1. The rest cite evidence or operand blockers: brightness 16, formation, undefined set, referent, text, zone, duplicates and unsatisfiable.
- **Engine.** The contextual resolver, the leaves (`birth_stem`, school-aware `tu_hoa`, blocked `brightness`), the linter and the `b3-contextual-stars/v1` profile generated from the V1 specs.
- **Linter.** `SENSITIVE_OUTCOME_TERM` is a BLOCKER on health, death, fertility and money terms. That conflicts with Rules A, B and E, which require faithful rendering of short-life or wealth symbolism. It is replaced by fidelity checks plus a certain-prediction blocker (Rule G).

## 2. Design

1. **Successor packet `contextual-stars-v2`** (additive; frozen at the end):
   - `RECLASSIFICATION.json` and `.md`: all 59 V1 exclusions, each with the 9 required fields, classified under the policy's §3 vocabulary.
   - `CLAIMS.json`: Layer A, the classical claim of each candidate. It records what the source says, its polarity, its conditions and exceptions, and its locator. It is internal and source-traceable.
   - `EDITORIAL_AUDIT.md`: where the V1 Vietnamese softened, generalised, omitted or overstated a reading.
   - `SPECS.json`: Layer B, the V2 candidates. Each is classified, has a polarity label and a `publicationRestriction`, and carries a disabled `entryDraft` when encodable. Contents:
     - the V1 ready set carried over, with ids kept and fixes applied;
     - the promoted V1 exclusions;
     - the Thiên Đồng pilot.
   - `inputs/editorial-vi.json`: Layer C, the Vietnamese interpretation per candidate, with polarity, conditions, exceptions, dispute and attribution kept.
   - A validator and its tests.
2. **Engine (reuse; no second evaluator):**
   - The profile becomes `b3-contextual-stars/v2`, generated from the V2 specs and pinned to their digest.
   - The id pattern accepts the carried-over V1 ids and new `CSI-v2-…` ids.
   - New entry fields: `classification`, `polarity`, `publicationRestriction` and `claimRef`.
   - Resolver output adds those labels per candidate. Eligibility stays WITHHELD.
   - Linter:
     - Topic terms (`SENSITIVE_OUTCOME_TERM`) become informational tags, not blockers.
     - New BLOCKERs: `CERTAIN_PERSONAL_PREDICTION` (certainty marker or second-person address combined with a health, mortality or fertility term), `POLARITY_MISMATCH` (editorial polarity label differs from the candidate's), `PRECONDITION_DROPPED` (stem, branch or co-host conditions absent from the text), `UNATTRIBUTED_CLAIM` (no traditional frame) and `TOPIC_EXCLUSION_REASON` (a spec excluded for a topic code).
     - The existing repetition, malefic, brightness-only, Tứ Hóa qualifier and contradiction checks stay.
   - Editorial fidelity regression fixtures: acceptable and unacceptable transformations for favourable and unfavourable cases.
3. **Brightness.** Not approved. C-STRICT may be used for internal analysis only, reading a clause against its own edition's table with raw labels kept; missing cells stay UNRESOLVED. The V1 F-7 proposal (a source-stated seat grade as implied) may be encoded only as a labelled `sourceSeatGrade` fact on a candidate. It never turns UNRESOLVED into MATCH unless the owner approves a brightness basis.
4. **Tứ Hóa.** The five-table comparison is unchanged.

## 3. Ownership (separate worktrees)

| Agent | Owns |
| --- | --- |
| A Classical source and semantic fidelity (Opus, high) | `contextual-stars-v2/RECLASSIFICATION.*`, `CLAIMS.json`, `EDITORIAL_AUDIT.md`; later `inputs/editorial-vi.json` and `EDITORIAL.md` |
| B Contextual rules and domain modelling (Opus, high) | `contextual-stars-v2/SPECS.json` and `SPECS.md`, including Thiên Đồng |
| C Engine, golden and fidelity tests (Opus, high) | `backend/src/knowledge/semantics/contextual*.js`, profile v2, the generator, the report, `backend/test/contextual*`, golden and fidelity fixtures, `L_CONTEXTUAL_RESOLVER.md` |
| D Independent review (Opus, high, at the end) | Review notes only |

The Lead owns the policy, the packet README, the validator, test registration, the freeze, the roadmap, the report and the PR.

## 4. Invariants

- Applicability sha `f6ba17c8…` (647/770).
- The 14 claims stay withheld, and every contextual entry stays disabled and WITHHELD.
- No public response change.
- Deterministic output.
- The V1 packet is unchanged.

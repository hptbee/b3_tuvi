# Integration plan: Contextual Star Interpretation V1 (2026-10-23)

**Baseline:** `main` at `f85426b` (#173 and #174 merged). **Branch and worktree:** `claude/contextual-star-v1` (`.claude/worktrees/contextual-star-v1`). Internal only: no public endpoint, no prose in any public response, and every candidate withheld.

## 1. What exists (from code)

| Asset | State | Relevance |
| --- | --- | --- |
| Semantic Engine V1 (`semantics/condition.js`) | Leaves: `star_present`, `star_absent`, `same_palace`, `opposite`, `branch`, `tam_hop`, `tam_phuong_tu_chinh`, `nhi_hop`, `flank_split`, `host_stars`. Kleene `and`/`or`/`not`. **`brightness`, `tu_hoa` and `marker` are blocked placeholders that always evaluate UNRESOLVED.** Pluggable `resolvers` exist through `ctx`. | The only condition evaluator; nothing replaces it. |
| 14 interpretation claims | Palace-specific (e.g. Tử Vi in Tài Bạch; Tử Vi in Huynh Đệ; Tử Phủ in Mệnh), all withheld | Already contextual; the resolver includes them. |
| Domain candidate profile (`candidateProfile.js`, `b3-domain-candidates/v1`) | 6 disabled entries (Tài Bạch, Điền Trạch), CO-1 fail-closed co-host rule, board verdicts | Same entry shape; the resolver includes them. |
| Provisional profile | Board readings that modify the 14 claims | The resolver reports them as qualifiers. |
| Contradiction diagnostics, qualifiers, brightness profiles | Brightness profiles: none approved (decision v1-018) | Brightness stays UNRESOLVED. |
| Sources | J2 (`juan2-palace/.../derived-juan2.txt`): the Mệnh section L125+ has per-star × branch entries with co-host stars and **birth-year-stem grades** (e.g. L128–134 for Tử Vi), plus counter-condition verses (L139). The palace sections L553–816 have per-star entries. Also IZQA, W1 (Ming), Star Knowledge V2. | The evidence for the matrix and the pilot. |
| Tứ Hóa | Engine table `tuHoaMap.json`; school variants recorded in `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md` | Feeds the school-aware Tứ Hóa leaf. |
| Missing palaces (Phụ Mẫu, Tử Tức, Tật Ách) | Blocked by the harm, fertility and health policy (#131) | Classified as policy-blocked, never implemented. |

## 2. Design

1. **Contextual candidate profile `b3-contextual-stars/v1`.** It reuses the candidate-profile entry shape (condition, exclusion, locators, sourceEdition, unresolvedBehaviour, boardVerdict) with additions:
   - `starId` and `palaceRole`;
   - `qualifiers` (brightness, Tứ Hóa, birth stem, co-host, malefic), each with its own source status;
   - `schoolProfile`;
   - `mutualExclusionGroup` and `precedence`;
   - `disputes`;
   - `editorialRef`.

   All entries are disabled and withheld. Ids follow `CSI-v1-<star>-<palace>-<nn>`. The candidate evaluator is generalised to read this profile rather than duplicated.
2. **New resolver leaves**, registered through `ctx.resolvers`; condition.js core is unchanged.
   - `birth_stem`: the natal year stem is in a set. It reads the chart's lunar year stem, which is an established engine fact.
   - `tu_hoa`: star X carries transformation Y under a school profile. Where the registered school tables agree for the birth stem, the result is MATCH or NO_MATCH; where they disagree, UNRESOLVED (`TU_HOA_SCHOOL_VARIANT`). A missing stem or star gives UNRESOLVED.
   - Brightness stays the blocked placeholder until a profile is approved. The trace may name the unapproved table grade, but the status is always UNRESOLVED.
3. **Resolver `semantics/contextualResolver.js`.** Gated: active only on an own data property `enabled: true`, the same as the other internal profiles.
   - **Input:** a normalized chart.
   - **Output:** deterministic and deep-frozen. Per palace and star:
     - matched candidates;
     - conditions with their per-leaf status;
     - evidence references (internal ids);
     - exclusions that fired;
     - conflicts: mutual-exclusion groups and contradictions between matched candidates, resolved by explicit precedence or left reported;
     - unresolved requirements;
     - eligibility (always withheld);
     - an optional internal preview of editorial text, only when `preview: true`.
   - It includes the 14 claims and the domain candidates as candidate sources. UNRESOLVED is never MATCH, and nothing invokes an LLM.
   - It is never imported by the pipeline, publicAnalysis, routes, app or server; an isolation test guards this.
4. **Quality diagnostics** (deterministic):
   - generic text repeated across palaces;
   - a favourable candidate that ignores a matched malefic counter-condition;
   - a brightness-only candidate;
   - a missing Tứ Hóa qualifier where the source states one;
   - contradictory matches without an explanation;
   - sensitive outcome terms;
   - certainty markers.
5. **Research packet `docs/knowledge/research/contextual-stars-v1/`** (frozen at the end):
   - the 14×12 coverage matrix: SOURCE_SUPPORTED, CONDITIONAL_SUPPORT, SOURCE_CONFLICT, INSUFFICIENT_EVIDENCE or NOT_APPLICABLE, plus a policy-blocked flag;
   - the qualifier catalog;
   - the pilot specs;
   - a validator.
6. **Pilot: Tử Vi and Thiên Phủ.** Both have the densest evidence: Mệnh entries per branch with co-host stars and birth stems, counter-conditions, palace-section entries and existing claims. A star or palace context enters only when its evidence holds up.
7. **Future DTO.** A public-safe proposal that separates structural facts, rule evaluation, available versus unresolved knowledge, publication eligibility and released content. It carries no traces or source ids. It is a document only; no endpoint is added.

## 3. Ownership (separate worktrees)

| Agent | Model | Owns |
| --- | --- | --- |
| A Classical source research | Opus, high | `docs/knowledge/research/contextual-stars-v1/COVERAGE_MATRIX.json`, `MATRIX.md`, `QUALIFIERS.json` |
| B Contextual domain modeling (pilot) | Opus, high | `docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json` and `PILOT.md` |
| C Rule engine and resolver | Opus, high | `backend/src/knowledge/semantics/contextual*.js`, `profiles/b3-contextual-stars.v1.json`, the candidateProfile generalisation, the resolver leaves, the diagnostics, the report script, tests `contextual*`, `docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md`, the DTO proposal |
| D Golden-case validation | Opus, high (after B) | `backend/test/fixtures/contextualGolden.json` and `backend/test/contextualGolden.test.mjs` |
| E Vietnamese editorial (clean-room) | Opus, high (after B) | `docs/knowledge/research/contextual-stars-v1/inputs/editorial-vi.json` |
| F Independent engineering and domain review | Opus, high (end) | review notes only |

The Lead owns registration, the packet freeze, integration, the roadmap and the report.

Nobody edits the frontend, star placement, the calendar, the 14 claims, `RECORD_GRANTS`, the release ledgers or reviewers, or existing frozen research.

## 4. Invariants

- The applicability sha is `f6ba17c8…` (647/770), and the 14 claims stay withheld.
- No public response changes: the public API contract tests, `/api/stars` and `/analyze` are unchanged.
- The same chart and profile always produce the same resolver output.

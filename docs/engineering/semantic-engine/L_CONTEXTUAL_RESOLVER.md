# L: contextual star resolver (internal, not wired)

**Gate:** `internal-contextual-resolver/v1`. **Profile:** `b3-contextual-stars` `v1`, status `PROVISIONAL_INTERNAL_CONTEXTUAL`. **Branch:** `claude/csi-engine` from `claude/contextual-star-v1` @`6f9e4eb` (plan: [CONTEXTUAL_STAR_V1_PLAN §2](../../planning/CONTEXTUAL_STAR_V1_PLAN.md)). AI engineering work (Worker C, model `claude-opus-5-5`).

**Authority.** This is engineering infrastructure. It is not a Source Review score, a human or classical-expert verification, an owner decision, or a publication or release grant. Every contextual entry is disabled in the committed file, and every candidate the resolver reports is `WITHHELD`. Nothing here changes star placement, the calendar, `interpretation-claims.json`, `eligibility.js`, `pipeline.js`, `publicAnalysis.js`, routes, `app.js`, `RECORD_GRANTS`, the release ledgers or the frontend. There is no route, and nothing calls an LLM.

Inputs:
- [A condition](A_CONDITION.md): the only evaluator; its core is unchanged.
- [B qualifiers](B_QUALIFIERS.md): exclusions are conditions, never new operators.
- [C contradiction](C_CONTRADICTION.md): a contradiction never picks a winner by itself.
- [J provisional profile](J_PROVISIONAL_PROFILE.md) and [K domain candidates](K_DOMAIN_CANDIDATES.md): the pattern followed, and the shared core.

## 1. Files

| File | Role |
| --- | --- |
| `backend/src/knowledge/semantics/candidateProfile.js` | Domain profile, unchanged in behaviour. It now exports the shared core `CANDIDATE_CORE`. |
| `backend/src/knowledge/semantics/contextualProfile.js` | The `b3-contextual-stars/v1` kind on the shared core: validation, `withEnabledContextualEntries`, `evaluateContextualEntry`. It is the only contextual module that imports the domain profile module. |
| `backend/src/knowledge/semantics/contextualLeaves.js` | The `birth_stem`, `tu_hoa` and `brightness` resolver leaves, the school-table validator and `chartContextOf`. |
| `backend/src/knowledge/semantics/contextualResolver.js` | `resolveContextualInterpretation`, `CONTEXTUAL_SOURCES` |
| `backend/src/knowledge/semantics/contextualQuality.js` | `lintContextualProfile`, the deterministic quality linter |
| `backend/src/knowledge/semantics/profiles/b3-contextual-stars.v1.json` | The profile. It holds no entry until the pilot specs arrive; every future entry must be `enabled: false`. |
| `backend/src/knowledge/semantics/profiles/tu-hoa-school-tables.v1.json` | The four research Tứ Hóa tables, with provenance |
| `backend/scripts/contextualReport.mjs` | The cohort report (`--write` / `--check`) |
| `docs/engineering/semantic-engine/contextual-report.json` | The committed report |
| `backend/test/contextualLeaves.test.mjs`, `contextualResolver.test.mjs`, `contextualQuality.test.mjs` | Tests, including the isolation guard |

## 2. Generalisation (no second engine)

`candidateProfile.js` keeps its imports, its exports and its output. Its machinery was refactored into functions that take a *profile kind*, and these are exported frozen as `CANDIDATE_CORE`:

- `snapshot`: a bounded plain-data copy.
- `treeProblems(root, leaves?)`: the K grammar, plus an optional map of resolver-leaf validators. The domain kind passes none, so its grammar is byte-for-byte the K grammar.
- `locatorProblems` and `sensitivityProblems`.
- `validateProfileWith(kind, raw)`: whole-profile, fail-closed validation. It covers the identity, status and authority checks, the retired ids, the 64-entry bound and the deep freeze.
- `evaluateCandidateEntry(entry, factsOf, evaluate?)`: the K §3 semantics, `DISABLED` / `NO_MATCH` / `UNRESOLVED` / `MATCH` / `EXCLUDED`. It returns the engine result of each part, so a caller can trace it.
- `chartFactsReader`: lazy and fail-closed. A Proxy or a throwing getter gives `CHART_UNREADABLE`.

`validateCandidateProfile` is `validateProfileWith(DOMAIN_KIND, raw)`. `evaluateDomainCandidates` projects `evaluateCandidateEntry` onto the old `{entryId, candidateId, palace, result, reasons}` records.

Evidence that nothing changed:
- A sha256 over all 1,152 cohort outputs, as-if-enabled, plus a rejected-profile message was identical before and after the refactor.
- `candidateProfile`, `domainCandidateAgreement`, `domainCandidateOracle` and `domainCandidateSynthetic` pass.
- `domainCandidateReport.mjs --check` passes.

**One guard edit.** The K isolation test lists the files allowed to name the domain profile. It now also lists `contextualProfile.js`, which is unavoidable once the domain candidates are a resolver source. The contextual guard (§7) proves that `contextualProfile.js` is itself unreachable from every runtime entry, so isolation holds transitively. The import-pin assertion on `candidateProfile.js` is unchanged.

## 3. Profile `b3-contextual-stars/v1`

Profile keys are exactly `profileId`, `version`, `status`, `authority`, `researchRef`, `schoolTablesRef` (= `tu-hoa-school-tables/v1`), `retiredEntryIds` and `entries`. The authority text must state PROVISIONAL INTERNAL, that it is not an approval, and that it is not a publication or release grant.

| Entry field | Rule |
| --- | --- |
| `entryId` | `CSI-v1-<starId>-<palaceRole>-<nn>`. It must name the entry's own `starId` and `palaceRole`. Unique, and never a retired id. |
| `starId` | A catalog star id, not a marker |
| `palaceRole` | A function palace id, not the Thân overlay |
| `scope` | An UPPER_CASE code. Two matching candidates with the same scope are a duplicate (§5). |
| `valence` | `FAVOURABLE`, `UNFAVOURABLE`, `MIXED` or `NEUTRAL`. It is used for opposite-valence conflicts and for the linter. |
| `locators`, `sourceEdition`, `sourceProfile`, `confidence`, `boardVerdict`, `sensitivity`, `unresolvedBehaviour`, `rollback`, `enabled` | As in K, through the same functions. `REJECTED` and `ABSTAIN_INSUFFICIENT_EVIDENCE` can never be enabled. |
| `schoolProfile` | A lower-case profile id, for example `vn-tam-hop-default` |
| `condition` | A required tree. It must place `starId` in `palaceRole` positively (`star_present`, `same_palace` or `host_stars`, not under `not`). |
| `exclusion` | A tree or `null` |
| `qualifiers` | Exactly `brightness`, `tu_hoa`, `birth_stem`, `coHost` and `malefic`, each `{status, evidence?}`. The status is `ENCODED`, `BLOCKED`, `DISPUTED`, `NOT_STATED` or `NOT_APPLICABLE`. `ENCODED`, `BLOCKED` and `DISPUTED` need `evidence`: 1..8 locator indexes of the entry. |
| `mutualExclusionGroup` | `null` or `MX-<id>` |
| `precedence` | `null` or an integer 1..99; the lower number wins (§5) |
| `disputes` | 0..8 entries of `{code, against, evidence}`. `code` is `SOURCE_CONFLICT`, `SCHOOL_VARIANT`, `READING_DISPUTE` or `TRANSCRIPTION_UNCERTAIN`. `against` is `null`, another entry of the profile, a shipped claim id or a `DE-Pn-nn` id. |
| `editorialRef` | `null` or an id of an editorial text, which is held outside the profile |

**Qualifier consistency** is checked against the trees, and any mismatch invalidates the profile:
- `brightness` is never `ENCODED`. A brightness leaf or placeholder requires `BLOCKED`.
- `tu_hoa` is `ENCODED` if and only if a `tu_hoa` leaf is present. A `tu_hoa` placeholder requires `BLOCKED` or `DISPUTED`.
- `birth_stem` is `ENCODED` if and only if a `birth_stem` leaf is present.
- `coHost` `ENCODED` needs a `host_stars` or `same_palace` leaf on the palace.
- `malefic` `ENCODED` needs an exclusion.

## 4. Resolver leaves (`ctx.resolvers`; condition.js core unchanged)

| Leaf | Shape | MATCH / NO_MATCH | UNRESOLVED (detail code) |
| --- | --- | --- | --- |
| `birth_stem` | `{op, stems}`: 1..10 distinct `THIEN_CAN` names | The natal stem `lunar.canIndex` is or is not in `stems` | No stem, or an out-of-range or non-integer index (`BIRTH_STEM_MISSING`). `lunar.canName` disagrees with the index (`BIRTH_STEM_INCONSISTENT`). |
| `tu_hoa` | `{op, target, star, hoa}`: a function palace, a star that carries some hóa in some registered table, and `hoa_loc`, `hoa_quyen`, `hoa_khoa` or `hoa_ky` | Every registered table gives the same outcome: MATCH if the table's carrier for (stem, hoa) is `star` **and** `star` sits in `target`, otherwise NO_MATCH (`TU_HOA_ALL_TABLES_AGREE`) | The tables give different outcomes (`TU_HOA_SCHOOL_VARIANT`, with each table's outcome and the carriers). Other causes: no stem; the star is not placed (`STAR_MISSING`); forged or failed facts (`CHART_FACTS_MISSING`). |
| `brightness` | `{op, target, star, grades}`: 1..5 distinct of M, V, Đ, B, H | never | Always `BRIGHTNESS_UNAPPROVED` (decision v1-018). The detail names the engine's unapproved grade as a fact only. |

**Strict and bounded.**
- Each resolver reads a bounded plain copy of its leaf. A malformed or hostile leaf (getter, Proxy, extra key) gives `INVALID_LEAF`, never a throw.
- Profile validation rejects the same shapes up front.
- Star placement comes from the trusted normalized chart behind the facts snapshot (`normalizedFacts`), so a forged snapshot is never trusted.
- A leaf answers the engine with a status only. Its code and evidence go to a per-evaluation `details` list, which the trace carries.
- Without these resolvers the engine still blocks `brightness` and `tu_hoa` (`BLOCKED_OPERATOR`) and rejects `birth_stem` (`UNKNOWN_OPERATOR`).

**Outcome agreement, not cell agreement.** The tables are compared on the leaf's *outcome*. If the star is not in `target`, every table gives NO_MATCH, even on a disputed cell. This is sound because the hóa attaches to the palace that holds the listed star (matrix `calculationVsMeaning`).

**Registered tables.** `RUNTIME_ENGINE` is read live from `backend/src/data/tuHoaMap.json` and never copied. The other four are `MING_W1_AI`, `QING_WS2`, `T1_TANBIEN` and `IZTRO_DOC`. They are encoded as catalog star ids from [TU_HOA_VARIANT_MATRIX.json](../../knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json), pinned by its LF sha256, with each table's witness, verification state (`HW-01`, `HW-09`) and the ten row locators. `IZTRO_CODE` is the same profile as `IZTRO_DOC`, so it is not a second table.

[TU_VI_SCHOOL_VARIANTS.md](../../tuvi/TU_VI_SCHOOL_VARIANTS.md) settles the engine's P0 Tứ Hóa rule but lists no variant table, so the variant cells come from the wave-3 matrix instead. The tables disagree on exactly the matrix's four cells:

| Stem | Hóa | Disagreement |
| --- | --- | --- |
| Canh | Khoa | Thái Âm vs Thiên Đồng (Ming) |
| Canh | Kỵ | Thiên Đồng vs Thiên Tướng (Ming) |
| Tân | Quyền | Thái Dương vs Thiên Lương (T1, a probable text-layer typo) |
| Nhâm | Khoa | Tả Phù vs Thiên Phủ (Ming and Qing) |

The status is `RESEARCH_TABLES_NO_PROFILE_CHOSEN`. Choosing a school is an owner decision. Until then a disputed cell abstains.

## 5. Resolver

```js
resolveContextualInterpretation(normalizedChart, { enabled: true, profiles?: { contextual?, domain? }, asIfEnabled?: false, preview?: false, editorial?: {} })
// gate off: { enabled: false, gate }                                                  (frozen; nothing is read)
// gate on:  { enabled, gate, version, leafVersion, ok, errors, options, sources, chart: { readable, factsOk, birthStemStatus },
//             eligibility: { status: 'WITHHELD', reasons }, contexts: [...], summary }  (deep-frozen)
```

**Gate.**
- `enabled` must be an own enumerable data property exactly `true`. A getter, an inherited or non-enumerable property, `'true'`, `1` or Proxy options leave the gate off, and a getter is never invoked.
- `preview` and `asIfEnabled` follow the same rule.
- Supplied `profiles` are validated whole. Any problem gives `ok: false` and no contexts.
- `editorial` must be a plain object of id to non-empty text, at most 4096 characters each.

**Chart.**
- The chart is copied once as bounded plain data, and everything after that reads only the copy.
- A Proxy, an accessor or a non-object chart is unreadable. Every candidate is then `UNRESOLVED`, and `starPresent` is `UNRESOLVED`.
- The natal stem comes from `lunar.canIndex`, so the chart must be normalized with `lunarInfo`, as the pipeline and the cohort charts are.

**Candidate sources.**

| Source | Evaluation | Placement (palace x star) |
| --- | --- | --- |
| `CONTEXTUAL` | `evaluateContextualEntry`: the shared core plus the three leaves | `palaceRole` x `starId` |
| `CLAIM` | The 14 claims. The gate is **read** from the unchanged `interpretChart` (host statement, not the Thân overlay): `eligible` gives MATCH; a binding that is not verified, or runtime conditions not evaluated, give UNRESOLVED; otherwise NO_MATCH (the same rule as `interpretationApplicability.mjs`). | The claim palace x the main stars named positively in its `conditionTree` on that palace. For the formula claim, the `samePalace` stars of its `rulesV2.json` rule. |
| `DOMAIN_CANDIDATE` | The shared core on the domain profile | The palace x the main stars named positively in the condition, or every named star when there is no main star (DE-P2-05: Kình Dương) |

A disabled entry is `DISABLED` and is not evaluated. `asIfEnabled: true` evaluates every entry as if enabled, as the cohort reports do, but never a `REJECTED` or `ABSTAIN` entry. Either way `committedEnabled` and the eligibility reason `ENTRY_DISABLED_IN_PROFILE` record the committed state.

**Per palace x star context.** Contexts are ordered by palace order, then by star id. Candidates are ordered by source (CONTEXTUAL, CLAIM, DOMAIN_CANDIDATE), then by id.

| Key | Content |
| --- | --- |
| `starPresent` | `star_present` of the star in the palace: MATCH, NO_MATCH or UNRESOLVED |
| `matched`, `noMatch`, `excluded`, `unresolved`, `disabled` | Candidate ids. `noMatch` includes `excluded`. |
| `candidates[]` | The fields in the next table |
| `conflicts[]` | `{kind, group, candidateIds, explained, resolution: {mode, winner, suppressed}}`, described below |
| `duplicates[]` | `{scope, candidateIds}`: at least two MATCH candidates with the same non-null scope |
| `unresolvedRequirements[]` | `{candidateId, part, path, operand, code}` |
| `eligibility` | `{status: 'WITHHELD', reasons}` |

Each `candidates[]` record holds:

| Field | Content |
| --- | --- |
| `id`, `source`, `palace`, `starIds`, `scope`, `valence`, `mutualExclusionGroup`, `precedence`, `disputes`, `committedEnabled` | Identity, placement and the contextual fields |
| `result`, `reasons` | The K reason codes. A claim has `CLAIM_<pipeline reason>`. |
| `trace` | Per part `{status, leaves: [{path, op, status}], details}`. A claim's trace is its gate result plus the pipeline's `layers`. |
| `exclusionsFired`, `exclusionsUnresolved` | Paths of the top-level exclusion items |
| `evidence` | `{internalIds, locatorIds}`. Locator ids are `<entryId>#L<k>`; no file content. |
| `unresolvedRequirements` | `{part, path, operand, code}` for each UNRESOLVED leaf of the deciding part |
| `eligibility` | `WITHHELD`, with reasons |
| `preview` | Only with `preview: true` (see below) |

**Conflicts and duplicates.**
- **MUTUAL_EXCLUSION:** at least two MATCH candidates in one group.
- **OPPOSITE_VALENCE:** a FAVOURABLE and an UNFAVOURABLE candidate both MATCH and are not in a shared group. The conflict is `explained` only when a dispute between them is declared.
- **Resolution:** `EXPLICIT_PRECEDENCE` only when every candidate in the conflict has an integer precedence and the minimum is unique. Otherwise `REPORT_BOTH_WITH_CONFLICT`. Precedence never changes a result or eligibility.
- **Duplicates:** at least two MATCH candidates with the same non-null scope. Claims and domain candidates have a null scope and an `UNSPECIFIED` valence, so they are never paired.

**Requirement codes.**

| Kind | Codes |
| --- | --- |
| Placeholder | `BRIGHTNESS_PLACEHOLDER`, `TU_HOA_PLACEHOLDER`, `FORMATION_PLACEHOLDER`, ... |
| Leaf | `BRIGHTNESS_UNAPPROVED`, `TU_HOA_SCHOOL_VARIANT`, `BIRTH_STEM_MISSING`, `BIRTH_STEM_INCONSISTENT`, `STAR_MISSING`, `CHART_FACTS_MISSING`, `INVALID_LEAF` |
| Chart | `CHART_UNREADABLE`, `CHART_FACTS_MISSING` |
| Claim | `CLAIM_BINDING_UNVERIFIED`, `CLAIM_CONDITIONS_NOT_EVALUATED`, `CLAIM_GATE_UNAVAILABLE` |

**Eligibility** is always `WITHHELD`. The base reasons are `INTERNAL_RESOLVER_ONLY` and `NO_PUBLICATION_OR_RELEASE_GRANT`. Each source adds its own: `CONTEXTUAL_ENTRY_PROVISIONAL`, `CLAIM_RELEASE_WITHHELD` or `DOMAIN_CANDIDATE_PROVISIONAL`. A candidate that did not match adds `NOT_MATCHED`; an UNRESOLVED one adds `UNRESOLVED_FAIL_CLOSED`.

**Preview** is off by default; without it the output carries no `preview` key and no text. With `preview: true`, each contextual candidate carries one of:
- `INTERNAL_PREVIEW_NOT_RELEASED` and the text: a MATCH whose `editorialRef` is in `editorial`;
- `NOT_MATCHED`;
- `NO_EDITORIAL_REF`;
- `EDITORIAL_UNAVAILABLE`.

Claims and domain candidates never carry a preview. Until the clean-room editorial file exists, the caller supplies `editorial`.

**Invariants.**
- UNRESOLVED is never MATCH, and the same chart and options always give byte-identical JSON.
- Inputs are not mutated, and no module state is written.

## 6. Quality diagnostics (`lintContextualProfile`)

`lintContextualProfile(profile, { editorial?, qualifierCatalog?, conflicts? })` returns a deep-frozen `{version, ok, errors, findings: [{code, severity, entryIds, detail}], counts}`, sorted. It is pure: fixed term lists and thresholds, no model and no network. An invalid profile, catalog, editorial map or conflict list gives `ok: false`.

| Code | Severity | Detects |
| --- | --- | --- |
| `GENERIC_REPETITION` | WARNING | One star, two palaces, identical text (`IDENTICAL`) or a word-bigram Dice score of at least 0.8 (`NEAR_IDENTICAL`). The text is NFC-lowercased, with palace names and punctuation removed first. |
| `FAVOURABLE_IGNORES_MALEFIC` | BLOCKER | A FAVOURABLE entry whose sources name a malefic (`malefic` status `ENCODED`, `BLOCKED` or `DISPUTED`, or a catalog row), with no exclusion that names Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp or Hóa Kỵ |
| `BRIGHTNESS_ONLY_CONDITION` | BLOCKER | Every determinant of the condition other than the star anchor is a brightness leaf or placeholder |
| `MISSING_TU_HOA_QUALIFIER` | BLOCKER | The qualifier catalog states Tứ Hóa for the star x palace, but the entry says `NOT_STATED` or `NOT_APPLICABLE`. Other qualifiers are reported as `MISSING_QUALIFIER` (WARNING). |
| `CONTRADICTION_UNEXPLAINED` | BLOCKER | Opposite valence on one star x palace with no shared group and no dispute, unless the pair provably cannot co-match: disjoint required branches or birth stems in the conjunction |
| `CONTRADICTORY_MATCH_UNEXPLAINED` | BLOCKER | A resolver conflict, passed in, with `explained: false` |
| `SENSITIVE_OUTCOME_TERM` | BLOCKER | Whole-word health, death, fertility or money-prediction terms. Palace names such as Tật Ách are ignored. |
| `CERTAINTY_MARKER` | BLOCKER | `chắc chắn`, `chắc hẳn`, `nhất định`, `sẽ`, `ắt`, `ắt hẳn`, `ắt là`, `tất nhiên`, `dĩ nhiên`, `đảm bảo`, `luôn luôn`, `không tránh khỏi`, `không thể tránh`, `100%` |
| `EDITORIAL_TEXT_MISSING` | INFO | An `editorialRef` with no supplied text |

The catalog input is an internal row shape, `{starId, palaceRole, qualifier, status: SOURCE_STATED | NOT_STATED}`. The research `QUALIFIERS.json` (Worker A) is mapped onto it when it lands.

## 7. Isolation

- No contextual module, profile or table is reachable from `server.js`, `app.js`, `pipeline.js`, `eligibility.js`, `publicAnalysis.js` or any file under `src/routes` (import-graph walk).
- No other file under `backend/src` or `backend/scripts` names them, apart from `contextualReport.mjs` and `runTests.mjs` (text scan).
- The imports of the four modules are pinned, and none uses fetch, http, net, `process.env` or a file write.
- `app.js` has no contextual route.
- The resolver *reads* the pipeline. The pipeline never reads the resolver.

## 8. Report

`node backend/scripts/contextualReport.mjs [--write | --check]` runs the resolver with `asIfEnabled: true` over the fixed 1,152-chart cohort and writes `contextual-report.json`. Per candidate it records the MATCH, NO_MATCH, EXCLUDED and UNRESOLVED counts and the requirement codes. It also records conflicts by kind and mode, duplicates by scope, and the default totals.

The cross-checks below fail `--check`:
- The default totals are 647 / 770, and the applicability sha starts `f6ba17c8` and equals the shadow-parity report.
- Each claim's MATCH / NO_MATCH / UNRESOLVED equals the applicability report's positive / negative / unresolved. The claim MATCH counts sum to 770.
- Each domain candidate's MATCH / EXCLUDED / UNRESOLVED equals its committed `cohortDelta`.
- Every committed entry is disabled, and every candidate is WITHHELD on every chart.

Today the report holds 20 candidates: the 14 claims and the 6 domain candidates, with no contextual entry yet. 665 charts have any MATCH, which is 647 plus the domain gain of 18. There are 0 conflicts and 0 duplicates.

## 9. Limits and open items

- **No real contextual entry yet.** The pilot specs (Worker B, `docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json`) become entries in the committed profile, all disabled. Their report rows then appear, and the report is rewritten.
- Brightness never resolves until a profile is approved. A Tứ Hóa variant cell abstains until an owner chooses a table.
- The T1 Tân Quyền reading, a probable typo, makes the Tân Quyền cell abstain. Removing it would be a research decision, not an engine change.
- Claims and domain candidates carry no valence or scope, so they never produce conflicts or duplicates.
- The provisional editorial profile ([J](J_PROVISIONAL_PROFILE.md)) is not yet a source.
- The future public-safe shape is a proposal only: [CONTEXTUAL_DTO_PROPOSAL](CONTEXTUAL_DTO_PROPOSAL.md).

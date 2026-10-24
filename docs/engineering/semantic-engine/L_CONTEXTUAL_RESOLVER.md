# L: contextual star resolver (internal, not wired)

**Gate:** `internal-contextual-resolver/v1`. **Profile:** `b3-contextual-stars` `v1`, status `PROVISIONAL_INTERNAL_CONTEXTUAL`. **Branches:** engine `claude/csi-engine` from `claude/contextual-star-v1` @`6f9e4eb`; pilot load `claude/csi-profile` from `claude/contextual-star-v1` @`ecf2ad7` (plan: [CONTEXTUAL_STAR_V1_PLAN §2](../../planning/CONTEXTUAL_STAR_V1_PLAN.md)). AI engineering work (Worker C, model `claude-opus-5-5`).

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
| `backend/src/knowledge/semantics/contextualQuality.js` | `lintContextualProfile`, the deterministic quality linter, and `researchQualifierCatalog`, the mapping of the research `QUALIFIERS.json` onto the linter's catalog rows |
| `backend/src/knowledge/semantics/profiles/b3-contextual-stars.v1.json` | The profile: 88 pilot entries (Tử Vi and Thiên Phủ; spec revision 3), all `enabled: false`. Generated; never edited by hand. |
| `backend/src/knowledge/semantics/profiles/tu-hoa-school-tables.v1.json` | The four research Tứ Hóa tables, with provenance |
| `backend/scripts/buildContextualProfile.mjs` | The profile generator (`--write` / `--check`), from `PILOT_SPECS.json` (§3.2) |
| `backend/scripts/contextualReport.mjs` | The cohort report (`--write` / `--check`) |
| `backend/scripts/contextualPreview.mjs` | The internal developer preview CLI (§8.1) |
| `docs/engineering/semantic-engine/contextual-report.json` | The committed report |
| `backend/test/contextualLeaves.test.mjs`, `contextualResolver.test.mjs`, `contextualQuality.test.mjs` | Tests, including the isolation guard and the real-profile tests |

## 2. Generalisation (no second engine)

`candidateProfile.js` keeps its imports, its exports and its output. Its machinery was refactored into functions that take a *profile kind*, and these are exported frozen as `CANDIDATE_CORE`:

- `snapshot`: a bounded plain-data copy.
- `treeProblems(root, leaves?)`: the K grammar, plus an optional map of resolver-leaf validators. The domain kind passes none, so its grammar is byte-for-byte the K grammar.
- `locatorProblems` and `sensitivityProblems`.
- `validateProfileWith(kind, raw)`: whole-profile, fail-closed validation. It covers the identity, status and authority checks, the retired ids, the entry and data-node bounds and the deep freeze. A kind may name its own `bounds`; without them the domain bounds apply (`DEFAULT_BOUNDS`: 64 entries, 8,192 data nodes). See §3.1.
- `evaluateCandidateEntry(entry, factsOf, evaluate?)`: the K §3 semantics, `DISABLED` / `NO_MATCH` / `UNRESOLVED` / `MATCH` / `EXCLUDED`. It returns the engine result of each part, so a caller can trace it.
- `chartFactsReader`: lazy and fail-closed. A Proxy or a throwing getter gives `CHART_UNREADABLE`.

`validateCandidateProfile` is `validateProfileWith(DOMAIN_KIND, raw)`. `evaluateDomainCandidates` projects `evaluateCandidateEntry` onto the old `{entryId, candidateId, palace, result, reasons}` records.

Evidence that nothing changed:
- A sha256 over all 1,152 cohort outputs, as-if-enabled, plus a rejected-profile message was identical before and after the refactor.
- `candidateProfile`, `domainCandidateAgreement`, `domainCandidateOracle` and `domainCandidateSynthetic` pass.
- `domainCandidateReport.mjs --check` passes.

**One guard edit.** The K isolation test lists the files allowed to name the domain profile. It now also lists `contextualProfile.js`, which is unavoidable once the domain candidates are a resolver source. The contextual guard (§7) proves that `contextualProfile.js` is itself unreachable from every runtime entry, so isolation holds transitively. The import-pin assertion on `candidateProfile.js` is unchanged.

## 3. Profile `b3-contextual-stars/v1`

Profile keys are exactly `profileId`, `version`, `status`, `authority`, `researchRef`, `schoolTablesRef` (= `tu-hoa-school-tables/v1`), `generatedFrom`, `verdictProvenance`, `retiredEntryIds` and `entries`. The authority text must state PROVISIONAL INTERNAL, that it is not an approval, and that it is not a publication or release grant.

| Profile field | Rule |
| --- | --- |
| `generatedFrom` | `{specs, specsLfSha256, generator}`: the specs file under `docs/knowledge`, its LF sha256, and the generator under `backend/scripts`. It pins the profile to the exact specs it was built from. |
| `verdictProvenance` | `{boardVerdict: "AI_PROPOSAL", confidence: "AI_PROPOSAL", proposedBy, boardRuling: null, note}`. The note must say it is not a board ruling. Every entry's `boardVerdict` and `confidence` are Worker B's AI proposals; no board, owner, Source Review or expert has ruled. Any other value is invalid, so a ruling can only be recorded through a deliberate schema change. |

| Entry field | Rule |
| --- | --- |
| `entryId` | `CSI-v1-<starId>-<palaceRole>-<nn>`. It must name the entry's own `starId` and `palaceRole`. Unique, and never a retired id. |
| `starId` | A catalog star id, not a marker |
| `palaceRole` | A function palace id, not the Thân overlay |
| `scope` | An UPPER_CASE code. Two matching candidates with the same scope are a duplicate (§5). |
| `valence` | `FAVOURABLE`, `UNFAVOURABLE`, `MIXED` or `NEUTRAL`. It is used for opposite-valence conflicts and for the linter. |
| `locators`, `sourceEdition`, `sourceProfile`, `confidence`, `boardVerdict`, `sensitivity`, `unresolvedBehaviour`, `rollback`, `enabled` | As in K, through the same functions. `REJECTED` and `ABSTAIN_INSUFFICIENT_EVIDENCE` can never be enabled. |
| `schoolProfile` | A lower-case profile id, for example `vn-tam-hop-default` |
| `condition` | A required tree. It must place `starId` in `palaceRole` with an anchor (`star_present`, `same_palace` or `host_stars` naming it) that is the root, or a direct conjunct of a root `and`. An anchor under `or` or `not`, or deeper, is rejected, because it would let the entry MATCH while the star is absent. |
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
- `malefic` `ENCODED` needs an exclusion, or a condition that names a malefic positively. The second form covers an unfavourable reading whose clause *is* the malefic case, such as Thiên Phủ with Địa Kiếp (J2:246). A leaf names a malefic (`namesMalefic`) in two cases:
  - it is a placement leaf (`star_present`, `same_palace`, `host_stars`, `tam_hop`, `tam_phuong_tu_chinh`, `opposite`, `nhi_hop`, `flank_split`) on one of the six sát (`MALEFIC_STARS`);
  - it is a `tu_hoa` leaf with `hoa: "hoa_ky"`.

**No Tứ Hóa star as a structural operand.** A star of category `tu_hoa` (Hóa Lộc, Quyền, Khoa or Kỵ) is rejected as an operand of `star_present`, `star_absent`, `same_palace`, `host_stars`, `tam_hop`, `tam_phuong_tu_chinh`, `opposite`, `nhi_hop`, `flank_split` or `brightness`. The `tu_hoa` leaf is required instead.

The engine places those stars from its own table (`tuHoaMap.json`) only. So `star_present(<palace>, hoa_ky)` would be determinate on a school-variant cell where the `tu_hoa` leaf abstains (`TU_HOA_SCHOOL_VARIANT`): a silent choice of school. For the same reason Hóa Kỵ is no longer in `MALEFIC_STARS`. The committed profile has no such operand.

### 3.1 Bounds (contextual kind only)

| Bound | Domain kind (unchanged) | Contextual kind |
| --- | --- | --- |
| Entries per profile | 64 | 160 |
| Snapshot data nodes per profile | 8,192 | 24,576 |
| Per tree (contract `LIMITS`) | 64 nodes, depth 8, 8 children | the same, unchanged |

The pilot holds 88 entries and 15,046 data nodes (spec revision 3; the first load held 99 entries and 16,083 nodes); the largest entry has 381. The new bounds allow 82% more entries and 63% more nodes than the pilot uses.

**Why raise the bounds rather than split.** The bounds exist so that untrusted input cannot make validation unbounded. The committed contextual profile is not that kind of input:
- It is generated from the specs, which are pinned by `generatedFrom.specsLfSha256`.
- `buildContextualProfile.mjs --check` and the real-profile test require the committed file to equal the generator output byte for byte, and the report records the file's LF sha256.
- It is imported once at module load and frozen.

The resolver's `profiles.contextual` option is an internal engineering hook, with no route or caller outside tests. It is still validated whole under the same finite bound, so work stays linear in a fixed maximum.

Splitting per star would need a registry of sha-pinned files. It would also cut the cross-entry checks (disputes `against` another entry, mutual-exclusion groups and the linter's contradiction pass), which today run over one profile. Neither split is needed while all pilot entries fit one bounded file. The per-tree bound is the one that limits evaluation cost per chart, and it is unchanged.

### 3.2 Generation from the pilot specs

`node backend/scripts/buildContextualProfile.mjs [--write | --check]` reads `docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json`, which is read only.
- Each `PILOT_READY` candidate's `entryDraft` becomes exactly one entry, in spec order. An EXCLUDED candidate never becomes an entry.
- `enabled` stays `false`.
- `editorialRef` is set to the candidate id. That id is the key of Worker E's `inputs/editorial-vi.json` (`b3.contextual-editorial-vi/1`).
- The only other change is a listed qualifier fix (`QUALIFIER_FIXES`). A fix is allowed only where the same spec candidate states the evidence, and the trees are never changed. Spec revision 3 (88 PILOT_READY, 59 EXCLUDED) needs no fix: the list is empty. The three earlier fixes (`malefic` ENCODED through the condition) named `thien_phu-menh-12`, `thien_phu-menh-13` and `tu_vi-menh-16`, which are now EXCLUDED.

The generator refuses to write when any of these fail:
- the specs drift (for example a draft whose trees differ from the candidate's, or a fix that no longer applies);
- profile validation;
- the linter reports a BLOCKER;
- a `MISSING_QUALIFIER` warning has no classification, or a classification no longer matches a warning.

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

`committedEnabled` is read from the committed default profile by entry id, never from a caller-supplied profile. An entry that is not in the committed profile is `false`. Each of `sources.contextual` and `sources.domain` reports:
- `profileId`, `version` and `entries`;
- `overridden`: whether the caller supplied the profile;
- `profileSha256`: the sha256 of the profile's canonical JSON, with keys sorted at every level and entries sorted by `entryId`. It is LF-free and independent of key and entry order.
- `matchesCommitted`: whether that sha equals the committed profile's.

**Anchor invariant.** A contextual MATCH also requires `star_present` MATCH for its own palace and star. Otherwise the result is UNRESOLVED, with the reasons `ANCHOR_NOT_PRESENT` and `FAIL_CLOSED` and the requirement `{part: condition, path: $, operand: anchor, code: ANCHOR_NOT_PRESENT}`. This is the run-time guard behind the anchor rule of §3, and a valid profile never triggers it.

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
- **DECLARED_DISPUTE:** two candidates both MATCH, and one declares a `SOURCE_CONFLICT` dispute `against` the other, whatever their valence. This covers MIXED and NEUTRAL entries, which never form OPPOSITE_VALENCE. It is always `explained`, with mode `REPORT_BOTH_WITH_CONFLICT` and no winner. It is not reported for a pair that a MUTUAL_EXCLUSION or OPPOSITE_VALENCE conflict already covers. A dispute never creates a conflict between candidates that do not both MATCH.
- **Resolution:** `EXPLICIT_PRECEDENCE` only when every candidate in the conflict has an integer precedence and the minimum is unique. Otherwise `REPORT_BOTH_WITH_CONFLICT`. Precedence never changes a result or eligibility.
- **Duplicates:** at least two MATCH candidates with the same non-null scope. Claims and domain candidates have a null scope and an `UNSPECIFIED` valence, so they are never paired.

**Requirement codes.**

| Kind | Codes |
| --- | --- |
| Placeholder | `BRIGHTNESS_PLACEHOLDER`, `TU_HOA_PLACEHOLDER`, `FORMATION_PLACEHOLDER`, ... |
| Leaf | `BRIGHTNESS_UNAPPROVED`, `TU_HOA_SCHOOL_VARIANT`, `BIRTH_STEM_MISSING`, `BIRTH_STEM_INCONSISTENT`, `STAR_MISSING`, `CHART_FACTS_MISSING`, `INVALID_LEAF` |
| Chart | `CHART_UNREADABLE`, `CHART_FACTS_MISSING` |
| Anchor | `ANCHOR_NOT_PRESENT` (run-time invariant, §5) |
| Claim | `CLAIM_BINDING_UNVERIFIED`, `CLAIM_CONDITIONS_NOT_EVALUATED`, `CLAIM_GATE_UNAVAILABLE` |

**Eligibility** is always `WITHHELD`. The base reasons are `INTERNAL_RESOLVER_ONLY` and `NO_PUBLICATION_OR_RELEASE_GRANT`. Each source adds its own: `CONTEXTUAL_ENTRY_PROVISIONAL`, `CLAIM_RELEASE_WITHHELD` or `DOMAIN_CANDIDATE_PROVISIONAL`. A candidate that did not match adds `NOT_MATCHED`; an UNRESOLVED one adds `UNRESOLVED_FAIL_CLOSED`.

**Preview** is off by default; without it the output carries no `preview` key and no text. With `preview: true`, each contextual candidate carries one of:
- `INTERNAL_PREVIEW_NOT_RELEASED` and the text: a MATCH whose `editorialRef` is in `editorial`;
- `NOT_MATCHED`;
- `NO_EDITORIAL_REF`;
- `EDITORIAL_UNAVAILABLE`.

Claims and domain candidates never carry a preview. The resolver never reads a file: the caller supplies `editorial`. The developer CLI (§8.1) builds it from the clean-room file `inputs/editorial-vi.json`.

**Invariants.**
- UNRESOLVED is never MATCH, and the same chart and options always give byte-identical JSON.
- Inputs are not mutated, and no module state is written.

## 6. Quality diagnostics (`lintContextualProfile`)

`lintContextualProfile(profile, { editorial?, qualifierCatalog?, conflicts? })` returns a deep-frozen `{version, ok, errors, findings: [{code, severity, entryIds, detail}], counts}`, sorted. It is pure: fixed term lists and thresholds, no model and no network. An invalid profile, catalog, editorial map or conflict list gives `ok: false`.

| Code | Severity | Detects |
| --- | --- | --- |
| `GENERIC_REPETITION` | WARNING | One star, two palaces, identical text (`IDENTICAL`) or a word-bigram Dice score of at least 0.8 (`NEAR_IDENTICAL`). The text is NFC-lowercased, with palace names and punctuation removed first. |
| `FAVOURABLE_IGNORES_MALEFIC` | BLOCKER | A FAVOURABLE entry whose sources name a malefic (`malefic` status `ENCODED`, `BLOCKED` or `DISPUTED`, or a catalog row), with no exclusion that names a malefic (`namesMalefic`). That means a placement leaf on Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp, or a `tu_hoa` leaf for Hóa Kỵ. |
| `BRIGHTNESS_ONLY_CONDITION` | BLOCKER | Every determinant of the condition other than the star anchor is a brightness leaf or placeholder |
| `MISSING_TU_HOA_QUALIFIER` | BLOCKER | The qualifier catalog states Tứ Hóa for the star x palace, but the entry says `NOT_STATED` or `NOT_APPLICABLE`. Other qualifiers are reported as `MISSING_QUALIFIER` (WARNING). |
| `CONTRADICTION_UNEXPLAINED` | BLOCKER | Opposite valence on one star x palace with no shared group and no dispute, unless the pair provably cannot co-match (`cannotCoMatch`): disjoint required branches or birth stems in the conjunction, or co-match by exclusion (below) |
| `CONTRADICTORY_MATCH_UNEXPLAINED` | BLOCKER | A resolver conflict, passed in, with `explained: false` |
| `SENSITIVE_OUTCOME_TERM` | BLOCKER | Whole-word health, death, fertility or money-prediction terms. Palace names such as Tật Ách are ignored. |
| `CERTAINTY_MARKER` | BLOCKER | `chắc chắn`, `chắc hẳn`, `nhất định`, `sẽ`, `ắt`, `ắt hẳn`, `ắt là`, `tất nhiên`, `dĩ nhiên`, `đảm bảo`, `luôn luôn`, `không tránh khỏi`, `không thể tránh`, `100%` |
| `EDITORIAL_TEXT_MISSING` | INFO | An `editorialRef` with no supplied text |

The catalog input is an internal row shape, `{starId, palaceRole, qualifier, status: SOURCE_STATED | NOT_STATED}`.

**Research catalog.** `researchQualifierCatalog(QUALIFIERS.json)` maps Worker A's catalog onto these rows. It is strict: it checks the schema, needs a catalog star, a function palace and a source line on every row, and fails closed. It also returns the clause-level provenance.

| Linter qualifier | Research list |
| --- | --- |
| `tu_hoa` | `tuHoa.sourceClauses` |
| `brightness` | `brightness.palaceSectionClauses` |
| `birth_stem` | `birthStem.clauses` |
| `malefic` | `malefic.conditions` |

Three lists are not mapped:
- `coHost.pairs` is a structural pair inventory, not a statement that a reading needs a co-host. A pair-scoped clause is encoded by `host_stars` or `same_palace`.
- `tamHopOpposite` has no linter qualifier.
- `brightness.menhBranchGrades` states the grade together with the branch, so the branch leaf carries it.

Policy-blocked rows are left out.

**Real profile.** The real profile with the real catalog, the cohort conflicts and Worker E's editorial paragraphs (`inputs/editorial-vi.json`) gives 0 BLOCKERs, no text finding and 7 `MISSING_QUALIFIER` warnings (spec revision 3, 88 entries). The entry notes (`conditionNote`, `cautionNote`, `conflictNote`) are linted separately for outcome terms and certainty markers only, since they are templated by design, and give 0 findings. A text BLOCKER in either pass fails the report's cross-checks.

All 7 warnings are classified in `QUALIFIER_NOTES` of the generator, and none needs a fix (§3.2). The catalog is cell level (star x palace), but an entry is clause level:

| Category | Count | Meaning |
| --- | --- | --- |
| `OTHER_CLAUSE` | 4 | `birth_stem` on `tu_vi-menh-10`, `-11`, `-18` and `-23`. The cell's stems are on the branch-table lines (J2:128 to J2:134). The entry's own clause (J2:127, 138, 316) names no stem. |
| `NOT_FAVOURABLE` | 3 | `malefic` on an unfavourable entry (`thien_phu-menh-03`, `tu_vi-menh-02` and `-11`). A malefic counter-condition withholds only a favourable reading (spec rule EX-5). |

The earlier `SAME_LINE_OTHER_CLAUSE` and `OPEN_SPEC_QUESTION` classes are empty. `thien_phu-menh-12` is now EXCLUDED, and revision 3 gives `tu_vi-menh-18` its counter-conditions.

**Co-match by exclusion.** `cannotCoMatch` also proves a pair non-co-matchable when one side's exclusion fires, on host presence, for every placement the other side requires.
- *Fires on host presence:* `hostExcluders` collects the root `star_present`, or the `star_present` leaves among the top-level disjuncts, with nested `or` flattened and nothing taken from under `and` or `not`.
- *Requires:* `requiredPresence` collects a direct-conjunct `star_present`, or every star of a direct-conjunct `or` made of `star_present` leaves only.

It is sound because an entry that MATCHes has an exclusion that is NO_MATCH, so none of those stars is present, and the other side's condition fails.

The specs annotate 22 SOURCE_CONFLICT disputes `coMatch: NEVER_BY_EXCLUSION`. The test proves all 22 pairs non-co-matchable, and proves that no `POSSIBLE` pair is. With those 22 disputes dropped, the linter raises no CONTRADICTION_UNEXPLAINED, so a later spec revision may drop them. The specs are not edited here.

## 7. Isolation

- No contextual module, profile or table is reachable from `server.js`, `app.js`, `pipeline.js`, `eligibility.js`, `publicAnalysis.js` or any file under `src/routes` (import-graph walk).
- No other file under `backend/src` or `backend/scripts` names them, apart from `contextualReport.mjs`, `buildContextualProfile.mjs`, `contextualPreview.mjs` and `runTests.mjs` (text scan).
- These three scripts use no fetch, http, net, child process, server (`listen`, `createServer`, express), `process.env` or model SDK. The preview's imports are pinned, and it writes no file.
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
- The committed profile equals the generator output. The linter reports no BLOCKER (profile or editorial text) and no unclassified `MISSING_QUALIFIER`.
- When the editorial file is present, it has text for every entry and no id outside the profile.

The report holds 108 candidates: the 88 contextual entries (spec revision 3), the 14 claims and the 6 domain candidates. 824 charts have any MATCH (it was 665 before the pilot: 647 claim charts plus the domain gain of 18). The default totals are unchanged at 647 / 770.

**`pilot` section** (schema `contextual-report/v2`). It is kept apart from the claim and domain figures, and its knowledge coverage is not code coverage.

| Block | Content | Today |
| --- | --- | --- |
| `profile` | Identity, entry count, enabled count, the LF sha256 of the committed file, `generatedFrom`, verdict provenance, data nodes and bounds | 88 entries, 0 enabled, `AI_PROPOSAL`, no board ruling; 15,046 data nodes |
| `knowledgeCoverage.grid` | Cells of the 14 x 12 grid with at least one PILOT_READY entry, by `COVERAGE_MATRIX` status | 16 / 168: 8 SOURCE_SUPPORTED, 4 CONDITIONAL_SUPPORT, 4 SOURCE_CONFLICT |
| `knowledgeCoverage.starPalace` | Per pilot star x palace: matrix status, base status, policy block, ready and excluded candidates | 24 rows |
| `knowledgeCoverage.pilotNonBlocked` | Share of the pilot stars' non-blocked SOURCE_SUPPORTED and CONDITIONAL_SUPPORT cells that are covered | 12 / 13 by status (only `thien_phu:huynh_de` is uncovered, as all its candidates are kin-sensitivity exclusions); 16 / 18 by base status |
| `cohort` | Contextual-only figures over 1,152 charts as if enabled: per-entry MATCH, NO_MATCH, EXCLUDED and UNRESOLVED with reasons; totals; UNRESOLVED share; charts with any contextual MATCH; top matches; entries without a cohort match; conflicts per group and per opposite-valence pair; duplicates | See below |
| `lint` | Counts by detector and severity, profile and text blockers, the editorial's coverage (present, entries with text, missing, extra ids), the notes pass, repetition pairs, catalog rows, qualifier fixes, and the `MISSING_QUALIFIER` classification | `MISSING_QUALIFIER` 7; 0 blockers; no text finding; editorial 88 / 88 (Worker E, final pass for revision 3), AI-authored with second review pending |

Cohort figures today (spec revision 3: 101,376 entry x chart evaluations):
- **Totals:** MATCH 607, NO_MATCH 99,914, EXCLUDED 610, UNRESOLVED 245.
- **UNRESOLVED share:** 0.24%. Counted per entry and chart, the requirement codes are BRIGHTNESS_UNAPPROVED 209, FORMATION_PLACEHOLDER 165 and TU_HOA_SCHOOL_VARIANT 4. One result can carry several codes.
- **Charts with a contextual MATCH:** 424.
- **Top matches:** `thien_phu-thien_di-01` (38), `thien_phu-dien_trach-01` (29), `thien_phu-tai_bach-01` (27).
- **Conflicts:** 37 conflict instances, all explained: 27 mutual-exclusion, 8 opposite-valence and 2 declared-dispute.
  - The declared-dispute pair is `tu_vi-menh-08` (FAVOURABLE) with `tu_vi-menh-18` (MIXED), on 2 charts.
  - Per group: MX-02 2, MX-11 2, MX-12 4, MX-14 8 and MX-15 11 charts. MX-01 does not fire on this cohort (the tests cover it on another chart). The source-tail groups MX-06 and MX-07 never fire.
  - Revision 3 removed MX-04, MX-10 and MX-16.
- **Duplicates:** 0.
- **No cohort match:** 13 entries never match on the 1,152 charts. They do match on Worker B's larger search grid, and they are listed for Worker D.

### 8.1 Developer preview CLI (internal)

```
node backend/scripts/contextualPreview.mjs --solar YYYY-MM-DD --hour <1..12> --gender m|f [--preview]
```

- `--hour` is the engine's hour-branch index (1 = Tí ... 12 = Hợi).
- The chart is cast through the cohort path (`castChart`). The resolver runs with `enabled: true` and `asIfEnabled: true`, and the JSON result goes to stdout.
- With `--preview`, the CLI loads `docs/knowledge/research/contextual-stars-v1/inputs/editorial-vi.json` if it is present. The file has schema `b3.contextual-editorial-vi/1`, with paragraphs joined by a blank line. The CLI passes it as `editorial`. Without the file, MATCH entries show `EDITORIAL_UNAVAILABLE`.
- The preview exists only for engineering. No runtime module imports it, and it opens no port, makes no network request and writes no file. Every candidate stays WITHHELD.

## 9. Limits and open items

- **The pilot is loaded, but nothing is enabled or approved.** The 88 entries are disabled. `boardVerdict` and `confidence` are AI proposals with no board ruling (§3), and the editorial is AI-authored with its second review pending.
- Brightness never resolves until a profile is approved. A Tứ Hóa variant cell abstains until an owner chooses a table.
- **No pilot clause keys on the Nhâm Khoa variant.** The variant (Thiên Phủ vs Tả Phù, DSP-01) is a context-only qualifier (`tu_hoa` DISPUTED, no leaf). A Nhâm-stem Thiên Phủ entry such as `thien_phu-menh-08` is therefore determinate at Nhâm. The real Tứ Hóa abstention in the pilot is the Canh Kỵ cell, on the Thiên Tướng 忌 exclusions of `tu_vi-tai_bach-02` and `-03`. The tests show that a leaf keyed on Thiên Phủ Khoa would abstain at Nhâm.
- **Declared disputes are metadata.** Worker B declared 79 SOURCE_CONFLICT disputes between opposite-valence entries. In 49 of them the favourable side's exclusion removes, on host presence, every star the unfavourable side requires, so the pair can never co-match. The resolver reports conflicts only between candidates that actually MATCH on a chart: one such pair on the cohort, explained. A dispute only marks such a conflict as `explained`; it creates none.
- **13 entries never match on the 1,152-chart cohort.** Each matches on Worker B's 13,824-chart search grid or its extended search (`witnesses.gridHint`).
- The T1 Tân Quyền reading, a probable typo, makes the Tân Quyền cell abstain. Removing it would be a research decision, not an engine change.
- Claims and domain candidates carry no valence or scope, so they never produce conflicts or duplicates.
- The provisional editorial profile ([J](J_PROVISIONAL_PROFILE.md)) is not yet a source.
- The future public-safe shape is a proposal only: [CONTEXTUAL_DTO_PROPOSAL](CONTEXTUAL_DTO_PROPOSAL.md).

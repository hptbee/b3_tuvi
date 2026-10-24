# L: contextual star resolver (internal, not wired)

**Gate:** `internal-contextual-resolver/v1`. **Resolver:** `contextual-resolver/v2`. **Profile:** `b3-contextual-stars` `v2`, status `PROVISIONAL_INTERNAL_CONTEXTUAL`. **Linter:** `contextual-quality/v2`. **Branches:** V1 engine `claude/csi-engine` from `claude/contextual-star-v1` @`6f9e4eb`; V1 pilot load `claude/csi-profile` @`ecf2ad7` ([CONTEXTUAL_STAR_V1_PLAN §2](../../planning/CONTEXTUAL_STAR_V1_PLAN.md)); V2 engine `claude/civ2-engine` from `claude/contextual-interpretation-v2` @`b9a5aeb` ([CONTEXTUAL_INTERPRETATION_V2_PLAN §2](../../planning/CONTEXTUAL_INTERPRETATION_V2_PLAN.md)). AI engineering work (Worker C, model `claude-opus-5-5`).

**Policy.** Since V2 every research, rule, editorial and lint decision here follows [the interpretation and editorial policy](../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (owner decision OD-INTERP-01): classical meaning and polarity are kept, a topic is never an exclusion reason, missing operands are UNRESOLVED, statements are attributed, and no certain medical, mortality or fertility prediction is made. Research, rule eligibility, editorial approval and publication stay four separate gates; nothing here passes any of them.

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
| `backend/src/knowledge/semantics/contextualProfile.js` | The `b3-contextual-stars/v2` kind on the shared core: validation, `withEnabledContextualEntries`, `evaluateContextualEntry`. It is the only contextual module that imports the domain profile module. |
| `backend/src/knowledge/semantics/contextualLeaves.js` | The `birth_stem`, `tu_hoa` and `brightness` resolver leaves, the school-table validator and `chartContextOf`. |
| `backend/src/knowledge/semantics/contextualResolver.js` | `resolveContextualInterpretation`, `CONTEXTUAL_SOURCES` |
| `backend/src/knowledge/semantics/contextualQuality.js` | `lintContextualProfile`, the deterministic quality and fidelity linter; `topicExclusionFindings`, the TOPIC_EXCLUSION_REASON validator over research records; `researchQualifierCatalog`, the mapping of the research `QUALIFIERS.json` onto the linter's catalog rows |
| `backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json` | The one committed contextual profile, generated from `contextual-stars-v2/SPECS.json`, every entry `enabled: false`. Never edited by hand. The V1 file `b3-contextual-stars.v1.json` is retired (§3.3). |
| `backend/src/knowledge/semantics/profiles/tu-hoa-school-tables.v1.json` | The four research Tứ Hóa tables, with provenance |
| `backend/scripts/buildContextualProfile.mjs` | The profile generator (`--write` / `--check`), from the V2 `SPECS.json` (§3.2) |
| `backend/scripts/contextualReport.mjs` | The cohort report (`--write` / `--check`) |
| `backend/scripts/contextualPreview.mjs` | The internal developer preview CLI (§8.1) |
| `docs/engineering/semantic-engine/contextual-report.json` | The committed report |
| `backend/test/contextualLeaves.test.mjs`, `contextualResolver.test.mjs`, `contextualQuality.test.mjs`, `contextualGolden.test.mjs`, `contextualEditorialFidelity.test.mjs` | Tests, including the isolation guard, the real-profile tests, the V2 behaviour tests, the golden cases (`fixtures/contextualGolden.json`) and the editorial fidelity regression fixtures (`fixtures/contextualEditorialFidelity.json`) |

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

## 3. Profile `b3-contextual-stars/v2`

Profile keys are exactly `profileId`, `version`, `status`, `authority`, `researchRef`, `schoolTablesRef` (= `tu-hoa-school-tables/v1`), `generatedFrom`, `verdictProvenance`, `retiredEntryIds` and `entries`. The authority text must state PROVISIONAL INTERNAL, that it is not an approval, and that it is not a publication or release grant.

| Profile field | Rule |
| --- | --- |
| `generatedFrom` | `{specs, specsLfSha256, generator}`: the specs file under `docs/knowledge`, its LF sha256, and the generator under `backend/scripts`. It pins the profile to the exact specs it was built from. |
| `verdictProvenance` | `{boardVerdict: "AI_PROPOSAL", confidence: "AI_PROPOSAL", proposedBy, boardRuling: null, note}`. The note must say it is not a board ruling. Every entry's `boardVerdict` and `confidence` are Worker B's AI proposals; no board, owner, Source Review or expert has ruled. Any other value is invalid, so a ruling can only be recorded through a deliberate schema change. |

| Entry field | Rule |
| --- | --- |
| `entryId` | `CSI-v1-<starId>-<palaceRole>-<nn>` (a candidate carried over from the V1 pilot keeps its id) or `CSI-v2-<starId>-<palaceRole>-<nn>` (new in V2). It must name the entry's own `starId` and `palaceRole`. Unique, and never a retired id. |
| `starId` | A catalog star id, not a marker. The generator restricts the specs to the pilot stars Tử Vi, Thiên Phủ and Thiên Đồng (`CONTEXTUAL_PILOT_STARS`); the validator itself takes any catalog star. |
| `palaceRole` | A function palace id, not the Thân overlay |
| `scope` | An UPPER_CASE code. Two matching candidates with the same scope are a duplicate (§5). |
| `valence` | `FAVOURABLE`, `UNFAVOURABLE`, `MIXED` or `NEUTRAL`. It is used for opposite-valence conflicts and for the linter. |
| `classification` | Policy §3: `ELIGIBLE_CONTEXTUAL_CANDIDATE`, `CONDITIONAL_CANDIDATE`, `SOURCE_DISPUTED` or `POLICY_RESTRICTED_FROM_PUBLICATION` (the encodable classes). `OPERAND_BLOCKED` and `EVIDENCE_INSUFFICIENT` are valid research classes but carry no entry, so an entry with one is invalid. Checked against the trees (below). |
| `polarity` | `TRADITIONAL_FAVOURABLE`, `TRADITIONAL_UNFAVOURABLE`, `MIXED` or `TRADITIONAL_NEUTRAL`: the cát / hung label of the classical claim, in the vocabulary of Layer A `CLAIMS.json` (`TRADITIONAL_NEUTRAL` covers descriptive statements such as sibling counts and bare age statements). It must agree with `valence` (FAVOURABLE ↔ TRADITIONAL_FAVOURABLE, UNFAVOURABLE ↔ TRADITIONAL_UNFAVOURABLE, MIXED ↔ MIXED, NEUTRAL ↔ TRADITIONAL_NEUTRAL). |
| `publicationRestriction` | `null` or `{code, note}` with `code` one of `KIN`, `HEALTH`, `LONGEVITY`, `FERTILITY` (a closed set; FATE or CHARACTER is not a restriction). It flags the existing release restriction of policy §4 for release reviewers. It is not a research exclusion and adds no gate. |
| `claimRef` | `CLM-<id>`: the Layer A claim in `contextual-stars-v2/CLAIMS.json`. The generator checks that it resolves when that file is present. |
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

**Classification consistency** is checked against the trees and the entry, and any mismatch invalidates the profile:
- `ELIGIBLE_CONTEXTUAL_CANDIDATE` holds no operand the engine never evaluates: no placeholder (`{op: unresolved}`) and no `brightness` leaf. A `tu_hoa` leaf is allowed (it is determinate on every cell where the tables agree).
- `CONDITIONAL_CANDIDATE` holds at least one operand that may stay UNRESOLVED: a placeholder, a `brightness` leaf or a `tu_hoa` leaf.
- `SOURCE_DISPUTED` declares at least one dispute.
- `POLICY_RESTRICTED_FROM_PUBLICATION` names a `publicationRestriction`. Any other class may name one too (for example a CONDITIONAL kin entry).

**No Tứ Hóa star as a structural operand.** A star of category `tu_hoa` (Hóa Lộc, Quyền, Khoa or Kỵ) is rejected as an operand of `star_present`, `star_absent`, `same_palace`, `host_stars`, `tam_hop`, `tam_phuong_tu_chinh`, `opposite`, `nhi_hop`, `flank_split` or `brightness`. The `tu_hoa` leaf is required instead.

The engine places those stars from its own table (`tuHoaMap.json`) only. So `star_present(<palace>, hoa_ky)` would be determinate on a school-variant cell where the `tu_hoa` leaf abstains (`TU_HOA_SCHOOL_VARIANT`): a silent choice of school. For the same reason Hóa Kỵ is no longer in `MALEFIC_STARS`. The committed profile has no such operand.

### 3.1 Bounds (contextual kind only)

| Bound | Domain kind (unchanged) | Contextual kind |
| --- | --- | --- |
| Entries per profile | 64 | 320 (V1: 160) |
| Snapshot data nodes per profile | 8,192 | 49,152 (V1: 24,576) |
| Per tree (contract `LIMITS`) | 64 nodes, depth 8, 8 children | the same, unchanged |

V2 holds 160 entries and 29,308 data nodes at SPECS revision 5 (revision 2: 144 entries, 24,946 nodes; the V1 pilot: 88 entries, 15,046 nodes); the largest entry has 386. That is over the V1 node bound, so V2 raises the contextual kind again, with the per-tree bound unchanged. 320 / 49,152 hold every one of the 242 V2 candidates as an entry (about 44,300 nodes at the revision 5 mean of 183 per entry), which is the most the profile can grow without a new candidate: a brightness decision could unlock most of the 69 OPERAND_BLOCKED candidates. A profile over the bound fails validation whole, and the test asserts that the V2 profile no longer fits the V1 bound.

**Why raise the bounds rather than split.** The bounds exist so that untrusted input cannot make validation unbounded. The committed contextual profile is not that kind of input:
- It is generated from the specs, which are pinned by `generatedFrom.specsLfSha256`.
- `buildContextualProfile.mjs --check` and the real-profile test require the committed file to equal the generator output byte for byte, and the report records the file's LF sha256.
- It is imported once at module load and frozen.

The resolver's `profiles.contextual` option is an internal engineering hook, with no route or caller outside tests. It is still validated whole under the same finite bound, so work stays linear in a fixed maximum.

Splitting per star would need a registry of sha-pinned files. It would also cut the cross-entry checks (disputes `against` another entry, mutual-exclusion groups and the linter's contradiction pass), which today run over one profile. Neither split is needed while all pilot entries fit one bounded file. The per-tree bound is the one that limits evaluation cost per chart, and it is unchanged.

### 3.2 Generation from the V2 specs

`node backend/scripts/buildContextualProfile.mjs [--write | --check]` reads `docs/knowledge/research/contextual-stars-v2/SPECS.json` (schema `b3.contextual-specs/2`, Worker B), which is read only. It also reads, read only, the frozen V1 `PILOT_SPECS.json` (origin cross-checks), the V1 `QUALIFIERS.json` (the qualifier catalog of the 14 x 12 grid) and, when present, the V2 `CLAIMS.json` and `RECLASSIFICATION.json`.
- Each candidate of an encodable class carries an `entryDraft` and becomes exactly one entry, in spec order, with its keys in the canonical order (`CONTEXTUAL_ENTRY_KEYS`). An `OPERAND_BLOCKED` or `EVIDENCE_INSUFFICIENT` candidate carries no draft and never becomes an entry.
- `enabled` stays `false`. `editorialRef` is set to the candidate id, the key of the V2 `inputs/editorial-vi.json` (`b3.contextual-editorial-vi/2`).
- The only other change is a listed qualifier fix (`QUALIFIER_FIXES`). A fix is allowed only where the same spec candidate states the evidence, and the trees are never changed.
- `generatedFrom` pins the profile to the LF sha256 of the specs.

The generator refuses to write when any of these fail:
- the specs drift: a draft whose identity, trees, valence, scope or labels (`classification`, `polarity`, `publicationRestriction`, `claimRef`) differ from the candidate's; a draft with an unknown key; a stale fix;
- the candidate vocabulary: a class outside policy §3; an encodable class without a draft, or a draft on another class; a star outside the pilot stars;
- the origin: `V1_READY`, `V1_PROMOTED` and `V1_EXCLUDED_CARRIED` keep their `CSI-v1` id and name it as `v1Ref`, which must be PILOT_READY (`V1_READY`) or EXCLUDED (the other two) in the frozen V1 specs; `V1_EXCLUDED_CARRIED` (still blocked) is never encodable; `V2_NEW` has a `CSI-v2` id and `v1Ref: null`, or a `v1Ref` naming the frozen V1 candidate it was split from (SPECS revision 3: CSI-v2-thien_phu-menh-01 to -04 from `thien_phu-menh-16`);
- a `claimRef` that resolves in neither `CLAIMS.json` (Worker A, Tử Vi and Thiên Phủ) nor the specs' own `claims` (Worker B, Thiên Đồng);
- a `claimRef` that does not resolve in `CLAIMS.json` (when present);
- a TOPIC_EXCLUSION_REASON finding over the specs or the reclassification record (§6);
- profile validation;
- the linter reports a BLOCKER;
- a `MISSING_QUALIFIER` warning has no classification, or a classification no longer matches a warning.

**Interim, self-expiring allowlists (Lead ruling, Reviewer D fixes): both now EMPTY.** `PENDING_EXCLUSION_CYCLES` listed the 14 exclusion cycles the linter proved in SPECS revision 2; SPECS revisions 3 and 4 removed them all (§11.6, DSP-60). `PENDING_EDITORIAL_FINDINGS` listed the editorial findings left stale by SPECS revisions 3 to 5 (48 at revision 5: `EDITORIAL_TEXT_MISSING` for 17 new drafts, `EDITORIAL_EXTRA` for the dropped `thien_phu-huynh_de-02`, 21 `EDITORIAL_LABEL_MISMATCH`, 8 `PRECONDITION_DROPPED` on sex wording and the `RAW_ID_IN_TEXT` on `thien_dong-menh-32`); Worker A's editorial round 3 (160 entries) cleared them all. While an item is listed, the linter still reports it and the report lists it under `lint.pendingBlockers`, `pendingTextMissing` or `pendingExtra`; a listed item that is gone fails the generator or the report ("no longer a cycle", "no longer pending"), so each list can only shrink. Both must stay empty; the tests assert it.

### 3.3 One committed profile; the V1 file is retired

The default contextual profile of the resolver is the v2 file, and it is the only `b3-contextual-stars.*` file (the isolation test asserts this). The v1 file was removed rather than kept beside it, because two committed profiles would need two defaults, two generators and two report sections for the same 88 carried-over entries. The V1 behaviour stays evidenced:
- the golden suite runs every V1 case against the committed v2 profile, **and** against the frozen V1 `PILOT_READY` drafts of `contextual-stars-v1/PILOT_SPECS.json`, lifted into the v2 shape (labels only, trees unchanged). Where V2 promoted a V1 withdrawal or changed a carried-over entry, the case records `expectedV2` / `conflictsV2` with a hand-derived `v2Note` (11 V1 cases, for example `tu_vi-menh-21` under fix HOA_TINH_REPORT_BOTH), and the V1 expectation stays the V1 evidence;
- the golden fixture adds 141 V2 cases (288 in all; SPECS revisions 3 to 5 added 52 and re-derived 22): a positive and a negative case for each of the 47 Thiên Đồng entries, at least one for each of the 20 promoted entries, and polarity retention (unfavourable MATCHes assert `polarity`, restricted ones `PUBLICATION_RESTRICTED_<CODE>`). A case may set `chart.sex` (`female`, or `unknown`: no gender at all); synthetic charts are male otherwise. The sex-gating cases show a 男命 counter-verse EXCLUDING on a male chart, silent on a female chart (UNRESOLVED through the sex-neutral L127 clause) and UNRESOLVED with the sex unknown (V2-SEX-TV01-M/F/U, V2-TD-MENH10-F/M/U), and the 女命 lines and L214 (V2-TD-MENH23-*, -MENH33-*, V2-TP-MENH0*). The two REPORT_BOTH groups that replaced V1 exclusion cycles have a conflict case each (C-MX27, C-MX28; the V1 drafts EXCLUDE both members there);
- the report's before / after block counts the V1 pilot from the frozen specs (§8).

## 4. Resolver leaves (`ctx.resolvers`; condition.js core unchanged)

| Leaf | Shape | MATCH / NO_MATCH | UNRESOLVED (detail code) |
| --- | --- | --- | --- |
| `birth_stem` | `{op, stems}`: 1..10 distinct `THIEN_CAN` names | The natal stem `lunar.canIndex` is or is not in `stems` | No stem, or an out-of-range or non-integer index (`BIRTH_STEM_MISSING`). `lunar.canName` disagrees with the index (`BIRTH_STEM_INCONSISTENT`). |
| `tu_hoa` | `{op, target, star, hoa}`: a function palace, a star that carries some hóa in some registered table, and `hoa_loc`, `hoa_quyen`, `hoa_khoa` or `hoa_ky` | Every registered table gives the same outcome: MATCH if the table's carrier for (stem, hoa) is `star` **and** `star` sits in `target`, otherwise NO_MATCH (`TU_HOA_ALL_TABLES_AGREE`) | The tables give different outcomes (`TU_HOA_SCHOOL_VARIANT`, with each table's outcome and the carriers). Other causes: no stem; the star is not placed (`STAR_MISSING`); forged or failed facts (`CHART_FACTS_MISSING`). |
| `brightness` | `{op, target, star, grades}`: 1..5 distinct of M, V, Đ, B, H | never | Always `BRIGHTNESS_UNAPPROVED` (decision v1-018). The detail names the engine's unapproved grade as a fact only. |
| `native_sex` (V2, Reviewer D H1) | `{op, sex}`: `male` or `female`, for the 男命 / 女命 verses | The native's sex is or is not `sex` (`NATIVE_SEX_MATCH` / `NATIVE_SEX_OTHER`) | No usable gender (`NATIVE_SEX_MISSING`), or the two records disagree (`NATIVE_SEX_INCONSISTENT`). The chart builder records the gender twice: `input.gender` (1 nam, -1 nữ; `chartInput.js`) and `amDuong` ("Dương Nam" / "Âm Nữ", built by `calculateTuVi` from the same value). `input.gender` decides when present. A chart cast without it (the engineering cohort passes the gender to `calculateTuVi` only) falls back to `amDuong`. A value outside 1 / -1 is MISSING. The resolver reports `chart.nativeSexStatus`. |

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
| `classification`, `polarity`, `publicationRestriction`, `claimRef` | The v2 research labels of a contextual entry, copied from the entry (`null` for a claim or a domain candidate). They never change a result, a trace or a conflict. |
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

**Eligibility** is always `WITHHELD`. The base reasons are `INTERNAL_RESOLVER_ONLY` and `NO_PUBLICATION_OR_RELEASE_GRANT`. Each source adds its own: `CONTEXTUAL_ENTRY_PROVISIONAL`, `CLAIM_RELEASE_WITHHELD` or `DOMAIN_CANDIDATE_PROVISIONAL`. A candidate that did not match adds `NOT_MATCHED`; an UNRESOLVED one adds `UNRESOLVED_FAIL_CLOSED`. A contextual candidate with a `publicationRestriction` adds `PUBLICATION_RESTRICTED_<CODE>` (for example `PUBLICATION_RESTRICTED_KIN`), whatever its result.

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

`lintContextualProfile(profile, { editorial?, qualifierCatalog?, conflicts?, strengths?, traditionalFrames? })` returns a deep-frozen `{version: 'contextual-quality/v2', ok, errors, findings: [{code, severity, entryIds, detail}], counts}`, sorted. It is pure: fixed term lists and thresholds, no model and no network. An invalid profile, catalog, editorial map, conflict list, strength map or frame list gives `ok: false`.

- `editorial`: editorialRef → an entry of schema **`b3.contextual-editorial-vi/2`**: exactly `polarity` (the policy polarity vocabulary), `paragraphs` (1..8 non-empty strings), `conditionNote`, `attribution` (non-empty strings) and optionally `cautionNote` and `conflictNote` (absent, `null` or a non-empty string); at most 4,096 characters per text. `editorialEntryProblems` is the shape check (also used by the preview CLI).
- `strengths`: entryId → the claim's strength (`STRONG`, `MODERATE`, `MODEST`, ...). The generator and the report take the spec's `statement.strength` when B gives it, otherwise the Layer A claim's `strength` in `CLAIMS.json` (by `claimRef`); without either, OVERSTATED_STRENGTH is skipped for that entry.
- `traditionalFrames`: the phrase list of UNATTRIBUTED_CLAIM (default `TRADITIONAL_FRAMES`: sách cổ, sách xưa, cổ thư, Toàn Thư, theo truyền thống, quan niệm truyền thống, theo phú, câu phú, cổ nhân, người xưa, các nguồn, trường phái, ...).

**Policy change (OD-INTERP-01).** `SENSITIVE_OUTCOME_TERM` is no longer a finding. A health, mortality, fertility or wealth term is a faithful rendering of a classical reading (Rules A, B, E), so it is tagged `TOPIC_TERM` (INFO) for the release reviewers. Fidelity (Rule H) and certain personal predictions (Rule G) are the blockers.

| Code | Severity | Detects |
| --- | --- | --- |
| `CERTAIN_PERSONAL_PREDICTION` | BLOCKER | In one sentence (split on `. ! ? ; …` and line breaks) of any text field: a certainty marker with a health, mortality or fertility term (`CERTAIN_WITH_TOPIC`), or a personal address (bạn, anh, chị, quý vị, quý bạn, người xem, lá số của bạn, đương số; kin words such as *anh em* and *chị em* are not an address) with such a term (`ADDRESS_WITH_TOPIC`). Also, anywhere: "sẽ chết / sẽ bệnh / sẽ mắc bệnh ..." (`WILL_DIE_OR_FALL_ILL`), "sẽ không có con / sẽ vô sinh / sẽ có N con" (`WILL_HAVE_NO_CHILD`) and an age at death ("chết năm 45 tuổi", "60 tuổi thì mất", "thọ 80 tuổi", "tuổi thọ ... là 50"; `AGE_AT_DEATH`). A disclaimer sentence ("không phải dự đoán ...") excuses only the address co-occurrence, never a certainty marker or a pattern. |
| `POLARITY_MISMATCH` | BLOCKER | The editorial entry's `polarity` differs from the profile entry's `polarity` |
| `PRECONDITION_DROPPED` | BLOCKER | A required precondition of the entry is named nowhere in the paragraphs or the condition note (`requiredPreconditions`, over the direct conjuncts of the condition root): a `birth_stem` leaf (none of its stems named), a `branch` leaf (none of its branches named), or a co-host star on the entry palace (`same_palace`, `host_stars` or `star_present` naming a star other than the anchor; for an `or` of `star_present`, one of them). Names match whole-word, case-insensitively, with spelling variants (Tý/Tí, Tỵ/Tị, Kỉ/Kỷ, Quí/Quý, Tả Phụ/Tả Phù). |
| `UNATTRIBUTED_CLAIM` | BLOCKER | The paragraphs carry no traditional frame (Rule D). The `attribution` field alone does not count: the reader sees the paragraphs. |
| `OVERSTATED_STRENGTH` | WARNING | The paragraphs use a superlative (đại phú, đại quý, cực, tột bậc, tuyệt đỉnh, nhất, bậc nhất, vô cùng, ...; *nhất định*, *duy nhất*, *tích cực* and similar are not superlatives) while the claim's strength is modest (`MILD`, `MODEST`, `MODERATE`, `WEAK`, `LOW`, `SMALL`, `LIMITED`, `SLIGHT`) |
| `TOPIC_TERM` | INFO | Whole-word health, mortality, fertility or wealth terms in any text field, one finding per category. Palace names such as Tật Ách are ignored. |
| `GENERIC_REPETITION` | WARNING | One star, two palaces, identical paragraphs (`IDENTICAL`) or a word-bigram Dice score of at least 0.8 (`NEAR_IDENTICAL`). The text is NFC-lowercased, with palace names and punctuation removed first. |
| `FAVOURABLE_IGNORES_MALEFIC` | BLOCKER | A FAVOURABLE entry whose sources name a malefic (`malefic` status `ENCODED`, `BLOCKED` or `DISPUTED`, or a catalog row), with no exclusion that names a malefic (`namesMalefic`). That means a placement leaf on Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp, or a `tu_hoa` leaf for Hóa Kỵ. |
| `BRIGHTNESS_ONLY_CONDITION` | BLOCKER | Every determinant of the condition other than the star anchor is a brightness leaf or placeholder |
| `MISSING_TU_HOA_QUALIFIER` | BLOCKER | The qualifier catalog states Tứ Hóa for the star x palace, but the entry says `NOT_STATED` or `NOT_APPLICABLE`. Other qualifiers are reported as `MISSING_QUALIFIER` (WARNING). |
| `CONTRADICTION_UNEXPLAINED` | BLOCKER | Opposite valence on one star x palace with no shared group and no dispute, unless the pair provably cannot co-match (`cannotCoMatch`): disjoint required branches or birth stems in the conjunction, or co-match by exclusion (below) |
| `CONTRADICTORY_MATCH_UNEXPLAINED` | BLOCKER | A resolver conflict, passed in, with `explained: false` |
| `CERTAINTY_MARKER` | BLOCKER | In any text field: `chắc chắn`, `chắc hẳn`, `nhất định`, `sẽ`, `ắt`, `ắt hẳn`, `ắt là`, `tất nhiên`, `dĩ nhiên`, `đảm bảo`, `luôn luôn`, `không tránh khỏi`, `không thể tránh`, `100%` |
| `EDITORIAL_TEXT_MISSING` | INFO | An `editorialRef` with no supplied editorial entry |

The catalog input is an internal row shape, `{starId, palaceRole, qualifier, status: SOURCE_STATED | NOT_STATED}`.

**Reviewer D fixes (`CIV2_D_REVIEW.md`).**

| Code | Severity | Detects |
| --- | --- | --- |
| `CERTAIN_PERSONAL_PREDICTION`, extended (H2) | BLOCKER | Ages written in number words ("mất năm bốn mươi tuổi", "chết trước ba mươi tuổi"); `DECLARATIVE_ABOUT_NATIVE`, meaning a subject that is the native (đương số, người này, người có / mang cách này, lá số này, người tuổi này, cách này …) with a mortality, fertility or illness predicate (chết, yểu, đoản mệnh, không có con, "chỉ có một con", mắc bệnh …) in one sentence, unless that same sentence carries a traditional frame or a symbolism hedge (xem đây là dấu hiệu, theo quan niệm, biểu tượng …). A frame in another sentence does not count. An age at death is a blocker even when framed. |
| `POLARITY_TEXT_MISMATCH` (H3) | BLOCKER | The paragraphs' evaluative markers against the entry's polarity. UNFAVOURABLE with favourable or neutralising markers and no unfavourable one; FAVOURABLE with unfavourable markers only; MIXED or NEUTRAL with a neutralising phrase ("cơ hội phát triển bản thân", "lời nhắc", "lưu ý nhẹ", "vẫn ổn") and no unfavourable marker. The lists are conservative and configurable (`polarityMarkers`). A marker preceded, in the same clause, by a negator ("không tốt đẹp") does not count, and palace names are removed first (Phúc Đức is not a blessing). |
| `EXCLUSION_CYCLE_HIDES_BOTH` (M1) | BLOCKER | Two opposite-valence entries of one star × palace, each excluded by host presence of a star the other requires (structural; `same_palace` and `host_stars` now count as presence requirements). Wherever both conditions hold, both are EXCLUDED and no conflict is reported. Cohort evidence may be passed in (`bothExcluded`: pairs EXCLUDED together); it counts only on the same trigger. |
| `PRECONDITION_DROPPED`, extended (M12) | BLOCKER | A stem, branch, co-host or sex name preceded within five words by a negation ("chứ không riêng Bính hay Mậu", "trừ Bính, Mậu") is not a stated precondition. A `native_sex` conjunct needs "nam mệnh", "nữ mệnh", "đàn ông", "phụ nữ" … (bare "nam" / "nữ" are ambiguous). |
| `CAUTION_DROPPED` (M12) | WARNING; BLOCKER for a malefic exclusion | An entry with an exclusion whose editorial has no caution note |
| `RAW_ID_IN_TEXT` (LOW) | BLOCKER | A raw engine id in any text field (`thien_co`, `CSI-v1-…`, `CLM-…`) |

`TOPIC_EXCLUSION_REASON` (M11) also reads nested reason codes (a bare class name such as `OPERAND_BLOCKED` is no evidence), the history `classificationReason.v1Reason`, free text, and operand names. A missing operand named MORAL_JUDGEMENT or SENSITIVE_TOPIC (`OPERAND_TOPIC_TOKENS`) is a topic. A tone or topic phrase in free text ("sounds too negative", "mentions fate"; `TOPIC_TEXT`) is a BLOCKER without evidence and a WARNING with it. Evidence is an evidence code, a real missing operand, a blocking fragment with an unevaluable leaf, or an evidence word in the text. The committed SPECS and RECLASSIFICATION give 0 findings.

**TOPIC_EXCLUSION_REASON (BLOCKER).** `topicExclusionFindings(doc)` is an exported validator over SPECS.json-like or RECLASSIFICATION.json-like input (records under `candidates`, `records`, `reclassifications` or `entries`; the class is `classification` or `revisedClassification`), for the generator and the packet validator. Two kinds:
- `TOPIC_CODE`: a record's *current* reason (`exclusionReason`, `blockReason`, `blockingReason`, `classificationReason`, `revisedReasonCode`, `reason`, `v2Reason`, `reasonCode`, `reasonCodes`: a code string, `{code}`, or a list) is a topic code (`isTopicReasonCode`: `SENSITIVITY_*`, or a code token such as CHARACTER, FATE, MORAL, KIN, HEALTH, DEATH, FERTILITY, LONGEVITY, WEALTH, STATUS).
- `TOPIC_ONLY_BLOCK`: a blocked record (`EXCLUDED`, `OPERAND_BLOCKED`, `EVIDENCE_INSUFFICIENT`) whose history is topic-driven (`topicDriven: true`, or a topic `v1Reason` / `v1ExclusionReason`) but which now cites no evidence: no non-topic reason code and no missing operand (`missingConditions[].operand`).

A `v1*` field is history and is never read as a current reason. A missing operand is evidence whatever its name (`SEX`, `TEMPERAMENT`, `ZONE`). An existing release restriction (`RELEASE_RESTRICTION_*`, `PUBLICATION_RESTRICTED_*`) is a permitted reason (Rule F). Worker A's `RECLASSIFICATION.json` (59 records) gives 0 findings: each of its still-blocked topic-driven records names a missing operand (for example `SEX`, `REFERENT`). The frozen V1 packet carries 28 such records (the 27 topic-cited exclusions of the V2 plan plus the second `SENSITIVITY_KIN_FERTILITY_AND_NO_SEX_OPERAND` record, which the plan counts as an operand blocker).

**Editorial fidelity fixtures.** `backend/test/fixtures/contextualEditorialFidelity.json` holds 19 ACCEPTABLE and 30 UNACCEPTABLE Vietnamese transformations (revision 2 adds Reviewer D's Rule G sentences with framed counterparts, the polarity cases with the correct label, a negated stem, a dropped caution and a raw id), modelled on policy §5: favourable and unfavourable, wealth and poverty, character, monastic, short life, stem-, branch- and co-host-conditioned, disputed, mild and strong, kin, health and fertility. Every acceptable case gives zero blockers, including short-life and illness symbolism framed historically; every unacceptable case asserts its finding code.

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

Rows of the formerly policy-blocked palaces (Tử Tức, Tật Ách, Phụ Mẫu) are kept by default since V2: a topic is no research exclusion, so those palaces may hold entries, with a `publicationRestriction`. `{ policyBlocked: 'exclude' }` reproduces the V1 behaviour.

**FAVOURABLE_IGNORES_MALEFIC refinements (V2).**
- A favourable clause whose own condition names a malefic positively is the malefic case itself (火貪: Tham Lang with Hỏa Tinh), not a reading that ignores one: no finding.
- **Explained (Lead ruling).** An entry-level dispute with code `SOURCE_CONFLICT` or `CROSS_TEXT_COUNTER_CONDITION` (`EXPLAINING_DISPUTES`) whose evidence is a locator of a catalog malefic clause of the entry's cell records the other text's counter-condition without importing it. The finding becomes an explained WARNING (`detail.explainedBy`). The check needs the clause provenance: `lintContextualProfile(..., { qualifierClauses: researchQualifierCatalog(...).clauses })`; without it, or with another dispute code, or with evidence that is not the malefic clause, it stays a BLOCKER. There are three such cases: `thien_dong-menh-29` (J3:305, J2:201 / J2:211 cited, DSP-57), and the 女命 lines `thien_dong-menh-22` and `-33` (J2:213, each citing L201 clause 12, the separate Hợi/Canh reading `menh-06`; DSP-63).
- **Sex scope of a catalog clause (DSP-58, Lead ruling).** A catalog clause under a 男命 header applies to male charts only, one under a 女命 header to female charts only. `sexScopesFromLines(lines)` reads the scope from the source text: a line after a `…入男命吉兇訣` / `…入女命吉兇訣` header, up to the next `吉兇訣` header (J2:135, J2:208, J2:244 male; J2:140, J2:212, J2:247 female). The generator passes it to `researchQualifierCatalog(raw, { sexScopes })` through `catalogSexScopes(qualifiers, root)`, so each clause carries `sexScope` (`male`, `female` or `null`). `nativeSexGate(entry)` is the sex of a `native_sex` leaf at the condition root or among its direct conjuncts. For `FAVOURABLE_IGNORES_MALEFIC` and `MISSING_QUALIFIER`, a catalog row counts as stated for an entry only through a clause whose scope is null, or equal to the entry's gate (an entry without a gate sees every clause); a clause of the opposite scope is ignored, and so is it as the explaining clause. For example, the Thiên Đồng Mệnh malefic cell has clauses J2:201 (no scope) and J2:211 (male): the female-gated `menh-22` and `-33` see only J2:201.

**Real profile, SPECS revision 2 (history).** The V2 profile (144 entries, SPECS revision 2) with the real catalog and clause provenance, the cohort conflicts, the claim strengths and Worker A's V2 editorial (`contextual-stars-v2/inputs/editorial-vi.json`, 144 entries, every field linted) gives **0 BLOCKERs before the Reviewer D fixes**; after them it gives 15 BLOCKERs, all on the interim allowlists: 14 EXCLUSION_CYCLE_HIDES_BOTH (SPECS) and 1 RAW_ID_IN_TEXT (`thien_dong-menh-32`, editorial). It also gives 1 explained `FAVOURABLE_IGNORES_MALEFIC` WARNING, 20 `MISSING_QUALIFIER` WARNINGs and 45 `TOPIC_TERM` INFO tags (WEALTH 25, MORTALITY 16, HEALTH 4). The fidelity detectors (CERTAIN_PERSONAL_PREDICTION, POLARITY_MISMATCH, EDITORIAL_LABEL_MISMATCH, PRECONDITION_DROPPED, UNATTRIBUTED_CLAIM, OVERSTATED_STRENGTH) find nothing. The one PRECONDITION_DROPPED on the first pass (`thien_dong-quan_loc-07`, "gặp Kình, Đà, Hỏa, Linh, Không, Kiếp") was a linter false positive, fixed by accepting the classical one-word sát names. A text BLOCKER fails the report's cross-checks.

**Real profile, SPECS revision 5 and editorial round 3.** 160 entries (29,308 data nodes) with the catalog, the sex-scoped clause provenance, the cohort conflicts and `bothExcluded` pairs, the claim strengths and Worker A's round 3 editorial (160 entries): **0 BLOCKERs**, 0 `EXCLUSION_CYCLE_HIDES_BOTH`, both allowlists empty. WARNING 37: 3 explained `FAVOURABLE_IGNORES_MALEFIC` (`thien_dong-menh-22`, `-29`, `-33`, each `explainedBy: SOURCE_CONFLICT`) and 34 classified `MISSING_QUALIFIER`. INFO 44 `TOPIC_TERM` (WEALTH 24, MORTALITY 15, HEALTH 5). Without the clause locators the three explained findings are BLOCKERs.

The editorial entries may carry identity and audit metadata (`candidateId`, `claimRef`, `classification`, `origin`, `publicationRestriction`, `v1EditorialRef`, `auditFixes`). It is never linted as reader text, but `EDITORIAL_LABEL_MISMATCH` (BLOCKER) reports a repeated id, claim, class or restriction that disagrees with the entry.

All 34 warnings (revision 5) are classified in `QUALIFIER_NOTES` of the generator, and none needs a fix (§3.2). The catalog is cell level (star x palace), but an entry is clause level:

| Category | Count | Meaning |
| --- | --- | --- |
| `OTHER_CLAUSE` | 16 | `birth_stem` on an entry whose own clause names no stem (the stems are on the branch-table lines), or a J3 clause against the J2 cell |
| `SAME_LINE_OTHER_CLAUSE` | 5 | The stems are in other clauses of the same line (J2:237 for the Thiên Phủ Mệnh entries) |
| `NOT_FAVOURABLE` | 10 | `malefic` on an unfavourable entry. A malefic counter-condition withholds only a favourable reading (spec rule EX-5). |
| `CROSS_TEXT_DISPUTE` | 1 | `thien_dong-menh-29`: J3 states no malefic; the J2 counter-verses are a cited dispute (above) |
| `CITED_DISPUTE` | 2 | `thien_dong-menh-22`, `-33` (女命): the remaining same-scope malefic clause, L201 clause 12, is a separate reading cited by an entry dispute (DSP-63) |

**Co-match by exclusion.** `cannotCoMatch` also proves a pair non-co-matchable when one side's exclusion fires, on host presence, for every placement the other side requires.
- *Fires on host presence:* `hostExcluders` collects the root `star_present`, or the `star_present` leaves among the top-level disjuncts, with nested `or` flattened and nothing taken from under `and` or `not`.
- *Requires:* `requiredPresence` collects a direct-conjunct `star_present`, or every star of a direct-conjunct `or` made of `star_present` leaves only.

It is sound because an entry that MATCHes has an exclusion that is NO_MATCH, so none of those stars is present, and the other side's condition fails.

The V1 specs annotate 22 SOURCE_CONFLICT disputes `coMatch: NEVER_BY_EXCLUSION`. The test proves 19 of the pairs non-co-matchable, and proves that no `POSSIBLE` pair is. The other 3 (`tu_vi-thien_di-06`/`-07`, `thien_phu-no_boc-04`/`-05`, `thien_phu-phuc_duc-04`/`-06`) were exclusion cycles: SPECS revision 3 removed the exclusion (DSP-60), and the test asserts that they can now co-match and carry a declared SOURCE_CONFLICT dispute on both sides (MX-28, MX-27, Phúc Đức). The V2 specs dropped those disputes (fix `DROP_NEVER_BY_EXCLUSION_DISPUTES`), and the linter raises no CONTRADICTION_UNEXPLAINED.

**SPECS.md §9 rule (V2).** A required `or` may also hold members that can never MATCH (`neverMatches`: a placeholder or a brightness leaf, an `and` with such a conjunct, or an `or` of such members; never a `not`, since not(NO_MATCH) is MATCH), and nested `or`s of `star_present` are flattened. Its `star_present` placements then form a presence requirement. This is sound: for the condition to MATCH, that `or` must MATCH, and a never-matching member cannot make it so. Of the 23 V2 disputes B annotated `NEVER_ON_GRID`, 13 are now proved; the other 10 (9 against `thien_phu-menh-12`, whose requirement is a `tam_hop` pair, and `tu_vi-menh-10` against `-04`, whose separation the linter does not model) stay declared disputes.

## 7. Isolation

> **Contextual publication V1 (2026-10-24).** [CONTEXTUAL_PUBLICATION_V1](../../tuvi/CONTEXTUAL_PUBLICATION_V1.md) adds one served path. `backend/src/knowledge/contextualRelease/contextualReleaseRuntime.js` (`POST /api/contextual-interpretations`) imports `contextualProfile.js` (the entry evaluator and the committed profile), `contextualLeaves.js`, `condition.js` and `plainSnapshot.js`. It serves only released, digest-verified candidates that MATCH. The resolver, the linter, the preview, the generator and the release evaluators stay unreachable from every served entry. The import-graph test now walks the served graph twice:
> - skipping the runtime, no contextual module is reached;
> - through it, exactly the four listed files are reached.
>
> The bullets below describe the resolver itself and hold except for that one path.

- No contextual module, profile or table is reachable from `server.js`, `app.js`, `pipeline.js`, `eligibility.js`, `publicAnalysis.js` or any file under `src/routes` (import-graph walk), except through the contextual publication runtime above.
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

The report holds 180 candidates: the 160 contextual entries (V2 SPECS revision 5), the 14 claims and the 6 domain candidates. 937 charts have any MATCH (665 without contextual entries: 647 claim charts plus the domain gain of 18; 824 with the V1 pilot). The default totals are unchanged at 647 / 770, and the applicability sha still starts `f6ba17c8`.

**`pilot` section** (schema `contextual-report/v3`). It is kept apart from the claim and domain figures, and its knowledge coverage is not code coverage.

| Block | Content | Today |
| --- | --- | --- |
| `profile` | Identity, entry count, enabled count, the LF sha256 of the committed file, `generatedFrom`, verdict provenance, data nodes and bounds | v2, 160 entries, 0 enabled, `AI_PROPOSAL`, no board ruling; 29,308 data nodes |
| `coverage` | Before / after: the frozen V1 pilot against the V2 specs and profile, by classification, polarity, origin and star | V1 88 entries (FAV 72, UNFAV 12, MIXED 4) of 147 candidates. V2 160 entries of 242 candidates: ELIGIBLE 79, POLICY_RESTRICTED 26, SOURCE_DISPUTED 51, CONDITIONAL 4; FAV 107, UNFAV 39, MIXED 9, NEUTRAL 5; V1_READY 88, V1_PROMOTED 20, V2_NEW 52; Tử Vi 65, Thiên Phủ 48, Thiên Đồng 47. All 88 V1 entries are kept; 72 are new. |
| `publicationRestriction` | Entries and candidates per restriction code | Entries KIN 24, HEALTH 3, LONGEVITY 1, none 132 (candidates: KIN 46, HEALTH 4, LONGEVITY 4) |
| `classificationNotes` | Review notes where the trees and the class may disagree (never errors) | ELIGIBLE_WITH_UNEVALUABLE_EXCLUSION 42 (SOURCE_DISPUTED_WITHOUT_ENTRY_DISPUTE 0 since revision 3) |
| `topicExclusion` | TOPIC_EXCLUSION_REASON findings over the specs and the reclassification record | 0 and 0 |
| `knowledgeCoverage.grid` | Cells of the 14 x 12 grid with at least one entry, by `COVERAGE_MATRIX` status | 27 / 168: 15 SOURCE_SUPPORTED, 6 CONDITIONAL_SUPPORT, 6 SOURCE_CONFLICT |
| `knowledgeCoverage.pilotNonBlocked` | Share of the pilot stars' non-blocked SOURCE_SUPPORTED and CONDITIONAL_SUPPORT cells that are covered | 21 / 21 by status |
| `knowledgeCoverage.formerlyPolicyBlocked` | The pilot stars' Tử Tức / Tật Ách / Phụ Mẫu cells | 9 cells, 0 covered (the V2 specs keep those palaces out of scope, #131) |
| `cohort` | Contextual-only figures over 1,152 charts as if enabled, with totals by polarity, class and restriction | See below |
| `lint` | Counts by detector and severity, profile and text blockers, the editorial's coverage, topic tags, the number of claim strengths given, repetition pairs, catalog rows, qualifier fixes and the `MISSING_QUALIFIER` classification | 0 blockers; WARNING 37 (MISSING_QUALIFIER 34, three explained FAVOURABLE_IGNORES_MALEFIC); INFO 44 (TOPIC_TERM); editorial 160 / 160 (Worker A round 3, AI-authored, second review pending); 242 strengths; allowlists empty (`pendingBlockers`, `pendingTextMissing`, `pendingExtra` all []) |

Cohort figures today (184,320 entry x chart evaluations):
- **Totals:** MATCH 1,380, NO_MATCH 181,474, EXCLUDED 917, UNRESOLVED 549.
- **By polarity:** unfavourable entries MATCH 342 times and favourable ones 928 times. Unfavourable readings are retained, not suppressed.
- **UNRESOLVED share:** 0.30%. The requirement codes are FORMATION_PLACEHOLDER 376, BRIGHTNESS_UNAPPROVED 364 and TU_HOA_SCHOOL_VARIANT 29. The cohort casts carry both sexes (through amDuong), so the sex gates are decided on every chart.
- **Charts with a contextual MATCH:** 761.
- **Conflicts:** 84 instances, all explained: 44 mutual-exclusion, 39 opposite-valence and 1 declared-dispute.
- **Duplicates:** 0. CSI-v2-thien_phu-menh-02 (女命 旺夫益子) first shared the scope string of `CSI-v1-thien_phu-menh-02`; it now has its own scope, `THIEN_PHU_MENH_V2_02`. **No cohort match:** 18 entries. **Both EXCLUDED on some chart through separate triggers** (`lint.bothExcludedOnCohortSeparateTriggers`, not cycles): 12 pairs.

### 8.1 Developer preview CLI (internal)

```
node backend/scripts/contextualPreview.mjs --solar YYYY-MM-DD --hour <1..12> --gender m|f [--preview]
```

- `--hour` is the engine's hour-branch index (1 = Tí ... 12 = Hợi).
- The chart is cast through the cohort path (`castChart`). The resolver runs with `enabled: true` and `asIfEnabled: true`, and the JSON result goes to stdout.
- With `--preview`, the CLI loads `docs/knowledge/research/contextual-stars-v2/inputs/editorial-vi.json` if it is present. The file has schema `b3.contextual-editorial-vi/2` and every entry is shape-checked (`editorialEntryProblems`). The paragraphs, joined by a blank line, are passed as `editorial`. Without the file, MATCH entries show `EDITORIAL_UNAVAILABLE`.
- The preview exists only for engineering. No runtime module imports it, and it opens no port, makes no network request and writes no file. Every candidate stays WITHHELD.

## 9. Limits and open items

- **The V2 profile is loaded, but nothing is enabled or approved.** The 160 entries are disabled and WITHHELD. `boardVerdict` and `confidence` are AI proposals with no board ruling (§3). The editorial is AI-authored, with its second review pending. A publication restriction is a reviewer flag, not a release decision.
- **Thiên Đồng Mệnh (DSP-58).** The L211 seat grade (落閑宮) sits under the 男命 header J2:208, so the favourable J2 table lines (`menh-02`, `-10`, `-11`, `-12`, `-13`, `-15`, `-24`) are encoded with two exclusions `and(native_sex male, brightness …)`. The golden suite runs them over the 1,152-chart cohort: on a male chart they are UNRESOLVED (BRIGHTNESS_UNAPPROVED) wherever the condition holds and never MATCH; on a female chart L211 is silent and they MATCH; with the sex removed they are never MATCH. The male-only L209 verses (`menh-16`, `-17`) and `menh-04` / `-09` (Đồng Âm at Tí/Ngọ: L211 on male charts, L214 on female charts) stay OPERAND_BLOCKED; the would-be entries of `-16` / `-17` are never MATCH either.
- **MX-04 cannot report a conflict any more.** Under the ML-1 quorum (SPECS §11.4), `tu_vi-menh-16` needs two of Kình, Đà, Hỏa, Linh in the Mệnh zone, and any Kình, Đà or Linh there leaves `tu_vi-menh-22` UNRESOLVED (its L127 item), so the two never MATCH together (asserted on the cohort; reported to the Lead). SPECS §5 still describes MX-04 as reporting `-22` both ways with `-16`.
- Brightness never resolves until a profile is approved. A Tứ Hóa variant cell abstains until an owner chooses a table.
- **No pilot clause keys on the Nhâm Khoa variant.** The variant (Thiên Phủ vs Tả Phù, DSP-01) is a context-only qualifier (`tu_hoa` DISPUTED, no leaf). A Nhâm-stem Thiên Phủ entry such as `thien_phu-menh-08` is therefore determinate at Nhâm. The real Tứ Hóa abstention in the pilot is the Canh Kỵ cell, on the Thiên Tướng 忌 exclusions of `tu_vi-tai_bach-02` and `-03`. The tests show that a leaf keyed on Thiên Phủ Khoa would abstain at Nhâm.
- **Declared disputes are metadata.** Worker B declared 79 SOURCE_CONFLICT disputes between opposite-valence entries. In 49 of them the favourable side's exclusion removes, on host presence, every star the unfavourable side requires, so the pair can never co-match. The resolver reports conflicts only between candidates that actually MATCH on a chart: one such pair on the cohort, explained. A dispute only marks such a conflict as `explained`; it creates none.
- **13 entries never match on the 1,152-chart cohort.** Each matches on Worker B's 13,824-chart search grid or its extended search (`witnesses.gridHint`).
- The T1 Tân Quyền reading, a probable typo, makes the Tân Quyền cell abstain. Removing it would be a research decision, not an engine change.
- Claims and domain candidates carry no valence or scope, so they never produce conflicts or duplicates.
- The provisional editorial profile ([J](J_PROVISIONAL_PROFILE.md)) is not yet a source.
- The future public-safe shape is a proposal only: [CONTEXTUAL_DTO_PROPOSAL](CONTEXTUAL_DTO_PROPOSAL.md).

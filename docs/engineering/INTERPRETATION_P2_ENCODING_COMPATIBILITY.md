# P2 encoding compatibility: successor engineering contract

Status: reviewed engineering compatibility and staged-only implementation slice for Sprint C, following [Rule E](../planning/progress/2026-10-26_V3_RULE_E.md). It introduces no meaning, owner decision, publication grant or calculating-school approval. The frozen [P2 specification](../knowledge/research/v3-p2-ref001-star-specs/STAR_SPECS.md) remains the domain input. Existing `/1` and `/2` validators and P1 pins remain strict.

## First encoding slice

Account for all119 P2 rows. Link39 SPECS rows through the existing migration, retaining11 SPEC_ONLY blockers. Of80 authored/claim rows,65 have reviewed star+function-palace identities and supported structural/placeholder trees:35 READY,17 READY_PENDING_DECISION,13 ENCODABLE_PENDING_RESEARCH. Their ability to encode is not a claim of applicability or release. Preserve all unresolved conditions and decisions.

Two RB-607 units remain blocked research: do not remove their incompatible placement requirements or manufacture reachable witnesses. Thirteen section-wide units have `starId:null`; they are not STAR_IDENTITY records, and no host may be invented. Preserve them in the archive with `SECTION_ANCHOR_NOT_DEFINED` until an explicit domain anchor amendment exists.

## Additive /3 data contract

Use an explicitly versioned `b3.interpretation-v3/3` placement encoding. Share existing bounded node/source/status vocabulary where compatible, without loosening `/2` or creating fake P1 migration rows. `/3` must have a dedicated registry validation entry point before the existing executor can accept its private preparation handle.

- Anchors: exactly the raw star identity as host and the raw function palace. Never infer anchors from prose, governing attributes or Ref001 display state.
- School: raw P2 declares no school identity. Encode `binding.school:null` with `schoolBindingStatus:UNSPECIFIED_IN_PACKET`; the actual calculation school remains in chartRef. A null binding grants no school table approval. Every unresolved brightness/school input remains unresolved; never inherit engine brightness or runtime Tứ Hóa placement silently. The per-node transformed-identity guard below is mandatory even when the source node is labelled SOURCE_STATED.
- Source: resolve J2 through the existing pinned source descriptor, preserving its edition and witness family. Verify actual local source bytes and literal clause containment. Single-source witness independence stays UNKNOWN; no historical authentication or rights clearance is inferred.
- Locator: raw `lfLineSha256` is the digest of one normalized line without terminal LF (`build-specs.mjs`, hash helper). Preserve the digest as `LF_SPAN_SHA256`, startLine=endLine=raw line. Never relabel it LF_LINE_SHA256, which adds LF.
- Statement: retain clause and gloss as source wording/translation fields, with valence, domains, kin role and notes intact. They are not a source-strength qualifier. Preserve null sourceStrength wording/gloss with an explicit unresolved-field disclosure.
- Time: raw NATAL identifies the natal calculation layer, not immediacy of a life event. Preserve raw NATAL in the archive and `calculationLayer:NATAL`; use statement timing UNSPECIFIED for that mapping. Preserve PERIOD_BOUND as PERIOD_BOUND. Do not synthesize an onset or time boundary.
- Kin roles: `/3` additionally accepts the packet's CHILDREN and PARENTS identities. Do not map these to SPOUSE_KIN or discard them.
- Provenance: use dedicated encoding provenance including packet/unit digests, source archive identity, raw encodeStatus, blockers and unresolved fields. No fabricated scope rule, migration register entry, reviewer or decisionRef.
- Publication: sourceFidelity NOT_REVIEWED, editorialRelease WITHHELD, traditionalValidation NONE, sourceAuthentication UNRESOLVED, rights UNRESOLVED. Structural validation is independent from editorial verification and publication.

Every executable node must join exactly one explicit P2 node record by unit/side/path. Take parameters from that record's AST, and origin/conventions from the node registry; no fallback SOURCE_STATED. Bind the node to the enclosing exact clause locator, disclosing that this is clause-level evidence, not a finer independent source claim. A deterministic encoding rule identifier is an engineering identifier, not a quote or owner ruling. Unknown convention IDs, extra/missing/mismatched node paths, source changes and mutable-blocker removal fail closed.

## Transformed-star operands: per-node school guard (C001)

SOURCE_STATED identifies the origin of a clause, not the independence of its calculated operands from a school table. The existing [contextual profile](../../backend/src/knowledge/semantics/contextualProfile.js) explicitly rejects `TU_HOA_STAR_OPERAND`: structural predicates cannot take a Tứ Hóa star as though its runtime placement were a school-independent natal fact. `/3` must retain this safeguard rather than accepting such a predicate through the structural evaluator under `binding.school:null`.

Classify identities through [the canonical star catalog](../../backend/src/engine/starCatalog.js), using `getStarById(id).category === 'tu_hoa'`. The current identities are `hoa_loc`, `hoa_quyen`, `hoa_khoa` and `hoa_ky`; this list is descriptive, not a replacement for catalog lookup. Prefix matching is forbidden: `hoa_tinh` is an ordinary auxiliary star (`phu_tinh`), not a Tứ Hóa operand. Unknown catalog identities still fail validation.

Before an original or counterfactual tree can enter execution, inspect every leaf at every condition/exclusion path, including leaves inside nested lists, AND, OR and NOT. Inspect the identity-bearing fields defined by the operator grammar: `starId`, `starIds[]`, `stars[]` and `star` where applicable. Any structural placement/absence, host-set or brightness operand that refers to a catalog `tu_hoa` identity must receive an explicit school dependency. A legitimate `tu_hoa` operator's `hoa` selector identifies the transformation; it is not permission to treat that transformation as a structural star or to supply a missing carrier. An already carrier-bound typed `tu_hoa` operand remains subject to its existing reviewed school-aware contract.

Preserve the original AST, origin, evidence, clause and archive digests exactly. Record the guard separately in the pinned encoding binding, identified by source unit, side and path (and alternative ordinal where applicable). Its dependency data must include the original operator/identity tuple, the catalog category, `schoolBindingStatus:UNSPECIFIED_IN_PACKET`, the unresolved Tứ Hóa dependency and `carrier:null`. The supplied runtime chart's presence, absence or brightness of that transformed identity cannot satisfy this dependency. Do not rewrite it into a `tu_hoa` leaf with a guessed carrier, invent a table/profile selection, or record an owner approval. An execution adapter must derive this dependency from the pinned source plus catalog, so removing it from mutable provenance cannot enable evaluation.

Until a reviewed operand binding supplies the missing school/carrier semantics, the affected leaf evaluates UNRESOLVED with an explicit `TU_HOA_BINDING_UNRESOLVED` diagnostic, preserving the dependency and original source evidence in both active and masked traces. Apply normal Kleene composition and contract decision ordering to the surrounding tree; a matching independent sibling or exclusion may still determine the unit. Do not force the whole unit to a successful or failed match, and do not erase unrelated conditions.

The present 65-unit slice contains four such SOURCE_STATED `star_present(..., hoa_ky)` leaves with no SCH annotation:

- `P2:thai_duong:tat_ach:3`, condition `$.items[2].items[0]`, J2:667.
- `P2S:ta_phu:tai_bach:1`, exclusion `$.items[0].items[6]`, J2:655.
- `P2S:ta_phu:tai_bach:3`, exclusion `$.items[0].items[6]`, J2:655.
- `P2S:ta_phu:tai_bach:2`, condition `$.items[1].items[0].items[6]`, J2:655.

Their original node origins remain SOURCE_STATED in the source archive; the additional dependency records an unresolved calculation input, not a rewritten classical reading. Existing P2 verifier results and witnesses used the runtime-stamped structural identities, so guarded `/3` results may legitimately differ. Report each difference and its exact operand; do not change the frozen expectations or weaken the guard to reproduce them.

## Counterfactual scope

P2 alternatives are authored as complete replacement trees. Some change condition and exclusion together, notably the Thiên Lương claim. Preserve their original scope and ordinal. Do not replay one replacement independently at every same-convention node. A compatibility adapter must provide an explicit pinned binding for each alternative experiment. If that binding is ambiguous, retain it as uncomputable and report the gap; never borrow a stored decisive set as the result. The P2 J2:797 pair-level 再加 reading supersedes P1 ATT-04 for its successor unit only.

## Predicate boundaries

The chosen SOLO-DEF no-other-main-star reading already uses host_stars exact. Supporting-star cases also require explicit star_present and an empty main-star set; do not count Tứ Hóa markers as extra main stars. Its broader NO_OTHER_STAR alternative remains uncomputable until the counted catalog is source-defined.

The source names day/night birth but supplies no clock or sunrise boundary. Keep day_night_birth unresolved; do not guess 06–18 or Mão/Dậu. Brightness-any-palace must find the luminary's actual placement, not Ref001's hardcoded palace, but every grade dependency stays unresolved pending D-1. No predicate implementation may precede its reviewed operand binding and positive/negative witness.

## Verification gate

Before executor integration, independently review the `/3` schema and source/registry bindings. Add literal negative tests for a missing node, unknown origin/convention, wrong clause/hash/edition, spoofed publication/school status, unsupported time/kin role, removed RB-607 or section blockers, proxy/getter inputs and resource bounds. Validate all65 eligible encodings, retain all15 blocked rows and all39 SPECS links; do not label these counts executable results. For C001, cover all four recorded paths; runtime presence and absence of each transformed operand must both remain unresolved without a reviewed binding. Include nested identity lists, NOT/exclusion composition, a counterfactual that introduces a transformed identity, removal of its dependency metadata, and the negative control that ordinary `hoa_tinh` remains a structural star.

After integration, compare the actual evaluator against both P2 artifacts, preserving the11 existing SPEC_ONLY differences. Run all78 witnesses by declared class:72 synthetic star moves are structural predicate experiments, not reachable natal charts; six engine-cast witnesses remain engine-derived evidence. Counterfactuals, school unknowns, peer availability and public isolation need separate assertions. Reuse the merged preview provider interface after meaningful actual results exist.

## Implemented C1 staging slice

`p2Encoding.js` and the explicit `/3` schema compile 65 source-pinned placement records. They retain all80 authored/claim archives, classify15 blocked rows, and expose39 links to existing SPECS records. All outputs say STAGED_NOT_EXECUTABLE; the existing `/2` executor rejects them. Source archive expectations, witnesses, alternatives and notComputable records are retained as evidence, never copied into computed results. No alternative execution plan or `/3` applicability result is produced.

The validator pins the packet, each raw unit, both convention registries and the J2 source descriptor. It checks the full LF-normalized source-file hash, the exact one-line span hash and literal clause containment. Nodes retain the explicit direct and inherited convention annotations; the fixture walks446 nodes including230 inherited annotations. Null school, source-strength gaps and untranslated source clauses remain explicit. Separate original/counterfactual Tứ Hóa dependencies are digest-bound; actual unknown-leaf execution remains a later integration task.

Inputs pass descriptor-safe plain-data snapshotting, structural bounds and a4MiB aggregate UTF-8 text cap before canonical hashing or schema validation. Repeated strings/keys count at every occurrence. No global source-packet or chart cache is created. An independent local performance sample built80records in106.5ms and found stable post-GC heap over40short-lived builds; this is an offline observation, not a production service latency claim.

Reproduce focused acceptance:

```sh
node --test backend/test/interpretationV3P2Encoding.test.mjs
```

Independent review found and fixed lost inherited conventions (C002), absent full-file hash checking (C003), and an aggregate serialization bound omission (C004). The pre-implementation C001 transformed-star dependency risk is recorded above. Focused tests cover source/schema/publication mutations, whole-file changes outside the cited line, CRLF and terminal-LF integrity, source metadata fidelity, and hostile/oversize inputs. None of these checks authenticates the historical source or grants editorial release.

Before treating `/3` as executable, separately implement and review private preparation, required school-input guards on original and alternative trees, exact counterfactual bindings, live peers over the combined corpus and all classified witnesses. Known alternative bindings needing explicit treatment include three Liêm Trinh EX-1 alternatives without a matching direct convention root and the Thiên Lương joint condition/exclusion SCOPE-1 experiment. Two Tả Phụ DSP-12 roots have distinct explicit paths and must stay independent. Until then the full P2 expected distribution and usable evaluator-backed preview remain incomplete.

Final C1 validation: full canonical backend runner passed on the corrected code with isolated c8 counters; the unchanged four-metric baseline comparisons passed (lines/statements97.22%, branches92.54%, functions97.76%; exit0). Isolated counters avoid mixing superseded concurrent runs. Focused staging8/8, independent fresh review and source-pin recomputation, documentation links/tests,2,269-file base-anchored research integrity, release ledger and freeze checks passed. No remaining confirmed HIGH/MEDIUM C1 findings. Hosted CI is a separate pending gate; C2 execution remains incomplete.

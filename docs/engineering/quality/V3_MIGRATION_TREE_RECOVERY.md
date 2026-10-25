# V3 migration tree recovery engineering audit

Baseline: `1577830bb6c42d7671c57f447c11ad8f5929f086` (merged domain rulings, PR #202).
This is an engineering audit of recorded artifacts. It does not authenticate classical sources,
verify rights, approve publication, or independently establish astrological meaning.

## Recorded corpus and preserved behavior

`docs/knowledge/research/contextual-stars-v2/SPECS.json` contains 242 candidates,
400 non-null condition/exclusion trees and 4,690 nodes. Independent traversal, without reading
cached `treeStats`, finds a maximum of 61 nodes per tree, depth 8 and eight children per operator.
All 161 entries in `backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json`
have condition/exclusion ASTs equal to their SPECS counterparts. All 161 available SPECS
`entryDraft` ASTs also equal their candidate ASTs. These are baseline shape checks, not proof
that source interpretation or current eligibility is correct.

## Full reconstruction is blocked for three units

The reviewed registry is
`docs/knowledge/research/v3-domain-rulings-p1/node-origins.json`.
Its `units[].nodes[]` records identify 26 `C01` affected nodes: ten direct `TREE-LIMIT`
fragment roots and sixteen nodes carrying inherited `withinConventions: ["TREE-LIMIT"]`.
These are **three affected units and ten overlapping exclusion fragments, not 26 units or
 ten independent whole-unit trees**. The exact direct roots are:

- `CSI-v1-thien_phu-thien_di-03`, exclusion `$.items[3].items[1]`, `or`.
- `CSI-v1-thien_phu-thien_di-03`, exclusion `$.items[3].items[2]`, `unresolved`.
- `CSI-v1-thien_phu-thien_di-04`, exclusion `$.items[2].items[1]`, `or`.
- `CSI-v1-thien_phu-thien_di-04`, exclusion `$.items[2].items[2]`, `unresolved`.
- `CSI-v2-thien_dong-tai_bach-02`, exclusion `$.items[5]`, `and`.
- `CSI-v2-thien_dong-tai_bach-02`, exclusion `$.items[5].items[0]`, `not`.
- `CSI-v2-thien_dong-tai_bach-02`, exclusion `$.items[5].items[0].item`, `or`.
- `CSI-v2-thien_dong-tai_bach-02`, exclusion `$.items[5].items[0].item.items[0]`, `or`.
- `CSI-v2-thien_dong-tai_bach-02`, exclusion `$.items[5].items[0].item.items[1]`, `or`.
- `CSI-v2-thien_dong-tai_bach-02`, exclusion `$.items[5].items[1]`, `or`.

The Thiên Phủ fragments reference registry evidence `J2:706`; the Thiên Đồng fragments
reference `J2:654` and `J2:655`. These are retained evidence references, not source-authentication claims.

No approved full alternate AST was found in the reviewed packet or current SPECS:

- `docs/knowledge/research/v3-domain-rulings-p1/conventions.json`, `rewriteTypes.UNCOARSEN`,
  explicitly records that the full tree is not reconstructible from the profile and
  `alternativeData` is missing. Its `TREE-LIMIT` convention records the coarsening and unavailable alternative.
- `docs/knowledge/research/v3-domain-rulings-p1/README.md` records the 26 nodes and ten roots
  as recorded, not reconstructed.
- `docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json` contains the two affected
  Thiên Phủ candidates with exactly the same exclusion ASTs as V2. It contains no
  `CSI-v2-thien_dong-tai_bach-02` candidate.
- The available V2 `entryDraft` trees repeat the recorded ASTs; they are not recovery inputs.

Migration can preserve the recorded AST and metadata losslessly, while full source encoding
remains blocked for these three units. Do not claim that increasing a validator limit recovers
missing structure. Do not invent nodes from English audit prose, replace whole trees with a
placeholder, or silently drop branches. Domain owner handoff: provide reviewed complete ASTs,
node-specific provenance and explicit correspondence to these recorded fragments before recovery.

## Bounded capacity and parity

Recommend V3 validation capacity of **256 nodes per tree, depth 16 and 16 children per operator**.
This gives bounded capacity above the measured 61/8/8 corpus; it is an engineering allocation,
not a claim about the size of a missing full AST. Reject oversized structures with an explicit
error; never truncate, merge or replace branches to fit. Keep the legacy runtime's 64-node
limit unchanged. A future larger AST must not be described as evaluated by that legacy path
without explicit compatibility evidence.

Parity should project migrated metadata back to the exact original condition/exclusion AST,
assert structural equality, then reuse the existing per-entry evaluation and anchor invariant
on real engine-generated charts. The approved
`docs/knowledge/research/v3-domain-rulings-p1/tools/ref001-decisiveness.mjs` demonstrates
`evaluateContextualEntry`, `CANDIDATE_CORE.chartFactsReader`, `chartContextOf` and
`applyAnchorInvariant`. Reuse that path; no second interpreter, new public route, or new
applicability semantics are needed. Equal outputs establish preserved legacy behavior only.
The independent tree-audit test intentionally contains no interpretation evaluator.

## Registry identity and unresolved classification

Registry storage is grouped by unit, with unit-scoped evidence references. Stable node identity
is `(unit, side, canonical path)`, where side is condition/exclusion and path traverses `.item`
or `.items[index]` from `$`. Require complete one-to-one registry/AST coverage and exact op/params
agreement. Reject duplicate, absent or extra identities. Preserve direct `conventions`, inherited
`withinConventions` and evidence scope separately.

For the 129 registry rows whose operator is `unresolved`, use this deterministic metadata mapping:

1. `origin: PROJECT_CONVENTION` maps to `CONVENTION_OPEN` (91).
2. Otherwise require `origin: RESEARCH_UNRESOLVED`.
3. If `conventions` contains `RU.READING_OPEN`, map to `READING_OPEN` (10), even when
   `RU.ERSHA` is also present.
4. Otherwise require `RU.UNDEFINED_SET` or `RU.ERSHA` and map to `FORMATION_UNDEFINED` (28).
5. Anything else is an explicit mapping error; no default or prose/operand inference.

Four reading-open nodes also carry `RU.MARKER`. Preserve supplemental
`PREDICATE_UNSUPPORTED` evidence rather than replacing their primary reading-open reason:

- `CSI-v1-tu_vi-phu_the-01`, exclusion `$.items[4].items[1].items[2]`.
- `CSI-v1-tu_vi-phu_the-02`, exclusion `$.items[4].items[1]`.
- `CSI-v1-tu_vi-phu_the-04`, exclusion `$.items[4].items[1]`.
- `CSI-v1-thien_phu-phu_the-03`, exclusion `$.items[4].items[1]`.

All four retain the bare recorded operand `formation`; using that operand alone would misclassify them.

## Reproduction

Run from the repository root:

```sh
node --test backend/test/interpretationV3MigrationTreeAudit.test.mjs
```

The focused tests independently pin the three units/ten roots/26 nodes, recorded tree parity,
measured corpus bounds, exact 91/28/10 mapping and four supplemental marker locations. They do
not execute or release interpretations, and do not assert that unreviewed full reconstruction exists.

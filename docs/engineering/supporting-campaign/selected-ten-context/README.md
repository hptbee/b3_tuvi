# Selected ten-star contextual evidence audit

This is a deterministic, bounded projection of the existing 948-cell census for the owner's ten fixed identities. It introduces no interpretation, predicate, registration, approval or release. Existing source and execution status vocabularies are retained, without converting discovery headings into applicability.

| Star | Precise source-located cells | Individual-heading cells | Group-heading cells | Canonical units |
| --- | ---: | ---: | ---: | ---: |
| Đào Hoa | 0 | 2 | 1 | 0 |
| Thiên Không | 1 | 0 | 1 | 1 |
| Phượng Các | 0 | 0 | 0 | 0 |
| Long Trì | 0 | 1 | 1 | 0 |
| Thiên Quan | 0 | 0 | 1 | 0 |
| Thiên Phúc | 0 | 0 | 1 | 0 |
| Thiên Tài | 0 | 0 | 0 | 0 |
| Giải Thần | 2 | 0 | 1 | 2 |
| Lưu Hà | 1 | 1 | 2 | 2 |
| Thái Tuế | 1 | 4 | 0 | 1 |

These columns overlap and have different denominators: they must not be added. Six canonical units occupy five selected cells; all are WITHHELD, and no selected contextual unit is RELEASED. The two other campaign units have host identities outside this fixed cohort. Đào Hoa's role as a required cohost does not authorize a new Đào Hoa-host interpretation.

The [matrix](matrix.generated.json) retains all 120 cell classifications, exact source-claim selectors and evidence hashes, complete referenced heading locators/section-span hashes, and hashes of both input censuses. Heading-only/group-only/bounded absent cells are not negative applicability results. Bounded absences apply only to the indexed edition, names and page range. General star meanings are not substituted for palace-specific readings. This audit performs no chart execution, source authentication or rights clearance.

The newer [Thái Tuế / Phu Thê private note](../thai-tue-phu-the/README.md) preserves full chapter context and `SOURCE_CONTEXT_UNRESOLVED`; it is a separate research successor, not a registered interpretation. The census remains the source of the matrix's structured-claim statuses. No new executable meaning was established merely by locating an individual heading. School, cohost, source-context and Lưu Hà producer-table requirements in existing units remain unchanged.

Engineering handoff: preserve the six existing canonical units and their existing engine-cast controls; prepare eligible exact-digest editorial review without inferring approval. For remaining cells, investigate complete source context and individual attribution before predicate design. Unknown operands remain unresolved. Owner/domain decisions and editorial availability are not resolved here. No new predicate or registration is justified by this projection alone.

Validation (Python 3):

```sh
python docs/engineering/supporting-campaign/selected-ten-context/build.py --check
python -O docs/engineering/supporting-campaign/selected-ten-context/build.py --check
python -m unittest discover -s docs/engineering/supporting-campaign/selected-ten-context -p 'test_*.py'
```

Three tests cover exact 120-cell identity scope, missing/duplicate/cross-star mutations and fabricated source references. This is a research-inventory validation, not a release validator or real-chart oracle.

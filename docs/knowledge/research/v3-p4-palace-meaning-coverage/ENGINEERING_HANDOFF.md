# Engineering handoff — future P4 meaning coverage

Codex phuontun owns runtime integration. This is the final research handoff; no runtime integration or external coordination occurs in this sprint. Preserve all 119 canonical P2 identities. The five new research records use separate candidate identities and grant no public-serving authority.

Current focus-palace coverage is exact: Huynh Đệ has zero local P2 interpretations, Tài Bạch has four supporting-star units (Thiên Việt APPLIES, Tả Phù adverse tail APPLIES_UNDER_CONVENTION, two Tả Phù favourable clauses EXCLUDED). Current Ref001 has no main star in either palace. No proposed host/cohost reading creates a new applicable Ref001 meaning; its gain is meaningful source coverage for other natal charts with actual matching occupancy.

Order future work by source completeness, then concrete value to the user; no numeric strength or importance score is assigned:

| Priority | Records | Readiness and value | Next engineering step |
|---|---|---|---|
| First source-complete cohort | Z-HD-01; Z-HD-02 | Two source-complete, predicate-ready research candidates for sibling discord under named cohost pairs. Z-HD-02 also preserves the traditional sibling count as attributed source wording. Neither requires borrowed stars or a palace synthesis method. | Review the exact directional entry scope, explicit exclusion/tail treatment and profile guard in the authored records. Implement only after the proposed contracts are accepted; independently replay positive/negative witnesses, then run applicable source and publication gates. |
| Next source-located cohort | Z-TB-01; Z-TB-02 | Two complete textual clauses distinguish wealth acquisition amid bustle from extra wealth by calculation/contrivance. Actual cohost geometry has independent natal witnesses, but complete interpretation predicates remain blocked. | Resolve bare 加 encounter geometry, EX-1 attachment and related source-local dependencies. A successful cohost witness does not resolve these semantics. Do not execute the partial pair ASTs as complete rules. |
| Preserve the adverse companion | Z-TB-03 | Complete textual instability clause preserves success/failure polarity beside wealth clauses. It is predicate-blocked, with no claimed positive full-rule natal witness. | Resolve the named-list quantifier, encounter zone and attachment (including DSP-12 where recorded). Do not drop the adverse clause to publish the favourable pair readings first. |

The readiness boundary follows the source-local contracts, not a favourable/adverse balance. For the selected Huynh Đệ discord clauses, the later adverse-star tail is retained as separate additive adverse material; it is not an exception that cancels discord, and the selected predicates state no rescue exclusion. For Tài Bạch, the unresolved tail attachment and bare 加 geometry can qualify the wealth-acquisition clauses, so a cohost-only test cannot stand in for a complete rule. The authored research records preserve these distinct scope readings and remaining dependencies; this handoff selects no universal tail or encounter convention.

Counts use different denominators: five located textual candidate records, two source-complete/full-predicate-ready research candidates, three predicate-blocked candidates, zero implemented or released new units, zero new Ref001 applicable meanings. Existing source clause text and current execution status remain separate dimensions in [the audit](COVERAGE_AUDIT.md).

The two source-complete Huynh Đệ candidates could add source-cited unfavourable/context evidence to the correct P4 palace sections on matching future charts. The blocked Tài Bạch cohort could eventually expose distinct acquisition and instability material together, retaining exact scope and polarity. P5 may cite these units after integration and actual applicability; it must continue `method: NONE`, with no weighting, score, polarity netting or unsupported whole-chart verdict. D-4 is still required for any synthesis method, and D-5 for any source-defined VCD borrowing. Neither is selected by these candidate predicates.

Independent witness evidence keeps four classifications separate: SOURCE_RULE_DERIVED interpretation expectations from the clause; HAND_DERIVED natal placement geometry; ENGINE_CAST runtime comparison; SYNTHETIC_MUTATION guard/counterfactual cases. The four independently dated cohost geometries are Z-HD-01 (1993-02-15, Dần), Z-HD-02 (1993-02-06, Tuất), Z-TB-01 (1993-02-09, Mùi), Z-TB-02 (1993-02-03, Ngọ). Calendar/placement pins and complete provenance belong to [the witness packet](INDEPENDENT_WITNESSES.md). The latter two demonstrate geometry only, not a positive verdict for blocked Tài Bạch predicates.

Required acceptance covers wrong cohost, wrong function palace, absent star versus missing operand, wrong source profile, opposite-only/VCD borrowing, polarity inversion, source-reference tampering and invented/excluded conditions. Preserve source-defined exclusions; do not fabricate an exclusion merely to obtain a negative test. Pass/fail and any unimplemented full-rule checks must be reported at their actual evidence level. Research review is distinct from a registered digest-bound public editorial review.

Current runtime observation is reproducible without output writes:

```sh
node --input-type=module - <<'JS'
import {loadPalaceDossierRuntime,buildPalaceDossiers} from './backend/src/knowledge/semantics/interpretationV3/palaceDossiers.js';
import {castApplicabilityChart} from './backend/src/knowledge/semantics/interpretationV3/applicabilityReport.js';
const bundle=buildPalaceDossiers(loadPalaceDossierRuntime(process.cwd()),castApplicabilityChart().handle);
console.log(JSON.stringify(bundle.dossiers.map(d=>({palaceId:d.palaceId,units:d.unitIds.length,results:d.unitIds.reduce((out,id)=>{const r=bundle.units[id].applicability.result;out[r]=(out[r]??0)+1;return out;},{})})),null,2));
JS
```

Use the packet validator, source integrity, append-only freeze and documentation checks recorded in [review](REVIEW.md) before merging research. Future production release separately requires accepted registration, actual evaluator integration, independent editorial verification bound to the exact content digest, regression validation and current policy eligibility. No source authentication, rights clearance or owner authorization is inferred from source hashes, AI agreement or passing tests.

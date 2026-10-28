# Sprint U research review and verification record

Scope: this successor packet only, against baseline `86c9fdd32a453d2ea5c13a493be2e6423e5b763b`. Source/fixture checkpoint `cee9b60` was committed before fresh runtime comparisons. No frozen predecessor, backend/frontend, production profile, owner-decision record, publication record or reviewer registry is changed by this packet.

## Actual independent review

Independent Sol Medium session `u_independent_review` performed a source-first review: viewed the retained annual p269 image and checked the original PDF hash; verified Quanshu Q-TAISUI L148–149 and W1-TAISUI L154–157; checked all twelve annual-Mã lookup entries, three independent triad discriminators, seven calendar/context joins and pinned natal facts. The review also checked canonical D7-A/D7-B identifiers, unnumbered policy branches, readiness gates and publication/execution isolation. Prior fixture outcomes were known; this is not a blind experiment.

| Finding | Severity | Confirmed issue | Resolution / independent outcome |
| --- | --- | --- | --- |
| U-R01 | MEDIUM | Actual fixture identity checks were incomplete | Terra Medium fixed the checks; independent re-review CLOSED the finding |
| U-R02 | MEDIUM | T01 unnecessarily required an irrelevant full natal function mapping | Terra Medium removed that unrelated requirement; independent re-review CLOSED the finding |

The fixes also preserve side-aware counterfactual semantics. At source/fixture checkpoint `cee9b60`, independent re-review reported **no remaining confirmed HIGH or MEDIUM findings**. The full three-field future-adoption mapping was reviewed: current Sprint R source `P7-C-T1-ANNUAL` / calculation `PROPOSED-T1-ANNUAL` / star `luu_thien_ma` versus proposed source `tan-bien-annual-ma-working-edition-v1` / calculation `P7-C-T1-ANNUAL` / star `thien_ma` plus ANNUAL/context identity. Explicit future canonical contract/version adoption is required; these are not automatic aliases or a production rename.

Source research and independent domain review used Sol Medium; validator coding and fixes used a separately configured Terra Medium session. No in-place model switch is claimed. These are research/engineering reviews, not expert historical authentication, source-rights clearance, owner approval or registered editorial/publication review.

## Verification evidence and pending checks

| Check | Actual recorded result |
| --- | --- |
| Focused packet validator | PASS: 12 viewing-year branches, 3 independent discriminators, 7 context joins and 17 synthetic mutations |
| Focused validator unit tests | PASS: 8 tests |
| T05 annual runtime comparison | Not run: annual calculation remains unimplemented; source arithmetic is not an engine observation |
| Existing temporal clause contract/readiness baseline tests | PASS, 5/5 tests on Node 24.19.0 after restoring locked dependencies; see dependency record below |
| Shared 79-test research checks and baseline integrity | PENDING final parent verification |
| Documentation links, freeze registration/check and final integrity | PENDING final parent verification |
| Hosted CI / PR checks | Not established by this record |

Pending checks must be recorded with their actual results before delivery. A focused validator PASS establishes research consistency only. It does not adopt the canonical temporal contract, resolve D-7, enable an annual runtime, establish source authenticity or rights, or authorize publication. Both interpretations retain execution NONE, synthesis method NONE and publication WITHHELD. T01's existing guarded calculation/preparation is not IU execution; T05's exact source lookup remains a proposed calculation profile.

The initial targeted backend run passed three contract tests, but the readiness file could not import missing Ajv; that initial run was incomplete, not a five-test pass. Restoring existing locked dependencies with `npm ci --ignore-scripts --no-audit --no-fund --cache /tmp/u-npm-cache` installed 151 existing packages and caused no tracked changes. The final targeted `temporalClauseContract` and `temporalClauseReadiness` rerun then passed all five tests on Node 24.19.0. No authored expectations were refreshed and no runtime interpretation was produced. There is still no annual T05 engine comparison because that calculation remains unimplemented.

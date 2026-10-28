# Review and verification evidence

Review target: the first P7-T01 editorial candidate packet at fetched-main baseline `cfa89f81744ed61d996e18bd614cb58d85dc9994`. This record reports actual research review and local verification. It is not a registered publication review, canonical adoption, source authentication, human/expert validation or owner D-7 decision. D-7 remains OPEN; execution NONE, interpretation null, method NONE and publication WITHHELD.

## Independent research review

The separate read-only session `/root/x_independent_review` was configured as **gpt-6.1-sol, medium**. It authored none of the reviewed packet. This is the orchestration configuration and session independence available in this run, not an external API identity attestation or registered reviewer approval.

The reviewer inspected all 14 packet files then present (seven documents and seven data/code files), the actual retained sources and the current public DTO implementation. It verified the four source records' retained text, file pins and LF span hashes against actual inputs. README was subsequently extended with reproduction commands and this review record was added; neither addition is included in that earlier 14-file inspection claim.

| Finding | Observed problem | Fix and independent verification |
| --- | --- | --- |
| MEDIUM X-R01 | A coherently refreshed local hash could allow a changed predicate (`different_branch`) or a SOURCE_STATED → PROJECT_CONVENTION origin mutation through the packet validator. Integrity checking alone did not anchor semantics to frozen T01 acceptance. | Validator now compares complete predicate, exclusion, binding and meaning against the pinned frozen #245 T01 record, and verifies retained source qualifications/attachment reading. The previously accepted coherent mutations now reject. Independent fresh run: seven test groups PASS; finding CLOSED. |

The reviewer also confirmed required-input precedence, invalid-binding rejection and known-NO_MATCH masking of semantic uncertainty through narrow attack probes. No HIGH or MEDIUM findings remained in that completed review. This does not establish runtime temporal applicability or general scientific predictive validity.

## Actual local verification

Results below were reported by the implementing/root session or the named independent reviewer. Historical checks in previous packets are not relabelled as current runs.

| Check | Observed result and scope |
| --- | --- |
| Packet validation and mutation suite | Independent fresh seven test groups PASS after X-R01 fix. Covers source/predicate/origin/qualification mutations, independent controls and narrow binding/uncertainty attacks. |
| Research input inventory | Two `build.mjs` outputs were byte-identical. Inventory hashes are reproducibility checks, not canonical/release digests. |
| Existing temporal preparation/readiness tests | Five tests PASS after dependency installation from the existing lockfile. Initial attempt failed because Ajv was unavailable; that failed run is not counted as a pass. Dependency installation introduced no tracked changes. |
| Three current release builders (`--check`) | PASS. Four governed V3 records remain WITHHELD. The pre-existing general Tử Vi release is a distinct release family and remains RELEASED; no T01 release is created. |
| Documentation checker unit tests and links | PASS for the then-current 1,206 Markdown documents, before this REVIEW.md addition. Final post-addition links remain pending. |

No backend/frontend runtime change or browser-only risk is introduced by this packet; no browser E2E result is claimed. Synthetic probes remain research acceptance checks rather than a second canonical evaluator. No registered reviewer invocation, reviewer registration or release-ledger modification occurred.

## Pending final repository checks

At creation of this record, the shared 79-test suite, append-only freeze update/check, full research integrity validation and full staged whitespace check had **not yet executed**. Their results must be recorded after actual execution; a clean `git diff --check` against an untracked packet would not validate its contents. The root session owns final freeze/commit scope and hosted CI inspection. No hosted CI pass or final PR status is asserted here.

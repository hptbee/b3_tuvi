# Published Quan Lộc preparation boundary

Engineering receipt on `dc9923a4`; no source, pin, reviewer, owner decision, release or ledger changes. This change does not grant interpretation eligibility or publication.

`loadPublishedP2QuanLoc(root)` registers the fixed seven Quan Lộc batch-1 definitions with the pinned r2 replacement of `P2:that_sat:quan_loc:2`. It uses the existing compiler, preparation boundary, integration registry and evaluator. The four non-candidate Quan Lộc clauses remain prepared with their complete raw source archives. `loadP2QuanLoc` retains its existing private defaults, optional successor switches and optional shared corpus contract.

Closure inspection found no frozen P1 relation whose endpoints touch those seven IDs. The reviewed successor adds only the required `P2:that_sat:quan_loc:2` / `P2:liem_trinh:quan_loc:2` SHOWN_TOGETHER pair; both members remain in the batch. The loader checks the full base/effective relation digests, scans incoming/outgoing and nested references (including absenceGuards keys and resolvesTo), and refuses foreign dependencies. It retains the full relation document for preparation. Touching disputes CSI-D-052, CSI-D-053 and CSI-D-056 remain whole, including cells whose unrelated units are outside this closed batch. The r2 exclusion's brightness/unresolved operands remain unchanged chart dependencies. No star, palace, polarity or chart filter chooses runtime members.

All existing migration inputs/materials are still loaded through the existing safe filesystem loader, and original P2 inputs remain required. Quan Lộc base, r2 and relation successor source/hash bindings retain their existing checks. Unrelated legacy handles are not prepared; unrelated source-blocked corpus rows remain part of the unchanged full private API.

## Verification

Node `v22.23.4`, lock-equal backend dependency symlink from stabilization-inventory. Heavy execution ran in the parent-coordinated quiet CPU window after the palace worker stopped.

Executed `node --test backend/test/quanLocPublishedBounded.test.mjs`: **3/3 PASS**, 27.59 seconds. One bounded preparation measured 786.62 ms, versus 17,250.18 ms for the full private registration (7 versus 314 evaluator handles). These are local observed timings, not a CI or end-to-end client budget certification.

The test compares exact prepared data, all seven definitions and source archives, inventory, source contexts, effective relations and full integration records against the private baseline. Twenty-four deduplicated existing ENGINE_CAST witness inputs compare complete APP rows and projected evidence across APPLIES, APPLIES_UNDER_CONVENTION, DOES_NOT_APPLY, EXCLUDED and UNRESOLVED; they include cohost Rule E, the SHOWN_TOGETHER pair and the historical positive witness changed to EXCLUDED by r2 CO-1. Six filesystem mutations cover a missing source, tampered source, stale base pins, stale r2 packet, foreign successor peer and incoming foreign/base relation tampering. Mutated pinned inputs fail before registration. These are engineering regression and synthetic structural fixtures; they establish no historical source authentication or domain approval.

An earlier fixture used external symlinks and correctly failed the existing UNSAFE_SOURCE_PATH boundary. The fixture now copies required inputs; the corrected targeted mutation run and complete clean run passed. `git diff --check` passed.

Broader backend CI and public executor integration remain for the parent integration pass; this worker's authorized scope excludes executor and test-runner edits. No browser tests are needed for this backend preparation change.

## Parent integration hunk

In `backend/src/knowledge/v3Release/v3Execution.js`, import `loadPublishedP2QuanLoc` instead of `loadP2QuanLoc`, then replace `loadP2QuanLoc(root,{relationSuccessors:true,unitSuccessors:true,corpus})` inside `quanLocRegistry` with `loadPublishedP2QuanLoc(root)`. Preserve the existing required-relation guards and published eligibility checks. The parent owns priming/constructor placement and removal of any unused corpus parameter.

Register `test/quanLocPublishedBounded.test.mjs` in the existing backend unit test list. No runner, public executor, source, pin or release file was edited here.

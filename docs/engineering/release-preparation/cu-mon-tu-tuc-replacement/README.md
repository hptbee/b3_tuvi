# Cự Môn–Tử Tức replacement handoff

The frozen [Cự Môn successor packet](../../../knowledge/research/v3-p2-tu-tuc-cu-mon-successor/README.md) and [editorial draft](../tu-tuc-cm2-cohort/candidates.authored.json) already contain the bounded new-ID correction `P2:cu_mon:tu_tuc:2`. The in-memory derivation produces digest `216eaa7469c51f0ec2fb0d2bfe4f7f4e29bcdc9a662f53fc07c64aaf54c698a4`. The candidate is unregistered and requires a fresh authorized editorial review.

## Correction and controls

J2:617 binds the Cự Môn and Thiên Cơ conjunction in Tử Tức. The candidate applies the existing P2-JI scope to the following `有吉星同二人` limb. It excludes the one-child reading when a core member is present in the same palace. The entry-level alternative and the wider Lộc Tồn arm remain unresolved, and the two counts are never combined. The adverse tail retains its polarity and the uncertainty of historical fertility counts.

The pinned packet checks the corrected labels for Tả Phù and Lộc Tồn at J2:623 and J2:627. The old J2:629/630 labels for Khôi Việt and Đẩu Quân belong at J2:631/632. The candidate treats the P2-JI member set as a separately adopted rule and does not import either of those entry-specific arm statements. J2:604 is a direct source reference, and the required attributed notice is included alongside J2:601. The trine disclosure states which palaces the evaluator does not inspect and preserves the alternative adverse reading.

Run the protected-artifact, source, draft digest, sentence-map and fail-closed checks from the repository root:

~~~sh
node docs/engineering/release-preparation/cu-mon-tu-tuc-replacement/verify-handoff.mjs --check
node --test docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/validate-tu-tuc-cm2.test.mjs
~~~

The frozen controls cover the clean same-palace pair, both adverse arms, a core 吉星 member, an opposite-only adverse star, wider Lộc Tồn scope, wrong host, and wrong palace. The real `ji_core_without_ta_phu` chart reproduces the historical defect. The current :1 applies with Văn Xương, while :2 excludes its one-child reading. Removing the successor's J2:604 notice fails even if the successor is relabelled with the predecessor token.

## Anti 1 integration sequence

1. Obtain a bounded Owner disposition for retiring `P2:cu_mon:tu_tuc:1` at digest `bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289` and introducing :2. The present same-ID mechanism refuses approved definition lineage. The text-only route cannot encode the missing J2:617 arm. The existing [proposed patches](../../../knowledge/research/v3-p2-tu-tuc-cu-mon-successor/PROPOSED_PATCHES.md) allow preflight with :2 inert. Recheck exact bytes and canonical scope when implementing the authorized transition.
2. Preserve the original frozen unit, approval history and its historical `-qa1` file (LF SHA-256 `86c473993a087f00fd3d6698ede2c735849b8a93d07bfe63bcebba3902f85737`). The report covers the original J2:604 omission. It has no current QA registry entry and its provenance identifies a placeholder agent ID. It cannot stand in for fresh registered review or confirm the trine defect. Keep A4 :1 blocked while either the QA path or J2:604/definition dependency remains open.
3. Get an independent review of :2 at its staged digest. For private offline review-input preparation, run `verify-handoff.mjs --review-input` and redirect stdout into a Git-ignored review file. This produces the derived record with exact source locators, sentence-map bindings, and the existing rubric. Once :2 is validly registered in an isolated Anti 1 checkout, use the canonical command below. A fresh independent review must validate the compound scope, translations and source fidelity.
4. Before any atomic replacement, verify no chart can serve both :1 and :2, the core-吉星 witness cannot receive the one-child reading, the clean-pair witness can receive only the approved successor, and unresolved/negative witnesses stay fail-closed. Confirm unrelated unit digests and counts from the actual canonical artifact. Keep the historical trine fixture entry for :1 until a governed retirement or approved correction is verified.

~~~sh
node scripts/release/prepare-ai-review.mjs --library v3 --star v3u-UDI6Y3VfbW9uOnR1X3R1Yzoy
~~~

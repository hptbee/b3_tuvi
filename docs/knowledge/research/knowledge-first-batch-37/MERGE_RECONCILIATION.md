# Reconciliation with main

Incoming main: `dee49e0fba1503d39c5bf2c3975b65a0253df2bc` (merged PR81–83 evidence integration, audit and Research CI). Batch37 original checkpoint remains `4b6b973eb97522452287c19c44a49d56b15500cd`.

Both navigation/roadmap histories are retained: main’s evidence-integration and full-audit packets describe their own185/165checkpoint, while Batch37 contributes two later bounded QA contexts and187/167canonical counts. Historical source packets and both sets of dispositions remain unchanged. The new CI keeps main’s latest evidence-integration disposition pointer; Batch37’s own continuity check independently protects its parallel carry-forward from36.

Research CI now pins the existing Batch37 builder and raises metric floors to187records/167contexts. Policy declarations identify the user's merge-conflict instruction. No source/approval/release pins, status guards, frozen scope or mutable paths are relaxed. The original37validator was checkpoint-bound: its merge adapter accepts only this exact incoming commit as ancestor/active merge parent, preserves incoming files byte-for-byte, and requires navigation to retain the incoming-main prefix. Unrelated file changes still fail. A regression injects changed incoming bytes and must fail.

The frozen manifest appends the new Batch37 packet. For the two merge-adapted validator/test files it preserves original checkpoint hashes and declares narrowly scoped current hashes as overrides; historical research records are never rewritten. Final commands and results are reported with the merge delivery. This is a merge/CI compatibility fix, not new research or source approval.

The core CI undeclared-policy test now clears inherited `policyChanges` from its synthetic head fixture. Otherwise a legitimate live reuse declaration accidentally authorizes the test’s evil reuse mutation, making the negative test fail for the wrong reason. Production policy enforcement and all negative assertions remain unchanged.

Verification: core CI tests 23/23, Batch37 tests 41/41, research CI against incoming main, frozen hashes and documentation links pass. An additional push-base simulation against original Batch37 HEAD fails the incoming historical evidence-integration checkpoint2 validator: it pins its canonical index before Batch37 added records. This historical validator is preserved unchanged; PR-base verification against latest main passes. No skipped or failing check is reported as PASS.

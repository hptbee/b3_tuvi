# Build spec (Sonnet): mechanical tooling for the wave 2 reconciliation packet

Mechanical work only. Make **no** domain choice: every disposition, coverage value, fix tree, gap-unit tree, convention and expected result is authored data in this packet and must be reproduced, not re-decided. If a check fails on the committed data, report it; do not "fix" the data.

All new files go in this directory (`docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/`). Do not edit `backend/`, `frontend/`, `.github/`, `scripts/`, other `docs/knowledge/**` packets, decision records, the frozen manifest, the docs inventory, CURRENT_STATUS or MASTER_ROADMAP. Models: [v3-m3-menh-wave1b-units](../v3-m3-menh-wave1b-units/README.md) (`build-units.mjs`, `validate-wave1b.mjs`, its tests, `tools/`).

## T1. Split authored from derived, then a builder

1. Create `inventory.authored.json` by extracting **only** the authored fields from `migration-inventory.json`:
   - per clause: `clauseId`, `coverage`, `candidates`, `gapUnits[].unitId`, `starIdentity[]` (record, field), `route`, `note`;
   - per candidate: `id`, `disposition` overrides (F4), `fix`, `requiresDecision`, `offPlan` (state, planRow, wave1 unit id, note);
   - `fixes[]` authored fields: `id`, `candidate`, `kind`, `missing`, `literal`, the replacement values inside the patches, `retiredLocators`, `splitTo`, `secondaryCellAnchor`, `requiresDecision`, `effect`;
   - `duplicates`, `crossCellAnchors` rules, `inboundWave1Anchors` rules, `notAuthored`, `ownerQuestions`, the D-1 seat sets and the D-3 notes.

   Commit it. Extraction is mechanical: copy values, do not rephrase.
2. Write `build-inventory.mjs` that regenerates `migration-inventory.json` from `inventory.authored.json` plus the committed inputs. It derives:
   - file hashes, line and clause hashes, plan pointers, segments and clause text (segments joined with `，`, as `validate-menh-batch.mjs` `segText` does);
   - SPECS, register, node-origins, reconciliation-report, Ref001, ledger, Wave 1, star-library, brightness and Tứ Hóa pointers (index found by id, then `assert`);
   - `currentMigration` copied from the reconciliation report, `register` copied from the migration register;
   - default dispositions (reconciliation MIGRATED_UNRESOLVED → MIGRATE_AS_IS; BLOCKED_SOURCE_OR_DOMAIN → BLOCKED; an authored fix on a MIGRATE_AS_IS record → MIGRATE_WITH_CONDITION_FIX);
   - `test` ops (the current value at each patched path), `nodeOriginsPatch` node lists (origin per node from the authored origin rules), `dataNotes`, `disputes`, the `blockers` index, `totals` and per-cell `counts`.
3. `node build-inventory.mjs --check` must reproduce the committed file byte for byte. JSON is written with `JSON.stringify(doc, null, 1) + "\n"`.

The fix witnesses (`fixes[].evidence`) come from a seeded engine pool. The builder reads them from `inventory.authored.json`; it does not re-search. T4 re-casts them.

## T2. Validator `validate-reconciliation.mjs` (no engine)

A first version is committed and passes; it implements checks 1–22 below. Extend it (do not weaken it) where the builder adds derived fields, and keep every check. It exits non-zero, listing every problem, if any of these fails:

**Pointers and identities**
1. Every `{path, pointer, assert}` anywhere in `migration-inventory.json` and `gap-units.json` resolves (RFC 6901), and every `assert` field equals the target's value.
2. Every candidate id the inventory names (clauses, candidates, fixes, duplicates, crossCellAnchors, relations) exists in SPECS `candidates[]`.
3. The per-cell candidate lists equal the SPECS `palaceRole: "menh"` candidates of that star: 27 / 33 / 20. There are no extras and no omissions.
4. Every plan row of the three cells (22 / 17 / 17) appears exactly once. Every candidate is on at least one plan row or has `offPlan`.
5. Every `ref001` pointer target has `source: "SPECS"` and the same id (the Thiên Phủ units are the SPECS identities).
6. Every Wave 1 unit id referenced exists, with the `encodeStatus` asserted.

**Hashes**
7. File hashes in `inputs` equal the recomputed UTF-8/LF SHA-256. The two J2 copies are byte-identical.
8. Every plan clause `lineSha256` and `clauseSha256` is recomputed from the pinned J2 and equal.
9. Every candidate `evidence[]` hash is recomputed from J2/J3 and equal to SPECS `lfSha256`. Every `anchorInLine` flag is recomputed.
10. For every gap unit: `clause` is a substring of its J2 line; `clauseSha256` and `locator.lfLineSha256` are recomputed; `planClause.text` hash equals the plan row.

**Dispositions and fixes**
11. `disposition` is one of the four vocabulary values. BLOCKED iff the reconciliation row is BLOCKED_SOURCE_OR_DOMAIN. MIGRATE_WITH_CONDITION_FIX only with a `fix`. The counts equal `totals` and per-cell `counts`.
12. Every patch applies, with a strict RFC 6902 implementation, to in-memory copies of SPECS, node-origins and the register. All `test` ops pass. No committed file is written.
13. Every patched condition tree is well formed: logical nodes have 1–8 children; ops are in the evaluator's PLACEMENT_OPS or logical set or `unresolved`/`native_sex`/`branch`/`birth_stem`; every node of the patched tree has a node-origin entry with the same path and op.
14. F3: the retired locators are primaries of the `ownedBy` candidates, and the patched `-16` has exactly one primary (J2:248).

**Gap units**
15. Every node of `condition` and `exclusion` has exactly one `nodes[]` entry (same side, path and op) with an `origin` in {SOURCE_STATED, SCHOOL_RULE, PROJECT_CONVENTION, RESEARCH_UNRESOLVED}. Every `unresolved` node has `unresolvedReason`, and `placeholderFor` where its origin is RESEARCH_UNRESOLVED or it has a `predicateNeed`.
16. Every convention id (`conventions[]`, `alternatives[].convention`) exists in the P1, P2 or local registry. Every alternative `path` exists in the base tree.
17. No gap unit is READY while it depends on a D-* decision or a packet convention (Wave 1 rule).
18. Duplicate guard: no gap unit's (line, clauseSha256) equals any SPECS candidate primary on the same line with an overlapping clause, unless the unit has `splitFrom` and that candidate has a fix narrowing it (16b ↔ F3).
19. Witness rule per unit: at least 1 POSITIVE and at least 2 NEGATIVE; every witness has `kind: ENGINE_CAST` and `calendarCertainty: "COMPUTED"`; no witness for a 'BOUNDARY_UNCERTAIN' input.
20. Every LIVE_PEER relation's `external.condition` deep-equals the SPECS candidate's condition.
21. `witness-verification.json` `summary.unitsSha256` equals the SHA-256 of `gap-units.json`, and `failures === 0`.

**Markdown**
22. No run of more than six CJK characters in this packet's `.md` files outside code spans (rights rule: anchors of at most six characters).

## T3. Tamper tests `validate-reconciliation.test.mjs` (node:test)

Committed: the passing test, the independent re-hash and 19 tamper tests covering items 1–18 below. Add tests for each new builder check. Each test mutates an in-memory copy and expects the validator to fail with a specific message. Minimum set:

1. a plan clause hash off by one character;
2. a candidate evidence `lfSha256` changed;
3. a SPECS pointer index shifted by one (assert must fail);
4. a candidate removed from a cell list;
5. an unknown candidate id added to a clause;
6. a plan row left unmapped;
7. a disposition flipped from BLOCKED to MIGRATE_AS_IS;
8. an F2 `test` op value changed (patch must refuse);
9. an F1 tree given a logical node with 9 children;
10. a gap unit clause changed by one character;
11. a gap-unit node origin removed;
12. an unknown convention id;
13. a gap unit with a NEGATIVE witness removed (below 2);
14. a witness `calendarCertainty` set to BOUNDARY_UNCERTAIN;
15. a second gap unit with 16b's locator and clause but no `splitFrom`;
16. a LIVE_PEER `external.condition` edited;
17. `gap-units.json` changed without regenerating `witness-verification.json`;
18. a 7-character CJK run inserted into README.md.

Also one test that the committed packet passes, and one independent plain-fs re-hash of the J2 lines used (not through the validator's helpers).

## T4. Witness verification `tools/verify-witnesses.mjs` (engine; evidence only)

1. Import `../../v3-m3-menh-wave1b-units/tools/eval-lib.mjs` (read-only production engine use: `castChart`, `factProblems`, `evaluateAll`, `verifyWitnesses`).
2. Re-cast every gap-unit witness. Check `requiredFacts` and calendar certainty COMPUTED. Compare result, decisive set and every `alternativeResults` entry.
3. Recompute `readingAlternativeResults`: core of the reading tree (MATCH maps to APPLIES; live peers applied as in eval-lib).
4. Re-cast the three fix witnesses (`fixes[F1|F2|F4].evidence.witness`). Assert the current SPECS tree gives `currentCore` and the patched tree gives `fixedCore` (eval-lib `core`, the candidate's own exclusion).
5. Write `witness-verification.json` (same schema as committed; `summary.unitsSha256` bound to `gap-units.json`). Exit 1 on any failure.

It must reproduce the committed `witness-verification.json` exactly (24 witnesses, 0 failures).

## T5. README "Reproduce" block

Extend the README block with the builder and the witness tool:

```text
node build-inventory.mjs --check
node tools/verify-witnesses.mjs
node validate-reconciliation.mjs
node --test validate-reconciliation.test.mjs
```

Do not regenerate the docs inventory yourself. Note in the PR that the repository's docs-inventory check will need the inventory regenerated by whoever opens the PR.

# Sonnet build spec: wave 2a builder, generated units, validator, verification, tamper tests

Mechanical tasks only. **Do not edit** `units.src.mjs`, `conventions.local.json`, `witness-requirements.json`, `witness-inputs.json` or any domain text. If a step below fails because of authored content, stop and report the failing unit and message; do not "fix" a tree, a domain tag, a convention or an expected result. Do not edit `backend/`, `frontend/`, `.github/`, `scripts/`, any other `docs/knowledge/**` packet, decision records, the frozen research manifest, the docs inventory, CURRENT_STATUS or MASTER_ROADMAP.

All new files go in `docs/knowledge/research/v3-m3-menh-wave2a-units/`. Node ≥ 22, ESM, no new dependencies. Reuse the wave 1b files by copying and adapting; never import from the wave 1b packet at runtime except the J2 text and registries listed below.

## 1. `build-units.mjs`

Copy `../v3-m3-menh-wave1b-units/build-units.mjs` and apply exactly these changes (the author ran this exact adaptation in scratch: 44 units, 0 errors):

1. `const CELLS = ['thien_co', 'thien_luong'];` Output file `wave2a-units.json`; messages say `wave2a-units.json`. `schema: 'b3.v3-m3-menh-wave2a-units/1'`; `about` names menh:thien_co and menh:thien_luong, M3 Mệnh wave 2a, Claude (claude-opus-5-5), and points to `tools/verify-witnesses.mjs` / `witness-verification.json`.
2. `DECISION` map: add `'ATT-CONT': 'D-8', 'M3W2A-EX-DOMAIN': 'D-8', 'M3W2A-WITNESS-VARIANT': 'D-8', 'M3W2A-TWO-SEAT': 'D-8', 'M3W2A-341-READING': 'D-8'` (keep the existing keys).
3. `META`: add `'_w'`. In the node record (`rec`), add `if (n._w) rec.clauseWord = n._w;`.
4. `registry()`: load P1, P2, then **only the `ATT-CONT` entry** of `../v3-m3-menh-wave1a-units/m3w1a-conventions.json`, then this packet's `conventions.local.json`. Add the wave 1a path to `doc.inputs.conventionRegistries`, and replace the wave 1b local path by this packet's.
5. **Seat-label alternative (source-bound).** Delete `seatLabelTree`, `relabel`, `BRS`-based relabelling and `NOT_IN_TEMPLE`. Add:
   ```js
   const relabelRaw = (n, host) => (!n ? n : n.op === 'brightness' && n.star === host ? SRC.seatLabelLeaf(host, n)
       : { ...n, ...(n.items ? { items: n.items.map((c) => relabelRaw(c, host)) } : {}), ...(n.item ? { item: relabelRaw(n.item, host) } : {}) });
   ```
   and build the alternative from the **authored** trees: `condition: clean(relabelRaw(a.condition, a.host))`, `exclusion: a.exclusion ? clean(relabelRaw(a.exclusion, a.host)) : null`, with `alternative: 'SEAT_LABEL_OWN_TABLE (D-1 alternative, generated, source-bound OD-D1-D6 semantics; school rule, not a decisive convention)'` and `rewrite: "SCHOOL_TABLE (the host entry's own J2 Mệnh table; ungraded/contested/no-referent/閑-pending seats UNRESOLVED)"`. Generate it only when `nodes.some((n) => n.op === 'brightness')` (unchanged condition).
6. Which-entry alternative: id `` `WHICH_ENTRY_${a.existingEncoding.entryStar.toUpperCase()} (D-8: the exclusion of ${cand.id}, from the ${a.existingEncoding.entryStar} entry counter-verses)` ``. Strip `specsExclusionAlternative` from the emitted `existingEncoding` (as now); keep `entryStar`.
7. `notComputable`: the literal-EX4 string becomes `M3W2A-EX-DOMAIN/LITERAL_EX4 (…same text…)`. Blockers: `'D-8 (M3W2A-EX-DOMAIN arm selection)'` instead of the M3W1B string, and add `'D-8 (M3W2A-EX-DOMAIN clause c: entailed counter-clause as LIVE_PEER)'` when `a.entailedArms?.length`.
8. Pass through to the unit, right after `disputes`: `hoaStatement`, `hoaLeaves`, `variantEvidence`, `entailedArms` (each only when present).
9. `identityClauses` / `notAuthored`: unchanged code. Note `NOT_AUTHORED` contains a one-line entry for J2:59.

**Expected `counts`** (assert them in the validator): `units 44`, `byCell {menh:thien_co 21, menh:thien_luong 23}`, `byEncodeStatus {READY 2, READY_PENDING_DECISION 29, ENCODABLE_PENDING_RESEARCH 12, MIGRATION_PENDING 1}`, `byPositiveResult {APPLIES 14, APPLIES_UNDER_CONVENTION 10, CONTESTED 2, UNRESOLVED 18}`, `witnesses 194`, `witnessesByRole {POSITIVE 48, NEGATIVE 100, UNRESOLVED 39, CONTESTED 4, EXCLUDED 3}`, `relations 39`, `livePeers 7`.

Run `node build-units.mjs` and commit `wave2a-units.json`; `node build-units.mjs --check` must then pass.

## 2. `tools/eval-lib.mjs` and `tools/verify-witnesses.mjs`

Copy both from `../v3-m3-menh-wave1b-units/tools/`. Changes:

1. Rename `entryId: 'wave1b'` to `'wave2a'`; packet file `wave2a-units.json`; output `witness-verification.json` with `schema: 'b3.v3-m3-wave2a-witness-verification/1'`.
2. In `verifyWitnesses`, also verify for every witness that has `tuHoaProfiles`: recompute it from `backend/src/knowledge/tuHoa/profiles.v1.json` (read-only) and the cast chart: for each profile and each slot listed, `carrier = profile.rows[birthStem][{hoa_loc:0,hoa_quyen:1,hoa_khoa:2,hoa_ky:3}[slot]]`, `branch` = branch of that star on the chart (or null), `inMenh`, `inZone` (Mệnh, opposite, both trines). `agreeAcrossProfiles[slot]` = all profiles give the same `inMenh/inZone` pair. Any difference is a failure. Never combine slots from different profiles.
3. Add a unit-level check for `hoaStatement`: for each `{stem: slot}` pair, every profile in `profiles.v1.json` must have `rows[stem][slot] === hoaStatement.star`; and for `thien_co:15`, no profile may give `thien_co` the `hoa_ky` slot at any other stem. Report as `hoaStatementOk`.
4. The summary must be `{ units: 44, witnesses: 194, failures: 0 }` plus `unitsSha256` (LF bytes of `wave2a-units.json`).

Run `node tools/verify-witnesses.mjs` and commit `witness-verification.json`. Expected: 194 / 194 ok (the author's scratch run: 0 failures).

## 3. `validate-wave2a.mjs` (static, no engine)

Copy `../v3-m3-menh-wave1b-units/validate-wave1b.mjs` and adapt it to check, failing with a message per problem:

1. `build()` reproduces the committed `wave2a-units.json` byte for byte; the counts in §1.
2. An **independent plain-fs re-hash** (do not import the builder's `sha`): J2 file SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`; for every unit, `locator.lfLineSha256` equals the SHA-256 of J2 line `locator.line` (LF, UTF-8), the clause is a substring of that line and `clauseSha256` is its hash; same for `identityClauses`, relation `external` clauses, and `notAuthored` spans.
3. Plan coverage: all 34 plan rows of the two cells are a unit's `planClauseId` or an identity clause.
4. No unit is `READY` if any blocker starts with `D-`; the two READY units are exactly `thien_co:17` and `thien_luong:06b`. *(Superseded by the review fixes: thien_co:17 is READY_PENDING_DECISION, see README "State of this packet" for the current counts; the validator now asserts READY = thien_luong:06b only and no READY unit with a convention-created LIVE_PEER.)*
5. `MIGRATION_PENDING` check: for every unit, search `contextual-stars-v2/SPECS.json` candidates for `evidence[]` with `source: 'J2'`, `role: 'primary'`, `startLine === locator.line`. A hit requires `encodeStatus: 'MIGRATION_PENDING'`, `encodeStatusIfNew`, and `existingEncoding.candidateId` equal to the hit; no hit forbids MIGRATION_PENDING. Expected hits: only J2:338 → `CSI-v2-thien_dong-menh-24`.
6. Seat-label check: every unit with a `brightness` node has exactly one `SCH.BRIGHTNESS/SEAT_LABEL_OWN_TABLE` alternative; none without. Recompute `seatValue` for all 12 seats and the words 入廟 / 陷地 / 閑 and assert this table (M MATCH, N NO_MATCH, U UNRESOLVED; seat order Tí Sửu Dần Mão Thìn Tị Ngọ Mùi Thân Dậu Tuất Hợi):
   - thien_co 入廟: `M N N N N N M N N N N N`; 陷地: `N M N N N U N M N N N N`; 閑: all `U`.
   - thien_luong 入廟: `M M M M M U M M U N M U`; 陷地: `N N N N N U N N U U N U`; 閑: all `U`.
7. `SEAT_LABELS` equals profile `backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json` (folded grade and 閑 overlay) on every cell **except** `thien_luong` Thân, which must be `status: 'CONTESTED'` with grades `['陷','廟']` while the profile prints `陷地`. Any other difference fails.
8. Every `exclusionRule.included` arm also appears as an `ENCODED_AS_EXCLUSION` relation; every `entailedArms[].ref` appears in `notIncluded` with a reason starting `ENTAILED` **and** in a `LIVE_PEER` relation with that unit.
9. Every `M3W2A-*` id used by a node exists in `conventions.local.json` with `ownerDecision: 'D-8'`.
10. Witness minimum per unit: ≥1 POSITIVE, ≥2 NEGATIVE, of which ≥1 has `requiredFacts.palaces[0].main` not containing the host (host absent). Every requirement in `witness-requirements.json` is met by exactly one witness with the same `requirement` id and `expected === expectedFromRule`.
11. Placeholders: every `unresolved` node has `placeholderFor` unless it is inside a convention (wave 1b rule, unchanged).

## 4. `validate-wave2a.test.mjs` (node:test)

Copy the wave 1b test file. Keep "the committed packet passes" and the independent re-hash test. Tamper tests (each mutates an in-memory deep copy of the source or of the generated doc and asserts the validator or builder reports an error):

1. a clause with one character changed;
2. a wrong `lfLineSha256` on one unit;
3. a node with its `_o` removed;
4. an unknown convention id on a node;
5. `thien_luong:13` encodeStatus set to `READY_PENDING_DECISION` (MIGRATION_PENDING lost);
6. a non-migration unit marked `MIGRATION_PENDING`;
7. a READY unit given an `SCH.BRIGHTNESS` node;
8. the seat-label alternative removed from a unit with a brightness leaf;
9. `SEAT_LABELS.thien_luong.Thân` changed to `{ grade: '陷' }` (B4D03 lost);
10. a witness `expected` changed;
11. a witness `cast.day` changed (fact problems or result change; engine test may be skipped in the static suite: assert the static check that the requirement is no longer matched by recomputed `expectedFromRule` only where static);
12. an `entailedArms` entry whose LIVE_PEER relation is removed;
13. a `tuHoaProfiles` carrier changed (verification layer: run only if the engine is importable; mark the test `skip` otherwise, never `pass`);
14. a plan row left uncovered (delete one unit);
15. `M3W2A-WITNESS-VARIANT` removed from the registry;
16. the SCAN_S90 alternative removed from `thien_co:07`.

## 5. Commands to run and record in the PR

```text
node build-units.mjs --check
node tools/verify-witnesses.mjs
node validate-wave2a.mjs
node --test validate-wave2a.test.mjs
```

Any failure, a skipped engine test, or a count that differs from §1 is `UNKNOWN / INCOMPLETE`, not PASS. Update README "State of this packet" and its file table only to list the new files and the actual command results.

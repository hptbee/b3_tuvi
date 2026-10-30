# Sonnet build spec: M3 Mệnh wave 2b (Liêm Trinh, Thất Sát)

Mechanical tasks for a Sonnet agent. **Do not change any authored meaning.** `units.src.mjs`, `conventions.local.json` and `witness-inputs.json` are authored inputs: do not edit them except to fix a defect you report back (and then stop: a changed tree invalidates the witnesses). Work only inside `docs/knowledge/research/v3-m3-menh-wave2b-units/`. Do not edit `backend/`, `frontend/`, `.github/`, `scripts/`, any other `docs/knowledge/**` file, the Wave 1 packets, decision records, the frozen manifest, the docs inventory, CURRENT_STATUS or MASTER_ROADMAP. Branch: `claude/m3-menh-wave2b-units`.

Reuse the wave 1b utilities by copying them into this packet and applying the diffs below; do not import from the wave 1b directory at run time (the frozen packet must stay independent).

## 1. Files to produce

| File | From | Notes |
| --- | --- | --- |
| `build-units.mjs` | copy of `../v3-m3-menh-wave1b-units/build-units.mjs` + §3 | writes `wave2b-units.json`; `--check` |
| `wave2b-units.json` | generated | `node build-units.mjs` |
| `tools/eval-lib.mjs` | copy of `../v3-m3-menh-wave1b-units/tools/eval-lib.mjs` + §4 | engine evidence library |
| `tools/verify-witnesses.mjs` | copy of wave 1b's + §4 | writes `witness-verification.json` |
| `witness-verification.json` | generated | `node tools/verify-witnesses.mjs` |
| `validate-wave2b.mjs`, `validate-wave2b.test.mjs` | copies of `validate-wave1b.mjs` / `.test.mjs` + §5 | static research CI and node:test |

Then update README.md only in its "Status of this packet" section (say the build is committed and give the commands) and its Files table (add the six files). Change nothing else in the Markdown.

## 2. Acceptance values (the reference build produced exactly these)

> **Superseded after the review fixes (2026-10-30):** the committed build now gives 4 READY, 37 READY_PENDING_DECISION, 16 ENCODABLE_PENDING_RESEARCH, 3 NEEDS_PREDICATE, 2 MIGRATION_PENDING; 283 witnesses (71 POSITIVE, 169 NEGATIVE, 36 UNRESOLVED, 4 CONTESTED, 3 EXCLUDED); 471 alternatives; DECISION also maps M3W2B-SEAT-VARIANT to D-8; the seat-label alternative carries `sourceBoundReasons`. The values below are the original build.

`node build-units.mjs` must print counts equal to:

```json
{"units":62,"byCell":{"menh:liem_trinh":35,"menh:that_sat":27},"byEncodeStatus":{"READY_PENDING_DECISION":34,"READY":7,"ENCODABLE_PENDING_RESEARCH":16,"NEEDS_PREDICATE":3,"MIGRATION_PENDING":2},"byPositiveResult":{"APPLIES":14,"UNRESOLVED":33,"APPLIES_UNDER_CONVENTION":12,"CONTESTED":3},"witnesses":281,"witnessesByRole":{"POSITIVE":69,"NEGATIVE":169,"UNRESOLVED":36,"CONTESTED":4,"EXCLUDED":3},"relations":94,"livePeers":15}
```

Also: 447 alternatives in total; 15 units with `tuHoaDependent: true`; `node tools/verify-witnesses.mjs` → `failures: 0` for 281 witnesses, and 0 per-profile mismatches (§4). Any difference is a defect: report it, do not "fix" expected values.

## 3. `build-units.mjs`: diffs from the wave 1b builder

1. Import: `import * as SRC from './units.src.mjs';` (unchanged); output file `wave2b-units.json`; schema `b3.v3-m3-menh-wave2b-units/1`; `about` names this packet and both cells; `inputs.conventionRegistries` third entry is this packet's `conventions.local.json`.
2. `CELLS = ['liem_trinh', 'that_sat']`.
3. `DECISION` map: replace the three `M3W1B-*` entries by `'M3W2B-EX-DOMAIN': 'D-8', 'M3W2B-ATT-CONT': 'D-8', 'M3W2B-IDLE-DEF': 'D-8', 'M3W2B-ABBREV-QU': 'D-8', 'M3W2B-STEM-BRANCH-LIST': 'D-8'`.
4. `META`: add `'_w'`. In the node walk, a `brightness` node must have `_w` (error `brightness leaf without source word`); record it as `rec.sourceWord = n._w`.
5. Replace `seatLabelTree` / `relabel` and the seat-label block with the source-bound generator below (exact semantics; the alternative ids must be exactly these, because witness keys use `alternative.split(' ')[0]`):

```js
const PH_B = { op: 'unresolved', operand: 'brightness' };
export function sbLeaf(table, word) {
    const spec = SRC.WORD_LABELS[word];
    if (!spec) return { tree: PH_B, why: 'WORD_NOT_IN_PROFILE_VOCABULARY' };
    const m = (lab) => (Array.isArray(spec) ? spec.includes(lab) : !spec.not.includes(lab));
    if (!BRS.some((b) => table.seats[b] && m(table.seats[b].label))) return { tree: PH_B, why: 'WORD_HAS_NO_SEAT_IN_OWN_TABLE' };
    const hit = [], open = [];
    for (const b of BRS) {
        const c = table.seats[b];
        if (!c) { open.push(b); continue; }
        const r = [c.label, ...((c.overlay || []).includes('閑') ? ['陷地', '閑'] : [])].map(m);
        if (r.every(Boolean)) hit.push(b); else if (r.some(Boolean)) open.push(b);
    }
    const brn = (xs) => ({ op: 'branch', target: 'menh', branchIds: xs.map((b) => BRS.indexOf(b) + 1) });
    const parts = [...(hit.length ? [brn(hit)] : []), ...(open.length ? [{ op: 'and', items: [brn(open), PH_B] }] : [])];
    return { tree: parts.length === 1 ? parts[0] : { op: 'or', items: parts }, why: open.length ? 'OVERLAY_PENDING_QBR01A' : null };
}
const sbRelabel = (n, table, host) => (!n ? n : n.op === 'brightness' && n.star === host ? { ...sbLeaf(table, n._w).tree }
    : { ...n, ...(n.items ? { items: n.items.map((c) => sbRelabel(c, table, host)) } : {}), ...(n.item ? { item: sbRelabel(n.item, table, host) } : {}) });
```

   In `build()`, replacing the wave 1b seat-label block:

```js
const table = src.SEAT_LABELS?.[a.host];
if (!table) err('no SEAT_LABELS table for host');
if (table && nodes.some((n) => n.op === 'brightness')) {
    const alt = { convention: 'SCH.BRIGHTNESS', alternative: 'SEAT_LABEL_SOURCE_BOUND (D-1 alternative, generated; school rule, not a decisive convention)', rewrite: 'SOURCE_TABLE (the host entry\'s own J2 Mệnh table, word by word; 閑 set rule; no-referent and out-of-vocabulary words UNRESOLVED)', side: 'both', path: '$', condition: clean(sbRelabel(a.condition, table, a.host)), exclusion: a.exclusion ? clean(sbRelabel(a.exclusion, table, a.host)) : null };
    const lim = limitProblem(alt.condition) || limitProblem(alt.exclusion);
    if (lim) err(`seat-label alternative: ${lim}`); else alternatives.push(alt);
}
if (table && a.seatWord) {
    const leaf = sbLeaf(table, a.seatWord).tree;
    const alt = { convention: 'SCH.BRIGHTNESS', alternative: 'GRADE_AS_CONDITION_SOURCE_BOUND (D-1 alternative, generated: the seat word read as a condition of the host\'s own J2 table)', rewrite: 'ADD_LEAF', side: 'condition', path: '$', condition: { ...condition, items: [...condition.items, leaf] } };
    const lim = limitProblem(alt.condition); if (lim) err(`grade-as-condition alternative: ${lim}`); else alternatives.push(alt);
}
```

   Order matters for byte equality: the brightness alternatives come after the node alternatives and before the which-entry alternative, as in wave 1b.
6. **Profile equality check** (new; fail the build on any mismatch): for both hosts and all 12 branches, `SEAT_LABELS[host].seats[b].label` equals `rawLabel` and `overlay ?? []` equals the cell's `overlay ?? []` in `backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json` (branch index = position in `BRS` + 1), and that file's `contentSha256` is `f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555`. Also check every `SEAT_LABELS[host].lines` line exists and contains the label word of each seat it names (read-only).
7. **Which-entry alternative:** generalize `WHICH_ENTRY_TU_VI` to `` `WHICH_ENTRY_${a.existingEncoding.whichEntry.toUpperCase()} (D-8: the exclusion of ${cand.id}, from the ${a.existingEncoding.whichEntry} entry counter-clauses)` ``. Keep the wave 1b checks (candidate exists, is primary on the unit's line, the unit has an EX-4 exclusion root). Drop `whichEntry`-unrelated keys exactly as wave 1b drops `specsExclusionAlternative` from `existingEncoding` in the output (keep `whichEntry` and `alsoRef001Unit`).
8. `notComputable`: replace the `BRANCH_TABLE` line by `if (a.seatWord) notComputable.push('SCH.BRIGHTNESS/GRADE_AS_CONDITION (D-1, other profiles such as T1: NOT_COMPUTABLE_YET; the J2 source-bound form is generated)');` and `M3W1B-EX-DOMAIN/LITERAL_EX4` by `M3W2B-EX-DOMAIN/LITERAL_EX4`.
9. Blockers: the seat-label rule keys on `a.seatWord` instead of `a.layer === 'BRANCH_TABLE'` (both the authored-blocker filter and the derived blocker); `D-8 (M3W2B-EX-DOMAIN arm selection)` for units with `exclusionRule`.
10. Output fields: add `...(a.seatWord ? { seatWord: a.seatWord } : {})` after `seatLabel`; add `tuHoaDependent: src.TU_HOA_UNITS.includes(a.id)` after `disputes`. For a `split` unit with `seatText`, check `text.includes(a.seatText)`.
11. Keep every other wave 1b check (pinned J2 hash, plan pin, plan row line/hash/segments/clause hash, literal substring, plan coverage of both cells, identity rows, `notAuthored` span hashes, origins never defaulted, known conventions in the three registries, placeholders only inside a convention/RU/NEED, tree limits on every tree and alternative, the anchor `and` with `star_present(menh, host)`, READY refused when a derived blocker starts with `D-`, NEEDS_PREDICATE required for a condition-side `predicateNeed`, relation and external-clause checks with line and clause hashes, witness shape).

## 4. `tools/eval-lib.mjs` and `tools/verify-witnesses.mjs`

1. Copy wave 1b's files; rename `wave1b` to `wave2b` in paths, schema (`b3.v3-m3-wave2b-witness-verification/1`) and the `entryId`.
2. Add a per-profile D-3 evaluator to eval-lib (import `backend/src/knowledge/tuHoa/tuHoaProfiles.js`):
   - `subst(node, map)`: replace `starId`, `star`, `starIds[]`, `stars[]` that are Tứ Hóa ids (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`) by `map[id]`; de-duplicate `starIds` after substitution, and turn a `same_palace` left with one id into `star_present(target, id)`.
   - For each id in `TU_HOA_PROFILE_IDS` (order as exported), `map = {slot: tuHoaCarrier(profileId, stemIndex, slot)}` for all four slots, `stemIndex = TU_HOA_STEMS.indexOf(chart.lunar.canName)`; result = `core(status, u, subst(u.condition, map), subst(u.exclusion, map))`.
   - In `verifyWitnesses`, for every unit with `tuHoaDependent`, compare these results with `w.tuHoaProfileResults` (exact object equality, key order irrelevant) and `w.tuHoaAgreement` (`ALL_PROFILES_AGREE` when all values are equal, else `PROFILES_DIFFER`); a mismatch fails the witness. Count mismatches in `summary.tuHoaMismatches`.
3. Everything else unchanged (calendar certainty must be COMPUTED; `factProblems`; result, decisive set and every alternative result must match; LIVE_PEER relations, including external literal conditions, applied as in wave 1b).

## 5. Validator and tests

Copy `validate-wave1b.mjs` / `.test.mjs`, rename, and keep every wave 1b test. Add or adapt:
1. Independent plain-fs re-hash: every `locator.lfLineSha256`, every `clauseSha256`, every external relation's line and clause hash, `notAuthored` span hashes, and the `conditionEvidence` lines (J2:58, J2:219) against the pinned J2.
2. Plan coverage: all 28 + 20 plan rows are a unit or an identity record.
3. MIGRATION_PENDING: exactly `liem_trinh:22` (CSI-v1-thien_phu-menh-11, `EX-4/WHICH_ENTRY_THIEN_PHU` present) and `that_sat:15` (CSI-v1-tu_vi-menh-24, `EX-4/WHICH_ENTRY_TU_VI` present), each with `encodeStatusIfNew` READY_PENDING_DECISION.
4. D-1: every unit with a brightness node has `SEAT_LABEL_SOURCE_BOUND`; every unit with `seatWord` has `GRADE_AS_CONDITION_SOURCE_BOUND`; no alternative id `SEAT_LABEL_OWN_TABLE` appears; in `that_sat:08b`, `17a`, `09b` and `liem_trinh:26a` the source-bound alternative contains `{op:'unresolved', operand:'brightness'}` and no `branch` leaf replacing the grade (no-referent / out-of-vocabulary stay unresolved).
5. D-3: every `tuHoaDependent` unit's witnesses all carry `tuHoaProfileResults` with one key per registered profile; `witness-verification.json` reports `tuHoaMismatches: 0`.
6. Witness floor: every unit has ≥1 POSITIVE and ≥2 NEGATIVE; a POSITIVE is never DOES_NOT_APPLY; a NEGATIVE always is; every witness calendar is COMPUTED (verification).
7. Tamper tests (each must make the validator or builder fail): (a) a clause not a substring of its line; (b) a wrong line number; (c) a node without origin; (d) an unknown convention id; (e) a placeholder outside any convention; (f) dropping a unit (plan coverage); (g) an external peer clause not in its line; (h) removing a NEGATIVE witness; (i) a witness result outside the vocabulary; (j) a released unit / an evaluative number / a stale verification; (k) a failed engine witness; (l) READY on a unit with a D-* blocker (e.g. set `that_sat:16a` READY); (m) a `predicateNeed` node that is not a SOURCE_STATED placeholder; (n) a brightness node with its `_w` removed; (o) a `SEAT_LABELS` cell changed (profile equality check); (p) a `tuHoaProfileResults` value changed in a witness; (q) `liem_trinh:22` without `existingEncoding` (it must then fail the MIGRATION_PENDING check).

## 6. Commands (from the packet directory) and commit

```text
node build-units.mjs
node build-units.mjs --check
node tools/verify-witnesses.mjs
node validate-wave2b.mjs
node --test validate-wave2b.test.mjs
```

Commit only the files in §1 plus the two README edits, with the attribution line required by the session. Push the branch. No PR unless asked. Report: the five command outputs, the counts against §2, and any defect found in the authored inputs (without fixing meaning).

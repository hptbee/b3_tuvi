# Published palace loader engineering receipt

Base: `dc9923a4` (`phutinh/main-reconciliation`), retaining the palace pins from merged main `5bd127`. Engineering regression evidence only; no source authentication, editorial decision, formula change, or publication authorization.

## Change and proof boundary

`loadPublishedP2Palaces(root)` compiles all 55 units in all 21 pinned palace packets with the existing `compileP2Placement`, `prepareV3P2Unit`, and `createP2Integration`. It does not prepare the unrelated private legacy corpus. `loadPalaceSources(root)` and `loadP2Palaces(root,{corpus})` retain their source/private APIs and behavior; both loaders share the same palace preparation and inventory projection.

Every one of the 26 files in the existing palace manifest is read and hash-checked. The entire unchanged P1 registry is retained, including LF SHA-256 `e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362`. The caller cannot supply a replacement manifest or registration authority.

`p2Preparation.js` selects a unit's peer relations by its exact left/right identity. `applicability.js` batch evaluation looks up peer identities only while processing those selected relations, including their `absenceGuards`; it returns `data.disputes` unchanged as `cellDisputes`. No dispute cell becomes a peer lookup, intrinsic operand, or inferred Rule E polarity. The frozen P1 snapshot has zero recursive references to any of these 55 IDs in its relation edges. The closure guard rejects incoming, outgoing, nested, key-based, absence-guard, `resolvesTo`, and unfamiliar references to those IDs.

All 26 touching disputes are retained whole, including other cells and locators. Their exact existing IDs and the six existing disclosure kinds are bounded; unknown fields, executable metadata, omitted disclosures, and added touching disclosures fail closed. The new loader keeps all 11 actual `READY_PENDING_DECISION` source units and their existing pending-decision downgrades. The initially assumed count of ten was corrected against the unchanged packets; no source data changed.

## Verification

Focused command: `PATH=/tmp/b3-node22-ci/node-v22.23.4-linux-x64/bin:$PATH node --test backend/test/v3PublishedPalacesClosure.test.mjs`.

Completed focused run: **3/3 tests passed**, zero failures, 35.218 seconds. The in-test advisory loader observations were private 19,856.7 ms and bounded 1,898.9 ms in an already-imported process. The eight-chart result set included `APPLIES`, `DOES_NOT_APPLY`, `EXCLUDED`, and `UNRESOLVED`. The test compares all 55 complete prepared objects, source context, full relation snapshot, inventory, dependencies, and whole touching disclosures against the full private loader. It also checks the optional shared-corpus API. Eight distinct real `ENGINE_CAST` packet witnesses compare every bounded result with the corresponding member of the full private integration batch; this is source-comparative parity, not independent domain validation. Missing chart context and synthetic closure/source mutations exercise refusal paths. The test is intentionally bounded; it does not exhaust all packet witnesses.

The source-pin controls remove and alter each of the 26 pinned files individually. Scope controls cover omissions, duplicate IDs, substituted IDs, and changed star identities. Dependency controls cover both edge directions, nested references, absence-guard keys, `resolvesTo`, new dependency metadata, new/missing disclosures, and widened dispute/locator objects.

`git diff --check` and Node syntax checks for the production module and focused test passed. Backend lockfile matches the existing stabilization-inventory dependency installation used by this worktree. Broader backend CI and test-runner registration remain parent integration work; this change does not edit the runner.

## Parent-owned integration and limits

Proposed wiring in `backend/src/knowledge/v3Release/v3Execution.js`: import `loadPublishedP2Palaces`, call it in `palaceRegistry(root)`, and construct that registry once in `createPublishedP2Executor`, retaining existing failure handling. Static inspection identified the merged baseline's palace construction inside the returned per-request callback; the parent owns that lifetime correction and its regression test. The repeated full private load was a material latency regression. This worker changes neither that file nor wave construction.

No `v3Runtime`, canonical artifact, AI ledger, source packet, source pin, frozen data, release record, or decision file changed. The 135 release records/ledger rows remain outside this diff. PR 506's source-registration work was neither modified nor adopted. The frontend 30-second helper and existing 5/8-second test deadlines remain unchanged.

Source-loader measurements are advisory local engineering observations. No fully cold HTTP request or frontend paired-HTTP result is claimed by this worker. Independent review belongs to the parent.

## Isolated source-loader observations

After focused parity completed, two separate Node 22.23.4 processes imported the module and called one loader each, sequentially, with no HTTP server started. Module import and loader time were measured separately with `performance.now()`; parent-process wall time used Python `time.monotonic()`. Filesystem/page-cache state was not reset; these are single observations, not statistical performance budgets.

| Loader | Module import | Loader call | Process wall | Prepared palace handles |
| --- | ---: | ---: | ---: | ---: |
| Existing private `loadP2Palaces` | 781.3 ms | 17,078.7 ms | 17,995.1 ms | 55 |
| Bounded `loadPublishedP2Palaces` | 651.0 ms | 2,128.6 ms | 2,883.8 ms | 55 |

These measurements support the narrow removal of unrelated legacy preparation. They do not certify a 30-second frontend helper, a fully cold HTTP startup, or a hosted CI result. The parent separately owns the executor-construction lifetime fix and paired HTTP validation.

## Update at the chinhtinh catch-up merge (PR #582)

Engineering regression evidence only; no source authentication, editorial decision or publication authorization.

The palace pins grew after this receipt (batch E, F and G units on `feature/chinhtinh-remaining`). The fixed published closure now covers **85 units in 32 pinned packets**, **37 hash-checked files** (previously 26), **33 READY_PENDING_DECISION units** (previously 11) and **30 touching cell disputes** (previously 26). The allowed dispute kinds are now **eight** (the six above plus `suspected_modern_gloss` and `structural_parse_note`). The whole P1 relation snapshot is still retained and no relation edge touches a family unit.

The closure allowlist (`publishedDisputeIds` in `p2Palaces.js`) gained exactly four disputes, each touching newly pinned units; every other shape, peer-closure and unit-scope check is unchanged, and an unlisted touching dispute, an unknown field or a unit reference inside a dispute still fails closed:

| Dispute | Kind | Severity | Cells | Newly pinned units touched |
| --- | --- | --- | --- | --- |
| CSI-D-025 | `suspected_modern_gloss` (new) | textual | liem_trinh:huynh_de | Liêm Trinh / Huynh Đệ :1-:3 (batch E) |
| CSI-D-036 | `cross_juan_divergence` (existing kind) | soft | vu_khuc:tai_bach, tham_lang:tai_bach | Vũ Khúc / Tài Bạch :1-:2 (batch F) |
| CSI-D-037 | `structural_parse_note` (new) | soft | tu_vi:tai_bach, thien_phu:tai_bach, vu_khuc:tai_bach | Vũ Khúc / Tài Bạch :1-:2 (batch F) |
| CSI-D-048 | `reciprocal_contradiction` (existing kind) | hard | vu_khuc:no_boc, thien_tuong:no_boc | Vũ Khúc / Nô Bộc :1-:5 (batch E) |

The two new kinds are disclosure-only annotations: the loader copies the whole dispute object as disclosure and never uses it as an operand or peer lookup, the same as the six earlier kinds. The existing disclosure shape checks (exact keys, string fields, cells pattern, locator keys and integers, no unit-id reference) apply to them unchanged.

`loadPublishedP2Palaces(root,{unitSuccessors})` additionally accepts the opt-in same-ID source successors (`palace-successor-pins.v1.json`); the default keeps the frozen encodings, and the published executor requests the successors. Focused test: `backend/test/v3PublishedPalacesClosure.test.mjs` (3/3).

## Update at the batch-H Tử Tức registration (CSI-D-032)

Engineering regression evidence only; no source authentication, editorial decision or publication authorization.

Registering `P2:thien_co:tu_tuc:7` (family `tutuch`, J2:607 太陰同二三人, WITHHELD with no AI decision) adds cell `thien_co:tu_tuc` to the published palace family. That cell carries one registered cell dispute, so the fixed closure previously failed closed (`PALACE_PUBLISHED_DISPUTE_CLOSURE_REQUIRED`) and the unit was withdrawn from registration (commit `d9ec7c50`). The closure now covers **87 units in 34 pinned packets**, **39 hash-checked files**, **35 READY_PENDING_DECISION units** and **31 touching cell disputes**. (The counts recorded at PR #582 had already moved to 86 / 33 / 38 / 34 / 30 with the batch-H Phụ Mẫu unit; this update records the true values.) The allowed dispute kinds are now **nine**.

`publishedDisputeIds` gained exactly one dispute, in relations-file order (between CSI-D-031 and CSI-D-034); the allowed kinds gained exactly one kind. Every other shape, peer-closure and unit-scope check is unchanged; an unlisted touching dispute, an unknown field or a unit reference inside a dispute still fails closed.

| Dispute | Kind | Severity | Cells | Newly pinned unit touched |
| --- | --- | --- | --- | --- |
| CSI-D-032 | `structural_impossible_branch` (new) | structural | thien_co:tu_tuc | Thiên Cơ / Tử Tức :7 (batch H) |

Why it is admitted: CSI-D-032 is a disclosure-only evidence note. Its `proposedHandling` is `EVIDENCE_NOTE: not a unit relation`; it has exactly the seven allowed keys, one J2 locator (J2:607) and no unit identifier anywhere, and the P1 relation snapshot has no edge to the family units. It concerns a different clause of the same line (天梁同在寅宮 / 在申宮: Thiên Cơ and Thiên Lương share a palace only at Thìn / Tuất, so those branch clauses can never fire as transcribed), not the encoded Thái Âm pair clause; the research packet lists that clause as not authored for this reason. No code path branches on a dispute kind: `p2Preparation.js` copies a cell's disputes whole as disclosure, `applicability.js` returns them unchanged as `cellDisputes`, and they are never peer lookups, intrinsic operands or Rule E polarity. `structural_impossible_branch` is the same kind of disclosure-only structural annotation as the admitted `structural_impossible_cohost`.

The unit's public text discloses the point without quoting the peer clause: `detailVi` states that the Thiên Lương limb of the Thiên Cơ entry places the pair at Dần and at Thân although the two stars share a palace only at Thìn or Tuất, so that limb cannot apply as transcribed and may be mixed up with another pair's limb; the point is shown, not dropped, and does not change the reading. This text was added before registration (new digest `e1a4c906…`, no review recorded against either digest).

Focused test: `backend/test/v3PublishedPalacesClosure.test.mjs` (counts above and an explicit CSI-D-032 membership check).

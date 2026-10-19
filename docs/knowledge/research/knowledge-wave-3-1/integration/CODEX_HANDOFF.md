# Codex handoff (knowledge-wave-3-1, consolidated)

Every item below is a research observation for Codex to verify independently. **No item authorizes a runtime change, a meaning-API change or a public release.**

Full evidence for each item sits in the track files:

- `../major-stars/CODEX_PROPOSALS.md` (CX31-A-*)
- `../source-conflicts/CODEX_PROPOSALS.md` (CX-B31-*)
- `../source-review/CODEX_PROPOSALS.md` (CX31-C-*)

Items that only repeat earlier work are left out. That covers Wave 3 W3-*, PR #85/#86/#88, and the PR #91/#92 projection and releasePolicy. Where an item refines an earlier one, it says which.

The **Auth** column gives what acting on the item would require:

- **RUNTIME**: it changes behaviour or output, so it needs separate authorization.
- **META**: it touches metadata, labels or text only.
- **DOC**: documentation only.
- **NONE**: nothing to change now.
- **CI**: changes a CI or validation file.

## Formation defaults

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W31-F1 | **combo_30** (refines W3-F1). The formulaV1 encoding is faithful to the retained web span, and the span's rule is itself impossible: Thái Âm and Cự Môn are always two palaces apart. A Sun-only reading is reachable (Sun at Hợi/Tý), but adopting it would be a profile decision. An AI-mediated fetch suggests the live page reads the same way; that page check stays open (HW3-A-12). Proposed scope: flag the default as unsatisfiable, add a reachability regression, and correct the limitation text. | RUNTIME. Flagging a default changes the served `engineeringState`/`structuralMatchAllowed` (`combinationPublic.js:20-26`). | CX-B31-01 |
| W31-F2 | **combo_48** (mostly confirms W3-F1, which already states that the Liêm − Tướng gap is always even). The new point: the limitation text still cites only a 10,800-chart sample. The loose 羊貞夾 reading co-fires with combo_58, for the Mệnh anchor only. | META, plus a test | CX-B31-02 |

## Placement and Tứ Hóa citations

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W31-S1 | Ming placement verses (frames 75–76R, AI-read) now exist for 天馬, 祿存, 昌曲, 輔弼 and 魁鉞. The Ming text reads 魁鉞 甲戊庚牛羊 and 丙丁猪鷄 (亥/酉), matching the runtime. The Qing 猪狗 looks like a Qing variant. This extends W3-S2/CP-B3, which had treated these rules as Qing-only. | DOC | CX-B31-03 |
| W31-T1 | In the Ming 卷五 化凶 year lists (AI reading), the clean 戌 list (J:178) pairs 庚 with 天同. This is consistent with the runtime and the Qing table, and contradict the Ming 四化訣 row 日武同相. 庚 stays open (HW-01). No profile switch. | DOC | CX-B31-04 |

## Major-star semantics

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W31-M1 | **Brightness-keyed clauses depend on which grade table evaluates them.** The 全書 陷 clauses for 七殺 and 武曲 have no 陷 cell in the 全書 grade rows. Their 全書-internal candidate referent is W2's 閑宮 list (W2:56–60), which is unresolved (HW31-A-10). Never evaluate a 全書 clause against T1 grades without a profile decision. | RUNTIME if a meaning layer evaluates these clauses; NONE now | CX31-A-01 |
| W31-M2 | **Branch clauses are not brightness.** Example: 貪狼 子午卯酉 鼠竊 is read as such even though 子午 are graded 旺. Model these as branch conditions. | RUNTIME if a meaning layer evaluates these clauses; NONE now | CX31-A-02 |
| W31-M3 | **One shape for the 26 conditional specs**: profile, when, claim, polarity (+, −, 0, mixed, held), locator, knobs, exclusions. None is ENGINEERING_READY after the audit: CIS-A-25 lost the label because its 加 knob is still open. | RUNTIME if implemented: CIS-A-25 would produce user-visible Phu Thê claims | CX31-A-03 |
| W31-M4 | A read-only assertion of two placement invariants: 殺破狼 always fall in one 三合, and 廉殺 share a palace only at 丑/未. | NONE (Codex's own tests) | CX31-A-04 |

## Legacy meanings

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W31-L1 | The meaning response carries no metadata. Proposal: an additive `meta` envelope (contentVersion, schemaVersion, entryScope, attribution). | RUNTIME (API payload) | CX31-C-01 |
| W31-L2 | **The fallback presents generic star text as a palace reading** ("Tại cung X: …") for 139 of 168 cells. 138 of those cells have a palace-specific canonical record. Option A: mark `entryScope: star_general` in `meta`, with no text change. Option B: stop adding the palace prefix, which changes behaviour. | Option A RUNTIME (API payload); Option B RUNTIME (visible text) | CX31-C-02 |
| W31-L3 | Statement-level audit classifications as a read-only projection sidecar, using the packetRegistry adapter pattern. | RUNTIME: a new backend projection adapter (the PR #92 adapter needed its own authorization) | CX31-C-03 |
| W31-L4 | Legacy `rules` entries have no profile identity. Add `profileScope` / `unreachableUnder` metadata once HW31-C-12 is decided. Nothing is served from them today. | RUNTIME: a schema change (`legacyMeaningContent.js:74`, exactKeys) and a reseed | CX31-C-04 |
| W31-L5 | Keep `coverageReport.js` `meaningStoresReviewed: false`: a research audit is not a review. Optionally add `meaningStoreAuditRef`. | META | CX31-C-05 |
| W31-L6 | `fortune/modern-minor/review-context.txt:2463–2468` states the 安天府星訣 mirror. This contradicts `evidence-integration/STRUCTURAL_PLACEMENT_VERIFICATION.md:12`, pending HW31-C review. | DOC, but it edits a frozen earlier packet, so it needs a `frozenOverrides` entry under the protected policy | CX31-C-06 |

## Validation

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W31-V1 | Packet validator and tests. The Lead added them (`validate-wave3-1.mjs` and its test), following the Wave 3 precedent the owner authorized. Codex review is requested. | CI (review) | CX31-A-06, CX31-C-07 |

## Needs separate authorization

The following need separate authorization:

- W31-F1;
- W31-L1, L2, L3 and L4;
- W31-M1, M2 and M3, if a meaning layer is built.

W31-L6 also needs a frozen-file override. Research requests none of them.

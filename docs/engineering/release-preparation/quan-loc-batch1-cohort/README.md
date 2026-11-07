# Quan Lộc batch 1: editorial integration of seven source-verified units

Editorial integration only. The seven units come from the already-verified, WITHHELD research packet [v3-p2-quan-loc-units](../../../knowledge/research/v3-p2-quan-loc-units/README.md). This cohort adds original Vietnamese editorial text and registers the records **WITHHELD**. The cohort file itself records no AI review, approval, attestation or owner decision. Release state is governed only by the AI release ledger and the generated artifact: all seven are WITHHELD. The `P2:that_sat:quan_loc:2` / `P2:liem_trinh:quan_loc:2` pair was released (commit `146cc699`) and is **held** again on this unmerged branch (its approvals were removed, as for `thai_duong:1` in `3b775e32`), because the `that_sat:2` encoding below omits the CO-1 supporting-star arms of J2:755-763; `that_sat:2` now executes and publishes its r2 successor encoding ([quan-loc-batch2-cohort](../quan-loc-batch2-cohort/README.md)), and the pair needs a fresh registered review of both current digests (policy: [editorial policy](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md), [release governance V2](../../../tuvi/RELEASE_GOVERNANCE_V2.md)).

Author: Claude (claude-sonnet-5-5), AI engineering and editorial draft. Not a registered editorial review, not a human decision. Source authentication and rights stay `UNRESOLVED`.

| Unit | Clause (官祿宮) | Reads as | Polarity | Condition |
| --- | --- | --- | --- | --- |
| `P2:that_sat:quan_loc:1` | 武曲同權貴 | Vũ Khúc đồng, quyền quý | favourable | Thất Sát + Vũ Khúc, same Quan Lộc |
| `P2:that_sat:quan_loc:2` | 廉貞同功名顯達 | Liêm Trinh đồng, công danh hiển đạt | favourable | Thất Sát + Liêm Trinh, same Quan Lộc |
| `P2:liem_trinh:quan_loc:1` | 貪狼同鬧中權貴 | Tham Lang đồng, náo trung quyền quý | favourable | Liêm Trinh + Tham Lang, same Quan Lộc |
| `P2:liem_trinh:quan_loc:2` | 七殺同軍旅出身 | Thất Sát đồng, quân lữ xuất thân | **neutral** (origin, not a verdict) | Liêm Trinh + Thất Sát, same Quan Lộc |
| `P2:thai_am:quan_loc:1` | 天同同文武皆宜 | Thiên Đồng đồng, văn võ giai nghi | favourable | Thái Âm + Thiên Đồng, same Quan Lộc |
| `P2:thai_duong:quan_loc:1` | 太陰同貴顯 | Thái Âm đồng, quý hiển | favourable | Thái Dương + Thái Âm, same Quan Lộc |
| `P2:tu_vi:quan_loc:1` | 天府同權貴名利兩全 | Thiên Phủ đồng, quyền quý, danh lợi lưỡng toàn | favourable | Tử Vi + Thiên Phủ, same Quan Lộc |

## What the text does and does not say

- Each unit is attributed to Tử Vi Đẩu Số Toàn Thư as transcribed in the pinned Juan 2 source, section 官祿宮 (J2:738, 740, 744, 746, 753), and states exactly the encoded condition (host and co-host in the same Quan Lộc).
- The record definition carries `exclusion: null`, no convention and no alternative. For **five** of the seven units (the four BLOCKED ones and `P2:thai_duong:quan_loc:1`) that is **not** convention-free: `exclusion: null` silently takes the alternative of the retained conventions CO-1 (co-host clause in the same section), EX-1 (tail attachment) and R-GRADE (DSP-37, brightness gate) in `docs/knowledge/research/v3-domain-rulings-p1/conventions.json`, none of which the project has adopted (owner decisions D-8, D-8a, D-1, D-3 are open), because their entry (or the co-host's own entry) carries a tail or a brightness-keyed adverse clause. This exemption was first claimed for `P2:that_sat:quan_loc:2` and `P2:liem_trinh:quan_loc:2` because their own entries (J2:753 and J2:744) carry no tail. **Correction (meta review):** the retained CO-1 also reaches the supporting-star entries of the same section (J2:755-763: conventions.json CO-1, SPECS EX-3 and `co1MinorStarClauses`, P2_RULINGS R-P2-1), so `that_sat:2` with `exclusion: null` silently took CO-1's REPORT_BOTH on charts with Hỏa Tinh, Kình Dương, Đà La, Linh Tinh or Hữu Bật in Quan Lộc (its own `positive_b` has Kình Dương + Hỏa Tinh). It is superseded by the r2 successor encoding. `liem_trinh:2` (NEUTRAL origin statement) is not withheld by CO-1 itself, but is pair-atomic with `that_sat:2`. An earlier version of this README, and the packet README, said that no convention, alternative or owner decision is used by any unit; for the five units above that statement is inaccurate and is withdrawn. No brightness, supporting-star, opposite-palace or cross-palace claim is made. The seat-grade opening of each entry and the neighbouring clauses are disclosed as separate readings, not encoded as a gate or an exclusion; that is the packet's open question, not an adoption.
- Wording is a literal reading of the clause plus a caution. It is never a certain prediction and never an advice to take or avoid a career.
- Where the P1 cell-dispute registry names the cell (CSI-D-052 Thiên Cơ / Thái Âm, CSI-D-056 Thái Dương, CSI-D-053 Tử Vi / Phá Quân), the signal is attached to the record definition as lineage and mentioned neutrally in the relation notice. Those disputes concern other clauses of the same cell.
- The same chart pair read from two entries (Thất Sát + Liêm Trinh, units `that_sat:2` and `liem_trinh:2`) is shown together, never netted. The frozen P1 registry has no row for it, so a reviewed, additive relation successor (`quan-loc-relation-successors.v1.json`, row `QL1-REL-001`, `COMPATIBLE_NO_RELATION` / `SHOWN_TOGETHER`, the same shape as the frozen `REL-R-02` for Vũ Khúc + Thất Sát in Thiên Di) declares it. It is not a live peer, an exclusion, a netting or a score, and it is research/engineering, not an owner decision. The relation notice of each unit is a neutral statement that the same chart pair is also addressed under another entry of the same palace and that source readings from separate entries are not netted or scored; it neither asserts that the peer is displayed nor quotes or classifies the peer's text (independent review of `that_sat:2`, with a LOW note on `liem_trinh:2`). Joint display is enforced in code, not in prose: the pair is released and served atomically, so neither record is eligible (`QUAN_LOC_PAIR_PEER_NOT_RELEASED` in `v3Policy.js`) or served (`createV3Interpreter`) unless both are released at their current digests. Only these two records took new digests (before their release). `P2:thai_duong:quan_loc:1` needs no relation: no registered unit reads Thái Dương + Thái Âm from the Thái Âm entry (its clauses are disclosed in the notice, not encoded).

## Dispositions after source/domain review (two independent advisory reviews)

| Unit | Disposition | Exact clauses that block it |
| --- | --- | --- |
| `P2:that_sat:quan_loc:2` | HELD: the approval of digest `fea8e814…` was removed; the batch-1 encoding misses the CO-1 supporting-star arms (J2:755-763). Superseded in place by the r2 successor (digest `6349d685…`, WITHHELD, no decision) | shown together with `P2:liem_trinh:quan_loc:2` for the same Liêm + Sát chart |
| `P2:liem_trinh:quan_loc:2` | HELD: the approval of digest `6af9af25…` was removed (pair-atomic with `that_sat:2`); the digest is unchanged and needs a fresh review together with the successor | CO-1-robust on its own (no supporting-star verdict runs against an origin statement); mirror of the above |
| `P2:thai_duong:quan_loc:1` | **BLOCKED / SOURCE_LIMITED** (independent Opus AI review of digest `925e1bd9…` REJECTED it; that rejection is not recorded in the ledger, the unit has no decision and stays WITHHELD) | Thái Âm's own Quan Lộc entry J2:746 carries the grade-keyed adverse clause 陷地氣高橫破難顯達. Under the retained conventions CO-1 and R-GRADE (DSP-37) it becomes an exclusion keyed to brightness; with D-1 open it is UNRESOLVED and fails closed, and `exclusion: null` wrongly takes the CO-1 "report both" alternative. Precedent: the Đồng–Âm pairs are blocked by Thái Âm 陷 clauses (R-GRADE, DSP-46) |
| `P2:that_sat:quan_loc:1` | **BLOCKED / SOURCE_LIMITED**, not a release candidate | J2:742 (Vũ Khúc entry, Vũ-Sát variant 七殺同橫立功名) is followed by the end tail 陷宮及陀鈴劫忌功名無分 |
| `P2:liem_trinh:quan_loc:1` | **BLOCKED / SOURCE_LIMITED**, not a release candidate | J2:747 (Tham Lang entry) 陷宮貪汙之官，加羊陀空劫平常 |
| `P2:thai_am:quan_loc:1` | **BLOCKED / SOURCE_LIMITED**, not a release candidate | 陷 clauses J2:746 (陷地氣高橫破難顯達) and J2:743 (太陰同，陷宮胥更論); legacy CSI-v2-thien_dong-quan_loc-05 is OPERAND_BRIGHTNESS |
| `P2:tu_vi:quan_loc:1` | **BLOCKED / SOURCE_LIMITED**, not a release candidate | J2:745 (Thiên Phủ entry) omitted: 無羊陀火鈴空耗全美 and the end 見空劫平常; legacy CSI-v1-tu_vi-quan_loc-03 carries those arms |

Cause of the four blocks (and of the `thai_duong:1` block, which adds the Thái Âm J2:746 clause above): `exclusion: null` takes the alternative of CO-1, EX-1 and R-GRADE (DSP-37), which the project has not adopted. **Unblocking decision:** an owner decision on D-8/D-8a (clause attachment and co-host/tail convention, EX-1 and CO-1) and D-1/D-3 (brightness profile, R-GRADE), then a re-encoded unit with the exclusion those conventions imply and a fresh source/domain review. Until then the four (and `thai_duong:1`) stay registered WITHHELD, are never served, and must not be put forward for AI editorial review (`validate-quan-loc-cohort.mjs` fails if any of them leaves WITHHELD in the release artifact). Their Vietnamese exclusion text states this and no longer claims that the adverse clauses are shown separately. No frozen file was altered.

Public provenance wording: `sourceDisclosureVi` of all seven is exactly the canonical provenance note (`PROVENANCE_NOTE_VI`) that the other released records carry, so the UI shows it once. An earlier draft added a second sentence stating the rights status; the rights status is internal (release governance V2, OD-REL-03) and no served string may mention it. `validate-quan-loc-cohort.mjs` (`DISCLOSURE`, `RIGHTS_WORDING`) and the V3 policy (`V3_PUBLIC_RIGHTS_WORDING`) enforce this. The wording of `P2:liem_trinh:quan_loc:2` (opening 廉貞入廟 stated plainly and not treated as a gate, because Liêm Trinh is not miếu at Sửu or Mùi in common brightness tables) and of `P2:thai_duong:quan_loc:1` (Thái Dương and Thái Âm share a palace only at Sửu or Mùi, where brightness tables differ, so whether the Thái Âm hãm clause concerns this configuration is unresolved) was clarified in the same change. All three candidate digests changed. `P2:thai_duong:quan_loc:1`, which had been released on its first digest, lost that release: the stale pre-revision approval was dropped from this unmerged branch (commit `3b775e32`), so it has no decision (`AI_NO_DECISION`) and is WITHHELD; its revised digest was then rejected by an independent review that is not recorded (see the table above).

Editorial corrections applied to all seven: "sách xếp vào cách …" became "sách luận là …" (the source names no 格局), and each relation notice now names the other-entry readings that exist for the pair.

## Corrections to earlier statements (packet README and notes are frozen and not edited)

- The packet README ([v3-p2-quan-loc-units](../../../knowledge/research/v3-p2-quan-loc-units/README.md)) is titled "convention-free co-host clauses" and states "No convention, alternative or notComputable". That holds for the encoded condition tree, but it is not a statement that the readings are free of CO-1 / EX-1 / R-GRADE alternatives. For the four BLOCKED units and `P2:thai_duong:quan_loc:1` the alternative is real and decisive (see above); for `P2:that_sat:quan_loc:2` and `P2:liem_trinh:quan_loc:2` none was found. This README is the current statement.
- The packet's 42 engine-cast witnesses are engineering verification only; they say nothing about editorial approval, source authentication or rights.

## Out-of-scope finding (not fixed here)

- `M3:menh:thien_dong:04a` (candidate text, `docs/knowledge/releases/v3-interpretation-units/cohorts/menh-thien-dong-04a.json`) carries public rights wording in `sourceDisclosureVi`. That unit is WITHHELD and belongs to the Mệnh / other session; this branch does not change it. The rights-wording guard (`v3PublicRightsWording.test.mjs`) covers only released and Quan Lộc records, so it would not catch 04a before release.

## Release update (fresh reviews, branch `chinhtinh/quan-loc`)

- `P2:that_sat:quan_loc:2` (r2 successor digest `6349d685…`) and `P2:liem_trinh:quan_loc:2` (`6af9af25…`) had no ledger decision. Each received one genuine fresh review by an independent Opus subagent that read only the canonical `prepare-ai-review` bundle and the editorial policy; both were **approved** and recorded with `record-ai-review.mjs`. The pair is now **RELEASED** atomically. Disclosure for the `that_sat:2` report: the reviewer first wrote its findings as plain strings, and the recorder refused that report as `AI_REPORT_MALFORMED`, so nothing was recorded. The parent session then reshaped the findings itself and recorded that version. At the Lead's request, the parent asked the same reviewer agent (`a9fdd5ed2ee2d794b`) to re-emit its own report with findings as `{severity,text}` objects, changing nothing else. The parent-reshaped record was withdrawn on this unmerged branch, and the reviewer-emitted report is what is now recorded.
- The other five remain **WITHHELD** (`AI_NO_DECISION`), and none was put forward for review. An independent re-check against J2:737-764 confirms each block:
  - `tu_vi:1`: the co-host Thiên Phủ entry J2:745 (無羊陀火鈴空耗全美) carries 耗, so it fails closed (耗 is not assumed to be Đại Hao). The same entry is also grade-keyed (入廟).
  - `thai_duong:1`: the co-host Thái Âm entry J2:746 has the grade-keyed adverse clause 陷地氣高橫破難顯達. The co-host is always present, so the clause is UNRESOLVED on every chart until D-1.
  - `liem_trinh:1`: the co-host Tham Lang entry J2:747 has 陷宮貪汙之官, which is D-1.
  - `thai_am:1`: the host's own entry J2:746 has 陷地… (D-1), and the co-host Thiên Đồng entry J2:743 has 陷宮胥更論.
  - `that_sat:1`: the co-host Vũ Khúc tail J2:742 (陷宮及陀鈴劫忌功名無分) contains 忌 (D-3) and is grade-keyed (D-1).

  Re-encoding any of these five with that exclusion would make it never servable, so no successor is authored.

## Files

| File | Kind |
| --- | --- |
| [candidates.authored.json](candidates.authored.json) | authored, pinned in `v3Inputs.js` (`V3_QUAN_LOC_BATCH1_REGISTRATION`) |
| [prepared-records.generated.json](prepared-records.generated.json) | generated by `prepare-p2-palace-cohort.mjs` |
| [verification.generated.json](verification.generated.json) | generated; re-runs the packet's 42 real-cast witnesses through the real cross-wave evaluator |
| `backend/src/knowledge/semantics/interpretationV3/quan-loc-relation-successors.v1.json` | authored, additive relation successor; its file hash and the effective registry digest are pinned in `quan-loc-registry-pins.v1.json` (`backend/scripts/registerQuanLoc.mjs`) and the file is cited as source `QUAN-LOC-RELATIONS` |

Source spans J2:742, 743, 745 and 747 were added to the cohort so the disclosed neighbouring clauses are cited. Code: `scripts/release/prepare-p2-palace-cohort.mjs` (additive `quan-loc-batch1-cohort` cohort and `verifyQuanLocCohort`), `scripts/release/validate-quan-loc-cohort.mjs` (static validator), `scripts/release/prepare-quan-loc-cohort.test.mjs` and `scripts/release/validate-quan-loc-packet-codes.test.mjs` (tests; the second asserts the exact packet error codes without editing the pinned packet test). Shared registries changed additively: `v3Content.js` (unit ids, public identities), `v3Inputs.js` (cohort config with its own units pin, cell-dispute disclosure, registration pin), `v3Policy.js` (source-revision list), plus the regenerated ledger and artifact. No RELEASED digest and no Ref001 or Mệnh unit digest changed; only the two WITHHELD pair records (`that_sat:2`, `liem_trinh:2`) took new digests because their definition now carries the relation row.

## Reproduce

```sh
node scripts/release/validate-quan-loc-cohort.mjs
node scripts/release/prepare-p2-palace-cohort.mjs --check --cohort=quan-loc-batch1-cohort
node scripts/release/prepare-p2-palace-cohort.mjs --check-verification --cohort=quan-loc-batch1-cohort
node --test scripts/release/prepare-quan-loc-cohort.test.mjs scripts/release/validate-quan-loc-packet-codes.test.mjs
node backend/scripts/buildV3Release.mjs --check
# canonical exact-current review input bundle, one per token (Git-ignored, mode 0600):
node scripts/release/prepare-ai-review.mjs --library v3 --star <token>
```

## Status and open items

- All seven records are `WITHHELD` with reason `AI_NO_DECISION`. A genuine, independent, registered AI editorial review of the canonical current-content bundle is still required; this change supplies none and no proposal review transfers.
- **Executable in the published runtime (engineering prerequisite met).** `createPublishedP2Executor` (`v3Execution.js`) now builds the Quan Lộc registry lazily (`loadP2QuanLoc(root,{relationSuccessors:true})`, the same cross-wave evaluator and the same unconditional, convention-free APPLIES rule as the wave path). Only the three non-blocked candidates are executable; the four blocked units and any other id return no result (fail closed). Ref001 and Mệnh paths are untouched. The pair gate is enforced three ways: the executor refuses to build without the relation, `v3Policy.js` treats a pair record without the relation in its definition as malformed, and `validate-quan-loc-cohort.mjs` fails when the successor row or the citation is missing. Tests: `backend/test/quanLocPublishedExecutor.test.mjs`, `prepare-quan-loc-cohort.test.mjs`. This still releases nothing: a genuine registered AI editorial review of the exact current digests is required.
- Production image: `docs/engineering/**` and the P6 presentation contract are not in the Docker build context (as for the earlier cohort-2 registration). Adding the new inputs to the image is deferred together with that gap.
- **Stale line in the frozen packet README.** Line 5 of the packet README says the units are not registered for release, and the packet validator's `UNIT_IN_RELEASE_ARTIFACT` check (`validate-quan-loc.mjs`) searches the release artifact for the plain unit id. That can never fire, because the artifact stores base64url tokens (`v3u-...`), and the units are now registered WITHHELD. The packet files are pinned in the frozen manifest and are not edited; `validate-quan-loc-cohort.mjs` instead decodes every artifact token and requires each of the seven units to be present and `withheld` (and the four blocked units never anything else).

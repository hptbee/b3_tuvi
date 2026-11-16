# J2:604 Tử Tức correction, round 2

> **cu_mon :1 deferred (editorial round 4, #638).** Both of its corrections were rejected with a MEDIUM finding: J2:617 有吉星同二人 makes the child count depend on an undefined 吉星 set, and the definition has no UNRESOLVED arm for it. A text revision cannot fix a definition gap.
> - cu_mon is left out of `REVISIONS-25`, and V3-QA-08 is not listed.
> - Its QA report stays committed in `qa-findings/` as evidence only, unlisted.
> - Its released base `bca52482…` stays on main, unchanged, with its `J2_604_PENDING_CORRECTION` exemption.
> - Correcting it needs a governed definition path that adds the 吉星 UNRESOLVED arm and fixes the off-by-two internal labels (J2:621/625/629/630 should read J2:623/627/631/632, per the frozen packet).

> **Update:** the H-D variant has landed as `revisions/REVISIONS-25.json` on branch `release/j2-604-correction-hd` (OD-REL-HD-01 option A). Findings V3-QA-05..09 are recorded with `decisionKey`. The five records are WITHHELD pending fresh editorial review. The digests below are regenerated for round 4. After editorial round 3 the text drops the unsupported Hỏa Tinh / Linh Tinh claim from exclusionVi. It also drops the liem_trinh quote of the unreleased Thiên Phủ peer, glosses thien_phu “chỉ tam nhân”, and glosses cu_mon “nhị nhập”. The “Lời cổ nhân” label is unchanged: it is part of the code-owned J2_604_NOTICE.required.

**Author:** Claude Code (claude-opus-5-5), an AI agent. This folder holds no review, approval, owner decision or authorization.

**State on main.**
- The five records stay RELEASED at their base digests.
- Nothing in `revisions/`, the ledger, the artifact or the code is changed.
- `buildV3Release.mjs --check` passes.

**Inputs.** This round works from the editorial round-1 evidence, `editorial-round-1/` (on PR #620, branch `release/j2-604-correction-hc` @ `b2863036`), [pinned link](https://github.com/hptbee/b3_tuvi/tree/b2863036ac4cb306e36e633a9a6212d6bc6407a5/docs/engineering/release-preparation/j2-604-tu-tuc-correction/editorial-round-1); it is not recorded. and from the H-D decision package `docs/planning/adoption/pending/HD/OD-REL-HD-01.decision-package.md`.

**Builder.** `node docs/engineering/release-preparation/j2-604-tu-tuc-correction/round-2/build-round2.mjs --write | --check` writes:
- `REVISIONS-NEXT.hc.json`: path H-C under the current rules. The sentence maps cite only bound refs, and the rationale discloses that J2-604 is not bound.
- `REVISIONS-NEXT.hd.json`: the H-D-ready variant. It adds `addedSourceRefs` `[J2-604]` and cites J2-604 for the notice. It is valid only after OD-REL-HD-01 option A or B is decided, and the matching code (#619, tightened) lands.
- `manifest.json`: base and proposed digests for both variants.

The digests hold only with finding ids V3-QA-05..09, which are recorded (on PR #620, branch `release/j2-604-correction-hc` @ `b2863036`), and with these exact rationales.

| Record | Base (released) | Round-2 H-C | Round-2 H-D |
|---|---|---|---|
| vu_khuc :1 | `272899f6…` | `dccbc51ee6fa0adbe454f4e6c21ad42cac5745e802e3f39f576b1f2bcc2cca5c` | `d5e99f3195b03738d77c9d0d0deb7221a591a0f490ffc4ec1436cd454a3838c4` |
| liem_trinh :1 | `b197e472…` | `d8d0130c864b4796e73d61b0ea1f4f33976118aecf5259986af119a925f9b8ce` | `c62cde61d9685ad5de9ac373c8da928f287bacac5711badaba91e82a084d2a6d` |
| thien_phu :1 | `a760081b…` | `f4da6c019ca04ce550135dad9e48581b5fb830cfb2c76616528a720654a3262d` | `b369e5b12b822a3b76a5d02021b98c7bfab0e5a243d49b757f0342a0389f032e` |
| cu_mon :1 | `bca52482…` | `073f4e2590e09ffd05a28d72a2622a52fef1ee4751609e80331039a7fb4ab90f` | `ce71d57e192b1a91c371e1e01c5c9fa243902de76e0d07e407b90b7ab7f83be8` |
| thien_luong :1 | `1fd1fc71…` | `2482c86bcce46351bde05f8287be0683e038ace6d642e3c41e6cb4ec05489b64` | `189101be16e0352927056cdb9bf44b2cbcd2e030b422fd483c59f95696aa4684` |

## Round-1 findings that do not depend on H-D

1. **Unreleased peer quotes (liem_trinh B; same pattern in vu_khuc, cu_mon and thien_luong). FIXED in the draft.**
   - None of the four peer pair readings is released, and the builder checks this against the artifact. The peers are Thiên Phủ + Liêm Trinh, Thiên Cơ + Cự Môn, Tham Lang + Vũ Khúc and Thiên Cơ + Thiên Lương.
   - `relationNoticeVi` no longer quotes, glosses or counts those clauses. It also no longer says the peer is "nêu riêng theo sao được chọn", which was untrue because the peer is not served.
   - It now states only that the peer entry has its own clause, with "cách nói khác" where the counts differ (Vũ Khúc), and that the clauses are never netted (policy §7; precedent V3-QA-01, V3-CORR-02/03).
   - vu_khuc also drops its quote of Tham Lang's opening clause, which belongs to the unreleased Tham Lang entry. Instead it says outright that the Tham Lang entry carries its own readings, adverse ones included, and that this card does not present them. No content or count of those readings is shown.
   - Thiên Phủ :1 is unchanged here: it already says the Vũ Khúc entry has no clause on Thiên Phủ.
2. **cu_mon J2:617 有吉星同二人 gap. DISCLOSED in the draft; not encoded.**
   - `detailVi` now says the Cự Môn entry continues with "hữu cát tinh đồng nhị nhân". It says the book does not state whether this applies to the pair or to the entry, and that the reading does not evaluate it. It adds that, under the pair reading, the book gives two children when auspicious stars are present.
   - The sentence map cites J2-617, which is already bound.
   - Encoding the clause would need a definition change, and no governed path exists for an approved record. See item 3.
3. **Off-by-two lineage labels. NOT FIXABLE under current rules; disclosed in the rationale.**
   - The frozen `tu-tuc-units.json` definitions label the Tả Phù arm "J2:621" and the Lộc Tồn arm "J2:625", in `exclusionArms[].rule` and `notComputable`. The correct lines are J2:623 (左輔…) and J2:627 (祿存…); J2:621 is 七殺 and J2:625 is 文昌. The builder checks the line starts.
   - The definition is pinned through `sourceRevision`, the DEFINITIONS list in `v3Policy.js`.
   - The following are ruled out:
     - A text revision cannot change it.
     - A same-ID source successor is refused for released or once-approved records (`palaceSourceSuccessorProblem`, registrar).
     - A pre-publication correction is invalid once the ledger holds a decision.
   - Impact: these are internal labels only. The predicates use star ids, and the public text names the entries by star. Fixing them needs a new owner-decided path for definition errata on released records, or a withdrawal and re-registration under new unit ids.
4. **J2:601 drops 主有幾子. NOT FIXED here; cross-record change needed.**
   - The J2:601 notice is the code-owned `SECTION_SCOPE_NOTICES.tu_tuc.text` (OD-H5-SCOPE-01, T-D). `sectionNoticeProblem` requires it verbatim on all twelve Tử Tức readings, seven of which are released and approved.
   - Changing it means three things at once: change the constant, revise all twelve records (the seven through their own post-release QA findings), and get fresh reviews. A revision of only these five cannot change it.
   - Proposed wording for that change: replace "sách viết rằng xem con cái trước xem sao ở bản cung;" with "sách viết rằng xem con cái thì trước xem sao ở bản cung để biết chủ có mấy con;".
5. **"Lời cổ nhân" label is unverifiable. NOT FIXED here; cross-record change needed.**
   - J2:604 is the fourth line of the 子女宮 section head (J2:601–604). It carries no 古人云 or similar marker (J2:600–604 checked). So "Lời cổ nhân" ("words of the ancients") is an unsupported label.
   - The label is in the code-owned `J2_604_NOTICE.text` and in `.required`, which seven released records carry verbatim. Fixing it is the same cross-record change as item 4.
   - Proposed wording: replace "Lời cổ nhân của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2): sách viết rằng" with "Phần mở đầu cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2) còn viết rằng". `required` changes with it, and the new `required` must be released before the check flips.

## Next steps

1. The owner decides OD-REL-HD-01.
2. Take the matching variant (H-D for options A/B, H-C for option C2) into #620 by merge. Replace #620's `REVISIONS-25.json` and rebuild. Run a fresh editorial round of two reviewers per new digest; reviewers get only the bundle, the policy and the J2:604 line (`專看刑殺守本宮無製化相生，必然絕祀。日生最怕太陰臨，夜生最怕太陽照，此星若在兒女宮方恐無兒。`, LF sha256 `fc3af239638eb0a3fd0b7d0ca7734b432325b2cf95fc7c0e88f425e31c81b12d`).
3. Items 3–5 need separate governed changes.

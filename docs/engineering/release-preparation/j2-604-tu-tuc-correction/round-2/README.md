# J2:604 Tử Tức correction, round 2 (DRAFT; nothing recorded)

**Author:** Claude Code (claude-opus-5-5), an AI agent. This folder holds no review, approval, owner decision or authorization.

**State on main.**
- The five records stay RELEASED at their base digests.
- Nothing in `revisions/`, the ledger, the artifact or the code is changed.
- `buildV3Release.mjs --check` passes.

**Inputs.** This round works from the editorial round-1 evidence on PR #620 (`editorial-round-1/`, not recorded) and from the H-D decision package `docs/planning/adoption/pending/HD/OD-REL-HD-01.decision-package.md`.

**Builder.** `node docs/engineering/release-preparation/j2-604-tu-tuc-correction/round-2/build-round2.mjs --write | --check` writes:
- `REVISIONS-NEXT.hc.json`: path H-C under the current rules. The sentence maps cite only bound refs, and the rationale discloses that J2-604 is not bound.
- `REVISIONS-NEXT.hd.json`: the H-D-ready variant. It adds `addedSourceRefs` `[J2-604]` and cites J2-604 for the notice. It is valid only after OD-REL-HD-01 option A or B is decided, and the matching code (#619, tightened) lands.
- `manifest.json`: base and proposed digests for both variants.

The digests hold only with finding ids V3-QA-05..09, which are recorded on #620, and with these exact rationales.

| Record | Base (released) | Round-2 H-C | Round-2 H-D |
|---|---|---|---|
| vu_khuc :1 | `272899f6…` | `e690b873277c7b12679a225b631d633b20b889b777022d6c1aca3377c7721568` | `79b209a27d4bd97f5b1a3bab3a4526d0829172416c1a97d6ab887d38e321e9b6` |
| liem_trinh :1 | `b197e472…` | `2f141421b619a016dd8f4deea622873ecad77d0b5d64d9138b40c793cabf720d` | `1955629cda810a8e933e50ac5a63c5803f9b6e81f9dc7e9213b18035338779fe` |
| thien_phu :1 | `a760081b…` | `8dac918701db0494e5459337dbcced01caa42f200b48573714d865969f07af04` | `1df3de8f8fb3b701e2faaa73700095e453e45ed8542e973745e86d565842ba63` |
| cu_mon :1 | `bca52482…` | `1f12f121d995230c25cbd5a3daa68749404cdca8cba79d458e46d8592c74de2c` | `ee174b6271e6a6a5cedcfab9c73b69b983c4fbae1227aa76a0f30f44c021b340` |
| thien_luong :1 | `1fd1fc71…` | `cc501fef50897dc8f03ee7477fb07f61fdea8b9825bfa3a9ab4ad57310c94270` | `a19d5dd80bda05d222812dc4110f0f578130f5061ef1c913d40aa680f8b5ad5d` |

## Round-1 findings that do not depend on H-D

1. **Unreleased peer quotes (liem_trinh B; same pattern in vu_khuc, cu_mon and thien_luong). FIXED in the draft.**
   - None of the four peer pair readings is released, and the builder checks this against the artifact. The peers are Thiên Phủ + Liêm Trinh, Thiên Cơ + Cự Môn, Tham Lang + Vũ Khúc and Thiên Cơ + Thiên Lương.
   - `relationNoticeVi` no longer quotes, glosses or counts those clauses. It also no longer says the peer is "nêu riêng theo sao được chọn", which was untrue because the peer is not served.
   - It now states only that the peer entry has its own clause, with "cách nói khác" where the counts differ (Vũ Khúc), and that the clauses are never netted (policy §7; precedent V3-QA-01, V3-CORR-02/03).
   - vu_khuc also drops its mention of Tham Lang's opening clause. That clause belongs to the unreleased Tham Lang entry. **Reviewer note:** this removes an adverse mention of another star's entry from this card. That entry's adverse reading belongs to Tham Lang's own card when it is released. It is not a reading of this pair.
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

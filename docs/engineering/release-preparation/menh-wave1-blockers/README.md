# Mệnh Wave 1: blocker evidence for the three remaining Mệnh stars (2026-11-07)

**Author:** Claude (claude-opus-5-5), AI agent. This is an evidence packet. It is not an owner decision, a review or a release.
- `method: NONE`, `releaseAuthority: NONE`.
- No unit, cohort, revision, review, ledger or artifact is changed.

**Base:** `feature/chinhtinh` `1fe65288`. The artifact has 11/14 Mệnh stars released. The three without a released Mệnh reading are Thiên Đồng, Thái Dương and Thất Sát.

**Result:** none of the three tasks can legitimately release a unit on this base. Each is blocked by a mechanism or decision that only the owner (or a CODEOWNERS change he authorizes) can supply. Nothing was decided here.

## 1. `M3:menh:thien_dong:04a`: correcting the rights wording

**State.** The current digest `ffd4ac612b20…` came from REVISIONS-7 (revision 1). It has a recorded AI **approval**. It is withheld only by `V3_PUBLIC_RIGHTS_WORDING`, because its `sourceDisclosureVi` ends with this sentence:

> Xác thực nguồn và quyền sử dụng vẫn chưa được giải quyết.

**The fix is known and small.** Replace `sourceDisclosureVi` with the canonical `PROVENANCE_NOTE_VI`:

> Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.

This is the wording every released record carries. A fresh reviewer must then review the new digest.

**Why no revision can be filed today.** `applyV3Revisions` (`backend/src/knowledge/v3Release/v3Revisions.js`) accepts a revision of a record's current digest only in two cases:

| Motivation | Requirement | 04a |
| --- | --- | --- |
| Report path (`motivatedBy: <path>`) | The report at the base digest's path is a recorded **rejection**, or a commissioned `-pp` rejection listed in `RECORDED_POST_PUBLICATION_REVIEWS` | The report at `ffd4…` is an **approval**, so the revision fails with `V3_REVISION_REPORT_MISMATCH` |
| `pre_publication_correction` | A `RECORDED_V3_CORRECTIONS` entry with an owner basis, valid only while the AI ledger records **no decision** for the base digest | The ledger records an approval for `ffd4…`, so the revision fails with `V3_REVISION_CORRECTION_BASE_REVIEWED` |

Two other routes exist on paper, and neither is open to an agent:
- **Commission a fresh review of `ffd4…` hoping for a rejection.** This would shop for a verdict on an approved digest, and OD-PP-1 records only owner-commissioned reviews.
- **Write a code-owned correction entry with no owner basis.** This would fabricate an authorization.

**Owner options (none adopted):**
- **K-04A-1.** Commission a post-publication review of `ffd4…` under OD-PP-1, limited to the rights-wording defect. OD-PP-1 already covers released digests. `ffd4…` was released on main before #387 withheld it, so the owner would have to confirm that scope. A recorded rejection then opens the normal REVISIONS-n path.
- **K-04A-2.** Authorize a `V3-CORR-02` correction for `(04a, ffd4…)`. This also requires a reviewed code change, because the current rule that the ledger records no decision would refuse it. The scope is "approved but withheld by a regression gate; the approval never transfers".

Either way, the revision changes only `sourceDisclosureVi`, the new digest gets one genuine fresh review, and 04a is released only if that review approves it.

## 2. Thái Dương × Mệnh and the other unreleased Mệnh stars

The source is `docs/planning/MENH_14_STAR_COVERAGE_2026-11.json` (blocker groups), checked against the D-8 contract §167, which lists the D8-REG unlock list.

**Thái Dương: 0 of 44 units are decision-unblocked.** Every unit carries at least one group other than the adopted D8_REG and D8A:
- D1, D3 or DN (brightness or Tứ Hóa);
- BODY or YB (the `body_palace` and `birth_year_branch` predicates do not exist);
- OPEN or SET (open research);
- D8_ATT or D8_EX (D-8 S3 or local, not adopted).

The nearest units:
- `03` has D8_REG + OPEN;
- `24` has OPEN;
- `04d` has D8_ATT + DN.

**Thiên Đồng.** Apart from 04a, the wave 2e units are not lifted by D8-REG. Their local conventions (`UNCLASSIFIED`) are not among the D8-REG ids. For example, `03a` has D8_REG + UNCLASSIFIED, and `11` is blocked by D-1.

**Thất Sát.** The D8-REG contract lists two unlocks, `04` and `20`. Both fail the same co-live contrary-clause test (R-PP1) that rejected `that_sat:19` under OD-PP-1:

| Unit | Clause (J2) | Contrary clause, live on the same charts | Blocker |
| --- | --- | --- | --- |
| `that_sat:04` | J2:349 加左右昌曲魁鉞會合，位至極品 (favourable, STATUS) | `:05` 落空亡無威力 comes immediately after it in the same sentence. It is unfavourable on the same domain, and it is UNRESOLVED on every chart (RU.MARKER; 空亡 is not adopted). The wave 2b packet records no 04 to 05 relation, although it encodes 05 as an exclusion arm of 10–15. | 空亡 (not adopted); plus a relation successor |
| `that_sat:20` | J2:362 七殺孤星貪宿逢，火陀湊合非為貴，女人得此性不良… (unfavourable, female) | `:09a` 女人入廟加權祿，旺夫益子 (favourable, MARRIAGE). It is live on every female chart, through 入廟 (D-1) and 權祿 (D-3/DSP-65). This is the defect named by the `:19` PP-1 rejection. Its SHOWN_TOGETHER peer `:19` is itself withheld. | D-1, D-3/DSP-65 |

Releasing either unit would show one polarity while a directly attached contrary clause is unresolved on the same chart (OD-INTERP-02). It would also drop an adverse clause (`:04`) or a favourable counter-clause (`:20`). Both stay WITHHELD and unregistered.

## 3. The six OD-PP-1 withdrawals

The six are `P2M3:pha_quan:menh:04a`, `05`, `07`, `12` and `14`, and `M3:menh:that_sat:19`. The detail is in the successor packet `docs/knowledge/research/v3-m3-menh-pp1-successors/README.md`.

Its sweep finds **0 servable charts** for every one of the six. Each successor is research-only and has not been registered in the engine. Each is CONTESTED or UNRESOLVED wherever its condition holds. Adopted D-8a and D8-REG resolve none of the blockers below:

| Record | Remaining blockers (not adopted) |
| --- | --- |
| `pha_quan:04a` | `body_palace` predicate (`:22`); OPENING-BEARING arms; D-1 + 殺 set; R-P1-2 |
| `pha_quan:05` | `body_palace`; OPENING-BEARING; R-P1-2 (DSP-61); D-1 |
| `pha_quan:07` | `body_palace`; OPENING-BEARING; R-P1-2; D-1 (`:08`) |
| `pha_quan:12` | R-P1-2 (J2:381 女命 conflict, CONTESTED on every female chart); D-1; RB-W1A-01 |
| `pha_quan:14` | D-3 (`:21b` 化祿科權); R-P1-2; D-1; RB-W1A-01 |
| `that_sat:19` | D-1 + D-3/DSP-65 (LIVE_PEER `:09a`); RU.MARKER `:05`; `birth_year_branch` |

**OPENING-BEARING** is SCOPE-1 territory. D-8a (D8A-SOLO) settles solo opening scope only. Even if the owner read it as covering these arms, every record keeps at least one other blocker from the table. None is released.

## Limitations

- These are AI readings of committed research. No new sweep was run, and the blocker groups are taken from the committed coverage JSON and the PP1 successor packet.
- The `04` to `05` and `20` to `09a` contrary findings apply the proposed rule R-PP1. R-PP1 has not been ruled on.
- No source is authenticated and no rights are cleared.

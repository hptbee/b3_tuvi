# Thirty supporting stars × twelve palaces: campaign checkpoint

`matrix.json` contains 360 historical-index records, generated from the pinned
Wave 14 census, Wave 7 queue, Batch O and the Wave 4 source retraction. Run
`node docs/engineering/release-preparation/supporting-thirty-campaign/build-matrix.mjs --check`
from the repository root. A cell may have both an existing inert cohort and a
released sibling; these are different units and must not be summed as cells.

The first ten stars are the requested original set. The 20 additional identities
are `loc_ton`, `dia_khong`, `dia_kiep`, `thien_ma`, `thien_hinh`, `thien_dieu`,
`thai_tue`, `tue_pha`, `tuong_quan`, `phuc_binh`, `dao_hoa`, `hong_loan`,
`dau_quan`, `thien_khoc`, `thien_hu`, `dai_hao`, `tieu_hao`, `co_than`,
`qua_tu` and `kiep_sat`. These were selected for interpretive relevance and
existing source leads or explicit research blockers; selection is not a claim
that any particular cell has an admissible, individually applicable passage.

At the pinned baseline, 105 existing prepared cohorts occupy 100 distinct cells;
two additional Batch O authored specimens (`thien_hinh:menh` and `thien_dieu:menh`)
occupy two other cells. Together, these are 107 existing units in 102 distinct
cells; nine cells have a released unit and one has a withheld unit. Both
`dia_kiep:menh` (prepared `:1` plus released `:2`) and `loc_ton:dien_trach`
(prepared `:2/:3/:4` plus registered withheld `:1`, `HOLD_DO_NOT_SUBMIT`) appear
in both sets, so those counts overlap. The two `authoredSpecUnits` are the
existing Batch O Q1b specimens, separate from the 105 `preparedCohortUnits` and
not new work. The matrix does not establish actual serving, current runtime
authority, review approval, source authentication, rights clearance, or
independent source review.

Four older Cô Thần source attributions (`co_than:phu_mau`, `co_than:dien_trach`,
`co_than:tu_tuc`, `co_than:phu_the`) were retracted because the passages
concerned Thất Sát, and `hong_loan:no_boc` was retracted in P0 audit
(`REQUIRES_HUMAN_ADJUDICATION`). The matrix retains the wave-keyed historical
statuses for auditability and marks all five cells as `historicalSourceRetracted`.
Do not resurrect the quarantined interpretations or count the historical
`SOURCE_RESEARCHED` label as valid independent evidence. For Khôi–Việt,
OD-SUP-KV-01 point 2 and the edition-variant restrictions remain in force; the
absence of a prepared candidate is not permission to invent one.

The matrix is a resumable index, not completion of the 360 source investigations.
No new candidate, approval or release is claimed by this checkpoint.

The separate [discovery leads](./source-leads.json) record an unattributed
secondary transcription mentioning Hỏa Tinh and the Hao pair at Tật Ách. The
passages are not verified classical witnesses and are not candidate evidence;
the group attribution, edition and reuse questions remain unresolved. A separate
online edition attributed to 《紫微斗數捷覽》 has individual Hữu Bật, Khôi and
Việt leads and was previously audited as a bibliographic/access lead in the
[Tiệp Lãm lead packet](../jielan-edition-lead-v1/README.md); its claimed source
edition, modern editing and reuse rights require independent verification before
authoring.

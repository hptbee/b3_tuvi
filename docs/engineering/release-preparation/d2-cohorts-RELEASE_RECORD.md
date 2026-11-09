# Decisions-2 palace cohorts (*-d2-cohort): release record

Branch `chinhtinh/decisions-2-cells`, base `feature/chinhtinh`. Seven cohorts (cohort schema /2, `servedUnder`) for 10 READY_PENDING_DECISION units. They are gated on the pinned AI-delegated records `docs/planning/adoption/M3-D3.ai-delegated.json` (MDC-D3/1#L-10) and `P2-SETS.ai-delegated.json` (MDC-P2SETS/1). This PR adopts no decision, and it claims neither source authentication nor rights clearance.

**Publication: all 10 WITHHELD.** The runtime serves a `servedUnder` record only when the capability from `V3_DOMAIN_AUTHORITY_BASE` carries every declared key, and that pin (57eee207) carries neither record. The release audit (`scripts/qa/audit-released.mjs`) also flags a released record with inactive decisions as HIGH. So no approval is recorded in the ledger yet: the six approvals are kept verbatim in `d2-unrecorded-reviews/` and are recorded (digest-bound, unchanged) once both records are on main and `V3_DOMAIN_AUTHORITY_BASE` moves to a commit carrying them. The audit's servedUnder check also reads the M3 shape `adoptionRecordSha256`; the P2 shape `adoptionRecordSha256s` must be supported before these are recorded. `backend/test/p2Decisions2Served.integration.test.mjs` shows, on a simulated main base, that the approved units serve exactly on their engine-cast APPLIES witnesses.

| Unit | Clause | Polarity | Review (fresh Opus subagent, given only bundle.json and policy.md) | Artifact |
| --- | --- | --- | --- | --- |
| `P2:pha_quan:dien_trach:1` | J2:779 | mixed | approved (1 LOW) — agent a68d5d105cfb33842, digest 793b906b… | WITHHELD (approval kept unrecorded) |
| `P2:thien_dong:dien_trach:1` | J2:771 | favourable | approved (2 LOW) — ae2764ff525155151, 085337f1… | WITHHELD (approval kept unrecorded) |
| `P2:thien_tuong:huynh_de:1` | J2:564 | neutral | approved (2 LOW) — ab5adf8a4b65b0442, 2dbf7039… | WITHHELD (approval kept unrecorded) |
| `P2:thien_dong:phu_the:1` | J2:582 | favourable | **rejected** (MEDIUM: the J2:592 Văn Xương 空劫 clause is excluded only at hãm địa) — a9ca1fa20307ac425, 145e7882… | WITHHELD |
| `P2:thai_duong:phuc_duc:1` | J2:792 | favourable | **rejected** (MEDIUM: sourceExplanationVi says the reading stays hidden until the owner adopts the decisions, which is false once served) — ad0e687a80edda7db, a6b1b157… | WITHHELD |
| `P2:thien_phu:phuc_duc:1` | J2:798 | favourable | **rejected** (MEDIUM: opposite-palace prose is not encoded in the primary exclusion; MEDIUM: the same governance sentence and a stray reference to the J2:793 clause in sourceExplanationVi) — aa556906b1ae201ba, 80dea0ef… | WITHHELD |
| `P2:thien_tuong:tai_bach:2` | J2:648 | favourable | approved (1 LOW) — a4b822ac836209e0a, 7062d74a… | WITHHELD (approval kept unrecorded) |
| `P2:thien_tuong:tai_bach:3` | J2:648 (pair with Tử Vi) | favourable | approved (1 LOW) — a16a9bc592a398237, 29a4f17f… | WITHHELD (approval kept unrecorded) |
| `P2:cu_mon:tat_ach:1` | J2:674 | unfavourable | approved (2 LOW) — a7534210dbf83f7aa, d5e2f2f5… | WITHHELD (approval kept unrecorded) |
| `P2:thien_tuong:tu_tuc:1` | J2:618 | favourable | not reviewed | WITHHELD (REGRESSION_PREDICTION) |

**Rounds disclosed:**
- One round per unit.
- The Phu Thê report was first refused as `AI_REPORT_MALFORMED` because the `starId` key was missing. The same reviewer re-emitted it, adding only that key; the decision and content are unchanged.
- The Phu Thê rejection (145e7882…) is recorded in the ledger. The two Phúc Đức rejections (a6b1b157…, 80dea0ef…) were bound to digests that were then superseded: the packet was rebuilt after the 庚-stem witness fix, giving new digests d70bbd1e… and c4acfcb0…. The ledger refuses a decision on a non-current digest, so those two reports are kept in `d2-unrecorded-reviews/`. Their findings are in prose and do not depend on the witness change, so the new digests must be revised (REVISIONS-n) before any new review. The rejected texts must not be re-run unchanged.

**Dropped from the cohort:**
- `P2:thai_duong:phuc_duc:2` (J2:793, the female 會吉星 clause) stays registered (READY_PENDING_DECISION), and its draft stays in `phuc-duc-d2-cohort/build-candidates.mjs` (`DROPPED`).
- Its condition `and(native_sex, star_present, or(吉星…))` has no host_stars-exact solo gate and no co-host, so it fits neither anchor path of `derivePreparedPalaceCohort`.
- A third anchor path for one unit would widen a release-safety invariant, so none was added.

**Withheld by the regression gate:**
- `P2:thien_tuong:tu_tuc:1`'s relationNoticeVi faithfully quotes the J2:604 notice (必然絕祀 "tất nhiên tuyệt tự"; 恐無子), which the prediction filter flags as CERTAIN_WITH_TOPIC. Its cautionVi also pairs "chắc chắn" with con cái / sinh nở.
- Softening the quote would breach OD-INTERP-02. This needs an editorial or filter decision, so it was not reviewed.

**Notes:**
- The Phúc Đức d2 witness search now excludes 庚 charts by the real birth-year (lunar) stem, `normalizedChart.lunar.canName`. It previously used a Gregorian-year approximation. `witness-inputs.json` was regenerated.
- `P2:thien_tuong:tai_bach:3` (the pair with Tử Vi) has no engine-cast witness with 大耗 or 小耗 in Tài Bạch, so the HAO exclusion arm of that pair is untested by a witness.
- The two `opposite_only_tail_star` Tài Bạch witnesses come out APPLIES only under the opposite-palace convention, a decisive convention, and the runtime never serves them (fail closed).

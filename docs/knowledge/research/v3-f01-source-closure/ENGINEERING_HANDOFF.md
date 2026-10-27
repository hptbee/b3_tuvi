# Source-closure engineering handoff

**No default formula change is justified or authorized by this packet.** Baseline implementation: `152576b00b804730fa014783183081bd768598a6`. F-01 remains partial. Engine observations never supply expected values. Q3 source checkpoint `faa6a63` precedes its mapping capture; Q2 checkpoint `23fa836` precedes new output inspection for that work. Q1 checkpoint `1695438` follows inspection of a historical Sprint N observation row, although draft source controls were authored beforehand. Prior results were known; this is not a blinded experiment or a claim that all controls were committed before every observation. Exact consumer artifacts, IDs, pointers and implementation SHA256 pins are in [q6-consumers.json](q6-consumers.json). Source and control revisions are carried by `q1-sources.json`, `q1-controls.json`, `q2-sources.json`, `q2-controls.json` and `q3-sources.json` plus the packet input pins. These are research inputs, not an activated school/default profile.

| Topic | Exact rule/operand and existing calculation | Affected identities and dependencies | Disposition |
| --- | --- | --- | --- |
| Thiên Quý | T1 p12 §8.13: Văn Khúc at day1, reverse to birthday, then “lùi lại một cung”; `calculateTuVi` in `backend/src/engine/tuviRules.mjs`, line205 | `thien_quy`; hour-derived Khúc, lunar day, direction/index convention. T1 retreat meaning remains unresolved; modern forward-count source is a separate profile. | C: more research for T1; B: any profile/default choice. Never resolve ambiguity by matching engine output. |
| Natal month/hour anchors | T1 pp6–7 §§5–6: Dần/month1 forward to effective month; Mệnh counts hour reverse, Thân forward. `resolveAnSaoMonth` and `calculateTuVi`, lines22/65–69 | Physical Mệnh/Thân, function ring, Cục and dependent month/hour/day/year stars; source rule needs a supplied effective-month policy. | A: conditional partial witnesses ready for review. B/C: day15/late-Tý policy authority unresolved. |
| 23:00 date turnover | T1 §4 gives23–01 Tý, not a complete day/year rollover. `hourBranchIndex` in `backend/src/engine/hourBranch.js`; calendar result feeds `calculateTuVi` | Affected birth-year stem/branch at Tết, month/day-driven stars and function anchors. A13-slot external helper index12 is not branch12 or branch0 by implicit conversion. | A: explicit branch and conditional anchor controls. C: full historical operational rollover authority. E: no default patch. |
| Nạp-âm full name | T1 §22 pp241–242 has30 paired labels; keys are sexagenary identities. `NAP_AM_MAP.json` consumed by `calculateTuVi`, lines79–83 | Full birth-name string, element extraction and Bản Mệnh identity must be audited separately; Cục is separately calculated from Mệnh palace stem/branch. Three source identity errors stay ambiguous. | A: source transcription and bounded exact comparison; C: ambiguous identities; B if changing a named tradition. |
| Supporting/Hóa display grades | T1 §§3.17/3.26/3.30 gives bounded Đắc branches; `getStarStatus` reads `starStatus.json` | Eight identities: Xương, Khúc, Lộc Tồn, Thiên Mã, Hóa Lộc/Quyền/Khoa/Kỵ. A branch witness does not define unlisted branches or authorize M/V/Đ/H conversion. | D: display concern; D-1 remains open. D-3 carrier/profile remains independently open. |
| Lưu Hà | T1 p16 §8.31 direct birth-year-stem lookup; `calculateTuVi` `lHMap`, lines240–241 | All effective natal Đinh/Canh/Tân stem charts, not a measured fraction of users. Lunar-year versus Lập Xuân selection and source profile matter. | B: reuse unselected ESC-A1-03 options. C: legacy authority missing. E: no runtime change. |

The engine is one-based Tý1…Hợi12; source controls use zero-based Tý0…Hợi11. An offset or direction error must fail explicitly; do not silently repair a source profile by shifting its result. Natal branch→function mapping follows the whole chart. Matching the branch, Cục or hour alone does not certify compatible input/calendar/profile identity.

Readiness categories: **A** is reviewable research or regression work under a supplied existing convention; **B** needs a source/profile/default owner choice; **C** needs more source evidence; **D** stays display-only and ineligible for interpretation predicates; **E** means no change justified. A does not authorize implementation of unresolved conventions. Codex phuontun retains ownership of engineering and the active P7 runtime, worker, inspector and frontend; no formula-patch instruction is issued.

Exact structured downstream dependencies are bounded as follows:

- **P2:** no exact canonical `thien_quy`/`luu_ha` endpoint in the pinned star-spec artifact. `P2S:van_khuc:phu_mau:1` explicitly requires Khúc grade M; T1 Đắc evidence cannot satisfy it. Tả Phụ/Tài Bạch units use Hóa Kỵ placement as an exclusion/condition, not its display grade. Good/bad-star named sets remain unresolved.
- **P3:** no exact canonical Quý/Lưu Hà endpoint in the pinned formation artifact. `P3-F-PT-T1` explicitly retains unapproved brightness, open aspect and exclusion scope. Boundary changes can alter its host/function geometry while D-1/D-2 remain open.
- **P4:** Phụ Mẫu dossier `unitIds` cites Khúc1/2; Tài Bạch cites Tả1/3/2 and Việt1. Re-evaluate source-unit status and evidence after an authorized chart change, preserving exclusions and unknowns.
- **P5:** `P5-REF001-EVIDENCE` facts `menhElement` and `menhCucRelation` are calculated facts, not independent source oracles. Full-name agreement does not create a nạp-âm meaning unit, certify Cục or authorize relation interpretations.
- **P7:** `P7-T01` reads natal Mệnh branch; `P7-T02` reads `natal.gradeProfile`; `P7-T04-HUA` reads a source-bound natal Hóa carrier and Mệnh/Thân scope. These remain research candidates with their own blockers. The baseline `buildTemporalContext` binds natal revision/convention and profile-evidence digest; preserve those guards and uncertainty. Natal Đẩu Quân, birth-stem Văn Tinh and the word Lưu in Lưu Hà supply no annual operand.

Absence of literal canonical endpoints is not absence of aliases, prose, compound labels, named sets, relation clauses, inherited dossiers or future consumers. No global zero-impact claim is made. Exact grade consumers and source-specific proposed Mệnh–Cục meanings must retain their existing owner/eligibility boundaries.

Future authorized engineering regression requirements:

| Control | Required behavior |
| --- | --- |
| Positive / negative | Reuse independent source-only pairs from Q1/Q2/Q3; distinguish ambiguous alternatives and raw helper policy. Preserve PR238 three changed/seven unchanged stem controls without repeating the packet. |
| Missing operand | Missing day, effective month, hour, stem or identity rejects/returns INPUT_NOT_EVALUABLE at the input gate; never default to a branch, element or profile. |
| Wrong source profile | Reject cross-family/cross-edition claims; a modern forward Quý rule cannot certify T1 reverse-count wording. |
| Wrong calendar profile | Refuse a cross-calendar comparison when lunar operands differ; retain leap/day/year/hour representation and uncertainty. |
| Branch-index inversion | Detect both zero/one-based offset and direction inversion using discriminating anchors; same-branch coincidences are insufficient. |
| Altered source span | Reject a modified literal passage, line bound or source identifier against its pinned witness. |
| Altered hash | Reject altered source/container/control evidence; do not refresh pins to make mutated evidence pass. |
| Incompatible natal/chart revision | Reject stale or mismatched chart/convention identity; no saved-input rewrite, cache reuse or silent recomputation. |

These are required control classes, not a claim that every proposed runtime contract has been implemented or every control executed. [INDEPENDENT_FIXTURES.md](INDEPENDENT_FIXTURES.md), validator output and the independent review delimit actual checks. Preserve frozen PR217/218/234/235/238 and PR237 foundation evidence. No release, public interpretation, ledger, CI, canonical decision or saved chart changes follow from this handoff.

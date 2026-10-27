# Supporting and Hóa grade authority

All eight complete display-grade tables remain **UNSOURCED**. New T1 passages supply partial, branch-specific `Đắc địa` evidence for four identities. They do not authorize the other branches, the full runtime grading scheme, an M/V equivalence, or interpretation predicates. D-1 remains OPEN.

The source-only records and controls were committed at `faa6a63` before the runtime mapping was inspected. Exact excerpts, provenance, hashes and image status are pinned in [q3-sources.json](q3-sources.json); later observations are in [q3-comparison.json](evidence/q3-comparison.json). The source snapshot’s pending-comparison fields describe the earlier checkpoint. T1 is the same modern working-edition family reused by the prior audits, not a new independent historical edition. Rendered PDF pages 39–42 were visually checked; historical authenticity and rights remain unresolved.

| Exact identity | T1 source and exact grade assertion | Runtime comparison at asserted branches | Ref001 displayed grade | Complete-table authority |
| --- | --- | --- | --- | --- |
| `loc_ton` — Lộc Tồn | §3.20 p40: no branch-grade scheme in bounded section | No inferred scheme from praise or benefic identity | Tý M: UNSOURCED | UNSOURCED |
| `hoa_quyen` — Hóa Quyền | §3.24 p40: no branch-grade scheme in bounded section | No inferred scheme from meeting good/bad stars | Tý H: UNSOURCED | UNSOURCED |
| `van_xuong` — Văn Xương | §3.17 p39: “Đắc địa: Thìn, Tuất, Sửu, Mùi, Tỵ, Hợi” | Đ at Thìn/Tuất/Hợi agrees; H at Sửu/Mùi/Tỵ conflicts | Thìn Đ: SOURCE_PROFILE_MATCH, display diagnostic only | UNSOURCED |
| `hoa_loc` — Hóa Lộc | §3.23 p40: no branch-grade scheme in bounded section | Meeting-star prose is not a grade lookup | Mùi B: UNSOURCED | UNSOURCED |
| `van_khuc` — Văn Khúc | §3.17 p39, same paired-star Đắc subset | Đ at Tuất/Mùi agrees; H at Thìn/Sửu/Tỵ/Hợi conflicts | Tuất Đ: SOURCE_PROFILE_MATCH, display diagnostic only | UNSOURCED |
| `hoa_khoa` — Hóa Khoa | §3.25 pp40–41: no branch-grade scheme in bounded section | No M/V grades inferred from favourable prose | Tuất V: UNSOURCED | UNSOURCED |
| `thien_ma` — Thiên Mã | §3.30 p42: “Đắc địa: Tỵ, Dần.” | Both displayed Đ cells agree | Hợi H: UNSOURCED as a grade | UNSOURCED |
| `hoa_ky` — Hóa Kỵ | §3.26 p41: “Đắc địa: Thìn, Tuất, Sửu, Mùi” | All four are displayed H and conflict with this T1 subset | Hợi H: UNSOURCED | UNSOURCED |

The inventory is eight identities × 12 branches = 96 conceptual cells. T1 explicitly grades 18 cells: seven match the current display mark, eleven conflict, and 78 have no grade asserted by this bounded evidence. This is not a coverage percentage approving a global table. Thiên Mã’s runtime row actually contains four entries; omitted branches remain unasserted. The Ref001 observation is reused from the pinned prior independent-placement packet, not newly calculated expected values. Of its eight displayed grades, only Xương/Thìn and Khúc/Tuất acquire a literal T1 display-label witness; the other six remain UNSOURCED.

`Đắc địa` maps to the observed display character `Đ` solely for this literal diagnostic. It does not mean `M` or `V`. Source silence outside a listed subset does not imply H, B, M or V. T1’s separate prose describing Thiên Mã at Hợi as “Cùng Đồ Mã” is preserved in the excerpt; adverse prose does not supply an explicit `Hãm địa` lookup cell. Hóa Kỵ’s generic “Hãm địa thủ Mệnh” discussion does not enumerate every other branch. A source-specific conflict is not proof that an unselected default must be changed.

The source-first positive control is Xương at Thìn → Đắc địa; the negative control is Xương at Dần → no asserted grade. This negative is not an adverse interpretation. The branch-index contract is explicit: source names are canonical branches; runtime table keys are Tý=1 through Hợi=12, whereas prior observations use Tý=0. An inverse-index or swapped-branch lookup must be rejected, not accepted because it happens to land on another graded branch. No calendar input is required by the branch lookup itself; deriving the natal branch remains calendar/profile/revision dependent. Missing branches, wrong source profiles, altered source spans/hashes and incompatible natal revisions cannot certify a grade. Automated guards and mutation controls belong to the packet validator; hand controls remain unchanged in [q3-controls.json](q3-controls.json).

The downstream scan is nonempty. [q6-consumers.json](q6-consumers.json) pins the exact structured artifacts and pointers:

- P2 `P2S:van_khuc:phu_mau:1`, `/units/60/condition/items/2`, explicitly requires M. The new T1 Đ subset cannot authorize it.
- P2 Tả Phù/Tài Bạch units refer to Hóa Kỵ placement in conditions or exclusions. A display grade is not that operand and does not resolve D-3.
- P3 `P3-F-PT-T1` retains `brightness_unapproved`; P4 Phụ Mẫu and Tài Bạch dossiers consume the named P2 units.
- P5 keeps calculated nạp âm facts separate from absent interpretation authority. P7 `P7-T02` requires `natal.gradeProfile`; `P7-T04-HUA` requires a source-bound Hóa Kỵ carrier. Neither becomes usable through this audit.

This bounded inventory does not exhaust aliases, named sets or narrative dependencies. It supports no zero-effect claim. Engineering classification: display-only concern; exact T1 conflicts and any desired named profile require review, and D-1 approval is separately required before brightness predicates become eligible. No default table, owner decision, engine formula or P7 runtime is changed.

# Current palace coverage audit

Baseline `7a0c115d47862c1fe2a228085624fec13f7583ad`, observed 2026-10-28. The current private runtime was executed read-only on Ref001. Its results are ENGINE_CAST observations; independently authored source expectations remain in the frozen P2 packet and the new witness packet. Runtime observations are never used to author source goldens.

The canonical inventory is 119 P2 identities: 79 P2-authored, 39 SPECS-derived and one claim. Current execution corpus membership is broader: 307 entries = 242 legacy entries plus 65 successfully prepared authored entries. The P2 inventory itself is 39 SPECS references plus 80 authored/claim rows, of which 15 are blocked before preparation. Thus 307 is not 119 additional units; legacy overlap and blocked rows must be respected. Those additional legacy entries do not become extra P4 units. The exact 119-row crosswalk, original research expectations, current result, disposition and source locator are in [coverage.authored.json](coverage.authored.json).

| Palace | P2 identities | A | AC | C | E | U | DNA | NE |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| menh | 20 | 0 | 2 | 0 | 0 | 0 | 14 | 4 |
| phu_mau | 11 | 0 | 0 | 0 | 0 | 1 | 6 | 4 |
| phuc_duc | 12 | 1 | 0 | 0 | 0 | 4 | 7 | 0 |
| dien_trach | 7 | 1 | 0 | 0 | 0 | 3 | 3 | 0 |
| quan_loc | 10 | 0 | 1 | 0 | 1 | 4 | 4 | 0 |
| no_boc | 12 | 2 | 1 | 0 | 0 | 0 | 5 | 4 |
| thien_di | 9 | 1 | 1 | 0 | 0 | 2 | 5 | 0 |
| tat_ach | 7 | 2 | 0 | 0 | 1 | 3 | 1 | 0 |
| tai_bach | 4 | 1 | 1 | 0 | 2 | 0 | 0 | 0 |
| tu_tuc | 15 | 0 | 0 | 0 | 0 | 1 | 3 | 11 |
| phu_the | 12 | 0 | 0 | 2 | 0 | 1 | 6 | 3 |
| huynh_de | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

A=APPLIES; AC=APPLIES_UNDER_CONVENTION; C=CONTESTED; E=EXCLUDED; U=UNRESOLVED; DNA=DOES_NOT_APPLY; NE=NOT_EVALUABLE. Totals: 8 A, 6 AC, 2 C, 4 E, 19 U, 54 DNA, 26 NE. Historical P2 expectations were 8 A, 6 AC, 2 C, 4 E, 30 U, 69 DNA. In particular the guarded Thái Dương/Hóa Kỵ operand becomes UNRESOLVED rather than historical DNA. Not-evaluable rows are not successful execution.

| Gap dimension | Exact current evidence | Interpretation / next action |
|---|---|---|
| Existing located source units | 118 exact inherited clauses; one unresolved source clause | This is textual coverage, not a claim that 118 are fully deterministic or authenticated. CSI-v1-thien_phu-menh-16 retains its missing anchor/clause. |
| Existing units with exact clause and no unresolved operands in the compiled disposition | 41 EXECUTABLE | Current-profile execution readiness; conventions and independent release gates still apply. Do not relabel every one as an owner-approved source rule. |
| Executable with unresolved operands | 52 | Can decide through short-circuit/exclusion or remain unresolved. These are not 52 source-complete new candidates. |
| Executable but inapplicable on Ref001 | 58 = 54 DNA + 4 E | Valid negative coverage; absence of applicability says nothing about source availability in other natal charts. |
| Source-located but blocked | 77 exact-clause rows outside EXECUTABLE: 52 operand-dependent + 10 migration + 2 source + 13 domain | Each row carries its disposition and historical blockers. Source-blocked RB-607 pair retains literal text but its cohost/branch combination is unattainable. |
| Missing source meaning | One inherited missing clause; unresearched actual supporting-star/palace meanings; no universal palace verdict | Missing P2 hits are not evidence that the source contains no relevant clause. New source research identifies additional Huynh Đệ/Tài Bạch material. |
| Calculation-only facts | All twelve branch/occupancy/body facts; VCD in both focus palaces | Facts are not interpretations. Full actual star-ID lists are retained in the machine-readable audit. |
| VCD-dependent statements | Both focus palaces: borrowing UNRESOLVED_D5, zero borrowed IDs | Source-scoped J2 Tử Tức borrowing cannot be generalized. No opposite palace stars are copied. |
| Potential editorial candidates | Source-complete candidates in the proposed-units and witness packet | Research candidacy grants neither current registration nor public text nor publication. |

Huynh Đệ at physical Thân is VCD but contains six supporting stars: Tướng Quân, Quốc Ấn, Địa Giải, Phong Cáo, Ân Quang and Trực Phù. It has zero registered P2 units and no interpretation sections. Physical Thân is not the body marker; Ref001 body remains Mệnh. This is a local inventory gap, not an assertion that Huynh Đệ lacks source meaning.

Tài Bạch at Tị is VCD and has nine actual supporting stars: Hỉ Thần, Tả Phù, Thiên Việt, Đường Phù, Thiên Phúc, Bạch Hổ, Địa Không, Địa Kiếp and Phá Toái. Its four registered units are Tả Phù 1/3 EXCLUDED, Tả Phù 2 APPLIES_UNDER_CONVENTION and Thiên Việt 1 APPLIES. Thiên Việt preserves the source wealth-acquisition wording; Tả Phù adverse material remains alongside it. Four units do not justify a generic wealth verdict or a retention/income score.

Current P3 has 25 interaction projections (4 A, 4 AC, 2 C, 10 DNA, 2 U, 2 NE, 1 E) referencing existing P2 identities; these do not add 25 units. Eight scoped formations remain separate: three U and five DNA. The 63-record formation research inventory does not imply 63 executable interpretations. All twelve P4 dossiers preserve `method: NONE`, `publication: WITHHELD`; P5 likewise keeps method NONE and no overall verdict.

The frozen Ref001 evidence matrices are inherited research and remain unchanged: [P2 specifications](../v3-p2-ref001-star-specs/STAR_SPECS.md), [P3 matrix](../v3-p3-ref001-interactions/REF001_MATRIX.md), [P4 reconciliation](../v3-p4-ref001-palace-dossiers/REF001_P4_MATRIX.md), [P5 matrix](../v3-p5-ref001-whole-chart/REF001_MATRIX.md). Fresh calculation does not authenticate the source or independently audit placement.

Reproduction uses existing pure loaders: `loadPalaceDossierRuntime(process.cwd())`, `castApplicabilityChart().handle` and `buildPalaceDossiers(runtime, handle)` from `backend/src/knowledge/semantics/interpretationV3/{palaceDossiers,applicabilityReport}.js`. Dependencies were installed from the existing backend lock with `npm ci --prefix backend --ignore-scripts --no-audit --no-fund --cache /tmp/sprint-z-npm-cache`. No tracked runtime output was regenerated. Source pins in the JSON bind the precise inspected files.

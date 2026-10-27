# Independent reference derivations

All branches are Tý=0…Hợi=11. The anchor is zero steps; inclusive counting “anchor is Tý” adds the birth-year index, not index+1. `derive.mjs` imports no runtime engine, engine observation or external chart implementation. It consumes fixed source-authored parameters. Calendar evidence is a separate test oracle.

Initial35 expectations and three literal hand controls were committed in `e7420914dacef49836aad0eb8525c431cc6abbe4` **before** first engine capture. P3 structural reconciliation identified Hoa Cái/Thiên Không as additional high-impact operands; their source captures/parameters were committed in `d1fdbc2` before expanded37 capture. The initial K1 record remains unchanged; the later addendum records the exact chronology rather than claiming every dependency was known initially. No expected placement was changed to agree with observed engine values.

Let `b` be birth-year branch index, `s` stem index, `h` hour index, `m` regular lunar month, and `mod` wrap to0…11:

| Family | Independently source-derived operation |
|---|---|
| Thái Tuế | start=b; each roster member+i, for both sexes |
| Bác Sĩ | start=literal Lộc Tồn stem table; signed roster index. Sign+ for yang male/yin female, otherwise− |
| Khốc/Hư | `mod(6−b)`, `mod(6+b)` |
| Long/Phượng | `mod(4+b)`, `mod(10−b)` |
| Thai/Cáo | `mod(6+h)`, `mod(2+h)` |
| Tài/Thọ | physical Mệnh=`mod(m+1−h)`, body=`mod(m+1+h)`; each anchor+b |
| Đào/Hoa Cái | Exact source triad tables, not inferred from Thiên Mã |
| Hồng/Hỷ modern | `mod(3−b)`; Hỷ=Hồng+6 |
| Thiên Không | natal Thái Tuế+1, source example fixes forward direction |
| Tràng Sinh modern | Find Cục from literal T1 table at independently derived Mệnh; take modern source's stated start, direction and full stage order |

Missing required operands, invalid ranges, impossible stem/branch parity and unreviewed leap inputs are rejected as INPUT_NOT_EVALUABLE. A missing/unrecognized source profile is SOURCE_AMBIGUOUS, not the engine default. A missing engine observation is NOT_VERIFIED. The calculator does not invent a partial full-ring answer for T1's absent stage or undefined Hồng anchor.

Three literal HAND_DERIVED controls cover111 star placements and36 stage coordinates. They count the source independently of the implementation's loops:

- Ref001 Quý Dậu male, lunar2/18, Ngọ: Mệnh/body Dậu9, Mộc3. Lộc Tồn Tý0; Bác Sĩ reverse. Thái Tuế Dậu9 forward. Modern Tràng Sinh Hợi11 reverse. Both Quan identities happen to occupy Sửu1, so this alone cannot detect identity swapping.
- K-SI Tân Tị female, lunar7/23, Tý00:00: Mệnh/body Thân8, Hỏa6. Lộc Tồn Dậu9; Bác Sĩ forward. Quan Phủ at Thân8 versus Quan Phù at Dậu9: actual distinct identity control. Thai Phụ Ngọ6, Phong Cáo Dần2; Thiên Tài/Thọ Sửu1.
- K-BING Bính Tý female, lunar2/23, Mão: Mệnh Tý0/body Ngọ6, Thổ5. Lộc Tồn Tị5; Bác Sĩ and stages reverse. Thiên Tài Tý0 versus Thiên Thọ Ngọ6 checks separate body and natal anchors.

The 20 real inputs cover all12 year branches,10 stems,12 hour indices, all5 Cục values and all4 sex/polarity classes. Additional exhaustive source-parameter tests cover all months/hours and all Cục-table cells; these are SYNTHETIC_MUTATION/parameter tests, not added real charts. Engine and external snapshots remain on the observed side.

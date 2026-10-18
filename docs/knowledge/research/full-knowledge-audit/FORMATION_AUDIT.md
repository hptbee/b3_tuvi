# Formation audit

Scope: all 63 formations in `docs/knowledge/combination-research.json`. Section 2 covers the 39 recorded as `PASSAGE_NOT_LOCATED`. Section 3 covers new variant notes for the 24 already decided.

Machine-readable evidence: [formation-evidence-supplement.json](formation-evidence-supplement.json). Nothing in `combination-research.json`, `decisions/` or the runtime changes; Codex decides what to integrate ([CODEX_ENGINEERING_HANDOFF.md](CODEX_ENGINEERING_HANDOFF.md) H-02).

## 1. Result

| Measure | Count |
| --- | ---: |
| Formations with `PASSAGE_NOT_LOCATED` at baseline | 39 |
| Now with at least one located passage | **33** |
| …of which not dependent-only: a T1 or W2 passage that defines the formation or is the nearest related one | 23 |
| …of which the defining passage is in V1 only (dependent text) | 10 |
| Still no passage in T1, V1 or W2 juan 2 | 6 |

| Audit class | Count |
| --- | ---: |
| DEPENDENT_SOURCE_ONLY | 10 |
| NO_DIRECT_PASSAGE | 6 |
| PARTIAL_SOURCE_DEFINITION | 5 |
| SOURCE_VARIANT | 5 |
| EXACT_SOURCE_DEFINITION | 4 |
| NAME_OR_ALIAS_AMBIGUITY | 4 |
| UNVERIFIED_FORMATION_IDENTITY | 3 |
| CONTRADICTORY_DEFINITIONS | 1 |
| CONDITION_AMBIGUITY | 1 |

| Gap classification | Count |
| --- | ---: |
| COMPLETE_NOW | 17 |
| CODEX_HANDOFF | 8 |
| EXPERT_VERIFICATION_REQUIRED | 8 |
| RESEARCH_FURTHER | 6 |

`DEPENDENT_SOURCE_ONLY` applies where the only defining passage is in V1, a dependent translation. Those entries also carry a content class describing what the passage says. The supplement marks every V1 passage `evidenceLevel: DEPENDENT_TEXT`.

Why so many passages were missed before: the earlier search covered only the extracted T1 Phú Giải spans. The definitions sit in the T1 Phân Cục catalogue (§19, p.229–233), other Phú Giải pages, and V1's numbered phú list (p.152–162) and Cách Cục list (p.141–143).

**Meaning of COMPLETE_NOW / PASSAGE_LOCATED here:** the locating step is complete. It does not mean the formation matches the runtime or that its identity is settled. All 33 located entries have runtime differences listed for Codex, and the 16 classified CODEX_HANDOFF or EXPERT_VERIFICATION_REQUIRED also have open name, identity or source-condition questions.

Located does not mean settled. Most located formations differ from the runtime formula in at least one condition (palace, relation, exclusion or extra star). Every difference is listed below for Codex. None is a correction of the runtime by this packet.

## 2. The 39 formations

| ID | Formation | Audit class | Content class | Next step | Witnesses (locators) |
| --- | --- | --- | --- | --- | --- |
| combo_02 | Tử Phủ Vũ Tướng | PARTIAL_SOURCE_DEFINITION |  | CODEX_HANDOFF | T1 p.227 §17.4 "Phi thường cách"; T1 p.251 §2.4.2 |
| combo_04 | Sát Phá Tham | PARTIAL_SOURCE_DEFINITION |  | CODEX_HANDOFF | T1 p.227 §17.4; T1 p.97; V1 p.57; p.114 |
| combo_08 | Dương Lương Xương Lộc | NO_DIRECT_PASSAGE |  | RESEARCH_FURTHER | — |
| combo_10 | Nhật Chiếu Lôi Môn | SOURCE_VARIANT |  | COMPLETE_NOW | T1 p.70 Phú giải; T1 p.230 §19.2.10; V1 p.154 no.39; V1 p.26 |
| combo_13 | Hỏa Tham | CONTRADICTORY_DEFINITIONS |  | EXPERT_VERIFICATION_REQUIRED | T1 p.230 §19.2.9; T1 p.84; V1 p.142 Quí cách |
| combo_14 | Linh Tham | PARTIAL_SOURCE_DEFINITION |  | COMPLETE_NOW | T1 p.84 Phú giải; V1 p.153 no.29; p.52; p.165 no.57 |
| combo_15 | Thạch Trung Ẩn Ngọc | EXACT_SOURCE_DEFINITION |  | COMPLETE_NOW | W2 derived-juan2.txt, 巨門 star prose; T1 p.90 Phú giải; V1 p.123 |
| combo_16 | Tam Kỳ Gia Hội | NAME_OR_ALIAS_AMBIGUITY |  | COMPLETE_NOW | T1 p.120 Phú giải; T1 p.231 §19.2.23 |
| combo_17 | Song Lộc Triều Viên | NAME_OR_ALIAS_AMBIGUITY |  | CODEX_HANDOFF | T1 p.107; T1 p.107–108; V1 p.47 |
| combo_20 | Hùng Tú Triều Viên | SOURCE_VARIANT |  | EXPERT_VERIFICATION_REQUIRED | V1 p.29; T1 p.61 |
| combo_21 | Linh Xương Đà Vũ | DEPENDENT_SOURCE_ONLY | PARTIAL_SOURCE_DEFINITION | COMPLETE_NOW | V1 p.155 no.58 |
| combo_22 | Hình Kỵ Giáp Ấn | CONDITION_AMBIGUITY |  | EXPERT_VERIFICATION_REQUIRED | T1 p.56; T1 p.111; p.230–231 §19.2.18; V1 p.142 |
| combo_23 | Mệnh Lý Phùng Không | DEPENDENT_SOURCE_ONLY | CONDITION_AMBIGUITY | EXPERT_VERIFICATION_REQUIRED | V1 p.156 no.60 |
| combo_24 | Kình Đà Hiệp Kỵ | EXACT_SOURCE_DEFINITION |  | COMPLETE_NOW | T1 p.112 Phú giải |
| combo_29 | Phong Lưu Thái Trượng | DEPENDENT_SOURCE_ONLY | CONTRADICTORY_DEFINITIONS | EXPERT_VERIFICATION_REQUIRED | V1 p.33; V1 p.159 no.98 |
| combo_30 | Nhật Nguyệt Tàng Huy | SOURCE_VARIANT |  | EXPERT_VERIFICATION_REQUIRED | V1 p.143 Bần tiện cách; T1 p.232 §19.3.4 |
| combo_31 | Bán Không Chiết Xỉ | NAME_OR_ALIAS_AMBIGUITY |  | CODEX_HANDOFF | T1 p.116 Phú giải |
| combo_35 | Thiên Ất Củng Mệnh | UNVERIFIED_FORMATION_IDENTITY |  | EXPERT_VERIFICATION_REQUIRED | T1 p.231 §19.2.21; V1 p.142 |
| combo_37 | Văn Tinh Củng Mệnh | SOURCE_VARIANT |  | COMPLETE_NOW | T1 p.104 Phú giải; T1 p.231 §19.2.22 |
| combo_39 | Thọ Tinh Nhập Miếu | DEPENDENT_SOURCE_ONLY | SOURCE_VARIANT | EXPERT_VERIFICATION_REQUIRED | V1 p.70 "Nam Mệnh Thiên Lương ca"; T1 p.38 §3.12 |
| combo_40 | Anh Tinh Nhập Miếu | DEPENDENT_SOURCE_ONLY | NAME_OR_ALIAS_AMBIGUITY | COMPLETE_NOW | V1 p.40; V1 p.114 "Phá Quân nữ mệnh ca" |
| combo_42 | Tài Ấn Giao Trì | UNVERIFIED_FORMATION_IDENTITY |  | CODEX_HANDOFF | T1 p.231 §19.2.27; V1 p.142 |
| combo_43 | Giáp Đệ Đăng Khoa | DEPENDENT_SOURCE_ONLY | NAME_OR_ALIAS_AMBIGUITY | COMPLETE_NOW | V1 p.49; V1 p.153 no.28 |
| combo_44 | Đế Ngộ Hung Đồ | DEPENDENT_SOURCE_ONLY | PARTIAL_SOURCE_DEFINITION | COMPLETE_NOW | V1 p.159 no.100 |
| combo_45 | Nhật Nguyệt Tật Ách | NO_DIRECT_PASSAGE |  | RESEARCH_FURTHER | — |
| combo_46 | Khúc Ám Đồng Cung | NO_DIRECT_PASSAGE |  | RESEARCH_FURTHER | — |
| combo_47 | Thiên Cơ Tỵ Hợi | NO_DIRECT_PASSAGE |  | RESEARCH_FURTHER | — |
| combo_49 | Cự Phùng Tứ Sát | EXACT_SOURCE_DEFINITION |  | COMPLETE_NOW | T1 p.89 Phú giải; V1 p.34 |
| combo_50 | Lộ Bàng Mai Thi | PARTIAL_SOURCE_DEFINITION |  | COMPLETE_NOW | T1 p.97 Phú giải; V1 p.39; p.152 |
| combo_51 | Hoa Cái Cư Phu Thê | NO_DIRECT_PASSAGE |  | RESEARCH_FURTHER | — |
| combo_52 | Lưỡng Trùng Thiên Mã | UNVERIFIED_FORMATION_IDENTITY |  | CODEX_HANDOFF | T1 p.232 §19.3.7 (→ §19.3.6); V1 p.143 |
| combo_53 | Cát Xứ Tàng Hung | NO_DIRECT_PASSAGE |  | RESEARCH_FURTHER | — |
| combo_56 | Chúng Thủy Triều Đông | PARTIAL_SOURCE_DEFINITION |  | CODEX_HANDOFF | T1 p.123 Phú giải; V1 p.58; p.158 no.89 |
| combo_57 | Không Kiếp Giáp Mệnh | DEPENDENT_SOURCE_ONLY | EXACT_SOURCE_DEFINITION | COMPLETE_NOW | V1 p.155 no.46 |
| combo_58 | Kình Đà Giáp Mệnh | DEPENDENT_SOURCE_ONLY | EXACT_SOURCE_DEFINITION | COMPLETE_NOW | V1 p.162 "Phú nôm cốt tủy" no.1 |
| combo_60 | Cơ Cự Đồng Lâm | NAME_OR_ALIAS_AMBIGUITY |  | COMPLETE_NOW | T1 p.230 §19.2.7; T1 p.88; V1 p.85; p.129 |
| combo_61 | Thủy Trừng Quế Ngạc | EXACT_SOURCE_DEFINITION |  | COMPLETE_NOW | T1 p.80 Phú giải; V1 p.158 no.91 |
| combo_62 | Đồng Lương Tỵ Hợi | DEPENDENT_SOURCE_ONLY | PARTIAL_SOURCE_DEFINITION | CODEX_HANDOFF | V1 p.38; p.113; p.164 no.43 |
| combo_63 | Mệnh VCD Đắc Tam Không | SOURCE_VARIANT |  | COMPLETE_NOW | T1 p.119 Phú giải; V1 p.151 |

### Findings

<a id="combo_02"></a>**combo_02 Tử Phủ Vũ Tướng**: PARTIAL_SOURCE_DEFINITION. Runtime: Tử, Phủ, Vũ, Tướng hội chiếu ở Mệnh–Tài–Quan.
- T1 p.227 §17.4 "Phi thường cách": "Mệnh: Tử, Phủ, Vũ, Tướng hội hợp" (one half of a combined Mệnh/Thân "phi thường cách"; all four stars miếu/vượng/đắc)
- T1 p.251 §2.4.2: "Mệnh có Tử, Phủ, Vũ, Tướng hội hợp" (used inside worked historical examples, not defined as a standalone cách)
- The four-star group is attested in T1 only as part of a Mệnh/Thân pair with brightness conditions. The standalone name and the runtime's missing brightness condition are not attested.

<a id="combo_04"></a>**combo_04 Sát Phá Tham**: PARTIAL_SOURCE_DEFINITION. Runtime: Sát, Phá, Tham hội chiếu tam hợp.
- T1 p.227 §17.4: "Thân: Sát, Phá, Liêm, Tham hội hợp" (paired with combo_02 in "phi thường cách"; T1 includes Liêm)
- T1 p.97: "Sát, Phá, Tham tại Nữ Mệnh nhi ngộ Văn Xương" (a women's-chart phú with an extra condition)
- V1 p.57; p.114: "Sát Phá Tham tối kị Triệt Tuần" (used as a known group in commentary and verse)
- The three-star group is used as a known unit, but no source defines it as a formation with a result. Structurally Sát, Phá and Tham always stand in one tam hợp. Requiring all three in Mệnh's tam hợp is therefore redundant: any one of them there implies the other two. It is not always true; it holds in about a quarter of charts.

<a id="combo_08"></a>**combo_08 Dương Lương Xương Lộc**: NO_DIRECT_PASSAGE. Runtime: Dương, Lương, Xương, Lộc hội tụ tại Mão.
- No passage in T1, V1 or W2 (juan 2). V1 p.41 has a Văn Xương verse ending "Truyền lô đệ nhất danh" without the four-star definition. The Chinese 陽梁昌祿 lists sit outside juan 2.

<a id="combo_10"></a>**combo_10 Nhật Chiếu Lôi Môn**: SOURCE_VARIANT. Runtime: Thái Dương tọa Mệnh tại Mão.
- T1 p.70 Phú giải: "Nhật xuất Lôi môn, phú qúy vinh hoa" (Mệnh at Mão with Thái Dương; Mão = quẻ Chấn (thunder))
- T1 p.230 §19.2.10: "Nhật Xuất Phù Tang" (same placement under a different name)
- V1 p.154 no.39: "Nhật chiếu lôi môn phú quí vinh hoa" (Thái Dương at Mão with Xương Khúc / Khôi Việt in tam phương; suits Canh, Tân, Ất)
- V1 p.26: "Nhật chiếu lôi môn, Tí Thìn, Mão địa, trú sinh nhân" (a branch list and day-birth condition)
- Located. The T1 core condition (Thái Dương at Mão, Mệnh) matches the runtime. The name varies (xuất/chiếu; also "Nhật Xuất Phù Tang" in §19.2.10). V1 adds conditions (tam phương stars; day birth; a different branch list on p.26) that the runtime does not model.

<a id="combo_13"></a>**combo_13 Hỏa Tham**: CONTRADICTORY_DEFINITIONS. Runtime: Tham Lang với Hỏa Tinh đắc địa, đồng cung hoặc hội chiếu.
- T1 p.230 §19.2.9: "Tham Hỏa Tương phùng" (Mệnh or Quan Lộc at Tứ Mộ, Tham thủ with Hỏa đồng cung; §19.5 exempts it from Sát-tinh reduction)
- T1 p.84: "Tham miếu/vượng tọa thủ, gặp Hỏa đồng cung" (gloss of the phú line preceding "Tham, Linh tịnh thủ")
- V1 p.142 Quí cách: "Tham Hỏa tương phùng" (Tham Lang miếu, thủ Mệnh tại cung Mão)
- Located under the name "Tham Hỏa tương phùng". T1 places it at Tứ Mộ and V1 at Mão. The runtime has no palace condition and allows hội chiếu, which neither source states.

<a id="combo_14"></a>**combo_14 Linh Tham**: PARTIAL_SOURCE_DEFINITION. Runtime: Tham Lang với Linh Tinh đắc địa, đồng cung hoặc hội chiếu.
- T1 p.84 Phú giải: "Tham, Linh tịnh thủ, tướng tướng chi danh" (Tham miếu/vượng with Linh đồng cung; military distinction)
- V1 p.153 no.29; p.52; p.165 no.57: "Tham Linh tịnh thủ tướng tướng chi danh" (same phú; V1's explanation of no.29 places it at Tứ Mộ (Tham Lang, Linh Tinh đồng cung); p.52 Hỏa-hãm verse "Tham Linh củng hội"; p.165 Tứ Mộ verse "Hỏa Linh Tham Vũ")
- Located. The sources state đồng cung (tịnh thủ) with Tham miếu/vượng, and V1's explanation adds Tứ Mộ. The runtime also accepts hội chiếu, has no palace condition, and puts "đắc địa" on the pair, not on Tham alone.

<a id="combo_15"></a>**combo_15 Thạch Trung Ẩn Ngọc**: EXACT_SOURCE_DEFINITION. Runtime: Cự Môn tọa Mệnh Tý/Ngọ + Hóa Lộc (bắt buộc).
- W2 derived-juan2.txt, 巨門 star prose: "身命居子午宮為石中隱玉格，更會科權祿" (Cự at Tý/Ngọ is the cách; Khoa/Quyền/Lộc are an added blessing)
- T1 p.90 Phú giải: "Cự Môn Tý, Ngọ, Khoa, Quyền Lộc, thạch trung ẩn ngọc" (Cự at Tý/Ngọ meeting Khoa/Quyền/Lộc)
- V1 p.123: "Tí Ngọ Cự Môn thạch trung ẩn ngọc" (quoted as an example phú)
- Located in the Quanshu witness (W2) and in T1/V1. W2 defines the cách by Cự Môn at Tý/Ngọ alone and treats 科權祿 as an addition. The runtime makes Hóa Lộc mandatory, which is stricter than W2 and closer to the T1 phú.

<a id="combo_16"></a>**combo_16 Tam Kỳ Gia Hội**: NAME_OR_ALIAS_AMBIGUITY. Runtime: Khoa, Quyền, Lộc hội chiếu Mệnh.
- T1 p.120 Phú giải: "Tam Kỳ giao hội, mạc ngộ Kỵ, Kình" (Khoa, Quyền, Lộc hội hợp at Mệnh; Kỵ/Kình spoil it)
- T1 p.231 §19.2.23: "Khoa Quyền Lộc Củng" (same three transformations hội chiếu at Mệnh/Quan Lộc)
- Located. The condition matches; T1 writes "giao hội", not "gia hội", and §19.2.23 gives a second name. The source exclusion (Kỵ, Kình) is not modelled.

<a id="combo_17"></a>**combo_17 Song Lộc Triều Viên**: NAME_OR_ALIAS_AMBIGUITY. Runtime: Hóa Lộc và Lộc Tồn hội chiếu Mệnh.
- T1 p.107: "Song Lộc thủ Mệnh, Lã Hậu chuyên quyền" (Lộc Tồn and Hóa Lộc đồng cung at Mệnh)
- T1 p.107–108: "Song Lộc trùng phùng, chung thân phú qúy" (second phú on the same pair)
- V1 p.47: "Song lộc trùng phùng chung thân phú quí" (Thân/Mệnh with Lộc Tồn plus Hóa Lộc)
- The pair is attested, but as thủ Mệnh / trùng phùng. The name "triều viên" and the runtime's hội chiếu condition are not attested.

<a id="combo_20"></a>**combo_20 Hùng Tú Triều Viên**: SOURCE_VARIANT. Runtime: Liêm Trinh tọa Mệnh tại Dần/Thân.
- V1 p.29: "Liêm Trinh Thân Dần cung vô sát, phú quí thanh dương" (heading reads Thân Dần, but V1's own gloss directly after it says "ở cung Thân cung Mùi")
- T1 p.61: "Liêm Trinh Thân, Mùi cung vô Sát" (the same phú with Mùi instead of Dần)
- The name "Hùng Tú Triều Viên" is not attested in T1, V1 or W2. The nearest phú is internally inconsistent in V1: its heading says Thân Dần, its gloss says Thân Mùi. The V1 gloss agrees with T1 (Thân, Mùi). The runtime's Dần/Thân matches only the V1 heading, and it has no "vô sát" exclusion.

<a id="combo_21"></a>**combo_21 Linh Xương Đà Vũ**: DEPENDENT_SOURCE_ONLY (content: PARTIAL_SOURCE_DEFINITION). Runtime: Linh, Xương, Đà, Vũ hội tụ tại Mệnh hoặc Hạn.
- V1 p.155 no.58: "Linh, Xương, La Vũ hạn chí đầu hà" (a hạn (period) reaching Linh, Xương, Đà La, Vũ Khúc)
- Located in V1 only, with "La" for Đà La. The source scopes it to hạn; the runtime also applies it to Mệnh.

<a id="combo_22"></a>**combo_22 Hình Kỵ Giáp Ấn**: CONDITION_AMBIGUITY. Runtime: Thiên Tướng ở Mệnh bị Kình (hoặc Thiên Hình) và Hóa Kỵ giáp.
- T1 p.56: "Tử Vi cư Ngọ, vô Hình Kỵ" (in this T1 gloss Hình = Kình and Kỵ = Đà (not Hóa Kỵ))
- T1 p.111; p.230–231 §19.2.18: "Kình, Tù, Giáp, Ấn / Hình Tù Giáp Ấn" (the attested flank formation is Hình (Kình in T1) + Tù (Liêm))
- V1 p.142: "Hình tù hiệp ấn" (V1 glosses Hình here as Thiên Hình)
- No defining passage for this name, and the meaning of "Hình" and "Kỵ" is unsettled. T1 p.56 glosses "Hình Kỵ" in a different phú as Kình and Đà. V1 p.142 glosses Hình in "Hình tù hiệp ấn" as Thiên Hình. No source supports either the runtime reading (Kình or Thiên Hình, plus Hóa Kỵ) or an alternative for this formation.

<a id="combo_23"></a>**combo_23 Mệnh Lý Phùng Không**: DEPENDENT_SOURCE_ONLY (content: CONDITION_AMBIGUITY). Runtime: Địa Không/Tuần/Triệt ở Mệnh, Địa Kiếp ở Thân (hoặc ngược lại).
- V1 p.156 no.60: "Không lý phùng Không bất phiêu lưu tức chủ tật khổ" (Mệnh vô chính diệu meeting Kiếp/Không/Tuần/Triệt)
- The only near passage (V1) requires Mệnh vô chính diệu and gives no Mệnh/Thân split. The runtime split is not attested.

<a id="combo_24"></a>**combo_24 Kình Đà Hiệp Kỵ**: EXACT_SOURCE_DEFINITION. Runtime: Mệnh có Hóa Kỵ, bị Kình và Đà giáp.
- T1 p.112 Phú giải: "Dương, Đà giáp Kỵ vi bại cục" (Kỵ thủ Mệnh flanked by Kình and Đà)
- Located; the condition matches. Structurally, a Kình–Đà flank means Lộc Tồn sits in the flanked palace, so this is "Lộc Tồn and Hóa Kỵ in Mệnh" (TERMINOLOGY_STANDARD §4).

<a id="combo_29"></a>**combo_29 Phong Lưu Thái Trượng**: DEPENDENT_SOURCE_ONLY (content: CONTRADICTORY_DEFINITIONS). Runtime: Tham Lang + Đà La đồng cung tại Dần hoặc Thân.
- V1 p.33: "Tham Lang, Đà La tại Dần cung hiệu viết phong lưu thái trượng" (Dần only)
- V1 p.159 no.98: "Hình ngộ Tham Lang hiệu viết phong lưu thái trượng" (V1 glosses Hình as Kình Dương at Dần; Đà "also, weaker")
- Two V1 renderings disagree: Đà La at Dần, or Hình glossed as Kình Dương at Dần. Kình never falls at Dần under the standard Lộc Tồn table, so the second gloss is structurally impossible as written. The runtime adds Thân, which neither passage states.

<a id="combo_30"></a>**combo_30 Nhật Nguyệt Tàng Huy**: SOURCE_VARIANT. Runtime: Thái Dương, Thái Âm đều hãm địa.
- V1 p.143 Bần tiện cách: "Nhật Nguyệt tàng huy" (Âm and Dương hãm địa meeting Cự Môn)
- T1 p.232 §19.3.4: "Nhật Nguyệt Tàng Hung" (Nhật/Nguyệt mờ ám thủ, chiếu or giáp Mệnh; one of the same eight bần tiện items that V1 lists)
- Located. V1 requires Cự Môn. T1 has the parallel item as "Tàng Hung", with no Cự Môn and with thủ/chiếu/giáp scope. Whether "Hung" is a variant or an error for "Huy" is not decidable here. The runtime has neither Cự Môn nor Mệnh scope.

<a id="combo_31"></a>**combo_31 Bán Không Chiết Xỉ**: NAME_OR_ALIAS_AMBIGUITY. Runtime: Sát/Tướng… ngộ Không, Kiếp ở Mệnh hoặc Hạn.
- T1 p.116 Phú giải: "Sinh sử Kiếp, Không do như bán thiên chiết sí" (Kiếp, Không hãm thủ Mệnh at Tứ Sinh: a bird breaking its wing mid-sky)
- The nearest passage is "bán thiên chiết sí" (翅, wing), not "chiết xỉ" (tooth). It concerns Kiếp and Không themselves at Tứ Sinh; Sát/Tướng do not appear. The runtime name looks like a corrupted form, and its condition is not attested.

<a id="combo_35"></a>**combo_35 Thiên Ất Củng Mệnh**: UNVERIFIED_FORMATION_IDENTITY. Runtime: Khôi, Việt tọa thủ hoặc xung chiếu Mệnh.
- T1 p.231 §19.2.21: "Tọa Qúy Hưởng Qúy" (Khôi thủ with Việt chiếu, or the reverse)
- V1 p.142: "Tọa quí hướng quí" (Khôi/Việt chiếu Mệnh)
- T1 §3.18 confirms that Thiên Ất qúy nhân means Khôi/Việt, but no source names a formation "Thiên Ất Củng Mệnh". The attested Khôi–Việt formation is "Tọa Quý Hướng Quý". Equating the two names needs a source; this audit does not merge them.

<a id="combo_37"></a>**combo_37 Văn Tinh Củng Mệnh**: SOURCE_VARIANT. Runtime: Xương, Khúc, Hóa Khoa hội tụ tại Mệnh.
- T1 p.104 Phú giải: "Văn tinh củng chiếu Giả Nghị niên thiếu đăng khoa" (Xương, Khúc, Khôi, Việt hội chiếu)
- T1 p.231 §19.2.22: "Văn Tinh Ám Củng" (Xương thủ with Khúc chiếu or the reverse; Khôi/Việt/Tuế improve it)
- Located under two names. Neither passage includes Hóa Khoa, which the runtime requires.

<a id="combo_39"></a>**combo_39 Thọ Tinh Nhập Miếu**: DEPENDENT_SOURCE_ONLY (content: SOURCE_VARIANT). Runtime: Thiên Lương đắc địa tọa Mệnh tại Ngọ.
- V1 p.70 "Nam Mệnh Thiên Lương ca": "Thiên Lương tinh tú thọ tinh phùng … Tí Ngọ Dần Thân vi nhập miếu" (nhập miếu at Tí, Ngọ, Dần, Thân)
- T1 p.38 §3.12: "Thiên Lương (… Thọ tinh …)" (epithet only: Thọ tinh = Thiên Lương)
- The epithet is attested. The only "nhập miếu" verse lists four branches; the runtime uses Ngọ only.

<a id="combo_40"></a>**combo_40 Anh Tinh Nhập Miếu**: DEPENDENT_SOURCE_ONLY (content: NAME_OR_ALIAS_AMBIGUITY). Runtime: Phá Quân đắc địa tọa thủ tại Tý/Ngọ.
- V1 p.40: "Phá Quân Tí Ngọ cung, vô sát quan tư thanh hiển" (Phá at Tí/Ngọ without sát)
- V1 p.114 "Phá Quân nữ mệnh ca": "Phá Quân Tí Ngọ vi nhập miếu" (nhập miếu at Tí/Ngọ)
- The condition (Phá Quân at Tí/Ngọ, nhập miếu) is located in V1. The epithet "Anh tinh" for Phá Quân is not attested in T1 or V1, and the "vô sát" exclusion is not modelled.

<a id="combo_42"></a>**combo_42 Tài Ấn Giao Trì**: UNVERIFIED_FORMATION_IDENTITY. Runtime: Vũ Khúc + Thiên Tướng đồng cung tại Dần/Thân.
- T1 p.231 §19.2.27: "Tài Ấn Giáp Lộc" (Lộc thủ Mệnh/Quan with Vũ (Tài) and Tướng (Ấn) flanking)
- V1 p.142: "Tài ấn hiệp lộc" (Lộc thủ Mệnh with Thiên Lương and Thiên Tướng hội hiệp)
- Only a different formation ("Tài Ấn giáp/hiệp Lộc", a flank of Lộc) is attested, and T1 and V1 disagree on its flanking pair. No source defines "Giao Trì" as Vũ + Tướng đồng cung.

<a id="combo_43"></a>**combo_43 Giáp Đệ Đăng Khoa**: DEPENDENT_SOURCE_ONLY (content: NAME_OR_ALIAS_AMBIGUITY). Runtime: Hóa Khoa ở Mệnh, Hóa Quyền tam hợp chiếu.
- V1 p.49: "Khoa Mệnh, quyền triều đăng dung giáp đệ" (Hóa Khoa at Mệnh with Hóa Quyền chiếu)
- V1 p.153 no.28: "Thiên Lộc Thiên Mã kinh nhân giáp đệ" (a different giáp đệ phú (Lộc Tồn + Mã))
- The runtime condition matches V1 p.49, phrased as "đăng dung giáp đệ", not as a named formation. A second giáp đệ phú with different stars exists.

<a id="combo_44"></a>**combo_44 Đế Ngộ Hung Đồ**: DEPENDENT_SOURCE_ONLY (content: PARTIAL_SOURCE_DEFINITION). Runtime: Tử Vi tọa Mệnh gặp nhiều sát (Kình, Hỏa…).
- V1 p.159 no.100: "Đế ngộ hung đồ tuy cát diệc vô đạo" (Tử Vi with Khoa/Quyền/Lộc and Kình/Đà/Kỵ/Kiếp)
- Located in V1. The source pairs Khoa/Quyền/Lộc with the adverse stars. The runtime requires Kình and Hỏa, while V1 lists Kình, Đà, Kỵ, Kiếp.

<a id="combo_45"></a>**combo_45 Nhật Nguyệt Tật Ách**: NO_DIRECT_PASSAGE. Runtime: Nhật, Nguyệt ở Tật Ách gặp Kỵ, sát.
- No passage. The 疾厄 entries for 太陽/太陰 in W1/W2 describe eye illness but do not define a formation.

<a id="combo_46"></a>**combo_46 Khúc Ám Đồng Cung**: NO_DIRECT_PASSAGE. Runtime: Văn Khúc + Cự Môn đồng cung/hội chiếu.
- No passage for this name or pair in T1, V1 or W2 juan 2.

<a id="combo_47"></a>**combo_47 Thiên Cơ Tỵ Hợi**: NO_DIRECT_PASSAGE. Runtime: Thiên Cơ hãm tọa Mệnh Tỵ/Hợi ngộ sát.
- No formation passage. Thiên Cơ brightness tables exist (dispute B4D08) but do not name a formation.

<a id="combo_49"></a>**combo_49 Cự Phùng Tứ Sát**: EXACT_SOURCE_DEFINITION. Runtime: Cự Môn cư Mệnh + Kình, Đà, Hỏa, Linh.
- T1 p.89 Phú giải: "Cự Môn, Tứ Sát hãm nhi hung" (Cự thủ Mệnh meeting Kình, Đà, Hỏa, Linh hội hợp)
- V1 p.34: "Cự Môn tứ sát hãm nhi hung" (the same phú)
- Located. The source gives a hãm condition (read either as Cự hãm or as "becomes adverse"), which the runtime omits. The runtime position "Giáp" is not in the source; the source says hội hợp.

<a id="combo_50"></a>**combo_50 Lộ Bàng Mai Thi**: PARTIAL_SOURCE_DEFINITION. Runtime: Liêm + Sát đồng cung Sửu/Mùi gặp Hóa Kỵ, Kình Đà.
- T1 p.97 Phú giải: "Thất Sát, Liêm Trinh đồng vị, lộ thượng mai thi" (Mệnh at Sửu/Mùi with Sát and Liêm đồng cung)
- V1 p.39; p.152: "Thất Sát, Liêm Trinh đồng vị lộ thượng mai thi" (the same phú, with a Vietnamese verse naming Sửu Mùi)
- Located as "lộ thượng mai thi" (not "lộ bàng"). The source condition is Liêm + Sát at Sửu/Mùi; the runtime's added Hóa Kỵ / Kình Đà are not in these passages.

<a id="combo_51"></a>**combo_51 Hoa Cái Cư Phu Thê**: NO_DIRECT_PASSAGE. Runtime: Hoa Cái tại Phu Thê gặp sát/Cô Quả.
- No passage. T1 gives only the Hoa Cái placement table (p.15–16).

<a id="combo_52"></a>**combo_52 Lưỡng Trùng Thiên Mã**: UNVERIFIED_FORMATION_IDENTITY. Runtime: Thiên Mã ở Mệnh gặp lưu Mã trùng phùng ngộ sát.
- T1 p.232 §19.3.7 (→ §19.3.6): "Lưỡng Trùng Hoa Cái" (Lộc Tồn/Hóa Lộc thủ Mệnh with Không, Kiếp)
- V1 p.143: "Lưỡng trùng Hoa Cái" (Lộc Tồn, Hóa Lộc gặp Không Kiếp)
- The attested "Lưỡng trùng" formation is Hoa Cái (Lộc meeting Không/Kiếp), not Thiên Mã. No source supports the runtime name or its condition.

<a id="combo_53"></a>**combo_53 Cát Xứ Tàng Hung**: NO_DIRECT_PASSAGE. Runtime: Chính tinh đắc địa tụ hội nhưng dính Triệt/Kiếp.
- No passage. T1 §19.3.4 "Nhật Nguyệt Tàng Hung" is a different formation and must not be merged.

<a id="combo_56"></a>**combo_56 Chúng Thủy Triều Đông**: PARTIAL_SOURCE_DEFINITION. Runtime: Mệnh/Tài có Đại Hao, Tiểu Hao tọa thủ tại Mão hoặc Dậu.
- T1 p.123 Phú giải: "Song Hao Mão, Dậu, chủng thủy triều Đông" (Hao thủ Mệnh at Mão/Dậu; dislikes Hóa Lộc, likes Cự/Cơ)
- V1 p.58; p.158 no.89: "Song Hao cư Mão Dậu chúng thủy triều đông" (one Hao in each of Mão and Dậu)
- Located for Mệnh; Tài Bạch is not attested. V1 says the two Hao occupy Mão and Dậu, one each. The catalogue text ("Đại Hao, Tiểu Hao tọa thủ tại Mão hoặc Dậu") could be read as both Hao in one palace, which never occurs. The executable formula is DISABLED (STAR_IDENTITY_UNRESOLVED, formulaV1.mjs). The T1 qualifiers (Hóa Lộc, Cự/Cơ) are not modelled.

<a id="combo_57"></a>**combo_57 Không Kiếp Giáp Mệnh**: DEPENDENT_SOURCE_ONLY (content: EXACT_SOURCE_DEFINITION). Runtime: Mệnh bị Địa Không, Địa Kiếp giáp.
- V1 p.155 no.46: "Không Kiếp giáp mệnh phi yểu tắc bần" (paired with "Nhật Nguyệt giáp mệnh")
- Located in V1; the condition matches the runtime.

<a id="combo_58"></a>**combo_58 Kình Đà Giáp Mệnh**: DEPENDENT_SOURCE_ONLY (content: EXACT_SOURCE_DEFINITION). Runtime: Mệnh bị Kình Dương, Đà La giáp.
- V1 p.162 "Phú nôm cốt tủy" no.1: "Kình Đà giáp với Mệnh viên" (or Không Kiếp: poverty, early death)
- Located in Vietnamese verse quoted by V1. Structurally this equals Lộc Tồn thủ Mệnh (TERMINOLOGY_STANDARD §4), so the runtime fires for every Lộc Tồn Mệnh.

<a id="combo_60"></a>**combo_60 Cơ Cự Đồng Lâm**: NAME_OR_ALIAS_AMBIGUITY. Runtime: Cơ + Cự đồng cung Mão/Dậu.
- T1 p.230 §19.2.7: "Cự Cơ Mão Dậu" (Mệnh/Quan at Mão/Dậu with Cự, Cơ đồng cung)
- T1 p.88: "Cự, Cơ, Mão, Dậu, Ất, Tân, Kỵ, Bính chí công khanh" (age-stem qualifiers)
- V1 p.85; p.129: "Cự Cơ Mão Dậu phúc càng thêm hay" (verse plus commentary)
- The condition is located under the name "Cự Cơ Mão Dậu"; "Đồng Lâm" is not attested. Separately, T1 p.88 twice places "Cự, Cơ đồng cung" at Dần, which is structurally impossible (Cự and Cơ share a palace only at Mão/Dậu). This is recorded for expert review, not corrected.

<a id="combo_61"></a>**combo_61 Thủy Trừng Quế Ngạc**: EXACT_SOURCE_DEFINITION. Runtime: Đồng + Âm đồng cung đắc địa tại Tý.
- T1 p.80 Phú giải: "Thái Âm cư Tý, hiệu viết, thủy đăng quế ngạc" (Nguyệt thủ Mệnh at Tý)
- V1 p.158 no.91: "Thái Âm cư Tí hiệu vi thủy chừng quế ngạc" (the same)
- Located. The source names only Thái Âm at Tý, but Thái Âm at Tý always shares the palace with Thiên Đồng, so the runtime condition is structurally the same. The name is spelled đăng/chừng/trừng across witnesses.

<a id="combo_62"></a>**combo_62 Đồng Lương Tỵ Hợi**: DEPENDENT_SOURCE_ONLY (content: PARTIAL_SOURCE_DEFINITION). Runtime: Đồng + Lương hãm đồng cung hoặc xung chiếu tại Tỵ/Hợi.
- V1 p.38; p.113; p.164 no.43: "Lương Tị Hợi …" (Lương at Tị/Hợi: men drift, women "đa dâm" (historical claim, not fact))
- Only Lương at Tị/Hợi is attested. Thiên Đồng is then always in the opposite palace, so "xung chiếu" is structurally implied. Đồng and Lương never share a palace at Tỵ/Hợi (only at Dần/Thân), so the "đồng cung" option in the catalogue text (combinations.json positions and formula_text) can never apply. The executable formula already uses Đồng at the target with Lương opposite.

<a id="combo_63"></a>**combo_63 Mệnh VCD Đắc Tam Không**: SOURCE_VARIANT. Runtime: Mệnh vô chính diệu + 3 trong 4 Không.
- T1 p.119 Phú giải: "Mệnh vô Chính diệu, hoan ngộ Tam Không, hựu Song Lộc" (Tuần, Triệt án ngữ and Thiên/Địa Không hội hợp; Song Lộc adds wealth)
- V1 p.151: "Đắc Tam Không thượng cách" (one Không thủ Mệnh and two củng chiếu; all three in Mệnh is dangerous)
- Located. T1 and V1 count the Không differently, and V1 reverses the reading when all three are in Mệnh. The runtime's "3 of 4" matches neither exactly.

## 3. Variant notes on already-decided formations (V1 Cách Cục list, p.141–143)

These do not reopen any decision. They are inputs for the next review of the CONFLICT entries.

| Formation (decision) | T1 Phân Cục catalogue | V1 |
| --- | --- | --- |
| Thất Sát Triều Đẩu, combo_11 (CONFLICT) | §19.2.8: Mệnh/Quan at Dần/Thân, Sát thủ, Tử–Phủ xung chiếu | "Thất Sát thủ mệnh ở Dần Thân Tí Ngọ", with no Tử–Phủ condition |
| Nhật Nguyệt Tịnh Minh, combo_05 (CONFLICT) | §19.2.15: specific Sửu/Mùi placements, hợp chiếu | both luminaries miếu/vượng and chiếu, with no branches |
| Nguyệt Lãng Thiên Môn, combo_09 (AI_ACCEPTED) | §19.2.11: Nguyệt at Hợi | alias "Nguyệt lạc Hợi cung" |
| Minh Châu Xuất Hải, combo_06 (AI_ACCEPTED) | §19.2.12 → §19.2.13 Nguyệt sinh thương hải: Nguyệt at Tý | "Nguyệt sinh sương hải": Thái Âm at Tý, **thủ Điền Trạch** |
| Kình Dương Nhập Miếu / Mã Đầu Đới Tiễn, combo_41 (UNRESOLVED) | §19.2.19: Kình at Ngọ with Hình, Mã; §19.2.20: Kình at Tứ Mộ | "Mã đầu đới nhẫn": Kình with Mã, **Tứ Mộ only; Ngọ is bad** |
| Hình Tù Giáp Ấn, combo_48 (CONFLICT) | §19.2.18: Ấn thủ, Hình + Liêm giáp | "Thiên Tướng thủ Mệnh Thân, Thiên Hình Liêm Trinh hội hiệp" (Thiên Hình, not Kình) |
| Quân Thần Khánh Hội, combo_59 (AI_ACCEPTED) | §19.2.4: Tử + Phụ Bật plus Xương Khúc Khôi Việt Long Phượng | Tử + Tả Hữu in Mệnh, with Vũ Khúc and Thiên Tướng chiếu |

V1 itself flags its "Kim du phò giá" gloss as wrong (p.142). Codex and the human reviewer should weigh V1 as dependent text.

## 4. Structural notes (DERIVED)

These are from [TERMINOLOGY_STANDARD.md §4](TERMINOLOGY_STANDARD.md#4-structural-facts-used-in-this-audit):
- combo_62: the "đồng cung" option in the catalogue text can never apply. The executable formula already uses the opposite palace.
- combo_56: the two Hao are never in one palace. The executable formula is disabled.
- combo_04: the three-star condition is redundant. Any one of the three in Mệnh's tam hợp implies the other two.
- combo_24 and combo_58: these equal Lộc Tồn positions.
- combo_29: V1's Kình-at-Dần gloss is impossible.
- combo_61: the Đồng requirement is implied.
- combo_60: T1 p.88's Dần placement is impossible.

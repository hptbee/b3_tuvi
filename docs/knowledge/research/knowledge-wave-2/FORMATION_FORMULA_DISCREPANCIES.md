# Source-to-formula discrepancies (for Codex)

Research observations only. Each line compares what the identified source passages state with what B3's catalog (`combinations.json`) or executable layer (`formulaV1.mjs`) encodes. Nothing here is a correction or an authorization to change a formula. Engineering decisions stay with Codex through the normal review.

Total: 167 source-vs-runtime observations (mostly discrepancies; a few record agreements or derived invariants, kept for context) across 63 formations.

## combo_01 Tử Phủ Đồng Cung

Runtime: Mệnh tại Dần hoặc Thân có Tử Vi và Thiên Phủ đồng cung. (formulaV1: ACTIVE; SOURCE_SCOPED; profile tan-bien; target menh, branches Dần/Thân, samePalace Tử Vi+Thiên Phủ; grade note keeps auspicious stars and birth year as notes)

- The source sets an exclusion, 無殺湊 (no sát), in WS3:304 and T1 p.57. Neither runtime layer models it.
- The Giáp-year (六甲) condition is only a grade note in formulaV1. It is not a predicate.
- Derived: the Dần/Thân branch list repeats an invariant. Tử and Phủ share a palace only at Dần/Thân.

## combo_02 Tử Phủ Vũ Tướng

Runtime: Tử Vi, Thiên Phủ, Vũ Khúc, Thiên Tướng nằm tại các cung Mệnh, Tài, Quan hội chiếu. (formulaV1: VARIANT; MODERN_VARIANT; profile modern-structural; four stars in Mệnh tam phương tứ chính; limitation says it is not a verified classical formula)

- The Qing lines tie Tử Phủ Vũ to Tài/Điền and require Quyền + Lộc. The runtime has no Hóa requirement and anchors on Mệnh.
- No brightness condition in the runtime; T1 §17.4 requires miếu/vượng/đắc.
- No witness defines a four-star cách with Thiên Tướng.

## combo_03 Cơ Nguyệt Đồng Lương

Runtime: Thiên Cơ, Thái Âm, Thiên Đồng, Thiên Lương hội chiếu tại Mệnh. (formulaV1: ACTIVE; SOURCE_SCOPED; profile modern-108s (108s/229); four stars in Mệnh tam hợp)

- WS3:369 note limits it to Mệnh at Dần/Thân. The runtime has no branch condition. Derived from the star placement rules: the full four-star tam hợp also occurs with Mệnh at Tý, Ngọ, Thìn or Tuất (Tử Sửu gives Thân–Tý–Thìn; Tử Mão gives Dần–Ngọ–Tuất). Those Mệnh positions match the runtime but are outside the note.
- The note's grading (加吉不論; 凶殺空劫化忌 = 下格) is not modelled.

## combo_04 Sát Phá Tham

Runtime: Thất Sát, Phá Quân, Tham Lang luôn hội chiếu nhau tại Tam hợp Mệnh - Tài - Quan. (formulaV1: ACTIVE; SOURCE_SCOPED; profile modern-108s; three stars in Mệnh tam hợp; grade note: structural recognition is not a quý cách)

- W2:376 requires 入廟; the runtime has no brightness condition.
- The runtime treats the group as a favourable formation. W2:145 uses 三方殺破狼 as an adverse factor in a limit context.
- Derived (also in PR83): the three-star condition is redundant.

## combo_05 Nhật Nguyệt Tịnh Minh

Runtime: Mệnh tại Sửu/Mùi, Thái Dương ở Tỵ/Ngọ (sáng), Thái Âm ở Dậu/Tý (sáng) hội chiếu. (formulaV1: VARIANT; EDITORIAL_VARIANT; profile tan-bien-editorial: Mệnh/Quan Sửu + Nhật Tỵ + Nguyệt Dậu, or Mệnh/Quan Mùi + Nhật Mão + Nguyệt Hợi; limitation calls Tỵ/Dậu an unauthenticated emendation)

- combinations.json gives Sun at Tỵ/Ngọ and Moon at Dậu/Tý for Sửu/Mùi. For Mệnh Mùi, WS3:396 has Sun Mão and Moon Hợi, which the catalog does not list.
- The formulaV1 editorial pair (Sửu + Tỵ/Dậu; Mùi + Mão/Hợi) matches WS3:395–396 exactly for Mệnh. It is labelled an unauthenticated emendation, but a primary Qing transcription line supports it. The lines are unnamed, so the identity link is interpretive.
- formulaV1 also accepts Quan Lộc. Only T1 states that; WS3:395–396 say 命/安命.

## combo_06 Minh Châu Xuất Hải

Runtime: Mệnh Vô chính diệu tại Mùi, có Thái Âm ở Hợi và Thái Dương ở Mão hội chiếu về. (formulaV1: VARIANT; default profile tan-bien: Thái Âm at Tý in Mệnh or Quan Lộc (Nguyệt Sinh Thương Hải); profile b3-legacy: Mệnh Mùi noMajor, Nguyệt Hợi, Nhật Mão)

- The formulaV1 default profile (Moon at Tý in Mệnh/Quan) follows T1. WS1:824 places 月生滄海 in 田宅, and V1 p.142 agrees.
- WS1 lists 明珠出海 (833) and 月生滄海 (824) as two distinct 貴局. Equating them, as T1 §19.2.12 does and the formulaV1 default follows, has no Qing support.
- Derived: with Sun at Mão and Moon at Hợi, Tử Vi is at Ngọ and Mùi has no major star. The catalog's 'vô chính diệu' is implied, not an extra condition.

## combo_07 Cự Nhật Đồng Cung

Runtime: Cự Môn và Thái Dương đồng cung tại Dần hoặc Thân. (formulaV1: ACTIVE; SOURCE_SCOPED; profile tan-bien; Mệnh samePalace Cự+Nhật, no branch (Dần/Thân treated as placer invariant))

- WS3:493 and 496 state Dần/Thân explicitly. formulaV1 drops the branch and relies on the invariant. The result is equivalent, but the source states the branch.
- WS3:492 and 494 attest a variant where Mệnh is opposite Cự Nhật (立命申 / 立命寅). Neither runtime layer models it.

## combo_08 Dương Lương Xương Lộc

Runtime: Thái Dương, Thiên Lương, Văn Xương, Lộc Tồn (hoặc Hóa Lộc) hội tụ tại Mão. (formulaV1: VARIANT; MODERN_VARIANT; profile modern-108s; Mệnh Mão with Nhật+Lương+Xương in the palace, plus Hóa Lộc OR Lộc Tồn in the palace)

- The Mão branch comes from no witness. T1 p.94 gives the Tý/Ngọ axis.
- The runtime requires all four stars inside Mệnh. The sources say 會 (meet), and T1 uses xung chiếu.
- The catalog's required_stars lists Lộc Tồn only. formulaV1 accepts either Lộc.

## combo_09 Nguyệt Lãng Thiên Môn

Runtime: Mệnh có Thái Âm tọa thủ tại Hợi. (formulaV1: ACTIVE; SOURCE_SCOPED; profile tan-bien; Mệnh Hợi samePalace Thái Âm)

- The night-birth and 子生人 condition (WS3:390 note) is not modelled.
- formulaV1 profile is labelled tan-bien but omits T1's Quan Lộc alternative. The Mệnh-only predicate agrees with WS1:823.

## combo_10 Nhật Chiếu Lôi Môn

Runtime: Mệnh có Thái Dương tọa thủ tại Mão. (formulaV1: ACTIVE; SOURCE_SCOPED; profile tan-bien; Mệnh Mão samePalace Thái Dương)

- WS1:822 and T1 §19.2.10 both extend it to Quan Lộc. The runtime is Mệnh-only.
- The day-birth condition (WS3:377) is not modelled.
- WS3:377 also lists Thìn (and Tý). The runtime is Mão only.

## combo_11 Thất Sát Triều Đẩu

Runtime: Thất Sát tọa thủ tại Dần, Thân, Tý, Ngọ. (formulaV1: ACTIVE; SOURCE_SCOPED; tan-bien: Mệnh or Quan at Dần/Thân, Sát sitting, Tử+Phủ opposite; modern-108s: same, Mệnh only)

- formulaV1 drops Tý/Ngọ. WS3:513 (note included) and W2:357 include them in 七殺朝斗; the catalog keeps them.
- Derived: the Tử–Phủ opposite clause is redundant. Thất Sát always faces Thiên Phủ, and at Dần/Thân Thiên Phủ always shares with Tử Vi.
- The Quan Lộc alternative is T1-only.

## combo_12 Tham Vũ Đồng Hành

Runtime: Tham Lang và Vũ Khúc đồng cung tại Sửu hoặc Mùi. (formulaV1: ACTIVE; tan-bien: Mệnh Sửu/Mùi samePalace; modern-108s: Mệnh Thìn/Tuất with Vũ in Mệnh and Tham opposite)

- The WS3:461 note ranks Thìn/Tuất (an opposite pair) above Sửu/Mùi. The catalog formula and the formulaV1 default profile cover Sửu/Mùi only; the 108s profile covers Thìn/Tuất only with Vũ seated.
- The note's 守照 also allows Tham seated with Vũ aspecting at Thìn/Tuất. formulaV1's 108s profile requires Vũ in Mệnh.
- The late-blooming (after 30) and adverse body-palace lines are not modelled.

## combo_13 Hỏa Tham

Runtime: Tham Lang đi cùng Hỏa Tinh đắc địa. (formulaV1: VARIANT; MODERN_VARIANT (108s/217); same-palace default: Mệnh, Tham sole major, Tham+Hỏa; opposite-weaker: Tham in Mệnh, Hỏa opposite)

- The formulaV1 soleMajor Tham clause excludes the Qing-attested pairs Tham+Tử at Mão/Dậu (W2:274) and Tham+Vũ at Sửu/Mùi with Hỏa (W2:278).
- WS1:665 attests 三合 aspect (火貴格). formulaV1 models only the opposite palace; the catalog says hội chiếu without brightness.
- The 'both 廟旺' requirement (WS1:837) is not in formulaV1. The catalog puts đắc địa on Hỏa only.
- The no-凶殺 condition (WS1:667) is not modelled.

## combo_14 Linh Tham

Runtime: Tham Lang đi cùng Linh Tinh đắc địa. (formulaV1: VARIANT; MODERN_VARIANT (108s/217); same-palace default with Tham sole major; opposite-weaker variant)

- formulaV1's soleMajor Tham clause excludes the Tham+Vũ combination that W2:485 names as favourable.
- There is no branch preference in the runtime; the WS3:455 note prefers Thìn/Tuất, then Sửu/Mùi.
- Brightness on Linh (入廟) is not modelled in formulaV1.

## combo_15 Thạch Trung Ẩn Ngọc

Runtime: Cự Môn tọa Mệnh tại Tý hoặc Ngọ, có thêm Hóa Lộc, Hóa Quyền hoặc Lộc Tồn. (formulaV1: ACTIVE; base: Mệnh Tý/Ngọ samePalace Cự Môn; grade rule: Mệnh Tý only, any of Hóa Lộc/Hóa Quyền/Lộc Tồn in Mệnh, no SAT in tam phương tứ chính)

- The formulaV1 grade rule restricts the upgrade to Tý. No witness does; WS3:495 grades by year stem, not branch.
- The grade rule omits Hóa Khoa, which WS1:663, WS3:495 and W2:292 all name.
- The grade rule requires the transformation in the Mệnh palace. WS1:663 says 三方.
- The catalog makes Hóa Lộc mandatory; the base cách needs no Hóa (WS1:661, W2:292).
- The Bính/Mậu adverse condition (W2:292) is not modelled.

## combo_16 Tam Kỳ Gia Hội

Runtime: Hóa Khoa, Hóa Quyền, Hóa Lộc hội chiếu cung Mệnh. (formulaV1: ACTIVE; SOURCE_SCOPED; profile tan-bien; three Hóa in Mệnh tam phương tứ chính)

- The WS3:607 note accepts Lộc Tồn for Lộc. The runtime requires Hóa Lộc.
- The 凶多 / Kỵ–Kình exclusions are not modelled.
- The in-palace vs 三方 grading is not modelled.

## combo_17 Song Lộc Triều Viên

Runtime: Hóa Lộc và Lộc Tồn hội chiếu về cung Mệnh. (formulaV1: VARIANT; MODERN_VARIANT; profile modern-108s: Mệnh has neither Lộc; one in Tài Bạch and the other in Quan Lộc)

- formulaV1 requires Mệnh to hold neither Lộc. Every witness (WS3:596, WS1:859, T1 p.107) has the pair IN Mệnh. The two are opposite semantics.
- The catalog's hội chiếu is attested only loosely (拱祿, WS1:587), not for this pair.
- The 兩重華蓋 phá cách (both Lộc in Mệnh + Không Kiếp) is not modelled.

## combo_18 Khoa Minh Lộc Ám

Runtime: Mệnh có Hóa Khoa, cung Nhị Hợp có Hóa Lộc (hoặc Lộc Tồn). (formulaV1: ACTIVE; SOURCE_SCOPED; profile tan-bien §19.2.25: reciprocal nhị hợp, Mệnh or Quan Lộc)

- The catalog is one-directional (Khoa in Mệnh, Lộc nhị hợp). formulaV1 and T1 are reciprocal.
- combination-research.json still records ruleId null / NOT_IMPLEMENTED. formulaV1 has an ACTIVE row khoa_minh_loc_am, so that record is stale.

## combo_19 Lộc Mã Giao Trì

Runtime: Thiên Mã đồng cung hoặc hội chiếu với Lộc Tồn / Hóa Lộc. (formulaV1: VARIANT; default profile tan-bien-xung: Lộc Tồn opposite Mệnh, Mã at Mệnh or opposite; profiles same-palace (Mã + either Lộc in Mệnh) and hoi-chieu (both in tam phương tứ chính))

- The formulaV1 default profile follows T1 (xung). The primary definition WS1:419 is same palace; that is only a secondary profile.
- Hóa Lộc is accepted in the runtime. WS1:419 and W2:516 name only Lộc Tồn.
- The exclusions (截路空亡, 殺羊火) are not modelled.

## combo_20 Hùng Tú Triều Viên

Runtime: Liêm Trinh tọa Mệnh tại Dần hoặc Thân. (formulaV1: DISABLED; NAME_MISMATCH; publicEligible false; sourceRef says '雄宿朝垣 is not an exact match for this catalog name')

- The source branches are Thân/Mùi; the catalog uses Dần/Thân. They overlap only at Thân.
- The 無殺 exclusion is absent from the catalog.
- formulaV1 cites the name as 雄宿朝垣. The Qing note reads 雄宿朝元 (Vietnamese 'Triều Nguyên', not 'Triều Viên').
- Derived: Liêm at Mùi always shares the palace with Thất Sát. Liêm at Thân stands alone, with Tham Lang opposite.

## combo_21 Linh Xương Đà Vũ

Runtime: Hội tụ đủ 4 sao: Linh Tinh, Văn Xương, Đà La, Vũ Khúc tại Mệnh hoặc Hạn. (formulaV1: VARIANT; MODERN_VARIANT (108s/205); Mệnh Thìn/Tuất, Vũ sole major in Mệnh, Tham opposite, Linh+Xương+Đà in tam phương tứ chính)

- The source scopes it to a limit (限至). formulaV1 evaluates the natal Mệnh; the catalog allows both Mệnh and Hạn.
- The formulaV1 Thìn/Tuất, Vũ-sole-major and Tham-opposite conditions are not in WS1:583. The Thìn/Tuất limit appears only in the related Xương/Khúc line WS3:430 (different stars).

## combo_22 Hình Kỵ Giáp Ấn

Runtime: Thiên Tướng (Ấn) tại Mệnh bị Kình Dương (hoặc Thiên Hình) và Hóa Kỵ giáp hai bên. (formulaV1: VARIANT; identityStatus SCHOOL_GATED; publicEligible false; no default profile. Variants: school-kinh-da-flank (Kình Dương and Đà La flank Thiên Tướng) and school-tuong-hoa-ky (marked unsupported). sourceRef 108s/206.)

- No primary or Vietnamese witness supports the runtime flank of Thiên Tướng by Kình/Thiên Hình and Hóa Kỵ.
- The 全書 family itself reads 刑 two ways: 擎羊 in the WS3 L299 note, and 天刑 in the WS1 L835 definition of 刑囚夾印. The runtime's 'Kình (hoặc Thiên Hình)' merges the two.
- formulaV1 school-kinh-da-flank (interpretation, standard Lộc Tồn table): Kình = Lộc Tồn+1 and Đà = Lộc Tồn−1, so this variant means 'Lộc Tồn sits with Thiên Tướng'. Hóa Kỵ is no longer part of it, so it is not a 刑忌 flank in any literal sense.

## combo_23 Mệnh Lý Phùng Không

Runtime: Mệnh có Địa Không hoặc Tuần Không, Triệt Không; Thân có Địa Kiếp (hoặc ngược lại). (formulaV1: VARIANT; identityStatus MODERN_VARIANT; default modern-108s: Địa Không + Địa Kiếp at Mệnh; variant ty-hoi-vcd: Mệnh Tỵ/Hợi, vô chính diệu, Không + Kiếp.)

- No witness has the catalogue's Mệnh/Thân split (Không at Mệnh, Kiếp at Thân).
- formulaV1 requires both Địa Không and Địa Kiếp. WS1 says only 空, and the neighbouring L576 keeps 天空 and 劫 apart.
- The vô chính diệu requirement exists only in V1's gloss. The formulaV1 default does not use it; only the Tỵ/Hợi variant does.

## combo_24 Kình Đà Hiệp Kỵ

Runtime: Mệnh có Hóa Kỵ, bị Kình Dương và Đà La giáp hai bên. (formulaV1: VARIANT; MODERN_VARIANT; default modern-108s: Lộc Tồn anchor flanked by Kình/Đà with Hóa Kỵ at Mệnh, OR noMajor Mệnh with Hóa Kỵ opposite.)

- formulaV1's second alternative (vô chính diệu Mệnh, Hóa Kỵ in the opposite palace) comes from 108s and is not in WS3/IZ3/T1/V1.
- The WS3 note's extra clause (Lộc Tồn alone, without auspicious stars, is also unlucky) and the 命歲 scope are not modelled.
- Structural (interpretation): the note's example puts Lộc Tồn at Thân (a Canh year), which agrees with formulaV1's Lộc Tồn anchor.

## combo_25 Lộc Phùng Xung Phá

Runtime: Lộc Tồn hoặc Hóa Lộc bị Không Kiếp, Hóa Kỵ, Tuần Triệt phá hỏng. (formulaV1: DISABLED; identityStatus STAR_ALIAS_UNRESOLVED; publicEligible false.)

- The catalogue's list of breakers (Không, Kiếp, Kỵ, Tuần, Triệt) is not in any witness. Its required Hóa Kỵ is unsupported.
- The breaker list overlaps WS1 L853 祿逢兩殺, a separate formation in 定貧賤局.
- T1's 'Phá xung chiếu' (a star) differs from the 全書's general use of 沖破 as a verb (interpretation). Read the 全書 way, the formulaV1 DISABLED reason (alias of 破 unresolved) may have no star to resolve.

## combo_26 Mã Lạc Không Vong

Runtime: Thiên Mã đồng cung với Tuần Không, Triệt Không hoặc Địa Không. (formulaV1: VARIANT; SOURCE_SCOPED; default tan-bien: Mã at Mệnh + Tuần or Triệt; variant modern-108s: Mã at Mệnh + Không/Kiếp at Mệnh or opposite.)

- combinations.json requires Địa Không even though its formula text accepts Tuần/Triệt.
- The WS1 L854 note's 'Lộc does not rescue' clause is not modelled.
- No primary witness supports the 108s variant's Địa Kiếp.
- Interpretation: W2 L536 names 截路空亡 and 旬空 as terms separate from 天空, which is consistent with T1's Tuần/Triệt reading of 空亡. Not proof.

## combo_27 Cự Hỏa Kình Dương

Runtime: Cự Môn đồng cung hoặc hội chiếu với Hỏa Tinh và Kình Dương. (formulaV1: VARIANT; SOURCE_SCOPED; namedPublicEligible false; Cự at Mệnh plus Hỏa, Kình and Đà in tam phương tứ chính; modifier many_inauspicious_stars incomplete; no death interpretation emitted.)

- combinations.json follows the three-star WS1/V1 layer. formulaV1 requires Đà La, which follows WS3/T1. The two runtime files encode different source layers.
- No witness states a same-palace option; the catalogue offers 'đồng cung'.
- The 惡曜 condition (WS3) is only an incomplete modifier in formulaV1.

## combo_28 Phiếm Thủy Đào Hoa

Runtime: Tham Lang tọa Mệnh tại Tý hoặc Hợi. (formulaV1: ACTIVE; SOURCE_SCOPED; narrowed: Mệnh Tí/Hợi, Tham + (Kình or Đà) in the same palace.)

- combinations.json matches only the WS1 L43 layer (no Kình/Đà). formulaV1 matches T1 (same palace), which is narrower than WS3's 遇.
- The WS3 note's 有吉曜則吉 mitigation is not modelled.
- Structural (interpretation, standard Lộc Tồn table): Kình can fall at Tý (Nhâm year) but never at Hợi, and Đà can fall at Hợi (Quý year) but never at Tý. So the formulaV1 same-palace rule fires only as Tham+Kình at Tý or Tham+Đà at Hợi.

## combo_29 Phong Lưu Thái Trượng

Runtime: Tham Lang và Đà La đồng cung tại Dần hoặc Thân. (formulaV1: ACTIVE; SOURCE_SCOPED; narrowed: Mệnh Dần only, Tham as the sole major star, Tham + Đà in the same palace.)

- combinations.json adds Thân, which no witness has. formulaV1 already narrows to Dần.
- Both runtime files follow the WS3 L467 layer only. The WS1 太微賦/重補 layer (刑/天刑 + Tham, no branch) is not represented.
- Structural (interpretation): Đà at Dần requires Lộc Tồn at Mão (an Ất year); Kình never falls at Dần.

## combo_30 Nhật Nguyệt Tàng Huy

Runtime: Thái Dương, Thái Âm đều nằm ở vị trí Hãm địa. (formulaV1: VARIANT; SOURCE_SCOPED; default sprint9c-span (modern): Sun + Cự at Mệnh Hợi/Tý/Sửu, or Moon + Cự at Mệnh Tỵ/Ngọ/Mùi.)

- combinations.json omits 巨暗/Cự Môn.
- formulaV1 requires only one luminary, with Cự in the same palace. WS1 L855 has both luminaries 反背 and no palace or same-palace condition.
- The WS3 note's mitigation (出外離宗成家也吉) is not modelled.

## combo_31 Bán Không Chiết Xỉ

Runtime: Các bộ sao quyền lực như Thất Sát, Thiên Tướng ngộ Địa Không, Địa Kiếp ở Mệnh hoặc Hạn. (formulaV1: DISABLED; NAME_MISMATCH; publicEligible false.)

- The catalogue title has 折齒 (tooth); every witness has 折翅/chiết sí (wing).
- The runtime's Sát/Tướng and Hạn conditions are not in any witness. In the sources the phrase is a simile inside a verse, not a formation title.

## combo_32 Mệnh Vô Chính Diệu

Runtime: Cung Mệnh không có chính tinh. Cần mượn bộ chính tinh ở đối cung (cung Thiên Di) để luận đoán. (formulaV1: ACTIVE; SOURCE_SCOPED; noMajor at Mệnh.)

- The 'borrow from Thiên Di' instruction is not in any Chinese witness here. WS3 L15 points to the 財官 palaces instead.
- Rescue conditions (WS3 L15; T1 p.53 Tuần/Triệt + Thiên/Địa Không) are not modelled. The adoption and lifespan claims are text claims.

## combo_33 Ám Lộc

Runtime: Mệnh có Lộc Tồn Nhị hợp hoặc Ám hợp với cung Tài/Quan. (formulaV1: ACTIVE; SOURCE_SCOPED; reciprocal Lộc Tồn/Hóa Lộc khoaPair at Mệnh with brightHost.)

- combinations.json speaks of nhị hợp with the Tài/Quan palace and requires only Lộc Tồn. T1 needs both Lộc (Lộc Tồn and Hóa Lộc) and is anchored on Mệnh (or Quan); it never mentions Tài.
- The catalogue name 'Ám Lộc' truncates the paired title 明祿暗祿.
- formulaV1 matches T1 p.108. T1 §19.2.26 drops the brightness requirement.

## combo_34 Tử Phủ Triều Viên

Runtime: Tử Vi và Thiên Phủ nằm ở cung Tam hợp hoặc Xung chiếu chiếu về Mệnh. (formulaV1: ACTIVE; default tan-bien: bright host + aspect at Mệnh or Quan Lộc; variant modern-broader: Tử and Phủ in tam phương tứ chính.)

- The WS3 note's Mệnh Dần/Thân restriction and the 活祿 condition are not modelled.
- WS1 L761's Tỵ stanza and stems 戊辛壬丙 are not modelled.
- combinations.json (both stars in tam hợp/xung) conflicts with T1 §19.2.2 (one star sits in Mệnh).
- Structural (interpretation): for Mệnh Tỵ with Thiên Tướng, Thiên Phủ falls in Sửu (tam hợp) but Tử Vi in Mão, so the WS1 L761 stanza cannot mean both stars in Mệnh's tam phương.

## combo_35 Thiên Ất Củng Mệnh

Runtime: Thiên Khôi và Thiên Việt tọa thủ ở Mệnh hoặc nằm ở đối cung chiếu về. (formulaV1: ACTIVE; SOURCE_SCOPED; widened: modern-108s, Khôi + Việt anywhere in tam phương tứ chính.)

- The title is not attested. combinations.json approximates 坐貴向貴.
- formulaV1 widens to tam phương without the WS3 L571 grading (命身 best, 三方 second).
- Structural (interpretation, standard Khôi/Việt table): the pair is opposite only for Giáp/Mậu/Canh (Sửu–Mùi) and in tam hợp only for Ất/Kỷ (Tý–Thân) and Tân (Ngọ–Dần). For Bính/Đinh and Nhâm/Quý it is neither, so the formulaV1 predicate never fires for those stems.

## combo_36 Tả Hữu Đồng Cung

Runtime: Tả Phù và Hữu Bật đồng cung tại Sửu hoặc Mùi ở cung Mệnh. (formulaV1: ACTIVE; SOURCE_SCOPED; Mệnh Sửu/Mùi with Tả + Hữu in the same palace; grade incomplete.)

- Structural (interpretation, standard month placement): Tả and Hữu share a palace only at Mùi (month 4) and Sửu (month 10). The WS3 note's Thìn/Tuất cases for months 1 and 7 are cases where they stand opposite each other on the Thìn–Tuất axis, not together. The note never states the same-palace-in-Mệnh case the runtime encodes.
- T1's grade stars (Khoa, Quyền, Lộc) are not modelled (grade marked incomplete).

## combo_37 Văn Tinh Củng Mệnh

Runtime: Văn Xương, Văn Khúc, Hóa Khoa hội tụ tại Mệnh. (formulaV1: ACTIVE; modern-108s: Xương + Khúc in tam phương tứ chính; grade: no sát.)

- combinations.json requires Hóa Khoa. Only the WS3/IZ3 文科 layer, as V1 glosses it, supports Khoa. WS1 文星 and T1 do not. formulaV1 drops Khoa entirely.
- Runtime 'hội tụ tại Mệnh' (all in Mệnh) vs the sources' 拱/三方 (aspect).

## combo_38 Nhật Nguyệt Đồng Lâm

Runtime: Thái Dương và Thái Âm đồng cung tại Sửu hoặc Mùi. (formulaV1: VARIANT; default tan-bien-editorial: Mệnh/Quan at Sửu/Mùi with both luminaries in the opposite palace; variant modern-108s: both in Mệnh at Sửu/Mùi.)

- combinations.json and the formulaV1 modern variant score the luminaries inside Mệnh at Sửu/Mùi as auspicious. WS3 L398/IZ3 L338 calls that adverse unless the three directions are auspicious, and V1 p.76 is negative too.
- The formulaV1 default (opposite-palace, both orientations) covers WS3 L397 (Mệnh Sửu) and T1's mirror (Mệnh Mùi). The WS3 L398 'three directions without auspicious stars' condition is not modelled.
- T1's first clause (Nhật Tý / Nguyệt Hợi) is unreachable (per 9d) and has no Chinese parallel.

## combo_39 Thọ Tinh Nhập Miếu

Runtime: Thiên Lương đắc địa tọa thủ tại Mệnh ở Ngọ. (formulaV1: ACTIVE; widened: modern-108s Mệnh Tí/Ngọ, Thiên Lương; grade incomplete (the Ngọ quý configuration is not certified).)

- The title is unattested; the Chinese name for the configuration is 梁居午位.
- The stem qualifier 丁己癸 (WS3 note, T1) is not modelled.
- combinations.json uses Ngọ only (matches WS1/WS3). formulaV1 uses Tí/Ngọ (follows 108s, and W2 L334 子午宮入廟). Neither uses the W2 verse's four branches.

## combo_40 Anh Tinh Nhập Miếu

Runtime: Phá Quân đắc địa tọa thủ tại Tý hoặc Ngọ. (formulaV1: ACTIVE; modern-108s: Mệnh Tí/Ngọ, Phá as sole major, Liêm Trinh + Thiên Tướng opposite; grade incomplete.)

- The 無殺 exclusion (WS3 L530, V1 p.40) and the stem lists are not modelled.
- Structural (interpretation): Phá Quân at Tý/Ngọ is always alone and always has Liêm Trinh + Thiên Tướng opposite, so formulaV1's extra clauses add no condition.
- The catalogue epithet 'Anh tinh' is unattested.

## combo_41 Kình Dương Nhập Miếu (Mã Đầu Đới Tiễn)

Runtime: Kình Dương cư tại Mệnh ở các cung Thìn, Tuất, Sửu, Mùi hoặc Ngọ (có thêm Thất Sát/Tham Lang). (formulaV1: ACTIVE; identityStatus CORRECTED_DISPLAY (display 'Kình Dương Nhập Miếu', notASynonymOf 'Mã Đầu Đới Tiễn'); modern-108s: Mệnh Sửu/Thìn/Mùi/Tuất with Kình; supporting stars are grade only.)

- combinations.json adds Ngọ and Sát/Tham. That mixes 擎羊入廟 with the separate Ngọ pattern 馬頭帶箭 (WS3 L358) and T1 p.97 (Sát, Kình at Ngọ). WS1 L830 explicitly separates 馬頭帶劍 from the Ngọ pattern.
- WS1 L843 puts 遇吉 in the definition. formulaV1 treats it as grade only.
- Neither runtime file models 馬頭帶劍 (Mã + Kình) or 馬頭帶箭 (Ngọ, Đồng/Tham + Kình/Đà, stems).

## combo_42 Tài Ấn Giao Trì

Runtime: Vũ Khúc (Tài) và Thiên Tướng (Ấn) đồng cung tại Dần hoặc Thân. (formulaV1: DISABLED; HISTORICAL_NAME_NOT_ESTABLISHED; publicEligible false; sourceRef: a modern 财印交驰 passage.)

- Runtime same-palace Vũ + Tướng vs the attested flank formations.
- Structural (interpretation, standard major-star sequences): Thiên Tướng's neighbours are always Cự Môn and Thiên Lương, so the WS1 L811 flank by 武梁 is impossible as written. Thiên Lương and Thiên Tướng always sit in adjacent palaces, so they cannot both flank one palace (WS1 L827, V1 p.142). T1's Vũ + Tướng flank is possible (Tử Vi at Sửu, Tỵ, Mùi or Hợi). The texts are recorded, not corrected.

## combo_43 Giáp Đệ Đăng Khoa

Runtime: Hóa Khoa ở Mệnh, Hóa Quyền ở Tam hợp chiếu về. (formulaV1: ACTIVE, SOURCE_SCOPED, profile modern-108s: Hóa Khoa at Mệnh plus Hóa Quyền in tam phương tứ chính; grade incomplete)

- The catalog formula_text says only "Tam hợp", but positions include Xung chiếu and formulaV1 uses tam phương tứ chính. The source verb 朝 / triều / chiếu does not decide between these.
- The runtime does not model the WS3 note that adding Hóa Lộc is a better grade.

## combo_44 Đế Ngộ Hung Đồ

Runtime: Tử Vi tọa Mệnh hội hợp quá nhiều sát tinh như Không Kiếp, Kình Đà, Hỏa Linh. (formulaV1: DISABLED, HISTORICAL_NAME_NOT_ESTABLISHED, publicEligible false)

- The catalog requires Hỏa Tinh. No witness names Hỏa Tinh; WS3 names Kình and Đà.
- The catalog omits the Quyền/Lộc (WS3) or Khoa/Quyền/Lộc (V1) requirement. Without it the "雖獲吉" (gains good fortune) half has no basis.
- The formulaV1 note "historical name not established" is now outdated: 帝遇凶徒 is attested verbatim in WS1:45.

## combo_45 Nhật Nguyệt Tật Ách

Runtime: Thái Dương và Thái Âm đồng cung hoặc hội chiếu tại cung Tật Ách gặp Kỵ, Sát. (formulaV1: VARIANT, SOURCE_SCOPED, profile source-wording: both luminaries same palace in Tật Ách; no Kỵ or 空 requirement)

- The source condition is 空亡 (the note says 逢空亡). The runtime does not test any Không star, and the catalog requires Hóa Kỵ instead.
- The source note extends the rule to Mệnh (命宮亦然). The runtime checks Tật Ách only.
- formulaV1 requires both luminaries in the same palace (possible only at Sửu/Mùi). The verse does not require this.

## combo_46 Khúc Ám Đồng Cung

Runtime: Văn Khúc và Cự Môn (Ám tinh) đồng cung hoặc hội chiếu. (formulaV1: INTERNAL_ONLY, UNRESOLVED_IDENTITY: same-palace Văn Khúc + Cự Môn at Mệnh; not public)

- The catalog allows hội chiếu. The only defining line (共其度) is same-palace; formulaV1 already uses same palace only.
- The runtime does not model the WS1:367 aggravation (Ngọ/Tuất hãm with Kình/Đà).

## combo_47 Thiên Cơ Tỵ Hợi

Runtime: Thiên Cơ tọa Mệnh hãm địa tại Tỵ hoặc Hợi ngộ sát tinh. (formulaV1: VARIANT, MODERN_VARIANT, profile modern-source: Thiên Cơ sole major at Mệnh Tỵ/Hợi with Thái Âm opposite; no sát or hãm requirement)

- The catalog says Thiên Cơ is hãm at Tỵ. T1 says vượng at Tỵ, and WS3:363 does not list Tỵ/Hợi as 陷.
- formulaV1 adds no sát, but W2:147 makes the low reading depend on Cự/Kình/Đà/Hỏa/Linh/Kỵ.
- The source groups (巳酉丑亥 in W2; 巳 plus anomalous 酉 in WS3) are not the runtime pair Tỵ/Hợi.

## combo_48 Hình Tù Giáp Ấn

Runtime: Thiên Tướng ở Mệnh bị Kình Dương (hoặc Thiên Hình) và Liêm Trinh (Tù tinh) kẹp hai bên. (formulaV1: VARIANT, SOURCE_SCOPED; default tan-bien flank (Thiên Tướng anchor, Kình and Liêm flanks, Mệnh or Quan Lộc); alt modern-108s same-palace Liêm+Tướng+Kình at Tý/Ngọ. formulaV1 records that a 10800-chart sample found no Kình/Liêm flank.)

- WS1:835 reads 刑 as 天刑 and the relation as 同臨 (same palace). The runtime default uses Kình Dương and a flank.
- The catalog gives only an adverse reading. 定貴局 classifies the pattern as noble (martial).

## combo_49 Cự Phùng Tứ Sát

Runtime: Cự Môn cư Mệnh hội đủ 4 sao Kình Dương, Đà La, Hỏa Tinh, Linh Tinh. (formulaV1: VARIANT, SOURCE_SCOPED, profile sprint9c-span: Cự at Mệnh + (Kình\|Đà) + (Linh\|Hỏa) + (Không\|Kiếp) in tam phương tứ chính)

- formulaV1 requires a Không/Kiếp group. WS1:247 defines 四殺 as 羊陀火鈴 only.
- Neither the catalog nor formulaV1 tests the 陷 (hãm) condition.
- The catalog position "Giáp" is not in any witness.
- The catalog needs all four sát; formulaV1 needs one of each pair. The source says only 四殺.

## combo_50 Lộ Bàng Mai Thi

Runtime: Liêm Trinh, Thất Sát đồng cung tại Sửu, Mùi gặp Hóa Kỵ, Kình Đà. (formulaV1: INTERNAL_ONLY, RELATED_APHORISM: Liêm + Sát same palace at Mệnh; no death interpretation)

- The catalog requires Hóa Kỵ (and Kình/Đà in formula_text). In WS3 Hóa Kỵ is only an aggravation, and Kình/Đà appear nowhere.
- The runtime ignores the WS3 note's second route: Liêm meeting 耗 in Thiên Di.

## combo_51 Hoa Cái Cư Phu Thê

Runtime: Sao Hoa Cái (chủ về sự đài các, cô độc) nằm tại cung Phu Thê gặp Sát tinh/Cô Quả. (formulaV1: VARIANT, SOURCE_SCOPED, profile bound-source: Hoa Cái in Phu Thê; Hóa Kỵ not required; no sát)

- The catalog requires sát/Cô Quả. formulaV1 does not test them, and no historical witness supplies either.
- formulaV1 is labelled SOURCE_SCOPED, but its only source is a modern website (Sprint 9).

## combo_52 Lưỡng Trùng Thiên Mã

Runtime: Thiên Mã ở Mệnh gặp Lưu Thiên Mã (Đại hạn/Tiểu hạn) trùng phùng ngộ Sát tinh. (formulaV1: DISABLED, NAME_MISMATCH)

- The catalog reads 兩重 as two Thiên Mã with a sát. The sources read it as two Lộc (with one Mã) or as two Lộc meeting Không/Kiếp (華蓋). Kình Dương is not in any witness.

## combo_53 Cát Xứ Tàng Hung

Runtime: Các chính tinh đắc địa tụ hội nhưng lại dính ngay Triệt Không hoặc Địa Kiếp hãm địa ẩn tàng. (formulaV1: DISABLED, HISTORICAL_NAME_NOT_ESTABLISHED)

- The catalog condition (bright majors + Triệt/Địa Kiếp) is unrelated to the source condition (Lộc + xung phá).

## combo_54 Phủ Tướng Triều Viên

Runtime: Thiên Phủ và Thiên Tướng nằm ở cung Tam hợp (Tài Bạch, Quan Lộc) cùng hội chiếu về cung Mệnh. (formulaV1: ACTIVE, SOURCE_SCOPED, profile tan-bien: host Phủ or Tướng at Mệnh or Quan Lộc with the other aspecting)

- The catalog text (both stars in Tài/Quan facing Mệnh) follows WS3/V1. formulaV1 follows T1 (host at Mệnh or Quan Lộc). The two can disagree on the same chart.
- Neither runtime models the WS3 Dần/Thân top grade.

## combo_55 Nhật Lệ Trung Thiên

Runtime: Mệnh có Thái Dương tọa thủ đắc địa tại cung Ngọ (không bị Tuần, Triệt hay Không Kiếp phá). (formulaV1: ACTIVE, SOURCE_SCOPED, profile modern-108s: Thái Dương at Mệnh Ngọ)

- The catalog excludes Tuần/Triệt/Không/Kiếp; no witness states this exclusion.
- The stem grade (庚辛丁己) is not modelled.

## combo_56 Chúng Thủy Triều Đông

Runtime: Mệnh hoặc Tài Bạch có Đại Hao, Tiểu Hao tọa thủ tại cung Mão hoặc Dậu. (formulaV1: DISABLED, STAR_IDENTITY_UNRESOLVED)

- The Qing witness has 文耗 at 寅卯. The catalog has Song Hao at Mão/Dậu, which follows T1/V1.
- Tài Bạch is not attested.

## combo_57 Không Kiếp Giáp Mệnh

Runtime: Cung Mệnh bị hai sao Địa Không và Địa Kiếp nằm ở hai cung kề bên (nhị hợp/giáp) kẹp lại. (formulaV1: ACTIVE, SOURCE_SCOPED, profile tan-bien: split flanks)

- The catalog text says "nhị hợp/giáp". 夾 in all witnesses means the adjacent palaces, not nhị hợp. formulaV1 already uses adjacent split flanks.

## combo_58 Kình Đà Giáp Mệnh

Runtime: Cung Mệnh bị hai sao Kình Dương và Đà La nằm ở hai cung kề bên kẹp lại. (formulaV1: ACTIVE, SOURCE_SCOPED, profile tan-bien: split flanks)

- Structurally every Lộc Tồn Mệnh is flanked by Kình and Đà (PR83 TERMINOLOGY §4). The runtime fires for every Lộc Tồn Mệnh, and it lacks T1's "Mệnh xấu xa" qualifier.

## combo_59 Quân Thần Khánh Hội

Runtime: Tử Vi tọa thủ ở Mệnh hội họp đầy đủ các trung tinh cát như Tả Hữu, Khôi Việt, Xương Khúc. (formulaV1: ACTIVE, SOURCE_SCOPED, profile tan-bien: bright Tử at Mệnh or Quan Lộc + all of Tả, Hữu, Xương, Khúc, Khôi, Việt, Long Trì, Phượng Các in tam phương tứ chính)

- formulaV1 requires all eight auxiliaries (T1 §19.2.4). WS1:826 requires only Tả/Hữu with Tử in Mệnh.
- The runtime ignores the WS3:331/T1 p.77 Phủ–Tướng–Lương definition.
- The catalog lists no Long/Phượng but formulaV1 requires them.

## combo_60 Cơ Cự Đồng Lâm

Runtime: Thiên Cơ và Cự Môn đồng cung đắc địa tại Mão hoặc Dậu (đặc biệt tốt nếu có thêm Hóa Lộc hoặc Lộc Tồn). (formulaV1: ACTIVE, SOURCE_SCOPED, profile tan-bien: same palace at Mệnh Mão/Dậu)

- The runtime treats Dậu the same as Mão. The Qing lists (失陷貧賤論, 失陷破格訣) and T1 p.89 downgrade Dậu.
- The stem condition and the Giáp-year break are not modelled.

## combo_61 Thủy Trừng Quế Ngạc

Runtime: Thiên Đồng và Thái Âm đồng cung đắc địa tại cung Tý. (formulaV1: VARIANT, SOURCE_SCOPED, profile classical: Thái Âm at Mệnh Tý)

- The night-birth and Bính/Đinh qualifiers (WS3 note and verse) are not modelled.

## combo_62 Đồng Lương Tỵ Hợi

Runtime: Thiên Đồng và Thiên Lương hãm địa đồng cung hoặc xung chiếu tại Tỵ và Hợi. (formulaV1: VARIANT, MODERN_VARIANT, profile modern-source: Thiên Đồng sole major at Mệnh Tỵ/Hợi with Thiên Lương opposite)

- formulaV1 requires Đồng at Mệnh. T1 also accepts Lương tọa thủ at Tỵ/Hợi (with Đồng opposite), which the runtime misses.
- The catalog "đồng cung" option can never apply (PR83).
- The WS3 aggravation (Hình/Kỵ/sát) is not modelled.

## combo_63 Mệnh VCD Đắc Tam Không

Runtime: Mệnh Vô Chính Diệu hội đủ 3 trong 4 sao Không: Tuần Không, Triệt Không, Thiên Không, Địa Không. (formulaV1: VARIANT, UNRESOLVED_IDENTITY, not public: noMajor, at least one of Tuần/Triệt at Mệnh, Thiên Không aspect; Địa Không not counted)

- formulaV1 excludes Địa Không, but T1 p.119 counts Thiên and Địa Không.
- The catalog lists Địa Không as required but its formula_text says 3 of 4. Catalog require_no_major_at_menh is false, which contradicts VCD.
- V1 p.161 (Tam Không độc thủ: hard to keep wealth) and V1's all-three-in-Mệnh danger are not modelled.


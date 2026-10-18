# Codex proposals (Wave 3.1, Agent B)

Claude owns research. Codex owns code, data, catalogs, formulas, validators and CI.

These items are observations for Codex to verify independently:

- Nothing here is applied.
- Nothing here authorizes a runtime change (RUNTIME_CHANGE_AUTHORIZED = NO).
- Items already covered by Wave 3 or PR #85/#86/#88 are not repeated.

Earlier items that still stand are referenced by ID:

- **W3-F** (Track A, formation): C-A1 … C-A10.
- **W3-S/B** (supporting stars, brightness): CP-B1 … CP-B9.
- **W3-T** (temporal): Track C.

| ID | Relation to earlier work | Item | Evidence | Proposal |
| --- | --- | --- | --- | --- |
| CX-B31-01 | **refines** C-A1 (combo_30) | C-A1 asked whether a never-matching default should stay the default. New facts: (1) the cited page itself is garbled and operationalises 見 as 同宮, so the encoding is faithful to its source; (2) no Mệnh-centred reading makes the Thái Âm clause reachable (Cự = Âm + 2 on every chart); (3) the page's 古文曰 sentence occurs in no 全書 witness read. | CONFLICT_DOSSIER T01; `sprint-9c/passages/nhat-nguyet-tang-huy.txt:1`; `formulaV1.mjs:686-716` | When the C-A1 decision is made, record in the formula's limitation or sourceRef that the source is internally impossible, so the defect is not read as a B3 transcription error. Do not invent a widened predicate; that waits for HW31-B-04. |
| CX-B31-02 | **refines** C-A1 (combo_48) | The current limitation text reports a 10,800-chart sample that found no flank. The structural statement is stronger: Liêm − Tướng is always even, so Liêm can never flank Thiên Tướng. The loose reading coincides with the combo_58 flank (Lộc Tồn + Liêm + Tướng in Mệnh; Đinh, Kỷ or Quý years). | CONFLICT_DOSSIER T02; `formulaV1.mjs:1029` | Replace the empirical wording with the structural one, as a text-only change. If HW31-B-05 later admits the loose reading, review co-firing with combo_58 before encoding it. |
| CX-B31-03 | **extends** CP-B3 | CP-B3 described Khôi/Việt 庚 = 丑/未 as "Qing WS2 L52 only". The Ming print (AI, frame 75 L) reads 甲戊庚牛羊 and 丙丁猪鷄 (亥/酉, = runtime; WS2 has 猪狗). The 天馬, 祿存, 昌曲 and 輔弼 verses are also present in the Ming print (75 R, 76 R). | `w1_frames_75_76R_B.txt`; CONFLICT_DOSSIER T10 | Once HW31-B-01/02 confirm the reading, the citations proposed in CP-B3 for `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md` can cite Ming + Qing. Documentation only; no code or data change. |
| CX-B31-04 | **new** (documentation) | The Ming 卷五 化凶 lists pair 庚 with 天同 (consistent with the runtime and the Qing table) and contradict the Ming 四化訣 row 日武同相. It is stronger than the two weak indirect clues Wave 3 recorded (WS1:286; W1 G:13), but it is still not a reading of the disputed row. | CONFLICT_DOSSIER T07; `w1_juan5b_J.txt:177-181` | Mention it wherever the Tứ Hóa provenance is documented (alongside H-T1 / CP-B8). Runtime `tuHoaMap.json` is unchanged; no switch. |
| CX-B31-05 | **new** (regression aid) | Reachability results in this packet come from a scratch script outside the repository. Values: combo_30 0/144 as encoded; Moon clause 0 under every Mệnh-centred reading; combo_48 0. | CONFLICT_DOSSIER T01, T02; placement model of `knowledge-wave-3/formation/counts.mjs` | Codex may add an engine-level assertion that both defaults are unreachable, or that they are labelled as such, as part of the C-A1 decision. This packet adds no test or validator. |

Not proposed: any change to formulaV1 predicates, default profiles, `combinations.json`, brightness or Tứ Hóa values, placement values, the canonical index, claims or dispositions.

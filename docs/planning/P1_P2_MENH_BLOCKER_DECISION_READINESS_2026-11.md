# P1/P2 Mệnh blocker and decision readiness (November 2026)

**Status:** research and decision-readiness record. Base `main` `7a33727e`.
**Author:** AI domain lead (Claude), working from the product-first P1/P2 brief.
**This is not authority.** It is not an Owner decision, an adoption, an editorial verification or a release. It creates no adoption record or pin, edits no frozen packet, unit, allowlist or release record, and every unit it names keeps its current publication state. An AI recommendation is not adoption.

## 1. Baseline, recomputed on `7a33727e`

| Axis | Value | How checked |
| --- | --- | --- |
| Released V3 records | **16 of 19** candidates in `v3-release.v1.json` | file read: 19 candidates, 16 `released` |
| Major stars with a released Mệnh reading | **6 of 14** (Phá Quân, Vũ Khúc, Cự Môn, Thiên Tướng, Liêm Trinh, Thái Âm) | ledger v6 `menh:*` states |
| Cells (star × palace) with released content | **7 of 168** (6 Mệnh + `thien_di:vu_khuc`) | ledger v6 summary |
| Cells authored or better / verified or better | 27 / 7 | ledger v6 summary |
| Units counted / compiled / verified (gate closed) / released | 424 / 401 / 17 / 16 | ledger v6 summary |
| Gate-closed verified, not released | **1**: `M3:menh:liem_trinh:09` (held by independent review) | 17 verified − 16 released |
| Gate-closed verified, deliberately not offered | `P2M3:pha_quan:menh:20` (counted among the 17; not a candidate) | see §3 |

`validate-ledger.mjs` (v6) and the next-cohort `validate-assessment.mjs` both pass on this base. Simulated results below come from the committed coverage observation and are **simulation only** (`SIMULATED_ADOPTION_TEST_ONLY`); they are never production authority.

Consequence: every unit that is verified without a domain decision is already released or deliberately held. **No further unit can legitimately be released on this base by authoring alone.** The remaining gains need a research successor mechanism (§2), an Owner decision (§4), or new engine-cast witness coverage for other palaces (§5).

## 2. Liêm Trinh × Mệnh `09` and `15b`

**Source (J2:219, pinned file `b824c61e…`).** The Liêm Trinh entry lists the star's faults (性硬浮蕩好忿爭, 狗悻狼心, 橫發橫破不耐久, 殘疾 under 羊陀火鈴化忌沖破) and closes with 此星最喜天相同宮能化其惡. The seat table puts 天相 in Liêm Trinh's palace only at Tí/Ngọ (`子午宮…與天相同度`), and 破軍 at Mão/Dậu.

**Finding 1: the relation is real and cannot be omitted.** 其惡 reads naturally as the star's own adverse traits in this entry. 橫發橫破不耐久 is one of them on its face, but the text names no clause, so whether it is in the scope of the mitigation is **unstated**. Neither "excluded by 15b" nor "unaffected by 15b" is source-supported. The honest encoding is the one already used for `15b ~ 02`: type `qualifies`, `peerEffect: LIVE_PEER`, `relationStatus: UNRESOLVED`. No exclusion is encoded, since that would be a ruling the source does not make.

**Finding 2: effect of the successor relation.**
- At Tí/Ngọ with 天相 co-hosted, `15b` holds on every chart where `09` holds at those seats. With the relation recorded, `09` there becomes `CONTESTED` (Rule E), not `APPLIES`.
- At Mão/Dậu (Phá Quân co-host, no 天相) `15b` cannot hold, so `09` remains an unconditional `APPLIES`, and it agrees with the already released Phá Quân `14` (甲庚丙生人不耐久).
- `09`'s only positive engine-cast witness is the Tí/Bính cast (`positive`, 1966-02-12). With the relation recorded that witness becomes `CONTESTED`, so `09` would **lose its VERIFIED status** until a Mão or Dậu Bính positive witness is added by a reviewed witness successor.
- Today's runtime result (`APPLIES` at Tí/Ngọ with `15b` live and no relation) is exactly the defect the independent review rated HIGH. The hold in `dd016646` is correct and stays.

**Finding 3: the same defect class is open on the whole entry.** The relation sweep must cover `15b ~ 05`, `15b ~ 09`, `15b ~ 13`, the unscoped mitigation `14b` (雖惡殺沖破不為下局, live on every female `05` chart), and the cross-entry `thien_tuong:04c` (天相又能化廉貞之惡, which is already released and so needs a literal absence guard or a disclosure review).

**Required to release `09` (none exists today):**
1. A relation-successor mechanism for frozen Wave 2 packets. The existing `wave2-overlay-successors.v1.json` covers reconciliation overlays only; frozen packets and `wave2-registry-pins` must not be edited.
2. A reviewed relation sweep of J2:219 (research class), with the relations above.
3. A witness successor with a Mão/Dậu Bính positive.
4. Editorial content for the Mão/Dậu scope (or a scope-honest disclosure that Tí/Ngọ is contested), a fresh digest-bound registered AI verification, and a re-run of the Liêm Trinh cohort tests.

No relation correction is added in this record: the sweep is the minimum safe unit, and adding `15b ~ 09` alone would drop `09` to unverified without a replacement witness.

## 3. Phá Quân × Mệnh `20` (J2:377)

Clause: 破軍子午會文昌，左右雙雙入廟廊 (male, Tí/Ngọ). The encoding rests on **DSP-64**, the zone of 會.
- Primary: `tam_phuong_tu_chinh` over 文昌, 左輔, 右弼 (jointly, 雙雙 is source-stated).
- Alternatives: `tam_hop`; `same_palace`. Under the host-zone reading the condition can never hold at Tí/Ngọ, because 左輔 and 右弼 share a palace only at Sửu/Mùi.

The result depends on a convention that is not adopted (D-8 / OQ-ML1). Showing it as `APPLIES_UNDER_CONVENTION` would itself rule on DSP-64, and promoting it to `APPLIES` would be wrong. **It stays WITHHELD.** What would resolve it: an Owner adoption of D-8 with DSP-64 in the D8-REG set (it is one of the 12 entries) so the result is disclosed as "theo quy ước của B3"; or an Owner ruling on the zone of 會. Even then it needs editorial review that discloses the alternatives. Rule F (unresolved reading), not polarity, is the reason.

## 4. Thiên Đồng × Mệnh: the 25 compiled units (wave 2e)

All 25 are compiled with passing engine-cast witnesses; none is verified, none is allowlisted. By blocker (all counts from `wave2e-units.json`):

| Group | Units | What unlocks it |
| --- | --- | --- |
| **Source-complete, one blocker only** | `11` (庚癸生人福不耐久, unfavourable); `17` (天同與太陰同, female, unfavourable) | `11`: D-1 (seat label; needs a real R6 profile approval). `17`: `M3W2A-EX-DOMAIN` (D-8 packet-local; cannot determine under D8-L-AGREE today) |
| D-1 + D-8a | `02` (入廟肥滿清明) | D-1 R6 approval, then D-8a S1+S2 |
| D-8a (+ D-8 packet-local) | `13a`, `16a` | D-8a S1+S2 **and** D-8 EX-DOMAIN / `DSP-66` ruling |
| Conventions DSP-41/59/64/66 (D-8 REG + DSP-66) | `03a`, `03b`, `03c`, `04b`, `05b`, `16b` | D-8 S1+S2; `DSP-66` is not in D8-REG, so `03a`, `05b`, `16b` stay open |
| D-1 + D-8 EX-DOMAIN | `06`, `07`, `08`, `09`, `10`, `12` | R6 approval and D8-L-AGREE generation (LITERAL_EX4) |
| Research open | `04a` (B19D19), `05a`, `13b`, `14a`, `14b`, `14c`, `15a`, `15b` | see below |

**B19D19 (`04a`, 若在亥地庚生人下局).** The identified Ming print has 亥 in the prose layer and 酉 in the Q&A layer; all readings are AI-only and none is authenticated. Layers may state one rule, two compatible rules, or one corrupt reading, and no independent evidence decides it. A fresh Opus domain reviewer previously rated READY **NOT_JUSTIFIED**. This packet finds no new evidence, so B19D19 stays open. Resolution needs an explicit Owner ruling (`DR-B19D19-LAYER`: encode each layer as written, attribute each to its own layer, prefer neither) or a human reading of the folios. `04a` stays `ENCODABLE_PENDING_RESEARCH`.

**Conclusion:** no Thiên Đồng unit can be released by research alone on this base. The cheapest unlocks are `11` (D-1/R6) and `17` (a D-8 EX-DOMAIN generation), and the next cheapest is DR-B19D19-LAYER for `04a`.

## 5. D-8a / D-8 readiness

Both proposals exist as `docs/planning/adoption/M3-D8A.adoption.proposed.json` and `M3-D8.adoption.proposed.json` (`PROPOSED_NOT_ADOPTED`). The adoption record format, `reviewedCommit` and statement-id rules are unchanged by this record.

### D-8a (`M3-DFR-D8A/1`), statements S1 + S2, recommended

Independent domain check of the classical meaning (not just the earlier contract):
- A bare opening of the form "X入廟…" in a 命宮 entry describes the star as sole occupant of the palace. Where a second main star shares the palace, the classical entries restate the verdict with a 同 clause (J2:577, 590, 665), so reading a co-hosted chart through the bare opening is a genuine open question: REPLACE, DIRECTIONAL and ADD all appear in the corpus.
- On a **solo-host** chart with a complete main-star inventory, all three readings return the same verdict. Agreement there is an analytic fact, not a choice. The proposal adopts that fact and **no** co-host reading.
- None of the cited lines is in the Mệnh section, so applying SCOPE-1 to Mệnh is a stated cross-section inference.

Proposed owner sentence (the Owner writes it; no agent records it):
`ADOPT M3-DFR-D8A/1 at <full reviewedCommit>: S1, S2.`

Expected gain in simulation: **15 units lifted alone, 11 newly verified**, in 8 Mệnh cells: Phá Quân (`02`, `03`, `24a`), Vũ Khúc `02`, Cự Môn `08d`, Thiên Tướng `02`, Thiên Lương (`02`, `07a`), Thất Sát `19`, Thái Âm `02`, Tham Lang `05a`. If released in whole-cell cohorts, three more stars would gain a released reading: **Thiên Lương, Thất Sát, Tham Lang** (6 → 9 of 14). Co-hosted charts stay `UNRESOLVED`. Phá Quân `23` still needs `DR-RULE-E-23-24A`.

### D-8 (`M3-DFR-D8/1`), statements S1 + S2 (D8-REG) first

D8-REG adopts 11 to 12 named registry conventions as disclosed B3 conventions (`APPLIES_UNDER_CONVENTION`, never `APPLIES`). Simulation: 11 lifted, 11 newly verified (Cự Môn `20`; Thiên Tướng `03`, `15a`, `15b`, `17`; Thiên Cơ `03a`, `03c`; Thiên Lương `04`; Liêm Trinh `04`; Thất Sát `04`; Thái Âm `13a`), adding **Thiên Cơ**. S3 (D8-L-AGREE) lifts 3 more, and per G-3 cannot be added later without a new contract version, so the Owner should decide S3 in the same record or knowingly forgo it. PVE needs an explicit "effect cannot be audited" owner note. Open sub-questions (OQ-3, OQ-4, F1, F4, W1A-YEAR-PILLAR, M3W2B-STEM-BRANCH-LIST, OQ-5) stay open.

Ranking by actual simulated gain: **D-8a S1+S2 (11, three new stars) > D-8 S1+S2 (11, one new star) > D-8 S3 (3) > D-3 (0 alone) > D-1/D-6 (0 in production until R6 exists)**.

**Not done, by design:** no adoption record, no pin, no activation, no engine-cast verification after adoption (there is nothing adopted to verify). When the Owner adopts, the post-adoption steps are: reviewed PR adds the record and pin; re-run `menhCoverageAudit.mjs closed`; compare against the simulation unit by unit; then author whole-cell editorial cohorts for the newly verified units.

## 6. Where other palaces stand

Only `thien_di:vu_khuc` has released content outside Mệnh. 13 non-Mệnh cells are compiled (all `REF001_PACKET` units): `phu_mau:thai_am` (5), `phuc_duc:liem_trinh` (5), `phuc_duc:tham_lang` (3), `dien_trach:cu_mon` (4), `quan_loc:thien_tuong` (7), `no_boc:thien_dong` (10 authored / 6 compiled), `no_boc:thien_luong` (2), `thien_di:that_sat` (5), `tat_ach:thai_duong` (3), `tu_tuc:thien_co` (6 / 4), `phu_the:tu_vi` (9 / 6), `phu_the:pha_quan` (3). `tai_bach:that_sat` is `SOURCE_LIMITED`. None has a gate-closed verification, because the M3 verified definition needs two premise-clean engine-cast witnesses, and Ref001 packet units carry the Ref001 chart oracle only.

**Next evidence-ready cohort (recommended):** `thien_di:that_sat` (5 units, same palace as the already released `thien_di:vu_khuc`, so the Thiên Di editorial and UI path is proven) or `phu_the:pha_quan` (3 units, smallest). Either needs: a positive and a negative engine-cast witness per unit, Vietnamese editorial content with polarity and co-host disclosures, a digest-bound registered AI verification by a fresh reviewer, and the wave-unit executor extension if the units are not Ref001-packet units. This is a separate focused PR and is not started here.

## 7. Report against the brief

1. **Newly released interpretations and digests:** none. Nothing is legitimately releasable on this base without the items above, and no gate was weakened to change that.
2. **Newly covered stars or cells:** none; counts stay 6/14 and 7/168.
3. **Verified vs unresolved:** 17 verified (16 released, `09` held); 25 Thiên Đồng units compiled, 0 verified; `pha_quan:20` verified but withheld on DSP-64.
4. **D-8 / D-8a readiness:** proposals complete and unchanged; D-8a S1+S2 first, then D-8 S1+S2(+S3). Awaiting Owner.
5. **Source/editorial findings:** `15b`'s scope is unstated and must be encoded as an UNRESOLVED LIVE_PEER, not an exclusion; `09` would be CONTESTED at Tí/Ngọ and still APPLIES at Mão/Dậu; B19D19 has no new evidence.
6. **UI/API:** unchanged; no release record changed, so no new HTTP/UI behavior to test.
7. **Next cohort:** relation-successor mechanism + J2:219 sweep (engineering + research) for Liêm Trinh `09`/`05`/`13`; on adoption, the D-8a 11-unit cohort; otherwise `thien_di:that_sat`.

## 8. Update 2026-11-02 (branch `claude/p1-menh-blockers-p2`): releases and a KNOWN DEFERRED deployment blocker

This record's §1 and §7 describe the state at `7a33727e`. This branch later released 7 more records (artifact 16/19 to 23/23; ledger v7: 12 of 168 cells; Mệnh stars with a released reading still 6/14). Nothing in D-8, D-8a, Phá Quân `20` or Thiên Đồng B19D19 changed: all stay WITHHELD pending Owner rulings, and no Owner decision was made or assumed.

### KNOWN DEFERRED deployment blocker: do not ship this branch to an image

Owner directive 2026-11-02 defers Docker, image packaging and deployment. `deploy/backend.Dockerfile` and the image file list were **not** touched. As a result the test `declared production image data supports canonical checks and real released-fixture execution; missing input withholds` (`backend/test/v3PublicGateway.test.mjs`) **fails, unedited and unskipped** (full backend suite at `8aa5dd07`: 1890 of 1891 pass, this is the 1).

Files the V3 derivation reads that the Dockerfile `COPY` set does not include (everything else, including `backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json` and `wave2-witness-successors.v1.json`, is already covered by `COPY backend/src ./src`):

1. `docs/knowledge/research/v3-m3-menh-liem-trinh-09-editorial/candidates.authored.json`
2. `docs/knowledge/research/v3-ref001-cohost-editorial-1/candidates.authored.json`

Without them an image fails closed (`V3_SOURCE_OR_DEFINITION_INVALID`, no V3 record served). The failing test additionally needs those two paths in its declared file list. Both changes are Docker/packaging work and wait for an explicit Owner reactivation.

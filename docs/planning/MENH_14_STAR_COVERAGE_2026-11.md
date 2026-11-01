# Mệnh 14-star coverage audit (P1, November 2026)

**Status:** an evidence record for [MASTER_ROADMAP](MASTER_ROADMAP.md) §M3 Stage 1 and §5 rows 3–5. Base `main` `45f2d557`.

**Author:** Lead P1, an AI agent (Claude Opus 5.5, `claude-opus-5-5`), with Sonnet implementation subagents.

**This audit is not authority.** It is not an owner decision, an adoption, an editorial verification or a release. It creates no adoption record and no pin. Every unit stays `WITHHELD`. An AI recommendation is not adoption.

> **Addendum 2026-11-01 (wave 2e, Thiên Đồng).** The JSON was regenerated with the same four commands after [wave 2e](../knowledge/research/v3-m3-menh-wave2e-thien-dong-units/README.md) was registered as Wave 2 family `wave2e`. Only the `thien_dong` star row changes: **25 / 25** M3 units authored / compiled (17 READY_PENDING_DECISION, 8 ENCODABLE_PENDING_RESEARCH), 139 engine-cast witnesses (all pass), **0** allowlisted READY, **0** verified. Totals: 338 registered, 328 compiled, 1,576 observations, 0 failing; the gate-closed and simulated counts below are unchanged (the wave 2e units are not M3 domain-contract units, so simulation leaves them closed). Stars with ≥1 verified unit stay **6 of 14**; stars with ≥1 authored unit are now **14 of 14**. The tables below keep the 45f2d557 figures. The 168-cell view is the new [ledger v3](../knowledge/research/v3-p2-cell-coverage-ledger-v3/README.md); ledger v2 is unchanged.

Machine-readable data: [`MENH_14_STAR_COVERAGE_2026-11.json`](MENH_14_STAR_COVERAGE_2026-11.json), with `contentSha256` over its body. Regenerated ledger: [`v3-p2-cell-coverage-ledger-v2`](../knowledge/research/v3-p2-cell-coverage-ledger-v2/README.md).

## 1. Method and reproduction

`backend/scripts/menhCoverageAudit.mjs` is read-only. It writes nothing, and it never uses evaluator output as an oracle.

```sh
node backend/scripts/menhCoverageAudit.mjs closed                                 > closed.json   # ~1 min
node backend/scripts/menhCoverageAudit.mjs simulate SIMULATED_ALL                 > all.json      # ~8 min
node backend/scripts/menhCoverageAudit.mjs simulate SIMULATED_ALL_PROFILE_APPROVED > r6.json      # ~10 min
node backend/scripts/menhCoverageAudit.mjs combine closed.json all.json r6.json  > docs/planning/MENH_14_STAR_COVERAGE_2026-11.json
```

**Gate closed** is production today. It uses the real loaders, with no adoption record and empty pins.
- It runs `verifyP2Wave1` and `verifyP2Wave2`: 1,437 ENGINE_CAST observations on 124 + 372 distinct real engine casts.
- Both verifications pass, with **0 failing observations**.

**Verified** follows the definition in `m3DomainContractMetrics.mjs`. The unit must be positive-eligible, and it must have two premise-clean witnesses:
- one whose literal `witness.expected` and actual result are both positive;
- one whose literal and actual result are both `DOES_NOT_APPLY`.

**Simulation** uses `SIMULATED_ADOPTION_TEST_ONLY`. It is hypothetical, never adoption, and it is used only to rank decisions.

**Cross-check.** The totals reproduce the committed runtime record exactly ([M3_DOMAIN_CONTRACT_RUNTIME](../engineering/M3_DOMAIN_CONTRACT_RUNTIME.md#metrics-actual-evaluation)):

| Mode | Eligible | Verified | Partial | Lifted |
| --- | ---: | ---: | ---: | ---: |
| Gate closed | 20 | 17 | 3 | — |
| Simulated, unapproved profile | 57 | 46 | — | 37 |
| Simulated, R6 profile approval | 88 | 53 | — | 68 |

The per-decision "alone" counts also match [DOMAIN_ACTIVATION_PACKAGES §3.0](DOMAIN_ACTIVATION_PACKAGES_2026-11.md).

## 2. The 14 stars at Mệnh

How to read the columns:
- **M3** counts the Mệnh wave units: authored, then compiled.
- **Ref001 / legacy** counts the Ref001 packet units and the legacy migrated contextual candidates (`CSI-*`). The legacy candidates are evaluation context only, with no engine-cast witness oracle.
- **Arbitrary-chart executable:** every compiled unit is evaluated by `evaluateV3Batch` on any prepared engine-cast chart. The wave units were exercised on 496 different real casts, not Ref001 alone. Each registry already has a per-cell entry point (`evaluateP2IntegrationCell`). A cell entry point with cross-registry peer context is proposed in the separate runtime PR (§5); it is pending and not on `main`. No public route reaches the wave units: the public executor `v3Execution.js` compiles only Ref001-packet units.
- **Main blockers** lists the four largest blocker groups by unit count (from `classifyBlocker`). A unit can carry several groups. All counts are in the JSON.
- **Released** is 0 for every star.

| Star | M3 authored / compiled | Ref001 / legacy | Allowlisted READY | Verified (gate closed) | Partial | Main blockers (unit blocker groups) | Unlock path |
| --- | --- | --- | ---: | --- | --- | --- | --- |
| Tử Vi | 4 / 4 | 0 / 27 | 0 | 0 | — | D8_REG 4, BODY 2, OPEN 2, D8A 2 | No simulated decision lifts a unit. Needs research (身, 命身相遇) plus reviewed successor encodings; the legacy candidates need migration and witnesses. |
| Thiên Cơ | 21 / 21 | 0 / 0 | 0 | 0 | — | D1 14, D8_EX 12, D3 8, D8_REG 7 | **D-8 S1+S2** → `03a`, `03c` |
| Thái Dương | 44 / 44 | 0 / 0 | 0 | 0 | — | D1 25, D8_ATT 18, D3 16, D8_EX 11 (also OPEN 9, SET 9, BODY 8, DN 5) | **D-1/D-6 with S2 (`["S1","S2","S3","S4"]`, DN-COMBINED) + D-8 S3** → `04d`. The other brightness units also need a real R6 profile approval. |
| Vũ Khúc | 24 / 23 | 0 / 0 | 3 | `03a`, `04a` | `16a` | D1 11, SET 10, D3 9, D8_ATT 9 | D-8a → `02`; D-8 S1–S3 → `04b` |
| Thiên Đồng | **0 / 0** | 0 / 33 | 0 | 0 | — | — | **No V3 unit at all.** Needs authoring (J2 passage located) and migration of the 33 legacy candidates. |
| Liêm Trinh | 35 / 34 | 0 / 0 | 3 (+`05` review-withheld) | `08a`, `09` | `15b` | D8_ATT 16, D1 14, D3 14, D8_EX 10 | D-8 S1+S2 → `04`; D-8 S3 → `08b`; D-3 L-10 + D-8 → `11b`, `13` |
| Thiên Phủ | 1 / 1 | 20 / 0 | 0 | 0 | — | D8_ATT 1, D8_REG 1 (M3); the Ref001 units are 4 `BLOCKED_MIGRATION`, 14 with unresolved operands, 2 executable | The Ref001 units have no engine-cast oracle. Add engine-cast witnesses; no decision lifts the M3 unit. |
| Thái Âm | 27 / 27 | 0 / 0 | 2 | `05a`, `05b` | — | D1 16, D8_ATT 11, D3 9, D8_EX 9 | D-8a → `02`; D-8 S3 → `05c`, `05d`; D-8 S1+S2 → `13a` |
| Tham Lang | 27 / 25 | 0 / 0 | 0 | 0 | — | D1 21, D8_EX 13, D8_REG 10, D8_ATT 8 | **D-8a** → `05a` |
| Cự Môn | 30 / 30 | 0 / 0 | 3 | `04`, `05`, `06` | — | D1 19, D8_EX 12, D8A 6, D8_REG 5 | D-8a → `08d`; D-8 S1+S2 → `20` |
| Thiên Tướng | 20 / 19 | 0 / 0 | 1 | `04c` | — | D8_EX 9, D1 8, D8A 5, D8_REG 5 | **D-8 S1+S2** → `03`, `15a`, `15b`, `17`; D-8a → `02` |
| Thiên Lương | 23 / 22 | 0 / 0 | 0 (`06b` review-withheld) | 0 | — | D1 12, D8_EX 11, D8_ATT 9, D8A 5 | **D-8a** → `02`, `07a`; D-8 S1+S2 → `04` |
| Thất Sát | 27 / 26 | 0 / 0 | 0 | 0 | — | D1 13, D8_EX 11, D8_REG 8, D8_ATT 7 | D-8 S1+S2 → `04`; D-8a → `19` |
| Phá Quân | 30 / 27 | 0 / 0 | 8 | `04a`, `05`, `07`, `10a`, `12`, `14`, `20` | `23` | D1 12, D8_ATT 10, SET 8, BODY 7 | **D-8a** → `02`, `03`, `24a` |
| **Total** | **313 / 303** | 20 / 60 | **20** | **17** | 3 | | |

- **Stars with at least one verified unit today:** 6 of 14 (Phá Quân, Vũ Khúc, Liêm Trinh, Thái Âm, Cự Môn, Thiên Tướng).
- **Stars with at least one released Mệnh reading:** **0 of 14**.
- Unit ids above omit the prefix (`P2M3:<star>:menh:` for Wave 1 Phá Quân/Vũ Khúc; `M3:menh:<star>:` otherwise; `M3W2:menh:` for Tử Vi / Thiên Phủ). Full ids, blockers, predicate needs and witness counts are in the JSON.
- **Correction to CURRENT_STATUS §4 ("27 cells").** The waves cover **13** Mệnh cells, not 14: `menh:thien_dong` has no V3 unit. The authored-cell count is **26/168** (§6).

## 3. Cheapest path to the first releasable Mệnh units (no unadopted domain decision)

**Candidates.** The **17 gate-closed verified units** need no domain decision. Each is allowlisted READY, has a passing engine-cast positive and negative witness, and is evaluated with production authority.

| Unit | Source | Clause | Polarity | Witnesses |
| --- | --- | --- | --- | ---: |
| `P2M3:pha_quan:menh:04a` | J2:367 | 喜紫微有威權 | favourable | 5 |
| `P2M3:pha_quan:menh:05` | J2:367 | 六癸甲生人，坐子午宮者位至三公 | favourable | 3 |
| `P2M3:pha_quan:menh:07` | J2:367 | 丙戊生人，命坐辰戌丑未，與紫微同垣或對居，富貴不小 | favourable | 4 |
| `P2M3:pha_quan:menh:10a` | J2:368 | 子午入廟 | neutral | 3 |
| `P2M3:pha_quan:menh:12` | J2:369 | 丙戊生人主困 | unfavourable | 3 |
| `P2M3:pha_quan:menh:14` | J2:370 | 甲庚丙生人不耐久 | unfavourable | 3 |
| `P2M3:pha_quan:menh:20` | J2:377 | 破軍子午會文昌，左右雙雙入廟廊… | favourable | 3 |
| `P2M3:vu_khuc:menh:03a` | J2:183 | 最喜甲己生人福厚 | favourable | 4 |
| `P2M3:vu_khuc:menh:04a` | J2:183 | 會貪遇火化吉為上格 | favourable | 4 |
| `M3:menh:cu_mon:04` | J2:292 | 六庚六丁生人，辰戌安命卻不富貴 | unfavourable | 3 |
| `M3:menh:cu_mon:05` | J2:292 | 子午宮安命，丙戊生人孤寡夭折 | unfavourable | 3 |
| `M3:menh:cu_mon:06` | J2:292 | 六甲生人居卯宮雖入廟，與擎羊同度破局平常論 | unfavourable | 3 |
| `M3:menh:thien_tuong:04c` | J2:312 | 天相又能化廉貞之惡 | favourable | 3 |
| `M3:menh:liem_trinh:08a` | J2:219 | 六甲生人命坐寅申者上格 | favourable | 4 |
| `M3:menh:liem_trinh:09` | J2:219 | 六丙生人命坐子午卯酉，橫發橫破不耐久 | mixed | 4 |
| `M3:menh:thai_am:05a` | J2:254 | 最喜六壬戊生人，在亥卯未宮立命合局 | favourable | 4 |
| `M3:menh:thai_am:05b` | J2:254 | 乙庚戊生人居亥宮立命上格 | favourable | 3 |

**Recommended first cohort: complete verified cells, not a polarity selection.** Take all 7 verified Phá Quân × Mệnh units (`04a`, `05`, `07`, `10a`, `12`, `14`, `20`). That is 4 favourable, 1 neutral and 2 unfavourable.
- The next cohort is the remaining 10 verified units, cell by cell.
- Polarity is never a selection filter (OD-INTERP-02). A cohort is a whole cell's verified set, so no favourable unit is released ahead of an equally verified unfavourable unit of the same cell.
- `cu_mon:05` (孤寡夭折) must be released with the policy's no-certain-mortality framing, never hidden or softened.

**What blocks release (not a domain decision; these belong to Lead P0 and the release owner):**
1. **Not a release candidate.** None of the 17 is a candidate in `backend/src/knowledge/v3Release/v3-release.v1.json`. It has 4 non-Mệnh candidates.
2. **Not reachable from the public path.** The public executor (`v3Execution.js`) compiles only Ref001-packet units. A wave-unit candidate needs a reviewed executor/content extension.
3. **No editorial review yet.** Each needs Vietnamese editorial content and a digest-bound registered AI editorial verification under Release governance V2.
4. **Witness gaps.** The 3 partial units (`pha_quan:23`, `vu_khuc:16a`, `liem_trinh:15b`) lack a positive literal witness. They need a reviewed witness successor before they can count as verified. Frozen packets are not edited.

## 4. Decision recommendations for the owner (one per decision; AI recommendation, not adoption)

The counts are units lifted on at least one witness chart **in simulation only**. "Verified" means the simulated positive and negative literal both match. A lifted positive is always `APPLIES_UNDER_CONVENTION` ("theo quy ước của B3"), never `APPLIES`. Publication stays `WITHHELD` until Release governance V2 is met per record.

Adoption follows [M3_DOMAIN_CONTRACT_RUNTIME §Future D-8 / D-8a adoption](../engineering/M3_DOMAIN_CONTRACT_RUNTIME.md#future-d-8--d-8a-adoption-no-signing). It needs:
- an explicit Owner instruction, for example the exact written form `ADOPT <decisionId> at <full reviewedCommit>: <statements>.`;
- an immutable `docs/planning/adoption/<id>.adoption.json`;
- its pin in `adoptionPins.json`, in a reviewed PR accepted on main.

| Decision | Recommended statement set | Simulated unlock (Mệnh) | New stars with ≥1 verified unit | Notes |
| --- | --- | --- | --- | --- |
| **D-8a** (`M3-DFR-D8A/1`) | **ADOPT S1, S2** | **15 lifted alone, 11 newly verified**: pha_quan ×3, vu_khuc, cu_mon, thien_tuong, thien_luong ×2, that_sat, thai_am, tham_lang | Thiên Lương, Thất Sát, Tham Lang | Highest single-decision unlock. Solo-host charts only, with a complete inventory and `COMPUTED` calendar. Co-hosted charts stay `UNRESOLVED` (SCOPE-1 decisive), so no co-host reading is chosen. |
| **D-8** (`M3-DFR-D8/1`) | **ADOPT S1, S2, S3, S4** | S1+S2 (D8-REG): **11 lifted alone, 11 newly verified**. S3 (D8-L-AGREE/2): 3 lifted and verified alone. With S1+S2 it also lifts 3 more jointly (`vu_khuc:04b`, `vu_khuc:16b`, `liem_trinh:28`), of which 1 is newly verified (`vu_khuc:04b`). | Thiên Cơ, plus Thiên Lương and Thất Sát also via D-8 | S3 is determinate only where every recorded alternative agrees; it is required by D3-HUA-AGREE. **G-3:** a record is one-shot per contract version, so S3 cannot be added later without a new contract version. PVE stays not adopted. The withheld sub-questions (OQ-3, OQ-4, F1, F4, W1A-YEAR-PILLAR, M3W2B-STEM-BRANCH-LIST, OQ-5, "which entry governs the pair") stay open. |
| **D-3** (`M3-DFR-D3/1`) | ADOPT S1, S2, S4 (L-10); add S3 only together with D-8 S3 | **0 alone.** 2 joint with D-8 S1+S2 (`liem_trinh:11b`, `:13`). | — | Low priority. The 庚/辛/壬 profile disputes stay visible as `TU_HOA_PROFILE_DEPENDENT`. |
| **D-1/D-6** (`M3-DFR-D1D6/1`) | Lower priority than D-8a/D-8. When the Owner decides it, decide **every** statement in the single record (G-3). The activation package's options are `["S1","S3","S4"]` or `["S1","S2","S3","S4"]`. Only the S2 variant opens the Thái Dương path; S2 (DN-COMBINED) remains the Owner's call. | DN-COMBINED with D-8 S3 lifts `thai_duong:04d`, which is verified. DN-COMBINED alone also lifts `thai_duong:04c`, which is not verified. D1 lifts 0 in production: it returns `PROFILE_NOT_APPROVED` until an R6 profile approval record exists. That record needs reviewers who actually reviewed the table, and no reviewer may be fabricated. Whether an AI reviewer counts toward R6 is an open Owner question. | Thái Dương (via DN-COMBINED) | With a simulated R6, D1 alone would lift 12 more. |

**Combined D-8 (S1–S4) + D-8a (S1, S2), simulated:**
- verified units 17 → **43**;
- stars with at least one verified unit 6 → **10** of 14.

**With D-1/D-6 decided including S2 (DN-COMBINED) added:** 44 verified units; 11 of 14 stars.

**What decisions cannot unlock:** Tử Vi, Thiên Phủ and Thiên Đồng. They need research, authoring and witnesses (§2).

The activation package's fidelity notes D-F1…D-F4 still apply. In particular, literals written while decisions were pending must be re-stated at activation, and every closure needs per-unit editorial review.

## 5. Arbitrary-chart runtime (Stage 2): what was and was not Ref001-locked

**Already chart-generic.** The P2 evaluator (`evaluateV3Batch`), the Ref001 corpus (`evaluateP2Cell`), the per-registry cell (`evaluateP2IntegrationCell`) and cross-wave evaluation all accept any prepared engine-cast chart. The palace-dossier tests already build dossiers on three non-Ref001 casts.

**Ref001-locked:**
- **Per-cell evaluation with cross-registry peer context.** This was missing on `main`. `evaluateP2IntegrationCell` evaluates one registry at a time, so no cell entry point used the cross-registry Rule E peers.
  - **Pending, in the separate runtime PR (not on `main` until it merges):** `evaluateP2CrossWaveCell` and a multi-cell variant in `crossWave.js`. They run one full cross-registry peer evaluation, project cells by identity, and return `NOT_EVALUABLE` unless calendar certainty is `COMPUTED`.
  - **Its tests** check differential equality on real engine casts:
    - against `evaluateP2Cell`, for every Ref001 cell on the Ref001 chart and three other casts. Source-blocked records are compared by result and error codes;
    - against the per-registry path, for Mệnh cells of 4 stars on 2–3 witness casts each;
    - against the literal witnesses, for allowlisted READY units.
- **P4 dossier membership.** `palaceDossiers.js` keeps its pinned 119 units. Extending it is a separately reviewed P4 successor (M6 handoff step 3; Codex-owned), and this audit does not change it.
- **Public executor.** `v3Execution.js` is P0/release scope (§3).

**Predicates `birth_year_branch` and `body_palace` were not implemented.** [Wave 1A handoff §4](../knowledge/research/v3-m3-menh-wave1a-units/ENGINEERING_HANDOFF.md) defines their facts (`chart.lunar.chiName`; `thanPalaceId`). Implementing them now would unlock **0** units, for three reasons:
1. Every consumer unit (7 `birth_year_branch`, 26 `body_palace`) encodes the need as a frozen `unresolved` placeholder. Using the predicate requires a reviewed research successor encoding.
2. 25 of the 26 `body_palace` units and 6 of the 7 `birth_year_branch` units carry other uncovered blockers.
3. Several body readings are open (身命 = both, either, or Thân cư Mệnh), and choosing one would be a domain choice.

The only single-blocker cases are `thai_duong:05a` (申生人, YB only) and `thai_am:03a` (身若逢之, BODY only, reading "in or met by" open). They are the right targets for a future research successor plus predicate PR.

## 6. 168-cell ledger (regenerated as a new version)

The version 1 ledger is hash-pinned in the frozen manifest, and its own runtime pins are stale. Version 2 is a new packet: [`v3-p2-cell-coverage-ledger-v2`](../knowledge/research/v3-p2-cell-coverage-ledger-v2/README.md).

| State | Cells |
| --- | ---: |
| RELEASED | 0 |
| VERIFIED | 6 |
| COMPILED | 20 |
| AUTHORED (not compiled) | 0 |
| SOURCE_LIMITED | 1 |
| NO_UNIT | 141 |

- **Cells:** authored or better 26, verified 6, released 0.
- **Units:** 399 counted, 376 compiled, 17 verified, 0 released.

## 7. Next tasks

1. **P0/release owner:** decide whether the first Mệnh cohort (§3) enters a V3 release candidate set. That needs an executor/content extension for wave units, editorial content and a registered AI editorial verification.
2. **Owner:** if desired, issue the D-8a then D-8 instructions (§4). Then a reviewed PR adds the records and pins, and the metrics are re-run against the accepted base.
3. **Research (Claude):**
   - Thiên Đồng × Mệnh authoring;
   - Tử Vi and Thiên Phủ engine-cast witnesses;
   - positive witnesses for the 3 partial units;
   - successor encodings for `thai_duong:05a` and `thai_am:03a`, with the `birth_year_branch` and `body_palace` predicates.
4. **Codex (P4):** a reviewed palace-dossier successor that consumes `evaluateP2CrossWaveCell` membership.

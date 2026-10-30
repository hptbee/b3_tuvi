# Engineering handoff: M3 Mệnh wave 2c (Codex P / Codex B)

This handoff is AI domain research by Claude (claude-opus-5-5). It is research only: `method: NONE`, `releaseAuthority: NONE`. Every unit is `publication: WITHHELD`. Nothing in this packet changes runtime behaviour.

## 1. What to encode

`wave2c-units.json` is built by Sonnet per `SONNET_BUILD_SPEC.md`. It has 98 units, laid out like the wave 1b units, with the extra fields listed in §5.

| Status | Count | Action |
| --- | ---: | --- |
| READY | 2 | Encode now: `thai_am:05a` and `thai_am:05b`, stem-and-seat clauses with no convention. `05a` has a live peer (J2:256), so a matching Mão chart evaluates CONTESTED. `thai_duong:04c` is no longer READY: its 第一廟所 is a seat-grade claim inside M3W2C-DN-GRADE. |
| READY_PENDING_DECISION | 54 | Encode now. Each stays fail-closed until its D-1, D-3 or D-8 blocker is decided. |
| ENCODABLE_PENDING_RESEARCH | 29 | Encode with placeholders. They stay UNRESOLVED until a definition exists (殺, 吉星, 惡殺, 四墓, 反背, 正照/反照, 守照官祿, 會同陽, 沖破). |
| NEEDS_PREDICATE | 11 | Wait for H-P2-1: day_night_birth (3), body_palace (5), birth_year_branch (3). |
| MIGRATION_PENDING | 2 | `tham_lang:08a` → CSI-v1-tu_vi-menh-22 and `tham_lang:08b` → CSI-v1-tu_vi-menh-21, both on primary J2:274. Migrate them (H-P1-3) and add the menh:tham_lang anchor. **Do not encode them twice.** This agrees with the existing-content reconciliation inventory. |

## 2. Predicate requirements (H-P2-1)

None of these is enabled by this packet. Do not add a guessed operator.

| Predicate | Units | Requirement |
| --- | --- | --- |
| `day_night_birth` | thai_duong:02b, 02c, 02d | J2 states no boundary. AM-DAY-NIGHT stays `PROPOSED_NOT_ADOPTED`.<br>Unruled candidate definitions, recorded only:<br>• DN-A: hour branches 卯–申<br>• DN-B: 寅–未<br>• DN-C: 辰–酉<br>• DN-D: clock 06:00–18:00<br>• DN-E: sunrise to sunset (needs the birthplace)<br>The predicate needs a reviewed `definitionRef`. Required fixtures:<br>• a 午-hour chart and a 子-hour chart (agreed under every set)<br>• a boundary-hour chart (寅/卯/辰/申/酉/戌), where the sets disagree<br>• an unknown-hour input, which must evaluate UNRESOLVED<br>The witnesses already include the agreed and boundary cases (`dayNightResults`). |
| `body_palace` | thai_duong:04a, 04b; thai_am:03a, 11a, 16; exclusion arms of the TD table rows | AM-BODY. These clauses are about the star in the Thân palace (身). They reach a Mệnh cell when Thân cư Mệnh, and for 身命 / 命和身 they need both. `chartFacts.thanPalace` is already observed. |
| `birth_year_branch` | thai_duong:05a, 05b; tham_lang:07 (via W1A-YEAR-PILLAR) | Read the lunar year branch. tham_lang:07 is an exact analogue of wave 1a pha_quan (丙戊寅). |
| `brightness_any_palace` | thai_am:06a, if 入廟 is read as Thái Dương's grade | AM-BRIGHTNESS-LOCATION. Grade the Sun at its actual seat under the bound profile of the source. |

## 3. D-1 (brightness)

- Brightness leaves use the evaluator grammar: letters, always UNRESOLVED. Each leaf also carries `nodes[].sourceWords`, the words exactly as J2 writes them. Use those words, never the letters, when the source-bound evaluator (`sourceBrightness.js`, unwired) is adopted.
- `SCH.BRIGHTNESS/SOURCE_BOUND_W2` is a projection: it shows what each unit would give if OD-D1-D6 were adopted. It is not an outcome. It follows R12–R16 (閑 set rule, no referent → UNRESOLVED, 利/利益 pending, words distinct). Wave 1's `SEAT_LABEL_OWN_TABLE` is not reused (R17).
- Thái Dương leaves have one more open reading, `SCH.BRIGHTNESS/DN_GRADE`, under which the grade follows the birth time (J2:164). Dispute M3W2C-DN-GRADE (OWNER_DECISION_REQUIRED) must be settled before any Thái Dương grade leaf is wired.
- Table rows use the seat-label precedent, with GRADE_AS_CONDITION not computable (as in wave 1b).

## 4. D-3 (Tứ Hóa)

- The primary result guards **every** Hóa operand, including `tu_hoa` carrier leaves, which wave 1b's evaluator left unguarded. This keeps TU_HOA_BINDING_UNRESOLVED.
- Each witness records `tuHoaProfileResults` for the five complete profiles (the whole tree under one profile) and `tuHoaCrossProfile` (L-10). These are fixtures for D3_IMPLEMENTATION_SPEC §5, tests 1–5:
  - Sensitive units (Canh/Tân/Nhâm): `tuHoa.sensitiveStems`.
  - Non-sensitive units: thai_am:12 and tham_lang:15b. Their profiles never disagree.
- 化X readings follow one rule: right after the host it means the host carrier; in an added list it means the marker in the host palace. The other reading is always an RU.READING_OPEN alternative (`MARKER_IN_HOST`, `HOST_CARRIER`), so it can be decisive.
- LIVE_PEER relations must be reachable under at least one profile with the guard lifted. `witness-verification.json` → `summary.livePeerReachability` records this, and the validator checks it.
- Concessive Hóa (J2:164 雖化權祿, J2:174 命強化祿也無益) is **not** a condition. Its conditional reading is a recorded alternative (`RU.READING_OPEN/CONCESSIVE_AS_CONDITION` on thai_duong:06b).

## 5. Fields beyond wave 1b

| Field | Meaning |
| --- | --- |
| `nodes[].sourceWords` | The J2 grade words of a brightness leaf. |
| `nodes[].dayNight` | `DAY` or `NIGHT` on a day_night_birth placeholder. |
| `brightnessProjection` | Per-leaf W2 projection: MATCH seats and pending seats with their reasons. |
| `tuHoa` | Hóa operands, the profiles, `sensitiveStems` and the L-10 rule. |
| `dayNight` | Day/night nodes, the alternative ids, and `chosen: null`. |
| `planRowGap` | `OUTSIDE` or `EXTENDS`: authored text the plan row's segments omitted (J2:258, J2:274). |
| `healthStatus` | `TRADITIONAL_SYMBOLIC_NOT_MEDICAL` (Rule G). |
| Witness `tuHoaProfileResults`, `tuHoaCrossProfile`, `dayNightResults`, `observed.hourBranch` | Per-witness D-3 and day/night evidence. |
| Top level: `packetDisputes`, `planGaps`, `dayNightAlternatives` | Disputes, gaps and the alternative set. |

## 6. Conventions (all unruled; D-8 unless noted)

| Convention | Origin | Status |
| --- | --- | --- |
| ATT-CONT, W1A-YEAR-PILLAR | Wave 1a, reused | Their INDEPENDENT and STEMS_ONLY alternatives replace the node by TRUE on either side. |
| M3W1B-EX-DOMAIN, M3W1B-ATT-SCOPE, M3W1B-ROW-SEAT | Wave 1b, reused | M3W1B-EX-DOMAIN applies unchanged. It adds one mechanical refinement: an arm subsumed by an included arm (absorption) is listed under `notIncluded` with the reason. |
| DSP-40 | SPECS lead ruling (OPEN dispute) | Registered locally, unchanged. |
| M3W2C-SEAT-SPLIT, M3W2C-SEAT-PAIR | New, this packet | Two-seat rows that DSP-40 does not rule. |

## 7. Limits

- J2 (the iztro transcription) is the only retained witness. The QA layer belongs to the same family.
- Engine placements come from production output (F-01). Expected results are reproduced by the engine, so they are not independent goldens.
- Domain tags and the EX-DOMAIN arm selection are B3 classifications.
- Adverse kin, longevity, health and morality clauses are kept whole (OD-INTERP-02). They are traditional images, never predictions (Rule G).

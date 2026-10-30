# D-3 implementation spec: complete-profile Tứ Hóa infrastructure

**Audience:** the implementer (Sonnet) and Codex B (M3 predicates).
**Decision context:** [OD_D3_TUHOA_DECISION](../planning/OD_D3_TUHOA_DECISION.md) records **no adoption**.
**Evidence:** [v3-d3-tuhoa-authority](../knowledge/research/v3-d3-tuhoa-authority/README.md).

This spec covers only infrastructure that is safe without an owner decision and changes no output:

- a new typed module of complete Tứ Hóa profiles;
- strict validation of the profile set;
- deterministic selection by exact profile id;
- rejection of invalid and unknown profiles;
- a convention identity for each profile;
- source traceability for every cell;
- tests.

The module is **not wired** into chart casting, normalisation, overlays or interpretation.

## 0. Hard constraints

1. **Create only these files:**
   - `backend/src/knowledge/tuHoa/profiles.v1.json`
   - `backend/src/knowledge/tuHoa/tuHoaProfiles.js`
   - `backend/test/tuHoaProfile.test.mjs`
   - `backend/test/tuHoaProfileCells.test.mjs`
   - `backend/test/tuHoaProfileRuntimeParity.test.mjs`
2. **Do not edit:**
   - `backend/src/data/tuHoaMap.json`, `backend/src/engine/tuviRules.mjs`, `backend/src/engine/schoolProfile.js`, `backend/src/engine/normalizeChart.js`;
   - `backend/src/time/**`, `backend/src/knowledge/modernMajorMutagenBinding.js`, `backend/src/knowledge/semantics/**` (including `interpretationV3/**` and `profiles/tu-hoa-school-tables.v1.json`);
   - brightness files, release-governance files, `backend/scripts/runTests.mjs`;
   - anything under `docs/knowledge/**`, and `scripts/research/frozen-research-manifest.json`.
   - The orchestrator registers the three tests in `runTests.mjs` `unitTests`.
3. **No existing file may import the new module in this PR.** A test enforces this (§4.1 T-12).
4. **Expected cell values come from the research packet** (`docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json`) and from the literal anchors in §4.2. They never come from `tuHoaMap.json` or engine output. The only exception is the `RUNTIME_ENGINE` parity check, whose purpose is to compare against the engine.
5. **Never mix cells from two profiles in one calculation.** There is no override, patch, merge, per-stem or per-slot selection API. There is no implicit fallback: a missing, unknown or malformed id throws.
6. **ESM**, Node ≥ 20, no new dependencies. Use `node:crypto` for hashing. Import JSON with `with { type: 'json' }`, as the repo does.

## 1. Data file `backend/src/knowledge/tuHoa/profiles.v1.json`

Exact top-level keys, in this order:

```json
{
  "schema": "b3/tu-hoa-profiles/v1",
  "status": "INFRASTRUCTURE_ONLY_NOT_WIRED",
  "authority": "Complete single-source Tứ Hóa profiles from the D-3 research packet. No profile is adopted; RUNTIME_ENGINE remains the only chart-casting table (OD-D3-TUHOA/v1).",
  "evidencePacket": { "path": "docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json", "lfSha256": "<sha256 of that file, LF-normalised>" },
  "stems": ["Giáp","Ất","Bính","Đinh","Mậu","Kỷ","Canh","Tân","Nhâm","Quý"],
  "slots": ["hoa_loc","hoa_quyen","hoa_khoa","hoa_ky"],
  "defaultChartCastingProfileId": "RUNTIME_ENGINE",
  "profiles": [ ...five profile objects, in the order below... ]
}
```

**Profile order:** `quanshu-ming-w1-ai`, `quanshu-qing-ws2`, `t1-tan-bien-8-23`, `iztro-nanpai-2f00e2ab`, `RUNTIME_ENGINE`. This is the same order as `profiles[]` in the packet.

**Profile object.** Exact keys, in this order:

| Key | Value |
| --- | --- |
| `profileId` | copied from packet `profiles[i].profileId` |
| `version` | `1` |
| `witness` | packet `profiles[i].witness` (`MING_W1_AI`, `QING_WS2`, `T1_TANBIEN`, `IZTRO_DOC`, `RUNTIME`) |
| `sourceId` | packet value (`null` for `RUNTIME_ENGINE`); must exist in `docs/knowledge/sources.json` `sources[].sourceId` when not null |
| `sourceClass` | packet value |
| `status` | `RESEARCH_PROFILE_NOT_ADOPTED`, or `DEFAULT_CHART_CASTING_UNCHANGED` for `RUNTIME_ENGINE` only |
| `flags` | string array. `quanshu-ming-w1-ai`: `["AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED","INTERNALLY_INCONSISTENT_CANH"]`. `t1-tan-bien-8-23`: `["SINGLE_WITNESS_TAN_QUYEN"]`. `iztro-nanpai-2f00e2ab`: `["MODERN_SELF_LABELLED_NANPAI"]`. `RUNTIME_ENGINE`: `["NO_DECLARED_SOURCE","OBSERVED_EQUAL_IZTRO_NANPAI"]`. `quanshu-qing-ws2`: `[]` |
| `rows` | object with exactly the 10 stem keys in `stems` order. Each value is an array of 4 catalog star ids in slot order (Lộc, Quyền, Khoa, Kỵ), copied from packet `profiles[i].rows` |
| `contentSha256` | `sha256(JSON.stringify(stems.map(st => [st, rows[st]])))` (UTF-8, no spaces). Must equal the packet's value |
| `trace` | see below |

**`trace` for the four research profiles:**

```json
{ "packetWitness": "<witness>", "rowLines": { "<stem>": { "path": "<packet cells[].sources[witness].path>", "line": <int>, "lineSha256": "<hex>" } } }
```

Take each stem's entry from any packet cell of that stem (`cells[c].sources[witness]`). All 4 cells of a stem share one line.

**`trace` for `RUNTIME_ENGINE`:**

```json
{ "file": "backend/src/data/tuHoaMap.json", "encoding": "keys 0-9 = Giáp..Quý; display names", "lfSha256": "<packet inputs[key=runtime].sha256>" }
```

You may produce the file with a throwaway script that reads the packet. **Do not commit the script.** The committed JSON is the artifact. Two-space indentation, trailing newline.

## 2. Module `backend/src/knowledge/tuHoa/tuHoaProfiles.js`

Imports allowed:
- `./profiles.v1.json`;
- `../../data/tuHoaMap.json` (read-only, parity check only);
- `../../engine/starCatalog.js` (`getStarById`, `listCatalogStars`);
- `node:crypto`.

Nothing else.

### 2.1 Exports (exact names)

```js
export const TU_HOA_SLOTS;              // frozen ['hoa_loc','hoa_quyen','hoa_khoa','hoa_ky']
export const TU_HOA_STEMS;              // frozen ['Giáp',...,'Quý'] (index = engine canYearIndex 0..9)
export const TU_HOA_PROFILE_IDS;        // frozen array of the 5 ids in file order
export const DEFAULT_CHART_CASTING_PROFILE_ID; // 'RUNTIME_ENGINE' (documentation constant; never used implicitly)
export function validateTuHoaProfileSet(data);           // -> { ok: boolean, errors: string[] } ; never throws
export function getTuHoaProfile(profileId);               // -> deeply frozen profile object
export function tuHoaRow(profileId, stemIndex);           // -> frozen [{ slot, starId }] x4
export function tuHoaCarrier(profileId, stemIndex, slot); // -> starId
export function tuHoaConventionIdentity(profileId);       // -> frozen { profileId, version, contentSha256, witness, sourceId, status }
export function placeTuHoa(profileId, stemIndex, palaceStars); // see 2.4
export function tuHoaCarriersAcrossProfiles(stemIndex, slot, profileIds); // see 2.5
export function verifyRuntimeEngineProfile();             // -> { ok, mismatches: string[] }
```

### 2.2 Load-time behaviour

- At import, run `validateTuHoaProfileSet(data)`. If `ok` is false, **throw** `Error('Invalid Tứ Hóa profile set: ' + errors.join('; '))`. Nothing in production imports the module yet, so this cannot affect the server.
- Then deep-freeze the data and build a `Map` from id to profile.
- Do **not** run `verifyRuntimeEngineProfile()` at import. It is a function the tests call.

### 2.3 `validateTuHoaProfileSet(data)`: strict rules

Push a distinct, stable error string for each violation. Use the codes in brackets as message prefixes, e.g. `'PROFILE_KEYS quanshu-qing-ws2'`.

1. **[TOP_KEYS]** `data` is a plain object whose keys equal exactly the 8 keys of §1, in any order. Extra or missing keys fail.
2. **[AUTHORITY]**, **[DEFAULT_ID]**, **[EVIDENCE_PACKET]** `authority` equals the pinned statement; `defaultChartCastingProfileId` equals `DEFAULT_CHART_CASTING_PROFILE_ID`; `evidencePacket` is exactly `{path, lfSha256}` with the packet path and a 64-hex hash. **[PINNED_HASH]** Each profile's `contentSha256` equals the `{profileId -> contentSha256}` map pinned in the module (values equal the packet's `profiles[]`); a self-consistent recomputed hash is not enough, so hybrids and edited profiles are rejected. **[WITNESS]**, **[SOURCE_CLASS]** Values come from the packet's enums. **[RUNTIME_PARITY]** The `RUNTIME_ENGINE` rows equal `tuHoaMap.json` through the catalog (the module imports the table for this). Carriers are limited to the 14 majors plus Tả Phù, Hữu Bật, Văn Xương, Văn Khúc. Ids are unique case-insensitively. Every `trace` carries `lfSha256`, and trace paths are normalized `docs/` paths without `..`. **[SCHEMA]** `schema === 'b3/tu-hoa-profiles/v1'`. **[STATUS]** `status === 'INFRASTRUCTURE_ONLY_NOT_WIRED'`.
3. **[STEMS]** `stems` deep-equals the 10 names. **[SLOTS]** `slots` deep-equals the 4 ids.
4. **[PROFILE_COUNT]** `profiles` is an array of length ≥ 1. **[PROFILE_ID]** Each `profileId` matches `/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/`. **[DUPLICATE_ID]** Ids are unique.
5. **[PROFILE_KEYS]** Each profile has exactly the keys of §1. **[VERSION]** `version` is a positive safe integer.
6. **[ROWS]** `rows` has exactly the 10 stem keys. Each value is an array of length 4.
   - **[CARRIER]** Every element is a string with `getStarById(id)` defined and `category` in `chinh_tinh` or `phu_tinh`. A `tu_hoa` id or an unknown id fails.
   - **[ROW_DISTINCT]** The 4 carriers in a row are distinct.
7. **[CONTENT_HASH]** The recomputed `contentSha256` equals the stored value.
8. **[PROFILE_STATUS]** `status` is in `{RESEARCH_PROFILE_NOT_ADOPTED, DEFAULT_CHART_CASTING_UNCHANGED}`. **[DEFAULT]** Exactly one profile has `DEFAULT_CHART_CASTING_UNCHANGED`, and its id equals `defaultChartCastingProfileId`.
9. **[SOURCE]** `sourceId` is a string, or `null` only for the default profile.
10. **[TRACE]** For research profiles, `trace.rowLines` has the 10 stem keys and each entry has `path` (string starting `docs/`), integer `line ≥ 1` and 64-hex `lineSha256`. For the default profile, `trace.file === 'backend/src/data/tuHoaMap.json'`.
11. **[FLAGS]** `flags` is an array of non-empty strings.
12. **[DUPLICATE_CONTENT]** No two profiles share a `contentSha256`, **except** that a research profile may equal the default. Record it, do not fail. In the shipped data `iztro-nanpai-2f00e2ab` equals `RUNTIME_ENGINE`. Expose this as `getTuHoaProfile(id).flags` only; do not alias ids.

The function must not read files. Line hashes are verified by tests, not at runtime.

### 2.4 Selection and lookup

- **`getTuHoaProfile(profileId)`**
  - If `typeof profileId !== 'string'` or the id is not registered (exact, case-sensitive; no trim, no alias, no default), throw `RangeError('Unknown Tứ Hóa profile: ' + String(profileId))`.
  - `undefined` and `null` therefore throw.
- **`tuHoaRow(profileId, stemIndex)`**
  - `stemIndex` must be an integer with `0 ≤ stemIndex ≤ 9`; otherwise throw `RangeError('Invalid stem index: ' + String(stemIndex))`. Strings (`'6'`), floats, `NaN`, negatives and `10` all throw.
  - Returns a frozen array of 4 frozen `{ slot, starId }` objects, in slot order.
- **`tuHoaCarrier(profileId, stemIndex, slot)`**
  - `slot` must be one of `TU_HOA_SLOTS`; otherwise throw `RangeError('Invalid Tứ Hóa slot: ' + String(slot))`.
- **`placeTuHoa(profileId, stemIndex, palaceStars)`**
  - `palaceStars` is a plain object or `Map` from palace key (string) to an array of catalog star ids.
  - For each slot, find the palace keys whose array contains the carrier.
  - Return a frozen array of 4 objects `{ slot, carrierStarId, palaceKey }`. `palaceKey` is `null` if the carrier is absent; there is no fallback to another star.
  - If the carrier appears in more than one palace, throw `Error('Carrier in more than one palace: ' + id)`.
  - Never read stars of another profile.
- **`tuHoaConventionIdentity(profileId)`**: a frozen subset of the profile, for recording in a chart or report reference.

### 2.5 `tuHoaCarriersAcrossProfiles(stemIndex, slot, profileIds)`

This is the primitive for the M3 predicates (§5).

- `profileIds` is **required**. It must be a non-empty array of distinct registered ids; otherwise throw a `RangeError`.
- Returns frozen `{ stemIndex, slot, byProfile: { [id]: starId }, carriers: [sorted distinct starIds], determinate: carriers.length === 1, carrier: determinate ? carriers[0] : null }`.
- It never chooses among disagreeing carriers.

### 2.6 `verifyRuntimeEngineProfile()`

- Map every display name in `tuHoaMap.json` to a catalog id: the unique `listCatalogStars()` entry whose `displayName` is exactly that name. A missing or duplicated match is a mismatch.
- Compare with `RUNTIME_ENGINE.rows`, keyed `String(stemIndex)` → stem name.
- Return `{ ok: mismatches.length === 0, mismatches }`, with entries like `'Canh:hoa_ky expected thien_dong got …'`. Never throw.

## 3. Behaviour that must not change

- Chart casting keeps reading `tuHoaMap.json` directly.
- Every existing chart, normalized chart, modern decadal overlay, contextual-leaf result, formula result and V3 report stays byte-identical.
- `chartRef.tuHoaTable` stays `'RUNTIME_ENGINE'`.

**Future wiring (not in this PR).** Any later PR that wires this module must:

- keep the modern decadal overlay on its own iztro profile (`iztro-pinned-menh-cuc-decadal-mutagen`), never on the natal default;
- record `tuHoaConventionIdentity()` in the chart reference;
- go through owner adoption (OD-D3 §6).

## 4. Tests

Use `node:test` and `node:assert/strict`. Read docs files with `fs.readFileSync(...,'utf8').replaceAll('\r\n','\n')`. Resolve paths from `new URL('../../', import.meta.url)`, i.e. the repo root as seen from `backend/test/`.

### 4.1 `backend/test/tuHoaProfile.test.mjs`: validation, selection, rejection, identity

| # | Test |
| --- | --- |
| T-01 | `validateTuHoaProfileSet(shipped)` → `{ok:true, errors:[]}`. `TU_HOA_PROFILE_IDS` deep-equals the 5 ids in order. `DEFAULT_CHART_CASTING_PROFILE_ID === 'RUNTIME_ENGINE'`. |
| T-02 | Each rule in §2.3: clone the shipped data (`structuredClone`), break exactly one thing and assert `ok:false` with an error starting with the bracketed code. Required mutations: (a) extra top key; (b) wrong schema; (c) stems reordered; (d) a profile missing `trace`; (e) `version: 0`; (f) a row of length 3; (g) carrier `'hoa_ky'`; (h) carrier `'not_a_star'`; (i) duplicated carrier in a row; (j) edited cell without updating `contentSha256` (CONTENT_HASH); (k) two default profiles; (l) duplicate profileId; (m) `sourceId: null` on a research profile. |
| T-03 | `getTuHoaProfile` throws `RangeError` for `undefined`, `null`, `''`, `'runtime_engine'` (case), `' RUNTIME_ENGINE'` (space), `'quanshu'` (prefix), `42`, `{}` and `'iztro'`. It never returns another profile. |
| T-04 | `tuHoaRow` and `tuHoaCarrier` throw `RangeError` for stem `-1`, `10`, `1.5`, `NaN`, `'6'` and `null`, and for slot `'loc'`, `'Hóa Lộc'`, `undefined` and `3`. |
| T-05 | Determinism: 1,000 calls of `getTuHoaProfile(id)` return the identical (`===`) frozen object. `Object.isFrozen` holds for the profile, `rows`, every row and every `tuHoaRow` element. Assigning to a row element in strict mode throws `TypeError`. |
| T-06 | No contamination API: the module's export names deep-equal the list in §2.1. No export accepts a rows object. `tuHoaRow('quanshu-ming-w1-ai', 8)[2].starId === 'thien_phu'` and `tuHoaRow('RUNTIME_ENGINE', 8)[2].starId === 'ta_phu'` in the same process; reading one never changes the other. |
| T-07 | `tuHoaConventionIdentity(id)` has exactly the keys `{profileId, version, contentSha256, witness, sourceId, status}`. `contentSha256` equals the packet `profiles[i].contentSha256`. |
| T-08 | `tuHoaCarriersAcrossProfiles`: throws without `profileIds`, with `[]`, with duplicates and with an unknown id. Examples: `(0,'hoa_ky', all)` → determinate `thai_duong`. `(6,'hoa_ky', all)` → not determinate, carriers `['thien_dong','thien_tuong']`. `(8,'hoa_khoa', all)` → `['ta_phu','thien_phu']`. `(7,'hoa_quyen', all)` → `['thai_duong','thien_luong']`. `(6,'hoa_ky',['quanshu-qing-ws2','RUNTIME_ENGINE'])` → determinate `thien_dong`. |
| T-09 | `placeTuHoa`: with `{A:['thai_am','thien_dong'], B:['thien_tuong']}` and stem 6, Ming → `hoa_khoa` at `A` (Thiên Đồng) and `hoa_ky` at `B`; runtime → both at `A`. A carrier absent from every palace → `palaceKey:null`, no substitute. A carrier in two palaces → throws. |
| T-10 | `verifyRuntimeEngineProfile()` → `{ok:true, mismatches:[]}`. |
| T-11 | Sources: every non-null `sourceId` exists in `docs/knowledge/sources.json`. |
| T-12 | Not wired: scan every `.js`/`.mjs` file under `backend/src` and `backend/scripts`. No file outside `backend/src/knowledge/tuHoa/` contains `knowledge/tuHoa/` or `tuHoaProfiles`. |

### 4.2 `backend/test/tuHoaProfileCells.test.mjs`: all 40 cells from source evidence

1. **Load the packet.**
   - Load `tuhoa-authority.json`.
   - Assert its LF sha256 equals `profiles.v1.json` `evidencePacket.lfSha256`.
   - Assert `status.decision === 'NO_ADOPTION'`.
2. **Re-verify traceability against the witness bytes.**
   - For every packet cell and every witness in `cells[].sources`: recompute sha256 of line `line` of `path`. Hash the LF text of the single line plus `'\n'`. It must equal `lineSha256`, and the line must contain `raw`.
   - For every research profile, every `trace.rowLines` entry must hash the same way.
3. **Check the 40 cells per profile.** For each of the 4 research profiles, all 10 stems and all 4 slots:
   - `tuHoaCarrier(id, s, slot) === packetCell.sources[witness].starId`;
   - `witness` = `MING_W1_AI` / `QING_WS2` / `T1_TANBIEN` / `IZTRO_DOC`.
   - That is 160 assertions; each failure message names the cell id.
   - Also assert `packetCell.sources.IZTRO_CODE.starId === tuHoaCarrier('iztro-nanpai-2f00e2ab', …)` for all 40.
4. **Independent literal anchors.** Type these yourself; do not derive them:

   | Cell | Ming | Qing | T1 | iztro | RUNTIME_ENGINE |
   | --- | --- | --- | --- | --- | --- |
   | Canh `hoa_khoa` | thien_dong | thai_am | thai_am | thai_am | thai_am |
   | Canh `hoa_ky` | thien_tuong | thien_dong | thien_dong | thien_dong | thien_dong |
   | Tân `hoa_quyen` | thai_duong | thai_duong | thien_luong | thai_duong | thai_duong |
   | Nhâm `hoa_khoa` | thien_phu | thien_phu | ta_phu | ta_phu | ta_phu |

   Also check one invariant row per profile: Giáp = `liem_trinh, pha_quan, vu_khuc, thai_duong`; Mậu = `tham_lang, thai_am, huu_bat, thien_co`.
5. **Agreement structure.** Exactly the 4 cells above differ among the 5 profiles; the other 36 cells are equal in all 5. Exactly 7 stems are fully invariant: Giáp, Ất, Bính, Đinh, Mậu, Kỷ, Quý.
6. **No cross-profile contamination.**
   - For each research profile, every one of its 40 cells equals its own witness column.
   - Build every hybrid that swaps one disputed cell in from another profile, e.g. Ming rows with Nhâm Khoa = `ta_phu`. Its recomputed hash may equal a registered profile only when the rows are cell-for-cell that whole profile (for example Qing with Nhâm Khoa = `ta_phu` is the iztro table); that is a complete profile, not a hybrid.
   - `validateTuHoaProfileSet` must reject that hybrid set with `CONTENT_HASH` if its stored hash is left unchanged, and with `PINNED_HASH` if the hash is recomputed. The guarantee is the pinned packet hash per profile id, not self-consistency.

### 4.3 `backend/test/tuHoaProfileRuntimeParity.test.mjs`: the existing default is unchanged

1. **Byte-identical chart output.**
   - Spawn a child process: `node --input-type=module -e "<script>"`, with cwd = `backend/`. The script imports **only** `./src/engine/tuviRules.mjs`.
   - Grid: the 60 valid (stem 0..9, branch 1..12 with `stem % 2 === (branch - 1) % 2`) pairs × `{day:1, month:1, hour:1}`, `{day:15, month:6, hour:7}`, `{day:30, month:12, hour:12}` × gender `1` and `-1`.
   - For each grid point it computes `JSON.stringify(calculateTuVi(stem, branch, day, month, hour, gender))` and prints `sha256` of the concatenation, joined by `'\n'`.
   - In the test process, first `import` the new module, then compute the same digest over the same grid. Assert the two are equal. This proves that importing the module leaves the output unchanged.
2. **Marker parity.**
   - For every grid chart, collect palace → catalog ids. Use `findStarOnChart` from `../src/engine/starNames.js` and the catalog `displayName` map. Strip the brightness suffix: `findStarOnChart` already returns `name`.
   - Call `placeTuHoa('RUNTIME_ENGINE', stem, palaceStars)`.
   - For each slot, the engine's `Hóa Lộc` / `Hóa Quyền` / `Hóa Khoa` / `Hóa Kỵ` palace index must equal `palaceKey`.
3. **Source table unchanged.** The LF sha256 of `backend/src/data/tuHoaMap.json` equals the `RUNTIME_ENGINE.trace.lfSha256`, which is the packet's `inputs[key=runtime].sha256`.
4. **Research profiles really differ on charts.** On these fixture charts (`calculateTuVi(stem, branch, day, month, hour, 1)`), `placeTuHoa` under the named profile is compared with `RUNTIME_ENGINE`. Four fixtures put the slot in a different palace; the three marked **same palace** coincide. These are engine observations recorded by the packet's build; assert them through the module:

   | Fixture | Args | Profile / slot | Runtime carrier palace | Profile carrier palace |
   | --- | --- | --- | --- | --- |
   | FX-CANH-1 | (6, 1, 1, 1, 1) | Ming `hoa_khoa` | Thái Âm @ Hợi (12) | Thiên Đồng @ Sửu (2) |
   | FX-CANH-1 | same | Ming `hoa_ky` | Thiên Đồng @ Sửu (2) | Thiên Tướng @ Dần (3) |
   | FX-CANH-2 | (6, 1, 1, 1, 10) | Ming `hoa_khoa` | Thái Âm @ Ngọ (7) | Thiên Đồng @ Ngọ (7), **same palace** |
   | FX-NHAM-1 | (8, 1, 1, 1, 1) | Qing `hoa_khoa` | Tả Phù @ Thìn (5) | Thiên Phủ @ Tị (6) |
   | FX-NHAM-2 | (8, 1, 5, 1, 1) | Qing `hoa_khoa` | Tả Phù @ Thìn (5) | Thiên Phủ @ Thìn (5), **same palace** |
   | FX-TAN-1 | (7, 2, 1, 1, 1) | T1 `hoa_quyen` | Thái Dương @ Sửu (2) | Thiên Lương @ Tị (6) |
   | FX-TAN-2 | (7, 2, 1, 1, 2) | T1 `hoa_quyen` | Thái Dương @ Mão (4) | Thiên Lương @ Mão (4), **same palace** |

   If a fixture no longer reproduces, fail with a message that says engine star placement changed. Do not edit the expectation silently.

### 4.4 Commands (all must pass)

```
cd backend
node --test test/tuHoaProfile.test.mjs test/tuHoaProfileCells.test.mjs test/tuHoaProfileRuntimeParity.test.mjs
node test/placement.tables.test.mjs
node --test test/luuHaProfile.test.mjs   # or: node test/luuHaProfile.test.mjs
cd .. && node docs/knowledge/research/v3-d3-tuhoa-authority/validate.mjs
git diff --stat origin/main -- backend/src/data backend/src/engine backend/src/time backend/src/knowledge/semantics   # must be empty
```

## 5. Handoff to Codex B: M3 Tứ Hóa predicates

**Scope.** Codex B owns `backend/src/knowledge/semantics/interpretationV3/**`. This handoff defines semantics and fixtures only.

**What stays in place until the owner adopts.** Wiring the predicates so that units leave `UNRESOLVED` changes interpretation output. It is therefore **OWNER_ADOPTION_REQUIRED** (OD-D3 §6, second question). Until then:

- implement and test the evaluator as a pure function in new files;
- keep `TU_HOA_BINDING_UNRESOLVED` (`applicability.js:110`, `p2Encoding.js:72-76`, `p2ExecutionPlan.js:7-11`) in place;
- the 14 Wave 1 D-3 units stay `UNRESOLVED`.

### 5.1 Operand forms in the frozen Wave 1 units

1. **Carrier leaf** `{op:'tu_hoa', target, star, hoa}`. Its meaning: the star `star` is in palace `target` **and** carries transformation `hoa` from the natal year stem.
   - Per profile `p`: `holds_p = (tuHoaCarrier(p, stem, hoa) === star) && starIn(target, star)`.
2. **Marker operand.** A Hóa id (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`) inside `starIds` or `starId` of any spatial leaf (`star_present`, `same_palace`, `tam_phuong_tu_chinh`, `opposite`, …). Its meaning: the Hóa marker sits in the palace of its carrier.
   - Per profile `p`: replace the marker by `tuHoaCarrier(p, stem, slot)` and evaluate the spatial leaf on that carrier's palace (`placeTuHoa`).

### 5.2 Rule (L-10)

- Evaluate the whole unit tree once per profile in `TU_HOA_PROFILE_IDS`. All five are used; none is skipped for low confidence, and that is disclosed.
- If every profile gives the same tri-state result, that is the result.
- Otherwise the result is `UNRESOLVED` with:
  - `reasonCode: 'TU_HOA_PROFILE_DEPENDENT'`;
  - `blocker: 'D-3'`;
  - `details: { stem, cells: [{ slot, byProfile }] }` from `tuHoaCarriersAcrossProfiles` for each Hóa operand actually reached.
- Never evaluate one leaf under one profile and another leaf under a different profile.
- `chartRef.tuHoaTable` remains `RUNTIME_ENGINE`. The cross-profile evaluation is a property of interpretation, not of the cast chart.

### 5.3 Expected sensitivity (from the packet, `m3Impact`)

| Unit | Operands | Sensitive stems |
| --- | --- | --- |
| P2M3:pha_quan:menh:21b | pha_quan/hoa_loc, hoa_quyen, hoa_khoa | none |
| P2M3:vu_khuc:menh:05a | hoa_loc | none |
| P2M3:vu_khuc:menh:06b | hoa_ky | Canh |
| P2M3:vu_khuc:menh:08 | hoa_ky (stem gate Đinh/Kỷ/Canh) | Canh |
| P2M3:vu_khuc:menh:09 | hoa_ky (gate Ất/Tân) | none |
| P2M3:vu_khuc:menh:10 | hoa_ky (gate Giáp/Đinh/Kỷ/Canh) | Canh |
| P2M3:vu_khuc:menh:11 | hoa_ky (gate Mậu/Nhâm) | none |
| P2M3:vu_khuc:menh:12 | hoa_ky (gate Giáp/Ất) | none |
| P2M3:vu_khuc:menh:13 | hoa_ky (gate Mậu/Tân) | none |
| P2M3:vu_khuc:menh:14 | vu_khuc/hoa_quyen | none |
| M3:menh:cu_mon:07a | hoa_ky | Canh |
| M3:menh:cu_mon:07c | hoa_ky | Canh |
| M3:menh:cu_mon:07b | hoa_loc, hoa_quyen, hoa_khoa | Canh, Tân, Nhâm |
| M3:menh:cu_mon:18 | hoa_loc, hoa_quyen, hoa_khoa | Canh, Tân, Nhâm |

**Required tests for Codex B.**

1. For every "none" unit, cross-profile evaluation never returns `TU_HOA_PROFILE_DEPENDENT` on any chart. Use the §4.3 grid plus FX charts.
2. For every sensitive unit, there is a Canh (or Tân / Nhâm) witness chart where the profiles disagree, and the evaluator returns `UNRESOLVED` with `TU_HOA_PROFILE_DEPENDENT`.
3. On the FX-*-2 same-palace charts, a marker operand on the disputed slot is determinate.
4. On a Giáp chart (`calculateTuVi(0,1,1,1,1,1)`: Lộc @ Sửu, Quyền and Khoa @ Tị, Kỵ @ Ngọ), every marker operand is determinate.
5. A mutation that evaluates one leaf under a different profile from the rest of the tree must be caught by a test.

### 5.4 Separate blockers this does not lift

- **Carrier-binding and lexical guard.** 化吉 can be a generic word (wave-2 lexical warning), and 化祿 can be read as natal or temporal. These questions remain `TU_HOA_BINDING_UNRESOLVED` research items.
- **D-1 and D-8 conventions** on the same units.
- **Temporal Tứ Hóa (F-12).** The decadal overlay stays iztro-scoped.

# Phase 5D.1 WS4 — Major-Star J1-Contract Proposal (`MDC-CT13-06-J1/1`) & Supporting-34 Exhaustion Record

> **Governance Lock (`INERT` / `PROPOSED_NOT_ADOPTED` / `WITHHELD`):** `contractId: "MDC-CT13-06-J1/1"` | `proposalState: "PROPOSED_NOT_ADOPTED"` | `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false` | `winner: null` | `netting: false` | `scoring: "NONE"`.

- **Proposal Package:** [`j1-contract-proposal.v1.json`](./j1-contract-proposal.v1.json)
- **Canonical `packageSha256`:** `b4f7fad2471b22f7f4d1cff6458ac78a459085187f668fe6d52c22296c41b50d`
- **Source Inputs:** [`ws3-major5-classical-research.v1.json`](../phase5d1-editorial-and-evidence-recovery/ws3-major5-classical-research.v1.json), [`ws4-supporting34-source-recovery.v1.json`](../phase5d1-editorial-and-evidence-recovery/ws4-supporting34-source-recovery.v1.json), [`qa-that_sat-excerpt.txt`](../../../knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt), [`qa-tham_lang-excerpt.txt`](../../../knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt), [`thien-luong-tat-ach-j1/README.md`](../thien-luong-tat-ach-j1/README.md), [`derived-juan2.txt`](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt).

## 1. Proposed J1 Major-Star Contracts (`3` Cells, `15` Live `ENGINE_CAST` Witnesses)

All `3` cells remain strictly `PROPOSED_NOT_ADOPTED` / `INERT` / `WITHHELD` pending explicit Owner contract rulings (`OD-CT13-06_OPTION_B`, operand identity/scope rulings, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03`) and local J1 capture where missing (`thien_luong:tat_ach`):

1. **`that_sat:dien_trach` (`P2:that_sat:dien_trach:1`) — `4` live witnesses (`ws3`):**
   - Local J1 span (`qa-that_sat-excerpt.txt:3`): `會刑囚於田宅、父母，刑傷父母，產業難留。`
   - Executable AST alternatives: `OPEN:XING_QIU_IDENTITY` (`thien_hinh` vs `kinh_duong`) × `J2:772` conflict/exclusion (`same_palace(dien_trach, [that_sat, liem_trinh])`, `七殺同自置`).
   - Discriminators: `TS-DT-W1-VAR-A-THIEN-HINH` (`1970-09-16 h16`), `TS-DT-W2-VAR-B-KINH-DUONG` (`1971-07-22 h12`), `TS-DT-W3-CONFLICT-J2-772-SUU` (`1970-07-01 h16`), `TS-DT-W4-NEG-SOLO-NGO` (`1970-01-25 h20`).
2. **`tham_lang:tat_ach` (`P2:tham_lang:tat_ach:1`) — `5` live witnesses (`3` `ws3` + `2` new discriminators):**
   - Local J1 span (`qa-tham_lang-excerpt.txt:3`): `疾厄與羊陀暗殺交並，酒色之病。`
   - Executable AST alternatives: `or_TPTC` vs `and_TPTC` for `羊陀交並` (`dist(kinh_duong, da_la)=2`, `0/518,400` `same_palace`) × `OPEN:AN_SHA_OPERAND_SET` (`hoa_ky` vs `dia_khong`/`dia_kiep`/`thien_hinh` vs `陰煞` absent from `99`-star catalog; `cu_mon` is always `+1 mod 12`, `0/518,400` TPTC).
   - Discriminators: `TL-TA-W1-OR-ONLY-KINH-KY` (`1971-03-19 h0`, `or_TPTC` only), new **`TL-TA-W2-NEW-AND-TPTC-WITH-KY`** (`1971-03-07 h12 m`, both `kinh_duong` & `da_la` in TPTC + `hoa_ky`), new **`TL-TA-W3-NEW-AND-TPTC-NO-KY`** (`1970-01-01 h12 m`, both `kinh_duong` & `da_la` + `dia_khong`/`dia_kiep`/`thien_hinh` in TPTC, zero `hoa_ky`), `TL-TA-W4-NEG-SOLO-NO-YANG-TUO` (`1970-03-10 h12`), `TL-TA-W5-NEG-ABSENT` (`1974-01-01 h0`).
3. **`thien_luong:tat_ach` (`P2:thien_luong:tat_ach:1`) — `6` live witnesses (`5` `ws3` + `1` new `J2:669` discriminator):**
   - Local locator-only reference (`thien-luong-tat-ach-j1/README.md`): `居奴僕、疾厄、相貌作豐餘之論。` and `在奴僕疾厄作豐餘之論。` (`fullMonographCommittedLocally: false`, blocked by `MISSING_LOCAL_J1_FILE_CAPTURE` + `J1_FENG_YU_SCOPE`).
   - Conflict/exclusion clauses: `J2:666` (`same_palace(tat_ach, [thien_luong, thien_co])`) and `J2:669` (`same_palace(tat_ach, [thien_luong, thien_dong]) AND any(4 sat in tat_ach)`).
   - Discriminators: `TLU-TA-W1-SOLO-CLEAN` (`1970-01-04 h16`), `TLU-TA-W2-SOLO-HOA-HINH` (`1982-07-04 h0`), `TLU-TA-W3-EXCLUDED-J2-666` (`1970-01-10 h20`), new **`TLU-TA-W4-NEW-EXCLUDED-J2-669`** (`1970-08-16 h14 m`, triggers `J2:669` `thien_dong+thien_luong+hoa_tinh+linh_tinh` exclusion), `TLU-TA-W5-CANH-DA-LA-TRIET` (`1970-02-16 h4`), `TLU-TA-W6-NEG-ABSENT` (`1974-01-01 h4`).

## 2. Preserved `KEEP_DERIVED_NO_NEW_DIRECT_SOURCE` Major Cells (`2` Cells)

- `that_sat:tai_bach` (`P2:that_sat:tai_bach:1`) — `NO_STANDALONE_CLASSICAL_CLAUSE` (`SOURCE:NO_ENTRY_IN_J1_J2_J3_AND_W1_J4`).
- `thien_luong:phuc_duc` (`P2:thien_luong:phuc_duc:1`) — `NO_STANDALONE_CLASSICAL_CLAUSE` (`SOURCE:NO_ENTRY_IN_J2_J3_W1_J4`, `OPEN:J1_THIEN_LUONG_PHUC_DUC_ANCHOR`).

## 3. Supporting-34 Source Exhaustion Reconciliation (`34` Cells)

- **`33 INSUFFICIENT`**, **`1 BLOCKED`** (`hoa_cai:menh` / `P2:hoa_cai:menh:1`, `OD-SRC-TB-01` + `TAN_TOKEN_IDENTITY_UNRESOLVED` + `EX-FF-03`).
- **`34/34` `OD-SRC-TB-01` barred**, **`0` new local admissible sources**, **`0` ready for authoring today**, **`0` Tân Biên bytes captured** across `322` filtered txt files (`288` unique blobs, `23` target stars).

## Verification

```bash
node docs/engineering/release-preparation/phase5d1-ws4-j1-contracts/verify.mjs --check
node --test docs/engineering/release-preparation/phase5d1-ws4-j1-contracts/verify.test.mjs
node --test docs/engineering/release-preparation/phase5d1-ws4-j1-contracts/wave2OverlayReviewAdapter.test.mjs
```

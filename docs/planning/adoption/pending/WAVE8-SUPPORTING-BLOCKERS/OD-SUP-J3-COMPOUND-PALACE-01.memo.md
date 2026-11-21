# `OD-SUP-J3-COMPOUND-PALACE-01` Decision Memo — Compound `財福` (`tai_bach` + `phuc_duc`) Scope & `GR-01` Isolation

> **Status:** `DRAFT_PENDING_OWNER_DECISION_INERT` (**`INERT`**).
> Technical blocker specification only: grants **no** owner adoption, source authentication (`UNRESOLVED`), rights clearance (`UNRESOLVED`), editorial approval, or public release authority (`WITHHELD`).
> Canonical JSON artifact: [OD-SUP-J3-COMPOUND-PALACE-01.spec.v1.json](./OD-SUP-J3-COMPOUND-PALACE-01.spec.v1.json), generated and verified by [build-and-verify.mjs](./build-and-verify.mjs).

---

## 1. Classical Textual Problem (`derived-juan3.txt#L555-566`, `WS3:668`, `W1 卷之五`)

In [derived-juan3.txt](../../../../knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt) (LF SHA-256 `bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b`), the closing palace-couplet sequence groups wealth and mixed-palace headings immediately before `Previous page卷二`:

| Lines | Heading / Couplet | Literal Text | LF SHA-256 |
| --- | --- | --- | --- |
| `L555–557` | `財帛` | Single-palace wealth heading + `日月夾財…` (`L556`), `左右財官兼夾拱…` (`L557`) | `a530bfa8…` / `ee1f9045…` / `76c273b1…` |
| `L558–563` | `財宅` | Compound Wealth+Property heading + 5 couplets (`紫微輔弼…`, `武曲太陰…`, `紫府武曲居財帛…`, `武曲貪狼財宅…`, `祿存守於財宅…`) | `52e93bc6…` |
| `L564` | `財福` | `財福` | `c9cee400eed9e5bfd952720e509a402841c56e1a2408f2068a50c7703524f205` |
| `L565` | `財福` couplet 1 | `權祿守財福之位出世榮華` | `450b8d69ef6d2ea85bb883dd4fac0199fcd8ec45997f725bb40ed9be8699485e` |
| `L566` | `財福` couplet 2 | `劫空臨財福之鄉生來貧賤` | `ff7d03092bafcbb426963fca89ab599e4a16b3ae06b985c10831cfba81c28648` |

Cross-witness provenance recorded in [primary-passage-collations.json](../../../../engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json):

- **WS3 mirror (`dj3-opencc-mirror-of-ws3`):** `derived-juan3.txt` is an OpenCC mirror of `WS3` (`stream-b/ws_紫微斗數全書_卷三_rev2268626.wikitext`, `fileSha256: ed327a68253a89a6e8b2962932a16f75546826ffcdd2e9e4ac419ad0f389b03b`), where line `668` (`spanSha256: 504c46b09db48330fcd38fb7bc7683a8783dbebe9787474b6e485be5ea41e6d4`) reads `劫空临财福之乡生来贫贱`.
- **W1 卷之五 truncation (`w1-7juan-vs-ws-3juan-and-ws3-truncation`):** Ming NAJ `W1` ([w1_tongyuan_H.txt](../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L67-L93), `spanSha256: adbbfb6c3ef7f9fc20155d3f39f99a28b4e91024b6a9f8ec811c596f5e09f965`) preserves six closing single-palace subsections omitted when `WS3` truncated at `WS3:668`: `福德`, `遷移`, `官祿`, `妻妾`, `奴僕`, and `疾厄` (ending `五卷終`). Notably, the standalone `W1` `福德` subsection (`L68`) records only `七殺單居福德女人娼妓無疑` and contains **no** standalone `地空` / `地劫` rule. Thus `J3:564–566` (`WS3:668`) remains genuinely attached to the compound `財福` (`tai_bach` + `phuc_duc`) heading.

---

## 2. Co-Host Geometry & `GR-01` Separation (`supGrp.js` & `tuviRules.mjs`)

- **Co-host reachability (`dia_khong:dia_kiep`):** In [tuviRules.mjs](../../../../../backend/src/engine/tuviRules.mjs) and [supGrp.js](../../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js), `dia_khong` sits at `fixChi(12 - hour + 1)` and `dia_kiep` sits at `fixChi(12 + hour - 1)`. Their co-occupancies are strictly bounded to palace branches **`[6, 12]` (`Tị` and `Hợi`)**, occurring **only** at **`Giờ Ngọ`** (`hour = 7` -> `6_Tị`) and **`Giờ Tí`** (`hour = 1` -> `12_Hợi`).
- **`GR-01` (`dia_khong` vs `thien_khong`):** `dia_khong` is strictly hour-based (`12 - hour + 1`), whereas `thien_khong` sits fixed at `fixChi(thaiTuePos + 1)` (birth-year branch `+ 1`). The two identities are never merged.

---

## 3. Affected Cohorts & Cross-Batch Inventory

All 18 batches (`supporting-wave5-batches` A–N and `supporting-thirty-campaign` P1–P4) were scanned dynamically:

- **4 Batch P3 compound-blocked units** in [batch-p3-kong-jie-j3/batch.v1.json](../../../../engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/batch.v1.json):
  - `P2:dia_khong:tai_bach:1` (`dia_khong:tai_bach`, `WITHHELD`, `NOT_REGISTERED`)
  - `P2:dia_kiep:tai_bach:1` (`dia_kiep:tai_bach`, `WITHHELD`, `NOT_REGISTERED`)
  - `P2:dia_khong:phuc_duc:1` (`dia_khong:phuc_duc`, `WITHHELD`, `NOT_REGISTERED`)
  - `P2:dia_kiep:phuc_duc:1` (`dia_kiep:phuc_duc`, `WITHHELD`, `NOT_REGISTERED`)
- **Cross-check across Batches A–N:** The only other `TOAN_THU_J3` unit across all 18 batches is `P2:thien_ma:phu_the:1` (`J3:518`, `天馬四生妻宮富貴還當封贈`) in `batch-e-supset-and-trio-ready`, which binds a single-palace `妻宮` (`phu_the`) verse and is **not** part of `OD-SUP-J3-COMPOUND-PALACE-01`.

---

## 4. Exact Owner Decision Options

- **Option A (Recommended Default — Keep Fail-Closed `UNRESOLVED`):** Keep all 4 Batch P3 units `WITHHELD` / `UNRESOLVED`. Do not silently collapse compound `財福` (`tai_bach` + `phuc_duc`) into single-palace `tai_bach` or `phuc_duc` occupancy.
- **Option B (Explicit Distributive Split + `MDC-SUPGRP/1` Co-Host Gate):** Authorize distributive application of `財福` (`J3:566` / `WS3:668`) onto `tai_bach` and `phuc_duc` **strictly under** [MDC-SUPGRP/1](../MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md) (`CO_HOST_ONLY` on `[6, 12]` at `Giờ Ngọ`/`Giờ Tí`), conditioned on separate J3/WS3 source authentication and rights clearance.
- **Option C (Defer):** Keep `OD-SUP-J3-COMPOUND-PALACE-01` inert pending further primary Ming/Qing `卷之五` / `卷三` collation and rights clearance.

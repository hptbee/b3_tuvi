# Chính tinh remaining cells (research only)

`remaining-cells.json` records, for every one of the 168 (14 stars x 12 palaces) chính tinh cells that a campaign sub-agent re-read, whether the cell is RELEASED in `backend/src/knowledge/v3Release/v3-release.v1.json` or BLOCKED. A BLOCKED row cites the exact J2 line (`derived-juan2.txt`, sha256 `b824c61e...`), the verbatim clause and a blocker type (D-1, D-3, HAO_KHONGVONG_IDENTITY, UNDEFINED_SET, KIEN_ZONE, MID_ENTRY_TAIL, H5_J2_604, TAT_ACH_J2_664, RECIPROCAL_CONTRADICTION, NO_ENTRY, or `OTHER:<CODE>`).

Rows were recomputed against the artifact at feature/chinhtinh 643020a5: cells released after the rows were written are marked RELEASED with the released unit id. Cells released earlier and never re-read have no row (77 released cells in all; 91 BLOCKED rows here).

`knownDefects` lists released units with gaps that need owner authorization to correct, and withheld-but-approved units that need a REVISIONS successor. Nothing here is an owner decision, an editorial verification, or an authentication of a source; no unit is changed by this packet.

Check: `node docs/knowledge/research/chinhtinh-remaining-cells/validate-remaining-cells.mjs` (schema, unique cells, allowed blocker types, verbatim quotes against J2).

# Engineering handoff: two private source-stated Kiếp Sát clauses

- New fixed descriptor: `supporting-kiep-sat-context-registry-pins.v1.json`.
- One context descriptor for primary source `t1-section-3.53.txt`; source family `SUPPORTING_T1`; no numeric wave.
- Unit IDs: `P2:kiep_sat:menh:1` and `P2:kiep_sat:tat_ach:1`.
- Uses existing `star_present`, Rule E, and cross-wave registry (`loadSupportingKiepSatSources`, `loadP2SupportingKiepSatContext`, `loadPublishedP2SupportingKiepSatContext`).
- `"Địa Kiếp thứ hai"` remains comparison-only: `kiep_sat` is never aliased to `dia_kiep`, and no brightness or `dia_kiep` reading is imported.
- Source authentication and rights remain `UNRESOLVED`. P0 external PDF replay was `NOT_RUN` (local PDF binary absent from disk; `pypdf` 6.20.0 vs pinned 6.10.0), so the exact frozen legacy capture `supporting-y-kiep-1/evidence/kiep-sat.txt` was copied verbatim and retained untouched.
- Coordinator/parent owns wiring shared V3 release files (`v3Inputs.js`, `v3Content.js`, `v3Policy.js`, `v3Execution.js`, `v3-release.v1.json`, `ai-release-ledger.json`, `v3CommittedRelease.mjs`), genuine eligible editorial review, and append-only research freeze updates after P0-C merges.

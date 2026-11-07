# Tài Bạch Vô Chính Diệu (VCD): research status

> AI research (Claude, claude-opus-5-5). Not an owner decision, adoption, editorial verification or release. Input: VCD research G (outside the repository, base main `3e543071`).

## Findings
1. **Configurations.** Tài Bạch has no main star in 24 (Tử Vi branch, Tài Bạch branch) configurations (`../v3-p2-tai-bach-inventory/host-patterns.json` `vcd`). Phúc Đức (the opposite palace) always holds two main stars there. Research G re-cast 6 of the 24 witnesses on the current `castLocalChart`; all reproduce.
2. **No direct source.** J2:633-662 has no statement for a Tài Bạch palace without a main star (no 無正曜 / 無星 / 空宮 / 借). The only borrowing text in J2 is J2:602 (Tử Tức). V1 p.18 is a general rule quoted second-hand and not adopted. A search of `docs/knowledge` and `backend/src/knowledge` found nothing further.
3. **Borrowing needs D-5 S3, which is not adopted.** D5-S3 is WITHHELD; see [D-5-S3-VCD-BORROWING.md](D-5-S3-VCD-BORROWING.md).
4. **Geometry must not manufacture borrowing.** That the opposite palace's main stars can be computed is a structural chart fact (e.g. `palaceDossiers.js`, `m6Evidence`, factClass CALCULATED_CHART_FACT). It is not a source statement and must not be used to serve Phúc Đức main-star readings as Tài Bạch readings.
5. **Current behaviour: neutral unavailable.** No main-star reading is served for a VCD Tài Bạch. The public `v3ChartReadings.js` has no VCD field, so even a VCD status notice would need an engineering schema change.
6. **Thất Sát.** Thất Sát has no own entry in J2 財帛宮 (inventory audit H3). Selecting Thất Sát in Tài Bạch shows the neutral unavailable message; general star knowledge stays in the optional collapsed "Kiến thức chung về sao" section.

Auxiliary-star clauses (J2:653-661) are separate supporting-star units, Codex-owned, and out of scope here.

# R1 — Missing palace coverage (Phụ Mẫu, Tử Tức, Tật Ách)

**Worker:** R1 (targeted-closure-v1).

**Self-reported model id:** `claude-opus-5-5`. My system prompt names the model "Opus 5.5" with the exact id `claude-opus-5-5`.

**Outcome: `NO_NEW_EVIDENCE`.** The inherited outcome stands, and all three palaces remain at 0 source-bound claims.

- **Phụ Mẫu:** one candidate, `R1-PM-Q1`, a Qing 卷一 Kình/Đà placement statement. It is `TEXTUALLY_SUPPORTED` and `REQUIRES_POLICY_CHANGE`.
- **Tử Tức, Tật Ách:** none (`INSUFFICIENT_EVIDENCE`).

## Files

| File | Content |
| --- | --- |
| [CANDIDATES.json](CANDIDATES.json) | Nine screened entries. Each has its source/edition ids, a locator (file:line, character length, sha256 with and without the LF, file sha256), school/profile scope, a positive predicate, exclusions, negative/boundary properties, concrete cases (`AI_DESIGNED_NOT_C9`), reachability, counterexamples, states and `approvalStillRequired`. Also holds palace summaries, missing evidence, cohort figures and the drift guard |
| [R1_COVERAGE.md](R1_COVERAGE.md) | Readable summary |
| [counts.mjs](counts.mjs) | Read-only recount, described below |

## Scope and limits

- **Sources.** Only committed text was used:
  - Juan2 iztro transcription: `derived-juan2.txt`, registered edition `iztro-juan2-2f00e2ab0c80`;
  - Juan3 iztro transcription: edition not registered;
  - Qing excerpts committed in `source-reproducibility-v3/qing-excerpts/`.
- **No new fetch.** No remote fetch was made, and no new primary evidence was acquired.
- **Protected text.** No T1, V1 or H1 text is used. Han text appears only as runs of 4 characters or fewer, or as the title 紫微斗數全書. Source lines are cited by file:line and sha256.
- **No forced content.** No content was invented to fill a palace.
  - Health, fertility and family-deterministic openings are listed only so that they are not reused later. Each is flagged and recommended `DO_NOT_PROPOSE`.
  - The single proposable candidate is framed only as attributed historical description.
- **Reachability.** It is fixed-cohort engineering reachability of the proposed predicates:
  - the production engine, read-only;
  - the 1,152 inputs of `backend/scripts/interpretationApplicability.mjs`.

  It is not population prevalence, accuracy, approval or product completion. The hypothetical 721/1152 assumes R1-PM-Q1 is approved, and it is not.
- **Not claimed.** `SOURCE_VERIFIED`, human or expert verification, a c9 case, a MET Source Review gate, a release grant or any `RECORD_GRANTS` change.
- **Rights.** `UNKNOWN`. No legal conclusion is drawn.
- **Inherited decisions.** Everything in `vietnamese-editorial-adjudication-v1/` (#112) is inherited unchanged.

## counts.mjs

`counts.mjs` writes nothing.

- **Part A is strict.** It re-hashes every locator and section range in `CANDIDATES.json`.
- **Part B is drift-guarded.** It hashes 78 guarded files (CRLF folded to LF): `backend/src/engine`, `backend/src/interpretation`, `backend/src/knowledge`, the applicability script, the claim registry, the interpretation decisions and `sources.json`.
  - While that composite equals `83c96cdabd9791baba2ae0f771ba22446e4abacc69106cdf1f67d7433f91ad4d`, it re-runs the engine. Every reachability figure must then match exactly, or the script exits 1.
  - Otherwise it warns and exits 0.
- **Cross-check.** The figures were first produced by a separate throwaway generator in the session scratchpad. `counts.mjs` is a second implementation, and the two agreed.

## Evidence receipt

### Inputs (LF sha256)

| sha256 (LF) | Path |
| --- | --- |
| `575440b4047446e29731ae9016bd9ccfff7319d9e85dcdd1539c56affa4fcff9` | docs/knowledge/research/targeted-closure-v1/CONTRACT.md |
| `db2766df0a0ce07c8aab240dd2b730df04e9bfebf3d12e8aa6fee799df0b822f` | docs/engineering/quality/INTERPRETATION_COVERAGE.md |
| `8a3a8bd3c0b6114e0ba6bb7ff91bfdb4b0485bd6b1bdee92518a9c69c5ca0a19` | docs/knowledge/research/juan2-palace/foundational-single-star-packet/CURRENT_STATUS.md |
| `65ea1705826245eb392ecc6ba2cb7a8309031e3b905fb64fcf9095f2678f89a2` | docs/knowledge/research/juan2-palace/foundational-single-star-packet/candidate-report.md |
| `e4cbdf59888759c3b1dfdf7f215d92342f0a8647dd6e0f442220f752daaaa140` | docs/knowledge/research/juan2-palace/foundational-family-packet/CURRENT_STATUS.md |
| `611407cbbc84443ba5f79c855be1c822fbe7865de6f4c51759a3774eff5411f5` | docs/knowledge/research/juan2-palace/foundational-family-packet/candidate-report.md |
| `ef08139b0dc12fdcc4164756f6944cd614e6fb57031e1a6da1197b1d3d89b215` | docs/knowledge/research/juan2-palace/foundational-family-packet/README.md |
| `e64bea56180e457366e8bd134d66310af27ff419954f20593fa2f65c8e656ceb` | docs/knowledge/research/juan2-palace/foundational-family-packet/source-identity.json |
| `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` | docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt |
| `bc1a8d8f3d124c06c3845b6a687149bd9900f06b97d86db202b6016dfeffe35b` | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt |
| `35cd825aca543f81dedc0cd375d39333d9076c342b3ac2e70d29ea7f711c5a4c` | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/source-identity.json |
| `a60cd230ea769a250df447a391ee12665298c304a1bc0bdf8e8154e0cee8bbd2` | docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/STATUS.md |
| `cc96f9f6dff93bbe1b38d711b76d8b89e805b74e6320c64908574e8e05fd3031` | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/README.md |
| `f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443` | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json |
| `82af8a3840e2b0dab93b8faff58ac9ce40afe64691bfdcf6887ca624dd1fe7f3` | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt |
| `e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875` | docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt |
| `5cd8a13631cad8002bcb46efebf107c6979ed90ac19928dc6b39b624c9a2f925` | docs/knowledge/reviews/juan2-palace/review-a.json |
| `3b3f4587a8850c44b57953a783f404663bdd429aaa5fc75e518241e614ec4b7d` | docs/knowledge/interpretation-claims.json |
| `15749672a8a7781db4ae6c8ccbdf06f58fe0b78f268e71f5eaa396c62b503671` | docs/knowledge/sources.json |
| `34dc7d54996918227ba8ab1bb88ac4904be3fa9f3e4b104e563b0a685e343e31` | backend/src/knowledge/sourcePalaceBinding.js (read only) |
| `f48da6ca2c0f2e581b1ac0780983e69b2182872d38ad9c41098948961f88d503` | backend/src/knowledge/conditional/contract.js (read only) |
| `bc353176087ab66dd9fa8f1367e17fc4e1d910b71faa2352956331367b7255f4` | backend/src/engine/conditionEval.js (read only) |
| `76d734e8428bad1d94cb7183939815b604ef605a6ceb143abad830ff0549f7c6` | backend/scripts/interpretationApplicability.mjs (read only) |

Also searched, without a full read:

- the family-packet `review-a.json`, `review-b.json` and `independent-review-a.md`/`-b.md`, for their preamble audits;
- the #112 decision files, which contain no decision on these palaces.

### Commands

- `node <scratchpad>/r1/measure.mjs`, `qing.mjs`, `examples.mjs`: read-only exploratory measurements.
- `node <scratchpad>/r1/gen.mjs <path>/CANDIDATES.json`: generator; its only write is CANDIDATES.json.
- `node docs/knowledge/research/targeted-closure-v1/r1-palaces/counts.mjs`:
  - output: `locatorsChecked 27`, `rangesChecked 3`, `guardedFiles 78`, `compositeLfSha256 83c96cda…ad4d`, `engineRecount true`, `failures []`;
  - exit 0.
- `node <scratchpad>/r1/hanscan.mjs` on all four R1 files: no CR, a trailing newline in each, and no Han run longer than 4 characters outside the title.

**Disclosure:** one read-only git command was run by mistake: `git ls-files --eol backend/src/engine/lunar.js`, to check line endings. It changed nothing. No other git command was run.

### Outputs (LF sha256)

| sha256 (LF) | Path |
| --- | --- |
| `6ea98dc8e5c763acbafcf773de314e6e6062ccdeb354a13141b42c107d3b9d1e` | CANDIDATES.json |
| `94eb5c45811c2245b28fc37f9c49c130798f2f10d9f665e2aace5af6aa553ba9` | counts.mjs |
| `0bbe861ea09caf1f8712b1d7a6f6c2f3c01a98c84e13e2ef322790dca2faacb0` | R1_COVERAGE.md |

### Key figures

- **Cohort:** input sha256 `832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630`. Current state: 647/1152 charts, 14 claims, 9 palaces.
- **R1-PM-Q1:** 190 positive / 962 negative / 0 unresolved, a gain of 74 charts (hypothetically 721/1152). Of the 190 positives, 62 fall in 四墓 birth years and 80 are preamble-sensitive.
- **Palaces with no major star:** Phụ Mẫu 170, Tử Tức 186, Tật Ách 210.
- **Boundary hours:** 576 charts use hour 6 or 18.

### Review fixes (Lead-relayed V1/V2, bounded)

1. **Valence (V1).** R1-PM-Q1 is now flagged `IMPLIES_ADVERSE_FOR_PARENTS`. The 怕臨 item sits in a generic three-palace list. The same line glosses 羊/陀 as 刑/忌 and has a 傷親 clause with Sun/Moon. J2 L818 equates Sun/Moon with the parents, and J2 L841–L842 make the 刑克 reading explicit. A wording rule now forbids any harm paraphrase (`wordingRules` in CANDIDATES.json).
2. **WS1 L440 qualifiers (V1/V2).**
   - The 北方生人 exception is added next to 四墓.
   - The omitted 卯酉 placement clause is recorded. It is expressible with the palace `branch` op and covers 24/90 Kình positives (Đà 0/100).
   - The 六甲六庚 stem clause is recorded: 24/90 Kình positives fall in Giáp/Canh years, the same structural cell. It needs a new exclusion operator, because `yearStem` holds a single stem.
3. **Structural confound (V1).** Every Kình positive is a Lộc Tồn-in-Mệnh chart with Đà in Huynh Đệ (90/90 each).
   - These figures are now in `q1StructuralChecks`, and counts.mjs checks them.
   - Re-run: `locatorsChecked 27`, `failures []`, `engineRecount true`, exit 0.
   - The guard composite is unchanged.
   - No git command was run for these fixes.

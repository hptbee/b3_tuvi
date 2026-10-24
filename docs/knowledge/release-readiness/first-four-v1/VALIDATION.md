# Validation and independent review evidence

Source/runtime baseline for the initial executed-check table below:
`095cb6fed92436f65688c25ddb710ecde7678ff8`. New readiness documents were uncommitted
working-tree additions during validation; all runtime/research/governance inputs
were byte-identical to that commit. Final documentation commit and GitHub status
are reported in the PR; local results below are **not hosted CI results**.

## Executed checks

Commands run from repository root unless `(backend/)` or `(frontend/)` is stated.
Each row uses the baseline SHA above; stdout/logs/private reviewer working notes
remain local under `work/` or ignored `.b3/readiness/` and are not deliverables.

| Command | Observed result and scope |
| --- | --- |
| `node docs/knowledge/research/star-library-v2/assemble-star-library.mjs --check` | PASS, main14 packet current, editorial skv2-editorial-3 |
| `node docs/knowledge/research/star-library-v2/validate-star-library-v2.mjs` | PASS, structure, local locator/file hashes, canonical sourceRevision/content/digest and non-granting guards |
| `node docs/knowledge/research/supporting-stars-v1/assemble-supporting-stars.mjs --check` | PASS, supporting12 packet matches |
| `node docs/knowledge/research/supporting-stars-v1/validate-supporting-stars.mjs` | PASS, equivalent supporting integrity guards |
| `RESEARCH_CI_BASE=095cb6fed92436f65688c25ddb710ecde7678ff8 node scripts/research/validate-research.mjs` | PASS, base-anchored, 2,205 frozen files, 187 records, 182 comparisons, zero problems/policy changes; no new research packet |
| `node scripts/research/freeze-research.mjs --check` | PASS, wouldAdd0 / changedExisting0; never ran freeze write |
| `node docs/knowledge/research/source-reproducibility-v3/qing-excerpts/counts.mjs` | PASS, excerpt/index/range checks; zero modern-edition leaks. Optional scratch comparison SKIPPED because B3_SCRATCH absent; not a scratch/online-source verification pass |
| `node backend/scripts/buildStarRelease.mjs --check` | PASS, 0 released /14 withheld main, 0 released /12 withheld supporting, artifacts current |
| `RESEARCH_CI_BASE=095cb6fed92436f65688c25ddb710ecde7678ff8 node scripts/release/check-star-ledger.mjs` | PASS, both ledgers/shared reviewers checked against trusted baseline; no decisions changed |
| `node --test scripts/research/validate-research.test.mjs scripts/research/audit-integrity.test.mjs scripts/research/wave2-integrity.test.mjs scripts/research/citation-remediation/planner.test.mjs scripts/research/citation-remediation/plan.integration.test.mjs scripts/release/check-star-ledger.test.mjs` | PASS, 91/91, no skips; research/citation/append-only regressions |
| `node --test docs/knowledge/research/star-library-v2/validate-star-library-v2.test.mjs docs/knowledge/research/supporting-stars-v1/validate-supporting-stars.test.mjs` | PASS, 13/13, no skips |
| `(backend/) node --test test/starLibraryV2.test.mjs test/starReleaseGates.test.mjs test/starReleaseRuntime.test.mjs test/starRuntimePackaging.test.mjs test/starRoutes.integration.test.mjs test/supportingStarContent.test.mjs test/supportingStarRelease.test.mjs test/supportingStarRoutes.integration.test.mjs test/starKnowledgeAdapterMatrix.integration.test.mjs` | PASS, 72/72, no skips; includes real HTTP all 26, isolated synthetic releases, malformed digest/gates, cross-library and private-data boundaries |
| `(frontend/) npm test -- --maxWorkers=2 --minWorkers=1 src/tuvi/starKnowledge.test.js src/tuvi/starKnowledge.transport.test.js src/tuvi/starKnowledge.contractFixtures.test.js src/components/StarMeaningPanel.test.jsx src/components/SupportingStarMeaning.test.jsx` | PASS, 157/157 across5 files; existing transport/normalizer/panel fixtures, no integration changes needed |
| `(frontend/) npm run build` | PASS; baseline production bundle built for leakage inspection |
| Canonical derivation/assertion command below | PASS, artifacts exactly match canonical output, no ledger drift, all 16 target gates GATE_NO_DECISION, pins match matrix |
| Read-only target locator recount (Python command below) | PASS, 244 embedded hashed occurrences /134 per-record distinct ranges, zero mismatch, all referenced files available; same LF/range algorithm as packet validators |
| Read-only production JavaScript scan (same Python command below) | PASS, zero exact/JSON-escaped matches for209 distinct canonical draft paragraphs of at least80 characters across26 records. Short shared labels/structural vocabulary intentionally excluded from this text-copy measurement |
| `npm run docs:links:test` and `npm run docs:links` | PASS, checker regressions and 976 Markdown files; no link exemption added |
| `git diff --check` and protected-path comparison against baseline | PASS, zero whitespace defects and no protected-path difference; only this readiness directory is staged |

Initial sandbox-only attempts could not spawn Git inside Node and therefore
failed trusted-base resolution. Those attempts are **not passes**; the explicit
baseline commands above were rerun in the network-capable executor, where Git
subprocesses worked. No `STAR_LEDGER_LOCAL_UNTRUSTED` override was used. Dependency
installation used the locked backend/frontend manifests; no lockfile changed.

## Reproduce the safe canonical snapshot

This prints identity/integrity/gate metadata only. It does not print draft meanings,
generate a reviewer packet, write a ledger/artifact or approximate eligibility.
Run the assemblers/validators above too: the evaluator intentionally delegates
sourceRevision derivation to packet construction rather than authenticating images.

```sh
node --input-type=module <<'JS'
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { LIBRARIES, readLibraryInputs, deriveRelease, libraryLedgerDrift, serialize }
  from './backend/scripts/buildStarRelease.mjs';
import { contentDigestOf } from './backend/src/knowledge/stars/starContent.js';
const targets = new Set(['tu_vi', 'thien_phu', 'loc_ton', 'van_xuong']);
for (const library of Object.values(LIBRARIES)) {
  const texts = readLibraryInputs(library);
  const { artifact, evaluation } = deriveRelease(library, texts);
  assert.deepEqual(evaluation.fileReasons, []);
  assert.deepEqual(evaluation.eligibleStarIds, []);
  assert.deepEqual(libraryLedgerDrift(library, texts.packet, texts.ledger), []);
  assert.equal(fs.readFileSync(library.paths.artifact, 'utf8'), serialize(artifact));
  assert(artifact.stars.every(r => r.publication === 'withheld'
    && !Object.hasOwn(r, 'publicContent')));
  const records = JSON.parse(texts.packet).records;
  for (const result of evaluation.records.filter(r => targets.has(r.starId))) {
    const r = records.find(r => r.starId === result.starId);
    assert.equal(contentDigestOf(r.publicContent), r.contentDigest);
    assert(Object.values(result.gates).every(g => !g.passed
      && g.reason === 'GATE_NO_DECISION'));
    console.log({ libraryId: library.libraryId, starId: r.starId,
      recordId: r.recordId, editorialVersion: r.editorialVersion,
      sourceRevision: r.sourceRevision, contentDigest: r.contentDigest,
      gates: result.gates });
  }
}
JS
```

These assertions intentionally pin today's withheld state. After legitimate human
release decisions, replace this snapshot with a newly scoped assessment rather
than using these assertions as a reason to suppress valid releases.

## Reproduce the bounded locator and bundle scans

The Python command is read-only and prints counts only. `sourceFiles` and each
record's embedded hashes are canonical packet inputs; this script validates
integrity, never publication eligibility. Run the production build first.

```sh
python3 - <<'PY'
import hashlib, json, pathlib
root = pathlib.Path('.')
targets = {'tu_vi', 'thien_phu', 'loc_ton', 'van_xuong'}
paragraphs = set()
for rel in ['star-library-v2/STAR_LIBRARY.json',
            'supporting-stars-v1/SUPPORTING_STARS.json']:
    packet = json.loads((root / 'docs/knowledge/research' / rel).read_text())
    for record in packet['records']:
        def prose(value):
            if isinstance(value, dict):
                for key, child in value.items():
                    if key == 'paragraphs' and isinstance(child, list):
                        paragraphs.update(s for s in child if isinstance(s, str) and len(s) >= 80)
                    else: prose(child)
            elif isinstance(value, list):
                for child in value: prose(child)
        prose(record['publicContent'])
        if record['starId'] not in targets: continue
        locators = []
        def walk(value):
            if isinstance(value, dict):
                if all(k in value for k in ['source', 'startLine', 'endLine', 'lfSha256']):
                    locators.append(value)
                for child in value.values(): walk(child)
            elif isinstance(value, list):
                for child in value: walk(child)
        walk(record)
        distinct = set()
        for loc in locators:
            src = root / packet['sourceFiles'][loc['source']]['path']
            text = src.read_text().replace('\r\n', '\n')
            lines = (text[:-1] if text.endswith('\n') else text).split('\n')
            a, b = loc['startLine'], loc['endLine']
            assert 1 <= a <= b <= len(lines)
            actual = hashlib.sha256('\n'.join(lines[a-1:b]).encode()).hexdigest()
            assert actual == loc['lfSha256']
            distinct.add((loc['source'], a, b))
        print(record['starId'], len(locators), len(distinct), 'PASS')
bundle = '\n'.join(p.read_text() for p in (root / 'frontend/dist/assets').glob('*.js'))
assert bundle, 'Run frontend build before scanning'
found = sum(s in bundle or json.dumps(s, ensure_ascii=False)[1:-1] in bundle for s in paragraphs)
print('long distinct draft paragraphs', len(paragraphs), 'bundle matches', found)
assert found == 0
PY
```

## Complete release path: what was established

| Boundary | Verification and limits |
| --- | --- |
| Frozen research → sourceRevision/content/digest | Existing assemblers `--check`, validators and hash checks pass; no source authenticity claim |
| Digest → evaluator → artifact | Reused each library's canonical evaluator/profile. Both artifacts byte-equal serialized canonical derivation; all 26 withheld, no content in artifacts |
| Artifact → public HTTP | Existing main/supporting integration suites test all 26, bad/unknown IDs, encoded/query/header spoofing, no cross-library fallback, withheld/private-field leak scans and separate synthetic release seams |
| HTTP → frontend normalizer/panel | Existing backend adapter matrix and focused frontend component tests verify released shapes, sections/facts/disputes, malformed/withheld rejection, identity and caching/cancellation. No CSS-only publication claim |
| Research → frontend bundle | Production build plus209 long-paragraph scan returns0 matches; packaging/import boundaries also inspected/tested. This is bounded leakage evidence, not proof of absence of every possible short phrase |
| Client state → permission | Client rejects malformed authorization metadata; backend independently strips withheld content. Forged UI state cannot make backend release a record; no client flag or URL grants publication |

Synthetic fixtures are engineering release-boundary tests only. They are never
committed as production RELEASED artifacts and are not human approvals. Full
backend/frontend suites and E2E were NOT RUN: no runtime change or browser-specific
risk was introduced; targeted tests cover the claimed boundary. No Docker image
was rebuilt, physical assistive technology tested, source image authenticated,
rights cleared or hosted ruleset inspected by this sprint.

## Independent review

Two focused AI reviewers examined all four records independently of the lead:

- Source/editorial reviewer: all244 hashed locator occurrences reproduced;
  zero HIGH, three confirmed MEDIUM Văn Xương editorial/evidence findings
  (V-02..04), one LOW Lộc Tồn wording ambiguity (L-03). These remain explicit
  content/source blockers for humans; frozen data was not patched to hide them.
  Additional shared source/rights/policy risks are tracked in SOURCE_GAPS.
- Engineering/governance reviewer: canonical derivation/all 26 isolation, registry/
  ledger/digest mapping, routes, adapters, packaging and owner controls examined.
  No confirmed HIGH/MEDIUM engineering defect in the bounded baseline review.
  One LOW pre-existing adapter-comment inconsistency (future cohort wording for
  already included Tả Phù/Hữu Bật) is informational and out of this docs-only scope.

The final documentation diff receives a separate fresh review. Findings/fixes
and its final outcome are recorded below before delivery. The lead owns the
outcome; an AI review never passes a human gate. No runtime performance claim is
made; this documentation work adds no runtime hot path.

### Final documentation review and closure

Fresh source/editorial review found one confirmed MEDIUM documentation error:
Văn Xương's priority table citation was W2 L74 (Thái Âm), not W2 L81 (Văn Xương).
The handoff now uses L81; no source packet changed. Both reviewers independently
confirmed all record/version/sourceRevision/digest pins match canonical records.
Optional LOW clarity fixes distinguish main `editorial.secondReview` from
supporting `status.secondReview` and spell out compressed cohort counts.

Both documented reproduction commands were executed successfully from the report:
canonical snapshot asserts pass; Python recount reproduces 45/15, 54/14, 68/46,
77/59 locator occurrence/distinct counts and 209 long draft paragraphs with 0 bundle
matches. The governance reviewer separately scanned complete draft paragraphs
against these reports and found no copied full paragraph. Source citations,
rights observations, the four readiness assessments and PR #179's discovery
scope were checked. No HIGH finding was raised; final substantive closure is
recorded with delivery evidence in the PR.

Protected-path review: only these five Markdown files are staged. No frozen packet,
registry, ledger, runtime artifact, gate, frontend/backend implementation,
`scripts/review/`, workflow or private generated packet is changed or staged.
No release/reviewer write, human decision, publication activation, merge or
deployment was performed. Source/editorial/rights findings remain the explicit
human blockers in SOURCE_GAPS; they are not unresolved engineering fixes.

## Final rebase and merged-workbench verification

PR #179 merged during execution. Final base is
`0eeb849441e9d8800b877027ced07f072af484a8`. Initial readiness commit was safely
rebased to `49e984b81f7f34bf31465e5bb59d1b530056ae27`; the commands below ran at that
commit with documentation-only follow-up edits in the working tree. This initial
rebased commit SHA is verification provenance, not a claim it is the final PR head.
The final delivery head is identified in the PR.

`git diff --name-only 095cb6fed92436f65688c25ddb710ecde7678ff8..origin/main -- docs/knowledge/research docs/knowledge/releases backend frontend`
returned no paths: the source/runtime inputs behind the initial targeted test
results are identical at the final base. This sprint's diff against final main is
still only the five readiness Markdown files. The workflow/workbench changes in
the new base belong to merged PR #179; this branch adds no changes to them.

| Command / check | Result at rebased commit 49e984b |
| --- | --- |
| `RESEARCH_CI_BASE=0eeb849441e9d8800b877027ced07f072af484a8 node scripts/research/validate-research.mjs` | PASS, base-anchored, 2,205 frozen files, zero problems/policy changes |
| `RESEARCH_CI_BASE=0eeb849441e9d8800b877027ced07f072af484a8 node scripts/release/check-star-ledger.mjs` | PASS against final trusted base; no untrusted override |
| `node backend/scripts/buildStarRelease.mjs --check` | PASS, artifacts current, all 26 withheld |
| `node scripts/research/freeze-research.mjs --check` | PASS, wouldAdd0/changedExisting0 |
| `node --test scripts/review/generate-star-review.test.mjs` | PASS, 20/20, no skips, final merged workbench |
| `node scripts/review/generate-star-review.mjs --star tu_vi` | PASS, one ignored internal review file generated |
| `node scripts/review/generate-star-review.mjs --star thien_phu` | PASS, one ignored internal review file generated |
| `git check-ignore .b3/star-review/tu_vi.md .b3/star-review/thien_phu.md` | PASS, both ignored; neither staged/tracked |
| Generated-packet local inspection | PASS, 2/2: exact canonical digest/sourceRevision/editorialVersion and internal-only label present; draft text not copied to this report |
| `npm run docs:links:test` and `npm run docs:links` | PASS, checker regressions and 977 Markdown files after rebase |
| `git diff --cached --check` and diff against final main | PASS, only five readiness Markdown files; no protected-path change |
| Full policy availability | NOT_VERIFIABLE: referenced `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md` still absent after rebase |

Final main-only workbench contract and next reviewer actions are recorded in the
[updated handoff](RELEASE_HANDOFF.md#pr-179-integration-now-merged). PR #179 is now
available for the two main stars; lack of supporting-star CLI support is a tooling
convenience dependency, not a publication gate or a blocker to manual human review.
No new full runtime test cycle is needed for upstream tooling-only changes to
unchanged packet/runtime inputs; the newly used workbench got its own 20 tests.

Final fresh closure after the rebase: both independent reviewers confirmed the
corrected citation, unchanged integrity pins, merged main-only workbench contract,
ignored private outputs and zero protected-path changes. **No unresolved HIGH or
MEDIUM engineering, documentation or privacy finding remains in this PR's scope.**
Human source/editorial/rights blockers remain open as explicitly listed; no human
gate, source authenticity or rights decision is marked passed by this outcome.

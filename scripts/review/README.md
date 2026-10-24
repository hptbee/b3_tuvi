# Local Star Knowledge V2 review workbench

A read-only presentation for authorized human reviewers. Every generated page is labelled **INTERNAL REVIEW MATERIAL — NOT PUBLICLY RELEASED.** The current 14 records are withheld. The workbench cannot approve a gate, edit a ledger, change a digest, rebuild a release artifact or publish content.

From the repository root, using Node.js:

```sh
node scripts/review/generate-star-review.mjs --all
node scripts/review/generate-star-review.mjs --star tu_vi
node --test scripts/review/generate-star-review.test.mjs
```

`--all` writes 14 Markdown packets and `index.md` to the fixed ignored directory `.b3/star-review/`. Open `.b3/star-review/index.md` locally in a Markdown viewer and select a star. `--star` refreshes only that star's packet and includes the command for generating the complete index. Neither form prints source text. Unknown IDs, extra arguments and output-path overrides are rejected. The generator resolves its own checkout, independently of the shell's working directory and `STAR_RELEASE_ROOT`.

Do not commit, upload, serve or add generated packets to an application bundle. The existing `.b3/` Git and Docker exclusions keep these files local. No server, public route, frontend import or backend runtime import is added. Existing output and ancestor symlinks, non-regular output files and hardlinked output files are rejected before any output is written. The local checkout and its parent directories must remain under the reviewer's control while generation runs; this is not an isolation boundary against a process concurrently replacing directories.

Each packet consolidates:

- Identity, content version, the recorded and recomputed canonical content digest, and whether the public content still matches its canonical derivation.
- Every proposed Vietnamese paragraph and qualification, structured facts, all original favorable, cautionary and neutral themes, disputes and source corrections.
- Original evidence locators and hashes, packet witness definitions, current source registry and edition metadata, witness independence definitions, verification gaps and existing human image checks. Local source-file existence is observed without reading or redistributing source files; this is not a source hash or authenticity check. Missing records are labelled unavailable, never invented.
- Unanswered editorial and rights review questions, existing editorial provenance, and current registry copyright notes. Originality declarations, public availability and absent restrictions are not rights clearance.
- The four gates, recorded decision history, latest decision, valid-approval status and blocker reasons from the existing canonical release evaluator. Committed artifact publication and evaluated release eligibility are displayed separately; neither is a statement about a deployed HTTP service.

The source packet, ledgers, authorized reviewers, artifact and provenance contracts are read without modification. Raw editorial paragraphs are displayed verbatim in fenced plain text; structured evidence is presented as Unicode JSON. Source strings do not become active Markdown links or HTML. Generated content includes private draft material and is intended only for authorized reviewers.

Follow [Star Knowledge V2 governance and manual review](../../docs/tuvi/STAR_KNOWLEDGE_V2.md), sections 5–7. A human must assess the exact digest, evidence, wording and rights, then follow the established reviewed change procedure. An AI-generated packet or passing test grants nothing. All decisions remain exclusively in the existing human governance process.

## Reproducibility and testing boundary

`buildReviewPackets(inputs, { now })` is pure and returns a `Map` of the 15 canonical filenames to Markdown. `readReviewInputs(root)` loads raw canonical files plus local source-file availability observations; `writeReviewPackets(root, packets)` writes only fixed canonical output names beneath `.b3/star-review/`. `runCli(args, { root, now })` composes these operations. The CLI does not expose a root or output override.

For identical input texts, availability observations and evaluation time, output bytes are deterministic: there is no generation timestamp or environment-dependent path in a packet. The CLI uses the current time for the canonical evaluator's future-decision rejection; decisions can correctly become valid as time advances. Tests fix `now` where necessary. The canonical digest function and release evaluator are imported, not reimplemented. These tests establish presentation fidelity and engineering safeguards; they do not authenticate classical sources, prove copyright clearance or confer publication permissions.

Implementation validation and independent review: [delivery report](../../docs/archive/sprints/tuvi/STAR_REVIEW_WORKBENCH_V1_REPORT.md).

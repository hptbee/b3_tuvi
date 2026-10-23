# Documentation link checker

Command (repository root):

```bash
node scripts/check-doc-links.mjs
npm run docs:links
```

Regression tests:

```bash
node scripts/check-doc-links.test.mjs
```

## Scan scope

- `docs/**/*.md`
- Root `README.md`, `AGENTS.md`
- `rules/**/*.md` (includes backtick `docs/...` path validation)
- `.cursor/**/*.md`, `.agents/**/*.md`

## Supported link forms

| Form | Example (illustrative) | Validated |
| --- | --- | --- |
| Markdown relative | `[label](../planning/ROADMAP_SPRINT_9_14.md)` | Yes |
| Markdown root-relative | `[label](/README.md)` | Yes |
| Angle autolink | angle-bracket path under `docs/` | Yes |
| Rules backtick path | `` `docs/engineering/CONTRIBUTING.md` `` | Yes, in `rules/` only; resolved from **repository root**, not from `rules/` |
| Fragment only | `[§](#anchor)` | Skipped |
| External URL | `https://...` | Skipped |
| B3 system doc | `` `{B3_HOME}/docs/precedence.md` `` | Skipped (external to product tree) |
| B3 review-loop pointers | `../../review-loop/strategy.md` in `.cursor/commands` | Skipped |

## Not supported (by design)

- HTML `<a href="...">` tags
- Reference-style markdown links `[text][ref]` / `[ref]: url`
- Wiki links or include directives
- Import paths in source code (use backend tests separately)

Broken links fail CI (`docs` job in `.github/workflows/ci.yml`).

## Execution and migration limits

The docs job runs on `main` pushes, manual runs and ready pull requests; draft PRs skip jobs. See [CI routing](CI_OPTIMIZATION.md). Frontend/backend README files and archived report origins require a separate focused audit: this checker does not scan every tracked Markdown file. For moves, also search basenames, repository-relative literals, HTML/reference links and fragments; record unverified external bookmarks in the [migration manifest](meta/MIGRATION_MANIFEST.md).

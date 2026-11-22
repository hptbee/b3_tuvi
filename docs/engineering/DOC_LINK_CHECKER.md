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

## Supported link forms

| Form | Example (illustrative) | Validated |
| --- | --- | --- |
| Markdown relative | `[label](../planning/MASTER_ROADMAP.md)` | Yes |
| Markdown root-relative | `[label](/README.md)` | Yes |
| Angle autolink | angle-bracket path under `docs/` | Yes |
| Fragment only | `[§](#anchor)` | Skipped |
| External URL | `https://...` | Skipped |

> **Compatibility note:** `scripts/check-doc-links.mjs` safely skips missing scan roots via `existsSync`, and `scripts/check-doc-links.test.mjs` retains backward-compatible fixture tests for legacy optional roots/placeholders.

## Not supported (by design)

- HTML `<a href="...">` tags
- Reference-style markdown links `[text][ref]` / `[ref]: url`
- Wiki links or include directives
- Import paths in source code (use backend tests separately)

Broken links fail CI (`docs` job in `.github/workflows/ci.yml`).

## Execution and migration limits

The docs job runs on `main` pushes, manual runs and ready pull requests; draft PRs skip jobs. See [CI routing](CI_OPTIMIZATION.md). Frontend/backend README files and archived report origins require a separate focused audit: this checker does not scan every tracked Markdown file. For moves, also search basenames, repository-relative literals, HTML/reference links and fragments; record unverified external bookmarks in the [migration manifest](meta/MIGRATION_MANIFEST.md).

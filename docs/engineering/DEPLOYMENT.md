# Deployment baseline (E-03, provider-neutral)

## Status and scope

This is a **portable baseline**, not a deployment. It adds container images, a local/staging compose template, a smoke test and a CI job that builds and exercises the images on a GitHub runner. It does not deploy, provision, pick a hosting vendor, push to a registry, issue TLS certificates or imply a release.

OD-CHART is `OWNER_DECISION_PENDING` ([decision record](../planning/OD_CHART_DECISION_RECORD.md)). E-03 in the [active roadmap](../planning/TUVI_ACTIVE_ROADMAP.md) (§7) depends on OD-CHART, E-01 and E-02. Its acceptance criteria ("staging exists; rollback rehearsed") are **not met** by this change: no staging environment exists and no rollback has been rehearsed on real infrastructure. The [chart-only readiness file](../planning/CHART_ONLY_RELEASE_READINESS.md) stays authoritative for gate status. Ingress requirements come from [PUBLIC_API_SECURITY.md](PUBLIC_API_SECURITY.md).

## Files

| Path | Purpose |
| --- | --- |
| `deploy/backend.Dockerfile` | Backend runtime image (Express 5, Node 22, production deps only) |
| `deploy/frontend.Dockerfile` | Vite build stage, then nginx serving `dist` and proxying `/api` |
| `deploy/nginx/nginx.conf`, `deploy/nginx/security-headers.conf` | Non-root, read-only-friendly nginx config with a privacy-preserving access log |
| `.dockerignore` | Minimal build context (no tests, debug scripts, agent state, env files, non-runtime research) |
| `deploy/compose.staging.yml` | Local/staging template: hardening defaults, no registry, no secrets |
| `deploy/staging.env.example` | Template values for `--env-file` |
| `deploy/smoke.mjs` | Dependency-free smoke test (Node 22) including a log scan for birth inputs |
| `.github/workflows/ci.yml`, job `images` | First real image build: build, contract checks, compose up, smoke, log scan |

## Architecture

```
browser ──HTTP──▶ frontend container (nginx :8080, non-root)
                    ├─ /            static SPA (dist/), index.html fallback
                    ├─ /assets/*    hashed assets, cached 1 year
                    ├─ /healthz     static liveness (does not touch the backend)
                    └─ /api/*  ──▶  backend container (node :5000, non-root, not published)
```

The browser talks to one origin. nginx terminates nothing (no TLS here) and forwards `/api/*` to `backend:5000` on the compose network. The backend port is `expose`d only, so ingress limits cannot be bypassed by calling the origin directly.

The service is stateless. No mounted route reads or writes the database. Birth inputs exist only in request bodies (API) and in the SPA's `/la-so` query string (browser).

## What the runtime reads

Determined by tracing every module load and `fs` read while exercising all mounted routes (chart generate, combinations, analyze across 48 birth inputs with and without the modern decadal mutagen and modern minor profiles, all seven `/ask` questions, numerology). Outside `backend/`, the runtime reads only `docs/knowledge/`:

| Included in the image | Why |
| --- | --- |
| `docs/knowledge/*.json` | Static JSON imports (`pipeline.js`, `evidenceV3.js`, `validateKnowledge.js`) |
| `docs/knowledge/{decisions,interpretation-decisions,passages,reviews}/` | Lazily read, hash-checked claim and decision evidence |
| `docs/knowledge/research/fortune/` | Modern decadal / stem / mutagen / minor profile evidence, replayed by hash on first use |
| `docs/knowledge/research/juan2-palace/` | Source-palace claim evidence (`sourcePalaceBinding.js`) |
| Six exact V3 JSON inputs: P6 pilot, P2 units/conventions, P1 relations/conventions, contextual `SPECS.json` | Canonical source definition and existing P2 preparation/Rule E |
| Shared reviewer registries and `docs/knowledge/releases/v3-interpretation-units/` JSON | Canonical V3 policy/3 validation; old families' ledgers/reports remain excluded |
| `backend/scripts/{buildStarRelease,buildV3Release}.mjs` | Two shared server-side derivation modules, not general tooling |

All other research packets (`knowledge-first-batch-*`, `knowledge-wave-*`, citation and reproducibility packets, and so on) and root `scripts/` remain excluded. V3 additions admit exact JSON files only, not their research builder modules. The image contains no ignored review bundle, test fixture or older general/contextual family ledger/report.

**Calendar V4 and classical Đại hạn (PR #164).**
- **Override table, included.** The default calendar convention reads its override table `backend/src/calendar/profiles/b3-vietnamese-utc7-v1.overrides.json`, which ships with `backend/src`. The chart routes need it, and the table's sha is checked at load.
- **Classical Đại hạn evidence, not included.** The internal classical Đại hạn binding reads `docs/engineering/time/classical-dai-han-spec.json` and research packets that are not copied into the image (`knowledge-wave-2`, `juan3-palace`, `source-reproducibility-v3`). In a container that capability therefore always reports blocked. This is acceptable while it is not mounted on any route; copy those files before it is ever exposed.

**Fail-closed caveat.** A missing evidence file makes a capability report `blocked` (for example `modern_profile_not_approved`) instead of failing. The image could therefore drift quietly. `deploy/smoke.mjs` asserts that the modern decadal mutagen profile gives `mutagenPlacement: supported` and the modern minor profile gives `palaceMapping: mapped`. Removing `research/fortune` from a local copy of the image layout makes both checks fail, as intended. If a future binding reads a new path, add it to `deploy/backend.Dockerfile` and to the `.dockerignore` allow rules.

`backend/package.json` declares `"tuvi-project-root": "file:.."`. No runtime module imports it, but `npm ci` resolves the link, so the root `package.json` is copied to `/app/package.json`. The root package has only a devDependency, which `--omit=dev` skips.

### SQLite

`server.js` calls `initDatabase()` before `listen`. This creates the directory and file at `SQLITE_PATH` (WAL mode) and an empty schema, and the process exits with status 1 if that fails. Since PR #120, `/api/meanings/*` returns 403 without database access. Tracing shows no mounted route loads `db/repositories.js`. The runtime therefore needs a **writable path for an empty, disposable schema and nothing more**. Images set `SQLITE_PATH=/tmp/tuvi/tuvi.sqlite`. Compose mounts `/tmp` as tmpfs with a read-only root filesystem. No volume or backup is required, and nothing is lost on restart.

## Build

The build context is the repository root for both images.

```sh
docker build -f deploy/backend.Dockerfile  -t tuvi-backend:<tag> .
docker build -f deploy/frontend.Dockerfile --build-arg VITE_API_BASE_URL=http://localhost:8080 -t tuvi-frontend:<tag> .
```

Image properties: base images pinned by **tag, not digest** (`node:22.23.2-alpine`, `nginx:1.28.0-alpine`; overridable through the `NODE_IMAGE` / `NGINX_IMAGE` build args). A tag can be re-pushed upstream, so builds are not bit-reproducible until a `@sha256:` digest pin is added. Further properties: `NODE_ENV=production`, `npm ci --omit=dev --ignore-scripts`, root-owned code that the runtime user cannot write, runtime user `node` (backend) and `nginx` (frontend), `HEALTHCHECK` in both, and no secrets or env files in the context.

The backend image copies all of `backend/src`, so it also contains the tooling under `backend/src/scripts/` (for example the `db:seed` migration and combination seeding). No route or startup path runs them. Under the read-only root and tmpfs-only database they could not persist anything, so they are harmless but present. Only the two shared V3 derivation modules above are admitted from `backend/scripts/`; every other backend tool and `backend/test/` remains excluded.

### Frontend build-arg contract

`frontend/src/apiBase.js` is `import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'`, and every call is `${API_BASE}/api/...`. The value is baked into the bundle at build time.

- `VITE_API_BASE_URL` **is required** and must be the exact origin the browser loads the site from (`scheme://host[:port]`, no path, no trailing slash). For the compose template that is `http://localhost:8080`.
- An empty value would silently call `http://localhost:5000`. `/` would produce `//api/...`, which the browser treats as a different host. The Dockerfile rejects empty values, values without a scheme, values with a trailing slash and values with a path. It also fails if the built bundle does not contain the value. CI asserts that an empty value fails.
- One image is therefore tied to one origin. Promoting the same image from staging to production needs either a rebuild per origin or the source change listed under [Contracts needed](#contracts-needed).
- `VITE_SITE_ORIGIN` is optional. The app honours it only when it is `https://host[:port]`, for the canonical link.

## Environment

Backend variables, all optional, as read in code:

| Variable | Default | Notes |
| --- | --- | --- |
| `NODE_ENV` | `production` (image) | No code path branches on it today |
| `PORT` | `5000` | Fixed in compose because nginx proxies to `backend:5000` |
| `SQLITE_PATH` | `/tmp/tuvi/tuvi.sqlite` (image) | Must be writable; disposable |
| `API_RATE_LIMIT`, `API_RATE_WINDOW_MS` | `120`, `60000` | Shared non-numerology budget per socket address |
| `NUMEROLOGY_RATE_LIMIT`, `NUMEROLOGY_RATE_WINDOW_MS` | `120`, `60000` | Dedicated numerology budget |
| `NUMEROLOGY_TRUST_PROXY`, `NUMEROLOGY_PROXY_TOKEN` | off, empty | Compose pins `NUMEROLOGY_TRUST_PROXY=0`. A token is a secret and would have to come from a runtime secret store, which this template does not have |

`dotenv` runs at startup. No `.env` is in the image, so it loads nothing. Compose-only variables (`TUVI_IMAGE_TAG`, `TUVI_HTTP_PORT`, `VITE_*`) are documented in `deploy/staging.env.example`. Copy it to `deploy/.env.staging`, which the repository's `.env.*` rule ignores, and pass it with `--env-file`.

## Health and readiness

- **Backend:** `GET /api/health` returns `{status: "server is running", database: "sqlite"}`. Because SQLite initialization runs before `listen` and is fatal on failure, an HTTP 200 already means ready. No separate readiness signal is needed for this stateless service. The image probe calls `127.0.0.1` from inside the container, so it uses its own rate-limit bucket and is never throttled by client traffic. An external probe that goes through the proxy shares the proxy's single backend budget (see below) and counts against it.
- **Frontend:** `GET /healthz` is a static nginx 200 that does not spend backend budget. Compose starts the frontend only after the backend is healthy.

## Rate limits and ingress requirements

From [PUBLIC_API_SECURITY.md](PUBLIC_API_SECURITY.md) "Rate limits and deployment", with what this template does:

| Requirement | This template |
| --- | --- |
| Non-numerology identity is the socket address only; forwarded headers never create identities | Unchanged. Behind nginx, **all clients share one backend budget** (`API_RATE_LIMIT` per window per backend process). This is intentionally conservative and caps total site throughput |
| Shared limit enforced at a trusted ingress | Partial: nginx `limit_req` is 60 requests/min per client IP, burst 30, with a JSON 429 and `no-store`; `limit_conn` is 20 per IP. This is **per nginx instance, not shared** across replicas |
| Overwrite untrusted forwarded headers | `X-Forwarded-For` is set to `$remote_addr`. `Forwarded`, `X-Real-IP`, `X-Numerology-Proxy-Token`, `Cookie` and `Referer` are cleared toward the backend |
| Prevent origin bypass | The backend port is not published. Only the proxy is reachable (on host loopback) |
| Bound concurrent, body and time costs | nginx body limit is 512k (the backend parses at most 256kb and returns its own JSON 413), with 10s client body/header timeouts and 5s/30s upstream timeouts |
| `no-store` on API responses | The backend sets it. nginx's own 429 also sets it |

A production ingress still has to provide a shared, multi-instance quota, TLS, and the trusted client identity that nginx gets from the socket here. None of that is configured.

**Availability blocker (MEDIUM): fine for one tester, not for real staging.** The backend sees every request as coming from the nginx container's socket address. All clients therefore share one 120-requests-per-minute budget for the non-numerology API, plus one numerology budget (`NUMEROLOGY_RATE_LIMIT`). One chart view makes several API calls, so a few concurrent users, or one abusive client, can push every other user into 429. The public limiter deliberately forces `trustProxy: false`, so forwarding headers cannot supply an identity; numerology has a separate budget and trust configuration. `/api/health` consumes the public budget. Raising `API_RATE_LIMIT` only moves the cap and weakens the per-socket protection. A staging environment with more than one concurrent user needs Codex's trusted-ingress identity contract ([Contracts needed](#contracts-needed) item 3) first, so the backend can key on a client identity vouched for by a specific ingress.

**Frontend health probe.** The fixed loopback `/healthz` probe disables wget proxy use so injected proxy environment variables cannot redirect the container health check. Other network calls retain their proxy configuration.

**nginx configuration permissions.** The frontend image sets its two nginx configuration files to read-only mode `0444` after copying them, so the non-root nginx user can read them regardless of checkout permissions or umask.

**nginx upstream resolution.** `backend:5000` is resolved once, when nginx starts. If the backend container is recreated and its IP changes, restart the frontend container too, for example with `docker compose ... up -d --force-recreate frontend` or `restart frontend`. Otherwise nginx keeps proxying to the old address and returns 502.

## Browser security headers

nginx sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY` and a minimal `Permissions-Policy`. **Content-Security-Policy and Cross-Origin-Opener-Policy are not set yet.** The candidate policy for follow-up is:

```
Content-Security-Policy: default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'
Cross-Origin-Opener-Policy: same-origin
```

It is deliberately not added here. Before enabling it, a real-browser check must confirm the chart page, numerology page, fonts, chart export and any inline styles or `data:` and `blob:` URLs still work under it. That check needs a browser E2E run, which is out of scope for this change.

**Backend headers on `/api` (since the backend hardening sprint).** The backend now sends its own security headers on every response (`backend/src/http/hardening.js`; [PUBLIC_API_SECURITY.md](PUBLIC_API_SECURITY.md)). Behind this nginx config, proxied `/api` responses inherit the server-level `add_header` values too. So `X-Content-Type-Options`, `Referrer-Policy` and `X-Frame-Options` arrive twice with identical values. Browsers accept identical duplicates, and `deploy/smoke.mjs` checks these headers only on `/`, so nothing breaks. To send a single copy, add `proxy_hide_header` for those three in `location ^~ /api/`; that is a deploy-config follow-up and is not applied here.

## Privacy of logs

- **Backend:** request lines are `METHOD /route/template` only (`http/requestLog.js`). Errors use fixed labels.
- **nginx:** the SPA URL `/la-so?name=&day=&month=&year=&hour=&gender=` carries birth inputs. The access log format therefore records only time, method, a fixed route class (`/api/*`, `/assets/*`, `/healthz`, `/*`), status, bytes and duration. It never logs `$request`, `$args` or `$http_referer`. The error log is set to `crit`, because `error`-level entries include the request line and Referer. Upstream failures still show as 502/504 in the access log.
- `Referrer-Policy: no-referrer` stops the browser from copying the `/la-so` query into the Referer of API calls.
- `deploy/smoke.mjs` sends fixed sentinel inputs (name `Smoke Sentinel Qzxw`, birth 29/03/1963) to every birth-taking route and to `/la-so?...`. It then scans the logs (`SMOKE_LOG_COMMAND` or `SMOKE_LOG_FILE`) and fails without printing the matching line or values; diagnostics identify the line number and fixed category IDs. CI repeats the scan with `grep` on `docker compose logs`. A log line with the sentinel body injected into a local log file makes the check fail, as intended.

E-05 (safe observability) is still open. This covers only the logs these two containers write.

## Smoke test

```sh
node deploy/smoke.mjs http://localhost:8080          # through the proxy (adds SPA checks)
node deploy/smoke.mjs http://localhost:5000          # backend only
SMOKE_LOG_COMMAND="docker compose -p tuvi-staging -f deploy/compose.staging.yml logs --no-color" \
SMOKE_REQUIRE_LOGS=1 SMOKE_EXPECT_API_BASE=http://localhost:8080 node deploy/smoke.mjs http://localhost:8080
```

It checks the following:

- `/api/health` returns 200 and reports SQLite initialized.
- Chart generate returns 200 with `lunarInfo`, `tuviInfo` and `normalizedChart`, and invalid input returns 400.
- Analyze exposes no claim ids, and the evidence-in-image checks above pass.
- `GET /api/combinations`, `POST /api/combinations/match` and `POST /api/interpretations/ask` return 200 with `no-store`. Match, analyze and ask do not echo the sentinel name, and ask returns no prose.
- Numerology returns 200.
- Contextual and V3 POSTs check valid, invalid, missing, oversized and forged-preview requests; V3 also checks an unsupported profile and the 1967 uncertain calendar boundary. The supporting-star GET checks the public index, unknown identity and forged-preview behavior. Responses are checked for private metadata.
- Requests are paced to stay within the nginx 60/minute, burst-30 ingress limit; this does not change either backend budget.
- `/api/meanings/*` (V1 and V2) returns 403 `INTERPRETATION_WITHHELD`, `/api/test-direct` returns 404 for GET and POST, and an unknown `/api` route returns a JSON 404.
- API responses carry `no-store`, no `X-Powered-By` and no versioned `Server` header.
- On the proxy, the SPA root and the `/la-so?…` fallback work, `/healthz` responds, the security headers are present and the bundle uses the expected API base.
- The log scan finds no sentinel input. It first confirms the backend route line was captured and, on the proxy, that nginx access lines (`GET /* 200`, `POST /api/* 200`) were captured too, so a rerouted log cannot pass unscanned. With no log source configured the scan is reported as `SKIP` and not counted. With `SMOKE_REQUIRE_LOGS=1` it fails instead.

## CI job `images`

The `images` job runs on `ubuntu-latest`, in parallel with the other jobs. It tags images `ci-<sha>` and pushes nothing. Each step is separate so that a failure names what broke:

1. Render the compose config.
2. Build the backend image, then build the frontend image.
3. Check that an empty `VITE_API_BASE_URL` fails the build.
4. Check image contracts: non-root user, `NODE_ENV=production`, healthcheck present, and code not writable by the runtime user. No tests, `backend/scripts/`, root `scripts/`, `.git`, `.env`, dev dependencies or non-runtime research packets are in the image, and the runtime evidence is present.
5. Run `compose up --wait`.
6. Check runtime contracts: read-only root filesystem and healthy containers.
7. Smoke through the proxy with a required log scan.
8. Smoke directly against `backend:5000` from inside the compose network, using the backend image as a read-only, non-root client.
9. Run a separate `grep` of `docker compose logs` for the sentinels, using the same patterns as the smoke script. It first confirms that the backend route line and an nginx access line were captured.
10. On failure, dump container state and the last 200 log lines.
11. Always tear down.

## Rollback (procedure; not rehearsed)

Rollback is by immutable image tag. No state migrates: the SQLite schema is recreated empty on every start and nothing is persisted.

1. Build and tag every candidate with an immutable id, for example `TUVI_IMAGE_TAG=$(git rev-parse --short=12 HEAD)`. Never use `latest`. Keep the previous known-good tag recorded alongside the deploy record.
2. Roll forward: `TUVI_IMAGE_TAG=<new> docker compose -p tuvi-staging -f deploy/compose.staging.yml --env-file deploy/.env.staging up -d --no-build --wait`, then run the smoke test.
3. Roll back if the smoke test fails: repeat step 2 with `TUVI_IMAGE_TAG=<previous>` and smoke again. `pull_policy: never` makes compose use only local images, so a same-named public image cannot be pulled by mistake.
4. A frontend image is tied to the origin baked into it. Roll back the frontend and backend as a pair with the same tag. The API contract between them is versioned only by the git SHA.

A registry, digest-pinned promotion, and a rehearsal of these steps on a real staging host remain E-03 work after OD-CHART.

## Not done here

- No hosting provider, region, registry, DNS, TLS certificate or deploy job, and nothing is pushed.
- No shared or distributed rate-limit store, and no multi-instance quota.
- No staging environment, and no rollback rehearsal on infrastructure.
- No observability stack (E-05), no release matrix (E-04), no a11y/print/e2e against staging.
- No base-image digest pinning (tags only) and no image vulnerability scanning.
- No Content-Security-Policy or Cross-Origin-Opener-Policy (see [Browser security headers](#browser-security-headers)).
- No trusted-ingress client identity, so all proxied clients share one backend budget (the availability blocker above).
- No local image build: the Docker daemon was unavailable where this baseline was written. The CI `images` job is the first real build.

## Contracts needed

These are listed for Codex (backend/security) and the Lead. None is implemented here, and `backend/src` and `frontend/src` are unchanged.

1. **Origin-relative API base (frontend owner).** Let an explicit sentinel (for example `VITE_API_BASE_URL=same-origin`) or an empty value mean relative `/api/...` calls. One frontend image could then serve any origin. Today an empty value falls back to `http://localhost:5000`.
2. **Optional SQLite init (backend owner).** For a chart-only deployment, either skip `initDatabase()` (and report `database: "not_used"`) or keep the current disposable-tmpfs contract. Today startup requires a writable `SQLITE_PATH`.
3. **Trusted ingress identity (Codex security).** If production must not share one backend budget across all clients, define how the backend may trust a client identity from a specific ingress (allowlisted peer plus a runtime-injected secret) for non-numerology routes. Today the public limiter is deliberately socket-only; choosing trusted peers, identity handling, and deployment topology requires the OD-CHART decision.
4. **CORS (Codex security).** The backend uses `cors()` with any origin. Behind a same-origin proxy no cross-origin access is needed. Restricting it is an `app.js` change and is not made here.
5. **Readiness (Codex/Lead).** The existing `/api/health` is enough while the service is stateless. If a dependency is ever added, define `/api/ready` separately so probes do not change the health response shape.

### V3 governed presentation inputs

The V3 public gateway verifies a deploy snapshot using the same canonical policy/3
evaluator as its release builder. The backend image explicitly includes the pilot,
P2/P1 JSON definitions, source descriptor/text, the shared reviewer registries,
V3-family ledger/report/revision JSON and exactly two shared builder modules. These server-only inputs are not frontend assets; executable
research builders and ignored review bundles are excluded. Missing or mismatched
inputs withhold the unit. After a separately authorized review/decision and artifact
build, deploy the consistent input/artifact set and restart the backend. See
[the V3 gateway contract](INTERPRETATION_F_PUBLIC_GATEWAY.md).

For a local build behind a TLS-inspecting proxy, pass its CA with BuildKit's
`--secret id=proxy_ca,src=<CA file>` option. The optional secret is mounted only
during dependency installation and `NODE_EXTRA_CA_CERTS` is set only for that
step. Normal CI needs no secret; npm TLS verification remains enabled. The CA
is never copied into either image stage.

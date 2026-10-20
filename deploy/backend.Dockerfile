# syntax=docker/dockerfile:1
# B3 Tu Vi backend (Express 5) runtime image. Provider-neutral template: it builds and runs locally
# and in CI only. Nothing here deploys, provisions or selects a host (OD-CHART is undecided).
# Build context: repository root.  docker build -f deploy/backend.Dockerfile -t tuvi-backend:<tag> .
# See docs/engineering/DEPLOYMENT.md.

# Pinned base. Bump deliberately; a digest pin (node:<ver>-alpine@sha256:...) is the next hardening step.
ARG NODE_IMAGE=node:22.23.2-alpine

FROM ${NODE_IMAGE} AS deps
WORKDIR /app/backend
# backend/package.json declares "tuvi-project-root": "file:..". npm ci resolves that link against the
# root package.json, so it must exist one level up. No runtime module imports it.
COPY package.json /app/package.json
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund \
    && npm cache clean --force

FROM ${NODE_IMAGE} AS runtime
ENV NODE_ENV=production \
    PORT=5000 \
    SQLITE_PATH=/tmp/tuvi/tuvi.sqlite
WORKDIR /app/backend

COPY --from=deps /app/package.json /app/package.json
COPY --from=deps /app/backend/node_modules ./node_modules
COPY backend/package.json backend/server.js ./
COPY backend/src ./src

# Runtime reads outside backend/ (traced; see DEPLOYMENT.md "What the runtime reads"). The engine imports
# docs/knowledge/*.json and replays hash-pinned evidence files lazily; a missing file fails closed
# (capability "blocked"), so deploy/smoke.mjs asserts the modern time profiles still resolve.
COPY docs/knowledge/*.json /app/docs/knowledge/
COPY docs/knowledge/decisions /app/docs/knowledge/decisions
COPY docs/knowledge/interpretation-decisions /app/docs/knowledge/interpretation-decisions
COPY docs/knowledge/passages /app/docs/knowledge/passages
COPY docs/knowledge/reviews /app/docs/knowledge/reviews
COPY docs/knowledge/research/fortune /app/docs/knowledge/research/fortune
COPY docs/knowledge/research/juan2-palace /app/docs/knowledge/research/juan2-palace

# Code and data stay root-owned and read-only to the process; the app runs as the image's "node" user.
# Startup (connectDB) creates an empty SQLite schema at SQLITE_PATH and exits if it cannot. No mounted
# route reads or writes it, so a tmpfs /tmp is enough; no persistent volume is needed.
RUN mkdir -p /tmp/tuvi && chown node:node /tmp/tuvi
USER node

EXPOSE 5000
# /api/health is served only after SQLite init (server.js initializes before listen), so a 200 means ready.
# The probe hits 127.0.0.1 inside the container and therefore has its own rate-limit bucket.
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||5000)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]

CMD ["node", "server.js"]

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
# Optional local proxy CA is mounted for npm only; normal CI needs no secret and TLS verification stays enabled.
RUN --mount=type=secret,id=proxy_ca \
    if [ -f /run/secrets/proxy_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/proxy_ca; fi; \
    npm ci --omit=dev --ignore-scripts --no-audit --no-fund --strict-ssl=true \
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

# V3 publication verifies the same canonical source/review inputs as the release builder.
# Copy JSON/text inputs only, never research builder modules or local review bundles. These are server-only files.
COPY backend/scripts/buildStarRelease.mjs backend/scripts/buildV3Release.mjs /app/backend/scripts/
COPY docs/knowledge/releases/ai-reviewers.json docs/knowledge/releases/authorized-reviewers.json /app/docs/knowledge/releases/
COPY docs/knowledge/releases/v3-interpretation-units /app/docs/knowledge/releases/v3-interpretation-units
COPY docs/knowledge/research/v3-p6-editorial-cohort/candidates.authored.json docs/knowledge/research/v3-p6-editorial-cohort/sources.authored.json docs/knowledge/research/v3-p6-editorial-cohort/identity-proposals.authored.json docs/knowledge/research/v3-p6-editorial-cohort/statement-map.authored.json /app/docs/knowledge/research/v3-p6-editorial-cohort/
COPY docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json /app/docs/knowledge/research/v3-p6-release-candidate-pilot/
COPY docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json /app/docs/knowledge/research/v3-p2-ref001-star-specs/
COPY docs/knowledge/research/v3-domain-rulings-p1/relations.json docs/knowledge/research/v3-domain-rulings-p1/conventions.json docs/knowledge/research/v3-domain-rulings-p1/relation-rulings.json docs/knowledge/research/v3-domain-rulings-p1/P2_RULINGS.md /app/docs/knowledge/research/v3-domain-rulings-p1/
# Released M3 Mệnh wave units: authored editorial input and the pinned Wave 1 sources the executor verifies and compiles.
COPY docs/knowledge/research/v3-m3-menh-pha-quan-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-pha-quan-editorial/
COPY docs/knowledge/research/v3-m3-menh-vu-khuc-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-vu-khuc-editorial/
COPY docs/knowledge/research/v3-m3-menh-cu-mon-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-cu-mon-editorial/
COPY docs/knowledge/research/v3-m3-menh-thien-tuong-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-thien-tuong-editorial/
COPY docs/knowledge/research/v3-m3-menh-wave1b-units/SOURCE_EVIDENCE.md /app/docs/knowledge/research/v3-m3-menh-wave1b-units/
COPY docs/knowledge/research/v3-m3-menh-liem-trinh-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-liem-trinh-editorial/
COPY docs/knowledge/research/v3-m3-menh-thai-am-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-thai-am-editorial/
# Existing Ref001 cohort and relation successor are also mandatory current-content inputs.
COPY docs/knowledge/research/v3-m3-menh-liem-trinh-09-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-liem-trinh-09-editorial/
COPY docs/knowledge/research/v3-ref001-cohost-editorial-1/candidates.authored.json /app/docs/knowledge/research/v3-ref001-cohost-editorial-1/
COPY docs/knowledge/research/v3-m3-menh-tu-vi-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-tu-vi-editorial/
COPY docs/knowledge/research/v3-m3-menh-thien-phu-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-thien-phu-editorial/
# Wave 2 sources the V3 executor loads through loadWave2Sources (every file pinned in wave2-registry-pins.v1.json).
COPY docs/knowledge/research/v3-m3-menh-wave2a-units/wave2a-units.json docs/knowledge/research/v3-m3-menh-wave2a-units/conventions.local.json /app/docs/knowledge/research/v3-m3-menh-wave2a-units/
COPY docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json docs/knowledge/research/v3-m3-menh-wave2b-units/conventions.local.json docs/knowledge/research/v3-m3-menh-wave2b-units/SOURCE_EVIDENCE.md /app/docs/knowledge/research/v3-m3-menh-wave2b-units/
COPY docs/knowledge/research/v3-m3-menh-wave2c-units/wave2c-units.json docs/knowledge/research/v3-m3-menh-wave2c-units/conventions.local.json docs/knowledge/research/v3-m3-menh-wave2c-units/SOURCE_EVIDENCE.md /app/docs/knowledge/research/v3-m3-menh-wave2c-units/
COPY docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/migration-inventory.json docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/gap-units.json docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/conventions.local.json /app/docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/
COPY docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/conventions.local.json /app/docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/
COPY docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json /app/docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/
COPY docs/knowledge/research/v3-m3-menh-wave1a-units/menh-wave1a-units.json docs/knowledge/research/v3-m3-menh-wave1a-units/m3w1a-conventions.json docs/knowledge/research/v3-m3-menh-wave1a-units/SOURCE_EVIDENCE.md /app/docs/knowledge/research/v3-m3-menh-wave1a-units/
COPY docs/knowledge/research/v3-m3-menh-wave1b-units/wave1b-units.json docs/knowledge/research/v3-m3-menh-wave1b-units/conventions.local.json /app/docs/knowledge/research/v3-m3-menh-wave1b-units/
# Registered cohort / disposition inputs that the V3 packet derivation reads (a missing file fails the whole derivation closed).
COPY docs/engineering/release-preparation/p2-palaces-cohort-2/candidates.authored.json /app/docs/engineering/release-preparation/p2-palaces-cohort-2/
COPY docs/engineering/release-preparation/quan-loc-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/quan-loc-batch1-cohort/
COPY docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json /app/docs/knowledge/research/v3-p2-quan-loc-units/
COPY docs/engineering/release-preparation/quan-loc-batch2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/quan-loc-batch2-cohort/
COPY docs/knowledge/research/v3-p2-quan-loc-units-r2/quan-loc-units-r2.json /app/docs/knowledge/research/v3-p2-quan-loc-units-r2/
COPY docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json /app/docs/knowledge/research/v3-p6-editorial-presentation/
COPY docs/engineering/release-preparation/b19d19-layer/image-observation.json /app/docs/engineering/release-preparation/b19d19-layer/
COPY docs/planning/adoption/DR-B19D19-LAYER.final-disposition.md /app/docs/planning/adoption/
COPY docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md /app/docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md
COPY docs/knowledge/research/contextual-stars-v2/SPECS.json /app/docs/knowledge/research/contextual-stars-v2/

# Exact pinned inputs of the seven already-released D-8a records; no sibling research or reviews.
COPY docs/knowledge/research/v3-m3-menh-pha-quan-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-pha-quan-d8a-editorial/
COPY docs/knowledge/research/v3-m3-menh-vu-khuc-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-vu-khuc-d8a-editorial/
COPY docs/knowledge/research/v3-m3-menh-cu-mon-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-cu-mon-d8a-editorial/
COPY docs/knowledge/research/v3-m3-menh-thien-tuong-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-thien-tuong-d8a-editorial/
COPY docs/knowledge/research/v3-m3-menh-thai-am-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-thai-am-d8a-editorial/

# Exact adopted-domain and current Tài Bạch runtime inputs.
COPY docs/knowledge/research/v3-m3-menh-tham-lang-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-tham-lang-d8a-editorial/
COPY docs/planning/adoption/M3-D8A.adoption.json /app/docs/planning/adoption/
COPY docs/planning/adoption/M3-D8.adoption.json /app/docs/planning/adoption/
COPY docs/knowledge/research/v3-m3-menh-thien-co-d8-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-thien-co-d8-editorial/
COPY docs/planning/M3_DECISION_CONTRACT_D8A.md /app/docs/planning/
COPY docs/planning/M3_DECISION_CONTRACT_D8.md /app/docs/planning/
COPY docs/knowledge/research/v3-m3-menh-thien-luong-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-thien-luong-d8a-editorial/
COPY docs/knowledge/research/v3-m3-menh-wave2a-units/SOURCE_EVIDENCE.md /app/docs/knowledge/research/v3-m3-menh-wave2a-units/
COPY docs/knowledge/research/v3-m3-menh-that-sat-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-that-sat-d8a-editorial/
COPY docs/engineering/release-preparation/tai-bach-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tai-bach-batch1-cohort/
COPY docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json /app/docs/knowledge/research/v3-p2-tai-bach-units/

COPY docs/engineering/release-preparation/tai-bach-batch2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tai-bach-batch2-cohort/
COPY docs/knowledge/research/v3-p2-tai-bach-units-2/tai-bach-units-2.json /app/docs/knowledge/research/v3-p2-tai-bach-units-2/

COPY docs/engineering/release-preparation/tai-bach-batch4-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tai-bach-batch4-cohort/
COPY docs/knowledge/research/v3-p2-tai-bach-units-4/tai-bach-units-4.json /app/docs/knowledge/research/v3-p2-tai-bach-units-4/
COPY docs/engineering/release-preparation/tai-bach-batch5-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tai-bach-batch5-cohort/
COPY docs/knowledge/research/v3-p2-tai-bach-units-5/tai-bach-units-5.json /app/docs/knowledge/research/v3-p2-tai-bach-units-5/
COPY docs/engineering/release-preparation/thien-di-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/thien-di-batch1-cohort/
COPY docs/knowledge/research/v3-p2-thien-di-units/thien-di-units.json /app/docs/knowledge/research/v3-p2-thien-di-units/
COPY docs/engineering/release-preparation/no-boc-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/no-boc-batch1-cohort/
COPY docs/knowledge/research/v3-p2-no-boc-units/no-boc-units.json /app/docs/knowledge/research/v3-p2-no-boc-units/
COPY docs/engineering/release-preparation/thien-di-batch2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/thien-di-batch2-cohort/
COPY docs/knowledge/research/v3-p2-thien-di-units-2/thien-di-units-2.json /app/docs/knowledge/research/v3-p2-thien-di-units-2/
# Palace-family cohorts (wave 5): candidates and units packets only.
COPY docs/engineering/release-preparation/phuc-duc-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phuc-duc-batch1-cohort/
COPY docs/knowledge/research/v3-p2-phuc-duc-units/phuc-duc-units.json /app/docs/knowledge/research/v3-p2-phuc-duc-units/
COPY docs/engineering/release-preparation/phu-the-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phu-the-batch1-cohort/
COPY docs/knowledge/research/v3-p2-phu-the-units/phu-the-units.json /app/docs/knowledge/research/v3-p2-phu-the-units/
COPY docs/engineering/release-preparation/phuc-duc-batch2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phuc-duc-batch2-cohort/
COPY docs/knowledge/research/v3-p2-phuc-duc-units-2/phuc-duc-units-2.json /app/docs/knowledge/research/v3-p2-phuc-duc-units-2/
COPY docs/engineering/release-preparation/dien-trach-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/dien-trach-batch1-cohort/
COPY docs/knowledge/research/v3-p2-dien-trach-units/dien-trach-units.json /app/docs/knowledge/research/v3-p2-dien-trach-units/
COPY docs/engineering/release-preparation/tu-tuc-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tu-tuc-batch1-cohort/
COPY docs/knowledge/research/v3-p2-tu-tuc-units/tu-tuc-units.json /app/docs/knowledge/research/v3-p2-tu-tuc-units/
COPY docs/engineering/release-preparation/phu-mau-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phu-mau-batch1-cohort/
COPY docs/knowledge/research/v3-p2-phu-mau-units/phu-mau-units.json /app/docs/knowledge/research/v3-p2-phu-mau-units/
COPY docs/engineering/release-preparation/dien-trach-batch3-cohort/candidates.authored.json /app/docs/engineering/release-preparation/dien-trach-batch3-cohort/
COPY docs/knowledge/research/v3-p2-dien-trach-units-3/dien-trach-units.json /app/docs/knowledge/research/v3-p2-dien-trach-units-3/
COPY docs/engineering/release-preparation/huynh-de-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/huynh-de-batch1-cohort/
COPY docs/knowledge/research/v3-p2-huynh-de-units/huynh-de-units.json /app/docs/knowledge/research/v3-p2-huynh-de-units/
COPY docs/engineering/release-preparation/huynh-de-batch2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/huynh-de-batch2-cohort/
COPY docs/knowledge/research/v3-p2-huynh-de-units-2/huynh-de-units-2.json /app/docs/knowledge/research/v3-p2-huynh-de-units-2/
COPY docs/engineering/release-preparation/quan-loc-batch3-cohort/candidates.authored.json /app/docs/engineering/release-preparation/quan-loc-batch3-cohort/
COPY docs/knowledge/research/v3-p2-quan-loc-units-3/quan-loc-units.json /app/docs/knowledge/research/v3-p2-quan-loc-units-3/
COPY docs/engineering/release-preparation/tat-ach-batch1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tat-ach-batch1-cohort/
COPY docs/knowledge/research/v3-p2-tat-ach-units/tat-ach-units.json /app/docs/knowledge/research/v3-p2-tat-ach-units/
COPY docs/engineering/release-preparation/dien-trach-batch4-cohort/candidates.authored.json /app/docs/engineering/release-preparation/dien-trach-batch4-cohort/
COPY docs/knowledge/research/v3-p2-dien-trach-units-4/dien-trach-units.json /app/docs/knowledge/research/v3-p2-dien-trach-units-4/
COPY docs/engineering/release-preparation/dien-trach-d2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/dien-trach-d2-cohort/
COPY docs/knowledge/research/v3-p2-dien-trach-units-d2/dien-trach-units.json /app/docs/knowledge/research/v3-p2-dien-trach-units-d2/
COPY docs/engineering/release-preparation/huynh-de-d2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/huynh-de-d2-cohort/
COPY docs/knowledge/research/v3-p2-huynh-de-units-d2/huynh-de-units-d2.json /app/docs/knowledge/research/v3-p2-huynh-de-units-d2/
COPY docs/engineering/release-preparation/phu-the-d2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phu-the-d2-cohort/
COPY docs/knowledge/research/v3-p2-phu-the-units-d2/phu-the-units-d2.json /app/docs/knowledge/research/v3-p2-phu-the-units-d2/
COPY docs/engineering/release-preparation/phuc-duc-d2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phuc-duc-d2-cohort/
COPY docs/knowledge/research/v3-p2-phuc-duc-units-d2/phuc-duc-units-d2.json /app/docs/knowledge/research/v3-p2-phuc-duc-units-d2/
COPY docs/engineering/release-preparation/tai-bach-d2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tai-bach-d2-cohort/
COPY docs/knowledge/research/v3-p2-tai-bach-units-d2/tai-bach-units-d2.json /app/docs/knowledge/research/v3-p2-tai-bach-units-d2/
COPY docs/engineering/release-preparation/tat-ach-d2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tat-ach-d2-cohort/
COPY docs/knowledge/research/v3-p2-tat-ach-units-d2/tat-ach-units.json /app/docs/knowledge/research/v3-p2-tat-ach-units-d2/
COPY docs/engineering/release-preparation/tu-tuc-d2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tu-tuc-d2-cohort/
COPY docs/knowledge/research/v3-p2-tu-tuc-units-d2/tu-tuc-units.json /app/docs/knowledge/research/v3-p2-tu-tuc-units-d2/
COPY docs/engineering/release-preparation/tu-tuc-e-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tu-tuc-e-cohort/
COPY docs/knowledge/research/v3-p2-batch-e-units/tu-tuc-units-e.json /app/docs/knowledge/research/v3-p2-batch-e-units/
COPY docs/engineering/release-preparation/no-boc-e-cohort/candidates.authored.json /app/docs/engineering/release-preparation/no-boc-e-cohort/
COPY docs/knowledge/research/v3-p2-batch-e-units/no-boc-units-e.json /app/docs/knowledge/research/v3-p2-batch-e-units/
COPY docs/engineering/release-preparation/dien-trach-e-cohort/candidates.authored.json /app/docs/engineering/release-preparation/dien-trach-e-cohort/
COPY docs/knowledge/research/v3-p2-batch-e-units/dien-trach-units-e.json /app/docs/knowledge/research/v3-p2-batch-e-units/
COPY docs/engineering/release-preparation/huynh-de-e-cohort/candidates.authored.json /app/docs/engineering/release-preparation/huynh-de-e-cohort/
COPY docs/knowledge/research/v3-p2-batch-e-units/huynh-de-units-e.json /app/docs/knowledge/research/v3-p2-batch-e-units/
COPY docs/engineering/release-preparation/phu-mau-f-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phu-mau-f-cohort/
COPY docs/knowledge/research/v3-p2-batch-f-units/phu-mau-units-f.json /app/docs/knowledge/research/v3-p2-batch-f-units/
COPY docs/engineering/release-preparation/phuc-duc-f-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phuc-duc-f-cohort/
COPY docs/knowledge/research/v3-p2-batch-f-units/phuc-duc-units-f.json /app/docs/knowledge/research/v3-p2-batch-f-units/
COPY docs/engineering/release-preparation/tai-bach-f-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tai-bach-f-cohort/
COPY docs/knowledge/research/v3-p2-batch-f-units/tai-bach-units-f.json /app/docs/knowledge/research/v3-p2-batch-f-units/
COPY docs/engineering/release-preparation/phu-the-f-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phu-the-f-cohort/
COPY docs/knowledge/research/v3-p2-batch-f-units/phu-the-units-f.json /app/docs/knowledge/research/v3-p2-batch-f-units/
COPY docs/engineering/release-preparation/tu-tuc-f-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tu-tuc-f-cohort/
COPY docs/knowledge/research/v3-p2-batch-f-units/tu-tuc-units-f.json /app/docs/knowledge/research/v3-p2-batch-f-units/
COPY docs/engineering/release-preparation/quan-loc-g-cohort/candidates.authored.json /app/docs/engineering/release-preparation/quan-loc-g-cohort/
COPY docs/knowledge/research/v3-p2-batch-g-units/quan-loc-units-g.json /app/docs/knowledge/research/v3-p2-batch-g-units/
COPY docs/engineering/release-preparation/tu-tuc-g-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tu-tuc-g-cohort/
COPY docs/knowledge/research/v3-p2-batch-g-units/tu-tuc-units-g.json /app/docs/knowledge/research/v3-p2-batch-g-units/
COPY docs/engineering/release-preparation/phu-mau-h-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phu-mau-h-cohort/
COPY docs/knowledge/research/v3-p2-batch-h-units/phu-mau-units-h.json /app/docs/knowledge/research/v3-p2-batch-h-units/
COPY docs/engineering/release-preparation/tu-tuc-h-cohort/candidates.authored.json /app/docs/engineering/release-preparation/tu-tuc-h-cohort/
COPY docs/knowledge/research/v3-p2-batch-h-units/tu-tuc-units-h.json /app/docs/knowledge/research/v3-p2-batch-h-units/
COPY docs/planning/adoption/M3-D3.ai-delegated.json /app/docs/planning/adoption/
COPY docs/planning/adoption/P2-SETS.ai-delegated.json /app/docs/planning/adoption/
# AUTHORITY_V2 records cited by the D-2 servedUnder declarations (source refs of the registered records; the v2 lane stays off).
COPY docs/planning/adoption/v2/AUTHORITY_V2.genesis.json docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json /app/docs/planning/adoption/v2/
COPY docs/engineering/release-preparation/phu-mau-batch2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phu-mau-batch2-cohort/
COPY docs/knowledge/research/v3-p2-phu-mau-units-2/phu-mau-units-2.json /app/docs/knowledge/research/v3-p2-phu-mau-units-2/
COPY docs/engineering/release-preparation/phu-the-batch2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phu-the-batch2-cohort/
COPY docs/knowledge/research/v3-p2-phu-the-units-2/phu-the-units-2.json /app/docs/knowledge/research/v3-p2-phu-the-units-2/
COPY docs/engineering/release-preparation/no-boc-batch2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/no-boc-batch2-cohort/
COPY docs/knowledge/research/v3-p2-no-boc-units-2/no-boc-units-2.json /app/docs/knowledge/research/v3-p2-no-boc-units-2/
# Same-ID palace source successors (palace-successor-pins.v1.json, unitSuccessors:true): the r2 cohorts and units packets the palace registry
# reads and hash-checks. Without them the registry falls back to null and the palace units are not served.
COPY docs/engineering/release-preparation/phu-the-d2-r2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/phu-the-d2-r2-cohort/
COPY docs/engineering/release-preparation/no-boc-e-r2-vk1-cohort/candidates.authored.json /app/docs/engineering/release-preparation/no-boc-e-r2-vk1-cohort/
COPY docs/engineering/release-preparation/no-boc-e-r2-td2-cohort/candidates.authored.json /app/docs/engineering/release-preparation/no-boc-e-r2-td2-cohort/
COPY docs/engineering/release-preparation/no-boc-e-r2-td3-cohort/candidates.authored.json /app/docs/engineering/release-preparation/no-boc-e-r2-td3-cohort/
COPY docs/engineering/release-preparation/dien-trach-e-r2-vk3-cohort/candidates.authored.json /app/docs/engineering/release-preparation/dien-trach-e-r2-vk3-cohort/
COPY docs/engineering/release-preparation/huynh-de-e-r2-lt3-cohort/candidates.authored.json /app/docs/engineering/release-preparation/huynh-de-e-r2-lt3-cohort/
COPY docs/knowledge/research/v3-p2-phu-the-units-d2-r2/phu-the-units-d2-r2.json /app/docs/knowledge/research/v3-p2-phu-the-units-d2-r2/
COPY docs/knowledge/research/v3-p2-batch-e-units-r2/no-boc-units-e-r2.json /app/docs/knowledge/research/v3-p2-batch-e-units-r2/
COPY docs/knowledge/research/v3-p2-batch-e-units-r2/dien-trach-units-e-r2.json /app/docs/knowledge/research/v3-p2-batch-e-units-r2/
COPY docs/knowledge/research/v3-p2-batch-e-units-r2/huynh-de-units-e-r2.json /app/docs/knowledge/research/v3-p2-batch-e-units-r2/

# Supporting-star contextual V3 units (Giải Thần, Thiên Không/Đào Hoa, Thái Tuế/Hoa Cái/Tướng Quân, Lưu Hà/Phá Toái): exactly the
# registration receipts' sourceInputs plus the files pinned by the five supporting-*-context-registry-pins.v1.json descriptors (Phá Toái r2 successor included) that
# the public executor loads. No research directories, builders, private bundles or review tools.
COPY docs/engineering/release-preparation/supporting-giai-context-1/candidates.authored.json /app/docs/engineering/release-preparation/supporting-giai-context-1/
COPY docs/engineering/release-preparation/supporting-khong-dao-context-1/candidates.authored.json /app/docs/engineering/release-preparation/supporting-khong-dao-context-1/
COPY docs/engineering/release-preparation/supporting-luu-pha-context-1/luu-ha.authored.json docs/engineering/release-preparation/supporting-luu-pha-context-1/pha-toai.authored.json /app/docs/engineering/release-preparation/supporting-luu-pha-context-1/
COPY docs/engineering/release-preparation/supporting-pha-toai-context-2/pha-toai.authored.json /app/docs/engineering/release-preparation/supporting-pha-toai-context-2/
COPY docs/engineering/release-preparation/supporting-source-closure-2/evidence/t1-khong.txt /app/docs/engineering/release-preparation/supporting-source-closure-2/evidence/
COPY docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/thai-tue.authored.json docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/tuong-quan.authored.json /app/docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/
COPY docs/engineering/supporting-campaign/placement/coverage.generated.json /app/docs/engineering/supporting-campaign/placement/
COPY docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/candidates.authored.json docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/sources.json /app/docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/
COPY docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/evidence/t1-section-3.54.txt docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/evidence/t1-section-3.55.txt /app/docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/evidence/
COPY docs/engineering/supporting-campaign/thien-khong-menh/candidates.authored.json docs/engineering/supporting-campaign/thien-khong-menh/sources.json /app/docs/engineering/supporting-campaign/thien-khong-menh/
COPY docs/engineering/supporting-campaign/thien-khong-menh/evidence/t1-section-3.36.txt /app/docs/engineering/supporting-campaign/thien-khong-menh/evidence/
COPY docs/engineering/supporting-campaign/tue-cai-tuong-menh/candidates.authored.json docs/engineering/supporting-campaign/tue-cai-tuong-menh/sources.json /app/docs/engineering/supporting-campaign/tue-cai-tuong-menh/
COPY docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.44.txt docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.58.txt docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.67.txt /app/docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/
COPY docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-dao.txt docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-thien-khong.txt /app/docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/
COPY docs/knowledge/research/v3-p2-supporting-giai-than/evidence/t1-section-3.47.txt /app/docs/knowledge/research/v3-p2-supporting-giai-than/evidence/
COPY docs/knowledge/research/v3-p2-supporting-giai-than/units.json /app/docs/knowledge/research/v3-p2-supporting-giai-than/
COPY docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/evidence/t1-section-3.54.txt docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/evidence/t1-section-3.55.txt /app/docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/evidence/
COPY docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/luu-ha-units.json docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json /app/docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/
COPY docs/knowledge/research/v3-p2-supporting-pha-toai-r2/pha-toai-units-r2.json docs/knowledge/research/v3-p2-supporting-pha-toai-r2/sources.json /app/docs/knowledge/research/v3-p2-supporting-pha-toai-r2/
COPY docs/knowledge/research/v3-p2-supporting-thien-khong-dao/evidence/t1-section-3.22.txt docs/knowledge/research/v3-p2-supporting-thien-khong-dao/evidence/t1-section-3.36.txt /app/docs/knowledge/research/v3-p2-supporting-thien-khong-dao/evidence/
COPY docs/knowledge/research/v3-p2-supporting-thien-khong-dao/units.json /app/docs/knowledge/research/v3-p2-supporting-thien-khong-dao/
COPY docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.44.txt docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.58.txt docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.67.txt /app/docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/
COPY docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/thai-tue-units.json docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/tuong-quan-units.json /app/docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/
COPY docs/planning/OD_CALC_LH_01_DECISION_RECORD.md /app/docs/planning/

# Exact registered D-8a successors; no additional research directories.
COPY docs/knowledge/research/v3-m3-menh-pha-quan-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-pha-quan-d8a-editorial/
COPY docs/knowledge/research/v3-m3-menh-vu-khuc-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-vu-khuc-d8a-editorial/
COPY docs/knowledge/research/v3-m3-menh-cu-mon-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-cu-mon-d8a-editorial/
COPY docs/knowledge/research/v3-m3-menh-thien-tuong-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-thien-tuong-d8a-editorial/
COPY docs/knowledge/research/v3-m3-menh-thai-am-d8a-editorial/candidates.authored.json /app/docs/knowledge/research/v3-m3-menh-thai-am-d8a-editorial/


# Code and data stay root-owned and read-only to the process; the app runs as the image's "node" user.
# Startup (connectDB) creates an empty SQLite schema at SQLITE_PATH and exits if it cannot. No mounted
# route reads or writes it, so a tmpfs /tmp is enough; no persistent volume is needed.
RUN chmod -R a+rX /app && mkdir -p /tmp/tuvi && chown node:node /tmp/tuvi
USER node

EXPOSE 5000
# /api/health is served only after SQLite init (server.js initializes before listen), so a 200 means ready.
# The probe hits 127.0.0.1 inside the container and therefore has its own rate-limit bucket.
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||5000)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]

CMD ["node", "server.js"]

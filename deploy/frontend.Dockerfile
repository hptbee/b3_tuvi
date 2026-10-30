# syntax=docker/dockerfile:1
# B3 Tu Vi frontend: Vite build served by nginx, which also reverse-proxies /api to the backend so the
# browser stays same-origin. Provider-neutral template; it deploys nothing (OD-CHART is undecided).
# Build context: repository root.
#   docker build -f deploy/frontend.Dockerfile \
#     --build-arg VITE_API_BASE_URL=http://localhost:8080 -t tuvi-frontend:<tag> .
# See docs/engineering/DEPLOYMENT.md "Frontend build-arg contract".

ARG NODE_IMAGE=node:22.23.2-alpine
ARG NGINX_IMAGE=nginx:1.28.0-alpine

FROM ${NODE_IMAGE} AS build
# REQUIRED. The absolute public origin the browser loads the page from (scheme://host[:port], no path,
# no trailing slash). frontend/src/apiBase.js uses it verbatim and falls back to http://localhost:5000
# when empty, and "/" would produce "//api/..." (a different host), so both are rejected here.
ARG VITE_API_BASE_URL
# Optional canonical-link origin; the app ignores anything that is not https://host[:port].
ARG VITE_SITE_ORIGIN=
RUN case "$VITE_API_BASE_URL" in \
      http://*/|https://*/) echo "VITE_API_BASE_URL must not end with '/': '$VITE_API_BASE_URL'" >&2; exit 1 ;; \
      http://?*|https://?*) ;; \
      *) echo "VITE_API_BASE_URL build arg is required: the absolute public origin, e.g. http://localhost:8080 (got '$VITE_API_BASE_URL')" >&2; exit 1 ;; \
    esac \
    && case "${VITE_API_BASE_URL#*://}" in */*) echo "VITE_API_BASE_URL must be an origin without a path" >&2; exit 1 ;; esac
WORKDIR /app/frontend
# frontend/package.json declares "tuvi-project-root": "file:.."; npm ci needs the root package.json.
COPY package.json /app/package.json
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY frontend/ ./
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_SITE_ORIGIN=${VITE_SITE_ORIGIN}
RUN npm run build
RUN grep -rqF "$VITE_API_BASE_URL" dist/assets \
    || { echo "built bundle does not contain VITE_API_BASE_URL=$VITE_API_BASE_URL" >&2; exit 1; }

FROM ${NGINX_IMAGE} AS runtime
# Replace the stock config entirely: non-root, read-only-root friendly (all temp paths under /tmp),
# privacy-preserving access log. The stock entrypoint scripts edit /etc/nginx and are bypassed.
RUN rm -f /etc/nginx/conf.d/*.conf
COPY deploy/nginx/nginx.conf /etc/nginx/nginx.conf
COPY deploy/nginx/security-headers.conf /etc/nginx/security-headers.conf
# Checkout file modes vary; the non-root runtime must always be able to read its configuration.
RUN chmod 0444 /etc/nginx/nginx.conf /etc/nginx/security-headers.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html
# nginx resolves the upstream "backend" at startup, so `nginx -t` cannot run at build time; CI's
# compose start is the config test (nginx exits with "host not found in upstream" if it is wrong).
USER nginx
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD ["wget", "-Y", "off", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/healthz"]
ENTRYPOINT []
CMD ["nginx", "-g", "daemon off;"]

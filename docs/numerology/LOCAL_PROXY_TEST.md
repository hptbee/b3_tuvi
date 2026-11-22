# Disposable Numerology proxy integration test

`backend/test/numerologyProxyMultiInstance.integration.test.mjs` exercises an actual operator-supplied Nginx binary and two local `createApp` listeners with independently allocated rate-limit maps. It runs on loopback and uses a temporary Nginx configuration and secret; it does not start production services or modify a deployment. Nginx is not a project dependency. An optional process mode starts two separate backend processes, each with a disposable SQLite path, instead of two listeners in one process.

```sh
NUMEROLOGY_NGINX_BINARY=/absolute/path/to/nginx node --test backend/test/numerologyProxyMultiInstance.integration.test.mjs
NUMEROLOGY_NGINX_BINARY=/absolute/path/to/nginx NUMEROLOGY_PROXY_BACKEND_MODE=process node --test backend/test/numerologyProxyMultiInstance.integration.test.mjs
```

Without `NUMEROLOGY_NGINX_BINARY`, the test is skipped. A skip is not a pass. The example test-only edge config uses one worker, a shared `limit_req` zone, two round-robin upstreams, 1 request per minute plus a burst of three, and a fixed `Retry-After: 60` for its generated 429. This is a controlled fixture, not a dynamic retry calculation or a validated production configuration. The test verifies the real edge limit and headers, forged forwarded headers and tokens, authenticated proxy-appended identity, both independently budgeted upstreams, a 20-request race, and absence of input data and token in the captured logs. It deliberately demonstrates why the proxy needs its own shared budget: the application limiters themselves remain process-local.

A passing local test does not validate a multi-host deployment, a load balancer's topology, actual staging, rollout/rollback, production logging or the correct retry behavior of a deployed proxy. Process mode gives local multi-process evidence only. Those require separately recorded evidence in the intended environment.

Local execution on 2026-11-22, based on `14ce8f7a`, used a locally compiled Nginx 1.26.3 and two separate backend processes: process mode passed 1/1 in 110 seconds, including the 20-request race. This is evidence for the disposable configuration above, not a hosted proxy or production readiness.

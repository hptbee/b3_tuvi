import {posix} from 'node:path';
const HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
export function localRequestAllowed(request) {
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket?.remoteAddress)) return false;
  try {
    const host = new URL(`http://${request.headers.host}`);
    if (!HOSTS.has(host.hostname) || host.username || host.password || host.pathname !== '/' || host.search || host.hash) return false;
    if (request.headers.origin) {
      const origin = new URL(request.headers.origin);
      if (!HOSTS.has(origin.hostname) || !['http:', 'https:'].includes(origin.protocol) || request.headers.origin !== origin.origin) return false;
    }
  } catch { return false; }
  return true;
}
export function localPreviewServer(internal = true) {
  let rootMount;
  return {
    name: 'internal-v3-loopback-only',
    configResolved(config) {
      rootMount = posix.normalize('/@fs/' + config.root.replaceAll('\\', '/')).toLowerCase();
      if (internal && config.server.host !== '127.0.0.1') throw new Error('Internal preview requires --host 127.0.0.1; network binding is forbidden.');
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!internal) {
          // Ordinary dev must not serve the ignored provider or preview source via
          // direct URLs, raw imports or Vite's /@fs path, even with --host enabled.
          let path;
          try {
            // Decode before normalizing: encoded dots/separators must have the
            // same boundary as native Windows paths. Keep malformed /@fs paths
            // away from Vite's successful SPA fallback, too.
            path = req.url.split(/[?#]/, 1)[0];
            for (let i = 0; i < 3; i += 1) {
              const decoded = decodeURIComponent(path).replaceAll('\\', '/');
              if (decoded === path) break;
              path = decoded;
            }
            if (/%[0-9a-f]{2}/i.test(path)) throw new Error('Repeated URL encoding');
            path = posix.normalize(path).toLowerCase();
          }
          catch { res.statusCode = 400; res.end(); return; }
          const filesystem = path.startsWith('/@fs');
          // Inspect frontend-relative paths, not sensitive-looking checkout
          // ancestors such as ~/.codex/worktrees. Outside-root files stay closed
          // even if another plugin widens Vite's filesystem allowlist.
          const outsideRoot = filesystem && path !== rootMount && !path.startsWith(rootMount + '/');
          if (filesystem && !outsideRoot) path = path.slice(rootMount.length) || '/';
          const privateTree = /\/(?:\.v3-preview|\.b3|\.git|\.agents|\.codex|backend|docs)(?:\/|$)|\/src\/(?:preview|test)(?:\/|$)/.test(path);
          const privateBridge = /\/src\/tuvi\/v3(?:preview(?:data|hostids)?|palacepreview|chartpreview)\.js$/.test(path);
          if (!outsideRoot && !privateTree && !privateBridge) return next();
        } else if (localRequestAllowed(req)) return next();
        res.statusCode = 403;
        res.end('Internal preview is local only.');
      });
    }
  };
}

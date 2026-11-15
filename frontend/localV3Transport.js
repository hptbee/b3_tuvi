/* global Buffer */
// Node/Vite configuration only. The backend bearer stays in this server closure.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { localRequestAllowed } from './localPreviewServer.js';
export function localV3Transport(enabled) {
  let root;
  return {
    name: 'v3-evaluator-local-transport',
    configResolved(config) { root = resolve(config.root, '..'); },
    async configureServer(server) {
      if (!enabled) return;
      const { startLocalPreview, PREVIEW_PATH } = await import(pathToFileURL(resolve(root, 'backend/src/knowledge/semantics/interpretationV3/preview/transport.js')).href);
      // The explicit evaluator workflow opts in to the released-synthesis worker (heavy; off by default).
      const backend = await startLocalPreview(root, { synthesis: true });
      server.httpServer.once('close', () => { void backend.close(); });
      server.middlewares.use(async (req, res, next) => {
        if (req.url !== PREVIEW_PATH) return next();
        res.setHeader('Cache-Control', 'no-store');
        const fail = code => { res.statusCode = code; res.end(); };
        // Browser permission is the explicit local workflow + same-origin request boundary.
        // This is never sufficient to call the separate bearer-authenticated backend directly.
        if (!localRequestAllowed(req) || req.method !== 'POST' || req.headers['x-b3-v3-preview'] !== '1'
          || req.headers['content-type'] !== 'application/json' || req.headers.origin !== `http://${req.headers.host}`) return fail(403);
        let size = 0;
        const chunks = [];
        const timer = setTimeout(() => { fail(408); req.destroy(); }, 2000);
        try {
          for await (const chunk of req) { size += chunk.length; if (size > 8192) { fail(413); req.destroy(); return; } chunks.push(chunk); }
          clearTimeout(timer);
          const response = await fetch(backend.url, { method: 'POST', headers: { authorization: `Bearer ${backend.token}`, 'content-type': 'application/json' },
            body: Buffer.concat(chunks), signal: AbortSignal.timeout(6000) });
          const reader = response.body.getReader(), parts = [];
          let bytes = 0;
          while (true) { const { done, value } = await reader.read(); if (done) break; bytes += value.byteLength; if (bytes > 256 * 1024) { await reader.cancel(); return fail(503); } parts.push(value); }
          res.statusCode = response.status;
          res.setHeader('Content-Type', 'application/json'); res.setHeader('X-Content-Type-Options', 'nosniff');
          res.end(Buffer.concat(parts));
        } catch { if (!res.writableEnded) fail(503); } finally { clearTimeout(timer); }
      });
    }
  };
}

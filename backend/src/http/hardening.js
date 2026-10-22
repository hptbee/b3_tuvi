// Response hardening for a JSON-only API. No dependency (no helmet): the set is small and fixed.
// CORS is deliberately not touched here; `cors()` in app.js decides cross-origin reads.
const HEADERS = Object.freeze({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    // A JSON response never needs to load or run anything, nor be framed.
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    // Blocks no-cors embedding from other sites; CORS-mode reads (the SPA) are unaffected.
    'Cross-Origin-Resource-Policy': 'same-site',
    // Birth inputs travel in requests; nothing the API returns should be stored by a shared cache.
    'Cache-Control': 'no-store'
});

export function securityHeaders(req, res, next) {
    for (const [name, value] of Object.entries(HEADERS)) res.setHeader(name, value);
    next();
}

// Terminal 404 for any request no route claimed. Constant body: never echoes the method, path or query.
export function notFoundHandler(req, res) {
    res.status(404).json({ error: 'Endpoint không tồn tại.', code: 'NOT_FOUND' });
}

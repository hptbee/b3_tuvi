const METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'TRACE', 'CONNECT']);
// Match a route family, then emit only its constant template: never a URL or captured parameter.
const ROUTES = [
    ['/api/charts/generate', /^\/api\/charts\/generate\/?$/i],
    ['/api/interpretations/analyze', /^\/api\/interpretations\/analyze\/?$/i],
    ['/api/interpretations/ask', /^\/api\/interpretations\/ask\/?$/i],
    ['/api/combinations/match', /^\/api\/combinations\/match\/?$/i],
    ['/api/combinations', /^\/api\/combinations\/?$/i],
    ['/api/numerology/calculate', /^\/api\/numerology\/calculate\/?$/i],
    ['/api/numerology/profiles', /^\/api\/numerology\/profiles\/?$/i],
    ['/api/numerology/meanings/:metricId/:value', /^\/api\/numerology\/meanings\/[^/]+\/[^/]+\/?$/i],
    ['/api/meanings/v2/star/:name', /^\/api\/meanings\/v2\/star\/[^/]+\/?$/i],
    ['/api/meanings/v2/palace/:name', /^\/api\/meanings\/v2\/palace\/[^/]+\/?$/i],
    ['/api/meanings/star/:name', /^\/api\/meanings\/star\/[^/]+\/?$/i],
    ['/api/meanings/palace/:name', /^\/api\/meanings\/palace\/[^/]+\/?$/i],
    ['/api/health', /^\/api\/health\/?$/i],
    ['/api/test-direct', /^\/api\/test-direct\/?$/i]
];
export function requestLogLine(req) {
    const raw = typeof req?.originalUrl === 'string' ? req.originalUrl :
        typeof req?.path === 'string' && req.path ? req.path : typeof req?.url === 'string' ? req.url : '';
    const path = raw.split('?')[0];
    const route = ROUTES.find(([, pattern]) => pattern.test(path))?.[0] ?? (/^\/api(?:\/|$)/i.test(path) ? '/api/*' : '*');
    return `${METHODS.has(req?.method) ? req.method : 'OTHER'} ${route}`;
}

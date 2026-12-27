import express from 'express';
import cors from 'cors';
import { isDbReady } from './db/sqlite.js';
import chartRoutes from './routes/chartRoutes.js';
import combinationRoutes from './routes/combinationRoutes.js';
import interpretationRoutes from './routes/interpretationRoutes.js';
import numerologyRoutes, { numerologyNoStore, numerologyErrorHandler } from './routes/numerologyRoutes.js';
import { createStarRoutes, createSupportingStarRoutes } from './routes/starRoutes.js';
import { createContextualRoutes } from './routes/contextualRoutes.js';
import { createV3ReleaseRoutes } from './routes/v3ReleaseRoutes.js';
import { createV3ChartReadingRoutes } from './routes/v3ChartReadingRoutes.js';
import { createStructuralSynthesisRoutes } from './routes/structuralSynthesisRoutes.js';
import { defaultV3Release } from './knowledge/v3Release/v3Runtime.js';
import { requestLogLine } from './http/requestLog.js';
import { createNumerologyRateLimit } from './http/numerologyRateLimit.js';
import { publicRateConfig } from './http/publicRateConfig.js';
import { apiErrorHandler } from './http/apiErrors.js';
import { securityHeaders, notFoundHandler } from './http/hardening.js';

// starRelease / supportingStarRelease / contextualRelease / structuralSynthesis: test seams for isolated release runtimes (server.js never
// passes them; the defaults serve the committed artifacts).
export function createApp({ publicRateLimit = {}, starRelease, supportingStarRelease, contextualRelease, v3Release, structuralSynthesis } = {}) {
    const app = express();
    app.disable('x-powered-by');
    // First: every response (rate-limit 429, parser errors, 404s) carries the same headers.
    app.use(securityHeaders);
    app.use('/api', numerologyNoStore);
    app.use(cors({ exposedHeaders: ['Retry-After'] }));
    app.use('/api/numerology', createNumerologyRateLimit());
    // One budget for all other public API routes, before parsing or calculation.
    const publicLimiter = createNumerologyRateLimit({
        ...publicRateConfig(),
        ...publicRateLimit, trustProxy: false, proxyToken: ''
    });
    app.use('/api', (req, res, next) => {
        if (/^\/numerology(?:\/|$)/i.test(req.path)) return next();
        return publicLimiter(req, res, next);
    });
    // Route-local 8 KiB wire-byte body limit for structural synthesis before the global 256 KiB parser.
    app.use('/api/v3/structural-synthesis', express.json({ limit: '8kb' }));
    // Only the API parses bodies; any other path never reaches a parser.
    app.use('/api', express.json({ limit: '256kb' }));
    app.use((req, res, next) => {
        const rawRequestId = req.get('x-request-id');
        const requestId = typeof rawRequestId === 'string' && /^[A-Za-z0-9._-]{1,80}$/.test(rawRequestId)
            ? rawRequestId
            : null;
        if (requestId) res.set('x-request-id', requestId);
        console.log(requestLogLine(req));
        next();
    });
    app.use('/api/charts', chartRoutes);
    // No public grant exists for legacy meanings. Retain lookup modules for
    // compatibility tests, but expose no alternate V1/V2 lookup route.
    app.use('/api/meanings', (req, res) => res.status(403).json({
        error: 'Interpretation content is not publicly released.', code: 'INTERPRETATION_WITHHELD'
    }));
    app.use('/api/combinations', combinationRoutes);
    // Star Knowledge V2: per-star publication state; content only for records that passed the human review gates.
    app.use('/api/stars', createStarRoutes(starRelease));
    // Supporting Star Knowledge V1: same gates and route rules, its own cohort and artifact.
    app.use('/api/supporting-stars', createSupportingStarRoutes(supportingStarRelease));
    // Contextual publication V1: released contextual candidates that MATCH a server-cast chart (release policy V2).
    app.use('/api/contextual-interpretations', createContextualRoutes(contextualRelease));
    app.use('/api/released-interpretations/v3/chart', createV3ChartReadingRoutes(v3Release));
    app.use('/api/released-interpretations/v3', createV3ReleaseRoutes(v3Release));
    app.use('/api/v3/structural-synthesis', createStructuralSynthesisRoutes({
        v3Release,
        ...(structuralSynthesis ?? {}),
    }));
    app.use('/api/interpretations', interpretationRoutes);
    app.use('/api/numerology', numerologyRoutes);
    app.get('/api/health', (req, res) => {
        const runtime = v3Release ?? defaultV3Release;
        const v3Status = typeof runtime?.readinessStatus === 'function' ? runtime.readinessStatus() : 'unavailable';
        res.json({
            status: 'server is running',
            database: isDbReady() ? 'sqlite' : 'disconnected',
            v3Release: v3Status
        });
    });
    app.use('/api/numerology', (req, res) => res.status(404).json({
        ok: false, error: { code: 'NOT_FOUND', message: 'Endpoint không tồn tại.', fields: [] }
    }));
    app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint không tồn tại.', code: 'NOT_FOUND' }));
    // Static hosting is nginx's job (DEPLOYMENT.md); the backend serves only /api, so
    // anything else is a terminal JSON 404 instead of Express's HTML "Cannot GET /<path>".
    app.use(notFoundHandler);
    app.use('/api/numerology', numerologyErrorHandler);
    app.use(apiErrorHandler);
    return app;
}

import express from 'express';
import cors from 'cors';
import { isDbReady } from './db/sqlite.js';
import chartRoutes from './routes/chartRoutes.js';
import combinationRoutes from './routes/combinationRoutes.js';
import interpretationRoutes from './routes/interpretationRoutes.js';
import numerologyRoutes, { numerologyNoStore, numerologyErrorHandler } from './routes/numerologyRoutes.js';
import { requestLogLine } from './http/requestLog.js';
import { createNumerologyRateLimit } from './http/numerologyRateLimit.js';
import { apiErrorHandler } from './http/apiErrors.js';

export function createApp({ publicRateLimit = {} } = {}) {
    const app = express();
    app.disable('x-powered-by');
    app.use('/api', numerologyNoStore);
    app.use(cors());
    app.use('/api/numerology', createNumerologyRateLimit());
    // One budget for all other public API routes, before parsing or calculation.
    const publicLimiter = createNumerologyRateLimit({
        limit: Number(process.env.API_RATE_LIMIT || 120),
        windowMs: Number(process.env.API_RATE_WINDOW_MS || 60_000),
        ...publicRateLimit, trustProxy: false, proxyToken: ''
    });
    app.use('/api', (req, res, next) => {
        if (/^\/numerology(?:\/|$)/i.test(req.path)) return next();
        return publicLimiter(req, res, next);
    });
    app.use(express.json({ limit: '256kb' }));
    app.use((req, res, next) => {
        const requestId = typeof req.get('x-request-id') === 'string' && req.get('x-request-id').length <= 80
            ? req.get('x-request-id')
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
    app.use('/api/interpretations', interpretationRoutes);
    app.use('/api/numerology', numerologyRoutes);
    app.get('/api/health', (req, res) => res.json({
        status: 'server is running',
        database: isDbReady() ? 'sqlite' : 'disconnected'
    }));
    app.use('/api/numerology', (req, res) => res.status(404).json({
        ok: false, error: { code: 'NOT_FOUND', message: 'Endpoint không tồn tại.', fields: [] }
    }));
    app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint không tồn tại.', code: 'NOT_FOUND' }));
    app.use('/api/numerology', numerologyErrorHandler);
    app.use(apiErrorHandler);
    return app;
}

import { timingSafeEqual } from 'node:crypto';
import { requestLogLine } from './requestLog.js';

const DEFAULT_LIMIT = 120;
const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX_KEYS = 4096;

function tokenMatches(provided, expected) {
    if (typeof provided !== 'string' || typeof expected !== 'string' || expected.length === 0) return false;
    const actual = Buffer.from(provided);
    const required = Buffer.from(expected);
    if (actual.length !== required.length) return false;
    return timingSafeEqual(actual, required);
}

export function numerologyClientKey(req, { trustProxy = false, proxyToken = '' } = {}) {
    const socket = req.socket?.remoteAddress || 'unknown';
    if (!trustProxy) return `direct:${socket}`;
    const forwarded = req.get('x-forwarded-for');
    const authorized = tokenMatches(req.get('x-numerology-proxy-token'), proxyToken);
    if (!authorized || typeof forwarded !== 'string') return `direct:${socket}`;
    const hops = forwarded.split(',').map(part => part.trim()).filter(Boolean);
    const client = hops[hops.length - 1];
    if (!client || client.length > 80) return `direct:${socket}`;
    return `fwd:${client}`;
}

export function createNumerologyRateLimit({
    limit = Number(process.env.NUMEROLOGY_RATE_LIMIT || DEFAULT_LIMIT),
    windowMs = Number(process.env.NUMEROLOGY_RATE_WINDOW_MS || DEFAULT_WINDOW_MS),
    trustProxy = process.env.NUMEROLOGY_TRUST_PROXY === '1',
    proxyToken = process.env.NUMEROLOGY_PROXY_TOKEN || '',
    now = () => Date.now(),
    buckets = new Map(),
    maxKeys = DEFAULT_MAX_KEYS
} = {}) {
    const safeLimit = Number.isSafeInteger(limit) && limit > 0 ? limit : DEFAULT_LIMIT;
    const safeWindow = Number.isSafeInteger(windowMs) && windowMs > 0 ? windowMs : DEFAULT_WINDOW_MS;
    const safeMaxKeys = Number.isSafeInteger(maxKeys) && maxKeys > 0 ? maxKeys : DEFAULT_MAX_KEYS;
    if (!(buckets instanceof Map) || buckets.size !== 0) throw new TypeError('Rate-limit storage must be an empty Map');
    if (typeof now !== 'function') throw new TypeError('Rate-limit clock must be a function');
    // Fixed windows + nondecreasing time keep insertion order in expiry order.
    // Storage is owned by this limiter; injected Maps are observation/test seams.
    const retryInterval = Math.min(safeWindow, 1000);
    let nextOverflowRetryAt = 0;
    let lastTime = 0;
    return function numerologyRateLimit(req, res, next) {
        if (req.method === 'OPTIONS') return next();
        const observedTime = now();
        if (!Number.isSafeInteger(observedTime) || observedTime < 0) throw new RangeError('Invalid rate-limit clock');
        const time = Math.max(lastTime, observedTime);
        lastTime = time;
        // Retain the existing overflow retry/reset hint cadence independently of cleanup.
        if (time >= nextOverflowRetryAt) nextOverflowRetryAt = time + retryInterval;
        // Each admitted entry is removed once; live/denied requests inspect at most
        // one live entry. Across R requests and A admissions, visits <= R + A.
        for (const [storedKey, stored] of buckets) {
            if (time < stored.resetAt) break;
            buckets.delete(storedKey);
        }
        const key = numerologyClientKey(req, { trustProxy, proxyToken });
        let bucket = buckets.get(key);
        if (!bucket) {
            if (buckets.size >= safeMaxKeys) {
                // Fail closed without storing a new key or evicting an active budget.
                bucket = { count: safeLimit, resetAt: nextOverflowRetryAt };
            } else {
                bucket = { count: 0, resetAt: time + safeWindow };
                buckets.set(key, bucket);
            }
        }
        bucket.count = Math.min(bucket.count + 1, safeLimit + 1);
        res.set('RateLimit-Limit', String(safeLimit));
        res.set('RateLimit-Remaining', String(Math.max(0, safeLimit - bucket.count)));
        res.set('RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));
        if (bucket.count <= safeLimit) return next();
        const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - time) / 1000));
        res.set('Retry-After', String(retryAfter));
        console.log(requestLogLine(req));
        return res.status(429).json({
            ok: false,
            error: {
                code: 'RATE_LIMITED',
                message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng chờ một lúc rồi thử lại.',
                fields: []
            }
        });
    };
}

// Deployment settings are server-owned; malformed settings fail startup instead of
// silently selecting a different quota. Proxy headers never select public identity.
export function publicRateConfig(env = process.env) {
    const positive = (name, fallback, maximum) => {
        const value = env[name];
        if (value === undefined) return fallback;
        if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value) || (!Number.isSafeInteger(Number(value)) || Number(value) > maximum)) {
            throw new TypeError(`Invalid ${name}: expected a positive integer within supported bounds`);
        }
        return Number(value);
    };
    return {
        limit: positive('API_RATE_LIMIT', 120, 1_000_000),
        windowMs: positive('API_RATE_WINDOW_MS', 60_000, 86_400_000)
    };
}

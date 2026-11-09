// POST /api/contextual-interpretations (Contextual publication V1; contract in docs/engineering/PUBLIC_API_CONTRACT_V1.md
// section 14, policy in docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md). Mounted under the shared /api stack (security headers,
// no-store, public rate limit, JSON body limit, JSON 404). The body is the same birth input as POST /api/charts/generate
// and is validated by the same validator; the server casts and normalizes the chart itself (a client-supplied chart is
// never accepted), evaluates it against the RELEASED contextual candidates only and returns the interpretations that
// MATCH. Nothing from the input is echoed, stored or logged. While no candidate is released the response is a constant
// `none_released` body and no chart is cast. Other methods and sub-paths fall through to the /api JSON 404 NOT_FOUND.
import { convertB3 } from '../calendar/b3Calendar.js';
import { calculateTuVi } from '../engine/tuviRules.mjs';
import { invalidChartInputBody, validateChartInput } from '../engine/chartInput.js';
import { normalizeChart } from '../engine/normalizeChart.js';
import {calculationIdentityFromProducer} from '../knowledge/semantics/interpretationV3/calculationIdentity.js';
import { hourBranchIndex } from '../engine/hourBranch.js';
import { logSafeError } from '../http/safeErrorLog.js';
import { defaultContextualRelease } from '../knowledge/contextualRelease/contextualReleaseRuntime.js';

const FAILED = Object.freeze({ error: 'Không đánh giá được diễn giải theo ngữ cảnh.', code: 'CONTEXTUAL_EVALUATION_FAILED' });

/** Internal server cast with producer calculation identity beside the unchanged normalized chart, or null. */
export function normalizedChartCastOf({ name, day, month, year, hour, gender }) {
    const conversion = convertB3({ day, month, year });
    if (!conversion.ok) return null;
    const ld = conversion.lunar;
    const tvInfo = calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(hour), gender, ld.isLeapMonth);
    const normalized = normalizeChart({ tuviInfo: tvInfo, lunarInfo: ld, input: { name, day, month, year, hour, gender } });
    return normalized.ok ? {chart:normalized,calculationIdentity:calculationIdentityFromProducer(tvInfo)} : null;
}

// Compatibility projection: no table identity or extra key enters the normalized/public chart.
export function normalizedChartOf(input) { return normalizedChartCastOf(input)?.chart ?? null; }

/** Router over a contextual release runtime ({ interpret(chart), releasedCount() }). */
export function createContextualRoutes(runtime = defaultContextualRelease) {
    return function contextualRoutes(req, res, next) {
        if (req.method !== 'POST' || !/^\/?$/.test(req.path)) return next();
        const parsed = validateChartInput(req.body);
        if (!parsed.ok) return res.status(400).json(invalidChartInputBody(parsed));
        try {
            if (runtime.releasedCount() === 0) return res.json(runtime.interpret(null));
            const chart = normalizedChartOf(parsed.value);
            if (!chart) return res.status(400).json({ error: 'Không đổi được ngày dương sang âm lịch' });
            return res.json(runtime.interpret(chart));
        } catch (error) {
            logSafeError('Contextual Interpretation Error', error);
            return res.status(500).json(FAILED);
        }
    };
}

export default createContextualRoutes();

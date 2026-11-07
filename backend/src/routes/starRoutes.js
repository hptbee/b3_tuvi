// GET /api/stars and GET /api/stars/:starId (Star Knowledge V2; contract in docs/tuvi/STAR_KNOWLEDGE_V2.md and
// docs/engineering/PUBLIC_API_CONTRACT_V1.md section 12), and the same router over the Supporting Star Knowledge V1
// runtime for GET /api/supporting-stars[/:starId] (docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md, contract section 13).
// Mounted under the shared /api stack (security headers, no-store, public rate limit, JSON 404). Serves only the
// release artifact: no query parameter is read, no legacy-meanings fallback exists, and no birth data is accepted. The
// raw path is matched without decoding, so encoded, traversal-like, upper-case or over-long ids are all a constant 404
// STAR_NOT_FOUND that echoes nothing. Other methods fall through to the /api JSON 404 NOT_FOUND, the convention of every
// other route.
import { defaultStarRelease } from '../knowledge/stars/starReleaseV2.js';
import { defaultSupportingStarRelease } from '../knowledge/stars/supportingStarRelease.js';

const STAR_ID_PATH = /^\/([a-z_][a-z0-9_]{0,31})\/?$/;
const NOT_FOUND = Object.freeze({ error: 'Không tìm thấy sao.', code: 'STAR_NOT_FOUND' });

/** Router over a release runtime ({ entry(id), index() }); ids outside the runtime's cohort are 404. */
export function createStarRoutes(runtime = defaultStarRelease) {
    return function starRoutes(req, res, next) {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        if (req.path === '/') return res.json(runtime.index());
        const match = STAR_ID_PATH.exec(req.path);
        const entry = match ? runtime.entry(match[1]) : null;
        if (!entry) return res.status(404).json(NOT_FOUND);
        return res.json(entry);
    };
}

/** The same router over the supporting-star runtime (default: the committed supporting artifact). */
export function createSupportingStarRoutes(runtime = defaultSupportingStarRelease) {
    return createStarRoutes(runtime);
}

export default createStarRoutes();

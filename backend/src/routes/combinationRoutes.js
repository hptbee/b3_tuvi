import express from 'express';
import catalogJson from '../data/combinations.json' with { type: 'json' };
import { matchCombinations } from '../engine/combinationMatch.js';
import { logSafeError } from '../http/safeErrorLog.js';
import { publicCatalogCombination, publicMatchedCombination } from '../engine/combinationPublic.js';

const router = express.Router();

// Both endpoints read the JSON catalog; public DTOs withhold its legacy prose.
router.post('/match', async (req, res) => {
    try {
        const { boxes, menhIndex, menhChi, sourceProfile } = req.body || {};
        const options = typeof sourceProfile === 'string' ? { profile: sourceProfile } : {};
        const matched = matchCombinations(
            { boxes, menhIndex, menhChi },
            catalogJson,
            options
        );
        const combinations = matched.flatMap((match) => {
            const combo = catalogJson.find((item) => item.name === match.name);
            const dto = combo && publicMatchedCombination(match, combo, options.profile);
            return dto ? [dto] : [];
        });
        res.json({ count: combinations.length, combinations });
    } catch (error) {
        logSafeError('Combination match error', error);
        res.status(500).json({ error: 'Lỗi đối chiếu cách cục' });
    }
});

router.get('/', (req, res) => {
    const { type } = req.query;
    const list = type ? catalogJson.filter((item) => item.type === type) : catalogJson;
    const profile = typeof req.query.sourceProfile === 'string' ? req.query.sourceProfile : undefined;
    res.json(list.map((item) => publicCatalogCombination(item, profile)));
});

export default router;

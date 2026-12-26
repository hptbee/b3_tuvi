import express from 'express';
import { convertB3 } from '../calendar/b3Calendar.js';
import catalogJson from '../data/combinations.json' with { type: 'json' };
import { FORMULAS } from '../data/formulaV1.mjs';
import { validateChartInput } from '../engine/chartInput.js';
import { matchCombinations } from '../engine/combinationMatch.js';
import { publicCatalogCombination, publicMatchedCombination } from '../engine/combinationPublic.js';
import { hourBranchIndex } from '../engine/hourBranch.js';
import { calculateTuVi } from '../engine/tuviRules.mjs';
import { logSafeError } from '../http/safeErrorLog.js';

const router = express.Router();

const EMPTY_MATCH = Object.freeze({ count: 0, combinations: [] });
const ALLOWED_MATCH_KEYS = new Set(['day', 'month', 'year', 'hour', 'gender', 'sourceProfile']);
const REQUIRED_MATCH_KEYS = ['day', 'month', 'year', 'hour', 'gender'];
const KNOWN_TYPES = new Set(catalogJson.map((item) => item.type));
const KNOWN_PROFILES = new Set(FORMULAS.flatMap((entry) => entry.variants.map((variant) => variant.profile)));

function isStrictPlainObject(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}

function hasOnlyOwnDataProps(obj, allowedKeys) {
    if (Object.getOwnPropertySymbols(obj).length > 0) return false;
    for (const key of Object.getOwnPropertyNames(obj)) {
        if (!allowedKeys.has(key)) return false;
        const desc = Object.getOwnPropertyDescriptor(obj, key);
        if (!desc || 'get' in desc || 'set' in desc) return false;
    }
    return true;
}

// Both endpoints read the JSON catalog; public DTOs withhold its legacy prose.
router.post('/match', async (req, res) => {
    try {
        const body = req.body;
        if (!isStrictPlainObject(body) || !hasOnlyOwnDataProps(body, ALLOWED_MATCH_KEYS)) {
            return res.json(EMPTY_MATCH);
        }
        for (const key of REQUIRED_MATCH_KEYS) {
            if (!Object.hasOwn(body, key)) return res.json(EMPTY_MATCH);
        }

        let profile;
        if (Object.hasOwn(body, 'sourceProfile') && body.sourceProfile !== undefined) {
            if (typeof body.sourceProfile !== 'string' || !KNOWN_PROFILES.has(body.sourceProfile)) {
                return res.json(EMPTY_MATCH);
            }
            profile = body.sourceProfile;
        }

        const parsed = validateChartInput({
            day: body.day,
            month: body.month,
            year: body.year,
            hour: body.hour,
            gender: body.gender,
            name: ''
        });
        if (!parsed.ok || parsed.value.hour === 23) {
            return res.json(EMPTY_MATCH);
        }

        const { day, month, year, hour, gender } = parsed.value;
        const conversion = convertB3({ day, month, year });
        if (!conversion.ok || conversion.calendar?.certainty !== 'COMPUTED') {
            return res.json(EMPTY_MATCH);
        }

        const lunar = conversion.lunar;
        const chart = calculateTuVi(
            lunar.canIndex,
            lunar.chiIndex,
            lunar.lunarDay,
            lunar.lunarMonth,
            hourBranchIndex(hour),
            gender,
            lunar.isLeapMonth
        );
        if (!chart?.boxes || !chart.boxes[chart.menh]) {
            return res.json(EMPTY_MATCH);
        }

        const options = profile ? { profile } : {};
        const matched = matchCombinations(
            { boxes: chart.boxes, menhIndex: chart.menh, menhChi: chart.boxes[chart.menh].chiName },
            catalogJson,
            options
        );
        const combinations = matched.flatMap((match) => {
            const combo = catalogJson.find((item) => item.name === match.name);
            const dto = combo && publicMatchedCombination(match, combo, options.profile);
            return dto && dto.structuralMatchAllowed === true ? [dto] : [];
        });
        return res.json({ count: combinations.length, combinations });
    } catch (error) {
        logSafeError('Combination match error', error);
        return res.status(500).json({ error: 'Lỗi đối chiếu cách cục' });
    }
});

router.get('/', (req, res) => {
    const { type, sourceProfile } = req.query;
    if (type !== undefined && type !== '' && (typeof type !== 'string' || !KNOWN_TYPES.has(type))) {
        return res.json([]);
    }
    if (sourceProfile !== undefined && sourceProfile !== '' && (typeof sourceProfile !== 'string' || !KNOWN_PROFILES.has(sourceProfile))) {
        return res.json([]);
    }
    const list = type ? catalogJson.filter((item) => item.type === type) : catalogJson;
    const profile = typeof sourceProfile === 'string' && sourceProfile !== '' ? sourceProfile : undefined;
    const publicList = list
        .map((item) => publicCatalogCombination(item, profile))
        .filter((dto) => dto.structuralMatchAllowed === true);
    return res.json(publicList);
});

export default router;

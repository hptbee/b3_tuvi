import express from 'express';
import { convertB3, publicCalendarBlock } from '../calendar/b3Calendar.js';
import { calculateTuVi } from '../engine/tuviRules.mjs';
import { invalidChartInputBody, validateChartInput } from '../engine/chartInput.js';
import { normalizeChart } from '../engine/normalizeChart.js';
import { hourBranchIndex } from '../engine/hourBranch.js';
import { logSafeError } from '../http/safeErrorLog.js';

const router = express.Router();

/**
 * POST /api/charts/generate
 * Tính lá số và trả JSON. Không ghi ngày giờ sinh vào SQLite.
 */
router.post('/generate', async (req, res) => {
    const parsed = validateChartInput(req.body);
    if (!parsed.ok) {
        return res.status(400).json(invalidChartInputBody(parsed));
    }

    try {
        const { name, day, month, year, hour, gender } = parsed.value;

        const conversion = convertB3({ day, month, year });
        // validateChartInput has already refused every date outside 1960-01-01..2199-12-31 (same range, same rule), so the only
        // reachable failure here is a malformed converter result.
        if (!conversion.ok) {
            return res.status(400).json({ error: 'Không đổi được ngày dương sang âm lịch' });
        }
        const ld = conversion.lunar;

        const canhGio = hourBranchIndex(hour);

        const tvInfo = calculateTuVi(
            ld.canIndex,
            ld.chiIndex,
            ld.lunarDay,
            ld.lunarMonth,
            canhGio,
            gender,
            ld.isLeapMonth
        );

        const normalized = normalizeChart({
            tuviInfo: tvInfo,
            lunarInfo: ld,
            input: { name, day, month, year, hour, gender }
        });
        const chartData = {
            lunarInfo: ld,
            calendar: publicCalendarBlock(conversion),
            tuviInfo: tvInfo,
            normalizedChart: normalized.ok ? normalized : null
        };

        return res.json(chartData);

    } catch (error) {
        logSafeError('Tuvi Calculation Error', error);
        res.status(500).json({ error: 'Lỗi tính toán lá số' });
    }
});

export default router;

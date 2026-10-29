import { validateMajorPeriod } from '../time/modernMajor.js';
import { validateMinorPeriod } from '../time/modernMinor.js';
import { convertB3, publicCalendarBlock } from '../calendar/b3Calendar.js';
import { calculateTuVi } from '../engine/tuviRules.mjs';
import { invalidChartInputBody, validateChartInput } from '../engine/chartInput.js';
import { normalizeChart } from '../engine/normalizeChart.js';
import { hourBranchIndex } from '../engine/hourBranch.js';
import { PALACE_FUNCTIONS, interpretChart } from './pipeline.js';
import { synthesize } from './wholeChart.js';
import { timeOverlay } from '../time/timeEngine.js';

function chartFromBirth(value) {
    const { day, month, year, hour, gender } = value;
    const conversion = convertB3({ day, month, year });
    if (!conversion.ok) return null;
    const lunar = conversion.lunar;
    const canhGio = hourBranchIndex(hour);
    const tuviInfo = calculateTuVi(
        lunar.canIndex,
        lunar.chiIndex,
        lunar.lunarDay,
        lunar.lunarMonth,
        canhGio,
        gender,
        lunar.isLeapMonth
    );
    const chart = normalizeChart({ tuviInfo, lunarInfo: lunar, input: {} });
    if (chart?.ok) chart.chartSource = 'server';
    return chart?.ok ? { chart, calendar: publicCalendarBlock(conversion) } : chart;
}

function responseFor(chart, calendar, timeOptions) {
    const analysis = interpretChart(chart);
    if (!analysis.ok) {
        if (analysis.error === 'knowledge_bundle_invalid') {
            return { status: 400, body: { error: 'Dữ liệu tri thức chưa được chấp nhận', code: 'knowledge_bundle_invalid' } };
        }
        return { status: 400, body: { error: 'Lá số không hợp lệ' } };
    }
    return {
        status: 200,
        body: {
            ...analysis,
            statements: analysis.statements.map(({ internalProse, ...statement }) => statement),
            chartSource: 'server',
            calendar,
            palaceFunctions: analysis.statements.filter((statement) => !statement.thanOverlay).map((statement) => statement.functionId),
            wholeChart: synthesize(analysis),
            time: timeOverlay(chart, timeOptions, calendar),
            palaceCount: PALACE_FUNCTIONS.length
        }
    };
}

export function analyzeChartRequest(body) {
    if (body?.normalizedChart) {
        return { status: 400, body: { error: 'Lá số phải được tính từ ngày giờ sinh', code: 'client_chart_rejected' } };
    }
    const parsed = validateChartInput(body);
    if (!parsed.ok) return { status: 400, body: invalidChartInputBody(parsed) };
    const hasMinorPeriod = Object.hasOwn(body, 'minorPeriod');
    if (hasMinorPeriod && !validateMinorPeriod(body.minorPeriod)) {
        return { status: 400, body: { error: 'Tùy chọn Tiểu hạn không hợp lệ', code: 'invalid_minor_period' } };
    }
    const hasMajorPeriod = Object.hasOwn(body, 'majorPeriod');
    if (hasMajorPeriod && !validateMajorPeriod(body.majorPeriod)) {
        return { status: 400, body: { error: 'Tùy chọn Đại hạn không hợp lệ', code: 'invalid_major_period' } };
    }
    const birth = chartFromBirth(parsed.value);
    if (!birth?.chart?.ok) return { status: 400, body: { error: 'Không đổi được ngày dương sang âm lịch' } };
    const viewYearBranch = body.viewYearBranch;
    if (viewYearBranch != null && viewYearBranch !== '' && typeof viewYearBranch !== 'string') {
        return { status: 400, body: { error: 'Chi năm xem không hợp lệ', code: 'invalid_view_year_branch' } };
    }
    return responseFor(birth.chart, birth.calendar, { viewYearBranch, gender: parsed.value.gender,
        ...(hasMinorPeriod ? { minorPeriod: body.minorPeriod } : {}),
        ...(hasMajorPeriod ? { majorPeriod: body.majorPeriod } : {}) });
}

// Public API contract tests (docs/engineering/PUBLIC_API_CONTRACT_V1.md).
// Real HTTP against createApp(). They pin response SHAPES (keys, types, enums, bounds),
// withheld fields, absence of private metadata, and error envelopes -- not computed values.
// Birth inputs are synthetic cohort cases; no value here is a domain golden.
import { SUPPORTING_ADDITION_IDS } from '../src/knowledge/stars/supportingRegistrations.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createApp } from '../src/app.js';
import {
    FORBIDDEN_PUBLIC_LEAK_KEYS,
    FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS,
    MAX_REQUEST_BYTES,
    MAX_RESPONSE_BYTES,
    MAX_TEMPORAL_SURFACE_BYTES,
    PUBLIC_STRUCTURAL_SYNTHESIS_SCHEMA,
    computeD4StaticTemplatesDigest,
    validatePublicStructuralResponse,
} from '../src/routes/structuralSynthesisRoutes.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';

const claimCatalog = JSON.parse(readFileSync(new URL('../../docs/knowledge/interpretation-claims.json', import.meta.url), 'utf8'));
const CLAIM_IDS = claimCatalog.claims.map((claim) => claim.claimId);
assert(CLAIM_IDS.length > 0, 'claim catalog is readable');

const COHORT = Object.freeze({
    male1990: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 },
    female1985LateHour: { day: 3, month: 11, year: 1985, hour: 23, gender: -1 },
    leapMonth2023: { day: 5, month: 4, year: 2023, hour: 0, gender: 1 },
    minBoundary: { day: 1, month: 1, year: 1960, hour: 12, gender: -1 }, // Calendar V4 range start (OD-CAL-01)
    maxBoundary: { day: 31, month: 12, year: 2199, hour: 23, gender: 1 }
});
const BIRTH = COHORT.male1990;

const logs = [];
const realLog = console.log;
const realError = console.error;
console.log = (...items) => { logs.push(items.join(' ')); };
console.error = (...items) => { logs.push(items.join(' ')); };

const listen = (app) => new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const closeServer = (server) => new Promise((resolve) => server.close(resolve));
const server = await listen(createApp({ publicRateLimit: { limit: 100000, windowMs: 60000 } }));
const base = `http://127.0.0.1:${server.address().port}`;
test.after(async () => { await closeServer(server); console.log = realLog; console.error = realError; });

async function call(route, { method = 'POST', body, raw, headers = {}, origin = base } = {}) {
    const response = await fetch(origin + route, {
        method,
        headers: { ...(method === 'GET' || method === 'HEAD' ? {} : { 'Content-Type': 'application/json' }), ...headers },
        body: method === 'GET' || method === 'HEAD' ? undefined : (raw ?? JSON.stringify(body))
    });
    const text = await response.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* non-JSON body is asserted by the caller */ }
    return { status: response.status, headers: response.headers, text, json };
}
const post = (route, body) => call(route, { body });
const get = (route) => call(route, { method: 'GET' });

const keysOf = (value) => Object.keys(value).sort();
const sameKeys = (value, expected, label) => assert.deepEqual(keysOf(value), [...expected].sort(), label);
const isInt = (v) => Number.isInteger(v);
// Error text is display copy (not contractual): pin status, machine code and shape only.
const assertCoded = (json, code, label = code) => {
    sameKeys(json, ['error', 'code'], label);
    assert(typeof json.error === 'string' && json.error.length > 0, label);
    assert.equal(json.code, code, label);
};
const assertTextOnly = (json, label) => {
    sameKeys(json, ['error'], label);
    assert(typeof json.error === 'string' && json.error.length > 0, label);
};
const isNullableString = (v) => v === null || typeof v === 'string';

function walk(value, visit, path = '$') {
    if (Array.isArray(value)) { value.forEach((item, i) => walk(item, visit, `${path}[${i}]`)); return; }
    if (value && typeof value === 'object') {
        for (const [key, child] of Object.entries(value)) { visit(key, child, `${path}.${key}`); walk(child, visit, `${path}.${key}`); }
    }
}

// Keys that would indicate claim linkage, source locators, approvals or experimental metadata.
const FORBIDDEN_KEY = /claimId|claimApplic|locator|approval|approved|experimental|releasePermission|grant|internalProse|sourceRef|sourceLocator|bindingId|recordId|reviewer/i;
function assertNoPrivateMetadata(body, label) {
    walk(body, (key, child, path) => {
        if (FORBIDDEN_KEY.test(key)) {
            // The documented always-empty arrays are the only permitted occurrence of these names.
            const documentedEmpty = ['claimIds', 'claimApplicability', 'ruleEvidence', 'sourceReferences', 'supportingEvidence', 'contradictoryEvidence'].includes(key)
                && Array.isArray(child) && child.length === 0;
            assert(documentedEmpty, `${label}: forbidden key ${path}`);
        }
    });
    const text = JSON.stringify(body);
    for (const id of CLAIM_IDS) assert(!text.includes(id), `${label}: claim id ${id} leaked`);
    assert(!/experimental/i.test(text), `${label}: experimental metadata leaked`);
    assert(!text.includes('internalProse'), `${label}: internalProse leaked`);
    // Value scan: no repository path or research file name in any public string (source-locator boundary).
    walk(body, (key, child, path) => {
        if (typeof child === 'string') assert(!/(^|[\s"'(])(docs|backend|frontend)\/|\.(txt|md|json|mjs)/i.test(child), `${label}: repository locator in ${path}`);
    });
}

const STAR_LISTS = ['major', 'good', 'bad', 'minor'];
const BRIGHTNESS = ['M', 'V', 'Đ', 'B', 'H'];
const BRIGHTNESS_LABELS = ['Miếu', 'Vượng', 'Đắc', 'Bình', 'Hãm'];
const FUNCTION_IDS = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const BRANCHES = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const TOPICS = ['ban_than', 'cong_viec', 'tai_chinh', 'gia_dinh', 'hon_nhan', 'quan_he', 'tai_san', 'suc_khoe'];
const PERIOD_MAJOR = 'iztro-pinned-menh-cuc-decadal';
const PERIOD_MAJOR_STEM = 'iztro-pinned-menh-cuc-decadal-stem';
const PERIOD_MAJOR_MUTAGEN = 'iztro-pinned-menh-cuc-decadal-mutagen';
const PERIOD_MINOR = 'iztro-pinned-age1-sex-triad';

function assertNoStoreJson(response, label) {
    assert.equal(response.headers.get('cache-control'), 'no-store', `${label}: Cache-Control`);
    assert.match(response.headers.get('content-type') || '', /^application\/json/, `${label}: Content-Type`);
    assert.equal(response.headers.get('x-powered-by'), null, `${label}: X-Powered-By`);
}

// ---------------------------------------------------------------- /api/charts/generate

// Calendar V4: additive block, three fields. No research locator, no profile or oracle metadata.
function assertCalendarBlock(calendar, label) {
    sameKeys(calendar, ['convention', 'certainty', 'reason'], label);
    assert.equal(calendar.convention, 'b3-vietnamese-utc7/v1');
    assert(['COMPUTED', 'BOUNDARY_UNCERTAIN'].includes(calendar.certainty), label);
    if (calendar.certainty === 'COMPUTED') assert.equal(calendar.reason, null, label);
    else assert(['NEW_MOON_NEAR_LOCAL_MIDNIGHT', 'PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT'].includes(calendar.reason), label);
}

function assertChartShape(body, input, label) {
    sameKeys(body, ['lunarInfo', 'calendar', 'tuviInfo', 'normalizedChart'], `${label}: root`);
    assertCalendarBlock(body.calendar, `${label}: calendar`);
    sameKeys(body.lunarInfo, ['lunarDay', 'lunarMonth', 'lunarYear', 'isLeapMonth', 'canName', 'chiName', 'canIndex', 'chiIndex'], `${label}: lunarInfo`);
    const l = body.lunarInfo;
    assert(isInt(l.lunarDay) && l.lunarDay >= 1 && l.lunarDay <= 30);
    assert(isInt(l.lunarMonth) && l.lunarMonth >= 1 && l.lunarMonth <= 12);
    assert(isInt(l.lunarYear));
    assert.equal(typeof l.isLeapMonth, 'boolean');
    assert(isInt(l.canIndex) && l.canIndex >= 0 && l.canIndex <= 9);
    assert(isInt(l.chiIndex) && l.chiIndex >= 1 && l.chiIndex <= 12);
    assert.equal(BRANCHES[l.chiIndex - 1], l.chiName);

    const tv = body.tuviInfo;
    for (const key of ['menh', 'than', 'cucInfo', 'boxes', 'nguHanhBanMenh', 'textAmDuong', 'thuanLy', 'cucKhacMenh', 'chuMenh', 'chuThan', 'anSaoMonth', 'isLeapMonth', 'schoolId', 'luuHaTable']) {
        assert(Object.hasOwn(tv, key), `${label}: tuviInfo.${key}`);
    }
    assert.equal(tv.schoolId, 'vn-tam-hop-default');
    assert(isInt(tv.menh) && tv.menh >= 1 && tv.menh <= 12);
    assert(isInt(tv.than) && tv.than >= 1 && tv.than <= 12);
    assert.match(tv.cucInfo, / cục$/);
    assert.deepEqual(Object.keys(tv.boxes).sort((a, b) => a - b), Array.from({ length: 12 }, (_, i) => String(i + 1)));
    for (const box of Object.values(tv.boxes)) {
        for (const key of ['cungName', 'chiName', 'fullCanChi', 'majorStars', 'goodStars', 'badStars', 'daiHan', 'trangSinh', 'isTuan', 'isTriet', 'thang']) {
            assert(Object.hasOwn(box, key), `${label}: box.${key}`);
        }
        assert.equal(typeof box.cungName, 'string');
        for (const list of ['majorStars', 'goodStars', 'badStars']) assert(box[list].every((s) => typeof s === 'string'));
        assert(isInt(box.daiHan));
        assert.equal(typeof box.isTuan, 'boolean');
        assert.equal(typeof box.isTriet, 'boolean');
    }

    const chart = body.normalizedChart;
    assert.equal(chart.ok, true);
    assert.equal(chart.version, 1);
    assert.equal(chart.schoolId, 'vn-tam-hop-default');
    sameKeys(chart, ['ok', 'version', 'schoolId', 'input', 'lunar', 'menhPalaceId', 'thanPalaceId', 'cuc', 'banMenh', 'amDuong', 'thuanLy', 'cucKhacMenh', 'chuMenh', 'chuThan', 'anSaoMonth', 'palaces', 'byStarId', 'unknownStars'], `${label}: normalizedChart`);
    sameKeys(chart.input, ['name', 'day', 'month', 'year', 'hour', 'gender'], `${label}: input echo`);
    assert.equal(chart.input.day, input.day);
    assert.equal(chart.input.gender, input.gender);
    sameKeys(chart.lunar, ['lunarDay', 'lunarMonth', 'lunarYear', 'canIndex', 'chiIndex', 'canName', 'chiName', 'isLeapMonth'], `${label}: lunar`);
    sameKeys(chart.cuc, ['name', 'number'], `${label}: cuc`);
    assert(isInt(chart.cuc.number) && chart.cuc.number >= 2 && chart.cuc.number <= 6);
    assert.equal(chart.menhPalaceId, String(tv.menh));
    assert.equal(chart.thanPalaceId, String(tv.than));
    assert.equal(chart.palaces.length, 12);
    assert.deepEqual(chart.unknownStars, []);
    assert.equal(chart.palaces.filter((p) => p.isMenh).length, 1);
    assert.equal(chart.palaces.filter((p) => p.isThan).length, 1);
    chart.palaces.forEach((palace, index) => {
        sameKeys(palace, ['id', 'branchId', 'branchName', 'functionId', 'functionLabel', 'functionStatus', 'isThan', 'isMenh', 'daiHan', 'trangSinh', 'isTuan', 'isTriet', 'fullCanChi', 'thang', 'stars'], `${label}: palace`);
        assert.equal(palace.id, String(index + 1));
        assert.equal(palace.branchId, index + 1);
        assert.equal(palace.branchName, BRANCHES[index]);
        assert(FUNCTION_IDS.includes(palace.functionId));
        assert.equal(palace.functionStatus, 'known');
        for (const star of palace.stars) {
            sameKeys(star, ['instanceId', 'starId', 'canonicalName', 'displayName', 'status', 'category', 'list', 'palaceId', 'brightness', 'brightnessStatus', 'brightnessLabel', 'element', 'elementStatus', 'association'], `${label}: star`);
            assert.equal(star.status, 'known');
            assert(['chinh_tinh', 'phu_tinh', 'tu_hoa'].includes(star.category));
            assert(STAR_LISTS.includes(star.list));
            assert.equal(star.palaceId, palace.id);
            // Brightness is an engine convention (Tân Biên table), not a source-neutral fact.
            assert(star.brightness === null || BRIGHTNESS.includes(star.brightness));
            assert(['known', 'none', 'unparsed'].includes(star.brightnessStatus));
            assert.equal(star.brightness === null, star.brightnessLabel === null);
            if (star.brightnessLabel !== null) assert(BRIGHTNESS_LABELS.includes(star.brightnessLabel));
            assert(isNullableString(star.element));
            assert(['known', 'unknown'].includes(star.elementStatus));
            if (star.association !== null) {
                sameKeys(star.association, ['type', 'sourceStarId', 'sourceName', 'status'], `${label}: association`);
                assert.equal(star.association.type, 'tu_hoa');
                assert(['same_palace', 'unresolved'].includes(star.association.status));
            }
        }
    });
    const indexed = Object.values(chart.byStarId).flat();
    assert.equal(indexed.length, chart.palaces.flatMap((p) => p.stars).length);
    for (const row of indexed) sameKeys(row, ['instanceId', 'palaceId', 'brightness', 'list'], `${label}: byStarId row`);
    // No analysis, claim, source or approval data on the chart route.
    assertNoPrivateMetadata(body, label);
}

test('POST /api/charts/generate: documented chart shape across the cohort', async () => {
    for (const [name, input] of Object.entries(COHORT)) {
        const response = await post('/api/charts/generate', { ...input, name: 'Cohort' });
        assert.equal(response.status, 200, name);
        assertNoStoreJson(response, name);
        assertChartShape(response.json, input, name);
    }
});

test('POST /api/charts/generate: leap-month cohort case reports isLeapMonth', async () => {
    const response = await post('/api/charts/generate', COHORT.leapMonth2023);
    assert.equal(response.status, 200);
    assert.equal(response.json.lunarInfo.isLeapMonth, true);
    assert.equal(response.json.tuviInfo.isLeapMonth, true);
});

test('POST /api/charts/generate: stateless, deterministic, accepts numeric strings, ignores unknown fields', async () => {
    const a = await post('/api/charts/generate', BIRTH);
    const b = await post('/api/charts/generate', { ...BIRTH, ignoredField: 'x', claims: ['forged'], role: 'admin' });
    const c = await post('/api/charts/generate', { day: '15', month: '6', year: '1990', hour: '8', gender: '1' });
    assert.equal(a.status, 200);
    assert.equal(a.text, b.text);
    assert.equal(a.text, c.text);
    assert(!b.text.includes('forged'));
});

const RANGE_MESSAGE = 'Ngày sinh dương lịch phải từ 01/01/1960 đến 31/12/2199';

test('POST /api/charts/generate: input bounds and error envelope', async () => {
    const bad = [
        [{ ...BIRTH, hour: 24 }, 'Giờ phải là số nguyên từ 0 đến 23'],
        [{ ...BIRTH, hour: -1 }, 'Giờ phải là số nguyên từ 0 đến 23'],
        [{ ...BIRTH, gender: 0 }, 'Giới tính phải là 1 (nam) hoặc -1 (nữ)'],
        [{ ...BIRTH, year: 1199 }, RANGE_MESSAGE],
        [{ ...BIRTH, year: 2200 }, RANGE_MESSAGE],
        [{ ...BIRTH, year: 1959, month: 12, day: 31 }, RANGE_MESSAGE],
        [{ ...BIRTH, day: 31, month: 2 }, 'Ngày dương lịch không tồn tại'],
        [{ ...BIRTH, year: 1200, month: 1, day: 30 }, RANGE_MESSAGE],
        [{ ...BIRTH, name: 'x'.repeat(101) }, 'Họ tên tối đa 100 ký tự'],
        [{ ...BIRTH, name: 5 }, 'Họ tên phải là chuỗi'],
        [{ ...BIRTH, day: 1.5 }, 'Ngày dương lịch không tồn tại']
    ];
    for (const [body, message] of bad) {
        const response = await post('/api/charts/generate', body);
        assert.equal(response.status, 400, message);
        assertNoStoreJson(response, message);
        if (message === RANGE_MESSAGE) {
            // Calendar V4: a range failure is machine-coded and its error text states the supported range.
            sameKeys(response.json, ['error', 'details', 'code'], message);
            assert.equal(response.json.code, 'DATE_OUT_OF_SUPPORTED_RANGE');
            assert.equal(response.json.error, RANGE_MESSAGE);
            assert.deepEqual(response.json.details, [RANGE_MESSAGE]);
        } else sameKeys(response.json, ['error', 'details'], message);
        assert(typeof response.json.error === 'string' && response.json.error.length > 0);
        assert(Array.isArray(response.json.details) && response.json.details.length >= 1);
        assert(response.json.details.every((d) => typeof d === 'string'));
    }
    // Edge values at the accepted boundary are valid.
    for (const body of [{ ...BIRTH, hour: 0 }, { ...BIRTH, hour: 23 }, { ...BIRTH, name: 'x'.repeat(100) }]) {
        assert.equal((await post('/api/charts/generate', body)).status, 200);
    }
    for (const body of [[1], 'text', null]) {
        const response = await call('/api/charts/generate', { raw: JSON.stringify(body) });
        assert.equal(response.status, 400);
    }
});

test('POST /api/charts/generate: malformed JSON, oversize body and wrong method use bounded envelopes', async () => {
    const malformed = await call('/api/charts/generate', { raw: '{bad' });
    assert.equal(malformed.status, 400);
    assertNoStoreJson(malformed, 'malformed');
    assertTextOnly(malformed.json, 'malformed');

    const huge = await call('/api/charts/generate', { raw: JSON.stringify({ ...BIRTH, pad: 'x'.repeat(300_000) }) });
    assert.equal(huge.status, 413);
    assertNoStoreJson(huge, 'oversize');
    assertTextOnly(huge.json, 'oversize');

    const wrongMethod = await get('/api/charts/generate');
    assert.equal(wrongMethod.status, 404);
    assertCoded(wrongMethod.json, 'NOT_FOUND', 'wrong method');
});

// ---------------------------------------------------------------- /api/interpretations/analyze

function assertPublicStatement(statement, label) {
    sameKeys(statement, ['statementId', 'palaceId', 'functionId', 'topic', 'thanOverlay', 'schoolId', 'stars', 'coLocatedStarIds', 'markers', 'relations', 'formulaEvaluations', 'runtimeMatchStatus', 'formationConditions', 'breakingConditions', 'claimIds', 'claimApplicability', 'ruleEvidence', 'sourceReferences', 'supportingEvidence', 'contradictoryEvidence', 'availabilityStatus', 'limitations', 'prose', 'publicInterpretationReleased', 'usage'], `${label}: statement`);
    assert.equal(typeof statement.statementId, 'string');
    assert.match(statement.palaceId, /^(?:[1-9]|1[0-2])$/);
    assert.equal(typeof statement.functionId, 'string');
    assert.equal(typeof statement.thanOverlay, 'boolean');
    assert.equal(statement.schoolId, 'vn-tam-hop-default');
    for (const star of statement.stars) {
        sameKeys(star, ['starId', 'displayName', 'list', 'brightness', 'brightnessStatus', 'tuHoa'], `${label}: star`);
        assert.equal(typeof star.starId, 'string');
        assert(STAR_LISTS.includes(star.list));
        assert(star.brightness === null || BRIGHTNESS.includes(star.brightness));
        assert(['known', 'none', 'unparsed'].includes(star.brightnessStatus));
        if (star.tuHoa !== null) sameKeys(star.tuHoa, ['type', 'sourceStarId', 'sourceName', 'status'], `${label}: tuHoa`);
    }
    assert.deepEqual(statement.coLocatedStarIds, statement.stars.map((s) => s.starId));
    sameKeys(statement.markers, ['tuan', 'triet'], `${label}: markers`);
    sameKeys(statement.relations, ['tamHop', 'xungChieu', 'giap', 'tamPhuongTuChinh'], `${label}: relations`);
    assert.equal(statement.relations.tamHop.length, 2);
    assert(isInt(statement.relations.xungChieu));
    assert.equal(statement.relations.giap.length, 2);
    assert.equal(statement.relations.tamPhuongTuChinh.length, 4);
    for (const evaluation of statement.formulaEvaluations) {
        sameKeys(evaluation, ['catalogId', 'name', 'sourceProfile', 'formulaVersion', 'formationStatus', 'gradeStatus', 'identityStatus', 'engineeringState', 'publicInterpretationAllowed', 'expertVerified'], `${label}: formulaEvaluation`);
        assert.equal(evaluation.formationStatus, 'matched');
        assert(['not_applicable', 'not_certified', 'met', 'not_met'].includes(evaluation.gradeStatus));
        assert.equal(evaluation.expertVerified, false);
        assert.equal(typeof evaluation.publicInterpretationAllowed, 'boolean');
    }
    // Withheld fields: constant regardless of any internal applicability.
    for (const field of ['claimIds', 'claimApplicability', 'ruleEvidence', 'sourceReferences', 'supportingEvidence', 'contradictoryEvidence']) {
        assert.deepEqual(statement[field], [], `${label}: ${field}`);
    }
    assert.equal(statement.availabilityStatus, 'insufficient_evidence');
    assert.deepEqual(statement.limitations, ['public_interpretation_withheld']);
    assert.equal(statement.prose, null);
    assert.equal(statement.publicInterpretationReleased, false);
    assert.equal(statement.usage, 'structured_analysis');
}

function assertBlockedStub(capability, id) {
    sameKeys(capability, ['id', 'status', 'reason', 'interpretation'], id);
    assert.equal(capability.id, id);
    assert.equal(capability.interpretation, null);
    assert.equal(typeof capability.status, 'string');
    assert.equal(typeof capability.reason, 'string');
}

function assertAnalysisShape(body, label) {
    sameKeys(body, ['ok', 'usage', 'schoolId', 'chartSource', 'calendar', 'palaceFunctions', 'palaceCount', 'statements', 'time', 'wholeChart'], `${label}: root`);
    assertCalendarBlock(body.calendar, `${label}: calendar`);
    assert.equal(body.ok, true);
    assert.equal(body.usage, 'structured_analysis');
    assert.equal(body.schoolId, 'vn-tam-hop-default');
    assert.equal(body.chartSource, 'server');
    assert.equal(body.palaceCount, 12);
    assert.deepEqual(body.palaceFunctions, FUNCTION_IDS);
    assert.equal(body.statements.length, 13);
    body.statements.forEach((s) => assertPublicStatement(s, label));
    assert.equal(body.statements.filter((s) => s.thanOverlay).length, 1);
    assert.deepEqual(body.statements.filter((s) => !s.thanOverlay).map((s) => s.functionId), FUNCTION_IDS);
    assert.equal(new Set(body.statements.map((s) => s.statementId)).size, 13);

    const time = body.time;
    sameKeys(time, ['ok', 'schemaVersion', 'natalCalendar', 'usage', 'natalDecadeLabels', 'capabilities', 'interpretation', 'research', 'boundaries'], `${label}: time`);
    assert.equal(time.schemaVersion, 'b3.time-overlay/2');
    assertCalendarBlock(time.natalCalendar, `${label}: time.natalCalendar`);
    assert.deepEqual(time.natalCalendar, body.calendar, `${label}: calendar blocks agree`);
    assert.equal(time.ok, true);
    assert.equal(time.usage, 'natal_annotation_only');
    assert.equal(time.interpretation, null);
    assert.equal(time.natalDecadeLabels.length, 12);
    for (const row of time.natalDecadeLabels) {
        sameKeys(row, ['palaceId', 'functionId', 'daiHan'], `${label}: natalDecadeLabels`);
        assert(isInt(row.daiHan));
    }
    const caps = time.capabilities;
    sameKeys(caps, ['dai_han_label', 'dai_han_modern', 'tieu_han', 'tieu_han_modern', 'luu_nien', 'luu_tinh', 'tu_hoa_han', 'leap_month_fortune', 'thien_duc', 'nguyet_duc'], `${label}: capabilities`);
    sameKeys(caps.dai_han_label, ['status', 'interpretation', 'fortuneFormula', 'reason'], `${label}: dai_han_label`);
    assert.equal(caps.dai_han_label.interpretation, 'not_approved');
    assert.equal(caps.dai_han_label.fortuneFormula, 'not_applied');
    for (const id of ['tieu_han', 'luu_nien', 'luu_tinh', 'tu_hoa_han', 'leap_month_fortune']) assertBlockedStub(caps[id], id);
    for (const id of ['luu_nien', 'luu_tinh', 'tu_hoa_han', 'tieu_han']) assert.equal(caps[id].status, 'blocked');
    for (const id of ['dai_han_modern', 'tieu_han_modern', 'thien_duc', 'nguyet_duc']) {
        assert.equal(caps[id].id, id);
        assert.equal(caps[id].publicFortune, false, `${id}.publicFortune`);
        assert.equal(caps[id].interpretation, null, `${id}.interpretation`);
        assert.equal(caps[id].interpretationStatus, 'blocked', `${id}.interpretationStatus`);
    }
    assert.equal(time.research.dai_han, 'BLOCKED_SOURCE');
    assert.equal(time.research.thien_duc, 'BRANCH_PLACEMENT_ONLY');
    sameKeys(time.boundaries, ['timezone', 'leapMonthFortune', 'genderEffect', 'ageConvention'], `${label}: boundaries`);
    assert.equal(time.boundaries.timezone, 'Asia/Ho_Chi_Minh');
    assert.equal(time.boundaries.ageConvention, 'not_approved');

    sameKeys(body.wholeChart, ['score', 'topics'], `${label}: wholeChart`);
    assert.equal(body.wholeChart.score, null);
    assert.deepEqual(body.wholeChart.topics.map((t) => t.topicId), TOPICS);
    const ids = new Set(body.statements.map((s) => s.statementId));
    for (const topic of body.wholeChart.topics) {
        sameKeys(topic, ['topicId', 'statementIds', 'availabilityStatus', 'limitations', 'prose'], `${label}: topic`);
        assert.equal(topic.availabilityStatus, 'insufficient_evidence');
        assert.equal(topic.prose, null);
        assert(topic.limitations.includes('no_numeric_life_score'));
        assert(topic.statementIds.every((id) => ids.has(id)));
    }
    assertNoPrivateMetadata(body, label);
}

test('POST /api/interpretations/analyze: documented structured shape and withheld fields across the cohort', async () => {
    for (const [name, input] of Object.entries(COHORT)) {
        const response = await post('/api/interpretations/analyze', input);
        assert.equal(response.status, 200, name);
        assertNoStoreJson(response, name);
        assertAnalysisShape(response.json, name);
        // Without optional parameters every modern/annual capability is closed.
        const caps = response.json.time.capabilities;
        assert.equal(caps.dai_han_modern.status, 'not_applied');
        assert.equal(caps.dai_han_modern.reason, 'missing_explicit_profile_and_nominal_age');
        assert.equal(caps.tieu_han_modern.status, 'not_applied');
        assert.equal(caps.thien_duc.reason, 'missing_view_year_branch');
    }
});

test('POST /api/interpretations/analyze: forged client fields never enable private or interpretive output', async () => {
    const plain = await post('/api/interpretations/analyze', BIRTH);
    const forged = await post('/api/interpretations/analyze', {
        ...BIRTH, includeInternal: true, preview: true, claims: CLAIM_IDS.slice(0, 2), role: 'admin',
        releasePermission: 'public', approved: true, name: 'Zq Privacy Probe'
    });
    assert.equal(forged.status, 200);
    assert.equal(forged.text, plain.text, 'extra request fields cannot change the response');
    assert(!forged.text.includes('Zq Privacy Probe'), 'analysis does not echo the name');
    const forgedHeaders = await call('/api/interpretations/analyze', { body: BIRTH, headers: { Authorization: 'Bearer forged', 'x-role': 'admin', 'x-preview': '1' } });
    assert.equal(forgedHeaders.text, plain.text, 'auth-like headers cannot change the response');
});

test('POST /api/interpretations/analyze: client-supplied charts are rejected', async () => {
    const response = await post('/api/interpretations/analyze', { ...BIRTH, normalizedChart: { ok: true } });
    assert.equal(response.status, 400);
    assertCoded(response.json, 'client_chart_rejected');
});

test('POST /api/interpretations/analyze: optional time parameters, bounds and typed errors', async () => {
    // viewYearBranch places Thiên Đức / Nguyệt Đức on a branch only (no fortune).
    const annual = (await post('/api/interpretations/analyze', { ...BIRTH, viewYearBranch: 'Tí' })).json.time.capabilities;
    for (const id of ['thien_duc', 'nguyet_duc']) {
        const cap = annual[id];
        assert.equal(cap.status, 'branch_placed');
        assert.equal(cap.branchPlacement, 'supported');
        assert(BRANCHES.includes(cap.branch));
        assert.equal(cap.palaceMapping, 'mapped');
        assert.match(cap.palaceId, /^(?:[1-9]|1[0-2])$/);
        assert(FUNCTION_IDS.includes(cap.functionId));
        assert.equal(cap.profile, 'ziwei-quanshu-wikisource-juan2');
        assert.equal(cap.convention, 'hko-earthly-branch-forward');
        assert.equal(cap.publicFortune, false);
        assert.equal(cap.interpretation, null);
    }
    // Empty string means "absent"; an unknown string is accepted but unplaced.
    assert.equal((await post('/api/interpretations/analyze', { ...BIRTH, viewYearBranch: '' })).json.time.capabilities.thien_duc.reason, 'missing_view_year_branch');
    assert.equal((await post('/api/interpretations/analyze', { ...BIRTH, viewYearBranch: null })).json.time.capabilities.thien_duc.reason, 'missing_view_year_branch');
    const unknownBranch = (await post('/api/interpretations/analyze', { ...BIRTH, viewYearBranch: 'Zz' })).json.time.capabilities.thien_duc;
    assert.equal(unknownBranch.status, 'not_applied');
    assert.equal(unknownBranch.reason, 'unknown_year_branch');
    assert.equal(unknownBranch.branch, null);

    // Minor (Tiểu hạn) modern capability: nominalAge 1..120.
    const minor = (await post('/api/interpretations/analyze', { ...BIRTH, minorPeriod: { profile: PERIOD_MINOR, nominalAge: 30 } })).json.time.capabilities.tieu_han_modern;
    assert.equal(minor.status, 'branch_placed');
    assert.equal(minor.profile, PERIOD_MINOR);
    assert.equal(minor.nominalAge, 30);
    assert.equal(minor.ageInput, 'caller_supplied');
    assert.equal(minor.ageDerivation, 'not_applied');
    assert.equal(minor.palaceMapping, 'mapped');
    assert(BRANCHES.includes(minor.branch));
    assert.equal(minor.publicFortune, false);
    assert.equal(minor.interpretation, null);
    for (const nominalAge of [1, 120]) {
        assert.equal((await post('/api/interpretations/analyze', { ...BIRTH, minorPeriod: { profile: PERIOD_MINOR, nominalAge } })).status, 200);
    }

    // Major (Đại hạn) modern capability: three profiles, nominalAge 1..125; each adds fields.
    const byProfile = {};
    for (const profile of [PERIOD_MAJOR, PERIOD_MAJOR_STEM, PERIOD_MAJOR_MUTAGEN]) {
        const response = await post('/api/interpretations/analyze', { ...BIRTH, majorPeriod: { profile, nominalAge: 30 } });
        assert.equal(response.status, 200, profile);
        byProfile[profile] = response.json.time.capabilities.dai_han_modern;
        assertNoPrivateMetadata(response.json, profile);
    }
    const base3 = byProfile[PERIOD_MAJOR];
    assert.equal(base3.status, 'branch_placed');
    assert(isInt(base3.decadeIndex) && base3.decadeIndex >= 0 && base3.decadeIndex <= 11);
    assert.equal(base3.decadeEndAge, base3.decadeStartAge + 9);
    assert(!Object.hasOwn(base3, 'heavenlyStem'));
    assert(!Object.hasOwn(base3, 'mutagens'));
    const stem = byProfile[PERIOD_MAJOR_STEM];
    assert.equal(stem.stemPlacement, 'supported');
    assert.equal(typeof stem.heavenlyStem, 'string');
    assert(!Object.hasOwn(stem, 'mutagens'));
    const mutagen = byProfile[PERIOD_MAJOR_MUTAGEN];
    assert.equal(mutagen.mutagenScope, 'natal_physical_palaces');
    assert.equal(mutagen.mutagenPlacement, 'supported');
    assert.equal(mutagen.mutagens.length, 4);
    assert.deepEqual(mutagen.mutagens.map((m) => m.mutagenId), ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
    for (const row of mutagen.mutagens) sameKeys(row, ['mutagenId', 'mutagenLabel', 'sourceStarId', 'sourceStarName', 'palaceId', 'functionId', 'functionLabel'], 'mutagen row');
    for (const nominalAge of [1, 125]) {
        const response = await post('/api/interpretations/analyze', { ...BIRTH, majorPeriod: { profile: PERIOD_MAJOR, nominalAge } });
        assert.equal(response.status, 200);
        assert.equal(response.json.time.capabilities.dai_han_modern.status, 'not_applied');
    }
    assert.equal((await post('/api/interpretations/analyze', { ...BIRTH, majorPeriod: { profile: PERIOD_MAJOR, nominalAge: 3 } })).json.time.capabilities.dai_han_modern.reason, 'before_first_period');
    assert.equal((await post('/api/interpretations/analyze', { ...BIRTH, majorPeriod: { profile: PERIOD_MAJOR, nominalAge: 125 } })).json.time.capabilities.dai_han_modern.reason, 'after_last_period');

    const typedErrors = [
        [{ minorPeriod: { profile: 'x', nominalAge: 3 } }, 'Tùy chọn Tiểu hạn không hợp lệ', 'invalid_minor_period'],
        [{ minorPeriod: { profile: PERIOD_MINOR, nominalAge: 0 } }, 'Tùy chọn Tiểu hạn không hợp lệ', 'invalid_minor_period'],
        [{ minorPeriod: { profile: PERIOD_MINOR, nominalAge: 121 } }, 'Tùy chọn Tiểu hạn không hợp lệ', 'invalid_minor_period'],
        [{ minorPeriod: { profile: PERIOD_MINOR, nominalAge: '30' } }, 'Tùy chọn Tiểu hạn không hợp lệ', 'invalid_minor_period'],
        [{ minorPeriod: { profile: PERIOD_MINOR, nominalAge: 30, extra: 1 } }, 'Tùy chọn Tiểu hạn không hợp lệ', 'invalid_minor_period'],
        [{ minorPeriod: null }, 'Tùy chọn Tiểu hạn không hợp lệ', 'invalid_minor_period'],
        [{ majorPeriod: { profile: PERIOD_MAJOR, nominalAge: 0 } }, 'Tùy chọn Đại hạn không hợp lệ', 'invalid_major_period'],
        [{ majorPeriod: { profile: PERIOD_MAJOR, nominalAge: 126 } }, 'Tùy chọn Đại hạn không hợp lệ', 'invalid_major_period'],
        [{ majorPeriod: { profile: 'x', nominalAge: 30 } }, 'Tùy chọn Đại hạn không hợp lệ', 'invalid_major_period'],
        [{ viewYearBranch: 5 }, 'Chi năm xem không hợp lệ', 'invalid_view_year_branch']
    ];
    for (const [extra, , code] of typedErrors) {
        const response = await post('/api/interpretations/analyze', { ...BIRTH, ...extra });
        assert.equal(response.status, 400, JSON.stringify(extra));
        assertNoStoreJson(response, code);
        assertCoded(response.json, code);
    }
});

test('POST /api/interpretations/analyze: invalid birth input uses the chart validation envelope', async () => {
    const response = await post('/api/interpretations/analyze', { ...BIRTH, month: 13 });
    assert.equal(response.status, 400);
    sameKeys(response.json, ['error', 'details'], 'analyze invalid birth');
    assert(typeof response.json.error === 'string' && Array.isArray(response.json.details));
    assert((await call('/api/interpretations/analyze', { raw: '{bad' })).status === 400);
});

// ---------------------------------------------------------------- /api/interpretations/ask

const ASK_SHAPES = {
    why_menh: ['ok', 'statementId', 'availabilityStatus', 'ruleIds', 'prose'],
    why_topic: ['ok', 'statementId', 'availabilityStatus', 'ruleIds', 'prose'],
    which_stars: ['ok', 'statementId', 'starIds', 'prose'],
    breaking_checked: ['ok', 'statementId', 'breakingConditions', 'prose'],
    why_contradiction: ['ok', 'statementId', 'contradictoryEvidence', 'prose'],
    where_is_source: ['ok', 'statementId', 'sourceReferences', 'missingSource', 'prose'],
    why_no_conclusion: ['ok', 'statementId', 'availabilityStatus', 'limitations', 'prose']
};

test('POST /api/interpretations/ask: seven documented answers are projected and prose-free', async () => {
    for (const [questionId, keys] of Object.entries(ASK_SHAPES)) {
        for (const topic of ['menh', 'tai_bach']) {
            const response = await post('/api/interpretations/ask', { ...BIRTH, questionId, topic });
            assert.equal(response.status, 200, questionId);
            assertNoStoreJson(response, questionId);
            sameKeys(response.json, keys, questionId);
            assert.equal(response.json.ok, true);
            assert.equal(response.json.prose, null);
            assert.equal(response.json.statementId, `palace:${topic}`);
            assertNoPrivateMetadata(response.json, questionId);
        }
    }
    const source = (await post('/api/interpretations/ask', { ...BIRTH, questionId: 'where_is_source', topic: 'menh' })).json;
    assert.deepEqual(source.sourceReferences, []);
    assert.equal(source.missingSource, true);
    const why = (await post('/api/interpretations/ask', { ...BIRTH, questionId: 'why_menh', topic: 'menh' })).json;
    assert.deepEqual(why.ruleIds, []);
    assert.equal(why.availabilityStatus, 'insufficient_evidence');
    const stars = (await post('/api/interpretations/ask', { ...BIRTH, questionId: 'which_stars', topic: 'menh' })).json;
    assert(stars.starIds.every((id) => typeof id === 'string'));
});

test('POST /api/interpretations/ask: unknown topic falls back to menh; error envelope', async () => {
    const fallback = await post('/api/interpretations/ask', { ...BIRTH, questionId: 'why_topic', topic: 'does_not_exist' });
    assert.equal(fallback.status, 200);
    assert.equal(fallback.json.statementId, 'palace:menh');
    const noTopic = await post('/api/interpretations/ask', { ...BIRTH, questionId: 'why_topic' });
    assert.equal(noTopic.json.statementId, 'palace:menh');

    for (const body of [{ ...BIRTH }, { ...BIRTH, questionId: 'zzz' }, { ...BIRTH, questionId: 5 }]) {
        const response = await post('/api/interpretations/ask', body);
        assert.equal(response.status, 400);
        assert.deepEqual(response.json, { ok: false, error: 'unknown_question', prose: null });
    }
    const clientAnalysis = await post('/api/interpretations/ask', { ...BIRTH, questionId: 'why_menh', analysis: { statements: [] } });
    assert.equal(clientAnalysis.status, 400);
    assert.deepEqual(clientAnalysis.json, { ok: false, error: 'client_analysis_rejected', prose: null });
    const invalidBirth = await post('/api/interpretations/ask', { ...BIRTH, hour: 99, questionId: 'why_menh' });
    assert.equal(invalidBirth.status, 400);
    assert.deepEqual(invalidBirth.json, { ok: false, error: 'analysis_failed', prose: null });
});

// ---------------------------------------------------------------- /api/combinations

function assertCombinationBase(item, label) {
    for (const key of ['name', 'type', 'catalogId', 'sourceProfile', 'formulaVersion', 'engineeringState', 'identityStatus', 'structuralMatchAllowed', 'publicInterpretationAllowed', 'interpretationReleased', 'expertVerified', 'verification_status', 'description', 'formula_text', 'summary', 'disclaimer', 'tags']) {
        assert(Object.hasOwn(item, key), `${label}: ${key}`);
    }
    assert.equal(typeof item.name, 'string');
    assert(['cat_cach', 'dac_biet_cach', 'hung_bai_cach'].includes(item.type), `${label}: type ${item.type}`);
    assert(isNullableString(item.catalogId));
    assert(isNullableString(item.sourceProfile));
    assert.equal(item.formulaVersion, 's9-v1');
    assert(isNullableString(item.engineeringState));
    assert(isNullableString(item.identityStatus));
    assert.equal(typeof item.structuralMatchAllowed, 'boolean');
    assert.equal(item.publicInterpretationAllowed, item.structuralMatchAllowed, 'legacy flag mirrors structural permission');
    // Interpretation is never released and never expert verified.
    assert.equal(item.interpretationReleased, false);
    assert.equal(item.expertVerified, false);
    assert(['matching_ok', 'provisional', 'disabled'].includes(item.verification_status));
    assert.equal(item.description, 'Formation identity; catalog interpretation is withheld.');
    assert.equal(item.formula_text, 'Structural conditions are evaluated under the selected source profile.');
    assert.equal(item.summary, 'Interpretation withheld. This result describes a structural match only.');
    assert.equal(item.disclaimer, 'A structural match is not a prediction about a person or their life.');
    assert.deepEqual(item.tags, []);
}

test('GET /api/combinations: catalog DTO filters to structuralMatchAllowed and withholds all legacy prose', async () => {
    const forbiddenIds = new Set(['linh_xuong_da_vu', 'ban_khong_chiet_xi', 'tai_an_giao_tri', 'hoa_cai_cu_phu_the', 'luong_trung_thien_ma']);
    const response = await get('/api/combinations');
    assert.equal(response.status, 200);
    assertNoStoreJson(response, 'combinations list');
    assert(Array.isArray(response.json) && response.json.length > 0);
    for (const item of response.json) {
        assertCombinationBase(item, item.name);
        assert.equal(item.structuralMatchAllowed, true, 'only displayable catalog entries are returned');
        assert(!['DISABLED', 'INTERNAL_ONLY'].includes(item.engineeringState));
        assert(!forbiddenIds.has(item.catalogId), `forbidden D-7 matcher exposed: ${item.catalogId}`);
        assert(!Object.hasOwn(item, 'placements'));
        assert(!Object.hasOwn(item, 'evidence'));
        assert(!Object.hasOwn(item, 'logic_conditions'));
        assert(!Object.hasOwn(item, 'sourceRef'));
    }
    assertNoPrivateMetadata(response.json, 'combinations list');
    const typed = await get('/api/combinations?type=cat_cach');
    assert(typed.json.length > 0 && typed.json.length < response.json.length);
    assert(typed.json.every((item) => item.type === 'cat_cach'));
    assert.deepEqual((await get('/api/combinations?type=nope')).json, []);
    assert.deepEqual((await get('/api/combinations?sourceProfile=nope')).json, []);
    const profiled = await get('/api/combinations?sourceProfile=modern-108s');
    assert(profiled.json.length > 0 && profiled.json.length <= response.json.length);
    assert(profiled.json.every((item) => item.sourceProfile === 'modern-108s' && item.structuralMatchAllowed === true));
});

test('POST /api/combinations/match: server-cast matched structural DTO, fails closed on forged or uncertain inputs', async () => {
    const forbiddenIds = new Set(['linh_xuong_da_vu', 'ban_khong_chiet_xi', 'tai_an_giao_tri', 'hoa_cai_cu_phu_the', 'luong_trung_thien_ma']);
    const chart = (await post('/api/charts/generate', BIRTH)).json;
    const clientBoxes = { boxes: chart.tuviInfo.boxes, menhIndex: chart.tuviInfo.menh, menhChi: chart.tuviInfo.boxes[chart.tuviInfo.menh].chiName };
    const response = await post('/api/combinations/match', BIRTH);
    assert.equal(response.status, 200);
    assertNoStoreJson(response, 'combinations match');
    sameKeys(response.json, ['count', 'combinations'], 'match root');
    assert.equal(response.json.count, response.json.combinations.length);
    assert(response.json.count > 0);
    for (const item of response.json.combinations) {
        assertCombinationBase(item, item.name);
        assert.equal(item.structuralMatchAllowed, true, 'only displayable matches are returned');
        assert(!forbiddenIds.has(item.catalogId), `forbidden D-7 matcher exposed: ${item.catalogId}`);
        assert.equal(item.formationStatus, 'matched');
        assert(['not_applicable', 'not_certified', 'met', 'not_met'].includes(item.gradeStatus));
        assert(['rule_match_only', 'unverified'].includes(item.certainty));
        assert.notEqual(item.verification_status, 'disabled');
        assert(Array.isArray(item.placements));
        for (const placement of item.placements) {
            sameKeys(placement, ['star', 'starId', 'palaces'], 'placement');
            assert(placement.palaces.every((p) => isInt(p) && p >= 1 && p <= 12));
        }
        sameKeys(item.evidence, ['ruleId', 'palaceId', 'stars'], 'evidence');
        assert.equal(typeof item.evidence.ruleId, 'string');
        assert(item.evidence.palaceId === null || (isInt(item.evidence.palaceId) && item.evidence.palaceId >= 1 && item.evidence.palaceId <= 12));
        for (const star of item.evidence.stars) sameKeys(star, ['starId', 'palaces'], 'evidence star');
    }
    assertNoPrivateMetadata(response.json, 'combinations match');
    assert.equal(response.text, (await post('/api/combinations/match', BIRTH)).text, 'deterministic');

    // Forged client boxes, invalid/uncertain dates, hour 23, unknown keys, and arrays fail closed to empty 200.
    for (const body of [
        {},
        [],
        clientBoxes,
        { boxes: [], menhIndex: 3 },
        { ...BIRTH, boxes: chart.tuviInfo.boxes },
        { ...BIRTH, menhIndex: chart.tuviInfo.menh },
        { ...BIRTH, menhChi: 'Tí' },
        { ...BIRTH, name: 'Private' },
        { ...BIRTH, sourceProfile: 'no-such-profile' },
        { ...BIRTH, hour: 23 },
        { day: 7, month: 7, year: 1967, hour: 8, gender: 1 },
        { day: 1, month: 2, year: 2117, hour: 8, gender: 1 },
        { ...BIRTH, claims: CLAIM_IDS.slice(0, 1), includeNonPublic: true, preview: true }
    ]) {
        const empty = await post('/api/combinations/match', body);
        assert.equal(empty.status, 200);
        assert.deepEqual(empty.json, { count: 0, combinations: [] });
    }
});

// ---------------------------------------------------------------- withheld / removed / unknown routes

test('Meaning routes are withheld for every method and path; debug route and unknown routes are 404', async () => {
    const paths = ['/api/meanings/star/Tử%20Vi', '/api/meanings/v2/star/Tử%20Vi?palace=Mệnh', '/api/meanings/palace/Mệnh', '/api/meanings/v2/palace/Mệnh', '/api/meanings', '/API/MEANINGS/v2/star/x?preview=1'];
    for (const route of paths) {
        for (const method of ['GET', 'POST', 'PUT', 'DELETE']) {
            const response = await call(route, { method, body: {}, headers: { Authorization: 'Bearer forged', 'x-role': 'admin' } });
            assert.equal(response.status, 403, `${method} ${route}`);
            assertNoStoreJson(response, route);
            assertCoded(response.json, 'INTERPRETATION_WITHHELD');
        }
    }
    for (const route of ['/api/test-direct', '/api/nope', '/api/charts', '/api/interpretations']) {
        const response = await get(route);
        assert.equal(response.status, 404, route);
        assertNoStoreJson(response, route);
        assertCoded(response.json, 'NOT_FOUND', route);
    }
});

// ---------------------------------------------------------------- health, headers, CORS, privacy

test('GET /api/health: documented shape', async () => {
    const response = await get('/api/health');
    assert.equal(response.status, 200);
    assertNoStoreJson(response, 'health');
    sameKeys(response.json, ['status', 'database', 'v3Release'], 'health');
    assert.equal(response.json.status, 'server is running');
    assert(['sqlite', 'disconnected'].includes(response.json.database));
    assert(['ready', 'degraded', 'unavailable'].includes(response.json.v3Release));
});

test('Headers: RateLimit-* on public routes, wildcard CORS, preflight, request id echo', async () => {
    const response = await post('/api/charts/generate', BIRTH);
    assert.equal(response.headers.get('ratelimit-limit'), '100000');
    assert(Number(response.headers.get('ratelimit-remaining')) >= 0);
    assert(Number.isInteger(Number(response.headers.get('ratelimit-reset'))));
    assert.equal(response.headers.get('retry-after'), null);
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
    const preflight = await call('/api/charts/generate', { method: 'OPTIONS', headers: { Origin: 'http://example.test', 'Access-Control-Request-Method': 'POST' } });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('cache-control'), 'no-store');
    assert.equal(preflight.headers.get('ratelimit-limit'), null, 'preflight is exempt from the public budget');
    const echoed = await call('/api/health', { method: 'GET', headers: { 'x-request-id': 'contract-test-1' } });
    assert.equal(echoed.headers.get('x-request-id'), 'contract-test-1');
    const tooLong = await call('/api/health', { method: 'GET', headers: { 'x-request-id': 'x'.repeat(81) } });
    assert.equal(tooLong.headers.get('x-request-id'), null);
});

test('Privacy: birth data and names are not echoed by analysis routes or written to logs', async () => {
    logs.length = 0;
    const name = 'Zq Privacy Probe';
    const body = { ...BIRTH, name, questionId: 'why_menh', topic: 'menh' };
    const chart = await post('/api/charts/generate', body);
    assert.equal(chart.json.normalizedChart.input.name, name, 'chart route echoes the caller own input only');
    for (const route of ['/api/interpretations/analyze', '/api/interpretations/ask']) {
        assert(!(await post(route, body)).text.includes(name), route);
    }
    await post('/api/charts/generate', { ...BIRTH, hour: 99, name });
    await call('/api/charts/generate', { raw: `{"name":"${name}",` });
    const logged = logs.join('\n');
    assert(!logged.includes(name), 'name not logged');
    assert(!logged.includes('1990'), 'birth year not logged');
    assert(!/"day"|"month"|"gender"/.test(logged), 'request body not logged');
});

// ---------------------------------------------------------------- rate limit and error-envelope inventory

test('429 envelope and headers are shared by all non-numerology routes; successes keep their own shapes', async () => {
    const limited = await listen(createApp({ publicRateLimit: { limit: 2, windowMs: 60000, now: () => 5000 } }));
    const origin = `http://127.0.0.1:${limited.address().port}`;
    try {
        assert.equal((await call('/api/health', { method: 'GET', origin })).status, 200);
        assert.equal((await call('/api/combinations', { method: 'GET', origin })).status, 200);
        const denied = await call('/api/charts/generate', { body: BIRTH, origin });
        assert.equal(denied.status, 429);
        assertNoStoreJson(denied, '429');
        assert.equal(denied.json.ok, false);
        sameKeys(denied.json.error, ['code', 'message', 'fields'], '429 error');
        assert.equal(denied.json.error.code, 'RATE_LIMITED');
        assert.equal(typeof denied.json.error.message, 'string');
        assert.deepEqual(denied.json.error.fields, []);
        assert.equal(denied.headers.get('ratelimit-limit'), '2');
        assert.equal(denied.headers.get('ratelimit-remaining'), '0');
        assert(Number(denied.headers.get('retry-after')) >= 1);
        // Forwarding headers cannot mint a new identity.
        const spoof = await call('/api/health', { method: 'GET', origin, headers: { 'x-forwarded-for': '9.9.9.9', 'x-numerology-proxy-token': 'forged' } });
        assert.equal(spoof.status, 429);
    } finally { await closeServer(limited); }
});

test('Error envelope inventory: five documented shapes, never HTML, never echoing request data', async () => {
    const shapes = new Set();
    const classify = (json) => {
        if (json && json.ok === undefined && typeof json.error === 'string' && json.code === undefined && json.details === undefined) return 'E1:{error}';
        if (json && json.ok === undefined && typeof json.error === 'string' && typeof json.code === 'string') return 'E2:{error,code}';
        if (json && json.ok === undefined && typeof json.error === 'string' && Array.isArray(json.details)) return 'E3:{error,details}';
        if (json && json.ok === false && json.error && typeof json.error === 'object') return 'E4:{ok,error{code,message,fields}}';
        if (json && json.ok === false && typeof json.error === 'string' && json.prose === null) return 'E5:{ok,error,prose}';
        return 'UNCLASSIFIED';
    };
    const secret = 'Zq-secret-marker';
    const cases = [
        await call('/api/charts/generate', { raw: `{"${secret}":` }),
        await call('/api/charts/generate', { raw: JSON.stringify({ pad: secret.repeat(40000) }) }),
        await post('/api/charts/generate', { ...BIRTH, hour: 99, name: secret }),
        await post('/api/interpretations/analyze', { ...BIRTH, minorPeriod: { profile: secret, nominalAge: 1 } }),
        await post('/api/interpretations/ask', { ...BIRTH, questionId: secret }),
        await get(`/api/${secret}`),
        await get('/api/meanings/star/x'),
        await get(`/api/numerology/${secret}`)
    ];
    for (const response of cases) {
        assert(response.json, `JSON body expected, got: ${response.text.slice(0, 80)}`);
        assertNoStoreJson(response, 'error');
        assert(response.status >= 400 && response.status < 500);
        const shape = classify(response.json);
        assert.notEqual(shape, 'UNCLASSIFIED', response.text);
        shapes.add(shape);
        assert(!response.text.includes(secret), 'error bodies never echo request data');
        assert(!/<html|at .*\(.*:\d+:\d+\)/i.test(response.text), 'no HTML or stack trace');
    }
    assert.deepEqual([...shapes].sort(), ['E1:{error}', 'E2:{error,code}', 'E3:{error,details}', 'E4:{ok,error{code,message,fields}}', 'E5:{ok,error,prose}'].sort());
});

// ---------------------------------------------------------------- response hardening

test('Hardening headers on success, error, preflight and non-/api 404; terminal JSON 404 outside /api', async () => {
    const expected = {
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'no-referrer',
        'x-frame-options': 'DENY',
        'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
        'cross-origin-resource-policy': 'same-site',
        'cache-control': 'no-store'
    };
    const responses = [
        await post('/api/charts/generate', BIRTH),
        await post('/api/charts/generate', { ...BIRTH, hour: 99 }),
        await call('/api/charts/generate', { raw: '{bad' }),
        await get('/api/combinations'),
        await get('/api/meanings/star/x'),
        await get('/api/nope'),
        await call('/api/charts/generate', { method: 'OPTIONS', headers: { Origin: 'http://example.test', 'Access-Control-Request-Method': 'POST' } }),
        await get('/not-an-api-path'),
        await get('/')
    ];
    for (const response of responses) {
        for (const [name, value] of Object.entries(expected)) assert.equal(response.headers.get(name), value, `${response.status} ${name}`);
    }
    for (const route of ['/not-an-api-path', '/']) {
        const response = await get(route);
        assert.equal(response.status, 404, route);
        assertCoded(response.json, 'NOT_FOUND', route);
        assert(!/<html|Cannot GET/i.test(response.text), `${route}: no HTML`);
        assert(!response.text.includes('not-an-api-path'), `${route}: constant body, path not echoed`);
    }
});

test('analysis time.research keeps status enums only: no repository paths or excerpt keys', async () => {
    const research = (await post('/api/interpretations/analyze', BIRTH)).json.time.research;
    assert.deepEqual(Object.keys(research).sort(), ['annualStarReasons', 'blockReason', 'dai_han', 'luu_loc', 'luu_nien', 'luu_tinh', 'missingParameters', 'nguyet_duc', 'tang_mon', 'thien_duc', 'tieu_han', 'tu_hoa_han']);
    for (const key of ['dai_han', 'tieu_han', 'luu_nien', 'luu_tinh', 'tu_hoa_han', 'luu_loc', 'tang_mon', 'thien_duc', 'nguyet_duc']) {
        assert.match(research[key], /^[A-Z_]+$/, key);
    }
});

test('analysis time: the lưu niên Thái Tuế pointer stays internal (E-A9-04 REQUIRES_POLICY_CHANGE)', async () => {
    // Guard, not a feature: a new public temporal field needs an owner decision (FRONTEND_API_HANDOFF.md, G13).
    for (const body of [BIRTH, { ...BIRTH, viewYearBranch: 'Tí' }, { ...BIRTH, viewYearBranch: 'Ngọ' }]) {
        const { time } = (await post('/api/interpretations/analyze', body)).json;
        assert.equal(time.capabilities.luu_nien.status, 'blocked');
        assert.equal(time.research.luu_nien, 'BLOCKED_SOURCE');
        assert.equal(Object.hasOwn(time.capabilities, 'luu_thai_tue'), false);
        const text = JSON.stringify(time);
        assert.doesNotMatch(text, /luu_thai_tue|quanshu-ming-qing|luuThaiTue|temporal-structure/);
    }
});

// ---------------------------------------------------------------- /api/stars (section 12; full matrix in starRoutes.integration.test.mjs)

/** The additive `provenance` of a released envelope (section 12): exactly one of the two documented public shapes. */
function assertPublicProvenance(provenance, label) {
    const unverified = { sourceAuthentication: 'unverified', noteVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.' };
    assert.deepEqual(provenance, provenance?.sourceAuthentication === 'authenticated' ? { sourceAuthentication: 'authenticated' } : unverified, `${label}: provenance`);
}

test('GET /api/stars and /api/stars/:starId: per-star envelopes, STAR_NOT_FOUND, no private metadata', async () => {
    const index = await get('/api/stars');
    assert.equal(index.status, 200);
    assertNoStoreJson(index, 'stars index');
    sameKeys(index.json, ['schema', 'stars'], 'stars index');
    assert.equal(index.json.schema, 'b3.public-star-index/1');
    assert.equal(index.json.stars.length, 14);
    for (const entry of index.json.stars) {
        const released = entry.publication.state === 'released';
        sameKeys(entry, ['schema', 'starId', 'displayName', 'scope', 'publication'], `star index ${entry.starId}`);
        assert.equal(entry.schema, 'b3.public-star-knowledge/1');
        assert.equal(entry.scope, 'general');
        assert(['withheld', 'released'].includes(entry.publication.state));
        sameKeys(entry.publication, ['state', 'audience'], 'publication');
        assert.equal(entry.publication.audience, 'public');
        const one = await get(`/api/stars/${entry.starId}`);
        assert.equal(one.status, 200);
        assertNoStoreJson(one, entry.starId);
        sameKeys(one.json, ['schema', 'starId', 'displayName', 'scope', 'publication', ...(released ? ['content', 'contentVersion', 'provenance'] : [])], `star ${entry.starId}`);
        assert.deepEqual({ schema: one.json.schema, starId: one.json.starId, displayName: one.json.displayName, scope: one.json.scope, publication: one.json.publication }, entry);
        if (released) {
            sameKeys(one.json.content, ['paragraphs', 'facts'], 'content');
            assert.equal(one.json.contentVersion, 'star-library-v2');
            assertPublicProvenance(one.json.provenance, `star ${entry.starId}`);
        } else {
            assert.deepEqual(one.json, entry);
        }
    }
    assertNoPrivateMetadata(index.json, 'stars index');
    for (const route of ['/api/stars/loc_ton', '/api/stars/TU_VI', `/api/stars/${'x'.repeat(200)}`, '/api/stars/tu_vi/extra']) {
        const missing = await get(route);
        assert.equal(missing.status, 404, route);
        assertNoStoreJson(missing, route);
        assertCoded(missing.json, 'STAR_NOT_FOUND', route);
    }
    assertCoded((await post('/api/stars/tu_vi', {})).json, 'NOT_FOUND', 'POST /api/stars/:starId');
});

// ---------------------------------------------------------------- /api/supporting-stars (section 13; full matrix in supportingStarRoutes.integration.test.mjs)

test('GET /api/supporting-stars and /:starId: per-star envelopes, STAR_NOT_FOUND, no private metadata', async () => {
    const index = await get('/api/supporting-stars');
    assert.equal(index.status, 200);
    assertNoStoreJson(index, 'supporting stars index');
    sameKeys(index.json, ['schema', 'stars'], 'supporting stars index');
    assert.equal(index.json.schema, 'b3.public-supporting-star-index/1');
    // Canonical additive registrations extend the original twelve identities; publication is tested separately.
    assert.deepEqual(index.json.stars.map(e => e.starId), ['loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'van_xuong', 'van_khuc', 'thien_ma', 'ta_phu', 'huu_bat', ...SUPPORTING_ADDITION_IDS]);
    for (const entry of index.json.stars) {
        const released = entry.publication.state === 'released';
        sameKeys(entry, ['schema', 'starId', 'displayName', 'scope', 'publication', ...(released ? ['content', 'contentVersion', 'provenance'] : [])], `supporting star ${entry.starId}`);
        assert.equal(entry.schema, 'b3.public-supporting-star-knowledge/1');
        assert.equal(entry.scope, 'general');
        sameKeys(entry.publication, ['state', 'audience'], 'publication');
        assert(['withheld', 'released'].includes(entry.publication.state));
        assert.equal(entry.publication.audience, 'public');
        if (released) {
            sameKeys(entry.content, ['sections', 'facts'], 'content');
            sameKeys(entry.content.facts, ['classification', 'aliases', 'attributes', 'themes'], 'facts');
            assert.equal(entry.contentVersion, 'supporting-stars-v1');
            assertPublicProvenance(entry.provenance, `supporting star ${entry.starId}`);
        }
        const one = await get(`/api/supporting-stars/${entry.starId}`);
        assert.equal(one.status, 200);
        assertNoStoreJson(one, entry.starId);
        assert.deepEqual(one.json, entry);
    }
    assertNoPrivateMetadata(index.json, 'supporting stars index');
    for (const route of ['/api/supporting-stars/tu_vi', '/api/supporting-stars/LOC_TON', `/api/supporting-stars/${'x'.repeat(200)}`, '/api/supporting-stars/loc_ton/extra', '/api/stars/loc_ton']) {
        const missing = await get(route);
        assert.equal(missing.status, 404, route);
        assertNoStoreJson(missing, route);
        assertCoded(missing.json, 'STAR_NOT_FOUND', route);
    }
    assertCoded((await post('/api/supporting-stars/loc_ton', {})).json, 'NOT_FOUND', 'POST /api/supporting-stars/:starId');
});

// ---------------------------------------------------------------- numerology (own contract; shape smoke only)

test('Numerology routes keep their own envelope and share no-store', async () => {
    const profiles = await get('/api/numerology/profiles');
    assert.equal(profiles.status, 200);
    assertNoStoreJson(profiles, 'numerology profiles');
    assert.equal(profiles.json.ok, true);
    assert(Array.isArray(profiles.json.profiles));
    const missing = await get('/api/numerology/nope');
    assert.equal(missing.status, 404);
    assert.equal(missing.json.ok, false);
    sameKeys(missing.json.error, ['code', 'message', 'fields'], 'numerology 404');
    assert.equal(missing.json.error.code, 'NOT_FOUND');
    assert.deepEqual(missing.json.error.fields, []);
    const invalid = await post('/api/numerology/calculate', {});
    assert.equal(invalid.status, 400);
    assert.equal(invalid.json.ok, false);
    sameKeys(invalid.json.error, ['code', 'message', 'fields'], 'numerology error');
});

// ---------------------------------------------------------------- POST /api/v3/structural-synthesis (W11-1 / P6E-T007)

test('POST /api/v3/structural-synthesis: happy path, fail-closed D4 review gate, D5 zero-borrowing, D7 surface, byte caps, and zero leaks', async () => {
    const digest = computeD4StaticTemplatesDigest();
    assert.match(digest, /^[a-f0-9]{64}$/);
    const res = await post('/api/v3/structural-synthesis', {
        birth: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 },
        view: { year: 2026, month: 6, day: 15, nominalAge: 37 },
    });
    assert.equal(res.status, 200);
    assertNoStoreJson(res, 'structural-synthesis happy path');
    const body = res.json;
    assert.equal(body.schema, PUBLIC_STRUCTURAL_SYNTHESIS_SCHEMA);
    assert.equal(body.ok, true);
    assert.equal(body.held, false);
    assert.equal(body.availability, 'evaluated');
    assert.deepEqual(body.holdReasons, []);
    assert.equal(body.scoring, 'NONE');
    assert.equal(body.netting, false);
    assert.equal(body.winner, null);
    assert.equal(body.publication, 'WITHHELD');

    // Committed d4-static-templates-review.v1.json matches computeD4StaticTemplatesDigest() and passes b3-release-policy/3
    assert.equal(body.d4Summary.availability, 'released');
    assert.equal(body.d4Summary.templateSha256, digest);
    assert.equal(body.d4Summary.templateReviewPassed, true);
    assert.equal(body.d4Summary.method, 'NONE');
    assert.equal(body.d4Summary.scoring, 'NONE');
    assert.equal(body.d4Summary.netting, false);
    assert.equal(body.d4Summary.winner, null);
    assert.equal(body.d4Summary.freeFormProseAllowed, false);
    assert.equal(body.d4Summary.publication, 'WITHHELD');
    assert.ok(body.d4Summary.summary && typeof body.d4Summary.summary === 'object');
    assert.ok(body.d4Summary.sevenThemes && typeof body.d4Summary.sevenThemes === 'object');
    assert.equal(body.d4Summary.summary.publicSummary, undefined);
    assert.equal(body.d4Summary.sevenThemes.publicSummary, undefined);

    // D5 zero-borrowing invariant
    assert.equal(body.d5Menh.publication, 'WITHHELD');
    assert.equal(body.d5Menh.borrowedStarsMutateOccupancy, false);
    assert.equal(body.d5Menh.oppositeStemBorrowed, false);
    assert.equal(body.d5Menh.brightnessAtEmptyBranch, 'NOT_EVALUATED');
    assert.equal(body.d5Menh.proseAllowed, false);
    assert.deepEqual(body.d5Menh.borrowedStarIds, []);
    assert.deepEqual(body.d5Menh.borrowedUnitIds, []);

    // D7 public temporal surface invariants & byte caps
    assert.equal(body.d7Temporal.schema, 'b3.public.temporal-surface/1');
    if (body.d7Temporal.dv5Parallel) {
        assert.equal(body.d7Temporal.dv5Parallel.dv1Candidate.decadeStem, null);
        assert.equal(body.d7Temporal.dv5Parallel.dv4Candidate.decadeStem, null);
    }
    assert.ok(!res.text.includes('generalTuHoaLibrary'));
    assert.ok(Buffer.byteLength(res.text, 'utf8') <= MAX_RESPONSE_BYTES);
    assert.ok(Buffer.byteLength(JSON.stringify(body.d7Temporal), 'utf8') <= MAX_TEMPORAL_SURFACE_BYTES);

    const guard = validatePublicStructuralResponse(body);
    assert.equal(guard.ok, true, JSON.stringify(guard.violations));
    // D5 & D7 subtrees have zero claim/locator/approval metadata; D4 carries D4-R7 claim-ID traceability only.
    assertNoPrivateMetadata(body.d5Menh, 'structural-synthesis d5Menh');
    assertNoPrivateMetadata(body.d7Temporal, 'structural-synthesis d7Temporal');
});

test('POST /api/v3/structural-synthesis: D4 review gate fails closed on missing, rejected, digest mismatch, or tampered reviewer metadata', async () => {
    const digest = computeD4StaticTemplatesDigest();
    const realAuth = loadPublishedDomainAuthority();
    const validReview = {
        schema: 'b3.d4-static-templates-editorial-review/1',
        policy: 'b3-release-policy/3',
        contractId: 'MDC-D4-SUMMARY/1',
        decisionKey: 'MDC-D4-SUMMARY/1#D4-SUMMARY-V1',
        decision: 'approved',
        blockingFindingsCount: 0,
        provider: 'google',
        model: 'gemini-4-carbon-high',
        tier: 'default',
        templateSha256: digest,
        unresolved: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
    };
    for (const [label, review, expectPassed] of [
        ['missing', null, false],
        ['rejected decision', { ...validReview, decision: 'rejected' }, false],
        ['digest mismatch', { ...validReview, templateSha256: '0'.repeat(64) }, false],
        ['wrong schema', { ...validReview, schema: 'wrong/1' }, false],
        ['wrong policy', { ...validReview, policy: 'b3-release-policy/2' }, false],
        ['blocking findings', { ...validReview, blockingFindingsCount: 1 }, false],
        ['unauthorized provider', { ...validReview, provider: 'other' }, false],
        ['unauthorized model', { ...validReview, model: 'other-model' }, false],
        ['wrong tier', { ...validReview, tier: 'escalation' }, false],
        ['claimed rights cleared', { ...validReview, unresolved: { sourceAuthentication: 'UNRESOLVED', rights: 'CLEARED' } }, false],
        ['approved matching digest', validReview, true],
    ]) {
        const srv = await listen(createApp({
            publicRateLimit: { limit: 100, windowMs: 60000 },
            structuralSynthesis: { authority: realAuth, d4TemplateReview: review },
        }));
        try {
            const origin = `http://127.0.0.1:${srv.address().port}`;
            const res = await call('/api/v3/structural-synthesis', {
                origin,
                body: { birth: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 }, view: { year: 2026 } },
            });
            assert.equal(res.status, 200, label);
            assert.equal(res.json.d4Summary.templateReviewPassed, expectPassed, label);
            assert.equal(res.json.d4Summary.availability, expectPassed ? 'released' : 'withheld', label);
            const guard = validatePublicStructuralResponse(res.json);
            assert.equal(guard.ok, true, `${label}: ${JSON.stringify(guard.violations)}`);
        } finally {
            await closeServer(srv);
        }
    }
});

test('POST /api/v3/structural-synthesis: rejects spoof keys, prototype keys, unknown keys, bad methods, and > 8 KiB body', async () => {
    const badBodies = [
        { birth: { ...BIRTH, name: 'Nguyen Van A' } },
        { birth: { ...BIRTH, notes: 'private note' } },
        { birth: BIRTH, chart: { palaces: [] } },
        { birth: BIRTH, boxes: [] },
        { birth: BIRTH, authority: { adopted: true } },
        { birth: BIRTH, unknownKey: true },
        { birth: BIRTH, view: { year: 2026, extra: 1 } },
        { birth: BIRTH, view: { year: 2026, month: 6 } },
        { birth: { ...BIRTH, day: '15' } },
    ];
    for (const bad of badBodies) {
        const res = await post('/api/v3/structural-synthesis', bad);
        assert.equal(res.status, 400, JSON.stringify(bad));
        assertNoStoreJson(res, 'bad structural-synthesis body');
        assertCoded(res.json, 'INVALID_STRUCTURAL_SYNTHESIS_REQUEST');
    }
    for (const protoKey of ['__proto__', 'constructor', 'prototype']) {
        const raw = `{"birth":{"day":15,"month":6,"year":1990,"hour":8,"gender":1},"${protoKey}":{"polluted":true}}`;
        const res = await call('/api/v3/structural-synthesis', { raw });
        assert.equal(res.status, 400, protoKey);
        assertCoded(res.json, 'INVALID_STRUCTURAL_SYNTHESIS_REQUEST');
    }
    const bigRaw = JSON.stringify({ birth: BIRTH, pad: 'x'.repeat(MAX_REQUEST_BYTES + 100) });
    const bigRes = await call('/api/v3/structural-synthesis', { raw: bigRaw });
    assert.equal(bigRes.status, 413);
    // Route-local express.json({ limit: '8kb' }) rejects whitespace-padded & \uXXXX-escaped wire payloads > 8 KiB
    const wsPadded = JSON.stringify({ birth: BIRTH }) + ' '.repeat(MAX_REQUEST_BYTES + 64);
    const wsRes = await call('/api/v3/structural-synthesis', { raw: wsPadded });
    assert.equal(wsRes.status, 413);
    const escapedKey = '\\u0062\\u0069\\u0072\\u0074\\u0068';
    const escapedRaw = `{"${escapedKey}":{"day":15,"month":6,"year":1990,"hour":8,"gender":1}}${' '.repeat(MAX_REQUEST_BYTES)}`;
    const escRes = await call('/api/v3/structural-synthesis', { raw: escapedRaw });
    assert.equal(escRes.status, 413);

    assert.equal((await get('/api/v3/structural-synthesis')).status, 404);
    assert.equal((await post('/api/v3/structural-synthesis/extra', { birth: BIRTH })).status, 404);
});

test('POST /api/v3/structural-synthesis: fail-closed natal holds vs view-only holds preserving natal d4Summary/d5Menh (including default-view 2050)', async () => {
    const natalHoldCases = [
        ['1967-07-07 month boundary', { birth: { day: 7, month: 7, year: 1967, hour: 8, gender: 1 }, view: { year: 2026 } }, 'CALENDAR_CERTAINTY_NOT_COMPUTED'],
        ['2117-02-01 lunar year boundary', { birth: { day: 1, month: 2, year: 2117, hour: 8, gender: 1 }, view: { year: 2120 } }, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN'],
        ['hour === 23 late Ty', { birth: { day: 15, month: 6, year: 1990, hour: 23, gender: 1 }, view: { year: 2026 } }, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY'],
        ['natal leapDay10 2023-03-31', { birth: { day: 31, month: 3, year: 2023, hour: 8, gender: 1 }, view: { year: 2026 } }, 'LEAP_MONTH_DAY_LE_15_HOLD'],
        ['natal leapDay15 2023-04-05', { birth: { day: 5, month: 4, year: 2023, hour: 8, gender: 1 }, view: { year: 2026 } }, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT'],
        ['e4bTetVsLapXuan 2024-02-08', { birth: { day: 8, month: 2, year: 2024, hour: 8, gender: 1 }, view: { year: 2026 } }, 'E4B_TET_VS_LAP_XUAN_HOLD'],
        ['1984 divergent span 1984-06-15', { birth: { day: 15, month: 6, year: 1984, hour: 8, gender: 1 }, view: { year: 2026 } }, 'CALENDAR_1984_UTC7_VS_UTC8_HOLD'],
    ];
    for (const [label, body, expectedReason] of natalHoldCases) {
        const res = await post('/api/v3/structural-synthesis', body);
        assert.equal(res.status, 200, label);
        assert.equal(res.json.held, true, label);
        assert.equal(res.json.availability, 'not_evaluable', label);
        assert.ok(res.json.holdReasons.includes(expectedReason), `${label}: expected ${expectedReason} in ${JSON.stringify(res.json.holdReasons)}`);
        assert.equal(res.json.d4Summary.availability, 'withheld', label);
        assert.equal(res.json.d5Menh.held, true, label);
        assert.equal(res.json.d5Menh.borrowedStarsMutateOccupancy, false, label);
        assert.equal(res.json.d7Temporal.held, true, label);
        assert.equal(res.json.d7Temporal.luuThaiTue, null, label);
        assert.equal(res.json.d7Temporal.dv5Parallel, null, label);
        assert.equal(validatePublicStructuralResponse(res.json).ok, true, label);
    }

    // P8E-03 & P8E-05: When birth is valid/certain (COMPUTED) and ONLY view is held,
    // valid natal d4Summary and d5Menh must be preserved verbatim while d7Temporal fails closed.
    const cleanBaselineByBirth = new Map();
    const getCleanBaseline = async (birth, cleanView) => {
        const key = JSON.stringify(birth);
        if (!cleanBaselineByBirth.has(key)) {
            const cleanRes = await post('/api/v3/structural-synthesis', { birth, view: cleanView });
            assert.equal(cleanRes.status, 200);
            assert.equal(cleanRes.json.held, false);
            assert.equal(cleanRes.json.d4Summary.availability, 'released');
            assert.equal(cleanRes.json.d5Menh.authorityActive, true);
            cleanBaselineByBirth.set(key, cleanRes.json);
        }
        return cleanBaselineByBirth.get(key);
    };

    const viewOnlyHoldCases = [
        ['view leapDay15 2023-04-05', { birth: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 }, view: { year: 2023, month: 4, day: 5 } }, { year: 2026, month: 6, day: 15 }, 'VIEW_LEAP_MONTH_DAY15_SPLIT_CONFLICT'],
        ['view leapDay10 2023-03-31', { birth: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 }, view: { year: 2023, month: 3, day: 31 } }, { year: 2026, month: 6, day: 15 }, 'VIEW_LEAP_MONTH_DAY_LE_15_HOLD'],
        ['view e4bTetVsLapXuan 2024-02-08', { birth: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 }, view: { year: 2024, month: 2, day: 8 } }, { year: 2026, month: 6, day: 15 }, 'E4B_TET_VS_LAP_XUAN_HOLD'],
        ['view 1984 divergent 1984-06-15', { birth: { day: 15, month: 6, year: 1970, hour: 10, gender: 1 }, view: { year: 1984, month: 6, day: 15 } }, { year: 2026, month: 6, day: 15 }, 'CALENDAR_1984_UTC7_VS_UTC8_HOLD'],
        ['view month boundary uncertain 1967-07-07', { birth: { day: 15, month: 6, year: 1965, hour: 8, gender: 1 }, view: { year: 1967, month: 7, day: 7 } }, { year: 2026, month: 6, day: 15 }, 'VIEW_CALENDAR_CERTAINTY_NOT_COMPUTED'],
        ['view lunar year uncertain 2117-02-01', { birth: { day: 15, month: 6, year: 1990, hour: 8, gender: 1 }, view: { year: 2117, month: 2, day: 1 } }, { year: 2026, month: 6, day: 15 }, 'VIEW_CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN'],
        ['birth.year 2050 omitted view (VIEW_PRECEDES_BIRTH_DATE)', { birth: { day: 15, month: 6, year: 2050, hour: 8, gender: 1 } }, { year: 2060, month: 6, day: 15 }, 'VIEW_PRECEDES_BIRTH_DATE'],
    ];
    for (const [label, body, cleanView, expectedReason] of viewOnlyHoldCases) {
        const baseline = await getCleanBaseline(body.birth, cleanView);
        const res = await post('/api/v3/structural-synthesis', body);
        assert.equal(res.status, 200, label);
        assert.equal(res.json.held, true, label);
        assert.equal(res.json.availability, 'not_evaluable', label);
        assert.ok(res.json.holdReasons.includes(expectedReason), `${label}: expected ${expectedReason} in ${JSON.stringify(res.json.holdReasons)}`);
        // Valid natal projections (summary, Themes 1-6, and d5Menh) are strictly preserved verbatim,
        // while Theme 7 (life_period_tendencies) is explicitly annotated with VIEW_ONLY_TEMPORAL_HOLD (P9G-04).
        assert.equal(baseline.holdScope, 'NONE', label);
        assert.equal(res.json.holdScope, 'VIEW_ONLY', label);
        assert.equal(res.json.d4Summary.availability, 'released', `${label}: natal d4Summary must remain released`);
        assert.deepEqual(res.json.d4Summary.summary, baseline.d4Summary.summary, `${label}: natal d4Summary.summary invariant`);
        for (const natalThemeId of ['personality_behavior', 'career_development', 'financial_tendencies', 'relationships_family', 'social_interactions', 'strengths_vulnerabilities']) {
            assert.deepEqual(
                res.json.d4Summary.sevenThemes.themesById[natalThemeId],
                baseline.d4Summary.sevenThemes.themesById[natalThemeId],
                `${label}: natal theme ${natalThemeId} invariant`,
            );
        }
        const heldTheme7 = res.json.d4Summary.sevenThemes.themesById.life_period_tendencies;
        assert.equal(heldTheme7.viewOnlyTemporalHold, true, `${label}: Theme 7 viewOnlyTemporalHold`);
        assert.equal(heldTheme7.status, 'VIEW_ONLY_TEMPORAL_HOLD', `${label}: Theme 7 status`);
        assert.equal(res.json.d5Menh.authorityActive, true, `${label}: natal d5Menh must remain evaluated`);
        assert.deepEqual(res.json.d5Menh, baseline.d5Menh, `${label}: natal d5Menh invariant`);
        assert.equal(res.json.d5Menh.borrowedStarsMutateOccupancy, false, label);
        // Temporal surface fails closed honestly with zero leaked pointers
        assert.equal(res.json.d7Temporal.held, true, label);
        assert.equal(res.json.d7Temporal.availability, 'withheld', label);
        assert.equal(res.json.d7Temporal.luuThaiTue, null, label);
        assert.equal(res.json.d7Temporal.dv5Parallel, null, label);
        assert.equal(validatePublicStructuralResponse(res.json).ok, true, label);
    }
});

test('validatePublicStructuralResponse catches all 29 forbidden keys, 7 schema regexes, raw Han, scoring/netting/winner, and byte caps', () => {
    const base = {
        scoring: 'NONE',
        netting: false,
        winner: null,
        d7Temporal: { schema: 'b3.public.temporal-surface/1' },
    };
    assert.equal(validatePublicStructuralResponse(base).ok, true);
    for (const key of FORBIDDEN_PUBLIC_LEAK_KEYS) {
        const hit = validatePublicStructuralResponse({ ...base, nested: { [key]: 'x' } });
        assert.equal(hit.ok, false, `must reject key ${key}`);
    }
    const schemaSamples = [
        'b3.private-x',
        'b3.temporal-assessment/1',
        'b3.m6-test',
        'b3.m7-test',
        'b3.chart-evidence/1',
        'b3.formations-ast/3-ext',
        'm6m7ConsistencyAuditor',
    ];
    assert.equal(schemaSamples.length, FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS.length);
    for (const sample of schemaSamples) {
        assert.equal(validatePublicStructuralResponse({ ...base, note: sample }).ok, false, `must reject schema ${sample}`);
    }
    assert.equal(validatePublicStructuralResponse({ ...base, note: '紫微' }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, '紫微': 'x' }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, 'b3.private-key': 'x' }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, scoring: 'NUMERIC' }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, netting: true }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, winner: 'vn_tam_hop' }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, winnerProfileId: 'vn_tam_hop' }).ok, false);
    for (const extraScoreKey of ['score', 'scores', 'weightedScore', 'fortuneScore', 'luckScore', 'overallVerdict', 'overallScore']) {
        assert.equal(validatePublicStructuralResponse({ ...base, [extraScoreKey]: 1 }).ok, false, `must reject ${extraScoreKey}`);
    }
    assert.equal(validatePublicStructuralResponse({ ...base, d5Menh: { publication: 'WITHHELD', borrowedStarsMutateOccupancy: true, brightnessAtEmptyBranch: 'NOT_EVALUATED' } }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, d7Temporal: { schema: 'b3.public.temporal-surface/1', dv5Parallel: { dv1Candidate: { decadeStem: 'Giáp' }, dv4Candidate: { decadeStem: null } } } }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, big: BigInt(1) }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, note: 'ngày 15' }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, generalTuHoaLibrary: {} }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, d7Temporal: { schema: 'b3.public.temporal-surface/1', pad: 'a'.repeat(MAX_TEMPORAL_SURFACE_BYTES + 10) } }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, pad: 'a'.repeat(MAX_RESPONSE_BYTES + 10) }).ok, false);
    // SEC-02: held === true must require d7Temporal.held === true and null luuThaiTue / dv5Parallel
    assert.equal(validatePublicStructuralResponse({ ...base, held: true, d7Temporal: { schema: 'b3.public.temporal-surface/1', held: true, luuThaiTue: null, dv5Parallel: null } }).ok, true);
    assert.equal(validatePublicStructuralResponse({ ...base, held: true, d7Temporal: null }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, held: true, d7Temporal: { schema: 'b3.public.temporal-surface/1', held: false, luuThaiTue: null, dv5Parallel: null } }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, held: true, d7Temporal: { schema: 'b3.public.temporal-surface/1', held: true, luuThaiTue: { branchId: 1 }, dv5Parallel: null } }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...base, held: true, d7Temporal: { schema: 'b3.public.temporal-surface/1', held: true, luuThaiTue: null, dv5Parallel: { dv1Candidate: { decadeStem: null }, dv4Candidate: { decadeStem: null } } } }).ok, false);
});

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
    BASELINE_OFFENDER_ALLOWLIST,
    DEFAULT_RELEASE_PATH,
    PUBLIC_CONTENT_FIELDS,
    checkPreconditionDropped,
    evaluateV3ProseHygiene,
    formatReport,
    scanCandidateProse
} from './check-v3-prose-hygiene.mjs';

const CLI_PATH = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'check-v3-prose-hygiene.mjs');

function makeCleanCandidate(candidateId = 'v3u-synthetic-clean-01', overrides = {}) {
    return {
        candidateId,
        publication: 'released',
        publicContent: {
            starId: 'tu_vi',
            palace: 'menh',
            cohostStarIds: [],
            polarity: 'favourable',
            paragraphs: ['Theo Toàn Thư, Tử Vi ở cung Mệnh là lời luận truyền thống về khí chất vững vàng.'],
            conditionVi: 'Áp dụng khi Tử Vi tọa thủ tại cung Mệnh.',
            exclusionVi: 'Câu riêng này không nêu điều kiện loại trừ.',
            cautionVi: 'Đây là lời luận truyền thống theo sách cổ, không phải khẳng định chắc chắn về đời sống thực tế.',
            sourceExplanationVi: 'Bản diễn giải theo quyển 2 mục cung Mệnh.',
            relationNoticeVi: 'Đọc riêng theo đúng sao và cung được chọn.',
            attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép quyển 2.',
            sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa đối chiếu bản khắc gốc.',
            formationName: '',
            ...overrides
        }
    };
}

function runCli(args) {
    return spawnSync(process.execPath, [CLI_PATH, ...args], {
        encoding: 'utf8'
    });
}

function withTempRelease(candidates, fn) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-prose-hygiene-'));
    const filePath = path.join(tmpDir, 'release.json');
    fs.writeFileSync(filePath, JSON.stringify({ candidates }), 'utf8');
    try {
        return fn(filePath);
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
}

test('live v3-release.v1.json passes both --check and --strict with zero offenders and empty allowlist', () => {
    const checkRun = runCli(['--check', '--json']);
    assert.equal(checkRun.status, 0, checkRun.stderr || checkRun.stdout);
    const checkData = JSON.parse(checkRun.stdout);
    assert.equal(checkData.ok, true);
    assert.equal(checkData.counts.released, 1258);
    assert.equal(checkData.counts.withheld, 8);
    assert.equal(Object.keys(BASELINE_OFFENDER_ALLOWLIST).length, 0);
    assert.equal(checkData.counts.offendingUnits, 0);
    assert.equal(checkData.counts.allowlistedUnits, 0);
    assert.equal(checkData.counts.regressions, 0);
    assert.equal(checkData.counts.cleanedAllowlistEntries, 0);
    assert.deepEqual(checkData.ruleBreakdown, {
        RAW_HAN: 0,
        INTERNAL_MDC: 0,
        INTERNAL_CODE: 0,
        SOURCE_LINE_CITATION: 0,
        STALE_REVISION_META: 0,
        PRECONDITION_DROPPED: 0,
        RULE_G_CERTAINTY: 0
    });
    assert.equal(checkData.withheldSummary.withPublicContent, 0);
    assert.equal(checkData.withheldSummary.withoutPublicContent, 8);
    // Level-C doctrinal overlap is reported, never fails --check
    assert.ok(checkData.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold > 1000);
    assert.equal(checkData.metrics.disclosureToBodyRatio.disclosureFields.length, 3);

    const strictRun = runCli(['--strict', '--json']);
    assert.equal(strictRun.status, 0, strictRun.stderr || strictRun.stdout);
    const strictData = JSON.parse(strictRun.stdout);
    assert.equal(strictData.ok, true);
    assert.equal(strictData.counts.offendingUnits, 0);
});

test('scans all 9 publicContent fields including formationName', () => {
    assert.equal(PUBLIC_CONTENT_FIELDS.length, 9);
    const candidate = makeCleanCandidate('v3u-synth-formation', {
        formationName: 'Cơ Nguyệt 同 Lương'
    });
    const scan = scanCandidateProse(candidate);
    assert.deepEqual(scan.rules, ['RAW_HAN']);
    assert.equal(scan.findings[0].field, 'formationName');
});

test('synthetic negative controls fail both strict and --check for every rule', () => {
    const cases = [
        {
            name: 'RAW_HAN',
            rule: 'RAW_HAN',
            overrides: { sourceExplanationVi: 'Sắc thái của chữ 福 trong bản gốc.' }
        },
        {
            name: 'INTERNAL_MDC',
            rule: 'INTERNAL_MDC',
            overrides: { cautionVi: 'Cần tham chiếu MDC-P2SETS/1 trước khi dùng.' }
        },
        {
            name: 'INTERNAL_CODE SCOPE-1',
            rule: 'INTERNAL_CODE',
            overrides: { conditionVi: 'Áp dụng tại cung Mệnh theo quy ước SCOPE-1.' }
        },
        {
            name: 'INTERNAL_CODE EX-1',
            rule: 'INTERNAL_CODE',
            overrides: { exclusionVi: 'Loại trừ theo EX-1 khi có sát tinh.' }
        },
        {
            name: 'INTERNAL_CODE CO-1',
            rule: 'INTERNAL_CODE',
            overrides: { exclusionVi: 'Theo quy ước CO-1 giữ trạng thái chưa phân giải.' }
        },
        {
            name: 'INTERNAL_CODE P2-HAO',
            rule: 'INTERNAL_CODE',
            overrides: { cautionVi: 'Cách hiểu chữ Hao theo P2-HAO.' }
        },
        {
            name: 'SOURCE_LINE_CITATION J2:123',
            rule: 'SOURCE_LINE_CITATION',
            overrides: { attributionVi: 'Toàn Thư quyển 2, J2:123.' }
        },
        {
            name: 'STALE_REVISION_META',
            rule: 'STALE_REVISION_META',
            overrides: { relationNoticeVi: 'Đoạn trước đó đã được gỡ bỏ và thay thế bằng bản này.' }
        },
        {
            name: 'RULE_G_CERTAINTY',
            rule: 'RULE_G_CERTAINTY',
            overrides: { paragraphs: ['Bạn sẽ chết sớm vì bệnh nặng.'] }
        },
        {
            name: 'PRECONDITION_DROPPED (blank)',
            rule: 'PRECONDITION_DROPPED',
            overrides: { conditionVi: '   ' }
        }
    ];

    for (const tc of cases) {
        const candidate = makeCleanCandidate(`v3u-synth-${tc.rule.toLowerCase()}`, tc.overrides);

        const strictRes = evaluateV3ProseHygiene({ candidates: [candidate] }, { strict: true });
        assert.equal(strictRes.ok, false, `${tc.name} must fail strict`);
        assert.equal(strictRes.exitCode, 1, `${tc.name} strict exitCode`);
        assert.ok(strictRes.offenders[0].rules.includes(tc.rule), `${tc.name} expected rule ${tc.rule}`);

        withTempRelease([candidate], (releasePath) => {
            const checkRun = runCli(['--check', '--release', releasePath]);
            assert.equal(checkRun.status, 1, `${tc.name} must exit 1 on --check`);
            assert.match(checkRun.stdout, new RegExp(tc.rule), `${tc.name} report must mention ${tc.rule}`);
        });
    }
});

test('checkPreconditionDropped detects dropped quoted term or required token from prior condition', () => {
    const droppedQuote = checkPreconditionDropped({
        conditionVi: 'Tử Vi tọa thủ tại cung Mệnh.',
        priorConditionVi: 'Tử Vi tọa thủ cung Mệnh và gặp “Lộc Tồn” hoặc năm Giáp.'
    });
    assert.equal(droppedQuote.length, 1);
    assert.equal(droppedQuote[0].rule, 'PRECONDITION_DROPPED');
    assert.match(droppedQuote[0].match, /Lộc Tồn/);

    const droppedToken = checkPreconditionDropped({
        conditionVi: 'Tử Vi tọa thủ tại cung Mệnh.',
        requiredConditionTokens: ['tuổi Giáp', 'Mệnh']
    });
    assert.equal(droppedToken.length, 1);
    assert.equal(droppedToken[0].rule, 'PRECONDITION_DROPPED');
    assert.match(droppedToken[0].match, /tuổi Giáp/);

    const clean = checkPreconditionDropped({
        conditionVi: 'Tử Vi tọa thủ cung Mệnh, người tuổi Giáp gặp “Lộc Tồn”.',
        priorConditionVi: 'Tử Vi tọa thủ cung Mệnh và gặp “Lộc Tồn”.',
        requiredConditionTokens: ['tuổi Giáp']
    });
    assert.deepEqual(clean, []);
});

test('adding a new rule violation onto an allowlisted candidateId fails --check', () => {
    const allowlistedId = 'v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5';
    const syntheticAllowlist = Object.freeze({
        [allowlistedId]: Object.freeze(['RAW_HAN'])
    });

    const regressed = makeCleanCandidate(allowlistedId, {
        paragraphs: ['Lời luận có chữ 廉 trong bản gốc.'],
        attributionVi: 'Toàn Thư quyển 2, J2:123.'
    });

    const result = evaluateV3ProseHygiene({ candidates: [regressed] }, { mode: 'check', allowlist: syntheticAllowlist });
    assert.equal(result.ok, false);
    assert.equal(result.exitCode, 1);
    assert.equal(result.regressions.length, 1);
    assert.equal(result.regressions[0].kind, 'NEW_RULE_ON_ALLOWLISTED');
    assert.deepEqual(result.regressions[0].newRules, ['SOURCE_LINE_CITATION']);

    withTempRelease([regressed], (releasePath) => {
        const cliRun = runCli(['--check', '--release', releasePath]);
        assert.equal(cliRun.status, 1);
        assert.match(cliRun.stdout, /NEW_OFFENDER/);
        assert.match(cliRun.stdout, /SOURCE_LINE_CITATION/);
    });
});

test('cleaned allowlisted unit triggers shrink prompt without failing --check', () => {
    const syntheticAllowlist = Object.freeze({
        'v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5': Object.freeze(['RAW_HAN'])
    });
    const result = evaluateV3ProseHygiene(
        { candidates: [makeCleanCandidate('v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5')] },
        { mode: 'check', allowlist: syntheticAllowlist }
    );
    assert.equal(result.ok, true);
    assert.equal(result.exitCode, 0);
    assert.equal(result.counts.cleanedAllowlistEntries, 1);
    assert.equal(result.cleanedAllowlistEntries[0].kind, 'UNIT_CLEAN');
    assert.match(formatReport(result), /SHRINK PROMPT/);
});

test('malformed release documents fail closed in evaluator and CLI', () => {
    for (const badDoc of [{}, { candidates: null }]) {
        assert.throws(
            () => evaluateV3ProseHygiene(badDoc, { mode: 'check' }),
            /Invalid release document: missing candidates array/
        );

        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-prose-hygiene-bad-'));
        const filePath = path.join(tmpDir, 'malformed.json');
        fs.writeFileSync(filePath, JSON.stringify(badDoc), 'utf8');
        try {
            const cliRun = runCli(['--check', '--release', filePath]);
            assert.equal(cliRun.status, 1);
            assert.match(cliRun.stderr, /Invalid release document: missing candidates array/);
        } finally {
            fs.rmSync(tmpDir, { recursive: true, force: true });
        }
    }
});

test('prototype property candidateIds cannot bypass --check allowlist lookup', () => {
    for (const protoId of ['toString', 'constructor']) {
        const offender = makeCleanCandidate(protoId, {
            sourceExplanationVi: 'Sắc thái của chữ 福 trong bản gốc.'
        });
        const result = evaluateV3ProseHygiene({ candidates: [offender] }, { mode: 'check' });
        assert.equal(result.ok, false, `${protoId} must fail --check`);
        assert.equal(result.exitCode, 1);
        assert.equal(result.regressions.length, 1);
        assert.equal(result.regressions[0].kind, 'NEW_OFFENDER');
        assert.deepEqual(result.regressions[0].newRules, ['RAW_HAN']);

        withTempRelease([offender], (releasePath) => {
            const cliRun = runCli(['--check', '--release', releasePath]);
            assert.equal(cliRun.status, 1, `${protoId} CLI must exit 1`);
            assert.match(cliRun.stdout, /NEW_OFFENDER/);
        });
    }
});

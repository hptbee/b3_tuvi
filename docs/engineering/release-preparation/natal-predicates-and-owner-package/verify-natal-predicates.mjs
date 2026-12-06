// Wiring & behavioral audit for backend/src/knowledge/semantics/natalFactsCondition.js
// Verifies real server chart casts, condition.js integration, fail-closed UNRESOLVED guarantees, and zero authority leakage.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateSemanticCondition, factsForChart } from '../../../../backend/src/knowledge/semantics/condition.js';
import {
    NATAL_FACTS_CONDITION_VERSION,
    NATAL_FACT_OPERATORS,
    extractNatalFacts,
    evaluateNatalPredicate,
    makeNatalResolvers,
    isValidNatalLeaf
} from '../../../../backend/src/knowledge/semantics/natalFactsCondition.js';

const DEFAULT_ROOT = path.resolve(fileURLToPath(new URL('../../../../', import.meta.url)));

const sha256Lf = (text) => createHash('sha256').update(String(text).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

export function runNatalPredicatesVerification(root = DEFAULT_ROOT) {
    const helperRel = 'backend/src/knowledge/semantics/natalFactsCondition.js';
    const helperText = fs.readFileSync(path.join(root, helperRel), 'utf8');
    const helperLfSha256 = sha256Lf(helperText);
    const forbiddenImports = ['domainContracts', 'attestation', 'authority'];
    const importedForbidden = forbiddenImports.filter((tok) => new RegExp(`from\\s+['"][^'"]*${tok}`, 'i').test(helperText));
    if (importedForbidden.length) {
        throw new Error(`FORBIDDEN_AUTHORITY_IMPORT:${importedForbidden.join(',')}`);
    }

    // Real server chart cast via contextualRoutes.normalizedChartCastOf (male, 1990-05-15 10:00 -> Canh Ngo, 4th lunar month, Ty hour, Hoa Luc Cuc, Than cu Phu The)
    const serverCast = normalizedChartCastOf({ name: 'Audit', day: 15, month: 5, year: 1990, hour: 10, gender: 1 });
    const localCast = castLocalChart({ day: 20, month: 11, year: 1988, hour: 23, gender: -1 });
    if (!serverCast?.chart?.ok || !localCast?.normalizedChart?.ok) {
        throw new Error('REAL_CHART_CAST_FAILED');
    }

    const sFacts = extractNatalFacts(serverCast.chart);
    const lFacts = extractNatalFacts(localCast.normalizedChart);

    const positiveChecks = [
        { op: 'natal_year_can', leaf: { op: 'natal_year_can', stems: ['Canh', 'Giáp'] }, chart: serverCast.chart },
        { op: 'natal_year_chi', leaf: { op: 'natal_year_chi', branches: ['Ngọ'] }, chart: serverCast.chart },
        { op: 'natal_month', leaf: { op: 'natal_month', months: [4] }, chart: serverCast.chart },
        { op: 'natal_hour_chi', leaf: { op: 'natal_hour_chi', branches: ['Tỵ'] }, chart: serverCast.chart },
        { op: 'natal_gender', leaf: { op: 'natal_gender', gender: 'male' }, chart: serverCast.chart },
        { op: 'cuc_element', leaf: { op: 'cuc_element', elements: ['FIRE'] }, chart: serverCast.chart },
        { op: 'than_cu_palace', leaf: { op: 'than_cu_palace', palaces: [sFacts.thanCuPalace.value] }, chart: serverCast.chart }
    ].map((c) => ({ ...c, result: evaluateNatalPredicate(c.leaf, c.chart) }));

    const negativeChecks = [
        { op: 'natal_year_can', leaf: { op: 'natal_year_can', stems: ['Giáp'] }, chart: serverCast.chart },
        { op: 'natal_year_chi', leaf: { op: 'natal_year_chi', branchIds: [1] }, chart: serverCast.chart },
        { op: 'natal_month', leaf: { op: 'natal_month', months: [12] }, chart: serverCast.chart },
        { op: 'natal_hour_chi', leaf: { op: 'natal_hour_chi', branchIds: [1] }, chart: serverCast.chart },
        { op: 'natal_gender', leaf: { op: 'natal_gender', gender: 'male' }, chart: localCast.normalizedChart },
        { op: 'cuc_element', leaf: { op: 'cuc_element', elements: ['WATER'] }, chart: serverCast.chart },
        { op: 'than_cu_palace', leaf: { op: 'than_cu_palace', palaces: [sFacts.thanCuPalace.value === 'menh' ? 'tai_bach' : 'menh'] }, chart: serverCast.chart }
    ].map((c) => ({ ...c, result: evaluateNatalPredicate(c.leaf, c.chart) }));

    const emptyChart = {};
    const unresolvedChecks = [
        { op: 'natal_year_can', leaf: { op: 'natal_year_can', stems: ['Canh'] }, chart: emptyChart },
        { op: 'natal_year_chi', leaf: { op: 'natal_year_chi', branches: ['Ngọ'] }, chart: emptyChart },
        { op: 'natal_month', leaf: { op: 'natal_month', months: [4] }, chart: emptyChart },
        { op: 'natal_hour_chi', leaf: { op: 'natal_hour_chi', branches: ['Tị'] }, chart: emptyChart },
        { op: 'natal_gender', leaf: { op: 'natal_gender', gender: 'male' }, chart: emptyChart },
        { op: 'cuc_element', leaf: { op: 'cuc_element', elements: ['FIRE'] }, chart: emptyChart },
        { op: 'than_cu_palace', leaf: { op: 'than_cu_palace', palaces: ['menh'] }, chart: emptyChart }
    ].map((c) => ({ ...c, result: evaluateNatalPredicate(c.leaf, c.chart) }));

    // Semantic condition.js integration via ctx.resolvers
    const facts = factsForChart(serverCast.chart);
    const natalCtx = makeNatalResolvers(serverCast.chart);
    const combinedTree = {
        op: 'and',
        items: [
            { op: 'branch', target: 'menh', branchIds: [serverCast.chart.palaces.find((p) => p.functionId === 'menh').branchId] },
            { op: 'natal_year_can', stems: ['Canh'] },
            { op: 'natal_gender', gender: 'male' },
            { op: 'cuc_element', elements: ['FIRE'] },
            { op: 'than_cu_palace', palaces: [sFacts.thanCuPalace.value] }
        ]
    };
    const semanticCombined = evaluateSemanticCondition(combinedTree, facts, natalCtx.ctx);

    const allPass = positiveChecks.every((c) => c.result.status === 'MATCH' && c.result.booleanStatus === 'TRUE')
        && negativeChecks.every((c) => c.result.status === 'NO_MATCH' && c.result.booleanStatus === 'FALSE')
        && unresolvedChecks.every((c) => c.result.status === 'UNRESOLVED' && c.result.booleanStatus === 'UNRESOLVED')
        && semanticCombined.status === 'MATCH'
        && NATAL_FACT_OPERATORS.every((op) => isValidNatalLeaf(positiveChecks.find((p) => p.op === op).leaf));

    if (!allPass) {
        throw new Error('NATAL_PREDICATES_VERIFICATION_FAILED');
    }

    return {
        schema: 'b3.natal-predicates-verification/1',
        helperVersion: NATAL_FACTS_CONDITION_VERSION,
        helperPath: helperRel,
        helperLfSha256,
        operators: NATAL_FACT_OPERATORS,
        serverCastFacts: sFacts,
        localCastFacts: lFacts,
        positivePassed: positiveChecks.length,
        negativePassed: negativeChecks.length,
        unresolvedPassed: unresolvedChecks.length,
        semanticConditionCombinedStatus: semanticCombined.status,
        semanticConditionDetailsCount: natalCtx.details.length,
        status: 'PASS'
    };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const out = runNatalPredicatesVerification();
    console.log(JSON.stringify(out, null, 2));
}
